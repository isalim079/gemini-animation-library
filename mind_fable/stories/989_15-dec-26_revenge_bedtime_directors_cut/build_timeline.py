#!/usr/bin/env python3
"""Single source of truth for 989_15-dec-26_revenge_bedtime_directors_cut (42.00 s).

Writes:
  - voice/zico.wav       (48 kHz mono PCM_24 stem)
  - scene.json           (numeric 1:1 camera keys per shot across 8 shots)
  - timeline.json        (shots, events, captions, spans, words, rms_zico)
  - out/Why_You_Stay_Up_Late_When_Youre_Tired_Directors_Cut.srt
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice/selected").mkdir(parents=True, exist_ok=True)
SR, FPS = 48000, 60
DUR = 52.00
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

# Split approved Demo #12 (12_man_gentle_poetic.wav) into Z1_work & Z2_night cleanly without time-stretching
demo12_path = ROOT / "voice/demos/12_man_gentle_poetic.wav"
y12, sr12 = sf.read(str(demo12_path))
assert sr12 == SR
y12 = y12.astype(np.float64) if y12.ndim == 1 else y12.mean(1)
# Word timestamps in 12_man_gentle_poetic.wav: 'Work took my day,' ends 1.020s, 'but' starts 2.300s
z1_raw = y12[0: round(1.50 * SR)].copy()
z2_raw = y12[round(2.15 * SR):].copy()
sf.write(str(ROOT / "voice/selected/Z1_work.wav"), z1_raw, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/selected/Z2_night.wav"), z2_raw, SR, subtype="PCM_24")

PICK = {
    "Z1_work":  "voice/selected/Z1_work.wav",
    "Z2_night": "voice/selected/Z2_night.wav",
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


CLIPS = {}
for lid, p in PICK.items():
    CLIPS[lid] = load_trim_silences(p, max_gap=0.06)
    print(f"CLIP {lid:10s}: {len(CLIPS[lid])/SR:.3f}s")

PLACE = [
    ("Z1_work",  11.00),
    ("Z2_night", 13.60),
]

zico = np.zeros(N)
spans = []
for k, (lid, t0) in enumerate(PLACE):
    y = CLIPS[lid]
    ceiling = 12.38 if lid == "Z1_work" else 14.95
    max_n = round((ceiling - t0) * SR)
    n = min(len(y), max(0, max_n), N - round(t0 * SR))
    if n < len(y):
        fade = min(round(0.020 * SR), n // 3)
        y = y[:n].copy()
        if fade > 1:
            y[-fade:] *= np.linspace(1, 0, fade)
    i0 = round(t0 * SR)
    zico[i0:i0 + n] += y[:n]
    spans.append({
        "id": lid,
        "speaker": "zico",
        "text": LINES[lid]["text"],
        "cap": LINES[lid]["cap"],
        "T0": round(t0, 3),
        "T1": round(t0 + n / SR, 3),
    })
    print(f"PLACE {lid:10s} [zico] {t0:5.2f} -> {t0 + n / SR:5.2f} (dur={n/SR:.2f}s)")

gap_sil = spans[1]["T0"] - spans[0]["T1"]
assert gap_sil >= 1.20, f"Silence beat too short: {gap_sil:.3f}s"
print(f"Silence beat verified: {spans[0]['T1']:.2f}s -> {spans[1]['T0']:.2f}s ({gap_sil:.2f}s pure room silence)")

sf.write(str(ROOT / "voice/zico.wav"), zico, SR, subtype="PCM_24")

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

# Numeric 1:1 camera keys across 8 cinematic shots (42.00 s exact)
SCENE = {
    "version": "1.0",
    "unit": "zico_height",
    "fps": FPS,
    "duration": DUR,
    "shots": [
        {
            "id": "S1_doorway", "t0": 0.00, "t1": 5.50, "shot": "WS", "move": "LOCKED",
            "light": "HALLWAY_AMBER", "aper": 60,
            "keys": [
                {"t": 0.00, "p": [0.0, 0.72, 5.10], "l": [0.0, 0.85, 0.0], "f": 32.0},
                {"t": 5.50, "p": [0.0, 0.72, 5.10], "l": [0.0, 0.85, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S2_briefcase_sit", "t0": 5.50, "t1": 9.50, "shot": "MWS", "move": "LOCKED",
            "light": "MOONLIGHT_BLINDS", "aper": 54,
            "keys": [
                {"t": 5.50, "p": [0.0, 1.05, 4.45], "l": [0.0, 0.92, 0.0], "f": 32.0},
                {"t": 9.50, "p": [0.0, 1.05, 4.45], "l": [0.0, 0.92, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S3_exhale_line", "t0": 9.50, "t1": 15.50, "shot": "MCU", "move": "SLOW_PUSH_IN",
            "light": "NIGHT_RIM", "aper": 44,
            "keys": [
                {"t": 9.50,  "p": [0.0, 0.90, 2.86], "l": [0.0, 0.88, 0.0], "f": 30.0},
                {"t": 15.50, "p": [0.0, 0.90, 2.72], "l": [0.0, 0.88, 0.0], "f": 30.0},
            ],
        },
        {
            "id": "S4_walk_basin", "t0": 15.50, "t1": 17.50, "shot": "MS", "move": "LOCKED_PROFILE",
            "light": "DOORFRAME_POOL", "aper": 52,
            "keys": [
                {"t": 15.50, "p": [0.0, 0.68, 4.35], "l": [0.0, 0.86, 0.0], "f": 32.0},
                {"t": 17.50, "p": [0.0, 0.68, 4.35], "l": [0.0, 0.86, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S5_splashing_water", "t0": 17.50, "t1": 23.00, "shot": "MCU", "move": "LOCKED_45",
            "light": "WARM_VANITY", "aper": 46,
            "keys": [
                {"t": 17.50, "p": [0.22, 1.12, 3.45], "l": [0.0, 0.94, 0.0], "f": 30.0},
                {"t": 23.00, "p": [0.22, 1.12, 3.45], "l": [0.0, 0.94, 0.0], "f": 30.0},
            ],
        },
        {
            "id": "S6A_lying_overhead", "t0": 23.00, "t1": 25.50, "shot": "MWS", "move": "OVERHEAD_LOCKED",
            "light": "MOONLIGHT_BLINDS", "aper": 54,
            "keys": [
                {"t": 23.00, "p": [0.0, 0.95, 4.35], "l": [0.0, 0.95, 0.0], "f": 32.0},
                {"t": 25.50, "p": [0.0, 0.95, 4.35], "l": [0.0, 0.95, 0.0], "f": 32.0},
            ],
        },
        {
            "id": "S6B_ceiling_fan", "t0": 25.50, "t1": 28.50, "shot": "POV", "move": "CEILING_UP",
            "light": "STREETLAMP_BARS", "aper": 58,
            "keys": [
                {"t": 25.50, "p": [0.0, 0.95, 3.90], "l": [0.0, 0.95, 0.0], "f": 34.0},
                {"t": 28.50, "p": [0.0, 0.95, 3.90], "l": [0.0, 0.95, 0.0], "f": 34.0},
            ],
        },
        {
            "id": "S7_drifting_leo", "t0": 28.50, "t1": 34.80, "shot": "WS", "move": "LATERAL_PAN",
            "light": "PHONE_SPILL", "aper": 56,
            "keys": [
                {"t": 28.50, "p": [-0.52, 0.92, 4.65], "l": [-0.52, 0.85, 0.0], "f": 32.0},
                {"t": 30.50, "p": [-0.46, 0.92, 4.65], "l": [-0.46, 0.85, 0.0], "f": 32.0},
                {"t": 33.80, "p": [0.58, 0.92, 4.45],  "l": [0.58, 0.85, 0.0],  "f": 31.0},
                {"t": 34.80, "p": [0.38, 0.96, 4.95],  "l": [0.38, 0.88, 0.0],  "f": 32.5},
            ],
        },
        {
            "id": "S8_dawn_hold", "t0": 34.80, "t1": 36.00, "shot": "WS", "move": "CROSS_DISSOLVE_LOCKED",
            "light": "DAWN_GREY", "aper": 60,
            "keys": [
                {"t": 34.80, "p": [0.0, 1.00, 6.10], "l": [0.0, 0.92, 0.0], "f": 34.0},
                {"t": 36.00, "p": [0.0, 1.00, 6.10], "l": [0.0, 0.92, 0.0], "f": 34.0},
            ],
        },
        {
            "id": "S9_waking_up", "t0": 36.00, "t1": 39.50, "shot": "WS", "move": "LOCKED_SYMMETRICAL",
            "light": "MORNING_DAYLIGHT", "aper": 60,
            "keys": [
                {"t": 36.00, "p": [0.0, 1.00, 6.10], "l": [0.0, 0.92, 0.0], "f": 34.0},
                {"t": 39.50, "p": [0.0, 1.00, 6.10], "l": [0.0, 0.92, 0.0], "f": 34.0},
            ],
        },
        {
            "id": "S10A_cu_zico", "t0": 39.50, "t1": 41.50, "shot": "MCU", "move": "LIVING_PUSH",
            "light": "MORNING_SOFT", "aper": 44,
            "keys": [
                {"t": 39.50, "p": [-0.56, 1.04, 2.44], "l": [-0.56, 1.00, 0.0], "f": 28.0},
                {"t": 41.50, "p": [-0.56, 1.04, 2.34], "l": [-0.56, 1.00, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S10B_cu_leo", "t0": 41.50, "t1": 44.00, "shot": "MCU", "move": "LIVING_PUSH",
            "light": "MORNING_FLAT_COOL", "aper": 44,
            "keys": [
                {"t": 41.50, "p": [0.56, 1.04, 2.44], "l": [0.56, 1.00, 0.0], "f": 28.0},
                {"t": 44.00, "p": [0.56, 1.04, 2.34], "l": [0.56, 1.00, 0.0], "f": 28.0},
            ],
        },
        {
            "id": "S11_silent_look", "t0": 44.00, "t1": 47.50, "shot": "WS", "move": "BREATHING_DRIFT",
            "light": "MORNING_DAYLIGHT", "aper": 60,
            "keys": [
                {"t": 44.00, "p": [0.0, 1.00, 6.08], "l": [0.0, 0.92, 0.0], "f": 34.0},
                {"t": 47.50, "p": [0.0, 1.00, 6.12], "l": [0.0, 0.92, 0.0], "f": 34.0},
            ],
        },
        {
            "id": "S12_ending_title", "t0": 47.50, "t1": 52.00, "shot": "WS", "move": "THEATRICAL_PULL_BACK",
            "light": "MORNING_VIGNETTE", "aper": 60,
            "keys": [
                {"t": 47.50, "p": [0.0, 1.00, 6.12], "l": [0.0, 0.92, 0.0], "f": 34.0},
                {"t": 52.00, "p": [0.0, 1.00, 6.28], "l": [0.0, 0.92, 0.0], "f": 34.0},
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
    "knob_turn": 0.20,
    "latch_click": 0.50,
    "door_open_start": 0.80,
    "hinge_creak": 1.20,
    "door_open_end": 2.50,
    "zico_enter": 2.50,
    "step_1": 2.60,
    "step_2": 3.40,
    "step_3": 4.10,
    "door_close_start": 4.50,
    "door_thud": 4.80,
    "shot2": 5.50,
    "step_bed_1": 5.60,
    "step_bed_2": 6.30,
    "briefcase_set": 6.80,
    "mattress_sit": 7.60,
    "inhale": 8.60,
    "shot3": 9.50,
    "exhale": 9.60,
    "line1": 11.00,
    "silence_start": 12.40,
    "slow_blink": 12.75,
    "line2": 13.60,
    "stand_shift": 15.00,
    "lcut_steps": 15.30,
    "shot4": 15.50,
    "walk_1": 15.55,
    "walk_2": 16.05,
    "walk_3": 16.55,
    "walk_4": 17.05,
    "shot5": 17.50,
    "tap_squeak": 17.60,
    "water_on": 17.90,
    "splash_1": 19.20,
    "splash_2": 20.60,
    "water_off": 21.40,
    "tap_close": 21.50,
    "droplet_plink": 22.30,
    "fan_bridge": 22.50,
    "shot6a": 23.00,
    "pillow_rustle": 23.05,
    "blink_bed_1": 23.65,
    "blink_bed_2": 24.65,
    "shot6b": 25.50,
    "piano_note_1": 25.50,
    "shot7": 28.50,
    "pan_leo_start": 30.50,
    "piano_phrase": 30.50,
    "scroll_1": 31.50,
    "clock_fade_in": 32.00,
    "scroll_2": 32.80,
    "scroll_3": 33.90,
    "shot8": 34.50,
    "dissolve_end": 35.70,
    "birds_in": 36.00,
    "shot9": 36.00,
    "zico_rustle": 36.50,
    "leo_creak": 37.80,
    "shot10a": 39.50,
    "zico_inhale": 40.20,
    "shot10b": 41.50,
    "piano_low_leo": 41.50,
    "leo_fabric": 41.80,
    "leo_exhale": 42.40,
    "shot11": 44.00,
    "zico_turn": 44.50,
    "piano_look_1": 45.00,
    "leo_turn": 45.60,
    "piano_look_2": 46.40,
    "shot12": 47.50,
    "vignette_in": 47.50,
    "piano_final_chord": 47.60,
    "title_in": 48.00,
    "piano_final_out": 50.50,
    "fade_black_start": 51.00,
    "end": 52.00,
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
}
(ROOT / "timeline.json").write_text(json.dumps(TL, indent=2))

def fmt_srt(s):
    ms = round(max(0.0, s) * 1000)
    hh, ms = divmod(ms, 3600000)
    mm, ms = divmod(ms, 60000)
    ss, ms = divmod(ms, 1000)
    return f"{hh:02d}:{mm:02d}:{ss:02d},{ms:03d}"

srt = [
    f"{i+1}\n{fmt_srt(sp['T0'])} --> {fmt_srt(sp['T1'])}\nZico: {sp['text']}\n"
    for i, sp in enumerate(spans)
]
(ROOT / "out/Why_You_Stay_Up_Late_When_Youre_Tired_Directors_Cut.srt").write_text("\n".join(srt))
print(f"DONE build_timeline.py -> {DUR:.2f}s timeline.json, scene.json, voice/zico.wav, srt")
