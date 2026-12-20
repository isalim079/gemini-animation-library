import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
A = json.loads((ROOT / "voice" / "takes" / "asr.json").read_text(encoding="utf-8"))
for lid in sys.argv[1:]:
    for k in sorted(A):
        if k.rsplit("_", 1)[0] == lid:
            v = A[k]
            ws = " ".join(f"{w['w']}@{w['t0']:.2f}" for w in v["words"])
            print(f"{k:11s} score={v['score']:.2f} dur={v['dur']:.2f} | {ws}")
    print()
