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
MIX = STORY / "audio" / "mix_raw.wav"
CUES = STORY / "audio" / "cues_placed.json"
SHEET = STORY / "qa" / "earshot_sheet.png"

print("--- MEASURE ---")
print(json.dumps(api.measure(str(FILM)), indent=2))
print("\n--- REALNESS (FINAL FILM) ---")
print(json.dumps(api.realness(str(FILM)), indent=2))
print("\n--- TIMELINE ---")
print(json.dumps(api.timeline(str(FILM), cues=str(CUES)), indent=2))
api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
print("Saved sheet:", SHEET)
print("\n--- CRITIQUE ---")
print(json.dumps(api.critique(str(FILM)), indent=2))
