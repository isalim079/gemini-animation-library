#!/usr/bin/env python3
"""
Deterministic 11.000 s (528,000 samples @ 48 kHz stereo) audio synthesizer for MindFable:
"Which Side Has More Dots?" (Dec 11, 2026)

All sounds synthesized from scratch in numpy/scipy (100% original, zero copyrighted material).
5 ms fades on every cue and at loop boundaries; music mixed under SFX.
"""

import json
import math
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

SR = 48000
FPS = 30
DUR = 11.0
N_SAMPLES = int(round(SR * DUR))  # 528,000 exact

STORY_DIR = Path(__file__).resolve().parent.parent
OUT_WAV = STORY_DIR / "audio" / "mix_raw.wav"
CUES_JSON = STORY_DIR / "qa" / "cues_report.json"

RNG = np.random.default_rng(20261211)

def f_to_s(f: int) -> float:
    return f / float(FPS)

def apply_fades(sig: np.ndarray, fade_in_ms: float = 5.0, fade_out_ms: float = 5.0) -> np.ndarray:
    out = sig.copy()
    n = len(out)
    fi = min(n, max(1, int(round(SR * fade_in_ms / 1000.0))))
    fo = min(n, max(1, int(round(SR * fade_out_ms / 1000.0))))
    if fi > 1:
        ramp = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fi)))
        out[:fi] *= ramp
    if fo > 1:
        ramp = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fo)))
        out[-fo:] *= ramp
    return out

def bandpass(sig: np.ndarray, lo: float, hi: float, order: int = 3) -> np.ndarray:
    nyq = SR / 2.0
    sos = butter(order, [max(20.0, lo) / nyq, min(nyq * 0.95, hi) / nyq], btype="bandpass", output="sos")
    return sosfilt(sos, sig)

def lowpass(sig: np.ndarray, cutoff: float, order: int = 3) -> np.ndarray:
    nyq = SR / 2.0
    sos = butter(order, min(nyq * 0.95, cutoff) / nyq, btype="lowpass", output="sos")
    return sosfilt(sos, sig)

def add_stereo(bus: np.ndarray, sig: np.ndarray, t_sec: float, gain: float = 1.0, pan: float = 0.0):
    """Mix mono signal into stereo bus (shape [N, 2]) at t_sec. pan in [-1, 1]."""
    start = int(round(t_sec * SR))
    if start >= N_SAMPLES:
        return
    sig_f = apply_fades(sig, 5.0, 5.0) * gain
    end = min(N_SAMPLES, start + len(sig_f))
    if end <= start:
        return
    chunk = sig_f[:end - start]
    # Equal-power pan
    ang = (pan + 1.0) * 0.25 * math.pi
    bus[start:end, 0] += chunk * math.cos(ang)
    bus[start:end, 1] += chunk * math.sin(ang)

# ---------------------------------------------------------------------------
# Instrument & SFX Synthesizers
# ---------------------------------------------------------------------------
def synth_marimba_pluck(freq: float, dur: float = 0.42) -> np.ndarray:
    """Warm wooden marimba / pizzicato pluck."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # Rosewood bar partials: 1.0, 3.98, 9.8
    env1 = np.exp(-t / 0.14) * (1.0 - np.exp(-t / 0.0025))
    env2 = np.exp(-t / 0.045) * (1.0 - np.exp(-t / 0.0015))
    env3 = np.exp(-t / 0.018) * (1.0 - np.exp(-t / 0.001))
    tone = (
        0.78 * np.sin(2.0 * np.pi * freq * t) * env1
        + 0.22 * np.sin(2.0 * np.pi * freq * 3.98 * t) * env2
        + 0.07 * np.sin(2.0 * np.pi * freq * 9.8 * t) * env3
    )
    # Soft mallet knock transient
    noise = RNG.standard_normal(n) * np.exp(-t / 0.004)
    mallet = bandpass(noise, freq * 1.5, min(6000.0, freq * 5.0), order=2) * 0.22
    return tone + mallet

def synth_soft_bell_chime(freq: float = 1046.5, dur: float = 0.95) -> np.ndarray:
    """Soft bell chime at f0."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    partials = [(1.0, 0.70, 0.38), (2.0, 0.22, 0.22), (2.756, 0.10, 0.12), (4.07, 0.04, 0.06)]
    sig = np.zeros(n)
    for ratio, amp, tau in partials:
        env = np.exp(-t / tau) * (1.0 - np.exp(-t / 0.004))
        sig += amp * np.sin(2.0 * np.pi * freq * ratio * t) * env
    return sig

def synth_clock_tick(high: bool = True) -> np.ndarray:
    """Quiet crisp mechanical clock tick (~25 ms)."""
    dur = 0.030
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    f0 = 3200.0 if high else 2550.0
    body = np.sin(2.0 * np.pi * f0 * t) * np.exp(-t / 0.0035)
    click = bandpass(RNG.standard_normal(n), 1800.0, 5500.0, order=2) * np.exp(-t / 0.0025)
    return 0.6 * body + 0.7 * click

def synth_pop(base_freq: float) -> np.ndarray:
    """Clean pitched bubble/wood pop for countdown 3-2-1."""
    dur = 0.14
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # Upward pitch sweep characteristic of a tactile pop
    f_inst = base_freq * (1.0 + 0.42 * (1.0 - np.exp(-t / 0.014)))
    phase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    env = np.exp(-t / 0.032) * (1.0 - np.exp(-t / 0.002))
    tone = 0.85 * np.sin(phase) * env + 0.18 * np.sin(2.0 * phase) * np.exp(-t / 0.015)
    tap = bandpass(RNG.standard_normal(n), 800.0, 3200.0, order=2) * np.exp(-t / 0.004) * 0.25
    return tone + tap

def synth_dry_snap(variant: int = 0) -> np.ndarray:
    """Tiny dry wooden stick snap (18-24 ms)."""
    dur = 0.038
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    pitch_jit = 1.0 + 0.07 * ((variant % 5) - 2)
    # Sharp woody crack
    noise = RNG.standard_normal(n)
    crack = bandpass(noise, 1400.0 * pitch_jit, 5800.0 * pitch_jit, order=3) * np.exp(-t / 0.0045)
    body = np.sin(2.0 * np.pi * 1050.0 * pitch_jit * t) * np.exp(-t / 0.006)
    return 1.3 * crack + 0.45 * body

def synth_soft_boing(dur: float = 0.34) -> np.ndarray:
    """Soft cartoon boing at f212."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # Elastic pitch glide with decaying vibrato
    glide = 195.0 + 135.0 * (1.0 - np.exp(-t / 0.075))
    vib = 18.0 * np.sin(2.0 * np.pi * 15.5 * t) * np.exp(-t / 0.16)
    f_inst = glide + vib
    phase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    env = np.exp(-t / 0.13) * (1.0 - np.exp(-t / 0.006))
    sig = (0.75 * np.sin(phase) + 0.25 * np.sin(2.0 * phase) + 0.10 * np.sin(3.0 * phase)) * env
    return lowpass(sig, 1800.0, order=2)

def synth_tense_note(dur: float = 2.85) -> np.ndarray:
    """Held, tense suspended note from f180 (6.0s) through f264 (8.8s)."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # Suspended G3 + D4 + A4 soft felt pad with gentle slow shimmer
    freqs = [(196.00, 0.50), (293.66, 0.35), (440.00, 0.22), (329.63, 0.08)]
    sig = np.zeros(n)
    for idx, (f0, amp) in enumerate(freqs):
        lfo = 1.0 + 0.002 * np.sin(2.0 * np.pi * (0.7 + 0.2 * idx) * t)
        phase = 2.0 * np.pi * np.cumsum(f0 * lfo) / SR
        sig += amp * (0.85 * np.sin(phase) + 0.15 * np.sin(2.0 * phase))
    # Smooth swell in, hold, fade out smoothly at 2.80-2.85s
    env = np.ones(n)
    fi = int(0.08 * SR)
    fo = int(0.18 * SR)
    env[:fi] = 0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fi)))
    env[-fo:] = 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fo)))
    return lowpass(sig * env, 1400.0, order=2)

def synth_slide_whoosh(dur: float = 1.00) -> np.ndarray:
    """Smooth airy slide whoosh for f225..f255 (7.5s..8.5s)."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    u = t / dur
    noise = RNG.standard_normal(n)
    # Blend two filtered bands to simulate a smooth upward-then-downward sweep
    lo_band = bandpass(noise, 280.0, 900.0, order=2)
    hi_band = bandpass(noise, 750.0, 2200.0, order=2)
    bell = np.sin(np.pi * u) ** 1.6
    hi_mix = np.sin(np.pi * u) ** 2.4
    sig = (0.65 * lo_band + 0.55 * hi_band * hi_mix) * bell
    return sig

def synth_bright_ding(dur: float = 0.85) -> np.ndarray:
    """Bright celebratory ding at f264 with '22'."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # C6 + E6 shimmer bell
    s1 = synth_soft_bell_chime(1046.50, dur)
    s2 = synth_soft_bell_chime(1318.51, dur) * 0.45
    ping = np.sin(2.0 * np.pi * 2093.0 * t) * np.exp(-t / 0.08) * 0.25
    return s1 + s2 + ping

def synth_lower_thunk(dur: float = 0.22) -> np.ndarray:
    """Lower wooden/felt thunk at f276 with '20'."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    f_inst = 185.0 * np.exp(-t / 0.045) + 88.0
    phase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    env = np.exp(-t / 0.055) * (1.0 - np.exp(-t / 0.002))
    body = np.sin(phase) * env + 0.25 * np.sin(2.0 * phase) * np.exp(-t / 0.025)
    knock = bandpass(RNG.standard_normal(n), 250.0, 1100.0, order=2) * np.exp(-t / 0.008) * 0.35
    return body + knock

def synth_warm_major_chord(dur: float = 2.15) -> np.ndarray:
    """Warm C major 9 chord at f264 (8.80s), ringing and decaying cleanly to silence by 10.95s."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    # C3, G3, C4, E4, G4, D5
    notes = [
        (130.81, 0.32, 0.95),
        (196.00, 0.28, 0.88),
        (261.63, 0.34, 0.82),
        (329.63, 0.30, 0.78),
        (392.00, 0.26, 0.72),
        (587.33, 0.14, 0.58),
    ]
    sig = np.zeros(n)
    for f0, amp, tau in notes:
        env = np.exp(-t / tau) * (1.0 - np.exp(-t / 0.012))
        sig += amp * (0.82 * np.sin(2.0 * np.pi * f0 * t) + 0.18 * np.sin(4.0 * np.pi * f0 * t) * np.exp(-t / 0.25)) * env
    # Ensure exact decay to 0 by end of dur (10.95s)
    tail = int(0.25 * SR)
    sig[-tail:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, tail)))
    return lowpass(sig, 2400.0, order=2)

def synth_huh_blip(dur: float = 0.18) -> np.ndarray:
    """Short surprised 'huh?' upward-inflected synth blip at f285."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    u = t / dur
    # Upward questioning pitch contour: 340 Hz -> 590 Hz
    f_inst = 340.0 + 250.0 * (u ** 1.4)
    phase = 2.0 * np.pi * np.cumsum(f_inst) / SR
    env = (1.0 - np.exp(-t / 0.008)) * np.exp(-np.maximum(0.0, t - 0.07) / 0.038)
    raw = (0.70 * np.sin(phase) + 0.30 * np.sin(2.0 * phase) + 0.15 * np.sin(3.0 * phase)) * env
    return bandpass(raw, 280.0, 2200.0, order=2) * 1.4

def synth_paper_rewind(dur: float = 0.20) -> np.ndarray:
    """Crisp paper-rewind whoosh f324..f329 (10.80s..11.00s), fading to silence by last sample."""
    n = int(round(SR * dur))
    t = np.arange(n) / SR
    u = t / dur
    noise = RNG.standard_normal(n)
    b1 = bandpass(noise, 550.0, 1800.0, order=2)
    b2 = bandpass(noise, 1600.0, 4800.0, order=2)
    # Flutter texture like riffling paper pages
    flutter = 0.72 + 0.28 * np.sin(2.0 * np.pi * 42.0 * t)
    # Rising sweep then clean fade to 0 at end
    env = (u ** 0.7) * ((1.0 - u) ** 1.1) * 3.0
    sig = (0.55 * b1 * (1.0 - u) + 0.85 * b2 * u) * flutter * env
    # Hard smooth fade to 0 over last 20 ms
    fo = int(0.020 * SR)
    sig[-fo:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fo)))
    return sig

# ---------------------------------------------------------------------------
# Build Full Mix
# ---------------------------------------------------------------------------
def build_mix():
    music = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    sfx = np.zeros((N_SAMPLES, 2), dtype=np.float64)
    cues = []

    def log_cue(name, bus_name, frame, note=""):
        cues.append({
            "cue": name,
            "bus": bus_name,
            "frame": frame,
            "time_s": round(f_to_s(frame), 4),
            "note": note,
        })

    # --- SHOT 1 (0.0 - 3.0s) ---
    # Soft bell chime at f0
    add_stereo(sfx, synth_soft_bell_chime(1046.5, 0.90), f_to_s(0), gain=0.22, pan=0.0)
    log_cue("soft_bell_chime", "sfx", 0, "Shot 1 open")

    # Quiet clock tick every 0.5s (f0, f15, f30, f45, f60, f75), ~-24 dB under music
    for idx, f in enumerate([0, 15, 30, 45, 60, 75]):
        add_stereo(sfx, synth_clock_tick(high=(idx % 2 == 0)), f_to_s(f), gain=0.022, pan=0.12 if idx % 2 == 0 else -0.12)
        log_cue(f"clock_tick_{idx+1}", "sfx", f, "-24 dB under music")

    # Music: light curious marimba plucks, ~100 BPM (0.6s beat), very first pluck at f0
    # C5=523.25, D5=587.33, E5=659.25, F5=698.46, G5=783.99, A5=880.00
    s1_plucks = [
        (0.0, 523.25, 0.24, -0.15),   # f0 exact!
        (0.3, 659.25, 0.16, 0.15),
        (0.6, 783.99, 0.22, -0.10),
        (0.9, 659.25, 0.15, 0.10),
        (1.2, 880.00, 0.22, -0.18),
        (1.5, 783.99, 0.16, 0.18),
        (1.8, 659.25, 0.22, -0.12),
        (2.1, 587.33, 0.15, 0.12),
        (2.4, 659.25, 0.22, -0.15),
        (2.7, 783.99, 0.16, 0.15),
    ]
    for t_s, freq, g, p in s1_plucks:
        add_stereo(music, synth_marimba_pluck(freq, 0.40), t_s, gain=g, pan=p)
    log_cue("marimba_first_pluck", "music", 0, "100 BPM curious plucks start at f0")

    # --- SHOT 2 (3.0 - 6.0s) ---
    # Pops at f90 (low), f120 (mid, +4 st), f150 (high, +4 st)
    pop_specs = [
        (90, 261.63, "countdown_pop_3"),
        (120, 329.63, "countdown_pop_2"),  # +4 semitones
        (150, 415.30, "countdown_pop_1"),  # +4 semitones
    ]
    for f, freq, cname in pop_specs:
        add_stereo(sfx, synth_pop(freq), f_to_s(f), gain=0.42, pan=0.0)
        log_cue(cname, "sfx", f, f"{freq:.1f} Hz (+4 st step)")

    # Music plucks EXACTLY on f90, f120, f150 (+ quiet off-beat companions at 3.5, 4.5, 5.5)
    s2_plucks = [
        (f_to_s(90),  523.25, 0.24, -0.12),
        (3.5,         659.25, 0.13,  0.14),
        (f_to_s(120), 587.33, 0.24, -0.12),
        (4.5,         783.99, 0.13,  0.14),
        (f_to_s(150), 659.25, 0.25, -0.12),
        (5.5,         880.00, 0.13,  0.14),
    ]
    for t_s, freq, g, p in s2_plucks:
        add_stereo(music, synth_marimba_pluck(freq, 0.42), t_s, gain=g, pan=p)
    log_cue("marimba_countdown_plucks", "music", 90, "Plucks locked on f90, f120, f150")

    # --- SHOT 3 (6.0 - 7.5s) ---
    # 11 tiny dry snaps on f180, f183 .. f210
    for i in range(11):
        sf_num = 180 + 3 * i
        pan = -0.35 + (i % 3) * 0.12  # left-side stereo placement
        add_stereo(sfx, synth_dry_snap(i), f_to_s(sf_num), gain=0.46, pan=pan)
        log_cue(f"stick_snap_P{i+1}", "sfx", sf_num, "Dry snap")

    # Soft cartoon boing at f212
    add_stereo(sfx, synth_soft_boing(0.34), f_to_s(212), gain=0.34, pan=-0.10)
    log_cue("soft_cartoon_boing", "sfx", 212, "Dots released")

    # Music: one held tense note from f180 to f264 (resolves at f264)
    add_stereo(music, synth_tense_note(2.86), f_to_s(180), gain=0.22, pan=0.0)
    log_cue("music_tense_hold", "music", 180, "Held tense note through Shot 3 into Shot 4")

    # --- SHOT 4 (7.5 - 9.5s) ---
    # Slide whoosh f225..f255
    add_stereo(sfx, synth_slide_whoosh(1.00), f_to_s(225), gain=0.32, pan=0.0)
    log_cue("grid_slide_whoosh", "sfx", 225, "f225-f255 dot slide")

    # Bright ding at f264 with "22"
    add_stereo(sfx, synth_bright_ding(0.85), f_to_s(264), gain=0.38, pan=-0.22)
    log_cue("count_22_bright_ding", "sfx", 264, "Left count 22")

    # Lower thunk at f276 with "20"
    add_stereo(sfx, synth_lower_thunk(0.22), f_to_s(276), gain=0.44, pan=0.22)
    log_cue("count_20_lower_thunk", "sfx", 276, "Right count 20")

    # Music: warm major chord at f264, ringing and decaying to silence by ~10.95s
    add_stereo(music, synth_warm_major_chord(2.15), f_to_s(264), gain=0.24, pan=0.0)
    log_cue("music_warm_chord_resolve", "music", 264, "Resolves at 8.8s, decays to silence by 10.95s")

    # --- SHOT 5 (9.5 - 11.0s) ---
    # Surprised "huh?" synth blip at f285
    add_stereo(sfx, synth_huh_blip(0.18), f_to_s(285), gain=0.38, pan=0.0)
    log_cue("reveal_huh_blip", "sfx", 285, "LEFT HAD MORE.")

    # Paper-rewind whoosh f324..f329 (10.8s..11.0s), fading to silence by last sample
    add_stereo(sfx, synth_paper_rewind(0.20), f_to_s(324), gain=0.42, pan=0.0)
    log_cue("paper_rewind_whoosh", "sfx", 324, "f324-f329 linear rewind to silence")

    # Mix: music under SFX
    mix = music * 0.72 + sfx * 1.00

    # Master 5 ms fade-in and 10 ms fade-out for click-free loop seam
    fi = int(round(SR * 0.005))
    fo = int(round(SR * 0.010))
    mix[:fi] *= (0.5 * (1.0 - np.cos(np.pi * np.linspace(0.0, 1.0, fi))))[:, None]
    mix[-fo:] *= (0.5 * (1.0 + np.cos(np.pi * np.linspace(0.0, 1.0, fo))))[:, None]
    # Guarantee exact silence on the last 10 samples
    mix[-10:] = 0.0

    # Soft peak safety before loudnorm
    peak = np.max(np.abs(mix))
    if peak > 0.85:
        mix *= (0.85 / peak)

    OUT_WAV.parent.mkdir(parents=True, exist_ok=True)
    sf.write(str(OUT_WAV), mix, SR, subtype="PCM_24")

    CUES_JSON.parent.mkdir(parents=True, exist_ok=True)
    CUES_JSON.write_text(json.dumps({
        "duration_s": DUR,
        "sample_rate": SR,
        "samples": N_SAMPLES,
        "cues": cues,
    }, indent=2))
    print(f"Wrote {OUT_WAV} ({N_SAMPLES} samples, {DUR:.3f}s, peak={np.max(np.abs(mix)):.4f})")
    print(f"Wrote {CUES_JSON} ({len(cues)} cues)")

if __name__ == "__main__":
    build_mix()
