#!/usr/bin/env python3
"""Single source of truth for Tiny Transistor Ep. 4 (991_08-dec-26_t1_vs_capacitor).

Places expressive Qwen3-TTS 1.7B-VoiceDesign takes (1.00x natural pace, zero stretch,
zero pitch resample) with genuine 0.34-0.50 s conversational breathing gaps between
every dialogue turn across 33.00 s.
"""
import json
import re
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent
SR, FPS = 48000, 60
DUR = 33.00
N = round(DUR * SR)
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

# Selected 1.7B-VoiceDesign takes (p_real 0.77..0.98, 1.00x, >= 0.34s breathing gaps!)
PLACEMENT = {
    "T1_1_whoa":     ("voice/takes_vd/T1_1_whoa_1.wav",     0.04),  # -> 2.10 (gap 0.38s)
    "C1_1_saved":    ("voice/takes_vd/C1_1_saved_1.wav",    2.48),  # -> 5.27 (gap 0.35s)
    "T1_2_saved":    ("voice/takes_vd/T1_2_saved_1.wav",    5.62),  # -> 7.53 (gap 0.35s)
    "T1_3_takethis": ("voice/takes_vd/T1_3_takethis_1.wav", 7.88),  # -> 8.92 (gap 0.50s charge tension)
    "C1_2_gladly":   ("voice/takes_vd/C1_2_gladly_1.wav",   9.42),  # -> 10.15 (gap 0.35s before 10.50s click)
    # 10.50s mechanical click -> 10.52..11.34 = 0.82s TOTAL DIGITAL SILENCE!
    "T1_4_where":    ("voice/takes_vd/T1_4_where_0.wav",   11.34),  # -> 13.26 (gap 0.42s)
    "C1_3_myturn":   ("voice/takes_vd/C1_3_myturn_1.wav",  13.68),  # -> 14.56 (0.12s beat into massive blast!)
    "T1_5_aaaah":    ("voice/takes_vd/T1_5_aaaah_0.wav",   14.84),  # -> 16.52 (real 1.68s scream!)
    "T1_6_make":     ("voice/takes_vd/T1_6_make_0.wav",    18.15),  # -> 20.79 (gap 0.36s)
    "C1_4_nope":     ("voice/takes_vd/C1_4_nope_1.wav",    21.15),  # -> 21.62 (gap 0.34s)
    "T1_7_store":    ("voice/takes_vd/T1_7_store_1.wav",   21.96),  # -> 22.92 (gap 0.34s)
    "C1_5_exactly":  ("voice/takes_vd/C1_5_exactly_1.wav", 23.26),  # -> 24.26 (gap 0.44s)
    "T1_8_next":     ("voice/takes_vd/T1_8_next_1.wav",    24.70),  # -> 27.26 (gap 0.38s)
    "C1_6_forgot":   ("voice/takes_vd/C1_6_forgot_1.wav",  27.64),  # -> 30.36 (gap 0.34s)
    "T1_9_what":     ("voice/takes_vd/T1_9_what_1.wav",    30.70),  # -> 31.34 (gap 0.36s before spark zap!)
    "T1_10_notagain":("voice/takes_vd/T1_10_notagain_1.wav",31.82), # -> 32.62 (0.38s room before 33.00 loop)
}

def load_clean(rel_path):
    y, sr = sf.read(str(ROOT / rel_path), always_2d=False)
    y = (y.mean(axis=1) if y.ndim > 1 else y).astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    y = signal.sosfilt(signal.butter(2, 75, "highpass", fs=SR, output="sos"), y)
    n_in = min(len(y) // 8, round(0.008 * SR))
    n_out = min(len(y) // 4, round(0.025 * SR))
    if n_in > 2:
        y[:n_in] *= np.linspace(0, 1, n_in)
    if n_out > 2:
        y[-n_out:] *= np.linspace(1, 0, n_out)
    return y

t1_stem = np.zeros(N)
c1_stem = np.zeros(N)
spans = []
asr = WhisperModel("base.en", device="cpu", compute_type="int8")

for lid, (rel_path, t0) in PLACEMENT.items():
    y = load_clean(rel_path)
    spk = LINES[lid]["speaker"]
    i0 = round(t0 * SR)
    n = min(len(y), N - i0)
    if spk == "t1":
        t1_stem[i0:i0 + n] += y[:n]
    else:
        c1_stem[i0:i0 + n] += y[:n]
    dur_clip = n / SR
    with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
        sf.write(tmp.name, y[:n], SR)
        segs, _ = asr.transcribe(tmp.name, language="en", word_timestamps=True, beam_size=5)
        hw = [(w.start, w.end) for s in segs for w in s.words]
    toks = LINES[lid]["tts"].split()
    if len(hw) != len(toks):
        a, b = (hw[0][0], hw[-1][1]) if hw else (0.02, dur_clip)
        weights = [max(2, len(re.sub(r"\W", "", w))) for w in toks]
        c = np.cumsum([0] + weights) / sum(weights)
        hw = [(a + (b - a) * c[i], a + (b - a) * c[i + 1]) for i in range(len(toks))]
    words = [
        {"w": tok, "t0": round(t0 + s, 3), "t1": round(t0 + min(e, dur_clip), 3)}
        for tok, (s, e) in zip(toks, hw) if s < dur_clip
    ]
    spans.append({
        "id": lid,
        "speaker": spk,
        "text": LINES[lid]["tts"],
        "T0": round(t0, 3),
        "T1": round(t0 + dur_clip, 3),
        "words": words,
    })

sf.write(str(ROOT / "voice/t1.wav"), t1_stem, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/c1.wav"), c1_stem, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/voices_mix.wav"), np.clip(t1_stem + c1_stem, -0.98, 0.98), SR, subtype="PCM_24")

def env_rms(stem):
    hop = SR // FPS
    nf = round(DUR * FPS)
    rms = [float(np.sqrt(np.mean(stem[f * hop:(f + 1) * hop] ** 2))) for f in range(nf)]
    nz = [r for r in rms if r > 1e-5]
    pk = np.percentile(nz, 95) if nz else 1.0
    return [round(min(1.0, r / pk), 3) for r in rms]

# 1:1 Numeric Continuous Camera Spline across 33.00 s (loop-locked t = 0.00 === t = 33.00!)
CAMERA_KEYS = [
    {"t": 0.00,  "p": [-0.02, 0.74, 2.84], "l": [-0.02, 0.44, 0.00], "f": 39.0},
    {"t": 1.80,  "p": [-0.06, 0.72, 2.74], "l": [-0.06, 0.42, 0.00], "f": 38.5},
    {"t": 2.65,  "p": [ 0.20, 0.70, 2.26], "l": [ 0.24, 0.44, 0.00], "f": 36.0},
    {"t": 5.55,  "p": [ 0.04, 0.72, 2.66], "l": [ 0.02, 0.44, 0.00], "f": 38.0},
    {"t": 7.80,  "p": [-0.02, 0.74, 2.76], "l": [-0.02, 0.44, 0.00], "f": 38.5},
    {"t": 9.50,  "p": [ 0.02, 0.72, 2.74], "l": [ 0.02, 0.44, 0.00], "f": 38.5},
    {"t": 10.45, "p": [ 0.00, 0.71, 2.66], "l": [ 0.00, 0.44, 0.00], "f": 37.5},
    {"t": 10.56, "p": [-0.02, 0.70, 2.62], "l": [-0.02, 0.44, 0.00], "f": 37.0},
    {"t": 13.60, "p": [ 0.18, 0.68, 2.22], "l": [ 0.24, 0.44, 0.00], "f": 35.5},
    {"t": 14.68, "p": [-0.02, 0.74, 2.86], "l": [-0.04, 0.44, 0.00], "f": 39.0},
    {"t": 16.08, "p": [-0.36, 0.72, 2.48], "l": [-0.56, 0.46,-0.10], "f": 37.5},
    {"t": 17.85, "p": [-0.38, 0.66, 2.44], "l": [-0.54, 0.36,-0.10], "f": 37.0},
    {"t": 18.30, "p": [-0.04, 0.72, 2.74], "l": [-0.02, 0.44, 0.00], "f": 38.5},
    {"t": 24.10, "p": [-0.02, 0.72, 2.72], "l": [-0.02, 0.44, 0.00], "f": 38.0},
    {"t": 24.90, "p": [-0.10, 0.66, 2.16], "l": [-0.10, 0.36, 0.22], "f": 35.5},
    {"t": 27.10, "p": [-0.06, 0.68, 2.28], "l": [-0.04, 0.38, 0.14], "f": 36.0},
    {"t": 27.70, "p": [ 0.00, 0.72, 2.74], "l": [ 0.00, 0.44, 0.00], "f": 38.5},
    {"t": 31.65, "p": [-0.02, 0.74, 2.80], "l": [-0.02, 0.44, 0.00], "f": 38.8},
    {"t": 33.00, "p": [-0.02, 0.74, 2.84], "l": [-0.02, 0.44, 0.00], "f": 39.0},
]

SCENE = {"version": "1.0", "fps": FPS, "duration": DUR, "cameraKeys": CAMERA_KEYS}
(ROOT / "scene.json").write_text(json.dumps(SCENE, indent=2))

TIMELINE = {
    "fps": FPS,
    "duration": DUR,
    "events": {
        "cold_open_blast": 0.00,
        "t1_skid_stop": 1.90,
        "c1_reveal_hum": 2.40,
        "beam_start": 7.86,
        "overcharge_peak": 9.35,
        "silence_click": 10.50,
        "silence_end": 11.34,
        "full_release": 14.68,
        "wall_crash": 16.08,
        "dizzy_start": 18.10,
        "exactly_click": 23.30,
        "choice_sting": 24.60,
        "c1_tap_side": 31.10,
        "leftover_zap": 31.70,
    },
    "banners": [
        {"t0": 0.00,  "t1": 2.35, "html": "<span class='k'>CAPACITOR</span> STORED IT?!", "cls": "blue", "top": 205},
        {"t0": 2.42,  "t1": 7.70, "html": "HE <span class='k'>SAVED</span> IT?!", "cls": "blue", "top": 215},
        {"t0": 7.75,  "t1": 10.46,"html": "<span class='k'>BAD IDEA,</span> T1.", "cls": "danger", "top": 215},
        # 10.50..14.66: ZERO on-screen text per script!
        {"t0": 14.66, "t1": 18.05,"html": "<span class='k'>FULL</span> RELEASE!", "cls": "blue", "top": 205},
        {"t0": 18.10, "t1": 24.50,"html": "<span class='k'>CAPACITOR:</span> STORES<span class='sub'>TRANSISTOR: CONTROLS</span>", "cls": "blue", "top": 190},
        {"t0": 24.55, "t1": 27.50,"html": "<span class='k'>RESISTOR</span> OR <span class='k'>LED?</span><span class='sub'>COMMENT ONE</span>", "cls": "", "top": 190},
        {"t0": 27.55, "t1": 33.16,"html": "T1 FIGHTS THE <span class='k'>NEXT</span> COMPONENT<span class='sub'>SUBSCRIBE</span>", "cls": "", "top": 185},
    ],
    "spans": spans,
    "t1Rms": env_rms(t1_stem),
    "c1Rms": env_rms(c1_stem),
    "cameraKeys": CAMERA_KEYS,
}
(ROOT / "timeline.json").write_text(json.dumps(TIMELINE, indent=2))
print("BUILT 1.7B EXPRESSIVE TIMELINE WITH BREATHING GAPS:", DUR, "s")
prev_end = 0.0
for sp in spans:
    gap = sp["T0"] - prev_end
    print(f"  {sp['id']:16s} [{sp['speaker']}] gap={gap:+.2f}s  {sp['T0']:5.2f} -> {sp['T1']:5.2f} | {sp['text']}")
    prev_end = sp["T1"]
