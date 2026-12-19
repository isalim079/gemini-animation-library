#!/usr/bin/env python3
"""Print spans / caption pages / picks for QA."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
t = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
print("spans:")
for sp in t["spans"]:
    print(f"  {sp['id']:8s} {sp['speaker']:5s} {sp['t0']:6.2f}-{sp['t1']:6.2f} ({sp['t1']-sp['t0']:.2f}s) | {sp['text']}")
print("caption pages:", len(t["captions"]))
bad = 0
for c in t["captions"]:
    txt = " ".join(w["w"] for w in c["words"])
    kws = [w["w"] for w in c["words"] if w["kw"]]
    flag = ""
    if c["lines"] > 2 or len(c["words"]) > 5:
        flag = "  <-- LIMIT!"
        bad += 1
    print(f"  {c['id']:12s} {c['t0']:6.2f}-{c['t1']:6.2f} L{c['lines']} W{len(c['words'])} kw={kws} | {txt}{flag}")
print("limit violations:", bad)
