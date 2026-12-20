#!/usr/bin/env python3
"""Clone the authorized Big Brother narrator voice (big_brother_narrator_reference.mp3)
using Qwen3-TTS-12Hz-1.7B-Base (offline) to generate:
  1. A ~9s standalone demo: output_video/big_brother/narrator_demos/00_CLONED_big_brother_narrator.wav
  2. All 8 narrator lines (N1-N8, 3 takes each) for Big Brother 989 (The Empty Chair).
"""
import argparse
import json
import os
import re
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent.parent.parent
os.environ["HF_HOME"] = str(WS / ".cache" / "huggingface")
os.environ["HF_HUB_OFFLINE"] = "1"

from qwen_tts import Qwen3TTSModel  # noqa: E402

REF_WAV = ROOT / "voice" / "ref_narrator_12s.wav"
REF_TEXT = (
    "Every evening at seven, the clock on the wall ticked a little louder than it used to. "
    "She set two plates on the table anyway, smoothing the tablecloth with slow, practiced hands."
)
OUT_TAKES = ROOT / "voice" / "takes"
DEMO_OUT = WS / "output_video" / "big_brother" / "narrator_demos" / "00_CLONED_big_brother_narrator.wav"
SR_OUT = 48000

ap = argparse.ArgumentParser()
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--demo-only", action="store_true")
ap.add_argument("--only", default="", help="Comma-separated line IDs to generate (e.g. N7,N9)")
args = ap.parse_args()

model_path = str(WS / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-Base" / "snapshots" / "main")
device = "cuda" if torch.cuda.is_available() else "cpu"
torch.set_num_threads(max(1, os.cpu_count() or 8))

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(model_path, device_map=device, dtype=torch.float32, local_files_only=True)
print(f"Loaded 1.7B-Base on {device} in {time.time()-t0:.1f}s", flush=True)

# Precompute reusable voice clone prompt once for speed & consistency
prompt_items = model.create_voice_clone_prompt(ref_audio=str(REF_WAV), ref_text=REF_TEXT, x_vector_only_mode=False)
print("Voice clone prompt created from big_brother_narrator_reference.mp3", flush=True)


def post_wav(wav, sr):
    y = np.asarray(wav, dtype=np.float64)
    if y.ndim > 1:
        y = y.mean(axis=-1)
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * 10 ** (-44 / 20))[0]
    if len(idx):
        y = y[max(0, idx[0] - round(0.025 * sr)) : min(len(y), idx[-1] + round(0.065 * sr))]
    g = np.gcd(sr, SR_OUT)
    y = signal.resample_poly(y, SR_OUT // g, sr // g)
    n = round(0.008 * SR_OUT)
    if len(y) > 2 * n:
        y[:n] *= np.linspace(0, 1, n)
        y[-n:] *= np.linspace(1, 0, n)
    y *= 10 ** (-2.5 / 20) / (np.max(np.abs(y)) + 1e-9)
    return y


# 1. Generate standalone ~9s demo clip first (skip when --only is specified)
if not args.only:
    DEMO_OUT.parent.mkdir(parents=True, exist_ok=True)
    torch.manual_seed(9501)
    np.random.seed(9501)
    t1 = time.time()
    demo_text = "There was a mother who waited for her son every evening. He lived far from home, but she still set the table for two."
    wavs, sr = model.generate_voice_clone(text=[demo_text], language="english", voice_clone_prompt=prompt_items, max_new_tokens=300)
    y_demo = post_wav(wavs[0], sr)
    sf.write(str(DEMO_OUT), y_demo, SR_OUT, subtype="PCM_24")
    print(f"DEMO -> {DEMO_OUT.name} dur={len(y_demo)/SR_OUT:.2f}s ({time.time()-t1:.1f}s)", flush=True)

if args.demo_only:
    raise SystemExit(0)

# 2. Generate narrator lines (3 takes each) for The Empty Chair
only_ids = {x.strip() for x in args.only.split(",") if x.strip()} if args.only else None
lines = [ln for ln in json.loads((ROOT / "lines.json").read_text(encoding="utf-8")) if ln["who"] == "narrator" and (only_ids is None or ln["id"] in only_ids)]
for ln in lines:
    lid = ln["id"]
    clean_text = re.sub(r"\s+", " ", re.sub(r"\[[^\]]+\]", "", ln["text"])).strip()
    for old in OUT_TAKES.glob(f"{lid}_*.wav"):
        old.unlink()
    for k in range(args.takes):
        seed = 9600 + 53 * k + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % (2**32))
        t2 = time.time()
        wavs, sr = model.generate_voice_clone(text=[clean_text], language="english", voice_clone_prompt=prompt_items, max_new_tokens=380)
        y = post_wav(wavs[0], sr)
        p = OUT_TAKES / f"{lid}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        print(f"{p.name:10s} [CLONED narrator] dur={len(y)/SR_OUT:.2f}s ({time.time()-t2:.1f}s) | {clean_text}", flush=True)

print("DONE cloning Big Brother narrator lines!", flush=True)
