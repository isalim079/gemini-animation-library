import os
import sys
import json
from pathlib import Path

os.environ.setdefault("EARSHOT_HOME", "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/earshot-cache")
os.environ.setdefault("HF_HOME", "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/huggingface")
os.environ.setdefault("EARSHOT_OFFLINE", "1")
sys.path.insert(0, "/Volumes/Salim_EX/salim/2D_animation_test/tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/python-deps")
sys.path.insert(0, "/Volumes/Salim_EX/salim/2D_animation_test/skills/earshot")

from earshot import api  # noqa: E402

STORY = Path(__file__).resolve().parent.parent
FILM = STORY / "out" / "final_short.mp4"
CUES = STORY / "audio" / "cues_placed.json"
SHEET = STORY / "qa" / "earshot_sheet.png"

m = api.measure(str(FILM))
r = api.realness(str(FILM))
tl = api.timeline(str(FILM), cues=str(CUES))
api.sheet(str(FILM), str(SHEET), cues=str(CUES), detail="low")
c = api.critique(str(FILM))

print("MEASURE:", json.dumps({k: m[k] for k in ["duration", "lufs", "true_peak_dbtp", "lra_lu", "centroid_hz", "rolloff95_hz", "onsets_per_s", "clipped_samples"]}, indent=2))
print("REALNESS:", r.get("p_real"), r.get("verdict"), r.get("why"))
print("TIMELINE:", tl.get("summary"))
print("CRITIQUE:", c.get("verdict"), "|", c.get("summary"))
print("ACTIONS:", json.dumps(c.get("actions", []), indent=2))
