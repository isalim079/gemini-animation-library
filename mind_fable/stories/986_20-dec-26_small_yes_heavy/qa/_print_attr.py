#!/usr/bin/env python3
"""Print used attributions + ASR picks summary for docs."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
a = json.loads((ROOT / "audio" / "raw" / "attributions.json").read_text(encoding="utf-8"))
used = ["glass_break", "sub_thud", "wood_knock", "leaf_rustle", "cloth_flap", "phone_buzz", "stamp_paper",
        "marker_paper", "metal_creak", "breath_in", "wood_chime", "room_tone", "crowd_murmur", "dawn_birds",
        "felt_piano", "harp_calm"]
for k in used:
    v = a.get(k, {})
    print(f"- `{k}.wav` — **{v.get('title')}** — {v.get('license')} — {v.get('asset_url')}")
print()
try:
    tl = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
    print("spans:")
    for sp in tl["spans"]:
        print(f"  {sp['id']:8s} {sp['speaker']:5s} {sp['t0']:6.2f}-{sp['t1']:6.2f} ({sp['t1']-sp['t0']:.2f}s) | {sp['text']}")
except Exception as e:
    print("timeline not ready", e)
