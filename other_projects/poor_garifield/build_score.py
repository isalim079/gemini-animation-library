#!/usr/bin/env python3
"""
Animation-Director Score & Foley Generator (Poor Garifield, 45.0s, 120 BPM)
- Comic woodwind/clarinet hero motif + pizzicato strings + upright bass + xylophone hustle
- Solo piano for the lonely cardboard box scene (20-23s)
- 1.5s near-silence (33.5-35.0s) before the white-flash fish reveal
- Crisp foley hits synced to every cut, car wipe, impact frame, squeegee, coin, and jaw-drop
"""

import os
import numpy as np
import soundfile as sf

SR = 48000
DUR = 45.0
N = int(SR * DUR)
OUT_WAV = "/Volumes/Salim_EX/salim/2D_animation_test/videos/2026-11-17/poor_garifield_director_project/mix.wav"
BPM = 120.0
BEAT = 60.0 / BPM  # 0.50s exact -> aligns cleanly to 24fps (12 frames/beat)!


def add_stereo(buf, start_s, sig_mono, pan=0.0, gain=1.0):
    i0 = int(start_s * SR)
    if i0 >= len(buf) or len(sig_mono) == 0:
        return
    i1 = min(len(buf), i0 + len(sig_mono))
    seg = sig_mono[: i1 - i0] * gain
    buf[i0:i1, 0] += seg * np.sqrt(0.5 * (1.0 - pan))
    buf[i0:i1, 1] += seg * np.sqrt(0.5 * (1.0 + pan))


def woodwind(freq, dur=0.32):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    # Odd harmonics (clarinet-like) + gentle vibrato
    vib = 1.0 + 0.006 * np.sin(2 * np.pi * 5.5 * t)
    sig = 0.7 * np.sin(2 * np.pi * freq * vib * t) + 0.28 * np.sin(2 * np.pi * 3 * freq * vib * t) + 0.1 * np.sin(2 * np.pi * 5 * freq * vib * t)
    env = np.minimum(1.0, t / 0.025) * np.minimum(1.0, (dur - t) / 0.04)
    return sig * env


def pizzicato(freq, dur=0.22):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = 0.8 * np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * 2 * freq * t)
    return sig * np.minimum(1.0, t / 0.004) * np.exp(-t * 16.0)


def piano_note(freq, dur=0.9):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    sig = 0.75 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(2 * np.pi * 2 * freq * t) + 0.1 * np.sin(2 * np.pi * 3 * freq * t)
    return sig * np.minimum(1.0, t / 0.008) * np.exp(-t * 3.5)


def snare_brush():
    n = int(SR * 0.07)
    rng = np.random.default_rng(13)
    noise = np.diff(rng.normal(0, 1, n), prepend=0)
    t = np.linspace(0, 0.07, n, endpoint=False)
    return noise * np.exp(-t * 55.0) * 0.14


def build_score(buf):
    # 0.0-5.0s: Playful-sad woodwind motif over pizzicato
    motif_1 = [(0.25, 440.0), (0.75, 415.3), (1.25, 392.0), (1.75, 349.23), (2.75, 392.0), (3.25, 349.23), (3.75, 329.63), (4.25, 293.66)]
    for st, fr in motif_1:
        add_stereo(buf, st, woodwind(fr, 0.36), pan=-0.15, gain=0.14)
        add_stereo(buf, st, pizzicato(fr * 0.5, 0.25), pan=0.15, gain=0.16)

    # 5.0-20.0s: Gritty hustle pizzicato + snare brush (120 BPM)
    chords = [
        (146.83, [293.66, 349.23, 440.00, 349.23]),
        (130.81, [261.63, 329.63, 392.00, 329.63]),
        (116.54, [233.08, 293.66, 349.23, 293.66]),
        (110.00, [220.00, 277.18, 329.63, 277.18]),
    ]
    t = 5.0
    step = 0
    while t < 19.9:
        bf, arp = chords[(step // 4) % len(chords)]
        if step % 2 == 0:
            add_stereo(buf, t, pizzicato(bf, 0.26), pan=-0.1, gain=0.22)
        else:
            add_stereo(buf, t, snare_brush(), pan=0.2, gain=0.35)
        add_stereo(buf, t, pizzicato(arp[step % 4], 0.18), pan=0.15 if step % 2 else -0.15, gain=0.14)
        t += BEAT * 0.5
        step += 1

    # 20.0-23.0s: Tender solo piano in the soggy box
    for st, fr in [(20.2, 293.66), (21.0, 349.23), (21.8, 329.63), (22.5, 261.63)]:
        add_stereo(buf, st, piano_note(fr, 0.85), pan=0.0, gain=0.18)

    # 25.0-33.5s: Rising xylophone/woodwind hustle build
    t = 25.0
    step = 0
    rise = [349.23, 392.00, 440.00, 523.25]
    while t < 33.4:
        add_stereo(buf, t, pizzicato(174.61 if step % 2 == 0 else 261.63, 0.20), gain=0.20)
        add_stereo(buf, t, woodwind(rise[step % 4], 0.20), pan=0.15 if step % 2 else -0.15, gain=0.12)
        if step % 2 == 1:
            add_stereo(buf, t, snare_brush(), gain=0.38)
        t += BEAT * 0.5
        step += 1

    # 33.5-35.0s: 1.5s NEAR-SILENCE before white-flash reveal!

    # 35.0-45.0s: Warm triumphant F-major resolve
    t = 35.25
    step = 0
    win = [349.23, 440.00, 523.25, 698.46]
    while t < 44.5:
        add_stereo(buf, t, piano_note(win[step % 4], 0.55), pan=-0.12 if step % 2 else 0.12, gain=0.16)
        if step % 2 == 0:
            add_stereo(buf, t, pizzicato(174.61, 0.28), gain=0.20)
        t += BEAT * 0.5
        step += 1


def sfx_tin_clink():
    t = np.linspace(0, 0.35, int(SR * 0.35), endpoint=False)
    return (np.sin(2 * np.pi * 1420 * t) + 0.5 * np.sin(2 * np.pi * 2180 * t)) * np.exp(-t * 14.0) * 0.28


def sfx_whoosh(dur=0.9):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    rng = np.random.default_rng(12)
    noise = np.convolve(rng.normal(0, 1, len(t)), np.ones(36) / 36.0, mode="same")
    return noise * (np.sin(np.pi * t / dur) ** 1.4) * 0.30


def sfx_rain(dur=15.0):
    n = int(SR * dur)
    rng = np.random.default_rng(99)
    bp = np.convolve(rng.normal(0, 1, n), np.array([0.2, 0.5, 0.2, -0.3, -0.2]), mode="same")
    t = np.linspace(0, dur, n, endpoint=False)
    return bp * np.minimum(1.0, t / 0.4) * np.minimum(1.0, (dur - t) / 0.4) * 0.055


def sfx_ding(freq=1568.0):
    t = np.linspace(0, 0.45, int(SR * 0.45), endpoint=False)
    return (np.sin(2 * np.pi * freq * t) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * t)) * np.exp(-t * 8.5) * 0.28


def sfx_boing():
    t = np.linspace(0, 0.45, int(SR * 0.45), endpoint=False)
    freq = 220.0 + 660.0 * np.sin(np.pi * t / 0.45) + 35.0 * np.sin(2 * np.pi * 22 * t)
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 5.2) * 0.32


def sfx_boom():
    t = np.linspace(0, 0.55, int(SR * 0.55), endpoint=False)
    freq = 155.0 * np.exp(-t * 5.0) + 40.0
    return np.sin(2 * np.pi * np.cumsum(freq) / SR) * np.exp(-t * 4.5) * 0.45


def main():
    os.makedirs(os.path.dirname(OUT_WAV), exist_ok=True)
    buf = np.zeros((N, 2), dtype=np.float64)
    build_score(buf)

    add_stereo(buf, 0.05, sfx_tin_clink(), gain=0.9)
    add_stereo(buf, 2.50, sfx_whoosh(0.9), gain=0.9)
    add_stereo(buf, 3.60, sfx_ding(1568.0), gain=0.85)
    add_stereo(buf, 5.00, sfx_rain(15.0), gain=1.0)
    add_stereo(buf, 11.80, sfx_boom(), gain=0.55)
    add_stereo(buf, 16.20, sfx_ding(1950.0), gain=0.45)
    add_stereo(buf, 23.00, sfx_ding(2637.0), gain=1.0)
    add_stereo(buf, 30.20, sfx_whoosh(1.4), gain=0.85)
    add_stereo(buf, 35.00, sfx_boom(), gain=0.95)
    add_stereo(buf, 37.60, sfx_boing(), gain=0.95)
    add_stereo(buf, 40.20, sfx_ding(1046.5), gain=0.85)

    peak = np.max(np.abs(buf))
    if peak > 0.92:
        buf *= 0.92 / peak
    sf.write(OUT_WAV, buf, SR, subtype="PCM_16")
    print("Wrote", OUT_WAV)


if __name__ == "__main__":
    main()
