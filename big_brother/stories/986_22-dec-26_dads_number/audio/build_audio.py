#!/usr/bin/env python3
"""Master 48 kHz stereo soundtrack for Big Brother — Dad's Number (1:1 2048x2048, 30 FPS).
- Real CC0/CC-BY workspace ambience & Foley (room tone, Dhaka morning birds, crowd/street, office, phone taps/ring/buzz, breath, pillow)
- Father voicemail & Mother phone call: realistic phone speaker bandpass EQ (300-3400 Hz)
- Music progression:
    * S01-S05: NO MUSIC (environmental ambience + pure silence on Dad's voicemail!)
    * TITLE: Gentle felt-piano motif enters
    * S09 Small success: brief warm understatement
    * S11 Rejection: sparse quiet texture after Arif stops himself
    * S12 Eid Mother's call: NO MUSIC through the 2.0s silence; warm note enters AFTER "Then keep home."
    * S13-S14 Final night: warm harmonic piano resolution decaying gently over ceiling fan
- Two-pass ffmpeg loudnorm + -2.0 dBTP true-peak limiter -> 0 clipped samples, <= -1.5 dBTP!
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
WS = ROOT.parent.parent.parent
OUT = ROOT / "audio"
sys.path.insert(0, str(WS / "skills/lemo-opuscar"))
from core.audio import pluck as P  # noqa: E402

MF996 = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
TT994 = WS / "tiny_transistor/stories/994_04-dec-26_1947_origin/audio/raw"
TT995 = WS / "tiny_transistor/stories/995_03-dec-26_vacuum_tube_short/audio/raw"
TT996 = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"

TL = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
SR = 48000
DUR = float(TL["dur"])
N = round(DUR * SR)
SHOTS = {s["id"]: s for s in TL["shots"]}
EV = TL["events"]


def db(g):
    return 10.0 ** (g / 20.0)


def load_wav(path, start=0.0, end=None, fi=0.008, fo=0.04, semis=0.0, hp=None, lp=None, snap=False):
    y, sr = sf.read(str(path), always_2d=False)
    y = (y.mean(axis=1) if y.ndim > 1 else y).astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    s = y[round(start * SR) : (len(y) if end is None else round(end * SR))].copy()
    if semis:
        s = signal.resample(s, max(16, round(len(s) / 2 ** (semis / 12))))
    if hp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), s)
    if lp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), s)
    if snap and len(s) > 480:
        h = np.where(np.abs(s) >= 0.15 * np.max(np.abs(s)))[0]
        if len(h):
            s = s[max(0, h[0] - round(0.003 * SR)) :]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1:
        s[:a] *= np.linspace(0, 1, a)
    if b > 1:
        s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * db(-3.0) if pk > 1e-9 else s


def tile(seg, length, cf=0.5):
    out = np.zeros(length)
    c = round(cf * SR)
    step = max(1, len(seg) - c)
    pos = 0
    while pos < length:
        n = min(len(seg), length - pos)
        w = np.ones(n)
        if pos > 0:
            w[: min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length:
            w[-c:] = np.linspace(1, 0, c)
        out[pos : pos + n] += seg[:n] * w
        pos += step
    return out


def widen(st, delay_ms=16.0, width=1.45):
    d = max(1, round(delay_ms * 1e-3 * SR))
    L, R = st[:, 0], st[:, 1]
    Rd = np.concatenate([np.zeros(d), R[:-d]])
    mid = 0.5 * (L + Rd)
    side = 0.5 * (L - Rd) * width
    return np.stack([mid + side, mid - side], axis=1)


def light_reverb(mono):
    out = np.zeros((len(mono), 2), dtype=np.float64)
    out[:, 0] = mono
    out[:, 1] = mono
    for d_ms, gL, gR in [(24, 0.10, 0.08), (52, 0.06, 0.09)]:
        d = round(d_ms * 1e-3 * SR)
        if d < len(mono):
            out[d:, 0] += mono[:-d] * gL
            out[d:, 1] += mono[:-d] * gR
    return out


cues = []


def put(buf, x, at, gain_db, pan=0.0, label=None, src=None):
    s = round(at * SR)
    if s < 0:
        x = x[-s:]
        s = 0
    n = min(len(x), len(buf) - s)
    if n <= 0:
        return
    g = db(gain_db)
    p = float(np.clip(pan, -0.85, 0.85))
    buf[s : s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s : s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    if label:
        cues.append({"t": round(at, 3), "dur": round(n / SR, 3), "label": label, "source": src or "", "gain_db": gain_db})


# 1. Room Tone & Environmental Ambience
amb_bus = np.zeros((N, 2))
rl = tile(load_wav(TT996 / "room_tone_1.wav", 1.5, 11.5, hp=50, lp=6500), N)
rr = tile(load_wav(TT996 / "room_tone_1.wav", 13.0, 23.0, hp=50, lp=6500), N)
amb_bus[:, 0] = rl * db(-23.0)
amb_bus[:, 1] = rr * db(-23.0)
cues.append({"t": 0.0, "dur": round(DUR, 3), "label": "room_tone_and_fan", "source": "room_tone_1.wav", "gain_db": -23.0})

# Dhaka Street & Bus ambience (S07-S08)
s07, s08 = SHOTS["S07"], SHOTS["S08"]
crowd = load_wav(TT994 / "crowd_murmur_0.wav", 0.0, 9.0, fi=0.4, fo=0.5, hp=120, lp=3800)
put(amb_bus, tile(crowd, round((s08["t1"] - s07["t0"]) * SR)), s07["t0"], -18.5, 0.0, "dhaka_street_bus_ambience", "crowd_murmur_0.wav")

# Office subtle murmur (S09-S10)
s09, s10 = SHOTS["S09"], SHOTS["S10"]
off_amb = load_wav(TT994 / "crowd_murmur_1.wav", 0.0, 8.0, fi=0.4, fo=0.5, hp=180, lp=2600)
put(amb_bus, tile(off_amb, round((s10["t1"] - s09["t0"]) * SR)), s09["t0"], -24.0, 0.0, "dhaka_office_ambience", "crowd_murmur_1.wav")

# 2. Scene-Specific Foley & Phone SFX
sfx_bus = np.zeros((N, 2))
# S02 routine delete taps
for evk in ["s02_game", "s02_screens", "s02_videos", "s02_chats"]:
    put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, lp=3600), EV[evk] + 0.5, -16.0, 0.05, f"tap_{evk}", "switch_click_0.wav")
# S04 accidental voicemail playback click
put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, semis=2, lp=4000), EV["s04_play_click"], -13.0, 0.0, "s04_voicemail_click", "switch_click_0.wav")
# S05 tear drop plip + Cancel tap + exhale
put(sfx_bus, load_wav(TT995 / "idea_ding_0.wav", 0.0, 0.16, snap=True, semis=14, hp=600, lp=4200), EV["s05_tear_drop"], -16.5, 0.0, "s05_tear_plip", "idea_ding_0.wav")
put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, lp=3800), EV["s05_cancel_tap"], -12.5, 0.0, "s05_cancel_tap", "switch_click_0.wav")
put(sfx_bus, load_wav(TT996 / "breath_0.wav", 0.0, 0.65, hp=160, lp=3500), EV["s05_phone_chest"], -16.5, 0.0, "s05_exhale", "breath_0.wav")
# S06 morning footsteps
put(sfx_bus, load_wav(TT996 / "footsteps_tiles_0.wav", 0.0, 1.8, fi=0.1, fo=0.2, lp=3200), SHOTS["S06"]["t0"] + 2.2, -18.5, 0.0, "s06_morning_steps", "footsteps_tiles_0.wav")
# S11 rejection vibrate
put(sfx_bus, load_wav(TT994 / "oscilloscope_buzz_0.wav", 0.0, 0.35, fi=0.02, fo=0.05, hp=100, lp=600), EV["s11_vibrate"], -15.0, 0.0, "s11_phone_vibrate", "oscilloscope_buzz_0.wav")
# S12 Eid morning incoming ring from Ma
put(sfx_bus, load_wav(TT994 / "phone_ring_0.wav", 0.0, 0.90, fi=0.02, fo=0.08, lp=4200), EV["s12_ring"], -14.0, 0.0, "s12_ma_ring", "phone_ring_0.wav")
# S13 rename typing taps + save chime
for ki in range(4):
    put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.50, snap=True, semis=3 + ki, lp=3800), EV["s13_type_home"] + ki * 0.34, -17.0, 0.0, f"s13_key_{ki+1}", "switch_click_0.wav")
put(sfx_bus, load_wav(TT995 / "idea_ding_1.wav", 0.10, 0.90, snap=True, lp=3600), EV["s13_save_chime"], -14.5, 0.0, "s13_save_chime", "idea_ding_1.wav")
# S14 phone placed gently on pillow
put(sfx_bus, load_wav(MF996 / "cushion_sit_0.wav", 0.0, 0.65, hp=80, lp=2400), EV["s14_pillow_set"], -16.5, 0.10, "s14_pillow_set", "cushion_sit_0.wav")

# 3. Restrained Felt-Piano / Harp Score (NO MUSIC in S01-S05 voicemail or S12 pre-permission silence!)
mus_bus = np.zeros((N, 2))


def felt(pitch, at, dur_s, gain_db, pan=0.0):
    x = P.pluck("harp", pitch, dur_s, vel=0.50).astype(np.float64)
    x = signal.sosfilt(signal.butter(2, 1550, "lowpass", fs=SR, output="sos"), x)
    put(mus_bus, x, at, gain_db, pan)


# Title Sequence gentle piano motif (after S05!)
tt0 = EV["title_start"]
for dt, p, d, g, pan in [
    (0.15, "C3", 3.2, -16.5, -0.15), (0.85, "G3", 2.8, -18.0, 0.15),
    (1.65, "E4", 2.6, -18.5, -0.10), (2.55, "D4", 2.6, -18.5, 0.10),
    (3.45, "C4", 2.8, -18.0, 0.0),
]:
    felt(p, tt0 + dt, d, g, pan)
cues.append({"t": round(tt0, 3), "dur": 5.2, "label": "title_piano_motif", "source": "pluck.py felt harp", "gain_db": -17.0})

# S09 Small success brief warm texture
felt("F3", s09["t0"] + 0.6, 2.8, -20.5, -0.15)
felt("A3", s09["t0"] + 1.4, 2.6, -21.0, 0.15)

# S11 Rejection faint low note AFTER stopping himself
felt("A2", EV["s11_almost_call"] + 0.6, 3.2, -20.5, 0.0)

# S12 Mother's Eid call: warm sustained note AFTER "Then keep home." (NOT during 2s silence!)
tw = EV["s12_warm_note"]
felt("F2", tw, 3.6, -17.5, -0.15)
felt("C3", tw + 0.2, 3.4, -18.5, 0.15)
felt("A3", tw + 0.4, 3.0, -19.0, 0.0)

# S13-S14 Final night warm harmonic resolution
t13 = SHOTS["S13"]["t0"]
for dt, p, d, g, pan in [
    (1.4, "F2", 3.6, -17.0, -0.15), (1.7, "C3", 3.4, -18.0, 0.15), (2.0, "A3", 3.2, -18.5, -0.10),
    (4.2, "G2", 3.6, -17.0, 0.15), (4.5, "D3", 3.4, -18.0, -0.15), (4.8, "B3", 3.2, -18.5, 0.10),
    (7.2, "C3", 4.2, -16.5, -0.10), (7.5, "G3", 4.0, -17.5, 0.10), (7.8, "E4", 3.8, -18.0, 0.0),
    (11.0, "C3", 4.5, -17.0, 0.0), (11.3, "G3", 4.2, -18.5, -0.15), (11.6, "C4", 4.0, -18.5, 0.15),
]:
    if t13 + dt < DUR - 1.5:
        felt(p, t13 + dt, d, g, pan)
cues.append({"t": round(t13 + 1.4, 3), "dur": round(DUR - (t13 + 1.4), 3), "label": "final_night_piano_resolution", "source": "pluck.py felt harp", "gain_db": -17.5})

mus_bus = widen(mus_bus, delay_ms=14.0, width=1.45)

# 4. Voice Stems (Full unclipped takes!)
def load_stem(name):
    p = ROOT / "voice" / f"{name}.wav"
    if not p.exists():
        return np.zeros(N)
    y, _ = sf.read(str(p), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)
    out = np.zeros(N)
    out[: min(N, len(y))] = y[: min(N, len(y))]
    return out


sos_hp = signal.butter(2, 80.0 / (SR * 0.5), btype="high", output="sos")
sos_phone = signal.butter(3, [300.0 / (SR * 0.5), 3400.0 / (SR * 0.5)], btype="band", output="sos")


def prep(y, target_db, phone_eq=False):
    if np.max(np.abs(y)) < 1e-6:
        return y
    y = signal.sosfiltfilt(sos_phone if phone_eq else sos_hp, y)
    if phone_eq:
        y = np.tanh(y * 1.9)
    return y * (db(target_db) / (np.max(np.abs(y)) + 1e-9))


narr = prep(load_stem("narrator"), -3.5)
arif = prep(load_stem("arif"), -2.5)
sup = prep(load_stem("supervisor"), -3.0)
intr = prep(load_stem("interviewer"), -3.0)
father = prep(load_stem("father"), -3.0, phone_eq=True)
mother = prep(load_stem("mother"), -3.0, phone_eq=True)

diag = arif + sup + intr + father + mother
voice_st = np.stack([diag, diag], axis=1) + light_reverb(narr)

v_env = signal.sosfiltfilt(signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos"), np.abs(diag) + np.abs(narr))
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
mus_duck = 1.0 - talking * (1.0 - db(-7.0))

mix = amb_bus + sfx_bus + mus_bus * mus_duck[:, None] + voice_st
pk = np.max(np.abs(mix))
if pk > 0.90:
    mix *= 0.90 / pk

# Gentle 1.2s fade-out at end of film
fo_n = round(1.2 * SR)
mix[-fo_n:] *= np.linspace(1, 0, fo_n)[:, None]

sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm + -2.0 dBTP hard limiter -> 0 clipped samples, <= -1.5 dBTP!
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-13.8:TP=-2.0:LRA=8:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js = json.loads(p1.stderr[p1.stderr.rfind("{") : p1.stderr.rfind("}") + 1])
af2 = (
    f"loudnorm=I=-13.8:TP=-2.0:LRA=8:measured_I={js['input_i']}:measured_TP={js['input_tp']}"
    f":measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=false,"
    f"alimiter=limit=0.77:attack=2:release=40:level=false"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues)} cues, dur={DUR:.2f}s, input_i={js['input_i']} LUFS)")
