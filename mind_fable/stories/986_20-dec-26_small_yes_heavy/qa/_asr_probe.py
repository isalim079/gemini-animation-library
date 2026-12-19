#!/usr/bin/env python3
"""Quick test: transcribe leo_03 takes with an initial_prompt so Whisper knows the context."""
import os
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("HF_HOME", str(ROOT.parent.parent.parent / ".cache" / "huggingface"))
model = WhisperModel("base.en", device="cpu", compute_type="int8")
for lid in ("leo_03", "zico_04", "zico_09"):
    for p in sorted((ROOT / "voice" / "takes").glob(f"{lid}_*.wav")):
        y, sr = sf.read(str(p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(axis=1)
        if sr != 16000:
            g = np.gcd(sr, 16000)
            y = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)
        segs, _ = model.transcribe(
            y, language="en", beam_size=5,
            initial_prompt="A tiny yes feels heavy. Was it the tenth yes today? Tenth? One yes is light. A hundred yeses break you.",
        )
        hyp = " ".join(s.text.strip() for s in segs)
        print(f"{p.name:14s} {sf.info(str(p)).duration:5.2f}s | {hyp}", flush=True)
