"""Transcribe + energy for one or more take stems (substring match on filename)."""
import os, sys
from pathlib import Path
import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("HF_HOME", str(ROOT.parent.parent.parent / ".cache" / "huggingface"))
TAKES = ROOT / "voice" / "takes"
model = WhisperModel("base.en", device="cpu", compute_type="int8")
for pat in sys.argv[1:]:
    for p in sorted(TAKES.glob(pat if pat.endswith(".wav") else f"{pat}*.wav")):
        y, sr = sf.read(str(p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(1)
        if sr != 16000:
            g = np.gcd(sr, 16000)
            yy = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)
        segs, _ = model.transcribe(yy, language="en", beam_size=5, word_timestamps=True,
                                   initial_prompt="Seriously? How? Uh yes. Okay. And no to yourself? Bro it is just five minutes. So just say no?")
        ws = " ".join(f"{w.word.strip()}@{w.start:.2f}" for s in segs for w in s.words)
        print(f"{p.stem:11s} dur={len(y)/sr:5.2f}s | {ws}", flush=True)
