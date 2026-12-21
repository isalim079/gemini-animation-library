#!/usr/bin/env python3
"""ASR every take for Dad's Number (faster-whisper base.en) and verify ZERO last-word cut-offs."""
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
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}

STORY_PROMPT = (
    "Seriously? Arif was twenty-four. Dhaka. Baba. One tap. Hey, it's Dad. Call when you're free. "
    "I can't. Good work, Arif. Thank you, sir. You would've liked this. Tell me a little about your recent work. "
    "I could've used your advice. Eid Mubarak, baba. Eid Mubarak, Ma. You still keep his number? "
    "It feels like home is still one tap away. Then keep home. Okay, Ma. Home. "
    "Some numbers we keep not to call someone. We keep them because love still needs an address."
)


def norm(s):
    s = s.lower().replace("—", " ").replace("-", " ").replace("'", "")
    return re.sub(r"[^a-z ]", " ", s).split()


def run_asr(model, y, prompt=None):
    kw = dict(language="en", word_timestamps=True, beam_size=5)
    if prompt:
        kw["initial_prompt"] = prompt
    segs, _ = model.transcribe(y, **kw)
    return [{"w": w.word.strip(), "t0": round(w.start, 3), "t1": round(w.end, 3)} for s in segs for w in s.words]


model = WhisperModel("base.en", device="cpu", compute_type="int8", local_files_only=True)
out = {}
for p in sorted(TAKES.glob("*.wav")):
    lid = p.stem.rsplit("_", 1)[0]
    if lid not in lines:
        continue
    ref = lines[lid].get("asr", lines[lid]["tts"])
    expected_last = lines[lid].get("last_word", norm(ref)[-1])
    y, sr = sf.read(str(p), dtype="float32")
    if y.ndim > 1:
        y = y.mean(axis=1)
    if sr != 16000:
        g = np.gcd(sr, 16000)
        y = signal.resample_poly(y, 16000 // g, sr // g).astype(np.float32)

    words = run_asr(model, y)
    hyp = " ".join(w["w"] for w in words)
    score = difflib.SequenceMatcher(None, norm(ref), norm(hyp)).ratio()
    via = "plain"
    if score < 0.90:
        words2 = run_asr(model, y, prompt=STORY_PROMPT)
        hyp2 = " ".join(w["w"] for w in words2)
        score2 = difflib.SequenceMatcher(None, norm(ref), norm(hyp2)).ratio()
        if score2 > score:
            words, hyp, score, via = words2, hyp2, score2, "prompt"

    hyp_tokens = norm(hyp)
    last_ok = bool(hyp_tokens) and (hyp_tokens[-1] == expected_last or expected_last in hyp_tokens[-2:])
    dur = sf.info(str(p)).duration
    tail_margin = round(dur - (words[-1]["t1"] if words else 0.0), 3)
    out[p.stem] = {
        "line": lid,
        "text": hyp,
        "score": round(score, 3),
        "last_word_ok": last_ok,
        "tail_margin_s": tail_margin,
        "dur": round(dur, 3),
        "words": words,
        "asr_pass": via,
    }
    print(f"{p.stem:10s} score={score:.2f} last_ok={str(last_ok):5s} tail={tail_margin:4.2f}s dur={dur:5.2f}s [{via:6s}] | {hyp}", flush=True)

(TAKES / "asr.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(f"Wrote {TAKES / 'asr.json'} ({len(out)} takes)", flush=True)
