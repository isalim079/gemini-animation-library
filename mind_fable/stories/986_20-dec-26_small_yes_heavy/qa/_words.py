import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
A = json.loads((ROOT / "voice" / "takes" / "asr.json").read_text(encoding="utf-8"))
for k in sys.argv[1:]:
    v = A[k]
    print(k, "|", " ".join(f"{w['w']}@{w['t0']:.2f}-{w['t1']:.2f}" for w in v["words"]))
