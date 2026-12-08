#!/usr/bin/env python3
"""Single source of truth for 994_09-dec-26_poggendorff ("Which Road Is Straight?").

Places ASR-verified Zico voice takes on the 22.00 s clock, extracts word timestamps with
faster-whisper, computes 60 fps lip-sync RMS, and writes:
  - voice/zico.wav       (48 kHz mono stem)
  - scene.json           (numeric 1:1 camera keys per shot)
  - timeline.json        (shots, events, captions, spans, words, rms)
  - out/Which_Road_Is_Straight.srt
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
DUR = 22.00
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

PICK = {
    "Z1_straight": "voice/takes/Z1_straight_1.wav",
    "Z2_pick":     "voice/takes/Z2_pick_2.wav",
    "Z3_easy_b":   "voice/takes/Z3_easy_b_0.wav",
    "Z4_wait_a":   "voice/takes/Z4_wait_a_2.wav",
    "Z5_explain":  "voice/takes/Z5_explain_1.wav",
    "Z6_sure":     "voice/takes/Z6_sure_3.wav",
    "Z7_tomorrow": "voice/takes/Z7_tomorrow_0.wav",
}

PLACE = [
    ("Z1_straight", 0.04),
    ("Z2_pick",     1.48),
    ("Z3_easy_b",   4.60),
    ("Z4_wait_a",   8.10),
    ("Z5_explain",  12.25),
    ("Z6_sure",     16.30),
    ("Z7_tomorrow", 19.35),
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

# Word timestamps via faster-whisper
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

# 1:1 Numeric Camera Shots (22.00 s, 7 shots matching rewritten Dec 9 director script)
# World coords: Zico feet at (0, 0.0, 0.22), head ~y=0.72.
# Road proof board centered at (0, 1.02, -0.06), width 2.20, height 1.26.
# Tall wooden fence centered at (0, 1.02, 0.02), width 0.56, height 1.44.
SCENE = {
    "version": "1.0",
    "unit": "zico_height",
    "fps": FPS,
    "duration": DUR,
    "marks": {
        "zico_home": [0.0, 0.0, 0.22],
        "road_center": [0.0, 1.02, -0.06],
        "fence_center": [0.0, 1.02, 0.02],
        "exit_a": [0.68, 0.96, -0.04],
        "exit_b": [0.68, 1.24, -0.04],
    },
    "shots": [
        {
            "id": "S1_hook",
            "t0": 0.00, "t1": 1.40,
            "preset": "MS", "move": "HOLD_BREATH", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 0.00, "pos": [0.00, 0.72, 4.55], "target": [0.00, 0.64, 0.00], "fov": 33.0, "roll": 0.0, "focus": 4.45, "aper": 46},
                {"t": 1.40, "pos": [0.00, 0.71, 4.35], "target": [0.00, 0.64, 0.00], "fov": 32.5, "roll": 0.0, "focus": 4.25, "aper": 46},
            ],
        },
        {
            "id": "S2_pick",
            "t0": 1.40, "t1": 4.40,
            "preset": "MS", "move": "SLIDER_ROLL", "curve": "hermite",
            "light": "MYSTERIOUS",
            "keys": [
                {"t": 1.40, "pos": [-0.10, 0.72, 4.10], "target": [-0.02, 0.64, 0.00], "fov": 32.0, "roll": 0.0, "focus": 3.95, "aper": 45},
                {"t": 2.90, "pos": [0.10, 0.74, 4.02], "target": [0.10, 0.66, 0.00], "fov": 31.5, "roll": 2.0, "focus": 4.08, "aper": 45},
                {"t": 4.40, "pos": [0.12, 0.72, 3.98], "target": [0.10, 0.64, 0.00], "fov": 31.5, "roll": 2.0, "focus": 4.04, "aper": 45},
            ],
        },
        {
            "id": "S3_pick_b",
            "t0": 4.40, "t1": 7.20,
            "preset": "CU", "move": "PUSH_SNAP", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 4.40, "pos": [0.04, 0.56, 2.75], "target": [0.02, 0.44, 0.22], "fov": 26.0, "roll": 0.0, "focus": 2.53, "aper": 42},
                {"t": 5.05, "pos": [0.06, 0.52, 2.40], "target": [0.04, 0.42, 0.22], "fov": 25.0, "roll": 0.0, "focus": 2.18, "aper": 42},
                {"t": 7.20, "pos": [0.06, 0.52, 2.40], "target": [0.04, 0.42, 0.22], "fov": 25.0, "roll": 0.0, "focus": 2.18, "aper": 42},
            ],
        },
        {
            "id": "S4a_hush",
            "t0": 7.20, "t1": 7.70,
            "preset": "WS_HIGH", "move": "REVEAL_PULL", "curve": "hermite",
            "light": "ANXIOUS",
            "keys": [
                {"t": 7.20, "pos": [0.00, 1.24, 4.25], "target": [0.00, 0.66, 0.00], "fov": 32.5, "roll": -2.6, "focus": 4.28, "aper": 52},
                {"t": 7.70, "pos": [0.00, 1.28, 4.38], "target": [0.00, 0.66, 0.00], "fov": 32.8, "roll": -2.2, "focus": 4.40, "aper": 52},
            ],
        },
        {
            "id": "S4b_reveal",
            "t0": 7.70, "t1": 12.00,
            "preset": "WS_HIGH", "move": "REVEAL_PULL", "curve": "hermite",
            "light": "REVELATION",
            "keys": [
                {"t": 7.70, "pos": [0.00, 1.28, 4.38], "target": [0.00, 0.66, 0.00], "fov": 32.8, "roll": -2.2, "focus": 4.40, "aper": 52},
                {"t": 9.80, "pos": [0.00, 1.36, 4.65], "target": [0.00, 0.66, 0.00], "fov": 33.2, "roll": -0.5, "focus": 4.68, "aper": 54},
                {"t": 12.00, "pos": [0.00, 1.32, 4.78], "target": [0.00, 0.66, 0.00], "fov": 33.5, "roll": 0.0, "focus": 4.80, "aper": 54},
            ],
        },
        {
            "id": "S5_explain",
            "t0": 12.00, "t1": 16.00,
            "preset": "MS", "move": "SLIDER", "curve": "hermite",
            "light": "HAPPY",
            "keys": [
                {"t": 12.00, "pos": [-0.12, 0.72, 4.10], "target": [-0.04, 0.64, 0.04], "fov": 31.5, "roll": 0.0, "focus": 4.00, "aper": 45},
                {"t": 16.00, "pos": [0.12, 0.72, 4.10], "target": [0.04, 0.64, 0.04], "fov": 31.5, "roll": 0.0, "focus": 4.00, "aper": 45},
            ],
        },
        {
            "id": "S6_second_look",
            "t0": 16.00, "t1": 19.00,
            "preset": "CU_LOW", "move": "TILT_RACK", "curve": "hermite",
            "light": "HAPPY",
            "keys": [
                {"t": 16.00, "pos": [0.00, 0.48, 2.90], "target": [0.00, 0.72, -0.02], "fov": 26.5, "roll": 0.0, "focus": 2.95, "aper": 42},
                {"t": 17.30, "pos": [0.00, 0.54, 2.65], "target": [0.00, 0.44, 0.22], "fov": 25.5, "roll": 0.0, "focus": 2.43, "aper": 42},
                {"t": 19.00, "pos": [0.00, 0.56, 2.60], "target": [0.00, 0.44, 0.22], "fov": 25.5, "roll": 0.0, "focus": 2.38, "aper": 42},
            ],
        },
        {
            "id": "S7_tomorrow_loop",
            "t0": 19.00, "t1": 22.00,
            "preset": "CU", "move": "PUSH_TO_LOOP", "curve": "hermite",
            "light": "NORMAL",
            "keys": [
                {"t": 19.00, "pos": [0.00, 0.58, 2.70], "target": [0.00, 0.44, 0.22], "fov": 25.5, "roll": 0.0, "focus": 2.48, "aper": 42},
                {"t": 20.15, "pos": [0.00, 0.56, 2.45], "target": [0.00, 0.44, 0.22], "fov": 24.5, "roll": 0.0, "focus": 2.23, "aper": 42},
                {"t": 22.00, "pos": [0.00, 0.72, 4.55], "target": [0.00, 0.64, 0.00], "fov": 33.0, "roll": 0.0, "focus": 4.45, "aper": 46},
            ],
        },
    ],
}

EVENTS = {
    "hook_chime": 0.00,
    "countdown_start": 1.40,
    "point_a": 1.65,
    "tick_1": 1.60,
    "point_b": 2.35,
    "tick_2": 2.60,
    "tick_3": 3.60,
    "countdown_end": 4.40,
    "pick_b_ding": 4.85,
    "nod_1": 5.55,
    "nod_2": 6.15,
    "silence_start": 7.20,
    "fence_lift": 7.70,
    "reveal_pop": 7.70,
    "road_glow": 12.10,
    "tap_fence": 12.50,
    "tap_eyes": 13.45,
    "bird_fly": 16.60,
    "point_viewer": 19.25,
    "walk_back": 20.65,
    "loop_point": 22.00,
}

CAPTIONS = [
    # Shot 1 uses dedicated top .hook ("WHICH ROAD IS STRAIGHT?" + "A or B?") visible from t=0.00
    {"t0": 1.44, "t1": 4.15, "lines": ["Pick! *A* or *B?*", "*Quick!*"]},
    {"t0": 4.56, "t1": 6.75, "lines": ["Easy! *B!*", "It has to be *B!*"]},
    {"t0": 8.05, "t1": 10.30, "lines": ["Wait... *WHAT?*", "*A?!*"]},
    {"t0": 12.20, "t1": 13.95, "lines": ["The *broken* lines", "trick your brain"]},
    {"t0": 13.98, "t1": 15.80, "lines": ["into seeing the", "road as *bent.*"]},
    {"t0": 16.25, "t1": 18.85, "lines": ["I was so *sure.*", "So *sure!*"]},
    {"t0": 19.30, "t1": 21.15, "lines": ["Another *brain test*", "*tomorrow.*"]},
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

# Write SRT file for deliverables
def fmt_srt(sec):
    ms = round(sec * 1000)
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

srt_lines = []
for idx, sp in enumerate(spans, 1):
    srt_lines.append(f"{idx}\n{fmt_srt(sp['T0'])} --> {fmt_srt(sp['T1'])}\n{sp['text']}\n")
(ROOT / "out" / "Which_Road_Is_Straight.srt").write_text("\n".join(srt_lines))

print("TIMELINE BUILT:", DUR, "s |", nf, "frames")
for sp in spans:
    print(f"  {sp['id']:12s} {sp['T0']:5.2f} -> {sp['T1']:5.2f} | {sp['text']}")
