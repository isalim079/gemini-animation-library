"""Compose an original 165-second heartwarming G-major / E-minor score for The Little Boy Who Changed an Old Man's Life.
Follows Section 5 of the Director's Script:
- Scene 1 (00:00–00:20): Cheerful morning piano + gentle acoustic guitar plucks (G major).
- Scene 2 (00:20–00:42): Soft emotional solo felt piano with a gentle warm accent when Wade waves back (~00:36).
- Scene 3 (00:42–01:05): Familiar repeating piano motif with soft warm strings gradually entering.
- Scene 4 (01:05–01:28): Sparse minimal slow piano (Em / Cmaj7) leaving room for rain & clock.
- Scene 5 (01:28–01:55): Sunlight returns; tender emotional strings swell softly over piano for the drawing reveal.
- Scene 6 (01:55–02:25): Warm orchestral strings + uplifting piano reaching the emotional high point.
- Scene 7 (02:25–02:45): Gentle piano resolution allowing final dialogue to breathe, resolving on warm Gmaj9.
"""
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

STORY = Path(__file__).resolve().parent
AUDIO_DIR = STORY / "assets" / "audio"
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

RATE = 48000
DUR = 165.0
N = int(RATE * DUR)

NOTE_BASE = {
    "C": 0, "C#": 1, "Db": 1, "D": 2, "D#": 3, "Eb": 3, "E": 4,
    "F": 5, "F#": 6, "Gb": 6, "G": 7, "G#": 8, "Ab": 8, "A": 9,
    "A#": 10, "Bb": 10, "B": 11,
}


def midi_to_hz(name: str) -> float:
    octv = int(name[-1])
    pitch = NOTE_BASE[name[:-1]]
    midi = (octv + 1) * 12 + pitch
    return 440.0 * (2.0 ** ((midi - 69) / 12.0))


def add_stereo(buf: np.ndarray, sig: np.ndarray, t0: float, pan: float = 0.0):
    i0 = int(round(t0 * RATE))
    if i0 >= len(buf) or i0 + len(sig) <= 0:
        return
    s0 = max(0, -i0)
    d0 = max(0, i0)
    n = min(len(sig) - s0, len(buf) - d0)
    if n <= 0:
        return
    gL = np.sqrt(max(0.0, 0.5 * (1.0 - pan)))
    gR = np.sqrt(max(0.0, 0.5 * (1.0 + pan)))
    chunk = sig[s0:s0 + n]
    buf[d0:d0 + n, 0] += chunk * gL
    buf[d0:d0 + n, 1] += chunk * gR


def felt_piano(note: str, dur: float, vel: float = 0.25) -> np.ndarray:
    f0 = midi_to_hz(note)
    n = int(RATE * dur)
    t = np.arange(n, dtype=np.float32) / RATE
    # Warm acoustic felt piano harmonic series with gentle inharmonicity and natural decay
    y = np.zeros(n, dtype=np.float32)
    harmonics = [(1, 1.00, 1.0), (2, 0.42, 1.45), (3, 0.16, 2.1), (4, 0.06, 3.0), (5, 0.02, 4.2)]
    base_decay = max(0.9, min(3.8, 2.6 * (261.6 / max(100.0, f0)) ** 0.35))
    for k, amp, dmul in harmonics:
        if f0 * k > 7500:
            continue
        detune = 1.0 + 0.00018 * (k * k)
        env = np.exp(-t * dmul / base_decay)
        y += amp * env * np.sin(2.0 * np.pi * f0 * k * detune * t)
    # Soft hammer attack
    atk = np.minimum(1.0, t / 0.014) ** 1.4
    rel = np.ones(n, dtype=np.float32)
    rn = min(n // 3, int(0.18 * RATE))
    if rn > 0:
        rel[-rn:] = np.linspace(1.0, 0.0, rn, dtype=np.float32) ** 1.5
    return (y * atk * rel * vel).astype(np.float32)


def acoustic_guitar(note: str, dur: float, vel: float = 0.18) -> np.ndarray:
    f0 = midi_to_hz(note)
    n = int(RATE * dur)
    t = np.arange(n, dtype=np.float32) / RATE
    y = np.zeros(n, dtype=np.float32)
    for k, amp, dmul in [(1, 1.0, 1.2), (2, 0.55, 1.7), (3, 0.30, 2.5), (4, 0.14, 3.6), (5, 0.06, 5.0)]:
        if f0 * k > 8000:
            continue
        y += amp * np.exp(-t * dmul / 1.35) * np.sin(2.0 * np.pi * f0 * k * t + 0.15 * k)
    atk = np.minimum(1.0, t / 0.007)
    rel = np.ones(n, dtype=np.float32)
    rn = min(n // 3, int(0.10 * RATE))
    if rn > 0:
        rel[-rn:] = np.linspace(1.0, 0.0, rn, dtype=np.float32)
    return (y * atk * rel * vel).astype(np.float32)


def warm_string_pad(notes: list[str], dur: float, vel: float = 0.14, atk_s: float = 1.2, rel_s: float = 1.5) -> np.ndarray:
    n = int(RATE * dur)
    t = np.arange(n, dtype=np.float32) / RATE
    y = np.zeros(n, dtype=np.float32)
    vib = 1.0 + 0.0022 * np.sin(2.0 * np.pi * 4.4 * t)
    for idx, name in enumerate(notes):
        f0 = midi_to_hz(name)
        for det in (-0.0025, 0.0, 0.0028):
            phase = 2.0 * np.pi * f0 * (1.0 + det) * np.cumsum(vib) / RATE
            y += 0.33 * (
                np.sin(phase)
                + 0.34 * np.sin(2.0 * phase)
                + 0.12 * np.sin(3.0 * phase)
            )
    y /= max(1, len(notes))
    env = np.ones(n, dtype=np.float32)
    an = min(n // 2, int(atk_s * RATE))
    rn = min(n // 2, int(rel_s * RATE))
    if an > 0:
        env[:an] = np.sin(np.linspace(0, np.pi / 2, an, dtype=np.float32)) ** 2
    if rn > 0:
        env[-rn:] = np.cos(np.linspace(0, np.pi / 2, rn, dtype=np.float32)) ** 2
    return (y * env * vel).astype(np.float32)


def add_reverb(stereo: np.ndarray, mix: float = 0.24) -> np.ndarray:
    # Subtle multi-tap warm room reverb
    taps = [(0.029, 0.36), (0.047, 0.28), (0.073, 0.22), (0.113, 0.16), (0.167, 0.11), (0.233, 0.07)]
    wet = np.zeros_like(stereo)
    for d, g in taps:
        shift = int(d * RATE)
        wet[shift:, 0] += stereo[:-shift, 1] * g
        wet[shift:, 1] += stereo[:-shift, 0] * g
    sos = signal.butter(2, 2600, fs=RATE, btype="lowpass", output="sos")
    wet = signal.sosfilt(sos, wet, axis=0).astype(np.float32)
    return stereo * (1.0 - mix) + wet * mix


def main():
    buf = np.zeros((N, 2), dtype=np.float32)

    # -----------------------------------------------------------------------
    # SCENE 1 (00:00–00:20): Cheerful morning piano + soft acoustic guitar (G major)
    # -----------------------------------------------------------------------
    chords_s1 = [
        (0.0,  ["G2", "D3", "G3", "B3"], ["G4", "B4", "D5", "B4"]),
        (4.0,  ["C3", "G3", "C4", "E4"], ["E4", "G4", "C5", "B4"]),
        (8.0,  ["G2", "D3", "G3", "B3"], ["D5", "B4", "A4", "G4"]),
        (12.0, ["D3", "A3", "D4", "F#4"], ["A4", "B4", "A4", "F#4"]),
        (16.0, ["G2", "D3", "G3", "B3"], ["G4", "B4", "D5", "G5"]),
    ]
    for t0, arp, mel in chords_s1:
        for i, n in enumerate(arp):
            add_stereo(buf, acoustic_guitar(n, 2.2, vel=0.14), t0 + i * 0.48, pan=-0.22)
            add_stereo(buf, acoustic_guitar(n, 1.8, vel=0.11), t0 + 2.0 + i * 0.48, pan=-0.18)
        for i, n in enumerate(mel):
            add_stereo(buf, felt_piano(n, 1.9, vel=0.20), t0 + i * 0.95 + 0.1, pan=0.15)

    # -----------------------------------------------------------------------
    # SCENE 2 (00:20–00:42): Soft emotional solo piano; warm accent at ~36s (first wave back)
    # -----------------------------------------------------------------------
    chords_s2 = [
        (20.5, ["E2", "B2", "G3"], ["B4", "G4"]),
        (25.0, ["C3", "G3", "E4"], ["G4", "E4"]),
        (29.5, ["G2", "D3", "B3"], ["D4", "B4"]),
        (34.0, ["D3", "A3", "F#4"], ["A4"]),
        (36.0, ["G2", "D3", "B3", "D4", "G4"], ["B4", "D5"]),  # First wave-back warm accent!
        (39.5, ["C3", "G3", "E4"], ["G4", "B4"]),
    ]
    for t0, base, mel in chords_s2:
        for i, n in enumerate(base):
            add_stereo(buf, felt_piano(n, 3.8, vel=0.16 if t0 != 36.0 else 0.22), t0 + i * 0.14, pan=-0.08)
        for i, n in enumerate(mel):
            add_stereo(buf, felt_piano(n, 3.2, vel=0.18 if t0 != 36.0 else 0.24), t0 + 0.5 + i * 1.1, pan=0.10)
    add_stereo(buf, warm_string_pad(["G3", "B3", "D4"], 6.0, vel=0.07, atk_s=1.4, rel_s=2.0), 36.0, pan=0.0)

    # -----------------------------------------------------------------------
    # SCENE 3 (00:42–01:05): Familiar repeating morning piano motif + gentle strings building
    # -----------------------------------------------------------------------
    motif = [("G4", 0.0), ("B4", 0.65), ("D5", 1.30), ("B4", 1.95), ("A4", 2.60), ("G4", 3.25)]
    s3_prog = [
        (42.5, ["G2", "D3", "B3"], ["G3", "B3", "D4"]),
        (47.0, ["C3", "G3", "E4"], ["C3", "G3", "E4"]),
        (51.5, ["E2", "B2", "G3"], ["E3", "G3", "B3"]),
        (56.0, ["D3", "A3", "F#4"], ["D3", "A3", "F#4"]),
        (60.5, ["G2", "D3", "B3"], ["G3", "B3", "D4"]),
    ]
    for idx, (t0, bass, pad) in enumerate(s3_prog):
        for i, n in enumerate(bass):
            add_stereo(buf, felt_piano(n, 3.6, vel=0.18), t0 + i * 0.18, pan=-0.12)
        for n, dt in motif:
            add_stereo(buf, felt_piano(n, 1.8, vel=0.17), t0 + dt + 0.25, pan=0.14)
        add_stereo(buf, warm_string_pad(pad, 4.8, vel=0.07 + 0.015 * idx, atk_s=1.0, rel_s=1.4), t0, pan=0.0)

    # -----------------------------------------------------------------------
    # SCENE 4 (01:05–01:28): Empty rainy street — sparse minimal slow Em / Cmaj7 piano
    # -----------------------------------------------------------------------
    s4_notes = [
        (66.5, "E2", 5.0, 0.14), (67.2, "B3", 4.2, 0.12), (69.5, "G4", 3.8, 0.12),
        (72.5, "C3", 5.0, 0.13), (73.4, "G3", 4.0, 0.11), (75.8, "E4", 3.8, 0.12),
        (79.0, "A2", 4.8, 0.13), (80.0, "E4", 3.8, 0.11), (82.2, "C4", 3.8, 0.11),
        (85.0, "B2", 4.2, 0.12), (86.0, "F#4", 3.5, 0.10),
    ]
    for t0, n, d, v in s4_notes:
        add_stereo(buf, felt_piano(n, d, vel=v), t0, pan=0.04)

    # -----------------------------------------------------------------------
    # SCENE 5 (01:28–01:55): Sunlight returns + Drawing Reveal (emotional strings over piano)
    # -----------------------------------------------------------------------
    s5_prog = [
        (88.5,  ["G2", "D3", "B3"], ["G4", "B4", "D5"], ["G3", "B3", "D4"], 0.11),
        (93.5,  ["C3", "G3", "E4"], ["E4", "G4", "C5"], ["C3", "G3", "E4"], 0.13),
        (98.5,  ["G2", "D3", "B3"], ["D5", "B4", "G4"], ["G3", "B3", "D4", "G4"], 0.16),  # Drawing reveal!
        (103.5, ["D3", "A3", "F#4"], ["A4", "B4", "D5"], ["D3", "A3", "F#4"], 0.17),
        (108.5, ["E2", "B2", "G3"], ["G4", "A4", "B4"], ["E3", "B3", "G4"], 0.18),
        (112.0, ["C3", "G3", "E4"], ["E4", "G4", "B4"], ["C3", "G3", "E4", "B4"], 0.16),
    ]
    for t0, bass, mel, pad, pvel in s5_prog:
        for i, n in enumerate(bass):
            add_stereo(buf, felt_piano(n, 4.2, vel=0.19), t0 + i * 0.16, pan=-0.10)
        for i, n in enumerate(mel):
            add_stereo(buf, felt_piano(n, 2.8, vel=0.20), t0 + 0.4 + i * 1.15, pan=0.12)
        add_stereo(buf, warm_string_pad(pad, 5.2, vel=pvel, atk_s=1.2, rel_s=1.5), t0, pan=0.0)

    # -----------------------------------------------------------------------
    # SCENE 6 (01:55–02:25): Neighborhood Transformation — warm orchestral swell + uplifting piano
    # -----------------------------------------------------------------------
    s6_prog = [
        (115.5, ["G2", "D3", "G3", "B3"], ["G4", "B4", "D5", "G5"], ["G3", "B3", "D4", "G4"], 0.19),
        (120.5, ["D3", "A3", "D4", "F#4"], ["F#5", "D5", "B4", "A4"], ["D3", "A3", "D4", "F#4"], 0.21),
        (125.5, ["E2", "B2", "E3", "G3"], ["G4", "B4", "E5", "D5"], ["E3", "B3", "G4", "B4"], 0.22),
        (130.5, ["C3", "G3", "C4", "E4"], ["E5", "D5", "C5", "B4"], ["C3", "G3", "E4", "G4"], 0.23),
        (135.5, ["G2", "D3", "G3", "B3"], ["D5", "B4", "G4", "D5"], ["G3", "D4", "B4", "G5"], 0.24),
        (140.5, ["D3", "A3", "D4", "F#4"], ["A4", "B4", "D5", "A4"], ["D3", "A3", "F#4", "A4"], 0.20),
    ]
    for t0, arp, mel, pad, pvel in s6_prog:
        for i, n in enumerate(arp):
            add_stereo(buf, felt_piano(n, 3.0, vel=0.20), t0 + i * 0.45, pan=-0.16)
            add_stereo(buf, acoustic_guitar(n, 2.0, vel=0.11), t0 + 2.2 + i * 0.45, pan=-0.22)
        for i, n in enumerate(mel):
            add_stereo(buf, felt_piano(n, 2.5, vel=0.22), t0 + 0.25 + i * 1.1, pan=0.15)
        add_stereo(buf, warm_string_pad(pad, 5.4, vel=pvel, atk_s=1.0, rel_s=1.6), t0, pan=0.0)

    # -----------------------------------------------------------------------
    # SCENE 7 (02:25–02:45): Sunset Finale — gentle piano resolution allowing dialogue to breathe
    # -----------------------------------------------------------------------
    s7_prog = [
        (145.5, ["C3", "G3", "E4"], ["G4", "B4"], ["C3", "G3", "E4"], 0.14),
        (150.5, ["G2", "D3", "B3"], ["D5", "B4"], ["G3", "B3", "D4"], 0.12),
        (155.5, ["D3", "A3", "F#4"], ["A4", "G4"], ["D3", "A3", "D4"], 0.09),
        (159.5, ["G2", "D3", "A3", "B3", "D4", "G4"], ["B4", "D5"], ["G3", "B3", "D4", "A4"], 0.10),
    ]
    for t0, chord, mel, pad, pvel in s7_prog:
        for i, n in enumerate(chord):
            add_stereo(buf, felt_piano(n, 5.5, vel=0.17), t0 + i * 0.16, pan=-0.08)
        for i, n in enumerate(mel):
            add_stereo(buf, felt_piano(n, 4.5, vel=0.17), t0 + 0.8 + i * 1.4, pan=0.08)
        add_stereo(buf, warm_string_pad(pad, 5.5, vel=pvel, atk_s=1.3, rel_s=2.2), t0, pan=0.0)

    buf = add_reverb(buf, mix=0.24)
    # Gentle warm master fade in/out
    fade_in = int(0.4 * RATE)
    fade_out = int(2.2 * RATE)
    buf[:fade_in] *= np.linspace(0.0, 1.0, fade_in, dtype=np.float32)[:, None]
    buf[-fade_out:] *= (np.cos(np.linspace(0, np.pi / 2, fade_out, dtype=np.float32)) ** 2)[:, None]

    # Normalize safely to -16 dBFS peak
    peak = float(np.max(np.abs(buf)) + 1e-9)
    buf = (buf / peak * 0.65).astype(np.float32)

    out_path = AUDIO_DIR / "wade_bgm.wav"
    sf.write(out_path, buf, RATE, subtype="PCM_24")
    print(f"Wrote {out_path} ({DUR:.1f}s, {RATE}Hz stereo)")


if __name__ == "__main__":
    main()
