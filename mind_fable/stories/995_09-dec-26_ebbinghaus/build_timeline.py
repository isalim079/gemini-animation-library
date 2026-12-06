#!/usr/bin/env python3
"""Single source of truth for 995_09-dec-26_ebbinghaus ("Which Pizza Looks Bigger?").

Places ASR-verified Zico voice takes on the 18.00 s clock, extracts word timestamps with
faster-whisper, computes 60 fps lip-sync RMS, and writes:
  - voice/zico.wav   (48 kHz mono stem)
  - scene.json       (numeric 1:1 camera keys per shot, §7.7)
  - timeline.json    (shots, events, captions, lights, sfx, music)
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent
SR, FPS = 48000, 60
DUR = 18.00
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

PICK = {
    "Z1_bigger":  "voice/takes/Z1_bigger_1.wav",
    "Z2_choice":  "voice/takes/Z2_choice_3.wav",
    "Z3_wait":    "voice/takes/Z3_wait_1.wav",
    "Z4_same":    "voice/takes/Z4_same_1.wav",
    "Z5_explain": "voice/takes/Z5_explain_1.wav",
    "Z6_loop":    "voice/takes/Z6_loop_3.wav",
}

PLACE = [
    ("Z1_bigger",  0.00),
    ("Z2_choice",  2.20),
    ("Z3_wait",    4.80),
    ("Z4_same",    7.20),
    ("Z5_explain", 9.80),
    ("Z6_loop",    13.80),
]

def load_wav(p):
    y, sr = sf.read(str(ROOT / p))
    assert sr == SR
    return y.astype(np.float64) if y.ndim == 1 else y.mean(1)

zico = np.zeros(N)
spans = []
for lid, t0 in PLACE:
    y = load_wav(PICK[lid])
    i0 = round(t0 * SR)
    n = min(len(y), N - i0)
    zico[i0:i0 + n] += y[:n]
    spans.append({
        "id": lid,
        "speaker": "zico",
        "text": LINES[lid]["text"],
        "T0": round(t0, 3),
        "T1": round(t0 + n / SR, 3),
    })

sf.write(str(ROOT / "voice/zico.wav"), zico, SR, subtype="PCM_24")

# Word timestamps
asr = WhisperModel("base.en", device="cpu", compute_type="int8")

def words_for(lid, t0, clip_len):
    segs, _ = asr.transcribe(str(ROOT / PICK[lid]), language="en", word_timestamps=True, beam_size=5)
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

# 60 fps RMS lip-sync envelope
hop = SR // FPS
nf = round(DUR * FPS)
rms = [float(np.sqrt(np.mean(zico[f * hop:(f + 1) * hop] ** 2))) for f in range(nf)]
nz = [r for r in rms if r > 1e-5]
pk = np.percentile(nz, 95) if nz else 1.0
rms = [round(min(1.0, r / pk), 3) for r in rms]

# 1:1 Numeric Camera Shots (18.0 s tight pacing, matching 7-shot merged script)
# Note: world coords (1 unit = Zico height): table y=0, left tiny plate x=-0.33, right huge plate x=+0.29, Zico at (0, -0.02, -0.34)
SCENE = {
    "version": "1.0",
    "unit": "zico_height",
    "fps": FPS,
    "duration": DUR,
    "marks": {
        "zico_home": [0.0, 0.24, -0.34],
        "left_plate": [-0.40, 0.10, 0.42],
        "right_plate": [0.36, 0.10, 0.42],
        "center_table": [0.0, 0.10, 0.42],
    },
    "shots": [
        {
            "id": "S1_hook",
            "t0": 0.00, "t1": 2.20,
            "preset": "MS", "move": "PUSH_SNAP", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 0.00, "pos": [0.0, 1.48, 4.30], "target": [0.0, 0.34, 0.0], "fov": 35.0, "roll": 0.0, "focus": 4.45, "aper": 44},
                {"t": 2.20, "pos": [0.0, 1.42, 4.06], "target": [0.0, 0.34, 0.0], "fov": 34.0, "roll": 0.0, "focus": 4.20, "aper": 44},
            ],
        },
        {
            "id": "S2a_left_pulse",
            "t0": 2.20, "t1": 2.85,
            "preset": "CU", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 2.20, "pos": [-0.38, 1.72, 1.72], "target": [-0.38, 0.24, 0.28], "fov": 21.0, "roll": 0.0, "focus": 2.06, "aper": 42},
                {"t": 2.85, "pos": [-0.38, 1.69, 1.67], "target": [-0.38, 0.24, 0.28], "fov": 20.6, "roll": 0.0, "focus": 2.00, "aper": 42},
            ],
        },
        {
            "id": "S2b_right_pulse",
            "t0": 2.85, "t1": 3.45,
            "preset": "CU", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 2.85, "pos": [0.35, 1.82, 1.88], "target": [0.35, 0.12, 0.26], "fov": 22.0, "roll": 0.0, "focus": 2.28, "aper": 42},
                {"t": 3.45, "pos": [0.35, 1.79, 1.82], "target": [0.35, 0.12, 0.26], "fov": 21.6, "roll": 0.0, "focus": 2.22, "aper": 42},
            ],
        },
        {
            "id": "S2c_zico_commit",
            "t0": 3.45, "t1": 4.00,
            "preset": "CU", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 3.45, "pos": [0.0, 0.96, 2.38], "target": [0.0, 0.48, -0.34], "fov": 24.5, "roll": 0.0, "focus": 2.75, "aper": 42},
                {"t": 4.00, "pos": [0.0, 0.95, 2.32], "target": [0.0, 0.48, -0.34], "fov": 24.5, "roll": 0.0, "focus": 2.69, "aper": 42},
            ],
        },
        {
            "id": "S3a_ruler_left",
            "t0": 4.00, "t1": 5.15,
            "preset": "INSERT", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "MYSTERIOUS",
            "keys": [
                {"t": 4.00, "pos": [-0.22, 1.12, 2.85], "target": [-0.22, 0.36, 0.05], "fov": 29.0, "roll": 0.0, "focus": 2.90, "aper": 42},
                {"t": 5.15, "pos": [-0.24, 1.08, 2.75], "target": [-0.24, 0.36, 0.05], "fov": 28.5, "roll": 0.0, "focus": 2.80, "aper": 42},
            ],
        },
        {
            "id": "S3b_ruler_right",
            "t0": 5.15, "t1": 6.50,
            "preset": "CU", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "ANXIOUS",
            "keys": [
                {"t": 5.15, "pos": [0.16, 1.12, 2.90], "target": [0.16, 0.38, 0.05], "fov": 29.0, "roll": 0.0, "focus": 2.95, "aper": 42},
                {"t": 6.50, "pos": [0.06, 1.08, 2.82], "target": [0.06, 0.42, -0.04], "fov": 29.0, "roll": 0.0, "focus": 2.88, "aper": 42},
            ],
        },
        {
            "id": "S4a_top_measure",
            "t0": 6.50, "t1": 7.35,
            "preset": "TOP_DIAGRAM", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "REVELATION",
            "keys": [
                {"t": 6.50, "pos": [0.0, 2.45, 1.80], "target": [0.0, 0.16, 0.26], "fov": 31.0, "roll": 0.0, "focus": 2.75, "aper": 50},
                {"t": 7.35, "pos": [0.0, 2.35, 1.72], "target": [0.0, 0.16, 0.26], "fov": 30.0, "roll": 0.0, "focus": 2.65, "aper": 50},
            ],
        },
        {
            "id": "S4b_overlap_lock",
            "t0": 7.35, "t1": 9.00,
            "preset": "CU", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "REVELATION",
            "keys": [
                {"t": 7.35, "pos": [0.0, 1.38, 3.00], "target": [0.0, 0.20, 0.04], "fov": 29.0, "roll": 0.0, "focus": 3.12, "aper": 44},
                {"t": 9.00, "pos": [0.0, 1.36, 2.94], "target": [0.0, 0.20, 0.04], "fov": 28.8, "roll": 0.0, "focus": 3.06, "aper": 44},
            ],
        },
        {
            "id": "S5_explain",
            "t0": 9.00, "t1": 13.50,
            "preset": "MS", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "HAPPY",
            "keys": [
                {"t": 9.00,  "pos": [0.0, 1.46, 4.20], "target": [0.0, 0.34, 0.0], "fov": 35.0, "roll": 0.0, "focus": 4.35, "aper": 45},
                {"t": 13.50, "pos": [0.0, 1.38, 3.92], "target": [0.0, 0.36, 0.0], "fov": 34.0, "roll": 0.0, "focus": 4.05, "aper": 45},
            ],
        },
        {
            "id": "S6_pull_back",
            "t0": 13.50, "t1": 16.20,
            "preset": "REVEAL_PULL", "move": "REVEAL_PULL", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 13.50, "pos": [0.0, 1.38, 3.92], "target": [0.0, 0.36, 0.0], "fov": 34.0, "roll": 0.0, "focus": 4.05, "aper": 45},
                {"t": 16.20, "pos": [0.0, 1.48, 4.30], "target": [0.0, 0.34, 0.0], "fov": 35.0, "roll": 0.0, "focus": 4.45, "aper": 44},
            ],
        },
        {
            "id": "S7_loop_cut",
            "t0": 16.20, "t1": 18.00,
            "preset": "MS", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 16.20, "pos": [0.0, 1.48, 4.30], "target": [0.0, 0.34, 0.0], "fov": 35.0, "roll": 0.0, "focus": 4.45, "aper": 44},
                {"t": 18.00, "pos": [0.0, 1.48, 4.30], "target": [0.0, 0.34, 0.0], "fov": 35.0, "roll": 0.0, "focus": 4.45, "aper": 44},
            ],
        },
    ],
}

EVENTS = {
    "hook_pop": 0.00,
    "countdown_start": 0.00,
    "countdown_end": 2.20,
    "pulse_left": 2.25,
    "pulse_right": 2.90,
    "ruler_in": 4.10,
    "measure_left": 4.30,
    "measure_right": 5.30,
    "match_ding": 6.05,
    "plates_out": 6.55,
    "align_side": 6.95,
    "overlap_click": 7.35,
    "overlap_end": 8.85,
    "plates_return": 9.15,
    "sweep_away": 13.55,
    "knock1": 16.25,
    "knock2": 16.43,
    "loop_point": 17.60,
}

# Lower-center captions + big Shot 2/3/4/6 callouts synced to Zico's exact speech
CAPTIONS = [
    # Shot 1 uses dedicated top .hook ("WHICH PIZZA IS BIGGER?") + countdown bar visible from t=0.00!
    {"t0": 2.20, "t1": 2.82, "lines": ["*LEFT?*"]},
    {"t0": 2.85, "t1": 3.95, "lines": ["...or *RIGHT?*"]},
    {"t0": 4.78, "t1": 6.45, "lines": ["*WAIT...* what?"]},
    {"t0": 6.85, "t1": 7.55, "lines": ["SAME SIZE"]},
    {"t0": 7.58, "t1": 8.95, "lines": ["*EXACTLY.*"]},
    {"t0": 9.78, "t1": 11.45, "lines": ["Your brain doesn't", "measure *SIZE.*"]},
    {"t0": 11.48, "t1": 13.45, "lines": ["It compares what's", "*AROUND* it."]},
    {"t0": 13.78, "t1": 16.15, "lines": ["So... which one", "*LOOKS* bigger?"]},
]

TIMELINE = {
    "fps": FPS,
    "duration": DUR,
    "events": EVENTS,
    "spans": spans,
    "words": words,
    "rms": rms,
    "captions": CAPTIONS,
    "shots": SCENE["shots"],
}

(ROOT / "scene.json").write_text(json.dumps(SCENE, indent=2))
(ROOT / "timeline.json").write_text(json.dumps(TIMELINE, indent=2))

print("TIMELINE BUILT:", DUR, "s |", nf, "frames")
for sp in spans:
    print(f"  {sp['id']:12s} {sp['T0']:5.2f} -> {sp['T1']:5.2f} | {sp['text']}")
