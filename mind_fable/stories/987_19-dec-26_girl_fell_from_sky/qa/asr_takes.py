#!/usr/bin/env python3
"""ASR every voice take (faster-whisper base.en, word timestamps) and score it against lines.json."""
import difflib
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}

NUM_MAP = {
    "1971": "nineteen seventy one",
    "17": "seventeen",
    "3000": "three thousand",
    "92": "ninety two",
    "11": "eleven",
}


def norm(s):
    s = s.lower().replace("—", " ").replace("-", " ").replace("'", "")
    for k, v in NUM_MAP.items():
        s = re.sub(rf"\b{k}\b", v, s)
    return re.sub(r"[^a-z ]", " ", s).split()


import os
os.environ.setdefault("HF_HOME", str(ROOT.parent.parent.parent / ".cache" / "huggingface"))
model = WhisperModel("base.en", device="cpu", compute_type="int8")
out = {}
for p in sorted(TAKES.glob("*.wav")):
    lid = p.stem.rsplit("_", 1)[0]
    if lid not in lines:
        continue
    ref = lines[lid].get("asr", lines[lid]["tts"])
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
    print(f"{p.stem:12s} score={score:.2f} dur={dur:5.2f}s | {hyp}", flush=True)

(TAKES / "asr.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(f"Wrote {TAKES / 'asr.json'} ({len(out)} takes)", flush=True)
