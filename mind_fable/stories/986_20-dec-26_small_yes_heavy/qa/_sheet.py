#!/usr/bin/env python3
"""Helper: build 2x2 contact sheets (1080x1920) from named stills for visual QA."""
import sys
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ST = ROOT / "qa" / "stills"
OUT = ROOT / "qa" / "sheets"
OUT.mkdir(exist_ok=True)
names = sys.argv[2:]
tag = sys.argv[1]
for i in range(0, len(names), 4):
    grp = names[i : i + 4]
    sheet = Image.new("RGB", (1080, 1920), (16, 20, 28))
    for j, n in enumerate(grp):
        p = ST / f"t_{float(n):05.2f}.jpg"
        if not p.exists():
            print("missing", p)
            continue
        im = Image.open(p).resize((540, 960), Image.Resampling.LANCZOS)
        sheet.paste(im, ((j % 2) * 540, (j // 2) * 960))
    out = OUT / f"{tag}_{i // 4}.jpg"
    sheet.save(out, quality=88)
    print(out.name, grp)
