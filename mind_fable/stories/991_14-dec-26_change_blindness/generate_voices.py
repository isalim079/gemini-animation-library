#!/usr/bin/env python3
"""Generate Zico (aiden) and Leo (ryan) dialogue takes via cached Qwen3-TTS 0.6B-CustomVoice on MPS.
Never time-stretches or pitch-shifts: selects the natural take whose duration fits the beat slot best.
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
SEL = ROOT / "voice" / "selected"
OUT.mkdir(parents=True, exist_ok=True)
SEL.mkdir(parents=True, exist_ok=True)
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

manifest = {}
for ln in lines:
    if only and ln["id"] not in only:
        continue
    target_dur = ln["target_end"] - ln["target_start"]
    candidates = []
    for k in range(args.takes):
        seed = 3100 + 37 * k + sum(map(ord, ln["id"]))
        torch.manual_seed(seed)
        np.random.seed(seed % 2**32)
        t1 = time.time()
        wavs, sr = model.generate_custom_voice(
            text=[ln["tts"]], language="english", speaker=[ln["voice"]], max_new_tokens=260
        )
        y = wavs[0].astype(np.float64)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-40 / 20))[0]
        if len(idx):
            pad = round(0.025 * sr)
            y = y[max(0, idx[0] - pad): min(len(y), idx[-1] + pad)]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        n = round(0.008 * SR_OUT)
        if len(y) > 2 * n:
            y[:n] *= np.linspace(0, 1, n)
            y[-n:] *= np.linspace(1, 0, n)
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        dur = len(y) / SR_OUT
        p = OUT / f"{ln['id']}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        candidates.append((abs(dur - target_dur) + (0.6 if dur > target_dur + 0.15 else 0.0), dur, k, p))
        print(f"{p.name:10s} [{ln['speaker']:4s}/{ln['voice']}] dur={dur:.2f}s (target {target_dur:.2f}s) ({time.time()-t1:.1f}s)", flush=True)

    # Pick natural take closest to target slot without overflowing
    candidates.sort(key=lambda x: x[0])
    _, best_dur, best_k, best_path = candidates[0]
    sel_path = SEL / f"{ln['id']}.wav"
    sel_path.write_bytes(best_path.read_bytes())
    manifest[ln["id"]] = {
        "take": best_k,
        "file": str(sel_path.relative_to(ROOT)),
        "duration": round(best_dur, 4),
        "target_start": ln["target_start"],
        "target_end": ln["target_end"],
    }
    print(f"  -> SELECTED {best_path.name} (dur={best_dur:.2f}s)", flush=True)

(ROOT / "voice" / "selected_manifest.json").write_text(json.dumps(manifest, indent=2))
print("DONE! Saved voice/selected_manifest.json", flush=True)
