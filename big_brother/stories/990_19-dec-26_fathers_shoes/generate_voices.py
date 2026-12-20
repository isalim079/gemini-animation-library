#!/usr/bin/env python3
"""Generate Big Brother (Father's Shoes) 14 lines via Qwen3-TTS-12Hz-1.7B-CustomVoice with full instruct direction!
Strips bracket emotion tags [...] from spoken text (never spoken aloud) and folds them into instruct.
At least 3 takes per line; 5 takes for final line sam_04. Never time-stretches.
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

from huggingface_hub import snapshot_download  # noqa: E402
from qwen_tts import Qwen3TTSModel  # noqa: E402

OUT = ROOT / "voice" / "takes"
OUT.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000

ap = argparse.ArgumentParser()
ap.add_argument("--takes", type=int, default=3)
args = ap.parse_args()

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
snap_root = WS / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-CustomVoice" / "snapshots"
snaps = sorted(snap_root.iterdir()) if snap_root.exists() else []
model_path = str(snaps[0]) if snaps else snapshot_download("Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice", local_files_only=True)
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
t0 = time.time()
model = Qwen3TTSModel.from_pretrained(model_path, device_map=device, dtype=torch.float32, local_files_only=True)
print(f"1.7B-CustomVoice loaded on {device} in {time.time() - t0:.1f}s", flush=True)

for old in OUT.glob("*.wav"):
    old.unlink()


def strip_tags(s):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]+\]", "", s)).strip()


manifest = {}
for ln in lines:
    lid = ln["id"]
    clean_text = strip_tags(ln["text"])
    tags = re.findall(r"\[([^\]]+)\]", ln["text"])
    full_instruct = (", ".join(tags) + ". " if tags else "") + ln["instruct"]
    n_takes = max(args.takes, int(ln.get("takes", args.takes)))
    take_logs = []
    for k in range(n_takes):
        seed = 7300 + 67 * k + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % (2**32))
        t1 = time.time()
        wavs, sr = model.generate_custom_voice(
            text=[clean_text],
            language="english",
            speaker=[ln["voice"]],
            instruct=[full_instruct],
            max_new_tokens=200,
        )
        y = np.asarray(wavs[0], dtype=np.float64)
        if y.ndim > 1:
            y = y.mean(axis=-1)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-42 / 20))[0]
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
        dur = len(y) / SR_OUT
        p = OUT / f"{lid}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        take_logs.append({"file": p.name, "seed": seed, "dur": round(dur, 3)})
        print(f"{p.name:14s} [{ln['who']:10s}/{ln['voice']:8s}] dur={dur:.2f}s ({time.time()-t1:.1f}s) | {clean_text}", flush=True)
    manifest[lid] = {"who": ln["who"], "voice": ln["voice"], "model": "Qwen3-TTS-12Hz-1.7B-CustomVoice", "clean_text": clean_text, "instruct": full_instruct, "takes": take_logs}
    (OUT / "manifest.json").write_text(json.dumps(manifest, indent=2), encoding="utf-8")

print(f"DONE generating all 1.7B directed voice takes.", flush=True)
