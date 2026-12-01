import numpy as np
import soundfile as sf
import os

SR = 48000
DUR = 40.0
N = int(SR * DUR)
t = np.arange(N) / SR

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

def synth_pluck(freq, dur_s, bright=1.0):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    env = np.exp(-tt * (6.0 / max(0.15, dur_s))) * (1 - np.exp(-tt * 250))
    sig = (
        0.65 * np.sin(2 * np.pi * freq * tt)
        + 0.25 * bright * np.sin(2 * np.pi * freq * 2 * tt) * np.exp(-tt * 10)
        + 0.10 * bright * np.sin(2 * np.pi * freq * 3 * tt) * np.exp(-tt * 16)
    )
    return sig * env

def synth_kick(dur_s=0.18):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    f_env = 48.0 + 110.0 * np.exp(-tt * 38.0)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    amp = np.exp(-tt * 16.0) * (1 - np.exp(-tt * 600))
    return np.sin(phase) * amp

def synth_tick(dur_s=0.045, freq=4200.0):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    rng = np.random.default_rng(42)
    noise = rng.normal(0, 1, n)
    tone = np.sin(2 * np.pi * freq * tt) * 0.4 + noise * 0.35
    return tone * np.exp(-tt * 95.0) * (1 - np.exp(-tt * 800))

def synth_pad(freq, dur_s):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    fade_in = np.minimum(1.0, tt / 0.35)
    fade_out = np.minimum(1.0, (dur_s - tt) / 0.45)
    env = fade_in * fade_out
    sig = (
        0.55 * np.sin(2 * np.pi * freq * tt)
        + 0.30 * np.sin(2 * np.pi * (freq * 1.003) * tt)
        + 0.15 * np.sin(2 * np.pi * (freq * 2.0) * tt)
    )
    return sig * env

def synth_boom(dur_s=0.9):
    n = int(SR * dur_s)
    tt = np.arange(n) / SR
    f_env = 38.0 + 75.0 * np.exp(-tt * 12.0)
    phase = 2 * np.pi * np.cumsum(f_env) / SR
    amp = np.exp(-tt * 3.8) * (1 - np.exp(-tt * 250))
    return np.sin(phase) * amp

# 120 BPM = 0.5s per beat, 0.25s per eighth note
beat = 0.5

# Act 1 & 2 (0.0s - 21.5s): Driving keynote pulse in D minor (D4=62, F4=65, A4=69, C5=72, E5=76)
arp_notes = [62, 69, 72, 69, 65, 72, 74, 69]
for step in range(int(21.5 / 0.25)):
    ts = step * 0.25
    # Kick on beats
    if step % 2 == 0:
        add_stereo(mix, ts, synth_kick(), gain=0.45, pan=0.0)
    else:
        add_stereo(mix, ts, synth_tick(0.035, 5200), gain=0.14, pan=0.15)
    # Pluck arpeggio
    note = arp_notes[step % len(arp_notes)]
    if ts >= 13.5:
        note += 2  # Lift energy in Act 2
    add_stereo(mix, ts, synth_pluck(midi_to_hz(note), 0.32, bright=0.9), gain=0.22, pan=(-0.25 if step % 2 == 0 else 0.25))

# Sub bass on bars (every 2s)
bass_roots = [38, 38, 41, 43, 38, 38, 41, 45, 38, 41, 43]
for i, m in enumerate(bass_roots):
    ts = i * 2.0
    if ts < 21.5:
        add_stereo(mix, ts, synth_pad(midi_to_hz(m), 1.9), gain=0.24, pan=0.0)

# Scene transition hits
for ts in [0.0, 5.5, 13.5]:
    add_stereo(mix, ts, synth_boom(0.75), gain=0.48, pan=0.0)
    add_stereo(mix, ts, synth_tick(0.06, 2600), gain=0.25, pan=0.0)

# Act 3 (21.5s - 31.5s): Crisis drop (Nov 2026) — tense low drone + heartbeat + alert clicks
add_stereo(mix, 21.5, synth_boom(1.1), gain=0.58, pan=0.0)
add_stereo(mix, 21.6, synth_pad(midi_to_hz(38), 9.4), gain=0.22, pan=0.0)
add_stereo(mix, 21.6, synth_pad(midi_to_hz(50), 9.4), gain=0.12, pan=-0.2)

for ts in [22.0, 23.0, 24.0, 25.0, 26.0, 27.0, 28.0, 29.0, 30.0]:
    add_stereo(mix, ts, synth_kick(), gain=0.42, pan=0.0)
    add_stereo(mix, ts + 0.18, synth_kick(), gain=0.22, pan=0.0)

# Alert UI clicks on key crisis timestamps
for ts in [22.0, 24.8, 27.5, 29.5]:
    add_stereo(mix, ts, synth_tick(0.05, 3400), gain=0.30, pan=0.2)

# Digital silence breath: 31.0s - 31.5s

# Act 4 (31.5s - 40.0s): Resolution — clean NVIDIA keynote shimmer & pulse
add_stereo(mix, 31.5, synth_boom(0.85), gain=0.45, pan=0.0)
for m in [62, 69, 74, 76]:
    add_stereo(mix, 31.5, synth_pad(midi_to_hz(m), 7.8), gain=0.14, pan=0.0)

for step in range(int((39.5 - 31.5) / 0.25)):
    ts = 31.5 + step * 0.25
    if step % 2 == 0:
        add_stereo(mix, ts, synth_kick(), gain=0.36, pan=0.0)
    note = arp_notes[step % len(arp_notes)]
    add_stereo(mix, ts, synth_pluck(midi_to_hz(note), 0.35, bright=0.7), gain=0.18, pan=(-0.2 if step % 2 == 0 else 0.2))

# Soft fade out at 39.2 - 40.0s
fade_n = int(0.8 * SR)
mix[-fade_n:] *= np.linspace(1.0, 0.0, fade_n)[:, None]

# Prevent clipping before mux.sh loudnorm
peak = np.max(np.abs(mix))
if peak > 0.85:
    mix = mix * (0.85 / peak)

out_dir = os.path.dirname(os.path.abspath(__file__))
out_wav = os.path.join(out_dir, "mix.wav")
sf.write(out_wav, mix, SR, subtype="PCM_16")
print("Wrote", out_wav, "peak=", round(float(np.max(np.abs(mix))), 3))
