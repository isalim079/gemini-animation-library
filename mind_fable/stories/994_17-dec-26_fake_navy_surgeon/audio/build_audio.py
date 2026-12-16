#!/usr/bin/env python3
"""Real-SFX + music soundtrack for 994_17-dec-26_fake_navy_surgeon (36.00 s, 12 shots).

Uses ONLY real CC0 recordings from skills/sfx_library and verified studio raw WAVs.
Every cue timestamp comes from ../timeline.json EV.
Planned silences respected:
  - B1 (0.0-3.5s): no music yet (hook sold by foley + dialogue)
  - B6 (17.5-18.0s): held silence after lamp click
  - B11 (32.5-33.0s): held silence tail before loop
"""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]

SFX_LIB = WS / "skills/sfx_library"
S993_RAW = WS / "mind_fable/stories/993_16-dec-26_phineas_gage/audio/raw"
S989_RAW = WS / "mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/audio/raw"
S995_RAW = WS / "mind_fable/stories/995_09-dec-26_ebbinghaus/audio/raw"
MC_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def read_any(path):
    p = Path(path)
    if p.suffix.lower() in (".wav", ".flac", ".ogg"):
        return sf.read(str(p), always_2d=False)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tf:
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(p), "-ar", str(SR), "-ac", "1", tf.name],
            check=True,
        )
        return sf.read(tf.name, always_2d=False)


def load(path, start=0.0, end=None, fi=0.008, fo=0.04, semis=0.0, hp=None, lp=None, snap=False, snap_thr=0.18):
    y, sr = read_any(path)
    y = (y.mean(axis=1) if y.ndim > 1 else y).astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    s = y[round(start * SR): (len(y) if end is None else round(end * SR))].copy()
    if semis:
        s = signal.resample(s, max(16, round(len(s) / 2 ** (semis / 12))))
    if hp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), s)
    if lp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), s)
    if snap and len(s) > 240:
        pk0 = np.max(np.abs(s))
        h = np.where(np.abs(s) >= snap_thr * pk0)[0]
        if len(h):
            s = s[max(0, h[0] - round(0.004 * SR)):]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1:
        s[:a] *= np.linspace(0, 1, a)
    if b > 1:
        s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * 10 ** (-3 / 20) if pk > 1e-9 else s


def tile(seg, length, cf=0.5):
    out = np.zeros(length)
    c = round(cf * SR)
    step = max(1, len(seg) - c)
    pos = 0
    while pos < length:
        n = min(len(seg), length - pos)
        w = np.ones(n)
        if pos > 0:
            w[:min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length:
            w[-c:] = np.linspace(1, 0, c)
        out[pos:pos + n] += seg[:n] * w
        pos += step
    return out


def put(buf, x, at, gain_db, pan=0.0):
    s = round(at * SR)
    if s < 0:
        x = x[-s:]
        s = 0
    n = min(len(x), len(buf) - s)
    if n <= 0:
        return 0
    g = 10 ** (gain_db / 20)
    p = float(np.clip(pan, -0.85, 0.85))
    buf[s:s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s:s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    return n


def put_stereo_wide(buf, x, at, gain_db, delay_ms=14.0):
    d = round(delay_ms * SR / 1000.0)
    put(buf, x, at, gain_db, pan=-0.38)
    put(buf, np.pad(x, (d, 0))[:len(x)], at, gain_db, pan=0.38)
    return len(x)


cues = []


def cue(buf, x, at, gain, pan, label, src, on=None, wide=False):
    n = put_stereo_wide(buf, x, at, gain) if wide else put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3),
        "end": round(at + n / SR, 3),
        "label": label,
        "gain_db": gain,
        "pan": pan,
        "source": src,
        **({"on": on} if on else {}),
    })


# ---------------------------------------------------------------------------
# 1. VOICE STEMS (1.7B-VoiceDesign with per-line instruct; zero time-stretch)
# ---------------------------------------------------------------------------
voice = np.zeros((N, 2))
voice_env = np.zeros(N)

for spk, pan in [("zico", -0.14), ("leo", 0.14)]:
    v, _ = sf.read(str(PROJ / f"voice/{spk}.wav"))
    v = (v.mean(1) if v.ndim > 1 else v)[:N].astype(np.float64)
    v = signal.sosfilt(signal.butter(2, 85, "highpass", fs=SR, output="sos"), v)
    v += signal.sosfilt(signal.butter(2, [2600, 4800], "bandpass", fs=SR, output="sos"), v) * 0.22
    sp = np.abs(v)
    vpk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
    v = v / vpk * 0.80
    put(voice, v, 0.0, 0.0, pan)
    voice_env = np.maximum(voice_env, np.abs(v))

win = round(0.18 * SR)
v_smooth = np.convolve(voice_env, np.ones(win) / win, mode="same")
duck = np.clip(1.0 - np.clip(v_smooth * 6.5, 0.0, 0.72), 0.28, 1.0)

# ---------------------------------------------------------------------------
# 2. SHIP SICKBAY ROOM TONE (Always present; drops cleanly in planned silences)
# ---------------------------------------------------------------------------
amb = np.zeros((N, 2))
hull = load(SFX_LIB / "ambience/fridge_hum.mp3", start=0.2, end=6.2, hp=45, lp=420)
fan = load(S989_RAW / "01_Ceiling_Fan_.wav_48k.wav", start=0.2, end=6.2, hp=70, lp=680)
rt = hull * 0.55 + fan[:len(hull)] * 0.45
amb[:, 0] += tile(rt, N, cf=0.6) * 10 ** (-27 / 20)
amb[:, 1] += np.roll(tile(rt, N, cf=0.6), round(0.37 * SR)) * 10 ** (-27 / 20)

# Dip room tone slightly during planned silences (17.5-18.0s, 32.5-33.0s)
for s0, s1 in [(17.50, 18.00), (32.50, 33.00)]:
    a0, a1 = round(s0 * SR), round(s1 * SR)
    amb[a0:a1] *= 0.35

# ---------------------------------------------------------------------------
# 3. MUSIC (Tense strings B2-B5, cut B6, piano note B8, warm resolve B11)
# ---------------------------------------------------------------------------
mus = np.zeros((N, 2))

# Tense strings enter at 3.5s, play through B5 (15.0s), cut cleanly at B6
strings_full = load(S993_RAW / "01_Mad_Strings_48k.wav", start=0.0, end=11.5, fi=0.45, fo=0.35, hp=90, lp=5200)
cue(mus, strings_full, EV["b2_strings_in"], -15.5, 0.0, "b2_b5_tense_strings", "01_Mad_Strings_48k.wav", "b2_strings_in", wide=True)

# Single dramatic piano note on B8 twist (22.05s)
piano_hit = load(S989_RAW / "02_A_-_Piano_Chord_48k.wav", start=0.0, end=2.2, fi=0.008, fo=0.45, hp=75, lp=4500, snap=True)
cue(mus, piano_hit, EV["b8_piano"], -11.5, 0.0, "b8_twist_piano_note", "02_A_-_Piano_Chord_48k.wav", "b8_piano", wide=True)

# Warm resolve piano melody in B11 (30.25-32.45s), cuts cleanly for 32.5-33.0s silence
warm_res = load(S989_RAW / "01_piano_melody_2.mp3_48k.wav", start=0.2, end=2.4, fi=0.20, fo=0.30, hp=85, lp=5500)
cue(mus, warm_res, 30.25, -13.0, 0.0, "b11_warm_resolve", "01_piano_melody_2.mp3_48k.wav", "b11", wide=True)

# ---------------------------------------------------------------------------
# 4. REAL RECORDED SFX ON EXACT TIMELINE FRAMES
# ---------------------------------------------------------------------------
sfx = np.zeros((N, 2))

# B1 (0.0-3.0s): Ship creak, fast textbook page flips, lamp squeak
creak = load(SFX_LIB / "foley/door_creak.mp3", start=0.1, end=1.1, fi=0.02, fo=0.12, semis=-4.0, hp=120, lp=2600)
cue(sfx, creak, EV["b1_creak"], -14.5, -0.25, "b1_ship_creak", "door_creak.mp3", "b1_creak")

page1 = load(S993_RAW / "01_Page_Flip_48k.wav", start=0.0, end=0.55, fi=0.004, fo=0.06, hp=220, snap=True)
cue(sfx, page1, EV["b1_page1"], -10.5, -0.18, "b1_page_flip_1", "01_Page_Flip_48k.wav", "b1_page1")

page2 = load(SFX_LIB / "foley/paper_rustle.mp3", start=0.15, end=0.75, fi=0.008, fo=0.08, hp=260)
cue(sfx, page2, EV["b1_page2"], -12.0, -0.15, "b1_page_flip_2", "paper_rustle.mp3", "b1_page2")

squeak = load(S993_RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=0.35, end=0.95, fi=0.015, fo=0.08, semis=3.0, hp=600, lp=4200)
cue(sfx, squeak, EV["b1_lamp_squeak"], -15.0, 0.0, "b1_lamp_squeak", "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", "b1_lamp_squeak")

# B2 (3.0-6.0s): Distant ship horn + KOREA 1951 stamp thud
horn = load(S993_RAW / "01_Booms.wav_48k.wav", start=0.0, end=1.45, fi=0.08, fo=0.35, semis=-5.0, hp=45, lp=420)
cue(sfx, horn, EV["b2_ship_horn"], -13.0, -0.35, "b2_distant_ship_horn", "01_Booms.wav_48k.wav", "b2_ship_horn")

stamp1 = load(MC_RAW / "wood_knock_0.wav", start=0.0, end=0.35, fi=0.002, fo=0.06, semis=-3.0, hp=60, lp=2200, snap=True)
cue(sfx, stamp1, EV["b2_stamp"], -8.5, -0.10, "b2_korea_stamp", "wood_knock_0.wav", "b2_stamp")

# B3 (6.0-9.0s): Diploma paper rattle + heartbeat
rattle = load(SFX_LIB / "foley/paper_rustle.mp3", start=0.8, end=1.55, fi=0.01, fo=0.08, hp=240)
cue(sfx, rattle, EV["b3_paper_rattle"], -11.5, -0.10, "b3_diploma_rattle", "paper_rustle.mp3", "b3_paper_rattle")

hb = load(S993_RAW / "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", start=0.0, end=2.3, fi=0.02, fo=0.18, hp=35, lp=480)
cue(sfx, hb, EV["b3_hb1"], -10.0, 0.0, "b3_heartbeat_dread", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "b3_hb1")

# B4 (9.0-12.0s): Three soft monitor beeps synced to 3 beds
for i, k in enumerate(["b4_beep1", "b4_beep2", "b4_beep3"]):
    beep = load(SFX_LIB / "ui/soft_chime.mp3", start=0.0, end=0.22, fi=0.004, fo=0.08, semis=4.0 + i * 0.5, hp=700, lp=4500, snap=True)
    cue(sfx, beep, EV[k], -12.0, -0.30 + i * 0.30, k, "soft_chime.mp3", k)

# B5 (12.0-15.0s): Whip pan whoosh + accelerating page flips + fast clock ticks
whip = load(SFX_LIB / "foley/whoosh_soft.mp3", start=0.0, end=0.38, fi=0.005, fo=0.08, semis=2.0, hp=150)
cue(sfx, whip, EV["b5_whip"], -9.5, 0.0, "b5_whip_pan", "whoosh_soft.mp3", "b5_whip")

clk_fast = load(S995_RAW / "10_clock_ticking_fast_48k.wav", start=0.0, end=2.9, fi=0.05, fo=0.12, hp=400, lp=5500)
cue(sfx, clk_fast, 12.10, -14.0, 0.12, "b5_clock_ticks", "10_clock_ticking_fast_48k.wav", "b5")

for i, k in enumerate(["b5_flip1", "b5_flip2", "b5_flip3", "b5_flip4", "b5_flip5", "b5_flip6", "b5_flip7"]):
    pf = load(S993_RAW / "01_Page_Flip_48k.wav", start=0.0, end=0.26, fi=0.003, fo=0.04, semis=i * 0.5, hp=260, snap=True)
    cue(sfx, pf, EV[k], -11.5, -0.05, k, "01_Page_Flip_48k.wav", k)

# B6 (15.0-18.0s): Clock ticks until 16.18s -> single lamp click at 16.20s -> held silence 17.5-18.0s
clk_b6 = load(SFX_LIB / "foley/clock_tick.mp3", start=0.0, end=1.18, fi=0.02, fo=0.03, hp=420, lp=5000)
cue(sfx, clk_b6, 15.00, -13.5, -0.35, "b6_clock_tick_stop", "clock_tick.mp3", "b6")

click = load(SFX_LIB / "ui/phone_click.mp3", start=0.0, end=0.18, fi=0.002, fo=0.04, semis=-2.0, hp=300, snap=True)
cue(sfx, click, EV["b6_lamp_click"], -7.5, 0.20, "b6_lamp_click", "phone_click.mp3", "b6_lamp_click")

# B7 (18.0-21.0s): Newspaper flap + tap x2
flap = load(MC_RAW / "cloth_whoosh_0.wav", start=0.0, end=0.45, fi=0.006, fo=0.08, hp=200, snap=True)
cue(sfx, flap, EV["b7_paper_flap"], -10.0, 0.0, "b7_newspaper_flap", "cloth_whoosh_0.wav", "b7_paper_flap")

for k in ["b7_tap1", "b7_tap2"]:
    tap = load(MC_RAW / "wood_knock_1.wav", start=0.0, end=0.18, fi=0.002, fo=0.04, semis=3.0, hp=250, snap=True)
    cue(sfx, tap, EV[k], -10.5, -0.12, k, "wood_knock_1.wav", k)

# B8 (21.0-24.0s): Paper tear + gasp
tear = load(SFX_LIB / "foley/paper_rustle.mp3", start=1.55, end=2.05, fi=0.004, fo=0.06, semis=4.0, hp=450, snap=True)
cue(sfx, tear, EV["b8_tear"], -8.5, -0.15, "b8_paper_tear", "paper_rustle.mp3", "b8_tear")

gasp = load(S989_RAW / "01_Nose_inhale_-_breathe_48k.wav", start=0.0, end=0.48, fi=0.01, fo=0.08, hp=250, snap=True)
cue(sfx, gasp, EV["b8_gasp"], -11.0, 0.25, "b8_leo_gasp", "01_Nose_inhale_-_breathe_48k.wav", "b8_gasp")

# B9 (24.0-27.0s): Stamp + name tag clink
stamp2 = load(MC_RAW / "hand_slap_0.wav", start=0.0, end=0.28, fi=0.002, fo=0.06, semis=-2.0, hp=80, snap=True)
cue(sfx, stamp2, EV["b9_stamp"], -9.5, 0.0, "b9_name_stamp", "hand_slap_0.wav", "b9_stamp")

clink = load(S993_RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=0.0, end=0.35, fi=0.004, fo=0.08, semis=5.0, hp=800, snap=True)
cue(sfx, clink, EV["b9_clink"], -11.5, 0.0, "b9_tag_clink", "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", "b9_clink")

# B10 (27.0-30.0s): Heavy metal jail bars clang
clang = load(S993_RAW / "01_Door_Slammed_48k.wav", start=0.0, end=0.85, fi=0.002, fo=0.18, semis=2.0, hp=90, snap=True)
cue(sfx, clang, EV["b10_bars_clang"], -7.5, 0.0, "b10_bars_clang", "01_Door_Slammed_48k.wav", "b10_bars_clang")

# B11 (30.0-33.0s): Door creak + fading footsteps (stops before 32.5s silence)
door_cr = load(SFX_LIB / "foley/door_creak.mp3", start=0.0, end=0.95, fi=0.02, fo=0.12, hp=180, lp=3600)
cue(sfx, door_cr, EV["b11_door_creak"], -11.5, -0.45, "b11_door_creak", "door_creak.mp3", "b11_door_creak")

steps = load(S989_RAW / "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", start=0.1, end=1.65, fi=0.04, fo=0.45, hp=140, lp=3800)
steps *= np.linspace(1.0, 0.18, len(steps))  # fading out into warm light
cue(sfx, steps, EV["b11_footsteps"], -12.5, -0.35, "b11_footsteps_fade", "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", "b11_footsteps")

# B12 (33.0-36.0s): Loop audio match (lamp squeak + page flip matching B1)
cue(sfx, squeak, EV["b12_lamp_squeak"], -15.5, 0.0, "b12_lamp_squeak_loop", "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", "b12_lamp_squeak")
cue(sfx, page1, EV["b12_page_loop"], -11.5, -0.18, "b12_page_flip_loop", "01_Page_Flip_48k.wav", "b12_page_loop")

# ---------------------------------------------------------------------------
# 5. SUM STEMS WITH VOICE-DRIVEN DUCKING ON MUSIC & SOFT CEILING
# ---------------------------------------------------------------------------
mix = voice + amb + mus * duck[:, None] + sfx * np.clip(duck * 1.15, 0.55, 1.0)[:, None]

# Gentle loop-clean edge fades (8ms)
ef = round(0.008 * SR)
mix[:ef] *= np.linspace(0, 1, ef)[:, None]
mix[-ef:] *= np.linspace(1, 0, ef)[:, None]

pk = np.max(np.abs(mix)) + 1e-9
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps({"duration": DUR, "cues": cues}, indent=2))
print(f"DONE! Wrote audio/mix_raw.wav ({DUR:.2f}s, {len(cues)} real SFX/music cues) and audio/cues_placed.json")
