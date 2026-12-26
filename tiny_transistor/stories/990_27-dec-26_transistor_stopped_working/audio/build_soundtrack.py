#!/usr/bin/env python3
"""Build full soundtrack for 'The Transistor Who Stopped Working' (Story 990).

Layers:
  1. Stereo decorrelated Electronic City ambience (real space_hum + oscilloscope_buzz + room_tone)
  2. Subtle adaptive electronic underscore per script (playful -> tense -> investigative -> heroic ->
     HARD STOP before CPU's "billions" punchline -> light upbeat outro), auto-ducked under dialogue
  3. Real CC0 / CC BY / Mixkit SFX & Foley placed to exact ±1 frame timestamps from timeline.json
  4. Expressive Qwen3-TTS character voices (Narrator, T1, R1, C1, CPU) with gentle pan & clean vocal bus

Outputs:
  - audio/mix_full.wav    (48 kHz 24-bit stereo, ready for two-pass loudnorm to -14.0 LUFS)
  - audio/sfx_only.wav    (48 kHz 24-bit stereo, SFX + ambience stem)
  - audio/cues_placed.json (cue report for earshot & delivery)
"""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
STORIES = PROJ.parent
WS = PROJ.parents[2]

R991 = STORIES / "991_08-dec-26_t1_vs_capacitor/audio/raw"
R994 = STORIES / "994_04-dec-26_1947_origin/audio/raw"
R996 = STORIES / "996_01-dec-26_line_short/audio/raw"
REV = STORIES / "998_18-nov-26_v1/revision/audio/assets/sfx"
LIB = WS / "skills/sfx_library"

TL = json.loads((PROJ / "timeline.json").read_text())
EV = TL["events"]
SC = {s["scene"]: s for s in TL["scenes"]}
DLG = TL["dialogue"]

SR = 48000
DUR = TL["duration"] + 0.25
N = round(DUR * SR)


def read_any(path):
    """Read WAV or MP3 (via ffmpeg fallback for mp3) as mono float64 at 48 kHz."""
    p = Path(path)
    if p.suffix.lower() == ".mp3":
        tmp = ROOT / "raw" / (p.stem + "_48k.wav")
        if not tmp.exists():
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(p), "-ac", "1", "-ar", str(SR), str(tmp)],
                check=True,
            )
        p = tmp
    y, sr = sf.read(str(p), always_2d=False)
    if y.ndim > 1:
        y = y.mean(axis=1)
    y = y.astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    return y


def load(path, start=0.0, end=None, fi=0.008, fo=0.04, semis=0.0, hp=None, lp=None, snap=False):
    y = read_any(path)
    seg = y[round(start * SR): (len(y) if end is None else round(end * SR))].copy()
    if len(seg) < 16:
        return np.zeros(16)
    if semis:
        seg = signal.resample(seg, max(16, round(len(seg) / (2 ** (semis / 12)))))
    if hp and len(seg) > 64:
        seg = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), seg)
    if lp and len(seg) > 64:
        seg = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), seg)
    if snap and len(seg) > 480:
        hits = np.where(np.abs(seg) >= 0.15 * np.max(np.abs(seg)))[0]
        if len(hits):
            seg = seg[max(0, hits[0] - round(0.003 * SR)):]
    a, b = min(len(seg) // 2, round(fi * SR)), min(len(seg) // 2, round(fo * SR))
    if a > 1:
        seg[:a] *= np.linspace(0, 1, a)
    if b > 1:
        seg[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(seg))
    return seg / pk * (10 ** (-3 / 20)) if pk > 1e-9 else seg


def tile(seg, length, cf=0.4):
    out = np.zeros(length)
    c = min(len(seg) // 3, round(cf * SR))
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


def db(val):
    return 10.0 ** (val / 20.0)


def place(buf, seg, t_sec, gain_db, pan=0.0):
    i0 = round(t_sec * SR)
    if i0 >= N or i0 + len(seg) <= 0:
        return
    s0 = max(0, -i0)
    d0 = max(0, i0)
    n = min(len(seg) - s0, N - d0)
    if n <= 0:
        return
    g = db(gain_db)
    ang = (pan + 1.0) * np.pi / 4.0
    gl, gr = np.cos(ang) * g, np.sin(ang) * g
    buf[d0:d0 + n, 0] += seg[s0:s0 + n] * gl
    buf[d0:d0 + n, 1] += seg[s0:s0 + n] * gr


def build_music_bed(voice_env):
    """Subtle, warm electronic underscore matching each scene's mood; hard silence before CPU's punchline."""
    t = np.arange(N) / SR
    L = np.zeros(N)
    R = np.zeros(N)

    # Smooth scene mood envelopes
    def env_seg(t0, t1, fi=1.2, fo=1.2):
        e = np.ones(N)
        e *= np.clip((t - t0) / max(0.05, fi), 0, 1)
        e *= np.clip((t1 - t) / max(0.05, fo), 0, 1)
        return e

    # Soft filtered harmonic pad helper
    def pad_chord(freqs, amp, env, detune=0.4):
        sL = np.zeros(N)
        sR = np.zeros(N)
        for f in freqs:
            sL += np.sin(2 * np.pi * f * t) + 0.28 * np.sin(2 * np.pi * (f * 2) * t)
            sR += np.sin(2 * np.pi * (f + detune) * t) + 0.28 * np.sin(2 * np.pi * (f * 2 - detune) * t)
        sL /= len(freqs)
        sR /= len(freqs)
        return sL * amp * env, sR * amp * env

    # Scene 1: Playful futuristic C-maj9 ambient pad + gentle pulse
    e1 = env_seg(0.0, SC[2]["t0"] + 0.5, fi=0.8, fo=1.0)
    pL, pR = pad_chord([130.81, 196.00, 246.94, 293.66], 0.10, e1)
    pulse1 = (0.5 + 0.5 * np.sin(2 * np.pi * 2.0 * t)) * 0.045 * np.sin(2 * np.pi * 392.0 * t) * e1
    L += pL + pulse1
    R += pR + pulse1 * 0.9

    # Scenes 2-3: Suspenseful dark D-minor drone
    e23 = env_seg(EV["s2_red_alarm"], SC[4]["t0"] + 0.4, fi=0.6, fo=1.0)
    pL, pR = pad_chord([73.42, 110.0, 174.61], 0.11, e23, detune=0.7)
    L += pL
    R += pR

    # Scenes 4-5: Light curious investigative pulse (A-min7)
    e45 = env_seg(SC[4]["t0"], SC[6]["t0"], fi=0.8, fo=0.8)
    pL, pR = pad_chord([110.0, 164.81, 220.0, 261.63], 0.085, e45, detune=0.35)
    L += pL
    R += pR

    # Scene 6: Rising heroic anticipation swell -> peak at mega pulse
    e6 = env_seg(SC[6]["t0"], EV["s6_mega_pulse"] + 0.8, fi=0.7, fo=0.6)
    ramp6 = np.clip((t - SC[6]["t0"]) / max(1.0, EV["s6_mega_pulse"] - SC[6]["t0"]), 0, 1)
    pL, pR = pad_chord([146.83, 220.0, 293.66, 369.99], 0.10 * (0.6 + 0.7 * ramp6), e6, detune=0.5)
    L += pL
    R += pR

    # Scene 7 -> Scene 8 up to HARD MUSIC STOP before CPU's "billions" punchline!
    e78 = env_seg(SC[7]["t0"] - 0.2, EV["s8_music_stop"], fi=0.5, fo=0.12)
    pL, pR = pad_chord([130.81, 196.0, 261.63, 329.63, 392.0], 0.11, e78, detune=0.4)
    L += pL
    R += pR

    # Light upbeat comedic outro after "Well... I'm still important."
    e_end = env_seg(EV["s8_zoom_out"] + 0.1, DUR, fi=0.4, fo=0.8)
    pL, pR = pad_chord([130.81, 196.0, 261.63, 329.63], 0.09, e_end, detune=0.35)
    L += pL
    R += pR

    # Warm low-pass so music never competes with voice intelligibility or sounds harsh
    sos_lp = signal.butter(2, 1200, "lowpass", fs=SR, output="sos")
    L = signal.sosfilt(sos_lp, L)
    R = signal.sosfilt(sos_lp, R)

    # Auto-duck 7 dB whenever a character speaks
    duck = 1.0 - 0.55 * voice_env
    music = np.stack([L * duck, R * duck], axis=1) * db(-17.5)
    return music


def main():
    sfx_buf = np.zeros((N, 2), dtype=np.float64)
    vox_buf = np.zeros((N, 2), dtype=np.float64)
    cues_placed = []

    # 1. Real Ambience Bed (stereo decorrelated space hum + oscilloscope hum + room tone)
    hum_l = tile(load(R994 / "space_hum_0.wav", 0.2, 8.0, fi=0.4, fo=0.4, hp=45, lp=700), N)
    hum_r = tile(load(R994 / "space_hum_1.wav", 0.5, 8.3, fi=0.4, fo=0.4, hp=45, lp=700), N)
    room_l = tile(load(R996 / "room_tone_0.wav", 0.2, 6.0, fi=0.3, fo=0.3, hp=80, lp=3000), N)
    room_r = tile(load(R996 / "room_tone_1.wav", 0.4, 6.2, fi=0.3, fo=0.3, hp=80, lp=3000), N)
    # Dip ambience slightly during the comedic silence before CPU's punchline
    t_arr = np.arange(N) / SR
    hush = 1.0 - 0.65 * (
        np.clip((t_arr - EV["s8_music_stop"]) / 0.15, 0, 1)
        * np.clip((EV["s8_cpu_punchline"] + 0.1 - t_arr) / 0.15, 0, 1)
    )
    sfx_buf[:, 0] += (hum_l * db(-24.0) + room_l * db(-27.0)) * hush
    sfx_buf[:, 1] += (hum_r * db(-24.0) + room_r * db(-27.0)) * hush

    # 2. Load real SFX clips
    CLIPS = {
        "whoosh_dive":   lambda: load(REV / "mk-1489_air-woosh.wav", 0.0, 1.0, lp=3800),
        "whoosh_fast":   lambda: load(REV / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.7, lp=4200),
        "switch_on":     lambda: load(REV / "mk-1131_mechanical-tool-click.wav", 0.0, 0.45, snap=True),
        "switch_fail":   lambda: load(R994 / "switch_click_0.wav", 11.60, 11.84, fi=0.002, fo=0.02, semis=-3),
        "switch_lock":   lambda: load(REV / "mk-2858_gear-metallic-lock-sound.wav", 0.0, 0.55, snap=True),
        "chime_soft":    lambda: load(LIB / "ui/soft_chime.mp3", 0.0, 0.9, fi=0.005, fo=0.12),
        "chime_high":    lambda: load(LIB / "ui/soft_chime.mp3", 0.0, 0.8, fi=0.005, fo=0.10, semis=4),
        "ui_click":      lambda: load(LIB / "ui/phone_click.mp3", 0.0, 0.25, snap=True),
        "alarm_buzz":    lambda: load(LIB / "ui/phone_buzz.mp3", 0.0, 0.85, fi=0.02, fo=0.12, semis=-4),
        "glitch_static": lambda: load(R994 / "radio_static_0.wav", 0.2, 1.3, fi=0.02, fo=0.12, hp=300, lp=4800),
        "zap_small":     lambda: load(R991 / "05_Electric_zap.wav_48k.wav", 0.0, 0.55, fi=0.005, fo=0.08),
        "zap_big":       lambda: load(R991 / "03_Electrical_Shock__Zap_.wav_48k.wav", 0.0, 1.1, fi=0.01, fo=0.15),
        "discharge":     lambda: load(R991 / "02_lightning_strike.wav_48k.wav", 0.0, 1.4, fi=0.04, fo=0.25, lp=5500),
        "mega_impact":   lambda: load(R991 / "01_Huge_Explosion_-_Thunder_-_Exploding_48k.wav", 0.0, 1.8, fi=0.01, fo=0.45, lp=4200),
        "steps_rush":    lambda: load(R996 / "footsteps_tiles_0.wav", 0.1, 1.1, fi=0.02, fo=0.12, hp=180, lp=3200),
        "scanner":       lambda: load(R994 / "oscilloscope_buzz_0.wav", 0.0, 1.3, fi=0.08, fo=0.18, semis=5, hp=250, lp=3600),
        "laugh_c1":      lambda: load(REV / "mk-2885_funny-giggling.wav", 0.0, 1.3, fi=0.03, fo=0.15),
        "comic_hit":     lambda: load(REV / "mk-2895_metallic-boing-hit.wav", 0.0, 0.65, snap=True),
        "gasp":          lambda: load(R994 / "gasp_shock_0.wav", 0.0, 0.7, fi=0.02, fo=0.1),
    }
    cache = {k: fn() for k, fn in CLIPS.items()}

    def add_sfx(name, t_sec, gain_db, pan=0.0, label=None):
        place(sfx_buf, cache[name], t_sec, gain_db, pan)
        cues_placed.append({"t": round(float(t_sec), 3), "clip": name, "label": label or name, "gain_db": gain_db, "pan": pan})

    # 3. Cue sheet synced strictly to timeline.json events
    # Scene 1
    add_sfx("whoosh_dive", 0.15, -13.0, 0.0, "chip_dive_whoosh")
    add_sfx("chime_soft", 1.10, -16.0, -0.2, "city_pulse_1")
    add_sfx("ui_click", 2.40, -17.0, 0.25, "city_pulse_2")
    add_sfx("switch_on", EV["s1_t1_switch_on"], -8.5, 0.0, "s1_t1_switch_on")
    add_sfx("chime_high", EV["s1_t1_switch_on"] + 0.06, -12.0, 0.1, "s1_signal_sent")

    # Scene 2
    add_sfx("switch_fail", EV["s2_sig1_fail"], -12.0, 0.0, "s2_sig1_fail")
    add_sfx("switch_fail", EV["s2_sig2_fail"], -9.5, 0.0, "s2_sig2_fail")
    add_sfx("alarm_buzz", EV["s2_red_alarm"], -11.0, 0.0, "s2_red_alarm")
    add_sfx("zap_small", EV["s2_lights_out"], -12.0, -0.25, "s2_lights_out")

    # Scene 3
    add_sfx("glitch_static", EV["s3_cpu_glitch"], -10.5, 0.0, "s3_cpu_glitch")
    add_sfx("alarm_buzz", EV["s3_cpu_glitch"] + 0.45, -13.0, 0.15, "s3_alarm")
    add_sfx("zap_small", EV["s3_cpu_freeze"], -11.5, 0.0, "s3_cpu_freeze")
    add_sfx("steps_rush", EV["s3_c1_rush"], -12.0, -0.35, "s3_c1_rush")

    # Scene 4
    add_sfx("steps_rush", EV["s4_r1_arrive"], -14.5, 0.35, "s4_r1_arrive")
    add_sfx("scanner", EV["s4_scan_start"], -14.0, 0.15, "s4_r1_scanner")
    add_sfx("chime_soft", EV["s4_low_volt_reveal"], -11.5, -0.2, "s4_low_volt_reveal")

    # Scene 5
    add_sfx("whoosh_fast", EV["s5_mosfet_cut"], -13.5, 0.0, "s5_mosfet_cut")
    add_sfx("ui_click", EV["s5_split_demo"], -12.5, 0.0, "s5_split_demo")
    add_sfx("chime_high", EV["s5_split_demo"] + 0.35, -15.0, 0.25, "s5_on_demo")
    add_sfx("whoosh_fast", EV["s5_return_chars"], -14.0, 0.0, "s5_return_chars")

    # Scene 6
    add_sfx("discharge", EV["s6_c1_discharge"], -10.0, -0.35, "s6_c1_discharge")
    add_sfx("chime_soft", EV["s6_signal_recover"], -12.5, -0.15, "s6_signal_recover")
    add_sfx("whoosh_fast", EV["s6_signal_travel"], -13.0, -0.2, "s6_signal_travel")
    add_sfx("switch_lock", EV["s6_t1_ignite"], -7.5, 0.0, "s6_t1_ignite")
    add_sfx("zap_big", EV["s6_mega_pulse"], -8.5, 0.0, "s6_mega_zap")
    add_sfx("mega_impact", EV["s6_mega_pulse"] + 0.04, -10.5, 0.0, "s6_mega_impact")

    # Scene 7
    add_sfx("whoosh_dive", EV["s7_city_wave"], -11.5, 0.0, "s7_city_wave")
    add_sfx("chime_high", EV["s7_cpu_normal"], -11.0, 0.0, "s7_cpu_normal")
    add_sfx("ui_click", EV["s7_c1_clap"], -15.0, -0.25, "s7_c1_clap_1")
    add_sfx("ui_click", EV["s7_c1_clap"] + 0.22, -15.0, -0.25, "s7_c1_clap_2")

    # Scene 8
    add_sfx("comic_hit", EV["s8_comedic_impact"], -9.5, 0.0, "s8_comedic_impact")
    add_sfx("laugh_c1", EV["s8_c1_laugh"], -11.0, -0.30, "s8_c1_laugh")
    add_sfx("whoosh_dive", EV["s8_zoom_out"], -13.0, 0.0, "s8_zoom_out")

    # 4. Place all Qwen3-TTS dialogue tracks + build voice ducking envelope
    voice_env = np.zeros(N, dtype=np.float64)
    pan_map = {"narrator": 0.0, "t1": 0.0, "c1": -0.22, "r1": 0.22, "cpu": 0.0}
    gain_map = {"narrator": -2.5, "t1": -2.0, "c1": -2.2, "r1": -2.0, "cpu": -2.4}

    for d in DLG:
        wav_path = PROJ / "voice" / "lines" / f"{d['id']}.wav"
        y = read_any(wav_path)
        place(vox_buf, y, d["t0"], gain_map[d["speaker"]], pan_map[d["speaker"]])
        i0 = max(0, round((d["t0"] - 0.12) * SR))
        i1 = min(N, round((d["t1"] + 0.18) * SR))
        voice_env[i0:i1] = 1.0

    # Smooth voice ducking envelope (~150 ms)
    win = round(0.15 * SR)
    voice_env = np.convolve(voice_env, np.ones(win) / win, mode="same")

    # 5. Build adaptive music bed and sum cleanly
    music_buf = build_music_bed(voice_env)
    mix = sfx_buf + music_buf + vox_buf

    # Soft safety ceiling before loudnorm (prevent any digital clipping in raw WAV)
    pk = np.max(np.abs(mix))
    if pk > 0.92:
        mix *= 0.92 / pk
    pk_sfx = np.max(np.abs(sfx_buf))
    if pk_sfx > 0.92:
        sfx_buf *= 0.92 / pk_sfx

    sf.write(str(ROOT / "mix_full.wav"), mix, SR, subtype="PCM_24")
    sf.write(str(ROOT / "sfx_only.wav"), sfx_buf, SR, subtype="PCM_24")
    cues_placed.sort(key=lambda x: x["t"])
    (ROOT / "cues_placed.json").write_text(json.dumps(cues_placed, indent=2))
    print(f"Wrote audio/mix_full.wav ({DUR:.2f}s), audio/sfx_only.wav, and {len(cues_placed)} SFX cues.")


if __name__ == "__main__":
    main()
