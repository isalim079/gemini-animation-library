import json
import math
import os
import subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
W, H = 1080, 1920
FPS = 24
DUR = 40.0
TOTAL = int(DUR * FPS)

with open(os.path.join(HERE, "audio_sync.json")) as f:
    SYNC = json.load(f)

BEAT_TIMES = SYNC["beat_times"]
RMS_24 = SYNC["rms_24fps"]
ONSET_24 = SYNC["onset_24fps"]

# Load fonts
FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_REG = "/System/Library/Fonts/HelveticaNeue.ttc"
FONT_MONO = "/System/Library/Fonts/Menlo.ttc"

def font(path, size, index=0):
    try:
        return ImageFont.truetype(path, size, index=index)
    except Exception:
        return ImageFont.truetype(FONT_BOLD, size)

F_HERO = font(FONT_BOLD, 128)
F_STAT = font(FONT_BOLD, 114)
F_H1 = font(FONT_BOLD, 66)
F_H2 = font(FONT_BOLD, 54)
F_H3 = font(FONT_BOLD, 38)
F_BODY = font(FONT_REG, 30)
F_SUB = font(FONT_REG, 27)
F_MONO = font(FONT_MONO, 24)
F_MONO_LG = font(FONT_MONO, 30)
F_TOAST = font(FONT_REG, 31)

NV_GREEN = (140, 230, 0)
RED = (255, 69, 58)
WHITE = (245, 247, 250)
SLATE = (148, 163, 184)
BG_BASE = (7, 9, 13)
CARD_BG = (14, 19, 27)

def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))

def lerp(a, b, t):
    return a + (b - a) * t

def inv_lerp(a, b, v):
    return clamp((v - a) / (b - a))

def ease_out_cubic(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 3

def ease_out_back(t, s=1.35):
    x = clamp(t) - 1.0
    return 1.0 + (s + 1.0) * (x ** 3) + s * (x ** 2)

def hsh(n):
    x = math.sin(n * 127.1 + 311.7) * 43758.5453123
    return x - math.floor(x)

def scramble(target, p, seed=1):
    if p >= 1.0:
        return target
    chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-"
    locked = int(p * len(target))
    out = []
    for i, ch in enumerate(target):
        if ch in " .,·→" or i < locked:
            out.append(ch)
        else:
            idx = int(hsh(i * 19 + int(p * 40) + seed) * len(chars))
            out.append(chars[idx % len(chars)])
    return "".join(out)

def get_audio(f_idx, t):
    idx = min(len(RMS_24) - 1, max(0, f_idx))
    rms = RMS_24[idx] if RMS_24 else 0.0
    onset = ONSET_24[idx] if ONSET_24 else 0.0
    beat_pulse = 0.0
    for bt in BEAT_TIMES:
        dt = t - bt
        if 0.0 <= dt < 0.45:
            beat_pulse = max(beat_pulse, math.exp(-dt * 9.5))
    return rms, onset, beat_pulse

# Pre-render static radial vignette & stage base
yy, xx = np.mgrid[0:H, 0:W]
dx = (xx - W * 0.5) / (W * 0.5)
dy = (yy - H * 0.5) / (H * 0.72)
dist = np.sqrt(dx * dx + dy * dy)
vig = np.clip(1.0 - np.clip((dist - 0.35) / 0.95, 0, 1) * 0.62, 0.35, 1.0)

g_dy = (yy - H * 0.25) / (H * 0.45)
g_dx = (xx - W * 0.5) / (W * 0.85)
glow_mask = np.clip(1.0 - np.sqrt(g_dx * g_dx + g_dy * g_dy), 0.0, 1.0) ** 1.7

def make_stage(is_crisis, beat_pulse):
    arr = np.zeros((H, W, 3), dtype=np.float32)
    arr[:, :, 0] = BG_BASE[0]
    arr[:, :, 1] = BG_BASE[1]
    arr[:, :, 2] = BG_BASE[2]

    glow_col = np.array([255, 69, 58], dtype=np.float32) if is_crisis else np.array([118, 185, 0], dtype=np.float32)
    arr += glow_mask[:, :, None] * glow_col[None, None, :] * (0.14 + beat_pulse * 0.04)

    # Hairline 48px grid
    boost = beat_pulse * 9.0
    for x in range(0, W, 48):
        major = (x // 48) % 4 == 0
        arr[:, x, :] += (14.0 if major else 6.0) + boost
    for y in range(0, H, 48):
        major = (y // 48) % 4 == 0
        arr[y, :, :] += (14.0 if major else 6.0) + boost

    arr *= vig[:, :, None]
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    return Image.fromarray(arr, mode="RGB").convert("RGBA")

def draw_card(img, x, y, w, h, accent, alpha=1.0, glow=0.0):
    if alpha <= 0.01:
        return
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(overlay)
    a = int(255 * alpha)
    if glow > 0:
        g_layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(g_layer)
        gd.rounded_rectangle([x - 4, y - 4, x + w + 4, y + h + 4], radius=26, outline=(*accent, int(90 * glow * alpha)), width=6)
        g_layer = g_layer.filter(ImageFilter.GaussianBlur(14))
        img.alpha_composite(g_layer)

    d.rounded_rectangle([x, y, x + w, y + h], radius=24, fill=(*CARD_BG, int(242 * alpha)), outline=(255, 255, 255, int(28 * alpha)), width=2)
    d.line([(x + 28, y + 2), (x + w - 28, y + 2)], fill=(255, 255, 255, int(52 * alpha)), width=1)
    img.alpha_composite(overlay)

def draw_badge(img, x, y, text, accent, alpha=1.0):
    d = ImageDraw.Draw(img)
    bbox = d.textbbox((0, 0), text, font=F_MONO)
    tw = bbox[2] - bbox[0]
    pw, ph = tw + 44, 46
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    od.rounded_rectangle([x, y, x + pw, y + ph], radius=23, fill=(255, 255, 255, int(14 * alpha)), outline=(*accent, int(220 * alpha)), width=2)
    od.ellipse([x + 15, y + ph // 2 - 5, x + 25, y + ph // 2 + 5], fill=(*accent, int(255 * alpha)))
    od.text((x + 34, y + ph // 2), text, font=F_MONO, fill=(*WHITE, int(255 * alpha)), anchor="lm")
    img.alpha_composite(overlay)

def draw_toast(img, y, text, accent, alpha=1.0):
    if alpha <= 0.01:
        return
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    bbox = od.textbbox((0, 0), text, font=F_TOAST)
    tw = bbox[2] - bbox[0]
    pw = min(W - 100, tw + 88)
    px = (W - pw) // 2
    od.rounded_rectangle([px, y, px + pw, y + 72], radius=36, fill=(14, 19, 27, int(232 * alpha)), outline=(255, 255, 255, int(38 * alpha)), width=2)
    od.ellipse([px + 26, y + 30, px + 38, y + 42], fill=(*accent, int(255 * alpha)))
    od.text((px + 52, y + 36), text, font=F_TOAST, fill=(*WHITE, int(255 * alpha)), anchor="lm")
    img.alpha_composite(overlay)

def draw_gpu(img, cx, cy, size, accent, t, beat_pulse, alpha=1.0):
    if size <= 10 or alpha <= 0.01:
        return
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    s = size * (1.0 + beat_pulse * 0.025)
    half = s / 2.0
    a = int(255 * alpha)

    pins = 7
    for i in range(pins):
        off = lerp(-half * 0.72, half * 0.72, i / (pins - 1))
        lit = ((int(t * 8) + i) % 3 == 0)
        col = (*accent, int(220 * alpha)) if lit else (255, 255, 255, int(55 * alpha))
        od.line([(cx + off, cy - half - 26), (cx + off, cy - half)], fill=col, width=4)
        od.line([(cx + off, cy + half), (cx + off, cy + half + 26)], fill=col, width=4)
        od.line([(cx - half - 26, cy + off), (cx - half, cy + off)], fill=col, width=4)
        od.line([(cx + half, cy + off), (cx + half + 26, cy + off)], fill=col, width=4)

    od.rounded_rectangle([cx - half, cy - half, cx + half, cy + half], radius=28, fill=(*CARD_BG, a), outline=(*accent, a), width=3)
    ds = s * 0.56
    od.rounded_rectangle([cx - ds / 2, cy - ds / 2, cx + ds / 2, cy + ds / 2], radius=14, fill=(19, 28, 38, a), outline=(255, 255, 255, int(55 * alpha)), width=2)

    cols = 4
    pad = 11
    cw = (ds - pad * (cols + 1)) / cols
    for r in range(cols):
        for c in range(cols):
            rx = cx - ds / 2 + pad + c * (cw + pad)
            ry = cy - ds / 2 + pad + r * (cw + pad)
            active = hsh(r * 13 + c * 7 + int(t * 4)) > 0.45
            if active:
                ca = int((110 + 145 * beat_pulse) * alpha)
                od.rounded_rectangle([rx, ry, rx + cw, ry + cw], radius=4, fill=(*accent, ca))
            else:
                od.rounded_rectangle([rx, ry, rx + cw, ry + cw], radius=4, fill=(255, 255, 255, int(20 * alpha)))
    img.alpha_composite(overlay)

def draw_jacket(img, cx, cy, scale, accent, sweep_p, alpha=1.0):
    if scale <= 0.05 or alpha <= 0.01:
        return
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    pts = [
        (-45, -110), (-115, -80), (-145, 75), (-95, 85), (-80, -15),
        (-78, 120), (78, 120), (80, -15), (95, 85), (145, 75),
        (115, -80), (45, -110), (22, -85), (0, -65), (-22, -85)
    ]
    spts = [(cx + px * scale, cy + py * scale) for px, py in pts]
    od.polygon(spts, fill=(18, 22, 30, int(255 * alpha)), outline=(255, 255, 255, int(80 * alpha)), width=3)
    od.line([(cx, cy - 65 * scale), (cx, cy + 120 * scale)], fill=(*accent, int(255 * alpha)), width=4)
    od.line([(cx - 45 * scale, cy - 110 * scale), (cx - 18 * scale, cy - 50 * scale), (cx - 55 * scale, cy - 35 * scale)], fill=(255, 255, 255, int(90 * alpha)), width=3)
    od.line([(cx + 45 * scale, cy - 110 * scale), (cx + 18 * scale, cy - 50 * scale), (cx + 55 * scale, cy - 35 * scale)], fill=(255, 255, 255, int(90 * alpha)), width=3)
    if 0.0 < sweep_p < 1.0:
        sx = cx + lerp(-120, 120, sweep_p) * scale
        od.line([(sx - 25, cy - 105 * scale), (sx + 25, cy + 115 * scale)], fill=(255, 255, 255, int(70 * alpha)), width=28)
    img.alpha_composite(overlay)

def draw_librosa_footer(img, accent, rms, onset, t):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(overlay)
    bars = 32
    total_w = 640
    x0 = (W - total_w) // 2
    bw = 10
    gap = (total_w - bars * bw) / (bars - 1)
    cy = 1690
    for i in range(bars):
        cw = 1.0 - abs(i - bars / 2.0) / (bars / 2.0)
        wave = 0.35 + 0.65 * abs(math.sin(t * 7.5 + i * 0.45))
        h = 6 + (rms * 38 + onset * 26) * cw * wave
        bx = x0 + i * (bw + gap)
        od.rounded_rectangle([bx, cy - h / 2, bx + bw, cy + h / 2], radius=4, fill=(*accent, int((90 + 145 * cw) )))
    img.alpha_composite(overlay)

def render_frame(f_idx):
    t = f_idx / FPS
    rms, onset, beat_pulse = get_audio(f_idx, t)
    is_crisis = (21.5 <= t < 31.5)
    accent = RED if is_crisis else NV_GREEN

    img = make_stage(is_crisis, beat_pulse)
    draw_badge(img, 84, 220, "BREAKING · NOV 2026" if is_crisis else "KEYNOTE BRIEFING · NVIDIA", accent, 0.94)

    d = ImageDraw.Draw(img)

    # SCENE 1: 0.0 - 5.5s
    if t < 5.5:
        enter = ease_out_back(inv_lerp(0.0, 0.45, t))
        exit_a = 1.0 - ease_out_cubic(inv_lerp(5.1, 5.5, t))
        draw_gpu(img, W // 2, 620, 290 * enter, NV_GREEN, t, beat_pulse, exit_a)

        a_int = int(255 * exit_a)
        num_str = scramble("33 YEARS", inv_lerp(0.2, 1.1, t), 1)
        d.text((W // 2, 920), num_str, font=F_HERO, fill=(*NV_GREEN, a_int), anchor="mm")
        d.text((W // 2, 1045), "JENSEN HUANG → NVIDIA", font=F_H2, fill=(*WHITE, a_int), anchor="mm")

        p2 = ease_out_back(inv_lerp(1.6, 2.2, t))
        if p2 > 0.01:
            dy_off = (1.0 - p2) * 30
            draw_card(img, 100, 1135 + dy_off, W - 200, 185, RED, p2 * exit_a, 0.28)
            d.text((W // 2, 1205 + dy_off), "ENDED IN 4 DAYS", font=F_H2, fill=(*RED, int(255 * p2 * exit_a)), anchor="mm")
            d.text((W // 2, 1270 + dy_off), "Nov 8 investigation to Nov 12 resignation", font=F_BODY, fill=(*SLATE, int(255 * p2 * exit_a)), anchor="mm")

        draw_toast(img, 1520, "How AI's biggest empire lost its founder", NV_GREEN, inv_lerp(0.4, 0.8, t) * exit_a)

    # SCENE 2: 5.5 - 13.5s
    elif t < 13.5:
        st = t - 5.5
        exit_a = 1.0 - ease_out_cubic(inv_lerp(7.6, 8.0, st))
        a_int = int(255 * exit_a)
        d.text((84, 330), "CHAPTER 01 // ORIGIN", font=F_MONO, fill=(*SLATE, a_int), anchor="lm")
        d.text((84, 405), "FROM DENNY'S TO AI", font=F_H1, fill=(*WHITE, a_int), anchor="lm")

        c1 = ease_out_back(inv_lerp(0.2, 0.75, st))
        if c1 > 0.01:
            y1 = 490 + (1.0 - c1) * 40
            a1 = int(255 * c1 * exit_a)
            draw_card(img, 84, y1, W - 168, 250, NV_GREEN, c1 * exit_a, beat_pulse * 0.3)
            d.text((130, y1 + 65), scramble("1993", inv_lerp(0.3, 0.9, st), 2), font=F_H1, fill=(*NV_GREEN, a1), anchor="lm")
            d.text((130, y1 + 138), "Co-founded at a Denny's booth", font=F_H3, fill=(*WHITE, a1), anchor="lm")
            d.text((130, y1 + 195), 'Motto: "30 days from going out of business"', font=F_SUB, fill=(*SLATE, a1), anchor="lm")

        c2 = ease_out_back(inv_lerp(2.0, 2.55, st))
        if c2 > 0.01:
            y2 = 780 + (1.0 - c2) * 40
            a2 = int(255 * c2 * exit_a)
            draw_card(img, 84, y2, W - 168, 250, NV_GREEN, c2 * exit_a, beat_pulse * 0.3)
            d.text((130, y2 + 65), scramble("1999", inv_lerp(2.1, 2.7, st), 3), font=F_H1, fill=(*NV_GREEN, a2), anchor="lm")
            d.text((130, y2 + 138), "Invented the first GPU", font=F_H3, fill=(*WHITE, a2), anchor="lm")
            d.text((130, y2 + 195), "Gaming, Data Centers & Generative AI boom", font=F_SUB, fill=(*SLATE, a2), anchor="lm")

        c3 = ease_out_back(inv_lerp(4.0, 4.55, st))
        if c3 > 0.01:
            y3 = 1070 + (1.0 - c3) * 40
            a3 = int(255 * c3 * exit_a)
            draw_card(img, 84, y3, W - 168, 340, NV_GREEN, c3 * exit_a, 0.2)
            d.text((130, y3 + 52), "COMPUTE & MARKET TRAJECTORY", font=F_MONO, fill=(*SLATE, a3), anchor="lm")
            prog = ease_out_cubic(inv_lerp(4.2, 6.2, st))
            gx0, gy0, gw, gh = 130, y3 + 275, W - 260, 160
            pts = []
            for i in range(41):
                u = (i / 40.0) * prog
                pts.append((gx0 + u * gw, gy0 - (u ** 2.7) * gh))
            if len(pts) >= 2:
                d.line(pts, fill=(*NV_GREEN, a3), width=6)
            ex, ey = pts[-1]
            r = 10 + beat_pulse * 5
            d.ellipse([ex - r, ey - r, ex + r, ey + r], fill=(*NV_GREEN, a3))

        draw_toast(img, 1520, "Built into a multi-trillion-dollar AI powerhouse", NV_GREEN, inv_lerp(0.5, 1.0, st) * exit_a)

    # SCENE 3: 13.5 - 21.5s
    elif t < 21.5:
        st = t - 13.5
        exit_a = 1.0 - ease_out_cubic(inv_lerp(7.6, 8.0, st))
        a_int = int(255 * exit_a)
        d.text((W // 2, 330), "CHAPTER 02 // THE ICON", font=F_MONO, fill=(*SLATE, a_int), anchor="mm")
        d.text((W // 2, 405), "THE LEATHER JACKET", font=F_H1, fill=(*WHITE, a_int), anchor="mm")

        j_scale = 1.45 * ease_out_back(inv_lerp(0.1, 0.7, st))
        draw_jacket(img, W // 2, 680, j_scale, NV_GREEN, inv_lerp(0.8, 2.2, st), exit_a)

        c1 = ease_out_back(inv_lerp(2.0, 2.6, st))
        if c1 > 0.01:
            dy_off = (1.0 - c1) * 30
            a1 = int(255 * c1 * exit_a)
            draw_card(img, 96, 940 + dy_off, W - 192, 340, NV_GREEN, c1 * exit_a, 0.35)
            d.text((W // 2, 1065 + dy_off), scramble("$960,000", inv_lerp(2.1, 3.1, st), 5), font=F_STAT, fill=(*NV_GREEN, a1), anchor="mm")
            d.text((W // 2, 1170 + dy_off), "SOTHEBY'S CHARITY AUCTION · JULY 2026", font=F_H3, fill=(*WHITE, a1), anchor="mm")
            d.text((W // 2, 1228 + dy_off), "Sold for 16x its high estimate", font=F_SUB, fill=(*SLATE, a1), anchor="mm")

        draw_toast(img, 1520, "Silicon Valley's ultimate rockstar CEO", NV_GREEN, inv_lerp(0.4, 0.9, st) * exit_a)

    # SCENE 4: 21.5 - 31.5s (CRISIS RED)
    elif t < 31.5:
        st = t - 21.5
        exit_a = 1.0 - ease_out_cubic(inv_lerp(9.6, 10.0, st))
        a_int = int(255 * exit_a)
        d.text((84, 330), "CHAPTER 03 // THE EXIT", font=F_MONO, fill=(*RED, a_int), anchor="lm")
        d.text((84, 405), "NOVEMBER 2026", font=F_H1, fill=(*WHITE, a_int), anchor="lm")

        e1 = ease_out_back(inv_lerp(0.2, 0.7, st))
        if e1 > 0.01:
            a1 = int(255 * e1 * exit_a)
            draw_card(img, 84, 480, W - 168, 220, RED, e1 * exit_a, beat_pulse * 0.35)
            d.text((128, 540), "NOV 8, 2026", font=F_MONO_LG, fill=(*RED, a1), anchor="lm")
            d.text((128, 598), "Board launches independent investigation", font=F_H3, fill=(*WHITE, a1), anchor="lm")
            d.text((128, 650), "Affair disclosures & US export-control scrutiny", font=F_SUB, fill=(*SLATE, a1), anchor="lm")

        e2 = ease_out_back(inv_lerp(2.4, 2.95, st))
        if e2 > 0.01:
            a2 = int(255 * e2 * exit_a)
            draw_card(img, 84, 735, W - 168, 240, RED, e2 * exit_a, beat_pulse * 0.4)
            d.text((128, 795), "NOV 12, 2026", font=F_MONO_LG, fill=(*RED, a2), anchor="lm")
            d.text((128, 858), "JENSEN HUANG RESIGNS", font=F_H2, fill=(*WHITE, a2), anchor="lm")
            d.text((128, 920), "CFO Colette Kress appointed Interim CEO", font=F_SUB, fill=(*SLATE, a2), anchor="lm")

        e3 = ease_out_back(inv_lerp(5.0, 5.6, st))
        if e3 > 0.01:
            a3 = int(255 * e3 * exit_a)
            draw_card(img, 84, 1015, W - 168, 340, RED, e3 * exit_a, 0.45)
            d.text((W // 2, 1145), scramble("-$600B+", inv_lerp(5.1, 6.0, st), 9), font=F_STAT, fill=(*RED, a3), anchor="mm")
            d.text((W // 2, 1240), "Market value wiped during the crisis", font=F_H3, fill=(*WHITE, a3), anchor="mm")
            d.text((W // 2, 1295), "Denny's founding booth plaque removed (Nov 14)", font=F_SUB, fill=(*SLATE, a3), anchor="mm")

        draw_toast(img, 1520, "Ending 33 years at the company he built", RED, inv_lerp(0.4, 0.9, st) * exit_a)

    # SCENE 5: 31.5 - 40.0s
    else:
        st = t - 31.5
        enter = ease_out_back(inv_lerp(0.0, 0.7, st))
        a_int = int(255 * enter)

        r = 42 + beat_pulse * 14
        glow_node = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        gd = ImageDraw.Draw(glow_node)
        gd.ellipse([W // 2 - r * 2.2, 560 - r * 2.2, W // 2 + r * 2.2, 560 + r * 2.2], fill=(*NV_GREEN, 35))
        gd.ellipse([W // 2 - r, 560 - r, W // 2 + r, 560 + r], fill=(*NV_GREEN, 255))
        glow_node = glow_node.filter(ImageFilter.GaussianBlur(10))
        img.alpha_composite(glow_node)
        d = ImageDraw.Draw(img)
        d.ellipse([W // 2 - r, 560 - r, W // 2 + r, 560 + r], fill=(*NV_GREEN, 255))

        d.text((W // 2, 740), "INTERIM CEO · COLETTE KRESS", font=F_MONO_LG, fill=(*SLATE, a_int), anchor="mm")
        d.text((W // 2, 880), "33 YEARS.", font=F_HERO, fill=(*WHITE, a_int), anchor="mm")
        d.text((W // 2, 995), "1 AI EMPIRE.", font=F_HERO, fill=(*NV_GREEN, a_int), anchor="mm")

        q = ease_out_back(inv_lerp(2.0, 2.7, st))
        if q > 0.01:
            dy_off = (1.0 - q) * 30
            aq = int(255 * q)
            draw_card(img, 100, 1100 + dy_off, W - 200, 220, NV_GREEN, q, 0.3)
            d.text((W // 2, 1178 + dy_off), "Can NVIDIA thrive without", font=F_H2, fill=(*WHITE, aq), anchor="mm")
            d.text((W // 2, 1245 + dy_off), "its founder?", font=F_H2, fill=(*NV_GREEN, aq), anchor="mm")

        draw_toast(img, 1520, "Comment your take below", NV_GREEN, inv_lerp(2.4, 3.0, st))

    draw_librosa_footer(img, accent, rms, onset, t)
    return img.convert("RGB")

os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
out_raw = os.path.join(HERE, "out", "video.mp4")

cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-f", "rawvideo", "-vcodec", "rawvideo",
    "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
    "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "15", "-pix_fmt", "yuv420p",
    out_raw
]

proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
for f in range(TOTAL):
    frame = render_frame(f)
    proc.stdin.write(frame.tobytes())
    if f % 120 == 0:
        print(f"Rendered {f}/{TOTAL} frames", flush=True)

proc.stdin.close()
ret = proc.wait()
if ret != 0:
    raise RuntimeError(f"ffmpeg exited with {ret}")
print("Raw video done:", out_raw)
