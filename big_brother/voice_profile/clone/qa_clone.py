#!/usr/bin/env python3
"""QA for cloned Big Brother voice: ASR accuracy, f0, WPM, earshot realness.
Run with /usr/bin/python3 or the lemo venv (needs librosa, faster_whisper)."""
import json
import os
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
TT = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work"

import librosa  # noqa: E402
import numpy as np  # noqa: E402
from faster_whisper import WhisperModel  # noqa: E402

files = sorted((HERE / "samples").glob("*.wav")) + [HERE / "ref.wav"]
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")
asr = WhisperModel("base.en", device="cpu", compute_type="int8")
rows = []
for f in files:
    segs, _ = asr.transcribe(str(f), word_timestamps=True)
    words = [w for s in segs for w in s.words]
    text = " ".join(w.word.strip() for w in words)
    y, sr = librosa.load(f, sr=24000)
    f0, _, _ = librosa.pyin(y, fmin=60, fmax=400, sr=sr)
    f0 = f0[~np.isnan(f0)]
    span = words[-1].end - words[0].start if words else 1
    rows.append(dict(file=f.name, dur=round(len(y) / sr, 2), wpm=round(len(words) / span * 60),
                     f0_med=round(float(np.median(f0))), f0_p90=round(float(np.percentile(f0, 90))),
                     asr=text))

os.environ["EARSHOT_HOME"] = str(TT / "earshot-cache")
os.environ["HF_HOME"] = str(TT / "huggingface")
os.environ["EARSHOT_OFFLINE"] = "1"
sys.path.insert(0, str(TT / "python-deps"))
sys.path.insert(0, str(WS / "skills/earshot"))
try:
    from earshot import api
    for r in rows:
        res = api.realness(str(HERE / ("samples/" + r["file"] if r["file"] != "ref.wav" else "ref.wav")))
        r["p_real"] = round(float(res.get("p_real", res.get("mean_p_real", -1))), 2) if isinstance(res, dict) else str(res)[:60]
        r["verdict"] = res.get("verdict") if isinstance(res, dict) else ""
except Exception as e:  # report but keep numbers
    print("earshot error:", repr(e)[:300])

for r in rows:
    print(json.dumps(r))
(HERE / "qa_report.json").write_text(json.dumps(rows, indent=1))
