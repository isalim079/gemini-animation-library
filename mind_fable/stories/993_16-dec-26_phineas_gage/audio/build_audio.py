#!/usr/bin/env python3
"""Real-SFX + stereo warm/minor piano soundtrack for 993_16-dec-26_phineas_gage (30.00 s).

Uses ONLY real CC0 recordings (Openverse Freesound + studio SFX library + archive raw WAVs).
Every cue timestamp comes from ../timeline.json EV.
Includes tasteful stereo decorrelation on music & ambience for wide, natural launch-grade imaging.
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
        return sf.read(str(p), always_2d=False)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=True) as tf:
        subprocess.run(
            ["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-i", str(p), "-ar", str(SR), "-ac", "1", tf.name],
            check=True,
        )
        return sf.read(tf.name, always_2d=False)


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


def put_stereo_wide(buf, x, at, gain_db, delay_ms=14.0):
    """Natural Haas stereo spread for music & ambience (no phase cancellation)."""
    d = round(delay_ms * SR / 1000.0)
    put(buf, x, at, gain_db, pan=-0.38)
    put(buf, np.pad(x, (d, 0))[:len(x)], at, gain_db, pan=0.38)
    return len(x)


cues = []


def cue(buf, x, at, gain, pan, label, src, on=None, wide=False):
    n = put_stereo_wide(buf, x, at, gain) if wide else put(buf, x, at, gain, pan)
    cues.append({
        "t": round(at, 3),
        "end": round(at + n / SR, 3),
        "label": label,
        "gain_db": gain,
        "pan": pan,
        "source": src,
        **({"on": on} if on else {}),
    })


# 1. VOICE STEMS (1.7B-VoiceDesign instruct takes)
voice = np.zeros((N, 2))
voice_env = np.zeros(N)

for spk, pan, body_boost in [("zico", -0.14, 0.0), ("leo", 0.14, 0.0), ("gage", 0.0, 0.14)]:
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

win = round(0.18 * SR)
v_smooth = np.convolve(voice_env, np.ones(win) / win, mode="same")
duck = np.clip(1.0 - np.clip(v_smooth * 6.5, 0.0, 0.72), 0.28, 1.0)

# 2. ROOM TONE & STEREO AMBIENCE
amb = np.zeros((N, 2))
rt = load(S989_RAW / "01_Ceiling_Fan_.wav_48k.wav", start=0.2, end=6.2, hp=65, lp=780)
amb[:, 0] += tile(rt, N, cf=0.6) * 10 ** (-26 / 20)
amb[:, 1] += np.roll(tile(rt, N, cf=0.6), round(0.41 * SR)) * 10 ** (-26 / 20)

birds_b2 = load(SFX_LIB / "ambience/morning_birds.mp3", start=0.5, end=4.0, fi=0.12, fo=0.18, hp=450)
cue(amb, birds_b2, EV["b2"], -18.5, 0.0, "b2_morning_birds", "morning_birds.mp3", "b2", wide=True)

birds_b6 = load(SFX_LIB / "ambience/morning_birds.mp3", start=4.5, end=7.0, fi=0.15, fo=0.35, hp=600, lp=4500)
cue(amb, birds_b6, EV["b6_laugh_left"], -20.5, -0.58, "b6_warm_birds_left", "morning_birds.mp3", "b6_laugh_left")

# 3. HARD SFX & FOLEY (real CC0 recordings synced to EV)
sfx = np.zeros((N, 2))

# B1 Hook: Boom cut to silence + heartbeat
boom_b1 = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=0.32, fi=0.004, fo=0.035, snap=True, snap_thr=0.22)
cue(sfx, boom_b1, EV["b1_boom"], -5.5, 0.0, "b1_hook_boom", "01_Booms.wav_48k.wav", "b1_boom")

hb = load(RAW / "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", start=0.0, end=0.72, fi=0.005, fo=0.08, lp=480, snap=True)
cue(sfx, hb, EV["b1_hb1"], -11.0, 0.0, "b1_heartbeat_1", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "b1_hb1")
cue(sfx, hb, EV["b1_hb2"], -10.5, 0.0, "b1_heartbeat_2", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "b1_hb2")

# B2 1848: 3 distinct metal clinks on Gage strikes (3.1, 4.1, 5.1s)
c1 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=0.5, end=1.1, fi=0.003, fo=0.08, hp=500, snap=True)
c2 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=4.2, end=4.8, fi=0.003, fo=0.08, semis=1.2, hp=500, snap=True)
c3 = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=9.0, end=9.6, fi=0.003, fo=0.08, semis=-0.8, hp=500, snap=True)
cue(sfx, c1, EV["b2_clink1"], -10.0, 0.15, "b2_clink_1", "01_Metal_clink_48k.wav", "b2_clink1")
cue(sfx, c2, EV["b2_clink2"], -9.8, 0.15, "b2_clink_2", "01_Metal_clink_48k.wav", "b2_clink2")
cue(sfx, c3, EV["b2_clink3"], -9.2, 0.15, "b2_clink_3", "01_Metal_clink_48k.wav", "b2_clink3")

# B3 Blast: explosion 6.20s, rod whoosh 6.32s, loud heartbeat 7.70 & 8.15s -> designed silence 8.50-9.50s
boom_b3 = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=1.35, fi=0.004, fo=0.35, semis=-2.0, snap=True, snap_thr=0.22)
cue(sfx, boom_b3, EV["b3_blast"], -4.5, 0.0, "b3_blast_boom", "01_Booms.wav_48k.wav", "b3_blast")

whoosh_rod = load(SFX_LIB / "foley/whoosh_soft.mp3", start=0.0, end=1.30, fi=0.04, fo=0.18, semis=-3.0)
cue(sfx, whoosh_rod, EV["b3_rod_start"], -9.5, 0.0, "b3_rod_whoosh", "whoosh_soft.mp3", "b3_rod_start", wide=True)

cue(sfx, hb, EV["b3_hb1"], -7.5, 0.0, "b3_heartbeat_loud_1", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "b3_hb1")
cue(sfx, hb, EV["b3_hb2"], -8.0, 0.0, "b3_heartbeat_loud_2", "01_Four_Heartbeats_HQ_BeatSmith.wav_48k.wav", "b3_hb2")

# B4 He Talks: cart creak 9.55s, worker gasps 10.05s, Leo CU cut whoosh 13.48s
creak = load(SFX_LIB / "foley/door_creak.mp3", start=0.1, end=1.15, fi=0.03, fo=0.20, lp=3200)
cue(sfx, creak, EV["b4_cart_in"] + 0.05, -13.0, 0.25, "b4_cart_creak", "door_creak.mp3", "b4_cart_in")

gasp_l = load(S989_RAW / "01_Nose_inhale_-_breathe_48k.wav", start=0.0, end=0.55, fi=0.01, fo=0.08, hp=250, snap=True)
gasp_r = load(S989_RAW / "03_Exhale_10115a.wav_48k.wav", start=0.0, end=0.50, fi=0.01, fo=0.08, semis=2.5, hp=300, snap=True)
cue(sfx, gasp_l, EV["b4_gasps"], -12.0, -0.45, "b4_worker_gasp_L", "01_Nose_inhale_-_breathe_48k.wav", "b4_gasps")
cue(sfx, gasp_r, EV["b4_gasps"] + 0.08, -13.0, 0.45, "b4_worker_gasp_R", "03_Exhale_10115a.wav_48k.wav", "b4_gasps")

cut_w = load(MC_RAW / "cloth_whoosh_1.wav", start=0.0, end=0.24, fi=0.02, fo=0.04)
cue(sfx, cut_w, EV["b4_leo_cu"] - 0.14, -13.5, 0.0, "b4b_cut_whoosh", "cloth_whoosh_1.wav", "b4_leo_cu")

# B5 Size: rod drop metal clang (15.32s) + acoustic boing (17.25s)
clang = load(RAW / "01_Metal_clink_sqeak_rub_Mechanism_Pump_Saw_chop_48k.wav", start=15.0, end=16.0, fi=0.004, fo=0.25, hp=350, snap=True)
cue(sfx, clang, EV["b5_rod_land"], -8.0, 0.0, "b5_rod_drop_clang", "01_Metal_clink_48k.wav", "b5_rod_land")

boing = load(RAW / "01_Boing_Spring_Mouth_harp_downward_1.wav_48k.wav", start=0.0, end=0.72, fi=0.005, fo=0.10, snap=True)
cue(sfx, boing, EV["b5_arm_stretch"], -10.0, 0.35, "b5_arm_stretch_boing", "01_Boing_Spring_Mouth_harp_downward_1.wav_48k.wav", "b5_arm_stretch")

# B6 Change (20.0–23.5s): door slam right (21.00s) + calendar wipe rustle (23.15s)
slam = load(RAW / "01_Door_Slammed_48k.wav", start=0.0, end=0.95, fi=0.004, fo=0.22, snap=True, snap_thr=0.20)
cue(sfx, slam, EV["b6_door_slam"], -7.5, 0.55, "b6_door_slam_right", "01_Door_Slammed_48k.wav", "b6_door_slam")

wipe_r = load(SFX_LIB / "foley/paper_rustle.mp3", start=0.0, end=0.45, fi=0.02, fo=0.08, hp=350)
cue(sfx, wipe_r, EV["b6_cal_wipe"], -11.0, 0.0, "b6_calendar_wipe", "paper_rustle.mp3", "b6_cal_wipe", wide=True)

# B7 Payoff Loop (23.5–30.0s): rapid page flips (23.55 -> 24.85s) + Fable Knock + final boom echo (29.78s)
for idx, ft in enumerate([23.55, 23.80, 24.06, 24.34, 24.62]):
    pf = load(RAW / "01_Page_Flip_48k.wav", start=0.0, end=0.30, fi=0.004, fo=0.05, semis=(idx - 2) * 0.7, hp=300, snap=True)
    cue(sfx, pf, ft, -11.0, (idx - 2) * 0.12, f"b7_page_flip_{idx+1}", "01_Page_Flip_48k.wav", "b7_cal_start")

wk0 = load(MC_RAW / "wood_knock_0.wav", start=0.0, end=0.18, fi=0.002, fo=0.04, snap=True)
wk1 = load(MC_RAW / "wood_knock_1.wav", start=0.0, end=0.18, fi=0.002, fo=0.04, snap=True)
cue(sfx, wk0, 29.50, -14.0, -0.22, "b7_fable_knock_1", "wood_knock_0.wav", "b7_loop_pose")
cue(sfx, wk1, 29.66, -13.5, 0.22, "b7_fable_knock_2", "wood_knock_1.wav", "b7_loop_pose")

boom_echo = load(RAW / "01_Booms.wav_48k.wav", start=0.0, end=0.22, fi=0.01, fo=0.06, lp=650, snap=True)
cue(sfx, boom_echo, EV["b7_boom_echo"], -13.0, 0.0, "b7_final_boom_echo", "01_Booms.wav_48k.wav", "b7_boom_echo")

# 4. STEREO MUSIC (strings 4.8-6.2s; warm piano 9.8-22.0s; minor 22.0-26.2s; resolve 26.2-29.8s)
mus = np.zeros((N, 2))

strings = load(RAW / "01_Mad_Strings_48k.wav", start=0.5, end=1.92, fi=0.25, fo=0.04, lp=4200)
cue(mus, strings, EV["b2_strings_in"], -15.5, 0.0, "b2_tense_strings", "01_Mad_Strings_48k.wav", "b2_strings_in", wide=True)

# Warm piano single notes (9.80 -> 21.00 s)
piano_warm = load(S989_RAW / "01_piano_melody_2.mp3_48k.wav", start=0.2, end=11.4, fi=0.25, fo=0.40, lp=5200)
cue(mus, piano_warm, EV["b4_piano_in"], -16.0, 0.0, "b4_b5_warm_piano", "01_piano_melody_2.mp3_48k.wav", "b4_piano_in", wide=True)

# Minor piano turn (21.00 -> 24.90 s)
piano_minor = load(S989_RAW / "02_Deep_Piano_Melody_48k.wav", start=0.2, end=4.1, fi=0.20, fo=0.45, lp=4600)
cue(mus, piano_minor, EV["b6_piano_minor"], -15.0, 0.0, "b6_minor_piano", "02_Deep_Piano_Melody_48k.wav", "b6_piano_minor", wide=True)

# Piano resolution (24.90 -> 29.85 s, stops cleanly on loop cut)
piano_res = load(S989_RAW / "02_A_-_Piano_Chord_48k.wav", start=0.0, end=4.95, fi=0.15, fo=0.45, lp=4800)
cue(mus, piano_res, EV["b7_cal_stop"], -15.5, 0.0, "b7_piano_resolve", "02_A_-_Piano_Chord_48k.wav", "b7_cal_stop", wide=True)

mus *= duck[:, None]

# 5. SUM & WRITE mix_raw.wav + cues_placed.json
mix = voice + amb + sfx + mus
edge = round(0.004 * SR)
mix[:edge] *= np.linspace(0, 1, edge)[:, None]
mix[-edge:] *= np.linspace(1, 0, edge)[:, None]

pk = np.max(np.abs(mix))
if pk > 0.92:
    mix = mix / pk * 0.92

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
print(f"DONE! Wrote audio/mix_raw.wav ({DUR:.2f}s, peak={np.max(np.abs(mix)):.3f}) and {len(cues)} cues")
