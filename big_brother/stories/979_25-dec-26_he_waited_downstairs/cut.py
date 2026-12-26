"""Build timeline.json, aligned SRT/VTT captions, audio stems, Mix.wav (-14.0 LUFS), and cues_report.json for He Waited Downstairs v3."""
from pathlib import Path
import json, shutil
from copy import deepcopy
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
S985 = ROOT / "big_brother/stories/985_21-dec-26_rainy_window_test/audio"
SFX = ROOT / "skills/sfx_library"

FPS = 60
RATE = 48000
SPF = RATE // FPS  # 800 samples per frame at 60 fps
TOTAL_SEC = 120
TOTAL_FRAMES = TOTAL_SEC * FPS  # 7200 frames

voices_raw = json.loads((AUDIO_DIR / "voices.json").read_text())

tl = {
    "title": "He Waited Downstairs",
    "version": "v3",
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

SHOT_DEFS = [
    (0,    300,  "s01_incident",   "Mark stops right gloved hand 10cm short of door; tray+2 plates on porch ledge; frosted door glowing empty; DON'T KNOCK.", "Cold blue dawn left, snow fill below, warm gold door-seam rim right."),
    (300,  780,  "s02_rule",       "Mark removes right glove, reads Sarah's text on phone, returns phone to pocket, glove back on.", "Phone cool-white uplight on chin/beard, blue dawn fill left, warm gold rim right."),
    (780,  1440, "s03_memories",   "Five Christmas morning photos at kitchen table (Eli ages 3-7 with Sarah, empty chair right in shadow).", "Warm indoor gold key right, cream fill left, empty chair half-shadow."),
    (1440, 1800, "s04_watch",      "Close on left wrist smartwatch 5:58 with both dark gloves on; tray steam thinning on ledge.", "Cool watch face practical, cold blue dawn left, warm door seam right."),
    (1800, 2280, "s05_eli_wakes",  "Upstairs warm bedroom: Eli sits up in red pajamas listening, bare feet to floor; Sarah doorway with mug.", "Warm gold key right on Eli, cool window rim left, Sarah half-shadow doorway."),
    (2280, 2640, "s06_title",      "Eli walks barefoot downstairs/hall toward glowing frosted door; Sarah sets mug on hall table; animated gold title.", "Warm hall gold behind-right, frosted glass glow centre, Mark dark silhouette."),
    (2640, 3120, "s07_knob",       "Eli turns brass knob inside; outside Mark hears latch, glances watch 6:00; door opens 0:46; Eli says Merry Christmas first.", "Warm indoor brass highlight; outside warm seam widens onto Mark right cheek."),
    (3120, 3600, "s08_door_opens", "Wide inside hall: door fully open, Mark stands with both gloved hands free at sides (tray on ledge), glasses fogging.", "Cold blue snow light floods hall left-to-right colliding with warm gold interior."),
    (3600, 4320, "s09_bare_feet",  "Eli runs barefoot onto snowy porch; Mark (gloves on) kneels catching and lifting Eli onto coat; tray untouched on ledge.", "Warm doorway gold floods both faces (Mark full warm first time), blue rim left."),
    (4320, 5160, "s10_hug_sarah",  "Peak held hug; Sarah in socks at threshold lifts tray+2 plates from porch ledge with both hands, warm smile arrives.", "Warm gold key right illuminates all three faces, golden tray steam, tree bokeh."),
    (5160, 5580, "s11_threshold",  "Mark carries Eli across threshold; Sarah (tray on hall table beside mug) closes front door narrowing blue seam.", "Blue spill narrows to zero as warm golden home takes frame."),
    (5580, 6360, "s12_kitchen",    "Same kitchen table angle healed: Mark in cream shirt (coat+gloves on chair), Eli syrup on chin, Sarah sets 3rd plate.", "Warm gold window/practical right, Mark's chair fully warm gold."),
    (6360, 6780, "s13_photo",      "Sarah's cream-case phone frames Mark+Eli grinning (thumbs-up, syrup chin) -> soft click -> Photo Six.", "Table warm gold unchanged, soft wall shadow on framed Photo Six."),
    (6780, 7200, "s14_ending",     "Silent exterior dawn rhyme of Shot 1: door closed, porch ledge empty, boot+knee prints in snow, 3 silhouettes in golden window.", "Pale gold-blue dawn left, warm golden window centre-right, chimney smoke."),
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

# Exact v3 voice placements, caption card splits (<= 5 words/card), and hero gold words
VOICE_PLAN = [
    ("N01", 0.55,   [3, 5],       {"five", "son."}),
    ("N02", 5.60,   [3, 6, 9, 12], {"Sarah,", "first."}),
    ("N03", 13.80,  [3, 6, 9, 12], {"not", "photos."}),
    ("M01", 25.80,  [2],          {"wait."}),
    ("N04", 31.20,  [4, 8],       {"one", "job"}),
    ("E01", 49.20,  [],           {"Dad!"}),
    ("M02", 54.00,  [3, 6],       {"didn't", "miss"}),
    ("E02", 62.20,  [],           {"waited!"}),
    ("M03", 66.80,  [],           {"waited."}),
    ("S01", 80.50,  [3],          {"Come", "inside."}),
    ("N05", 87.80,  [4],          {"inside."}),
    ("E03", 97.20,  [],           {"knock."}),
    ("M04", 99.60,  [],           {"knock."}),
    ("N06", 108.60, [2],          {"six", "him"}),
]

# Speech activity envelope for smooth music ducking (-12 dB under voice)
speech_mask = np.zeros(TOTAL_FRAMES * SPF, dtype=np.float32)

for vid, start_sec, splits, heroes in VOICE_PLAN:
    v = deepcopy(voices_raw[vid])
    v["in_sec"] = round(start_sec, 3)
    v["frame"] = round(start_sec * FPS)
    tl["voices"].append(v)

    words = v["words"]
    prev = 0
    for stop in splits + [len(words)]:
        grp = []
        for tok, a, b in words[prev:stop]:
            grp.append([tok, round(a + start_sec, 3), round(b + start_sec, 3), tok in heroes])
        if grp:
            tl["captions"].append(grp)
        prev = stop

    x = load_audio(AUDIO_DIR / f"{vid}.wav")
    x = fade(x, 0.008, 0.04)
    x = filt(filt(x, 75, "highpass"), 14200, "lowpass")
    cur_lufs = meter.integrated_loudness(x)
    target_lufs = -18.5 if vid.startswith("N") else (-19.2 if vid.startswith("M") else -18.8)
    if np.isfinite(cur_lufs):
        x *= 10 ** ((target_lufs - cur_lufs) / 20.0)
    stem = "Narration" if vid.startswith("N") else "Dialogue"
    pan = 0.0 if stem == "Narration" else (-0.06 if vid.startswith("M") else (0.06 if vid.startswith("E") else 0.04))
    put(stem, x, start_sec, pan)
    # Subtle room reflection
    for lag, g, rpan in ((0.022, 0.032, -0.28), (0.045, 0.020, 0.30)):
        put(stem, filt(x, 2200) * g, start_sec + lag, rpan)

    s0 = max(0, round((start_sec - 0.18) * RATE))
    s1 = min(len(speech_mask), round((start_sec + v["duration"] + 0.28) * RATE))
    speech_mask[s0:s1] = 1.0

def place_sfx(stem: str, path: Path, sec: float, seek: float, dur: float, db: float,
              pan: float = 0.0, lp: float = 11000, hp: float = 65, attack: float = 0.015,
              release: float = 0.12, tag: str = None, loop: bool = False):
    raw = load_audio(path)
    need = round(dur * RATE)
    start_i = round(seek * RATE) % max(1, len(raw))
    if loop:
        chunks = []
        rem = need
        pos = start_i
        while rem > 0:
            take = min(rem, len(raw) - pos)
            chunks.append(raw[pos:pos + take])
            rem -= take
            pos = 0
        x = np.concatenate(chunks, axis=0)
    else:
        x = raw[start_i:start_i + need]
        if len(x) == 0:
            return
    x = filt(filt(x, hp, "highpass"), lp, "lowpass")
    x = fade(x, attack, release)
    pk = max(1e-9, float(np.abs(x).max()))
    x = x * (10 ** (db / 20.0) / pk)
    put(stem, x, sec, pan)
    tl["events"].append({
        "frame": round(sec * FPS),
        "sec": round(sec, 3),
        "action": tag or path.stem,
        "stem": stem,
        "source": path.name,
        "sample": round(sec * RATE),
    })

# 1. Ambience beds (exterior winter air vs warm interior room tone)
place_sfx("Ambience", S981 / "street.ogg", 0.0, 2.0, 13.4, -33.0, -0.10, lp=2600, hp=80, attack=0.3, release=0.8, tag="Cold dawn exterior bed (Shots 1-2)", loop=True)
place_sfx("Ambience", S981 / "room.flac", 12.8, 0.2, 11.6, -34.0, 0.05, lp=5500, attack=0.5, release=0.7, tag="Memory kitchen room tone (Shot 3)", loop=True)
place_sfx("Ambience", S981 / "street.ogg", 23.8, 8.0, 6.6, -33.0, -0.10, lp=2800, hp=80, attack=0.4, release=0.6, tag="Cold dawn exterior bed (Shot 4)", loop=True)
place_sfx("Ambience", S981 / "room.flac", 29.8, 0.5, 22.5, -33.0, 0.08, lp=5800, attack=0.5, release=0.8, tag="Warm upstairs/hall room tone (Shots 5-7)", loop=True)
place_sfx("Ambience", S981 / "street.ogg", 46.2, 12.0, 40.5, -34.0, -0.12, lp=3400, hp=80, attack=0.6, release=1.0, tag="Open doorway/porch cold air (Shots 7-10)", loop=True)
place_sfx("Ambience", S981 / "room.flac", 85.5, 0.2, 28.0, -33.0, 0.06, lp=6200, attack=0.6, release=0.9, tag="Warm home/kitchen room tone (Shots 11-13)", loop=True)
place_sfx("Ambience", S981 / "street.ogg", 112.8, 4.0, 6.4, -35.0, 0.0, lp=3200, hp=80, attack=0.5, release=1.0, tag="Quiet dawn exterior tail (Shot 14)", loop=True)

# Dawn birds (Shot 8 and Shot 14)
place_sfx("Ambience", SFX / "ambience/morning_birds.mp3", 52.8, 0.5, 5.5, -33.0, -0.22, lp=6500, hp=300, attack=0.6, release=1.2, tag="First dawn bird (Shot 8)")
place_sfx("Ambience", SFX / "ambience/morning_birds.mp3", 114.6, 2.0, 4.2, -34.0, 0.18, lp=6200, hp=300, attack=0.5, release=1.2, tag="Morning bird finale (Shot 14)")

# 2. Real Foley & Contact Cues (timed to exact visual beats)
place_sfx("Foley_SFX", S981 / "cloth.mp3", 0.35, 0.1, 0.9, -29.0, -0.15, lp=1800, attack=0.04, release=0.2, tag="Snow boot shift (Shot 1)")
place_sfx("Foley_SFX", SFX / "foley/clock_tick.mp3", 0.95, 0.0, 1.6, -31.0, 0.12, lp=3600, attack=0.02, release=0.2, tag="Distant clock tick under five (Shot 1)")
place_sfx("Foley_SFX", SFX / "foley/fabric_rustle.mp3", 5.10, 0.0, 0.9, -27.0, -0.10, lp=4200, attack=0.02, release=0.18, tag="Glove & coat pocket fabric (Shot 2)")
place_sfx("Foley_SFX", S981 / "pick.ogg", 5.55, 0.72, 0.18, -28.0, 0.0, lp=5000, attack=0.005, release=0.05, tag="Phone screen wake tap (Shot 2)")
place_sfx("Foley_SFX", SFX / "foley/clock_tick.mp3", 18.6, 0.0, 5.2, -29.0, 0.08, lp=3200, attack=0.1, release=0.4, tag="Empty chair clock ticks (Shot 3)", loop=True)
place_sfx("Foley_SFX", SFX / "foley/clock_tick.mp3", 24.1, 0.0, 5.8, -24.0, -0.05, lp=5200, attack=0.04, release=0.3, tag="Intimate 5:58 smartwatch tick (Shot 4)", loop=True)
place_sfx("Foley_SFX", S981 / "breath.flac", 25.05, 0.01, 0.75, -26.0, -0.04, lp=6200, attack=0.03, release=0.18, tag="Mark quiet breath before whisper (Shot 4)")
place_sfx("Foley_SFX", S985 / "cup.ogg", 32.4, 0.0, 0.55, -29.0, 0.18, lp=5200, attack=0.01, release=0.15, tag="Sarah mug shift in doorway (Shot 5)")
place_sfx("Foley_SFX", S981 / "cloth.mp3", 35.2, 0.2, 0.8, -31.0, -0.20, lp=1200, attack=0.05, release=0.25, tag="Muffled snow crunch downstairs (Shot 5)")
place_sfx("Foley_SFX", S985 / "cup.ogg", 39.8, 0.0, 0.50, -26.0, 0.22, lp=5400, attack=0.01, release=0.12, tag="Sarah sets mug on hall table (Shot 6)")
place_sfx("Foley_SFX", S981 / "pick.ogg", 45.95, 0.72, 0.18, -22.0, 0.04, lp=6000, attack=0.004, release=0.06, tag="Brass door latch click (Shot 7)")
place_sfx("Foley_SFX", SFX / "foley/door_creak.mp3", 46.15, 0.0, 1.8, -25.0, 0.06, lp=4800, attack=0.04, release=0.35, tag="Front door opens at 0:46 (Shot 7)")
place_sfx("Foley_SFX", SFX / "foley/fabric_rustle.mp3", 61.3, 0.0, 1.4, -23.0, -0.05, lp=3800, attack=0.03, release=0.25, tag="Barefoot catch & coat hug (Shot 9)")
place_sfx("Foley_SFX", S981 / "cloth.mp3", 61.6, 0.1, 1.1, -24.0, 0.05, lp=2200, attack=0.04, release=0.25, tag="Knee in snow & embrace (Shot 9)")
place_sfx("Foley_SFX", S985 / "cup.ogg", 76.4, 0.0, 0.60, -25.0, 0.15, lp=5800, attack=0.01, release=0.15, tag="Sarah lifts pancake tray ceramic tick (Shot 10)")
place_sfx("Foley_SFX", SFX / "foley/door_creak.mp3", 89.2, 0.2, 1.1, -28.0, -0.14, lp=3800, attack=0.05, release=0.25, tag="Front door closes gently (Shot 11)")
place_sfx("Foley_SFX", S981 / "pick.ogg", 90.25, 0.72, 0.16, -24.0, -0.14, lp=5400, attack=0.004, release=0.05, tag="Door latch rhyme close (Shot 11)")
place_sfx("Foley_SFX", SFX / "foley/spoon_bowl.mp3", 94.4, 0.0, 1.1, -26.0, 0.12, lp=6200, attack=0.02, release=0.22, tag="Third plate & kitchen ceramic (Shot 12)")
place_sfx("Foley_SFX", S985 / "cup.ogg", 95.6, 0.0, 0.55, -27.0, -0.08, lp=5600, attack=0.01, release=0.14, tag="Kitchen mug set down (Shot 12)")
place_sfx("Foley_SFX", SFX / "ui/phone_click.mp3", 107.6, 0.0, 0.35, -21.0, 0.04, lp=8500, attack=0.002, release=0.08, tag="Phone shutter click Photo Six (Shot 13)")
place_sfx("Foley_SFX", SFX / "ui/soft_chime.mp3", 114.2, 0.0, 3.2, -23.0, 0.0, lp=4600, hp=200, attack=0.02, release=1.2, tag="Single quiet bell (Shot 14 only)")

# 3. Music: sweet, warm, hopeful solo piano (AngeloRizzo "Relaxing piano-AR22-2_43", Freesound #717150, CC0)
# Continuous un-looped piano phrasing: enters gently Shot 3 (19.0s), tender waiting Shots 4-6, blooms warmly at door/hug Shots 7-10, warm resolve kitchen Shots 11-13, gentle fade Shot 14
PIANO_CC0 = STORY / "audio" / "raw" / "relaxing_piano_ar22.mp3"
place_sfx("Music", PIANO_CC0, 19.0, 2.0,  27.5, -24.0, 0.0, lp=6200, hp=80, attack=1.6, release=1.4, tag="Sweet waiting solo piano enters (Shots 3-6)")
place_sfx("Music", PIANO_CC0, 45.8, 28.8, 15.6, -22.5, 0.0, lp=6800, hp=80, attack=1.0, release=1.2, tag="Warm hopeful piano on door opening (Shots 7-8)")
place_sfx("Music", PIANO_CC0, 60.8, 43.8, 26.0, -19.5, 0.0, lp=7400, hp=80, attack=1.0, release=1.4, tag="Tender sweet piano bloom on hug (Shots 9-10)")
place_sfx("Music", PIANO_CC0, 86.2, 69.2, 32.4, -21.0, 0.0, lp=7200, hp=80, attack=1.2, release=2.6, tag="Warm joyful piano kitchen & finale (Shots 11-14)")

# Smooth -10 dB music ducking under voice
duck_env = uniform_filter1d(speech_mask, size=round(0.35 * RATE))
tracks["Music"] *= (1.0 - 0.68 * duck_env)[:, None]

# Final 1.0s clean silence tail fade at end (118.8s -> 119.4s)
tail_a, tail_b = round(118.6 * RATE), round(119.5 * RATE)
tail_ramp = np.linspace(1.0, 0.0, tail_b - tail_a, dtype=np.float32)
for k in tracks:
    tracks[k][tail_a:tail_b] *= tail_ramp[:, None]
    tracks[k][tail_b:] = 0.0

# Master to -14.0 LUFS integrated, true peak <= -1.5 dBTP (~0.84, we cap at 0.72 = -2.85 dBTP)
mix_raw = sum(tracks.values())
peak_env = maximum_filter1d(np.abs(mix_raw).max(axis=1), size=551)
gain = 1.0
for _ in range(12):
    env = uniform_filter1d(np.minimum(gain, 0.72 / (peak_env + 1e-9)), size=501)
    mixed = mix_raw * env[:, None]
    lufs = meter.integrated_loudness(mixed)
    err = -14.0 - lufs
    if abs(err) < 0.02:
        break
    gain *= 10 ** (err / 20.0)

final_lufs = float(meter.integrated_loudness(mixed))
final_peak = float(np.abs(mixed).max())
final_dbtp = float(20 * np.log10(max(final_peak, 1e-9)))
print(f"MASTERED: LUFS={final_lufs:.2f}, peak={final_peak:.4f} ({final_dbtp:.2f} dBFS)", flush=True)

for k, x in tracks.items():
    sf.write(STEMS / f"{k}.wav", x * env[:, None], RATE, subtype="PCM_24")
sf.write(DEST / "Mix.wav", mixed, RATE, subtype="PCM_24")

tl["events"].sort(key=lambda e: e["frame"])
tl["audio_qa"] = {
    "integrated_lufs": round(final_lufs, 2),
    "peak_linear": round(final_peak, 4),
    "peak_dbfs": round(final_dbtp, 2),
    "sample_rate": RATE,
    "channels": 2,
}
(STORY / "timeline.json").write_text(json.dumps(tl, indent=2))
(DEST / "cues_report.json").write_text(json.dumps({
    "title": tl["title"],
    "version": tl["version"],
    "fps": FPS,
    "duration_sec": TOTAL_SEC,
    "audio_qa": tl["audio_qa"],
    "events": tl["events"],
}, indent=2))

def fmt_ts(sec: float, sep: str) -> str:
    ms = round(sec * 1000)
    h = ms // 3600000
    m = (ms % 3600000) // 60000
    s = (ms % 60000) // 1000
    r = ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d}{sep}{r:03d}"

for ext, sep in (("srt", ","), ("vtt", ".")):
    out_lines = ["WEBVTT", ""] if ext == "vtt" else []
    for idx, grp in enumerate(tl["captions"], 1):
        out_lines.append(str(idx))
        out_lines.append(f"{fmt_ts(grp[0][1], sep)} --> {fmt_ts(grp[-1][2], sep)}")
        out_lines.append(" ".join(w[0] for w in grp))
        out_lines.append("")
    text = "\n".join(out_lines)
    p = CAPTIONS_DIR / f"He_Waited_Downstairs.en-US.{ext}"
    p.write_text(text)
    shutil.copy(p, DEST / p.name)

print(f"Wrote timeline.json ({len(tl['shots'])} shots, {len(tl['voices'])} voices, {len(tl['captions'])} caption cards, {len(tl['events'])} audio cues)", flush=True)
