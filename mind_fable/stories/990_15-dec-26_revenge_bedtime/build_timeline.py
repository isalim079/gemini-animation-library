#!/usr/bin/env python3
"""Single source of truth for 990_15-dec-26_revenge_bedtime ("Why You Stay Up Late When You're Tired").

Trims internal dead pauses where needed (zero time-stretching or pitch-shifting) so every natural take
fits the exact 24.50 s script timing with zero overlap.
Writes:
  - voice/zico.wav & voice/leo.wav  (48 kHz mono PCM_24 stems)
  - scene.json                      (numeric 1:1 camera keys per shot)
  - timeline.json                   (shots, events, captions, spans, words, rms_zico, rms_leo)
  - out/Why_You_Stay_Up_Late_When_Youre_Tired.srt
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
DUR = 24.50
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

PICK = {
    "Z1_work":      "voice/takes/Z1_work_1.wav",
    "L1_plan":      "voice/takes/L1_plan_0.wav",
    "L2_wait":      "voice/takes/L2_wait_0.wav",
    "Z2_ten":       "voice/takes/Z2_ten_1.wav",
    "L3_six":       "voice/takes/L3_six_1.wav",
    "Z3_stillup":   "voice/takes/Z3_stillup_1.wav",
    "L4_glowing":   "voice/takes/L4_glowing_1.wav",
    "L_groan":      "voice/takes/L_groan_0.wav",
    "L5_whydid":    "voice/takes/L5_whydid_0.wav",
    "Z4_tooknight": "voice/takes/Z4_tooknight_1.wav",
}


def load_trim_silences(rel_path, max_gap=0.06, thresh_db=-34.0):
    y, sr = sf.read(str(ROOT / rel_path))
    assert sr == SR
    y = y.astype(np.float64) if y.ndim == 1 else y.mean(1)
    pk = np.max(np.abs(y)) + 1e-9
    thr = pk * 10 ** (thresh_db / 20)
    win = round(0.02 * SR)
    env_abs = np.convolve(np.abs(y), np.ones(win) / win, mode="same")
    act = env_abs > thr
    idx = np.where(act)[0]
    if len(idx):
        pad = round(0.025 * SR)
        y = y[max(0, idx[0] - pad):min(len(y), idx[-1] + pad)]
        act = act[max(0, idx[0] - pad):min(len(env_abs), idx[-1] + pad)]

    gap_min = round((max_gap + 0.04) * SR)
    gap_keep = round(max_gap * SR)
    cf = round(0.008 * SR)
    silent = ~act
    out = []
    i, n = 0, len(y)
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
            if (j - i) > gap_min and len(out) > 0 and j < n:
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


# Keep 0.25s internal pause before "Great plan." in L1_plan and 0.35s before "So I took the night." in Z4_tooknight
CLIPS = {}
for lid, p in PICK.items():
    if lid == "L1_plan":
        CLIPS[lid] = load_trim_silences(p, max_gap=0.14)
    elif lid == "Z4_tooknight":
        CLIPS[lid] = load_trim_silences(p, max_gap=0.32)
    else:
        CLIPS[lid] = load_trim_silences(p, max_gap=0.05)
    print(f"CLIP {lid:13s}: {len(CLIPS[lid])/SR:.3f}s")

# Placement aligned strictly to v2 FINAL 24.50s script:
PLACE = [
    ("Z1_work",      2.46),
    ("L1_plan",      4.62),
    ("L2_wait",      6.70),
    ("Z2_ten",       8.05),
    ("L3_six",       9.60),
    ("Z3_stillup",  11.42),
    ("L4_glowing",  12.65),
    ("L_groan",     15.35),
    ("L5_whydid",   17.35),
    ("Z4_tooknight",18.62),
]

zico = np.zeros(N)
leo = np.zeros(N)
spans = []
for k, (lid, t0) in enumerate(PLACE):
    y = CLIPS[lid]
    # Hard boundary ceilings per shot
    ceiling = N / SR
    if lid == "L1_plan":
        ceiling = 6.66
    elif lid == "Z2_ten":
        ceiling = 9.55
    elif lid == "Z3_stillup":
        ceiling = 12.60
    elif lid == "L4_glowing":
        ceiling = 13.85
    elif lid == "L_groan":
        ceiling = 15.95
    elif lid == "Z4_tooknight":
        ceiling = 20.85
    next_t0 = PLACE[k + 1][1] - 0.04 if k + 1 < len(PLACE) else ceiling
    max_n = round((min(next_t0, ceiling) - t0) * SR)
    n = min(len(y), max(0, max_n), N - round(t0 * SR))
    if n < len(y):
        fade = min(round(0.020 * SR), n // 3)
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
    print(f"PLACE {lid:13s} [{LINES[lid]['speaker']:4s}] {t0:5.2f} -> {t0 + n / SR:5.2f} (dur={n/SR:.2f}s)")

sf.write(str(ROOT / "voice/zico.wav"), zico, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/leo.wav"), leo, SR, subtype="PCM_24")

# Word timestamps via faster-whisper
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

hop = SR // FPS
nf = round(DUR * FPS)
def calc_rms(stem):
    r = [float(np.sqrt(np.mean(stem[f * hop:(f + 1) * hop] ** 2))) for f in range(nf)]
    nz = [v for v in r if v > 1e-5]
    pk = np.percentile(nz, 95) if nz else 1.0
    return [round(min(1.0, v / pk), 3) for v in r]

rms_zico = calc_rms(zico)
rms_leo = calc_rms(leo)

# 1:1 Numeric Camera Shots (24.50 s exact, 10 shots)
SCENE = {
    "version": "1.0",
    "unit": "zico_height",
    "fps": FPS,
    "duration": DUR,
    "shots": [
        {
            "id": "S1_jar", "t0": 0.00, "t1": 2.40, "shot": "CU", "move": "HOLD_PUSH",
            "light": "JAR_GOLD", "aper": 44,
            "keys": [
                {"t": 0.00, "p": [0.0, 0.72, 2.35], "l": [0.0, 0.70, 0.0], "f": 24.0},
                {"t": 0.40, "p": [0.0, 0.72, 2.35], "l": [0.0, 0.70, 0.0], "f": 24.0},
                {"t": 2.00, "p": [0.0, 0.72, 2.26], "l": [0.0, 0.70, 0.0], "f": 24.0},
                {"t": 2.40, "p": [0.0, 0.72, 2.26], "l": [0.0, 0.70, 0.0], "f": 24.0},
            ],
        },
        {
            "id": "S2_room", "t0": 2.40, "t1": 5.20, "shot": "WS", "move": "SLOW_PUSH",
            "light": "NIGHT_ROOM", "aper": 58,
            "keys": [
                {"t": 2.40, "p": [0.0, 0.96, 5.45], "l": [0.0, 0.80, 0.0], "f": 32.0},
                {"t": 5.20, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S3_smear1", "t0": 5.20, "t1": 5.70, "shot": "WS", "move": "SMEAR",
            "light": "NIGHT_ROOM", "aper": 58,
            "keys": [
                {"t": 5.20, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
                {"t": 5.70, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S4_esc1", "t0": 5.70, "t1": 8.50, "shot": "WS", "move": "HOLD_BREATH",
            "light": "NIGHT_ROOM", "aper": 58,
            "keys": [
                {"t": 5.70, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
                {"t": 8.50, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S5_smear2", "t0": 8.50, "t1": 9.00, "shot": "WS", "move": "SMEAR",
            "light": "NIGHT_ROOM", "aper": 58,
            "keys": [
                {"t": 8.50, "p": [0.0, 0.94, 5.14], "l": [0.0, 0.78, 0.0], "f": 32.0},
                {"t": 9.00, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
            ],
        },
        {
            "id": "S6_esc2", "t0": 9.00, "t1": 14.20, "shot": "MCU", "move": "CUTS",
            "light": "NIGHT_ROOM", "aper": 52,
            "keys": [
                {"t": 9.00, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
                {"t": 10.59, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
                {"t": 10.60, "p": [0.0, 0.80, 2.35], "l": [0.0, 0.80, 0.0], "f": 24.0},
                {"t": 11.19, "p": [0.0, 0.80, 2.35], "l": [0.0, 0.80, 0.0], "f": 24.0},
                {"t": 11.20, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
                {"t": 12.59, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
                {"t": 12.60, "p": [0.70, 0.94, 2.55], "l": [0.70, 0.86, 0.0], "f": 24.0},
                {"t": 13.59, "p": [0.70, 0.94, 2.52], "l": [0.70, 0.86, 0.0], "f": 24.0},
                {"t": 13.60, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
                {"t": 14.20, "p": [0.08, 0.88, 4.05], "l": [0.06, 0.72, 0.0], "f": 30.0},
            ],
        },
        {
            "id": "S7_alarm", "t0": 14.20, "t1": 16.00, "shot": "WS", "move": "HOLD_BREATH",
            "light": "DAWN_ROOM", "aper": 58,
            "keys": [
                {"t": 14.20, "p": [0.0, 0.95, 5.20], "l": [0.0, 0.78, 0.0], "f": 32.0},
                {"t": 16.00, "p": [0.0, 0.95, 5.20], "l": [0.0, 0.78, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S8_kitchen", "t0": 16.00, "t1": 21.00, "shot": "MS", "move": "SLOW_PUSH",
            "light": "KITCHEN_GREY", "aper": 50,
            "keys": [
                {"t": 16.00, "p": [0.0, 0.98, 4.10], "l": [0.0, 0.80, 0.0], "f": 28.0},
                {"t": 21.00, "p": [0.0, 0.96, 3.90], "l": [0.0, 0.80, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S9_stamp", "t0": 21.00, "t1": 22.80, "shot": "MCU", "move": "PUSH_SNAP",
            "light": "KITCHEN_DARK", "aper": 48,
            "keys": [
                {"t": 21.00, "p": [-0.36, 0.96, 3.30], "l": [-0.36, 0.82, 0.0], "f": 26.0},
                {"t": 21.18, "p": [-0.36, 0.96, 3.20], "l": [-0.36, 0.82, 0.0], "f": 26.0},
                {"t": 22.80, "p": [-0.36, 0.96, 3.20], "l": [-0.36, 0.82, 0.0], "f": 26.0},
            ],
        },
        {
            "id": "S10_loop", "t0": 22.80, "t1": 24.50, "shot": "CU", "move": "WHIP_SETTLE",
            "light": "JAR_GOLD", "aper": 44,
            "keys": [
                {"t": 22.80, "p": [0.65, 0.72, 2.35], "l": [0.35, 0.70, 0.0], "f": 24.0},
                {"t": 23.40, "p": [0.0, 0.72, 2.35], "l": [0.0, 0.70, 0.0], "f": 24.0},
                {"t": 24.50, "p": [0.0, 0.72, 2.35], "l": [0.0, 0.70, 0.0], "f": 24.0},
            ],
        },
    ],
}
(ROOT / "scene.json").write_text(json.dumps(SCENE, indent=2))

captions = [
    {"id": sp["id"], "t0": sp["T0"], "t1": sp["T1"], "lines": sp["cap"], "words": words[sp["id"]]}
    for sp in spans if sp["cap"]
]

EVENTS = {
    "grab_1": 0.45,
    "grab_2": 0.95,
    "grab_3": 1.45,
    "jar_slam": 2.00,
    "room_cut": 2.40,
    "bed_creak": 4.20,
    "smear_1": 5.20,
    "cat_meow": 5.90,
    "smear_2": 8.50,
    "red_snap": 8.75,
    "phone_insert_in": 10.60,
    "phone_insert_out": 11.20,
    "music_out": 12.30,
    "leo_cu": 12.60,
    "leo_nod": 13.80,
    "snore_start": 14.00,
    "alarm_hit": 14.20,
    "leo_thud": 15.10,
    "kitchen_cut": 16.00,
    "stamp_hit": 21.00,
    "cta_in": 21.90,
    "loop_whip": 22.80,
    "loop_chime": 24.38,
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
    for i, sp in enumerate(spans) if sp["cap"]
]
(ROOT / "out/Why_You_Stay_Up_Late_When_Youre_Tired.srt").write_text("\n".join(srt))
print("DONE build_timeline.py -> 24.50s timeline.json, scene.json, voice/zico.wav, voice/leo.wav, srt")
