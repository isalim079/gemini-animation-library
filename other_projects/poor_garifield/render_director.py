#!/usr/bin/env python3
"""
Poor Garifield — Animation-Director Remake (chicken-2d style, 1080x1920 @ 24fps, 45.0s)
Implements animation-director SKILL.md §3 & §6a:
- Hook in <= 3s (0.0-2.5s): Empty bowl + low-angle porch laugh before title
- Title drop (2.5-5.0s): Squash-and-settle title + foreground car wipe-by
- Muted desaturated grey-brown painted backgrounds; Garifield is the saturated focal color
- Smooth 24fps camera moves + character animation stepped on 2s (12fps) with secondary motion
- Manga FX: radial focusLines, horizontal speedLines, 2-frame impactFrame, whiteStreakFlash
- Condensed 1-card credits (<= 5s) over darkened blurred final frame
"""

import math
import os
import random
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

W, H = 1080, 1920
FPS = 24
TOTAL_DUR = 45.0
TOTAL_FRAMES = int(TOTAL_DUR * FPS)  # 1080 frames
PROJ_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_RAW = os.path.join(PROJ_DIR, "raw_director.mp4")

INK = (38, 26, 20)
WHITE = (255, 255, 255)
CREAM = (255, 246, 229)
ANGELINA_CREAM = (252, 248, 240)
MOMO_CREAM = (255, 248, 236)
MOMO_STRIPE = (74, 53, 40)
GINGER = (244, 162, 89)        # Saturated hero focal color
GINGER_DARK = (184, 93, 43)
AMBER_EYE = (196, 118, 38)
SKY_BLUE = (110, 193, 228)
PINK_NOSE = (244, 151, 142)
PINK_BLUSH = (247, 178, 166)
DOG_TAN = (186, 152, 118)      # Desaturated supporting palette
DOG_CREAM = (224, 212, 194)
BURGUNDY = (118, 38, 56)
LIME_GOLD = (212, 224, 56)     # Chicken-style lime-gold title accent
GOLD = (245, 196, 32)
FISH_SILVER = (186, 214, 236)
FISH_BLUE = (96, 146, 192)
RAIN_BLUE = (156, 192, 224)


def load_font(size, bold=True):
    for p in [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
    ]:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()


FONT_TITLE = load_font(92, True)
FONT_SIGN = load_font(38, True)
FONT_CRED_ROLE = load_font(44, True)
FONT_CRED_NAME = load_font(38, False)


def lerp(a, b, u):
    return a + (b - a) * max(0.0, min(1.0, u))


def draw_muted_bg(draw, top_col, bot_col):
    steps = 24
    sh = H // steps + 1
    for i in range(steps):
        u = i / (steps - 1)
        c = tuple(int(lerp(top_col[k], bot_col[k], u)) for k in range(3))
        draw.rectangle([0, i * sh, W, (i + 1) * sh], fill=c)


def draw_brick_storefront(draw, y_top=460, y_bot=1220, dark=True):
    base = (68, 62, 58) if dark else (106, 94, 86)  # Desaturated grey-brown
    mortar = (46, 42, 40) if dark else (76, 68, 62)
    draw.rectangle([0, y_top, W, y_bot], fill=base)
    bh, bw = 46, 114
    for row, yy in enumerate(range(y_top, y_bot, bh)):
        draw.line([(0, yy), (W, yy)], fill=mortar, width=3)
        off = (bw // 2) if (row % 2) else 0
        for xx in range(-off, W + bw, bw):
            draw.line([(xx, yy), (xx, yy + bh)], fill=mortar, width=3)

    door_col = (44, 44, 50) if dark else (168, 150, 118)
    draw.rectangle([160, y_top + 170, 920, y_bot], fill=door_col, outline=INK, width=8)
    draw.polygon([(80, y_top + 170), (1000, y_top + 170), (1040, y_top + 250), (40, y_top + 250)],
                 fill=(92, 74, 58), outline=INK, width=8)
    draw.rounded_rectangle([260, y_top + 45, 820, y_top + 135], radius=14, fill=(98, 82, 64), outline=INK, width=7)
    draw_outlined_text(draw, (395, y_top + 68), "CATZZ CAFE", FONT_SIGN, (228, 220, 185), INK, stroke=4)


def draw_cobblestone(draw, y_top=1220, dark=True):
    col = (54, 58, 64) if dark else (88, 88, 92)
    line_col = (38, 40, 46) if dark else (64, 64, 68)
    draw.rectangle([0, y_top, W, H], fill=col)
    draw.line([(0, y_top), (W, y_top)], fill=INK, width=8)
    for row in range(6):
        yy = y_top + 35 + row * 95
        draw.line([(0, yy), (W, yy)], fill=line_col, width=3)
        off = 80 if row % 2 else 0
        for xx in range(-off, W + 160, 160):
            draw.line([(xx, yy), (xx, yy + 95)], fill=line_col, width=3)


def draw_outlined_text(draw, pos, text, font, fill_col, outline_col=INK, stroke=7):
    x, y = pos
    for dx in range(-stroke, stroke + 1, 2):
        for dy in range(-stroke, stroke + 1, 2):
            if dx * dx + dy * dy <= stroke * stroke:
                draw.text((x + dx, y + dy), text, font=font, fill=outline_col)
    draw.text((x, y), text, font=font, fill=fill_col)


def draw_focus_lines(draw, cx, cy, ts, count=26):
    rng = random.Random(int(ts * 12))
    for i in range(count):
        ang = (i / count) * 2 * math.pi + rng.uniform(-0.04, 0.04)
        r0 = rng.uniform(220, 340)
        r1 = 1100
        x0, y0 = cx + math.cos(ang) * r0, cy + math.sin(ang) * r0
        x1, y1 = cx + math.cos(ang) * r1, cy + math.sin(ang) * r1
        draw.line([(x0, y0), (x1, y1)], fill=INK, width=rng.randint(3, 7))


def draw_speed_lines(draw, ts, count=28):
    rng = random.Random(int(ts * 12) + 77)
    for _ in range(count):
        y = rng.randint(150, H - 150)
        x0 = rng.randint(0, W // 2)
        ln = rng.randint(240, 620)
        draw.line([(x0, y), (x0 + ln, y)], fill=(235, 240, 248), width=rng.randint(3, 6))


def draw_rain(draw, t, count=48):
    for i in range(count):
        seed_x = (i * 173 + 47) % W
        speed = 1150 + (i % 5) * 190
        y0 = ((i * 239 + t * speed) % (H + 200)) - 100
        x0 = (seed_x - t * 180) % W
        draw.line([(x0, y0), (x0 - 22, y0 + 55)], fill=RAIN_BLUE, width=3)


def draw_garifield(draw, cx, cy, scale=1.0, mood="sad", ts=0.0, outfit=None, glasses=False):
    s = scale
    # Contact shadow
    draw.ellipse([cx - int(145 * s), cy + int(175 * s), cx + int(145 * s), cy + int(225 * s)], fill=(28, 30, 36))
    # Secondary motion: breathing + tail sway stepped on 2s (ts)
    breath = math.sin(ts * 3.5) * 4 * s
    tx, ty = cx - int(135 * s), cy + int(95 * s)
    tail_bob = math.sin(ts * 5.0) * 10 * s
    draw.ellipse([tx - int(55 * s), ty - int(32 * s) + tail_bob, tx + int(55 * s), ty + int(32 * s) + tail_bob],
                 fill=GINGER, outline=INK, width=max(3, int(8 * s)))
    for st in (-25, 0, 25):
        draw.line([(tx + st * s, ty - 24 * s + tail_bob), (tx + st * s, ty + 24 * s + tail_bob)],
                  fill=GINGER_DARK, width=max(2, int(8 * s)))

    bw, bh = int(260 * s), int((230 + breath) * s)
    draw.ellipse([cx - bw // 2, cy - int(20 * s), cx + bw // 2, cy + bh - int(20 * s)],
                 fill=GINGER, outline=INK, width=max(3, int(9 * s)))
    draw.ellipse([cx - int(95 * s), cy + int(15 * s), cx + int(95 * s), cy + int(165 * s)],
                 fill=CREAM, outline=INK, width=max(2, int(5 * s)))

    if outfit == "poncho":
        draw.polygon([
            (cx - int(115 * s), cy + int(10 * s)), (cx + int(115 * s), cy + int(10 * s)),
            (cx + int(148 * s), cy + int(175 * s)), (cx - int(148 * s), cy + int(175 * s)),
        ], fill=(212, 168, 38), outline=INK, width=max(3, int(8 * s)))
    elif outfit == "apron":
        draw.rounded_rectangle([cx - int(85 * s), cy + int(45 * s), cx + int(85 * s), cy + int(175 * s)],
                               radius=int(18 * s), fill=(62, 108, 178), outline=INK, width=max(2, int(6 * s)))
    elif outfit == "bowtie":
        by = cy + int(48 * s)
        draw.polygon([(cx, by), (cx - int(38 * s), by - int(20 * s)), (cx - int(38 * s), by + int(20 * s))], fill=(30, 30, 36), outline=INK, width=max(2, int(5 * s)))
        draw.polygon([(cx, by), (cx + int(38 * s), by - int(20 * s)), (cx + int(38 * s), by + int(20 * s))], fill=(30, 30, 36), outline=INK, width=max(2, int(5 * s)))

    for sign in (-1, 1):
        px = cx + sign * int(68 * s)
        py = cy + int(185 * s)
        draw.ellipse([px - int(36 * s), py - int(24 * s), px + int(36 * s), py + int(24 * s)], fill=CREAM, outline=INK, width=max(3, int(7 * s)))

    hw, hh = int(250 * s), int(200 * s)
    hx0, hy0 = cx - hw // 2, cy - int(175 * s) + int(breath * 0.5)
    ear_droop = int(24 * s) if mood == "sad" else 0
    for sign in (-1, 1):
        ex = cx + sign * int(78 * s)
        ey = hy0 + int(18 * s) + ear_droop
        draw.polygon([(ex - sign * int(42 * s), ey + int(25 * s)), (ex + sign * int(22 * s), ey - int(55 * s) + ear_droop), (ex + sign * int(44 * s), ey + int(45 * s))], fill=GINGER, outline=INK, width=max(3, int(8 * s)))
        draw.polygon([(ex - sign * int(22 * s), ey + int(20 * s)), (ex + sign * int(14 * s), ey - int(30 * s) + ear_droop), (ex + sign * int(28 * s), ey + int(32 * s))], fill=PINK_NOSE)

    draw.ellipse([hx0, hy0, hx0 + hw, hy0 + hh], fill=GINGER, outline=INK, width=max(3, int(9 * s)))
    for dx, tilt in [(-28, -12), (0, 0), (28, 12)]:
        draw.line([(cx + dx * s, hy0 + int(14 * s)), (cx + (dx + tilt) * s, hy0 + int(52 * s))], fill=GINGER_DARK, width=max(2, int(8 * s)))
    for sign in (-1, 1):
        bx = cx + sign * int(72 * s)
        by = hy0 + int(134 * s)
        draw.ellipse([bx - int(22 * s), by - int(12 * s), bx + int(22 * s), by + int(12 * s)], fill=PINK_BLUSH)

    ey_c = hy0 + int(102 * s)
    blink = (int(ts * 2) % 9 == 0) and (ts % 1.0 < 0.12)
    for sign in (-1, 1):
        ex = cx + sign * int(48 * s)
        er = int(28 * s)
        if mood == "happy" or blink:
            draw.arc([ex - er, ey_c - int(18 * s), ex + er, ey_c + int(20 * s)], 190, 350, fill=INK, width=max(3, int(8 * s)))
        else:
            draw.ellipse([ex - er, ey_c - er, ex + er, ey_c + er], fill=WHITE, outline=INK, width=max(2, int(5 * s)))
            ir = int(20 * s)
            draw.ellipse([ex - ir, ey_c - ir, ex + ir, ey_c + ir], fill=AMBER_EYE)
            pr = int(12 * s)
            draw.ellipse([ex - pr, ey_c - pr, ex + pr, ey_c + pr], fill=INK)
            cr = int(7 * s)
            draw.ellipse([ex - int(12 * s), ey_c - int(14 * s), ex - int(12 * s) + cr * 2, ey_c - int(14 * s) + cr * 2], fill=WHITE)
            if mood == "sad":
                draw.chord([ex - er, ey_c - er, ex + er, ey_c + er], 195, 345, fill=GINGER, outline=INK, width=max(2, int(4 * s)))
                draw.ellipse([ex - int(6 * s), ey_c + er - int(4 * s), ex + int(8 * s), ey_c + er + int(14 * s)], fill=RAIN_BLUE)
            elif mood in ("grit", "smug"):
                draw.rectangle([ex - er, ey_c - er, ex + er, ey_c - int(6 * s)], fill=GINGER)
                draw.line([(ex - er, ey_c - int(6 * s)), (ex + er, ey_c - int(6 * s))], fill=INK, width=max(2, int(5 * s)))

    if glasses:
        for sign in (-1, 1):
            gx = cx + sign * int(48 * s)
            draw.rounded_rectangle([gx - int(36 * s), ey_c - int(22 * s), gx + int(36 * s), ey_c + int(24 * s)], radius=int(10 * s), fill=(25, 28, 35), outline=INK, width=max(2, int(5 * s)))
        draw.line([(cx - int(12 * s), ey_c - int(6 * s)), (cx + int(12 * s), ey_c - int(6 * s))], fill=INK, width=max(2, int(6 * s)))

    ny = hy0 + int(130 * s)
    draw.polygon([(cx - int(8 * s), ny), (cx + int(8 * s), ny), (cx, ny + int(10 * s))], fill=PINK_NOSE)
    my = ny + int(16 * s)
    if mood == "sad":
        draw.arc([cx - int(18 * s), my, cx + int(18 * s), my + int(18 * s)], 190, 350, fill=INK, width=max(2, int(5 * s)))
    elif mood in ("happy", "smug"):
        draw.arc([cx - int(24 * s), my - int(10 * s), cx + int(24 * s), my + int(16 * s)], 10, 170, fill=INK, width=max(2, int(5 * s)))


def draw_angelina(draw, cx, cy, scale=1.0, mood="laugh"):
    s = scale
    tx, ty = cx + int(95 * s), cy + int(115 * s)
    draw.arc([tx - int(40 * s), ty - int(90 * s), tx + int(70 * s), ty + int(40 * s)], 270, 90, fill=INK, width=max(3, int(18 * s)))
    draw.arc([tx - int(40 * s), ty - int(90 * s), tx + int(70 * s), ty + int(40 * s)], 270, 90, fill=ANGELINA_CREAM, width=max(2, int(10 * s)))
    draw.ellipse([cx - int(82 * s), cy - int(10 * s), cx + int(82 * s), cy + int(185 * s)], fill=ANGELINA_CREAM, outline=INK, width=max(3, int(8 * s)))
    for sign in (-1, 1):
        lx = cx + sign * int(26 * s)
        draw.rounded_rectangle([lx - int(16 * s), cy + int(70 * s), lx + int(16 * s), cy + int(190 * s)], radius=int(12 * s), fill=ANGELINA_CREAM, outline=INK, width=max(2, int(6 * s)))

    hw, hh = int(196 * s), int(168 * s)
    hx0, hy0 = cx - hw // 2, cy - int(155 * s)
    for sign in (-1, 1):
        ex = cx + sign * int(60 * s)
        ey = hy0 + int(14 * s)
        draw.polygon([(ex - sign * int(34 * s), ey + int(22 * s)), (ex + sign * int(18 * s), ey - int(58 * s)), (ex + sign * int(36 * s), ey + int(40 * s))], fill=ANGELINA_CREAM, outline=INK, width=max(3, int(8 * s)))
        draw.polygon([(ex - sign * int(18 * s), ey + int(18 * s)), (ex + sign * int(12 * s), ey - int(32 * s)), (ex + sign * int(24 * s), ey + int(28 * s))], fill=PINK_NOSE)
    draw.ellipse([hx0, hy0, hx0 + hw, hy0 + hh], fill=ANGELINA_CREAM, outline=INK, width=max(3, int(8 * s)))
    for sign in (-1, 1):
        bx = cx + sign * int(58 * s)
        by = hy0 + int(118 * s)
        draw.ellipse([bx - int(18 * s), by - int(10 * s), bx + int(18 * s), by + int(10 * s)], fill=PINK_BLUSH)

    ey_c = hy0 + int(90 * s)
    for sign in (-1, 1):
        ex = cx + sign * int(42 * s)
        er = int(26 * s)
        if mood == "laugh":
            draw.arc([ex - er, ey_c - int(16 * s), ex + er, ey_c + int(16 * s)], 190, 350, fill=INK, width=max(3, int(7 * s)))
        else:
            r_use = int(32 * s) if mood == "shock" else er
            draw.ellipse([ex - r_use, ey_c - r_use, ex + r_use, ey_c + r_use], fill=WHITE, outline=INK, width=max(2, int(5 * s)))
            ir = int(20 * s)
            draw.ellipse([ex - ir, ey_c - ir, ex + ir, ey_c + ir], fill=SKY_BLUE)
            pr = int(8 * s) if mood == "shock" else int(12 * s)
            draw.ellipse([ex - pr, ey_c - pr, ex + pr, ey_c + pr], fill=INK)
            draw.ellipse([ex - int(10 * s), ey_c - int(12 * s), ex - int(2 * s), ey_c - int(4 * s)], fill=WHITE)
    if mood == "shock":
        draw.chord([hx0 + int(10 * s), hy0 + int(10 * s), hx0 + hw - int(10 * s), hy0 + int(115 * s)], 180, 360, fill=(30, 34, 48))

    ny = hy0 + int(118 * s)
    draw.polygon([(cx - int(7 * s), ny), (cx + int(7 * s), ny), (cx, ny + int(8 * s))], fill=PINK_NOSE)
    my = ny + int(16 * s)
    if mood == "laugh":
        draw.chord([cx - int(20 * s), my - int(4 * s), cx + int(20 * s), my + int(28 * s)], 0, 180, fill=PINK_NOSE, outline=INK, width=max(2, int(5 * s)))
    elif mood == "shock":
        draw.ellipse([cx - int(26 * s), my - int(4 * s), cx + int(26 * s), my + int(56 * s)], fill=(180, 60, 70), outline=INK, width=max(3, int(6 * s)))


def draw_rich_dog(draw, cx, cy, scale=1.0):
    s = scale
    draw.ellipse([cx - int(120 * s), cy - int(10 * s), cx + int(120 * s), cy + int(190 * s)], fill=DOG_TAN, outline=INK, width=max(3, int(9 * s)))
    draw.rounded_rectangle([cx - int(85 * s), cy + int(18 * s), cx + int(85 * s), cy + int(48 * s)], radius=int(14 * s), fill=BURGUNDY, outline=INK, width=max(2, int(6 * s)))
    draw.ellipse([cx - int(16 * s), cy + int(42 * s), cx + int(16 * s), cy + int(74 * s)], fill=GOLD, outline=INK, width=max(2, int(5 * s)))
    hx0, hy0 = cx - int(105 * s), cy - int(155 * s)
    draw.ellipse([hx0, hy0, hx0 + int(210 * s), hy0 + int(175 * s)], fill=DOG_TAN, outline=INK, width=max(3, int(9 * s)))
    draw.ellipse([cx - int(62 * s), hy0 + int(88 * s), cx + int(62 * s), hy0 + int(162 * s)], fill=DOG_CREAM, outline=INK, width=max(2, int(6 * s)))
    draw.ellipse([cx - int(18 * s), hy0 + int(94 * s), cx + int(18 * s), hy0 + int(118 * s)], fill=INK)
    for sign in (-1, 1):
        ex = cx + sign * int(42 * s)
        ey = hy0 + int(68 * s)
        draw.arc([ex - int(20 * s), ey - int(14 * s), ex + int(20 * s), ey + int(14 * s)], 190, 350, fill=INK, width=max(3, int(7 * s)))
    draw.chord([cx - int(32 * s), hy0 + int(120 * s), cx + int(32 * s), hy0 + int(154 * s)], 0, 180, fill=PINK_NOSE, outline=INK, width=max(2, int(5 * s)))


def draw_momo(draw, cx, cy, scale=1.0, ts=0.0):
    s = scale
    tx, ty = cx + int(82 * s), cy + int(55 * s)
    wag = math.sin(ts * 7.0) * 8 * s
    draw.arc([tx - int(35 * s), ty - int(85 * s) + wag, tx + int(60 * s), ty + int(35 * s) + wag], 260, 90, fill=INK, width=max(3, int(24 * s)))
    draw.arc([tx - int(35 * s), ty - int(85 * s) + wag, tx + int(60 * s), ty + int(35 * s) + wag], 260, 90, fill=MOMO_STRIPE, width=max(2, int(14 * s)))
    draw.ellipse([cx - int(105 * s), cy - int(65 * s), cx + int(105 * s), cy + int(120 * s)], fill=MOMO_CREAM, outline=INK, width=max(3, int(8 * s)))
    for sign in (-1, 1):
        ex = cx + sign * int(55 * s)
        ey = cy - int(55 * s)
        draw.polygon([(ex - sign * int(24 * s), ey + int(14 * s)), (ex + sign * int(10 * s), ey - int(34 * s)), (ex + sign * int(26 * s), ey + int(26 * s))], fill=MOMO_CREAM, outline=INK, width=max(3, int(7 * s)))
    ey = cy - int(8 * s)
    for sign in (-1, 1):
        ex = cx + sign * int(36 * s)
        draw.arc([ex - int(16 * s), ey - int(12 * s), ex + int(16 * s), ey + int(12 * s)], 190, 350, fill=INK, width=max(3, int(6 * s)))
    draw.polygon([(cx - int(5 * s), ey + int(14 * s)), (cx + int(5 * s), ey + int(14 * s)), (cx, ey + int(22 * s))], fill=INK)
    draw.arc([cx - int(14 * s), ey + int(20 * s), cx + int(14 * s), ey + int(34 * s)], 10, 170, fill=INK, width=max(2, int(5 * s)))


def draw_fish_mountain(draw, cx, cy, scale=1.0):
    s = scale
    draw.ellipse([cx - int(220 * s), cy + int(50 * s), cx + int(220 * s), cy + int(130 * s)], fill=GOLD, outline=INK, width=max(3, int(8 * s)))
    for ox, oy in [(-110, 40), (0, 45), (110, 40), (-75, -5), (45, -10), (-15, -55), (-125, 10), (120, 15), (10, -95)]:
        fx, fy = cx + ox * s, cy + oy * s
        draw.ellipse([fx - int(58 * s), fy - int(22 * s), fx + int(58 * s), fy + int(22 * s)], fill=FISH_SILVER, outline=INK, width=max(2, int(5 * s)))
        draw.polygon([(fx + int(50 * s), fy), (fx + int(82 * s), fy - int(20 * s)), (fx + int(82 * s), fy + int(20 * s))], fill=FISH_BLUE, outline=INK, width=max(2, int(5 * s)))
        draw.ellipse([fx - int(36 * s), fy - int(8 * s), fx - int(24 * s), fy + int(4 * s)], fill=INK)


def render_frame(f_idx):
    t = f_idx / FPS
    ts = math.floor(t * 12.0) / 12.0  # Character animation stepped on 2s (12fps)!
    img = Image.new("RGB", (W, H), (44, 48, 54))
    draw = ImageDraw.Draw(img)

    # S01 (0.0-2.5s): HOOK FIRST! Empty bowl wobble -> Low-angle porch laugh
    if t < 2.5:
        if t < 1.1:
            draw_muted_bg(draw, (82, 86, 92), (54, 58, 64))
            draw_cobblestone(draw, y_top=940, dark=True)
            wob = math.sin(t * 24) * 10
            draw.ellipse([260, 880 + wob, 820, 1140 + wob], fill=(186, 194, 204), outline=INK, width=10)
            draw.ellipse([300, 910 + wob, 780, 1060 + wob], fill=(92, 98, 108), outline=INK, width=8)
        else:
            draw_muted_bg(draw, (112, 116, 122), (76, 80, 86))
            draw_brick_storefront(draw, y_top=460, y_bot=1080, dark=False)
            draw.rectangle([0, 1080, W, H], fill=(96, 78, 62), outline=INK, width=8)
            draw_angelina(draw, 340, 820, scale=1.35, mood="laugh")
            draw_rich_dog(draw, 740, 820, scale=1.35)

    # S02 (2.5-5.0s): INTRO TITLE AFTER HOOK + Foreground car wipe-by!
    elif t < 5.0:
        lt = t - 2.5
        draw_muted_bg(draw, (90, 96, 104), (58, 62, 68))
        draw_brick_storefront(draw, y_top=460, y_bot=1220, dark=True)
        draw_cobblestone(draw, y_top=1220, dark=True)
        draw_garifield(draw, W // 2, 1020, scale=1.12, mood="sad", ts=ts)
        # Squash-and-settle title drop
        drop_y = int(lerp(-120, 300, min(1.0, lt / 0.45)))
        bb = draw.textbbox((0, 0), "POOR GARIFIELD", font=FONT_TITLE)
        tx = (W - (bb[2] - bb[0])) // 2
        draw_outlined_text(draw, (tx, drop_y), "POOR GARIFIELD", FONT_TITLE, LIME_GOLD, INK, stroke=9)
        if lt > 1.2:
            car_x = int(lerp(-500, W + 500, (lt - 1.2) / 1.1))
            draw.rounded_rectangle([car_x - 420, 960, car_x + 420, 1480], radius=70, fill=(98, 72, 62), outline=INK, width=12)
            for wx in (car_x - 250, car_x + 250):
                draw.ellipse([wx - 90, 1390, wx + 90, 1570], fill=(28, 30, 36), outline=INK, width=10)

    # S03 (5.0-10.5s): Parcels in rain (24fps camera tracking + 12fps walk-on-2s)
    elif t < 10.5:
        lt = t - 5.0
        draw_muted_bg(draw, (58, 64, 72), (76, 82, 90))
        draw_cobblestone(draw, y_top=1220, dark=True)
        gx = int(lerp(240, 740, lt / 5.5))
        bob = abs(math.sin(ts * 9.0)) * 16
        draw_garifield(draw, gx, 1020 - bob, scale=1.18, mood="grit", ts=ts, outfit="poncho")
        for k in range(3):
            draw.rectangle([gx + 65, 810 + k * 75 - bob, gx + 215, 880 + k * 75 - bob], fill=(166, 132, 94), outline=INK, width=6)
        draw_speed_lines(draw, ts, count=20)
        draw_rain(draw, t, count=52)

    # S04 (10.5-15.0s): Slip & Impact Catch
    elif t < 15.0:
        lt = t - 10.5
        if 1.30 <= lt < 1.38:
            draw.rectangle([0, 0, W, H], fill=WHITE)  # Impact frame!
        else:
            draw_muted_bg(draw, (58, 64, 72), (76, 82, 90))
            draw_cobblestone(draw, y_top=1220, dark=True)
            if lt < 1.3:
                draw_garifield(draw, 440, 1020, scale=1.15, mood="sad", ts=ts, outfit="poncho")
                draw.rectangle([620, 880 + int(lt * 90), 790, 1010 + int(lt * 90)], fill=(166, 132, 94), outline=INK, width=7)
            else:
                draw_garifield(draw, W // 2, 960, scale=1.35, mood="grit", ts=ts, outfit="poncho")
                draw_speed_lines(draw, ts, count=16)
            draw_rain(draw, t, count=48)

    # S05 (15.0-20.0s): Skyscraper Window Cleaning
    elif t < 20.0:
        lt = t - 15.0
        draw_muted_bg(draw, (86, 112, 142), (118, 140, 166))
        for gx in range(180, W, 300):
            draw.line([(gx, 0), (gx, H)], fill=(64, 84, 108), width=10)
        draw_garifield(draw, W // 2, 940, scale=1.28, mood="grit", ts=ts, outfit="apron")
        sq_y = int(lerp(420, 1380, min(1.0, lt / 4.2)))
        draw.rectangle([160, sq_y + 28, 920, 1420], fill=(224, 232, 240))
        draw.rectangle([160, sq_y, 920, sq_y + 30], fill=(198, 142, 48), outline=INK, width=6)
        draw_rain(draw, t, count=28)

    # S06 (20.0-25.0s): Box in Dark Alley -> Coin Spark -> Manga Focus Lines!
    elif t < 25.0:
        lt = t - 20.0
        draw_muted_bg(draw, (32, 38, 48), (48, 56, 68))  # Lifted midtones (no crushed blacks!)
        draw_cobblestone(draw, y_top=1240, dark=True)
        draw.rectangle([260, 880, 820, 1260], fill=(138, 106, 76), outline=INK, width=9)
        if lt < 2.8:
            draw_garifield(draw, W // 2, 1020, scale=1.08, mood="sad", ts=ts)
            draw_rain(draw, t, count=26)
        else:
            draw_focus_lines(draw, W // 2, 950, ts, count=26)
            draw_garifield(draw, W // 2, 960, scale=lerp(1.25, 1.52, (lt - 2.8) / 2.2), mood="grit", ts=ts)
            coin_x = int(lerp(900, 620, min(1.0, (lt - 2.8) / 0.8)))
            draw.ellipse([coin_x - 42, 1160, coin_x + 42, 1244], fill=GOLD, outline=INK, width=7)

    # S07 (25.0-30.0s): Hustle Rise & Bow-tie Sunrise
    elif t < 30.0:
        lt = t - 25.0
        draw_muted_bg(draw, (206, 178, 144), (224, 198, 136))
        draw_cobblestone(draw, y_top=1240, dark=False)
        if lt < 2.4:
            draw.rounded_rectangle([340, 560, 740, 1180], radius=45, fill=(214, 228, 238), outline=INK, width=10)
            fill_h = int(lerp(120, 540, lt / 2.4))
            draw.rectangle([355, 1165 - fill_h, 725, 1165], fill=GOLD)
        else:
            draw_focus_lines(draw, W // 2, 940, ts, count=22)
            draw_garifield(draw, W // 2, 960, scale=1.34, mood="happy", ts=ts, outfit="bowtie")

    # S08 (30.0-35.0s): Golden Car Arrival + 1.5s Held Silence
    elif t < 35.0:
        lt = t - 30.0
        draw_muted_bg(draw, (214, 152, 88), (228, 198, 112))
        draw_brick_storefront(draw, y_top=460, y_bot=1180, dark=False)
        draw_cobblestone(draw, y_top=1180, dark=False)
        if lt < 2.5:
            car_x = int(lerp(-380, 540, min(1.0, lt / 2.0)))
            draw.rounded_rectangle([car_x - 360, 860, car_x + 360, 1140], radius=65, fill=GOLD, outline=INK, width=10)
            draw.rounded_rectangle([car_x - 210, 730, car_x + 190, 900], radius=45, fill=(254, 240, 138), outline=INK, width=9)
            for wx in (car_x - 220, car_x + 220):
                draw.ellipse([wx - 68, 1060, wx + 68, 1196], fill=(30, 30, 36), outline=INK, width=8)
                draw.ellipse([wx - 32, 1096, wx + 32, 1160], fill=GOLD)
            draw_speed_lines(draw, ts, count=18)
        else:
            draw_angelina(draw, W // 2, 920, scale=1.42, mood="neutral")

    # S09 (35.0-40.0s): White Streak Flash -> Fish Mountain -> Anime Snap-Zoom Jaw Drop
    elif t < 40.0:
        lt = t - 35.0
        if lt < 0.30:
            draw.rectangle([0, 0, W, H], fill=WHITE)
        elif lt < 2.6:
            draw_muted_bg(draw, (218, 174, 92), (232, 212, 146))
            draw_brick_storefront(draw, y_top=460, y_bot=1180, dark=False)
            draw_cobblestone(draw, y_top=1180, dark=False)
            draw_fish_mountain(draw, 620, 960, scale=1.18)
            draw_garifield(draw, 300, 980, scale=1.18, mood="smug", ts=ts, outfit="bowtie", glasses=True)
        else:
            draw_muted_bg(draw, (218, 174, 92), (232, 212, 146))
            draw_cobblestone(draw, y_top=1180, dark=False)
            draw_focus_lines(draw, W // 2, 920, ts, count=28)
            draw_angelina(draw, W // 2, 920, scale=lerp(1.42, 1.65, min(1.0, (lt - 2.6) / 0.35)), mood="shock")

    # S10 (40.0-45.0s): Loyalty to Momo + Condensed 1-Card Credits (42.2-45.0s)
    else:
        draw_muted_bg(draw, (214, 152, 88), (232, 212, 146))
        draw_brick_storefront(draw, y_top=460, y_bot=1160, dark=False)
        draw_cobblestone(draw, y_top=1160, dark=False)
        draw_angelina(draw, 200, 880, scale=0.82, mood="shock")
        draw_fish_mountain(draw, 620, 1080, scale=0.92)
        draw_garifield(draw, 440, 980, scale=1.12, mood="happy", ts=ts, outfit="bowtie")
        draw_momo(draw, 800, 1030, scale=1.12, ts=ts)
        if t >= 42.2:
            img = img.filter(ImageFilter.GaussianBlur(radius=6))
            overlay = Image.new("RGBA", (W, H), (12, 14, 20, 175))
            img = Image.alpha_composite(img.convert("RGBA"), overlay).convert("RGB")
            draw = ImageDraw.Draw(img)
            for role, name, yy in [
                ("Directed & Animated by", "Catzz Studio", 740),
                ("Starring", "Garifield  •  Momo  •  Angelina", 920),
                ("Style", "Animation Director (chicken-2d)", 1100),
            ]:
                bb1 = draw.textbbox((0, 0), role, font=FONT_CRED_ROLE)
                draw.text(((W - (bb1[2] - bb1[0])) // 2, yy), role, font=FONT_CRED_ROLE, fill=LIME_GOLD)
                bb2 = draw.textbbox((0, 0), name, font=FONT_CRED_NAME)
                draw.text(((W - (bb2[2] - bb2[0])) // 2, yy + 56), name, font=FONT_CRED_NAME, fill=WHITE)

    return np.asarray(img, dtype=np.uint8)


def main():
    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
        "-i", "-",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16",
        "-pix_fmt", "yuv420p", OUT_RAW
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for f_idx in range(TOTAL_FRAMES):
        proc.stdin.write(render_frame(f_idx).tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        sys.exit(ret)
    print(f"Rendered {TOTAL_FRAMES} frames -> {OUT_RAW}")


if __name__ == "__main__":
    main()
