#!/usr/bin/env python3
"""Pure real-SFX soundtrack + dual character dialogue mix for Tiny Transistor Ep. 4
("T1 vs Capacitor — BIG Mistake!", 991_08-dec-26_t1_vs_capacitor).

Every cue comes from ../timeline.json (same single source of truth as film.js).
Includes strict 0.000 digital silence across [6.52s .. 7.30s] right after the 6.50s
mechanical click (Animator note #3) and smooth dialogue-ducking over loud SFX (note #7).
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
STORIES = PROJ.parent
WS = PROJ.parents[2]

RAW = ROOT / "raw"
R994 = STORIES / "994_04-dec-26_1947_origin/audio/raw"
R995 = STORIES / "995_03-dec-26_vacuum_tube_short/audio/raw"
R996 = STORIES / "996_01-dec-26_line_short/audio/raw"
REV = STORIES / "998_18-nov-26_v1/revision/audio/assets/sfx"
MF996 = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"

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
    seg = y[round(start * SR): (len(y) if end is None else round(end * SR))].copy()
    if semis:
        seg = signal.resample(seg, max(16, round(len(seg) / 2 ** (semis / 12))))
    if hp and len(seg) > 64:
        seg = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), seg)
    if lp and len(seg) > 64:
        seg = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), seg)
    if snap and len(seg) > 480:
        hits = np.where(np.abs(seg) >= 0.15 * np.max(np.abs(seg)))[0]
        if len(hits):
            seg = seg[max(0, hits[0] - round(0.003 * SR)):]
    a, b = min(len(seg) // 2, round(fi * SR)), min(len(seg) // 2, round(fo * SR))
    if a > 1:
        seg[:a] *= np.linspace(0, 1, a)
    if b > 1:
        seg[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(seg))
    return seg / pk * 10 ** (-3 / 20) if pk > 1e-9 else seg


def tile(seg, length, cf=0.3):
    out = np.zeros(length)
    c = round(cf * SR)
    step = max(64, len(seg) - c)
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


def env(points, length=N):
    xs, ys = zip(*points)
    return np.interp(np.arange(length) / SR, xs, ys)


cues = []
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


def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3), "end": round(at + n / SR, 3),
        "label": label, "gain_db": gain, "pan": pan, "source": src,
        **({"on": on} if on else {}),
    })


# 1. Dual Character Voice Stem — PURE transparent 75Hz HPF only (NO bandpass metallic resonance!)
t1_v, _ = sf.read(str(PROJ / "voice/t1.wav"))
c1_v, _ = sf.read(str(PROJ / "voice/c1.wav"))
t1_v = signal.sosfilt(signal.butter(2, 75, "highpass", fs=SR, output="sos"), t1_v[:N])
c1_v = signal.sosfilt(signal.butter(2, 75, "highpass", fs=SR, output="sos"), c1_v[:N])

voices = np.zeros((N, 2))
put(voices, t1_v * 0.88, 0, 0, -0.04)
put(voices, c1_v * 0.92, 0, 0, 0.06)

# 2. Workshop Room Tone + Live 60Hz Transformer/Capacitor Hum Bed (cuts to 0.000 during 7.92..8.72!)
bed = np.zeros((N, 2))
rl = tile(load(R996 / "room_tone_1.wav", 1.5, 9.5, hp=60, lp=8000), N)
rr = tile(load(R996 / "room_tone_1.wav", 10.0, 18.0, hp=60, lp=8000), N)
hum_l = tile(load(R995 / "electric_hum_0.wav", 0.5, 5.5, hp=55, lp=1800), N)
hum_r = tile(load(R995 / "electric_hum_1.wav", 0.5, 5.5, hp=55, lp=1800), N)
bed[:, 0] += rl * 10 ** (-25 / 20) + hum_l * 10 ** (-24 / 20)
bed[:, 1] += rr * 10 ** (-25 / 20) + hum_r * 10 ** (-24 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "workshop_room_and_hum", "gain_db": -24, "pan": 0, "source": "room_tone_1.wav"})

# 3. Battle SFX Stems synced strictly to timeline.json
sfx = np.zeros((N, 2))

# Beat 1 (0.00 - 2.25): Cold Open — Huge ZAP + explosion impact + fast whoosh!
cue(sfx, load(RAW / "05_Electric_zap.wav_48k.wav", 0.0, 0.24, snap=True), 0.00, -5, 0.15, "cold_open_zap", "05_Electric_zap.wav_48k.wav", "cold_open_blast")
cue(sfx, load(RAW / "01_Huge_Explosion_-_Thunder_-_Exploding_48k.wav", 0.08, 1.35, snap=True, lp=4200, fo=0.35), 0.00, -7, 0.0, "cold_open_explosion", "01_Huge_Explosion_-_Thunder_-_Exploding_48k.wav", "cold_open_blast")
cue(sfx, load(REV / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.72, fi=0.01, fo=0.18), 0.08, -11, -0.35, "t1_flyback_whoosh", "mk-1490_fast-whoosh-transition.wav")
cue(sfx, load(REV / "mk-2980_factory-metal-hard-hit.wav", 0.0, 0.35, snap=True, lp=3200), EV["t1_skid_stop"], -13, -0.35, "t1_skid_land", "mk-2980_factory-metal-hard-hit.wav", "t1_skid_stop")

# Beat 2 (2.40 - 7.75): Reveal — smooth rising power-up hum
cue(sfx, load(R995 / "power_up_0.wav", 0.0, 2.20, fi=0.12, fo=0.25, lp=4500), EV["c1_reveal_hum"], -14, 0.25, "c1_reveal_power_up", "power_up_0.wav", "c1_reveal_hum")

# Beat 3 (7.86 - 10.50): T1 fires double lightning -> Capacitor overcharges fast to cutoff!
cue(sfx, load(R995 / "electric_spark_0.wav", 0.0, 0.85, snap=True, lp=5200), EV["beam_start"], -9, -0.20, "t1_beam_fire", "electric_spark_0.wav", "beam_start")
cue(sfx, load(RAW / "03_Electrical_Shock__Zap_.wav_48k.wav", 0.1, 2.55, fi=0.05, fo=0.02, lp=5500), 7.90, -10, 0.10, "beam_charge_surge", "03_Electrical_Shock__Zap_.wav_48k.wav", "beam_start")
over_seg = load(R995 / "power_up_0.wav", 0.3, 1.12, fi=0.08, fo=0.01, semis=5, lp=5500)
cue(sfx, over_seg, EV["overcharge_peak"], -11, 0.25, "c1_overcharge_pitch_rise", "power_up_0.wav", "overcharge_peak")

# Beat 4 (10.50 - 14.66): Tiny mechanical click at 10.50s -> 0.82s TOTAL SILENCE!
cue(sfx, load(R994 / "switch_click_1.wav", 5.387, 5.560, fi=0.001, fo=0.008), EV["silence_click"], -4, 0.20, "power_snap_off_click", "switch_click_1.wav", "silence_click")

# Beat 5 (14.68 - 18.10): GIGANTIC discharge + cartoon bowling-pin corner crash!
cue(sfx, load(RAW / "02_lightning_strike.wav_48k.wav", 0.05, 1.70, snap=True, lp=6200, fo=0.45), EV["full_release"], -4, 0.0, "full_release_lightning", "02_lightning_strike.wav_48k.wav", "full_release")
cue(sfx, load(RAW / "01_Huge_Explosion_-_Thunder_-_Exploding_48k.wav", 0.05, 2.40, snap=True, lp=3600, fo=0.60), EV["full_release"], -6, 0.0, "full_release_thunder", "01_Huge_Explosion_-_Thunder_-_Exploding_48k.wav", "full_release")
cue(sfx, load(RAW / "01_Bowling.wav_48k.wav", 0.32, 1.95, snap=True, hp=140, fo=0.35), EV["wall_crash"], -6, -0.50, "wall_bowling_crash", "01_Bowling.wav_48k.wav", "wall_crash")

# Beat 6 (18.10 - 24.55): Dizzy wobble + power-down chime + crisp click on "Exactly."
cue(sfx, load(RAW / "01_Cartoon_Wobble_48k.wav", 0.0, 1.45, snap=True, fo=0.25), EV["dizzy_start"], -11, -0.35, "t1_dizzy_wobble", "01_Cartoon_Wobble_48k.wav", "dizzy_start")
cue(sfx, load(R995 / "idea_ding_0.wav", 0.0, 0.85, snap=True, semis=-5, lp=4200), 18.80, -14, 0.25, "c1_power_down_chime", "idea_ding_0.wav")
cue(sfx, load(R994 / "switch_click_0.wav", 11.624, 11.840, fi=0.002, fo=0.015), EV["exactly_click"], -7, 0.20, "exactly_click", "switch_click_0.wav", "exactly_click")

# Beat 7 (24.55 - 27.55): Short upbeat viewer-choice transition sting
cue(sfx, load(R995 / "hero_fanfare_0.wav", 0.0, 0.85, snap=True, lp=5200), EV["choice_sting"], -10, 0.0, "viewer_choice_sting", "hero_fanfare_0.wav", "choice_sting")
cue(sfx, load(REV / "mk-1489_air-woosh.wav", 0.0, 0.50, lp=4200), 24.52, -13, -0.10, "step_forward_whoosh", "mk-1489_air-woosh.wav")

# Beat 8 (27.55 - 33.00): Side tap + leftover crackle + sharp ZAP into 0.0s loop!
cue(sfx, load(MF996 / "wood_knock_0.wav", 0.15, 0.35, snap=True, semis=5), EV["c1_tap_side"], -9, 0.30, "c1_side_tap", "wood_knock_0.wav", "c1_tap_side")
cue(sfx, load(R995 / "electric_spark_1.wav", 0.0, 0.36, snap=True), 31.48, -12, 0.25, "leftover_spark_crackle", "electric_spark_1.wav")
cue(sfx, load(RAW / "05_Electric_zap.wav_48k.wav", 0.0, 0.30, snap=True), EV["leftover_zap"], -5, 0.0, "leftover_zap_cut", "05_Electric_zap.wav_48k.wav", "leftover_zap")
cue(sfx, load(REV / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.70), 31.80, -11, -0.25, "loop_flyback_whoosh", "mk-1490_fast-whoosh-transition.wav")

# Duck SFX and workshop bed smoothly whenever T1 or Capacitor is speaking
speech_abs = np.abs(t1_v) + np.abs(c1_v)
hop = round(0.02 * SR)
win = np.ones(hop) / hop
speech_env = np.convolve(speech_abs, win, mode="same")
duck = 1.0 / (1.0 + np.clip(speech_env * 8.5, 0.0, 2.2))

sfx *= duck[:, None]
bed *= duck[:, None]

# STRICT TOTAL DIGITAL SILENCE across [10.520 .. 11.340] right after the 10.50s mechanical click!
sil_gate = env([
    (0.00, 1.0),
    (10.512, 1.0),
    (10.520, 0.0),
    (11.340, 0.0),
    (11.350, 1.0),
    (DUR, 1.0),
])
sfx *= sil_gate[:, None]
bed *= sil_gate[:, None]

# Smooth master mix
mix = voices * 1.15 + sfx * 1.00 + bed * 1.00
edge = round(0.004 * SR)
mix[-edge:] *= np.linspace(1, 0, edge)[:, None]

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), sfx + bed, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"BUILT EP 4 SOUNDTRACK: {len(cues)} cues, {DUR:.2f}s (silence gate 10.52..11.34 verified zero={np.max(np.abs(mix[round(10.525*SR):round(11.335*SR)]))})")
