#!/usr/bin/env python3
"""Soundtrack for 991_14-dec-26_change_blindness ("Spot the 3 Changes. Don't Blink.").

Every cue time comes from ../timeline.json (single source of truth shared with film.js).
- Voice stems: voice/zico.wav (pan -0.18) + voice/leo.wav (pan +0.18), 80 Hz HPF + 3-5 kHz presence
- Diner ambience: fridge_hum.mp3 + night_rain.mp3 (decorrelated L/R, -24 dB, continuous under all cuts)
- Music ("Wood, Breath & Felt"): subtle kalimba/pizzicato groove 3.00 -> 16.00 s (ducks under voice),
  stops cleanly at 16.00 s for Comment Beat designed silence + clock ticks, plus Fable Knock at 22.65 s.
- Real CC0/CC-BY SFX synced to every event (flickers, mug lift, check slide, clock ticks, reveals).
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
MF_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"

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


# 1. Voice Stems (Zico pan -0.18, Leo pan +0.18; 80 Hz HPF + 3-5 kHz crisp presence)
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

# 2. Late-Night Diner Room Tone (fridge_hum + night_rain, decorrelated L/R — never digital silence)
amb = np.zeros((N, 2))
hl = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 0.5, 10.5, hp=80, lp=3800), N)
hr = tile(load(SFX_LIB / "ambience/fridge_hum.mp3", 11.0, 21.0, hp=80, lp=3800), N)
rl = tile(load(SFX_LIB / "ambience/night_rain.mp3", 1.0, 12.0, hp=220, lp=6200), N)
rr = tile(load(SFX_LIB / "ambience/night_rain.mp3", 13.0, 24.0, hp=220, lp=6200), N)
amb[:, 0] += hl * 10 ** (-21 / 20) + rl * 10 ** (-23 / 20)
amb[:, 1] += hr * 10 ** (-21 / 20) + rr * 10 ** (-23 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "diner_room_tone_hum_rain", "gain_db": -21, "pan": 0, "source": "fridge_hum.mp3 + night_rain.mp3"})

# 3. Physical Foley & Event SFX (synced to timeline.json events)
sfx = np.zeros((N, 2))

# 0.00: Real room door/wood cue instead of synthetic chime at t=0
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=-2, hp=200), EV["hook_start"], -15, -0.25, "hook_tap", "wood_knock_0.wav", "hook_start")

# Flickers 1-4: crisp electrical light-switch click
for idx, fk in enumerate(["flicker_1", "flicker_2", "flicker_3", "flicker_4"], 1):
    cue(sfx, load(SFX_LIB / "ui/phone_click.mp3", 0.0, 0.14, snap=True, hp=220, lp=5200, semis=-4), EV[fk], -13, 0.12 if idx % 2 else -0.12, f"ceiling_flicker_{idx}", "phone_click.mp3", fk)

# 8.60: Zico flails / rubs eyes (fabric rustle)
cue(sfx, load(SFX_LIB / "foley/fabric_rustle.mp3", 0.05, 0.65, snap=True, hp=220, lp=4800), EV["zico_flail"], -16, -0.32, "zico_flail_rustle", "fabric_rustle.mp3", "zico_flail")

# 13.45: Leo lifts ceramic mug
cue(sfx, load(SFX_LIB / "foley/spoon_bowl.mp3", 0.0, 0.32, snap=True, hp=300, lp=5000), EV["mug_lift"], -16, 0.32, "leo_mug_lift", "spoon_bowl.mp3", "mug_lift")

# 16.00: Diner check slides across table + 4 clock ticks during Comment Beat silence
cue(sfx, load(SFX_LIB / "foley/paper_rustle.mp3", 0.05, 0.55, snap=True, hp=220, lp=5500), EV["check_slide"], -14, 0.0, "diner_check_slide", "paper_rustle.mp3", "check_slide")
for i, tk in enumerate(["tick_1", "tick_2", "tick_3", "tick_4"], 1):
    cue(sfx, load(SFX_LIB / "foley/clock_tick.mp3", 0.0, 0.18, snap=True, hp=280, lp=4500), EV[tk], -17, 0.25, f"clock_tick_{i}", "clock_tick.mp3", tk)

# 19.00, 19.60, 20.40: Reveals 1, 2, 3 (soft whoosh + real wood knock stamp + sub drop)
for idx, rk in enumerate(["reveal_1", "reveal_2", "reveal_3"], 1):
    cue(sfx, load(SFX_LIB / "foley/whoosh_soft.mp3", 0.0, 0.35, fi=0.01, fo=0.05, lp=4500), EV[rk] - 0.10, -15, -0.20 if idx < 3 else 0.25, f"reveal_{idx}_whoosh", "whoosh_soft.mp3", rk)
    cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=idx * 2, hp=180), EV[rk], -12, -0.20 if idx < 3 else 0.25, f"reveal_{idx}_stamp", "wood_knock_0.wav", rk)

# 21.95: Change Blindness term bell chime (gentle)
cue(sfx, load(SFX_LIB / "ui/soft_chime.mp3", 0.0, 0.70, snap=True, semis=2, lp=5000), EV["term_stamp"], -16, 0.0, "term_chime", "soft_chime.mp3", "term_stamp")

# 4. Music Bed ("Wood, Breath & Felt": continuous warm groove, designed dip 16.00 -> 19.00 s, Fable Knock at 22.65 s)
music = np.zeros((N, 2))
def note(inst, pitch, t, dur, vel, pan, gain=0.0):
    x = P.pluck(inst, pitch, dur, vel=vel).astype(np.float64)
    put(music, x, t, gain, pan)

tempo_dt = 0.60  # 100 BPM kalimba/pizz groove
mel_pitches = ["A4", "C5", "E5", "C5", "D5", "E5", "G5", "E5"]
bass_pitches = ["A2", "F2", "D2", "E2"]
# Run across 0.20..22.50 with designed silence gap at 16.00..19.00
for idx in range(int(22.4 / tempo_dt)):
    tg = 0.20 + idx * tempo_dt
    if 15.90 <= tg < 18.95:
        continue
    note("kalimba", mel_pitches[idx % len(mel_pitches)], tg, 0.85, 0.45, 0.34 if idx % 2 else -0.34)
    if idx % 2 == 0:
        note("upright_bass_pizz", bass_pitches[(idx // 2) % len(bass_pitches)], tg, 1.05, 0.64, 0.08 if idx % 4 else -0.08, 2.0)

# Fable Knock at loop cut (two wood knocks + kalimba A4 -> F#5)
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.62, snap=True, hp=220), EV["fable_knock"], -12, -0.15, "fable_knock_1", "wood_knock_0.wav", "fable_knock")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.62, snap=True, semis=2, hp=220), EV["fable_knock"] + 0.14, -12, 0.15, "fable_knock_2", "wood_knock_0.wav", "fable_knock")
note("kalimba", "A4", EV["fable_knock"] + 0.28, 0.8, 0.50, -0.25, 0.5)
note("kalimba", "F#5", EV["fable_knock"] + 0.44, 0.9, 0.50, 0.25, 0.5)

music = music + SM.room(music.astype(np.float32), size=0.42, mix=0.35).astype(np.float64)[:N]
# Designed silence 16.00 -> 18.95s, soft fade at start & loop end
mus_env = env([
    (0.00, 0.0), (0.18, 0.85),
    (15.88, 0.85), (15.98, 0.0), (18.92, 0.0), (19.00, 0.90),
    (DUR - 0.12, 0.65), (DUR, 0.0),
])
music *= mus_env[:, None]

# Duck music 50% whenever dialogue is speaking
duck = np.ones(N)
for sp in TL["spans"]:
    i0 = max(0, round((sp["T0"] - 0.06) * SR))
    i1 = min(N, round((sp["T1"] + 0.08) * SR))
    duck[i0:i1] = 0.45
duck = np.convolve(duck, np.ones(round(0.08 * SR)) / round(0.08 * SR), mode="same")
music *= duck[:, None]

# Balance: Voice dominant (-16 LUFS), SFX (-25), Music bed (-29), Ambience (-21)
voice_m = lufs_gain(voice, -16.0)
sfx_m = lufs_gain(sfx, -25.0)
mus_m = lufs_gain(music, -29.0)

# Loop fade on boundary
fe = round(0.03 * SR)
amb[:fe] *= np.linspace(0, 1, fe)[:, None]
amb[-fe:] *= np.linspace(1, 0, fe)[:, None]

mix = voice_m + amb + sfx_m + mus_m
mix[-fe:] *= np.linspace(1, 0, fe)[:, None]
mix = np.clip(mix, -0.99, 0.99)

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"DONE build_audio.py -> audio/mix_raw.wav ({DUR}s), {len(cues)} cues logged")
