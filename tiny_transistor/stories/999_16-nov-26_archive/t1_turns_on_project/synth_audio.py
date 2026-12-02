#!/usr/bin/env python3
"""
Synthesizes 30.0s 48kHz stereo cinematic electronic sound design & score for 'T1 Turns ON'.
Zero speech, zero narration — pure procedural SFX + dynamic electronic score.
"""

import os
import numpy as np
import soundfile as sf
from scipy.signal import butter, lfilter

SR = 48000
DUR = 30.0
N = int(SR * DUR)

OUT_DIR = os.path.dirname(os.path.abspath(__file__))


def lowpass(sig, cutoff, order=3):
    nyq = 0.5 * SR
    b, a = butter(order, min(0.99, cutoff / nyq), btype="low")
    return lfilter(b, a, sig)


def bandpass(sig, lo, hi, order=2):
    nyq = 0.5 * SR
    b, a = butter(order, [max(0.001, lo / nyq), min(0.99, hi / nyq)], btype="band")
    return lfilter(b, a, sig)


def add_stereo(buf, start_s, sig_mono, pan=0.0, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= N or len(sig_mono) == 0:
        return
    i1 = min(N, i0 + len(sig_mono))
    seg = sig_mono[: i1 - i0] * gain
    lg = np.sqrt(0.5 * (1.0 - pan))
    rg = np.sqrt(0.5 * (1.0 + pan))
    buf[i0:i1, 0] += seg * lg
    buf[i0:i1, 1] += seg * rg


def make_click(dur=0.045, freq=1800.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.exp(-t * 140.0)
    noise = np.random.default_rng(42).normal(0, 0.35, len(t))
    tone = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.1 * t)
    return (tone * 0.7 + bandpass(noise, 800, 5000)) * env


def make_pulse_whoosh(dur, f_start, f_end):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    p = t / dur
    freq = f_start + (f_end - f_start) * (p ** 2.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    lfo = 0.5 + 0.5 * np.sin(2 * np.pi * (4.0 + 14.0 * p) * t)
    env = np.sin(np.pi * p) ** 0.7
    sig = (np.sin(phase) * 0.6 + np.sin(phase * 2.0) * 0.25) * lfo * env
    return lowpass(sig, 2200)


def make_power_chord(dur, freqs=(110.0, 165.0, 220.0, 330.0)):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = np.zeros_like(t)
    for f in freqs:
        sig += np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * f * 2.0 * t)
    sig /= len(freqs)
    att = np.minimum(1.0, t / 0.08)
    rel = np.minimum(1.0, (dur - t) / 0.35)
    return lowpass(sig * att * rel, 1800)


def make_impact(dur=0.65, f_start=150.0, f_end=34.0):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    freq = f_end + (f_start - f_end) * np.exp(-t * 16.0)
    phase = 2 * np.pi * np.cumsum(freq) / SR
    sub = np.sin(phase) * np.exp(-t * 4.5)
    burst = bandpass(np.random.default_rng(7).normal(0, 1.0, len(t)), 200, 4000) * np.exp(-t * 28.0)
    return np.tanh((sub * 1.1 + burst * 0.6) * 1.3)


def main():
    buf = np.zeros((N, 2), dtype=np.float64)
    t_all = np.linspace(0, DUR, N, endpoint=False)

    # 1. Subtle 60Hz/120Hz motherboard electrical hum (0-29.65s)
    hum = 0.045 * np.sin(2 * np.pi * 60.0 * t_all) + 0.025 * np.sin(2 * np.pi * 120.0 * t_all)
    hum_env = np.ones(N)
    hum_env[int(6.6 * SR):int(7.0 * SR)] = 0.0  # cut to black
    hum_env[int(29.65 * SR):] = 0.0             # final cut to black
    buf[:, 0] += hum * hum_env
    buf[:, 1] += hum * hum_env

    # 2. Mysterious quiet opening pad (0-5.8s)
    pad1 = make_power_chord(5.8, freqs=(130.81, 196.0, 261.63))
    add_stereo(buf, 0.0, pad1, pan=0.0, gain=0.14)

    # 3. Approaching cyan pulse whoosh + rising tension (1.3-5.8s)
    whoosh1 = make_pulse_whoosh(4.5, 110.0, 720.0)
    add_stereo(buf, 1.3, whoosh1, pan=0.0, gain=0.38)

    # 4. Bright electrical impact flash (5.8s)
    imp1 = make_impact(0.75, 220.0, 45.0)
    add_stereo(buf, 5.8, imp1, pan=0.0, gain=0.72)

    # 5. Discovery: tiny mechanical click (8.7s) & cascading circuit chimes (8.9-11.8s)
    add_stereo(buf, 8.70, make_click(0.05, 2100.0), pan=0.1, gain=0.65)
    chime_notes = [523.25, 659.25, 783.99, 1046.50]
    for i, f in enumerate(chime_notes):
        ct = np.linspace(0, 0.7, int(SR * 0.7), endpoint=False)
        ch = (np.sin(2 * np.pi * f * ct) + 0.25 * np.sin(2 * np.pi * f * 2 * ct)) * np.exp(-ct * 4.5)
        add_stereo(buf, 8.95 + i * 0.45, ch, pan=(-0.3 + i * 0.2), gain=0.22)

    # 6. Deliberate switch OFF (12.6s) -> power-down drop
    t_off = np.linspace(0, 0.45, int(SR * 0.45), endpoint=False)
    f_off = 520.0 * np.exp(-t_off * 6.0) + 60.0
    sw_off = np.sin(2 * np.pi * np.cumsum(f_off) / SR) * np.exp(-t_off * 5.0)
    add_stereo(buf, 12.60, make_click(0.04, 1200.0), gain=0.55)
    add_stereo(buf, 12.62, sw_off, gain=0.35)

    # 7. Switches ON again (14.6s) -> massive energetic explosion + uplifting chord!
    add_stereo(buf, 14.60, make_click(0.05, 2400.0), gain=0.70)
    add_stereo(buf, 14.62, make_impact(0.8, 180.0, 42.0), gain=0.65)
    add_stereo(buf, 14.65, make_power_chord(3.3, freqs=(130.81, 196.0, 261.63, 329.63, 392.0)), gain=0.32)

    # 8. Playful energetic ON/OFF rhythmic sequence (18.0-24.1s)
    beat_times = np.arange(18.0, 24.1, 0.375)
    bass_freqs = [130.81, 164.81, 196.00, 164.81]
    for idx, bt in enumerate(beat_times):
        is_on = (idx % 2 == 0)
        add_stereo(buf, bt, make_click(0.035, 2200.0 if is_on else 1100.0), pan=(0.25 if is_on else -0.25), gain=0.45)
        bf = bass_freqs[idx % len(bass_freqs)]
        pt = np.linspace(0, 0.28, int(SR * 0.28), endpoint=False)
        pluck = np.sin(2 * np.pi * bf * pt) * np.exp(-pt * 8.0)
        if is_on:
            pluck += 0.4 * np.sin(2 * np.pi * bf * 2.0 * pt) * np.exp(-pt * 10.0)
        add_stereo(buf, bt, pluck, gain=0.30)

    # 9. Sudden ominous danger: deep rumble + rising tension (24.5-29.65s)
    dur_rum = 5.15
    tr = np.linspace(0, dur_rum, int(SR * dur_rum), endpoint=False)
    pr = tr / dur_rum
    rumble = (
        np.sin(2 * np.pi * 42.0 * tr) * 0.65
        + np.sin(2 * np.pi * 63.0 * tr) * 0.35
        + lowpass(np.random.default_rng(99).normal(0, 0.4, len(tr)), 140)
    ) * (0.25 + 0.75 * (pr ** 1.5))
    add_stereo(buf, 24.5, rumble, gain=0.52)

    surge_riser = make_pulse_whoosh(4.65, 85.0, 640.0)
    add_stereo(buf, 25.0, surge_riser, gain=0.42)

    # 10. Powerful impact sound at exact cut to black (29.65s), then hard silence!
    add_stereo(buf, 29.65, make_impact(0.32, 240.0, 32.0), gain=0.95)
    buf[int(29.92 * SR):] *= 0.0

    # Soft limiter & normalize
    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf = buf * (0.92 / peak)

    out_wav = os.path.join(OUT_DIR, "mix.wav")
    sf.write(out_wav, buf, SR, subtype="PCM_16")
    print(f"Synthesized {DUR}s stereo audio -> {out_wav}")


if __name__ == "__main__":
    main()
