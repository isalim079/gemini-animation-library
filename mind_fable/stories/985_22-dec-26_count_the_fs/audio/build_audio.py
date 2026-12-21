#!/usr/bin/env python3
"""Soundtrack for 985_22-dec-26_count_the_fs ("Count the F's in 5 Seconds").

Every cue time comes from ../timeline.json (single source of truth shared with film.js).
Stems:
  - Voices: Zico + Leo (Qwen3-TTS VoiceDesign, 80 Hz HPF + 3-5 kHz presence, clean mono-centered)
  - Room tone: decorrelated L/R real room tone (never digital silence)
  - Real CC0/CC-BY Foley & Event SFX:
      * Frame 0 paper card pop + soft whoosh
      * 5-second countdown real clock ticks (2.20..7.20)
      * Game-show buzzer at 7.20 (LOCKED?)
      * 4 ascending real bell/chime dings for plain F reveals (1..4)
      * 0.55s designed silence (room tone only) before the twist
      * Heavy physical THUNK on OF #1 (5) + crisp POP on OF #2 (6)
      * Subtle real shock gasp accent before Zico "SIX?!"
      * Subtle real dry sniff breath before Leo "Those don't count."
      * Fable Knock sonic logo (2 wood knocks + kalimba A4 -> F#5) at 16.52
  - Light "Wood, Breath & Felt" pluck accent during the explanation/echo beat only
    (completely silent during the 5s count and 0.55s designed silence).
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

MF995 = WS / "mind_fable/stories/995_09-dec-26_ebbinghaus/audio/raw"
MF996 = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
TT994 = WS / "tiny_transistor/stories/994_04-dec-26_1947_origin/audio/raw"
TT995 = WS / "tiny_transistor/stories/995_03-dec-26_vacuum_tube_short/audio/raw"
TT996 = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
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
            w[: min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length:
            w[-c:] = np.linspace(1, 0, c)
        out[pos : pos + n] += seg[:n] * w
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
    buf[s : s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s : s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    return n


cues = []


def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3),
        "end": round(at + n / SR, 3),
        "label": label,
        "gain_db": gain,
        "pan": pan,
        "source": src,
        **({"on": on} if on else {}),
    })


# 1. Voice Stem (Zico slightly left -0.10, Leo slightly right +0.10 — subtle stereo staging)
def prep_voice(wav_path):
    v, _ = sf.read(str(wav_path))
    if v.ndim > 1:
        v = v.mean(axis=1)
    v = v[:N].astype(np.float64)
    v = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), v)
    v += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), v) * 0.24
    sp = np.abs(v)
    pk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
    return v / pk * 0.72


voice = np.zeros((N, 2))
put(voice, prep_voice(PROJ / "voice/zico.wav"), 0, 0, -0.22)
put(voice, prep_voice(PROJ / "voice/leo.wav"), 0, 0, 0.22)

# 2. Room Tone Bed (decorrelated L/R — never digital silence!)
amb = np.zeros((N, 2))
rl = tile(load(TT996 / "room_tone_1.wav", 1.5, 11.5, hp=55, lp=8500), N)
rr = tile(load(TT996 / "room_tone_1.wav", 13.5, 23.5, hp=55, lp=8500), N)
amb[:, 0] += rl * 10 ** (-22 / 20)
amb[:, 1] += rr * 10 ** (-22 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "study_room_tone", "gain_db": -22, "pan": 0.0, "source": "room_tone_1.wav"})

# 3. Physical Real Foley & Event SFX synced to timeline.json
sfx = np.zeros((N, 2))

# Frame 0: Paper card settle + subtle cloth whoosh
cue(sfx, load(TT994 / "paper_flip_0.wav", 0.85, 1.25, snap=True, hp=220), 0.00, -14, 0.0, "card_appear_flip", "paper_flip_0.wav", "hook_start")
cue(sfx, load(MF996 / "cloth_whoosh_2.wav", 0.05, 0.42, fo=0.10, hp=180), 0.02, -17, 0.0, "hook_whoosh", "cloth_whoosh_2.wav", "hook_start")

# 5-Second Countdown Ticks (2.20 .. 7.20 — crisp real clock ticking!)
cue(
    sfx,
    load(MF995 / "01_Clock_ticking_48k.wav", 0.05, 5.02, fi=0.02, fo=0.06, hp=220, lp=5400),
    EV["countdown_start"],
    -7,
    0.0,
    "countdown_5s_ticks",
    "01_Clock_ticking_48k.wav",
    "countdown_start",
)

# Buzzer at 7.20 ("LOCKED?") — crisp real oscilloscope buzz + switch click transient
cue(sfx, load(TT994 / "oscilloscope_buzz_0.wav", 0.10, 0.42, fi=0.005, fo=0.06, hp=160, lp=3800), EV["buzzer"], -9, 0.0, "timer_buzzer", "oscilloscope_buzz_0.wav", "buzzer")
cue(sfx, load(TT994 / "switch_click_0.wav", 9.39, 9.54, snap=True, fi=0.002, fo=0.02), EV["buzzer"], -10, 0.0, "buzzer_lock_click", "switch_click_0.wav", "buzzer")

# Plain F Reveal Chimes 1..4 (ascending real bell/idea dings)
for idx, (evk, semis, pan) in enumerate([("f1", 0, -0.25), ("f2", 2, 0.25), ("f3", 4, -0.20), ("f4", 7, 0.25)], 1):
    cue(
        sfx,
        load(TT995 / "idea_ding_0.wav", 0.0, 0.36, snap=True, semis=semis, lp=5200),
        EV[evk],
        -11,
        pan,
        f"plain_f_{idx}_chime",
        "idea_ding_0.wav",
        evk,
    )

# Designed Silence: EV["silence_start"] .. EV["of1_thunk"] (0.55s room tone only!)

# OF #1 THUNK (counter -> 5): heavy physical wood/table impact
cue(sfx, load(MF996 / "hand_slap_0.wav", 0.0, 0.35, snap=True, semis=-4, lp=2200), EV["of1_thunk"], -5, -0.10, "of1_thunk_5", "hand_slap_0.wav", "of1_thunk")
cue(sfx, load(MF996 / "wood_knock_1.wav", 0.0, 0.30, snap=True, semis=-5, lp=1800), EV["of1_thunk"] + 0.005, -7, -0.10, "of1_wood_body", "wood_knock_1.wav", "of1_thunk")

# OF #2 POP (counter -> 6): crisp high-impact pop + switch click + bright ding
cue(sfx, load(TT994 / "switch_click_0.wav", 9.39, 9.54, snap=True, fi=0.002, fo=0.02, semis=3), EV["of2_pop"], -5, 0.12, "of2_pop_click_6", "switch_click_0.wav", "of2_pop")
cue(sfx, load(MF996 / "wood_knock_0.wav", 0.12, 0.35, snap=True, semis=6, hp=250), EV["of2_pop"], -7, 0.12, "of2_pop_wood", "wood_knock_0.wav", "of2_pop")
cue(sfx, load(TT995 / "idea_ding_1.wav", 0.12, 0.65, snap=True, semis=2, lp=5500), EV["of2_pop"] + 0.02, -9, 0.12, "of2_pop_ring", "idea_ding_1.wav", "of2_pop")

# Subtle real shock gasp right before Zico "SIX?!"
cue(sfx, load(TT994 / "gasp_shock_0.wav", 0.0, 0.24, snap=True, hp=220, lp=4800), max(EV["of2_pop"] + 0.04, EV["shock_cut"] - 0.14), -16, -0.15, "zico_shock_gasp", "gasp_shock_0.wav", "shock_cut")

# Subtle dry sniff breath right before Leo "Those don't count."
cue(sfx, load(TT996 / "breath_0.wav", 0.0, 0.22, snap=True, hp=300, lp=4500), EV["leo_dry_cut"] - 0.14, -15, 0.18, "leo_dry_sniff", "breath_0.wav", "leo_dry_cut")

# Soft cloth whoosh into reveal, explanation, and CTA transitions
cue(sfx, load(MF996 / "cloth_whoosh_0.wav", 0.05, 0.36, fo=0.10, hp=180), EV["reveal_start"] - 0.14, -15, 0.0, "reveal_transition_whoosh", "cloth_whoosh_0.wav", "reveal_start")
cue(sfx, load(MF996 / "cloth_whoosh_0.wav", 0.05, 0.40, fo=0.10, hp=180), EV["explain_start"] - 0.18, -15, 0.0, "explain_transition_whoosh", "cloth_whoosh_0.wav", "explain_start")
cue(sfx, load(MF996 / "cloth_whoosh_2.wav", 0.05, 0.36, fo=0.10, hp=180), EV["ask_start"] - 0.14, -15, 0.0, "ask_transition_whoosh", "cloth_whoosh_2.wav", "ask_start")

# Fable Knock sonic logo (2 wood knocks + kalimba A4 -> F#5)
fk = EV["fable_knock"]
cue(sfx, load(MF996 / "wood_knock_0.wav", 0.15, 0.32, snap=True, hp=220), fk, -11, 0.0, "fable_knock_1", "wood_knock_0.wav", "fable_knock")
cue(sfx, load(MF996 / "wood_knock_0.wav", 0.15, 0.32, snap=True, semis=2, hp=220), fk + 0.11, -11, 0.0, "fable_knock_2", "wood_knock_0.wav", "fable_knock")

# 4. "Wood, Breath & Felt" Kalimba + Pizz Bass Bed (starts at countdown, stops cleanly for 0.60s designed silence!)
music = np.zeros((N, 2))
# Subtle pizz bass pulse during countdown & plain F reveal for warm low-end & steady LRA
for i, p in enumerate(["D2", "A1", "G1", "A1", "D2"]):
    t_p = EV["countdown_start"] + i * 1.0
    pl = P.pluck("upright_bass_pizz", p, 0.85, vel=0.58).astype(np.float64)
    put(music, pl, t_p, -12, -0.25 if i % 2 == 0 else 0.25)
for i, p in enumerate(["D2", "A1", "B1", "A1", "D2"]):
    t_p = EV["commit_start"] + i * 0.95
    if t_p < EV["silence_start"] - 0.4:
        pl = P.pluck("upright_bass_pizz", p, 0.75, vel=0.50).astype(np.float64)
        put(music, pl, t_p, -14, 0.20 if i % 2 == 0 else -0.20)
# Gentle warm kalimba notes in explanation & CTA beats + Fable Knock A4 -> F#5
notes = [
    (EV["explain_start"] + 0.05, "A4", 0.55, 0.50, -15, -0.30),
    (EV["explain_start"] + 0.45, "C#5", 0.55, 0.48, -16, 0.30),
    (EV["explain_start"] + 0.88, "E5", 0.60, 0.50, -15, -0.25),
    (EV["explain_start"] + 1.32, "D5", 0.55, 0.48, -16, 0.25),
    (EV["ask_start"] + 0.10, "A4", 0.55, 0.45, -17, -0.20),
    (EV["ask_start"] + 0.65, "E5", 0.55, 0.45, -17, 0.20),
    (fk + 0.18, "A4", 0.45, 0.62, -13, -0.15),   # Fable Knock A4
    (fk + 0.30, "F#5", 0.55, 0.62, -12, 0.15),   # Fable Knock F#5
]
for nt, pitch, ndur, vel, gdb, pan in notes:
    pl = P.pluck("kalimba", pitch, ndur, vel=vel).astype(np.float64)
    put(music, pl, nt, gdb, pan)
# Zero out music cleanly during the 0.55s designed silence (silence_start .. of1_thunk)
s_sil0, s_sil1 = round(EV["silence_start"] * SR), round(EV["of1_thunk"] * SR)
music[s_sil0:s_sil1] = 0.0
cues.append({"t": round(fk + 0.18, 3), "end": round(DUR, 3), "label": "fable_knock_kalimba_A4_F#5", "gain_db": -13, "pan": 0.0, "source": "pluck.py kalimba", "on": "fable_knock"})

# Mix stems
mix = voice + amb + sfx + music
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), sfx, SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), music, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")
print(f"Wrote mix_raw.wav ({DUR:.2f}s, {len(cues)} cues, peak={np.max(np.abs(mix)):.3f})")
