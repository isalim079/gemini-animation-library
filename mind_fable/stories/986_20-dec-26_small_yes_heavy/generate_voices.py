#!/usr/bin/env python3
"""Generate Zico (aiden), Leo (ryan) and Maya (serena) dialogue takes via Qwen3-TTS.
Never time-stretches or pitch-shifts: generates natural takes per line and logs all takes.
Tags are never spoken: only the clean `tts` text is sent to the engine; `instruct` is passed
separately when the loaded model supports it.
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
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--only", default="")
ap.add_argument("--model", default="Qwen/Qwen3-TTS-12Hz-1.7B-CustomVoice")
args = ap.parse_args()
only = set(filter(None, args.only.split(",")))

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
snap_root = WS / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-CustomVoice" / "snapshots"
snaps = sorted(snap_root.iterdir()) if snap_root.exists() else []
model_path = str(snaps[0]) if (snaps and "1.7B" in args.model) else args.model
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
try:
    torch.set_num_threads(max(1, os.cpu_count() or 8))
except Exception:
    pass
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
    target_dur = ln["target_end"] - ln["target_start"]
    n_takes = args.takes or ln.get("takes", 3)
    candidates = []
    take_logs = []
    for k in range(n_takes):
        seed = 4100 + 43 * k + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % (2**32))
        t1 = time.time()
        kwargs = {
            "text": [ln["tts"]],
            "language": "english",
            "speaker": [ln["voice"]],
            "max_new_tokens": 280,
        }
        if ln.get("instruct"):
            try:
                wavs, sr = model.generate_custom_voice(**kwargs, instruct=[ln["instruct"]])
            except TypeError:
                wavs, sr = model.generate_custom_voice(**kwargs)
        else:
            wavs, sr = model.generate_custom_voice(**kwargs)

        y = np.asarray(wavs[0], dtype=np.float64)
        if y.ndim > 1:
            y = y.mean(axis=-1)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-44 / 20))[0]
        if len(idx):
            pad_l = round(0.025 * sr)
            pad_r = round(0.055 * sr)
            y = y[max(0, idx[0] - pad_l) : min(len(y), idx[-1] + pad_r)]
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
        overflow = max(0.0, dur - (target_dur + 0.15))
        cost = abs(dur - target_dur) + overflow * 2.5
        candidates.append((cost, dur, k, p))
        take_logs.append({"file": p.name, "seed": seed, "dur": round(dur, 3), "target_dur": round(target_dur, 3), "status": "candidate"})
        print(f"{p.name:12s} [{ln['speaker']:4s}/{ln['voice']}] dur={dur:.2f}s (slot {target_dur:.2f}s) ({time.time()-t1:.1f}s)", flush=True)

    candidates.sort(key=lambda x: x[0])
    _, best_dur, best_k, best_path = candidates[0]
    sel_path = SEL / f"{lid}.wav"
    sel_path.write_bytes(best_path.read_bytes())
    for tl in take_logs:
        tl["status"] = "kept" if tl["file"] == best_path.name else "discarded"
    manifest[lid] = {
        "speaker": ln["speaker"],
        "voice": ln["voice"],
        "tag": ln.get("tag", ""),
        "instruct": ln.get("instruct", ""),
        "selected": best_path.name,
        "dur": round(best_dur, 3),
        "target_dur": round(target_dur, 3),
        "takes": take_logs,
    }
    manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")

print(f"DONE generating voices for {len(manifest)} lines.", flush=True)
