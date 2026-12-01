#!/usr/bin/env python3
"""
Fast Charging T1 60s Short — 9:16 Vertical (1080x1920, 24fps).
dtmU-KQitHE Standard:
- Locked-baseline 3-word captions at y=1480 with yellow CAD selection box (#FACC15) & 4 corner dots
- Continuous noun-synced gauges, wattage counters, and T1 MOSFET gate animations
- librosa RMS energy pulse
"""

import argparse
import json
import math
import os
import subprocess
import sys
from PIL import Image, ImageDraw, ImageFont

W, H = 1080, 1920
FPS = 24

COL_T1_BODY = (45, 49, 57)
COL_T1_HI = (64, 70, 82)
COL_METAL = (200, 204, 210)
COL_YELLOW = (255, 196, 0)
COL_CAD_YEL = (250, 204, 21)
COL_GREEN = (52, 211, 153)
COL_CYAN = (0, 229, 255)
COL_RED = (239, 68, 68)
COL_WHITE = (255, 255, 255)
COL_GREY = (156, 163, 175)
COL_OUTLINE = (20, 22, 27)
COL_BG = (18, 22, 28)
COL_TRACE = (30, 42, 58)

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


FONT_CACHE = {}


def font(sz):
    sz = int(max(12, sz))
    if sz not in FONT_CACHE:
        for p in ["/System/Library/Fonts/Helvetica.ttc", "/System/Library/Fonts/SFNS.ttf", "/Library/Fonts/Arial Bold.ttf"]:
            if os.path.exists(p):
                try:
                    FONT_CACHE[sz] = ImageFont.truetype(p, sz)
                    return FONT_CACHE[sz]
                except Exception:
                    pass
        FONT_CACHE[sz] = ImageFont.load_default()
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


BG_BASE = None


def get_bg():
    global BG_BASE
    if BG_BASE is None:
        img = Image.new("RGB", (W, H), COL_BG)
        d = ImageDraw.Draw(img)
        for x in range(0, W, 108):
            d.line([(x, 0), (x, H)], fill=(24, 30, 38), width=2)
        for y in range(0, H, 108):
            d.line([(0, y), (W, y)], fill=(24, 30, 38), width=2)
        BG_BASE = img
    return BG_BASE.copy()


def draw_t1(draw, cx, cy, scale=1.0, expr="neutral", state="ON",
            arms="down", t_anim=0.0, talking=False):
    breathe = 1.0 + 0.02 * math.sin(t_anim * 3.2)
    blink = (t_anim % 3.8) > 3.66
    s = scale
    ow = max(2, int(4 * s))
    bw, bh = 112 * s * (2.0 - breathe), 120 * s * breathe
    by = cy - 12 * s
    bx0, by0, bx1, by1 = cx - bw / 2, by - bh / 2, cx + bw / 2, by + bh / 2

    draw.ellipse([cx - 70 * s, cy + 94 * s, cx + 70 * s, cy + 114 * s], fill=(8, 10, 14))
    hip_y, foot_y, sep = by1 - 6 * s, cy + 92 * s, 26 * s
    draw_limbs(draw, [(cx - sep, hip_y), (cx - sep, foot_y)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    draw_limbs(draw, [(cx + sep, hip_y), (cx + sep, foot_y)], 14 * s, COL_METAL, COL_OUTLINE, ow)
    for fx in (cx - sep, cx + sep):
        rrect(draw, (fx - 16 * s, foot_y - 12 * s, fx + 18 * s, foot_y + 12 * s), 8 * s, fill=COL_YELLOW, outline=COL_OUTLINE, width=ow)

    sway = math.sin(t_anim * 4.5) * 6 * s
    glove_col = COL_METAL if state == "OFF" else COL_YELLOW
    for side in (-1, 1):
        sx = (bx0 + 6 * s) if side == -1 else (bx1 - 6 * s)
        sy = by - 10 * s
        if arms == "up":
            pts = [(sx, sy), (sx + side * 28 * s, sy - 28 * s), (sx + side * 44 * s, sy - 64 * s + sway * side)]
        elif arms == "switch":
            pts = [(sx, sy), (sx + side * 34 * s, sy + 4 * s), (sx + side * 62 * s, sy + 6 * s + sway)]
        else:
            pts = [(sx, sy), (sx + side * 24 * s, sy + 18 * s), (sx + side * 30 * s, sy + 44 * s + sway * 0.5)]
        draw_limbs(draw, pts, 12 * s, COL_METAL, COL_OUTLINE, ow)
        gx, gy = pts[-1]
        draw.ellipse([gx - 17 * s, gy - 14 * s, gx + 17 * s, gy + 14 * s], fill=glove_col, outline=COL_OUTLINE, width=ow)

    tw, th = bw * 0.62, 36 * s
    rrect(draw, (cx - tw / 2, by0 - th + 6 * s, cx + tw / 2, by0 + 10 * s), 10 * s, fill=COL_METAL, outline=COL_OUTLINE, width=ow)
    hr = 10 * s
    draw.ellipse([cx - hr, by0 - th * 0.56 - hr, cx + hr, by0 - th * 0.56 + hr], fill=COL_BG, outline=COL_OUTLINE, width=ow)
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
    elif expr == "alarmed":
        draw.ellipse([cx - 10 * s, my - 5 * s, cx + 10 * s, my + 11 * s], fill=COL_WHITE)
    else:
        draw.arc([cx - 12 * s, my - 5 * s, cx + 12 * s, my + 8 * s], 15, 165, fill=COL_WHITE, width=max(2, int(3.5 * s)))
    f = font(21 * s)
    bb = draw.textbbox((0, 0), "T1", font=f)
    draw.text((cx - (bb[2] - bb[0]) / 2, by1 - (bb[3] - bb[1]) - 10 * s), "T1", font=f, fill=COL_WHITE)


def draw_callout(draw, cx, cy, label, accent=COL_CAD_YEL, reveal=1.0):
    if reveal <= 0.02:
        return
    p = ease_out_back(clamp(reveal))
    f = font(34)
    bb = draw.textbbox((0, 0), label, font=f)
    tw, th = bb[2] - bb[0], bb[3] - bb[1]
    pw, ph = int((tw + 44) * p), int((th + 28) * p)
    if pw < 10 or ph < 10:
        return
    rrect(draw, (cx - pw // 2, cy - ph // 2, cx + pw // 2, cy + ph // 2), 12, fill=(22, 28, 38), outline=accent, width=3)
    if p > 0.75:
        draw.text((cx - tw // 2, cy - th // 2 - 2), label, font=f, fill=COL_WHITE)


def draw_battery(draw, cx, cy, pct, col=COL_GREEN):
    rrect(draw, (cx - 150, cy - 210, cx + 150, cy + 210), 26, fill=(22, 28, 38), outline=COL_METAL, width=6)
    rrect(draw, (cx - 55, cy - 238, cx + 55, cy - 208), 8, fill=COL_METAL)
    fill_h = int(380 * clamp(pct))
    if fill_h > 6:
        rrect(draw, (cx - 130, cy + 190 - fill_h, cx + 130, cy + 190), 16, fill=col)
    f = font(64)
    txt = f"{int(pct * 100)}%"
    bb = draw.textbbox((0, 0), txt, font=f)
    draw.text((cx - (bb[2] - bb[0]) // 2, cy - 35), txt, font=f, fill=COL_WHITE)


def draw_captions_cad(img, t, captions):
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
    chunk = words[(cur_idx // 3) * 3 : (cur_idx // 3 + 1) * 3]

    f_cap = font(52)
    spaces = 30
    tmp_d = ImageDraw.Draw(img)
    bboxes = [tmp_d.textbbox((0, 0), w["word"], font=f_cap) for w in chunk]
    widths = [bb[2] - bb[0] for bb in bboxes]
    line_h = max(bb[3] - bb[1] for bb in bboxes)
    total_w = sum(widths) + spaces * (len(chunk) - 1)
    x = W // 2 - total_w // 2
    y = 1480

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    rrect(od, (x - 28, y - 16, x + total_w + 28, y + line_h + 22), 14, fill=(12, 16, 22, 190))

    for w, ww in zip(chunk, widths):
        is_now = (w["start"] <= t <= w["end"])
        od.text((x + 2, y + 3), w["word"], font=f_cap, fill=(0, 0, 0, 210))
        if is_now:
            od.text((x, y), w["word"], font=f_cap, fill=COL_WHITE + (255,))
            bx0, by0, bx1, by1 = x - 12, y - 6, x + ww + 12, y + line_h + 12
            od.rectangle([bx0, by0, bx1, by1], outline=COL_CAD_YEL + (255,), width=3)
            for dx, dy in ((bx0, by0), (bx1, by0), (bx0, by1), (bx1, by1)):
                od.ellipse([dx - 4, dy - 4, dx + 4, dy + 4], fill=COL_CAD_YEL + (255,))
        else:
            od.text((x, y), w["word"], font=f_cap, fill=COL_GREY + (255,))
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

    img = get_bg()
    d = ImageDraw.Draw(img)

    # Top progress badge (9:16 safe zone y=180)
    rrect(d, (W // 2 - 220, 150, W // 2 + 220, 215), 14, fill=(22, 28, 38), outline=COL_TRACE, width=2)
    d.text((W // 2 - 175, 167), f"FAST CHARGING  |  {sid}/8", font=font(28), fill=COL_GREY)

    if sid == 1:
        # 18W vs 100W side-by-side cards
        rrect(d, (100, 420, 480, 880), 22, fill=(24, 32, 46), outline=COL_CYAN, width=4)
        d.text((210, 560), "18W", font=font(76), fill=COL_CYAN)
        d.text((195, 670), "STANDARD", font=font(30), fill=COL_GREY)
        rrect(d, (600, 420, 980, 880), 22, fill=(38, 32, 22), outline=COL_YELLOW, width=4)
        d.text((685, 560), "100W", font=font(76), fill=COL_YELLOW)
        d.text((695, 670), "FAST CHARGE", font=font(30), fill=COL_GREY)
        draw_callout(d, W // 2, 1080, "DOES 100W KILL BATTERIES?", COL_CAD_YEL, clamp((lt - 0.3) / 0.4))

    elif sid == 2:
        draw_t1(d, W // 2, 760, scale=lerp(2.2, 2.5, ease_in_out(p)), expr="determined", state="ON", arms="switch", t_anim=t, talking=t1_talk)
        draw_callout(d, W // 2, 370, "BMS GATEKEEPER: T1", COL_YELLOW, clamp((lt - 0.4) / 0.4))

    elif sid == 3:
        pct = lerp(0.05, 0.50, ease_in_out(p))
        draw_t1(d, 270, 820, scale=1.6, expr="happy", state="ON", arms="switch", t_anim=t)
        draw_battery(d, 740, 760, pct, COL_GREEN)
        for i in range(4):
            px = int(380 + ((lt * 340 + i * 75) % 210))
            d.ellipse([px - 10, 790, px + 10, 810], fill=COL_YELLOW)
        draw_callout(d, W // 2, 360, "0% - 50%: FULL 100W", COL_YELLOW, clamp((lt - 0.5) / 0.4))

    elif sid == 4:
        pct = lerp(0.50, 0.80, ease_in_out(p))
        watt = int(lerp(100, 18, ease_in_out(p)))
        t1_st = "ON" if int(lt * 10) % 2 == 0 else "OFF"
        draw_t1(d, 270, 820, scale=1.6, expr="determined", state=t1_st, arms="switch", t_anim=t)
        draw_battery(d, 740, 760, pct, COL_CYAN)
        draw_callout(d, W // 2, 360, f"THROTTLING: {watt}W", COL_CYAN, 1.0)

    elif sid == 5:
        pct = lerp(0.80, 1.00, ease_in_out(p))
        draw_t1(d, 270, 820, scale=1.6, expr="neutral", state="ON", arms="down", t_anim=t)
        draw_battery(d, 740, 760, pct, COL_GREEN)
        draw_callout(d, W // 2, 360, "80% - 100%: 5W TRICKLE", COL_GREEN, clamp((lt - 0.3) / 0.4))

    elif sid == 6:
        temp = int(lerp(32, 46, ease_in_out(p)))
        col_t = COL_GREEN if temp < 39 else COL_RED
        rrect(d, (W // 2 - 220, 420, W // 2 + 220, 1020), 30, fill=(24, 30, 40), outline=col_t, width=5)
        bar_h = int(lerp(180, 500, ease_in_out(p)))
        rrect(d, (W // 2 - 70, 960 - bar_h, W // 2 + 70, 960), 18, fill=col_t)
        d.text((W // 2 - 90, 310), f"{temp} °C", font=font(74), fill=col_t)
        draw_callout(d, W // 2, 1140, "TRAPPED HEAT AGES CELLS", COL_RED, clamp((lt - 1.2) / 0.4))

    elif sid == 7:
        draw_t1(d, W // 2, 780, scale=2.3, expr="determined", state="OFF", arms="down", t_anim=t, talking=t1_talk)
        draw_callout(d, W // 2, 370, "THERMAL CUTOFF: GATE SHUT", COL_RED, clamp((lt - 0.2) / 0.3))

    elif sid == 8:
        draw_t1(d, W // 2, 760, scale=2.2, expr="happy", state="ON", arms="up", t_anim=t)
        draw_callout(d, W // 2, 360, "KEEP IT COOL = SAFE", COL_GREEN, clamp((lt - 0.2) / 0.4))
        draw_callout(d, W // 2, 1140, "SLOW OVERNIGHT OR FAST ALL DAY?", COL_CAD_YEL, clamp((lt - 1.8) / 0.4))

    if rms > 0.62:
        rr = int(10 + 16 * rms)
        d.ellipse([64 - rr, 64 - rr, 64 + rr, 64 + rr], outline=COL_CAD_YEL, width=3)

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
    args = parser.parse_args()

    timings = json.load(open(os.path.join(PROJ_DIR, "timings.json")))
    sync_path = os.path.join(PROJ_DIR, "audio_sync.json")
    rms_list = json.load(open(sync_path))["rms_24fps"] if os.path.exists(sync_path) else []

    total_frames = int(timings["total_duration"] * FPS)
    f_start = args.start
    f_end = total_frames if args.end < 0 else min(args.end, total_frames)

    cmd = [
        "ffmpeg", "-y", "-loglevel", "error",
        "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS),
        "-i", "-", "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
        args.out,
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(f_start, f_end):
        r_val = rms_list[fi] if fi < len(rms_list) else 0.4
        proc.stdin.write(render_frame_img(fi / FPS, timings, rms=r_val).tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        sys.exit(ret)
    print(f"Rendered frames {f_start}..{f_end} -> {args.out}")


if __name__ == "__main__":
    main()
