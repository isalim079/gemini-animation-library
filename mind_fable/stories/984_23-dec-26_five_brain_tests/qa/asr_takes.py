#!/usr/bin/env python3
"""ASR every voice take (faster-whisper base.en, word timestamps) and score against lines.json."""
import difflib
import json
import os
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
WS = ROOT.parent.parent.parent
os.environ["HF_HOME"] = str(WS / ".cache" / "huggingface")
os.environ["HF_HUB_OFFLINE"] = "1"
from faster_whisper import WhisperModel  # noqa: E402

TAKES = ROOT / "voice" / "takes"
lines_list = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
lines = {l["id"]: l for l in lines_list}

NUM_MAP = {"1": "one", "2": "two", "3": "three", "4": "four", "5": "five", "6": "six", "100": "one hundred"}
STORY_PROMPT = " ".join(l["tts"] for l in lines_list[:16])


def norm(s):
    s = s.lower().replace("—", " ").replace("-", " ").replace("'", "")
    for k, v in NUM_MAP.items():
        s = re.sub(rf"\b{k}\b", v, s)
    return re.sub(r"[^a-z ]", " ", s).split()


def run_asr(model, y, prompt=None):
    kw = dict(language="en", word_timestamps=True, beam_size=5)
    if prompt:
        kw["initial_prompt"] = prompt
    segs, _ = model.transcribe(y, **kw)
    return [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]


model = WhisperModel("base.en", device="cpu", compute_type="int8", local_files_only=True)
out = {}
low = []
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
        y = signal.resample_poly(y, 16000 // g, sr // g).astype("float32")

    words = run_asr(model, y)
    hyp = " ".join(w["w"] for w in words)
    score = difflib.SequenceMatcher(None, norm(ref), norm(hyp)).ratio()
    via = "plain"
    if score < 0.85:
        words2 = run_asr(model, y, prompt=ref)
        hyp2 = " ".join(w["w"] for w in words2)
        score2 = difflib.SequenceMatcher(None, norm(ref), norm(hyp2)).ratio()
        if score2 > score:
            words, hyp, score, via = words2, hyp2, score2, "prompt"

    dur = sf.info(str(p)).duration
    out[p.stem] = {"line": lid, "text": hyp, "score": round(score, 3), "dur": round(dur, 2), "words": words, "asr_pass": via}
    flag = "  <-- LOW" if score < 0.82 else ""
    if score < 0.82:
        low.append(lid)
    print(f"{p.stem:10s} score={score:.2f} dur={dur:5.2f}s [{via:6s}] | {hyp}{flag}", flush=True)

(TAKES / "asr.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(f"Wrote {TAKES / 'asr.json'} ({len(out)} takes, low={sorted(set(low))})", flush=True)
