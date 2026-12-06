#!/usr/bin/env python3
"""Soundtrack for 995_09-dec-26_ebbinghaus ("Which Pizza Looks Bigger?").

Every cue time comes from ../timeline.json (the single source of truth shared with film.js).
Stems:
  - Voice (Zico only, Qwen3-TTS aiden, 80 Hz HPF + 3-5 kHz presence)
  - Decorrelated L/R café room tone bed (never digital silence)
  - Real CC0/CC-BY Foley: countdown clock tick-tock, fast ticking, ceramic plate slides,
    alignment click, whooshes, measurement ding, Fable Knock (2 wood knocks + kalimba A4 -> F#5)
  - Original "Wood, Breath & Felt" pluck music (kalimba + pizz bass, starting after hook,
    ducked 12-16 dB under Zico and dropping cleanly for the Shot 5 explanation).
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
MF_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
TT = WS / "tiny_transistor/stories"
R994 = TT / "994_04-dec-26_1947_origin/audio/raw"
R995 = TT / "995_03-dec-26_vacuum_tube_short/audio/raw"
R996 = TT / "996_01-dec-26_line_short/audio/raw"
MK = TT / "998_18-nov-26_v1/revision/audio/assets/sfx"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def load(path, start=0.0, end=None, fi=0.006, fo=0.03, semis=0.0, hp=None, lp=None, snap=False):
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


# 1. Zico Voice Stem
zico, _ = sf.read(str(PROJ / "voice/zico.wav"))
zico = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), zico[:N])
zico += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), zico) * 0.26
speech = np.abs(zico)
spk = np.percentile(speech[speech > 1e-4], 99) if np.any(speech > 1e-4) else 1.0
voice = np.zeros((N, 2))
put(voice, zico / spk * 0.72, 0, 0, 0)

# 2. Ambience Bed (decorrelated L/R café room tone — never digital silence)
amb = np.zeros((N, 2))
rl = tile(load(R996 / "room_tone_1.wav", 2.0, 12.0, hp=60, lp=9000), N)
rr = tile(load(R996 / "room_tone_1.wav", 14.0, 24.0, hp=60, lp=9000), N)
amb[:, 0] += rl * 10 ** (-28 / 20)
amb[:, 1] += rr * 10 ** (-28 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "cafe_room_tone", "gain_db": -28, "pan": 0, "source": "room_tone_1.wav"})

# 3. Physical Foley & Event SFX synced to timeline.json
sfx = np.zeros((N, 2))

# Shot 1 (0.00 - 2.20): Zico pop + tiny push whoosh + countdown tick-tock
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.15, 0.35, snap=True, semis=6, hp=300), 0.00, -14, 0.0, "zico_pop_in", "wood_knock_0.wav", "hook_pop")
cue(sfx, load(MF_RAW / "cloth_whoosh_2.wav", 0.05, 0.45, fo=0.12, hp=180), 0.05, -16, 0.0, "hook_push_whoosh", "cloth_whoosh_2.wav")
cue(sfx, load(RAW / "01_Clock_ticking_48k.wav", 0.10, 2.20, fi=0.02, fo=0.10, hp=250, lp=4500), 0.10, -16, 0.12, "countdown_tick_tock", "01_Clock_ticking_48k.wav", "countdown_start")

# Shot 2 (2.20 - 4.00): Two soft panned boops for Left? / Right?
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=8, hp=300), EV["pulse_left"], -13, -0.45, "boop_left", "wood_knock_0.wav", "pulse_left")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=10, hp=300), EV["pulse_right"], -13, 0.45, "boop_right", "wood_knock_0.wav", "pulse_right")

# Shot 3 (4.00 - 6.50): Ruler snap, fast ticking, measurement match ding
cue(sfx, load(R994 / "paper_flip_0.wav", 0.90, 1.30, snap=True, hp=220), EV["ruler_in"], -15, -0.25, "ruler_snap_in", "paper_flip_0.wav", "ruler_in")
cue(sfx, load(RAW / "10_clock_ticking_fast_48k.wav", 0.0, 1.95, fi=0.05, fo=0.15, hp=300, lp=4800), EV["measure_left"], -15, 0.0, "ruler_fast_ticking", "10_clock_ticking_fast_48k.wav", "measure_left")
cue(sfx, load(MF_RAW / "wood_knock_0.wav", 0.45, 0.65, snap=True, semis=9, hp=300), EV["measure_right"], -15, 0.25, "ruler_swap_right", "wood_knock_0.wav", "measure_right")
cue(sfx, load(R995 / "idea_ding_0.wav", 0.0, 0.95, snap=True, lp=4400), EV["match_ding"], -10, 0.0, "measurement_match_ding", "idea_ding_0.wav", "match_ding")

# Shot 4 (6.50 - 9.00): Plates slide away, physical alignment CLICK, confirmation chime
cue(sfx, load(RAW / "01_Ceramic_Plate_Sounds.wav_48k.wav", 0.50, 1.05, fi=0.02, fo=0.12, hp=240, lp=4200), EV["plates_out"], -13, -0.20, "plates_slide_away", "01_Ceramic_Plate_Sounds.wav_48k.wav", "plates_out")
cue(sfx, load(R994 / "switch_click_0.wav", 9.39, 9.54, snap=True, fi=0.002, fo=0.02), EV["overlap_click"], -5, 0.0, "pizza_align_click", "switch_click_0.wav", "overlap_click")
cue(sfx, load(R995 / "idea_ding_1.wav", 0.14, 0.85, snap=True, lp=4600), EV["overlap_click"] + 0.08, -11, 0.0, "overlap_confirm_ding", "idea_ding_1.wav", "overlap_click")

# Shot 5 (9.00 - 13.50): Plates return whooshes + ceramic tap
cue(sfx, load(MF_RAW / "cloth_whoosh_1.wav", 0.22, 0.72, fo=0.12, hp=180), EV["plates_return"], -14, -0.25, "plate_return_L", "cloth_whoosh_1.wav", "plates_return")
cue(sfx, load(RAW / "01_Ceramic_Plate_Sounds.wav_48k.wav", 1.25, 1.70, snap=True, hp=250), EV["plates_return"] + 0.22, -16, 0.25, "plate_set_R", "01_Ceramic_Plate_Sounds.wav_48k.wav", "plates_return")

# Shot 6 (13.50 - 16.20): Sweep away + rising pull-back whoosh
cue(sfx, load(MK / "mk-1489_air-woosh.wav", 0.0, 0.75, lp=4000, fo=0.08), EV["sweep_away"], -12, 0.0, "pullback_whoosh", "mk-1489_air-woosh.wav", "sweep_away")

# Shot 7 (16.20 - 18.00): Fable Knock (2 wood knocks + kalimba A4 -> F#5) + loop whoosh
cue(sfx, load(MF_RAW / "wood_knock_1.wav", 0.06, 0.24, snap=True, fo=0.05), EV["knock1"], -10, -0.05, "fable_knock_1", "wood_knock_1.wav", "knock1")
cue(sfx, load(MF_RAW / "wood_knock_1.wav", 0.26, 0.44, snap=True, fo=0.05), EV["knock2"], -11, 0.05, "fable_knock_2", "wood_knock_1.wav", "knock2")
cue(sfx, load(MF_RAW / "cloth_whoosh_2.wav", 0.30, 0.65, fo=0.08, hp=200), EV["loop_point"], -16, 0.0, "loop_point_cloth", "cloth_whoosh_2.wav", "loop_point")

# 4. Original "Wood, Breath & Felt" Music (starts at 2.20 after hook, ducks during Shot 5 explain)
mus = np.zeros((N, 2))
def note(inst, pitch, t, dur, vel, pan, gain=0.0):
    x = P.pluck(inst, pitch, dur, vel=vel).astype(np.float64)
    put(mus, x, t, gain, pan)

beat = 0.54  # ~111 BPM playful pulse
# Curious choice + measurement tension (2.20 - 6.50)
for i, p in enumerate(["D4", "A4", "F#4", "A4", "G4", "B4", "E4", "A4"]):
    note("kalimba", p, 2.20 + i * beat, 0.9, 0.52, -0.25 if i % 2 == 0 else 0.25)
for i, p in enumerate(["D2", "A1", "G1", "A1"]):
    note("upright_bass_pizz", p, 2.20 + i * beat * 2, 0.9, 0.58, 0.08)

# Reveal celebration (7.35 - 9.40)
for p, pan in [("D4", -0.3), ("F#4", 0.0), ("A4", 0.3), ("D5", 0.1)]:
    note("harp", p, EV["overlap_click"], 1.9, 0.60, pan)
note("upright_bass_pizz", "D2", EV["overlap_click"], 1.3, 0.72, 0.0, 1.5)

# Gentle sparse pulse under explanation (9.80 - 13.50, softly ducked)
for i, p in enumerate(["F#4", "A4", "B4", "A4", "F#4", "E4"]):
    note("kalimba", p, 9.85 + i * 0.60, 1.0, 0.40, (-1) ** i * 0.2)

# Return pulse + Fable Knock kalimba (13.60 - 18.00)
for i, p in enumerate(["D4", "F#4", "A4", "D5"]):
    note("kalimba", p, 13.60 + i * 0.54, 0.9, 0.48, -0.2)
note("kalimba", "A4", EV["knock2"] + 0.24, 1.2, 0.62, -0.1, 2.5)
note("kalimba", "F#5", EV["knock2"] + 0.50, 1.3, 0.62, 0.1, 2.5)
cues.append({"t": round(EV["knock2"] + 0.24, 3), "end": round(EV["knock2"] + 1.80, 3), "label": "fable_knock_kalimba_A4_F#5", "gain_db": 0, "pan": 0, "source": "pluck.py kalimba"})

mus = mus + SM.room(mus.astype(np.float32), size=0.40, mix=0.30).astype(np.float64)[:N]
mus_env = env([
    (0.0, 0.0), (2.15, 0.0), (2.25, 1.0),
    (6.35, 1.0), (6.55, 0.35), (7.30, 0.35), (7.35, 1.0),
    (9.65, 1.0), (9.85, 0.42), (13.10, 0.42), (13.50, 0.95),
    (17.75, 0.95), (17.98, 0.0), (DUR, 0.0),
])
mus *= mus_env[:, None]

# Duck music cleanly under Zico's speech
vmask = np.convolve(np.abs(zico), np.ones(round(0.14 * SR)) / round(0.14 * SR), mode="same")
vmask = np.clip(vmask / (np.percentile(vmask, 90) * 0.32 + 1e-9), 0, 1)
mus *= (1 - 0.55 * vmask)[:, None]

# Level balance: voice dominant (-16 LUFS), SFX punchy (-24), music bed (-31)
voice_m = lufs_gain(voice, -16.0)
sfx_m = lufs_gain(sfx, -24.0)
mus_m = lufs_gain(mus, -31.0)
mix = voice_m + sfx_m + mus_m + amb

# Subtle tail fade at 17.97s for click-free loop
f_out = round(0.03 * SR)
mix[-f_out:] *= np.linspace(1, 0, f_out)[:, None]

sf.write(str(ROOT / "mix_raw.wav"), np.clip(mix, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), np.clip(sfx_m + amb, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), np.clip(mus_m, -0.99, 0.99), SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"audio stems built: {len(cues)} cues, {DUR:.2f}s")
