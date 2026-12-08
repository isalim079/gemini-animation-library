#!/usr/bin/env python3
"""ASR every voice take (faster-whisper base.en, word timestamps) and score it against lines.json."""
import difflib
import json
import re
from pathlib import Path

import soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}
norm = lambda s: re.sub(r"[^a-z ]", " ", s.lower().replace("—", " ").replace("'", "")).split()

model = WhisperModel("base.en", device="cpu", compute_type="int8")
out = {}
for p in sorted(TAKES.glob("*.wav")):
    lid = p.stem.rsplit("_", 1)[0]
    if lid not in lines:
        continue
    ref = lines[lid].get("asr", lines[lid]["text"])
    segs, _ = model.transcribe(str(p), language="en", word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]
    hyp = " ".join(w["w"] for w in words)
    score = difflib.SequenceMatcher(None, norm(ref), norm(hyp)).ratio()
    dur = sf.info(str(p)).duration
    out[p.stem] = {"line": lid, "text": hyp, "score": round(score, 3), "dur": round(dur, 2), "words": words}
    print(f"{p.stem:16s} {score:.2f} {dur:5.2f}s | {hyp}")
(TAKES / "asr.json").write_text(json.dumps(out, indent=2))
