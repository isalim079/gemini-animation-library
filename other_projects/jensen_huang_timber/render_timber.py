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

FONT_BOLD = "/System/Library/Fonts/Supplemental/Arial Bold.ttf"
FONT_REG = "/System/Library/Fonts/HelveticaNeue.ttc"
FONT_MONO = "/System/Library/Fonts/Menlo.ttc"

def font(path, size):
    try:
        return ImageFont.truetype(path, size)
    except Exception:
        return ImageFont.truetype(FONT_BOLD, size)

F_TITLE = font(FONT_BOLD, 56)
F_SUB = font(FONT_REG, 32)
F_CAP = font(FONT_BOLD, 54)
F_CAP_HI = font(FONT_BOLD, 62)
F_MONO = font(FONT_MONO, 24)
F_SIGN = font(FONT_BOLD, 30)

INK = (26, 28, 32)
CREAM = (244, 240, 232)
SAGE = (120, 158, 107)
AMBER = (212, 163, 106)
TERRACOTTA = (200, 100, 91)
SOFT_WHITE = (238, 236, 230)

def clamp(v, a=0.0, b=1.0):
    return max(a, min(b, v))

def lerp(a, b, t):
    return a + (b - a) * t

def inv_lerp(a, b, v):
    return clamp((v - a) / (b - a))

def ease_out_back(t, s=1.25):
    x = clamp(t) - 1.0
    return 1.0 + (s + 1.0) * (x ** 3) + s * (x ** 2)

def ease_out_cubic(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 3

def get_audio(f_idx, t):
    idx = min(len(RMS_24) - 1, max(0, f_idx))
    rms = RMS_24[idx] if RMS_24 else 0.0
    bp = 0.0
    for bt in BEAT_TIMES:
        dt = t - bt
        if 0.0 <= dt < 0.45:
            bp = max(bp, math.exp(-dt * 8.0))
    return rms, bp

# Pre-generate organic watercolor/paper texture (eye-soothing!)
rng = np.random.default_rng(7)
low_res = rng.normal(0.0, 1.0, (H // 24, W // 24)).astype(np.float32)
blotch = np.array(Image.fromarray(low_res).resize((W, H), Image.Resampling.BILINEAR))
fine = rng.normal(0.0, 0.35, (H, W)).astype(np.float32)
PAPER_TEX = (blotch * 3.0 + fine * 1.2)

def make_bg(sky_top, sky_bot, ground_col, horizon_y=1240):
    arr = np.zeros((H, W, 3), dtype=np.float32)
    yy = np.arange(H, dtype=np.float32)[:, None]
    sky_t = np.clip(yy / horizon_y, 0.0, 1.0)
    for c in range(3):
        sky_grad = sky_top[c] * (1.0 - sky_t) + sky_bot[c] * sky_t
        arr[:, :, c] = np.where(yy < horizon_y, sky_grad, ground_col[c])
    arr += PAPER_TEX[:, :, None]
    arr = np.clip(arr, 0, 255).astype(np.uint8)
    img = Image.fromarray(arr, mode="RGB").convert("RGBA")
    d = ImageDraw.Draw(img)
    # Hand-drawn horizon line with gentle organic wave
    pts = []
    for x in range(0, W + 20, 20):
        hy = horizon_y + math.sin(x * 0.012) * 4.5
        pts.append((x, hy))
    d.line(pts, fill=(*INK, 220), width=4)
    return img

BG_DAY = make_bg((176, 185, 194), (146, 156, 166), (198, 202, 206), 1250)
BG_WORKSHOP = make_bg((126, 140, 154), (98, 112, 126), (148, 158, 168), 1250)
BG_TWILIGHT = make_bg((52, 62, 74), (82, 92, 104), (68, 76, 86), 1250)
BG_STORM = make_bg((36, 44, 54), (56, 66, 78), (48, 56, 66), 1250)
BG_DAWN = make_bg((62, 76, 92), (126, 144, 156), (92, 106, 118), 1250)

def draw_timber_eyes(d, cx, cy, eye_r=28, look_x=0, look_y=0, blink=0.0, lid_top=0.0, lid_bot=0.0):
    # Timber-style huge expressive eyes with thick ink outlines
    sep = eye_r * 1.65
    for side in (-1, 1):
        ex = cx + side * sep * 0.55
        ey = cy
        # White sclera
        d.ellipse([ex - eye_r, ey - eye_r, ex + eye_r, ey + eye_r], fill=CREAM, outline=INK, width=4)
        if blink < 0.85:
            # Pupil
            pr = max(4, int(eye_r * 0.22))
            px = ex + look_x * eye_r * 0.35
            py = ey + look_y * eye_r * 0.35
            d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=INK)
        # Eyelids (blink or expressive squint/sadness)
        top_cov = max(blink, lid_top)
        if top_cov > 0.02:
            h_cov = int(eye_r * 2 * clamp(top_cov))
            d.pieslice([ex - eye_r, ey - eye_r, ex + eye_r, ey + eye_r], start=180, end=360, fill=(130, 138, 146) if lid_top > 0.1 else CREAM, outline=INK, width=3)
            if top_cov > 0.35:
                ly = ey - eye_r + h_cov
                d.line([(ex - eye_r, ly), (ex + eye_r, ly)], fill=INK, width=4)
        if lid_bot > 0.02:
            d.pieslice([ex - eye_r, ey - eye_r, ex + eye_r, ey + eye_r], start=0, end=180, fill=(130, 138, 146), outline=INK, width=3)

def draw_jensen(img, cx, cy, scale=1.0, look_x=0, look_y=0, blink=0.0, mood="neutral", bob=0.0, has_jacket=True, wave_arm=0.0):
    d = ImageDraw.Draw(img)
    cy = cy + bob
    s = scale

    # Stick legs (Timber style)
    for side in (-1, 1):
        lx = cx + side * 24 * s
        d.line([(lx, cy + 95 * s), (lx + side * 4 * s, cy + 165 * s)], fill=INK, width=int(6 * s))
        d.line([(lx + side * 4 * s, cy + 165 * s), (lx + side * 18 * s, cy + 165 * s)], fill=INK, width=int(6 * s))

    # Torso (Rounded leather jacket or sweater)
    torso_col = (46, 52, 60) if has_jacket else (106, 114, 124)
    d.rounded_rectangle([cx - 68 * s, cy - 35 * s, cx + 68 * s, cy + 102 * s], radius=int(28 * s), fill=torso_col, outline=INK, width=int(5 * s))
    if has_jacket:
        # Zipper & collar
        d.line([(cx, cy - 35 * s), (cx, cy + 102 * s)], fill=AMBER, width=int(4 * s))
        d.polygon([(cx - 32 * s, cy - 35 * s), (cx, cy - 8 * s), (cx - 42 * s, cy + 4 * s)], fill=(62, 68, 78), outline=INK)
        d.polygon([(cx + 32 * s, cy - 35 * s), (cx, cy - 8 * s), (cx + 42 * s, cy + 4 * s)], fill=(62, 68, 78), outline=INK)

    # Stick arms
    # Left arm
    d.line([(cx - 66 * s, cy + 10 * s), (cx - 98 * s, cy + 65 * s)], fill=INK, width=int(6 * s))
    # Right arm (can wave)
    wy = cy + (65 - wave_arm * 85) * s
    wx = cx + (98 + wave_arm * 15) * s
    d.line([(cx + 66 * s, cy + 10 * s), (wx, wy)], fill=INK, width=int(6 * s))

    # Head
    hr = 58 * s
    hy = cy - 86 * s
    d.ellipse([cx - hr, hy - hr, cx + hr, hy + hr], fill=(224, 198, 172), outline=INK, width=int(5 * s))
    # Silver hair sweep
    d.arc([cx - hr, hy - hr - 8 * s, cx + hr, hy + hr * 0.4], start=190, end=350, fill=(195, 200, 206), width=int(18 * s))
    d.arc([cx - hr, hy - hr - 8 * s, cx + hr, hy + hr * 0.4], start=190, end=350, fill=INK, width=int(4 * s))

    # Timber big eyes + glasses
    lid_t = 0.45 if mood == "sad" else (0.25 if mood == "proud" else 0.0)
    draw_timber_eyes(d, cx, hy - 2 * s, eye_r=25 * s, look_x=look_x, look_y=look_y, blink=blink, lid_top=lid_t)

    # Mouth
    my = hy + 34 * s
    if mood == "happy" or mood == "proud":
        d.arc([cx - 16 * s, my - 10 * s, cx + 16 * s, my + 12 * s], start=10, end=170, fill=INK, width=int(4 * s))
    elif mood == "sad":
        d.arc([cx - 16 * s, my, cx + 16 * s, my + 18 * s], start=190, end=350, fill=INK, width=int(4 * s))
    elif mood == "shocked":
        d.ellipse([cx - 10 * s, my - 6 * s, cx + 10 * s, my + 10 * s], fill=INK)
    else:
        d.line([(cx - 12 * s, my + 4 * s), (cx + 12 * s, my + 4 * s)], fill=INK, width=int(4 * s))

def draw_gpu_buddy(img, cx, cy, scale=1.0, look_x=0, look_y=0, blink=0.0, bob=0.0, glowing=True):
    d = ImageDraw.Draw(img)
    cy = cy + bob
    s = scale
    # Stick legs
    for side in (-1, 1):
        lx = cx + side * 20 * s
        d.line([(lx, cy + 48 * s), (lx, cy + 92 * s)], fill=INK, width=int(5 * s))
        d.line([(lx, cy + 92 * s), (lx + side * 12 * s, cy + 92 * s)], fill=INK, width=int(5 * s))
    # Pins
    for i in range(-2, 3):
        off = i * 16 * s
        d.line([(cx + off, cy - 58 * s), (cx + off, cy - 46 * s)], fill=AMBER, width=int(4 * s))
        d.line([(cx - 58 * s, cy + off), (cx - 46 * s, cy + off)], fill=AMBER, width=int(4 * s))
        d.line([(cx + 46 * s, cy + off), (cx + 58 * s, cy + off)], fill=AMBER, width=int(4 * s))
    # Chip body
    col = SAGE if glowing else (130, 138, 132)
    d.rounded_rectangle([cx - 48 * s, cy - 48 * s, cx + 48 * s, cy + 48 * s], radius=int(14 * s), fill=col, outline=INK, width=int(5 * s))
    draw_timber_eyes(d, cx, cy - 6 * s, eye_r=21 * s, look_x=look_x, look_y=look_y, blink=blink)

with open(os.path.join(HERE, "word_timings.json")) as f:
    WORDS = json.load(f)

# Group words into 3-word kinetic chunks per scene
CHUNKS = []
i = 0
while i < len(WORDS):
    sc = WORDS[i]["scene"]
    grp = []
    while i < len(WORDS) and WORDS[i]["scene"] == sc and len(grp) < 3:
        grp.append(WORDS[i])
        i += 1
    CHUNKS.append({
        "scene": sc,
        "t0": grp[0]["t0"],
        "t1": grp[-1]["t1"] + 0.35,
        "words": grp,
    })

def draw_animated_caption(img, t, rms):
    active = None
    for ch in CHUNKS:
        if ch["t0"] <= t <= ch["t1"]:
            active = ch
            break
    if not active:
        return

    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    words = active["words"]
    fade = min(inv_lerp(active["t0"], active["t0"] + 0.12, t), 1.0 - inv_lerp(active["t1"] - 0.18, active["t1"], t))

    # Measure each word width cleanly
    gap = 22
    widths = []
    for w_obj in words:
        is_cur = (w_obj["t0"] <= t <= w_obj["t1"])
        fnt = F_CAP_HI if is_cur else F_CAP
        widths.append(od.textbbox((0, 0), w_obj["word"], font=fnt)[2])

    total_w = sum(widths) + gap * (len(words) - 1)
    x_cursor = (W - total_w) / 2.0
    base_y = 1480

    for wi, w_obj in enumerate(words):
        w_txt = w_obj["word"]
        is_cur = (w_obj["t0"] <= t <= w_obj["t1"])
        is_past = (t > w_obj["t1"])
        fnt = F_CAP_HI if is_cur else F_CAP
        ww = widths[wi]
        cx_w = x_cursor + ww / 2.0

        # Non-focused words stay still on baseline; only the focused word pops once (no loop)
        pop = ease_out_back(inv_lerp(w_obj["t0"], w_obj["t0"] + 0.14, t)) if is_cur else 0.0
        cy_w = base_y - pop * (10.0 + 12.0 * rms)

        if is_cur:
            # Soft floating highlight pill behind active word
            pad_x, pad_y = 20, 14
            pill_col = TERRACOTTA if active["scene"] == 4 else (SAGE if active["scene"] in (1, 2, 5) else AMBER)
            od.rounded_rectangle(
                [cx_w - ww / 2 - pad_x, cy_w - 38 - pad_y, cx_w + ww / 2 + pad_x, cy_w + 38 + pad_y],
                radius=22,
                fill=(*pill_col, int(235 * fade)),
                outline=(*INK, int(220 * fade)),
                width=4,
            )
            txt_col = (*INK, int(255 * fade)) if active["scene"] == 3 else (*CREAM, int(255 * fade))
            od.text((cx_w, cy_w), w_txt, font=fnt, fill=txt_col, anchor="mm")
        else:
            # Clean floating word with crisp dark outline & drop shadow
            txt_col = (*CREAM, int(255 * fade)) if is_past else (225, 228, 232, int(215 * fade))
            od.text((cx_w + 3, cy_w + 4), w_txt, font=fnt, fill=(16, 20, 26, int(190 * fade)), anchor="mm")
            od.text((cx_w, cy_w), w_txt, font=fnt, fill=txt_col, stroke_width=4, stroke_fill=(*INK, int(240 * fade)), anchor="mm")

        x_cursor += ww + gap

    img.alpha_composite(ov)

def draw_top_tag(img, text, accent, alpha=1.0):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    od = ImageDraw.Draw(ov)
    tw = od.textbbox((0, 0), text, font=F_MONO)[2]
    pw = tw + 48
    od.rounded_rectangle([84, 210, 84 + pw, 258], radius=24, fill=(26, 32, 40, int(210 * alpha)), outline=(*accent, int(220 * alpha)), width=2)
    od.ellipse([100, 229, 110, 239], fill=(*accent, int(255 * alpha)))
    od.text((120, 234), text, font=F_MONO, fill=(*CREAM, int(255 * alpha)), anchor="lm")
    img.alpha_composite(ov)

def render_frame(f_idx):
    t = f_idx / FPS
    rms, bp = get_audio(f_idx, t)
    # Periodic Timber-style blink every ~3.2s
    blink_cycle = (t % 3.2)
    blink = 1.0 if (3.02 <= blink_cycle <= 3.16) else 0.0
    bob = math.sin(t * 4.2) * 4.0 + bp * 5.0

    # SCENE 1: 0.0 - 7.5s (1993 Denny's Booth)
    if t < 7.5:
        img = BG_DAY.copy()
        draw_top_tag(img, "1993 · DENNY'S BOOTH", SAGE)
        d = ImageDraw.Draw(img)
        d.text((W // 2, 340), "WHERE NVIDIA BEGAN", font=F_TITLE, fill=INK, anchor="mm")

        # Diner booth table + coffee mug
        d.rounded_rectangle([140, 1080, 940, 1135], radius=16, fill=(176, 134, 96), outline=INK, width=5)
        d.line([(240, 1135), (240, 1250)], fill=INK, width=8)
        d.line([(840, 1135), (840, 1250)], fill=INK, width=8)
        # Mug + steam
        d.rounded_rectangle([720, 1005, 790, 1080], radius=10, fill=CREAM, outline=INK, width=4)
        for s_i in range(3):
            sy = 985 - ((t * 45 + s_i * 22) % 65)
            sx = 755 + math.sin(t * 3 + s_i) * 8
            d.ellipse([sx - 6, sy - 6, sx + 6, sy + 6], fill=(235, 238, 240, 160))

        look = math.sin(t * 1.4) * 0.6
        draw_jensen(img, 380, 980, scale=1.35, look_x=look, blink=blink, mood="neutral", bob=bob, wave_arm=0.2 if t > 3 else 0)
        draw_gpu_buddy(img, 600, 1020, scale=1.1, look_x=-look, blink=blink, bob=-bob * 0.6, glowing=False)

    # SCENE 2: 7.5 - 15.5s (30 Days -> First GPU 1999)
    elif t < 15.5:
        st = t - 7.5
        img = BG_WORKSHOP.copy()
        draw_top_tag(img, "1999 · THE FIRST GPU", SAGE)
        d = ImageDraw.Draw(img)
        d.text((W // 2, 340), "30 DAYS TO SURVIVE", font=F_TITLE, fill=CREAM, anchor="mm")

        # Gentle sage growth curve in background
        prog = ease_out_cubic(inv_lerp(2.2, 6.5, st))
        pts = [(120 + (i / 30.0) * 840 * prog, 1180 - ((i / 30.0 * prog) ** 2.3) * 460) for i in range(31)]
        if len(pts) >= 2:
            d.line(pts, fill=SAGE, width=10)

        shake = math.sin(t * 35) * 4 if st < 2.2 else 0
        glowing = st >= 2.2
        draw_jensen(img, 360, 1010, scale=1.35, look_x=0.4, blink=blink, mood="happy" if glowing else "shocked", bob=bob, wave_arm=0.6 if glowing else 0)
        draw_gpu_buddy(img, 690 + shake, 1040, scale=1.35 if glowing else 1.0, look_x=-0.3, blink=blink, bob=bob, glowing=glowing)

    # SCENE 3: 15.5 - 23.0s (The Leather Jacket - $960K)
    elif t < 23.0:
        st = t - 15.5
        img = BG_TWILIGHT.copy()
        draw_top_tag(img, "33 YEARS · THE ICON", AMBER)
        d = ImageDraw.Draw(img)
        d.text((W // 2, 340), "THE LEATHER JACKET", font=F_TITLE, fill=CREAM, anchor="mm")

        # Soft warm spotlight
        spot = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        sd = ImageDraw.Draw(spot)
        sd.polygon([(W // 2 - 60, 420), (W // 2 + 60, 420), (W // 2 + 340, 1250), (W // 2 - 340, 1250)], fill=(212, 163, 106, 38))
        spot = spot.filter(ImageFilter.GaussianBlur(18))
        img.alpha_composite(spot)

        draw_jensen(img, 420, 1010, scale=1.55, look_x=0.2, blink=blink, mood="proud", bob=bob * 0.7, wave_arm=0.35)

        # Auction sign card
        pop = ease_out_back(inv_lerp(1.4, 2.2, st))
        if pop > 0.05:
            d = ImageDraw.Draw(img)
            cx_card, cy_card = 760, 760
            cw, ch = int(320 * pop), int(190 * pop)
            d.rounded_rectangle([cx_card - cw // 2, cy_card - ch // 2, cx_card + cw // 2, cy_card + ch // 2], radius=22, fill=CREAM, outline=INK, width=5)
            if pop > 0.7:
                d.text((cx_card, cy_card - 28), "$960,000", font=F_TITLE, fill=INK, anchor="mm")
                d.text((cx_card, cy_card + 32), "Sotheby's 2026", font=F_SIGN, fill=(90, 96, 104), anchor="mm")

    # SCENE 4: 23.0 - 32.5s (Nov 2026 Resignation - Muted Terracotta)
    elif t < 32.5:
        st = t - 23.0
        img = BG_STORM.copy()
        draw_top_tag(img, "NOV 2026 · THE EXIT", TERRACOTTA)
        d = ImageDraw.Draw(img)
        d.text((W // 2, 340), "4 DAYS THAT CHANGED ALL", font=F_TITLE, fill=CREAM, anchor="mm")

        # Gentle snow/rain motes (Timber style)
        for i in range(28):
            mx = (i * 173 + t * 25) % W
            my = (i * 211 + t * 95) % 1250
            d.ellipse([mx - 4, my - 4, mx + 4, my + 4], fill=(220, 226, 232, 130))

        # Memo card sliding in
        memo_y = lerp(460, 620, ease_out_cubic(inv_lerp(0.5, 1.5, st)))
        d.rounded_rectangle([180, memo_y, 900, memo_y + 180], radius=20, fill=CREAM, outline=INK, width=5)
        d.text((540, memo_y + 62), "NOV 8 -> NOV 12, 2026", font=F_SIGN, fill=TERRACOTTA, anchor="mm")
        d.text((540, memo_y + 118), "Board Investigation · CEO Resigns (-$600B+)", font=F_SUB, fill=INK, anchor="mm")

        draw_jensen(img, 540, 1020, scale=1.4, look_x=-0.2, look_y=0.3, blink=blink, mood="sad", bob=bob * 0.4, has_jacket=(st < 4.5))

    # SCENE 5: 32.5 - 40.0s (Dawn - What's Next?)
    else:
        st = t - 32.5
        img = BG_DAWN.copy()
        draw_top_tag(img, "NEW ERA · NVIDIA", SAGE)
        d = ImageDraw.Draw(img)
        d.text((W // 2, 340), "WHAT COMES NEXT?", font=F_TITLE, fill=CREAM, anchor="mm")

        # Signpost: Colette Kress · Interim CEO
        d.line([(680, 920), (680, 1250)], fill=INK, width=10)
        d.rounded_rectangle([480, 810, 880, 930], radius=16, fill=CREAM, outline=INK, width=5)
        d.text((680, 852), "COLETTE KRESS", font=F_SIGN, fill=INK, anchor="mm")
        d.text((680, 894), "INTERIM CEO", font=F_MONO, fill=SAGE, anchor="mm")

        draw_gpu_buddy(img, 360, 1110, scale=1.35, look_x=0.35, look_y=-0.15, blink=blink, bob=bob, glowing=True)

    # Animated word-by-word wave captions synced to librosa vocal RMS
    draw_animated_caption(img, t, rms)
    return img.convert("RGB")

os.makedirs(os.path.join(HERE, "out"), exist_ok=True)
out_raw = os.path.join(HERE, "out", "video.mp4")

cmd = [
    "ffmpeg", "-y", "-loglevel", "error",
    "-f", "rawvideo", "-vcodec", "rawvideo",
    "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS),
    "-i", "-",
    "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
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
