"""Higher-accuracy ASR (faster-whisper small.en) for selected takes; saves asr_small.json."""
import json
import os
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
os.environ.setdefault("HF_HOME", str(ROOT.parent.parent.parent / ".cache" / "huggingface"))
TAKES = ROOT / "voice" / "takes"
OUT = TAKES / "asr_small.json"
PROMPT = (
    "A tiny yes feels heavy. Work. Home. Friends. I said yes to all. "
    "Was it the tenth yes today? Tenth? Every time. So just say no? "
    "No. Say maybe. Let me check first. One yes is light. A hundred yeses break you. "
    "The table is still whole. Send this to your always-yes friend."
)
model = WhisperModel("small.en", device="cpu", compute_type="int8")
out = json.loads(OUT.read_text(encoding="utf-8")) if OUT.exists() else {}
stems = sys.argv[1:]
if not stems:
    stems = sorted(p.stem for p in TAKES.glob("*.wav"))
for stem in stems:
    p = TAKES / f"{stem}.wav"
    if not p.exists():
        print("missing", stem, flush=True)
        continue
    y, sr = sf.read(str(p), dtype="float32")
    if y.ndim > 1:
        y = y.mean(1)
    if sr != 16000:
        g = np.gcd(sr, 16000)
        y = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)
    segs, _ = model.transcribe(y, language="en", beam_size=5, word_timestamps=True, initial_prompt=PROMPT)
    words = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]
    out[stem] = words
    print(f"{stem:12s} | " + " ".join(f"{w['w']}@{w['t0']:.2f}-{w['t1']:.2f}" for w in words), flush=True)
    OUT.write_text(json.dumps(out, indent=1), encoding="utf-8")
print("done", len(out), flush=True)
