#!/usr/bin/env python3
"""
Deterministic frame-exact renderer for MindFable:
"Which Side Has More Dots?" (Dec 11, 2026)
1080x1920, 30 fps CFR, 330 frames (f0..f329), 4x supersampling via Pillow.
"""

import argparse
import json
import math
import os
import sys
from multiprocessing import Pool
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

# ---------------------------------------------------------------------------
# Constants & Palette
# ---------------------------------------------------------------------------
W, H = 1080, 1920
FPS = 30
TOTAL_FRAMES = 330
SS = 4  # 4x supersampling (4320x7680 -> 1080x1920 LANCZOS)

BG_HEX = "#F7E8C6"
BG_RGB = (247, 232, 198)
BG_RGBA = (247, 232, 198, 255)
NAVY = (42, 63, 111, 255)      # #2A3F6F
YELLOW = (244, 180, 0, 255)    # #F4B400
STICK_COL = (21, 21, 21, 255)  # #151515
DIV_COL = (178, 160, 122, 255) # #B2A07A
WHITE = (255, 255, 255, 255)

DOT_DIAMETER = 49.0
DOT_RADIUS = DOT_DIAMETER / 2.0
STICK_WIDTH = 7.0
DIVIDER_X = 540.0
DIVIDER_Y0 = 340.0
DIVIDER_Y1 = 1420.0
DIVIDER_W = 4.0

CAM_ORIGIN_X = 540.0
CAM_ORIGIN_Y = 960.0

SAFE_X_MIN = 60
SAFE_X_MAX = 1020
SAFE_Y_MAX = 1536

STORY_DIR = Path(__file__).resolve().parent
FONT_PATH = str(STORY_DIR / "fonts" / "DejaVuSans-Bold.ttf")

# ---------------------------------------------------------------------------
# Frame 0 Exact Coordinates
# ---------------------------------------------------------------------------
# LEFT: 11 stick-joined pairs = 22 dots (top to bottom, snap order P1..P11)
LEFT_PAIRS = [
    ((83.0, 494.0), (145.0, 494.0)),    # P1
    ((229.0, 560.0), (282.0, 588.0)),   # P2
    ((413.0, 606.0), (465.0, 604.0)),   # P3
    ((109.0, 620.0), (121.0, 672.0)),   # P4
    ((184.0, 768.0), (188.0, 834.0)),   # P5
    ((344.0, 844.0), (400.0, 864.0)),   # P6
    ((97.0, 922.0), (141.0, 956.0)),    # P7
    ((303.0, 1062.0), (281.0, 1110.0)), # P8
    ((85.0, 1104.0), (135.0, 1104.0)),  # P9
    ((351.0, 1265.0), (401.0, 1245.0)), # P10
    ((93.0, 1253.0), (147.0, 1280.0)),  # P11
]

# RIGHT: 20 loose dots (with Dec 10 12:50 PM 90px left update applied)
RIGHT_DOTS = [
    (749.0, 432.0), (707.0, 504.0), (831.0, 526.0), (632.0, 569.0), (931.0, 606.0),
    (824.0, 656.0), (911.0, 705.0), (764.0, 708.0), (842.0, 787.0), (916.0, 821.0),
    (657.0, 888.0), (844.0, 967.0), (819.0, 1044.0), (748.0, 1094.0), (875.0, 1112.0),
    (888.0, 1237.0), (700.0, 1258.0), (850.0, 1304.0), (772.0, 1324.0), (889.0, 1325.0),
]

assert len(LEFT_PAIRS) == 11
assert len(RIGHT_DOTS) == 20

# Grid slots for Shot 4
LEFT_GRID = [(x, float(y)) for y in range(800, 1401, 60) for x in (240.0, 300.0)]
RIGHT_GRID = [(x, float(y)) for y in range(860, 1401, 60) for x in (780.0, 840.0)]
assert len(LEFT_GRID) == 22
assert len(RIGHT_GRID) == 20

# Precompute post-snap settled positions for left dots (each moves +3 px outward -> +6 px total apart)
def _pair_unit_vec(p1, p2):
    dx = p1[0] - p2[0]
    dy = p1[1] - p2[1]
    d = math.hypot(dx, dy)
    if d < 1e-6:
        return (1.0, 0.0)
    return (dx / d, dy / d)

LEFT_DOTS_F0 = []
LEFT_DOTS_POST_SNAP = []
for pair_idx, (p1, p2) in enumerate(LEFT_PAIRS):
    ux, uy = _pair_unit_vec(p1, p2)
    LEFT_DOTS_F0.append((p1[0], p1[1], pair_idx, 0, ux, uy))
    LEFT_DOTS_F0.append((p2[0], p2[1], pair_idx, 1, -ux, -uy))
    LEFT_DOTS_POST_SNAP.append((p1[0] + 3.0 * ux, p1[1] + 3.0 * uy))
    LEFT_DOTS_POST_SNAP.append((p2[0] - 3.0 * ux, p2[1] - 3.0 * uy))

# Assign grid slots by sorting post-snap dots by (y, x)
LEFT_SORT_ORDER = sorted(range(22), key=lambda i: (LEFT_DOTS_POST_SNAP[i][1], LEFT_DOTS_POST_SNAP[i][0]))
LEFT_DOT_TO_GRID = {}
LEFT_DOT_STAGGER = {}
for rank, dot_idx in enumerate(LEFT_SORT_ORDER):
    LEFT_DOT_TO_GRID[dot_idx] = LEFT_GRID[rank]
    LEFT_DOT_STAGGER[dot_idx] = (rank / 21.0) * 4.0  # 0..4 frames stagger

RIGHT_SORT_ORDER = sorted(range(20), key=lambda i: (RIGHT_DOTS[i][1], RIGHT_DOTS[i][0]))
RIGHT_DOT_TO_GRID = {}
RIGHT_DOT_STAGGER = {}
for rank, dot_idx in enumerate(RIGHT_SORT_ORDER):
    RIGHT_DOT_TO_GRID[dot_idx] = RIGHT_GRID[rank]
    RIGHT_DOT_STAGGER[dot_idx] = (rank / 19.0) * 4.0  # 0..4 frames stagger

# Font cache per worker
_FONT_CACHE = {}

def get_font(px_size: float) -> ImageFont.FreeTypeFont:
    key = max(8, int(round(px_size * SS)))
    f = _FONT_CACHE.get(key)
    if f is None:
        f = ImageFont.truetype(FONT_PATH, key)
        _FONT_CACHE[key] = f
    return f

# ---------------------------------------------------------------------------
# Easing & Animation Curves
# ---------------------------------------------------------------------------
def clamp01(x: float) -> float:
    return 0.0 if x < 0.0 else (1.0 if x > 1.0 else x)

def ease_in_out_cubic(u: float) -> float:
    u = clamp01(u)
    if u < 0.5:
        return 4.0 * u * u * u
    return 1.0 - ((-2.0 * u + 2.0) ** 3) / 2.0

def camera_scale(f: int) -> float:
    if f < 195:
        return 1.0
    elif f <= 284:
        t = (f - 195) / 90.0
        return 1.0 + 0.05 * (1.0 - (1.0 - t) ** 2.26)
    elif f <= 323:
        return 1.05
    else:
        # Linear rewind f324..f329 -> progress 1/7 .. 6/7 (frame 0 is 7/7 = 1.0)
        p = (f - 323) / 7.0
        return 1.05 * (1.0 - p) + 1.00 * p

def rewind_progress(f: int) -> float:
    if f < 324:
        return 0.0
    return (f - 323) / 7.0

def snap_dot_offset(df: int) -> float:
    """Outward displacement per dot (px) after snap at df=0.
    Peaks at 10 px, springs back to settle at +3 px (+6 px total pair separation) over 8 frames.
    """
    if df < 0:
        return 0.0
    table = [4.0, 9.0, 10.0, 6.5, 2.0, 3.8, 2.7, 3.1, 3.0]
    if df < len(table):
        return table[df]
    return 3.0

def pop_scale_6f(df: int) -> float:
    """120% -> 97% (3f) -> 100% (3f) -> hold 100%."""
    if df <= 0:
        return 1.20
    if df < 3:
        return 1.20 - 0.23 * (df / 3.0)
    if df < 6:
        return 0.97 + 0.03 * ((df - 3) / 3.0)
    return 1.00

def pop_scale_4f(df: int) -> float:
    """110% -> 100% over 4 frames."""
    if df <= 0:
        return 1.10
    if df < 4:
        return 1.10 - 0.10 * (df / 4.0)
    return 1.00

# ---------------------------------------------------------------------------
# Drawing Primitives (in supersampled pixel coordinates)
# ---------------------------------------------------------------------------
def world_to_screen(wx: float, wy: float, cam_s: float):
    sx = CAM_ORIGIN_X + (wx - CAM_ORIGIN_X) * cam_s
    sy = CAM_ORIGIN_Y + (wy - CAM_ORIGIN_Y) * cam_s
    return sx, sy

def draw_circle_ss(draw: ImageDraw.ImageDraw, cx: float, cy: float, r: float, fill):
    x0 = (cx - r) * SS
    y0 = (cy - r) * SS
    x1 = (cx + r) * SS
    y1 = (cy + r) * SS
    draw.ellipse([x0, y0, x1, y1], fill=fill)

def draw_round_segment_ss(draw: ImageDraw.ImageDraw, p1, p2, width: float, fill):
    x1, y1 = p1
    x2, y2 = p2
    r = width / 2.0
    dx = x2 - x1
    dy = y2 - y1
    d = math.hypot(dx, dy)
    if d < 1e-4:
        draw_circle_ss(draw, x1, y1, r, fill)
        return
    nx = -dy / d * r
    ny = dx / d * r
    poly = [
        ((x1 + nx) * SS, (y1 + ny) * SS),
        ((x2 + nx) * SS, (y2 + ny) * SS),
        ((x2 - nx) * SS, (y2 - ny) * SS),
        ((x1 - nx) * SS, (y1 - ny) * SS),
    ]
    draw.polygon(poly, fill=fill)
    draw_circle_ss(draw, x1, y1, r, fill)
    draw_circle_ss(draw, x2, y2, r, fill)

def draw_rect_ss(draw: ImageDraw.ImageDraw, x0: float, y0: float, x1: float, y1: float, fill):
    draw.rectangle([x0 * SS, y0 * SS, x1 * SS, y1 * SS], fill=fill)

def with_alpha(rgba, alpha_mult: float):
    a = int(round(rgba[3] * clamp01(alpha_mult)))
    return (rgba[0], rgba[1], rgba[2], a)

def draw_centered_text(draw: ImageDraw.ImageDraw, text: str, cx: float, cy: float,
                       font_px: float, fill, stroke_px: float = 0.0, stroke_fill=None,
                       anchor_mode: str = "center", bbox_log=None, label=""):
    """Draw text centered horizontally at cx.
    anchor_mode:
      - 'center': vertically centered on cy using ink bbox
      - 'top': top of ink bbox at cy
    Returns screen-space ink bounding box (x0, y0, x1, y1).
    """
    font = get_font(font_px)
    sw = int(round(stroke_px * SS)) if stroke_px > 0 else 0
    # Measure raw bbox at (0, 0)
    raw = draw.textbbox((0, 0), text, font=font, stroke_width=sw)
    tw = raw[2] - raw[0]
    th = raw[3] - raw[1]

    tx = cx * SS - tw / 2.0 - raw[0]
    if anchor_mode == "top":
        ty = cy * SS - raw[1]
    else:
        ty = cy * SS - th / 2.0 - raw[1]

    if sw > 0 and stroke_fill is not None:
        draw.text((tx, ty), text, font=font, fill=fill, stroke_width=sw, stroke_fill=stroke_fill)
    else:
        draw.text((tx, ty), text, font=font, fill=fill)

    ink_box = (
        (tx + raw[0]) / SS,
        (ty + raw[1]) / SS,
        (tx + raw[2]) / SS,
        (ty + raw[3]) / SS,
    )
    if bbox_log is not None:
        bbox_log.append((label or text, ink_box))
    return ink_box

def draw_title_screen(draw: ImageDraw.ImageDraw, alpha: float = 1.0, bbox_log=None):
    """Title (screen layer), centred at x=540, two lines, ~76px font,
    top of text at y=142, bottom at y=270:
      Line 1: WHICH SIDE HAS
      Line 2: MORE DOTS? ('MORE' in #F4B400, rest navy)
    """
    if alpha <= 0.0:
        return
    font_px = 76.0
    font = get_font(font_px)
    navy_a = with_alpha(NAVY, alpha)
    yellow_a = with_alpha(YELLOW, alpha)

    # Line 1: top ink at y = 142
    line1 = "WHICH SIDE HAS"
    b1 = draw_centered_text(draw, line1, 540.0, 142.0, font_px, navy_a,
                            anchor_mode="top", bbox_log=bbox_log, label="TITLE_L1")

    # Line 2: bottom ink at y = 270 -> compute top from bbox height
    line2_full = "MORE DOTS?"
    raw2 = draw.textbbox((0, 0), line2_full, font=font)
    th2 = (raw2[3] - raw2[1]) / SS
    tw2 = (raw2[2] - raw2[0]) / SS
    top2 = 270.0 - th2

    # Position Line 2 horizontally centered at x = 540
    start_x_ss = 540.0 * SS - (raw2[2] - raw2[0]) / 2.0 - raw2[0]
    start_y_ss = top2 * SS - raw2[1]

    part_more = "MORE"
    part_rest = " DOTS?"
    # Draw "MORE" in yellow, then " DOTS?" in navy using exact advance width
    draw.text((start_x_ss, start_y_ss), part_more, font=font, fill=yellow_a)
    adv_more = draw.textlength(part_more, font=font)
    draw.text((start_x_ss + adv_more, start_y_ss), part_rest, font=font, fill=navy_a)

    ink_box2 = (
        (start_x_ss + raw2[0]) / SS,
        (start_y_ss + raw2[1]) / SS,
        (start_x_ss + raw2[2]) / SS,
        (start_y_ss + raw2[3]) / SS,
    )
    if bbox_log is not None:
        bbox_log.append(("TITLE_L2", ink_box2))

# ---------------------------------------------------------------------------
# Frame State & Rendering
# ---------------------------------------------------------------------------
def compute_dot_positions(f: int):
    """Returns (left_pos[22], right_pos[20], dot_radius_scale)."""
    # Breathing in Shot 1 (f0..f89)
    if f <= 89:
        t = f / float(FPS)
        r_scale = 1.0 + 0.005 * (1.0 - math.cos(2.0 * math.pi * t / 1.5))
    else:
        r_scale = 1.0

    # Left dots
    left_pos = []
    for idx, (x0, y0, pair_idx, end_idx, ux, uy) in enumerate(LEFT_DOTS_F0):
        if f < 180:
            left_pos.append((x0, y0))
        elif f < 225:
            snap_f = 180 + 3 * pair_idx
            off = snap_dot_offset(f - snap_f)
            left_pos.append((x0 + off * ux, y0 + off * uy))
        elif f < 324:
            sx, sy = LEFT_DOTS_POST_SNAP[idx]
            gx, gy = LEFT_DOT_TO_GRID[idx]
            stagger = LEFT_DOT_STAGGER[idx]
            start_f = 225.0 + stagger
            dur = 255.0 - start_f
            u = ease_in_out_cubic((f - start_f) / dur)
            left_pos.append((sx + (gx - sx) * u, sy + (gy - sy) * u))
        else:
            p = rewind_progress(f)
            gx, gy = LEFT_DOT_TO_GRID[idx]
            left_pos.append((gx + (x0 - gx) * p, gy + (y0 - gy) * p))

    # Right dots
    right_pos = []
    for idx, (x0, y0) in enumerate(RIGHT_DOTS):
        if f < 225:
            right_pos.append((x0, y0))
        elif f < 324:
            gx, gy = RIGHT_DOT_TO_GRID[idx]
            stagger = RIGHT_DOT_STAGGER[idx]
            start_f = 225.0 + stagger
            dur = 255.0 - start_f
            u = ease_in_out_cubic((f - start_f) / dur)
            right_pos.append((x0 + (gx - x0) * u, y0 + (gy - y0) * u))
        else:
            p = rewind_progress(f)
            gx, gy = RIGHT_DOT_TO_GRID[idx]
            right_pos.append((gx + (x0 - gx) * p, gy + (y0 - gy) * p))

    return left_pos, right_pos, r_scale

def scale_layer_alpha(img: Image.Image, alpha: float) -> Image.Image:
    if alpha >= 0.999:
        return img
    if alpha <= 0.001:
        return Image.new("RGBA", img.size, (0, 0, 0, 0))
    r, g, b, a = img.split()
    a = a.point(lambda v: int(round(v * alpha)))
    return Image.merge("RGBA", (r, g, b, a))

def render_frame(f: int, collect_bboxes: bool = False):
    cam_s = camera_scale(f)
    bbox_log = [] if collect_bboxes else None

    # Base canvas (flat cream)
    canvas = Image.new("RGBA", (W * SS, H * SS), BG_RGBA)

    # -----------------------------------------------------------------------
    # WORLD LAYER
    # -----------------------------------------------------------------------
    # Opacities
    if 90 <= f <= 94:
        dots_sticks_alpha = 1.0 - 0.4 * ((f - 90) / 4.0)
    elif 95 <= f <= 176:
        dots_sticks_alpha = 0.60
    elif 177 <= f <= 179:
        dots_sticks_alpha = 0.60 + 0.4 * ((f - 176) / 3.0)
    else:
        dots_sticks_alpha = 1.0

    if 285 <= f <= 288:
        world_alpha = 1.0 - 0.75 * ((f - 284) / 4.0)
    elif 289 <= f <= 323:
        world_alpha = 0.25
    elif f >= 324:
        p = rewind_progress(f)
        world_alpha = 0.25 + 0.75 * p
    else:
        world_alpha = 1.0

    world_layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    wdraw = ImageDraw.Draw(world_layer)

    # 1. Divider (world layer)
    dx0, dy0 = world_to_screen(DIVIDER_X - DIVIDER_W / 2.0, DIVIDER_Y0, cam_s)
    dx1, dy1 = world_to_screen(DIVIDER_X + DIVIDER_W / 2.0, DIVIDER_Y1, cam_s)
    draw_rect_ss(wdraw, dx0, dy0, dx1, dy1, DIV_COL)

    # 2. Dots + Sticks sub-layer (so Shot 2 60% fade doesn't bleed sticks through dots)
    ds_layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    dsdraw = ImageDraw.Draw(ds_layer)

    left_pos, right_pos, r_scale = compute_dot_positions(f)
    dot_r_screen = DOT_RADIUS * r_scale * cam_s
    stick_w_screen = STICK_WIDTH * cam_s

    # 2a. Sticks (drawn centre-to-centre UNDER the dots)
    for pair_idx in range(11):
        p1_w = left_pos[2 * pair_idx]
        p2_w = left_pos[2 * pair_idx + 1]
        snap_f = 180 + 3 * pair_idx

        if f < snap_f:
            # Intact stick
            s1 = world_to_screen(p1_w[0], p1_w[1], cam_s)
            s2 = world_to_screen(p2_w[0], p2_w[1], cam_s)
            draw_round_segment_ss(dsdraw, s1, s2, stick_w_screen, STICK_COL)
        elif f < 324:
            # Broken halves falling & spinning over 10 frames
            df = f - snap_f
            if 0 <= df < 10:
                u = df / 10.0
                fade = 1.0 - u
                col = with_alpha(STICK_COL, fade)
                # Original pair endpoints at frame 0 (before separation)
                op1, op2 = LEFT_PAIRS[pair_idx]
                mx = (op1[0] + op2[0]) / 2.0
                my = (op1[1] + op2[1]) / 2.0
                fall_y = 80.0 * u * u

                for half_idx, (a_pt, b_pt, spin_sign) in enumerate([
                    (op1, (mx, my), -1.0),
                    ((mx, my), op2, 1.0),
                ]):
                    hmx = (a_pt[0] + b_pt[0]) / 2.0
                    hmy = (a_pt[1] + b_pt[1]) / 2.0
                    ang = math.radians(25.0 * u * spin_sign)
                    ca, sa = math.cos(ang), math.sin(ang)

                    def rot_pt(px, py):
                        rx = px - hmx
                        ry = py - hmy
                        return (
                            hmx + rx * ca - ry * sa,
                            hmy + rx * sa + ry * ca + fall_y,
                        )

                    ra = rot_pt(a_pt[0], a_pt[1])
                    rb = rot_pt(b_pt[0], b_pt[1])
                    draw_round_segment_ss(
                        dsdraw,
                        world_to_screen(ra[0], ra[1], cam_s),
                        world_to_screen(rb[0], rb[1], cam_s),
                        stick_w_screen,
                        col,
                    )
        else:
            # Rewind f324..f329: sticks grow back between their pairs from midpoint outward
            p = rewind_progress(f)
            mx = (p1_w[0] + p2_w[0]) / 2.0
            my = (p1_w[1] + p2_w[1]) / 2.0
            ga = (mx + (p1_w[0] - mx) * p, my + (p1_w[1] - my) * p)
            gb = (mx + (p2_w[0] - mx) * p, my + (p2_w[1] - my) * p)
            draw_round_segment_ss(
                dsdraw,
                world_to_screen(ga[0], ga[1], cam_s),
                world_to_screen(gb[0], gb[1], cam_s),
                stick_w_screen,
                with_alpha(STICK_COL, p),
            )

    # 2b. Rewind motion-blur smear on flying dots ONLY (f324..f329)
    if f >= 324:
        p = rewind_progress(f)
        p_prev = max(0.0, (f - 1 - 323) / 7.0)
        # Draw 4 trailing smear echoes between p_prev and p
        for step_k, frac in enumerate([0.2, 0.4, 0.6, 0.8]):
            smear_alpha = 0.08 + 0.08 * step_k
            smear_col = with_alpha(NAVY, smear_alpha)
            ps = p_prev + (p - p_prev) * frac
            for idx, (x0, y0, *_rest) in enumerate(LEFT_DOTS_F0):
                gx, gy = LEFT_DOT_TO_GRID[idx]
                wx = gx + (x0 - gx) * ps
                wy = gy + (y0 - gy) * ps
                sx, sy = world_to_screen(wx, wy, cam_s)
                draw_circle_ss(dsdraw, sx, sy, dot_r_screen * 0.96, smear_col)
            for idx, (x0, y0) in enumerate(RIGHT_DOTS):
                gx, gy = RIGHT_DOT_TO_GRID[idx]
                wx = gx + (x0 - gx) * ps
                wy = gy + (y0 - gy) * ps
                sx, sy = world_to_screen(wx, wy, cam_s)
                draw_circle_ss(dsdraw, sx, sy, dot_r_screen * 0.96, smear_col)

    # 2c. Dots (all 42)
    for wx, wy in left_pos:
        sx, sy = world_to_screen(wx, wy, cam_s)
        draw_circle_ss(dsdraw, sx, sy, dot_r_screen, NAVY)
    for wx, wy in right_pos:
        sx, sy = world_to_screen(wx, wy, cam_s)
        draw_circle_ss(dsdraw, sx, sy, dot_r_screen, NAVY)

    # 2d. Snap white flashes (radius 30 px, 90% -> 0 over 3 frames)
    if 180 <= f <= 215:
        for pair_idx in range(11):
            snap_f = 180 + 3 * pair_idx
            df = f - snap_f
            if 0 <= df < 3:
                op1, op2 = LEFT_PAIRS[pair_idx]
                mx = (op1[0] + op2[0]) / 2.0
                my = (op1[1] + op2[1]) / 2.0
                sx, sy = world_to_screen(mx, my, cam_s)
                flash_a = 0.90 * (1.0 - df / 3.0)
                draw_circle_ss(dsdraw, sx, sy, 30.0 * cam_s, with_alpha(WHITE, flash_a))

    # Composite dots+sticks sub-layer into world layer
    if dots_sticks_alpha < 0.999:
        ds_layer = scale_layer_alpha(ds_layer, dots_sticks_alpha)
    world_layer.alpha_composite(ds_layer)

    # 3. Counts "22" and "20" (WORLD layer, move with camera!)
    counts_fade = 1.0
    if f >= 324:
        counts_fade = clamp01(1.0 - rewind_progress(f) * 2.0)

    if f >= 264 and counts_fade > 0.0:
        s22 = pop_scale_6f(f - 264)
        sx, sy = world_to_screen(270.0, 705.0, cam_s)
        draw_centered_text(
            wdraw, "22", sx, sy,
            150.0 * cam_s * s22,
            with_alpha(YELLOW, counts_fade),
            stroke_px=10.0 * cam_s * s22,
            stroke_fill=with_alpha(NAVY, counts_fade),
            bbox_log=bbox_log, label="COUNT_22",
        )

    if f >= 276 and counts_fade > 0.0:
        s20 = pop_scale_6f(f - 276)
        sx, sy = world_to_screen(810.0, 775.0, cam_s)
        draw_centered_text(
            wdraw, "20", sx, sy,
            110.0 * cam_s * s20,
            with_alpha(NAVY, counts_fade),
            bbox_log=bbox_log, label="COUNT_20",
        )

    # Composite WORLD layer onto cream canvas
    if world_alpha < 0.999:
        world_layer = scale_layer_alpha(world_layer, world_alpha)
    canvas.alpha_composite(world_layer)

    # -----------------------------------------------------------------------
    # SCREEN LAYER (locked, NEVER moved or scaled by the camera)
    # -----------------------------------------------------------------------
    screen_layer = Image.new("RGBA", (W * SS, H * SS), (0, 0, 0, 0))
    sdraw = ImageDraw.Draw(screen_layer)

    # 1. Title (always 100%)
    draw_title_screen(sdraw, alpha=1.0, bbox_log=bbox_log)

    # 2. LEFT / RIGHT labels (100% until f284, fade out f285..f288, return during rewind)
    if f <= 284:
        lbl_alpha = 1.0
    elif f <= 288:
        lbl_alpha = clamp01(1.0 - (f - 284) / 4.0)
    elif f <= 323:
        lbl_alpha = 0.0
    else:
        lbl_alpha = rewind_progress(f)

    if lbl_alpha > 0.0:
        lbl_col = with_alpha(NAVY, lbl_alpha)
        # Labels span y = 1480 to 1522 -> center y = 1501, font ~58 px
        draw_centered_text(sdraw, "LEFT", 270.0, 1501.0, 58.0, lbl_col,
                           bbox_log=bbox_log, label="LABEL_LEFT")
        draw_centered_text(sdraw, "RIGHT", 810.0, 1501.0, 58.0, lbl_col,
                           bbox_log=bbox_log, label="LABEL_RIGHT")

    # 3. Countdown numbers (Shot 2: f90..f179)
    if 90 <= f <= 179:
        if f <= 119:
            num_str, start_f = "3", 90
        elif f <= 149:
            num_str, start_f = "2", 120
        else:
            num_str, start_f = "1", 150
        df = f - start_f
        n_scale = pop_scale_6f(df)
        if df >= 27:
            # Fade out over last 3 frames (df = 27, 28, 29)
            n_alpha = (30 - df) / 4.0  # 0.75, 0.50, 0.25
        else:
            n_alpha = 1.0
        draw_centered_text(
            sdraw, num_str, 540.0, 960.0,
            520.0 * n_scale,
            with_alpha(NAVY, n_alpha),
            stroke_px=14.0 * n_scale,
            stroke_fill=with_alpha(BG_RGBA, n_alpha),
            bbox_log=bbox_log, label=f"COUNTDOWN_{num_str}",
        )

    # 4. Shot 5 Reveal text (f285..f329)
    if f >= 285:
        s5_fade = 1.0 if f <= 323 else clamp01(1.0 - rewind_progress(f) * 2.0)
        if s5_fade > 0.0:
            # f285: "LEFT HAD MORE." centred at y=900, navy, fits inside x 60..1020
            s_a = pop_scale_4f(f - 285)
            # 90 px fits cleanly inside x 60..1020 even at 110% pop scale
            draw_centered_text(
                sdraw, "LEFT HAD MORE.", 540.0, 900.0,
                90.0 * s_a, with_alpha(NAVY, s5_fade),
                bbox_log=bbox_log, label="S5_HEADLINE",
            )
            # f292: "Your brain counted the sticks," / "not the dots."
            if f >= 292:
                s_b = pop_scale_4f(f - 292)
                # 49 px fits cleanly inside x 60..1020 even at 110% pop scale
                draw_centered_text(
                    sdraw, "Your brain counted the sticks,", 540.0, 1010.0,
                    49.0 * s_b, with_alpha(NAVY, s5_fade),
                    bbox_log=bbox_log, label="S5_SUB1",
                )
                draw_centered_text(
                    sdraw, "not the dots.", 540.0, 1085.0,
                    49.0 * s_b, with_alpha(NAVY, s5_fade),
                    bbox_log=bbox_log, label="S5_SUB2",
                )
            # f306: "Test a friend." centred at y=1500
            if f >= 306:
                s_c = pop_scale_4f(f - 306)
                draw_centered_text(
                    sdraw, "Test a friend.", 540.0, 1500.0,
                    76.0 * s_c, with_alpha(NAVY, s5_fade),
                    bbox_log=bbox_log, label="S5_CTA",
                )

    canvas.alpha_composite(screen_layer)

    # Downsample 4x -> 1080x1920 RGB
    out_rgb = canvas.convert("RGB").resize((W, H), Image.Resampling.LANCZOS)
    return out_rgb, bbox_log

# ---------------------------------------------------------------------------
# Worker & CLI
# ---------------------------------------------------------------------------
def _render_worker(args):
    f, out_dir = args
    img, bboxes = render_frame(f, collect_bboxes=True)
    out_path = os.path.join(out_dir, f"frame_{f:04d}.png")
    img.save(out_path, compress_level=1)
    return f, bboxes

def make_contact_sheet(frames_dir: Path, out_path: Path):
    """Contact sheet at 1.5s (f45), 4.5s (f135), 6.8s (f204), 9.2s (f276), 10.4s (f312)."""
    stamps = [
        ("1.5s (f45) Shot 1", 45),
        ("4.5s (f135) Shot 2", 135),
        ("6.8s (f204) Shot 3", 204),
        ("9.2s (f276) Shot 4", 276),
        ("10.4s (f312) Shot 5", 312),
    ]
    tw, th = 360, 640
    pad = 24
    header = 44
    sheet_w = pad + len(stamps) * (tw + pad)
    sheet_h = pad + header + th + pad
    sheet = Image.new("RGB", (sheet_w, sheet_h), (28, 30, 36))
    draw = ImageDraw.Draw(sheet)
    font = ImageFont.truetype(FONT_PATH, 22)

    for i, (label, f) in enumerate(stamps):
        fpath = frames_dir / f"frame_{f:04d}.png"
        if fpath.exists():
            im = Image.open(fpath)
        else:
            im, _ = render_frame(f, collect_bboxes=False)
        im_s = im.resize((tw, th), Image.Resampling.LANCZOS)
        x = pad + i * (tw + pad)
        y = pad + header
        sheet.paste(im_s, (x, y))
        draw.text((x, pad + 8), label, font=font, fill=(247, 232, 198))

    sheet.save(out_path)

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--frame0-only", action="store_true", help="Render frame0.png + check safe zones")
    parser.add_argument("--all", action="store_true", help="Render all 330 frames")
    parser.add_argument("--workers", type=int, default=8)
    args = parser.parse_args()

    frames_dir = STORY_DIR / "out" / "frames"
    frames_dir.mkdir(parents=True, exist_ok=True)

    if args.frame0_only:
        img0, b0 = render_frame(0, collect_bboxes=True)
        f0_path = STORY_DIR / "qa" / "frame0.png"
        img0.save(f0_path)
        print(f"Saved {f0_path}")
        print("Frame 0 text bboxes:")
        for lbl, box in b0:
            print(f"  {lbl:14s}: x=[{box[0]:.1f}, {box[2]:.1f}] y=[{box[1]:.1f}, {box[3]:.1f}]")

        # Also check key frames for safe-zone compliance immediately
        key_frames = [0, 90, 120, 150, 264, 276, 285, 292, 306, 312]
        violations = []
        for kf in key_frames:
            _, bbs = render_frame(kf, collect_bboxes=True)
            for lbl, (x0, y0, x1, y1) in bbs:
                if x0 < SAFE_X_MIN or x1 > SAFE_X_MAX or y1 > SAFE_Y_MAX:
                    violations.append((kf, lbl, (x0, y0, x1, y1)))
        if violations:
            print("SAFE ZONE VIOLATIONS:", violations)
            sys.exit(1)
        else:
            print("Key frames safe-zone check: PASS (all text inside x=[60,1020], y_bottom<=1536)")
        return

    if args.all:
        tasks = [(f, str(frames_dir)) for f in range(TOTAL_FRAMES)]
        violations = []
        max_y_seen = 0.0
        min_x_seen = 1080.0
        max_x_seen = 0.0

        with Pool(processes=args.workers) as pool:
            for f, bbs in pool.imap_unordered(_render_worker, tasks):
                for lbl, (x0, y0, x1, y1) in bbs:
                    max_y_seen = max(max_y_seen, y1)
                    min_x_seen = min(min_x_seen, x0)
                    max_x_seen = max(max_x_seen, x1)
                    if x0 < SAFE_X_MIN or x1 > SAFE_X_MAX or y1 > SAFE_Y_MAX:
                        violations.append((f, lbl, [round(x0, 1), round(y0, 1), round(x1, 1), round(y1, 1)]))

        # Copy frame 0 to qa/frame0.png
        Image.open(frames_dir / "frame_0000.png").save(STORY_DIR / "qa" / "frame0.png")
        make_contact_sheet(frames_dir, STORY_DIR / "qa" / "contact_sheet.png")

        report = {
            "total_frames": TOTAL_FRAMES,
            "min_text_x": round(min_x_seen, 2),
            "max_text_x": round(max_x_seen, 2),
            "max_text_bottom_y": round(max_y_seen, 2),
            "safe_zone_violations": violations,
        }
        (STORY_DIR / "qa" / "text_bbox_report.json").write_text(json.dumps(report, indent=2))
        print(json.dumps(report, indent=2))
        if violations:
            print(f"ERROR: {len(violations)} safe-zone violations found!")
            sys.exit(1)

if __name__ == "__main__":
    main()
