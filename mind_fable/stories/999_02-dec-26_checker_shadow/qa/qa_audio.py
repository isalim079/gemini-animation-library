import os
import sys
import json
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

print("--- MEASURE ---")
m = api.measure(str(FILM))
print(json.dumps(m, indent=2))

print("\n--- REALNESS (SFX ONLY) ---")
r_sfx = api.realness(str(SFX))
print(json.dumps(r_sfx, indent=2))

print("\n--- REALNESS (FINAL FILM) ---")
r_film = api.realness(str(FILM))
print(json.dumps(r_film, indent=2))

print("\n--- TIMELINE ---")
tl = api.timeline(str(FILM), cues=str(CUES))
print(json.dumps(tl, indent=2))

print("\n--- SHEET ---")
api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
print("Saved sheet:", SHEET)

print("\n--- CRITIQUE ---")
c = api.critique(str(FILM))
print(json.dumps(c, indent=2))
