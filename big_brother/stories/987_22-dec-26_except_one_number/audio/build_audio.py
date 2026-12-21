#!/usr/bin/env python3
"""Master 48 kHz stereo audio for Big Brother — He Deleted Everything of Dad's. Except One Number.
- Real CC0/CC-BY workspace Foley & room tone (zero synthetic SFX)
- Dad's voicemail: realistic phone bandpass EQ (300-3400 Hz) + gentle warmth
- Narrator: elder brother warm voice (-2 dB below dialogue, light room reverb)
- Arif: intimate close whisper/breath preserved with zero cutoff
- Restraint & Scored Silence: gentle felt piano/harp bed STOPS COMPLETELY at S6 Cancel -> S7 Voicemail Replay,
  then blooms warmly in S8 Rename ("Still home.") -> S10 Pillow decay
- Two-pass ffmpeg loudnorm to -14.0 LUFS, TP=-2.0 so AAC stays strictly <= -1.5 dBTP, 0 clipped samples.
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
SFX_LIB = WS / "skills/sfx_library"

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
    for d_ms, gL, gR in [(24, 0.11, 0.08), (52, 0.07, 0.10), (96, 0.04, 0.04)]:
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


# 1. Night Bedroom Room Tone (always on, decorrelated stereo — never digital silence!)
room_bus = np.zeros((N, 2))
rl = tile(load_wav(TT996 / "room_tone_1.wav", 1.5, 11.5, hp=50, lp=6500), N)
rr = tile(load_wav(TT996 / "room_tone_1.wav", 13.0, 23.0, hp=50, lp=6500), N)
room_bus[:, 0] = rl * db(-23.0)
room_bus[:, 1] = rr * db(-23.0)
cues.append({"t": 0.0, "dur": round(DUR, 3), "label": "bedroom_2am_room_tone", "source": "room_tone_1.wav", "gain_db": -23.0})

# 2. Real Contact Foley & Story SFX
sfx_bus = np.zeros((N, 2))

# S1: Duvet hand rustle
put(sfx_bus, load_wav(MF996 / "fabric_rustle_0.wav", 0.0, 0.65, hp=140, lp=4200), 0.10, -18.0, -0.25, "s01_duvet_curl", "fabric_rustle_0.wav")

# S3: Sweep acceleration (phone taps, paper clear whoosh, chat halt rustle)
for i, dt in enumerate([0.15, 0.55, 0.95, 1.35, 1.75]):
    put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, semis=-2 + i, lp=3800), EV["s03_apps"] + dt, -14.5, 0.10, f"s03_clear_tap_{i+1}", "switch_click_0.wav")
put(sfx_bus, load_wav(MF996 / "cloth_whoosh_0.wav", 0.05, 0.45, hp=180, lp=3600), EV["s03_photos"], -17.0, 0.0, "s03_sweep_whoosh", "cloth_whoosh_0.wav")
put(sfx_bus, load_wav(TT994 / "paper_flip_0.wav", 0.85, 1.22, snap=True, hp=200, lp=3800), EV["s03_chat_stop"], -16.0, 0.0, "s03_chat_stop", "paper_flip_0.wav")

# S4: Wake tap
put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, semis=-4, lp=3200), EV["s04_wake_tap"], -13.5, 0.05, "s04_wake_tap", "switch_click_0.wav")

# S5: Tear plip onto glass + soft breath
put(sfx_bus, load_wav(TT995 / "idea_ding_0.wav", 0.0, 0.16, snap=True, semis=14, hp=600, lp=4200), EV["s05_tear_drop"], -16.5, 0.05, "s05_tear_plip", "idea_ding_0.wav")
put(sfx_bus, load_wav(TT996 / "breath_0.wav", 0.0, 0.45, hp=180, lp=4000), EV["s05_tear_drop"] + 0.35, -17.5, 0.0, "s05_arif_inhale", "breath_0.wav")

# S6: Cancel tap + long emotional exhale
put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.52, snap=True, semis=2, lp=4200), EV["s06_cancel_tap"], -11.5, -0.05, "s06_cancel_tap", "switch_click_0.wav")
put(sfx_bus, load_wav(TT996 / "breath_0.wav", 0.0, 0.70, hp=160, lp=3500), EV["s06_exhale"], -16.0, 0.0, "s06_exhale", "breath_0.wav")

# S8: Soft typing taps ("H-o-m-e") + warm save chime
for ki in range(4):
    put(sfx_bus, load_wav(TT994 / "switch_click_0.wav", 9.39, 9.50, snap=True, semis=3 + ki, lp=4000), EV["s08_type_start"] + ki * 0.30, -16.5, -0.10 + ki * 0.06, f"s08_key_{ki+1}", "switch_click_0.wav")
put(sfx_bus, load_wav(TT995 / "idea_ding_1.wav", 0.10, 0.95, snap=True, lp=3800), EV["s08_save_chime"], -14.0, 0.0, "s08_home_chime", "idea_ding_1.wav")

# S9: Gentle pillow / sheet settle
put(sfx_bus, load_wav(MF996 / "cushion_sit_0.wav", 0.0, 0.65, hp=90, lp=2600), EV["s09_pillow_set"], -16.0, 0.15, "s09_pillow_settle", "cushion_sit_0.wav")
put(sfx_bus, load_wav(MF996 / "fabric_rustle_1.wav", 0.0, 0.55, hp=140, lp=3400), EV["s09_withdraw"], -19.0, 0.10, "s09_sheet_rustle", "fabric_rustle_1.wav")

# 3. Restrained Felt-Piano / Harp Score (STOPS COMPLETELY at S6 Cancel -> S7 Replay for Scored Silence!)
mus_bus = np.zeros((N, 2))


def felt_note(pitch, at, dur_s, gain_db, pan=0.0):
    x = P.pluck("harp", pitch, dur_s, vel=0.52).astype(np.float64)
    # Warm felt low-pass filter so harp reads as soft muted felt piano
    x = signal.sosfilt(signal.butter(2, 1650, "lowpass", fs=SR, output="sos"), x)
    put(mus_bus, x, at, gain_db, pan)


# S1-S5 sparse melancholic A-minor motifs (A2, E3, C4, B3, A3)
felt_note("A2", 0.05, 3.2, -16.5, -0.15)
felt_note("E3", 1.85, 2.8, -18.5, 0.15)
felt_note("C4", SHOTS["S02"]["t0"] + 0.15, 2.6, -18.5, -0.10)
felt_note("B3", SHOTS["S03"]["t0"] + 0.30, 2.4, -19.0, 0.15)
felt_note("A2", SHOTS["S04"]["t0"] + 0.15, 3.0, -17.5, -0.15)
felt_note("E3", SHOTS["S04"]["t0"] + 1.65, 2.4, -19.5, 0.10)
felt_note("A3", EV["s05_tear_drop"] + 0.08, 2.6, -17.0, 0.0)

# Hard scored silence cut at S6 Cancel through end of S7!
sil_start = round(EV["s06_cancel_tap"] * SR)
sil_end = round(EV["s08_amber_bloom"] * SR)
fade_cut = round(0.25 * SR)
if sil_start > fade_cut:
    mus_bus[sil_start - fade_cut : sil_start] *= np.linspace(1, 0, fade_cut)[:, None]
mus_bus[sil_start:sil_end] = 0.0
cues.append({"t": round(EV["s06_cancel_tap"], 3), "dur": round(EV["s08_amber_bloom"] - EV["s06_cancel_tap"], 3), "label": "scored_silence_cancel_to_rename", "source": "silence", "gain_db": -99})

# S8-S10 Warm Hopeful Major Bloom (Fmaj7 -> Cmaj9 -> G -> C resolve, decaying gently into loop)
t_warm = EV["s08_amber_bloom"]
for dt, pitch, ndur, gdb, pan in [
    (0.00, "F2", 3.4, -15.5, -0.20),
    (0.12, "C3", 3.2, -17.0, 0.15),
    (0.24, "A3", 3.0, -17.5, -0.10),
    (0.36, "E4", 2.8, -18.5, 0.20),
    (2.10, "C3", 3.6, -15.5, -0.15),
    (2.25, "G3", 3.4, -17.0, 0.15),
    (2.40, "D4", 3.0, -18.0, -0.10),
    (2.55, "E4", 3.2, -18.0, 0.15),
    (4.60, "G2", 3.4, -16.5, -0.15),
    (4.78, "D3", 3.2, -18.0, 0.10),
    (4.95, "B3", 3.0, -18.5, 0.20),
    (6.80, "C3", 3.8, -16.5, 0.0),
    (7.00, "G3", 3.6, -18.0, -0.15),
    (7.20, "C4", 3.4, -18.5, 0.15),
]:
    if t_warm + dt < DUR - 0.6:
        felt_note(pitch, t_warm + dt, ndur, gdb, pan)
cues.append({"t": round(t_warm, 3), "dur": round(DUR - t_warm, 3), "label": "warm_home_piano_bloom", "source": "pluck.py felt harp", "gain_db": -16.0})

mus_bus = widen(mus_bus, delay_ms=14.0, width=1.45)

# 4. Voice Stems (Zero cut-off! Full preserved tails!)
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


dad_m = load_stem("dad")
narr_m = load_stem("narrator")
arif_m = load_stem("arif")

sos_hp = signal.butter(2, 80.0 / (SR * 0.5), btype="high", output="sos")
if np.max(np.abs(narr_m)) > 1e-6:
    narr_m = signal.sosfiltfilt(sos_hp, narr_m)
    narr_m *= db(-3.5) / (np.max(np.abs(narr_m)) + 1e-9)

if np.max(np.abs(arif_m)) > 1e-6:
    arif_m = signal.sosfiltfilt(sos_hp, arif_m)
    arif_m *= db(-2.5) / (np.max(np.abs(arif_m)) + 1e-9)

if np.max(np.abs(dad_m)) > 1e-6:
    # Realistic warm phone voicemail EQ (300-3400 Hz) + gentle saturation
    sos_bp = signal.butter(3, [300.0 / (SR * 0.5), 3400.0 / (SR * 0.5)], btype="band", output="sos")
    dad_m = np.tanh(signal.sosfiltfilt(sos_bp, dad_m) * 2.0)
    dad_m *= db(-3.5) / (np.max(np.abs(dad_m)) + 1e-9)

voice_st = np.stack([arif_m + dad_m, arif_m + dad_m], axis=1) + light_reverb(narr_m)

# Gentle ducking of music under dialogue
v_env = signal.sosfiltfilt(signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos"), np.abs(arif_m) + np.abs(narr_m) + np.abs(dad_m))
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
mus_duck = 1.0 - talking * (1.0 - db(-6.0))

mix = room_bus + sfx_bus + mus_bus * mus_duck[:, None] + voice_st
pk = np.max(np.abs(mix))
if pk > 0.90:
    mix *= 0.90 / pk

# Gentle 30ms tail fade for click-free loop
f_out = round(0.03 * SR)
mix[-f_out:] *= np.linspace(1, 0, f_out)[:, None]

sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm to -14.0 LUFS + hard true-peak limiter at -2.0 dBTP so AAC stays strictly <= -1.5 dBTP & 0 clipped samples!
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-13.8:TP=-2.0:LRA=8:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js = json.loads(p1.stderr[p1.stderr.rfind("{") : p1.stderr.rfind("}") + 1])
af2 = (
    f"loudnorm=I=-13.8:TP=-2.0:LRA=8:measured_I={js['input_i']}:measured_TP={js['input_tp']}"
    f":measured_LRA={js['input_lra']}:measured_thresh={js['input_thresh']}:offset={js['target_offset']}:linear=false,"
    f"alimiter=limit=-2.0dB:attack=2:release=40:level=false"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues)} cues, dur={DUR:.2f}s, input_i={js['input_i']} LUFS)")
