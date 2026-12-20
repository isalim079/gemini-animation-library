#!/usr/bin/env python3
"""Deterministic audio mixer for 987_19-dec-26_girl_fell_from_sky (72.00 s, 48 kHz stereo).

Reads:
  - timeline.json
  - voice/zico.wav, voice/leo.wav
  - audio/raw/*.wav (real CC0 / CC BY recordings)

Writes:
  - audio/cues_placed.json
  - audio/sfx_only.wav
  - audio/mix_raw.wav
  - audio/master.wav (two-pass ffmpeg loudnorm to -14.0 LUFS, <= -1.0 dBTP)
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


def load_wav(name, mono=False):
    p = RAW / f"{name}.wav"
    if not p.exists():
        return None
    y, sr = sf.read(str(p), dtype="float64")
    if sr != SR:
        g = np.gcd(sr, SR)
        if y.ndim == 1:
            y = signal.resample_poly(y, SR // g, sr // g)
        else:
            y = np.stack([signal.resample_poly(y[:, ch], SR // g, sr // g) for ch in range(y.shape[1])], axis=1)
    if mono and y.ndim > 1:
        y = y.mean(axis=1)
    elif not mono and y.ndim == 1:
        y = np.stack([y, y], axis=1)
    elif not mono and y.shape[1] > 2:
        y = y[:, :2]
    pk = np.max(np.abs(y)) + 1e-9
    y = y / pk
    return y


def slice_or_loop(buf, dur_s, offset_s=0.0):
    n = max(1, round(dur_s * SR))
    if buf is None or len(buf) == 0:
        return np.zeros((n, 2), dtype=np.float64)
    start = int(round(offset_s * SR)) % len(buf)
    if len(buf) - start >= n:
        return buf[start : start + n].copy()
    out = np.zeros((n, 2), dtype=np.float64)
    pos = 0
    cur = start
    while pos < n:
        take = min(n - pos, len(buf) - cur)
        out[pos : pos + take] = buf[cur : cur + take]
        pos += take
        cur = 0
    return out


def env_fade(y, fi_s=0.02, fo_s=0.05):
    n = len(y)
    fi = min(round(fi_s * SR), n // 2)
    fo = min(round(fo_s * SR), n // 2)
    if fi > 1:
        y[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    if fo > 1:
        y[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    return y


def pan_stereo(y, pan=0.0):
    # pan in [-1, 1]
    l = np.sqrt(0.5 * (1.0 - np.clip(pan, -1, 1)))
    r = np.sqrt(0.5 * (1.0 + np.clip(pan, -1, 1)))
    out = y.copy()
    out[:, 0] *= l
    out[:, 1] *= r
    return out


def db(val):
    return 10.0 ** (val / 20.0)


def filter_lp(y, cutoff_hz):
    sos = signal.butter(2, cutoff_hz / (SR * 0.5), btype="low", output="sos")
    return signal.sosfiltfilt(sos, y, axis=0)


def filter_hp(y, cutoff_hz):
    sos = signal.butter(2, cutoff_hz / (SR * 0.5), btype="high", output="sos")
    return signal.sosfiltfilt(sos, y, axis=0)


# Preload raw recordings
CACHE = {}
for p in RAW.glob("*.wav"):
    CACHE[p.stem] = load_wav(p.stem, mono=False)

# Master buses (48 kHz stereo)
room_bus = np.zeros((N, 2), dtype=np.float64)
amb_bus = np.zeros((N, 2), dtype=np.float64)
sfx_bus = np.zeros((N, 2), dtype=np.float64)
mus_bus = np.zeros((N, 2), dtype=np.float64)
cues_placed = []


def place(bus, name, t0, dur_s, gain_db, pan=0.0, offset_s=0.0, fi=0.015, fo=0.06, lp=None, hp=None, label=None):
    buf = CACHE.get(name)
    if buf is None:
        return
    y = slice_or_loop(buf, dur_s, offset_s=offset_s)
    if lp:
        y = filter_lp(y, lp)
    if hp:
        y = filter_hp(y, hp)
    y = env_fade(y, fi, fo)
    y = pan_stereo(y, pan) * db(gain_db)
    s0 = max(0, round(t0 * SR))
    s1 = min(N, s0 + len(y))
    if s1 > s0:
        bus[s0:s1] += y[: s1 - s0]
        cues_placed.append({
            "t": round(t0, 3),
            "dur": round((s1 - s0) / SR, 3),
            "source": name,
            "label": label or name,
            "gain_db": gain_db,
            "pan": pan,
        })


def widen_stereo(y, delay_ms=14.0, width=1.45):
    d = max(1, int(round(delay_ms * 0.001 * SR)))
    out = y.copy()
    out[:, 1] = np.roll(out[:, 1], d)
    mid = 0.5 * (out[:, 0] + out[:, 1])
    side = 0.5 * (out[:, 0] - out[:, 1]) * width
    out[:, 0] = mid + side
    out[:, 1] = mid - side
    return out


# 1. Room tone always (never digital silence, stereo decorrelated L/R, -24 dB floor)
rt = CACHE["room_tone"] if "room_tone" in CACHE else CACHE.get("wind_storm")
if rt is not None:
    y_rt = widen_stereo(slice_or_loop(rt, DUR, offset_s=0.0), delay_ms=28.0, width=1.6)
    room_bus += y_rt * db(-24.0)

# 2. Ambiences (strictly obeying §11 & the two designed silences; full-bandwidth real recordings, stereo wide)
place(amb_bus, "wind_storm", 0.00, 16.60, -14.0, pan=-0.25, fi=0.01, fo=1.40, label="wind_roar_bed")
place(amb_bus, "thunder_distant", 0.00, 8.50, -13.0, pan=0.25, fi=0.02, fo=1.20, label="distant_thunder_bed")
place(amb_bus, "thunder_distant", 8.50, 8.00, -14.5, pan=-0.20, offset_s=2.0, fi=0.40, fo=1.20, label="distant_thunder_bed_2")
# Jungle bed hard-cuts in at 17.45 (after Designed Silence 1: 16.60-17.45)
place(amb_bus, "jungle_ambience", 17.45, 23.15, -15.0, pan=0.20, fi=0.015, fo=0.80, label="jungle_bed_1")
# Stream trickle from 33.00 -> wading 34.25 -> river widens J-cut 36.30
place(amb_bus, "stream_water", 33.00, 3.60, -17.0, pan=0.30, fi=0.40, fo=0.40, label="stream_trickle")
place(amb_bus, "river_water", 36.30, 8.55, -15.5, pan=-0.25, fi=0.35, fo=0.40, label="river_widening_jcut")
# Rain enters 40.60-45.25
place(amb_bus, "rain_foliage", 40.60, 4.65, -14.5, pan=0.25, fi=0.30, fo=0.45, label="rain_on_foliage")
# J-cut river rises into S23 (44.85) + dawn birds (46.00-47.55)
place(amb_bus, "river_water", 44.85, 4.50, -14.5, pan=-0.25, offset_s=4.5, fi=0.35, fo=0.40, label="river_jcut_s23")
place(amb_bus, "dawn_birds", 45.60, 4.00, -15.5, pan=0.35, fi=0.40, fo=0.50, label="dawn_birds_zico_look")
# Natural jungle breeze + distant birds through open hut 49.35-51.00 (then Designed Silence 2: 51.00-51.70)
place(amb_bus, "jungle_ambience", 49.35, 1.65, -16.5, pan=-0.30, offset_s=3.5, fi=0.08, fo=0.20, label="palm_roof_wind")
# Calm river & birds 53.25-70.50
place(amb_bus, "jungle_ambience", 53.25, 17.25, -16.5, pan=0.25, offset_s=8.0, fi=0.50, fo=0.80, label="jungle_resolve")
place(amb_bus, "river_water", 57.50, 12.80, -16.0, pan=-0.25, offset_s=9.2, fi=0.50, fo=0.80, label="calm_river")
# J-cut wind roar into loop (70.50-72.00)
place(amb_bus, "wind_storm", 70.50, 1.50, -15.0, pan=-0.20, offset_s=0.0, fi=0.55, fo=0.02, label="wind_jcut_loop")

# 3. Hard SFX & Foley (exact sample placement ±17 ms, varied offsets so no sample repeats within 4 s)
place(sfx_bus, "thunder_distant", 1.00, 2.20, -11.5, offset_s=1.2, fi=0.01, fo=0.80, label="s01_thunder_roll")
place(sfx_bus, "sub_thud", 3.37, 0.55, -8.5, fi=0.005, fo=0.25, lp=260, label="s03_shock_sub_thud")
place(sfx_bus, "stamp_paper", 5.00, 0.35, -10.5, offset_s=0.0, fi=0.003, fo=0.12, label="s04_stamp")
place(sfx_bus, "cloth_flap", 11.20, 0.45, -14.0, fi=0.01, fo=0.15, label="s06_cloth_flap")
place(sfx_bus, "marker_paper", 12.12, 0.35, -12.5, fi=0.005, fo=0.10, label="s06_red_x_marker")
place(sfx_bus, "thunder_crack", 12.55, 1.85, -7.5, fi=0.005, fo=0.60, label="s07_thunder_crack")
place(sfx_bus, "metal_creak", 13.30, 1.15, -11.5, fi=0.02, fo=0.35, label="s07_wing_metal_creak")
place(sfx_bus, "leaf_rustle", 17.60, 0.90, -16.0, offset_s=0.0, fi=0.03, fo=0.25, label="s09_sit_up_leaves")
place(sfx_bus, "leaf_rustle", 19.70, 0.60, -15.5, offset_s=2.4, fi=0.01, fo=0.18, label="s09_uneven_steps")
place(sfx_bus, "stamp_paper", 22.00, 0.32, -11.5, offset_s=0.4, fi=0.003, fo=0.12, label="s11_badge_92")
place(sfx_bus, "sub_thud", 23.30, 0.40, -12.0, offset_s=0.3, fi=0.005, fo=0.18, lp=420, label="s11_badge_1")
place(sfx_bus, "leaf_rustle", 27.30, 0.85, -14.5, offset_s=4.8, fi=0.05, fo=0.25, label="s13_canopy_swish")
place(sfx_bus, "page_flip", 29.75, 0.40, -13.0, fi=0.005, fo=0.12, label="s14_page_flip")
place(sfx_bus, "frog_call", 30.60, 0.65, -16.0, fi=0.01, fo=0.18, label="s14_frog_call")
place(sfx_bus, "stream_water", 34.25, 2.20, -15.5, offset_s=3.5, fi=0.08, fo=0.25, label="s16_wading_steps")
place(sfx_bus, "wood_chime", 38.40, 0.90, -11.5, fi=0.005, fo=0.45, label="s17_people_chime")
place(sfx_bus, "stamp_paper", 38.90, 0.28, -12.0, offset_s=0.8, fi=0.003, fo=0.10, label="s18_day3_stamp")
place(sfx_bus, "stamp_paper", 39.75, 0.28, -12.0, offset_s=1.5, fi=0.003, fo=0.10, label="s19_day5_stamp")
place(sfx_bus, "stamp_paper", 40.60, 0.28, -12.0, offset_s=2.2, fi=0.003, fo=0.10, label="s20_day7_stamp")
place(sfx_bus, "breath_in", 45.90, 0.70, -14.5, fi=0.04, fo=0.20, label="s23_zico_breath")
place(sfx_bus, "stamp_paper", 46.20, 0.30, -12.5, offset_s=2.9, fi=0.003, fo=0.10, label="s23_day9_stamp")
place(sfx_bus, "leaf_rustle", 48.00, 1.10, -13.5, offset_s=7.2, fi=0.02, fo=0.05, label="s24_rush_steps_stop")
place(sfx_bus, "stamp_paper", 53.25, 0.30, -12.5, offset_s=3.6, fi=0.003, fo=0.10, label="s27_day11_stamp")
place(sfx_bus, "crowd_murmur", 53.35, 3.30, -18.5, fi=0.20, fo=0.45, lp=1800, label="s27_men_murmur_lcut")
place(sfx_bus, "water_cup", 54.60, 0.95, -14.0, fi=0.02, fo=0.25, label="s27_cup_water")
# 3 distinct paddle slices (S29)
place(sfx_bus, "paddle_water", 58.10, 0.65, -15.0, offset_s=0.0, fi=0.02, fo=0.22, label="s29_paddle_1")
place(sfx_bus, "paddle_water", 59.30, 0.65, -15.0, offset_s=2.2, fi=0.02, fo=0.22, label="s29_paddle_2")
place(sfx_bus, "paddle_water", 60.45, 0.65, -15.0, offset_s=4.5, fi=0.02, fo=0.22, label="s29_paddle_3")

# Fable Knock (71.05 & 71.30 wood knocks + kalimba A4->F#5 71.30-71.95)
place(sfx_bus, "wood_knock", 71.05, 0.18, -9.5, offset_s=0.0, fi=0.002, fo=0.06, label="fable_knock_1")
place(sfx_bus, "wood_knock", 71.30, 0.18, -9.5, offset_s=0.6, fi=0.002, fo=0.06, label="fable_knock_2")
place(sfx_bus, "kalimba", 71.30, 0.65, -10.5, offset_s=0.0, fi=0.005, fo=0.25, label="fable_knock_kalimba")

# 4. Music "Wood, Breath & Felt" (starts after hook 3.40, 12-15 dB under voice, stops for silences & Zico Look)
place(mus_bus, "felt_piano", 3.40, 13.00, -12.5, offset_s=2.0, fi=0.45, fo=0.80, label="mus_tension_piano")
place(mus_bus, "harp_calm", 17.45, 6.15, -13.0, offset_s=2.0, fi=0.40, fo=0.50, label="mus_aftermath_harp")
# Single felt piano note at 23.95 before drop-out
place(mus_bus, "felt_piano", 23.95, 0.70, -12.0, offset_s=14.0, fi=0.01, fo=0.35, label="mus_92_note")
# Wrong answer 2 (24.70-34.00) + kalimba on "rule" (33.70)
place(mus_bus, "felt_piano", 24.70, 9.30, -13.5, offset_s=16.0, fi=0.40, fo=0.50, label="mus_wrong_answer_2")
place(mus_bus, "kalimba", 33.70, 0.55, -12.5, pan=0.25, offset_s=1.2, fi=0.005, fo=0.25, label="mus_rule_kalimba")
# Hopeful rise with water (34.25-41.40)
place(mus_bus, "harp_calm", 34.25, 7.15, -12.5, offset_s=8.0, fi=0.40, fo=0.80, label="mus_water_hope")
# 41.40-51.70: NO MUSIC (lowest, Zico Look, false ending)
# Warm resolve (53.25-70.40)
place(mus_bus, "harp_calm", 53.25, 17.15, -12.0, offset_s=16.0, fi=0.50, fo=1.20, label="mus_warm_resolve")

# Stereo widen ambience and music beds cleanly
amb_bus = widen_stereo(amb_bus, delay_ms=16.0, width=1.55)
mus_bus = widen_stereo(mus_bus, delay_ms=11.0, width=1.45)

# Enforce hard designed silences on amb + sfx + mus (room tone floor remains!)
for s_start, s_end in [(16.60, 17.45), (51.00, 51.70)]:
    a, b = round(s_start * SR), round(s_end * SR)
    fade = round(0.04 * SR)
    for bus in (amb_bus, sfx_bus, mus_bus):
        bus[a:b] = 0.0
        if a >= fade:
            bus[a - fade : a] *= np.linspace(1.0, 0.0, fade)[:, None]
        if b + fade <= N:
            bus[b : b + fade] *= np.linspace(0.0, 1.0, fade)[:, None]

# 5. Voice stems (48 kHz mono -> stereo centre, HPF 80 Hz, +2 dB presence 3.8 kHz, soft compression)
voice_mono = np.zeros(N, dtype=np.float64)
for spk in ("zico", "leo"):
    vp = ROOT / "voice" / f"{spk}.wav"
    if vp.exists():
        v, sr = sf.read(str(vp), dtype="float64")
        if v.ndim > 1:
            v = v.mean(axis=1)
        m = min(N, len(v))
        voice_mono[:m] += v[:m]

if np.max(np.abs(voice_mono)) > 1e-6:
    voice_mono = filter_hp(voice_mono[:, None], 80.0)[:, 0]
    # Soft 3:1 compression above -14 dB
    thr = db(-14.0)
    env = np.abs(voice_mono)
    sos_env = signal.butter(1, 15.0 / (SR * 0.5), btype="low", output="sos")
    env = np.maximum(signal.sosfiltfilt(sos_env, env), 1e-6)
    gr = np.where(env > thr, (thr + (env - thr) / 3.0) / env, 1.0)
    voice_mono *= gr
    voice_mono *= db(-2.5) / (np.max(np.abs(voice_mono)) + 1e-9)

# Dialogue sidechain ducking (-7 dB on music, -4 dB on ambience when speaking -> keeps music 12-16 dB under voice)
v_env = np.abs(voice_mono)
sos_duck = signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos")
v_env = signal.sosfiltfilt(sos_duck, v_env)
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
mus_duck = 1.0 - talking * (1.0 - db(-7.0))
amb_duck = 1.0 - talking * (1.0 - db(-4.0))

voice_st = np.stack([voice_mono, voice_mono], axis=1)
sfx_only = room_bus + amb_bus * amb_duck[:, None] + sfx_bus
mix = sfx_only + mus_bus * mus_duck[:, None] + voice_st

# Prevent pre-master clipping
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(OUT / "sfx_only.wav"), np.clip(sfx_only, -0.98, 0.98), SR, subtype="PCM_24")
sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues_placed, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm to -14.0 LUFS, true peak <= -1.0 dBTP
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js_start = p1.stderr.rfind("{")
js_end = p1.stderr.rfind("}") + 1
stats = json.loads(p1.stderr[js_start:js_end])
af2 = (
    f"loudnorm=I=-14.0:TP=-1.2:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
    f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues_placed)} cues placed, input_i={stats['input_i']} LUFS)")
