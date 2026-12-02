#!/usr/bin/env python3
"""Build 48kHz stereo PURE SFX & period Foley soundtrack for Tiny Transistor 1947 Origin Short.

ZERO background music — driven purely by earshot-audited CC0/CC-BY real Foley & era sounds:
Bell Labs room tone + 60Hz hum, lamp clicks, short-circuit sparks, paper crumple,
quiet tension breath dip, real human gasp ("Wait..."), amplification surge, calendar flip,
executive murmur, and the Radio -> Phone -> Computer -> Smartphone -> Satellite audio chain.
"""
import json
import subprocess
from pathlib import Path
import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent
PROJ = ROOT.parent
WS = PROJ.parents[2]
RAW = ROOT / "raw"
DEC3_RAW = WS / "tiny_transistor/stories/995_03-dec-26_vacuum_tube_short/audio/raw"
DEC1_RAW = WS / "tiny_transistor/stories/996_01-dec-26_line_short/audio/raw"
REV_SFX = WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/assets/sfx"

SR = 48000
DUR = 31.50
N = round(DUR * SR)


def load_trim(path: Path, start: float = 0.0, end: float | None = None,
              fade_in: float = 0.010, fade_out: float = 0.025,
              pitch_semitones: float = 0.0, hp_hz: float | None = None,
              lp_hz: float | None = None, snap_onset: bool = False,
              onset_thresh: float = 0.12) -> np.ndarray:
    y, sr = sf.read(str(path), always_2d=False)
    if y.ndim > 1:
        y = y.mean(axis=1)
    y = y.astype(np.float64)
    if sr != SR:
        g = np.gcd(sr, SR)
        y = signal.resample_poly(y, SR // g, sr // g)
    i0 = max(0, round(start * SR))
    i1 = len(y) if end is None else min(len(y), round(end * SR))
    seg = y[i0:i1].copy()
    if len(seg) == 0:
        return np.zeros(1, dtype=np.float64)
    if pitch_semitones != 0.0:
        ratio = 2.0 ** (pitch_semitones / 12.0)
        seg = signal.resample(seg, max(8, round(len(seg) / ratio)))
    if hp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, hp_hz, btype="highpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)
    if lp_hz is not None and len(seg) > 64:
        sos = signal.butter(2, lp_hz, btype="lowpass", fs=SR, output="sos")
        seg = signal.sosfilt(sos, seg)
    if snap_onset and len(seg) > 480:
        pk = np.max(np.abs(seg))
        hits = np.where(np.abs(seg) >= onset_thresh * pk)[0]
        if len(hits) > 0:
            seg = seg[max(0, int(hits[0]) - round(0.004 * SR)):]
    fi = min(len(seg) // 2, round(fade_in * SR))
    fo = min(len(seg) // 2, round(fade_out * SR))
    if fi > 1:
        seg[:fi] *= np.linspace(0.0, 1.0, fi)
    if fo > 1:
        seg[-fo:] *= np.linspace(1.0, 0.0, fo)
    return seg


def norm_peak(x: np.ndarray, target_db: float = -3.0) -> np.ndarray:
    pk = np.max(np.abs(x))
    return x if pk < 1e-8 else x * ((10.0 ** (target_db / 20.0)) / pk)


def tile_loop(seg: np.ndarray, length: int, cf_s: float = 0.25) -> np.ndarray:
    if len(seg) >= length:
        return seg[:length].copy()
    cf = min(len(seg) // 3, round(cf_s * SR))
    step = len(seg) - cf
    out = np.zeros(length, dtype=np.float64)
    pos = 0
    while pos < length:
        rem = length - pos
        chunk = min(len(seg), rem)
        w = np.ones(chunk, dtype=np.float64)
        if pos > 0 and cf > 1:
            fi = min(cf, chunk)
            w[:fi] = np.linspace(0.0, 1.0, fi)
        if pos + len(seg) < length and cf > 1 and chunk == len(seg):
            w[-cf:] = np.linspace(1.0, 0.0, cf)
        out[pos:pos + chunk] += seg[:chunk] * w
        pos += step
    return out


def put(buf: np.ndarray, x: np.ndarray, at: float, gain_db: float = 0.0, pan: float = 0.0,
        cues: list | None = None, label: str = "", source: str = ""):
    start = round(at * SR)
    gain = 10.0 ** (gain_db / 20.0)
    if start < 0:
        x = x[-start:]
        start = 0
    n = min(len(x), len(buf) - start)
    if n <= 0:
        return
    p = float(np.clip(pan, -0.85, 0.85))
    buf[start:start + n, 0] += x[:n] * gain * np.sqrt((1.0 - p) / 2.0)
    buf[start:start + n, 1] += x[:n] * gain * np.sqrt((1.0 + p) / 2.0)
    if cues is not None:
        cues.append({
            "t": round(at, 3),
            "end": round(at + n / SR, 3),
            "label": label,
            "gain_db": gain_db,
            "pan": round(p, 2),
            "source": source,
        })


def build():
    buf = np.zeros((N, 2), dtype=np.float64)
    cues = []

    # 1. Warm Bell Labs 1947 room tone & subtle transformer hum bed (0.0 -> 26.8s)
    #    Dips smoothly during quiet tension breath (8.4-12.8s)
    room_l = load_trim(DEC1_RAW / "room_tone_0.wav", 1.0, 9.0, hp_hz=90.0, lp_hz=2400.0)
    room_r = load_trim(DEC1_RAW / "room_tone_0.wav", 10.0, 18.0, hp_hz=90.0, lp_hz=2400.0)
    bed_n = round(26.8 * SR)
    amb_l = norm_peak(tile_loop(room_l, bed_n), -24.0)
    amb_r = norm_peak(tile_loop(room_r, bed_n), -24.0)

    # Gentle warm 50/60Hz transformer hum
    buzz_src = norm_peak(load_trim(RAW / "oscilloscope_buzz_0.wav", 0.0, 4.0, hp_hz=45.0, lp_hz=900.0), -22.0)
    hum_bed = tile_loop(buzz_src, bed_n, cf_s=0.35)

    # Dynamic breath envelope on lab bed: quiet tension drop before Wait/Discovery, rich glow after
    env = np.ones(bed_n, dtype=np.float64)
    # Ramp in over 0.12s
    env[:round(0.12 * SR)] = np.linspace(0.25, 1.0, round(0.12 * SR))
    # Tension breath dip (8.3 -> 12.8s)
    i_a, i_b, i_c, i_d = round(8.3 * SR), round(8.8 * SR), round(12.6 * SR), round(14.3 * SR)
    env[i_a:i_b] = np.linspace(1.0, 0.30, i_b - i_a)
    env[i_b:i_c] = 0.30
    env[i_c:i_d] = np.linspace(0.30, 1.15, i_d - i_c)
    env[i_d:] = np.linspace(1.15, 0.25, bed_n - i_d)

    buf[:bed_n, 0] += (amb_l + hum_bed * 0.45) * env
    buf[:bed_n, 1] += (amb_r + hum_bed * 0.45) * env
    cues.append({"t": 0.0, "end": 26.8, "label": "bell_labs_room_hum_bed", "gain_db": -22.0, "pan": 0.0,
                 "source": "room_tone_0.wav + oscilloscope_buzz_0.wav"})

    # 2. Space resonant drone bed (25.6 -> 31.3s) for Satellite + Ending Title
    sp_a = norm_peak(load_trim(RAW / "space_hum_0.wav", 67.50, 72.50, hp_hz=55.0, lp_hz=2200.0, fade_in=0.75, fade_out=1.20), -11.0)
    put(buf, sp_a, at=25.60, gain_db=-2.0, pan=-0.12, cues=cues, label="space_drone_L", source="space_hum_0.wav")
    sp_b = norm_peak(load_trim(RAW / "space_hum_0.wav", 0.00, 5.00, hp_hz=55.0, lp_hz=2000.0, fade_in=0.75, fade_out=1.20), -11.0)
    put(buf, sp_b, at=26.20, gain_db=-2.5, pan=0.14, cues=cues, label="space_drone_R", source="space_hum_0.wav")

    # Prepare clean earshot-verified clips
    lamp_click = norm_peak(load_trim(RAW / "switch_click_1.wav", 5.387, 5.560, fade_in=0.003, fade_out=0.015), -4.0)
    probe_click = norm_peak(load_trim(RAW / "switch_click_0.wav", 11.624, 11.840, fade_in=0.003, fade_out=0.015), -4.0)
    tweezer_seat = norm_peak(load_trim(RAW / "switch_click_0.wav", 9.403, 9.525, fade_in=0.003, fade_out=0.015, pitch_semitones=3.0), -4.0)
    spark_a = norm_peak(load_trim(DEC3_RAW / "electric_spark_0.wav", 0.0, 0.85, snap_onset=True, lp_hz=5200.0), -3.0)
    sizzle = norm_peak(load_trim(DEC3_RAW / "sizzle_0.wav", 0.2, 1.3, lp_hz=4500.0, fade_in=0.04, fade_out=0.25), -6.0)
    buzz_hit = norm_peak(load_trim(RAW / "oscilloscope_buzz_0.wav", 1.28, 2.05, hp_hz=65.0, lp_hz=1800.0), -4.0)
    paper_cr = norm_peak(load_trim(RAW / "paper_crumple_1.wav", 0.0, 1.25, snap_onset=True, hp_hz=220.0), -3.0)
    gasp = norm_peak(load_trim(RAW / "gasp_shock_0.wav", 0.0, 0.95, snap_onset=True, hp_hz=120.0, lp_hz=5800.0), -2.5)
    whoosh_fast = norm_peak(load_trim(REV_SFX / "mk-1490_fast-whoosh-transition.wav", 0.0, 0.75, lp_hz=4200.0), -3.5)
    whoosh_air = norm_peak(load_trim(REV_SFX / "mk-1489_air-woosh.wav", 0.0, 0.90, lp_hz=3600.0), -4.0)
    pwr_surge = norm_peak(load_trim(DEC3_RAW / "power_up_0.wav", 0.0, 2.8, lp_hz=3800.0, fade_out=0.45), -2.5)
    ding_warm = norm_peak(load_trim(DEC3_RAW / "idea_ding_0.wav", 0.0, 1.6, snap_onset=True, lp_hz=4200.0), -4.0)
    cal_flip = norm_peak(load_trim(RAW / "paper_flip_1.wav", 11.039, 12.150, fade_in=0.008, fade_out=0.08, hp_hz=180.0), -3.5)
    murmur = norm_peak(load_trim(RAW / "crowd_murmur_1.wav", 0.4, 3.8, hp_hz=140.0, lp_hz=3200.0, fade_in=0.35, fade_out=0.65), -8.0)
    pencil_sc = norm_peak(load_trim(DEC1_RAW / "pencil_0.wav", 0.5, 2.2, hp_hz=350.0, fade_in=0.08, fade_out=0.25), -7.0)
    radio_tune = norm_peak(load_trim(RAW / "radio_static_1.wav", 54.903, 55.675, hp_hz=220.0, lp_hz=4200.0), -5.5)
    phone_ring = norm_peak(load_trim(RAW / "phone_ring_1.wav", 26.978, 27.950, hp_hz=260.0, lp_hz=4600.0), -4.0)
    relay_click = norm_peak(load_trim(REV_SFX / "mk-1131_mechanical-tool-click.wav", 0.0, 0.55, snap_onset=True), -3.5)
    bell_ping = norm_peak(load_trim(DEC3_RAW / "little_bells_48k.wav", 0.12, 1.25, snap_onset=True, lp_hz=4800.0), -4.5)

    # Beat 1 (0.0 - 3.8s): Cold Open — Lamp click ON + probe placement tap
    put(buf, lamp_click, at=0.04, gain_db=-2.0, pan=-0.35, cues=cues, label="lamp_click_on", source="switch_click_1.wav")
    put(buf, probe_click, at=0.85, gain_db=-4.0, pan=0.18, cues=cues, label="probe_tap_1", source="switch_click_0.wav")
    put(buf, buzz_hit, at=2.10, gain_db=-10.0, pan=0.28, cues=cues, label="crt_baseline_hum", source="oscilloscope_buzz_0.wav")

    # Beat 2 (3.8 - 8.4s): Failed Attempts #14, #29, #47 (crisp onsets aligned to scene cuts)
    put(buf, probe_click, at=3.79, gain_db=-2.0, pan=0.05, cues=cues, label="attempt_14_slip", source="switch_click_0.wav")
    put(buf, spark_a, at=4.15, gain_db=-1.5, pan=0.0, cues=cues, label="attempt_14_spark", source="electric_spark_0.wav")
    put(buf, paper_cr, at=4.55, gain_db=-3.5, pan=-0.35, cues=cues, label="crumple_note_1", source="paper_crumple_1.wav")

    put(buf, lamp_click, at=5.30, gain_db=-2.0, pan=-0.30, cues=cues, label="attempt_29_lamp_flicker", source="switch_click_1.wav")
    put(buf, sizzle, at=5.65, gain_db=-2.5, pan=0.0, cues=cues, label="attempt_29_sizzle", source="sizzle_0.wav")
    put(buf, buzz_hit, at=5.95, gain_db=-3.5, pan=0.35, cues=cues, label="attempt_29_crt_buzz", source="oscilloscope_buzz_0.wav")

    put(buf, buzz_hit, at=6.85, gain_db=-2.5, pan=0.32, cues=cues, label="attempt_47_static", source="oscilloscope_buzz_0.wav")
    put(buf, paper_cr, at=7.25, gain_db=-2.0, pan=-0.30, cues=cues, label="crumple_note_2", source="paper_crumple_1.wav")

    # Beat 3 (8.4 - 12.8s): Quiet Tension — Tweezers gently lower triangle -> weak signal enters
    put(buf, tweezer_seat, at=9.15, gain_db=-3.0, pan=0.0, cues=cues, label="gold_contact_seat", source="switch_click_0.wav")
    put(buf, buzz_hit, at=10.10, gain_db=-11.0, pan=-0.22, cues=cues, label="weak_signal_enter", source="oscilloscope_buzz_0.wav")

    # Beat 4 (12.8 - 17.6s): "Wait..." (human gasp!) -> Amplified Golden Surge ("IT WORKS.")
    put(buf, gasp, at=12.81, gain_db=-0.5, pan=-0.05, cues=cues, label="wait_gasp", source="gasp_shock_0.wav")
    put(buf, whoosh_fast, at=14.22, gain_db=-3.5, pan=0.0, cues=cues, label="whip_to_crt", source="mk-1490_fast-whoosh-transition.wav")
    put(buf, pwr_surge, at=14.31, gain_db=+0.5, pan=0.10, cues=cues, label="amplification_surge", source="power_up_0.wav")
    put(buf, ding_warm, at=14.95, gain_db=-2.5, pan=0.0, cues=cues, label="discovery_chime", source="idea_ding_0.wav")

    # Beat 5 (17.6 - 21.6s): 23 DECEMBER 1947 Demo
    put(buf, cal_flip, at=17.60, gain_db=-1.0, pan=0.0, cues=cues, label="calendar_flip_23dec", source="paper_flip_1.wav")
    put(buf, murmur, at=18.00, gain_db=-3.5, pan=-0.20, cues=cues, label="exec_room_murmur", source="crowd_murmur_1.wav")
    put(buf, pencil_sc, at=18.75, gain_db=-3.0, pan=0.35, cues=cues, label="exec_notepad_write", source="pencil_0.wav")
    put(buf, buzz_hit, at=19.85, gain_db=-5.5, pan=0.25, cues=cues, label="crt_demo_steady", source="oscilloscope_buzz_0.wav")

    # Beat 6 (21.6 - 27.8s): Grand Camera Zoom-Out Era Chain
    put(buf, probe_click, at=21.59, gain_db=-3.0, pan=0.0, cues=cues, label="zoom_start_tick", source="switch_click_0.wav")
    put(buf, whoosh_air, at=21.60, gain_db=-4.0, pan=0.0, cues=cues, label="zoom_start_crystal", source="mk-1489_air-woosh.wav")
    put(buf, ding_warm, at=21.90, gain_db=-5.5, pan=0.0, cues=cues, label="t1_wake_chime", source="idea_ding_0.wav")

    put(buf, lamp_click, at=22.58, gain_db=-3.0, pan=-0.10, cues=cues, label="era_radio_switch", source="switch_click_1.wav")
    put(buf, radio_tune, at=22.66, gain_db=-2.0, pan=0.10, cues=cues, label="era_radio_static", source="radio_static_1.wav")

    put(buf, phone_ring, at=23.62, gain_db=-2.0, pan=0.0, cues=cues, label="era_phone_ring", source="phone_ring_1.wav")

    put(buf, relay_click, at=24.62, gain_db=-1.5, pan=-0.12, cues=cues, label="era_computer_relay_1", source="mk-1131_mechanical-tool-click.wav")
    put(buf, probe_click, at=24.92, gain_db=-2.5, pan=0.12, cues=cues, label="era_computer_relay_2", source="switch_click_0.wav")

    put(buf, bell_ping, at=25.62, gain_db=-2.0, pan=0.0, cues=cues, label="era_smartphone_ping", source="little_bells_48k.wav")

    put(buf, whoosh_air, at=26.55, gain_db=-2.5, pan=0.0, cues=cues, label="era_satellite_whoosh", source="mk-1489_air-woosh.wav")
    put(buf, ding_warm, at=27.80, gain_db=-4.0, pan=0.0, cues=cues, label="ending_caption_bell", source="idea_ding_0.wav")

    # Gentle safety tail fade to clean silence at 31.42s
    fade_n = round(0.8 * SR)
    buf[-fade_n:, :] *= np.linspace(1.0, 0.0, fade_n)[:, None]

    raw_wav = ROOT / "mix_raw.wav"
    sfx_wav = ROOT / "sfx_only.wav"
    sf.write(str(raw_wav), np.clip(buf, -0.99, 0.99), SR, subtype="PCM_24")

    # Master to -14.0 LUFS, tame 1.8kHz presence slightly (-2dB), hard true-peak ceiling -1.8dB so AAC never clips
    subprocess.run([
        "ffmpeg", "-y", "-i", str(raw_wav),
        "-af", "equalizer=f=1800:width_type=q:width=1.2:g=-2.0,loudnorm=I=-14.0:TP=-1.8:LRA=10.0,alimiter=limit=0.81:attack=2:release=50:level=disabled",
        "-ar", str(SR), "-c:a", "pcm_s24le", str(sfx_wav),
    ], check=True)

    (ROOT / "cues_placed.json").write_text(json.dumps(cues, indent=2))
    print(f"Built {sfx_wav} ({len(cues)} cues placed).")


if __name__ == "__main__":
    build()
