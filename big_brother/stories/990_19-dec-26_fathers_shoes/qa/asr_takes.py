#!/usr/bin/env python3
"""ASR every voice take (faster-whisper base.en, word timestamps) via soundfile+scipy (no av)."""
import difflib
import json
import os
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
WS = ROOT.parent.parent.parent
os.environ.setdefault("HF_HOME", str(WS / ".cache" / "huggingface"))
TAKES = ROOT / "voice" / "takes"
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}


def norm(s):
    s = re.sub(r"\[[^\]]+\]", "", s)
    return re.sub(r"[^a-z ]", " ", s.lower().replace("'", "")).split()


model = WhisperModel("base.en", device="cpu", compute_type="int8")
out = {}
for p in sorted(TAKES.glob("*.wav")):
    lid = p.stem.rsplit("_", 1)[0]
    if lid not in lines:
        continue
    ref = lines[lid]["text"]
    y, sr = sf.read(str(p), dtype="float32")
    if y.ndim > 1:
        y = y.mean(axis=1)
    if sr != 16000:
        g = np.gcd(sr, 16000)
        y = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)
    segs, _ = model.transcribe(y, language="en", word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]
    hyp = " ".join(w["w"] for w in words)
    score = difflib.SequenceMatcher(None, norm(ref), norm(hyp)).ratio()
    dur = sf.info(str(p)).duration
    out[p.stem] = {"line": lid, "text": hyp, "score": round(score, 3), "dur": round(dur, 2), "words": words}
    print(f"{p.stem:14s} score={score:.2f} dur={dur:5.2f}s | {hyp}", flush=True)

(TAKES / "asr.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(f"Wrote {TAKES / 'asr.json'} ({len(out)} takes)", flush=True)
