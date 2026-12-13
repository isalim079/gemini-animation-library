#!/usr/bin/env python3
"""Big Brother cloned narrator voice (Qwen3-TTS 1.7B-Base zero-shot clone).

Reference: ref.wav (from exampleVoice.mp3, 9.56 s, male, f0 median ~124 Hz, ~150 WPM).
Usage:
  python clone_voice.py                      # builds voice_prompt.pt + test lines into samples/
  python clone_voice.py --text "Hello." --out line.wav
Run with: skills/lemo-opuscar/.venv/bin/python
"""
import argparse
import os
import re
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")
from qwen_tts import Qwen3TTSModel  # noqa: E402

HERE = Path(__file__).resolve().parent
REF = HERE / "ref.wav"
REF_TEXT = ("In the deep ocean's darkness, life glows with its own light. Precise signals of "
            "survival in a world we're only beginning to understand.")
PROMPT = HERE / "voice_prompt.pt"
SR_OUT = 48000

TEST_LINES = [
    "Hey. Come sit with me for a minute. I want to tell you something nobody told me.",
    "When you were small, you thought the dark was empty. It isn't. It's full of things waiting to be understood.",
    "You don't have to be brave all the time. You just have to take the next small step.",
]

ap = argparse.ArgumentParser()
ap.add_argument("--text", default="")
ap.add_argument("--out", default="")
ap.add_argument("--takes", type=int, default=2)
ap.add_argument("--seed", type=int, default=7)
ap.add_argument("--pause", type=float, default=0.5)
ap.add_argument("--prefix", default="test")
args = ap.parse_args()

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    "Qwen/Qwen3-TTS-12Hz-1.7B-Base",
    device_map="mps" if torch.backends.mps.is_available() else "cpu",
    dtype=torch.float32,
)
print(f"model loaded in {time.time() - t0:.1f}s", flush=True)

if PROMPT.exists():
    prompt = torch.load(PROMPT, weights_only=False)
else:
    prompt = model.create_voice_clone_prompt(ref_audio=str(REF), ref_text=REF_TEXT)
    torch.save(prompt, PROMPT)
    print("saved", PROMPT)


def trim(y, sr, db=-45):
    idx = np.where(np.abs(y) > 10 ** (db / 20))[0]
    if not len(idx):
        return y
    pad = int(0.04 * sr)
    return y[max(0, idx[0] - pad): idx[-1] + pad]


def synth(text, path, seed):
    """Phrase mode: one generation per sentence/clause, joined with breath pauses
    (channel tempo 110-125 WPM without atempo stretching)."""
    phrases = [p.strip() for p in re.split(r"(?<=[.!?])\s+", text) if p.strip()]
    parts = []
    for j, ph in enumerate(phrases):
        torch.manual_seed(seed + 100 * j)
        np.random.seed(seed + 100 * j)
        wavs, sr = model.generate_voice_clone(text=ph, language="english", voice_clone_prompt=prompt)
        y = np.asarray(wavs[0], dtype=np.float32)
        if sr != SR_OUT:
            y = signal.resample_poly(y, SR_OUT, sr).astype(np.float32)
        parts.append(trim(y, SR_OUT))
        if j < len(phrases) - 1:
            parts.append(np.zeros(int(args.pause * SR_OUT), np.float32))
    y = np.concatenate(parts)
    path.parent.mkdir(parents=True, exist_ok=True)
    sf.write(path, y, SR_OUT)
    print(f"{path.name}: {len(y) / SR_OUT:.2f}s", flush=True)


if args.text:
    synth(args.text, Path(args.out or HERE / "samples" / "line.wav"), args.seed)
else:
    for i, line in enumerate(TEST_LINES, 1):
        for k in range(args.takes):
            synth(line, HERE / "samples" / f"{args.prefix}{i:02d}_take{k + 1}.wav", args.seed + k)
