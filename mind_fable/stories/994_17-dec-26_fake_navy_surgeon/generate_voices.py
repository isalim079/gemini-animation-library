#!/usr/bin/env python3
"""Generate expressive, instruct-directed dialogue takes via cached Qwen3-TTS-12Hz-1.7B-VoiceDesign on MPS.
Passes per-line emotional instruct direction (never flat TTS). Never time-stretches or pitch-shifts:
generates 3 natural takes per line, logs kept/retried/discarded, and selects the best take fitting the slot.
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

VOICE_BASES = {
    "zico": "Relatable, expressive 22-year-old young male with a clear bright midrange American English voice (aiden style).",
    "leo": "Dry, expressive 24-year-old male roommate with a crisp lower-midrange American English voice (ryan style).",
}

ap = argparse.ArgumentParser()
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--only", default="")
ap.add_argument("--seed-offset", type=int, default=0)
ap.add_argument("--faster", action="store_true")
args = ap.parse_args()
only = set(filter(None, args.only.split(",")))

lines = json.loads((ROOT / "lines.json").read_text())
t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign",
    device_map="mps" if torch.backends.mps.is_available() else "cpu",
    dtype=torch.float32,
)
print(f"1.7B-VoiceDesign loaded in {time.time() - t0:.1f}s", flush=True)

manifest_path = ROOT / "voice" / "selected_manifest.json"
manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() and only else {}

for ln in lines:
    if only and ln["id"] not in only:
        continue
    target_dur = ln["target_end"] - ln["target_start"]
    base_voice = VOICE_BASES.get(ln["speaker"], VOICE_BASES["leo"])
    pace_note = " Brisk, punchy, crisp pacing with very short pauses, concise delivery." if args.faster else ""
    full_instruct = f"{base_voice} Performance direction: {ln.get('instruct', 'natural conversational delivery')}.{pace_note}"
    candidates = []
    take_logs = []
    for k in range(args.takes):
        seed = 5100 + args.seed_offset + 61 * k + sum(map(ord, ln["id"]))
        torch.manual_seed(seed)
        np.random.seed(seed % 2**32)
        t1 = time.time()
        wavs, sr = model.generate_voice_design(
            text=ln["tts"],
            language="english",
            instruct=full_instruct,
            max_new_tokens=260,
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
        overrun = max(0.0, dur - (target_dur + 0.15))
        cost = abs(dur - target_dur) + overrun * 2.5
        candidates.append((cost, dur, k, p))
        take_logs.append({"take": k, "file": p.name, "duration": round(dur, 4), "overrun": round(overrun, 4)})
        print(
            f"{p.name:10s} [{ln['speaker']:4s}] dur={dur:.2f}s (target {target_dur:.2f}s) "
            f"instruct='{ln.get('instruct','')[:42]}' ({time.time()-t1:.1f}s)",
            flush=True,
        )

    candidates.sort(key=lambda x: x[0])
    _, best_dur, best_k, best_path = candidates[0]
    sel_path = SEL / f"{ln['id']}.wav"
    sel_path.write_bytes(best_path.read_bytes())
    manifest[ln["id"]] = {
        "speaker": ln["speaker"],
        "voice": ln["voice"],
        "kept_take": best_k,
        "discarded_takes": [t["take"] for t in take_logs if t["take"] != best_k],
        "takes": take_logs,
        "file": str(sel_path.relative_to(ROOT)),
        "duration": round(best_dur, 4),
        "target_start": ln["target_start"],
        "target_end": ln["target_end"],
        "instruct": full_instruct,
    }
    print(f"  -> SELECTED {best_path.name} (dur={best_dur:.2f}s)", flush=True)

manifest_path.write_text(json.dumps(manifest, indent=2))
print("DONE! Saved voice/selected_manifest.json", flush=True)
