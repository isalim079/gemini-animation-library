#!/usr/bin/env python3
"""Build qa/sheet.jpg from stills and measure palette / feather / crack / Zico hoodie metrics."""
import colorsys
import json
from pathlib import Path

import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
ST = ROOT / "qa" / "stills"
STILLS = sorted(ST.glob("t_*.jpg"))

# 1. contact sheet (8x6 -> fits all 45 default stills)
cols, rows = 8, 5
tw, th = 200, 356
sheet = Image.new("RGB", (cols * tw, rows * th), (16, 20, 28))
for idx, p in enumerate(STILLS[: cols * rows]):
    im = Image.open(p).resize((tw, th), Image.Resampling.LANCZOS)
    sheet.paste(im, ((idx % cols) * tw, (idx // cols) * th))
sheet.save(ROOT / "qa" / "sheet.jpg", quality=88)
print(f"Wrote {ROOT / 'qa' / 'sheet.jpg'} ({len(STILLS)} stills in {cols}x{rows})")


def load(name):
    p = ST / name
    if not p.exists():
        return None
    return np.asarray(Image.open(p).convert("RGB"), dtype=np.float64)


def luma(a):
    return 0.2126 * a[..., 0] + 0.7152 * a[..., 1] + 0.0722 * a[..., 2]


def colour_stats(name, box=None):
    a = load(name)
    if a is None:
        return None
    if box is not None:
        x0, y0, x1, y1 = box
        a = a[y0:y1, x0:x1]
    flat = a.reshape(-1, 3) / 255.0
    warm, cool, gold = [], [], []
    for r, g, b in flat[::7]:
        h, s, v = colorsys.rgb_to_hsv(r, g, b)
        if s > 0.35 and v > 0.25:
            if h < 0.12 or h > 0.9:
                warm.append(h * 360.0)
            elif 0.5 < h < 0.72:
                cool.append(h * 360.0)
        if 0.10 < h < 0.16 and s > 0.62 and v > 0.62:
            gold.append(h * 360.0)
    return {
        "file": name,
        "mean_luma": round(float(np.mean(luma(a))), 1),
        "warm_px_frac": round(len(warm) / max(1, len(flat[::7])), 3),
        "cool_px_frac": round(len(cool) / max(1, len(flat[::7])), 3),
        "warm_median_hue": round(float(np.median(warm)), 1) if warm else None,
        "gold_px": len(gold),
        "gold_median_hue": round(float(np.median(gold)), 1) if gold else None,
    }


# 2. Zico hoodie gold hue across the film (whole-frame gold pixel detection)
zico_frames = ["t_03.20.jpg", "t_08.20.jpg", "t_14.20.jpg", "t_37.00.jpg", "t_43.20.jpg", "t_54.00.jpg"]
hoodie = [colour_stats(n) for n in zico_frames]

# 3. Feather purity at t=0.00 (brightest white patch in the feather region)
a0 = load("t_00.00.jpg")
feather = None
if a0 is not None:
    reg = a0[120:760, 480:1080]
    mn = reg.min(axis=-1)
    feather = {"p99_min_channel": round(float(np.percentile(mn, 99)), 1), "frac_near_white(>=245)": round(float(np.mean(mn >= 245)), 3)}

# 4. Crack brightness at t=1.20 in the glass tabletop region
a1 = load("t_01.20.jpg")
crack = None
if a1 is not None:
    reg = a1[900:1440, 60:1020]
    mn = reg.min(axis=-1)
    crack = {"frac_bright_white(>=235)": round(float(np.mean(mn >= 235)), 4), "p999_min_channel": round(float(np.percentile(mn, 99.9)), 1)}

# 5. Contrast per shot (warm vs cool balance at key story beats)
beats = ["t_01.20.jpg", "t_05.00.jpg", "t_17.40.jpg", "t_26.80.jpg", "t_37.00.jpg", "t_43.20.jpg", "t_54.00.jpg"]
balance = [colour_stats(n) for n in beats if (ST / n).exists()]

out = {"hoodie_gold": hoodie, "feather_white_t0": feather, "crack_white_t1.20": crack, "story_beats": balance}
(ROOT / "qa" / "stills_metrics.json").write_text(json.dumps(out, indent=2), encoding="utf-8")
print(json.dumps(out, indent=2))
