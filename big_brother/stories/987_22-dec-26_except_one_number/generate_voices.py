#!/usr/bin/env python3
"""Generate Dad, Narrator, and Arif dialogue takes via Qwen3-TTS-12Hz-1.7B-VoiceDesign (offline cached).
CRITICAL ZERO-CUTOFF PROTECTION:
  - max_new_tokens=420 so generation never truncates mid-sentence
  - Gentle -52 dB trim threshold + generous 0.24s right tail pad so whispers, breaths, and final consonants NEVER cut off
  - Tags are performed via `instruct`, never spoken aloud.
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

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent.parent.parent
os.environ["HF_HOME"] = str(WS / ".cache" / "huggingface")
os.environ["HF_HUB_OFFLINE"] = "1"

from qwen_tts import Qwen3TTSModel  # noqa: E402

OUT = ROOT / "voice" / "takes"
SEL = ROOT / "voice" / "selected"
OUT.mkdir(parents=True, exist_ok=True)
SEL.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000

ap = argparse.ArgumentParser()
ap.add_argument("--takes", type=int, default=2)
ap.add_argument("--only", default="")
args = ap.parse_args()
only = set(filter(None, args.only.split(",")))

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
snap_root = WS / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign" / "snapshots"
snaps = sorted(snap_root.iterdir()) if snap_root.exists() else []
model_path = str(snaps[0]) if snaps else "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign"
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    model_path,
    device_map=device,
    dtype=torch.float32,
    local_files_only=True,
)
print(f"model loaded ({model_path} on {device}) in {time.time() - t0:.1f}s", flush=True)

if not only:
    for old in OUT.glob("*.wav"):
        old.unlink()

manifest_path = OUT / "manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}

for ln in lines:
    lid = ln["id"]
    if only and lid not in only:
        continue
    take_logs = []
    for k in range(args.takes):
        seed = 7100 + 67 * k + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % (2**32))
        t1 = time.time()
        wavs, sr = model.generate_voice_design(
            text=ln["tts"],
            language="english",
            instruct=ln["instruct"],
            max_new_tokens=420,
        )
        y = np.asarray(wavs[0], dtype=np.float64)
        if y.ndim > 1:
            y = y.mean(axis=-1)
        # Gentle -52 dB threshold + generous 0.24s right pad so NO final consonant/whisper is ever clipped!
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-52 / 20))[0]
        if len(idx):
            pad_l = round(0.040 * sr)
            pad_r = round(0.240 * sr)
            y = y[max(0, idx[0] - pad_l) : min(len(y), idx[-1] + pad_r)]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        # Very gentle 12ms fade-in/out on the padded silence only
        ni = round(0.012 * SR_OUT)
        no = round(0.030 * SR_OUT)
        if len(y) > ni + no:
            y[:ni] *= np.linspace(0, 1, ni)
            y[-no:] *= np.linspace(1, 0, no)
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        dur = len(y) / SR_OUT
        p = OUT / f"{lid}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        take_logs.append({"file": p.name, "seed": seed, "dur": round(dur, 3)})
        print(f"{p.name:10s} [{ln['speaker']:8s}] dur={dur:.2f}s ({time.time()-t1:.1f}s)", flush=True)

    manifest[lid] = {
        "speaker": ln["speaker"],
        "tag": ln.get("tag", ""),
        "instruct": ln["instruct"],
        "takes": take_logs,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

print(f"DONE generating voices for {len(manifest)} lines.", flush=True)
