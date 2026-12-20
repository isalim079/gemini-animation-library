"""Plain (no prompt) + prompted transcription of take stems, with word t0/t1."""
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
PROMPT = "Seriously? How? Uh... yes. Okay. And no to yourself? Bro. It is just five minutes!"
for pat in sys.argv[1:]:
    for p in sorted(TAKES.glob(pat if pat.endswith(".wav") else f"{pat}*.wav")):
        y, sr = sf.read(str(p), dtype="float32")
        if y.ndim > 1:
            y = y.mean(1)
        if sr != 16000:
            g = np.gcd(sr, 16000)
            y = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)
        for tag, kw in (("plain", {}), ("prompt", {"initial_prompt": PROMPT})):
            segs, _ = model.transcribe(y, language="en", beam_size=5, temperature=0.0, word_timestamps=True, **kw)
            ws = " ".join(f"{w.word.strip()}@{w.start:.2f}-{w.end:.2f}" for s in segs for w in s.words)
            print(f"{p.stem:11s} {tag:6s} | {ws}", flush=True)
