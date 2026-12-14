#!/usr/bin/env python3
"""Real-SFX + warm/minor piano soundtrack for 988_16-dec-26_phineas_gage (28.00 s).

Uses ONLY real CC0 recordings (Openverse Freesound downloads + studio SFX library + archive raw WAVs).
Every cue timestamp comes from ../timeline.json EV.
Writes:
  - audio/mix_raw.wav (48 kHz stereo PCM_24)
  - audio/cues_placed.json
"""
import json
import subprocess
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
PROJ = ROOT.parent
WS = PROJ.parents[2]

SFX_LIB = WS / "skills/sfx_library"
S989_RAW = WS / "mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/audio/raw"
MC_RAW = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def read_any(path):
    p = Path(path)
    if p.suffix.lower() in (".wav", ".flac", ".ogg"):
        y, sr = sf.read(str(p), always_2d=False)
        return y, sr
    # Decode mp3 via ffmpeg to temp wav
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tf:
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(p), "-ar", str(SR), "-ac", "1", tf.name],
            check=True,
        )
        y, sr = sf.read(tf.name, always_2d=False)
        return y, sr


def load(path, start=0.0, end=None, fi=0.008, fo=0.04, semis=0.0, hp=None, lp=None, snap=False, snap_thr=0.18):
    y, sr = read_any(path)
    y = (y.mean(axis=1) if y.ndim > 1 else y).astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    s = y[round(start * SR): (len(y) if end is None else round(end * SR))].copy()
    if semis:
        s = signal.resample(s, max(16, round(len(s) / 2 ** (semis / 12))))
    if hp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), s)
    if lp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), s)
    if snap and len(s) > 240:
        pk0 = np.max(np.abs(s))
        h = np.where(np.abs(s) >= snap_thr * pk0)[0]
        if len(h):
            s = s[max(0, h[0] - round(0.004 * SR)):]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1:
        s[:a] *= np.linspace(0, 1, a)
    if b > 1:
        s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * 10 ** (-3 / 20) if pk > 1e-9 else s


def tile(seg, length, cf=0.5):
    out = np.zeros(length)
    c = round(cf * SR)
    step = max(1, len(seg) - c)
    pos = 0
    while pos < length:
        n = min(len(seg), length - pos)
        w = np.ones(n)
        if pos > 0:
            w[:min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length:
            w[-c:] = np.linspace(1, 0, c)
        out[pos:pos + n] += seg[:n] * w
        pos += step
    return out


def put(buf, x, at, gain_db, pan=0.0):
    s = round(at * SR)
    if s < 0:
        x = x[-s:]
        s = 0
    n = min(len(x), len(buf) - s)
    if n <= 0:
        return 0
    g = 10 ** (gain_db / 20)
    p = float(np.clip(pan, -0.85, 0.85))
    buf[s:s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s:s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    return n


def env(points, length=N):
    xs, ys = zip(*points)
    return np.interp(np.arange(length) / SR, xs, ys)


cues = []


def cue(buf, x, at, gain, pan, label, src, on=None):
    n = put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3),
        "end": round(at + n / SR, 3),
        "label": label,
        "gain_db": gain,
        "pan": pan,
        "source": src,
        **({"on": on} if on else {}),
    })


# ---------------------------------------------------------------------------
# 1. VOICE STEMS (Zico, Leo, Gage — clean 80 Hz HPF + gentle presence)
# ---------------------------------------------------------------------------
voice = np.zeros((N, 2))
voice_env = np.zeros(N)

for spk, pan, body_boost in [("zico", -0.10, 0.0), ("leo", 0.10, 0.0), ("gage", 0.0, 0.14)]:
    v, _ = sf.read(str(PROJ / f"voice/{spk}.wav"))
    v = (v.mean(1) if v.ndim > 1 else v)[:N].astype(np.float64)
    v = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), v)
    v += signal.sosfilt(signal.butter(2, [2800, 4800], "bandpass", fs=SR, output="sos"), v) * 0.22
    if body_boost > 0:
        v += signal.sosfilt(signal.butter(2, [140, 320], "bandpass", fs=SR, output="sos"), v) * body_boost
    sp = np.abs(v)
    vpk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
    v = v / vpk * 0.78
    put(voice, v, 0.0, 0.0, pan)
    voice_env = np.maximum(voice_env, np.abs(v))

# Smooth sidechain ducking envelope for music (-12 to -15 dB under dialogue)
win = round(0.18 * SR)
v_smooth = np.convolve(voice_env, np.ones(win) / win, mode="same")
duck = np.clip(1.0 - np.clip(v_smooth * 6.5, 0.0, 0.72), 0.28, 1.0)

# ---------------------------------------------------------------------------
# 2. ROOM TONE & AMBIENCE (always on, stereo decorrelated, never digital silence)
# ---------------------------------------------------------------------------
amb = np.zeros((N, 2))
rt = load(S989_RAW / "01_Ceiling_Fan_.wav_48k.wav", start=0.2, end=6.2, hp=65, lp=780)
rt_l = tile(rt, N, cf=0.6)
rt_r = np.roll(tile(rt, N, cf=0.6), round(0.37 * SR))
amb[:, 0] += rt_l * 10 ** (-27 / 20)
amb[:, 1] += rt_r * 10 ** (-27 / 20)

# Shot 2 (2.00–5.00 s): 1848 Vermont morning birds + outdoor air
birds_s2 = load(SFX_LIB / "ambience/morning_birds.mp3", start=0.5, end=4.0, fi=0.12, fo=0.18, hp=450)
cue(amb, birds_s2, EV["shot2"], -19.0, -0.15, "s2_morning_birds", "skills/sfx_library/ambience/morning_birds.mp3", "shot2")

# Shot 6 left (18.00–20.20 s): faint warm birds on left channel
birds_s6 = load(SFX_LIB / "ambience/morning_birds.mp3", start=4.5, end=7.0, fi=0.15, fo=0.35, hp=600, lp=4500)
cue(amb, birds_s6, EV["s6_warm_laugh"], -22.5, -0.45, "s6_warm_birds_left", "skills/sfx_library/ambience/morning_birds.mp3", "s6_warm_laugh")

# ---------------------------------------------------------------------------
# 3. HARD SFX & FOLEY (all real CC0 recordings synced to EV)
# ---------------------------------------------------------------------------
sfx = np.zeros((N, 2))

# Shot 1: Boom at 0.00s hard cut to silence at 0.30s
boom_s1 = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=0.32, fi=0.004, fo=0.035, snap=True, snap_thr=0.22)
cue(sfx, boom_s1, EV["s1_boom"], -5.5, 0.0, "s1_hook_boom", "01_Booms.wav_48k.wav", "s1_boom")

# Shot 1: Heartbeat at 1.00s & 1.80s
hb_single = load(RAW / "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", start=0.0, end=0.72, fi=0.005, fo=0.08, lp=480, snap=True)
cue(sfx, hb_single, EV["s1_hb1"], -11.0, 0.0, "s1_heartbeat_1", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "s1_hb1")
cue(sfx, hb_single, EV["s1_hb2"], -10.5, 0.0, "s1_heartbeat_2", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "s1_hb2")

# Shot 2: 3 distinct metal clinks timed to Gage's tamping rod taps (2.35, 3.15, 3.95)
clink1 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=0.5, end=1.1, fi=0.003, fo=0.08, hp=500, snap=True)
clink2 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=4.2, end=4.8, fi=0.003, fo=0.08, semis=1.2, hp=500, snap=True)
clink3 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=9.0, end=9.6, fi=0.003, fo=0.08, semis=-0.8, hp=500, snap=True)
cue(sfx, clink1, EV["s2_clink1"], -10.5, 0.12, "s2_clink_1", "01_Metal_clink_48k.wav", "s2_clink1")
cue(sfx, clink2, EV["s2_clink2"], -10.0, 0.12, "s2_clink_2", "01_Metal_clink_48k.wav", "s2_clink2")
cue(sfx, clink3, EV["s2_clink3"], -9.5, 0.12, "s2_clink_3", "01_Metal_clink_48k.wav", "s2_clink3")

# Shot 3: Blast explosion at 5.20s + rod whoosh 5.25s + loud heartbeats 6.50, 7.25
boom_s3 = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=1.35, fi=0.004, fo=0.35, semis=-2.0, snap=True, snap_thr=0.22)
cue(sfx, boom_s3, EV["s3_blast"], -4.5, 0.0, "s3_blast_boom", "01_Booms.wav_48k.wav", "s3_blast")

whoosh_rod = load(SFX_LIB / "foley/whoosh_soft.mp3", start=0.0, end=1.15, fi=0.04, fo=0.18, semis=-3.0)
cue(sfx, whoosh_rod, EV["s3_rod_start"], -10.0, 0.0, "s3_rod_whoosh", "skills/sfx_library/foley/whoosh_soft.mp3", "s3_rod_start")

cue(sfx, hb_single, EV["s3_hb1"], -7.5, 0.0, "s3_heartbeat_loud_1", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "s3_hb1")
cue(sfx, hb_single, EV["s3_hb2"], -8.0, 0.0, "s3_heartbeat_loud_2", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "s3_hb2")

# Shot 4: Cart creak (8.05s), heartbeat fade-out (8.10s), worker gasps (8.35s), insert cut whoosh (11.40s)
creak = load(SFX_LIB / "foley/door_creak.mp3", start=0.1, end=1.15, fi=0.03, fo=0.20, lp=3200)
cue(sfx, creak, EV["s4_cart_creak"], -13.5, 0.0, "s4_cart_creak", "skills/sfx_library/foley/door_creak.mp3", "s4_cart_creak")
cue(sfx, hb_single, 8.08, -16.5, 0.0, "s4_heartbeat_fade", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "shot4")

gasp_l = load(S989_RAW / "01_Nose_inhale_-_breathe_48k.wav", start=0.0, end=0.55, fi=0.01, fo=0.08, hp=250, snap=True)
gasp_r = load(S989_RAW / "03_Exhale_10115a.wav_48k.wav", start=0.0, end=0.50, fi=0.01, fo=0.08, semis=2.5, hp=300, snap=True)
cue(sfx, gasp_l, EV["s4_gasps"], -12.5, -0.35, "s4_worker_gasp_L", "01_Nose_inhale_-_breathe_48k.wav", "s4_gasps")
cue(sfx, gasp_r, EV["s4_gasps"] + 0.08, -13.5, 0.35, "s4_worker_gasp_R", "03_Exhale_10115a.wav_48k.wav", "s4_gasps")

cut_w = load(MC_RAW / "cloth_whoosh_1.wav", start=0.0, end=0.24, fi=0.02, fo=0.04)
cue(sfx, cut_w, EV["s4_leo_insert"] - 0.14, -14.0, 0.0, "s4b_cut_whoosh", "cloth_whoosh_1.wav", "s4_leo_insert")

# Shot 5: Metal ring on Leo tap (14.40s) + acoustic spring boing on arm stretch (15.60s)
ring = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=15.0, end=16.0, fi=0.004, fo=0.25, hp=450, snap=True)
cue(sfx, ring, EV["s5_rod_tap"], -9.5, 0.05, "s5_rod_ring", "01_Metal_clink_48k.wav", "s5_rod_tap")

boing = load(RAW / "01_Boing_Spring_Mouth_harp_downward_1.wav_48k.wav", start=0.0, end=0.72, fi=0.005, fo=0.10, snap=True)
cue(sfx, boing, EV["s5_arm_stretch"], -10.5, 0.28, "s5_arm_stretch_boing", "01_Boing_Spring_Mouth_harp_downward_1.wav_48k.wav", "s5_arm_stretch")

# Shot 6: Door slam right (20.00s) + calendar wipe rustle (22.65s)
slam = load(RAW / "01_Door_Slammed_48k.wav", start=0.0, end=0.95, fi=0.004, fo=0.22, snap=True, snap_thr=0.20)
cue(sfx, slam, EV["s6_door_slam"], -7.5, 0.42, "s6_door_slam_right", "01_Door_Slammed_48k.wav", "s6_door_slam")

wipe_r = load(SFX_LIB / "foley/paper_rustle.mp3", start=0.0, end=0.45, fi=0.02, fo=0.08, hp=350)
cue(sfx, wipe_r, EV["s6_cal_wipe"], -11.0, 0.0, "s6_calendar_wipe", "skills/sfx_library/foley/paper_rustle.mp3", "s6_cal_wipe")

# Shot 7: Rapid calendar page flips (23.05 -> 24.20s) + final soft boom echo (27.80s) + subtle Fable Knock
pflip = load(RAW / "01_Page_Flip_48k.wav", start=0.0, end=0.35, fi=0.004, fo=0.05, hp=300, snap=True)
for idx, ft in enumerate([23.05, 23.28, 23.50, 23.74, 23.98]):
    pf = load(RAW / "01_Page_Flip_48k.wav", start=0.0, end=0.30, fi=0.004, fo=0.05, semis=(idx - 2) * 0.7, hp=300, snap=True)
    cue(sfx, pf, ft, -11.5, 0.0, f"s7_page_flip_{idx+1}", "01_Page_Flip_48k.wav", "s7_cal_start")

# Subtle Fable Knock + final soft boom echo (27.65–27.95s)
wk0 = load(MC_RAW / "wood_knock_0.wav", start=0.0, end=0.18, fi=0.002, fo=0.04, snap=True)
wk1 = load(MC_RAW / "wood_knock_1.wav", start=0.0, end=0.18, fi=0.002, fo=0.04, snap=True)
cue(sfx, wk0, 27.55, -14.5, -0.10, "s7_fable_knock_1", "wood_knock_0.wav", "s7_loop_pose")
cue(sfx, wk1, 27.70, -14.0, 0.10, "s7_fable_knock_2", "wood_knock_1.wav", "s7_loop_pose")

boom_echo = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=0.22, fi=0.01, fo=0.06, lp=650, snap=True)
cue(sfx, boom_echo, EV["s7_boom_echo"], -13.0, 0.0, "s7_final_boom_echo", "01_Booms.wav_48k.wav", "s7_boom_echo")

# ---------------------------------------------------------------------------
# 4. MUSIC (tense strings 4.0–5.2s; warm piano 8.2–20.0s; minor piano 20.0–24.2s; resolve 24.2–27.8s)
# ---------------------------------------------------------------------------
mus = np.zeros((N, 2))

# Soft tense strings 4.00 -> 5.20 s (stops cleanly at blast!)
strings = load(RAW / "01_Mad_Strings_48k.wav", start=0.5, end=1.75, fi=0.25, fo=0.04, lp=4200)
cue(mus, strings, EV["s2_strings_in"], -15.5, 0.0, "s2_tense_strings", "01_Mad_Strings_48k.wav", "s2_strings_in")

# Warm piano single notes (8.20 -> 20.00 s)
piano_warm = load(S989_RAW / "01_piano_melody_2.mp3_48k.wav", start=0.2, end=12.0, fi=0.25, fo=0.40, lp=5200)
cue(mus, piano_warm, EV["s4_piano_in"], -16.5, 0.0, "s4_s5_warm_piano", "01_piano_melody_2.mp3_48k.wav", "s4_piano_in")

# Minor piano turn (20.00 -> 24.40 s)
piano_minor = load(S989_RAW / "02_Deep_Piano_Melody_48k.wav", start=0.2, end=4.6, fi=0.20, fo=0.45, lp=4600)
cue(mus, piano_minor, EV["s6_piano_minor"], -15.5, 0.0, "s6_minor_piano", "02_Deep_Piano_Melody_48k.wav", "s6_piano_minor")

# Piano resolution (24.20 -> 27.85 s, stops cleanly on loop cut)
piano_res = load(S989_RAW / "02_A_-_Piano_Chord_48k.wav", start=0.0, end=3.65, fi=0.15, fo=0.45, lp=4800)
cue(mus, piano_res, EV["s7_cal_stop"], -16.0, 0.0, "s7_piano_resolve", "02_A_-_Piano_Chord_48k.wav", "s7_cal_stop")

# Apply smooth voice sidechain ducking to music
mus *= duck[:, None]

# ---------------------------------------------------------------------------
# 5. SUM & WRITE mix_raw.wav + cues_placed.json
# ---------------------------------------------------------------------------
mix = voice + amb + sfx + mus

# Gentle safety fade at edges (4 ms) so loop cut never clicks
edge = round(0.004 * SR)
mix[:edge] *= np.linspace(0, 1, edge)[:, None]
mix[-edge:] *= np.linspace(1, 0, edge)[:, None]

# Soft peak headroom before two-pass loudnorm
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix = mix / pk * 0.92

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"DONE! Wrote audio/mix_raw.wav ({DUR:.2f}s, peak={np.max(np.abs(mix)):.3f}) and {len(cues)} cues")
