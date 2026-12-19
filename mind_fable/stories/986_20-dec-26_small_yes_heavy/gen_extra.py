#!/usr/bin/env python3
"""Generate extra takes for chosen lines with alternate punctuation (same words), written as
voice/takes/{lid}_{k}.wav with k starting at 3. Re-seeded per take; never time-stretches."""
import json
import os
import sys
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent.parent.parent
os.environ.setdefault("HF_HOME", str(WS / ".cache" / "huggingface"))
from qwen_tts import Qwen3TTSModel  # noqa: E402

OUT = ROOT / "voice" / "takes"
SR_OUT = 48000
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}

# (line_id, text_variant, start_index)
JOBS = [
    ("leo_03", "Tenth?!", 3),
    ("leo_03", "Tenth??", 4),
    ("leo_03", "Tenth?!", 5),
    ("zico_04", "Was it? Or was it the tenth yes... today?", 3),
    ("zico_04", "Was it? Or was it the tenth 'yes' today?", 4),
    ("zico_04", "Was it? Or was it the tenth yes, today?", 5),
]

device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
try:
    torch.set_num_threads(max(1, os.cpu_count() or 8))
except Exception:
    pass
t0 = time.time()
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map=device, dtype=torch.float32)
print(f"model loaded in {time.time() - t0:.1f}s", flush=True)

for lid, text, k in JOBS:
    ln = lines[lid]
    seed = 9000 + 37 * k + sum(map(ord, lid))
    torch.manual_seed(seed)
    np.random.seed(seed % (2**32))
    t1 = time.time()
    wavs, sr = model.generate_custom_voice(
        text=[text], language="english", speaker=[ln["voice"]], max_new_tokens=280,
    )
    y = np.asarray(wavs[0], dtype=np.float64)
    if y.ndim > 1:
        y = y.mean(axis=-1)
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * 10 ** (-40 / 20))[0]
    if len(idx):
        pad = round(0.025 * sr)
        y = y[max(0, idx[0] - pad) : min(len(y), idx[-1] + pad)]
    g = np.gcd(sr, SR_OUT)
    y = signal.resample_poly(y, SR_OUT // g, sr // g)
    n = round(0.008 * SR_OUT)
    if len(y) > 2 * n:
        y[:n] *= np.linspace(0, 1, n)
        y[-n:] *= np.linspace(1, 0, n)
    y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
    p = OUT / f"{lid}_{k}.wav"
    sf.write(str(p), y, SR_OUT, subtype="PCM_24")
    print(f"{p.name:12s} [{text}] dur={len(y)/SR_OUT:.2f}s ({time.time()-t1:.1f}s)", flush=True)
print("DONE extra takes", flush=True)
