#!/usr/bin/env python3
"""Deterministic audio mixer for 986_20-dec-26_small_yes_heavy (60.00 s, 48 kHz stereo).

Sound map:
  S1  near-silence -> feather touch (0.95) -> GLASS CRACK BOOM (1.00, early peak) -> crackle (1.18)
  S2  room tone + soft low felt-piano bed under Zico / Leo dialogue
  S3  Maya's door + phone buzz (10.55) + chatter; phone buzz is the only loud event
  S4  board pop (15.55), 10 rising ticks (15.95..20.00), 10 feather thuds rising in weight (16.35..21.35),
      table creak (21.80)
  S5  lift top feather (23.30); low piano bed; ends into a hard 1.00 s designed silence (30.55-31.55)
  S6  breath (31.60), 3 felt-piano notes (31.95 / 32.45 / 32.95), NO sign pop (33.30), shake (35.05),
      warm piano pad under "No. Say... maybe."
  S7  floating feather (40.00), soft piano note (41.20), "table still whole" chime (46.60)
  S8  feather lands + warm resolved chord (51.10) that gently swells and fades to 60.00 (never cut hard)

Reads:
  - timeline.json
  - voice/zico.wav, voice/leo.wav, voice/maya.wav
  - audio/raw/*.wav (real CC0 / CC BY / Mixkit recordings)

Writes:
  - audio/cues_placed.json
  - audio/sfx_only.wav
  - audio/mix_raw.wav
  - audio/master.wav (two-pass ffmpeg loudnorm to -14.0 LUFS, <= -1.0 dBTP)
"""
import json
import subprocess
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy import signal

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "audio" / "raw"
OUT = ROOT / "audio"
SR = 48000

TL = json.loads((ROOT / "timeline.json").read_text(encoding="utf-8"))
DUR = float(TL["duration"])
N = round(DUR * SR)
EV = TL["events"]


def load_wav(name, mono=False):
    p = RAW / f"{name}.wav"
    if not p.exists():
        return None
    y, sr = sf.read(str(p), dtype="float64")
    if sr != SR:
        g = np.gcd(sr, SR)
        if y.ndim == 1:
            y = signal.resample_poly(y, SR // g, sr // g)
        else:
            y = np.stack([signal.resample_poly(y[:, ch], SR // g, sr // g) for ch in range(y.shape[1])], axis=1)
    if mono and y.ndim > 1:
        y = y.mean(axis=1)
    elif not mono and y.ndim == 1:
        y = np.stack([y, y], axis=1)
    elif not mono and y.shape[1] > 2:
        y = y[:, :2]
    pk = np.max(np.abs(y)) + 1e-9
    y = y / pk
    return y


def slice_or_loop(buf, dur_s, offset_s=0.0):
    n = max(1, round(dur_s * SR))
    if buf is None or len(buf) == 0:
        return np.zeros((n, 2), dtype=np.float64)
    start = int(round(offset_s * SR)) % len(buf)
    if len(buf) - start >= n:
        return buf[start : start + n].copy()
    out = np.zeros((n, 2), dtype=np.float64)
    pos = 0
    cur = start
    while pos < n:
        take = min(n - pos, len(buf) - cur)
        out[pos : pos + take] = buf[cur : cur + take]
        pos += take
        cur = 0
    return out


def env_fade(y, fi_s=0.02, fo_s=0.05):
    n = len(y)
    fi = min(round(fi_s * SR), n // 2)
    fo = min(round(fo_s * SR), n // 2)
    if fi > 1:
        y[:fi] *= np.linspace(0.0, 1.0, fi)[:, None]
    if fo > 1:
        y[-fo:] *= np.linspace(1.0, 0.0, fo)[:, None]
    return y


def pan_stereo(y, pan=0.0):
    l = np.sqrt(0.5 * (1.0 - np.clip(pan, -1, 1)))
    r = np.sqrt(0.5 * (1.0 + np.clip(pan, -1, 1)))
    out = y.copy()
    out[:, 0] *= l
    out[:, 1] *= r
    return out


def db(val):
    return 10.0 ** (val / 20.0)


def filter_lp(y, cutoff_hz):
    sos = signal.butter(2, cutoff_hz / (SR * 0.5), btype="low", output="sos")
    return signal.sosfiltfilt(sos, y, axis=0)


def filter_hp(y, cutoff_hz):
    sos = signal.butter(2, cutoff_hz / (SR * 0.5), btype="high", output="sos")
    return signal.sosfiltfilt(sos, y, axis=0)


def widen_stereo(y, delay_ms=14.0, width=1.45):
    d = max(1, int(round(delay_ms * 0.001 * SR)))
    out = y.copy()
    out[:, 1] = np.roll(out[:, 1], d)
    mid = 0.5 * (out[:, 0] + out[:, 1])
    side = 0.5 * (out[:, 0] - out[:, 1]) * width
    out[:, 0] = mid + side
    out[:, 1] = mid - side
    return out


# Preload raw recordings
CACHE = {}
for p in RAW.glob("*.wav"):
    CACHE[p.stem] = load_wav(p.stem, mono=False)

# Master buses (48 kHz stereo)
room_bus = np.zeros((N, 2), dtype=np.float64)
amb_bus = np.zeros((N, 2), dtype=np.float64)
sfx_bus = np.zeros((N, 2), dtype=np.float64)
mus_bus = np.zeros((N, 2), dtype=np.float64)
cues_placed = []


def place(bus, name, t0, dur_s, gain_db, pan=0.0, offset_s=0.0, fi=0.015, fo=0.06, lp=None, hp=None, label=None):
    buf = CACHE.get(name)
    if buf is None:
        return
    y = slice_or_loop(buf, dur_s, offset_s=offset_s)
    if lp:
        y = filter_lp(y, lp)
    if hp:
        y = filter_hp(y, hp)
    y = env_fade(y, fi, fo)
    y = pan_stereo(y, pan) * db(gain_db)
    s0 = max(0, round(t0 * SR))
    s1 = min(N, s0 + len(y))
    if s1 > s0:
        bus[s0:s1] += y[: s1 - s0]
        cues_placed.append({
            "t": round(t0, 3),
            "dur": round((s1 - s0) / SR, 3),
            "source": name,
            "label": label or name,
            "gain_db": gain_db,
            "pan": pan,
        })


# ---------------------------------------------------------------------------
# 1. Room tone always (never digital silence; stereo decorrelated, -25 dB floor)
# ---------------------------------------------------------------------------
rt = CACHE["room_tone"] if "room_tone" in CACHE else CACHE.get("wind_storm")
if rt is not None:
    y_rt = widen_stereo(slice_or_loop(rt, DUR, offset_s=0.0), delay_ms=28.0, width=1.6)
    room_bus += y_rt * db(-25.0)

# ---------------------------------------------------------------------------
# 2. Ambience beds (very low kitchen night air, no melody)
# ---------------------------------------------------------------------------
# quiet night kitchen air under everything (kept subtle so the 1 s silence reads as a drop)
place(amb_bus, "room_tone", 0.00, 30.55, -22.0, pan=-0.2, offset_s=4.0, fi=0.5, fo=0.25, lp=3200, label="kitchen_air_s1_s5")
place(amb_bus, "room_tone", 31.55, 28.45, -24.0, pan=0.2, offset_s=9.0, fi=0.25, fo=1.0, lp=3200, label="kitchen_air_s6_s8")
# S3: night street murmur sneaking in with Maya through the doorway
place(amb_bus, "crowd_murmur", 10.20, 4.95, -25.0, pan=0.55, fi=0.25, fo=0.45, lp=1600, label="doorway_murmur_s3")
# S8: soft dawn birds outside the window as the mood resolves
place(amb_bus, "dawn_birds", 51.60, 7.6, -21.0, pan=-0.35, fi=0.9, fo=1.6, lp=5200, label="dawn_birds_s8")

# ---------------------------------------------------------------------------
# 3. Hard SFX & Foley (placed on the exact frame of the visible event ±1 frame)
# ---------------------------------------------------------------------------
# S1 — feather touch (0.95) then GLASS CRACK BOOM (1.00) = the early peak
place(sfx_bus, "leaf_rustle", 0.93, 0.22, -20.0, offset_s=5.5, fi=0.004, fo=0.10, lp=5200, label="s01_feather_touch")
place(sfx_bus, "wood_knock", 1.00, 0.18, -7.0, offset_s=0.0, fi=0.001, fo=0.08, lp=700, label="s01_crack_boom_low")
place(sfx_bus, "sub_thud", 0.99, 0.55, -3.0, offset_s=0.0, fi=0.002, fo=0.28, lp=240, label="s01_crack_sub_boom")
place(sfx_bus, "glass_break", 1.00, 1.25, -3.5, offset_s=0.0, fi=0.001, fo=0.45, label="s01_glass_crack")
place(sfx_bus, "glass_break", 1.18, 0.55, -13.0, offset_s=0.55, fi=0.002, fo=0.25, lp=6500, label="s01_crack_branch_2")
place(sfx_bus, "leaf_rustle", 1.25, 0.35, -23.0, offset_s=1.2, fi=0.02, fo=0.20, lp=4200, label="s01_glass_crackle_tail")

# S3 — Maya through the doorway (10.25) + phone buzz in her hand (10.55)
place(sfx_bus, "cloth_flap", 10.25, 0.40, -19.0, pan=0.55, offset_s=0.2, fi=0.02, fo=0.16, lp=3800, label="s03_maya_step_in")
place(sfx_bus, "wood_knock", 10.26, 0.10, -24.0, pan=0.5, offset_s=0.5, fi=0.002, fo=0.05, lp=900, label="s03_door_tap")
place(sfx_bus, "phone_buzz", 10.55, 0.46, -9.5, pan=0.45, offset_s=0.02, fi=0.01, fo=0.07, hp=60, label="s03_phone_buzz")
place(sfx_bus, "phone_buzz", 11.08, 0.30, -14.0, pan=0.45, offset_s=0.10, fi=0.01, fo=0.08, hp=60, label="s03_phone_buzz_2")

# S4 — scoreboard pop (15.55), 10 ticks (15.95..20.00), 10 feather thuds rising weight (16.35..21.35), creak 21.80
place(sfx_bus, "stamp_paper", 15.55, 0.24, -13.0, offset_s=0.0, fi=0.002, fo=0.10, label="s04_board_in")
for i in range(10):
    ev = EV.get(f"s04_tick_{i+1}")
    if ev is None:
        continue
    place(
        sfx_bus, "marker_paper", ev, 0.16, -16.5 + 0.35 * i, pan=-0.10 + 0.02 * i,
        offset_s=0.415 * (i % 4), fi=0.002, fo=0.07, hp=300, label=f"s04_tick_{i+1}",
    )
for i in range(10):
    ev = EV.get(f"s04_thud_{i+1}")
    if ev is None:
        continue
    g = -21.0 + 1.15 * i  # -21 dB -> -10.6 dB: each feather lands heavier
    pan = -0.32 + 0.07 * i
    place(
        sfx_bus, "sub_thud", ev - 0.01, 0.30, g, pan=pan,
        offset_s=0.07 * (i % 5), fi=0.004, fo=0.16, lp=300 + 22 * i, label=f"s04_thud_{i+1}",
    )
    place(
        sfx_bus, "wood_knock", ev, 0.12, g - 2.0, pan=pan,
        offset_s=0.12 * (i % 4), fi=0.002, fo=0.06, lp=1200, label=f"s04_thud_tok_{i+1}",
    )
    place(
        sfx_bus, "leaf_rustle", ev + 0.01, 0.20, g - 8.0, pan=pan,
        offset_s=0.2 * i, fi=0.01, fo=0.10, hp=1200, lp=6500, label=f"s04_feather_settle_{i+1}",
    )
creak_t = EV.get("s04_creak", 21.80)
place(sfx_bus, "metal_creak", creak_t, 0.95, -10.5, pan=0.0, offset_s=0.12, fi=0.08, fo=0.30, lp=3800, label="s04_table_creak")
place(sfx_bus, "glass_break", creak_t + 0.22, 0.32, -20.0, offset_s=0.95, fi=0.01, fo=0.16, hp=2400, label="s04_crack_fine_tick")

# S5 — hand lifts the top feather (23.30)
place(sfx_bus, "leaf_rustle", 23.30, 0.38, -19.0, pan=-0.25, offset_s=2.4, fi=0.03, fo=0.16, lp=5200, label="s05_lift_feather")
place(sfx_bus, "cloth_flap", 23.28, 0.30, -24.0, pan=-0.3, offset_s=0.8, fi=0.03, fo=0.18, lp=2600, label="s05_sleeve_move")
place(sfx_bus, "glass_break", 24.05, 0.30, -26.0, offset_s=0.9, fi=0.01, fo=0.15, hp=2600, label="s05_glass_settle")

# S6 — breath at 31.60, three felt piano notes 31.95/32.45/32.95, NO sign 33.30, head shake 35.05
place(sfx_bus, "breath_in", 31.56, 0.72, -15.0, fi=0.05, fo=0.22, label="s06_zico_breath")
place(sfx_bus, "stamp_paper", 33.30, 0.20, -14.0, pan=0.25, offset_s=0.3, fi=0.002, fo=0.08, label="s06_nosign_pop")
place(sfx_bus, "cloth_flap", 35.05, 0.30, -22.0, pan=-0.15, offset_s=0.4, fi=0.03, fo=0.14, lp=3000, label="s06_head_shake")

# S7 — feather floats (40.00), soft piano note (41.20), table-whole chime (46.60)
place(sfx_bus, "cloth_flap", 40.00, 0.42, -23.0, pan=0.0, offset_s=0.5, fi=0.12, fo=0.2, lp=2200, label="s07_feather_float")
place(sfx_bus, "wood_chime", 46.60, 0.85, -14.5, pan=0.15, offset_s=0.0, fi=0.004, fo=0.40, label="s07_whole_chime")

# S8 — feather lands gently (51.10)
place(sfx_bus, "leaf_rustle", 51.07, 0.24, -21.0, offset_s=6.2, fi=0.004, fo=0.12, lp=4800, label="s08_feather_touch")
place(sfx_bus, "sub_thud", 51.10, 0.24, -22.0, offset_s=0.2, fi=0.004, fo=0.14, lp=220, label="s08_soft_land")
place(sfx_bus, "wood_chime", 56.20, 0.55, -23.0, pan=0.45, offset_s=0.2, fi=0.01, fo=0.35, label="s08_maya_wave_chime")

# ---------------------------------------------------------------------------
# 4. Music (felt piano / harp, real recordings, never cut hard)
# ---------------------------------------------------------------------------
# S2 gentle questioning bed
place(mus_bus, "felt_piano", 3.30, 6.70, -16.5, offset_s=2.0, fi=0.6, fo=0.7, label="mus_s2_question")
# S4 tension under the pile (starts after first thud, swells slightly)
place(mus_bus, "felt_piano", 16.30, 6.05, -15.0, offset_s=16.0, fi=0.5, fo=0.5, label="mus_s4_weight")
# S5 low sad bed
place(mus_bus, "felt_piano", 22.60, 7.85, -17.0, offset_s=22.0, fi=0.5, fo=0.35, label="mus_s5_bottom")
# S6: exactly three felt piano notes at 31.95 / 32.45 / 32.95 (different offsets = three distinct notes)
for i, tkey in enumerate(("s06_note_1", "s06_note_2", "s06_note_3")):
    place(mus_bus, "felt_piano", EV.get(tkey, 31.95 + 0.5 * i), 1.35, -13.0, offset_s=4.5 + 1.9 * i, fi=0.004, fo=0.9, label=f"mus_s6_note_{i+1}")
# S6 warm pad returns under "No. Say... maybe." (35.4 -> 39.7)
place(mus_bus, "harp_calm", 35.40, 4.20, -18.0, offset_s=4.0, fi=0.6, fo=0.5, label="mus_s6_maybe_pad")
# S7 soft piano note at 41.20 + warm harp bed
place(mus_bus, "felt_piano", EV.get("s07_piano", 41.20), 1.45, -12.5, offset_s=8.2, fi=0.004, fo=0.95, label="mus_s7_piano_note")
place(mus_bus, "harp_calm", 42.00, 8.10, -17.0, offset_s=12.0, fi=0.7, fo=0.6, label="mus_s7_whole_pad")
# S8 warm resolved chord from the landing (51.10) that swells and fades gently to the end (never cut hard)
place(mus_bus, "harp_calm", 50.40, 9.60, -14.5, offset_s=18.0, fi=0.9, fo=1.6, label="mus_s8_warm_resolve")
place(mus_bus, "felt_piano", 51.10, 2.0, -16.0, offset_s=11.4, fi=0.005, fo=1.4, label="mus_s8_chord_land")

# Stereo widen beds cleanly
amb_bus = widen_stereo(amb_bus, delay_ms=16.0, width=1.45)
mus_bus = widen_stereo(mus_bus, delay_ms=11.0, width=1.35)

# Designed silence 30.55-31.55 (1.00 s): zero amb + sfx + mus (room-tone floor remains)
SIL_A, SIL_B = 30.55, 31.55
a, b = round(SIL_A * SR), round(SIL_B * SR)
fade = round(0.04 * SR)
for bus in (amb_bus, sfx_bus, mus_bus):
    bus[a:b] = 0.0
    bus[a - fade : a] *= np.linspace(1.0, 0.0, fade)[:, None]
    bus[b : b + fade] *= np.linspace(0.0, 1.0, fade)[:, None]

# ---------------------------------------------------------------------------
# 5. Voice stems (48 kHz mono -> stereo centre, HPF 80 Hz, soft 3:1 compression)
# ---------------------------------------------------------------------------
voice_mono = np.zeros(N, dtype=np.float64)
for spk in ("zico", "leo", "maya"):
    vp = ROOT / "voice" / f"{spk}.wav"
    if vp.exists():
        v, sr = sf.read(str(vp), dtype="float64")
        if v.ndim > 1:
            v = v.mean(axis=1)
        m = min(N, len(v))
        voice_mono[:m] += v[:m]

if np.max(np.abs(voice_mono)) > 1e-6:
    voice_mono = filter_hp(voice_mono[:, None], 80.0)[:, 0]
    thr = db(-14.0)
    env = np.abs(voice_mono)
    sos_env = signal.butter(1, 15.0 / (SR * 0.5), btype="low", output="sos")
    env = np.maximum(signal.sosfiltfilt(sos_env, env), 1e-6)
    gr = np.where(env > thr, (thr + (env - thr) / 3.0) / env, 1.0)
    voice_mono *= gr
    voice_mono *= db(-2.5) / (np.max(np.abs(voice_mono)) + 1e-9)

# Dialogue sidechain ducking (-6 dB on music, -3 dB on ambience while speaking)
v_env = np.abs(voice_mono)
sos_duck = signal.butter(1, 4.0 / (SR * 0.5), btype="low", output="sos")
v_env = signal.sosfiltfilt(sos_duck, v_env)
talking = np.clip((v_env - 0.015) / 0.04, 0.0, 1.0)
mus_duck = 1.0 - talking * (1.0 - db(-6.0))
amb_duck = 1.0 - talking * (1.0 - db(-3.0))

voice_st = np.stack([voice_mono, voice_mono], axis=1)
# S1 early peak: let the glass crack boom sit above everything else in the mix (no limiter yet)
sfx_only = room_bus + amb_bus * amb_duck[:, None] + sfx_bus
mix = sfx_only + mus_bus * mus_duck[:, None] + voice_st

# Prevent pre-master clipping (soft knee at 0.92)
pk = np.max(np.abs(mix))
if pk > 0.92:
    mix *= 0.92 / pk

sf.write(str(OUT / "sfx_only.wav"), np.clip(sfx_only, -0.98, 0.98), SR, subtype="PCM_24")
sf.write(str(OUT / "mix_raw.wav"), mix, SR, subtype="PCM_24")
(OUT / "cues_placed.json").write_text(json.dumps(cues_placed, indent=2), encoding="utf-8")

# Two-pass ffmpeg loudnorm to -14.0 LUFS, true peak <= -1.0 dBTP, LRA target 7
p1 = subprocess.run(
    ["ffmpeg", "-y", "-i", str(OUT / "mix_raw.wav"), "-af", "loudnorm=I=-14.0:TP=-1.2:LRA=7:print_format=json", "-f", "null", "-"],
    capture_output=True, text=True,
)
js_start = p1.stderr.rfind("{")
js_end = p1.stderr.rfind("}") + 1
stats = json.loads(p1.stderr[js_start:js_end])
af2 = (
    f"loudnorm=I=-14.0:TP=-1.2:LRA=7:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}"
    f":measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:linear=true"
)
subprocess.run(
    ["ffmpeg", "-y", "-loglevel", "error", "-i", str(OUT / "mix_raw.wav"), "-af", af2, "-ar", "48000", "-c:a", "pcm_s24le", str(OUT / "master.wav")],
    check=True,
)
print(f"DONE! Mastered {OUT / 'master.wav'} ({len(cues_placed)} cues placed, input_i={stats['input_i']} LUFS)")
