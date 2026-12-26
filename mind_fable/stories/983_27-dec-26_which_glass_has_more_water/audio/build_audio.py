#!/usr/bin/env python3
"""Build timeline.json, SRT captions, cues_placed.json, and mix_raw.wav for Which Glass Has More Water? (15.00s seamless loop, 60 fps)."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

ROOT = Path(__file__).resolve().parent.parent
WS = ROOT.parent.parent.parent
SFX = WS / "skills" / "sfx_library"
S981 = WS / "big_brother" / "stories" / "981_22-dec-26_dads_number_illustrated" / "assets" / "audio"

RATE = 48000
FPS = 60
DUR = 15.0
N_SAMPLES = int(RATE * DUR)
N_FRAMES = int(FPS * DUR)

lines_cfg = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
aligned = json.loads((ROOT / "voice" / "aligned.json").read_text(encoding="utf-8"))

mix = np.zeros((N_SAMPLES, 2), dtype=np.float32)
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
# 1. Place Zico & Leo voices with clean timing + 60fps mouth RMS envelopes
# ---------------------------------------------------------------------------
PLACEMENTS = {
    "L01": 0.25,   # Zico: "Which glass has more?" (1.55s -> 1.80s, 0.75s pause)
    "L02": 2.55,   # Leo:  "Tall one. Easy." (1.43s -> 3.98s)
    "L03": 10.95,  # Zico: "Same water. Tall tricked you." (2.02s -> 12.97s)
    "L04": 13.12,  # Leo:  "Again?" (0.61s -> 13.73s)
}

captions = []
voices_meta = []
for ln in lines_cfg:
    lid = ln["id"]
    t0 = PLACEMENTS[lid]
    al = aligned[lid]
    wav = load_wav(ROOT / "voice" / "selected" / f"{lid}.wav")
    wav = filt(wav, 90, "highpass")
    rms = float(np.sqrt(np.mean(wav ** 2)) + 1e-9)
    wav = fade(wav * (0.18 / rms), 0.01, 0.02)
    pan = -0.10 if ln["speaker"] == "zico" else 0.12
    put(voice_bus, wav, t0, pan=pan)

    # Mouth RMS envelope for lip-sync
    i0 = round(t0 * RATE)
    mono = np.abs(wav).mean(axis=1)
    n = min(len(mono), N_SAMPLES - i0)
    if n > 0:
        if ln["speaker"] == "zico":
            zico_env[i0:i0 + n] = np.maximum(zico_env[i0:i0 + n], mono[:n])
        else:
            leo_env[i0:i0 + n] = np.maximum(leo_env[i0:i0 + n], mono[:n])

    kw = ln["keyword"].lower()
    words = []
    for tok, a, b in al["words"]:
        wa = round(t0 + a, 3)
        wb = round(t0 + b, 3)
        words.append({"w": tok, "t0": wa, "t1": wb, "k": tok.lower() == kw})
    captions.append({
        "id": lid,
        "speaker": ln["speaker"],
        "t0": words[0]["t0"],
        "t1": round(words[-1]["t1"] + 0.14, 3),
        "words": words,
    })
    voices_meta.append({
        "id": lid,
        "speaker": ln["speaker"],
        "text": ln["caption"],
        "heard": al["heard"],
        "t0": t0,
        "dur": al["dur"],
    })


def downsample_rms(env: np.ndarray) -> list:
    sm = uniform_filter1d(env, size=int(0.03 * RATE))
    pk = float(np.max(sm) + 1e-9)
    out = []
    spf = RATE // FPS
    for f in range(N_FRAMES):
        v = float(np.mean(sm[f * spf:(f + 1) * spf]) / pk)
        out.append(round(min(1.0, v * 1.45), 3))
    return out


# ---------------------------------------------------------------------------
# 2. Subtle studio room tone (seamless loopable)
# ---------------------------------------------------------------------------
room = load_wav(S981 / "room.flac")
reps = int(np.ceil(N_SAMPLES / len(room))) + 1
room = np.tile(room, (reps, 1))[:N_SAMPLES]
room = filt(filt(room, 100, "highpass"), 2800, "lowpass") * 0.08
put(amb_bus, room, 0.0)

# ---------------------------------------------------------------------------
# 3. Playful, Curious Game-Show BGM (Wood, Breath & Felt — Marimba/Kalimba/Pizz)
#    0.0–2.5: playful curious game-show pulse
#    2.5–4.0: cheeky bounce under Leo's guess
#    4.0–7.0: lowers softly for countdown ticks
#    7.0–11.0: lowers further to highlight realistic water pouring
#    11.0–13.5: upbeat reveal chord + bouncy lift
#    13.5–15.0: rising musical pickup note connecting seamlessly to t = 0.00!
# ---------------------------------------------------------------------------
def add_marimba(t0: float, midi: float, dur: float, amp: float, pan: float = 0.0):
    i0 = int(t0 * RATE)
    n = min(int(dur * RATE), N_SAMPLES - i0)
    if i0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float64) / RATE
    f = hz(midi)
    env = (1.0 - np.exp(-t / 0.003)) * np.exp(-t / (dur * 0.42))
    w = np.sin(2 * np.pi * f * t) + 0.18 * np.sin(2 * np.pi * 4.0 * f * t) * np.exp(-t / 0.035)
    sig = (w * env * amp).astype(np.float32)
    gL, gR = np.sqrt(max(0.0, 1.0 - pan)), np.sqrt(max(0.0, 1.0 + pan))
    bgm_bus[i0:i0 + n, 0] += sig * gL
    bgm_bus[i0:i0 + n, 1] += sig * gR


def add_pizz(t0: float, midi: float, amp: float, pan: float = 0.0):
    i0 = int(t0 * RATE)
    n = min(int(0.32 * RATE), N_SAMPLES - i0)
    if i0 < 0 or n <= 0:
        return
    t = np.arange(n, dtype=np.float64) / RATE
    f = hz(midi)
    env = (1.0 - np.exp(-t / 0.004)) * np.exp(-t / 0.11)
    w = np.sin(2 * np.pi * f * t) + 0.30 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.05)
    sig = (w * env * amp).astype(np.float32)
    gL, gR = np.sqrt(max(0.0, 1.0 - pan)), np.sqrt(max(0.0, 1.0 + pan))
    bgm_bus[i0:i0 + n, 0] += sig * gL
    bgm_bus[i0:i0 + n, 1] += sig * gR


# Scene 1–2 playful curious marimba & pizz bass (0.0–4.0s)
notes_s12 = [
    (0.00, 72, 0.11, -0.15), (0.375, 76, 0.09, 0.15), (0.75, 79, 0.10, -0.10), (1.125, 76, 0.08, 0.10),
    (1.50, 74, 0.10, -0.15), (1.875, 79, 0.09, 0.15), (2.25, 76, 0.10, 0.00),
    (2.625, 72, 0.09, -0.15), (3.00, 76, 0.10, 0.15), (3.375, 79, 0.09, -0.10), (3.75, 81, 0.08, 0.10),
]
for t0, m, a, p in notes_s12:
    add_marimba(t0, m, 0.45, a, p)
for t0, m in [(0.0, 48), (0.75, 55), (1.50, 50), (2.25, 55), (3.00, 48), (3.75, 55)]:
    add_pizz(t0, m, 0.11, -0.05)

# Scene 3 subtle low pulse during countdown (4.0–7.0s)
for t0, m in [(4.0, 48), (5.0, 50), (6.0, 52)]:
    add_pizz(t0, m, 0.06, 0.0)

# Scene 4 very soft bed under water pouring (7.0–11.0s)
for t0, m in [(7.2, 60), (8.2, 64), (9.2, 62), (10.2, 67)]:
    add_marimba(t0, m, 0.65, 0.045, 0.0)

# Scene 5 upbeat comedic reveal accent + lift (11.0–13.5s)
for m, p in [(60, -0.2), (64, -0.05), (67, 0.08), (72, 0.2)]:
    add_marimba(10.98, m, 0.85, 0.11, p)
notes_s5 = [
    (11.40, 76, 0.10, -0.15), (11.75, 79, 0.11, 0.15), (12.10, 84, 0.12, 0.0),
    (12.50, 79, 0.09, -0.12), (12.90, 81, 0.10, 0.12), (13.25, 79, 0.09, 0.0),
]
for t0, m, a, p in notes_s5:
    add_marimba(t0, m, 0.45, a, p)
for t0, m in [(11.0, 48), (11.75, 55), (12.50, 53), (13.25, 55)]:
    add_pizz(t0, m, 0.11, 0.0)

# Scene 6 rising musical pickup connecting seamlessly into t = 0.00 (C5)!
pickup = [(13.70, 67, 0.09), (14.05, 69, 0.10), (14.40, 71, 0.11), (14.72, 74, 0.10)]
for t0, m, a in pickup:
    add_marimba(t0, m, 0.38, a, 0.0)
add_pizz(14.25, 55, 0.10, 0.0)

# ---------------------------------------------------------------------------
# 4. Crisp Material SFX synced to exact action frames!
# ---------------------------------------------------------------------------
cues = []

def log_cue(name: str, t0: float, src: str):
    cues.append({"name": name, "t": round(t0, 3), "frame": round(t0 * FPS), "source": src})

# S1: Two soft glass taps (0.18s & 0.52s)
spoon = load_wav(SFX / "foley/spoon_bowl.mp3")
for idx, t0 in enumerate([0.18, 0.52]):
    seg = fade(filt(spoon[:int(0.24 * RATE)], 1400, "highpass"), 0.003, 0.08) * 0.28
    put(sfx_bus, seg, t0, pan=-0.16 if idx == 0 else 0.16)
    log_cue(f"glass_tap_{idx+1}", t0, "skills/sfx_library/foley/spoon_bowl.mp3")

# S2: Quick pop when Leo points (2.60s)
click = load_wav(SFX / "ui/phone_click.mp3")
put(sfx_bus, fade(click[:int(0.18 * RATE)], 0.002, 0.04) * 0.34, 2.60, pan=0.18)
log_cue("leo_point_pop", 2.60, "skills/sfx_library/ui/phone_click.mp3")

# S3: Three gentle countdown ticks (4.00s, 5.00s, 6.00s)
tick = load_wav(SFX / "foley/clock_tick.mp3")
for idx, t0 in enumerate([4.00, 5.00, 6.00]):
    seg = fade(filt(tick[:int(0.16 * RATE)], 600, "highpass"), 0.003, 0.04) * 0.38
    put(sfx_bus, seg, t0, pan=0.0)
    log_cue(f"countdown_tick_{3-idx}", t0, "skills/sfx_library/foley/clock_tick.mp3")

# S4: Realistic water-pouring sounds (tall glass 7.50–8.95s, short glass 9.10–10.55s)
# Synthesized physical liquid-column resonance: filtered turbulent stream + rising cup resonance + micro-bubbles!
def make_water_pour(dur: float, seed: int) -> np.ndarray:
    rng = np.random.default_rng(seed)
    n = int(dur * RATE)
    t = np.arange(n, dtype=np.float64) / RATE
    u = t / dur
    noise = rng.standard_normal(n)
    # Broadband splash stream (bandpass 900–4800 Hz)
    sos_bp = signal.butter(3, [900, 4800], fs=RATE, btype="bandpass", output="sos")
    stream = signal.sosfilt(sos_bp, noise) * 0.18
    # Rising pitch hollow-cup resonance (320 Hz -> 820 Hz as water level rises!)
    f_res = 320.0 + 500.0 * (u ** 1.35)
    ph = 2 * np.pi * np.cumsum(f_res) / RATE
    mod = signal.sosfilt(signal.butter(2, 35, fs=RATE, btype="lowpass", output="sos"), rng.standard_normal(n))
    glug = np.sin(ph + mod * 2.4) * (0.20 + 0.18 * np.abs(mod))
    # Random micro-bubble chirps
    bubbles = np.zeros(n, dtype=np.float64)
    for _ in range(int(dur * 28)):
        bi = int(rng.uniform(0.04, dur - 0.06) * RATE)
        bn = int(rng.uniform(0.012, 0.028) * RATE)
        bt = np.arange(bn) / RATE
        bf0 = rng.uniform(550, 1400) + 450 * (bi / n)
        bph = 2 * np.pi * (bf0 * bt + 0.5 * 3200 * bt * bt)
        benv = np.sin(np.pi * bt / (bn / RATE)) ** 2
        if bi + bn < n:
            bubbles[bi:bi + bn] += np.sin(bph) * benv * rng.uniform(0.06, 0.14)
    mono = (stream + glug * 0.35 + bubbles).astype(np.float32)
    env = np.minimum(1.0, t / 0.08) * np.minimum(1.0, (dur - t) / 0.12)
    mono *= env.astype(np.float32)
    return np.stack([mono, mono], axis=1)

put(sfx_bus, make_water_pour(1.42, 401) * 0.58, 7.52, pan=-0.18)
log_cue("water_pour_tall", 7.52, "procedural_liquid_resonance")
put(sfx_bus, make_water_pour(1.42, 402) * 0.58, 9.12, pan=0.18)
log_cue("water_pour_short", 9.12, "procedural_liquid_resonance")

# S4: Two matching confirmation chimes (9.00s & 10.65s)
chime = load_wav(SFX / "ui/soft_chime.mp3")
for idx, t0 in enumerate([9.00, 10.65]):
    seg = fade(chime[:int(0.55 * RATE)], 0.004, 0.14) * 0.34
    put(sfx_bus, seg, t0, pan=-0.16 if idx == 0 else 0.16)
    log_cue(f"equal_chime_{idx+1}", t0, "skills/sfx_library/ui/soft_chime.mp3")

# S5: Light comedic boing on Leo's reaction (12.55s)
def make_boing() -> np.ndarray:
    d = 0.34
    n = int(d * RATE)
    t = np.arange(n, dtype=np.float64) / RATE
    f = 210.0 + 260.0 * (1.0 - np.exp(-t / 0.09)) + 34.0 * np.sin(2 * np.pi * 16.0 * t) * np.exp(-t / 0.18)
    ph = 2 * np.pi * np.cumsum(f) / RATE
    env = (1.0 - np.exp(-t / 0.008)) * np.exp(-t / 0.14)
    m = (np.sin(ph) * 0.8 + np.sin(2 * ph) * 0.2) * env * 0.24
    return np.stack([m, m], axis=1).astype(np.float32)

put(sfx_bus, make_boing(), 12.55, pan=0.18)
log_cue("leo_reaction_boing", 12.55, "procedural_light_boing")

# ---------------------------------------------------------------------------
# 5. Duck BGM gently under speech & mix to audio/mix_raw.wav
# ---------------------------------------------------------------------------
sp = np.abs(voice_bus).mean(axis=1)
env = uniform_filter1d(maximum_filter1d(sp, size=int(0.06 * RATE)), size=int(0.18 * RATE))
duck = np.clip(env / (np.percentile(env, 98) + 1e-6), 0.0, 1.0)
bgm_bus *= (1.0 - 0.42 * duck)[:, None]

mix = voice_bus + bgm_bus + sfx_bus + amb_bus
sf.write(ROOT / "audio" / "mix_raw.wav", mix, RATE, subtype="PCM_24")

# Write timeline.json, SRT, and cues_placed.json
tl = {
    "title": "Which Glass Has More Water?",
    "duration": DUR,
    "fps": FPS,
    "frames": N_FRAMES,
    "events": {
        "s1_end": 2.50,
        "s2_end": 4.00,
        "s3_end": 7.00,
        "s4_end": 11.00,
        "s5_end": 13.50,
        "pour1_start": 7.50,
        "pour1_end": 8.95,
        "pour2_start": 9.10,
        "pour2_end": 10.55,
    },
    "captions": captions,
    "voices": voices_meta,
    "rms": {
        "zico": downsample_rms(zico_env),
        "leo": downsample_rms(leo_env),
    },
}
(ROOT / "timeline.json").write_text(json.dumps(tl, indent=2) + "\n", encoding="utf-8")
(ROOT / "audio" / "cues_placed.json").write_text(json.dumps({"duration": DUR, "cues": cues}, indent=2) + "\n", encoding="utf-8")


def fmt_srt(t: float) -> str:
    ms = round(max(0.0, t) * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


(ROOT / "out").mkdir(exist_ok=True)
srt = []
for i, c in enumerate(captions, 1):
    txt = " ".join(w["w"] for w in c["words"])
    srt.append(f"{i}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'])}\n{txt}\n")
(ROOT / "out" / "Which_Glass_Has_More_Water.srt").write_text("\n".join(srt), encoding="utf-8")

print(f"DONE build_audio.py -> mix_raw.wav ({DUR}s), timeline.json, {len(cues)} SFX cues")
