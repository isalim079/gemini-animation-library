#!/usr/bin/env python3
"""
Render 1080x1920 @ 24fps 2D Cartoon Short:
"Why Your Phone Gets Hot in Your Pocket"
"""

import json
import math
import os
import subprocess
import sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FPS = 24
PROJ_DIR = os.path.dirname(os.path.abspath(__file__))
OUT_RAW = os.path.join(PROJ_DIR, "raw_video.mp4")

with open(os.path.join(PROJ_DIR, "timings.json")) as f:
    TIMINGS = json.load(f)
with open(os.path.join(PROJ_DIR, "audio_sync.json")) as f:
    AUDIO_SYNC = json.load(f)

TOTAL_DUR = TIMINGS["total_duration"]
TOTAL_FRAMES = int(round(TOTAL_DUR * FPS))
SHOTS = {s["shot"]: s for s in TIMINGS["shots"]}

INK = (20, 22, 28)
YELLOW_GLOVE = (250, 204, 21)
SILVER = (203, 213, 225)
SILVER_DARK = (148, 163, 184)
WHITE = (255, 255, 255)
MUTED_GREY = (156, 163, 175)
YELLOW_BOX = (250, 204, 21)
HOT_ORANGE = (249, 115, 22)
HOT_RED = (239, 68, 68)
CYAN = (34, 211, 238)
CYAN_DARK = (8, 51, 68)
DARK_BG = (11, 18, 32)

def load_font(size, bold=True):
    candidates = [
        "/System/Library/Fonts/Supplemental/Arial Bold.ttf" if bold else "/System/Library/Fonts/Supplemental/Arial.ttf",
        "/System/Library/Fonts/Helvetica.ttc",
        "/Library/Fonts/Arial.ttf",
    ]
    for p in candidates:
        if os.path.exists(p):
            try:
                return ImageFont.truetype(p, size)
            except Exception:
                pass
    return ImageFont.load_default()

FONT_BADGE = load_font(46, True)
FONT_TITLE = load_font(60, True)
FONT_CAP = load_font(54, True)
FONT_CARD = load_font(62, True)
FONT_LABEL = load_font(40, True)
FONT_SMALL = load_font(32, True)

def lerp(a, b, t):
    return a + (b - a) * max(0.0, min(1.0, t))

def draw_circuit_bg(draw, t, hot=0.8, cool=0.0):
    # Base gradient feel via horizontal bands
    r = int(lerp(13, 38, hot) * (1 - cool) + 8 * cool)
    g = int(lerp(20, 16, hot) * (1 - cool) + 34 * cool)
    b = int(lerp(36, 18, hot) * (1 - cool) + 52 * cool)
    draw.rectangle([0, 0, W, H], fill=(r, g, b))

    # Trace color
    tr_r = int(lerp(40, 249, hot) * (1 - cool) + 34 * cool)
    tr_g = int(lerp(70, 115, hot) * (1 - cool) + 211 * cool)
    tr_b = int(lerp(110, 22, hot) * (1 - cool) + 238 * cool)
    trace_col = (tr_r, tr_g, tr_b)
    dim_col = (tr_r // 3, tr_g // 3, tr_b // 3)

    # Perspective motherboard traces
    cx, cy = W // 2, 760
    for i in range(-8, 9):
        x_bot = cx + i * 135
        x_top = cx + i * 38
        draw.line([(x_top, 380), (x_bot, H)], fill=dim_col, width=4)
        # Animated current pulse traveling down/up trace
        pulse_y = 380 + ((t * 420 + abs(i) * 140) % (H - 380))
        px = lerp(x_top, x_bot, (pulse_y - 380) / (H - 380))
        draw.ellipse([px - 7, pulse_y - 7, px + 7, pulse_y + 7], fill=trace_col)

    # Horizontal bus lines
    for y in range(440, H, 180):
        draw.line([(0, y), (W, y)], fill=dim_col, width=3)

def draw_t1(draw, cx, cy, scale=1.0, heat=0.8, mood="panic", t=0.0, wipe=False):
    s = scale
    bw, bh = int(310 * s), int(340 * s)
    tw, th = int(240 * s), int(140 * s)

    # Legs
    leg_dx = int(65 * s)
    leg_y0 = cy + bh // 2 - int(10 * s)
    leg_y1 = leg_y0 + int(115 * s)
    for sign in (-1, 1):
        lx = cx + sign * leg_dx
        draw.line([(lx, leg_y0), (lx, leg_y1)], fill=INK, width=int(24 * s))
        draw.line([(lx, leg_y0), (lx, leg_y1)], fill=SILVER, width=int(14 * s))
        # Yellow boot
        bx0 = lx - int(28 * s) if sign < 0 else lx - int(18 * s)
        bx1 = bx0 + int(56 * s)
        draw.rounded_rectangle([bx0, leg_y1 - int(8 * s), bx1, leg_y1 + int(34 * s)], radius=int(14 * s), fill=YELLOW_GLOVE, outline=INK, width=int(7 * s))

    # Silver top metal tab with circular hole
    tx0, ty0 = cx - tw // 2, cy - bh // 2 - th + int(24 * s)
    draw.rounded_rectangle([tx0, ty0, tx0 + tw, ty0 + th], radius=int(28 * s), fill=SILVER, outline=INK, width=int(10 * s))
    hr = int(36 * s)
    hcy = ty0 + int(58 * s)
    draw.ellipse([cx - hr, hcy - hr, cx + hr, hcy + hr], fill=DARK_BG, outline=INK, width=int(9 * s))

    # Steam rising from hole when hot
    if heat > 0.35:
        for k in range(3):
            phase = (t * 1.8 + k * 0.33) % 1.0
            sx = cx + math.sin(phase * 6.0 + k) * 26 * s
            sy = hcy - phase * 180 * s
            sr = int((22 + phase * 32) * s)
            col = (255, int(190 - phase * 60), int(120 - phase * 60))
            draw.ellipse([sx - sr, sy - sr, sx + sr, sy + sr], fill=col)

    # Body (charcoal -> glowing red-orange when hot)
    br = int(lerp(42, 225, heat))
    bg = int(lerp(45, 58, heat))
    bb = int(lerp(54, 24, heat))
    bx0, by0 = cx - bw // 2, cy - bh // 2
    draw.rounded_rectangle([bx0, by0, bx0 + bw, by0 + bh], radius=int(42 * s), fill=(br, bg, bb), outline=INK, width=int(11 * s))

    # "T1" label
    f_lbl = load_font(int(44 * s), True)
    bbox = draw.textbbox((0, 0), "T1", font=f_lbl)
    tw_txt = bbox[2] - bbox[0]
    draw.text((cx - tw_txt // 2, by0 + int(22 * s)), "T1", font=f_lbl, fill=WHITE)

    # Eyes
    eye_y = cy - int(15 * s)
    eye_dx = int(68 * s)
    er = int(46 * s)
    for sign in (-1, 1):
        ex = cx + sign * eye_dx
        if mood == "happy":
            draw.ellipse([ex - er, eye_y - er, ex + er, eye_y + er], fill=WHITE, outline=INK, width=int(7 * s))
            draw.arc([ex - int(22 * s), eye_y - int(14 * s), ex + int(22 * s), eye_y + int(22 * s)], 190, 350, fill=INK, width=int(8 * s))
        else:
            draw.ellipse([ex - er, eye_y - er, ex + er, eye_y + er], fill=WHITE, outline=INK, width=int(7 * s))
            pr = int(14 * s) if mood == "panic" else int(20 * s)
            jox = int(math.sin(t * 28) * 5 * s) if mood == "panic" else 0
            draw.ellipse([ex - pr + jox, eye_y - pr, ex + pr + jox, eye_y + pr], fill=INK)

    # Mouth
    my = cy + int(78 * s)
    if mood == "panic":
        draw.ellipse([cx - int(36 * s), my - int(26 * s), cx + int(36 * s), my + int(26 * s)], fill=INK)
        draw.chord([cx - int(22 * s), my, cx + int(22 * s), my + int(24 * s)], 0, 180, fill=(239, 100, 100))
    elif mood == "happy":
        draw.arc([cx - int(38 * s), my - int(22 * s), cx + int(38 * s), my + int(18 * s)], 15, 165, fill=INK, width=int(8 * s))
    else:
        draw.ellipse([cx - int(24 * s), my - int(20 * s), cx + int(24 * s), my + int(20 * s)], fill=INK)

    # Arms & yellow gloves
    ay = cy + int(10 * s)
    if mood == "panic":
        # Gripping head
        for sign in (-1, 1):
            pts = [(cx + sign * (bw // 2), ay), (cx + sign * (bw // 2 + int(65 * s)), ay - int(55 * s)), (cx + sign * (bw // 2 - int(12 * s)), by0 + int(50 * s))]
            draw.line(pts, fill=INK, width=int(24 * s), joint="curve")
            draw.line(pts, fill=SILVER, width=int(14 * s), joint="curve")
            gx, gy = pts[-1]
            draw.ellipse([gx - int(28 * s), gy - int(28 * s), gx + int(28 * s), gy + int(28 * s)], fill=YELLOW_GLOVE, outline=INK, width=int(7 * s))
    elif wipe:
        # Left hand wiping brow, right hand on hip
        pts_l = [(cx - bw // 2, ay), (cx - bw // 2 - int(55 * s), ay - int(70 * s)), (cx - int(55 * s), by0 + int(35 * s))]
        draw.line(pts_l, fill=INK, width=int(24 * s), joint="curve")
        draw.line(pts_l, fill=SILVER, width=int(14 * s), joint="curve")
        gx, gy = pts_l[-1]
        draw.ellipse([gx - int(28 * s), gy - int(28 * s), gx + int(28 * s), gy + int(28 * s)], fill=YELLOW_GLOVE, outline=INK, width=int(7 * s))

        pts_r = [(cx + bw // 2, ay), (cx + bw // 2 + int(55 * s), ay + int(45 * s)), (cx + bw // 2 + int(8 * s), ay + int(85 * s))]
        draw.line(pts_r, fill=INK, width=int(24 * s), joint="curve")
        draw.line(pts_r, fill=SILVER, width=int(14 * s), joint="curve")
        rx, ry = pts_r[-1]
        draw.ellipse([rx - int(26 * s), ry - int(26 * s), rx + int(26 * s), ry + int(26 * s)], fill=YELLOW_GLOVE, outline=INK, width=int(7 * s))
    else:
        for sign in (-1, 1):
            pts = [(cx + sign * (bw // 2), ay), (cx + sign * (bw // 2 + int(60 * s)), ay + int(40 * s))]
            draw.line(pts, fill=INK, width=int(24 * s))
            draw.line(pts, fill=SILVER, width=int(14 * s))
            gx, gy = pts[-1]
            draw.ellipse([gx - int(26 * s), gy - int(26 * s), gx + int(26 * s), gy + int(26 * s)], fill=YELLOW_GLOVE, outline=INK, width=int(7 * s))

    # Sweat drops when hot
    if heat > 0.45:
        for sx, sy in [(bx0 - 25, by0 + 40), (bx0 + bw + 25, by0 + 55), (bx0 + 35, by0 + 35)]:
            drop_y = sy + ((t * 140) % 70) * s
            draw.polygon([(sx, drop_y - 16 * s), (sx - 12 * s, drop_y + 10 * s), (sx + 12 * s, drop_y + 10 * s)], fill=(125, 211, 252), outline=INK)

def draw_c1_and_gauge(draw, cx, cy, t, shake_x=0):
    # Tall blue cylindrical capacitor C1
    bw, bh = 250, 390
    x0, y0 = cx - bw // 2 + shake_x, cy - bh // 2
    # Legs
    for sign in (-1, 1):
        lx = cx + shake_x + sign * 55
        draw.line([(lx, y0 + bh - 10), (lx, y0 + bh + 100)], fill=INK, width=22)
        draw.line([(lx, y0 + bh - 10), (lx, y0 + bh + 100)], fill=SILVER, width=12)
        draw.rounded_rectangle([lx - 24, y0 + bh + 92, lx + 28, y0 + bh + 128], radius=12, fill=YELLOW_GLOVE, outline=INK, width=6)

    # Cylinder body
    draw.rounded_rectangle([x0, y0, x0 + bw, y0 + bh], radius=45, fill=(37, 99, 235), outline=INK, width=10)
    draw.ellipse([x0, y0 - 22, x0 + bw, y0 + 34], fill=(147, 197, 253), outline=INK, width=8)
    draw.text((cx + shake_x - 32, cy + 55), "C1", font=load_font(48, True), fill=WHITE)

    # Panicked eyes
    for sign in (-1, 1):
        ex = cx + shake_x + sign * 52
        ey = cy - 45
        draw.ellipse([ex - 38, ey - 38, ex + 38, ey + 38], fill=WHITE, outline=INK, width=6)
        draw.ellipse([ex - 12, ey - 12, ex + 12, ey + 12], fill=INK)
    # Shouting mouth
    draw.ellipse([cx + shake_x - 32, cy + 12, cx + shake_x + 32, cy + 50], fill=INK)

    # Analog 95°C Gauge on right
    gx, gy, gr = 770, 960, 210
    draw.ellipse([gx - gr, gy - gr, gx + gr, gy + gr], fill=(241, 245, 249), outline=INK, width=12)
    draw.arc([gx - gr + 25, gy - gr + 25, gx + gr - 25, gy + gr - 25], 200, 355, fill=HOT_RED, width=32)
    # Needle trembling past 95°C
    ang = math.radians(-28 + math.sin(t * 40) * 4)
    nx = gx + math.cos(ang) * (gr - 35)
    ny = gy + math.sin(ang) * (gr - 35)
    draw.line([(gx, gy), (nx, ny)], fill=HOT_RED, width=16)
    draw.ellipse([gx - 22, gy - 22, gx + 22, gy + 22], fill=INK)
    draw.text((gx - 58, gy - 85), "95°C", font=load_font(52, True), fill=INK)

    # C1 arms gripping gauge
    draw.line([(x0 + bw - 10, cy - 10), (gx - gr + 35, gy - 60)], fill=INK, width=22)
    draw.line([(x0 + bw - 10, cy - 10), (gx - gr + 35, gy - 60)], fill=SILVER, width=12)
    draw.ellipse([gx - gr + 12, gy - 85, gx - gr + 64, gy - 33], fill=YELLOW_GLOVE, outline=INK, width=6)

def draw_top_badge(draw, text, bg_col=(239, 68, 68), txt_col=WHITE):
    bbox = draw.textbbox((0, 0), text, font=FONT_BADGE)
    tw, th = bbox[2] - bbox[0], bbox[3] - bbox[1]
    pad_x, pad_y = 44, 24
    x0 = (W - tw) // 2 - pad_x
    y0 = 185
    draw.rounded_rectangle([x0, y0, x0 + tw + pad_x * 2, y0 + th + pad_y * 2], radius=24, fill=bg_col, outline=INK, width=7)
    draw.text(((W - tw) // 2, y0 + pad_y - 4), text, font=FONT_BADGE, fill=txt_col)

def draw_selection_captions(draw, t):
    # Find active caption line
    active_cap = None
    for cap in TIMINGS["captions"]:
        if cap["start"] - 0.05 <= t <= cap["end"] + 0.12:
            active_cap = cap
            break
    if not active_cap:
        return
    words = active_cap["words"]
    # Find active word index
    act_idx = 0
    for i, w in enumerate(words):
        if t >= w["start"]:
            act_idx = i
    # Group into 3-word chunks
    chunk_idx = act_idx // 3
    chunk = words[chunk_idx * 3 : (chunk_idx + 1) * 3]
    local_act = act_idx - chunk_idx * 3

    # Measure total width to keep baseline strictly centered and stationary
    widths = []
    space_w = 22
    for w in chunk:
        bb = draw.textbbox((0, 0), w["word"], font=FONT_CAP)
        widths.append(bb[2] - bb[0])
    total_w = sum(widths) + space_w * (len(chunk) - 1)
    x_cur = (W - total_w) // 2
    y_base = 1465

    for i, (w, ww) in enumerate(zip(chunk, widths)):
        if i == local_act:
            # Yellow CAD selection box with 4 corner anchor dots
            px, py = 16, 12
            rx0, ry0, rx1, ry1 = x_cur - px, y_base - py, x_cur + ww + px, y_base + 58 + py
            draw.rectangle([rx0, ry0, rx1, ry1], fill=(20, 22, 28, 210), outline=YELLOW_BOX, width=5)
            for dx, dy in [(rx0, ry0), (rx1, ry0), (rx0, ry1), (rx1, ry1)]:
                draw.ellipse([dx - 7, dy - 7, dx + 7, dy + 7], fill=YELLOW_BOX, outline=INK, width=2)
            draw.text((x_cur + 3, y_base + 3), w["word"], font=FONT_CAP, fill=INK)
            draw.text((x_cur, y_base), w["word"], font=FONT_CAP, fill=WHITE)
        else:
            draw.text((x_cur + 3, y_base + 3), w["word"], font=FONT_CAP, fill=INK)
            draw.text((x_cur, y_base), w["word"], font=FONT_CAP, fill=MUTED_GREY)
        x_cur += ww + space_w

def render_frame(frame_idx):
    t = frame_idx / FPS
    img = Image.new("RGB", (W, H), DARK_BG)
    draw = ImageDraw.Draw(img)

    # Determine current shot
    if t < SHOTS[1]["end"]:
        # Shot 1: 0.0s Hook — Extreme close-up red-hot T1
        prog = t / SHOTS[1]["duration"]
        draw_circuit_bg(draw, t, hot=0.95, cool=0.0)
        shake = int(math.sin(t * 45) * 6)
        draw_t1(draw, W // 2 + shake, 920, scale=1.42 + 0.08 * prog, heat=0.95, mood="panic", t=t)
        draw_top_badge(draw, "YOUR PHONE RIGHT NOW", bg_col=HOT_RED)

    elif t < SHOTS[2]["end"]:
        # Shot 2: 15 Billion T1s flipping frantically
        local_t = t - SHOTS[2]["start"]
        draw_circuit_bg(draw, t, hot=0.85, cool=0.0)
        for row in range(3):
            for col in range(3):
                gx = 210 + col * 330
                gy = 560 + row * 320
                flip = ((int(local_t * 10) + row + col) % 2) == 0
                draw_t1(draw, gx, gy, scale=0.45, heat=(0.9 if flip else 0.45), mood="panic", t=t + col)
        draw_top_badge(draw, "15,000,000,000+ SWITCHES", bg_col=HOT_ORANGE)

    elif t < SHOTS[3]["end"]:
        # Shot 3: C1 hitting 95°C
        local_t = t - SHOTS[3]["start"]
        draw_circuit_bg(draw, t, hot=0.98, cool=0.0)
        shake = int(math.sin(t * 50) * 8)
        draw_c1_and_gauge(draw, 330, 960, t, shake_x=shake)
        # Flashing alarm beacons
        if int(local_t * 6) % 2 == 0:
            for bx in (150, W - 150):
                draw.ellipse([bx - 55, 360 - 55, bx + 55, 360 + 55], fill=HOT_RED, outline=INK, width=6)
        draw_top_badge(draw, "TEMP: 95°C WARNING!", bg_col=HOT_RED)

    elif t < SHOTS[4]["end"]:
        # Shot 4: Paper-Billions pure black type-on card
        draw.rectangle([0, 0, W, H], fill=(8, 10, 14))
        words = SHOTS[4]["lines"][0]["words"]
        shown = [w["word"] for w in words if t >= w["start"] - 0.05]
        line_txt = " ".join(shown) if shown else "One"
        # Wrap cleanly into 2 lines
        parts = line_txt.split(" ")
        l1 = " ".join(parts[:3])
        l2 = " ".join(parts[3:])
        for idx, l in enumerate([l1, l2]):
            if l:
                bb = draw.textbbox((0, 0), l, font=FONT_CARD)
                lw = bb[2] - bb[0]
                draw.text(((W - lw) // 2, 820 + idx * 95), l, font=FONT_CARD, fill=WHITE)

    elif t < SHOTS[5]["end"]:
        # Shot 5: App swipe + cooling down to calm cyan
        local_t = t - SHOTS[5]["start"]
        prog = min(1.0, local_t / 1.4)
        draw_circuit_bg(draw, t, hot=lerp(0.8, 0.0, prog), cool=prog)
        draw_t1(draw, W // 2, 950, scale=1.25, heat=lerp(0.7, 0.0, prog), mood="happy", t=t, wipe=True)
        # Swiping app card flying up in first 1.0s
        if local_t < 1.0:
            cy_card = int(lerp(620, -350, local_t / 1.0))
            draw.rounded_rectangle([290, cy_card, 790, cy_card + 240], radius=34, fill=(30, 41, 59), outline=CYAN, width=6)
            draw.text((385, cy_card + 90), "HEAVY_GAME", font=FONT_LABEL, fill=WHITE)
        draw_top_badge(draw, "COOLING DOWN...", bg_col=(14, 116, 144))

    else:
        # Shot 6: Game tap -> sudden red flash -> loop back to 0.0s
        local_t = t - SHOTS[6]["start"]
        if local_t < 1.1:
            draw_circuit_bg(draw, t, hot=0.0, cool=1.0)
            draw_t1(draw, W // 2, 980, scale=1.28, heat=0.0, mood="happy", t=t)
            # Tap button
            draw.rounded_rectangle([310, 420, 770, 540], radius=30, fill=HOT_ORANGE, outline=INK, width=7)
            draw.text((390, 455), "PLAY GAME", font=FONT_BADGE, fill=WHITE)
            if local_t > 0.4:
                r_tap = int((local_t - 0.4) * 140)
                draw.ellipse([540 - r_tap, 480 - r_tap, 540 + r_tap, 480 + r_tap], outline=WHITE, width=6)
        else:
            # Snap back to red-hot panic matching Shot 1!
            prog = min(1.0, (local_t - 1.1) / 1.2)
            draw_circuit_bg(draw, t, hot=0.95, cool=0.0)
            shake = int(math.sin(t * 45) * 6)
            draw_t1(draw, W // 2 + shake, 920, scale=lerp(1.28, 1.42, prog), heat=0.95, mood="panic", t=t)
            draw_top_badge(draw, "ROUND TWO...", bg_col=HOT_RED)

    # Captions on all scenes except the black type-on card (Shot 4)
    if not (SHOTS[4]["start"] <= t < SHOTS[4]["end"]):
        draw_selection_captions(draw, t)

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
        arr = render_frame(f_idx)
        proc.stdin.write(arr.tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        sys.exit(ret)
    print(f"Rendered {TOTAL_FRAMES} frames -> {OUT_RAW}")

if __name__ == "__main__":
    main()
