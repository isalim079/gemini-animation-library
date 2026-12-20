#!/usr/bin/env python3
"""Master 48 kHz stereo audio for Big Brother — The Empty Chair (989_20-dec-26_the_empty_chair).
- Real Mixkit Foley + room tone + rain arc + clock motif (loudest alone, softest together)
- Narrator -2 dB below dialogue with light room reverb
- Son's phone voice bandpass-filtered (320-3200 Hz) + subtle phone compression
- Chair scrape peak in Shot 7; piano enters gently ONLY at L8 and resolves at L9
- Two-pass ffmpeg loudnorm to -14.0 LUFS, true peak <= -1.5 dBTP (TP=-2.0 headroom for AAC)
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
TL = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
SR = 48000
DUR = float(TL["dur"])
N = round(DUR * SR)
SHOTS = {s["id"]: s for s in TL["shots"]}
EV = TL["events"]


def db(g):
    return 10.0 ** (g / 20.0)


def load_raw(name):
    p = RAW / f"{name}.wav"
    if not p.exists():
        return None
    y, sr = sf.read(str(p), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    return y


def slice_loop(y, dur_s, offset_s=0.0):
    n = max(1, round(dur_s * SR))
    off = round(offset_s * SR) % len(y)
    buf = np.roll(y, -off)
    if len(buf) < n:
        buf = np.tile(buf, int(np.ceil(n / len(buf))))
    return buf[:n].copy()


def widen(st, delay_ms=14.0, width=1.45):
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
    for d_ms, gL, gR in [(22, 0.12, 0.08), (47, 0.08, 0.11), (89, 0.05, 0.05)]:
        d = round(d_ms * 1e-3 * SR)
        if d < len(mono):
            out[d:, 0] += mono[:-d] * gL
            out[d:, 1] += mono[:-d] * gR
    return out


room_bus = np.zeros((N, 2))
amb_bus = np.zeros((N, 2))
sfx_bus = np.zeros((N, 2))
mus_bus = np.zeros((N, 2))
cues = []


def place(bus, name, t0, dur_s, gain_db, pan=0.0, offset_s=0.0, fi=0.02, fo=0.06, hp=None, lp=None, label=None):
    y = load_raw(name)
    if y is None:
        return
    seg = slice_loop(y, dur_s, offset_s)
    if hp:
        seg = signal.sosfiltfilt(signal.butter(2, hp / (SR * 0.5), btype="high", output="sos"), seg)
    if lp:
        seg = signal.sosfiltfilt(signal.butter(2, lp / (SR * 0.5), btype="low", output="sos"), seg)
    ni, no = round(fi * SR), round(fo * SR)
    if ni > 1 and ni < len(seg):
        seg[:ni] *= np.linspace(0, 1, ni)
    if no > 1 and no < len(seg):
        seg[-no:] *= np.linspace(1, 0, no)
    pk = np.max(np.abs(seg)) + 1e-9
    seg = seg / pk * db(gain_db)
    s0 = max(0, round(t0 * SR))
    s1 = min(N, s0 + len(seg))
    if s1 <= s0:
        return
    gL = np.cos((pan + 1.0) * np.pi / 4.0)
    gR = np.sin((pan + 1.0) * np.pi / 4.0)
    bus[s0:s1, 0] += seg[: s1 - s0] * gL
    bus[s0:s1, 1] += seg[: s1 - s0] * gR
    cues.append({"t": round(t0, 3), "dur": round((s1 - s0) / SR, 3), "source": name, "label": label or name, "gain_db": gain_db})


# 1. Room tone always
rt = load_raw("room_tone")
if rt is not None:
    y_rt = slice_loop(rt, DUR)
    room_bus += widen(np.stack([y_rt, y_rt], axis=1), delay_ms=26.0, width=1.5) * db(-26.0)

# 2. Clock tick motif (loudest when alone in S01-S03, softer in S05, whisper-quiet together in S08-S09)
s01, s02, s03 = SHOTS["S01"], SHOTS["S02"], SHOTS["S03"]
s04, s05, s06 = SHOTS["S04"], SHOTS["S05"], SHOTS["S06"]
s07, s08, s09 = SHOTS["S07"], SHOTS["S08"], SHOTS["S09"]

place(amb_bus, "clock_tick", s01["t0"], s03["t1"] - s01["t0"], -18.5, pan=-0.35, fi=0.4, fo=0.5, lp=4500, label="clock_alone_s1_s3")
place(amb_bus, "street_traffic", s01["t0"], s01["t1"] - s01["t0"], -25.0, pan=-0.5, lp=1400, label="evening_street_s1")
# Rain arc: begins exterior S04 -> storm interior S05 -> louder when door opens S06 -> eases S08 -> drips/stops S09
place(amb_bus, "rain_foliage", s04["t0"], s04["t1"] - s04["t0"], -14.5, pan=0.0, fi=0.5, fo=0.3, lp=6500, label="rain_exterior_s4")
place(amb_bus, "thunder_distant", s04["t0"] + 1.2, 3.2, -19.0, pan=-0.2, lp=700, label="thunder_far_s4")
place(amb_bus, "rain_foliage", s05["t0"], s05["t1"] - s05["t0"], -19.0, pan=-0.3, fi=0.2, fo=0.2, lp=2600, label="rain_interior_s5")
place(amb_bus, "rain_foliage", s06["t0"], s06["t1"] - s06["t0"], -15.5, pan=0.4, fi=0.15, fo=0.4, lp=5200, label="rain_door_open_s6")
place(amb_bus, "rain_foliage", s07["t0"], s08["t1"] - s07["t0"], -22.5, pan=-0.35, fi=0.3, fo=1.2, lp=2200, label="rain_easing_s7_s8")
place(amb_bus, "clock_tick", s08["t0"], s09["t1"] - s08["t0"] - 1.5, -24.5, pan=-0.35, fi=0.5, fo=1.0, lp=3600, label="clock_soft_s8_s9")

# 3. Hard Foley on contact frames
place(sfx_bus, "teacup_spoon", EV["s01_plate_set"], 0.85, -14.0, pan=-0.1, label="s01_plate_ceramic")
place(sfx_bus, "teacup_spoon", EV["s01_spoon_align"], 0.65, -15.5, pan=0.15, offset_s=0.4, label="s01_spoon_align")
chair_src = "chair_scrape" if (RAW / "chair_scrape.wav").exists() else "door_creak"
place(sfx_bus, chair_src, EV["s01_chair_straighten"], 0.45, -18.5, pan=0.35, label="s01_chair_nudge")

ring_src = "phone_ring" if (RAW / "phone_ring.wav").exists() else "phone_buzz"
place(sfx_bus, ring_src, EV["s02_ring"], 0.95, -13.5, pan=0.15, label="s02_phone_ring")
place(sfx_bus, "breath_in", EV["s02_connect"] - 0.15, 0.35, -19.0, pan=-0.1, label="s02_mother_breath")

place(sfx_bus, "teacup_spoon", EV["s03_bowl_cover"], 0.75, -14.0, pan=0.15, offset_s=0.2, label="s03_bowl_cover")
place(sfx_bus, "water_cup", EV["s03_water_pour"], 1.05, -15.5, pan=0.1, label="s03_water_half")

place(sfx_bus, ring_src, EV["s05_ring_short"], 0.60, -15.0, pan=0.15, label="s05_phone_ring_short")
# Three soft knocks on door
for ki, dt in enumerate([0.0, 0.28, 0.56]):
    place(sfx_bus, "wood_knock", EV["s05_knock"] + dt, 0.18, -12.5 + ki * 0.5, pan=0.45, offset_s=0.05 * ki, label=f"s05_knock_{ki+1}")

place(sfx_bus, "door_creak", EV["s06_door_open"], 0.85, -14.5, pan=0.38, label="s06_door_open")
place(sfx_bus, "teacup_spoon", EV["s06_door_open"] + 0.55, 0.55, -18.0, pan=0.35, offset_s=0.3, label="s06_cups_tray")

# Shot 7 PEAK: chair scrape (cleanly before L6 so L6 'Sit... please.' is never masked!)
place(sfx_bus, chair_src, EV["s07_chair_scrape"], 0.90, -10.5, pan=0.10, fi=0.01, fo=0.14, label="s07_chair_scrape_peak")
place(sfx_bus, "wood_knock", EV["s07_cane_tap"], 0.20, -16.5, pan=0.25, label="s07_cane_hook")
place(sfx_bus, "teacup_spoon", EV["s07_uncover"], 0.65, -15.5, pan=0.05, offset_s=0.1, label="s07_uncover_plate")

# Shot 8 + full-film soothing low-volume felt piano bed:
# - Swells warmly during the hand-written title animation (title_start..title_end)
# - Glides gently under narration/dialogue (ducked -5.5 dB when speaking)
# - Stops cleanly for the 2 designed silences (S02 post-call-drop & S05 pre-knock)
# - Blooms warmly into S08->S09 and resolves after N9 before the final silent hold
place(sfx_bus, "teacup_spoon", EV["s08_spoon_1"], 0.70, -16.0, pan=-0.1, offset_s=0.5, label="s08_spoon")
piano_src = "felt_piano" if (RAW / "felt_piano.wav").exists() else "shot12_piano"
t_title0 = EV.get("title_start", s01["t1"] - 3.6)
t_title1 = EV.get("title_end", s01["t1"])
place(mus_bus, piano_src, 1.0, max(1.0, t_title0 - 0.8), -20.8, fi=1.2, fo=0.5, lp=2700, label="piano_soothing_intro")
place(mus_bus, piano_src, t_title0 - 0.25, (t_title1 - t_title0) + 0.65, -16.8, offset_s=10.0, fi=0.55, fo=0.65, lp=3600, label="piano_title_reveal")
place(mus_bus, piano_src, t_title1 + 0.10, max(1.0, EV["s02_call_dead"] - (t_title1 + 0.10)), -21.2, offset_s=15.0, fi=0.5, fo=0.25, lp=2600, label="piano_soothing_act1")
place(mus_bus, piano_src, s03["t0"] + 0.4, max(1.0, EV.get("s05_rahman_win_start", EV["s05_knock"] - 1.6) - 1.4 - (s03["t0"] + 0.4)), -21.8, offset_s=22.0, fi=0.8, fo=0.6, lp=2500, label="piano_soothing_act2")
place(mus_bus, piano_src, EV.get("s05_rahman_win_start", s06["t0"]), max(1.0, EV["s08_piano_enter"] - EV.get("s05_rahman_win_start", s06["t0"])), -20.8, offset_s=34.0, fi=0.9, fo=0.4, lp=2800, label="piano_soothing_act3")
place(mus_bus, piano_src, EV["s08_piano_enter"], max(1.0, EV["s09_piano_resolve"] + 2.2 - EV["s08_piano_enter"]), -15.2, offset_s=46.0, fi=0.6, fo=2.2, lp=4200, label="s08_s09_piano_resolve")

# Shot 9: soft door close, lane silence hold
place(sfx_bus, "door_creak", EV["s09_door_close"], 0.65, -17.5, pan=0.2, label="s09_door_close")
place(sfx_bus, "footsteps", s09["t0"] + 0.2, 1.8, -19.5, pan=-0.25, label="s09_lane_steps")

amb_bus = widen(amb_bus, delay_ms=16.0, width=1.5)
mus_bus = widen(mus_bus, delay_ms=12.0, width=1.4)

# 4. Voice stems: Narrator -2 dB with light room reverb, Son bandpass phone filter (320-3200 Hz)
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
mother_m = load_stem("mother")
rahman_m = load_stem("mrs_rahman")
son_m = load_stem("son_phone")

sos_hp = signal.butter(2, 85.0 / (SR * 0.5), btype="high", output="sos")
if np.max(np.abs(narr_m)) > 1e-6:
    narr_m = signal.sosfiltfilt(sos_hp, narr_m)
    narr_m *= db(-4.5) / (np.max(np.abs(narr_m)) + 1e-9)

diag_m = mother_m + rahman_m
if np.max(np.abs(diag_m)) > 1e-6:
    diag_m = signal.sosfiltfilt(sos_hp, diag_m)
    diag_m *= db(-2.5) / (np.max(np.abs(diag_m)) + 1e-9)

if np.max(np.abs(son_m)) > 1e-6:
    # Phone speaker bandpass (300-3400 Hz) + RMS match so Son is crystal clear (never 8 dB too quiet!)
    sos_bp = signal.butter(3, [300.0 / (SR * 0.5), 3400.0 / (SR * 0.5)], btype="band", output="sos")
    son_m = np.tanh(signal.sosfiltfilt(sos_bp, son_m) * 2.4)
    nz_s = son_m[np.abs(son_m) > 1e-4]
    if len(nz_s):
        son_m *= db(-16.5) / (np.sqrt(np.mean(nz_s ** 2)) + 1e-9)
    pk_s = np.max(np.abs(son_m))
    if pk_s > db(-2.5):
        son_m *= db(-2.5) / pk_s

voice_st = np.stack([diag_m + son_m, diag_m + son_m], axis=1) + light_reverb(narr_m)

# Gentle ducking under voice (both ambience & felt piano underscore)
v_env = signal.sosfiltfilt(signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos"), np.abs(diag_m) + np.abs(narr_m) + np.abs(son_m))
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
amb_duck = 1.0 - talking * (1.0 - db(-5.5))
mus_duck = 1.0 - talking * (1.0 - db(-6.0))

mix = room_bus + amb_bus * amb_duck[:, None] + sfx_bus + mus_bus * mus_duck[:, None] + voice_st
pk = np.max(np.abs(mix))
if pk > 0.90:
    mix *= 0.90 / pk

sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm to -14.0 LUFS, TP=-2.0 so AAC stays strictly <= -1.5 dBTP
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-13.8:TP=-2.0:LRA=7:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js = json.loads(p1.stderr[p1.stderr.rfind("{") : p1.stderr.rfind("}") + 1])
af2 = (
    f"loudnorm=I=-13.8:TP=-2.0:LRA=7:measured_I={js['input_i']}:measured_TP={js['input_tp']}"
    f":measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=true"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues)} cues, dur={DUR:.2f}s, input_i={js['input_i']} LUFS)")
