"""Compose a warm, peaceful, sunlit C-major acoustic-modeled felt piano + gentle strings + opening pizzicato score (36.000s, 48kHz stereo) for He Saved the Seat Nobody Wanted (Director's Master Version §3)."""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

STORY = Path(__file__).resolve().parent
OUT = STORY / "assets" / "audio" / "peaceful_bgm.wav"
RATE = 48000
DUR = 36.0
N = int(RATE * DUR)

# MIDI note -> Hz
def hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


def add_note(buf: np.ndarray, t0: float, midi: float, dur: float, amp: float, pan: float = 0.0, mode: str = "piano"):
    i0 = int(t0 * RATE)
    n = int(dur * RATE)
    if i0 >= len(buf) or n <= 0:
        return
    n = min(n, len(buf) - i0)
    t = np.arange(n, dtype=np.float64) / RATE
    f = hz(midi)

    if mode == "pizz":
        # Light, playful plucked acoustic string (fast attack, quick warm decay)
        env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / 0.14)
        w = (
            1.00 * np.sin(2 * np.pi * f * t)
            + 0.36 * np.sin(2 * np.pi * 2 * f * t + 0.3) * np.exp(-t / 0.07)
            + 0.12 * np.sin(2 * np.pi * 3 * f * t + 0.7) * np.exp(-t / 0.04)
        )
        sig = (w * env * amp).astype(np.float32)
    elif mode == "piano":
        # Warm felt piano: soft hammer onset, warm overtones that decay faster than fundamental
        att = 1.0 - np.exp(-t / 0.014)
        rel = np.minimum(1.0, (dur - t) / 0.18)
        rel = np.clip(rel, 0.0, 1.0)
        d1 = np.exp(-t / (dur * 0.62))
        d2 = np.exp(-t / (dur * 0.30))
        d3 = np.exp(-t / (dur * 0.15))
        # Subtle warm chorus detuning between unison piano strings
        w = (
            0.55 * np.sin(2 * np.pi * f * t) * d1
            + 0.45 * np.sin(2 * np.pi * (f * 1.0006) * t + 0.2) * d1
            + 0.26 * np.sin(2 * np.pi * 2 * f * t + 0.5) * d2
            + 0.09 * np.sin(2 * np.pi * 3 * f * t + 1.1) * d3
            + 0.03 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.08)
        )
        sig = (w * att * rel * amp).astype(np.float32)
    else:
        # Warm silky orchestral string pad (pure major harmonics, slow breath envelope, gentle vibrato)
        vib = 1.0 + 0.0022 * np.sin(2 * np.pi * 4.6 * t + (midi % 7))
        phase = 2 * np.pi * f * np.cumsum(vib) / RATE
        att = np.clip(t / min(0.9, dur * 0.35), 0.0, 1.0)
        att = att * att * (3 - 2 * att)
        rel = np.clip((dur - t) / min(1.0, dur * 0.35), 0.0, 1.0)
        rel = rel * rel * (3 - 2 * rel)
        w = (
            1.00 * np.sin(phase)
            + 0.28 * np.sin(2 * phase + 0.4)
            + 0.08 * np.sin(3 * phase + 0.9)
        )
        sig = (w * att * rel * amp).astype(np.float32)

    gL = np.sqrt(max(0.0, 1.0 - pan))
    gR = np.sqrt(max(0.0, 1.0 + pan))
    buf[i0:i0 + n, 0] += sig * gL
    buf[i0:i0 + n, 1] += sig * gR


def warm_reverb(x: np.ndarray) -> np.ndarray:
    # Gentle sunlit hall early reflections + smooth warm tail (no metallic ringing)
    y = x.copy()
    taps = [
        (0.023, 0.22, 0.14),
        (0.041, 0.14, 0.20),
        (0.067, 0.16, 0.11),
        (0.103, 0.10, 0.14),
        (0.157, 0.09, 0.07),
        (0.229, 0.06, 0.08),
    ]
    for d, gL, gR in taps:
        k = int(d * RATE)
        y[k:, 0] += x[:-k, 0] * gL + x[:-k, 1] * (gR * 0.4)
        y[k:, 1] += x[:-k, 1] * gR + x[:-k, 0] * (gL * 0.4)
    sos = signal.butter(2, 2600, fs=RATE, btype="lowpass", output="sos")
    wet = signal.sosfilt(sos, y - x, axis=0).astype(np.float32)
    return x * 0.82 + wet * 0.55


buf = np.zeros((N, 2), dtype=np.float32)

# ---------------------------------------------------------------------------
# 1. Opening (0:00–0:04): Light, playful C-major pizzicato + soft piano notes
# ---------------------------------------------------------------------------
pizz_seq = [
    (0.10, 60, 0.20, -0.18), (0.60, 64, 0.18, 0.14), (1.10, 67, 0.20, -0.10), (1.60, 64, 0.16, 0.18),
    (2.10, 62, 0.18, -0.15), (2.60, 67, 0.18, 0.15), (3.10, 64, 0.15, -0.10), (3.60, 60, 0.12, 0.10),
]
for t0, m, a, p in pizz_seq:
    add_note(buf, t0, m, 0.55, a * 0.42, p, "pizz")

# Gentle opening piano chords (C -> G)
for m, p in [(48, -0.15), (60, -0.05), (64, 0.10), (67, 0.18)]:
    add_note(buf, 0.15, m, 2.2, 0.075, p, "piano")
for m, p in [(55, -0.15), (62, -0.05), (67, 0.10)]:
    add_note(buf, 2.15, m, 2.0, 0.068, p, "piano")

# ---------------------------------------------------------------------------
# 2. Disappointment (0:04–0:08): Sparse tender piano (Am7 -> Fmaj7), warm pad
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (4.10, 45, 2.6, 0.065), (4.15, 60, 2.4, 0.068), (4.85, 64, 1.9, 0.060),
    (6.05, 53, 2.5, 0.065), (6.10, 60, 2.3, 0.066), (6.80, 64, 1.8, 0.058), (7.40, 62, 1.4, 0.050),
]:
    add_note(buf, t0, m, d, a, (m - 60) * 0.015, "piano")
for m, p in [(57, -0.25), (60, 0.25)]:
    add_note(buf, 4.2, m, 4.0, 0.032, p, "pad")

# ---------------------------------------------------------------------------
# 3. Big Brother notices (0:08–0:13): Soft warm piano + hopeful string pad
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (8.15, 53, 2.8, 0.070), (8.20, 60, 2.5, 0.072), (8.95, 69, 2.2, 0.064),
    (10.20, 48, 3.0, 0.074), (10.25, 64, 2.7, 0.072), (11.00, 67, 2.3, 0.068), (12.00, 72, 1.8, 0.060),
]:
    add_note(buf, t0, m, d, a, (m - 60) * 0.014, "piano")
for m, p in [(53, -0.28), (60, 0.0), (64, 0.28)]:
    add_note(buf, 8.2, m, 5.0, 0.036, p, "pad")

# ---------------------------------------------------------------------------
# 4. Mom arrives (0:13–0:18): Gentle uplifting C-major piano melody + strings
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (13.10, 48, 2.6, 0.082), (13.15, 64, 2.3, 0.080), (13.65, 67, 2.0, 0.076), (14.20, 72, 2.2, 0.082),
    (15.30, 55, 2.6, 0.080), (15.35, 62, 2.3, 0.074), (15.90, 67, 2.1, 0.076), (16.50, 71, 2.0, 0.074), (17.20, 72, 1.8, 0.076),
]:
    add_note(buf, t0, m, d, a, (m - 62) * 0.014, "piano")
for m, p in [(55, -0.30), (64, 0.0), (67, 0.30)]:
    add_note(buf, 13.1, m, 5.1, 0.044, p, "pad")

# ---------------------------------------------------------------------------
# 5. Birthday moment (0:18–0:23): Warm intimate piano + soft strings
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (18.10, 53, 2.8, 0.080), (18.15, 60, 2.5, 0.075), (18.70, 64, 2.2, 0.074), (19.30, 69, 2.2, 0.078),
    (20.40, 48, 2.8, 0.080), (20.45, 60, 2.5, 0.074), (21.10, 67, 2.2, 0.074), (21.85, 64, 1.9, 0.070),
]:
    add_note(buf, t0, m, d, a, (m - 60) * 0.014, "piano")
for m, p in [(53, -0.28), (60, 0.0), (69, 0.28)]:
    add_note(buf, 18.1, m, 5.0, 0.046, p, "pad")

# ---------------------------------------------------------------------------
# 6. Invitation & one more chair (0:23–0:29): Peaceful, warm, uplifting build!
#    (Pure major chords Fmaj7 -> G6 -> Cmaj7 -> Am7 -> Fmaj7 -> G6 — NO horror!)
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (23.10, 53, 2.6, 0.090), (23.15, 60, 2.2, 0.082), (23.60, 64, 2.0, 0.082), (24.10, 69, 2.1, 0.086),
    (24.75, 55, 2.5, 0.090), (24.80, 62, 2.1, 0.082), (25.25, 67, 2.0, 0.084), (25.75, 71, 2.1, 0.086),
    (26.40, 48, 2.8, 0.094), (26.45, 64, 2.4, 0.086), (26.95, 67, 2.2, 0.088), (27.45, 72, 2.4, 0.092), (28.15, 74, 1.9, 0.084),
]:
    add_note(buf, t0, m, d, a, (m - 62) * 0.015, "piano")
for m, p in [(53, -0.32), (60, -0.10), (67, 0.14), (72, 0.32)]:
    add_note(buf, 23.1, m, 6.2, 0.056, p, "pad")

# ---------------------------------------------------------------------------
# 7. Final sharing moment (0:29–0:36): Gentle peak on "You get the flower."
#    then warm Cmaj9 chord ringing naturally and fading softly to silence
# ---------------------------------------------------------------------------
for t0, m, d, a in [
    (29.10, 53, 2.5, 0.088), (29.15, 64, 2.3, 0.084), (29.75, 69, 2.1, 0.084), (30.40, 72, 2.0, 0.086),
    # Gentle bright peak on "You get the flower." (31.5–33.0s)
    (31.45, 55, 2.4, 0.092), (31.50, 67, 2.2, 0.088), (32.00, 71, 2.2, 0.090), (32.45, 76, 2.4, 0.092),
    # Warm peaceful Cmaj9 final resolution chord (rings naturally -> soft fade)
    (33.20, 48, 2.75, 0.095), (33.23, 55, 2.72, 0.084), (33.26, 62, 2.68, 0.076),
    (33.29, 64, 2.65, 0.084), (33.32, 67, 2.62, 0.082), (33.36, 72, 2.58, 0.086),
]:
    add_note(buf, t0, m, d, a, (m - 62) * 0.015, "piano")

for m, p in [(48, -0.30), (64, -0.08), (67, 0.12), (72, 0.30)]:
    add_note(buf, 29.1, m, 6.3, 0.054, p, "pad")

# Apply warm hall reverb + gentle high-pass & smooth tail fade-out
out = warm_reverb(buf)
sos_hp = signal.butter(2, 65, fs=RATE, btype="highpass", output="sos")
out = signal.sosfilt(sos_hp, out, axis=0).astype(np.float32)

# Gentle 0.45s fade-in and 0.9s fade-out ending cleanly at 35.85s
fi = int(0.35 * RATE)
out[:fi] *= (np.sin(np.linspace(0, np.pi / 2, fi)) ** 2)[:, None]
fo_start = int(34.85 * RATE)
fo_end = int(35.85 * RATE)
out[fo_start:fo_end] *= (np.cos(np.linspace(0, np.pi / 2, fo_end - fo_start)) ** 2)[:, None]
out[fo_end:] = 0.0

# Normalize peak to -6 dBFS cleanly
peak = float(np.max(np.abs(out)) + 1e-9)
out *= (10 ** (-6.0 / 20.0)) / peak

OUT.parent.mkdir(parents=True, exist_ok=True)
sf.write(OUT, out, RATE, subtype="PCM_24")
print(f"Wrote peaceful C-major BGM -> {OUT} ({len(out)/RATE:.3f}s)")
