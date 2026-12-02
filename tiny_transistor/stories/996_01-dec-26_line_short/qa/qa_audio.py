#!/usr/bin/env python3
"""Run earshot Loop 2 QA (measure, realness, timeline, sheet, critique) on final_short.mp4."""
import json
import os
import sys
from pathlib import Path

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
rev_audio = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio"
os.environ["EARSHOT_HOME"] = str(rev_audio / "work/earshot-cache")
os.environ["HF_HOME"] = str(rev_audio / "work/huggingface")
os.environ["EARSHOT_OFFLINE"] = "1"
os.environ["EARSHOT_THREADS"] = "3"
sys.path.insert(0, str(rev_audio / "work/python-deps"))
sys.path.insert(0, str(WS / "skills/earshot"))

from earshot import api

PROJ = WS / "tiny_transistor/stories/996_01-dec-26_line_short"
FILM = PROJ / "out/final_short.mp4"
CUES = PROJ / "audio/cues_placed.json"
SHEET = PROJ / "qa/earshot_sheet.png"

m = api.measure(str(FILM))
r = api.realness(str(FILM))
tl = api.timeline(str(FILM), cues=str(CUES), detail="low")
sh = api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
cr = api.critique(str(FILM))

print("MEASURE:", json.dumps(m, indent=2))
print("REALNESS:", r.get("summary"), "p_real=", r.get("p_real"), "verdict=", r.get("verdict"))
print("TIMELINE SUMMARY:", tl.get("summary"))
print("SYNC:", tl.get("sync"))
print("CRITIQUE SUMMARY:", cr.get("summary"))
print("SHEET:", SHEET)

(PROJ / "qa/audio_qa.json").write_text(json.dumps({
    "measure": m,
    "realness": r,
    "timeline_summary": tl.get("summary"),
    "sync": tl.get("sync"),
    "critique": cr,
}, indent=2))
