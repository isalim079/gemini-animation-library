#!/usr/bin/env python3
"""Measure Zico face luminance, hoodie hue, face-minus-bg contrast, and build qa/sheet.jpg."""
import colorsys
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
STILLS = sorted((ROOT / "qa" / "stills").glob("t_*.jpg"))

# 1. Build 7x5 contact sheet (qa/sheet.jpg)
cols, rows = 7, 5
tw, th = 216, 384
sheet = Image.new("RGB", (cols * tw, rows * th), (16, 20, 28))
for idx, p in enumerate(STILLS[: cols * rows]):
    im = Image.open(p).resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(im, ((idx % cols) * tw, (idx // cols) * th))
sheet.save(ROOT / "qa" / "sheet.jpg", quality=88)
print(f"Wrote {ROOT / 'qa' / 'sheet.jpg'} ({len(STILLS)} stills)")

# 2. Measure Zico face luminance & hoodie hue on key Zico frames
def measure_frame(name, face_box, hoodie_box, bg_box):
    p = ROOT / "qa" / "stills" / name
    if not p.exists():
        return None
    arr = np.asarray(Image.open(p).convert("RGB"), dtype=np.float64)
    def luma(box):
        x0, y0, x1, y1 = box
        patch = arr[y0:y1, x0:x1]
        return float(np.mean(0.2126 * patch[..., 0] + 0.7152 * patch[..., 1] + 0.0722 * patch[..., 2]))

    # Face white dome pixels (brightest 25% in face_box)
    fx0, fy0, fx1, fy1 = face_box
    fpatch = arr[fy0:fy1, fx0:fx1]
    fl = 0.2126 * fpatch[..., 0] + 0.7152 * fpatch[..., 1] + 0.0722 * fpatch[..., 2]
    face_luma = float(np.percentile(fl, 85))

    # Hoodie gold pixels (high saturation warm yellow in hoodie_box)
    hx0, hy0, hx1, hy1 = hoodie_box
    hpatch = arr[hy0:hy1, hx0:hx1].reshape(-1, 3) / 255.0
    hues = []
    for r, g, b in hpatch[::4]:
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        if s > 0.55 and v > 0.45:
            hues.append(h * 360.0)
    hoodie_hue = float(np.median(hues)) if hues else -1.0
    bg_luma = luma(bg_box)
    return {
        "file": name,
        "face_luma": round(face_luma, 1),
        "bg_luma": round(bg_luma, 1),
        "contrast": round(face_luma - bg_luma, 1),
        "hoodie_hue_deg": round(hoodie_hue, 1),
    }

checks = [
    ("t_00.00.jpg", (50, 960, 220, 1100), (30, 1100, 230, 1260), (400, 600, 600, 800)),      # ANXIOUS
    ("t_33.00.jpg", (300, 450, 740, 860), (260, 880, 780, 1250), (50, 100, 250, 300)),       # NORMAL (S15)
    ("t_46.40.jpg", (200, 650, 880, 1250), (150, 1300, 930, 1750), (50, 50, 250, 250)),      # REVELATION (S23)
    ("t_69.00.jpg", (320, 520, 760, 920), (280, 940, 800, 1320), (50, 100, 250, 300)),       # NORMAL (S33)
]
results = [measure_frame(*c) for c in checks]
(ROOT / "qa" / "stills_metrics.json").write_text(json.dumps(results, indent=2), encoding="utf-8")
print(json.dumps(results, indent=2))
