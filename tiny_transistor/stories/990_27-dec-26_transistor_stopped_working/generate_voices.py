#!/usr/bin/env python3
"""Generate expressive character voices for 'The Transistor Who Stopped Working' (Story 990)
using local cached Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign on Apple MPS (float32).

5 distinct speakers: narrator, t1, r1, c1, cpu (with subtle robotic resonance on cpu).
Outputs 48 kHz 24-bit mono WAVs into voice/lines/<id>.wav and writes voice/durations.json.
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
WS = ROOT.parents[2]
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")
from qwen_tts import Qwen3TTSModel  # noqa: E402

OUT = ROOT / "voice" / "lines"
OUT.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000

BASE_PERSONA = {
    "narrator": (
        "A warm, resonant 40-year-old male documentary narrator with a clear, inviting cinematic voice "
        "and crisp studio microphone quality, "
    ),
    "t1": (
        "An expressive 19-year-old young male animation hero with a bright, energetic, slightly excitable natural voice "
        "and crisp studio microphone quality, zero robotic artifacts, "
    ),
    "r1": (
        "A calm, intelligent, slightly dry 36-year-old male mentor with a smooth, grounded mid-low voice "
        "and crisp studio microphone quality, zero robotic artifacts, "
    ),
    "c1": (
        "A cheerful, friendly, bouncy 23-year-old male sidekick with a warm, upbeat, lively voice "
        "and crisp studio microphone quality, zero robotic artifacts, "
    ),
    "cpu": (
        "A deep, commanding, authoritative 48-year-old male baritone AI controller with crisp, measured diction "
        "and clean studio microphone quality, "
    ),
}


def apply_cpu_dsp(y, sr):
    """Subtle futuristic processor sheen: tight metallic comb resonance + crisp presence, fully intelligible."""
    # Short comb echo (6.5 ms) at low wet mix for subtle robotic chamber feel
    delay = round(0.0065 * sr)
    comb = np.zeros_like(y)
    comb[delay:] = y[:-delay]
    # Second micro-tap (11.2 ms)
    d2 = round(0.0112 * sr)
    comb2 = np.zeros_like(y)
    comb2[d2:] = y[:-d2]
    # Gentle low-shelf weight + presence
    sos_bp = signal.butter(2, [180, 5200], "bandpass", fs=sr, output="sos")
    wet = signal.sosfilt(sos_bp, 0.55 * comb - 0.30 * comb2)
    out = 0.78 * y + 0.30 * wet
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--only", default="", help="Comma-separated line IDs to regenerate")
    ap.add_argument("--seed-offset", type=int, default=0)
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

    durations = {}
    dur_file = ROOT / "voice" / "durations.json"
    if dur_file.exists():
        durations = json.loads(dur_file.read_text())

    for idx_ln, ln in enumerate(lines):
        lid = ln["id"]
        out_path = OUT / f"{lid}.wav"
        if only and lid not in only:
            if out_path.exists() and lid not in durations:
                info = sf.info(str(out_path))
                durations[lid] = round(info.duration, 4)
            continue
        if not only and out_path.exists():
            info = sf.info(str(out_path))
            durations[lid] = round(info.duration, 4)
            print(f"[skip] {lid:14s} dur={durations[lid]:.2f}s", flush=True)
            continue

        instruct = BASE_PERSONA[ln["speaker"]] + ln["instruct"].lower()
        seed = 9000 + args.seed_offset + 37 * idx_ln + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % 2**32)
        t1 = time.time()
        wavs, sr = model.generate_voice_design(
            text=ln["tts"],
            language="english",
            instruct=instruct,
            max_new_tokens=320,
        )
        y = wavs[0].astype(np.float64)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-46 / 20))[0]
        if len(idx):
            pad0 = round(0.025 * sr)
            pad1 = round(0.120 * sr)
            y = y[max(0, idx[0] - pad0): min(len(y), idx[-1] + pad1)]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        if ln["speaker"] == "cpu":
            y = apply_cpu_dsp(y, SR_OUT)
        n_in = min(len(y) // 6, round(0.010 * SR_OUT))
        n_out = min(len(y) // 4, round(0.025 * SR_OUT))
        if n_in > 2:
            y[:n_in] *= np.linspace(0, 1, n_in)
        if n_out > 2:
            y[-n_out:] *= np.linspace(1, 0, n_out)
        # Normalize peak to -3 dBFS
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        sf.write(str(out_path), y, SR_OUT, subtype="PCM_24")
        dur = round(len(y) / SR_OUT, 4)
        durations[lid] = dur
        print(f"{lid:14s} ({ln['speaker']:8s}) dur={dur:5.2f}s  ({time.time()-t1:.1f}s) | {ln['tts']}", flush=True)

    dur_file.write_text(json.dumps(durations, indent=2))
    print(f"Wrote {dur_file} ({len(durations)} lines, total speech {sum(durations.values()):.1f}s)", flush=True)


if __name__ == "__main__":
    main()
