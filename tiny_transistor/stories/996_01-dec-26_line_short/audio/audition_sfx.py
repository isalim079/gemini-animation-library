#!/usr/bin/env python3
"""Audition, find clean trims, tag, and verify realness of all SFX candidates using earshot."""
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

RAW = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"
REV_SFX = rev_audio / "assets/sfx"
REV_KEN = rev_audio / "assets/kenney"

TARGETS = [
    (RAW / "pencil_0.wav", "pencil drawing a line on paper", "texture"),
    (RAW / "pencil_1.wav", "pencil drawing a line on paper", "texture"),
    (RAW / "footsteps_wood_0.wav", "a single light footstep tap", "event"),
    (RAW / "footsteps_tiles_1.wav", "a single light footstep tap", "event"),
    (REV_KEN / "footstep_concrete_002.ogg", "a single light footstep tap", "event"),
    (RAW / "kick_stone_0.wav", "kicking a small stone", "event"),
    (REV_SFX / "mk-1489_air-woosh.wav", "a fast crisp air whoosh", "event"),
    (REV_SFX / "mk-1490_fast-whoosh-transition.wav", "a fast crisp air whoosh", "event"),
    (REV_KEN / "impactSoft_heavy_001.ogg", "a soft body fall thud", "event"),
    (REV_SFX / "mk-2198_strong-punches-to-the-body.wav", "a heavy body thud impact", "event"),
    (REV_SFX / "mk-2889_funny-cartoon-fast-splat.wav", "a funny cartoon splat fall", "event"),
    (RAW / "scream_ouch_0.wav", "a man screaming in pain ouch", "event"),
    (RAW / "scream_ow_0.wav", "a painful cartoon yell ow", "event"),
    (RAW / "breath_0.wav", "a deep breath inhale", "event"),
    (RAW / "breath_0.wav", "a deep breath exhale", "event"),
    (RAW / "boing_0.wav", "a bouncy cartoon spring boing", "event"),
    (RAW / "jump_0.wav", "a cartoon jump sound", "event"),
    (RAW / "jump_1.wav", "a cartoon jump sound", "event"),
    (RAW / "taunt_0.wav", "a funny cartoon tongue raspberry taunt", "event"),
    (RAW / "whistle_tune_0.wav", "a cheerful human whistling melody", "texture"),
    (RAW / "whistle_tune_1.wav", "a cheerful human whistling melody", "event"),
    (RAW / "room_tone_1.wav", "quiet indoor room tone", "texture"),
]

report = []
for path, query, kind in TARGETS:
    if not path.exists():
        print("MISSING:", path)
        continue
    print(f"\n=== {path.name} ({query}) ===")
    try:
        finds = api.find(str(path), query, top=3, kind=kind)
        cands = finds.get("segments") or []
        if not cands:
            cands = [{"start": 0.0, "end": None}]
        best_list = []
        for c in cands[:2]:
            st = float(c.get("start", 0.0))
            en = c.get("end")
            en_f = float(en) if en is not None else None
            desc = api.describe(str(path), start=st, end=en_f)
            real = api.realness(str(path), start=st, end=en_f)
            top_tags = [(t.get("term"), round(t.get("z", 0), 2)) for t in (desc.get("top_tags") or [])[:3]]
            aset = [(a.get("label"), round(a.get("p", 0), 2)) for a in (desc.get("audioset") or [])[:3]]
            entry = {
                "start": round(st, 3),
                "end": round(en_f, 3) if en_f is not None else None,
                "z": round(float(c.get("z", 0.0)), 2) if c.get("z") is not None else None,
                "cut": c.get("cut", ""),
                "top_tags": top_tags,
                "audioset": aset,
                "p_real": round(float(real.get("p_real", 0.0)), 3) if real.get("p_real") is not None else None,
                "verdict": real.get("verdict"),
            }
            best_list.append(entry)
            print(f"  [{entry['start']}..{entry['end']}] z={entry['z']} cut='{entry['cut']}' p_real={entry['p_real']} ({entry['verdict']}) aset={aset} tags={top_tags}")
        report.append({"file": str(path), "name": path.name, "query": query, "candidates": best_list})
    except Exception as e:
        print("  ERROR:", repr(e))

out_path = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/earshot_audit.json"
out_path.write_text(json.dumps(report, indent=2))
print("\nWrote", out_path)
