#!/usr/bin/env python3
"""Build 48kHz stereo soundtrack for Big Brother Ep. 1 (Nobody Sat With the New Boy at Lunch)."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
RAW = ROOT / "raw"
EP1_RAW = WS / "mind_fable/stories/999_02-dec-26_checker_shadow/audio/raw"
REV_SFX = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/assets/sfx"
TT_RAW = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"

SR = 48000
VT = json.loads((PROJ / "voice_timings.json").read_text())
DUR = float(VT["duration"])
N = round(DUR * SR)


def load_stereo(path: Path, start: float = 0.0, end: float | None = None,
                fade_in: float = 0.01, fade_out: float = 0.02,
                hp_hz: float | None = None, lp_hz: float | None = None) -> np.ndarray:
    y, sr = sf.read(str(path), always_2d=True)
    y = y.astype(np.float64)
    if y.shape[1] == 1:
        y = np.column_stack([y[:, 0], y[:, 0]])
    if sr != SR:
        g = np.gcd(sr, SR)
        y = np.column_stack([
            signal.resample_poly(y[:, 0], SR // g, sr // g),
            signal.resample_poly(y[:, 1], SR // g, sr // g),
        ])
    i0 = max(0, round(start * SR))
    i1 = len(y) if end is None else min(len(y), round(end * SR))
    seg = y[i0:i1].copy()
    if hp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, hp_hz, btype="highpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg, axis=0)
    if lp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, lp_hz, btype="lowpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg, axis=0)
    fi = min(len(seg) // 2, round(fade_in * SR))
    fo = min(len(seg) // 2, round(fade_out * SR))
    if fi > 1:
        seg[:fi] *= np.linspace(0, 1, fi)[:, None]
    if fo > 1:
        seg[-fo:] *= np.linspace(1, 0, fo)[:, None]
    return seg


def load_mono_sfx(path: Path, start: float = 0.0, end: float | None = None,
                  fade_in: float = 0.008, fade_out: float = 0.025,
                  pitch_semitones: float = 0.0, hp_hz: float | None = None,
                  snap_onset: bool = False) -> np.ndarray:
    s = load_stereo(path, start=start, end=end, fade_in=fade_in, fade_out=fade_out, hp_hz=hp_hz)
    seg = s.mean(axis=1)
    if pitch_semitones != 0.0:
        ratio = 2.0 ** (pitch_semitones / 12.0)
        seg = signal.resample(seg, max(8, round(len(seg) / ratio)))
    if snap_onset and len(seg) > 480:
        pk = np.max(np.abs(seg))
        hits = np.where(np.abs(seg) >= 0.12 * pk)[0]
        if len(hits):
            seg = seg[max(0, int(hits[0]) - round(0.004 * SR)):]
    fi = min(len(seg) // 2, round(fade_in * SR))
    fo = min(len(seg) // 2, round(fade_out * SR))
    if fi > 1:
        seg[:fi] *= np.linspace(0, 1, fi)
    if fo > 1:
        seg[-fo:] *= np.linspace(1, 0, fo)
    return seg


def norm_peak(x: np.ndarray, db: float = -3.0) -> np.ndarray:
    pk = np.max(np.abs(x))
    return x if pk < 1e-8 else x * ((10 ** (db / 20.0)) / pk)


def put_mono(buf: np.ndarray, x: np.ndarray, at: float, gain_db: float = 0.0, pan: float = 0.0,
             cues: list | None = None, label: str = "", source: str = ""):
    start = round(at * SR)
    g = 10 ** (gain_db / 20.0)
    if start < 0:
        x = x[-start:]
        start = 0
    n = min(len(x), len(buf) - start)
    if n <= 0:
        return
    p = float(np.clip(pan, -0.8, 0.8))
    buf[start:start + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2)
    buf[start:start + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2)
    if cues is not None:
        cues.append({
            "t": round(at, 3),
            "end": round(at + n / SR, 3),
            "label": label,
            "gain_db": gain_db,
            "pan": round(p, 2),
            "source": source,
        })


# 1. Narration + Dialogue Voice Track
vo_mono, _ = sf.read(str(PROJ / "voice/narration.wav"))
vo_mono = vo_mono[:N]
if len(vo_mono) < N:
    vo_mono = np.pad(vo_mono, (0, N - len(vo_mono)))
voice = np.column_stack([vo_mono, vo_mono]).astype(np.float64)

env = np.abs(vo_mono)
win = round(0.20 * SR)
smooth_env = np.convolve(env, np.ones(win) / win, mode="same")
speech_mask = np.clip(smooth_env / (np.percentile(smooth_env, 95) * 0.25 + 1e-9), 0.0, 1.0)

# 2. Continuous Warm Stereo Music Bed:
# Felt piano ('Drops', 25.0s..65.4s) all the way + warm 12-string acoustic guitar lift on Day 2 (28.5s..40.36s)
mus_piano = load_stereo(RAW / "02_Drops_48k.wav", start=25.0, end=25.0 + DUR, fade_in=0.05, fade_out=0.60, lp_hz=7200)
if len(mus_piano) < N:
    mus_piano = np.pad(mus_piano, ((0, N - len(mus_piano)), (0, 0)))
mus_piano = mus_piano[:N]
# Add gentle stereo Haas/width spread so stereo side stays spacious without collapsing mono
mus_piano[:, 1] = np.roll(mus_piano[:, 1], round(0.014 * SR)) * 0.96

mus_guitar = load_stereo(RAW / "01_12-string-135bpm.wav_48k.wav", start=0.2, end=14.0, fade_in=1.2, fade_out=0.70, hp_hz=90, lp_hz=7500)
mus_guitar[:, 1] = np.roll(mus_guitar[:, 1], -round(0.011 * SR))

mus = mus_piano.copy()
mus_rms = np.sqrt(np.mean(mus ** 2)) + 1e-9
mus *= (10 ** (-20.0 / 20.0)) / mus_rms

# Gentle emotional lift from t=28.5s (Day 2 sunlit cafeteria) using warm 12-string guitar
g_start = round(28.3 * SR)
g_n = min(len(mus_guitar), N - g_start)
if g_n > 0:
    g_rms = np.sqrt(np.mean(mus_guitar[:g_n] ** 2)) + 1e-9
    g_scaled = mus_guitar[:g_n] * ((10 ** (-22.5 / 20.0)) / g_rms)
    mus[g_start:g_start + g_n] += g_scaled

# Smoothly duck music under narration while keeping continuous musical warmth (never cut to zero!)
mus *= (1.0 - 0.45 * speech_mask)[:, None]
fi, fo = round(0.06 * SR), round(0.65 * SR)
mus[:fi] *= np.linspace(0.35, 1.0, fi)[:, None]
mus[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

# 3. Authentic Stereo School Cafeteria Room Ambience (tucked softly in distance)
amb_src = load_stereo(RAW / "05_School_Cafeteria_Ambience_48k.wav", start=12.0, end=12.0 + DUR,
                      fade_in=0.15, fade_out=0.70, hp_hz=180, lp_hz=4200)
if len(amb_src) < N:
    amb_src = np.pad(amb_src, ((0, N - len(amb_src)), (0, 0)))
amb_src = amb_src[:N]
amb_rms = np.sqrt(np.mean(amb_src ** 2)) + 1e-9
amb = amb_src * ((10 ** (-32.0 / 20.0)) / amb_rms)
# Thin ambience during intimate dialogue (14.5-28.2s) & final whisper beat (37.2-40.36s), swell warmly at Day 2 kids (32.6-37.0s)
t_ax = np.arange(N) / SR
amb_env = np.where((t_ax >= 14.5) & (t_ax <= 28.2), 0.35, 1.0)
amb_env = np.where((t_ax >= 32.5) & (t_ax <= 37.0), 1.35, amb_env)
amb_env = np.where(t_ax >= 37.2, 0.28, amb_env)
amb_env_smooth = np.convolve(amb_env, np.ones(round(0.35 * SR)) / round(0.35 * SR), mode="same")
amb *= amb_env_smooth[:, None] * (1.0 - 0.30 * speech_mask)[:, None]

# 4. Crisp Scene-Synced Real Foley & Transition Accents (matching exact picture cut frames!)
sfx = np.zeros((N, 2), dtype=np.float64)
cues = []

# Preload clean Foley trims
box_open = norm_peak(load_mono_sfx(RAW / "02_opening_plastic_container2.mp3_48k.wav", start=1.12, end=1.68, hp_hz=180, snap_onset=True), -4.0)
whoosh_soft = norm_peak(load_mono_sfx(REV_SFX / "mk-1489_air-woosh.wav", start=0.0, end=0.58, hp_hz=220), -5.0)
whoosh_fast = norm_peak(load_mono_sfx(REV_SFX / "mk-1490_fast-whoosh-transition.wav", start=0.0, end=0.52, hp_hz=200), -4.5)
chair_pull = norm_peak(load_mono_sfx(RAW / "04_Wooden_Chair_-_pull_up_a_chair_fx__lift__scoot__placement__48k.wav", start=4.22, end=5.08, hp_hz=110), -4.0)
chair_scoot = norm_peak(load_mono_sfx(RAW / "02_Wooden_chair_moves_on_ground_48k.wav", start=0.52, end=1.18, hp_hz=120), -4.5)
step1 = norm_peak(load_mono_sfx(TT_RAW / "footsteps_wood_1.wav", start=0.08, end=0.40, hp_hz=120, snap_onset=True), -6.0)
step2 = norm_peak(load_mono_sfx(TT_RAW / "footsteps_wood_1.wav", start=0.48, end=0.80, hp_hz=120, pitch_semitones=-0.8, snap_onset=True), -6.0)
pop_soft = norm_peak(load_mono_sfx(EP1_RAW / "01_3_Popping_Pops_48k.wav", start=0.0, end=0.35, pitch_semitones=-2.0, snap_onset=True), -5.0)
chime_warm = norm_peak(load_mono_sfx(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", start=0.0, end=0.55, pitch_semitones=-4.0, hp_hz=350, snap_onset=True), -8.0)

# Exact cues synced to picture beats:
put_mono(sfx, box_open,    at=3.82,  gain_db=-8.0,  pan=-0.18, cues=cues, label="Lunchbox clasp open", source="Openverse Freesound #522721 (CC0)")
put_mono(sfx, whoosh_soft, at=9.42,  gain_db=-12.0, pan=0.22,  cues=cues, label="Cut to Big Brother across room", source="Mixkit mk-1489")
put_mono(sfx, whoosh_soft, at=12.60, gain_db=-13.0, pan=-0.20, cues=cues, label="Cut to walking across cafeteria", source="Mixkit mk-1489")
put_mono(sfx, step1,       at=12.78, gain_db=-13.0, pan=-0.15, cues=cues, label="Footstep 1 walking over", source="Openverse CC0 footstep")
put_mono(sfx, step2,       at=13.22, gain_db=-12.5, pan=-0.05, cues=cues, label="Footstep 2 walking over", source="Openverse CC0 footstep")
put_mono(sfx, chair_pull,  at=13.68, gain_db=-8.5,  pan=0.20,  cues=cues, label="He sat down (wooden chair)", source="Openverse Freesound #538961 (CC0)")
put_mono(sfx, chime_warm,  at=18.12, gain_db=-14.0, pan=-0.15, cues=cues, label="The boy looked up & smiled", source="Mixkit mk-2183")
put_mono(sfx, pop_soft,    at=22.42, gain_db=-13.0, pan=0.18,  cues=cues, label="Talking over lunch (speech icons)", source="Openverse Freesound #188381 (CC0)")
put_mono(sfx, whoosh_fast, at=28.38, gain_db=-9.5,  pan=0.0,   cues=cues, label="The next day golden wipe", source="Mixkit mk-1490")
put_mono(sfx, chair_scoot, at=32.68, gain_db=-8.5,  pan=0.35,  cues=cues, label="Three other kids pull up chairs", source="Openverse Freesound #399574 (CC0)")
put_mono(sfx, pop_soft,    at=33.15, gain_db=-12.5, pan=-0.30, cues=cues, label="Friends seated laugh pop", source="Openverse Freesound #188381 (CC0)")
put_mono(sfx, whoosh_soft, at=37.30, gain_db=-12.5, pan=0.0,   cues=cues, label="Push-in warm portrait ending", source="Mixkit mk-1489")

mix = voice + mus + amb + sfx
pk = np.max(np.abs(mix))
if pk > 0.89:
    mix *= 0.89 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), sfx + amb, SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), mus, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"Wrote audio/mix_raw.wav ({DUR:.2f}s) with {len(cues)} synced cues")
