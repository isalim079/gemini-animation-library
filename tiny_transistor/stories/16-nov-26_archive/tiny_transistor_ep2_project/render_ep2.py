#!/usr/bin/env python3
"""
Tiny Transistor EP2: The 6-Transistor Gang (Series Finale) — 16:9 (1920x1080, 24fps).
Follows the dtmU-KQitHE production standard:
- Locked-baseline 2-4 word captions with yellow CAD selection box (#FACC15) & 4 corner anchor dots
- Continuous noun-synced UI callouts, camera glides, and librosa RMS energy pulses
- Clean character rigs: T1 (MOSFET), C1 (Capacitor), and S6 (6-Transistor SRAM Gang)
"""

import argparse
import json
import math
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1920, 1080
FPS = 24

# Palette (Eye-soothing Studio Dark + Brand Accents)
COL_T1_BODY = (45, 49, 57)     # #2D3139
COL_T1_HI = (64, 70, 82)
COL_METAL = (200, 204, 210)    # #C8CCD2
COL_YELLOW = (255, 196, 0)     # #FFC400
COL_CAD_YEL = (250, 204, 21)   # #FACC15
COL_C1_BLUE = (47, 111, 237)   # #2F6FED
COL_C1_LIGHT = (91, 155, 255)  # #5B9BFF
COL_S6_BODY = (32, 38, 56)     # Dark indigo-gunmetal for 6T SRAM
COL_S6_ACC = (245, 158, 11)    # Amber-orange SRAM accent
COL_GREEN = (52, 211, 153)     # #34D399
COL_WHITE = (255, 255, 255)
COL_GREY_TEXT = (156, 163, 175) # #9CA3AF
COL_OUTLINE = (20, 22, 27)
COL_BG_DARK = (16, 20, 26)
COL_TRACE = (30, 44, 62)
COL_CYAN = (0, 229, 255)
COL_RED = (239, 68, 68)

PROJ_DIR = os.path.dirname(os.path.abspath(__file__))


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def lerp(a, b, t):
    return a + (b - a) * clamp(t)


def ease_in_out(t):
    t = clamp(t)
    return t * t * (3.0 - 2.0 * t)


def ease_out_back(t):
    t = clamp(t)
    c1 = 1.70158
    c3 = c1 + 1.0
    return 1.0 + c3 * pow(t - 1.0, 3) + c1 * pow(t - 1.0, 2)


def get_font(size):
    for p in [
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/SFNS.ttf",
        "/Library/Fonts/Arial Bold.ttf",
    ]:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, int(size))
            except Exception:
                pass
    return ImageFont.load_default()


FONT_CACHE = {}


def font(sz):
    sz = int(max(12, sz))
    if sz not in FONT_CACHE:
        FONT_CACHE[sz] = get_font(sz)
    return FONT_CACHE[sz]


def rrect(draw, xy, r, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = xy
    if x1 <= x0 or y1 <= y0:
        return
    r = min(r, (x1 - x0) / 2, (y1 - y0) / 2)
    draw.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=fill, outline=outline, width=int(max(1, width)))


def thick_line(draw, p1, p2, w, fill):
    draw.line([p1, p2], fill=fill, width=int(max(1, w)))
    r = w / 2.0
    for p in (p1, p2):
        draw.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=fill)


def draw_limbs(draw, pts, w, fill, outline, ow):
    for i in range(len(pts) - 1):
        thick_line(draw, pts[i], pts[i + 1], w + ow * 2, outline)
    for i in range(len(pts) - 1):
        thick_line(draw, pts[i], pts[i + 1], w, fill)


# --- PRE-RENDERED BACKGROUNDS (Studio Grey/Slate Vignette) ---
def make_bg_studio():
    img = Image.new("RGB", (W, H), (22, 26, 32))
    d = ImageDraw.Draw(img)
    # Subtle circuit grid
    for x in range(0, W, 120):
        d.line([(x, 0), (x, H)], fill=(28, 34, 42), width=2)
    for y in range(0, H, 120):
        d.line([(0, y), (W, y)], fill=(28, 34, 42), width=2)
    # Floor horizon
    hy = int(H * 0.68)
    d.rectangle([0, hy, W, H], fill=(16, 20, 26))
    d.line([(0, hy), (W, hy)], fill=(45, 58, 76), width=3)
    return img


def make_bg_city():
    img = Image.new("RGB", (W, H), (14, 18, 26))
    d = ImageDraw.Draw(img)
    hy = int(H * 0.44)
    for i, (rx, rw, rh) in enumerate([
        (0.03, 0.09, 0.22), (0.14, 0.07, 0.16), (0.24, 0.10, 0.27),
        (0.64, 0.10, 0.26), (0.77, 0.07, 0.17), (0.87, 0.09, 0.23),
    ]):
        x0, w, h = int(rx * W), int(rw * W), int(rh * H)
        rrect(d, (x0, hy - h, x0 + w, hy + 8), 6, fill=(22, 28, 40), outline=COL_OUTLINE, width=3)
        d.rectangle([x0 + 16, hy - h + 24, x0 + w - 16, hy - h + 32], fill=COL_CYAN if i % 2 == 0 else COL_S6_ACC)
    d.rectangle([0, hy, W, H], fill=(16, 22, 32))
    for off in range(-7, 8):
        d.line([(W * 0.5 + off * 70, hy), (W * 0.5 + off * 250, H)], fill=COL_TRACE, width=3)
    return img


BG_CACHE = {}


def get_bg(name):
    if name not in BG_CACHE:
        BG_CACHE[name] = make_bg_city() if name == "city" else make_bg_studio()
    return BG_CACHE[name].copy()


# --- CHARACTER RIGS ---
def draw_t1(draw, cx, cy, scale=1.0, expr="neutral", state="ON",
            leg_phase=0.0, jump_y=0.0, arms="down", t_anim=0.0, talking=False):
    breathe = 1.0 + 0.02 * math.sin(t_anim * 3.2)
    blink = (t_anim % 3.8) > 3.66
    s = scale
    ow = max(2, int(4 * s))
    bw, bh = 112 * s * (2.0 - breathe), 120 * s * breathe
    by = cy - 12 * s + jump_y * s
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2

    draw.ellipse([cx - 70 * s, cy + 94 * s, cx + 70 * s, cy + 114 * s], fill=(8, 10, 14))
    hip_y = by1 - 6 * s
    foot_y = cy + 92 * s + jump_y * s * 0.7
    sep = 26 * s
    ls, rs = math.sin(leg_phase) * 24 * s, -math.sin(leg_phase) * 24 * s
    draw_limbs(draw, [(cx - sep, hip_y), (cx - sep + ls, foot_y)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    draw_limbs(draw, [(cx + sep, hip_y), (cx + sep + rs, foot_y)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    for fx in (cx - sep + ls, cx + sep + rs):
        rrect(draw, (fx - 16 * s, foot_y - 12 * s, fx + 18 * s, foot_y + 12 * s), 8 * s, fill=COL_YELLOW, outline=COL_OUTLINE, width=ow)

    sway = math.sin(t_anim * 4.5) * 6 * s
    glove_col = COL_METAL if state == "OFF" else COL_YELLOW
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 10 * s
        if arms == "up":
            pts = [(sx, sy), (sx + side * 28 * s, sy - 28 * s), (sx + side * 44 * s, sy - 64 * s + sway * side)]
        elif arms == "point":
            pts = [(sx, sy), (sx + side * 34 * s, sy - 4 * s), (sx + side * 62 * s, sy - 10 * s + sway)] if side == 1 else [(sx, sy), (sx - 24 * s, sy + 24 * s)]
        elif arms == "talk":
            pts = [(sx, sy), (sx + side * 26 * s, sy - 6 * s + sway), (sx + side * 36 * s, sy - 24 * s - sway)]
        else:
            pts = [(sx, sy), (sx + side * 22 * s, sy + 18 * s), (sx + side * 28 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 12 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=glove_col, outline=COL_OUTLINE, width=ow)

    tw, th = bw * 0.62, 36 * s
    rrect(draw, (cx - tw / 2, by0 - th + 6 * s, cx + tw / 2, by0 + 10 * s), 10 * s, fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    hr = 10 * s
    draw.ellipse([cx - hr, by0 - th * 0.56 - hr, cx + hr, by0 - th * 0.56 + hr], fill=COL_BG_DARK, outline=COL_OUTLINE, width=ow)
    rrect(draw, (bx0, by0, bx1, by1), 16 * s, fill=COL_T1_BODY, outline=COL_OUTLINE, width=ow)
    rrect(draw, (bx0 + 6 * s, by0 + 6 * s, bx1 - 6 * s, by0 + 16 * s), 5 * s, fill=COL_T1_HI)

    eye_y, eye_sep, ew, eh = by - 14 * s, 22 * s, 15 * s, 18 * s
    eye_fill = COL_YELLOW if state == "ON" else COL_WHITE
    for es in (-1, 1):
        ex = cx + es * eye_sep
        if state == "OFF" or blink:
            draw.arc([ex - ew, eye_y - 4 * s, ex + ew, eye_y + 10 * s], 0, 180, fill=COL_WHITE, width=max(2, int(4 * s)))
        else:
            draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=eye_fill, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
            pr = 6 * s
            draw.ellipse([ex - pr, eye_y - pr, ex + pr, eye_y + pr], fill=COL_OUTLINE)
            if expr == "determined":
                draw.line([(ex - es * ew, eye_y - eh + 5 * s), (ex + es * ew, eye_y - eh - 5 * s)], fill=COL_OUTLINE, width=max(2, int(5 * s)))

    my = by + 11 * s
    if talking and (int(t_anim * 12) % 2 == 0):
        draw.ellipse([cx - 12 * s, my - 4 * s, cx + 12 * s, my + 11 * s], fill=COL_WHITE)
    elif expr in ("happy", "determined"):
        draw.chord([cx - 16 * s, my - 6 * s, cx + 16 * s, my + 14 * s], 0, 180, fill=COL_WHITE)
    elif expr in ("surprised", "alarmed"):
        draw.ellipse([cx - 10 * s, my - 5 * s, cx + 10 * s, my + 11 * s], fill=COL_WHITE)
    else:
        draw.arc([cx - 12 * s, my - 5 * s, cx + 12 * s, my + 8 * s], 15, 165, fill=COL_WHITE, width=max(2, int(3.5 * s)))
    f = font(21 * s)
    bb = draw.textbbox((0, 0), "T1", font=f)
    draw.text((cx - (bb[2] - bb[0]) / 2, by1 - (bb[3] - bb[1]) - 10 * s), "T1", font=f, fill=COL_WHITE)


def draw_c1(draw, cx, cy, scale=1.0, expr="neutral", state="CHARGED",
            arms="down", t_anim=0.0, talking=False):
    breathe = 1.0 + 0.02 * math.cos(t_anim * 2.8)
    blink = (t_anim % 4.3) > 4.16
    s = scale
    ow = max(2, int(4 * s))
    bw = (118 if state == "CHARGED" else 102) * s * (2.0 - breathe)
    bh = (165 if state == "CHARGED" else 148) * s * breathe
    by = cy - 22 * s + (12 * s if state == "EMPTY" else 0)
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2
    body_col = (130, 152, 190) if state == "EMPTY" else COL_C1_BLUE

    draw.ellipse([cx - 70 * s, cy + 94 * s, cx + 70 * s, cy + 114 * s], fill=(8, 10, 14))
    hip_y, foot_y = by1 - 6 * s, cy + 92 * s
    for side in (-1, 1):
        lx = cx + side * 26 * s
        draw_limbs(draw, [(lx, hip_y), (lx, foot_y)], 13 * s, COL_METAL, COL_OUTLINE, ow)
        rrect(draw, (lx - 16 * s, foot_y - 12 * s, lx + 18 * s, foot_y + 12 * s), 8 * s, fill=body_col, outline=COL_OUTLINE, width=ow)

    sway = math.sin(t_anim * 3.8) * 6 * s
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 12 * s
        if arms == "up":
            pts = [(sx, sy), (sx + side * 28 * s, sy - 28 * s), (sx + side * 44 * s, sy - 64 * s + sway * side)]
        else:
            pts = [(sx, sy), (sx + side * 24 * s, sy + 16 * s), (sx + side * 28 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 12 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=body_col, outline=COL_OUTLINE, width=ow)

    rrect(draw, (bx0, by0, bx1, by1), 18 * s, fill=body_col, outline=COL_OUTLINE, width=ow)
    draw.rectangle([bx0 + 10 * s, by0 + 22 * s, bx0 + 24 * s, by1 - 14 * s], fill=COL_WHITE)
    draw.ellipse([bx0 + 4 * s, by0 - 12 * s, bx1 - 4 * s, by0 + 18 * s], fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    draw.line([(cx - 24 * s, by0 - 2 * s), (cx + 24 * s, by0 + 8 * s)], fill=COL_OUTLINE, width=max(2, int(3 * s)))
    draw.line([(cx + 24 * s, by0 - 2 * s), (cx - 24 * s, by0 + 8 * s)], fill=COL_OUTLINE, width=max(2, int(3 * s)))

    eye_y, eye_sep, ew, eh = by - 18 * s, 22 * s, 15 * s, 18 * s
    for es in (-1, 1):
        ex = cx + es * eye_sep
        if blink:
            draw.arc([ex - ew, eye_y - 4 * s, ex + ew, eye_y + 10 * s], 0, 180, fill=COL_WHITE, width=max(2, int(4 * s)))
        else:
            draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=COL_WHITE, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
            pr = 6 * s
            draw.ellipse([ex - pr, eye_y - pr, ex + pr, eye_y + pr], fill=COL_OUTLINE)
            if expr == "determined":
                draw.line([(ex - es * ew, eye_y - eh + 5 * s), (ex + es * ew, eye_y - eh - 5 * s)], fill=COL_OUTLINE, width=max(2, int(5 * s)))

    my = by + 12 * s
    if talking and (int(t_anim * 10) % 2 == 0):
        draw.ellipse([cx - 12 * s, my - 4 * s, cx + 12 * s, my + 11 * s], fill=COL_WHITE)
    elif expr in ("happy", "determined"):
        draw.chord([cx - 16 * s, my - 6 * s, cx + 16 * s, my + 14 * s], 0, 180, fill=COL_WHITE)
    elif expr in ("surprised", "alarmed", "sad"):
        draw.arc([cx - 12 * s, my + 2 * s, cx + 12 * s, my + 16 * s], 195, 345, fill=COL_WHITE, width=max(2, int(3.5 * s)))
    else:
        draw.arc([cx - 12 * s, my - 5 * s, cx + 12 * s, my + 8 * s], 15, 165, fill=COL_WHITE, width=max(2, int(3.5 * s)))
    f = font(21 * s)
    bb = draw.textbbox((0, 0), "C1", font=f)
    draw.text((cx - (bb[2] - bb[0]) / 2, by1 - (bb[3] - bb[1]) - 12 * s), "C1", font=f, fill=COL_WHITE)


def draw_s6(draw, cx, cy, scale=1.0, expr="smug", arms="crossed", t_anim=0.0, talking=False):
    """6T SRAM Gang Leader: wide armored 6-pin chip module with amber-gold glowing visor."""
    breathe = 1.0 + 0.015 * math.sin(t_anim * 3.5)
    s = scale
    ow = max(2, int(4 * s))
    bw, bh = 165 * s * (2.0 - breathe), 132 * s * breathe
    by = cy - 16 * s
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2

    draw.ellipse([cx - 95 * s, cy + 94 * s, cx + 95 * s, cy + 114 * s], fill=(8, 10, 14))
    # 6 silver pins along bottom edge
    for i in range(6):
        px = lerp(bx0 + 20 * s, bx1 - 20 * s, i / 5.0)
        rrect(draw, (px - 6 * s, by1 - 4 * s, px + 6 * s, cy + 92 * s), 3 * s, fill=COL_METAL, outline=COL_OUTLINE, width=max(1, ow // 2))

    # Arms
    sway = math.sin(t_anim * 4.0) * 5 * s
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 8 * s
        if arms == "up":
            pts = [(sx, sy), (sx + side * 32 * s, sy - 26 * s), (sx + side * 52 * s, sy - 62 * s + sway * side)]
        elif arms == "crossed":
            pts = [(sx, sy), (sx + side * 34 * s, sy + 10 * s), (sx + side * 28 * s, sy + 36 * s + sway * 0.4)]
        else:
            pts = [(sx, sy), (sx + side * 30 * s, sy + 18 * s), (sx + side * 36 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 13 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=COL_S6_ACC, outline=COL_OUTLINE, width=ow)

    # Body + top cooling fins
    for fi in range(3):
        fx = cx - 45 * s + fi * 45 * s
        rrect(draw, (fx - 12 * s, by0 - 20 * s, fx + 12 * s, by0 + 6 * s), 4 * s, fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    rrect(draw, (bx0, by0, bx1, by1), 16 * s, fill=COL_S6_BODY, outline=COL_OUTLINE, width=ow)
    rrect(draw, (bx0 + 8 * s, by0 + 8 * s, bx1 - 8 * s, by0 + 18 * s), 4 * s, fill=(52, 62, 90))

    # Glowing amber eyes
    eye_y, eye_sep, ew, eh = by - 16 * s, 30 * s, 18 * s, 14 * s
    for es in (-1, 1):
        ex = cx + es * eye_sep
        rrect(draw, (ex - ew, eye_y - eh, ex + ew, eye_y + eh), 6 * s, fill=COL_S6_ACC, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
        draw.ellipse([ex - 5 * s, eye_y - 5 * s, ex + 5 * s, eye_y + 5 * s], fill=COL_OUTLINE)
        if expr == "smug":
            draw.line([(ex - es * ew, eye_y - eh + 4 * s), (ex + es * ew, eye_y - eh - 4 * s)], fill=COL_OUTLINE, width=max(2, int(4 * s)))

    my = by + 12 * s
    if talking and (int(t_anim * 12) % 2 == 0):
        draw.ellipse([cx - 14 * s, my - 4 * s, cx + 14 * s, my + 10 * s], fill=COL_WHITE)
    elif expr in ("happy", "smug"):
        draw.arc([cx - 16 * s, my - 6 * s, cx + 16 * s, my + 10 * s], 10, 170, fill=COL_WHITE, width=max(2, int(3.5 * s)))
    else:
        draw.line([(cx - 12 * s, my + 4 * s), (cx + 12 * s, my + 4 * s)], fill=COL_WHITE, width=max(2, int(3.5 * s)))
    f = font(20 * s)
    bb = draw.textbbox((0, 0), "6T SRAM", font=f)
    draw.text((cx - (bb[2] - bb[0]) / 2, by1 - (bb[3] - bb[1]) - 10 * s), "6T SRAM", font=f, fill=COL_S6_ACC)


# --- UI CALLOUT BADGE (dtmU-KQitHE style) ---
def draw_callout(draw, cx, cy, label, accent=COL_CAD_YEL, reveal=1.0):
    if reveal <= 0.02:
        return
    p = ease_out_back(clamp(reveal))
    f = font(30)
    bb = draw.textbbox((0, 0), label, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = int((tw + 40) * p), int((th + 24) * p)
    if pw < 10 or ph < 10:
        return
    rrect(draw, (cx - pw // 2, cy - ph // 2, cx + pw // 2, cy + ph // 2), 10, fill=(20, 24, 32), outline=accent, width=3)
    if p > 0.75:
        draw.text((cx - tw // 2, cy - th // 2 - 2), label, font=f, fill=COL_WHITE)


# --- NON-JITTERING CAD SELECTION-BOX CAPTIONS (dtmU-KQitHE Standard) ---
def draw_captions_cad(img, t, captions):
    """
    2-4 words per chunk on a locked horizontal baseline.
    Zero vertical bounce, zero width reflow.
    Active word turns bright white inside a thin yellow CAD selection box (#FACC15) with 4 corner dots.
    """
    active = None
    for c in captions:
        if c["start"] <= t <= c["end"]:
            active = c
            break
    if not active or not active["words"]:
        return

    words = active["words"]
    cur_idx = 0
    for i, w in enumerate(words):
        if w["start"] <= t <= w["end"]:
            cur_idx = i
            break
        elif t > w["end"]:
            cur_idx = i

    chunk_size = 3
    chunk_idx = cur_idx // chunk_size
    chunk = words[chunk_idx * chunk_size : (chunk_idx + 1) * chunk_size]

    f_cap = font(48)
    spaces = 34
    tmp_d = ImageDraw.Draw(img)
    bboxes = [tmp_d.textbbox((0, 0), w["word"], font=f_cap) for w in chunk]
    widths = [bb[2] - bb[0] for bb in bboxes]
    line_h = max(bb[3] - bb[1] for bb in bboxes)
    total_w = sum(widths) + spaces * (len(chunk) - 1)
    x = W // 2 - total_w // 2
    y = int(H * 0.855)

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)

    # Subtle dark translucent backing bar so text is always crisp
    pad_x, pad_y = 32, 16
    rrect(od, (x - pad_x, y - pad_y, x + total_w + pad_x, y + line_h + pad_y + 8), 14,
          fill=(12, 16, 22, 185))

    for w, ww in zip(chunk, widths):
        is_now = (w["start"] <= t <= w["end"])
        # Soft drop shadow on locked baseline
        od.text((x + 2, y + 3), w["word"], font=f_cap, fill=(0, 0, 0, 210))
        if is_now:
            od.text((x, y), w["word"], font=f_cap, fill=COL_WHITE + (255,))
            # CAD-style yellow selection rectangle with 4 corner anchor dots
            bx0, by0 = x - 12, y - 6
            bx1, by1 = x + ww + 12, y + line_h + 12
            od.rectangle([bx0, by0, bx1, by1], outline=COL_CAD_YEL + (255,), width=3)
            dr = 4
            for dx, dy in ((bx0, by0), (bx1, by0), (bx0, by1), (bx1, by1)):
                od.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=COL_CAD_YEL + (255,))
        else:
            od.text((x, y), w["word"], font=f_cap, fill=COL_GREY_TEXT + (255,))
        x += ww + spaces

    rgba_img = img.convert("RGBA")
    rgba_img.alpha_composite(overlay)
    img.paste(rgba_img.convert("RGB"))


def render_shot_raw(t, shot, rms=0.4):
    sid = shot["shot"]
    lt = t - shot["start"]
    dur = max(0.1, shot["duration"])
    p = clamp(lt / dur)

    t1_talk = any(l["speaker"] == "T1" and l["start"] <= t <= l["end"] for l in shot["lines"])
    c1_talk = any(l["speaker"] == "C1" and l["start"] <= t <= l["end"] for l in shot["lines"])
    s6_talk = any(l["speaker"] == "S6" and l["start"] <= t <= l["end"] for l in shot["lines"])

    img = get_bg("city" if sid in (1, 2, 3, 12, 13) else "studio")
    d = ImageDraw.Draw(img)

    # Persistent top-right Chip City Memory Meter
    rrect(d, (W - 320, 28, W - 36, 94), 12, fill=(18, 24, 34), outline=COL_TRACE, width=2)
    d.text((W - 296, 46), f"EP2 FINALE  |  SHOT {sid:02d}/14", font=font(22), fill=COL_GREY_TEXT)

    if sid == 1:
        sc = lerp(1.9, 2.15, ease_in_out(p))
        draw_s6(d, W // 2, int(H * 0.56), scale=sc, expr="smug", arms="crossed", t_anim=t, talking=s6_talk)
        draw_callout(d, int(W * 0.24), 240, "6 TRANSISTORS", COL_S6_ACC, clamp((lt - 0.3) / 0.4))
        draw_callout(d, int(W * 0.76), 240, "0 CAPACITORS", COL_CYAN, clamp((lt - 1.3) / 0.4))

    elif sid == 2:
        draw_c1(d, int(W * 0.34), int(H * 0.58), scale=lerp(1.9, 2.05, p), expr="surprised", state="CHARGED", t_anim=t, talking=c1_talk)
        draw_t1(d, int(W * 0.66), int(H * 0.60), scale=lerp(1.9, 2.05, p), expr="alarmed", state="ON", t_anim=t, talking=t1_talk)

    elif sid == 3:
        draw_t1(d, int(W * 0.28), int(H * 0.60), scale=1.65, expr="determined", state="ON", t_anim=t)
        draw_c1(d, int(W * 0.46), int(H * 0.58), scale=1.65, expr="determined", state="CHARGED", t_anim=t)
        draw_callout(d, int(W * 0.37), 230, "1T + 1C = DRAM", COL_CYAN, clamp((lt - 1.0) / 0.4))
        s6_x = int(lerp(W * 1.15, W * 0.76, ease_out_back(clamp((lt - 4.5) / 0.8))))
        draw_s6(d, s6_x, int(H * 0.58), scale=1.75, expr="smug", t_anim=t)
        draw_callout(d, int(W * 0.76), 230, "RIVAL: 6T SRAM", COL_S6_ACC, clamp((lt - 5.2) / 0.4))

    elif sid == 4:
        img = Image.new("RGB", (W, H), COL_BG_DARK)
        d = ImageDraw.Draw(img)
        bp = ease_out_back(clamp(lt / 0.45))
        d.text((W // 2 - 360, int(lerp(-80, 220, bp))), "TINY TRANSISTOR", font=font(84), fill=COL_YELLOW)
        d.text((W // 2 - 280, int(lerp(1150, 340, bp))), "EP2: THE FINALE", font=font(68), fill=COL_WHITE)
        draw_t1(d, W // 2 - 220, int(H * 0.66), scale=1.6, expr="determined", state="ON", t_anim=t)
        draw_c1(d, W // 2, int(H * 0.64), scale=1.6, expr="determined", state="CHARGED", t_anim=t)
        draw_s6(d, W // 2 + 240, int(H * 0.65), scale=1.6, expr="smug", t_anim=t)

    elif sid == 5:
        # 6T SRAM schematic: 4 inverter transistors in center loop + 2 access gates
        d.text((120, 90), "INSIDE 6T SRAM (1 BIT)", font=font(50), fill=COL_S6_ACC)
        rrect(d, (W // 2 - 380, 220, W // 2 + 380, 720), 24, fill=(22, 28, 40), outline=COL_S6_ACC, width=4)
        # Left & right inverter blocks
        inv_l = clamp((lt - 1.5) / 0.5)
        if inv_l > 0:
            rrect(d, (W // 2 - 240, 320, W // 2 - 40, 620), 16, fill=(32, 44, 68), outline=COL_CYAN, width=3)
            d.text((W // 2 - 205, 455), "INV 1", font=font(32), fill=COL_WHITE)
            rrect(d, (W // 2 + 40, 320, W // 2 + 240, 620), 16, fill=(32, 44, 68), outline=COL_GREEN, width=3)
            d.text((W // 2 + 75, 455), "INV 2", font=font(32), fill=COL_WHITE)
        # 2 access doors on sides
        if lt > 4.5:
            draw_callout(d, W // 2 - 460, 470, "DOOR 1", COL_YELLOW, clamp((lt - 4.5) / 0.4))
            draw_callout(d, W // 2 + 460, 470, "DOOR 2", COL_YELLOW, clamp((lt - 5.0) / 0.4))

    elif sid == 6:
        # Tug-of-war latch: high (1) vs low (0)
        d.text((120, 90), "SELF-LOCKING LATCH", font=font(50), fill=COL_CYAN)
        high_side = 0 if int(lt * 0.8) % 2 == 0 else 1
        c_l = COL_GREEN if high_side == 0 else COL_GREY_TEXT
        c_r = COL_GREEN if high_side == 1 else COL_GREY_TEXT
        rrect(d, (W // 2 - 360, 280, W // 2 - 60, 600), 20, fill=(24, 34, 52), outline=c_l, width=5)
        d.text((W // 2 - 235, 395), "1" if high_side == 0 else "0", font=font(110), fill=c_l)
        rrect(d, (W // 2 + 60, 280, W // 2 + 360, 600), 20, fill=(24, 34, 52), outline=c_r, width=5)
        d.text((W // 2 + 185, 395), "0" if high_side == 0 else "1", font=font(110), fill=c_r)
        draw_callout(d, W // 2, 700, "NO 64ms REFRESH NEEDED", COL_GREEN, clamp((lt - 4.0) / 0.5))

    elif sid == 7:
        # Speed comparison bars
        d.text((120, 90), "SPEED: SRAM vs DRAM", font=font(50), fill=COL_WHITE)
        sram_w = int(lerp(0, 1100, ease_in_out(clamp(lt / 2.2))))
        dram_w = int(lerp(0, 140, ease_in_out(clamp(lt / 2.2))))
        d.text((220, 290), "6T SRAM (L1/L2 CACHE)", font=font(34), fill=COL_S6_ACC)
        rrect(d, (220, 345, 220 + max(20, sram_w), 415), 12, fill=COL_S6_ACC)
        d.text((220, 490), "1T1C DRAM (MAIN RAM)", font=font(34), fill=COL_C1_LIGHT)
        rrect(d, (220, 545, 220 + max(20, dram_w), 615), 12, fill=COL_C1_BLUE)
        draw_callout(d, 1460, 380, "UP TO 10x FASTER", COL_YELLOW, clamp((lt - 1.5) / 0.4))

    elif sid == 8:
        draw_c1(d, int(W * 0.34), int(H * 0.58), scale=1.9, expr="sad", state="EMPTY", t_anim=t, talking=c1_talk)
        draw_s6(d, int(W * 0.66), int(H * 0.56), scale=2.0, expr="smug", arms="crossed", t_anim=t, talking=s6_talk)

    elif sid == 9:
        # Silicon footprint comparison
        draw_t1(d, int(W * 0.24), int(H * 0.60), scale=1.6, expr="determined", state="ON", arms="point", t_anim=t, talking=t1_talk)
        # 1T1C small footprint vs 6T huge footprint
        rrect(d, (640, 400, 820, 580), 16, fill=(24, 48, 72), outline=COL_CYAN, width=4)
        d.text((668, 470), "1T1C", font=font(38), fill=COL_CYAN)
        rrect(d, (960, 250, 1580, 680), 20, fill=(44, 34, 24), outline=COL_S6_ACC, width=5)
        d.text((1120, 440), "6T SRAM (4-6x AREA)", font=font(38), fill=COL_S6_ACC)

    elif sid == 10:
        # Capacity showdown: Megabytes vs Gigabytes (64 billion)
        d.text((120, 90), "CAPACITY: MB vs GB", font=font(50), fill=COL_WHITE)
        rrect(d, (220, 260, 740, 660), 22, fill=(26, 30, 42), outline=COL_S6_ACC, width=4)
        d.text((310, 320), "CPU CACHE", font=font(40), fill=COL_S6_ACC)
        d.text((315, 440), f"{int(lerp(1, 32, p))} MB", font=font(76), fill=COL_WHITE)
        rrect(d, (960, 260, 1700, 660), 22, fill=(22, 34, 54), outline=COL_CYAN, width=4)
        d.text((1160, 320), "8 GB DRAM", font=font(40), fill=COL_CYAN)
        cnt = int(ease_in_out(p) * 64_000_000_000)
        d.text((1040, 445), f"{cnt:,}", font=font(56), fill=COL_YELLOW)
        d.text((1210, 525), "1T1C PAIRS", font=font(32), fill=COL_GREY_TEXT)

    elif sid == 11:
        # Power off: SRAM & DRAM fade dark, SSD/Flash glows safe at bottom
        fade = clamp(1.0 - p * 1.4)
        if fade > 0.15:
            draw_s6(d, int(W * 0.30), int(H * 0.44), scale=1.4, expr="neutral", t_anim=t)
            draw_c1(d, int(W * 0.70), int(H * 0.44), scale=1.4, expr="alarmed", state="EMPTY", t_anim=t)
        draw_callout(d, int(W * 0.50), 210, "POWER OFF = VOLATILE LOST", COL_RED, clamp((lt - 1.2) / 0.4))
        flash_p = clamp((lt - 4.0) / 0.6)
        if flash_p > 0.02:
            rrect(d, (W // 2 - 360, 580, W // 2 + 360, 740), 18, fill=(20, 46, 38), outline=COL_GREEN, width=5)
            d.text((W // 2 - 245, 635), "SOLID-STATE FLASH: SAFE", font=font(38), fill=COL_GREEN)

    elif sid == 12:
        # CPU Request data highway: pulses flying from DRAM -> SRAM -> CPU
        rrect(d, (160, 320, 440, 580), 20, fill=(30, 38, 56), outline=COL_WHITE, width=4)
        d.text((255, 430), "CPU", font=font(48), fill=COL_WHITE)
        d.line([(440, 450), (1680, 450)], fill=COL_TRACE, width=14)
        # Moving data packets
        for i in range(6):
            px = int(1620 - ((lt * 520 + i * 210) % 1160))
            col_pkt = COL_S6_ACC if px < 980 else COL_CYAN
            d.ellipse([px - 14, 436, px + 14, 464], fill=col_pkt)
        draw_s6(d, 800, 560, scale=1.45, expr="happy", arms="up", t_anim=t)
        draw_t1(d, 1260, 570, scale=1.35, expr="happy", state="ON", arms="switch", t_anim=t)
        draw_c1(d, 1480, 560, scale=1.35, expr="happy", state="CHARGED", t_anim=t)

    elif sid == 13:
        sc = lerp(1.65, 1.80, ease_in_out(p))
        draw_t1(d, int(W * 0.25), int(H * 0.58), scale=sc, expr="happy", state="ON", arms="up", t_anim=t, talking=t1_talk)
        draw_c1(d, int(W * 0.50), int(H * 0.57), scale=sc, expr="happy", state="CHARGED", arms="up", t_anim=t, talking=c1_talk)
        draw_s6(d, int(W * 0.75), int(H * 0.57), scale=sc, expr="happy", arms="up", t_anim=t, talking=s6_talk)

    elif sid == 14:
        # Memory Hierarchy Pyramid
        d.text((120, 90), "THE MEMORY HIERARCHY", font=font(52), fill=COL_YELLOW)
        tiers = [
            (0.6, 260, 500, "6T SRAM CACHE (SPEED)", COL_S6_ACC),
            (1.8, 390, 640, "1T1C DRAM (CAPACITY)", COL_CYAN),
            (3.0, 520, 800, "FLASH / SSD (STORAGE)", COL_GREEN),
        ]
        for t_on, ty, tw, lbl, col in tiers:
            tp = ease_out_back(clamp((lt - t_on) / 0.45))
            if tp > 0.05:
                hw = int(tw * 0.5 * tp)
                rrect(d, (W // 2 - hw, ty, W // 2 + hw, ty + 100), 14, fill=(22, 28, 40), outline=col, width=4)
                if tp > 0.8:
                    f_t = font(34)
                    bb = d.textbbox((0, 0), lbl, font=f_t)
                    d.text((W // 2 - (bb[2] - bb[0]) // 2, ty + 32), lbl, font=f_t, fill=COL_WHITE)

    # Subtle librosa energy ring in top-left during vocal peaks
    if rms > 0.62:
        rr = int(10 + 16 * rms)
        d.ellipse([48 - rr, 48 - rr, 48 + rr, 48 + rr], outline=COL_CAD_YEL, width=3)

    return img


def render_frame_img(t, timings, rms=0.4):
    shots = timings["shots"]
    idx = len(shots) - 1
    for i, s in enumerate(shots):
        if s["start"] <= t < s["end"]:
            idx = i
            break
    shot = shots[idx]
    img = render_shot_raw(t, shot, rms=rms)

    # Smooth 5-frame (0.20s) crossfade between shots
    lt = t - shot["start"]
    if idx > 0 and lt < 0.20:
        prev_img = render_shot_raw(t, shots[idx - 1], rms=rms)
        img = Image.blend(prev_img, img, clamp(lt / 0.20))

    draw_captions_cad(img, t, timings["captions"])
    return img


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--end", type=int, default=-1)
    parser.add_argument("--out", type=str, required=True)
    parser.add_argument("--verify", action="store_true")
    args = parser.parse_args()

    with open(os.path.join(PROJ_DIR, "timings.json")) as f:
        timings = json.load(f)
    sync_path = os.path.join(PROJ_DIR, "audio_sync.json")
    rms_list = json.load(open(sync_path))["rms_24fps"] if os.path.exists(sync_path) else []

    total_frames = int(timings["total_duration"] * FPS)
    f_start = args.start
    f_end = total_frames if args.end < 0 else min(args.end, total_frames)

    if args.verify:
        for sid, name in ((1, "verify_ep2_shot01.png"), (6, "verify_ep2_shot06.png"), (10, "verify_ep2_shot10.png"), (14, "verify_ep2_shot14.png")):
            s = timings["shots"][sid - 1]
            t_mid = (s["start"] + s["end"]) * 0.5
            fi_mid = min(len(rms_list) - 1, int(t_mid * FPS)) if rms_list else 0
            r_val = rms_list[fi_mid] if rms_list else 0.5
            render_frame_img(t_mid, timings, rms=r_val).save(os.path.join(PROJ_DIR, name))
        print("Saved EP2 verification PNGs.")
        return

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
        args.out,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(f_start, f_end):
        r_val = rms_list[fi] if fi < len(rms_list) else 0.4
        frame = render_frame_img(fi / FPS, timings, rms=r_val)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        sys.exit(ret)
    print(f"Rendered frames {f_start}..{f_end} -> {args.out}")


if __name__ == "__main__":
    main()
