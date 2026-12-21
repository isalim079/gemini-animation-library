#!/usr/bin/env python3
"""Run offline earshot QA on out/final_short.mp4 and emit qa/earshot_sheet.png + qa/cues_report.json."""
import json
import os
import sys
from pathlib import Path

STORY = Path(__file__).resolve().parent.parent
WS = STORY.parent.parent.parent
os.environ.setdefault("HF_HOME", str(WS / ".cache" / "huggingface"))
os.environ["EARSHOT_HOME"] = str(WS / "tiny_transistor" / "stories" / "998_18-nov-26_v1" / "revision" / "audio" / "work" / "earshot-cache")
os.environ.setdefault("EARSHOT_OFFLINE", "1")
sys.path.insert(0, str(WS / "tiny_transistor" / "stories" / "998_18-nov-26_v1" / "revision" / "audio" / "work" / "python-deps"))
sys.path.insert(0, str(WS / "skills" / "earshot"))

from earshot import api  # noqa: E402

FILM = STORY / "out" / "final_short.mp4"
CUES = STORY / "audio" / "cues_placed.json"
SHEET = STORY / "qa" / "earshot_sheet.png"
REPORT = STORY / "qa" / "cues_report.json"

m = api.measure(str(FILM))
r = api.realness(str(FILM))
tl = api.timeline(str(FILM), cues=str(CUES))
api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
c = api.critique(str(FILM))

summary = {
    "file": str(FILM),
    "measure": {k: m.get(k) for k in ["duration", "lufs", "true_peak_dbtp", "lra_lu", "centroid_hz", "rolloff95_hz", "onsets_per_s", "clipped_samples"]},
    "realness": {"p_real": r.get("p_real"), "verdict": r.get("verdict"), "why": r.get("why")},
    "timeline_summary": tl.get("summary"),
    "critique": {"verdict": c.get("verdict"), "summary": c.get("summary"), "actions": c.get("actions", [])},
    "cues": json.loads(CUES.read_text(encoding="utf-8")) if CUES.exists() else [],
}
REPORT.write_text(json.dumps(summary, indent=2), encoding="utf-8")

print("MEASURE:", json.dumps(summary["measure"], indent=2))
print("REALNESS:", r.get("p_real"), r.get("verdict"), r.get("why"))
print("TIMELINE:", tl.get("summary"))
print("CRITIQUE:", c.get("verdict"), "|", c.get("summary"))
print("ACTIONS:", json.dumps(c.get("actions", []), indent=2))
