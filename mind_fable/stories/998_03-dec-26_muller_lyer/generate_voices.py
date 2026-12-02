#!/usr/bin/env python3
"""Generate all voice lines for 998_03-dec-26_muller_lyer using cached Qwen3-TTS on MPS."""
import os
import time
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from scipy import signal

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")

from qwen_tts import Qwen3TTSModel

OUT = WS / "mind_fable/stories/998_03-dec-26_muller_lyer/voice"
OUT.mkdir(parents=True, exist_ok=True)

LINES = [
    ("01_hook",  "ryan", "Which line is longer, top or bottom?"),
    ("02_pick",  "ryan", "Pick now. Don't think too long."),
    ("03_zico",  "ryan", "Zico picks the top one. It looks much longer."),
    ("04_fins",  "ryan", "Watch. The fins come off."),
    ("05_same",  "ryan", "Same length. Top and bottom are the same."),
    ("06_brain", "ryan", "Your brain sees the fins, so it fixes the length for you."),
    ("07_study", "ryan", "Muller-Lyer showed this in 1889."),
    ("08_loop",  "ryan", "Try it on a friend. Which line did they pick?"),
]

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
    device_map="mps" if torch.backends.mps.is_available() else "cpu",
    dtype=torch.float32,
)
print(f"Model loaded in {time.time() - t0:.1f}s")

texts = [t for _, _, t in LINES]
speakers = [sp for _, sp, _ in LINES]
t1 = time.time()
wavs, sr = model.generate_custom_voice(
    text=texts,
    language="english",
    speaker=speakers,
)
print(f"Generated {len(wavs)} lines in {time.time() - t1:.1f}s @ {sr}Hz")

SR_OUT = 48000
for (name, sp, text), wav in zip(LINES, wavs):
    y = wav.astype(np.float64)
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * (10 ** (-40 / 20)))[0]
    if len(idx):
        pad = round(0.03 * sr)
        y = y[max(0, idx[0] - pad):min(len(y), idx[-1] + pad)]
    g = np.gcd(sr, SR_OUT)
    y48 = signal.resample_poly(y, SR_OUT // g, sr // g)
    n = round(0.01 * SR_OUT)
    if len(y48) > 2 * n:
        y48[:n] *= np.linspace(0, 1, n)
        y48[-n:] *= np.linspace(1, 0, n)
    y48 *= (10 ** (-3.0 / 20.0)) / (np.max(np.abs(y48)) + 1e-9)
    p = OUT / f"{name}.wav"
    sf.write(str(p), y48, SR_OUT, subtype="PCM_16")
    print(f"  {p.name:14s} ({sp:5s}) dur={len(y48)/SR_OUT:.2f}s | {text}")
