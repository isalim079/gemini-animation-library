#!/usr/bin/env python3
"""
Tiny Transistor EP1: T1 vs C1, The War — 16:9 (1920x1080, 24fps) 2D flat-vector renderer.
Full character animation, smooth camera motion, animated visual props synchronized to narration,
smooth shot transitions, and ease_out_back active-word caption pills.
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

# Exact Show Palette
COL_T1_BODY = (45, 49, 57)     # #2D3139
COL_T1_HI = (64, 70, 82)
COL_METAL = (200, 204, 210)    # #C8CCD2
COL_YELLOW = (255, 196, 0)     # #FFC400
COL_C1_BLUE = (47, 111, 237)   # #2F6FED
COL_C1_LIGHT = (91, 155, 255)  # #5B9BFF
COL_C1_PALE = (140, 164, 204)
COL_WHITE = (255, 255, 255)
COL_OUTLINE = (20, 22, 27)
COL_BG_DARK = (11, 17, 30)
COL_TRACE = (26, 42, 68)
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


# --- PRE-RENDERED STATIC BACKGROUNDS ---
def make_bg_arena():
    img = Image.new("RGB", (W, H), (14, 21, 38))
    d = ImageDraw.Draw(img)
    d.rectangle([0, 0, W, int(H * 0.48)], fill=(10, 15, 28))
    for i, (rx, rw, rh) in enumerate([
        (0.05, 0.08, 0.24), (0.16, 0.06, 0.18), (0.28, 0.10, 0.28),
        (0.62, 0.10, 0.27), (0.76, 0.06, 0.19), (0.86, 0.09, 0.25),
    ]):
        x0, w, h = int(rx * W), int(rw * W), int(rh * H)
        y0 = int(H * 0.48) - h
        rrect(d, (x0, y0, x0 + w, int(H * 0.48) + 8), 8, fill=(18, 28, 48), outline=COL_OUTLINE, width=3)
        d.rectangle([x0 + 14, y0 + 24, x0 + w - 14, y0 + 34], fill=COL_YELLOW if i < 3 else COL_C1_BLUE)
    hy = int(H * 0.48)
    for off in range(-6, 7):
        d.line([(W * 0.5 + off * 90, hy), (W * 0.5 + off * 280, H)], fill=COL_TRACE, width=4)
    for row in range(1, 7):
        y = int(lerp(hy, H, pow(row / 6.0, 1.6)))
        d.line([(0, y), (W, y)], fill=COL_TRACE, width=3)
    return img


def make_bg_chip_city():
    img = Image.new("RGB", (W, H), (8, 13, 24))
    d = ImageDraw.Draw(img)
    hy = int(H * 0.40)
    for i, (rx, rw, rh) in enumerate([
        (0.02, 0.09, 0.25), (0.13, 0.07, 0.17), (0.22, 0.11, 0.30), (0.36, 0.06, 0.15),
        (0.56, 0.08, 0.20), (0.67, 0.11, 0.29), (0.80, 0.07, 0.18), (0.89, 0.09, 0.26),
    ]):
        x0, w, h = int(rx * W), int(rw * W), int(rh * H)
        rrect(d, (x0, hy - h, x0 + w, hy + 8), 6, fill=(18, 26, 42), outline=COL_OUTLINE, width=3)
        d.rectangle([x0 + 16, hy - h + 28, x0 + w - 16, hy - h + 38], fill=COL_CYAN)
    d.rectangle([0, hy, W, H], fill=(12, 19, 34))
    for off in range(-8, 9):
        d.line([(W * 0.5 + off * 65, hy), (W * 0.5 + off * 240, H)],
               fill=(0, 95, 130) if off % 2 == 0 else COL_TRACE, width=6 if off == 0 else 3)
    for row in range(1, 8):
        y = int(lerp(hy, H, pow(row / 7.0, 1.7)))
        d.line([(0, y), (W, y)], fill=COL_TRACE, width=3)
    return img


def make_bg_memory_grid():
    img = Image.new("RGB", (W, H), (10, 16, 28))
    d = ImageDraw.Draw(img)
    for x in range(0, W, 160):
        d.line([(x, 0), (x, H)], fill=COL_TRACE, width=5)
    for y in range(0, H, 160):
        d.line([(0, y), (W, y)], fill=COL_TRACE, width=5)
    return img


BG_CACHE = {}


def get_bg(name):
    if name not in BG_CACHE:
        if name == "arena":
            BG_CACHE[name] = make_bg_arena()
        elif name == "city":
            BG_CACHE[name] = make_bg_chip_city()
        elif name == "grid":
            BG_CACHE[name] = make_bg_memory_grid()
    return BG_CACHE[name].copy()


# --- ANIMATED CHARACTER RIGS: T1 & C1 ---
def draw_t1(draw, cx, cy, scale=1.0, expr="neutral", state="ON", view="front",
            leg_phase=0.0, jump_y=0.0, arms="down", t_anim=0.0, talking=False):
    # Subtle idle breathing & squash-stretch + periodic blink
    breathe = 1.0 + 0.02 * math.sin(t_anim * 3.2)
    blink = (t_anim % 3.8) > 3.66
    s = scale
    ow = max(2, int(4 * s))
    bw = 112 * s * (2.0 - breathe)
    bh = 120 * s * breathe
    if view == "side":
        bw = 62 * s
    by = cy - 12 * s + jump_y * s
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2

    # Shadow
    d_sh = 72 * s * (1.0 - min(0.35, abs(jump_y) / 100.0))
    draw.ellipse([cx - d_sh, cy + 94 * s, cx + d_sh, cy + 114 * s], fill=(5, 8, 16))

    # Legs + Yellow boots
    hip_y = by1 - 6 * s
    foot_y = cy + 92 * s + jump_y * s * 0.7
    sep = 26 * s if view != "side" else 10 * s
    ls, rs = math.sin(leg_phase) * 26 * s, -math.sin(leg_phase) * 26 * s
    ll = max(0, math.cos(leg_phase)) * 18 * s if abs(leg_phase) > 0.01 else 0
    rl = max(0, -math.cos(leg_phase)) * 18 * s if abs(leg_phase) > 0.01 else 0
    draw_limbs(draw, [(cx - sep, hip_y), (cx - sep + ls, foot_y - ll)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    draw_limbs(draw, [(cx + sep, hip_y), (cx + sep + rs, foot_y - rl)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    for fx, fl in ((cx - sep + ls, ll), (cx + sep + rs, rl)):
        rrect(draw, (fx - 16 * s, foot_y - 12 * s - fl, fx + 18 * s, foot_y + 12 * s - fl), 8 * s, fill=COL_YELLOW, outline=COL_OUTLINE, width=ow)

    # Arms + subtle gesture sway
    sway = math.sin(t_anim * 4.5) * 6 * s
    glove_col = COL_METAL if state == "OFF" else COL_YELLOW
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 10 * s
        if arms == "up":
            pts = [(sx, sy), (sx + side * 28 * s, sy - 28 * s), (sx + side * 44 * s, sy - 66 * s + sway * side)]
        elif arms == "crossed":
            pts = [(sx, sy), (sx + side * 22 * s, sy + 14 * s), (cx - side * 10 * s, sy + 20 * s)]
        elif arms == "switch":
            pts = [(sx, sy), (sx + side * 34 * s, sy + 4 * s), (sx + side * 66 * s, sy + 6 * s + sway)] if side == 1 else [(sx, sy), (sx - 24 * s, sy + 24 * s)]
        elif arms == "talk":
            pts = [(sx, sy), (sx + side * 26 * s, sy - 6 * s + sway), (sx + side * 36 * s, sy - 24 * s - sway)]
        else:
            pts = [(sx, sy), (sx + side * 22 * s, sy + 18 * s), (sx + side * 28 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 12 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=glove_col, outline=COL_OUTLINE, width=ow)

    # Top silver tab with 1 circular hole
    tw, th = bw * 0.62, 36 * s
    rrect(draw, (cx - tw / 2, by0 - th + 6 * s, cx + tw / 2, by0 + 10 * s), 10 * s, fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    hr = 10 * s
    draw.ellipse([cx - hr, by0 - th * 0.56 - hr, cx + hr, by0 - th * 0.56 + hr], fill=COL_BG_DARK, outline=COL_OUTLINE, width=ow)

    # Body
    rrect(draw, (bx0, by0, bx1, by1), 16 * s, fill=COL_T1_BODY, outline=COL_OUTLINE, width=ow)
    rrect(draw, (bx0 + 6 * s, by0 + 6 * s, bx1 - 6 * s, by0 + 16 * s), 5 * s, fill=COL_T1_HI)

    if view != "back":
        eye_y = by - 14 * s
        eye_sep = 22 * s if view != "side" else 10 * s
        ew, eh = 15 * s, 18 * s
        eye_fill = COL_YELLOW if state == "ON" else COL_WHITE
        for es in (-1, 1):
            ex = cx + es * eye_sep
            if state == "OFF" or blink:
                draw.arc([ex - ew, eye_y - 4 * s, ex + ew, eye_y + 10 * s], 0, 180, fill=COL_WHITE, width=max(2, int(4 * s)))
            else:
                draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=eye_fill, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
                pr = 6 * s
                draw.ellipse([ex - pr, eye_y - pr, ex + pr, eye_y + pr], fill=COL_OUTLINE)
                draw.ellipse([ex - 3 * s, eye_y - 4 * s, ex, eye_y - 1 * s], fill=COL_WHITE)
                if expr == "determined":
                    draw.line([(ex - es * ew, eye_y - eh + 5 * s), (ex + es * ew, eye_y - eh - 5 * s)], fill=COL_OUTLINE, width=max(2, int(5 * s)))
        # Mouth (animates when talking!)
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


def draw_c1(draw, cx, cy, scale=1.0, expr="neutral", state="CHARGED", view="front",
            leg_phase=0.0, arms="down", t_anim=0.0, talking=False):
    breathe = 1.0 + 0.02 * math.cos(t_anim * 2.8)
    blink = (t_anim % 4.3) > 4.16
    s = scale
    ow = max(2, int(4 * s))
    bw = (118 if state == "CHARGED" else 98) * s * (2.0 - breathe)
    bh = (165 if state == "CHARGED" else 145) * s * breathe
    by = cy - 22 * s + (14 * s if state == "EMPTY" else 0)
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2
    body_col = COL_C1_PALE if state == "EMPTY" else COL_C1_BLUE

    draw.ellipse([cx - 72 * s, cy + 94 * s, cx + 72 * s, cy + 114 * s], fill=(5, 8, 16))

    hip_y = by1 - 6 * s
    foot_y = cy + 92 * s
    ls, rs = math.sin(leg_phase) * 20 * s, -math.sin(leg_phase) * 20 * s
    ll = max(0, math.cos(leg_phase)) * 14 * s if abs(leg_phase) > 0.01 else 0
    rl = max(0, -math.cos(leg_phase)) * 14 * s if abs(leg_phase) > 0.01 else 0
    for side, sw, fl in ((-1, ls, ll), (1, rs, rl)):
        lx = cx + side * 26 * s
        draw_limbs(draw, [(lx, hip_y), (lx + sw, foot_y - fl)], 13 * s, COL_METAL, COL_OUTLINE, ow)
        rrect(draw, (lx + sw - 16 * s, foot_y - 12 * s - fl, lx + sw + 18 * s, foot_y + 12 * s - fl), 8 * s, fill=body_col, outline=COL_OUTLINE, width=ow)

    sway = math.sin(t_anim * 3.8) * 6 * s
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 12 * s
        if arms == "crossed":
            pts = [(sx, sy), (sx + side * 22 * s, sy + 14 * s), (cx - side * 12 * s, sy + 20 * s)]
        elif arms == "up":
            pts = [(sx, sy), (sx + side * 28 * s, sy - 28 * s), (sx + side * 44 * s, sy - 64 * s + sway * side)]
        else:
            pts = [(sx, sy), (sx + side * 24 * s, sy + 16 * s), (sx + side * 28 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 12 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=body_col, outline=COL_OUTLINE, width=ow)

    rrect(draw, (bx0, by0, bx1, by1), 18 * s, fill=body_col, outline=COL_OUTLINE, width=ow)
    if view != "back":
        draw.rectangle([bx0 + 10 * s, by0 + 22 * s, bx0 + 24 * s, by1 - 14 * s], fill=COL_WHITE)
    draw.ellipse([bx0 + 4 * s, by0 - 12 * s, bx1 - 4 * s, by0 + 18 * s], fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    draw.line([(cx - 24 * s, by0 - 2 * s), (cx + 24 * s, by0 + 8 * s)], fill=COL_OUTLINE, width=max(2, int(3 * s)))
    draw.line([(cx + 24 * s, by0 - 2 * s), (cx - 24 * s, by0 + 8 * s)], fill=COL_OUTLINE, width=max(2, int(3 * s)))

    if view != "back":
        eye_y = by - 18 * s
        eye_sep = 22 * s
        ew, eh = 15 * s, 18 * s
        eye_fill = COL_CYAN if state == "CHARGED" and expr == "determined" else COL_WHITE
        for es in (-1, 1):
            ex = cx + es * eye_sep
            if blink:
                draw.arc([ex - ew, eye_y - 4 * s, ex + ew, eye_y + 10 * s], 0, 180, fill=COL_WHITE, width=max(2, int(4 * s)))
            else:
                draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=eye_fill, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
                pr = 6 * s
                draw.ellipse([ex - pr, eye_y - pr, ex + pr, eye_y + pr], fill=COL_OUTLINE)
                if expr == "determined":
                    draw.line([(ex - es * ew, eye_y - eh + 5 * s), (ex + es * ew, eye_y - eh - 5 * s)], fill=COL_OUTLINE, width=max(2, int(5 * s)))
        my = by + 12 * s
        if talking and (int(t_anim * 10) % 2 == 0):
            draw.ellipse([cx - 12 * s, my - 4 * s, cx + 12 * s, my + 11 * s], fill=COL_WHITE)
        elif expr in ("happy", "determined"):
            draw.chord([cx - 16 * s, my - 6 * s, cx + 16 * s, my + 14 * s], 0, 180, fill=COL_WHITE)
        elif expr in ("surprised", "alarmed"):
            draw.ellipse([cx - 10 * s, my - 5 * s, cx + 10 * s, my + 11 * s], fill=COL_WHITE)
        else:
            draw.arc([cx - 12 * s, my - 5 * s, cx + 12 * s, my + 8 * s], 15, 165, fill=COL_WHITE, width=max(2, int(3.5 * s)))
        f = font(21 * s)
        bb = draw.textbbox((0, 0), "C1", font=f)
        draw.text((cx - (bb[2] - bb[0]) / 2, by1 - (bb[3] - bb[1]) - 12 * s), "C1", font=f, fill=COL_WHITE)


def draw_scoreboard(draw, round_title, t1_score, c1_score, drop_p=1.0):
    y_off = int(lerp(-140, 0, ease_out_back(drop_p)))
    bx0, by0, bx1, by1 = W // 2 - 260, 26 + y_off, W // 2 + 260, 134 + y_off
    rrect(draw, (bx0, by0, bx1, by1), 16, fill=(14, 20, 34), outline=COL_WHITE, width=4)
    rrect(draw, (bx0 + 12, by0 + 12, bx0 + 110, by1 - 12), 10, fill=COL_YELLOW, outline=COL_OUTLINE, width=3)
    draw.text((bx0 + 48, by0 + 22), str(t1_score), font=font(42), fill=COL_OUTLINE)
    rrect(draw, (bx1 - 110, by0 + 12, bx1 - 12, by1 - 12), 10, fill=COL_C1_BLUE, outline=COL_OUTLINE, width=3)
    draw.text((bx1 - 74, by0 + 22), str(c1_score), font=font(42), fill=COL_WHITE)
    f_r = font(26)
    bb = draw.textbbox((0, 0), round_title, font=f_r)
    draw.text((W // 2 - (bb[2] - bb[0]) / 2, by0 + 36), round_title, font=f_r, fill=COL_WHITE)


def draw_captions(img, t, captions, rms=0.4):
    active = None
    for c in captions:
        if c["start"] <= t <= c["end"]:
            active = c
            break
    if not active:
        return
    words = active["words"]
    if not words:
        return
    cur_idx = 0
    for i, w in enumerate(words):
        if w["start"] <= t <= w["end"]:
            cur_idx = i
            break
        elif t > w["end"]:
            cur_idx = i
    chunk_idx = cur_idx // 6
    chunk = words[chunk_idx * 6 : (chunk_idx + 1) * 6]

    f_cap = font(46)
    spk = active["speaker"]
    idle_col = (255, 224, 130) if spk == "T1" else ((155, 198, 255) if spk == "C1" else (225, 232, 242))
    pill_col = COL_YELLOW if spk == "T1" else (COL_C1_BLUE if spk == "C1" else COL_YELLOW)

    spaces = 30
    tmp_d = ImageDraw.Draw(img)
    bboxes = [tmp_d.textbbox((0, 0), w["word"], font=f_cap) for w in chunk]
    widths = [bb[2] - bb[0] for bb in bboxes]
    line_h = max(bb[3] - bb[1] for bb in bboxes)
    total_w = sum(widths) + spaces * (len(chunk) - 1)
    x = W // 2 - total_w // 2
    y = int(H * 0.87)

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    pad_x, pad_y = 38, 18
    rrect(od, (x - pad_x, y - pad_y, x + total_w + pad_x, y + line_h + pad_y + 10), 22,
          fill=(10, 15, 28, 195), outline=(55, 75, 105, 180), width=2)

    for w, ww in zip(chunk, widths):
        is_now = (w["start"] <= t <= w["end"])
        clean_w = w["word"].lower().strip(".,!?")
        is_impact = clean_w in ("nothing", "leaks", "gone", "fading")

        if not is_now:
            w_col = (240, 120, 120) if is_impact else idle_col
            for ox, oy in ((-2, -2), (2, -2), (-2, 2), (2, 2)):
                od.text((x + ox, y + oy), w["word"], font=f_cap, fill=(14, 18, 28, 220))
            od.text((x, y), w["word"], font=f_cap, fill=w_col + (255,))
        else:
            wt = t - w["start"]
            prog = clamp(wt / 0.22)
            pop = ease_out_back(prog)
            scale = 0.90 + (0.12 + 0.11 * rms) * pop
            shake_x = (4 if int(wt * FPS) % 2 == 0 else -4) if (is_impact and wt < 0.10) else 0

            p_col = COL_RED if is_impact else pill_col
            t_col = COL_WHITE if (is_impact or spk == "C1") else COL_OUTLINE

            sw, sh = ww + 32, line_h + 24
            spr = Image.new("RGBA", (sw, sh), (0, 0, 0, 0))
            sd = ImageDraw.Draw(spr)
            rrect(sd, (2, 2, sw - 2, sh - 2), 14, fill=p_col + (255,), outline=(20, 22, 27, 255), width=3)
            sd.text((16, 7), w["word"], font=f_cap, fill=t_col + (255,))
            nw, nh = max(4, int(sw * scale)), max(4, int(sh * scale))
            spr = spr.resize((nw, nh), Image.BICUBIC)
            px = int(x + ww / 2 - nw / 2 + shake_x)
            py = int(y + line_h / 2 - nh / 2 - (4 + 6 * rms) * clamp(prog))
            overlay.alpha_composite(spr, (px, py))

        x += ww + spaces

    rgba_img = img.convert("RGBA")
    rgba_img.alpha_composite(overlay)
    img.paste(rgba_img.convert("RGB"))


def render_shot_raw(t, shot, timings):
    sid = shot["shot"]
    lt = t - shot["start"]
    dur = max(0.1, shot["duration"])
    p = clamp(lt / dur)

    t1_talking = any(l["speaker"] == "T1" and l["start"] <= t <= l["end"] for l in shot["lines"])
    c1_talking = any(l["speaker"] == "C1" and l["start"] <= t <= l["end"] for l in shot["lines"])

    if sid in (1, 2, 4, 11, 13, 15, 17, 18):
        img = get_bg("arena")
    elif sid in (6, 7, 8, 9, 10, 14, 16):
        img = get_bg("city")
    elif sid in (19, 20, 21, 22, 23):
        img = get_bg("grid")
    else:
        img = Image.new("RGB", (W, H), COL_BG_DARK)

    d = ImageDraw.Draw(img)

    # --- SHOT-SPECIFIC DYNAMIC ANIMATIONS ---
    if sid == 1:
        # Animated jagged lightning bolt + push-in
        jx = math.sin(lt * 22) * 18
        d.line([(W // 2, 0), (W // 2 - 45 + jx, H // 3), (W // 2 + 45 - jx, 2 * H // 3), (W // 2, H)], fill=COL_CYAN, width=12)
        sc = lerp(1.95, 2.18, ease_in_out(p))
        draw_t1(d, int(W * 0.30), int(H * 0.62), scale=sc, expr="determined", state="ON", arms="crossed", t_anim=t, talking=t1_talking)
        draw_c1(d, int(W * 0.70), int(H * 0.60), scale=sc * 0.96, expr="determined", state="CHARGED", arms="crossed", t_anim=t)
        ts = ease_out_back(clamp(lt / 0.35))
        d.text((W // 2 - 460, int(lerp(-80, 110, ts))), "TRANSISTOR vs CAPACITOR", font=font(78), fill=COL_WHITE)

    elif sid == 2:
        sc = lerp(2.35, 2.68, ease_in_out(p))
        draw_c1(d, int(W * 0.56), int(H * 0.58), scale=sc, expr="happy", state="CHARGED", arms="crossed", t_anim=t, talking=c1_talking)

    elif sid == 3:
        # Phone, Laptop, Console pop in sequentially on narrator beats, then zoom-through
        for i, lbl in enumerate(("PHONE", "LAPTOP", "CONSOLE")):
            ip = ease_out_back(clamp((lt - i * 0.9) / 0.45))
            if ip > 0.05:
                ix = int(W * (0.22 + i * 0.28))
                cy_i = int(lerp(620, 430, ip))
                rrect(d, (ix - 135, cy_i - 135, ix + 135, cy_i + 135), 24, fill=(24, 34, 56), outline=COL_CYAN, width=5)
                d.text((ix - 70, cy_i - 18), lbl, font=font(36), fill=COL_WHITE)
        d.text((W // 2 - 220, 650), "SWITCH vs BUCKET", font=font(52), fill=COL_YELLOW)

    elif sid == 4:
        if p < 0.7:
            sc = lerp(1.9, 2.1, p)
            draw_t1(d, int(W * 0.42), int(H * 0.60), scale=sc, expr="happy", state="ON", arms="up", t_anim=t)
            draw_c1(d, int(W * 0.58), int(H * 0.58), scale=sc, expr="happy", state="CHARGED", arms="up", t_anim=t)
        else:
            img = Image.new("RGB", (W, H), (0, 0, 0))

    elif sid == 5:
        img = Image.new("RGB", (W, H), COL_YELLOW)
        d = ImageDraw.Draw(img)
        bp = ease_out_back(clamp(lt / 0.45))
        d.text((W // 2 - 330, int(lerp(-100, 220, bp))), "TINY TRANSISTOR", font=font(82), fill=COL_OUTLINE)
        draw_t1(d, W // 2, int(H * 0.65), scale=2.1, expr="happy", state="ON", jump_y=-abs(math.sin(lt * 7)) * 45, arms="up", t_anim=t)

    elif sid == 6:
        # T1 walks across Chip City
        tx = int(lerp(W * 0.25, W * 0.58, ease_in_out(p)))
        draw_t1(d, tx, int(H * 0.64), scale=lerp(1.6, 2.0, p), expr="neutral", state="ON", leg_phase=lt * 8, t_anim=t)
        d.text((80, 90), "CHIP CITY", font=font(58), fill=COL_CYAN)

    elif sid == 7:
        sc = lerp(2.0, 2.25, ease_in_out(p))
        draw_t1(d, W // 2, int(H * 0.58), scale=sc, expr="curious", state="ON", arms="talk", t_anim=t)
        # Sequential leader lines & labels for Gate, Source, Drain
        items = [
            (1.6, (W // 2, 370), (W // 2 + 230, 340), "GATE (G)"),
            (2.8, (W // 2 - 60, 740), (W // 2 - 360, 740), "SOURCE (S)"),
            (4.0, (W // 2 + 60, 740), (W // 2 + 240, 740), "DRAIN (D)"),
        ]
        for t_on, p_from, p_to, txt in items:
            lp = clamp((lt - t_on) / 0.4)
            if lp > 0.02:
                mx = lerp(p_from[0], p_to[0], lp)
                my = lerp(p_from[1], p_to[1], lp)
                d.line([p_from, (mx, my)], fill=COL_YELLOW, width=6)
                if lp > 0.7:
                    rrect(d, (p_to[0], p_to[1], p_to[0] + 210, p_to[1] + 56), 10, fill=COL_YELLOW, outline=COL_OUTLINE, width=3)
                    d.text((p_to[0] + 24, p_to[1] + 12), txt, font=font(30), fill=COL_OUTLINE)

    elif sid == 8:
        d.rectangle([0, 0, W, H], fill=(8, 12, 22))
        rrect(d, (W // 2 - 340, 260, W // 2 + 340, 780), 30, fill=(22, 30, 44), outline=COL_WHITE, width=5)
        gate_on = p < 0.58
        rrect(d, (W // 2 - 180, 290, W // 2 + 180, 380), 12, fill=COL_YELLOW if gate_on else COL_METAL, outline=COL_OUTLINE, width=3)
        d.text((W // 2 - 70, 315), "GATE", font=font(34), fill=COL_OUTLINE)
        d.rectangle([W // 2 - 220, 395, W // 2 + 220, 430], fill=COL_METAL)
        d.text((W // 2 - 110, 400), "OXIDE INSULATOR", font=font(24), fill=COL_OUTLINE)
        d.rectangle([W // 2 - 260, 450, W // 2 + 260, 560], fill=(40, 62, 92) if gate_on else (24, 30, 42))
        if gate_on:
            for b in range(7):
                bx = W // 2 - 230 + ((b * 75 + int(lt * 260)) % 460)
                d.ellipse([bx - 14, 490, bx + 14, 518], fill=COL_YELLOW)
        d.text((W // 2 - 300, 620), "SOURCE", font=font(34), fill=COL_CYAN)
        d.text((W // 2 + 170, 620), "DRAIN", font=font(34), fill=COL_CYAN)

    elif sid == 9:
        c1_x = int(lerp(W * 1.15, W * 0.66, ease_out_back(clamp(lt / 0.8))))
        draw_t1(d, int(W * 0.34), int(H * 0.66), scale=1.7, expr="alarmed", state="ON", t_anim=t)
        draw_c1(d, c1_x, int(H * 0.56), scale=2.4, expr="determined", state="CHARGED", arms="crossed",
                leg_phase=lt * 10 if lt < 0.8 else 0.0, t_anim=t, talking=c1_talking)

    elif sid == 10:
        d.rectangle([0, 0, W, H], fill=(8, 12, 22))
        rrect(d, (W // 2 - 320, 220, W // 2 + 320, 800), 30, fill=(18, 28, 48), outline=COL_C1_LIGHT, width=5)
        d.rectangle([W // 2 - 220, 320, W // 2 + 220, 380], fill=COL_METAL)
        d.rectangle([W // 2 - 220, 620, W // 2 + 220, 680], fill=COL_METAL)
        d.text((W // 2 - 140, 480), "INSULATING GAP", font=font(32), fill=COL_WHITE)
        for b in range(int(lerp(2, 10, clamp(p * 1.3)))):
            bx = W // 2 - 190 + b * 42
            pulse = math.sin(lt * 8 + b) * 4
            d.ellipse([bx - 12, 392 + pulse, bx + 12, 416 + pulse], fill=COL_CYAN)
            d.ellipse([bx - 12, 588 - pulse, bx + 12, 612 - pulse], fill=COL_C1_LIGHT)

    elif sid == 11:
        draw_scoreboard(d, "ROUND 1: SPEED", 0, 0, clamp(lt / 0.4))
        draw_t1(d, int(W * 0.32), int(H * 0.62), scale=1.9, expr="determined", state="ON", t_anim=t)
        draw_c1(d, int(W * 0.68), int(H * 0.60), scale=1.9, expr="determined", state="CHARGED", t_anim=t)

    elif sid == 12:
        d.line([(W // 2, 150), (W // 2, H)], fill=COL_WHITE, width=6)
        draw_scoreboard(d, "ROUND 1: SPEED", 1 if p > 0.8 else 0, 0)
        t1_on = "ON" if (int(lt * 20) % 2 == 0) else "OFF"
        jy = -abs(math.sin(lt * 8)) * 35 if p > 0.78 else 0.0
        draw_t1(d, int(W * 0.25), int(H * 0.62), scale=2.0, expr="happy", state=t1_on, jump_y=jy,
                arms="up" if p > 0.78 else "switch", t_anim=t, talking=t1_talking)
        d.text((W // 2 - 660, 240), f"FLIPS: {int(p * 4_200_000_000):,}/s", font=font(38), fill=COL_YELLOW)
        draw_c1(d, int(W * 0.75), int(H * 0.62), scale=1.9, expr="determined", state="CHARGED", t_anim=t, talking=c1_talking)
        pct = 1.0 - math.exp(-p * 3.5)
        rrect(d, (int(W * 0.75) - 120, 240, int(W * 0.75) + 120, 290), 10, fill=(20, 30, 50), outline=COL_WHITE, width=3)
        rrect(d, (int(W * 0.75) - 114, 246, int(W * 0.75) - 114 + int(228 * pct), 284), 8, fill=COL_CYAN)

    elif sid == 13:
        draw_scoreboard(d, "ROUND 2: MEMORY", 1, 0, clamp(lt / 0.35))
        draw_c1(d, W // 2, int(H * 0.62), scale=lerp(1.9, 2.15, p), expr="determined", state="CHARGED", arms="crossed", t_anim=t)

    elif sid == 14:
        draw_scoreboard(d, "ROUND 2: MEMORY", 1, 1 if p > 0.75 else 0)
        draw_t1(d, int(W * 0.30), int(H * 0.62), scale=1.9, expr="surprised" if p > 0.3 else "neutral", state="OFF" if p > 0.3 else "ON", t_anim=t)
        draw_c1(d, int(W * 0.70), int(H * 0.60), scale=1.9, expr="happy", state="CHARGED", t_anim=t)
        # Flying 1 token
        if p < 0.30:
            ty = int(lerp(220, 330, p / 0.3))
            d.text((int(W * 0.30) - 20, ty), "1", font=font(72), fill=COL_YELLOW)
        elif p < 0.45:
            d.ellipse([int(W * 0.30) - 45, 290, int(W * 0.30) + 45, 380], outline=COL_METAL, width=4)
        else:
            d.text((int(W * 0.30) - 20, 320), "0", font=font(72), fill=COL_METAL)
            d.text((int(W * 0.70) - 20, 320 + int(math.sin(lt * 5) * 8)), "1", font=font(72), fill=COL_CYAN)

    elif sid == 15:
        draw_scoreboard(d, "ROUND 3: HOLD ON", 1, 1, clamp(lt / 0.35))
        draw_t1(d, int(W * 0.32), int(H * 0.62), scale=1.9, expr="determined", state="ON", t_anim=t)
        draw_c1(d, int(W * 0.68), int(H * 0.60), scale=1.9, expr="determined", state="CHARGED", t_anim=t)

    elif sid == 16:
        draw_scoreboard(d, "ROUND 3: HOLD ON", 1, 1)
        draw_c1(d, int(W * 0.56), int(H * 0.58), scale=2.3, expr="alarmed", state="EMPTY" if p > 0.7 else "CHARGED", t_anim=t)
        draw_t1(d, int(W * 0.28), int(H * 0.64), scale=1.6, expr="alarmed", state="ON", t_anim=t, talking=t1_talking)
        for dr in range(4):
            dy = int((lt * 280 + dr * 95) % 240) + 640
            d.ellipse([int(W * 0.56) - 10, dy, int(W * 0.56) + 10, dy + 22], fill=COL_CYAN)
        d.text((120, 220), f"{int(p * 64)} ms", font=font(48), fill=COL_RED)

    elif sid == 17:
        draw_scoreboard(d, "ROUND 3: HOLD ON", 1, 1)
        sx = math.sin(lt * 35) * 14
        d.ellipse([W // 2 - 220 + sx, 420, W // 2 + 220 + sx, 760], fill=(180, 190, 205), outline=COL_OUTLINE, width=5)
        draw_t1(d, W // 2 - 140 + sx, 620, scale=1.5, expr="determined", state="ON", jump_y=-abs(math.sin(lt * 12)) * 30, t_anim=t)
        draw_c1(d, W // 2 + 140 - sx, 610, scale=1.5, expr="determined", state="CHARGED", t_anim=t)
        if int(lt * 4) % 2 == 0:
            d.text((W // 2 - 160, 230), "DATA FADING!", font=font(50), fill=COL_RED)

    elif sid == 18:
        draw_scoreboard(d, "ROUND 3: DRAW", 1, 1)
        draw_t1(d, int(W * 0.38), int(H * 0.62), scale=lerp(1.85, 2.0, p), expr="happy", state="ON", arms="talk", t_anim=t, talking=t1_talking)
        draw_c1(d, int(W * 0.62), int(H * 0.60), scale=lerp(1.85, 2.0, p), expr="happy", state="CHARGED", t_anim=t, talking=c1_talking)

    elif sid == 19:
        # WORD LINE & BIT LINE pipes matching Keyframe B
        d.line([(W // 2 - 160, 60), (W // 2 - 160, 320)], fill=COL_METAL, width=10)
        d.text((W // 2 - 135, 80), "WORD LINE", font=font(30), fill=COL_WHITE)
        d.line([(160, 520), (W // 2 - 420, 520)], fill=COL_METAL, width=14)
        d.text((220, 470), "BIT LINE", font=font(30), fill=COL_WHITE)
        rrect(d, (W // 2 - 420, 180, W // 2 + 420, 720), 24, fill=(14, 24, 42), outline=COL_CYAN, width=5)
        draw_t1(d, W // 2 - 160, 520, scale=1.7, expr="happy", state="ON" if p < 0.7 else "OFF", arms="switch", t_anim=t)
        draw_c1(d, W // 2 + 170, 510, scale=1.7, expr="happy", state="CHARGED", t_anim=t)
        if p < 0.7:
            for b in range(5):
                bx = W // 2 - 380 + ((b * 90 + int(lt * 240)) % 450)
                d.ellipse([bx - 10, 510, bx + 10, 530], fill=COL_CYAN)
        ey = int(lerp(1100, 760, ease_out_back(clamp((lt - 2.0) / 0.6))))
        rrect(d, (W // 2 - 520, ey, W // 2 + 520, ey + 90), 16, fill=(20, 28, 44), outline=COL_YELLOW, width=4)
        d.text((W // 2 - 460, ey + 22), "1 TRANSISTOR + 1 CAPACITOR = 1 BIT", font=font(40), fill=COL_YELLOW)

    elif sid == 20:
        for cx_c, lbl, st, col in ((int(W * 0.28), "1 CHARGED", "CHARGED", COL_CYAN), (int(W * 0.72), "0 EMPTY", "EMPTY", COL_METAL)):
            rrect(d, (cx_c - 300, 200, cx_c + 300, 740), 20, fill=(14, 24, 42), outline=col, width=4)
            draw_t1(d, cx_c - 110, 540, scale=1.3, expr="happy", state="ON" if st == "CHARGED" else "OFF", t_anim=t)
            draw_c1(d, cx_c + 110, 530, scale=1.3, expr="happy" if st == "CHARGED" else "neutral", state=st, t_anim=t)
            d.text((cx_c - 120, 240), lbl, font=font(42), fill=col)

    elif sid == 21:
        # 64 ms refresh sprint: T1 tops up each C1 cell with animated charge bars
        t1_x = int(lerp(140, W - 140, p))
        for i in range(4):
            cx_c = 280 + i * 440
            # Charge drops slowly until T1 passes, then flashes full!
            passed = t1_x >= cx_c
            lvl = 0.98 if passed else max(0.35, 0.85 - p * 0.6)
            rrect(d, (cx_c - 80, 320, cx_c + 80, 355), 8, fill=(20, 30, 50), outline=COL_WHITE, width=3)
            rrect(d, (cx_c - 75, 325, cx_c - 75 + int(150 * lvl), 350), 6, fill=COL_CYAN if passed else COL_C1_LIGHT)
            draw_c1(d, cx_c, 580, scale=1.4, expr="happy" if passed else "curious", state="CHARGED", t_anim=t)
        draw_t1(d, t1_x, 600, scale=1.5, expr="determined", state="ON", leg_phase=lt * 18, t_anim=t)
        d.text((W // 2 - 280, 140), "DRAM REFRESH: 64 ms", font=font(56), fill=COL_YELLOW)

    elif sid == 22:
        # Power off -> plug pulls out, gauges drain to 0, lights dim
        d.rectangle([0, 0, W, H], fill=(4, 6, 12))
        plug_off = int(lerp(0, 140, clamp(p * 2.5)))
        rrect(d, (120 - plug_off, 120, 220 - plug_off, 190), 10, fill=COL_METAL, outline=COL_OUTLINE, width=3)
        drain = clamp(1.0 - p * 2.2)
        for i in range(4):
            cx_c = 280 + i * 440
            rrect(d, (cx_c - 80, 340, cx_c + 80, 375), 8, fill=(20, 30, 50), outline=COL_METAL, width=3)
            if drain > 0.04:
                rrect(d, (cx_c - 75, 345, cx_c - 75 + int(150 * drain), 370), 6, fill=COL_C1_LIGHT)
        draw_t1(d, int(W * 0.36), int(H * 0.64), scale=1.8, expr="alarmed", state="OFF", t_anim=t)
        draw_c1(d, int(W * 0.64), int(H * 0.62), scale=1.8, expr="alarmed", state="EMPTY", t_anim=t)
        d.text((W // 2 - 330, 180), "POWER OFF = DATA GONE", font=font(54), fill=COL_RED)

    elif sid == 23:
        # 64 billion pairs scale pull-back: growing memory array + RAM stick
        cols = int(lerp(3, 14, ease_in_out(p)))
        rows = int(lerp(2, 8, ease_in_out(p)))
        cw, ch = 1200 // cols, 420 // rows
        ox, oy = (W - cols * cw) // 2, 360
        for r in range(rows):
            for c in range(cols):
                x0, y0 = ox + c * cw + 3, oy + r * ch + 3
                d.rectangle([x0, y0, x0 + cw - 6, y0 + ch - 6], fill=(22, 48, 86), outline=COL_CYAN, width=1)
        count = int(ease_in_out(p) * 64_000_000_000)
        d.text((W // 2 - 420, 140), f"~ {count:,}", font=font(76), fill=COL_YELLOW)
        d.text((W // 2 - 300, 240), "PAIRS IN 8 GB RAM", font=font(46), fill=COL_WHITE)

    elif sid == 24:
        # Back view facing 6 glowing-eyed dark transistor silhouettes (SRAM gang)
        for i in range(6):
            sx = 380 + i * 220
            bob = math.sin(lt * 4 + i) * 6
            rrect(d, (sx - 45, 220 + bob, sx + 45, 340 + bob), 12, fill=(15, 20, 32), outline=COL_YELLOW, width=3)
            d.ellipse([sx - 22, 252 + bob, sx - 8, 266 + bob], fill=COL_YELLOW)
            d.ellipse([sx + 8, 252 + bob, sx + 22, 266 + bob], fill=COL_YELLOW)
        draw_t1(d, int(W * 0.32), int(H * 0.66), scale=lerp(1.5, 1.75, p), expr="curious", state="ON", view="back", t_anim=t)
        draw_c1(d, int(W * 0.48), int(H * 0.64), scale=lerp(1.5, 1.75, p), expr="curious", state="CHARGED", view="back", t_anim=t)
        d.text((160, 100), "HOW MANY TRANSISTORS?  TEAM T1 or C1?", font=font(42), fill=COL_YELLOW)

    elif sid == 25:
        # End card on flat yellow (right 40% empty for end-screen elements)
        img = Image.new("RGB", (W, H), COL_YELLOW)
        d = ImageDraw.Draw(img)
        d.text((110, 180), "NEXT: THE 6-TRANSISTOR GANG", font=font(56), fill=COL_OUTLINE)
        rrect(d, (160, 740, 480, 820), 16, fill=COL_RED, outline=COL_OUTLINE, width=4)
        d.text((225, 760), "SUBSCRIBE", font=font(38), fill=COL_WHITE)
        draw_t1(d, 320, int(H * 0.56), scale=1.8, expr="happy", state="ON", arms="switch", jump_y=-abs(math.sin(lt * 5)) * 18, t_anim=t)
        draw_c1(d, 640, int(H * 0.58), scale=1.75, expr="happy", state="CHARGED", arms="up", t_anim=t)

    return img


def apply_dutch_tilt(img, deg):
    if abs(deg) < 0.2:
        return img
    rot = img.rotate(deg, resample=Image.BICUBIC)
    # Crop center 86% and resize back to 1920x1080 so no black corners appear
    cw, ch = int(W * 0.84), int(H * 0.84)
    x0, y0 = (W - cw) // 2, (H - ch) // 2
    return rot.crop((x0, y0, x0 + cw, y0 + ch)).resize((W, H), Image.BICUBIC)


def render_frame_img(t, timings, rms=0.4):
    shots = timings["shots"]
    idx = len(shots) - 1
    for i, s in enumerate(shots):
        if s["start"] <= t < s["end"]:
            idx = i
            break
    shot = shots[idx]
    img = render_shot_raw(t, shot, timings)

    # Subtle librosa vocal-energy pulse on the bit/scene during speech peaks
    if rms > 0.65 and shot["shot"] in (1, 3, 12, 14, 19, 21):
        d_rms = ImageDraw.Draw(img)
        r_rad = int(12 + 18 * rms)
        d_rms.ellipse([W - 64 - r_rad, 48 - r_rad, W - 64 + r_rad, 48 + r_rad], outline=COL_CYAN, width=3)

    # Director rule: 6-deg Dutch tilt during conflict shots, level (0-deg) on truce
    sid = shot["shot"]
    if sid in (1, 2, 11, 13, 15, 17, 22):
        img = apply_dutch_tilt(img, 5.5 if sid != 22 else -4.5)

    # Smooth 5-frame (0.20s) crossfade transition into next shot
    lt = t - shot["start"]
    if idx > 0 and lt < 0.20:
        prev_img = render_shot_raw(t, shots[idx - 1], timings)
        psid = shots[idx - 1]["shot"]
        if psid in (1, 2, 11, 13, 15, 17, 22):
            prev_img = apply_dutch_tilt(prev_img, 5.5 if psid != 22 else -4.5)
        img = Image.blend(prev_img, img, clamp(lt / 0.20))

    draw_captions(img, t, timings["captions"], rms=rms)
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
        for sid, name in ((1, "verify_shot01.png"), (8, "verify_shot08.png"), (12, "verify_shot12.png"), (19, "verify_shot19.png")):
            s = timings["shots"][sid - 1]
            t_mid = (s["start"] + s["end"]) * 0.5
            fi_mid = min(len(rms_list) - 1, int(t_mid * FPS)) if rms_list else 0
            r_val = rms_list[fi_mid] if rms_list else 0.5
            render_frame_img(t_mid, timings, rms=r_val).save(os.path.join(PROJ_DIR, name))
        print("Saved verification PNGs.")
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
