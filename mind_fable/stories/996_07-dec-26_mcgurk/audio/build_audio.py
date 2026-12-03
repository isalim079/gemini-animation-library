#!/usr/bin/env python3
"""Soundtrack for 996_07-dec-26_mcgurk ("What Sound Did You Hear?"). Every cue time comes from ../timeline.json.

Stems: voice (Zico), tv (the SAME "bah bah bah" samples both plays, through a small TV-speaker EQ), room tone + TV hum,
Foley (real CC0 / CC-BY recordings, see sources_openverse.json), music (original pluck score: kalimba, pizz bass, harp —
lemo pluck.py physical models), Fable Knock (two real wood knocks + kalimba A4 → F#5).
Music is OFF during both TV plays, the designed silence and the start of the Zico Look (master guide §12.2).
Writes mix_raw.wav, sfx_only.wav, music_only.wav, cues_placed.json. Run with the lemo-opuscar venv.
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
from core.audio import sampler as SM  # noqa: E402  (room(): decorrelated convolution reverb)

RAW = ROOT / "raw"
TT = WS / "tiny_transistor/stories"
R994, R996 = TT / "994_04-dec-26_1947_origin/audio/raw", TT / "996_01-dec-26_line_short/audio/raw"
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
        g = np.gcd(sr, SR); y = signal.resample_poly(y, SR // g, sr // g)
    s = y[round(start * SR): (len(y) if end is None else round(end * SR))].copy()
    if semis:
        s = signal.resample(s, max(16, round(len(s) / 2 ** (semis / 12))))
    if hp and len(s) > 64: s = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), s)
    if lp and len(s) > 64: s = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), s)
    if snap and len(s) > 480:
        h = np.where(np.abs(s) >= .15 * np.max(np.abs(s)))[0]
        if len(h): s = s[max(0, h[0] - round(.003 * SR)):]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1: s[:a] *= np.linspace(0, 1, a)
    if b > 1: s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * 10 ** (-3 / 20) if pk > 1e-9 else s


def tile(seg, length, cf=.4):
    out = np.zeros(length); c = round(cf * SR); step = len(seg) - c; pos = 0
    while pos < length:
        n = min(len(seg), length - pos); w = np.ones(n)
        if pos > 0: w[:min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length: w[-c:] = np.linspace(1, 0, c)
        out[pos:pos + n] += seg[:n] * w; pos += step
    return out


def put(buf, x, at, gain_db, pan=0.0):
    s = round(at * SR)
    if s < 0: x = x[-s:]; s = 0
    n = min(len(x), len(buf) - s)
    if n <= 0: return 0
    g = 10 ** (gain_db / 20); p = float(np.clip(pan, -.85, .85))
    buf[s:s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s:s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    return n


def env(points, length=N):
    xs, ys = zip(*points); return np.interp(np.arange(length) / SR, xs, ys)


def lufs_gain(x, target):  # simple K-weight-free RMS match (fine for relative stem levels)
    r = np.sqrt(np.mean(x ** 2)) + 1e-12
    return x * (10 ** (target / 20) / r)


cues = []
def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({"t": round(at, 3), "end": round(at + n / SR, 3), "label": label, "gain_db": gain, "pan": pan, "source": src, **({"on": on} if on else {})})


# ------------------------------------------------------------------ voice + TV
zico, _ = sf.read(str(PROJ / "voice/zico.wav")); tvv, _ = sf.read(str(PROJ / "voice/tv.wav"))
zico = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), zico[:N])
zico += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), zico) * .26   # presence ≈ +2 dB
tvv = tvv[:N]
tv_proc = signal.sosfilt(signal.butter(2, [170, 7200], "bandpass", fs=SR, output="sos"), tvv)     # TV speaker
ir = np.exp(-np.arange(round(.18 * SR)) / (.035 * SR)) * np.random.default_rng(3).standard_normal(round(.18 * SR)) * .08
ir[0] = 1.0
tv_proc = signal.fftconvolve(tv_proc, ir)[:N]                                                        # small living room
speech = np.abs(zico); spk = np.percentile(speech[speech > 1e-4], 99)
voice = np.zeros((N, 2)); put(voice, zico / spk * .7, 0, 0, 0)
tvst = np.zeros((N, 2)); put(tvst, tv_proc / (np.max(np.abs(tv_proc)) + 1e-9) * .72, 0, -1.0, .12)

# ------------------------------------------------------------------ beds: room tone always, TV hum in the den, air in the mind set
in_mind = np.zeros(N)
for s in TL["shots"]:
    if s["set"] == "mind": in_mind[round(s["T0"] * SR):round(s["T1"] * SR)] = 1
k = round(.3 * SR); in_mind = np.convolve(in_mind, np.ones(k) / k, mode="same")
amb = np.zeros((N, 2))
rl = tile(load(R996 / "room_tone_1.wav", 2.0, 14.0, hp=60, lp=9000), N); rr = tile(load(R996 / "room_tone_1.wav", 16.0, 28.0, hp=60, lp=9000), N)
hum = tile(load(R994 / "oscilloscope_buzz_1.wav", 1.0, 7.0, hp=50, lp=1400), N)
air = tile(load(R994 / "space_hum_1.wav", 2.0, 12.0, hp=60, lp=1800), N)
s0, s1 = EV["silence"]
hum_env = env([(0, 1), (s0 - .1, 1), (s0 + .25, .35), (s1, .35), (s1 + .2, 1), (DUR, 1)])
amb[:, 0] += rl * 10 ** (-27 / 20) + (hum * hum_env * 10 ** (-38 / 20)) * (1 - in_mind) + air * in_mind * 10 ** (-31 / 20)
amb[:, 1] += rr * 10 ** (-27 / 20) + (hum * hum_env * 10 ** (-38 / 20)) * (1 - in_mind) + air * in_mind * 10 ** (-31 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "room_tone_living_room + tv_hum / mind_air", "gain_db": -27, "pan": 0, "source": "room_tone_1.wav, oscilloscope_buzz_1.wav, space_hum_1.wav"})

# ------------------------------------------------------------------ Foley on the frame (±1 f)
sfx = np.zeros((N, 2))
cue(sfx, load(RAW / "cloth_whoosh_2.wav", 0.0, .55, fo=.15, hp=150), 0.0, -9, .0, "blindfold_yank_cloth", "cloth_whoosh_2.wav", "yank")
cue(sfx, load(RAW / "fabric_rustle_1.wav", 0.0, .28, fo=.08, hp=200), EV["blindfold_land"] - .01, -17, .45, "blindfold_lands_floor", "fabric_rustle_1.wav", "blindfold_land")
cue(sfx, load(RAW / "cushion_sit_1.wav", 0.0, .55, fo=.15, hp=90), EV["lean"], -15, -.1, "pouf_creak_lean_in", "cushion_sit_1.wav", "lean")
cue(sfx, load(RAW / "cloth_whoosh_1.wav", .25, .72, fo=.12, hp=150), EV["lunge"] - .1, -13, 0, "lunge_hoodie_whoosh", "cloth_whoosh_1.wav", "lunge")
cue(sfx, load(RAW / "hand_slap_0.wav", 0, .5, snap=True, fo=.12), EV["slap"], -4, -.18, "hand_slap_screen_L", "hand_slap_0.wav", "slap")
cue(sfx, load(RAW / "hand_slap_1.wav", 0, .3, snap=True, fo=.08), EV["slap"] + .012, -6, .18, "hand_slap_screen_R", "hand_slap_1.wav", "slap")
cue(sfx, load(RAW / "wood_knock_1.wav", .06, .32, snap=True, semis=-7, lp=900), EV["slap"], -12, 0, "screen_body_thump", "wood_knock_1.wav", "slap")
cue(sfx, load(RAW / "fabric_rustle_0.wav", .78, 1.25, fo=.12, hp=200), 8.30, -20, 0, "arms_spread_cloth", "fabric_rustle_0.wav")
cue(sfx, load(MK / "mk-1489_air-woosh.wav", 0.0, .75, lp=4200, fo=.05), EV["smash"] - .70, -12, 0, "ear_mouth_fly_whoosh", "mk-1489_air-woosh.wav")
cue(sfx, load(R994 / "paper_crumple_0.wav", 0, .55, snap=True, hp=180, fo=.15), EV["smash"], -7, 0, "smash_paper_crush", "paper_crumple_0.wav", "smash")
cue(sfx, load(RAW / "wood_knock_2.wav", .18, .5, snap=True, semis=-5, lp=1500), EV["smash"], -9, 0, "smash_body_thump", "wood_knock_2.wav", "smash")
cue(sfx, load(MK / "mk-2183_glass-hitting-a-metal.wav", 0, .45, snap=True, semis=5, fo=.2), EV["smash"] + .12, -22, .1, "idea_tick", "mk-2183_glass-hitting-a-metal.wav")
for i, (t, st) in enumerate([(EV["tap1"], .21), (EV["tap2"], .49)]):
    cue(sfx, load(RAW / "wood_knock_0.wav", st, st + .18, snap=True, semis=6, hp=400, fo=.06), t, -21, .1, f"head_tap_{i+1}", "wood_knock_0.wav", f"tap{i+1}")
cue(sfx, load(R996 / "breath_0.wav", .1, .9, fi=.1, fo=.2, hp=150), EV["look"] - .1, -27, 0, "breath_before_secret", "breath_0.wav", "look")
cue(sfx, load(R994 / "paper_flip_0.wav", 1.0, 1.45, fo=.1, hp=250), EV["ba_in"], -17, -.25, "BA_card_slide_in", "paper_flip_0.wav", "ba_in")
cue(sfx, load(R994 / "paper_crumple_1.wav", 0, .35, snap=True, hp=250, fo=.1), 21.0, -21, 0, "brain_chew_paper", "paper_crumple_1.wav")
cue(sfx, load(R994 / "paper_flip_1.wav", 0, .4, snap=True, hp=250, fo=.1), EV["da_out"], -16, .25, "DA_card_pop_out", "paper_flip_1.wav", "da_out")
cue(sfx, load(RAW / "fabric_rustle_1.wav", .2, .85, fo=.15, hp=200), EV["blind_on0"], -17, 0, "blindfold_tie_on", "fabric_rustle_1.wav", "blind_on0")
cue(sfx, load(RAW / "cloth_whoosh_2.wav", .3, .62, fo=.1, hp=200), EV["point"] - .04, -20, .15, "point_arm_cloth", "cloth_whoosh_2.wav", "point")
# Fable Knock (§10.6): two real wood knocks + kalimba A4 → F#5
cue(sfx, load(RAW / "wood_knock_1.wav", .06, .24, snap=True, fo=.05), EV["knock1"], -11, -.05, "fable_knock_1", "wood_knock_1.wav", "knock1")
cue(sfx, load(RAW / "wood_knock_1.wav", .26, .44, snap=True, fo=.05), EV["knock2"], -12, .05, "fable_knock_2", "wood_knock_1.wav", "knock2")

# ------------------------------------------------------------------ music: original pluck score (100 bpm, D major), curiosity → playful → wonder
mus = np.zeros((N, 2))
def note(inst, pitch, t, dur, vel, pan, gain=0.0):
    x = P.pluck(inst, pitch, dur, vel=vel).astype(np.float64); put(mus, x, t, gain, pan)
beat = .6
# m1: curiosity under "You heard DA, right?" (5.0 → silence)
for i, (p, b) in enumerate([("D4", 0), ("A4", 1), ("F#4", 2), ("A4", 3), ("E4", 4)]):
    note("kalimba", p, 5.05 + b * beat, 1.2, .55, -.3)
for b, p in [(0, "D2"), (2, "A2"), (4, "B1")]:
    note("upright_bass_pizz", p, 5.05 + b * beat, 1.0, .6, .1)
# m2: playful from the laugh through the smash (swell + hit on the smash), out before the Zico Look
t0 = 11.05
for i in range(10):
    t = t0 + i * beat
    note("kalimba", ["F#4", "A4", "D5", "A4", "G4", "B4", "E5", "B4", "A4", "C#5"][i], t, .9, .5 + .04 * (i % 2), -.25)
    if i % 2 == 0: note("upright_bass_pizz", ["D2", "G1", "A1", "D2", "A1"][i // 2], t, .9, .62, .1)
for p, pan in [("D4", -.3), ("F#4", 0), ("A4", .3), ("D5", .15)]:
    note("harp", p, EV["smash"], 2.6, .62, pan)
note("upright_bass_pizz", "D2", EV["smash"], 1.6, .8, 0, 2)
for i, p in enumerate(["A4", "F#4", "D4"]):
    note("kalimba", p, EV["smash"] + .9 + i * .3, 1.0, .42, .2)
# m3: wonder under "you hear what your brain thinks it heard"
for i, p in enumerate(["D4", "F#4", "B4", "A4", "F#4", "E4", "D4"]):
    note("harp", p, 20.05 + i * .42, 1.6, .45, (-1) ** i * .25)
note("upright_bass_pizz", "B1", 20.05, 1.4, .5, 0); note("upright_bass_pizz", "G1", 21.3, 1.4, .5, 0); note("upright_bass_pizz", "A1", 22.2, 1.4, .5, 0)
# Fable Knock kalimba
note("kalimba", "A4", EV["knock2"] + .25, 1.4, .62, -.1, 3); note("kalimba", "F#5", EV["knock2"] + .55, 1.8, .62, .1, 3)
cues.append({"t": EV["knock2"] + .25, "end": EV["knock2"] + 2.3, "label": "fable_knock_kalimba_A4_F#5", "gain_db": 0, "pan": 0, "source": "pluck.py kalimba (modal synthesis)"})
mus_env = env([(0, 0), (4.95, 0), (5.05, 1), (s0 - .15, 1), (s0, 0), (10.95, 0), (11.05, 1), (EV["look"] - .25, 1), (EV["look"], 0),
               (19.95, 0), (20.05, .9), (DUR, .9)])
mus = mus + SM.room(mus.astype(np.float32), size=.42, mix=.32).astype(np.float64)[:N] * 1.0
mus *= mus_env[:, None]
# duck 6 dB under Zico's voice, sit 12–16 dB under it
vmask = np.convolve(np.abs(zico), np.ones(round(.15 * SR)) / round(.15 * SR), mode="same"); vmask = np.clip(vmask / (np.percentile(vmask, 90) * .3 + 1e-9), 0, 1)
mus *= (1 - .5 * vmask)[:, None]
mus = mus / (np.sqrt(np.mean(mus[mus_env > .5] ** 2)) + 1e-9) * (np.sqrt(np.mean(voice[np.abs(voice[:, 0]) > 1e-3] ** 2)) * 10 ** (-14 / 20))
for c in TL["lines"]:
    pass

# stereo room for ambience (decorrelated early reflections) and a felt sub under the smash
amb = amb + SM.room(amb.astype(np.float32), size=.3, mix=.5).astype(np.float64)[:N] * .6
tt = np.arange(round(.9 * SR)) / SR
sub = np.sin(2 * np.pi * (58 - 18 * tt) * tt) * np.exp(-tt / .28) * (1 - np.exp(-tt / .004))
cue(sfx, sub / np.max(np.abs(sub)) * .7, EV["smash"], -8, 0, "smash_sub_drop", "synth sine 58→42 Hz (felt low end)", "smash")
cue(sfx, sub / np.max(np.abs(sub)) * .7, EV["slap"], -14, 0, "slap_sub", "synth sine 58→42 Hz", "slap")
mix = voice + tvst + amb + sfx + mus
fade = round(.004 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]   # the cut on "and—" is hard, but click-free
pk = np.max(np.abs(mix))
mix *= .89 / pk
sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), np.clip((sfx + amb) * .89 / pk, -.99, .99), SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), np.clip(mus * .89 / pk, -.99, .99), SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(sorted(cues, key=lambda c: c["t"]), indent=2))
print(f"mix_raw.wav {DUR:.2f}s, {len(cues)} cues")
