#!/usr/bin/env python3
"""Build 48kHz stereo real-SFX soundtrack for The Tiny Transistor & The Pebble.

Uses ONLY real recorded CC0 / CC-BY / Mixkit audio files (zero synthesis).
All placements align to timeline.json timestamps with stereo panning tracking T1's x position.
"""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
RAW = ROOT / "raw"
REV_ASSETS = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/assets"
REV_SFX = REV_ASSETS / "sfx"
REV_KEN = REV_ASSETS / "kenney"

SR = 48000
DUR = 23.50
N = round(DUR * SR)


def load_trim(path: Path, start: float = 0.0, end: float | None = None,
              fade_in: float = 0.008, fade_out: float = 0.020,
              pitch_semitones: float = 0.0, hp_hz: float | None = None,
              snap_onset: bool = False, onset_thresh: float = 0.12) -> np.ndarray:
    """Load mono/stereo audio, optionally resample for pitch shift, trim, snap to onset, and fade."""
    y, sr = sf.read(str(path), always_2d=False)
    if y.ndim > 1:
        y = y.mean(axis=1)
    y = y.astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    i0 = max(0, round(start * SR))
    i1 = len(y) if end is None else min(len(y), round(end * SR))
    seg = y[i0:i1].copy()
    if len(seg) == 0:
        return np.zeros(1, dtype=np.float64)

    if pitch_semitones != 0.0:
        ratio = 2.0 ** (pitch_semitones / 12.0)
        new_len = max(8, round(len(seg) / ratio))
        seg = signal.resample(seg, new_len)

    if hp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, hp_hz, btype="highpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)

    if snap_onset and len(seg) > 480:
        pk = np.max(np.abs(seg))
        hits = np.where(np.abs(seg) >= onset_thresh * pk)[0]
        if len(hits) > 0:
            trim_idx = max(0, int(hits[0]) - round(0.004 * SR))
            seg = seg[trim_idx:]

    fi = min(len(seg) // 2, round(fade_in * SR))
    fo = min(len(seg) // 2, round(fade_out * SR))
    if fi > 1:
        seg[:fi] *= np.linspace(0.0, 1.0, fi)
    if fo > 1:
        seg[-fo:] *= np.linspace(1.0, 0.0, fo)
    return seg


def normalize_peak(x: np.ndarray, target_db: float = -3.0) -> np.ndarray:
    pk = np.max(np.abs(x))
    if pk < 1e-8:
        return x
    return x * ((10.0 ** (target_db / 20.0)) / pk)


def put(buf: np.ndarray, x: np.ndarray, at: float, gain_db: float = 0.0, pan: float = 0.0,
        cues: list | None = None, label: str = "", source: str = ""):
    start = round(at * SR)
    gain = 10.0 ** (gain_db / 20.0)
    if start < 0:
        x = x[-start:]
        start = 0
    n = min(len(x), len(buf) - start)
    if n <= 0:
        return
    p = float(np.clip(pan, -0.85, 0.85))
    buf[start:start + n, 0] += x[:n] * gain * np.sqrt((1.0 - p) / 2.0)
    buf[start:start + n, 1] += x[:n] * gain * np.sqrt((1.0 + p) / 2.0)
    if cues is not None:
        cues.append({
            "t": round(at, 3),
            "end": round(at + n / SR, 3),
            "label": label,
            "gain_db": gain_db,
            "pan": round(p, 2),
            "source": source,
        })


sfx_buf = np.zeros((N, 2), dtype=np.float64)
cues = []

# 1. Line draw (0.05 - 1.05s): Pencil drawing on paper (CC0, p_real 0.984)
pencil = normalize_peak(load_trim(RAW / "pencil_1.wav", 8.85, 9.92, fade_in=0.025, fade_out=0.06, hp_hz=180), -4.0)
put(sfx_buf, pencil, 0.05, gain_db=-2.0, pan=-0.1, cues=cues, label="line_draw", source="pencil_1.wav [8.85..9.92]")

# Pebble drop/tick at 30% (0.42s): Small stone tap (CC0, p_real 0.862)
pebble_tick = normalize_peak(load_trim(RAW / "kick_stone_0.wav", 7.707, 7.92, fade_in=0.003, fade_out=0.03, pitch_semitones=3.0, snap_onset=True), -6.0)
put(sfx_buf, pebble_tick, 0.42, gain_db=-6.0, pan=-0.38, cues=cues, label="pebble_settle", source="kick_stone_0.wav [7.707..7.92]")

# 2. Walk-in footsteps (1.35 .. 3.10s): Alternating distinct real wood taps (CC0, p_real 0.983-0.995)
step_trims = [
    (0.128, 0.34),
    (2.901, 3.14),
    (14.144, 14.36),
    (16.499, 16.72),
    (5.596, 5.80),
    (9.528, 9.75),
]
step_times = [1.35, 1.70, 2.05, 2.40, 2.75, 3.10]
for i, at in enumerate(step_times):
    st, en = step_trims[i % len(step_trims)]
    step_y = normalize_peak(load_trim(RAW / "footsteps_wood_0.wav", st, en, fade_in=0.002, fade_out=0.025, pitch_semitones=4.5, hp_hz=160, snap_onset=True), -8.0)
    pan = -0.75 + (i / max(1, len(step_times) - 1)) * 0.40
    put(sfx_buf, step_y, at, gain_db=-5.0, pan=pan, cues=cues, label=f"walk_step_{i+1}", source=f"footsteps_wood_0.wav [{st}..{en}]")

# 3. Trip (3.40s) + Faceplant thud (3.92s)
trip_woosh = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.42, fade_in=0.01, fade_out=0.05, pitch_semitones=4.0), -5.0)
put(sfx_buf, trip_woosh, 3.38, gain_db=-5.0, pan=-0.40, cues=cues, label="trip_whoosh", source="mk-1489_air-woosh.wav [0.06..0.42]")

fall_thud = normalize_peak(load_trim(REV_SFX / "mk-2198_strong-punches-to-the-body.wav", 0.109, 0.505, fade_in=0.004, fade_out=0.04), -1.5)
put(sfx_buf, fall_thud, 3.91, gain_db=-1.0, pan=-0.42, cues=cues, label="faceplant_thud", source="mk-2198_strong-punches-to-the-body.wav [0.109..0.505]")

# Subtle mechanical clack layer on T1 landing (Mixkit thin metal drop)
fall_clack = normalize_peak(load_trim(REV_SFX / "mk-3158_thin-metal-plate-drop.wav", 0.02, 0.35, fade_in=0.004, fade_out=0.04), -8.0)
put(sfx_buf, fall_clack, 3.92, gain_db=-9.0, pan=-0.42, cues=cues, label="faceplant_clack", source="mk-3158_thin-metal-plate-drop.wav [0.02..0.35]")

# 4. Get up & head shake (4.95s, 5.45s) + look L/R swishes (5.85s, 6.50s)
getup_soft = normalize_peak(load_trim(REV_KEN / "impactSoft_heavy_001.ogg", 0.0, 0.25, fade_in=0.008, fade_out=0.04, pitch_semitones=3.0), -8.0)
put(sfx_buf, getup_soft, 4.95, gain_db=-10.0, pan=-0.42, cues=cues, label="get_up_rustle", source="impactSoft_heavy_001.ogg [0.0..0.25]")

shake_whoosh = normalize_peak(load_trim(REV_SFX / "mk-1490_fast-whoosh-transition.wav", 0.36, 0.68, fade_in=0.015, fade_out=0.04, pitch_semitones=5.0), -6.0)
put(sfx_buf, shake_whoosh, 5.42, gain_db=-7.5, pan=-0.42, cues=cues, label="head_shake", source="mk-1490_fast-whoosh-transition.wav [0.36..0.68]")

look_l = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.28, fade_in=0.006, fade_out=0.04, pitch_semitones=6.0, snap_onset=True), -7.0)
look_r = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.08, 0.30, fade_in=0.006, fade_out=0.04, pitch_semitones=7.5, snap_onset=True), -7.0)
put(sfx_buf, look_l, 5.82, gain_db=-9.5, pan=-0.52, cues=cues, label="look_left", source="mk-1489_air-woosh.wav [0.06..0.28]")
put(sfx_buf, look_r, 6.48, gain_db=-9.5, pan=-0.32, cues=cues, label="look_right", source="mk-1489_air-woosh.wav [0.08..0.30]")

# 5. Spot pebble (7.45s) + Anger snap (8.50s)
look_down = normalize_peak(load_trim(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.05, 0.26, fade_in=0.003, fade_out=0.04, pitch_semitones=4.0, snap_onset=True), -7.0)
put(sfx_buf, look_down, 7.45, gain_db=-10.0, pan=-0.40, cues=cues, label="spot_pebble_tick", source="mk-1131_mechanical-tool-click.wav [0.05..0.26]")

anger_click = normalize_peak(load_trim(REV_SFX / "mk-2858_gear-metallic-lock-sound.wav", 0.0, 0.42, fade_in=0.005, fade_out=0.05), -5.0)
put(sfx_buf, anger_click, 8.50, gain_db=-5.0, pan=-0.42, cues=cues, label="anger_snap", source="mk-2858_gear-metallic-lock-sound.wav [0.0..0.42]")

# 6. Kick windup (9.65s) + Hard kick on pebble (9.85s) + Scream "Aaaaaa...!" (9.95s) + Pain hops + Sigh
kick_whoosh = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.30, fade_in=0.01, fade_out=0.03, pitch_semitones=5.0), -5.0)
put(sfx_buf, kick_whoosh, 9.64, gain_db=-5.5, pan=-0.40, cues=cues, label="kick_whoosh", source="mk-1489_air-woosh.wav [0.06..0.30]")

kick_rock = normalize_peak(load_trim(RAW / "kick_stone_0.wav", 7.707, 8.009, fade_in=0.003, fade_out=0.03), -2.0)
kick_punch = normalize_peak(load_trim(REV_SFX / "mk-2198_strong-punches-to-the-body.wav", 2.482, 2.830, fade_in=0.003, fade_out=0.04), -1.0)
put(sfx_buf, kick_rock, 9.85, gain_db=-2.0, pan=-0.38, cues=cues, label="kick_stone", source="kick_stone_0.wav [7.707..8.009]")
put(sfx_buf, kick_punch, 9.85, gain_db=-1.0, pan=-0.38, cues=cues, label="kick_impact", source="mk-2198_strong-punches-to-the-body.wav [2.482..2.830]")

# Comedic "Aaaaaa...!" scream (CC0 real human scream, pitched +4 semitones for tiny T1)
scream = normalize_peak(load_trim(RAW / "scream_male_1.wav", 0.16, 2.55, fade_in=0.015, fade_out=0.22, pitch_semitones=4.0, hp_hz=140), -1.5)
put(sfx_buf, scream, 9.95, gain_db=-1.5, pan=-0.45, cues=cues, label="pain_scream", source="scream_male_1.wav [0.16..2.55]")

# Pain hop footsteps (10.35, 10.85, 11.35, 11.85)
for i, at in enumerate([10.35, 10.85, 11.35, 11.85]):
    st, en = step_trims[(i + 1) % len(step_trims)]
    hop_s = normalize_peak(load_trim(RAW / "footsteps_wood_0.wav", st, en, fade_in=0.002, fade_out=0.025, pitch_semitones=3.5, hp_hz=150, snap_onset=True), -8.0)
    put(sfx_buf, hop_s, at, gain_db=-7.5, pan=-0.45, cues=cues, label=f"pain_hop_{i+1}", source=f"footsteps_wood_0.wav [{st}..{en}]")

# Exhausted pain groan/whimper (12.30s)
pain_groan = normalize_peak(load_trim(RAW / "scream_ow_0.wav", 1.902, 2.555, fade_in=0.03, fade_out=0.10, pitch_semitones=3.5, hp_hz=150), -4.0)
put(sfx_buf, pain_groan, 12.28, gain_db=-5.5, pan=-0.45, cues=cues, label="pain_crouch_whimper", source="scream_ow_0.wav [1.902..2.555]")

# 7. Deep breath inhale (14.00s) & exhale (15.20s) (CC0, p_real 0.954)
inhale = normalize_peak(load_trim(RAW / "breath_0.wav", 0.02, 1.24, fade_in=0.03, fade_out=0.06, hp_hz=120), -4.0)
exhale = normalize_peak(load_trim(RAW / "breath_0.wav", 1.38, 2.25, fade_in=0.03, fade_out=0.12, hp_hz=120), -4.0)
put(sfx_buf, inhale, 14.02, gain_db=-3.0, pan=-0.48, cues=cues, label="breath_inhale", source="breath_0.wav [0.02..1.24]")
put(sfx_buf, exhale, 15.20, gain_db=-3.5, pan=-0.48, cues=cues, label="breath_exhale", source="breath_0.wav [1.38..2.25]")

# 8. Fake-out windup (16.20s) + Leap boing/whoosh (17.25s) + Clean landing (18.35s)
fake_whoosh = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.34, fade_in=0.015, fade_out=0.05, pitch_semitones=4.0), -6.0)
put(sfx_buf, fake_whoosh, 16.20, gain_db=-6.5, pan=-0.44, cues=cues, label="fake_windup", source="mk-1489_air-woosh.wav [0.06..0.34]")

leap_boing = normalize_peak(load_trim(RAW / "boing_0.wav", 0.029, 0.505, fade_in=0.005, fade_out=0.04, pitch_semitones=2.0), -2.5)
leap_air = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.45, fade_in=0.01, fade_out=0.08, pitch_semitones=5.5), -6.0)
put(sfx_buf, leap_boing, 17.25, gain_db=-2.0, pan=-0.35, cues=cues, label="leap_boing", source="boing_0.wav [0.029..0.505]")
put(sfx_buf, leap_air, 17.27, gain_db=-7.0, pan=-0.30, cues=cues, label="leap_whoosh", source="mk-1489_air-woosh.wav [0.06..0.45]")

land_thud = normalize_peak(load_trim(REV_KEN / "impactSoft_heavy_001.ogg", 0.0, 0.28, fade_in=0.004, fade_out=0.04, pitch_semitones=2.0), -4.0)
put(sfx_buf, land_thud, 18.35, gain_db=-4.5, pan=-0.12, cues=cues, label="leap_land", source="impactSoft_heavy_001.ogg [0.0..0.28]")

# Forward strut steps (18.65, 19.00)
for i, at in enumerate([18.65, 19.00]):
    st, en = step_trims[(i + 3) % len(step_trims)]
    step_f = normalize_peak(load_trim(RAW / "footsteps_wood_0.wav", st, en, fade_in=0.002, fade_out=0.025, pitch_semitones=4.5, hp_hz=160, snap_onset=True), -8.0)
    put(sfx_buf, step_f, at, gain_db=-5.5, pan=-0.05 + i * 0.08, cues=cues, label=f"fwd_step_{i+1}", source=f"footsteps_wood_0.wav [{st}..{en}]")

# 9. Funny mocking tongue taunt (19.52s) (BY, Cartoon Taunt tongue and lips, p_real 0.896)
taunt = normalize_peak(load_trim(RAW / "taunt_0.wav", 8.045, 9.25, fade_in=0.005, fade_out=0.08, pitch_semitones=2.5, hp_hz=140, snap_onset=True), -2.5)
put(sfx_buf, taunt, 19.52, gain_db=-2.0, pan=0.04, cues=cues, label="mock_taunt", source="taunt_0.wav [8.045..9.25]")

# Cheerful human whistling exit (21.05 - 23.45s) (CC0, continuous phrase [3.46..5.86])
whistle = normalize_peak(load_trim(RAW / "whistle_human_0.wav", 3.46, 5.86, fade_in=0.02, fade_out=0.35, hp_hz=350, snap_onset=True), -3.5)
put(sfx_buf, whistle, 21.05, gain_db=-3.0, pan=0.38, cues=cues, label="whistle_exit", source="whistle_human_0.wav [3.46..5.86]")

# Jaunty exit steps (21.25 .. 22.85)
for i, at in enumerate([21.25, 21.65, 22.05, 22.45, 22.85]):
    st, en = step_trims[i % len(step_trims)]
    step_e = normalize_peak(load_trim(RAW / "footsteps_wood_0.wav", st, en, fade_in=0.002, fade_out=0.025, pitch_semitones=4.5, hp_hz=160, snap_onset=True), -8.0)
    fade_exit = -5.5 - i * 1.2
    put(sfx_buf, step_e, at, gain_db=fade_exit, pan=0.15 + i * 0.16, cues=cues, label=f"exit_step_{i+1}", source=f"footsteps_wood_0.wav [{st}..{en}]")

# Write SFX-only stem (for earshot QA)
sf.write(str(ROOT / "sfx_only.wav"), np.clip(sfx_buf, -0.99, 0.99), SR, subtype="PCM_24")

# Add continuous real indoor room tone bed (-48 dBFS) crossfaded seamlessly across full 23.5s
bed_a = load_trim(RAW / "room_tone_1.wav", 12.5, 26.5, fade_in=0.10, fade_out=0.50, hp_hz=80)
bed_b = load_trim(RAW / "room_tone_1.wav", 14.0, 26.5, fade_in=0.50, fade_out=0.25, hp_hz=80)
xf = round(0.50 * SR)
bed_full = np.zeros(N, dtype=np.float64)
n_a = min(len(bed_a), N)
bed_full[:n_a] += bed_a[:n_a]
start_b = max(0, len(bed_a) - xf)
n_b = min(len(bed_b), N - start_b)
if n_b > 0:
    bed_full[start_b:start_b + n_b] += bed_b[:n_b]
bed_rms = np.sqrt(np.mean(bed_full ** 2)) + 1e-12
target_bed_rms = 10.0 ** (-48.0 / 20.0)
bed_scaled = bed_full * (target_bed_rms / bed_rms)

mix = sfx_buf.copy()
mix[:, 0] += bed_scaled
mix[:, 1] += bed_scaled

# Gentle peak guard
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"Wrote sfx_only.wav, mix_raw.wav, cues_placed.json ({len(cues)} cues)")
