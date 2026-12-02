#!/usr/bin/env python3
"""Build advanced 48kHz stereo PURE SFX & Foley soundtrack for The Tiny Transistor vs The Vacuum Tube.

ZERO background music — driven exclusively by real CC0 / CC-BY / Mixkit Foley, vacuum heating hum/sizzle,
non-repetitive footsteps, thermal glass ticks, electric sparks, stop-down tension dips, and pan tracking.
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
DEC1_RAW = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"
REV_SFX = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/assets/sfx"

SR = 48000
DUR = 25.50
N = round(DUR * SR)


def load_trim(path: Path, start: float = 0.0, end: float | None = None,
              fade_in: float = 0.008, fade_out: float = 0.020,
              pitch_semitones: float = 0.0, hp_hz: float | None = None,
              lp_hz: float | None = None, snap_onset: bool = False,
              onset_thresh: float = 0.12) -> np.ndarray:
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
        seg = signal.resample(seg, max(8, round(len(seg) / ratio)))
    if hp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, hp_hz, btype="highpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)
    if lp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, lp_hz, btype="lowpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)
    if snap_onset and len(seg) > 480:
        pk = np.max(np.abs(seg))
        hits = np.where(np.abs(seg) >= onset_thresh * pk)[0]
        if len(hits) > 0:
            seg = seg[max(0, int(hits[0]) - round(0.004 * SR)):]
    fi = min(len(seg) // 2, round(fade_in * SR))
    fo = min(len(seg) // 2, round(fade_out * SR))
    if fi > 1:
        seg[:fi] *= np.linspace(0.0, 1.0, fi)
    if fo > 1:
        seg[-fo:] *= np.linspace(1.0, 0.0, fo)
    return seg


def normalize_peak(x: np.ndarray, target_db: float = -3.0) -> np.ndarray:
    pk = np.max(np.abs(x))
    return x if pk < 1e-8 else x * ((10.0 ** (target_db / 20.0)) / pk)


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


mix = np.zeros((N, 2), dtype=np.float64)
cues = []
t_ax = np.linspace(0, DUR, N, endpoint=False)

# ==============================================================================
# 1. BALANCED STEREO ROOM + VACUUM TUBE HEATING SOUNDSCAPE (Zero Background Music!)
# ==============================================================================
# Load stereo room ambience natively (natural correlated stereo image!) + warm hum + smoothed thermal sizzle
room = load_trim(DEC1_RAW / "room_tone_0.wav", 0.5, DUR + 0.5, fade_in=0.2, fade_out=0.3, lp_hz=4500)
room = room[:N] if len(room) >= N else np.pad(room, (0, N - len(room)))
room *= (10.0 ** (-26.0 / 20.0)) / (np.sqrt(np.mean(room ** 2)) + 1e-9)

hum_a = load_trim(RAW / "electric_hum_0.wav", 2.0, DUR + 2.0, fade_in=0.1, fade_out=0.3, lp_hz=680)
hum_b = load_trim(RAW / "electric_hum_1.wav", 1.5, DUR + 1.5, fade_in=0.1, fade_out=0.3, lp_hz=720)
hum_a = hum_a[:N] if len(hum_a) >= N else np.pad(hum_a, (0, N - len(hum_a)))
hum_b = hum_b[:N] if len(hum_b) >= N else np.pad(hum_b, (0, N - len(hum_b)))
hum_a *= (10.0 ** (-18.5 / 20.0)) / (np.sqrt(np.mean(hum_a ** 2)) + 1e-9)
hum_b *= (10.0 ** (-18.5 / 20.0)) / (np.sqrt(np.mean(hum_b ** 2)) + 1e-9)
# Coherent stereo width: 82% shared core + 18% L/R spread -> target side/mid around -9..-12 dB!
hum_mid = 0.5 * (hum_a + hum_b)
hum_side = 0.5 * (hum_a - hum_b)
hum_l = hum_mid + 0.25 * hum_side
hum_r = hum_mid - 0.25 * hum_side

# Thermal glass/steam heating sizzle (tightly bandpass 800..4800 Hz so ZERO harsh >8kHz hiss!)
heat_a = load_trim(RAW / "sizzle_0.wav", 2.0, DUR + 2.0, fade_in=0.15, fade_out=0.3, hp_hz=800, lp_hz=4800)
heat_a = heat_a[:N] if len(heat_a) >= N else np.pad(heat_a, (0, N - len(heat_a)))
heat_a *= (10.0 ** (-27.0 / 20.0)) / (np.sqrt(np.mean(heat_a ** 2)) + 1e-9)

hum_env = np.where(
    (t_ax >= 7.2) & (t_ax <= 10.55), 1.75,
    np.where((t_ax > 10.55) & (t_ax < 13.45), 0.35,
             np.where(t_ax < 15.6, 0.85, 0.25))
)
heat_env = np.where(
    (t_ax >= 7.2) & (t_ax <= 10.55), 1.65,
    np.where((t_ax > 10.55) & (t_ax < 13.45), 0.20,
             np.where(t_ax < 15.8, 0.65, 0.15))
)

mix[:, 0] += room * 0.75 + hum_l * hum_env * 1.08 + heat_a * heat_env * 1.08
mix[:, 1] += room * 0.72 + hum_r * hum_env * 0.92 + np.roll(heat_a, 140) * heat_env * 0.92

# ==============================================================================
# 2. DISTINCT REAL FOLEY POOLS (Zero repeating machine-gun hits)
# ==============================================================================
step_pool = [
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_0.wav", 0.128, 0.34, fade_in=0.004, fade_out=0.025, pitch_semitones=1.8, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_0.wav", 2.901, 3.14, fade_in=0.004, fade_out=0.025, pitch_semitones=1.0, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_0.wav", 14.144, 14.36, fade_in=0.004, fade_out=0.025, pitch_semitones=0.5, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_0.wav", 16.499, 16.72, fade_in=0.004, fade_out=0.025, pitch_semitones=2.1, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_1.wav", 0.35, 0.60, fade_in=0.004, fade_out=0.025, pitch_semitones=1.0, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_wood_1.wav", 1.85, 2.10, fade_in=0.004, fade_out=0.025, pitch_semitones=0.0, lp_hz=5500, snap_onset=True), -5.0),
    normalize_peak(load_trim(DEC1_RAW / "footsteps_tiles_0.wav", 0.45, 0.68, fade_in=0.004, fade_out=0.025, pitch_semitones=0.4, lp_hz=5500, snap_onset=True), -5.5),
]

# ==============================================================================
# 3. FRAME-EXACT BEAT CUES & MICRO-FOLEY TEXTURE
# ==============================================================================
# Beat 1 (0.04s): Tube power-on relay clunk + hum swell + spark crackle + thermal glass pings
hum_open = normalize_peak(load_trim(RAW / "electric_hum_1.wav", 0.32, 1.35, fade_in=0.01, fade_out=0.15, lp_hz=4500, snap_onset=True), -4.5)
spark_a = normalize_peak(load_trim(RAW / "electric_spark_0.wav", 0.08, 0.72, fade_in=0.005, fade_out=0.08, lp_hz=6000, snap_onset=True), -4.5)
thermal_ping = normalize_peak(load_trim(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.32, fade_in=0.004, fade_out=0.08, pitch_semitones=6.0, lp_hz=6500, snap_onset=True), -7.5)
thermal_ping_2 = normalize_peak(load_trim(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.28, fade_in=0.004, fade_out=0.08, pitch_semitones=3.0, lp_hz=6500, snap_onset=True), -8.0)
put(mix, hum_open, 0.04, gain_db=-3.5, pan=-0.18, cues=cues, label="tube_power_on_hum", source="electric_hum_1.wav")
put(mix, spark_a, 0.38, gain_db=-5.0, pan=-0.18, cues=cues, label="tube_heat_spark_open", source="electric_spark_0.wav")
put(mix, thermal_ping, 0.72, gain_db=-7.5, pan=-0.20, cues=cues, label="glass_thermal_ping_1", source="mk-2183_glass-hitting-a-metal.wav")
put(mix, thermal_ping_2, 1.02, gain_db=-9.0, pan=-0.16, cues=cues, label="glass_thermal_ping_2", source="mk-2183_glass-hitting-a-metal.wav")

# Beat 2 (1.15 - 4.25s): Cheerful whistling + crisp alternating footsteps panning L->C
whistle = normalize_peak(load_trim(RAW / "whistle_happy_0.wav", 0.45, 3.45, fade_in=0.03, fade_out=0.15, lp_hz=5500, snap_onset=True), -3.5)
put(mix, whistle, 1.25, gain_db=-1.5, pan=-0.45, cues=cues, label="t1_whistle_entry", source="whistle_happy_0.wav")
for i, wt in enumerate([1.40, 1.80, 2.20, 2.60, 3.00, 3.40, 3.80]):
    put(mix, step_pool[i % len(step_pool)], wt, gain_db=-2.8, pan=-0.65 + 0.35 * (i / 6.0),
        cues=(cues if i in (0, 3, 6) else None), label=f"entry_footstep_{i}", source="footsteps_wood_0/1.wav")

# Beat 3 (4.30 - 7.30s): Skid brake + step-by-step crane look-up micro clicks + wide-eyed gasp!
skid = normalize_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.45, fade_in=0.008, fade_out=0.06, pitch_semitones=2.0, lp_hz=5500, snap_onset=True), -4.5)
twist_up = normalize_peak(load_trim(REV_SFX / "mk-859_mechanical-twist-tool.wav", 0.10, 0.78, fade_in=0.02, fade_out=0.08, pitch_semitones=4.0, lp_hz=5500, snap_onset=True), -5.0)
click_micro = normalize_peak(load_trim(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.07, 0.18, fade_in=0.003, fade_out=0.02, pitch_semitones=3.0, snap_onset=True), -7.5)
gasp = normalize_peak(load_trim(RAW / "gasp_0.wav", 1.48, 2.12, fade_in=0.008, fade_out=0.08, pitch_semitones=1.5, lp_hz=5500, snap_onset=True), -2.5)
put(mix, skid, 4.30, gain_db=-3.5, pan=-0.42, cues=cues, label="t1_stop_skid", source="mk-1489_air-woosh.wav")
put(mix, step_pool[6], 4.36, gain_db=-4.0, pan=-0.42, cues=cues, label="t1_brake_step", source="footsteps_tiles_0.wav")
put(mix, click_micro, 4.72, gain_db=-7.5, pan=-0.40, label="scan_down_tick", source="mk-1131_mechanical-tool-click.wav")
put(mix, twist_up, 5.25, gain_db=-4.0, pan=-0.40, cues=cues, label="scan_up_creak", source="mk-859_mechanical-twist-tool.wav")
put(mix, click_micro, 5.95, gain_db=-8.0, pan=-0.40, label="scan_top_tick", source="mk-1131_mechanical-tool-click.wav")
put(mix, gasp, 6.42, gain_db=-0.5, pan=-0.40, cues=cues, label="t1_obaak_gasp", source="gasp_0.wav")

# Beat 4 (7.35 - 10.55s): Hot filament arcs & sinister bully chuckle ("dushto hashi")
spark_b = normalize_peak(load_trim(RAW / "electric_spark_1.wav", 0.05, 1.25, fade_in=0.005, fade_out=0.10, lp_hz=6000, snap_onset=True), -3.5)
spark_c = normalize_peak(load_trim(RAW / "electric_spark_0.wav", 0.12, 1.05, fade_in=0.005, fade_out=0.10, pitch_semitones=-2.0, lp_hz=5500, snap_onset=True), -4.0)
bully_chuckle = normalize_peak(load_trim(RAW / "chuckle_0.wav", 0.11, 1.78, fade_in=0.015, fade_out=0.12, pitch_semitones=-2.5, lp_hz=5000, snap_onset=True), -2.5)
put(mix, spark_b, 7.45, gain_db=-2.5, pan=-0.16, cues=cues, label="tube_bully_spark_1", source="electric_spark_1.wav")
put(mix, bully_chuckle, 8.35, gain_db=-0.5, pan=-0.16, cues=cues, label="tube_dushto_hashi", source="chuckle_0.wav")
put(mix, spark_c, 9.75, gain_db=-4.5, pan=-0.16, cues=cues, label="tube_bully_spark_2", source="electric_spark_0.wav")

# Beat 5 (10.58 - 14.30s): Hand-to-chin tap at 10.60s + thinking ticks + 💡 IDEA Ding!
click_a = normalize_peak(load_trim(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.07, 0.24, fade_in=0.003, fade_out=0.03, pitch_semitones=1.5, snap_onset=True), -5.0)
click_b = normalize_peak(load_trim(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.07, 0.24, fade_in=0.003, fade_out=0.03, pitch_semitones=5.0, snap_onset=True), -5.5)
idea_ding = normalize_peak(load_trim(RAW / "idea_ding_0.wav", 0.05, 1.15, fade_in=0.004, fade_out=0.14, lp_hz=6500, snap_onset=True), -2.5)
put(mix, click_a, 10.60, gain_db=-4.0, pan=-0.40, cues=cues, label="chin_think_tap", source="mk-1131_mechanical-tool-click.wav")
put(mix, click_b, 11.12, gain_db=-5.0, pan=-0.40, cues=cues, label="thought_bubble_pop", source="mk-1131_mechanical-tool-click.wav")
for tt in [11.75, 12.28, 12.82]:
    put(mix, click_micro, tt, gain_db=-8.5, pan=-0.40, label="think_micro_tick", source="mk-1131_mechanical-tool-click.wav")
put(mix, idea_ding, 13.45, gain_db=0.5, pan=-0.40, cues=cues, label="idea_lightbulb_ding", source="idea_ding_0.wav")

# Beat 6 (14.40 - 17.80s): Weak faint input ripples -> Blazing Amplified Power Surge + Shock Hit!
weak_tick = normalize_peak(load_trim(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.22, fade_in=0.003, fade_out=0.04, pitch_semitones=6.0, lp_hz=6000, snap_onset=True), -7.5)
power_up = normalize_peak(load_trim(RAW / "power_up_0.wav", 1.03, 3.65, fade_in=0.03, fade_out=0.22, lp_hz=6500, snap_onset=True), -2.0)
beam_hit = normalize_peak(load_trim(REV_SFX / "mk-2980_factory-metal-hard-hit.wav", 0.0, 0.48, fade_in=0.004, fade_out=0.08, lp_hz=5500, snap_onset=True), -2.5)
for wt in [14.40, 14.66, 14.92]:
    put(mix, weak_tick, wt, gain_db=-7.5, pan=-0.55, cues=(cues if wt == 14.40 else None), label="weak_signal_pulse", source="mk-2183_glass-hitting-a-metal.wav")
put(mix, power_up, 15.10, gain_db=0.5, pan=0.0, cues=cues, label="amplify_power_surge", source="power_up_0.wav")
put(mix, beam_hit, 15.40, gain_db=-2.5, pan=-0.16, cues=cues, label="tube_shock_blast", source="mk-2980_factory-metal-hard-hit.wav")
put(mix, thermal_ping, 16.95, gain_db=-6.5, pan=-0.16, cues=cues, label="tube_cool_down_ping", source="mk-2183_glass-hitting-a-metal.wav")

# Beat 7 (17.85 - 20.45s): Crouch coil -> High Boing Leap -> Overhead Air Swoosh -> Two-Foot Land
coil_crouch = normalize_peak(load_trim(REV_SFX / "mk-2895_metallic-boing-hit.wav", 0.0, 0.28, fade_in=0.004, fade_out=0.05, pitch_semitones=2.0, lp_hz=5500, snap_onset=True), -5.0)
boing = normalize_peak(load_trim(DEC1_RAW / "boing_0.wav", 0.0, 0.55, fade_in=0.004, fade_out=0.05, pitch_semitones=2.0, lp_hz=5500, snap_onset=True), -3.0)
air_sw = normalize_peak(load_trim(REV_SFX / "mk-1490_fast-whoosh-transition.wav", 0.34, 0.85, fade_in=0.01, fade_out=0.10, lp_hz=5500, snap_onset=True), -3.0)
land_thud = normalize_peak(load_trim(REV_SFX / "mk-2177_metal-grill-quick-hit.wav", 0.0, 0.22, fade_in=0.003, fade_out=0.04, lp_hz=5000, snap_onset=True), -4.0)
put(mix, coil_crouch, 17.88, gain_db=-5.0, pan=-0.40, cues=cues, label="leap_crouch_coil", source="mk-2895_metallic-boing-hit.wav")
put(mix, boing, 18.15, gain_db=-1.0, pan=-0.32, cues=cues, label="leap_spring_boing", source="boing_0.wav")
put(mix, air_sw, 18.78, gain_db=-2.0, pan=0.05, cues=cues, label="leap_overhead_whoosh", source="mk-1490_fast-whoosh-transition.wav")
put(mix, land_thud, 19.72, gain_db=-1.5, pan=0.28, cues=cues, label="leap_land_thud_L", source="mk-2177_metal-grill-quick-hit.wav")
put(mix, step_pool[4], 19.77, gain_db=-3.0, pan=0.32, label="leap_land_thud_R", source="footsteps_wood_1.wav")

# Beat 8 (20.45 - 23.45s): Strut to 80% + Look back + T1 Cocky "Ottro Hashi" Evil Laugh!
for i, wt in enumerate([20.52, 20.92, 21.30]):
    put(mix, step_pool[(i + 2) % len(step_pool)], wt, gain_db=-3.2, pan=0.35 + 0.12 * i, label=f"post_jump_step_{i}", source="footsteps_wood_0/1.wav")
put(mix, skid, 21.45, gain_db=-4.5, pan=0.55, cues=cues, label="turn_back_80pct", source="mk-1489_air-woosh.wav")
t1_laugh = normalize_peak(load_trim(RAW / "evil_laugh_1.wav", 0.87, 2.55, fade_in=0.01, fade_out=0.10, pitch_semitones=3.0, lp_hz=5500, snap_onset=True), -1.8)
put(mix, t1_laugh, 21.65, gain_db=0.5, pan=0.55, cues=cues, label="t1_ottro_hashi", source="evil_laugh_1.wav")

# Beat 9 (23.45 - 25.50s): Heroic Chest Puff ("bir dorpon e") + Marching Footsteps Off Right + Swoosh
breath_puff = normalize_peak(load_trim(DEC1_RAW / "breath_0.wav", 0.12, 0.65, fade_in=0.015, fade_out=0.08, pitch_semitones=1.0, lp_hz=5000, snap_onset=True), -5.0)
hero_chime = normalize_peak(load_trim(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.72, fade_in=0.004, fade_out=0.10, pitch_semitones=2.0, lp_hz=6000, snap_onset=True), -3.5)
put(mix, breath_puff, 23.42, gain_db=-4.0, pan=0.55, cues=cues, label="hero_chest_puff", source="breath_0.wav")
put(mix, hero_chime, 23.54, gain_db=-2.5, pan=0.58, cues=cues, label="hero_pride_chime", source="mk-2183_glass-hitting-a-metal.wav")
for i, wt in enumerate([23.62, 23.95, 24.28, 24.62, 24.95]):
    put(mix, step_pool[(i + 1) % len(step_pool)], wt, gain_db=-2.8 - i * 1.1, pan=min(0.80, 0.60 + 0.05 * i),
        cues=(cues if i in (0, 2) else None), label=f"hero_exit_step_{i}", source="footsteps_wood_0/1.wav")
put(mix, air_sw, 24.72, gain_db=-4.5, pan=0.78, cues=cues, label="exit_right_whoosh", source="mk-1490_fast-whoosh-transition.wav")

pk = np.max(np.abs(mix))
if pk > 0.90:
    mix *= 0.90 / pk

fo = round(0.22 * SR)
mix[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

# Spectral mastering polish: -3.5 dB @ 2kHz midrange smoothing + -3 dB gentle high shelf @ 6.5 kHz
tmp_wav = ROOT / "mix_pre_eq.wav"
sf.write(str(tmp_wav), np.clip(mix, -0.98, 0.98), SR, subtype="PCM_24")
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp_wav),
     "-af", "equalizer=f=2000:width_type=q:width=1.0:g=-3.5,highshelf=f=6500:g=-3.5",
     str(ROOT / "mix_raw.wav")],
    check=True,
)
tmp_wav.unlink(missing_ok=True)
mix_eq, _ = sf.read(str(ROOT / "mix_raw.wav"))
sf.write(str(ROOT / "sfx_only.wav"), mix_eq, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"Built pure-SFX mix_raw.wav ({DUR:.2f}s) with {len(cues)} synced cues (ZERO background music)")
