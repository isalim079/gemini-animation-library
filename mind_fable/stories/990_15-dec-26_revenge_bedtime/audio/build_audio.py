#!/usr/bin/env python3
"""Soundtrack for 990_15-dec-26_revenge_bedtime ("Why You Stay Up Late When You're Tired").

Every cue time comes from ../timeline.json (single source of truth shared with film.js).
- Voice stems: voice/zico.wav (pan -0.18) + voice/leo.wav (pan +0.18), 80 Hz HPF + 3-5 kHz presence
- Ambience: bedroom fan/night air hum (0..16s), dawn birds (14.2..16.0s), kitchen fridge hum (16.0..22.8s)
- Music ("Wood, Breath & Felt"): low lo-fi groove (0.30->12.30s, OUT at 12.30s silence beat;
  back soft 16.00->21.00s kitchen; OUT at 21.00s stamp).
- Real SFX: coin clinks (x3 grabs), hand slam thud (2.0s), scroll taps, bed creak (4.2s),
  smear whooshes + fast tick roll, red-snap warning tone (8.75s), blanket rustle, alarm bell (14.2-15.0s),
  floor thud (15.1s), spoon clink (16.2s), stamp thunk (21.0s), whip whoosh (22.8s),
  ONE chime at 24.38s landing on restart (NO chime at 0.0s).
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
sys.path.insert(0, str(WS / "skills/lemo-opuscar"))
from core.audio import pluck as P  # noqa: E402
from core.audio import sampler as SM  # noqa: E402

SFX_LIB = WS / "skills/sfx_library"
MC_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
EB_RAW = WS / "mind_fable/stories/995_09-dec-26_ebbinghaus/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def load(path, start=0.0, end=None, fi=0.005, fo=0.03, semis=0.0, hp=None, lp=None, snap=False):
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
    if snap and len(s) > 480:
        h = np.where(np.abs(s) >= 0.15 * np.max(np.abs(s)))[0]
        if len(h):
            s = s[max(0, h[0] - round(0.003 * SR)):]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1:
        s[:a] *= np.linspace(0, 1, a)
    if b > 1:
        s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * 10 ** (-3 / 20) if pk > 1e-9 else s


def tile(seg, length, cf=0.4):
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
    r = np.sqrt(np.mean(x ** 2)) + 1e-12
    return x * (10 ** (target / 20) / r)


cues = []
def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3), "end": round(at + n / SR, 3),
        "label": label, "gain_db": gain, "pan": pan, "source": src,
        **({"on": on} if on else {}),
    })


# 1. Voice Stems (Zico pan -0.18, Leo pan +0.18; 80 Hz HPF + 3-5 kHz presence)
def proc_voice(path):
    v, _ = sf.read(str(path))
    v = (v.mean(1) if v.ndim > 1 else v)[:N].astype(np.float64)
    v = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), v)
    v += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), v) * 0.24
    sp = np.abs(v)
    pk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
    return v / pk * 0.72

voice = np.zeros((N, 2))
put(voice, proc_voice(PROJ / "voice/zico.wav"), 0.0, 0.0, -0.18)
put(voice, proc_voice(PROJ / "voice/leo.wav"),  0.0, 0.0,  0.18)

# 2. Continuous Room / Fridge Hum / Morning Birds Ambience
amb = np.zeros((N, 2))
hl = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 0.5, 10.5, hp=80, lp=3200), N)
hr = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 11.0, 21.0, hp=80, lp=3200), N)
amb[:, 0] += hl * 10 ** (-22 / 20)
amb[:, 1] += hr * 10 ** (-22 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "room_fan_and_fridge_hum", "gain_db": -22, "pan": 0, "source": "fridge_hum.mp3"})

# Dawn birds (14.20 - 16.00 s)
cue(amb, load(SFX_LIB / "ambience/morning_birds.mp3", 0.0, 1.80, fi=0.15, fo=0.25, hp=400, lp=6200), 14.20, -24, -0.30, "dawn_birds", "morning_birds.mp3", "alarm_hit")

# 3. Physical Foley & Event SFX (synced to timeline.json events)
sfx = np.zeros((N, 2))

# Shot 1: Coin clinks x3 grabs + hand slam thud at 2.00s (NO chime at 0.0s)
for idx, (gk, pan) in enumerate([("grab_1", -0.25), ("grab_2", 0.25), ("grab_3", -0.15)], 1):
    cue(sfx, load(SFX_LIB / "foley/spoon_bowl.mp3", 0.0, 0.28, snap=True, semis=7 + idx, hp=400), EV[gk], -11, pan, f"coin_clink_{idx}", "spoon_bowl.mp3", gk)
cue(sfx, load(MC_RAW / "hand_slap_0.wav", 0.0, 0.35, snap=True, hp=80, lp=3500), EV["jar_slam"], -8, 0.0, "jar_hand_slam", "hand_slap_0.wav", "jar_slam")

# Shot 2: Scroll taps + bed creak at 4.20s
cue(sfx, load(SFX_LIB / "ui/phone_click.mp3", 0.0, 0.10, snap=True, hp=300), 2.90, -17, -0.25, "scroll_tap_1", "phone_click.mp3")
cue(sfx, load(SFX_LIB / "foley/door_creak.mp3", 0.05, 0.65, snap=True, hp=150, lp=4200), EV["bed_creak"], -14, 0.35, "bed_creak", "door_creak.mp3", "bed_creak")

# Shot 3 Smear 1 (5.20s): whoosh + fast tick roll
cue(sfx, load(SFX_LIB / "foley/whoosh_soft.mp3", 0.0, 0.45, fi=0.02, fo=0.05, lp=4800), EV["smear_1"], -13, 0.0, "smear_1_whoosh", "whoosh_soft.mp3", "smear_1")
cue(sfx, load(EB_RAW / "10_clock_ticking_fast_48k.wav", 0.0, 0.48, fi=0.01, fo=0.06, hp=300, lp=5200), EV["smear_1"], -15, 0.15, "smear_1_tick_roll", "10_clock_ticking_fast_48k.wav", "smear_1")

# Shot 4: Scroll tap
cue(sfx, load(SFX_LIB / "ui/phone_click.mp3", 0.0, 0.10, snap=True, hp=300), 6.00, -17, -0.25, "scroll_tap_2", "phone_click.mp3")

# Shot 5 Smear 2 (8.50s): faster whoosh + tick roll + warning knock at red snap 8.75s
cue(sfx, load(SFX_LIB / "foley/whoosh_soft.mp3", 0.0, 0.45, semis=3, fi=0.02, fo=0.05, lp=5000), EV["smear_2"], -13, 0.0, "smear_2_whoosh", "whoosh_soft.mp3", "smear_2")
cue(sfx, load(EB_RAW / "10_clock_ticking_fast_48k.wav", 0.2, 0.68, fi=0.01, fo=0.06, hp=300, lp=5200), EV["smear_2"], -15, 0.15, "smear_2_tick_roll", "10_clock_ticking_fast_48k.wav", "smear_2")
cue(sfx, load(MC_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=-6, hp=90), EV["red_snap"], -11, 0.0, "red_snap_warning", "wood_knock_0.wav", "red_snap")

# Shot 6: Phone insert scroll click + blanket rustle (NO cricket)
cue(sfx, load(SFX_LIB / "ui/phone_click.mp3", 0.0, 0.10, snap=True, hp=300), EV["phone_insert_in"] + 0.18, -14, 0.0, "insert_scroll_tap", "phone_click.mp3", "phone_insert_in")
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.05, 0.65, snap=True, hp=200, lp=4800), EV["leo_nod"], -16, 0.30, "blanket_rustle", "fabric_rustle.mp3", "leo_nod")

# Shot 7 Alarm Payoff (14.20 - 16.00 s): alarm buzz/ring 14.2-15.0 + floor thud 15.1s
cue(sfx, load(SFX_LIB / "ui/phone_buzz.mp3", 0.0, 0.80, fi=0.01, fo=0.08, hp=180, lp=5200), EV["alarm_hit"], -10, 0.20, "alarm_bell_ring", "phone_buzz.mp3", "alarm_hit")
cue(sfx, load(MC_RAW / "cushion_sit_0.wav", 0.0, 0.45, snap=True, semis=-3, hp=60), EV["leo_thud"], -9, 0.25, "leo_floor_thud", "cushion_sit_0.wav", "leo_thud")

# Shot 8 Kitchen (16.00 - 21.00 s): cereal spoon clink
cue(sfx, load(SFX_LIB / "foley/spoon_bowl.mp3", 0.0, 0.32, snap=True, hp=350, lp=5200), 16.40, -15, -0.25, "kitchen_spoon_clink", "spoon_bowl.mp3", "kitchen_cut")

# Shot 9 Stamp (21.00 s): stamp thunk
cue(sfx, load(MC_RAW / "wood_knock_0.wav", 0.45, 0.68, snap=True, semis=-5, hp=70), EV["stamp_hit"], -9, 0.0, "stamp_thunk", "wood_knock_0.wav", "stamp_hit")

# Shot 10 Loop (22.80 - 24.50 s): whip whoosh + coin settle clink + ONE chime at 24.38s landing on restart
cue(sfx, load(SFX_LIB / "foley/whoosh_soft.mp3", 0.0, 0.45, semis=2, fi=0.02, fo=0.08, lp=4800), EV["loop_whip"], -13, 0.0, "loop_whip_whoosh", "whoosh_soft.mp3", "loop_whip")
cue(sfx, load(SFX_LIB / "foley/spoon_bowl.mp3", 0.0, 0.28, snap=True, semis=8, hp=400), 23.40, -14, 0.10, "loop_coin_settle", "spoon_bowl.mp3", "loop_whip")
cue(sfx, load(SFX_LIB / "ui/soft_chime.mp3", 0.0, 0.35, snap=True, lp=5200), EV["loop_chime"], -14, 0.0, "loop_restart_chime", "soft_chime.mp3", "loop_chime")

# 4. Lo-Fi "Wood, Breath & Felt" Music Bed:
#    0.30 -> 12.30 s (OUT at 12.30 s silence beat) | back soft 16.00 -> 21.00 s (OUT at 21.00 s stamp)
music = np.zeros((N, 2))
def note(inst, pitch, t, dur, vel, pan, gain=0.0):
    x = P.pluck(inst, pitch, dur, vel=vel).astype(np.float64)
    put(music, x, t, gain, pan)

dt = 0.60
mel = ["E4", "G4", "B4", "G4", "D4", "F#4", "A4", "F#4"]
bas = ["E2", "D2", "C2", "B1"]
for idx in range(int(21.0 / dt)):
    tg = 0.30 + idx * dt
    if 12.25 <= tg < 16.00:
        continue
    if tg >= 20.90:
        break
    note("kalimba", mel[idx % len(mel)], tg, 0.85, 0.42, 0.32 if idx % 2 else -0.32)
    if idx % 2 == 0:
        note("upright_bass_pizz", bas[(idx // 2) % len(bas)], tg, 1.05, 0.62, 0.08 if idx % 4 else -0.08, 2.0)

music = music + SM.room(music.astype(np.float32), size=0.42, mix=0.35).astype(np.float64)[:N]
mus_env = env([
    (0.00, 0.0), (0.28, 0.0), (0.45, 0.85),
    (12.20, 0.85), (12.30, 0.0), (15.95, 0.0), (16.05, 0.65),
    (20.90, 0.65), (21.00, 0.0), (DUR, 0.0),
])
music *= mus_env[:, None]

# Duck music 55% under dialogue so music is NEVER louder than dialogue
duck = np.ones(N)
for sp in TL["spans"]:
    i0 = max(0, round((sp["T0"] - 0.06) * SR))
    i1 = min(N, round((sp["T1"] + 0.08) * SR))
    duck[i0:i1] = 0.42
duck = np.convolve(duck, np.ones(round(0.08 * SR)) / round(0.08 * SR), mode="same")
music *= duck[:, None]

# Balance: Voice dominant (-16 LUFS), SFX (-24), Music (-29), Ambience (-22)
voice_m = lufs_gain(voice, -16.0)
sfx_m = lufs_gain(sfx, -24.0)
mus_m = lufs_gain(music, -29.0)

fe = round(0.025 * SR)
amb[:fe] *= np.linspace(0, 1, fe)[:, None]
amb[-fe:] *= np.linspace(1, 0, fe)[:, None]

mix = voice_m + amb + sfx_m + mus_m
mix[-fe:] *= np.linspace(1, 0, fe)[:, None]
mix = np.clip(mix, -0.99, 0.99)

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"DONE build_audio.py -> audio/mix_raw.wav ({DUR}s), {len(cues)} cues logged")
