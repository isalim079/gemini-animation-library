#!/usr/bin/env python3
"""Generate voice takes for 996_07-dec-26_mcgurk with cached Qwen3-TTS 0.6B-CustomVoice on MPS.

Zico = aiden, TV mouth = ryan (one engine for every voice, per the master guide §11.3).
Each line gets N seeded takes in voice/takes/<id>_<k>.wav so a pick is reproducible.
Usage: python generate_voices.py [--takes 3] [--only Z2_da,TV_ba]
"""
import argparse
import json
import os
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")
from qwen_tts import Qwen3TTSModel  # noqa: E402

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "voice" / "takes"
OUT.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000

ap = argparse.ArgumentParser()
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--only", default="")
args = ap.parse_args()
only = set(filter(None, args.only.split(",")))

lines = json.loads((ROOT / "lines.json").read_text())
t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice",
    device_map="mps" if torch.backends.mps.is_available() else "cpu",
    dtype=torch.float32,
)
print(f"model loaded in {time.time() - t0:.1f}s", flush=True)

for ln in lines:
    if only and ln["id"] not in only:
        continue
    for k in range(args.takes):
        seed = 1000 + 17 * k + sum(map(ord, ln["id"]))
        torch.manual_seed(seed)
        np.random.seed(seed % 2**32)
        t1 = time.time()
        wavs, sr = model.generate_custom_voice(text=[ln["tts"]], language="english", speaker=[ln["voice"]], max_new_tokens=360)
        y = wavs[0].astype(np.float64)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-40 / 20))[0]
        if len(idx):
            pad = round(0.03 * sr)
            y = y[max(0, idx[0] - pad): min(len(y), idx[-1] + pad)]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        n = round(0.01 * SR_OUT)
        if len(y) > 2 * n:
            y[:n] *= np.linspace(0, 1, n)
            y[-n:] *= np.linspace(1, 0, n)
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        p = OUT / f"{ln['id']}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        print(f"{p.name:16s} seed={seed} dur={len(y)/SR_OUT:.2f}s ({time.time()-t1:.1f}s) | {ln['tts']}", flush=True)
