"""Build 48kHz stereo score + foley for The Tiny Transistor V2."""
import importlib.util
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
LIB = ROOT.parent / "lemo-opuscar"
spec = importlib.util.spec_from_file_location("sfx", LIB / "core/audio/sfx.py")
sfx = importlib.util.module_from_spec(spec)
spec.loader.exec_module(sfx)

TL = json.loads((ROOT / "timeline.json").read_text())
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)
music = np.zeros((N, 2), np.float64)
foley = np.zeros_like(music)
events = {e["id"]: e["at"] for e in TL["events"]}
rng = np.random.default_rng(2026)

def put(buf, x, at, gain=1.0, pan=0.0):
    start = round(at * SR)
    if start < 0:
        x = x[-start:]
        start = 0
    n = min(len(x), len(buf) - start)
    if n <= 0:
        return
    p = np.clip(pan, -1, 1)
    buf[start:start + n, 0] += x[:n] * gain * np.sqrt((1 - p) / 2)
    buf[start:start + n, 1] += x[:n] * gain * np.sqrt((1 + p) / 2)

def note(midi, d=0.4, kind="mallet"):
    t = np.arange(round(d * SR)) / SR
    f = 440.0 * 2 ** ((midi - 69) / 12.0)
    attack = np.minimum(1.0, t / 0.008)
    if kind == "mallet":
        y = sum(a * np.sin(2 * np.pi * f * h * t) * np.exp(-t / (0.20 / h)) for h, a in [(1, 1.0), (2.01, 0.2), (3.9, 0.08)]) * attack
    elif kind == "pad":
        y = sum(np.sin(2 * np.pi * f * (1 + det) * t + p) for det, p in [(-0.003, 0.2), (0, 0), (0.003, 0.8)]) / 3.0
        y *= np.sin(np.pi * np.minimum(t / d, 1.0)) ** 1.5
    else:
        y = (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * attack * np.exp(-t / 0.24)
    return y

def melody(start, seq, beat, gain=0.075, kind="mallet"):
    for k, n in enumerate(seq):
        if n is not None:
            put(music, note(n, beat * 1.8, kind), start + k * beat, gain, -0.22 if k % 2 else 0.22)

def chord(at, ns, d, gain=0.025):
    for k, n in enumerate(ns):
        put(music, note(n, d, "pad"), at, gain, (k - 1) * 0.35)

# Scene 3-4: Comedic pain -> curious magical motherboard
melody(3.30, [60, None, 67, 63, None, 62, 60, None], 0.38, 0.048)
melody(7.20, [62, 69, 74, 76, 74, 69, 67, None], 0.36, 0.062)
chord(7.10, [50, 57, 64], 3.2)

# Scene 5-6: Tension & mechanical split
melody(12.20, [55, None, 58, None, 62, None, 61, None], 0.30, 0.038)
melody(16.00, [62, 65, 69, 74], 0.30, 0.036)

# Scene 7: Rising cinematic reveal
for at, ns in [(20.0, [50, 57, 64]), (22.0, [53, 60, 67]), (24.0, [55, 62, 69])]:
    chord(at, ns, 2.8, 0.030)
for k in range(22):
    at = 20.0 + k * 0.25
    put(music, note([62, 69, 74, 77][k % 4], 0.28), at, 0.020 + 0.0012 * k, np.sin(k) * 0.3)

# Scene 9-11: Heroic melody & celebration
chord(events["smirk_rise"], [55, 62, 67], 2.5, 0.022)
hero = [67, 71, 74, None, 79, 78, 74, 71, 72, 76, 79, None, 81, 79, 76, 74]
melody(30.0, hero, 0.24, 0.072)
melody(33.8, hero, 0.20, 0.088)
for at, ns in [(30.0, [55, 62, 67]), (32.0, [52, 59, 64]), (34.0, [48, 55, 60]), (35.5, [50, 57, 62])]:
    chord(at, ns, 1.8, 0.030)

# Electronic ambience & gated silence windows
t = np.arange(N) / SR
amb = (np.sin(2 * np.pi * 118 * t) + 0.25 * np.sin(2 * np.pi * 237 * t)) * 0.0035
gate = np.ones(N)
for a, b in TL["silence_windows"]:
    gate[round(a * SR):round(b * SR)] = 0
    music[round(a * SR):round(b * SR)] = 0
foley[:, 0] += amb * gate
foley[:, 1] += amb * gate

def hit(name, x, g=1.0, pan=0.0):
    put(foley, x, events[name], g, pan)

hit("monitor_click", sfx.click(), 0.22)
hit("push_through", sfx.whoosh(0.55), 0.14)
hit("fall_spin", sfx.whoosh(1.0), 0.22)
hit("splat", sfx.thump(1.0, 95), 0.50)
hit("splat", note(38, 1.0, "bass"), 0.15)
hit("bounce", sfx.clack(0.8), 0.14)
for k in range(10):
    put(foley, sfx.creak(0.28), events["ouch_rub"] + k * 0.13, 0.075, -0.15 if k % 2 else 0.15)
hit("where_am_i", sfx.ding(), 0.09, 0.2)
hit("phone_whoosh", sfx.whoosh(1.0), 0.22)
hit("phone_tash", sfx.thump(1.0, 65), 0.60)
hit("phone_tash", sfx.clack(0.5), 0.24)
hit("walk_step1", sfx.step(), 0.09, -0.2)
hit("walk_step2", sfx.step(), 0.09, -0.1)
hit("phone_touch", sfx.click(1.4), 0.20)
hit("phone_split", sfx.whoosh(1.3), 0.18)
put(foley, sfx.clack(0.65), events["phone_split"] + 1.15, 0.24)
hit("processor_enter", sfx.whoosh(1.6), 0.10)
hit("reveal_boom", sfx.thump(1.0, 52), 0.55)
hit("reveal_boom", sfx.ding(), 0.11)
hit("pulse_1", note(79, 0.20), 0.08)
hit("pulse_2", note(79, 0.20), 0.08)
hit("smirk_rise", sfx.whoosh(0.5), 0.07)
hit("victory_arms", sfx.pop(), 0.15)
for k in range(8):
    at = events["crowd_jump"] + k * 0.34
    if at >= 36.9:
        break
    for j in range(5):
        put(foley, sfx.clack(1.4 + j * 0.1), at + j * 0.012, 0.022, (j - 2) * 0.25)
hit("final_beep", sfx.quindar(f=1568), 0.16)

out = ROOT / "audio"
out.mkdir(exist_ok=True)
mix = music + foley
peak = np.max(np.abs(mix))
if peak > 0.94:
    mix *= 0.94 / peak
sf.write(out / "score.wav", music, SR, subtype="PCM_24")
sf.write(out / "foley.wav", foley, SR, subtype="PCM_24")
sf.write(out / "mix.wav", mix, SR, subtype="PCM_24")
print("Wrote V2 48kHz stereo stems & mix.wav:", DUR, "s")
