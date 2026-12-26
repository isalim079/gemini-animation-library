#!/usr/bin/env python3
"""Build timeline.json, SRT, cues_report.json, and Mix.wav (-14.0 LUFS) for Can You Spot All 15 Changes? (300.00s, 30 fps, 9,000 frames)."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import pyloudnorm as pyln

ROOT = Path(__file__).resolve().parent.parent
WS = ROOT.parent.parent.parent
DEST = WS / "output_video" / "mind_fable" / ROOT.name
DEST.mkdir(parents=True, exist_ok=True)
SFX = WS / "skills" / "sfx_library"
S981 = WS / "big_brother" / "stories" / "981_22-dec-26_dads_number_illustrated" / "assets" / "audio"

RATE = 48000
FPS = 30
DUR = 300.0
N_SAMPLES = int(RATE * DUR)
N_FRAMES = int(FPS * DUR)

lines_cfg = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
aligned = json.loads((ROOT / "voice" / "aligned.json").read_text(encoding="utf-8"))

voice_bus = np.zeros((N_SAMPLES, 2), dtype=np.float32)
bgm_bus = np.zeros((N_SAMPLES, 2), dtype=np.float32)
sfx_bus = np.zeros((N_SAMPLES, 2), dtype=np.float32)
amb_bus = np.zeros((N_SAMPLES, 2), dtype=np.float32)
zico_env = np.zeros(N_SAMPLES, dtype=np.float32)
leo_env = np.zeros(N_SAMPLES, dtype=np.float32)


def load_wav(path: Path) -> np.ndarray:
    x, sr = sf.read(str(path), always_2d=True, dtype="float32")
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    elif x.shape[1] > 2:
        x = x[:, :2]
    if sr != RATE:
        x = signal.resample_poly(x, RATE, sr, axis=0).astype(np.float32)
    return x


def fade(x: np.ndarray, a: float = 0.008, r: float = 0.015) -> np.ndarray:
    y = x.copy()
    for view, d in ((y, a), (y[::-1], r)):
        n = min(len(y) // 2, round(RATE * d))
        if n > 0:
            view[:n] *= (np.sin(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]
    return y


def filt(x: np.ndarray, cut: float, mode: str = "lowpass") -> np.ndarray:
    sos = signal.butter(2, cut, fs=RATE, btype=mode, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def put(bus: np.ndarray, x: np.ndarray, sec: float, pan: float = 0.0):
    i = round(sec * RATE)
    if i >= len(bus) or i + len(x) <= 0:
        return
    s0 = max(0, -i)
    d0 = max(0, i)
    n = min(len(x) - s0, len(bus) - d0)
    if n <= 0:
        return
    g = np.sqrt([max(0.0, 1.0 - pan), max(0.0, 1.0 + pan)]).astype(np.float32)
    bus[d0:d0 + n] += x[s0:s0 + n] * g


def hz(midi: float) -> float:
    return 440.0 * (2.0 ** ((midi - 69.0) / 12.0))


# ---------------------------------------------------------------------------
# 1. Place all 56 Zico & Leo voice lines with collision-free spacing + RMS
# ---------------------------------------------------------------------------
meter = pyln.Meter(RATE)
captions = []
voices_meta = []
prev_end = 0.0

for ln in lines_cfg:
    lid = ln["id"]
    al = aligned[lid]
    t0 = max(float(ln["t"]), prev_end + 0.22)
    if t0 + al["dur"] > DUR - 0.35:
        t0 = max(prev_end + 0.12, DUR - 0.35 - al["dur"])
    wav = load_wav(ROOT / "voice" / "selected" / f"{lid}.wav")
    # Trim any trailing run-on beyond the last aligned word + 0.16s
    max_sec = min(al["dur"], al["words"][-1][2] + 0.16) if al["words"] else al["dur"]
    wav = wav[:int(max_sec * RATE)]
    eff_dur = len(wav) / RATE
    wav = filt(wav, 90, "highpass")
    rms = float(np.sqrt(np.mean(wav ** 2)) + 1e-9)
    wav = fade(wav * (0.16 / rms), 0.01, 0.02)
    pan = -0.08 if ln["speaker"] == "zico" else 0.08
    put(voice_bus, wav, t0, pan=pan)

    i0 = round(t0 * RATE)
    mono = np.abs(wav).mean(axis=1)
    n = min(len(mono), N_SAMPLES - i0)
    if n > 0:
        if ln["speaker"] == "zico":
            zico_env[i0:i0 + n] = np.maximum(zico_env[i0:i0 + n], mono[:n])
        else:
            leo_env[i0:i0 + n] = np.maximum(leo_env[i0:i0 + n], mono[:n])

    kw = ln["kw"].lower()
    words = []
    for tok, a, b in al["words"]:
        words.append({"w": tok, "t0": round(t0 + a, 3), "t1": round(t0 + b, 3), "k": tok.lower() == kw})
    captions.append({
        "id": lid,
        "speaker": ln["speaker"],
        "t0": words[0]["t0"],
        "t1": round(words[-1]["t1"] + 0.12, 3),
        "words": words,
    })
    voices_meta.append({"id": lid, "speaker": ln["speaker"], "text": ln["text"], "t0": round(t0, 3), "dur": round(eff_dur, 3)})
    prev_end = t0 + eff_dur


def downsample_rms(env: np.ndarray) -> list:
    sm = uniform_filter1d(env, size=int(0.04 * RATE))
    pk = float(np.max(sm) + 1e-9)
    spf = RATE // FPS
    return [round(min(1.0, float(np.mean(sm[f * spf:(f + 1) * spf]) / pk) * 1.5), 3) for f in range(N_FRAMES)]


# ---------------------------------------------------------------------------
# 2. Gentle studio room tone across 5:00
# ---------------------------------------------------------------------------
room = load_wav(S981 / "room.flac")
reps = int(np.ceil(N_SAMPLES / len(room))) + 1
room = np.tile(room, (reps, 1))[:N_SAMPLES]
room = filt(filt(room, 100, "highpass"), 2800, "lowpass") * 0.06
put(amb_bus, fade(room, 0.4, 0.8), 0.0)

# ---------------------------------------------------------------------------
# 3. Playful, Non-Distracting Game-Show BGM (300s, round-adaptive C/G/F major!)
# ---------------------------------------------------------------------------
def add_marimba(t0: float, midi: float, dur: float, amp: float, pan: float = 0.0):
    i0 = int(t0 * RATE)
    n = min(int(dur * RATE), N_SAMPLES - i0)
    if i0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float64) / RATE
    f = hz(midi)
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / (dur * 0.45))
    w = np.sin(2 * np.pi * f * t) + 0.16 * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t / 0.03)
    sig = (w * env * amp).astype(np.float32)
    gL, gR = np.sqrt(max(0.0, 1.0 - pan)), np.sqrt(max(0.0, 1.0 + pan))
    bgm_bus[i0:i0 + n, 0] += sig * gL
    bgm_bus[i0:i0 + n, 1] += sig * gR


def add_pizz(t0: float, midi: float, amp: float):
    i0 = int(t0 * RATE)
    n = min(int(0.28 * RATE), N_SAMPLES - i0)
    if i0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float64) / RATE
    f = hz(midi)
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / 0.11)
    w = np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05)
    sig = (w * env * amp).astype(np.float32)
    bgm_bus[i0:i0 + n, 0] += sig
    bgm_bus[i0:i0 + n, 1] += sig


# Generate cheerful 4-bar marimba/pizz game-show groove across 0..299.2s (subtle during searches, lively in reveals & outro)
SEARCH_SPANS = [(6.0, 13.0), (29.0, 51.0), (80.0, 105.0), (137.0, 165.0), (201.0, 233.0)]
def in_search(sec: float) -> bool:
    return any(a <= sec < b for a, b in SEARCH_SPANS)

# Major-key progressions shift slightly per round for freshness!
ROUND_SCALES = [
    [60, 64, 67, 72, 67, 64, 62, 67], # R1 C major
    [62, 66, 69, 74, 69, 66, 64, 69], # R2 D major (sporty ballpark)
    [65, 69, 72, 77, 72, 69, 67, 72], # R3 F major (investigative hallway)
    [67, 71, 74, 79, 74, 71, 69, 74], # R4 G major (focused grocery)
    [60, 64, 67, 71, 72, 67, 64, 69], # R5 Cmaj7 adventurous county fair
]

beat = 0.50  # 120 BPM crisp light pulse
step = 0
t_cur = 0.0
while t_cur < 298.8:
    r_idx = 0 if t_cur < 29 else (1 if t_cur < 80 else (2 if t_cur < 137 else (3 if t_cur < 201 else 4)))
    sc = ROUND_SCALES[r_idx]
    searching = in_search(t_cur)
    amp_m = 0.045 if searching else 0.075
    amp_p = 0.048 if searching else 0.075
    m_note = sc[step % len(sc)]
    if step % 2 == 0 or not searching:
        add_marimba(t_cur, m_note, 0.38, amp_m, pan=-0.12 if step % 2 == 0 else 0.12)
    if step % 2 == 0:
        bass_note = sc[0] - 12 if (step % 8) < 4 else sc[0] - 5
        add_pizz(t_cur, bass_note, amp_p)
    t_cur += beat
    step += 1

# Playful final sting at 298.8s after Leo's straw joke
for m, p in [(60, -0.2), (64, -0.05), (67, 0.08), (72, 0.2)]:
    add_marimba(298.8, m, 1.1, 0.10, p)

# ---------------------------------------------------------------------------
# 4. Game-Show UI & Reveal SFX (synced to Master Timing Appendix!)
# ---------------------------------------------------------------------------
tick = load_wav(SFX / "foley/clock_tick.mp3")
chime = load_wav(SFX / "ui/soft_chime.mp3")
click = load_wav(SFX / "ui/phone_click.mp3")
whoosh = load_wav(SFX / "foley/whoosh_soft.mp3")
cues = []

def add_sfx(name: str, src: np.ndarray, t0: float, gain: float, dur: float = 0.35, pan: float = 0.0):
    seg = fade(src[:int(dur * RATE)], 0.003, min(0.08, dur * 0.3)) * gain
    put(sfx_bus, seg, t0, pan=pan)
    cues.append({"name": name, "t": round(t0, 3), "frame": round(t0 * FPS)})

# Intro whoosh & pops
add_sfx("intro_whoosh", whoosh, 0.02, 0.28, 0.45)
add_sfx("intro_pop_1", click, 0.35, 0.26, 0.15)
add_sfx("intro_pop_2", click, 2.75, 0.26, 0.15)

# Subtle search countdown ticks (last 5 seconds of each search period)
for r_i, (sa, sb) in enumerate(SEARCH_SPANS, 1):
    add_sfx(f"r{r_i}_transition", whoosh, max(0.0, sa - 0.15), 0.25, 0.40)
    for k in range(5):
        add_sfx(f"r{r_i}_tick_{5-k}", filt(tick, 700, "highpass"), sb - 5.0 + k, 0.26, 0.14)

# All 15 difference reveal chimes & magnification pops (exact Master Timing Appendix!)
REVEAL_TIMES = [
    13.0, 15.0, 19.0,    # R1
    51.0, 55.0, 61.0,    # R2
    105.0, 114.0, 119.0, # R3
    165.0, 176.0, 183.0, # R4
    233.0, 240.0, 258.7, # R5 (NO chime on 248.7 straw callback!)
]
for idx, rt in enumerate(REVEAL_TIMES, 1):
    add_sfx(f"reveal_chime_{idx}", chime, rt + 0.15, 0.32, 0.50)
    add_sfx(f"reveal_pop_{idx}", click, rt + 0.40, 0.22, 0.14)

# Round 5 Straw Callback comedic boing at 252.2s (NO correct-answer chime!)
d_b = 0.34
tb = np.arange(int(d_b * RATE), dtype=np.float64) / RATE
fb = 190.0 + 220.0 * (1.0 - np.exp(-tb / 0.09)) + 28.0 * np.sin(2 * np.pi * 15 * tb) * np.exp(-tb / 0.18)
boing = (np.sin(2 * np.pi * np.cumsum(fb) / RATE) * (1 - np.exp(-tb / 0.008)) * np.exp(-tb / 0.15) * 0.24).astype(np.float32)
put(sfx_bus, np.stack([boing, boing], axis=1), 252.20, pan=0.10)
cues.append({"name": "r5_straw_comedic_boing", "t": 252.2, "frame": round(252.2 * FPS)})

# Final scoreboard flip & outro whoosh
add_sfx("final_score_chime", chime, 278.0, 0.38, 0.65)
add_sfx("outro_whoosh", whoosh, 288.0, 0.28, 0.45)

# ---------------------------------------------------------------------------
# 5. Duck BGM under speech (~4.5 dB) & master to -14.0 LUFS
# ---------------------------------------------------------------------------
sp = np.abs(voice_bus).mean(axis=1)
env = uniform_filter1d(maximum_filter1d(sp, size=int(0.08 * RATE)), size=int(0.22 * RATE))
duck = np.clip(env / (np.percentile(env, 98) + 1e-6), 0.0, 1.0)
bgm_bus *= (1.0 - 0.42 * duck)[:, None]

mix = voice_bus + bgm_bus + sfx_bus + amb_bus
ceil = 10 ** (-2.0 / 20.0)
for _ in range(3):
    lufs = meter.integrated_loudness(mix)
    mix *= 10 ** ((-14.0 - lufs) / 20.0)
    pk = float(np.max(np.abs(mix)))
    if pk > ceil:
        mix = np.tanh(mix / ceil) * ceil

final_lufs = meter.integrated_loudness(mix)
final_peak = 20.0 * np.log10(float(np.max(np.abs(mix))) + 1e-12)
sf.write(DEST / "Mix.wav", mix, RATE, subtype="PCM_24")
sf.write(ROOT / "audio" / "Mix.wav", mix, RATE, subtype="PCM_24")

tl = {
    "title": "Can You Spot All 15 Changes? Easy to Hard",
    "fps": FPS,
    "duration": DUR,
    "frames": N_FRAMES,
    "captions": captions,
    "voices": voices_meta,
    "rms": {"zico": downsample_rms(zico_env), "leo": downsample_rms(leo_env)},
}
(ROOT / "timeline.json").write_text(json.dumps(tl, indent=2) + "\n", encoding="utf-8")
cues_report = {
    "title": tl["title"],
    "fps": FPS,
    "duration": DUR,
    "frames": N_FRAMES,
    "mix_lufs": round(float(final_lufs), 2),
    "mix_peak_dbfs": round(float(final_peak), 2),
    "voices": len(voices_meta),
    "cues": cues,
}
(DEST / "cues_report.json").write_text(json.dumps(cues_report, indent=2) + "\n", encoding="utf-8")


def fmt_srt(t: float) -> str:
    ms = round(max(0.0, t) * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


(ROOT / "out").mkdir(exist_ok=True)
srt = [f"{i}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'])}\n{' '.join(w['w'] for w in c['words'])}\n" for i, c in enumerate(captions, 1)]
(ROOT / "out" / "Can_You_Spot_All_15_Changes.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"DONE build_audio.py -> Mix.wav {final_lufs:.2f} LUFS, peak {final_peak:.2f} dBFS, {len(voices_meta)} lines, {len(cues)} SFX cues")
