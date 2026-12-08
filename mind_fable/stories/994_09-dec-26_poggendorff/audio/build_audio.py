#!/usr/bin/env python3
"""Soundtrack for 994_09-dec-26_poggendorff ("Which Road Is Straight?").

Every cue time comes from ../timeline.json (single source of truth shared with film.js).
Follows the rewritten Dec 9 Sound Design Master Map:
  - 95 BPM light curious bed (acoustic/kalimba + pizz bass, ducks 50% under voice, stops for 0.5s before reveal)
  - Real CC0/CC-BY Foley & SFX: bright chime (0.00), countdown ticks, tiny point taps,
    confident B ding, 0.5s silence, reveal pop + chord sting, soft gold-road whoosh,
    fence/eye taps, CC0 gravel footsteps on walk-back.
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

RAW = ROOT / "raw"
EBB_RAW = WS / "mind_fable/stories/995_09-dec-26_ebbinghaus/audio/raw"
MF_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
CS_RAW = WS / "mind_fable/stories/999_02-dec-26_checker_shadow/audio/raw"
TT = WS / "tiny_transistor/stories"
R995 = TT / "995_03-dec-26_vacuum_tube_short/audio/raw"
R996 = TT / "996_01-dec-26_line_short/audio/raw"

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
    step = len(seg) - c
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


# 1. Zico Voice Stem (80 Hz HPF + 3-5 kHz crisp presence)
zico, _ = sf.read(str(PROJ / "voice/zico.wav"))
zico = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), zico[:N])
zico += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), zico) * 0.25
speech = np.abs(zico)
spk = np.percentile(speech[speech > 1e-4], 99) if np.any(speech > 1e-4) else 1.0
voice = np.zeros((N, 2))
put(voice, zico / spk * 0.72, 0, 0, 0)

# 2. Outdoor Air / Room Tone Bed (decorrelated L/R — never digital silence)
amb = np.zeros((N, 2))
rl = tile(load(R996 / "room_tone_1.wav", 2.0, 12.0, hp=120, lp=6800), N)
rr = tile(load(R996 / "room_tone_1.wav", 14.0, 24.0, hp=120, lp=6800), N)
amb[:, 0] += rl * 10 ** (-28 / 20)
amb[:, 1] += rr * 10 ** (-28 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "outdoor_air_bed", "gain_db": -28, "pan": 0, "source": "room_tone_1.wav"})

# 3. Physical Foley & Event SFX (one SFX per beat, never two overlapping)
sfx = np.zeros((N, 2))

# Shot 1 (0.00): Bright chime as the question pops in
cue(sfx, load(R995 / "idea_ding_0.wav", 0.0, 0.85, snap=True, lp=5200), EV["hook_chime"], -10, 0.0, "hook_bright_chime", "idea_ding_0.wav", "hook_chime")

# Shot 2 (1.40 - 4.40): Soft tick each second + tiny taps on A and B points
cue(sfx, load(EBB_RAW / "01_Clock_ticking_48k.wav", 0.10, 0.42, fi=0.01, fo=0.04, hp=300, lp=4500), EV["tick_1"], -17, -0.15, "countdown_tick_1", "01_Clock_ticking_48k.wav", "tick_1")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.62, snap=True, semis=8, hp=300), EV["point_a"], -15, 0.25, "point_a_tap", "wood_knock_0.wav", "point_a")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.62, snap=True, semis=11, hp=300), EV["point_b"], -15, 0.30, "point_b_tap", "wood_knock_0.wav", "point_b")
cue(sfx, load(EBB_RAW / "01_Clock_ticking_48k.wav", 0.50, 0.82, fi=0.01, fo=0.04, hp=300, lp=4500), EV["tick_2"], -17, 0.0, "countdown_tick_2", "01_Clock_ticking_48k.wav", "tick_2")
cue(sfx, load(EBB_RAW / "01_Clock_ticking_48k.wav", 0.90, 1.22, fi=0.01, fo=0.04, hp=300, lp=4500), EV["tick_3"], -17, 0.15, "countdown_tick_3", "01_Clock_ticking_48k.wav", "tick_3")

# Shot 3 (4.40 - 7.20): Confident ding when Zico picks B
cue(sfx, load(R995 / "idea_ding_1.wav", 0.10, 0.90, snap=True, lp=5000), EV["pick_b_ding"], -9, 0.15, "pick_b_confident_ding", "idea_ding_1.wav", "pick_b_ding")

# Shot 4 (7.20 - 12.00): 0.50s silence (7.20-7.70), then bright pop as fence lifts!
cue(sfx, load(CS_RAW / "01_3_Popping_Pops_48k.wav", 0.05, 0.40, snap=True, hp=180), EV["reveal_pop"], -7, 0.0, "fence_lift_pop", "01_3_Popping_Pops_48k.wav", "reveal_pop")

# Shot 5 (12.00 - 16.00): Soft whoosh as road glows gold + fence tap + eye tap
cue(sfx, load(MF_RAW / "cloth_whoosh_1.wav", 0.15, 0.72, fo=0.14, hp=160, lp=4200), EV["road_glow"], -13, 0.0, "gold_road_whoosh", "cloth_whoosh_1.wav", "road_glow")
cue(sfx, load(MF_RAW / "wood_knock_1.wav", 0.06, 0.24, snap=True, fo=0.04), EV["tap_fence"], -14, 0.0, "fence_tap", "wood_knock_1.wav", "tap_fence")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.60, snap=True, semis=12, hp=350), EV["tap_eyes"], -17, 0.0, "eye_tap", "wood_knock_0.wav", "tap_eyes")

# Shot 7 (19.00 - 22.00): Real CC0 gravel footsteps as Zico walks/resets (after last line finishes!)
cue(sfx, load(RAW / "01_Footsteps_Gravel_Running-Stop_48k.wav", 0.35, 1.45, fi=0.04, fo=0.14, hp=140, lp=5500), EV["walk_back"], -16, 0.0, "walk_back_footsteps", "01_Footsteps_Gravel_Running-Stop_48k.wav", "walk_back")

# 4. Original 95 BPM Light Curious Bed (acoustic guitar/kalimba + pizz bass + reveal sting)
mus = np.zeros((N, 2))
def note(inst, pitch, t, dur, vel, pan, gain=0.0):
    x = P.pluck(inst, pitch, dur, vel=vel).astype(np.float64)
    put(mus, x, t, gain, pan)

beat = 60.0 / 95.0  # 0.6316 s (95 BPM per master sound design map)

# Shots 1-3 curious pulse (0.20 - 7.10)
mel1 = ["G4", "B4", "D5", "B4", "E4", "G4", "B4", "A4", "G4", "B4", "D5"]
for i, p in enumerate(mel1):
    t_n = 0.20 + i * beat
    if t_n < 7.05:
        note("kalimba", p, t_n, 0.85, 0.48, -0.22 if i % 2 == 0 else 0.22)
for i, p in enumerate(["G2", "E2", "C2", "D2", "G2", "D2"]):
    t_n = 0.20 + i * beat * 2
    if t_n < 7.00:
        note("upright_bass_pizz", p, t_n, 0.95, 0.56, 0.05)

# Shot 4 Reveal Sting right at 7.70 (after 0.50s complete music silence 7.20-7.70!)
for p, pan in [("G4", -0.30), ("B4", -0.10), ("D5", 0.15), ("G5", 0.32)]:
    note("harp", p, EV["fence_lift"], 2.1, 0.66, pan, 1.5)
note("upright_bass_pizz", "G2", EV["fence_lift"], 1.5, 0.72, 0.0, 2.0)
cues.append({"t": round(EV["fence_lift"], 3), "end": round(EV["fence_lift"] + 2.0, 3), "label": "reveal_chord_sting", "gain_db": 0, "pan": 0, "source": "pluck.py harp+bass", "on": "fence_lift"})

# Shot 5-6 warmer return (12.15 - 18.85)
mel2 = ["G4", "A4", "B4", "D5", "E5", "D5", "B4", "A4", "G4", "B4", "D5"]
for i, p in enumerate(mel2):
    t_n = 12.15 + i * beat
    if t_n < 18.70:
        note("kalimba", p, t_n, 0.95, 0.46, (-1) ** i * 0.20)
for i, p in enumerate(["G2", "C2", "D2", "G2", "E2", "D2"]):
    t_n = 12.15 + i * beat * 2
    if t_n < 18.60:
        note("upright_bass_pizz", p, t_n, 1.0, 0.54, 0.0)

# Shot 7 gentle fade-out under ending (19.00 - 20.60, silent after voice ends)
note("kalimba", "G4", 19.10, 1.1, 0.36, -0.15)
note("kalimba", "D5", 19.75, 1.1, 0.32, 0.15)

mus = mus + SM.room(mus.astype(np.float32), size=0.38, mix=0.28).astype(np.float64)[:N]
# Hard 0.50s music stop before reveal (7.20 - 7.70) and soft exit before loop
mus_env = env([
    (0.00, 0.0), (0.18, 0.85),
    (7.10, 0.85), (7.18, 0.0), (7.68, 0.0), (7.70, 1.0),
    (11.60, 0.70), (12.15, 0.95),
    (18.80, 0.80), (20.40, 0.25), (20.95, 0.0), (DUR, 0.0),
])
mus *= mus_env[:, None]

# Duck music 50-55% cleanly under every Zico voice line
vmask = np.convolve(np.abs(zico), np.ones(round(0.14 * SR)) / round(0.14 * SR), mode="same")
vmask = np.clip(vmask / (np.percentile(vmask, 90) * 0.32 + 1e-9), 0, 1)
mus *= (1 - 0.55 * vmask)[:, None]

# Balance: Voice dominant (-16 LUFS), SFX crisp (-24), Music bed (-31), Ambience (-28)
voice_m = lufs_gain(voice, -16.0)
sfx_m = lufs_gain(sfx, -24.0)
mus_m = lufs_gain(mus, -31.0)
mix = voice_m + sfx_m + mus_m + amb

# Click-free loop fade at tail (21.97-22.00)
f_out = round(0.03 * SR)
mix[-f_out:] *= np.linspace(1, 0, f_out)[:, None]

sf.write(str(ROOT / "mix_raw.wav"), np.clip(mix, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), np.clip(sfx_m + amb, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), np.clip(mus_m, -0.99, 0.99), SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"audio stems built: {len(cues)} cues, {DUR:.2f}s")
