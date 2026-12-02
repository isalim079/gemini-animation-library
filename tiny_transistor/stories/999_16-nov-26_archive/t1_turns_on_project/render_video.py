#!/usr/bin/env python3
"""
T1 Turns ON — 30-second vertical 9:16 (1080x1920, 24fps) 2D flat-vector animated short.
Renders 720 frames with 2x supersampling (2160x3840 -> 1080x1920) for crisp vector edges.
"""

import math
import os
import sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFilter, ImageFont

# Output resolution (1080x1920) & 2x supersample internal resolution
W, H = 1080, 1920
SS = 2
SW, SH = W * SS, H * SS
FPS = 24
TOTAL_FRAMES = 720  # 30.0 seconds

# Exact T1 Character Palette from Design Sheet
COL_BODY = (45, 49, 57)        # #2D3139
COL_BODY_DARK = (32, 35, 42)
COL_BODY_HI = (62, 68, 79)
COL_OUTLINE = (20, 22, 27)     # Bold clean 2D outline
COL_METAL = (200, 204, 210)    # #C8CCD2
COL_METAL_SHADE = (165, 170, 178)
COL_YELLOW = (255, 196, 0)     # #FFC400
COL_YELLOW_SHADE = (224, 165, 0)
COL_WHITE = (255, 255, 255)    # #FFFFFF

# Motherboard Stylized 2D Palette
COL_BG_TOP = (7, 11, 20)       # #070B14
COL_BG_BOT = (14, 22, 40)      # #0E1628
COL_TRACE_OFF = (26, 40, 64)
COL_TRACE_EDGE = (36, 54, 84)
COL_CYAN = (0, 229, 255)       # #00E5FF
COL_CYAN_BRIGHT = (160, 248, 255)
COL_ORANGE = (255, 107, 0)     # #FF6B00
COL_ORANGE_HOT = (255, 190, 60)
COL_CHIP = (18, 25, 38)
COL_CHIP_TOP = (28, 38, 56)
COL_CAP = (22, 48, 72)

OUT_DIR = os.path.dirname(os.path.abspath(__file__))
FRAMES_DIR = os.path.join(OUT_DIR, "frames")


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def lerp(a, b, t):
    return a + (b - a) * clamp(t)


def ease_in_out(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out_back(t):
    t = clamp(t)
    c1 = 1.70158
    c3 = c1 + 1
    return 1 + c3 * pow(t - 1, 3) + c1 * pow(t - 1, 2)


def ease_out_cubic(t):
    t = clamp(t)
    return 1 - pow(1 - t, 3)


def ease_in_cubic(t):
    t = clamp(t)
    return t * t * t


def get_font(size):
    for path in [
        "/System/Library/Fonts/Helvetica.ttc",
        "/System/Library/Fonts/SFNS.ttf",
        "/Library/Fonts/Arial Bold.ttf",
    ]:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, int(size))
            except Exception:
                pass
    return ImageFont.load_default()


def draw_rounded_rect(draw, xy, radius, fill=None, outline=None, width=1):
    x0, y0, x1, y1 = xy
    if x1 <= x0 or y1 <= y0:
        return
    r = min(radius, (x1 - x0) / 2, (y1 - y0) / 2)
    draw.rounded_rectangle([x0, y0, x1, y1], radius=r, fill=fill, outline=outline, width=int(max(1, width)))


def draw_thick_line(draw, p1, p2, width, fill):
    draw.line([p1, p2], fill=fill, width=int(max(1, width)))
    r = width / 2.0
    for p in (p1, p2):
        draw.ellipse([p[0] - r, p[1] - r, p[0] + r, p[1] + r], fill=fill)


def draw_limb_polyline(draw, pts, width, fill, outline, outline_w):
    # Draw outer outline
    for i in range(len(pts) - 1):
        draw_thick_line(draw, pts[i], pts[i + 1], width + outline_w * 2, outline)
    # Draw inner fill
    for i in range(len(pts) - 1):
        draw_thick_line(draw, pts[i], pts[i + 1], width, fill)


def draw_glove(draw, cx, cy, scale, angle_deg, outline_w, flip=False, raised=False):
    s = scale
    # Simple stylized cartoon glove
    r = 16 * s
    dx = -1 if flip else 1
    draw.ellipse([cx - r, cy - r * 0.85, cx + r, cy + r * 0.85], fill=COL_YELLOW, outline=COL_OUTLINE, width=outline_w)
    # Thumb
    tx = cx - dx * r * 0.65
    ty = cy - r * 0.55 if not raised else cy + r * 0.35
    tr = 8.5 * s
    draw.ellipse([tx - tr, ty - tr, tx + tr, ty + tr], fill=COL_YELLOW, outline=COL_OUTLINE, width=outline_w)


def draw_boot(draw, cx, cy, scale, outline_w, facing=1, step_lift=0):
    s = scale
    # Cartoon yellow boot with cuff and sole
    bw = 30 * s
    bh = 22 * s
    x0 = cx - bw * 0.45 if facing >= 0 else cx - bw * 0.55
    x1 = x0 + bw
    y0 = cy - bh * 0.55 - step_lift
    y1 = cy + bh * 0.45 - step_lift
    draw_rounded_rect(draw, (x0, y0, x1, y1), 8 * s, fill=COL_YELLOW, outline=COL_OUTLINE, width=outline_w)
    # Cuff at top
    cw = 22 * s
    ch = 12 * s
    draw_rounded_rect(draw, (cx - cw * 0.5, y0 - ch * 0.5, cx + cw * 0.5, y0 + ch * 0.5), 4 * s,
                      fill=COL_YELLOW, outline=COL_OUTLINE, width=outline_w)


def draw_t1(
    base_img,
    cx,
    cy,
    scale=1.0,
    view="front",          # "front", "34_front", "side", "34_back", "back"
    expression="neutral",  # "neutral", "happy", "surprised", "curious", "alarmed", "determined", "off", "terrified"
    look_x=0.0,            # -1..1 pupil offset
    look_y=0.0,            # -1..1 pupil offset
    squash_x=1.0,
    squash_y=1.0,
    lean_deg=0.0,
    arm_l="down",          # "down", "defensive", "reach", "up", "run_f", "run_b", "switch_off", "switch_on"
    arm_r="down",
    leg_phase=0.0,         # walking/running phase
    jump_y=0.0,
    on_glow=0.0,           # 0..1 when T1 is switched ON
    orange_rim=0.0,        # 0..1 orange danger rim light
    facing=1,              # 1 right, -1 left
):
    """
    Draws T1 strictly matching the Character Design Sheet:
    - Dark charcoal/black rectangular MOSFET body (#2D3139) with slightly rounded corners
    - Silver metal tab (#C8CCD2) on top with ONE circular hole
    - Two expressive white eyes (#FFFFFF) with dark pupils
    - Small simple white mouth (#FFFFFF)
    - Silver/white metal terminal arms & legs (#C8CCD2)
    - Bright yellow gloves & boots (#FFC400)
    - Small white "T1" letters on front of body
    """
    s = scale * SS
    outline_w = max(2, int(4.5 * s))

    # Create a local canvas for T1 so rotation/squash is super clean
    pad = int(260 * s)
    cw, ch = pad * 2, pad * 2
    layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
    draw = ImageDraw.Draw(layer)
    ocx, ocy = pad, pad

    # Optional ON aura behind T1
    if on_glow > 0.02:
        glow_layer = Image.new("RGBA", (cw, ch), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow_layer)
        gr = 110 * s * (0.9 + 0.15 * on_glow)
        alpha = int(130 * on_glow)
        gd.ellipse([ocx - gr, ocy - gr * 1.1, ocx + gr, ocy + gr * 0.9], fill=(0, 229, 255, alpha))
        glow_layer = glow_layer.filter(ImageFilter.GaussianBlur(radius=int(22 * s)))
        layer = Image.alpha_composite(layer, glow_layer)
        draw = ImageDraw.Draw(layer)

    # Body proportions
    bw = 104 * s * squash_x
    bh = 112 * s * squash_y
    if view == "side":
        bw = 54 * s * squash_x
    elif view in ("34_front", "34_back"):
        bw = 94 * s * squash_x

    body_y = ocy - 10 * s + jump_y * s
    bx0 = ocx - bw / 2
    by0 = body_y - bh / 2
    bx1 = ocx + bw / 2
    by1 = body_y + bh / 2

    # Subtle ground shadow
    sh_w = 68 * s * (1.0 - min(0.4, abs(jump_y) / 100.0))
    sh_y = ocy + 98 * s
    draw.ellipse([ocx - sh_w, sh_y - 11 * s, ocx + sh_w, sh_y + 11 * s], fill=(4, 7, 14, 150))

    # --- LEGS (Silver metal terminal legs + Yellow boots) ---
    hip_y = by1 - 6 * s
    foot_y = ocy + 88 * s + jump_y * s * 0.8
    leg_sep = 24 * s if view != "side" else 8 * s
    l_swing = math.sin(leg_phase) * 24 * s
    r_swing = -math.sin(leg_phase) * 24 * s
    l_lift = max(0, math.cos(leg_phase)) * 18 * s if abs(leg_phase) > 0.01 else 0
    r_lift = max(0, -math.cos(leg_phase)) * 18 * s if abs(leg_phase) > 0.01 else 0

    lx_hip = ocx - leg_sep
    rx_hip = ocx + leg_sep
    lx_foot = lx_hip + l_swing
    rx_foot = rx_hip + r_swing

    leg_w = 13 * s
    draw_limb_polyline(draw, [(lx_hip, hip_y), (lx_foot, foot_y - l_lift)], leg_w, COL_METAL, COL_OUTLINE, outline_w)
    draw_limb_polyline(draw, [(rx_hip, hip_y), (rx_foot, foot_y - r_lift)], leg_w, COL_METAL, COL_OUTLINE, outline_w)
    draw_boot(draw, lx_foot, foot_y, s, outline_w, facing=facing, step_lift=l_lift)
    draw_boot(draw, rx_foot, foot_y, s, outline_w, facing=facing, step_lift=r_lift)

    # --- ARMS helper ---
    def get_arm_pts(side):
        # side: -1 left, +1 right
        mode = arm_l if side == -1 else arm_r
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = body_y - 12 * s
        if mode == "defensive":
            ex = sx + side * 26 * s
            ey = sy - 10 * s
            hx = ocx + side * 34 * s
            hy = sy - 38 * s
            return [(sx, sy), (ex, ey), (hx, hy)], True
        elif mode == "up":
            ex = sx + side * 28 * s
            ey = sy - 25 * s
            hx = sx + side * 42 * s
            hy = sy - 64 * s
            return [(sx, sy), (ex, ey), (hx, hy)], True
        elif mode == "reach":
            ex = sx + side * 32 * s
            ey = sy + 6 * s
            hx = sx + side * 62 * s
            hy = sy + 12 * s
            return [(sx, sy), (ex, ey), (hx, hy)], False
        elif mode == "switch_off":
            ex = sx + side * 24 * s
            ey = sy + 20 * s
            hx = sx + side * 18 * s
            hy = sy + 44 * s
            return [(sx, sy), (ex, ey), (hx, hy)], False
        elif mode == "run_f":
            ex = sx + side * 26 * s
            ey = sy + 8 * s
            hx = sx + side * 42 * s
            hy = sy - 18 * s
            return [(sx, sy), (ex, ey), (hx, hy)], True
        elif mode == "run_b":
            ex = sx + side * 20 * s
            ey = sy + 18 * s
            hx = sx + side * 32 * s
            hy = sy + 36 * s
            return [(sx, sy), (ex, ey), (hx, hy)], False
        else:  # "down"
            ex = sx + side * 22 * s
            ey = sy + 18 * s
            hx = sx + side * 26 * s
            hy = sy + 44 * s
            return [(sx, sy), (ex, ey), (hx, hy)], False

    arm_w = 11 * s
    for side in (-1, 1):
        pts, raised = get_arm_pts(side)
        draw_limb_polyline(draw, pts, arm_w, COL_METAL, COL_OUTLINE, outline_w)
        draw_glove(draw, pts[-1][0], pts[-1][1], s, 0, outline_w, flip=(side == -1), raised=raised)

    # --- TOP SILVER METAL TAB WITH ONE CIRCULAR HOLE ---
    tab_w = bw * 0.62
    tab_h = 34 * s * squash_y
    tx0 = ocx - tab_w / 2
    ty0 = by0 - tab_h + 6 * s
    tx1 = ocx + tab_w / 2
    ty1 = by0 + 10 * s
    draw_rounded_rect(draw, (tx0, ty0, tx1, ty1), 10 * s, fill=COL_METAL, outline=COL_OUTLINE, width=outline_w)
    # Circular hole in tab (punched out look)
    hr = 9.5 * s
    hcx = ocx
    hcy = ty0 + tab_h * 0.44
    draw.ellipse([hcx - hr, hcy - hr, hcx + hr, hcy + hr], fill=(20, 28, 46), outline=COL_OUTLINE, width=outline_w)

    # --- MAIN MOSFET BODY ---
    draw_rounded_rect(draw, (bx0, by0, bx1, by1), 16 * s, fill=COL_BODY, outline=COL_OUTLINE, width=outline_w)
    # Subtle top bevel highlight
    draw_rounded_rect(draw, (bx0 + 6 * s, by0 + 5 * s, bx1 - 6 * s, by0 + 16 * s), 6 * s, fill=COL_BODY_HI)

    # Orange danger rim light if surge is behind/approaching
    if orange_rim > 0.02:
        rim_col = (255, 130, 20, int(220 * orange_rim))
        draw.rounded_rectangle([bx0, by0, bx1, by1], radius=16 * s, outline=rim_col, width=max(2, int(6 * s)))

    # --- FACE & "T1" LABEL (only visible on front / 3/4 front / side peek) ---
    if view in ("front", "34_front"):
        face_shift = 0 if view == "front" else (12 * s * facing)
        fcx = ocx + face_shift
        eye_y = body_y - 14 * s
        eye_sep = 20 * s if view == "front" else 16 * s

        # White Eyes
        ew = 15 * s
        eh = 18 * s
        if expression in ("surprised", "alarmed", "terrified"):
            ew = 17.5 * s
            eh = 22 * s
        elif expression == "off":
            eh = 6 * s
        elif expression == "happy":
            eh = 14 * s

        for eside in (-1, 1):
            ex = fcx + eside * eye_sep
            if expression == "off":
                # Closed/sleepy horizontal eyes
                draw.arc([ex - ew, eye_y - 4 * s, ex + ew, eye_y + 10 * s], 0, 180, fill=COL_WHITE, width=max(2, int(4 * s)))
            elif expression == "happy":
                # Happy squinting arc eyes
                draw.arc([ex - ew * 0.85, eye_y - 10 * s, ex + ew * 0.85, eye_y + 12 * s], 190, 350, fill=COL_WHITE, width=max(2, int(5.5 * s)))
            else:
                eye_fill = (255, 245, 190) if on_glow > 0.5 else COL_WHITE
                draw.ellipse([ex - ew, eye_y - eh, ex + ew, eye_y + eh], fill=eye_fill, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
                # Pupil
                pr = 6.5 * s if expression not in ("terrified", "alarmed") else 4.8 * s
                px = ex + look_x * 6 * s
                py = eye_y + look_y * 6 * s
                draw.ellipse([px - pr, py - pr, px + pr, py + pr], fill=COL_OUTLINE)
                # Specular dot
                sr = 2.5 * s
                draw.ellipse([px - pr * 0.5, py - pr * 0.6, px - pr * 0.5 + sr * 2, py - pr * 0.6 + sr * 2], fill=COL_WHITE)

                # Expressive eyebrows
                if expression == "determined":
                    by_in = eye_y - eh + (6 * s)
                    by_out = eye_y - eh - (4 * s)
                    p_in = (ex - eside * ew * 0.9, by_in)
                    p_out = (ex + eside * ew * 0.9, by_out)
                    draw.line([p_in, p_out], fill=COL_OUTLINE, width=max(2, int(5 * s)))
                elif expression in ("alarmed", "terrified", "curious"):
                    by_in = eye_y - eh - (5 * s)
                    by_out = eye_y - eh + (1 * s)
                    p_in = (ex - eside * ew * 0.8, by_in)
                    p_out = (ex + eside * ew * 0.8, by_out)
                    draw.line([p_in, p_out], fill=COL_WHITE, width=max(1, int(2.5 * s)))

        # Simple White Mouth
        my = body_y + 9 * s
        if expression == "neutral":
            draw.arc([fcx - 12 * s, my - 6 * s, fcx + 12 * s, my + 8 * s], 15, 165, fill=COL_WHITE, width=max(2, int(3.5 * s)))
        elif expression in ("happy", "determined"):
            draw.chord([fcx - 16 * s, my - 6 * s, fcx + 16 * s, my + 14 * s], 0, 180, fill=COL_WHITE)
        elif expression == "surprised":
            draw.ellipse([fcx - 7 * s, my - 5 * s, fcx + 7 * s, my + 9 * s], fill=COL_WHITE)
        elif expression == "curious":
            draw.line([(fcx - 9 * s, my + 3 * s), (fcx + 9 * s, my + 1 * s)], fill=COL_WHITE, width=max(2, int(3.5 * s)))
        elif expression in ("alarmed", "terrified"):
            draw.ellipse([fcx - 13 * s, my - 5 * s, fcx + 13 * s, my + 13 * s], fill=COL_WHITE)
        elif expression == "off":
            draw.line([(fcx - 8 * s, my + 2 * s), (fcx + 8 * s, my + 2 * s)], fill=COL_METAL, width=max(2, int(3 * s)))

        # "T1" small white letters on front of body (cleanly below mouth)
        font = get_font(max(11, int(20 * s)))
        bbox = draw.textbbox((0, 0), "T1", font=font)
        tw = bbox[2] - bbox[0]
        th = bbox[3] - bbox[1]
        draw.text((fcx - tw / 2, by1 - th - 10 * s), "T1", font=font, fill=COL_WHITE)

    elif view == "34_back" and abs(look_x) > 0.35:
        # Head turn peek: one white eye peeking at the edge of the body
        ex = bx1 - 8 * s if look_x > 0 else bx0 + 8 * s
        ey = body_y - 14 * s
        ew = 10 * s
        eh = 15 * s
        draw.ellipse([ex - ew, ey - eh, ex + ew, ey + eh], fill=COL_WHITE, outline=COL_OUTLINE, width=max(2, int(2.5 * s)))
        pr = 4.5 * s
        px = ex + (3 * s if look_x > 0 else -3 * s)
        draw.ellipse([px - pr, ey - pr, px + pr, ey + pr], fill=COL_OUTLINE)

    # Rotate whole T1 layer if leaning
    if abs(lean_deg) > 0.5:
        layer = layer.rotate(lean_deg, resample=Image.BICUBIC, center=(ocx, ocy + 60 * s))

    # Composite onto base_img
    paste_x = int(cx * SS - ocx)
    paste_y = int(cy * SS - ocy)
    base_img.alpha_composite(layer, (paste_x, paste_y))


def draw_motherboard_bg(img, glow_level=0.0, pulse_z=None, orange_wave=None, shake_x=0, shake_y=0, cam_zoom=1.0, cam_pan_x=0.0, cam_pan_y=0.0, overhead=False, time_s=0.0):
    """
    Draws an intricate, highly detailed stylized 2D dark blue-black motherboard landscape:
    - Electronic city skyline: CPU heatsink towers with fins, RAM DIMM monoliths with gold pins,
      IC towers with LEDs, electrolytic capacitors with X-vents & polarity stripes.
    - Detailed PCB floor: solder-mask micro-grid, routed bus traces, copper/gold vias,
      animated energy packets when lit, silkscreen labels (VCC, +5V, CLK, U1, GND).
    - Midground/foreground QFP chips with gull-wing pins, SMD resistors, capacitors, gold pin headers.
    """
    draw = ImageDraw.Draw(img)
    COL_GOLD = (226, 178, 62)
    COL_COPPER = (168, 118, 62)
    COL_SILK = (46, 68, 98)
    COL_PCB_GRID = (15, 25, 44)
    COL_SMD_BODY = (92, 62, 44)

    # Vertical gradient sky/horizon
    for y in range(0, SH, 16):
        t = y / SH
        r = int(lerp(COL_BG_TOP[0], COL_BG_BOT[0], t))
        g = int(lerp(COL_BG_TOP[1], COL_BG_BOT[1], t))
        b = int(lerp(COL_BG_TOP[2], COL_BG_BOT[2], t))
        draw.rectangle([0, y, SW, y + 16], fill=(r, g, b))

    ox = shake_x * SS + cam_pan_x * SS
    oy = shake_y * SS + cam_pan_y * SS

    if overhead:
        # Detailed top-down PCB layout (18-25s brief overhead shot)
        draw.rectangle([0, 0, SW, SH], fill=(10, 17, 30))
        grid_step = 180 * SS
        for gx in range(-SW, SW * 2, int(60 * SS)):
            draw.line([(gx + ox % (60 * SS), 0), (gx + ox % (60 * SS), SH)], fill=COL_PCB_GRID, width=2)
        for gy in range(-SH, SH * 2, int(60 * SS)):
            draw.line([(0, gy + oy % (60 * SS)), (SW, gy + oy % (60 * SS))], fill=COL_PCB_GRID, width=2)

        t_col = COL_CYAN if glow_level > 0.3 else COL_TRACE_OFF
        t_w = int((11 if glow_level > 0.3 else 8) * SS)
        for gx in range(-SW, SW * 2, int(grid_step)):
            x = gx + ox
            for lane in (-16 * SS, 0, 16 * SS):
                draw.line([(x + lane, 0), (x + lane, SH)], fill=t_col, width=max(4, t_w // 2))
                for vy in range(90 * SS, SH, int(grid_step)):
                    draw.ellipse([x + lane - 8 * SS, vy + (oy % grid_step) - 8 * SS, x + lane + 8 * SS, vy + (oy % grid_step) + 8 * SS],
                                 fill=COL_GOLD if glow_level < 0.3 else COL_CYAN_BRIGHT, outline=COL_OUTLINE, width=2)
        for gy in range(-SH, SH * 2, int(grid_step)):
            y = gy + oy
            for lane in (-14 * SS, 14 * SS):
                draw.line([(0, y + lane), (SW, y + lane)], fill=t_col, width=max(4, t_w // 2))

        s_font = get_font(18 * SS)
        for cx_i in range(-1, 5):
            for cy_i in range(-1, 7):
                rx = cx_i * grid_step + 42 * SS + ox
                ry = cy_i * grid_step + 42 * SS + oy
                if (cx_i + cy_i) % 2 == 0:
                    cw, ch = 104 * SS, 104 * SS
                    for p in range(4):
                        off_p = 18 * SS + p * 22 * SS
                        draw.rectangle([rx + off_p, ry - 12 * SS, rx + off_p + 9 * SS, ry + ch + 12 * SS], fill=COL_METAL, outline=COL_OUTLINE, width=2)
                        draw.rectangle([rx - 12 * SS, ry + off_p, rx + cw + 12 * SS, ry + off_p + 9 * SS], fill=COL_METAL, outline=COL_OUTLINE, width=2)
                    draw_rounded_rect(draw, (rx, ry, rx + cw, ry + ch), 10 * SS, fill=COL_CHIP, outline=COL_OUTLINE, width=4 * SS)
                    draw.ellipse([rx + 12 * SS, ry + 12 * SS, rx + 22 * SS, ry + 22 * SS], fill=COL_CYAN if glow_level > 0.3 else COL_SILK)
                    draw.text((rx + 24 * SS, ry + 42 * SS), f"U{(abs(cx_i)+abs(cy_i))%9+1}", font=s_font, fill=COL_SILK)
                else:
                    cr = 38 * SS
                    ccx, ccy = rx + 50 * SS, ry + 50 * SS
                    draw.ellipse([ccx - cr, ccy - cr, ccx + cr, ccy + cr], fill=COL_CAP, outline=COL_OUTLINE, width=4 * SS)
                    draw.ellipse([ccx - cr * 0.72, ccy - cr * 0.72, ccx + cr * 0.72, ccy + cr * 0.72], fill=COL_METAL_SHADE, outline=COL_OUTLINE, width=2)
                    draw.line([(ccx - cr * 0.4, ccy - cr * 0.4), (ccx + cr * 0.4, ccy + cr * 0.4)], fill=COL_OUTLINE, width=3)
                    draw.line([(ccx + cr * 0.4, ccy - cr * 0.4), (ccx - cr * 0.4, ccy + cr * 0.4)], fill=COL_OUTLINE, width=3)
        return

    # Perspective horizon
    hy = int(SH * 0.31 + oy * 0.35)
    vx = SW * 0.5 + ox * 0.5

    # Subtle atmospheric horizon glow
    h_glow = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
    hgd = ImageDraw.Draw(h_glow)
    if orange_wave is not None and orange_wave > 0.05:
        hgd.ellipse([-SW * 0.1, hy - 140 * SS, SW * 1.1, hy + 100 * SS], fill=(255, 95, 10, int(110 * min(1.0, orange_wave * 1.5))))
    elif glow_level > 0.05:
        hgd.ellipse([-SW * 0.1, hy - 120 * SS, SW * 1.1, hy + 80 * SS], fill=(0, 190, 255, int(75 * glow_level)))
    else:
        hgd.ellipse([-SW * 0.1, hy - 90 * SS, SW * 1.1, hy + 60 * SS], fill=(20, 45, 85, 70))
    h_glow = h_glow.filter(ImageFilter.GaussianBlur(radius=32 * SS))
    img.alpha_composite(h_glow)
    draw = ImageDraw.Draw(img)

    # Distant electronic city skyline: Heatsinks, RAM DIMM slots, IC towers, Capacitors
    skyline_items = [
        (-0.52, 0.10, 0.15, "heatsink"),
        (-0.40, 0.07, 0.10, "cap"),
        (-0.31, 0.09, 0.21, "ram"),
        (-0.20, 0.11, 0.17, "chip"),
        (-0.08, 0.05, 0.09, "cap"),
        (0.06, 0.07, 0.11, "cap"),
        (0.15, 0.12, 0.20, "heatsink"),
        (0.29, 0.08, 0.18, "ram"),
        (0.39, 0.07, 0.12, "cap"),
        (0.47, 0.10, 0.16, "chip"),
    ]
    for rx, rw, rh, kind in skyline_items:
        x0 = vx + rx * SW * cam_zoom
        w = rw * SW * cam_zoom
        h = rh * SH * cam_zoom
        if kind == "heatsink":
            draw_rounded_rect(draw, (x0, hy - h, x0 + w, hy + 10 * SS), 4 * SS, fill=(24, 34, 52), outline=COL_OUTLINE, width=3 * SS)
            for f in range(1, 5):
                fx = x0 + f * (w / 5)
                draw.line([(fx, hy - h + 6 * SS), (fx, hy)], fill=COL_OUTLINE, width=3 * SS)
            draw.rectangle([x0 + 4 * SS, hy - h * 0.28, x0 + w - 4 * SS, hy - h * 0.22], fill=COL_COPPER)
        elif kind == "ram":
            draw_rounded_rect(draw, (x0, hy - h, x0 + w, hy + 10 * SS), 4 * SS, fill=(16, 26, 42), outline=COL_OUTLINE, width=3 * SS)
            for m in range(3):
                my = hy - h * (0.78 - m * 0.22)
                draw.rectangle([x0 + w * 0.15, my, x0 + w * 0.85, my + h * 0.12], fill=(12, 16, 24), outline=COL_OUTLINE, width=2)
            for p in range(5):
                px = x0 + (p + 0.5) * (w / 5)
                draw.rectangle([px - 2 * SS, hy - 14 * SS, px + 2 * SS, hy], fill=COL_GOLD)
            if glow_level > 0.2:
                led_col = (0, int(229 * glow_level), int(255 * glow_level))
                draw.rectangle([x0 + w * 0.15, hy - h + 8 * SS, x0 + w * 0.85, hy - h + 16 * SS], fill=led_col)
        elif kind == "chip":
            draw_rounded_rect(draw, (x0, hy - h, x0 + w, hy + 10 * SS), 6 * SS, fill=COL_CHIP, outline=COL_OUTLINE, width=3 * SS)
            for p in range(4):
                py = hy - h * 0.8 + p * (h * 0.18)
                draw.rectangle([x0 - 6 * SS, py, x0 + 2 * SS, py + 8 * SS], fill=COL_METAL_SHADE)
                draw.rectangle([x0 + w - 2 * SS, py, x0 + w + 6 * SS, py + 8 * SS], fill=COL_METAL_SHADE)
            if glow_level > 0.2:
                led_col = (0, int(229 * glow_level), int(255 * glow_level))
                draw.rectangle([x0 + w * 0.2, hy - h * 0.7, x0 + w * 0.8, hy - h * 0.62], fill=led_col)
        else:
            draw_rounded_rect(draw, (x0, hy - h, x0 + w, hy + 10 * SS), 14 * SS, fill=COL_CAP, outline=COL_OUTLINE, width=3 * SS)
            draw.rectangle([x0 + w * 0.72, hy - h + 10 * SS, x0 + w * 0.86, hy], fill=(140, 175, 205))
            draw.ellipse([x0 + 4 * SS, hy - h - 8 * SS, x0 + w - 4 * SS, hy - h + 10 * SS], fill=COL_METAL_SHADE, outline=COL_OUTLINE, width=2 * SS)

    # Motherboard floor plane + subtle PCB solder-mask micro-grid
    draw.rectangle([0, hy, SW, SH], fill=(10, 17, 30))
    for row in range(1, 14):
        zt = pow(row / 14.0, 1.7)
        y = lerp(hy, SH, zt)
        draw.line([(0, y), (SW, y)], fill=COL_PCB_GRID, width=max(1, int(2 * SS)))

    # Perspective circuit traces radiating from vanishing point (with via holes & animated energy packets)
    trace_offsets = [-1.85, -1.35, -0.95, -0.62, -0.36, -0.18, 0.0, 0.18, 0.36, 0.62, 0.95, 1.35, 1.85]
    for i, off in enumerate(trace_offsets):
        bx = vx + off * SW * 0.78 * cam_zoom
        tx = vx + off * SW * 0.055 * cam_zoom
        is_center = abs(off) < 0.01
        base_w = (46 if is_center else (22 if i % 2 == 0 else 13)) * SS * cam_zoom

        draw.polygon([(tx - base_w * 0.15, hy), (tx + base_w * 0.15, hy),
                      (bx + base_w, SH), (bx - base_w, SH)], fill=COL_TRACE_OFF)

        if abs(off) > 0.1:
            for v_z in (0.32, 0.58, 0.82):
                vy = lerp(hy, SH, pow(v_z, 1.6))
                vx_p = lerp(tx, bx, pow(v_z, 1.6))
                vr = lerp(4, 13, pow(v_z, 1.6)) * SS * cam_zoom
                pad_col = COL_GOLD if glow_level < 0.3 else COL_CYAN_BRIGHT
                draw.ellipse([vx_p - vr, vy - vr * 0.55, vx_p + vr, vy + vr * 0.55], fill=pad_col, outline=COL_OUTLINE, width=2)
                draw.ellipse([vx_p - vr * 0.4, vy - vr * 0.22, vx_p + vr * 0.4, vy + vr * 0.22], fill=(8, 12, 22))

        if glow_level > 0.02:
            local_g = clamp((glow_level - (0.0 if is_center else (i % 3) * 0.14)) * 1.45)
            if local_g > 0.02:
                gw = base_w * (0.58 + 0.28 * local_g)
                col = (
                    int(lerp(COL_TRACE_OFF[0], COL_CYAN[0], local_g)),
                    int(lerp(COL_TRACE_OFF[1], COL_CYAN[1], local_g)),
                    int(lerp(COL_TRACE_OFF[2], COL_CYAN[2], local_g)),
                )
                draw.polygon([(tx - gw * 0.15, hy), (tx + gw * 0.15, hy),
                              (bx + gw, SH), (bx - gw, SH)], fill=col)
                if local_g > 0.35:
                    pkt_z = ((time_s * 1.1 + i * 0.23) % 1.0)
                    py = lerp(hy, SH, pow(pkt_z, 1.6))
                    px = lerp(tx, bx, pow(pkt_z, 1.6))
                    pr = lerp(4, 16, pow(pkt_z, 1.6)) * SS * cam_zoom
                    draw.ellipse([px - pr, py - pr * 0.6, px + pr, py + pr * 0.6], fill=COL_CYAN_BRIGHT)

    # Horizontal cross-traces
    for row in range(1, 9):
        zt = pow(row / 9.0, 1.8)
        y = lerp(hy, SH, zt)
        hw = max(2, int(8 * zt * SS * cam_zoom))
        col = COL_TRACE_OFF
        if glow_level > 0.25 and (row % 2 == 0 or glow_level > 0.6):
            col = (0, int(185 * glow_level), int(230 * glow_level))
        draw.line([(0, y), (SW, y)], fill=col, width=hw)

    # Subtle silkscreen labels on PCB
    silk_font = get_font(max(12, int(16 * SS * cam_zoom)))
    draw.text((SW * 0.26 + ox * 0.8, SH * 0.48 + oy * 0.8), "VCC +5V", font=silk_font, fill=COL_SILK)
    draw.text((SW * 0.65 + ox * 0.8, SH * 0.52 + oy * 0.8), "CLK_BUS", font=silk_font, fill=COL_SILK)
    draw.text((SW * 0.24 + ox * 0.9, SH * 0.70 + oy * 0.9), "U1_PWM", font=silk_font, fill=COL_SILK)
    draw.text((SW * 0.68 + ox * 0.9, SH * 0.73 + oy * 0.9), "GND", font=silk_font, fill=COL_SILK)

    # Midground & Foreground stylized 2D components (QFP chips, SMD resistors, Capacitors, Gold Headers)
    fg_components = [
        (0.04, 0.46, 0.14, 0.08, "smd"),
        (0.84, 0.47, 0.13, 0.09, "header"),
        (0.05, 0.56, 0.17, 0.11, "chip"),
        (0.81, 0.58, 0.15, 0.13, "cap"),
        (0.02, 0.76, 0.19, 0.15, "cap"),
        (0.79, 0.78, 0.19, 0.12, "chip"),
    ]
    for rx, ry, rw, rh, kind in fg_components:
        x0 = rx * SW + ox * 1.2
        y0 = ry * SH + oy * 1.2
        w = rw * SW
        h = rh * SH
        if kind == "chip":
            for p in range(3):
                py = y0 + (p + 0.5) * (h / 3)
                draw.rectangle([x0 - 12 * SS, py - 5 * SS, x0 + w + 12 * SS, py + 5 * SS], fill=COL_METAL_SHADE, outline=COL_OUTLINE, width=2 * SS)
            for p in range(4):
                px = x0 + (p + 0.5) * (w / 4)
                draw.rectangle([px - 6 * SS, y0 + h, px + 6 * SS, y0 + h + 16 * SS], fill=COL_METAL_SHADE, outline=COL_OUTLINE, width=2 * SS)
            draw_rounded_rect(draw, (x0, y0, x0 + w, y0 + h), 10 * SS, fill=COL_CHIP_TOP, outline=COL_OUTLINE, width=4 * SS)
            dot_col = COL_CYAN if glow_level > 0.3 else COL_SILK
            draw.ellipse([x0 + 14 * SS, y0 + 14 * SS, x0 + 26 * SS, y0 + 26 * SS], fill=dot_col)
        elif kind == "cap":
            draw_rounded_rect(draw, (x0, y0, x0 + w, y0 + h), 20 * SS, fill=COL_CAP, outline=COL_OUTLINE, width=4 * SS)
            draw.rectangle([x0 + w * 0.74, y0 + 14 * SS, x0 + w * 0.88, y0 + h - 8 * SS], fill=(140, 175, 205))
            draw.ellipse([x0 + 6 * SS, y0 - 12 * SS, x0 + w - 6 * SS, y0 + 18 * SS], fill=COL_METAL, outline=COL_OUTLINE, width=3 * SS)
            tcx, tcy = x0 + w * 0.5, y0 + 3 * SS
            draw.line([(tcx - w * 0.22, tcy - 6 * SS), (tcx + w * 0.22, tcy + 6 * SS)], fill=COL_OUTLINE, width=3 * SS)
            draw.line([(tcx + w * 0.22, tcy - 6 * SS), (tcx - w * 0.22, tcy + 6 * SS)], fill=COL_OUTLINE, width=3 * SS)
        elif kind == "smd":
            draw_rounded_rect(draw, (x0, y0, x0 + w, y0 + h), 6 * SS, fill=COL_SMD_BODY, outline=COL_OUTLINE, width=3 * SS)
            draw.rectangle([x0 + 2 * SS, y0 + 2 * SS, x0 + w * 0.22, y0 + h - 2 * SS], fill=COL_METAL, outline=COL_OUTLINE, width=2 * SS)
            draw.rectangle([x0 + w * 0.78, y0 + 2 * SS, x0 + w - 2 * SS, y0 + h - 2 * SS], fill=COL_METAL, outline=COL_OUTLINE, width=2 * SS)
        elif kind == "header":
            draw_rounded_rect(draw, (x0, y0, x0 + w, y0 + h), 6 * SS, fill=(18, 22, 30), outline=COL_OUTLINE, width=3 * SS)
            for p in range(4):
                px = x0 + (p + 0.5) * (w / 4)
                draw.rectangle([px - 4 * SS, y0 - 14 * SS, px + 4 * SS, y0 + 8 * SS], fill=COL_GOLD, outline=COL_OUTLINE, width=2 * SS)

    # Approaching cyan electrical pulse (0-7s)
    if pulse_z is not None and 0.0 <= pulse_z <= 1.2:
        zt = pow(clamp(pulse_z, 0.0, 1.15), 2.0)
        py = lerp(hy, SH * 0.85, zt)
        px = vx
        pr = lerp(10, 140, zt) * SS * cam_zoom
        glow = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gd.ellipse([px - pr * 2.2, py - pr * 1.1, px + pr * 2.2, py + pr * 1.1], fill=(0, 229, 255, 160))
        glow = glow.filter(ImageFilter.GaussianBlur(radius=int(25 * SS)))
        img.alpha_composite(glow)
        draw = ImageDraw.Draw(img)
        draw.ellipse([px - pr, py - pr * 0.5, px + pr, py + pr * 0.5], fill=COL_CYAN_BRIGHT)
        draw.ellipse([px - pr * 0.55, py - pr * 0.28, px + pr * 0.55, py + pr * 0.28], fill=COL_WHITE)

    # Massive final orange electrical surge wave (25-30s)
    if orange_wave is not None and orange_wave > 0.0:
        zt = pow(clamp(orange_wave, 0.0, 1.2), 1.6)
        wy = lerp(hy + 10 * SS, SH * 0.72, zt)
        wh = lerp(60, 720, zt) * SS
        glow = Image.new("RGBA", (SW, SH), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow)
        gd.ellipse([-SW * 0.2, wy - wh, SW * 1.2, wy + wh * 0.35], fill=(255, 85, 0, 210))
        gd.ellipse([-SW * 0.1, wy - wh * 0.55, SW * 1.1, wy + wh * 0.2], fill=(255, 195, 50, 230))
        glow = glow.filter(ImageFilter.GaussianBlur(radius=int(36 * SS)))
        img.alpha_composite(glow)
        draw = ImageDraw.Draw(img)
        draw.ellipse([SW * 0.05, wy - wh * 0.25, SW * 0.95, wy + wh * 0.15], fill=(255, 220, 120, 220))


def render_frame(frame_idx):
    t = frame_idx / FPS
    img = Image.new("RGBA", (SW, SH), (7, 11, 20, 255))

    # --- SCENE 1: OPENING HOOK (0.0s - 3.0s) ---
    if t < 3.0:
        # 0-1.5s: extreme wide low-angle establishing shot, T1 tiny on center trace, camera pushes in
        # 1.5-3.0s: cyan pulse appears in distance and races toward T1, T1 turns head & eyes wide
        p_cam = ease_in_out(t / 3.0)
        zoom = lerp(0.85, 1.45, p_cam)
        pulse_z = None if t < 1.3 else lerp(0.02, 0.45, ease_in_cubic((t - 1.3) / 1.7))
        draw_motherboard_bg(img, glow_level=0.0, pulse_z=pulse_z, cam_zoom=zoom)

        t1_scale = lerp(0.85, 1.65, p_cam)
        t1_y = lerp(1280, 1340, p_cam)
        look_x = 0.0 if t < 1.6 else lerp(0.0, 0.8, ease_out_cubic((t - 1.6) / 0.6))
        expr = "neutral" if t < 1.9 else "alarmed"
        draw_t1(img, W * 0.5, t1_y, scale=t1_scale, view="34_back", expression=expr, look_x=look_x)

    # --- SCENE 2: APPROACH & IMPACT FLASH (3.0s - 7.0s) ---
    elif t < 7.0:
        if t >= 6.6:
            # Brief cut to black
            img = Image.new("RGBA", (SW, SH), (0, 0, 0, 255))
        else:
            st = (t - 3.0) / 2.8
            pulse_z = lerp(0.35, 0.92, ease_in_cubic(min(1.0, st)))
            draw_motherboard_bg(img, glow_level=0.0, pulse_z=pulse_z, cam_zoom=1.3)

            # T1 looks left, then right, steps back, raises yellow hands defensively
            if t < 3.8:
                lx = -0.8
            elif t < 4.5:
                lx = 0.8
            else:
                lx = 0.0
            step_back = 0 if t < 4.5 else lerp(0, 45, ease_out_cubic((t - 4.5) / 0.8))
            arms = "defensive" if t >= 4.7 else "down"
            expr = "alarmed" if t < 5.2 else "terrified"
            draw_t1(img, W * 0.46, 1340 + step_back, scale=2.4, view="34_back", expression=expr,
                    look_x=lx, arm_l=arms, arm_r=arms)

            # Sudden bright electrical flash (5.8s - 6.6s)
            if t >= 5.8:
                ft = (t - 5.8) / 0.8
                alpha = int(255 * clamp(1.0 - abs(ft - 0.35) * 1.5))
                flash = Image.new("RGBA", (SW, SH), (220, 252, 255, alpha))
                img.alpha_composite(flash)

    # --- SCENE 3: DISCOVERY (7.0s - 12.0s) ---
    elif t < 12.0:
        # 7.0-8.5: extreme close-up, opens eyes, looks at hands, circuit dark
        # 8.5-9.5: touches Gate terminal -> click -> tiny glowing current starts
        # 9.5-12.0: camera circles/pulls slightly, traces light up -> huge excited smile
        glow_l = 0.0
        if t >= 8.7:
            glow_l = clamp((t - 8.7) / 2.8)
        pan_x = 0.0 if t < 9.5 else math.sin((t - 9.5) * 1.2) * 80
        draw_motherboard_bg(img, glow_level=glow_l, cam_zoom=1.4, cam_pan_x=pan_x)

        if t < 7.6:
            expr = "off"
            lx, ly = 0.0, 0.0
            arms = "down"
        elif t < 8.6:
            expr = "curious"
            lx = math.sin((t - 7.6) * 4.0) * 0.6
            ly = 0.5
            arms = "defensive"
        elif t < 10.3:
            expr = "surprised"
            lx, ly = 0.0, 0.2
            arms = "reach"
        else:
            expr = "happy"
            lx, ly = 0.0, 0.0
            arms = "up"

        # Small spark when touching gate at 8.7s
        t1_scale = lerp(4.2, 2.8, ease_in_out((t - 7.0) / 5.0))
        draw_t1(img, W * 0.5 + pan_x * 0.4, 1260, scale=t1_scale, view="front", expression=expr,
                look_x=lx, look_y=ly, arm_l=arms, arm_r="reach" if 8.5 <= t <= 9.6 else arms,
                on_glow=clamp(glow_l * 1.2))

        if 8.65 <= t <= 9.05:
            # Mechanical click spark
            sd = ImageDraw.Draw(img)
            sx, sy = (W * 0.5 + 160) * SS, 1240 * SS
            for a in range(0, 360, 45):
                rad = math.radians(a)
                sd.line([(sx + math.cos(rad) * 20 * SS, sy + math.sin(rad) * 20 * SS),
                         (sx + math.cos(rad) * 65 * SS, sy + math.sin(rad) * 65 * SS)], fill=COL_YELLOW, width=6 * SS)

    # --- SCENE 4: TESTING & EXPLOSION OF POWER (12.0s - 18.0s) ---
    elif t < 18.0:
        if t < 13.8:
            # Switches himself OFF -> circuit goes dark!
            glow_l = 1.0 if t < 12.6 else 0.0
            expr = "determined" if t < 12.6 else "surprised"
            arms = "switch_off" if t >= 12.5 else "down"
            draw_motherboard_bg(img, glow_level=glow_l, cam_zoom=1.2)
            draw_t1(img, W * 0.5, 1300, scale=2.7, view="front", expression=expr, arm_l=arms, arm_r=arms, on_glow=glow_l)
        elif t < 14.6:
            # Mischievous smile
            draw_motherboard_bg(img, glow_level=0.0, cam_zoom=1.2)
            draw_t1(img, W * 0.5, 1300, scale=2.7, view="34_front", expression="determined", on_glow=0.0)
        else:
            # Switches ON again! Massive pulse explodes outward & camera rapidly pulls back to huge wide shot
            pt = (t - 14.6) / 3.4
            glow_l = clamp(pt * 1.8)
            zoom = lerp(1.3, 0.72, ease_out_cubic(pt))
            draw_motherboard_bg(img, glow_level=glow_l, cam_zoom=zoom)
            t1_scale = lerp(2.7, 1.05, ease_out_cubic(pt))
            jump_y = -abs(math.sin((t - 14.6) * 8.0)) * 55
            sy_sq = 1.0 + math.sin((t - 14.6) * 16.0) * 0.08
            draw_t1(img, W * 0.5, 1340, scale=t1_scale, view="front", expression="happy",
                    arm_l="up", arm_r="up", jump_y=jump_y, squash_y=sy_sq, squash_x=2.0 - sy_sq, on_glow=1.0)

    # --- SCENE 5: PLAYFUL ENERGY (18.0s - 25.0s) ---
    elif t < 25.0:
        if t < 19.8:
            # Low-angle tracking: rapid ON / OFF switching
            cycle = int((t - 18.0) / 0.45) % 2 == 0
            glow_l = 1.0 if cycle else 0.0
            draw_motherboard_bg(img, glow_level=glow_l, cam_zoom=1.1)
            draw_t1(img, W * 0.5, 1330, scale=2.2, view="34_front",
                    expression="happy" if cycle else "determined",
                    arm_l="up" if cycle else "switch_off",
                    arm_r="up" if cycle else "switch_off",
                    on_glow=glow_l)
        elif t < 21.8:
            # Fast side-tracking shot: T1 running along circuit trace switching sections ON/OFF
            rt = (t - 19.8) / 2.0
            cycle = int((t - 19.8) / 0.35) % 2 == 0
            pan_x = -rt * 420
            draw_motherboard_bg(img, glow_level=1.0 if cycle else 0.15, cam_zoom=1.0, cam_pan_x=pan_x)
            draw_t1(img, W * 0.5, 1320, scale=2.0, view="34_front", expression="happy",
                    arm_l="run_f", arm_r="run_b", leg_phase=(t - 19.8) * 18.0, lean_deg=-12, on_glow=1.0 if cycle else 0.0)
        elif t < 23.3:
            # Brief overhead shot
            cycle = int((t - 21.8) / 0.35) % 2 == 0
            draw_motherboard_bg(img, glow_level=1.0 if cycle else 0.1, overhead=True, cam_pan_y=(t - 21.8) * 180)
            draw_t1(img, W * 0.5, 960, scale=1.5, view="front", expression="happy",
                    arm_l="run_f", arm_r="run_b", leg_phase=(t - 21.8) * 18.0, on_glow=1.0 if cycle else 0.0)
        else:
            # Quick push-in, T1 stops, smile disappears!
            pt = (t - 23.3) / 1.7
            draw_motherboard_bg(img, glow_level=0.7, cam_zoom=lerp(0.9, 1.25, pt))
            expr = "happy" if t < 24.1 else "curious"
            draw_t1(img, W * 0.5, 1320, scale=lerp(1.7, 2.5, pt), view="front", expression=expr, on_glow=0.4 if t < 24.1 else 0.0)

    # --- SCENE 6: THE CLIFFHANGER (25.0s - 30.0s) ---
    else:
        if t >= 29.65:
            # Sudden cut to complete black!
            img = Image.new("RGBA", (SW, SH), (0, 0, 0, 255))
        elif t < 26.8:
            # Extreme close-up of T1's face, eyes move up, orange glow behind, motherboard vibrates
            st = (t - 25.0) / 1.8
            shake_x = math.sin(t * 55.0) * 6 * st
            shake_y = math.cos(t * 48.0) * 6 * st
            draw_motherboard_bg(img, glow_level=0.2, orange_wave=0.12 * st, shake_x=shake_x, shake_y=shake_y, cam_zoom=1.3)
            ly = lerp(0.0, -0.75, ease_in_out(min(1.0, st * 1.4)))
            view = "front" if t < 26.3 else "34_front"
            draw_t1(img, W * 0.5 + shake_x, 1260 + shake_y, scale=4.1, view=view, expression="alarmed",
                    look_y=ly, orange_rim=st)
        else:
            # Massive wide shot from behind T1 -> gigantic orange surge racing -> rapid zoom -> black!
            st = (t - 26.8) / 2.85
            shake_x = math.sin(t * 62.0) * 10 * st
            shake_y = math.cos(t * 54.0) * 10 * st
            zoom = lerp(0.75, 1.95, ease_in_cubic(st))
            orange_wave = lerp(0.20, 1.10, ease_in_cubic(st))
            draw_motherboard_bg(img, glow_level=0.1, orange_wave=orange_wave, shake_x=shake_x, shake_y=shake_y, cam_zoom=zoom)

            # Tiny T1 in foreground, then rapid zoom toward terrified face
            t1_scale = lerp(0.95, 3.6, ease_in_cubic(st))
            view = "34_back" if st < 0.55 else "34_front"
            step_b = lerp(0, 40, min(1.0, st * 2))
            draw_t1(img, W * 0.5 + shake_x, 1400 + step_b + shake_y, scale=t1_scale, view=view,
                    expression="terrified", look_x=-0.7 if view == "34_back" else 0.0,
                    arm_l="defensive", arm_r="defensive", orange_rim=1.0)

    # Downsample 2x -> 1080x1920 with crisp LANCZOS
    final = img.convert("RGB").resize((W, H), Image.LANCZOS)
    out_path = os.path.join(FRAMES_DIR, f"frame_{frame_idx:04d}.png")
    final.save(out_path, "PNG", optimize=False)
    return frame_idx


def main():
    os.makedirs(FRAMES_DIR, exist_ok=True)
    workers = 8
    print(f"Rendering {TOTAL_FRAMES} frames at {W}x{H} ({SS}x supersampled) using {workers} threads...")
    with ThreadPoolExecutor(max_workers=workers) as pool:
        for i, _ in enumerate(pool.map(render_frame, range(TOTAL_FRAMES))):
            if (i + 1) % 120 == 0 or i + 1 == TOTAL_FRAMES:
                print(f"  Rendered {i + 1}/{TOTAL_FRAMES} frames", flush=True)


if __name__ == "__main__":
    main()
