#!/usr/bin/env python3
"""Build settled, warm 48kHz stereo soundtrack for Big Brother Ep. 2 (Tip Bigger Than the Bill)."""
import json
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
RAW = ROOT / "raw"
EP1_RAW = WS / "big_brother/stories/999_02-dec-26_nobody_sat_lunch/audio/raw"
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


# 1. Clean warm narration & VoiceDesign dialogue lead
vo_mono, _ = sf.read(str(PROJ / "voice/narration.wav"))
vo_mono = vo_mono[:N]
if len(vo_mono) < N:
    vo_mono = np.pad(vo_mono, (0, N - len(vo_mono)))
voice = np.column_stack([vo_mono, vo_mono]).astype(np.float64)

env = np.abs(vo_mono)
win = round(0.24 * SR)
smooth_env = np.convolve(env, np.ones(win) / win, mode="same")
speech_mask = np.clip(smooth_env / (np.percentile(smooth_env, 95) * 0.20 + 1e-9), 0.0, 1.0)

# 2. Settled warm solo felt piano bed ('Drops', warm 3.8kHz roll-off, soft -27 dBFS + 62% vocal ducking)
mus = load_stereo(RAW / "02_Drops_48k.wav", start=62.0, end=62.0 + DUR,
                  fade_in=0.10, fade_out=0.90, hp_hz=45, lp_hz=3800)
if len(mus) < N:
    mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
mus = mus[:N]
mus[:, 1] = np.roll(mus[:, 1], round(0.014 * SR)) * 0.96

mus_rms = np.sqrt(np.mean(mus ** 2)) + 1e-9
mus *= (10 ** (-27.0 / 20.0)) / mus_rms
mus *= (1.0 - 0.62 * speech_mask)[:, None]
fi, fo = round(0.10 * SR), round(0.95 * SR)
mus[:fi] *= np.linspace(0.35, 1.0, fi)[:, None]
mus[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]

# 3. Evening diner ambience (busy early 0..9s, quiet closing-hour calm from Big Brother's last table onward)
amb_src = load_stereo(RAW / "03_Restaurant_ambience_chatter_48k.wav", start=2.0, end=2.0 + DUR,
                      fade_in=0.20, fade_out=0.90, hp_hz=180, lp_hz=3200)
if len(amb_src) < N:
    amb_src = np.pad(amb_src, ((0, N - len(amb_src)), (0, 0)))
amb_src = amb_src[:N]
amb_rms = np.sqrt(np.mean(amb_src ** 2)) + 1e-9
amb = amb_src * ((10 ** (-35.5 / 20.0)) / amb_rms)
t_ax = np.arange(N) / SR
amb_env = np.where(t_ax >= 8.95, 0.22, 1.0)
amb_env_smooth = np.convolve(amb_env, np.ones(round(0.45 * SR)) / round(0.45 * SR), mode="same")
amb *= amb_env_smooth[:, None] * (1.0 - 0.35 * speech_mask)[:, None]

# 4. Tactile restaurant, tip, and note Foley synced cleanly in breath pockets & visual cuts
sfx = np.zeros((N, 2), dtype=np.float64)
cues = []

dish_clink = norm_peak(load_mono_sfx(RAW / "03_Ceramic_and_Glassware_Set_Down.wav_48k.wav", start=19.89, end=20.38, hp_hz=180, snap_onset=True), -3.5)
dish_tap = norm_peak(load_mono_sfx(RAW / "03_Ceramic_and_Glassware_Set_Down.wav_48k.wav", start=27.72, end=27.90, hp_hz=200, snap_onset=True), -4.0)
plate_slide = norm_peak(load_mono_sfx(RAW / "04_Plate_Sliding_on_Counter.wav_48k.wav", start=10.13, end=11.00, hp_hz=120, snap_onset=True), -3.5)
cash_bills = norm_peak(load_mono_sfx(RAW / "01_Cash_Money_sounds_fieldtapes.wav_48k.wav", start=1.82, end=2.48, hp_hz=180, snap_onset=True), -2.5)
paper_note = norm_peak(load_mono_sfx(RAW / "02_paper_double.wav_48k.wav", start=0.25, end=1.08, hp_hz=220, snap_onset=True), -3.0)
whoosh_soft = norm_peak(load_mono_sfx(REV_SFX / "mk-1489_air-woosh.wav", start=0.0, end=0.58, hp_hz=220), -5.0)
whoosh_fast = norm_peak(load_mono_sfx(REV_SFX / "mk-1490_fast-whoosh-transition.wav", start=0.0, end=0.52, hp_hz=200), -4.5)
step_tired = norm_peak(load_mono_sfx(TT_RAW / "footsteps_wood_1.wav", start=0.08, end=0.40, hp_hz=120, snap_onset=True), -5.5)
chime_warm = norm_peak(load_mono_sfx(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", start=0.0, end=0.58, pitch_semitones=-4.0, hp_hz=350, snap_onset=True), -7.5)

put_mono(sfx, dish_clink,  at=4.05,  gain_db=-7.5,  pan=-0.22, cues=cues, label="Setting plates down (table after table)", source="Openverse Freesound #382647 (CC0)")
put_mono(sfx, dish_tap,    at=6.60,  gain_db=-10.0, pan=0.25,  cues=cues, label="Empty dish clink ignored", source="Openverse Freesound #382647 (CC0)")
put_mono(sfx, whoosh_soft, at=8.95,  gain_db=-13.5, pan=0.20,  cues=cues, label="Cut to Big Brother last table", source="Mixkit mk-1489")
put_mono(sfx, step_tired,  at=9.15,  gain_db=-14.0, pan=-0.18, cues=cues, label="Tired waitress step approaching", source="Openverse CC0 footstep")
put_mono(sfx, whoosh_soft, at=11.35, gain_db=-14.0, pan=-0.15, cues=cues, label="Cut to Big Brother smiling thanks", source="Mixkit mk-1489")
put_mono(sfx, cash_bills,  at=18.06, gain_db=-5.5,  pan=0.18,  cues=cues, label="Crisp folded tip bills placed", source="Openverse Cash Money CC0")
put_mono(sfx, plate_slide, at=21.20, gain_db=-6.5,  pan=-0.15, cues=cues, label="Plate shifted gently over note", source="Openverse Freesound #585634 (CC0)")
put_mono(sfx, paper_note,  at=23.45, gain_db=-5.5,  pan=0.12,  cues=cues, label="Note paper lifted / unfolded", source="Openverse Freesound #68224 (CC0)")
put_mono(sfx, whoosh_fast, at=25.85, gain_db=-13.0, pan=0.0,   cues=cues, label="Cut to waitress reading note", source="Mixkit mk-1490")
put_mono(sfx, chime_warm,  at=28.32, gain_db=-14.5, pan=-0.12, cues=cues, label="She smiled for the first time all day", source="Mixkit mk-2183")
put_mono(sfx, whoosh_soft, at=37.40, gain_db=-14.5, pan=0.0,   cues=cues, label="Cut to Big Brother noticed", source="Mixkit mk-1489")

mix = voice + mus + amb + sfx
pk = np.max(np.abs(mix))
if pk > 0.89:
    mix *= 0.89 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), sfx + amb, SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), mus, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"Wrote Ep2 audio/mix_raw.wav ({DUR:.2f}s) with {len(cues)} cues")