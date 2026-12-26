"""Build timeline.json, aligned SRT/VTT captions, audio stems, Mix.wav (-14.0 LUFS), and cues_report.json for The Little Boy Who Changed an Old Man's Life (30 fps, 165s)."""
from pathlib import Path
import json
import subprocess, re
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d

STORY = Path(__file__).resolve().parent
ROOT = STORY.parents[2]
DEST = ROOT / "output_video" / "big_brother" / STORY.name
STEMS = DEST / "stems"
CAPTIONS_DIR = STORY / "captions"
STEMS.mkdir(parents=True, exist_ok=True)
CAPTIONS_DIR.mkdir(parents=True, exist_ok=True)

AUDIO_DIR = STORY / "assets" / "audio"
S981 = ROOT / "big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio"
SFX = ROOT / "skills/sfx_library"

FPS = 30
RATE = 48000
SPF = RATE // FPS  # 1,600 samples per frame at 30 fps
TOTAL_SEC = 165
TOTAL_FRAMES = TOTAL_SEC * FPS  # 4,950 frames [0, 4950)

voices_raw = json.loads((AUDIO_DIR / "voices.json").read_text())

tl = {
    "title": "The Little Boy Who Changed an Old Man's Life",
    "short_title": "My Friend Wade",
    "fps": FPS,
    "width": 1080,
    "height": 1920,
    "frames": TOTAL_FRAMES,
    "duration_sec": TOTAL_SEC,
    "shots": [],
    "voices": [],
    "captions": [],
    "events": [],
}

# Exact 7-scene structure matching Director's Script (00:00–02:45)
SHOT_DEFS = [
    (0,    600,  "s01_waves",   "Scene 01 — The Little Waves: Warm morning suburban street; Roman walks with his mother, waves to neighbor watering flowers and dog walker.", "Warm golden sunrise, soft green and blue."),
    (600,  1260, "s02_old_man", "Scene 02 — The Old Man Across the Street: Wade sits alone inside by his window with tea; Roman waves at him; Wade checks behind himself, then slowly waves back with a tiny smile.", "Dim muted beige/slate interior vs bright street."),
    (1260, 1950, "s03_routine", "Scene 03 — A New Morning Routine: Match cuts across mornings—Roman waves with both hands, Wade waits eagerly by the window, opens curtains early and checks his watch.", "Gradually warming morning sunlight across window."),
    (1950, 2640, "s04_empty",   "Scene 04 — The Empty Street: Rainy morning; Wade waits with tea, empty wet street, stranger's umbrella passes, Wade lowers eyes quietly.", "Cool blue-gray overcast rain light."),
    (2640, 3450, "s05_surprise","Scene 05 — The Surprise: Sunlight returns; Roman runs with handmade drawing, crosses to gate, hands Wade 'MY FRIEND WADE.' drawing; Wade kneels with watery eyes.", "Bright returning warm morning sunlight."),
    (3450, 4350, "s06_family",  "Scene 06 — The Whole Street Becomes Family: Wade frames the drawing, steps outside, receives vegetables from neighbors, laughs at warm neighborhood gathering holding Roman's hand.", "Warm golden daylight shifting to golden hour."),
    (4350, 4950, "s07_final",   "Scene 07 — The Final Moment: Golden evening sunset; Roman walks home waving back; Wade and smiling neighbors wave together; camera pulls upward over peaceful glowing street, fade to warm sunlight.", "Rich amber-orange sunset and glowing windows."),
]

for in_f, out_f, name, action, light in SHOT_DEFS:
    tl["shots"].append({
        "name": name,
        "in_frame": in_f,
        "out_frame": out_f,
        "in_sec": round(in_f / FPS, 3),
        "out_sec": round(out_f / FPS, 3),
        "action": action,
        "light": light,
    })

tracks = {k: np.zeros((TOTAL_FRAMES * SPF, 2), dtype=np.float32) for k in ("Narration", "Dialogue", "Foley_SFX", "Music", "Ambience")}


def load_audio(path: Path) -> np.ndarray:
    x, sr = sf.read(str(path), always_2d=True, dtype="float32")
    if x.shape[1] == 1:
        x = np.repeat(x, 2, axis=1)
    elif x.shape[1] > 2:
        x = x[:, :2]
    if sr != RATE:
        x = signal.resample_poly(x, RATE, sr, axis=0).astype(np.float32)
    return x


def fade(x: np.ndarray, attack: float, release: float) -> np.ndarray:
    y = x.copy()
    for view, d in ((y, attack), (y[::-1], release)):
        n = min(len(y) // 2, round(RATE * d))
        if n > 0:
            view[:n] *= (np.sin(np.linspace(0, np.pi / 2, n)) ** 2)[:, None]
    return y


def filt(x: np.ndarray, cut: float, mode: str = "lowpass") -> np.ndarray:
    sos = signal.butter(2, cut, fs=RATE, btype=mode, output="sos")
    return signal.sosfilt(sos, x, axis=0).astype(np.float32)


def loop_audio(x: np.ndarray, total_samples: int) -> np.ndarray:
    reps = int(np.ceil(total_samples / max(1, len(x)))) + 1
    return np.tile(x, (reps, 1))[:total_samples].copy()


def put(stem: str, x: np.ndarray, sec: float, pan: float = 0.0):
    i = round(sec * RATE)
    if i >= len(tracks[stem]) or i + len(x) <= 0:
        return
    src_start = max(0, -i)
    dst_start = max(0, i)
    n = min(len(x) - src_start, len(tracks[stem]) - dst_start)
    if n <= 0:
        return
    g = np.sqrt([max(0.0, 1.0 - pan), max(0.0, 1.0 + pan)]).astype(np.float32)
    tracks[stem][dst_start:dst_start + n] += x[src_start:src_start + n] * g


def measure_lufs(wav: np.ndarray) -> float:
    tmp = STORY / "out" / "_lufs_tmp.wav"
    tmp.parent.mkdir(parents=True, exist_ok=True)
    sf.write(tmp, wav, RATE, subtype="PCM_24")
    p = subprocess.run(
        ["/opt/homebrew/bin/ffmpeg", "-hide_banner", "-i", str(tmp), "-af", "ebur128=peak=true", "-f", "null", "-"],
        capture_output=True, text=True, check=False,
    )
    m = re.findall(r"I:\s*(-?\d+(?:\.\d+)?)\s*LUFS", p.stderr)
    return float(m[-1]) if m else -23.0

# All 30 spoken lines (22 Narrator + 8 Character) placed cleanly on their exact visual beats with zero overlap
VOICE_PLAN = [
    # Scene 01 (00:00–00:20)
    ("N01a", 0.80),
    ("R01",  6.50),
    ("N01b", 8.00),
    ("M01",  13.80),
    ("R02",  17.40),
    # Scene 02 (00:20–00:42)
    ("N02a", 20.40),
    ("N02b", 28.50),
    ("N02c", 32.30),
    ("N02d", 36.60),
    # Scene 03 (00:42–01:05)
    ("N03a", 43.20),
    ("N01",  49.20),
    ("N03b", 57.50),
    # Scene 04 (01:05–01:28)
    ("N02",  65.80),
    ("N04a", 68.20),
    ("N04b", 74.40),
    ("N04c", 81.20),
    # Scene 05 (01:28–01:55)
    ("N05a", 88.50),
    ("R03",  93.30),
    ("N05b", 94.80),
    ("N05c", 100.60),
    ("W01",  107.60),
    ("R04",  109.70),
    ("W02",  111.70),
    # Scene 06 (01:55–02:25)
    ("N06a", 116.00),
    ("N03",  122.20),
    ("N06b", 129.00),
    ("N06c", 137.00),
    # Scene 07 (02:25–02:45)
    ("N07a", 145.60),
    ("W03",  151.80),
    ("N04",  156.80),
]


def split_caption_chunks(abs_words: list, max_words: int = 6) -> list:
    """Split a spoken line into crisp 3-6 word animated caption groups at punctuation or natural lengths."""
    chunks = []
    cur = []
    for w in abs_words:
        cur.append(w)
        tok = w[0]
        ends_sent = tok.endswith((".", "!", "?", ","))
        if (ends_sent and len(cur) >= 3) or len(cur) >= max_words:
            chunks.append(cur)
            cur = []
    if cur:
        if chunks and len(cur) == 1 and len(chunks[-1]) <= max_words:
            chunks[-1].extend(cur)
        else:
            chunks.append(cur)
    return chunks


for vid, start_sec in VOICE_PLAN:
    v = voices_raw[vid]
    wav = load_audio(AUDIO_DIR / f"{vid}.wav")
    wav = filt(wav, 85, "highpass")
    try:
        lufs = measure_lufs(wav)
        if np.isfinite(lufs) and lufs > -60.0:
            # Front-and-center voice target (-14.0 LUFS active speech)
            wav *= 10 ** ((-14.0 - lufs) / 20.0)
    except Exception:
        rms = float(np.sqrt(np.mean(wav ** 2)) + 1e-9)
        wav *= 0.18 / rms
    wav = fade(wav, 0.012, 0.025)

    is_narr = vid.startswith("N")
    stem = "Narration" if is_narr else "Dialogue"
    pan = 0.0 if is_narr else (-0.06 if vid.startswith("R") else (0.06 if vid.startswith("W") else -0.04))
    put(stem, wav, start_sec, pan=pan)

    abs_words = []
    for tok, a, b in v["words"]:
        wa = round(start_sec + a, 3)
        wb = round(start_sec + max(b, a + 0.09), 3)
        abs_words.append([tok, wa, wb, False])

    for grp in split_caption_chunks(abs_words, max_words=6):
        tl["captions"].append(grp)

    tl["voices"].append({
        "id": vid,
        "speaker": v["speaker"],
        "text": v["text"],
        "heard": v["heard"],
        "start_sec": start_sec,
        "in_frame": round(start_sec * FPS),
        "dur": v["dur"],
        "stem": stem,
        "words": abs_words,
    })

# ---------------------------------------------------------------------------
# Ambience beds by scene (birds, quiet room tone, rain on window, warm evening)
# ---------------------------------------------------------------------------
room_raw = load_audio(S981 / "room.flac")
birds_raw = load_audio(SFX / "ambience/morning_birds.mp3")
rain_raw = load_audio(SFX / "ambience/night_rain.mp3")

# Soft room tone across entire film so interior transitions never drop to digital zero
room_full = filt(filt(loop_audio(room_raw, TOTAL_FRAMES * SPF), 90, "highpass"), 3000, "lowpass")
put("Ambience", fade(room_full, 0.4, 1.2) * 0.10, 0.0)

# Scene 1 (0–20s): Morning birdsong outdoors
birds_s1 = filt(loop_audio(birds_raw, int(21.0 * RATE)), 240, "highpass")
put("Ambience", fade(birds_s1, 0.6, 1.5) * 0.22, 0.0)

# Scene 3 (42–65s): Faint outdoor morning birds through window
birds_s3 = filt(filt(loop_audio(birds_raw, int(23.0 * RATE)), 280, "highpass"), 3400, "lowpass")
put("Ambience", fade(birds_s3, 1.2, 1.2) * 0.10, 42.0)

# Scene 4 (65–88s): Rain against the window (muffled interior rain)
rain_s4 = filt(filt(loop_audio(rain_raw, int(23.5 * RATE)), 110, "highpass"), 2800, "lowpass")
put("Ambience", fade(rain_s4, 1.0, 1.4) * 0.26, 65.0)

# Scene 5–7 (88–165s): Returning sunny morning -> warm evening birdsong
birds_s57 = filt(loop_audio(birds_raw, int(76.0 * RATE)), 240, "highpass")
put("Ambience", fade(birds_s57, 1.2, 2.2) * 0.16, 88.5)

# ---------------------------------------------------------------------------
# Recorded Foley cues locked to exact visual moments
# ---------------------------------------------------------------------------
cloth = load_audio(S981 / "cloth.mp3")
tap = load_audio(S981 / "tap.mp3")
spoon = load_audio(SFX / "foley/spoon_bowl.mp3")
paper = load_audio(SFX / "foley/paper_rustle.mp3")
fabric = load_audio(SFX / "foley/fabric_rustle.mp3")
clock = load_audio(SFX / "foley/clock_tick.mp3")
door = load_audio(SFX / "foley/door_creak.mp3")


def add_foley(name: str, src: np.ndarray, sec: float, gain: float, dur: float = None,
              hp: float = None, lp: float = None, pan: float = 0.0, offset: float = 0.0,
              source_file: str = ""):
    i0 = round(offset * RATE)
    seg = src[i0:i0 + round(dur * RATE)] if dur else src[i0:]
    if len(seg) < 128:
        return
    seg = seg.copy()
    if hp:
        seg = filt(seg, hp, "highpass")
    if lp:
        seg = filt(seg, lp, "lowpass")
    seg = fade(seg, 0.010, min(0.08, len(seg) / RATE * 0.35)) * gain
    put("Foley_SFX", seg, sec, pan=pan)
    tl["events"].append({
        "name": name,
        "sec": round(sec, 3),
        "frame": round(sec * FPS),
        "source": source_file,
    })


# Scene 2: Teacup clink (~23.0s) & Wade shifting in chair (~32.5s)
add_foley("wade_teacup_sip", spoon, 23.0, gain=0.14, dur=0.45, hp=700, lp=5200, pan=0.08, offset=0.10,
          source_file="skills/sfx_library/foley/spoon_bowl.mp3")
add_foley("wade_turn_cloth", cloth, 32.5, gain=0.18, dur=0.50, lp=1800, pan=0.05,
          source_file="981/assets/audio/cloth.mp3")

# Scene 3: Wade opening curtains early (~57.2s)
add_foley("curtain_open_s3", fabric, 57.2, gain=0.24, dur=0.90, hp=220, lp=4200, pan=-0.08, offset=0.10,
          source_file="skills/sfx_library/foley/fabric_rustle.mp3")

# Scene 4: Quiet clock ticking during rainy wait (68–86s) & teacup set onto table (~81.5s)
clock_loop = filt(loop_audio(clock, int(18.0 * RATE)), 400, "highpass")
put("Foley_SFX", fade(clock_loop, 0.8, 1.2) * 0.14, 68.0, pan=0.15)
tl["events"].append({"name": "rainy_room_clock_tick", "sec": 68.0, "frame": 68 * FPS, "source": "skills/sfx_library/foley/clock_tick.mp3"})
add_foley("teacup_set_down", tap, 81.5, gain=0.22, dur=0.28, lp=1800, pan=0.08,
          source_file="981/assets/audio/tap.mp3")

# Scene 5: Curtain open (88.3s), paper rustle as Roman hands drawing (96.0s & 100.2s), Wade kneels cloth (107.0s)
add_foley("curtain_open_s5", fabric, 88.3, gain=0.22, dur=0.80, hp=220, lp=4200, pan=-0.06, offset=0.05,
          source_file="skills/sfx_library/foley/fabric_rustle.mp3")
add_foley("drawing_hand_over_paper", paper, 96.0, gain=0.24, dur=0.65, hp=350, lp=4800, pan=-0.04, offset=0.05,
          source_file="skills/sfx_library/foley/paper_rustle.mp3")
add_foley("drawing_closeup_paper", paper, 100.2, gain=0.20, dur=0.55, hp=350, lp=4800, pan=0.02, offset=0.20,
          source_file="skills/sfx_library/foley/paper_rustle.mp3")
add_foley("wade_kneel_cloth", cloth, 107.0, gain=0.16, dur=0.45, lp=1600, pan=0.06,
          source_file="981/assets/audio/cloth.mp3")

# Scene 6: Frame hung gently (117.0s), Wade opens front door to step outside (122.2s)
add_foley("frame_hang_tap", tap, 117.0, gain=0.20, dur=0.25, lp=1400, pan=0.04,
          source_file="981/assets/audio/tap.mp3")
add_foley("front_door_open", door, 122.2, gain=0.18, dur=0.95, hp=180, lp=3600, pan=0.0,
          source_file="skills/sfx_library/foley/door_creak.mp3")

# ---------------------------------------------------------------------------
# Original Score (wade_bgm.wav) with smooth speech-triggered ducking (-6.5 dB under speech)
# ---------------------------------------------------------------------------
bgm = load_audio(AUDIO_DIR / "wade_bgm.wav")
put("Music", bgm * 0.22, 0.0)

speech_sum = np.abs(tracks["Narration"]).mean(axis=1) + np.abs(tracks["Dialogue"]).mean(axis=1)
env = uniform_filter1d(maximum_filter1d(speech_sum, size=int(0.08 * RATE)), size=int(0.28 * RATE))
duck_amt = np.clip(env / (np.percentile(env, 98) + 1e-6), 0.0, 1.0)
tracks["Music"] *= (1.0 - 0.52 * duck_amt)[:, None]
tracks["Ambience"] *= (1.0 - 0.35 * duck_amt)[:, None]

# Save individual stems
for name, buf in tracks.items():
    sf.write(STEMS / f"{name}.wav", buf, RATE, subtype="PCM_24")

# Master mix to -14.0 LUFS with safe true-peak headroom
mix = sum(tracks.values())
ceil = 10 ** (-2.2 / 20.0)
for _ in range(3):
    lufs = measure_lufs(mix)
    mix *= 10 ** ((-14.0 - lufs) / 20.0)
    peak = float(np.max(np.abs(mix)))
    if peak > ceil:
        mix = np.tanh(mix / ceil) * ceil

final_lufs = measure_lufs(mix)
final_peak_db = 20.0 * np.log10(float(np.max(np.abs(mix))) + 1e-12)
sf.write(DEST / "Mix.wav", mix, RATE, subtype="PCM_24")
sf.write(STORY / "audio" / "Mix.wav", mix, RATE, subtype="PCM_24")

# Write timeline.json, SRT, VTT, and cues_report.json
(STORY / "timeline.json").write_text(json.dumps(tl, indent=2) + "\n")


def fmt_srt(t: float) -> str:
    ms = round(max(0.0, t) * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def fmt_vtt(t: float) -> str:
    return fmt_srt(t).replace(",", ".")


srt_lines = []
vtt_lines = ["WEBVTT", ""]
for idx, grp in enumerate(tl["captions"], start=1):
    t0 = grp[0][1]
    t1 = max(grp[-1][2] + 0.08, t0 + 0.35)
    text = " ".join(w[0] for w in grp)
    srt_lines.append(f"{idx}\n{fmt_srt(t0)} --> {fmt_srt(t1)}\n{text}\n")
    vtt_lines.append(f"{fmt_vtt(t0)} --> {fmt_vtt(t1)}\n{text}\n")

(CAPTIONS_DIR / "en-US.srt").write_text("\n".join(srt_lines))
(CAPTIONS_DIR / "en-US.vtt").write_text("\n".join(vtt_lines))

cues_report = {
    "title": tl["title"],
    "fps": FPS,
    "duration_sec": TOTAL_SEC,
    "frames": TOTAL_FRAMES,
    "mix_lufs": round(float(final_lufs), 2),
    "mix_sample_peak_dbfs": round(float(final_peak_db), 2),
    "bgm": "wade_bgm.wav (original G-major / E-minor felt piano, acoustic guitar, warm strings)",
    "voices": len(tl["voices"]),
    "foley_events": tl["events"],
}
(DEST / "cues_report.json").write_text(json.dumps(cues_report, indent=2) + "\n")
(STORY / "cues_report.json").write_text(json.dumps(cues_report, indent=2) + "\n")

print(f"DONE cut.py -> Mix.wav {final_lufs:.2f} LUFS, peak {final_peak_db:.2f} dBFS, voices={len(tl['voices'])}, captions={len(tl['captions'])}")
