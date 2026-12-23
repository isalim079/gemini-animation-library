#!/usr/bin/env python3
"""Soundtrack for 984_23-dec-26_five_brain_tests ("5 Brain Tests You Can Do Right Now").

Single source of truth: ../timeline.json
- Voices: Zico (pan -0.18) + Leo (pan +0.18), 80 Hz HPF + 3-5 kHz presence
- S05 HONEST PHONEMIC RESTORATION: Leo's "ba" syllable in L26 is completely zeroed out (0% speech)
  and replaced by a clean 1000 Hz tone beep, then that exact isolated beep is replayed twice alone.
- Room tone: decorrelated L/R real room tone (-22 dB, always on, never digital silence)
- Real CC0/CC-BY Foley & Event SFX synced to timeline.json
- "Wood, Breath & Felt" music bed (kalimba + upright bass pizz), ducked under dialogue,
  completely silent during Troxler stare, Beep Speech, Spiral stare, and designed silences.
- Fable Knock sonic logo at ending (2 wood knocks + kalimba A4 -> F#5).
"""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
sys.path.insert(0, str(WS / "skills/lemo-opuscar"))
from core.audio import pluck as P  # noqa: E402

MF995 = WS / "mind_fable/stories/995_09-dec-26_ebbinghaus/audio/raw"
MF996 = WS / "mind_fable/stories/996_07-dec-26_mcgurk/audio/raw"
TT994 = WS / "tiny_transistor/stories/994_04-dec-26_1947_origin/audio/raw"
TT995 = WS / "tiny_transistor/stories/995_03-dec-26_vacuum_tube_short/audio/raw"
TT996 = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"

TL = json.loads((PROJ / "timeline.json").read_text(encoding="utf-8"))
EV = TL["events"]
SC = TL["scenes"]
SR = 48000
DUR = TL["duration"]
N = round(DUR * SR)


def load(path, start=0.0, end=None, fi=0.005, fo=0.03, semis=0.0, hp=None, lp=None, snap=False):
    y, sr = sf.read(str(path), always_2d=False)
    y = (y.mean(axis=1) if y.ndim > 1 else y).astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    s = y[round(start * SR) : (len(y) if end is None else round(end * SR))].copy()
    if semis:
        s = signal.resample(s, max(16, round(len(s) / 2 ** (semis / 12))))
    if hp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, hp, "highpass", fs=SR, output="sos"), s)
    if lp and len(s) > 64:
        s = signal.sosfilt(signal.butter(2, lp, "lowpass", fs=SR, output="sos"), s)
    if snap and len(s) > 480:
        h = np.where(np.abs(s) >= 0.15 * np.max(np.abs(s)))[0]
        if len(h):
            s = s[max(0, h[0] - round(0.003 * SR)) :]
    a, b = min(len(s) // 2, round(fi * SR)), min(len(s) // 2, round(fo * SR))
    if a > 1:
        s[:a] *= np.linspace(0, 1, a)
    if b > 1:
        s[-b:] *= np.linspace(1, 0, b)
    pk = np.max(np.abs(s))
    return s / pk * 10 ** (-3 / 20) if pk > 1e-9 else s


def tile(seg, length, cf=0.4):
    out = np.zeros(length)
    c = round(cf * SR)
    step = max(1, len(seg) - c)
    pos = 0
    while pos < length:
        n = min(len(seg), length - pos)
        w = np.ones(n)
        if pos > 0:
            w[: min(c, n)] = np.linspace(0, 1, min(c, n))
        if n == len(seg) and pos + n < length:
            w[-c:] = np.linspace(1, 0, c)
        out[pos : pos + n] += seg[:n] * w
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
    buf[s : s + n, 0] += x[:n] * g * np.sqrt((1 - p) / 2) * np.sqrt(2)
    buf[s : s + n, 1] += x[:n] * g * np.sqrt((1 + p) / 2) * np.sqrt(2)
    return n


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


def make_beep(dur_s=0.145, freq=1000.0):
    n = round(dur_s * SR)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * freq * t)
    ramp = round(0.006 * SR)
    tone[:ramp] *= np.linspace(0, 1, ramp)
    tone[-ramp:] *= np.linspace(1, 0, ramp)
    return tone * 0.65


# 1. Voice Stem (Zico -0.18, Leo +0.18)
def prep_voice(wav_path):
    v, _ = sf.read(str(wav_path))
    if v.ndim > 1:
        v = v.mean(axis=1)
    v = v[:N].astype(np.float64)
    v = signal.sosfilt(signal.butter(2, 80, "highpass", fs=SR, output="sos"), v)
    v += signal.sosfilt(signal.butter(2, [3000, 5000], "bandpass", fs=SR, output="sos"), v) * 0.22
    sp = np.abs(v)
    pk = np.percentile(sp[sp > 1e-4], 99) if np.any(sp > 1e-4) else 1.0
    return v / pk * 0.74


zico_v = prep_voice(PROJ / "voice/zico.wav")
leo_v = prep_voice(PROJ / "voice/leo.wav")

# S05 HONEST BEEP SPLICE: completely zero out Leo's "ba" phoneme in L26 (145 ms)
beep_t0 = EV["s05_beep_abs1"]
b0 = round(beep_t0 * SR)
b_len = round(0.145 * SR)
b1 = min(N, b0 + b_len)
fade = round(0.006 * SR)
if b1 > b0 + 2 * fade:
    leo_v[b0 : b0 + fade] *= np.linspace(1, 0, fade)
    leo_v[b0 + fade : b1 - fade] = 0.0
    leo_v[b1 - fade : b1] *= np.linspace(0, 1, fade)

voice = np.zeros((N, 2))
put(voice, zico_v, 0, 0, -0.18)
put(voice, leo_v, 0, 0, 0.18)

# 2. Room Tone Bed (decorrelated L/R — always on, never digital silence)
amb = np.zeros((N, 2))
rl = tile(load(TT996 / "room_tone_1.wav", 1.5, 11.5, hp=55, lp=8500), N)
rr = tile(load(TT996 / "room_tone_1.wav", 13.5, 23.5, hp=55, lp=8500), N)
amb[:, 0] += rl * 10 ** (-22 / 20)
amb[:, 1] += rr * 10 ** (-22 / 20)
cues.append({"t": 0.0, "end": DUR, "label": "study_room_tone", "gain_db": -22, "pan": 0.0, "source": "room_tone_1.wav"})

# 3. Real Recorded Foley & Event SFX
sfx = np.zeros((N, 2))
paper_flip = load(TT994 / "paper_flip_0.wav", 0.85, 1.25, snap=True, hp=220)
whoosh_0 = load(MF996 / "cloth_whoosh_0.wav", 0.05, 0.38, fo=0.10, hp=180)
whoosh_2 = load(MF996 / "cloth_whoosh_2.wav", 0.05, 0.38, fo=0.10, hp=180)
ding_0 = load(TT995 / "idea_ding_0.wav", 0.0, 0.38, snap=True, lp=5200)
ding_1 = load(TT995 / "idea_ding_1.wav", 0.10, 0.65, snap=True, lp=5500)
click_0 = load(TT994 / "switch_click_0.wav", 9.39, 9.54, snap=True, fi=0.002, fo=0.02)
wood_0 = load(MF996 / "wood_knock_0.wav", 0.14, 0.32, snap=True, hp=220)
wood_1 = load(MF996 / "wood_knock_1.wav", 0.0, 0.30, snap=True, semis=-4, lp=1800)
gasp_0 = load(TT994 / "gasp_shock_0.wav", 0.0, 0.25, snap=True, hp=220, lp=4800)
clock_tick = load(MF995 / "01_Clock_ticking_48k.wav", 0.05, 4.05, fi=0.02, fo=0.06, hp=220, lp=5400)
beep_1k = make_beep(0.145, 1000.0)

# S01
cue(sfx, paper_flip, 0.02, -13, 0.0, "s01_card_appear", "paper_flip_0.wav", "s01_start")
cue(sfx, ding_0, EV["s01_reveal_the"], -10, 0.0, "s01_second_the_reveal", "idea_ding_0.wav", "s01_reveal_the")
cue(sfx, click_0, EV["s01_score_bug"], -11, 0.25, "s01_score_bug_pop", "switch_click_0.wav", "s01_score_bug")

# S02
cue(sfx, whoosh_0, EV["s02_start"] - 0.12, -15, 0.0, "s02_transition", "cloth_whoosh_0.wav", "s02_start")
cue(sfx, wood_1, EV["s02_start"] + 0.50, -12, 0.15, "s02_bet_thump", "wood_knock_1.wav", "s02_start")
cue(sfx, whoosh_2, EV["s02_sixth_dip"], -17, 0.0, "s02_sixth_hint_swell", "cloth_whoosh_2.wav", "s02_sixth_dip")

# S03 — False memory word list (12 words + 4s pause + reveal)
cue(sfx, whoosh_0, EV["s03_start"] - 0.12, -15, 0.0, "s03_transition", "cloth_whoosh_0.wav", "s03_start")
ws = EV["s03_words_start"]
wstep = EV["s03_word_step"]
for wi in range(12):
    tw = ws + wi * wstep
    src_s = paper_flip if wi % 2 == 0 else click_0
    src_n = "paper_flip_0.wav" if wi % 2 == 0 else "switch_click_0.wav"
    cue(sfx, src_s, tw, -15, -0.15 if wi % 2 == 0 else 0.15, f"s03_word_{wi+1}", src_n, "s03_words_start")
cue(sfx, clock_tick, EV["s03_viewer_pause"], -10, 0.0, "s03_answer_countdown", "01_Clock_ticking_48k.wav", "s03_viewer_pause")
cue(sfx, ding_1, EV["s03_reveal"], -9, 0.0, "s03_sleep_missing_reveal", "idea_ding_1.wav", "s03_reveal")

# S04 — Troxler fading (near silence during 16s stare!)
cue(sfx, whoosh_2, EV["s04_start"] - 0.12, -15, 0.0, "s04_transition", "cloth_whoosh_2.wav", "s04_start")
cue(sfx, ding_0, EV["s04_blink_return"], -12, 0.0, "s04_blink_return_chime", "idea_ding_0.wav", "s04_blink_return")

# S05 — Beep speech (Phonemic Restoration)
cue(sfx, whoosh_0, EV["s05_start"] - 0.12, -15, 0.0, "s05_transition", "cloth_whoosh_0.wav", "s05_start")
cue(sfx, beep_1k, EV["s05_beep_abs1"], -6, 0.12, "s05_spliced_1khz_beep", "original_1khz_tone", "s05_beep_abs1")
cue(sfx, beep_1k, EV["s05_iso_beep1"], -6, 0.0, "s05_isolated_beep_1", "original_1khz_tone", "s05_iso_beep1")
cue(sfx, beep_1k, EV["s05_iso_beep2"], -6, 0.0, "s05_isolated_beep_2", "original_1khz_tone", "s05_iso_beep2")
cue(sfx, gasp_0, EV["s05_iso_beep2"] + 0.80, -16, -0.18, "s05_zico_stunned_gasp", "gasp_shock_0.wav", "s05_iso_beep2")

# S06 — Spiral aftereffect
cue(sfx, whoosh_2, EV["s06_start"] - 0.12, -15, 0.0, "s06_transition", "cloth_whoosh_2.wav", "s06_start")
# Subtle low steady spiral hum (real oscilloscope buzz low-passed softly, never harsh)
spiral_hum_seg = load(TT994 / "oscilloscope_buzz_0.wav", 0.05, 0.40, fi=0.05, fo=0.05, semis=-12, lp=420)
spiral_dur = EV["s06_spiral_end"] - EV["s06_spiral_start"]
spiral_bed = tile(spiral_hum_seg, round(spiral_dur * SR), cf=0.08)
fade_sp = round(0.4 * SR)
spiral_bed[:fade_sp] *= np.linspace(0, 1, fade_sp)
spiral_bed[-fade_sp:] *= np.linspace(1, 0, fade_sp)
cue(sfx, spiral_bed, EV["s06_spiral_start"], -21, 0.0, "s06_spiral_low_hum", "oscilloscope_buzz_0.wav", "s06_spiral_start")
cue(sfx, wood_0, EV["s06_face_cut"], -11, 0.0, "s06_hard_cut_to_leo", "wood_knock_0.wav", "s06_face_cut")

# S07 — Stroop Final Challenge
cue(sfx, whoosh_0, EV["s07_start"] - 0.12, -15, 0.0, "s07_transition", "cloth_whoosh_0.wav", "s07_start")
for ci in range(4):
    tc = EV["s07_stroop_start"] + ci * EV["s07_card_dur"]
    cue(sfx, paper_flip, tc, -12, 0.0, f"s07_stroop_card_{ci+1}", "paper_flip_0.wav", "s07_stroop_start")
cue(sfx, paper_flip, EV["s07_final_card"], -10, 0.0, "s07_final_card_flip", "paper_flip_0.wav", "s07_final_card")
cue(sfx, clock_tick[: round(3.2 * SR)], EV["s07_final_card"], -9, 0.0, "s07_final_timer_ticks", "01_Clock_ticking_48k.wav", "s07_final_card")
# Designed silence at s07_silence (0.90s), then bright reveal chime at s07_verdict
cue(sfx, ding_1, EV["s07_verdict"], -8, 0.0, "s07_correct_chime", "idea_ding_1.wav", "s07_verdict")

# S08 — Hidden 6th Reveal Rewind
cue(sfx, whoosh_2, EV["s08_start"] - 0.12, -16, 0.0, "s08_transition", "cloth_whoosh_2.wav", "s08_start")
cue(sfx, gasp_0, EV["s08_look_down"] - 0.10, -13, -0.18, "s08_zico_shock_gasp", "gasp_shock_0.wav", "s08_look_down")
# Tape rewind whooshes across the 5 montage steps
rw0 = EV["s08_rewind_start"]
rw_step = (EV["s08_rewind_end"] - rw0) / 5.0
for ri in range(5):
    tr = rw0 + ri * rw_step
    cue(sfx, whoosh_0[::-1] if ri % 2 == 0 else whoosh_2[::-1], tr, -12, -0.2 + 0.1 * ri, f"s08_rewind_step_{ri+1}", "cloth_whoosh_reversed", "s08_rewind_start")
    cue(sfx, click_0, tr + 0.18, -11, 0.0, f"s08_rewind_snap_{ri+1}", "switch_click_0.wav", "s08_rewind_start")

# S09 — Score Share + Fable Knock
cue(sfx, whoosh_0, EV["s09_start"] - 0.12, -15, 0.0, "s09_transition", "cloth_whoosh_0.wav", "s09_start")
fk = EV["fable_knock"]
cue(sfx, wood_0, fk, -10, 0.0, "fable_knock_1", "wood_knock_0.wav", "fable_knock")
cue(sfx, load(MF996 / "wood_knock_0.wav", 0.14, 0.32, snap=True, semis=2, hp=220), fk + 0.11, -10, 0.0, "fable_knock_2", "wood_knock_0.wav", "fable_knock")

# 4. "Wood, Breath & Felt" Music Bed (kalimba + upright bass pizz, gentle, ducked under dialogue)
music = np.zeros((N, 2))
motif_kal = ["A4", "C#5", "E5", "D5", "A4", "B4", "E5", "F#5"]
motif_bass = ["D2", "A1", "G1", "A1"]

# Play gentle pulsing bed in S02, S03 (explanation), S07 (build), S08 (rewind), S09 (resolve)
music_spans = [
    (EV["s02_start"] + 0.4, EV["s02_sixth_dip"] - 0.2, -17),
    (EV["s03_start"] + 0.4, EV["s03_words_end"], -18),
    (EV["s03_reveal"] + 0.5, EV["s03_end"] - 0.2, -17),
    (EV["s07_start"] + 0.4, EV["s07_silence"] - 0.15, -16),
    (EV["s07_verdict"] + 0.3, EV["s07_end"] - 0.2, -16),
    (EV["s08_rewind_start"], EV["s08_end"] - 0.2, -16),
    (EV["s09_start"] + 0.3, fk - 0.15, -16),
]
for m0, m1, gdb in music_spans:
    t_cur = m0
    step_i = 0
    while t_cur < m1 - 0.4:
        k_pitch = motif_kal[step_i % len(motif_kal)]
        pl_k = P.pluck("kalimba", k_pitch, 0.72, vel=0.45).astype(np.float64)
        put(music, pl_k, t_cur, gdb, -0.28 if step_i % 2 == 0 else 0.28)
        if step_i % 2 == 0:
            b_pitch = motif_bass[(step_i // 2) % len(motif_bass)]
            pl_b = P.pluck("upright_bass_pizz", b_pitch, 1.10, vel=0.52).astype(np.float64)
            put(music, pl_b, t_cur, gdb + 1, 0.15 if (step_i // 2) % 2 == 0 else -0.15)
        t_cur += 0.85
        step_i += 1

# Fable Knock kalimba A4 -> F#5
put(music, P.pluck("kalimba", "A4", 0.55, vel=0.65).astype(np.float64), fk + 0.18, -12, -0.15)
put(music, P.pluck("kalimba", "F#5", 0.75, vel=0.65).astype(np.float64), fk + 0.31, -11, 0.15)
cues.append({"t": round(fk + 0.18, 3), "end": round(DUR, 3), "label": "fable_knock_kalimba_A4_F#5", "gain_db": -12, "pan": 0.0, "source": "pluck.py kalimba", "on": "fable_knock"})

# Duck music by 4.5 dB whenever voice is active, and zero cleanly during designed silences
v_env = np.sqrt(np.mean(voice * voice, axis=1))
win = round(0.18 * SR)
kernel = np.ones(win) / win
v_smooth = np.convolve(v_env, kernel, mode="same")
duck = np.where(v_smooth > 0.015, 0.60, 1.0)
music *= duck[:, None]

for sil0, sil1 in [(EV["s03_silence"], EV["s03_reveal"]), (EV["s07_silence"], EV["s07_verdict"])]:
    music[round(sil0 * SR) : round(sil1 * SR)] = 0.0

mix = voice + amb + sfx + music
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(ROOT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
sf.write(str(ROOT / "sfx_only.wav"), sfx, SR, subtype="PCM_24")
sf.write(str(ROOT / "music_only.wav"), music, SR, subtype="PCM_24")
(ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2), encoding="utf-8")
print(f"Wrote mix_raw.wav ({DUR:.2f}s, {len(cues)} cues, peak={np.max(np.abs(mix)):.3f})")
