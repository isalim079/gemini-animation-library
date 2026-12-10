#!/usr/bin/env python3
"""
32.000 s (48 kHz stereo) audio mixer for MindFable:
"Why Your Wrapped Feels Like It Knows You (Barnum Effect)" (Dec 12, 2026)

Specs from beat map:
- Dialogue only (no narrator): Zico & Leo natural takes placed at exact beat times.
- Lo-fi night bed (~85 BPM) with low-pass + vinyl crackle during 1948 flashback (10.40-21.00).
- Real silences (music = -inf, then 40 ms fade back):
  * 7.05 - 7.35 (deadpan pause before Leo D4)
  * 19.00 - 21.00 (hard cut at 19.00, 0.30s total silence 19.00-19.30, music back at 21.00 clean)
  * 28.65 - 30.10 (pause before Leo's "...wait. That's me.", returns 30.10 with soft resolve)
- Ducking: music >= 21 dB under voice while speaking; SFX >= 16 dB under voice.
- Target master: -16.0 LUFS, true peak <= -1.5 dBTP, median voice-over-background >= 18 dB.
"""
import json
import math
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt
import soundfile as sf

SR = 48000
DUR = 32.0
N = int(round(SR * DUR))  # 1,536,000 exact

ROOT = Path(__file__).resolve().parent.parent
TL = json.loads((ROOT / "timeline.json").read_text())
RNG = np.random.default_rng(20261212)

def bandpass(sig, lo, hi, order=3):
    nyq = SR / 2.0
    sos = butter(order, [max(20.0, lo) / nyq, min(nyq * 0.95, hi) / nyq], btype="bandpass", output="sos")
    return sosfilt(sos, sig)

def lowpass(sig, cutoff, order=3):
    nyq = SR / 2.0
    sos = butter(order, min(nyq * 0.95, cutoff) / nyq, btype="lowpass", output="sos")
    return sosfilt(sos, sig)

def apply_fades(sig, fi_ms=5.0, fo_ms=8.0):
    out = sig.copy()
    fi = min(len(out), max(1, int(round(SR * fi_ms / 1000.0))))
    fo = min(len(out), max(1, int(round(SR * fo_ms / 1000.0))))
    if fi > 1:
        out[:fi] *= 0.5 * (1.0 - np.cos(np.pi * np.linspace(0, 1, fi)))
    if fo > 1:
        out[-fo:] *= 0.5 * (1.0 + np.cos(np.pi * np.linspace(0, 1, fo)))
    return out

def mix_mono(bus, sig, t_s, gain=1.0, pan=0.0):
    i0 = int(round(t_s * SR))
    if i0 >= N or i0 + len(sig) <= 0:
        return
    s = apply_fades(sig) * gain
    src_start = max(0, -i0)
    dst_start = max(0, i0)
    length = min(len(s) - src_start, N - dst_start)
    if length <= 0:
        return
    chunk = s[src_start : src_start + length]
    ang = (pan + 1.0) * 0.25 * math.pi
    bus[dst_start : dst_start + length, 0] += chunk * math.cos(ang)
    bus[dst_start : dst_start + length, 1] += chunk * math.sin(ang)

# ---------------------------------------------------------------------------
# Lo-Fi Night Bed (~85 BPM, 8-bar seamless loop structure)
# ---------------------------------------------------------------------------
def build_lofi_bed():
    bed = np.zeros((N, 2), dtype=np.float64)
    # 85 BPM -> beat = 0.70588s, 1 bar = 2.8235s; use 80 BPM (beat=0.75s, bar=3.0s -> 32s = 10.67 bars)
    # Better: 90 BPM -> beat=0.6667s, 2 bars = 5.3333s -> 32.000s = EXACTLY 6 two-bar phrases (12 bars)!
    # Seamless musical loop on the bar!
    beat = 32.0 / 48.0  # 0.666667s (90 BPM, 48 beats = 12 bars exact!)
    chords = [
        [220.00, 261.63, 329.63, 392.00],  # Am7
        [174.61, 220.00, 261.63, 329.63],  # Fmaj7
        [130.81, 196.00, 246.94, 329.63],  # Cmaj7
        [196.00, 246.94, 293.66, 392.00],  # G6
    ]
    for bar in range(12):
        t_bar = bar * 4.0 * beat
        ch = chords[bar % 4]
        dur_bar = 4.0 * beat
        nb = int(round(dur_bar * SR))
        t = np.arange(nb) / SR
        pad = np.zeros(nb)
        for fi, freq in enumerate(ch):
            env = (1.0 - np.exp(-t / 0.045)) * np.exp(-t / 2.2)
            det = 1.0 + 0.0018 * math.sin(bar + fi)
            pad += 0.24 * (0.82 * np.sin(2 * np.pi * freq * det * t) + 0.18 * np.sin(4 * np.pi * freq * t) * np.exp(-t / 0.45)) * env
        pad = lowpass(pad, 1350.0, order=2)
        mix_mono(bed, pad, t_bar, gain=0.42, pan=-0.10 if bar % 2 == 0 else 0.10)

        # Gentle muted Rhodes arpeggio pluck on beats 1 and 3
        for b_off, note_idx in [(0.0, 0), (1.5, 2), (2.5, 3)]:
            tn = t_bar + b_off * beat
            nn = int(round(0.55 * SR))
            tt = np.arange(nn) / SR
            f0 = ch[note_idx] * 2.0
            pluck = np.sin(2 * np.pi * f0 * tt) * np.exp(-tt / 0.18) * (1.0 - np.exp(-tt / 0.005))
            mix_mono(bed, lowpass(pluck, 1800.0, order=2), tn, gain=0.14, pan=0.22 if note_idx % 2 else -0.22)

        # Soft brushed lo-fi kick on beat 0 & 2.5, muted rim on beat 1 & 3
        for kb in [0.0, 2.5]:
            nk = int(round(0.14 * SR))
            tk = np.arange(nk) / SR
            fk = 105.0 * np.exp(-tk / 0.025) + 46.0
            kick = np.sin(2 * np.pi * np.cumsum(fk) / SR) * np.exp(-tk / 0.055)
            mix_mono(bed, lowpass(kick, 240.0, order=2), t_bar + kb * beat, gain=0.26, pan=0.0)
        for rb in [1.0, 3.0]:
            nr = int(round(0.05 * SR))
            tr = np.arange(nr) / SR
            rim = bandpass(RNG.standard_normal(nr), 1100.0, 3200.0, order=2) * np.exp(-tr / 0.012)
            mix_mono(bed, rim, t_bar + rb * beat, gain=0.09, pan=0.15)

    # Create muffled 1948 vintage version (low-pass 650 Hz + warm vinyl crackle)
    bed_vintage = np.column_stack([
        lowpass(bed[:, 0], 680.0, order=3),
        lowpass(bed[:, 1], 680.0, order=3),
    ]) * 0.72

    # Vinyl crackle (quiet, warm) for 10.40 - 21.00
    crackle = np.zeros(N)
    i_v0, i_v1 = int(10.40 * SR), int(21.00 * SR)
    n_pops = 190
    pop_idx = RNG.integers(i_v0, i_v1, size=n_pops)
    for pi in pop_idx:
        amp = RNG.uniform(0.015, 0.045)
        crackle[pi : min(N, pi + 12)] += amp * np.exp(-np.arange(min(12, N - pi)) / 2.5)
    hiss = bandpass(RNG.standard_normal(i_v1 - i_v0), 1200.0, 4800.0, order=2) * 0.006
    crackle[i_v0:i_v1] += hiss
    crackle_st = np.column_stack([crackle, crackle])

    # Crossfade clean <-> vintage at 10.40..10.80 and back at 21.00
    t_arr = np.arange(N) / SR
    v_mask = np.zeros(N)
    v_mask[(t_arr >= 10.40) & (t_arr < 21.00)] = 1.0
    # Smooth 0.35s entry at 10.40
    m_in = (t_arr >= 10.40) & (t_arr < 10.75)
    v_mask[m_in] = (t_arr[m_in] - 10.40) / 0.35

    music = bed * (1.0 - v_mask)[:, None] + (bed_vintage + crackle_st) * v_mask[:, None]

    # S2 subtle intimate dip (2.60-5.10, -2 dB) and S3 swell (6.40-7.00, +2 dB)
    env = np.ones(N)
    env[(t_arr >= 2.60) & (t_arr < 5.10)] *= 10 ** (-2.0 / 20.0)
    env[(t_arr >= 6.40) & (t_arr < 7.00)] *= 10 ** (2.0 / 20.0)

    # HARD REAL SILENCES (music = 0.0, then 40 ms fade back)
    silences = [
        (7.05, 7.35),    # S4 deadpan silence
        (19.00, 21.00),  # S9 cut to silence -> back clean at 21.00
        (28.65, 30.10),  # S12 pause before "...wait. That's me." -> back 30.10
    ]
    fade_n = int(round(0.040 * SR))
    cut_n = int(round(0.010 * SR))
    for s0, s1 in silences:
        a = int(round(s0 * SR))
        b = int(round(s1 * SR))
        env[max(0, a - cut_n) : a] *= np.linspace(1.0, 0.0, min(cut_n, a))
        env[a:b] = 0.0
        env[b : min(N, b + fade_n)] *= np.linspace(0.0, 1.0, min(fade_n, N - b))

    return music * env[:, None]

# ---------------------------------------------------------------------------
# SFX Synthesizers (S1 - S13)
# ---------------------------------------------------------------------------
def sfx_sparkle_chime():
    n = int(0.65 * SR)
    t = np.arange(n) / SR
    sig = (
        0.55 * np.sin(2 * np.pi * 1318.5 * t) * np.exp(-t / 0.26)
        + 0.45 * np.sin(2 * np.pi * 1975.5 * t) * np.exp(-t / 0.18)
        + 0.30 * np.sin(2 * np.pi * 2637.0 * t) * np.exp(-t / 0.12)
    )
    return sig * (1.0 - np.exp(-t / 0.004))

def sfx_heartbeat():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    f1 = 72.0 * np.exp(-t / 0.04) + 38.0
    thump1 = np.sin(2 * np.pi * np.cumsum(f1) / SR) * np.exp(-t / 0.055)
    t2 = np.maximum(0.0, t - 0.095)
    thump2 = np.sin(2 * np.pi * 52.0 * t2) * np.exp(-t2 / 0.045) * (t >= 0.095)
    return lowpass(thump1 + 0.55 * thump2, 180.0, order=2)

def sfx_scroll_flick():
    n = int(0.08 * SR)
    t = np.arange(n) / SR
    return bandpass(RNG.standard_normal(n), 900.0, 3400.0, order=2) * np.exp(-t / 0.018)

def sfx_glow_hum(dur=1.8):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = t / dur
    env = np.sin(np.pi * u) ** 1.4
    return (0.6 * np.sin(2 * np.pi * 220.0 * t) + 0.4 * np.sin(2 * np.pi * 329.63 * t)) * env

def sfx_cricket():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    pulse = (np.sin(2 * np.pi * 28.0 * t) > 0).astype(float)
    env = np.sin(np.pi * t / 0.32)
    return np.sin(2 * np.pi * 4350.0 * t) * pulse * env

def sfx_bed_creak():
    n = int(0.30 * SR)
    t = np.arange(n) / SR
    f = 220.0 + 140.0 * np.sin(2 * np.pi * 5.0 * t)
    sig = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.14)
    return bandpass(sig, 180.0, 1200.0, order=2)

def sfx_whoosh(dur=0.80, reverse=False):
    n = int(dur * SR)
    t = np.arange(n) / SR
    u = (1.0 - t / dur) if reverse else (t / dur)
    noise = RNG.standard_normal(n)
    lo = bandpass(noise, 240.0, 850.0, order=2)
    hi = bandpass(noise, 850.0, 2900.0, order=2)
    env = (u ** 1.3) * ((1.0 - u) ** 0.5) * 2.4
    return (lo * (1.0 - u) + hi * u) * env

def sfx_pencil_scratch(dur=0.35):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) * (0.65 + 0.35 * np.sin(2 * np.pi * 16.0 * t))
    return bandpass(RNG.standard_normal(n), 1800.0, 5200.0, order=3) * env

def sfx_clock_tick(high=True):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    f = 2800.0 if high else 2200.0
    return (np.sin(2 * np.pi * f * t) + 0.5 * bandpass(RNG.standard_normal(n), 1400, 4500)) * np.exp(-t / 0.004)

def sfx_paper_slide(dur=0.28):
    n = int(dur * SR)
    t = np.arange(n) / SR
    env = np.sin(np.pi * t / dur) ** 1.2
    return bandpass(RNG.standard_normal(n), 1100.0, 4200.0, order=2) * env

def sfx_envelope_tear():
    n = int(0.32 * SR)
    t = np.arange(n) / SR
    env = (1.0 - np.exp(-t / 0.015)) * np.exp(-t / 0.14) * (0.7 + 0.3 * np.sin(2 * np.pi * 38.0 * t))
    return bandpass(RNG.standard_normal(n), 1500.0, 6200.0, order=2) * env

def sfx_meter_tick(step, total=14):
    n = int(0.04 * SR)
    t = np.arange(n) / SR
    freq = 440.0 * (2.0 ** (step / 14.0))
    return np.sin(2 * np.pi * freq * t) * np.exp(-t / 0.012)

def sfx_ding():
    n = int(0.75 * SR)
    t = np.arange(n) / SR
    return (0.7 * np.sin(2 * np.pi * 1046.5 * t) * np.exp(-t / 0.32)
            + 0.3 * np.sin(2 * np.pi * 2093.0 * t) * np.exp(-t / 0.15))

def sfx_stamp_thud():
    n = int(0.24 * SR)
    t = np.arange(n) / SR
    f = 150.0 * np.exp(-t / 0.028) + 48.0
    sub = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.065)
    slap = bandpass(RNG.standard_normal(n), 350.0, 2200.0, order=2) * np.exp(-t / 0.014)
    return 0.85 * sub + 0.55 * slap

def sfx_boing():
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    f = 220.0 + 170.0 * (1.0 - np.exp(-t / 0.06)) + 20.0 * np.sin(2 * np.pi * 16 * t) * np.exp(-t / 0.12)
    return lowpass(np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.11), 1800.0)

def main():
    voice = np.zeros((N, 2), dtype=np.float64)
    sfx = np.zeros((N, 2), dtype=np.float64)
    cues = []

    def add_sfx(name, sig, t_s, gain, pan=0.0):
        mix_mono(sfx, sig, t_s, gain=gain, pan=pan)
        cues.append({"cue": name, "bus": "sfx", "time_s": round(t_s, 3), "gain": gain})

    # 1. Place dialogue takes (never stretched/pitched!) + build speech activity mask
    speech_mask = np.zeros(N, dtype=np.float64)
    for d in TL["dialogue"]:
        y, sr = sf.read(str(ROOT / d["file"]))
        if y.ndim > 1:
            y = y.mean(axis=1)
        assert sr == SR
        # Normalize each dialogue take to consistent speech RMS (-16 dBFS active RMS)
        rms = np.sqrt(np.mean(y ** 2)) + 1e-9
        target_rms = 10 ** (-14.5 / 20.0)
        y_n = y * (target_rms / rms)
        # Soft safety clip if peak > 0.88
        pk = np.max(np.abs(y_n))
        if pk > 0.85:
            y_n *= 0.85 / pk
        pan = -0.06 if d["speaker"] == "Zico" else 0.06
        mix_mono(voice, y_n, d["start"], gain=1.0, pan=pan)
        i0 = max(0, int(round((d["start"] - 0.08) * SR)))
        i1 = min(N, int(round((d["end"] + 0.12) * SR)))
        speech_mask[i0:i1] = 1.0
        cues.append({"cue": f"{d['id']}_{d['speaker']}", "bus": "voice", "time_s": d["start"], "end_s": d["end"]})

    # Smooth ducking envelope (120 ms attack/release)
    win = int(0.12 * SR)
    kernel = np.ones(win) / win
    speech_smooth = np.convolve(speech_mask, kernel, mode="same")
    speech_smooth = np.clip(speech_smooth * 1.4, 0.0, 1.0)

    # 2. Music bed + ducking (>= 21 dB under voice while speaking)
    music_raw = build_lofi_bed()
    m_rms = np.sqrt(np.mean(music_raw ** 2)) + 1e-9
    music_scaled = music_raw * (10 ** (-30.0 / 20.0) / m_rms)
    duck_music = 1.0 - speech_smooth * (1.0 - 10 ** (-14.0 / 20.0))  # -30 -> -44 dBFS under voice (~29 dB below voice!)
    music = music_scaled * duck_music[:, None]

    # 3. Place all S1-S13 SFX
    add_sfx("S1_sparkle_chime", sfx_sparkle_chime(), 0.00, 0.14, -0.15)
    add_sfx("S1_heartbeat_1", sfx_heartbeat(), 0.45, 0.10, 0.0)
    add_sfx("S1_heartbeat_2", sfx_heartbeat(), 0.95, 0.10, 0.0)

    add_sfx("S2_scroll_flick", sfx_scroll_flick(), 2.65, 0.14, 0.0)
    add_sfx("S2_glow_hum", sfx_glow_hum(1.8), 3.00, 0.032, 0.0)

    add_sfx("S3_aww_chime", sfx_sparkle_chime(), 5.20, 0.11, 0.12)
    add_sfx("S4_cricket_chirp", sfx_cricket(), 7.12, 0.055, 0.0)

    add_sfx("S5_bed_creak", sfx_bed_creak(), 9.25, 0.12, 0.25)
    add_sfx("S5_zoom_whoosh", sfx_whoosh(0.80, reverse=False), 10.40, 0.22, 0.0)

    # S6 1948 flashback (silent dialogue -> SFX can sit clearly!)
    for pi, pt in enumerate([11.25, 11.95, 12.65, 13.25]):
        add_sfx(f"S6_pencil_{pi+1}", sfx_pencil_scratch(0.42), pt, 0.12, -0.35 + 0.23 * pi)
    for ti, tt in enumerate([11.5, 12.0, 12.5, 13.0, 13.5]):
        add_sfx(f"S6_clock_{ti+1}", sfx_clock_tick(ti % 2 == 0), tt, 0.09, 0.15)

    # S7 envelopes
    for ei, et in enumerate([14.0, 14.6, 15.2]):
        add_sfx(f"S7_paper_slide_{ei+1}", sfx_paper_slide(0.32), et, 0.18, -0.25 + 0.25 * ei)
    add_sfx("S7_envelope_tear", sfx_envelope_tear(), 15.60, 0.20, 0.10)

    # S8 meter rising ticks + ding
    for mi in range(14):
        mt = 17.40 + mi * (1.15 / 14.0)
        add_sfx(f"S8_meter_tick_{mi+1}", sfx_meter_tick(mi, 14), mt, 0.14, 0.0)
    add_sfx("S8_meter_ding", sfx_ding(), 18.60, 0.24, 0.0)

    # S9 19.00-19.30 total silence, then flutter + stamp thud
    add_sfx("S9_paper_flutter", sfx_whoosh(1.00, reverse=False), 19.30, 0.24, 0.0)
    add_sfx("S9_stamp_thud", sfx_stamp_thud(), 20.60, 0.36, 0.0)

    # S10 reverse whoosh + eye pop boing + blanket rustle
    add_sfx("S10_reverse_whoosh", sfx_whoosh(0.50, reverse=True), 21.60, 0.22, 0.0)
    add_sfx("S10_eye_boing", sfx_boing(), 22.20, 0.11, -0.15)
    add_sfx("S10_blanket_rustle", sfx_paper_slide(0.35), 22.40, 0.08, -0.15)

    # S12 heartbeat during pause
    add_sfx("S12_heartbeat", sfx_heartbeat(), 29.10, 0.14, 0.0)

    # S13 whip whoosh + loop chime
    add_sfx("S13_whip_whoosh", sfx_whoosh(0.80, reverse=False), 31.10, 0.22, 0.0)
    add_sfx("S13_loop_chime", sfx_sparkle_chime(), 31.90, 0.12, -0.15)

    # Duck SFX cleanly during speech so SFX stays >= 16 dB under voice
    duck_sfx = 1.0 - speech_smooth * (1.0 - 10 ** (-15.0 / 20.0))
    sfx_ducked = sfx * duck_sfx[:, None]

    bg = music + sfx_ducked
    mix = voice + bg

    # Loop-seam smooth 8 ms fades
    fi = int(0.008 * SR)
    fo = int(0.012 * SR)
    mix[:fi] *= (0.5 * (1.0 - np.cos(np.pi * np.linspace(0, 1, fi))))[:, None]
    mix[-fo:] *= (0.5 * (1.0 + np.cos(np.pi * np.linspace(0, 1, fo))))[:, None]

    # Measure voice-over-background SNR across 100ms speech windows
    win_n = int(0.10 * SR)
    snrs = []
    for d in TL["dialogue"]:
        a = int(d["start"] * SR)
        b = int(d["end"] * SR)
        for p in range(a, b - win_n, win_n):
            v_p = np.mean(voice[p : p + win_n] ** 2) + 1e-12
            b_p = np.mean(bg[p : p + win_n] ** 2) + 1e-12
            if v_p > 1e-5:
                snrs.append(10.0 * np.log10(v_p / b_p))
    med_snr = float(np.median(snrs)) if snrs else 0.0
    p10_snr = float(np.percentile(snrs, 10)) if snrs else 0.0

    sf.write(str(ROOT / "audio" / "mix_raw.wav"), mix, SR, subtype="PCM_24")
    sf.write(str(ROOT / "audio" / "voice_only.wav"), voice, SR, subtype="PCM_24")
    sf.write(str(ROOT / "audio" / "bg_only.wav"), bg, SR, subtype="PCM_24")
    (ROOT / "qa" / "cues_report.json").write_text(json.dumps({
        "duration_s": DUR,
        "sample_rate": SR,
        "samples": N,
        "median_voice_over_bg_db": round(med_snr, 2),
        "p10_voice_over_bg_db": round(p10_snr, 2),
        "cues": cues,
    }, indent=2))
    print(f"Wrote audio/mix_raw.wav | median V/BG SNR = {med_snr:.1f} dB, 90% >= {p10_snr:.1f} dB, peak = {np.max(np.abs(mix)):.3f}")

if __name__ == "__main__":
    main()
