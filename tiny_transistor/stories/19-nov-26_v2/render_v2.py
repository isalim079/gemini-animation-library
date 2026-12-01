"""Offline 2D flat-vector cel-shaded renderer for The Tiny Transistor V2 (1080x1920, 24fps, 38.0s)."""
import math
import subprocess
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "out"
OUT.mkdir(exist_ok=True)
W, H = 1080, 1920
FPS = 24
DUR = 38.0
FRAMES = round(DUR * FPS)  # 912 frames

# Palette matching T1 Character Design Sheet & Motherboard world
BG_DARK = (12, 18, 34)
PCB_BLUE = (22, 38, 68)
PCB_GRID = (30, 52, 90)
TRACE_COPPER = (212, 148, 74)
TRACE_CYAN = (56, 210, 235)
CAP_BODY = (38, 52, 82)
CAP_TOP = (165, 178, 196)
T1_BODY = (45, 49, 57)      # #2D3139
T1_METAL = (200, 204, 210)  # #C8CCD2
T1_YELLOW = (255, 196, 0)   # #FFC400
INK = (15, 18, 24)
WHITE = (255, 255, 255)
GOLD = (255, 210, 90)

try:
    FONT_T1 = ImageFont.truetype("/System/Library/Fonts/Helvetica.ttc", 28)
except Exception:
    FONT_T1 = ImageFont.load_default()


def clamp(v, lo=0.0, hi=1.0):
    return max(lo, min(hi, v))


def lerp(a, b, t):
    return a + (b - a) * clamp(t)


def ease_out(t):
    t = clamp(t)
    return 1.0 - (1.0 - t) ** 3


def ease_in_out(t):
    t = clamp(t)
    return 3 * t * t - 2 * t * t * t


def draw_t1(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    scale: float = 1.0,
    rot_deg: float = 0.0,
    squash_x: float = 1.0,
    squash_y: float = 1.0,
    expr: str = "neutral",
    arm_l: float = -25.0,
    arm_r: float = 25.0,
    leg_l: float = 0.0,
    leg_r: float = 0.0,
    rub_back: bool = False,
    rear_view: bool = False,
    look_x: float = 0.0,
    look_y: float = 0.0,
    smile_amt: float = 0.0,
):
    """Draw T1 character onto an RGBA layer and composite, supporting rotation & squash."""
    layer_sz = int(380 * max(1.0, scale))
    img = Image.new("RGBA", (layer_sz, layer_sz), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    mx, my = layer_sz / 2, layer_sz / 2
    s = scale
    bw, bh = 104 * s * squash_x, 108 * s * squash_y
    lw = max(2, int(4 * s))

    # Top silver mounting tab (#C8CCD2)
    tab_w, tab_h = 72 * s * squash_x, 42 * s * squash_y
    tab_y0 = my - bh / 2 - tab_h + 6 * s
    d.rounded_rectangle(
        [mx - tab_w / 2, tab_y0, mx + tab_w / 2, my - bh / 2 + 10 * s],
        radius=int(10 * s),
        fill=T1_METAL,
        outline=INK,
        width=lw,
    )
    hole_r = 12 * s * squash_x
    d.ellipse(
        [mx - hole_r, tab_y0 + tab_h * 0.45 - hole_r, mx + hole_r, tab_y0 + tab_h * 0.45 + hole_r],
        fill=BG_DARK,
        outline=INK,
        width=max(1, int(3 * s)),
    )

    # Legs + Yellow Boots (#FFC400)
    for side, ang in [(-1, leg_l), (1, leg_r)]:
        lx0 = mx + side * 24 * s * squash_x
        ly0 = my + bh / 2 - 4 * s
        rad = math.radians(ang)
        lx1 = lx0 + math.sin(rad) * 38 * s
        ly1 = ly0 + math.cos(rad) * 38 * s
        d.line([(lx0, ly0), (lx1, ly1)], fill=INK, width=max(3, int(14 * s)))
        d.line([(lx0, ly0), (lx1, ly1)], fill=T1_METAL, width=max(2, int(8 * s)))
        # Boot
        bx = lx1 + side * 6 * s
        by = ly1 + 6 * s
        d.rounded_rectangle(
            [bx - 16 * s, by - 11 * s, bx + 16 * s, by + 11 * s],
            radius=int(8 * s),
            fill=T1_YELLOW,
            outline=INK,
            width=lw,
        )

    # Arms + Yellow Gloves (#FFC400)
    if rub_back:
        for side in [-1, 1]:
            ax0 = mx + side * (bw / 2 - 4 * s)
            ay0 = my - 4 * s
            ax1 = mx + side * 20 * s
            ay1 = my + bh / 2 - 6 * s
            d.line([(ax0, ay0), (ax1, ay1)], fill=INK, width=max(3, int(13 * s)))
            d.line([(ax0, ay0), (ax1, ay1)], fill=T1_METAL, width=max(2, int(7 * s)))
            d.ellipse([ax1 - 13 * s, ay1 - 13 * s, ax1 + 13 * s, ay1 + 13 * s], fill=T1_YELLOW, outline=INK, width=lw)
    else:
        for side, ang in [(-1, arm_l), (1, arm_r)]:
            ax0 = mx + side * (bw / 2 - 2 * s)
            ay0 = my - 8 * s
            rad = math.radians(ang)
            ax1 = ax0 + side * math.cos(rad) * 42 * s
            ay1 = ay0 - math.sin(rad) * 42 * s
            d.line([(ax0, ay0), (ax1, ay1)], fill=INK, width=max(3, int(13 * s)))
            d.line([(ax0, ay0), (ax1, ay1)], fill=T1_METAL, width=max(2, int(7 * s)))
            d.ellipse([ax1 - 14 * s, ay1 - 14 * s, ax1 + 14 * s, ay1 + 14 * s], fill=T1_YELLOW, outline=INK, width=lw)

    # Main charcoal body (#2D3139)
    d.rounded_rectangle(
        [mx - bw / 2, my - bh / 2, mx + bw / 2, my + bh / 2],
        radius=int(14 * s),
        fill=T1_BODY,
        outline=INK,
        width=lw,
    )

    # "T1" label
    label_y = my + bh * 0.25 if not rear_view else my - 8 * s
    d.text((mx - 15 * s, label_y - 10 * s), "T1", fill=(235, 240, 248) if not rear_view else (120, 128, 140), font=FONT_T1)

    if not rear_view:
        # Eyes
        ex_off = 22 * s * squash_x
        ey = my - 14 * s * squash_y
        if expr == "pain":
            # Squeezed shut >< eyes
            for side in [-1, 1]:
                cx_e = mx + side * ex_off
                d.line([(cx_e - 11 * s, ey - 7 * s), (cx_e + 5 * s * (-side), ey), (cx_e - 11 * s, ey + 7 * s)], fill=WHITE, width=max(2, int(4 * s)))
        elif expr == "joy":
            # Happy ^ ^ eyes
            for side in [-1, 1]:
                cx_e = mx + side * ex_off
                d.arc([cx_e - 14 * s, ey - 10 * s, cx_e + 14 * s, ey + 14 * s], 190, 350, fill=WHITE, width=max(2, int(5 * s)))
        else:
            er = (16.5 if expr in ("panic", "shock") else 13.5) * s
            pr = (3.5 if expr == "shock" else 5.5) * s
            for side in [-1, 1]:
                cx_e = mx + side * ex_off
                d.ellipse([cx_e - er, ey - er, cx_e + er, ey + er], fill=WHITE, outline=INK, width=max(1, int(2 * s)))
                if expr == "narrow":
                    d.rectangle([cx_e - er, ey - er, cx_e + er, ey - er * 0.35], fill=T1_BODY)
                px = cx_e + look_x * 6 * s
                py = ey + look_y * 6 * s
                d.ellipse([px - pr, py - pr, px + pr, py + pr], fill=INK)
                # Eyebrows
                if expr in ("panic", "shock"):
                    d.arc([cx_e - er, ey - er * 1.6, cx_e + er, ey - er * 0.7], 200, 340, fill=INK, width=max(2, int(3 * s)))
                elif expr == "narrow":
                    d.line([(cx_e - er, ey - er * 0.45), (cx_e + er, ey - er * 0.45)], fill=INK, width=max(2, int(4 * s)))

        # Mouth
        my_m = my + 12 * s * squash_y
        if expr in ("panic", "pain", "shock"):
            mw = 20 * s
            mh = 18 * s if expr != "pain" else 22 * s
            d.ellipse([mx - mw, my_m - mh * 0.5, mx + mw, my_m + mh], fill=(35, 12, 18), outline=WHITE, width=max(1, int(2 * s)))
            d.ellipse([mx - mw * 0.6, my_m + mh * 0.25, mx + mw * 0.6, my_m + mh * 0.85], fill=(220, 95, 110))
        elif expr == "amazed":
            d.ellipse([mx - 11 * s, my_m - 7 * s, mx + 11 * s, my_m + 11 * s], fill=(35, 12, 18), outline=WHITE, width=max(1, int(2 * s)))
        elif expr == "joy" or smile_amt > 0.6:
            d.chord([mx - 24 * s, my_m - 10 * s, mx + 24 * s, my_m + 20 * s], 0, 180, fill=WHITE, outline=INK, width=max(1, int(2 * s)))
        elif smile_amt > 0.05:
            # Subtle crooked smirk -> growing smile
            w_m = 16 * s * (0.5 + 0.5 * smile_amt)
            d.arc([mx - w_m, my_m - 8 * s, mx + w_m, my_m + 10 * s * smile_amt + 2 * s], 15, 165, fill=WHITE, width=max(2, int(3.5 * s)))
        else:
            d.line([(mx - 10 * s, my_m + 2 * s), (mx + 10 * s, my_m + 2 * s)], fill=WHITE, width=max(2, int(3 * s)))

    if abs(rot_deg) > 0.1:
        img = img.rotate(rot_deg, resample=Image.BICUBIC)
    return img


def draw_motherboard_bg(draw: ImageDraw.ImageDraw, pan_x=0.0, pan_y=0.0, zoom=1.0, orbit=0.0, leds_on=True, t=0.0):
    draw.rectangle([0, 0, W, H], fill=BG_DARK)
    # Perspective circuit board plane
    horizon = int(H * 0.34)
    draw.rectangle([0, horizon, W, H], fill=PCB_BLUE)
    # Copper & cyan traces
    for i in range(-6, 14):
        x0 = (i * 130 + pan_x) % (W + 300) - 150
        col = TRACE_CYAN if i % 3 == 0 else TRACE_COPPER
        draw.line([(x0, horizon), (W / 2 + (x0 - W / 2) * 1.9, H)], fill=col, width=4)
    for j in range(1, 9):
        yy = horizon + int((H - horizon) * (j / 9.0) ** 1.4)
        draw.line([(0, yy), (W, yy)], fill=PCB_GRID, width=3)

    # Towering capacitors & chips
    pillars = [(-260, 140, 420), (-90, 95, 310), (140, 110, 350), (320, 150, 460), (500, 100, 290)]
    for idx, (bx, pw, ph) in enumerate(pillars):
        px = (W / 2 + bx + math.sin(orbit + idx) * 260) - pw / 2
        py = horizon - ph + 160
        draw.rounded_rectangle([px, py, px + pw, py + ph], radius=18, fill=CAP_BODY, outline=INK, width=5)
        draw.ellipse([px + 6, py - 12, px + pw - 6, py + 22], fill=CAP_TOP, outline=INK, width=4)
        if leds_on:
            blink = (math.sin(t * 5 + idx * 1.7) > 0)
            led_col = (60, 255, 160) if idx % 2 == 0 else (255, 80, 90)
            if not blink:
                led_col = (40, 60, 70)
            draw.ellipse([px + pw * 0.4, py + ph * 0.25, px + pw * 0.4 + 14, py + ph * 0.25 + 14], fill=led_col)


def draw_processor_world(draw: ImageDraw.ImageDraw, t: float, crowd_jump: bool = False, zoom_out: float = 0.0):
    draw.rectangle([0, 0, W, H], fill=(14, 24, 44))
    # Glowing processor canyon sky & horizon
    for k in range(8):
        col = (20 + k * 6, 48 + k * 14, 82 + k * 14)
        draw.rectangle([0, k * 110, W, (k + 1) * 110], fill=col)
    draw.rectangle([0, 820, W, H], fill=(18, 30, 54))
    # Perspective glowing traces
    for i in range(-8, 9):
        x_top = W / 2 + i * 28
        x_bot = W / 2 + i * 155
        draw.line([(x_top, 820), (x_bot, H)], fill=TRACE_CYAN if i % 2 == 0 else GOLD, width=3)

    # Millions of tiny background transistors
    rows = 12
    for r in range(rows):
        depth = (r + 1) / rows
        yy = int(840 + depth * 700)
        cols = 7 + r * 2
        sz = max(6, int(10 + depth * 28))
        for c in range(cols):
            xx = int(W * (c + 0.5) / cols + (r % 2) * 12)
            hop = 0
            if crowd_jump:
                phase = t * 9.5 + c * 0.45 + r * 0.3
                hop = abs(math.sin(phase)) * (14 + depth * 26)
            draw.rounded_rectangle(
                [xx - sz / 2, yy - sz - hop, xx + sz / 2, yy - hop],
                radius=max(2, sz // 5),
                fill=T1_BODY,
                outline=INK,
                width=1,
            )
            draw.rectangle([xx - sz * 0.25, yy - sz * 1.25 - hop, xx + sz * 0.25, yy - sz - hop], fill=T1_METAL)


def render_frame(fi: int) -> Image.Image:
    t = fi / FPS
    img = Image.new("RGB", (W, H), (0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 37.0-38.0s: Hard cut to black + single blinking LED at 37.5s
    if t >= 37.0:
        if 37.45 <= t <= 37.88:
            draw.ellipse([W // 2 - 14, H // 2 - 14, W // 2 + 14, H // 2 + 14], fill=(60, 255, 170))
        return img

    # 0.00-0.25s: Black -> monitor click glow
    if t < 0.25:
        return img
    if t < 0.75:
        p = ease_out((t - 0.25) / 0.50)
        mw, mh = int(lerp(420, W * 1.15, p)), int(lerp(280, H * 1.15, p))
        draw.rectangle([0, 0, W, H], fill=(8, 10, 16))
        draw.rounded_rectangle(
            [W // 2 - mw // 2, H // 2 - mh // 2, W // 2 + mw // 2, H // 2 + mh // 2],
            radius=24,
            fill=(40, 140, 220),
            outline=(180, 210, 240),
            width=10,
        )
        return img

    # 0.75-3.00s: Scene 1 (The Fall) & Scene 2 (SPLAT)
    if t < 3.00:
        draw_motherboard_bg(draw, t=t)
        if t < 2.20:
            p = (t - 0.75) / 1.45
            ty = lerp(-120, 1240, p * p)
            rot = (t - 0.75) * 540
            spr = draw_t1(draw, W / 2, ty, scale=1.35, rot_deg=rot, expr="panic", arm_l=45 * math.sin(t * 18), arm_r=-45 * math.sin(t * 18))
            img.paste(spr, (W // 2 - spr.width // 2, int(ty) - spr.height // 2), spr)
        elif t < 2.55:
            # SPLAT impact + bounce
            p = (t - 2.20) / 0.35
            bounce_y = 1240 - abs(math.sin(p * math.pi)) * 75
            sx, sy = (1.45, 0.55) if p < 0.3 else (1.05, 0.95)
            spr = draw_t1(draw, W / 2, bounce_y, scale=1.45, squash_x=sx, squash_y=sy, expr="pain")
            img.paste(spr, (W // 2 - spr.width // 2, int(bounce_y) - spr.height // 2), spr)
        else:
            spr = draw_t1(draw, W / 2, 1240, scale=1.45, squash_x=1.25, squash_y=0.72, expr="pain")
            img.paste(spr, (W // 2 - spr.width // 2, 1240 - spr.height // 2), spr)
        return img

    # 3.00-7.00s: Scene 3 ("OUCH")
    if t < 7.00:
        draw_motherboard_bg(draw, t=t)
        lean = math.sin((t - 3.0) * 9.0) * 14 if t < 5.8 else 0.0
        expr = "pain" if t < 5.8 else "narrow"
        spr = draw_t1(draw, W / 2, 1240, scale=1.55, rot_deg=lean, expr=expr, rub_back=(t < 5.8))
        img.paste(spr, (W // 2 - spr.width // 2, 1240 - spr.height // 2), spr)
        return img

    # 7.00-12.00s: Scene 4 ("Where Am I?" 360 orbit)
    if t < 12.00:
        p = (t - 7.00) / 5.0
        orbit = p * math.pi * 2.0
        draw_motherboard_bg(draw, orbit=orbit, t=t)
        sc = lerp(1.55, 1.05, ease_out(p))
        look = math.sin(p * math.pi * 3.0)
        spr = draw_t1(draw, W / 2, 1260, scale=sc, expr="amazed", look_x=look)
        img.paste(spr, (W // 2 - spr.width // 2, 1260 - spr.height // 2), spr)
        return img

    # 12.00-16.00s: Scene 5 (Something Falls -> TASH!)
    if t < 16.00:
        shake_y = int(math.sin(t * 50) * 18) if 13.60 <= t <= 14.10 else 0
        draw_motherboard_bg(draw, pan_y=shake_y, t=t)
        # Giant smartphone falling
        if t >= 12.50:
            fp = clamp((t - 12.50) / 1.10)
            py = lerp(-900, 320, fp * fp)
            draw.rounded_rectangle([240, py + shake_y, 840, py + 940 + shake_y], radius=52, fill=(24, 28, 36), outline=(120, 130, 150), width=10)
            draw.rounded_rectangle([265, py + 25 + shake_y, 815, py + 915 + shake_y], radius=38, fill=(10, 14, 22))
        t1_x = W / 2 + (85 if t >= 13.60 else 0)
        t1_y = 1360 + (30 if 13.60 <= t <= 13.9 else 0)
        spr = draw_t1(draw, t1_x, t1_y, scale=1.15, expr="panic", look_y=-0.6)
        img.paste(spr, (int(t1_x) - spr.width // 2, int(t1_y) - spr.height // 2), spr)
        return img

    # 16.00-20.00s: Scene 6 (Phone Splits Open)
    if t < 20.00:
        draw_motherboard_bg(draw, t=t)
        split = ease_in_out((t - 17.75) / 1.50) * 260 if t >= 17.75 else 0.0
        # Glowing interior revealed
        if split > 5:
            draw.rectangle([W // 2 - split - 40, 340, W // 2 + split + 40, 1240], fill=(40, 185, 220))
            draw.rectangle([W // 2 - split, 380, W // 2 + split, 1200], fill=GOLD)
        # Left & right phone halves
        draw.rounded_rectangle([240 - split, 320, 540 - split, 1260], radius=44, fill=(24, 28, 36), outline=(120, 130, 150), width=8)
        draw.rounded_rectangle([540 + split, 320, 840 + split, 1260], radius=44, fill=(24, 28, 36), outline=(120, 130, 150), width=8)
        t1_y = lerp(1380, 1310, clamp((t - 16.0) / 1.1))
        spr = draw_t1(draw, W / 2 - 40, t1_y, scale=1.2, rear_view=True, arm_r=15)
        img.paste(spr, (W // 2 - 40 - spr.width // 2, int(t1_y) - spr.height // 2), spr)
        return img

    # 20.00-26.00s: Scene 7 (The Reveal)
    if t < 26.00:
        draw_processor_world(draw, t, crowd_jump=False)
        spr = draw_t1(draw, W / 2, 1360, scale=1.5, expr="shock", arm_l=-70, arm_r=-70)
        img.paste(spr, (W // 2 - spr.width // 2, 1360 - spr.height // 2), spr)
        return img

    # 26.00-30.00s: Scene 8 (The Realization - delayed crooked smile!)
    if t < 30.00:
        draw_processor_world(draw, t, crowd_jump=False)
        if t < 27.6:
            expr, look_x, look_y, smirk = "shock", math.sin((t - 26.0) * 4.0), 0.0, 0.0
        elif t < 28.8:
            expr, look_x, look_y, smirk = "narrow", 0.0, 0.6, 0.0
        else:
            expr, look_x, look_y, smirk = "narrow", 0.0, 0.0, clamp((t - 28.8) / 1.1) * 0.45
        spr = draw_t1(draw, W / 2, 1360, scale=1.65, expr=expr, look_x=look_x, look_y=look_y, smile_amt=smirk, arm_l=-70, arm_r=-70)
        img.paste(spr, (W // 2 - spr.width // 2, 1360 - spr.height // 2), spr)
        return img

    # 30.00-35.00s: Scene 9 & 10 (The Smile -> Victory Pose)
    if t < 35.00:
        crowd_on = t >= 34.0
        draw_processor_world(draw, t, crowd_jump=crowd_on)
        smile_p = clamp((t - 30.0) / 2.2)
        if t < 33.4:
            arm_l, arm_r = -40, -40  # hands on waist / proud stance
            expr = "neutral"
            jump_y = 0.0
        else:
            arm_l, arm_r = 62, 62  # both arms thrown in air!
            expr = "joy"
            jump_y = abs(math.sin((t - 33.4) * 10.0)) * 38.0
        spr = draw_t1(draw, W / 2, 1350 - jump_y, scale=1.7, expr=expr, smile_amt=0.45 + 0.55 * smile_p, arm_l=arm_l, arm_r=arm_r)
        img.paste(spr, (W // 2 - spr.width // 2, int(1350 - jump_y) - spr.height // 2), spr)
        return img

    # 35.00-37.00s: Scene 11 (Final Celebration Pullback)
    p = (t - 35.0) / 2.0
    draw_processor_world(draw, t, crowd_jump=True, zoom_out=p)
    sc = lerp(1.65, 0.95, ease_in_out(p))
    jump_y = abs(math.sin(t * 11.0)) * 34.0
    spr = draw_t1(draw, W / 2, 1320 - jump_y, scale=sc, expr="joy", smile_amt=1.0, arm_l=65, arm_r=65)
    img.paste(spr, (W // 2 - spr.width // 2, int(1320 - jump_y) - spr.height // 2), spr)
    return img


def main():
    raw_mp4 = OUT / "video_v2_raw.mp4"
    cmd = [
        "ffmpeg", "-y", "-f", "rawvideo", "-vcodec", "rawvideo",
        "-s", f"{W}x{H}", "-pix_fmt", "rgb24", "-r", str(FPS), "-i", "-",
        "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p",
        str(raw_mp4),
    ]
    proc = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for fi in range(FRAMES):
        frame = render_frame(fi)
        proc.stdin.write(frame.tobytes())
    proc.stdin.close()
    ret = proc.wait()
    if ret != 0:
        raise RuntimeError(f"ffmpeg failed with exit code {ret}")
    print(f"Rendered {FRAMES} frames ({DUR}s) -> {raw_mp4}")


if __name__ == "__main__":
    main()
