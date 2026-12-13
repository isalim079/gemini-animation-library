#!/usr/bin/env python3
"""Single source of truth for 991_14-dec-26_change_blindness ("Spot the 3 Changes. Don't Blink.").

Trims internal dead pauses (>0.12 s below -36 dB) inside multi-sentence takes down to 0.08 s
with 8 ms crossfades (zero time-stretching or pitch-shifting) so every natural voice take fits
the 24.00 s clock cleanly with zero dialogue overlap.
Writes:
  - voice/zico.wav & voice/leo.wav  (48 kHz mono PCM_24 stems)
  - scene.json                      (numeric 1:1 camera keys per shot)
  - timeline.json                   (shots, events, captions, spans, words, rms_zico, rms_leo)
  - out/Spot_The_3_Changes_Dont_Blink.srt
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
SR, FPS = 48000, 60
DUR = 24.00
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

PICK = {
    "L1_hook":     "voice/takes/L1_hook_0.wav",     # 1.00 ASR
    "Z1_hook":     "voice/takes/Z1_hook_0.wav",     # 0.77 ("I'm not even blinking")
    "L2_easy":     "voice/takes/L2_easy_0.wav",     # 1.00
    "Z2_wasthat":  "voice/takes/Z2_wasthat_0.wav",  # 1.00
    "L3_sweating": "voice/takes/L3_sweating_1.wav", # 1.00
    "Z3_myeyes":   "voice/takes/Z3_myeyes_0.wav",   # 1.00
    "L4_medal":    "voice/takes/L4_medal_0.wav",    # 1.00
    "Z4_blinked":  "voice/takes/Z4_blinked_1.wav",  # 1.00
    "L5_sawall":   "voice/takes/L5_sawall_1.wav",   # 1.00
    "Z5_liar":     "voice/takes/Z5_liar_0.wav",     # 1.00
    "Z6_yourturn": "voice/takes/Z6_yourturn_0.wav", # 1.00
    "Z7_what":     "voice/takes/Z7_what_1.wav",     # 1.00
    "Z8_plant":    "voice/takes/Z8_plant_1.wav",    # 1.00
    "L6_pink":     "voice/takes/L6_pink_0.wav",     # 1.00 ("pink" clear)
    "L7_again":    "voice/takes/L7_again_1.wav",    # 1.00
}

def load_trim_silences(rel_path, max_gap=0.05, thresh_db=-36.0):
    y, sr = sf.read(str(ROOT / rel_path))
    assert sr == SR
    y = y.astype(np.float64) if y.ndim == 1 else y.mean(1)
    # Trim leading/trailing near-silence
    pk = np.max(np.abs(y)) + 1e-9
    thr = pk * 10 ** (thresh_db / 20)
    win = round(0.02 * SR)
    env_abs = np.convolve(np.abs(y), np.ones(win) / win, mode="same")
    act = env_abs > thr
    idx = np.where(act)[0]
    if len(idx):
        pad = round(0.030 * SR)
        y = y[max(0, idx[0] - pad):min(len(y), idx[-1] + pad)]
        act = act[max(0, idx[0] - pad):min(len(env_abs), idx[-1] + pad)]

    # Collapse internal dead pauses > max_gap + 0.03 down to max_gap with 8ms crossfade
    gap_min = round((max_gap + 0.03) * SR)
    gap_keep = round(max_gap * SR)
    cf = round(0.008 * SR)
    # Find silent runs
    silent = ~act
    out = []
    i = 0
    n = len(y)
    while i < n:
        if not silent[i]:
            j = i
            while j < n and not silent[j]:
                j += 1
            out.append(y[i:j])
            i = j
        else:
            j = i
            while j < n and silent[j]:
                j += 1
            seg_len = j - i
            if seg_len > gap_min and len(out) > 0 and j < n:
                h = gap_keep // 2
                s1 = y[i:i + h + cf].copy()
                s2 = y[j - h - cf:j].copy()
                if len(s1) > cf and len(s2) > cf:
                    s1[-cf:] *= np.linspace(1, 0, cf)
                    s2[:cf] *= np.linspace(0, 1, cf)
                    gap = np.zeros(len(s1) + len(s2) - cf)
                    gap[:len(s1)] += s1
                    gap[len(s1) - cf:] += s2
                    out.append(gap)
                else:
                    out.append(y[i:i + gap_keep])
            else:
                out.append(y[i:j])
            i = j
    res = np.concatenate(out) if out else y
    fade = min(round(0.006 * SR), len(res) // 4)
    if fade > 1:
        res[:fade] *= np.linspace(0, 1, fade)
        res[-fade:] *= np.linspace(1, 0, fade)
    return res

# Pre-load trimmed clips and check durations
CLIPS = {lid: load_trim_silences(p, max_gap=0.05) for lid, p in PICK.items()}
for lid, y in CLIPS.items():
    print(f"CLIP {lid:12s}: {len(y)/SR:.3f}s")

# Placement table aligned strictly to 24.00 s script beats (zero overlaps, zero truncation)
PLACE = [
    ("L1_hook",     0.05),
    ("Z1_hook",     2.25),
    ("L2_easy",     4.35),
    ("Z2_wasthat",  6.32),
    ("L3_sweating", 6.95),
    ("Z3_myeyes",   9.10),
    ("L4_medal",   10.15),
    ("Z4_blinked", 12.75),
    ("L5_sawall",  13.50),
    ("Z5_liar",    15.40),
    ("Z6_yourturn",16.05),
    ("Z7_what",    19.05),
    ("Z8_plant",   19.65),
    ("L6_pink",    20.45),
    ("L7_again",   22.50),
]

zico = np.zeros(N)
leo = np.zeros(N)
spans = []
for k, (lid, t0) in enumerate(PLACE):
    y = CLIPS[lid]
    # Ensure no overlap with next line or end of video
    next_t0 = PLACE[k + 1][1] - 0.05 if k + 1 < len(PLACE) else DUR - 0.02
    max_n = round((next_t0 - t0) * SR)
    n = min(len(y), max(0, max_n), N - round(t0 * SR))
    if n < len(y):
        fade = min(round(0.025 * SR), n // 3)
        y = y[:n].copy()
        if fade > 1:
            y[-fade:] *= np.linspace(1, 0, fade)
    i0 = round(t0 * SR)
    if LINES[lid]["speaker"] == "zico":
        zico[i0:i0 + n] += y[:n]
    else:
        leo[i0:i0 + n] += y[:n]
    spans.append({
        "id": lid,
        "speaker": LINES[lid]["speaker"],
        "text": LINES[lid]["text"],
        "cap": LINES[lid]["cap"],
        "T0": round(t0, 3),
        "T1": round(t0 + n / SR, 3),
    })
    print(f"PLACE {lid:12s} [{LINES[lid]['speaker']:4s}] {t0:5.2f} -> {t0 + n / SR:5.2f} (dur={n/SR:.2f}s)")

sf.write(str(ROOT / "voice/zico.wav"), zico, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/leo.wav"), leo, SR, subtype="PCM_24")

# Word timestamps via faster-whisper on trimmed clips
asr = WhisperModel("base.en", device="cpu", compute_type="int8")

def words_for(lid, t0, clip_len):
    tmp_wav = ROOT / "out" / f"_tmp_{lid}.wav"
    sf.write(str(tmp_wav), CLIPS[lid][:round(clip_len * SR)], SR)
    segs, _ = asr.transcribe(str(tmp_wav), language="en", word_timestamps=True, beam_size=5)
    tmp_wav.unlink(missing_ok=True)
    hw = [(w.start, w.end) for s in segs for w in s.words]
    toks = LINES[lid]["text"].split()
    if len(hw) != len(toks):
        a, b = (hw[0][0], hw[-1][1]) if hw else (0.02, clip_len)
        weights = [max(2, len(re.sub(r"\W", "", t))) for t in toks]
        c = np.cumsum([0] + weights) / sum(weights)
        hw = [(a + (b - a) * c[i], a + (b - a) * c[i + 1]) for i in range(len(toks))]
    out = []
    for tok, (s, e) in zip(toks, hw):
        if s >= clip_len:
            break
        out.append({"w": tok, "t0": round(t0 + s, 3), "t1": round(t0 + min(e, clip_len), 3)})
    return out

words = {sp["id"]: words_for(sp["id"], sp["T0"], sp["T1"] - sp["T0"]) for sp in spans}

# Separate 60 fps RMS lip-sync envelopes
hop = SR // FPS
nf = round(DUR * FPS)
def calc_rms(stem):
    r = [float(np.sqrt(np.mean(stem[f * hop:(f + 1) * hop] ** 2))) for f in range(nf)]
    nz = [v for v in r if v > 1e-5]
    pk = np.percentile(nz, 95) if nz else 1.0
    return [round(min(1.0, v / pk), 3) for v in r]

rms_zico = calc_rms(zico)
rms_leo = calc_rms(leo)

# 1:1 Numeric Camera Shots (24.00 s, 10 shots)
# World coords: Zico seated at x=-0.56, y=0.0, z=-0.04; Leo seated at x=+0.56, y=0.0, z=-0.04.
# Table top at y=0.44, z=+0.12. Window sill at y=0.92, z=-1.35.
SCENE = {
    "version": "1.0",
    "unit": "zico_height",
    "fps": FPS,
    "duration": DUR,
    "marks": {
        "zico_home": [-0.56, 0.0, -0.04],
        "leo_home": [0.56, 0.0, -0.04],
        "table_center": [0.0, 0.44, 0.12],
        "window_plant": [0.0, 0.96, -1.35],
    },
    "shots": [
        {
            "id": "S1_hook", "t0": 0.00, "t1": 3.00, "shot": "WS", "move": "HOLD_BREATH",
            "light": "MYSTERIOUS", "anchor": [0.0, 0.88, 0.0], "shake": 0.04, "aper": 58,
            "keys": [
                {"t": 0.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 1.50, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 3.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S2_setup", "t0": 3.00, "t1": 8.60, "shot": "WS", "move": "HOLD_BREATH",
            "light": "MYSTERIOUS", "anchor": [0.0, 0.88, 0.0], "shake": 0.03, "aper": 58,
            "keys": [
                {"t": 3.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 5.80, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 8.60, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S3_distract", "t0": 8.60, "t1": 13.40, "shot": "WS", "move": "HOLD_BREATH",
            "light": "ANXIOUS", "anchor": [0.0, 0.88, 0.0], "shake": 0.05, "aper": 58,
            "keys": [
                {"t": 8.60, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 11.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 13.40, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S4_mug_lie", "t0": 13.40, "t1": 16.00, "shot": "WS", "move": "HOLD_BREATH",
            "light": "MYSTERIOUS", "anchor": [0.0, 0.88, 0.0], "shake": 0.03, "aper": 58,
            "keys": [
                {"t": 13.40, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 14.70, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 16.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S5_comment", "t0": 16.00, "t1": 19.00, "shot": "MS", "move": "SLOW_PUSH",
            "light": "MYSTERIOUS", "anchor": [0.0, 0.84, 0.0], "shake": 0.05, "aper": 48,
            "keys": [
                {"t": 16.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 17.50, "p": [-0.04, 1.02, 4.70], "l": [-0.03, 0.84, 0.0], "f": 30.0},
                {"t": 19.00, "p": [-0.06, 0.98, 4.10], "l": [-0.05, 0.82, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S6_reveal_1", "t0": 19.00, "t1": 19.60, "shot": "MCU", "move": "HOLD_BREATH",
            "light": "SHOCK", "anchor": [-0.36, 0.90, 0.0], "shake": 0.06, "aper": 58,
            "keys": [
                {"t": 19.00, "p": [-0.36, 0.98, 3.00], "l": [-0.36, 0.90, 0.0], "f": 28.0},
                {"t": 19.60, "p": [-0.36, 0.98, 2.88], "l": [-0.36, 0.90, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S7_reveal_2", "t0": 19.60, "t1": 20.40, "shot": "MCU", "move": "HOLD_BREATH",
            "light": "ANXIOUS", "anchor": [-0.31, 0.90, 0.0], "shake": 0.05, "aper": 58,
            "keys": [
                {"t": 19.60, "p": [-0.32, 0.98, 2.95], "l": [-0.32, 0.90, 0.0], "f": 28.0},
                {"t": 20.40, "p": [-0.30, 0.98, 2.82], "l": [-0.30, 0.90, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S8_reveal_3", "t0": 20.40, "t1": 21.95, "shot": "CU", "move": "PUSH_SNAP",
            "light": "MYSTERIOUS", "anchor": [0.50, 0.86, 0.0], "shake": 0.05, "aper": 42,
            "keys": [
                {"t": 20.40, "p": [0.44, 0.96, 2.75], "l": [0.46, 0.86, 0.0], "f": 24.0},
                {"t": 20.85, "p": [0.44, 0.96, 2.60], "l": [0.46, 0.86, 0.0], "f": 24.0},
                {"t": 21.95, "p": [0.44, 0.96, 2.52], "l": [0.46, 0.86, 0.0], "f": 24.0},
            ],
        },
        {
            "id": "S9_term", "t0": 21.95, "t1": 22.65, "shot": "MCU", "move": "HOLD_BREATH",
            "light": "REVELATION", "anchor": [0.0, 0.88, 0.0], "shake": 0.04, "aper": 46,
            "keys": [
                {"t": 21.95, "p": [0.0, 1.04, 3.80], "l": [0.0, 0.88, 0.0], "f": 28.0},
                {"t": 22.65, "p": [0.0, 1.04, 3.80], "l": [0.0, 0.88, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S10_loop", "t0": 22.65, "t1": 24.00, "shot": "WS", "move": "HOLD_BREATH",
            "light": "MYSTERIOUS", "anchor": [0.0, 0.88, 0.0], "shake": 0.04, "aper": 58,
            "keys": [
                {"t": 22.65, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
                {"t": 24.00, "p": [0.0, 1.08, 5.55], "l": [0.0, 0.88, 0.0], "f": 32.0},
            ],
        },
    ],
}
(ROOT / "scene.json").write_text(json.dumps(SCENE, indent=2))

# Build captions list (chunked per line's cap array proportionally)
captions = []
for sp in spans:
    chunks = sp["cap"]
    ws = words[sp["id"]]
    t_start = sp["T0"]
    t_end = sp["T1"]
    if len(chunks) == 1:
        captions.append({"id": sp["id"], "t0": t_start, "t1": t_end, "lines": [chunks[0]], "words": ws})
    else:
        # Split words proportionally across the 2 caption lines
        n0 = len(re.sub(r"\*", "", chunks[0]).split())
        w0 = ws[:n0] if n0 <= len(ws) else ws
        w1 = ws[n0:] if n0 < len(ws) else ws[-1:]
        mid_t = w0[-1]["t1"] if w0 else (t_start + t_end) * 0.5
        captions.append({"id": sp["id"], "t0": t_start, "t1": t_end, "lines": chunks, "words": ws})

EVENTS = {
    "hook_start": 0.00,
    "music_start": 3.00,
    "flicker_1": 6.20,
    "zico_flail": 8.60,
    "leo_laugh": 10.10,
    "flicker_2": 11.60,
    "mug_lift": 13.45,
    "flicker_3": 14.90,
    "comment_start": 16.00,
    "music_stop": 16.00,
    "check_slide": 16.00,
    "tick_1": 16.20,
    "tick_2": 17.00,
    "tick_3": 17.80,
    "tick_4": 18.60,
    "reveal_1": 19.00,
    "reveal_2": 19.60,
    "reveal_3": 20.40,
    "term_stamp": 21.95,
    "loop_cut": 22.65,
    "fable_knock": 22.65,
    "flicker_4": 23.65,
}

TL = {
    "duration": DUR,
    "fps": FPS,
    "events": EVENTS,
    "shots": SCENE["shots"],
    "spans": spans,
    "words": words,
    "captions": captions,
    "rms_zico": rms_zico,
    "rms_leo": rms_leo,
}
(ROOT / "timeline.json").write_text(json.dumps(TL, indent=2))

def fmt_srt(s):
    ms = round(max(0.0, s) * 1000)
    hh, ms = divmod(ms, 3600000)
    mm, ms = divmod(ms, 60000)
    ss, ms = divmod(ms, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"

srt = [
    f"{i+1}\n{fmt_srt(sp['T0'])} --> {fmt_srt(sp['T1'])}\n{sp['speaker'].capitalize()}: {sp['text']}\n"
    for i, sp in enumerate(spans)
]
(ROOT / "out/Spot_The_3_Changes_Dont_Blink.srt").write_text("\n".join(srt))
print("DONE build_timeline.py -> timeline.json, scene.json, voice/zico.wav, voice/leo.wav, srt")
