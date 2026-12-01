import numpy as np
import soundfile as sf
import os

SR = 48000
DUR = 40.0
N = int(SR * DUR)

mix = np.zeros((N, 2), dtype=np.float64)

def add_stereo(buf, start_s, sig, gain=1.0, pan=0.0):
    i0 = int(round(start_s * SR))
    if i0 >= N or len(sig) == 0:
        return
    i1 = min(N, i0 + len(sig))
    s = sig[:i1 - i0] * gain
    l_g = np.cos((pan + 1) * np.pi / 4)
    r_g = np.sin((pan + 1) * np.pi / 4)
    buf[i0:i1, 0] += s * l_g
    buf[i0:i1, 1] += s * r_g

def midi_to_hz(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))

def synth_marimba(freq, dur_s=0.55):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    env = np.exp(-tt * 7.5) * (1 - np.exp(-tt * 220))
    sig = (
        0.72 * np.sin(2 * np.pi * freq * tt)
        + 0.20 * np.sin(2 * np.pi * freq * 3.98 * tt) * np.exp(-tt * 22.0)
        + 0.08 * np.sin(2 * np.pi * freq * 2.0 * tt) * np.exp(-tt * 12.0)
    )
    return sig * env

def synth_felt_bass(freq, dur_s=1.4):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    env = np.exp(-tt * 2.4) * (1 - np.exp(-tt * 90))
    sig = 0.78 * np.sin(2 * np.pi * freq * tt) + 0.22 * np.sin(2 * np.pi * freq * 2.0 * tt) * np.exp(-tt * 5.0)
    return sig * env

def synth_woodblock(freq=720.0, dur_s=0.06):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    return np.sin(2 * np.pi * freq * tt) * np.exp(-tt * 75.0) * (1 - np.exp(-tt * 600))

def synth_warm_pad(freq, dur_s):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    fi = np.minimum(1.0, tt / 0.5)
    fo = np.minimum(1.0, (dur_s - tt) / 0.6)
    return (0.65 * np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * freq * 1.5 * tt)) * fi * fo

# Gentle 100 BPM (0.6s per beat, 0.3s per eighth) in F major / D minor warm acoustic feel
# F4=65, A4=69, C5=72, D5=74, E5=76, G4=67
melody = [65, 69, 72, 69, 67, 72, 74, 72]
for step in range(int(23.0 / 0.3)):
    ts = step * 0.3
    note = melody[step % len(melody)]
    if step % 2 == 0:
        add_stereo(mix, ts, synth_woodblock(660 if step % 4 == 0 else 840), gain=0.14, pan=0.15)
    add_stereo(mix, ts, synth_marimba(midi_to_hz(note), 0.5), gain=0.24, pan=(-0.2 if step % 2 == 0 else 0.2))

bass_seq = [41, 41, 45, 43, 41, 45, 38, 43, 41, 45, 48, 43]
for i, m in enumerate(bass_seq):
    ts = i * 1.8
    if ts < 22.8:
        add_stereo(mix, ts, synth_felt_bass(midi_to_hz(m), 1.6), gain=0.30, pan=0.0)

# Scene 4 (23.0 - 32.5s): Reflective, calmer minor mood
add_stereo(mix, 23.0, synth_warm_pad(midi_to_hz(50), 9.2), gain=0.18, pan=0.0)
for step in range(int((32.2 - 23.0) / 0.6)):
    ts = 23.0 + step * 0.6
    m = [62, 65, 69, 64][step % 4]
    add_stereo(mix, ts, synth_marimba(midi_to_hz(m), 0.8), gain=0.20, pan=0.0)
    if step % 2 == 0:
        add_stereo(mix, ts, synth_felt_bass(midi_to_hz(38), 1.1), gain=0.24, pan=0.0)

# Scene 5 (32.5 - 40.0s): Hopeful, gentle resolution
add_stereo(mix, 32.5, synth_warm_pad(midi_to_hz(53), 7.2), gain=0.16, pan=0.0)
for step in range(int((39.3 - 32.5) / 0.3)):
    ts = 32.5 + step * 0.3
    note = melody[step % len(melody)]
    add_stereo(mix, ts, synth_marimba(midi_to_hz(note), 0.55), gain=0.21, pan=(-0.15 if step % 2 == 0 else 0.15))

# Soft fade out
fade_n = int(0.9 * SR)
mix[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)[:, None]

peak = np.max(np.abs(mix))
if peak > 0.85:
    mix = mix * (0.85 / peak)

out_dir = os.path.dirname(os.path.abspath(__file__))
out_wav = os.path.join(out_dir, "mix.wav")
sf.write(out_wav, mix, SR, subtype="PCM_16")
print("Wrote", out_wav, "peak=", round(float(np.max(np.abs(mix))), 3))
