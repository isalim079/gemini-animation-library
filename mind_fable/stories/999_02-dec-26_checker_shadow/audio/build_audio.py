#!/usr/bin/env python3
"""Build 48kHz stereo soundtrack for 999_02-dec-26_checker_shadow (Voice + Real SFX + Ducking Music Bed)."""
import json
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
REV_MUS = REV_ASSETS / "music"

SR = 48000
VT = json.loads((PROJ / "voice_timings.json").read_text())
DUR = float(VT["duration"])
N = round(DUR * SR)


def load_mono(path: Path, start: float = 0.0, end: float | None = None,
              fade_in: float = 0.008, fade_out: float = 0.020,
              pitch_semitones: float = 0.0, hp_hz: float | None = None,
              snap_onset: bool = False) -> np.ndarray:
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
    if not len(seg):
        return np.zeros(1, dtype=np.float64)
    if pitch_semitones != 0.0:
        ratio = 2.0 ** (pitch_semitones / 12.0)
        seg = signal.resample(seg, max(8, round(len(seg) / ratio)))
    if hp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, hp_hz, btype="highpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)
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


def put(buf: np.ndarray, x: np.ndarray, at: float, gain_db: float = 0.0, pan: float = 0.0,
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


# 1. Voice stem (already 48kHz mono)
vo_mono, _ = sf.read(str(PROJ / "voice/narration.wav"))
vo_mono = vo_mono[:N]
if len(vo_mono) < N:
    vo_mono = np.pad(vo_mono, (0, N - len(vo_mono)))
voice = np.column_stack([vo_mono, vo_mono]).astype(np.float64)

# Smooth speech activity envelope for music ducking (-23 dB under speech, lifts in pauses)
env = np.abs(vo_mono)
win = round(0.18 * SR)
kernel = np.ones(win) / win
smooth_env = np.convolve(env, kernel, mode="same")
speech_mask = np.clip(smooth_env / (np.percentile(smooth_env, 95) * 0.25 + 1e-9), 0.0, 1.0)

# 2. Background music stem (Mixkit Secret Garden, stereo, tucked -22..-26 dB under voice)
import subprocess
mus_wav = ROOT / "raw/secret_garden_48k.wav"
if not mus_wav.exists():
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(REV_MUS / "mk-595_secret-garden.mp3"),
         "-ss", "12.0", "-t", str(DUR + 1.0), "-ar", str(SR), "-ac", "2", str(mus_wav)],
        check=True,
    )
mus, _ = sf.read(str(mus_wav))
mus = mus[:N].astype(np.float64)
if len(mus) < N:
    mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
# Gentle lowpass above 6kHz so music sits behind crisp vocal clarity
sos_lp = signal.butter(2, 5500, btype="lowpass", fs=SR, output="sos")
mus = signal.sosfilt(sos_lp, mus, axis=0)
mus_rms = np.sqrt(np.mean(mus ** 2)) + 1e-9
mus *= (10 ** (-22.0 / 20.0)) / mus_rms
duck = 1.0 - 0.50 * speech_mask  # ducks ~6 dB further when speaking
mus *= duck[:, None]
fi, fo = round(0.15 * SR), round(0.45 * SR)
mus[:fi] *= np.linspace(0, 1, fi)[:, None]
mus[-fo:] *= np.linspace(1, 0, fo)[:, None]

# 3. Real SFX stem synced to exact voice/visual events
sfx = np.zeros((N, 2), dtype=np.float64)
cues = []
lines = {l["id"]: l for l in VT["lines"]}

pop_a = norm_peak(load_mono(RAW / "01_3_Popping_Pops_48k.wav", 0.52, 0.78, fade_in=0.004, fade_out=0.03, snap_onset=True), -6.0)
pop_b = norm_peak(load_mono(RAW / "01_3_Popping_Pops_48k.wav", 2.86, 3.12, fade_in=0.004, fade_out=0.03, snap_onset=True), -6.0)
tick_loop = norm_peak(load_mono(RAW / "01_Clock_ticking_48k.wav", 0.0, 3.2, fade_in=0.06, fade_out=0.12, hp_hz=300), -10.0)
whoosh_soft = norm_peak(load_mono(REV_SFX / "mk-1489_air-woosh.wav", 0.06, 0.48, fade_in=0.01, fade_out=0.08, pitch_semitones=3.0, snap_onset=True), -6.0)
whoosh_sweep = norm_peak(load_mono(REV_SFX / "mk-1490_fast-whoosh-transition.wav", 0.34, 0.78, fade_in=0.01, fade_out=0.08, snap_onset=True), -6.0)
ui_click = norm_peak(load_mono(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.07, 0.24, fade_in=0.003, fade_out=0.03, pitch_semitones=2.0, snap_onset=True), -6.0)
chime = norm_peak(load_mono(REV_SFX / "mk-2183_glass-hitting-a-metal.wav", 0.0, 0.75, fade_in=0.004, fade_out=0.10, snap_onset=True), -5.0)
giggle = norm_peak(load_mono(REV_SFX / "mk-2885_funny-giggling.wav", 0.0, 0.65, fade_in=0.02, fade_out=0.08, snap_onset=True), -8.0)

# Opening A & B badge pops (0.05s)
put(sfx, pop_a, 0.04, gain_db=-10.0, pan=-0.25, cues=cues, label="hook_pop_A", source="01_3_Popping_Pops_48k.wav")
put(sfx, pop_b, lines["01_hook"]["start"] + 2.55, gain_db=-11.0, pan=0.25, cues=cues, label="hook_pop_B", source="01_3_Popping_Pops_48k.wav")

# Countdown clock tick under "Pick now. Don't think too long."
put(sfx, tick_loop, lines["02_pick"]["start"], gain_db=-14.0, pan=0.0, cues=cues, label="pick_clock_tick", source="01_Clock_ticking_48k.wav")

# Zico entrance pop + point click
put(sfx, pop_a, lines["03_zico"]["start"] - 0.12, gain_db=-9.0, pan=-0.35, cues=cues, label="zico_enter_pop", source="01_3_Popping_Pops_48k.wav")
put(sfx, ui_click, lines["03_zico"]["start"] + 0.55, gain_db=-12.0, pan=-0.20, cues=cues, label="zico_point_A", source="mk-1131_mechanical-tool-click.wav")

# Bridge extension whoosh ("Watch this line join them.")
put(sfx, whoosh_soft, lines["04_join"]["start"] + 1.10, gain_db=-8.5, pan=0.0, cues=cues, label="bridge_extend", source="mk-1489_air-woosh.wav")

# Big Illusion Reveal ("Same grey. A and B are the same.")
put(sfx, chime, lines["05_same"]["start"], gain_db=-8.5, pan=0.0, cues=cues, label="same_grey_reveal_chime", source="mk-2183_glass-hitting-a-metal.wav")
put(sfx, ui_click, lines["05_same"]["start"] + 0.05, gain_db=-9.5, pan=0.0, cues=cues, label="tiles_fade_click", source="mk-1131_mechanical-tool-click.wav")
put(sfx, pop_b, lines["05_same"]["start"] + 0.90, gain_db=-10.0, pan=-0.30, cues=cues, label="zico_shock_pop", source="01_3_Popping_Pops_48k.wav")

# Shadow explanation & lightbulb ("Your brain sees the shadow...")
put(sfx, whoosh_sweep, lines["06_brain"]["start"] - 0.15, gain_db=-11.0, pan=0.0, cues=cues, label="board_return_whoosh", source="mk-1490_fast-whoosh-transition.wav")
put(sfx, chime, lines["06_brain"]["start"] + 2.80, gain_db=-12.5, pan=-0.25, cues=cues, label="zico_lightbulb_ding", source="mk-2183_glass-hitting-a-metal.wav")

# Study card 1995 pop
put(sfx, pop_a, lines["07_adelson"]["start"], gain_db=-10.5, pan=0.0, cues=cues, label="study_card_pop", source="01_3_Popping_Pops_48k.wav")

# Loop back to board ("Try it on a friend...")
put(sfx, whoosh_soft, lines["08_loop"]["start"] - 0.10, gain_db=-11.0, pan=0.0, cues=cues, label="loop_reset_whoosh", source="mk-1489_air-woosh.wav")

# Combine stems (Voice dominant, SFX crisp punctuation, Music gentle bed)
mix = voice * 0.95 + sfx + mus
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(ROOT / "sfx_only.wav"), np.clip(sfx, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), np.clip(mus, -0.99, 0.99), SR, subtype="PCM_24")
sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"Built mix_raw.wav ({DUR:.2f}s) with {len(cues)} synced SFX cues")
