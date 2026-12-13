#!/usr/bin/env python3
"""Cinematic dry foley + sparse felt-piano soundtrack for 989_15-dec-26_revenge_bedtime_directors_cut (52.00 s).

Uses ONLY real CC0 recordings (Openverse Freesound downloads + studio SFX library + archive raw WAVs).
Zero music in 0.00 -> 25.50 s and 36.00 -> 41.50 s; felt-piano enters softly at 25.50 s and 41.50 s.
Every cue timestamp comes from ../timeline.json EV.
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
PROJ = ROOT.parent
WS = PROJ.parents[2]

SFX_LIB = WS / "skills/sfx_library"
MC_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def load(path, start=0.0, end=None, fi=0.008, fo=0.04, semis=0.0, hp=None, lp=None, snap=False, snap_thr=0.18):
    y, sr = sf.read(str(path), always_2d=False)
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


def tile(seg, length, cf=0.6):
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


def env(points, length=N):
    xs, ys = zip(*points)
    return np.interp(np.arange(length) / SR, xs, ys)


def lufs_gain(x, target):
    nz = x[np.abs(x) > 1e-5]
    r = np.sqrt(np.mean(nz ** 2)) if len(nz) else np.sqrt(np.mean(x ** 2)) + 1e-12
    return x * (10 ** (target / 20) / (r + 1e-12))


cues = []
def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3), "end": round(at + n / SR, 3),
        "label": label, "gain_db": gain, "pan": pan, "source": src,
        **({"on": on} if on else {}),
    })


# 1. Zico Intimate Voice Stem (pan 0.0, 80 Hz HPF + warm 3-5 kHz presence)
v, _ = sf.read(str(PROJ / "voice/zico.wav"))
v = (v.mean(1) if v.ndim > 1 else v)[:N].astype(np.float64)
v = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), v)
v += signal.sosfilt(signal.butter(2, [2800, 4800], "bandpass", fs=SR, output="sos"), v) * 0.20
sp = np.abs(v)
vpk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
v = v / vpk * 0.72
voice = np.zeros((N, 2))
put(voice, v, 0.0, 0.0, 0.0)

# 2. Ambience: Subtle quiet room tone (0..52s, dipping in 12.06..13.60s silence beat),
#    Ceiling Fan whir-whoosh (22.50..52.00s, fading 49.50..51.85s), Dawn birds (36.00..52.00s)
amb = np.zeros((N, 2))
hl = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 0.5, 10.5, hp=70, lp=1400), N)
hr = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 11.0, 21.0, hp=70, lp=1400), N)
room_env = env([
    (0.0, 0.8), (11.8, 0.8), (12.10, 0.45), (13.55, 0.45), (13.80, 0.8),
    (17.50, 0.45), (22.80, 0.75), (49.50, 0.70), (51.80, 0.0), (DUR, 0.0),
])
amb[:, 0] += hl * 10 ** (-32 / 20) * room_env
amb[:, 1] += hr * 10 ** (-32 / 20) * room_env
cues.append({"t": 0.0, "end": 51.8, "label": "quiet_night_room_tone", "gain_db": -32, "pan": 0, "source": "fridge_hum.mp3"})

# Ceiling fan whir-whoosh bridge starting softly at 22.50s -> fading cleanly 49.50..51.85s
fan_base = load(RAW / "01_Ceiling_Fan_.wav_48k.wav", 1.0, 28.0, fi=0.4, fo=0.8, hp=65, lp=1600)
fan_tiled = tile(fan_base, round((DUR - EV["fan_bridge"]) * SR), cf=0.8)
fan_buf = np.zeros((N, 2))
put(fan_buf, fan_tiled, EV["fan_bridge"], -23.5, 0.0)
fan_env = env([(0.0, 0.0), (22.45, 0.0), (23.20, 1.0), (49.50, 1.0), (51.85, 0.0), (DUR, 0.0)])
amb += fan_buf * fan_env[:, None]
cues.append({"t": EV["fan_bridge"], "end": 51.85, "label": "ceiling_fan_whir", "gain_db": -23.5, "pan": 0, "source": "01_Ceiling_Fan_.wav_48k.wav", "on": "fan_bridge"})

# Distant dawn morning birds softly at 36.00 -> 51.85 s
cue(amb, load(SFX_LIB / "ambience/morning_birds.mp3", 0.0, 15.85, fi=0.9, fo=2.0, hp=450, lp=4800), EV["birds_in"], -25.5, -0.25, "dawn_birds", "morning_birds.mp3", "birds_in")

# 3. Physical Cinema Foley Synced to EV (Real Recordings Only)
sfx = np.zeros((N, 2))

# Shot 1: latch click (0.50s), hinge creak (1.20s), 3 heavy wood footsteps (2.60, 3.40, 4.10s), door thud (4.80s)
cue(sfx, load(RAW / "03_door_latch_open_close.wav_48k.wav", 0.30, 0.90, snap=True, hp=120, lp=4800), EV["latch_click"], -12, 0.12, "door_latch_click", "03_door_latch_open_close.wav_48k.wav", "latch_click")
cue(sfx, load(SFX_LIB / "foley/door_creak.mp3", 0.05, 1.15, snap=True, semis=-2, hp=140, lp=3600), EV["hinge_creak"], -17, -0.18, "door_hinge_creak", "door_creak.mp3", "hinge_creak")

wood_steps = [
    (1.10, 1.65, "step_1", 0.02),
    (5.10, 5.65, "step_2", 0.06),
    (6.20, 6.75, "step_3", 0.10),
]
for ws, we, evk, pan in wood_steps:
    cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", ws, we, snap=True, semis=-1.5, hp=75, lp=3400), EV[evk], -13, pan, f"wood_{evk}", "03_footsteps_-_wood___stairs_02.wav_48k.wav", evk)

cue(sfx, load(RAW / "03_door_latch_open_close.wav_48k.wav", 5.60, 6.40, snap=True, hp=60, lp=2600), EV["door_thud"], -10, -0.10, "door_close_thud", "03_door_latch_open_close.wav_48k.wav", "door_thud")

# Shot 2: 2 soft footsteps (5.60, 6.30s), leather briefcase thump (6.80s), mattress creak + fabric rustle (7.60s)
cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", 6.90, 7.45, snap=True, semis=-1, hp=80, lp=2800), EV["step_bed_1"], -16, -0.25, "bed_step_1", "03_footsteps_-_wood___stairs_02.wav_48k.wav", "step_bed_1")
cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", 7.45, 8.00, snap=True, semis=-1, hp=80, lp=2800), EV["step_bed_2"], -17, -0.10, "bed_step_2", "03_footsteps_-_wood___stairs_02.wav_48k.wav", "step_bed_2")
cue(sfx, load(MC_RAW / "wood_knock_0.wav", 0.42, 0.72, snap=True, semis=-7, hp=60, lp=2200), EV["briefcase_set"], -14, 0.25, "briefcase_set_thump", "wood_knock_0.wav", "briefcase_set")
cue(sfx, load(MC_RAW / "cushion_sit_0.wav", 0.0, 0.60, snap=True, hp=65, lp=3200), EV["mattress_sit"], -13, 0.0, "mattress_sit_creak", "cushion_sit_0.wav", "mattress_sit")
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.05, 0.85, snap=True, hp=160, lp=3800), EV["mattress_sit"] + 0.08, -19, 0.0, "hoodie_rustle", "fabric_rustle.mp3", "mattress_sit")

# Shot 3: close-mic tired exhale (9.60s) -> pure silence beat (12.06..13.60s) -> L-cut footsteps (15.30s)
cue(sfx, load(RAW / "04_male_long_sigh-_close_48k.wav", 0.12, 1.32, fi=0.05, fo=0.18, hp=100, lp=4600), EV["exhale"], -13, 0.0, "tired_exhale_mcu", "04_male_long_sigh-_close_48k.wav", "exhale")
cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", 5.10, 5.55, snap=True, hp=80, lp=3000), EV["lcut_steps"], -18, 0.0, "lcut_footstep", "03_footsteps_-_wood___stairs_02.wav_48k.wav", "lcut_steps")

# Shot 4: 4 footsteps transitioning wood -> ceramic tile (15.55, 16.05, 16.55, 17.05s)
cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", 1.15, 1.55, snap=True, hp=85, lp=3200), EV["walk_1"], -15, -0.35, "hall_step_wood1", "03_footsteps_-_wood___stairs_02.wav_48k.wav", "walk_1")
cue(sfx, load(RAW / "03_footsteps_-_wood___stairs_02.wav_48k.wav", 6.22, 6.62, snap=True, hp=85, lp=3200), EV["walk_2"], -15, -0.15, "hall_step_wood2", "03_footsteps_-_wood___stairs_02.wav_48k.wav", "walk_2")
cue(sfx, load(RAW / "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", 3.35, 3.85, snap=True, hp=140, lp=5200), EV["walk_3"], -14, 0.15, "hall_step_tile1", "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", "walk_3")
cue(sfx, load(RAW / "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", 4.85, 5.35, snap=True, hp=140, lp=5200), EV["walk_4"], -14, 0.35, "hall_step_tile2", "01_Footsteps__Tile__Male_Sneakers__Slow_Pace.wav_48k.wav", "walk_4")

# Shot 5: metal tap squeak (17.60s), running faucet (17.90..21.40s), 2 splashes (19.20, 20.60s), tap off (21.50s), droplet (22.30s)
cue(sfx, load(SFX_LIB / "foley/door_creak.mp3", 0.08, 0.42, snap=True, semis=6, hp=450, lp=5400), EV["tap_squeak"], -17, -0.22, "tap_squeak_on", "door_creak.mp3", "tap_squeak")
cue(sfx, load(RAW / "01_kitchen_water_Faucet_Running_water_48k.wav", 2.0, 5.5, fi=0.22, fo=0.28, hp=220, lp=5600), EV["water_on"], -15, -0.20, "faucet_running_water", "01_kitchen_water_Faucet_Running_water_48k.wav", "water_on")
cue(sfx, load(RAW / "01_water_splash_48k.wav", 0.85, 1.65, snap=True, hp=180, lp=5400), EV["splash_1"], -11, 0.10, "face_splash_1", "01_water_splash_48k.wav", "splash_1")
cue(sfx, load(RAW / "04_water_splashing_48k.wav", 0.15, 0.95, snap=True, hp=180, lp=5400), EV["splash_2"], -11, 0.12, "face_splash_2", "04_water_splashing_48k.wav", "splash_2")
cue(sfx, load(RAW / "03_door_latch_open_close.wav_48k.wav", 0.42, 0.70, snap=True, semis=4, hp=350, lp=4600), EV["tap_close"], -16, -0.22, "tap_shut_off", "03_door_latch_open_close.wav_48k.wav", "tap_close")
cue(sfx, load(RAW / "02_water_dripping_2_48k.wav", 11.40, 11.95, snap=True, snap_thr=0.35, hp=320, lp=6200), EV["droplet_plink"], -13, -0.18, "porcelain_droplet_plink", "02_water_dripping_2_48k.wav", "droplet_plink")

# Shot 6A & Shot 7: pillow rustle (23.05s) + 3 very soft Leo scroll taps (31.50, 32.80, 33.90s)
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.10, 1.05, fi=0.05, fo=0.18, hp=150, lp=3600), EV["pillow_rustle"], -17, 0.0, "pillow_sheet_rustle", "fabric_rustle.mp3", "pillow_rustle")
for idx, sk in enumerate(["scroll_1", "scroll_2", "scroll_3"], 1):
    cue(sfx, load(SFX_LIB / "ui/phone_click.mp3", 0.0, 0.09, snap=True, hp=400, lp=3800), EV[sk], -22, 0.30, f"leo_scroll_tap_{idx}", "phone_click.mp3", sk)

# Scene 9 (36.00->39.50s): Zico cotton sheet rustle (36.50), Leo heavier blanket drag + mattress creak (37.80)
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.15, 0.95, fi=0.05, fo=0.20, hp=180, lp=3400), EV["zico_rustle"], -17.5, -0.25, "zico_sheet_rustle", "fabric_rustle.mp3", "zico_rustle")
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.90, 2.00, fi=0.06, fo=0.25, semis=-2, hp=130, lp=3000), EV["leo_creak"], -15.5, 0.25, "leo_blanket_drag", "fabric_rustle.mp3", "leo_creak")
cue(sfx, load(MC_RAW / "cushion_sit_0.wav", 0.0, 0.65, snap=True, semis=-1.5, hp=65, lp=2800), EV["leo_creak"] + 0.05, -14.5, 0.25, "leo_mattress_creak", "cushion_sit_0.wav", "leo_creak")

# Scene 10A & 10B (39.50->44.00s): Zico calm inhale (40.20), Leo subtle fabric shift (41.80) + quiet tired exhale (42.40)
cue(sfx, load(RAW / "01_Nose_inhale_-_breathe_48k.wav", 4.45, 5.30, fi=0.08, fo=0.20, hp=140, lp=4400), EV["zico_inhale"], -15.0, -0.10, "zico_calm_inhale", "01_Nose_inhale_-_breathe_48k.wav", "zico_inhale")
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 1.15, 1.85, fi=0.06, fo=0.22, hp=180, lp=3000), EV["leo_fabric"], -19.5, 0.20, "leo_fabric_shift", "fabric_rustle.mp3", "leo_fabric")
cue(sfx, load(RAW / "04_male_long_sigh-_close_48k.wav", 0.12, 1.35, fi=0.06, fo=0.22, semis=-1, hp=100, lp=4200), EV["leo_exhale"], -14.5, 0.15, "leo_tired_exhale", "04_male_long_sigh-_close_48k.wav", "leo_exhale")

# 4. Sparse Felt-Piano Score (ZERO music 0.00->25.50 s and ZERO music 36.00->41.50 s!)
music = np.zeros((N, 2))
cue(music, load(RAW / "02_A_-_Piano_Chord_48k.wav", 0.0, 4.4, fi=0.06, fo=1.10, lp=1080), EV["piano_note_1"], -9, -0.10, "felt_piano_note_1", "02_A_-_Piano_Chord_48k.wav", "piano_note_1")
# Gentle 3-note melancholic phrase during Leo's scroll pan (30.50 -> 35.70 s)
cue(music, load(RAW / "04_piano_chord_48k.wav", 0.0, 2.2, fi=0.06, fo=0.75, semis=0, lp=1100), 30.50, -10, 0.12, "felt_piano_phrase_1", "04_piano_chord_48k.wav", "piano_phrase")
cue(music, load(RAW / "04_piano_chord_48k.wav", 0.0, 2.1, fi=0.06, fo=0.75, semis=-2, lp=1050), 32.00, -11, -0.12, "felt_piano_phrase_2", "04_piano_chord_48k.wav")
cue(music, load(RAW / "02_A_-_Piano_Chord_48k.wav", 0.0, 2.3, fi=0.06, fo=0.85, semis=-5, lp=1000), 33.40, -11, 0.08, "felt_piano_phrase_3", "02_A_-_Piano_Chord_48k.wav")

# Scene 10B (41.50s): single low, soft felt-piano note decaying gently
cue(music, load(RAW / "02_A_-_Piano_Chord_48k.wav", 0.0, 2.4, fi=0.08, fo=1.05, semis=-7, lp=900), EV["piano_low_leo"], -10, 0.12, "felt_piano_low_leo", "02_A_-_Piano_Chord_48k.wav", "piano_low_leo")
# Scene 11 (45.00, 46.40s): two sparse quiet felt-piano notes for the silent look
cue(music, load(RAW / "04_piano_chord_48k.wav", 0.0, 1.5, fi=0.06, fo=0.65, semis=-3, lp=950), EV["piano_look_1"], -11, -0.12, "felt_piano_look_1", "04_piano_chord_48k.wav", "piano_look_1")
cue(music, load(RAW / "04_piano_chord_48k.wav", 0.0, 1.4, fi=0.06, fo=0.65, semis=-5, lp=920), EV["piano_look_2"], -11, 0.12, "felt_piano_look_2", "04_piano_chord_48k.wav", "piano_look_2")
# Scene 12 (47.60s): final soft felt-piano chord decaying cleanly to silence by 50.50 s
cue(music, load(RAW / "06_Piano_Chord_2.wav_48k.wav", 0.0, 2.9, fi=0.10, fo=1.35, lp=980), EV["piano_final_chord"], -10, 0.0, "felt_piano_final_chord", "06_Piano_Chord_2.wav_48k.wav", "piano_final_chord")

# Strict silence gates: silent 0->25.50s, silent 35.95->41.48s (Scenes 9 & 10A), silent 50.50->52.00s
mus_env = env([
    (0.0, 0.0), (25.48, 0.0), (25.54, 1.0), (35.10, 0.85), (35.95, 0.0),
    (41.46, 0.0), (41.52, 1.0), (49.10, 0.85), (50.50, 0.0), (DUR, 0.0),
])
music *= mus_env[:, None]

# Mix Calibration: dialogue crystal clear (-17 LUFS active), foley crisp & natural (-23.5 LUFS), felt piano intimate (-25.0 LUFS)
voice_m = lufs_gain(voice, -17.0)
sfx_m = lufs_gain(sfx, -23.5)
mus_m = lufs_gain(music, -25.0)

fe = round(0.025 * SR)
amb[:fe] *= np.linspace(0, 1, fe)[:, None]
amb[-fe:] *= np.linspace(1, 0, fe)[:, None]

mix = voice_m + amb + sfx_m + mus_m
mix[-round(0.06 * SR):] *= np.linspace(1, 0, round(0.06 * SR))[:, None]
pk_mix = np.max(np.abs(mix))
if pk_mix > 0.74:
    mix *= 0.74 / pk_mix

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"DONE build_audio.py -> audio/mix_raw.wav ({DUR}s), {len(cues)} cues logged")
