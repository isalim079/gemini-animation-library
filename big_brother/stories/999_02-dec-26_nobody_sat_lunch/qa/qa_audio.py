#!/usr/bin/env python3
"""Run full earshot QA + annotated spectrogram sheet on final_short.mp4."""
import json
import os
import sys
from pathlib import Path

os.environ.setdefault("EARSHOT_HOME", "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/earshot-cache")
os.environ.setdefault("HF_HOME", "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/huggingface")
os.environ.setdefault("EARSHOT_OFFLINE", "1")
sys.path.insert(0, "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/python-deps")
sys.path.insert(0, "/Volumes/Salim_EX/salim/2D_animation_test/skills/earshot")

from earshot import api

STORY = Path(__file__).resolve().parent.parent
FILM = STORY / "out" / "final_short.mp4"
SFX = STORY / "audio" / "sfx_only.wav"
CUES = STORY / "audio" / "cues_placed.json"
SHEET = STORY / "qa" / "earshot_sheet.png"

m = api.measure(str(FILM))
r_sfx = api.realness(str(SFX))
r_film = api.realness(str(FILM))
tl = api.timeline(str(FILM), cues=str(CUES))
api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
c = api.critique(str(FILM))

print("MEASURE:", json.dumps({k: m[k] for k in ["duration", "lufs", "true_peak_dbtp", "lra_lu", "centroid_hz", "onsets_per_s", "clipped_samples"]}, indent=2))
print("REALNESS SFX:", r_sfx.get("p_real"), r_sfx.get("verdict"))
print("REALNESS FILM:", r_film.get("p_real"), r_film.get("verdict"))
print("TIMELINE:", tl.get("summary"))
print("CRITIQUE:", c.get("verdict"), "|", c.get("summary"))
print("ACTIONS:", json.dumps(c.get("actions", []), indent=2))
