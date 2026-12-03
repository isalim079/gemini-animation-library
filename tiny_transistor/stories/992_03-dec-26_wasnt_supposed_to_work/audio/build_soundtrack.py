#!/usr/bin/env python3
"""Pure real-SFX soundtrack for 'The Transistor That Wasn't Supposed to Work' (992_03-dec-26).

No background music. Every cue time comes from ../timeline.json (the single source of truth shared
with film.js). Layers decorrelated L/R lab room tone + 60 Hz transformer hum bed (with the hush dip
before T1 speaks and submerged crystal drone during macro), chalk Foley, light switches, relay/meter,
CRT warm-up, probe taps, sparks, paper crumple, T1 tiny boot steps, crystal tap, gold contact click,
amplified surge, chime, real human gasp, lab murmur, and celebratory T1 hops.
"""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
STORIES = PROJ.parent
R993 = STORIES / "993_05-dec-26_wasnt_supposed_to_work/audio/raw"
R994 = STORIES / "994_04-dec-26_1947_origin/audio/raw"
R995 = STORIES / "995_03-dec-26_vacuum_tube_short/audio/raw"
R996 = STORIES / "996_01-dec-26_line_short/audio/raw"
REV = STORIES / "998_18-nov-26_v1/revision/audio/assets/sfx"

TL = json.loads((PROJ / "timeline.json").read_text())
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def load(path, start=0.0, end=None, fi=0.008, fo=0.03, semis=0.0, hp=None, lp=None, snap=False):
    y, sr = sf.read(str(path), always_2d=False)
    if y.ndim > 1:
        y = y.mean(axis=1)
    y = y.astype(np.float64)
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


STEP_STARTS = [8.09, 8.84, 9.53, 10.05]
CLIPS = {
    "chalk_write":   lambda: load(R993 / "chalk_write_2.wav", 11.0, 12.75, fi=0.01, fo=0.12, hp=250),
    "chalk_write_b": lambda: load(R993 / "chalk_write_2.wav", 1.5, 3.25, fi=0.08, fo=0.15, hp=250),
    "chalk_tap":     lambda: load(R993 / "chalk_write_2.wav", 12.80, 13.05, fi=0.002, fo=0.06, hp=300, snap=True),
    "whoosh_air":    lambda: load(REV / "mk-1489_air-woosh.wav", 0.0, 0.9, lp=3600),
    "switch":        lambda: load(R994 / "switch_click_1.wav", 5.387, 5.560, fi=0.002, fo=0.015),
    "footsteps_far": lambda: load(R996 / "footsteps_wood_1.wav", 11.2, 14.4, fi=0.3, fo=0.6, lp=1400, hp=120),
    "relay":         lambda: load(REV / "mk-1131_mechanical-tool-click.wav", 0.0, 0.55, snap=True),
    "needle":        lambda: load(REV / "mk-859_mechanical-twist-tool.wav", 0.0, 0.5, hp=900, fo=0.15),
    "crt_hum":       lambda: load(R994 / "oscilloscope_buzz_0.wav", 0.0, 2.4, fi=0.30, fo=0.8, hp=45, lp=900),
    "lamp_click":    lambda: load(R994 / "switch_click_1.wav", 5.387, 5.560, fi=0.002, fo=0.015, semis=-2),
    "probe_tap":     lambda: load(R994 / "switch_click_0.wav", 11.624, 11.840, fi=0.002, fo=0.015),
    "buzz":          lambda: load(R994 / "oscilloscope_buzz_0.wav", 1.28, 2.05, hp=65, lp=1800),
    "spark":         lambda: load(R995 / "electric_spark_0.wav", 0.0, 0.85, snap=True, lp=5200),
    "crumple":       lambda: load(R994 / "paper_crumple_1.wav", 0.0, 1.25, snap=True, hp=220),
    "on_ding":       lambda: load(R995 / "idea_ding_1.wav", 0.15, 0.8, snap=True, lp=5000),
    "crystal_tap":   lambda: load(REV / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.35, snap=True, semis=4, fo=0.12),
    "whoosh_dive":   lambda: load(REV / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.75, lp=4200),
    "deep_hum":      lambda: load(R994 / "space_hum_0.wav", 67.5, 71.6, fi=0.6, fo=1.0, hp=50, lp=1600),
    "sizzle":        lambda: load(R995 / "sizzle_0.wav", 0.2, 2.6, fi=0.4, fo=0.5, lp=3800, hp=400),
    "contact":       lambda: load(R994 / "switch_click_0.wav", 9.403, 9.525, fi=0.002, fo=0.015, semis=-2),
    "small_spark":   lambda: load(R995 / "electric_spark_1.wav", 0.0, 0.4, snap=True, lp=6000, fo=0.12),
    "surge":         lambda: load(R995 / "power_up_0.wav", 0.0, 2.8, lp=3800, fo=0.45),
    "whoosh_fast":   lambda: load(REV / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.75, lp=4200, semis=-2),
    "ding":          lambda: load(R995 / "idea_ding_0.wav", 0.0, 1.6, snap=True, lp=4200),
    "gasp":          lambda: load(R994 / "gasp_shock_0.wav", 0.0, 0.95, snap=True, hp=120, lp=5800),
    "murmur":        lambda: load(R994 / "crowd_murmur_1.wav", 0.4, 3.4, fi=0.4, fo=0.8, hp=140, lp=3200),
    "hop_land":      lambda: load(REV / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.22, snap=True, semis=7, fo=0.08, lp=7000),
    "bells":         lambda: load(R995 / "little_bells_48k.wav", 0.12, 1.25, snap=True, lp=4800),
}
SOURCES = {
    "chalk_write": "chalk_write_2.wav", "chalk_write_b": "chalk_write_2.wav", "chalk_tap": "chalk_write_2.wav",
    "whoosh_air": "mk-1489_air-woosh.wav", "switch": "switch_click_1.wav", "footsteps_far": "footsteps_wood_1.wav",
    "relay": "mk-1131_mechanical-tool-click.wav", "needle": "mk-859_mechanical-twist-tool.wav", "crt_hum": "oscilloscope_buzz_0.wav",
    "lamp_click": "switch_click_1.wav", "probe_tap": "switch_click_0.wav", "buzz": "oscilloscope_buzz_0.wav", "spark": "electric_spark_0.wav",
    "crumple": "paper_crumple_1.wav", "on_ding": "idea_ding_1.wav", "tiny_step": "footsteps_wood_0.wav", "crystal_tap": "mk-2183_glass-hitting-a-metal.wav",
    "whoosh_dive": "mk-1490_fast-whoosh-transition.wav", "deep_hum": "space_hum_0.wav", "sizzle": "sizzle_0.wav", "contact": "switch_click_0.wav",
    "small_spark": "electric_spark_1.wav", "surge": "power_up_0.wav", "whoosh_fast": "mk-1490_fast-whoosh-transition.wav", "ding": "idea_ding_0.wav",
    "gasp": "gasp_shock_0.wav", "murmur": "crowd_murmur_1.wav", "bells": "little_bells_48k.wav", "hop_land": "mk-2183_glass-hitting-a-metal.wav",
}


def put(buf, x, at, gain_db, pan):
    s = round(at * SR)
    n = min(len(x), len(buf) - s)
    if n <= 0:
        return 0
    g = 10 ** (gain_db / 20)
    p = float(np.clip(pan, -0.85, 0.85))
    buf[s:s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2)
    buf[s:s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2)
    return n


def env(points, length):
    t = np.arange(length) / SR
    xs, ys = zip(*points)
    return np.interp(t, xs, ys)


def build():
    buf = np.zeros((N, 2))
    cues = []
    ev = TL["events"]

    # Decorrelated L/R lab room tone + 60 Hz hum bed
    room_l = load(R996 / "room_tone_0.wav", 1.0, 9.0, hp=90, lp=2400)
    room_r = load(R996 / "room_tone_0.wav", 10.0, 18.0, hp=90, lp=2400)
    hum = load(R994 / "oscilloscope_buzz_0.wav", 0.0, 4.0, hp=45, lp=900)
    bl = tile(room_l, N) * 10 ** (-21 / 20)
    br = tile(room_r, N) * 10 ** (-21 / 20)
    bh = tile(hum, N, 0.35) * 10 ** (-30 / 20)

    h0, h1 = ev["hush"]
    e = env(
        [
            (0, 0.55), (0.15, 1.0), (h0, 1.0), (h0 + 0.35, 0.28),
            (h1, 0.28), (h1 + 0.4, 1.0), (20.2, 1.0), (20.8, 0.45),
            (25.2, 0.45), (26.0, 1.05), (32.0, 0.9), (DUR - 0.35, 0.0), (DUR, 0.0),
        ],
        N,
    )
    buf[:, 0] += (bl + bh) * e
    buf[:, 1] += (br + bh) * e
    cues.append({
        "t": 0.0, "end": round(DUR, 2), "label": "lab_room_tone_hum_bed",
        "gain_db": -21, "pan": 0, "source": "room_tone_0.wav + oscilloscope_buzz_0.wav",
    })

    step_i = 0
    for c in TL["sfx"]:
        name = c["clip"]
        if name == "tiny_step":
            st = STEP_STARTS[step_i % len(STEP_STARTS)]
            step_i += 1
            x = load(R996 / "footsteps_wood_0.wav", st - 0.02, st + 0.16, fi=0.002, fo=0.05, semis=6, hp=300, snap=True)
        else:
            x = CLIPS[name]()
        n = put(buf, x, c["t"], c["gain"], c["pan"])
        cues.append({
            "t": c["t"], "end": round(c["t"] + n / SR, 3),
            "label": name, "gain_db": c["gain"], "pan": c["pan"], "source": SOURCES[name],
        })

    fade = round(0.35 * SR)
    buf[-fade:] *= np.linspace(1, 0, fade)[:, None]

    raw = ROOT / "mix_raw.wav"
    out = ROOT / "sfx_only.wav"
    sf.write(str(raw), np.clip(buf, -0.99, 0.99), SR, subtype="PCM_24")
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", str(raw), "-af",
            "equalizer=f=1800:width_type=q:width=1.2:g=-1.5,loudnorm=I=-14.0:TP=-1.8:LRA=11.0,alimiter=limit=0.81:attack=2:release=50:level=disabled",
            "-ar", str(SR), "-c:a", "pcm_s24le", str(out),
        ],
        check=True,
    )
    (ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
    print(f"built {out.name}: {len(cues)} cues, {DUR:.2f}s")


if __name__ == "__main__":
    build()
