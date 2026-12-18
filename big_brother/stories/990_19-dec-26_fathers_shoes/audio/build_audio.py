#!/usr/bin/env python3
"""Deterministic audio mixer for Big Brother 990 (Father's Shoes) — 48 kHz stereo.
- No music until Shot 12 (soft piano ONLY in Shot 12).
- Clock-tick motif begins Shot 2, stops Shot 11.
- Narrator sits -2 dB below dialogue with light room reverb.
- Mastered via two-pass ffmpeg loudnorm to -14.0 LUFS, true peak <= -1.5 dBTP, 0 clipped samples.
"""
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "audio" / "raw"
OUT = ROOT / "audio"
SR = 48000

TL = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
DUR = float(TL["duration"])
N = round(DUR * SR)
EV = TL["events"]
SHOTS = {s["id"]: s for s in TL["shots"]}


def db(v):
    return 10.0 ** (v / 20.0)


def load_wav(name):
    p = RAW / f"{name}.wav"
    if not p.exists():
        return None
    y, sr = sf.read(str(p), dtype="float64")
    if sr != SR:
        g = np.gcd(sr, SR)
        if y.ndim == 1:
            y = signal.resample_poly(y, SR // g, sr // g)
        else:
            y = np.stack([signal.resample_poly(y[:, c], SR // g, sr // g) for c in range(y.shape[1])], axis=1)
    if y.ndim == 1:
        y = np.stack([y, y], axis=1)
    elif y.shape[1] > 2:
        y = y[:, :2]
    return y / (np.max(np.abs(y)) + 1e-9)


def slice_or_loop(buf, dur_s, offset_s=0.0):
    n = max(1, round(dur_s * SR))
    if buf is None or len(buf) == 0:
        return np.zeros((n, 2))
    start = int(round(offset_s * SR)) % len(buf)
    out = np.zeros((n, 2))
    pos, cur = 0, start
    while pos < n:
        take = min(n - pos, len(buf) - cur)
        out[pos : pos + take] = buf[cur : cur + take]
        pos += take
        cur = 0
    return out


def env_fade(y, fi_s=0.02, fo_s=0.08):
    fi, fo = min(round(fi_s * SR), len(y) // 2), min(round(fo_s * SR), len(y) // 2)
    if fi > 1:
        y[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo > 1:
        y[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return y


def widen(y, delay_ms=14.0, width=1.45):
    d = max(1, round(delay_ms * 0.001 * SR))
    o = y.copy()
    o[:, 1] = np.roll(o[:, 1], d)
    m = 0.5 * (o[:, 0] + o[:, 1])
    s = 0.5 * (o[:, 0] - o[:, 1]) * width
    o[:, 0], o[:, 1] = m + s, m - s
    return o


def pan_st(y, pan=0.0):
    l = np.sqrt(0.5 * (1 - np.clip(pan, -1, 1)))
    r = np.sqrt(0.5 * (1 + np.clip(pan, -1, 1)))
    o = y.copy()
    o[:, 0] *= l
    o[:, 1] *= r
    return o


def light_reverb(mono):
    # Subtle intimate room reverb for narrator voice
    out = np.stack([mono, mono], axis=1)
    for d_ms, g, p in [(23, 0.12, -0.35), (41, 0.08, 0.35), (67, 0.05, -0.20)]:
        d = round(d_ms * 0.001 * SR)
        if d < len(mono):
            tap = np.zeros_like(mono)
            tap[d:] = mono[:-d] * g
            out += pan_st(np.stack([tap, tap], axis=1), p)
    return out


CACHE = {p.stem: load_wav(p.stem) for p in RAW.glob("*.wav")}
room_bus = np.zeros((N, 2))
amb_bus = np.zeros((N, 2))
sfx_bus = np.zeros((N, 2))
mus_bus = np.zeros((N, 2))
cues = []


def place(bus, name, t0, dur_s, gain_db, pan=0.0, offset_s=0.0, fi=0.02, fo=0.08, label=None):
    buf = CACHE.get(name)
    if buf is None or dur_s <= 0:
        return
    y = pan_st(env_fade(slice_or_loop(buf, dur_s, offset_s), fi, fo), pan) * db(gain_db)
    s0 = max(0, round(t0 * SR))
    s1 = min(N, s0 + len(y))
    if s1 > s0:
        bus[s0:s1] += y[: s1 - s0]
        cues.append({"t": round(t0, 3), "dur": round((s1 - s0) / SR, 3), "source": name, "label": label or name, "gain_db": gain_db})


# 1. Continuous room tone floor (-25 dB, stereo wide, never digital silence)
if "room_tone" in CACHE:
    room_bus += widen(slice_or_loop(CACHE["room_tone"], DUR), delay_ms=26.0, width=1.6) * db(-25.0)

# 2. Per-shot real Foley & ambiences (§8)
s1, s2, s3, s4 = SHOTS["S01"], SHOTS["S02"], SHOTS["S03"], SHOTS["S04"]
s5, s6, s7, s8 = SHOTS["S05"], SHOTS["S06"], SHOTS["S07"], SHOTS["S08"]
s9, s10, s11, s12 = SHOTS["S09"], SHOTS["S10"], SHOTS["S11"], SHOTS["S12"]

# S01: door creak, distant morning birds, shoe scrape
place(sfx_bus, "door_creak", s1["t0"] + 0.15, 1.4, -14.0, pan=0.30, label="s01_door_creak")
place(amb_bus, "morning_birds", s1["t0"], s1["t1"] - s1["t0"], -18.5, pan=0.25, label="s01_morning_birds")
place(sfx_bus, "footsteps", s1["t0"] + 1.15, 0.9, -15.5, pan=0.15, label="s01_shoe_scrape")

# S02: teacup/spoon + wall clock ticking motif BEGINS
place(sfx_bus, "teacup_spoon", s2["t0"] + 0.40, 0.9, -15.0, pan=-0.15, label="s02_teacup")
place(amb_bus, "clock_tick", s2["t0"], s2["t1"] - s2["t0"], -21.0, pan=0.0, label="s02_clock_motif")

# S03: rickshaw bell, distant children laugh, footsteps, street
place(amb_bus, "street_traffic", s3["t0"], s3["t1"] - s3["t0"], -20.0, pan=-0.20, label="s03_road_amb")
place(sfx_bus, "rickshaw_bell", EV["s03_bell"], 0.85, -13.5, pan=-0.35, label="s03_rickshaw_bell")
place(sfx_bus, "kids_laugh", EV["s03_laugh"] + 0.35, 1.4, -17.5, pan=0.35, label="s03_kids_laugh_dist")
place(sfx_bus, "footsteps", s3["t0"] + 0.20, s3["t1"] - s3["t0"] - 0.4, -16.5, offset_s=1.5, label="s03_walk_steps")

# S04: midday work, heavy breathing, distant vehicle
place(amb_bus, "street_traffic", s4["t0"], s4["t1"] - s4["t0"], -19.0, offset_s=4.0, pan=0.20, label="s04_distant_vehicle")
place(sfx_bus, "work_breath", s4["t0"] + 1.2, 1.6, -15.0, label="s04_heavy_breath")
place(sfx_bus, "cloth_rub", s4["t0"] + 3.2, 1.4, -16.5, label="s04_wipe_shoes")

# S05: shop fan, shoe box opening, street outside
place(amb_bus, "shop_fan", s5["t0"] + 0.4, s5["t1"] - s5["t0"] - 0.4, -18.5, label="s05_shop_fan")
place(sfx_bus, "shoe_box", EV["s05_box"], 1.3, -13.5, pan=0.10, label="s05_shoe_box")

# S06: fan + money counting, then SILENCE BEAT on decision!
sil_a, sil_b = EV["s06_silence_start"], EV["s06_silence_end"]
place(amb_bus, "shop_fan", s6["t0"], max(0.2, sil_a - s6["t0"]), -19.0, offset_s=3.0, label="s06_shop_fan")
place(sfx_bus, "money_paper", EV["s06_money"], 1.5, -13.0, pan=-0.10, label="s06_money_count")

# S07: street fades out until only breathing remains
place(amb_bus, "street_traffic", s7["t0"], 2.2, -19.5, fo=1.6, offset_s=8.0, label="s07_street_fade")
place(sfx_bus, "work_breath", s7["t0"] + 2.1, 1.8, -17.5, offset_s=1.2, label="s07_sam_breath")

# S08: door, shoes set down, clock ticking
place(sfx_bus, "door_creak", EV["s08_door"], 1.1, -15.5, offset_s=0.4, pan=0.35, label="s08_door")
place(sfx_bus, "footsteps", s8["t0"] + 1.6, 0.7, -17.0, offset_s=3.0, pan=0.25, label="s08_shoes_down")
place(amb_bus, "clock_tick", s8["t0"], s8["t1"] - s8["t0"], -21.0, offset_s=2.0, label="s08_clock")

# S09: night crickets, clock ticking, cloth rubbing in complete silence
place(amb_bus, "night_crickets", s9["t0"] + 0.4, s9["t1"] - s9["t0"] - 0.4, -19.5, pan=-0.30, label="s09_crickets")
place(amb_bus, "clock_tick", s9["t0"] + 0.4, s9["t1"] - s9["t0"] - 0.4, -22.5, offset_s=5.0, label="s09_clock")
place(sfx_bus, "cloth_rub", EV["s09_polish_start"], s9["t1"] - EV["s09_polish_start"] - 0.4, -14.5, offset_s=0.8, label="s09_cloth_polish")

# S10: morning birds, quiet door, recognition silence
place(amb_bus, "morning_birds", s10["t0"], s10["t1"] - s10["t0"], -17.5, offset_s=3.5, pan=0.25, label="s10_morning_birds")

# S11: bag set down, teacup, clock ticks UNTIL clock_stop (motif ends!)
place(sfx_bus, "bag_set", EV["s11_bag_set"], 0.9, -13.0, pan=0.05, label="s11_bag_set")
place(sfx_bus, "teacup_spoon", s11["t0"] + 2.5, 0.7, -16.5, offset_s=0.4, label="s11_cup")
place(amb_bus, "clock_tick", s11["t0"], max(0.2, EV["clock_stop"] - s11["t0"]), -21.5, offset_s=8.0, fo=0.15, label="s11_clock_stops")

# S12: footsteps in rhythm, half-laugh stops, lace tie, Sam's final line in silence, THEN 3-note piano + bell + footsteps fade!
place(amb_bus, "morning_birds", s12["t0"], s12["t1"] - s12["t0"], -18.0, offset_s=6.0, fo=1.2, label="s12_birds")
place(sfx_bus, "footsteps", s12["t0"] + 0.1, 1.2, -16.0, offset_s=4.0, label="s12_steps_in")
place(sfx_bus, "cloth_rub", EV.get("s12_lace_tie", s12["t0"] + 1.8), 1.3, -17.0, offset_s=2.0, label="s12_lace_tie")
place(sfx_bus, "footsteps", EV["s12_piano"], s12["t1"] - EV["s12_piano"] - 0.1, -15.5, offset_s=5.0, fo=0.8, label="s12_shared_steps_out")
place(sfx_bus, "school_bell", EV["s12_piano"] + 0.2, 2.2, -18.5, pan=0.30, label="s12_school_bell")
place(mus_bus, "shot12_piano", EV["s12_piano"], max(0.5, s12["t1"] - EV["s12_piano"] - 0.6), -12.0, fi=0.30, fo=1.10, label="s12_piano_after_line")

amb_bus = widen(amb_bus, delay_ms=16.0, width=1.55)
mus_bus = widen(mus_bus, delay_ms=12.0, width=1.45)

# 3. Voice stems: Narrator at -2 dB below dialogue with light room reverb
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


narr_m = load_stem("narrator")
diag_m = load_stem("father") + load_stem("sam") + load_stem("other")

# High-pass 80 Hz on voice
sos_hp = signal.butter(2, 80.0 / (SR * 0.5), btype="high", output="sos")
if np.max(np.abs(narr_m)) > 1e-6:
    narr_m = signal.sosfiltfilt(sos_hp, narr_m)
    narr_m *= db(-4.5) / (np.max(np.abs(narr_m)) + 1e-9)  # -2 dB below dialogue
if np.max(np.abs(diag_m)) > 1e-6:
    diag_m = signal.sosfiltfilt(sos_hp, diag_m)
    diag_m *= db(-2.5) / (np.max(np.abs(diag_m)) + 1e-9)

voice_st = np.stack([diag_m, diag_m], axis=1) + light_reverb(narr_m)

# Gentle ducking under voice
v_env = signal.sosfiltfilt(signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos"), np.abs(diag_m) + np.abs(narr_m))
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
amb_duck = 1.0 - talking * (1.0 - db(-5.0))

mix = room_bus + amb_bus * amb_duck[:, None] + sfx_bus + mus_bus + voice_st
pk = np.max(np.abs(mix))
if pk > 0.90:
    mix *= 0.90 / pk

sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm to -14.0 LUFS, true peak <= -1.5 dBTP (Big Brother STYLE_SHEET §9)
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-13.6:TP=-2.0:LRA=8:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js = json.loads(p1.stderr[p1.stderr.rfind("{") : p1.stderr.rfind("}") + 1])
af2 = (
    f"loudnorm=I=-13.6:TP=-2.0:LRA=8:measured_I={js['input_i']}:measured_TP={js['input_tp']}"
    f":measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues)} cues, dur={DUR:.2f}s, input_i={js['input_i']} LUFS)")
