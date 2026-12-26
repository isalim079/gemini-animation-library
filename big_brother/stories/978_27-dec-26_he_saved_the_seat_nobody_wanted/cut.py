"""Build timeline.json, aligned SRT/VTT captions, audio stems, Mix.wav (-14.0 LUFS), and cues_report.json for He Saved the Seat Nobody Wanted — Director's Master Version (v2, 30 fps, 36s)."""
from pathlib import Path
import json
import numpy as np
import soundfile as sf
from scipy import signal
from scipy.ndimage import maximum_filter1d, uniform_filter1d
import pyloudnorm as pyln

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
TOTAL_SEC = 36
TOTAL_FRAMES = TOTAL_SEC * FPS  # 1,080 frames [0, 1080)

voices_raw = json.loads((AUDIO_DIR / "voices_v2.json").read_text())

tl = {
    "title": "He Saved the Seat Nobody Wanted",
    "version": "v2_directors_master",
    "fps": FPS,
    "width": 1080,
    "height": 1920,
    "frames": TOTAL_FRAMES,
    "duration_sec": TOTAL_SEC,
    "face_cut_frame": 903,
    "shots": [],
    "voices": [],
    "captions": [],
    "events": [],
}

# Exact Director's Master Version §4 shot boundaries (30 fps, 1080 frames)
SHOT_DEFS = [
    (0,   120,  "s01_bag",      "Shot 01 — The Last Seat: Chair-height insert; new boy approaches empty chair, Ben swings backpack onto seat (frame 30), reaching hand stops short.", "Warm sunlit cafeteria daylight from upper-left; bag shadow closes on seat."),
    (120, 240,  "s02_retreat",  "Shot 02 — The New Kid: Medium profile left; new boy withdraws hand, steps to water station, lowers eyes.", "Window key upper-left; busy sunlit cafeteria behind."),
    (240, 390,  "s03_question", "Shot 03 — Big Brother Notices: OTS Big Brother (school buddy) leaning in; Ben looks toward serving counter.", "Warm sunlit cafeteria receding; rim of window light across Big Brother's glasses."),
    (390, 540,  "s04_break",    "Shot 04 — The Surprise: Reverse medium; Mom unties apron at counter, picks up bakery box; Ben moves backpack under chair and greets her.", "Window key upper-left; warm reveal."),
    (540, 690,  "s05_minutes",  "Shot 05 — Ten Little Minutes: Mom opens bakery box to single frosting-rose cupcake; Ben notices new boy standing alone across aisle.", "Moving lid shadow sweeps over icing; warm sunlit cafeteria."),
    (690, 870,  "s06_chair",    "Shot 06 — One More Chair: Wide readable aisle; Ben waves boy over, Big Brother brings spare chair from wall stack (four contact shadows), boy sits.", "Consistent upper-left daylight; four chair-leg contact shadows."),
    (870, 1080, "s07_flower",   "Shot 07 — You Get the Flower: Mom cuts cupcake into 3 pieces, Ben slides frosting-rose piece to new boy; cut to boy's face on 'You sure?' (frame 903); hold warm smile through frame 1079; soft fade, no logo.", "Warm golden window light on new boy's smile; third chair in foreground."),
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


meter = pyln.Meter(RATE)

# Exact Director's Master Version voice placements with generous, clean pauses between EVERY turn!
# (id, start_sec, caption_split_indices, hero_words)
VOICE_PLAN = [
    ("N01_v2",  0.20, [],   {"last", "seat."}),          # words 0.20..1.48 -> 0.62s pause!
    ("B01_v2",  2.10, [],   {"taken."}),                 # words 2.10..3.66 -> 0.44s pause!
    ("N02_v2",  4.10, [5],  {"first", "no", "friends."}),# words 4.10..6.50 -> 0.35s pause!
    ("NB01_v2", 6.85, [],   {"okay."}),                  # words 6.85..8.25 -> 0.40s pause!
    ("N03_v2",  8.65, [],   {"noticed."}),               # words 8.65..9.71 -> 0.54s pause!
    ("BB01_v2", 10.25, [],  {"saving", "seat", "for?"}), # words 10.25..12.47 -> 1.53s pause!
    ("B02",     14.00, [],  {"Mom!", "break?"}),         # words 14.00..15.86 -> 2.54s pause!
    ("M01",     18.40, [3], {"Ten", "birthday,", "kiddo."}), # words 18.40..22.46 -> 1.19s pause!
    ("B03_v2",  23.65, [],  {"sit", "with", "us!"}),     # words 23.65..24.73 -> 5.37s warm musical pause!
    ("NB02",    30.10, [],  {"sure?"}),                  # words 30.10..30.46 -> 1.09s pause!
    ("B04",     31.55, [],  {"flower."}),                # words 31.55..32.19 -> 1.36s pause!
    ("N04",     33.55, [],  {"all", "ten", "minutes."}), # words 33.55..34.61 -> 1.39s peaceful ring-out!
]

for vid, start_sec, splits, heroes in VOICE_PLAN:
    v = voices_raw[vid]
    wav = load_audio(AUDIO_DIR / f"{vid}.wav")
    wav = filt(wav, 85, "highpass")
    try:
        lufs = meter.integrated_loudness(wav)
        if np.isfinite(lufs):
            wav *= 10 ** ((-16.0 - lufs) / 20.0)
    except Exception:
        rms = float(np.sqrt(np.mean(wav ** 2)) + 1e-9)
        wav *= 0.14 / rms
    wav = fade(wav, 0.012, 0.025)

    is_narr = vid.startswith("N") and not vid.startswith("NB")
    stem = "Narration" if is_narr else "Dialogue"
    pan = 0.0 if is_narr else (-0.08 if vid.startswith("NB") else (0.08 if vid.startswith("B") and not vid.startswith("BB") else 0.0))
    put(stem, wav, start_sec, pan=pan)

    abs_words = []
    for tok, a, b in v["words"]:
        wa = round(start_sec + a, 3)
        wb = round(start_sec + b, 3)
        abs_words.append([tok, wa, wb, tok in heroes])

    if vid == "NB02":
        tl["face_cut_frame"] = round(start_sec * FPS)

    pts = [0] + list(splits) + [len(abs_words)]
    for i in range(len(pts) - 1):
        grp = abs_words[pts[i]:pts[i + 1]]
        if grp:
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
# Ambience: Consistent soft cafeteria room tone from frame 0 through 1079
# ---------------------------------------------------------------------------
room_raw = load_audio(S981 / "room.flac")
reps = int(np.ceil((TOTAL_FRAMES * SPF) / len(room_raw))) + 1
room = np.tile(room_raw, (reps, 1))[:TOTAL_FRAMES * SPF]
room = filt(room, 90, "highpass")
room = filt(room, 3200, "lowpass")
room = fade(room, 0.35, 0.55) * 0.16
put("Ambience", room, 0.0)

# ---------------------------------------------------------------------------
# Recorded Foley cues locked to exact visual frames (within ±1 frame)
# ---------------------------------------------------------------------------
cloth = load_audio(S981 / "cloth.mp3")
tap = load_audio(S981 / "tap.mp3")
pick = load_audio(S981 / "pick.ogg")
spoon = load_audio(SFX / "foley/spoon_bowl.mp3")
paper = load_audio(SFX / "foley/paper_rustle.mp3")
fabric = load_audio(SFX / "foley/fabric_rustle.mp3")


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
    seg = fade(seg, 0.008, min(0.06, len(seg) / RATE * 0.35)) * gain
    put("Foley_SFX", seg, sec, pan=pan)
    tl["events"].append({
        "name": name,
        "sec": round(sec, 3),
        "frame": round(sec * FPS),
        "source": source_file,
    })


# Shot 1 (0–4s): Bag lands firmly at frame 30 (1.000s) with soft fabric thump
add_foley("bag_land_fabric_thump", cloth, 30 / FPS, gain=0.40, dur=0.45, lp=1400, pan=0.06,
          source_file="981/assets/audio/cloth.mp3")
add_foley("bag_land_seat_weight", tap, 30 / FPS, gain=0.22, dur=0.22, lp=420, pan=0.06,
          source_file="981/assets/audio/tap.mp3")

# Shot 2 (4–8s): Subtle cutlery rattle (~4.55s)
add_foley("cutlery_rattle", spoon, 4.55, gain=0.16, dur=0.45, hp=900, lp=6500, pan=-0.18, offset=0.10,
          source_file="skills/sfx_library/foley/spoon_bowl.mp3")

# Shot 4 (13–18s): Apron rustle (13.35s), bag floor settle (14.10s), bakery box touching table (17.50s)
add_foley("apron_rustle", fabric, 13.35, gain=0.24, dur=0.72, hp=250, lp=4500, pan=-0.05, offset=0.15,
          source_file="skills/sfx_library/foley/fabric_rustle.mp3")
add_foley("bag_floor_settle", cloth, 14.10, gain=0.22, dur=0.38, lp=1100, pan=0.12, offset=0.10,
          source_file="981/assets/audio/cloth.mp3")
add_foley("bakery_box_table_tap", tap, 525 / FPS, gain=0.32, dur=0.28, lp=1800, pan=0.0,
          source_file="981/assets/audio/tap.mp3")

# Shot 5 (18–23s): Cardboard box hinge (18.10s)
add_foley("cardboard_box_hinge", paper, 18.10, gain=0.26, dur=0.60, hp=300, lp=4200, pan=0.02, offset=0.05,
          source_file="skills/sfx_library/foley/paper_rustle.mp3")

# Shot 6 (23–29s): Chair lift (24.90s), chair feet touch (26.50s, frame 795), tray lands (27.70s, frame 831)
add_foley("chair_lift_handle", pick, 24.90, gain=0.20, dur=0.35, hp=180, lp=2600, pan=-0.16,
          source_file="981/assets/audio/pick.ogg")
add_foley("chair_feet_touch", tap, 795 / FPS, gain=0.40, dur=0.32, lp=1500, pan=-0.10,
          source_file="981/assets/audio/tap.mp3")
add_foley("tray_lands_table", tap, 831 / FPS, gain=0.30, dur=0.30, hp=220, lp=2800, pan=-0.05, offset=0.02,
          source_file="981/assets/audio/tap.mp3")

# Shot 7 (29–36s): Paper liner movement (29.25s) & gentle plate slide (30.80s)
add_foley("paper_liner_open", paper, 29.25, gain=0.16, dur=0.52, hp=400, lp=4800, pan=0.04, offset=0.25,
          source_file="skills/sfx_library/foley/paper_rustle.mp3")
add_foley("plate_slide", spoon, 30.80, gain=0.18, dur=0.48, hp=750, lp=5200, pan=0.0, offset=0.20,
          source_file="skills/sfx_library/foley/spoon_bowl.mp3")

# ---------------------------------------------------------------------------
# Peaceful C-Major BGM (replaces old horror/dark cue from study 981!)
# Follows Director's Master Version §3: light pizzicato -> sparse piano ->
# warm strings -> uplifting birthday -> peaceful invitation -> Cmaj9 ring-out
# ---------------------------------------------------------------------------
bgm = load_audio(AUDIO_DIR / "peaceful_bgm.wav")
# Keep BGM gentle & warm (~ -26 LUFS under dialogue, rising ~4 dB in pauses)
put("Music", bgm * 0.24, 0.0)

# ---------------------------------------------------------------------------
# Smooth speech-triggered ducking (~4 dB on Music, ~3 dB on Ambience)
# ---------------------------------------------------------------------------
speech_sum = np.abs(tracks["Narration"]).mean(axis=1) + np.abs(tracks["Dialogue"]).mean(axis=1)
env = uniform_filter1d(maximum_filter1d(speech_sum, size=int(0.08 * RATE)), size=int(0.24 * RATE))
duck_amt = np.clip(env / (np.percentile(env, 98) + 1e-6), 0.0, 1.0)
tracks["Music"] *= (1.0 - 0.38 * duck_amt)[:, None]     # ~ -4.1 dB duck under speech
tracks["Ambience"] *= (1.0 - 0.28 * duck_amt)[:, None]

# Save individual stems
for name, buf in tracks.items():
    sf.write(STEMS / f"{name}.wav", buf, RATE, subtype="PCM_24")

# Master mix to -14.0 LUFS with safe true-peak headroom (3-pass normalize + soft ceiling)
mix = sum(tracks.values())
ceil = 10 ** (-2.2 / 20.0)
for _ in range(3):
    lufs = meter.integrated_loudness(mix)
    mix *= 10 ** ((-14.0 - lufs) / 20.0)
    peak = float(np.max(np.abs(mix)))
    if peak > ceil:
        mix = np.tanh(mix / ceil) * ceil

final_lufs = meter.integrated_loudness(mix)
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
    "version": tl["version"],
    "fps": FPS,
    "duration_sec": TOTAL_SEC,
    "frames": TOTAL_FRAMES,
    "face_cut_frame": tl["face_cut_frame"],
    "mix_lufs": round(float(final_lufs), 2),
    "mix_sample_peak_dbfs": round(float(final_peak_db), 2),
    "bgm": "peaceful_bgm.wav (original C-major acoustic felt piano, warm strings, opening pizzicato)",
    "voices": len(tl["voices"]),
    "foley_events": tl["events"],
}
(DEST / "cues_report.json").write_text(json.dumps(cues_report, indent=2) + "\n")
(STORY / "cues_report.json").write_text(json.dumps(cues_report, indent=2) + "\n")

print(f"DONE cut.py (v2) -> Mix.wav {final_lufs:.2f} LUFS, peak {final_peak_db:.2f} dBFS, face_cut_frame={tl['face_cut_frame']}")
