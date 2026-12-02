#!/usr/bin/env python3
"""Assemble clean ~40s narration + dialogue track and extract 60fps RMS & word_timings for Big Brother Ep. 2."""
import json
import shutil
import subprocess
from pathlib import Path
import librosa
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
VDIR = ROOT / "voice"
TIGHT = VDIR / "tight"
TIGHT.mkdir(exist_ok=True)
FFMPEG = shutil.which("ffmpeg") or "/opt/homebrew/bin/ffmpeg"

SR = 48000
FPS = 60

# Zero atempo / pitch_shift anywhere — preserve 100% natural voice timbre & harmonics!
# Use gentle silence-gap trimming only on clips with overly long internal TTS pauses.
SCRIPT = [
    ("01_hook",        "narrator",    0.45, True,  "She had been on her feet for twelve hours. Nobody said thank you."),
    ("02a_tables",     "narrator",    0.35, True,  "Table after table. Nobody looked up."),
    ("02b_name",       "narrator",    0.50, False, "Nobody asked her name."),
    ("03_last_table",  "narrator",    0.55, False, "Big Brother was her last table."),
    ("04a_he_said",    "narrator",    0.25, True,  "He ate. He smiled. He said,"),
    ("04b_bb_thanks",  "big_brother", 0.55, False, "Thank you. This was the best part of my day."),
    ("05_left_tip",    "narrator",    0.55, True,  "Then he left a tip. Bigger than the bill."),
    ("06a_note_intro", "narrator",    0.28, False, "And a note, under the plate."),
    ("06b_note_quote", "big_brother", 0.65, False, "You were the best part of my day."),
    ("07a_read",       "narrator",    0.30, True,  "She read the note. She looked up."),
    ("07b_smiled",     "narrator",    0.55, True,  "She smiled, for the first time all day."),
    ("08_kind_word",   "narrator",    0.65, True,  "One kind word. That was all it took."),
    ("09_ending",      "narrator",    0.00, False, "Big Brother noticed."),
]

clips = []
for name, role, pause_after, compact_gaps, text in SCRIPT:
    src = VDIR / f"{name}.wav"
    dst = TIGHT / f"{name}.wav"
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-i", str(src)]
    if compact_gaps:
        cmd += ["-af", "silenceremove=start_periods=1:start_threshold=-36dB:stop_periods=-1:stop_duration=0.18:stop_threshold=-36dB"]
    cmd += ["-ar", str(SR), "-ac", "1", str(dst)]
    subprocess.run(cmd, check=True)
    y, _ = sf.read(str(dst))
    y_trim, _ = librosa.effects.trim(y, top_db=34)
    fade = round(0.012 * SR)
    if len(y_trim) > 2 * fade:
        y_trim[:fade] *= np.linspace(0, 1, fade)
        y_trim[-fade:] *= np.linspace(1, 0, fade)
    clips.append((name, role, text, pause_after, y_trim))

cursor = 0.25
line_spans = []
for name, role, text, pause_after, y in clips:
    dur = len(y) / SR
    line_spans.append({
        "id": name,
        "role": role,
        "text": text,
        "start": round(cursor, 3),
        "end": round(cursor + dur, 3),
        "dur": round(dur, 3),
    })
    cursor += dur + pause_after

TOTAL_DUR = round(cursor + 1.25, 2)
N = round(TOTAL_DUR * SR)
narration = np.zeros(N, dtype=np.float64)

for span, (_, _, _, _, y) in zip(line_spans, clips):
    i0 = round(span["start"] * SR)
    n = min(len(y), N - i0)
    if n > 0:
        narration[i0:i0 + n] = y[:n]

narration *= (10 ** (-2.5 / 20.0)) / (np.max(np.abs(narration)) + 1e-9)
sf.write(str(VDIR / "narration.wav"), narration, SR, subtype="PCM_24")

hop = SR // FPS
n_frames = round(TOTAL_DUR * FPS)
rms_60fps = []
for f in range(n_frames):
    seg = narration[f * hop:(f + 1) * hop]
    r = float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
    rms_60fps.append(round(r, 5))

word_timings = []
for span in line_spans:
    t0, t1 = span["start"], span["end"]
    seg = narration[round(t0 * SR):round(t1 * SR)]
    intervals = librosa.effects.split(seg, top_db=30, frame_length=1024, hop_length=256)
    active_samples = [(t0 + a / SR, t0 + b / SR) for a, b in intervals] or [(t0, t1)]

    words = span["text"].split()
    weights = []
    for w in words:
        clean = "".join(c for c in w if c.isalnum())
        wt = max(2, len(clean))
        if w.endswith((".", "?", "!", "—")):
            wt += 3.0
        elif w.endswith(","):
            wt += 1.5
        weights.append(wt)
    total_wt = sum(weights)
    total_active = sum(b - a for a, b in active_samples)

    def map_active_time(frac_dur):
        rem = frac_dur
        for a, b in active_samples:
            d = b - a
            if rem <= d or (a, b) == active_samples[-1]:
                return a + min(rem, d)
            rem -= d
        return t1

    acc = 0.0
    for w, wt in zip(words, weights):
        ws = map_active_time((acc / total_wt) * total_active)
        acc += wt
        we = map_active_time((acc / total_wt) * total_active)
        word_timings.append({
            "line_id": span["id"],
            "role": span["role"],
            "word": w,
            "start": round(ws, 3),
            "end": round(max(ws + 0.08, we), 3),
        })

out_data = {
    "duration": TOTAL_DUR,
    "fps": FPS,
    "total_frames": n_frames,
    "lines": line_spans,
    "words": word_timings,
    "rms_60fps": rms_60fps,
}
(ROOT / "voice_timings.json").write_text(json.dumps(out_data, indent=2))
print(f"Assembled narration.wav: {TOTAL_DUR:.2f}s ({n_frames} frames @ {FPS}fps)")
for l in line_spans:
    print(f"  [{l['start']:5.2f} - {l['end']:5.2f}] ({l['role']:11s}) {l['text']}")