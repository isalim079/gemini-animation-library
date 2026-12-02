#!/usr/bin/env python3
"""Assemble heartfelt ~39-40s narration + dialogue track and extract 60fps RMS & word_timings."""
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

# Calibrated to ~40-41s heartfelt @bigBrother079 pacing with clean story beats
SCRIPT = [
    ("01_hook",     "narrator",    1.15, 0.78, True,  "It was his first day. He ate lunch alone. Again."),
    ("02a_lunchbox","narrator",    1.10, 0.35, True,  "He opened his lunch box."),
    ("02b_nobody",  "narrator",    1.12, 0.55, True,  "Nobody looked at him. Nobody asked his name."),
    ("03_spotted",  "narrator",    1.10, 0.50, True,  "Big Brother saw him. From across the room."),
    ("04a_walk",    "narrator",    1.08, 0.32, True,  "He walked over. He sat down. He said,"),
    ("04b_bb",      "big_brother", 1.05, 0.45, True,  "Hey. What game do you play?"),
    ("05a_boy",     "narrator",    1.00, 0.28, False, "The boy looked up. He smiled a little."),
    ("05b_boyline", "boy",         1.00, 0.55, False, "You play it too?"),
    ("06a_talk",    "narrator",    1.00, 0.22, False, "They talked the whole lunch."),
    ("06b_topics",  "narrator",    1.00, 0.45, False, "About games. About school. About nothing."),
    ("07_next_day", "narrator",    1.00, 0.35, False, "The next day, the boy came back to the same table."),
    ("08a_three",   "narrator",    1.00, 0.22, False, "This time, three other kids sat with them."),
    ("08b_notnew",  "narrator",    1.00, 0.55, False, "He was not new anymore."),
    ("09_ending",   "narrator",    1.00, 0.00, False, "Big Brother noticed."),
]

clips = []
for name, role, tempo, pause_after, compact_gaps, text in SCRIPT:
    src = VDIR / f"{name}.wav"
    dst = TIGHT / f"{name}.wav"
    filters = []
    if compact_gaps:
        filters.append("silenceremove=stop_periods=-1:stop_duration=0.14:stop_threshold=-34dB")
    if abs(tempo - 1.0) > 1e-3:
        filters.append(f"atempo={tempo}")
    cmd = [FFMPEG, "-y", "-loglevel", "error", "-i", str(src)]
    if filters:
        cmd += ["-af", ",".join(filters)]
    cmd += ["-ar", str(SR), "-ac", "1", str(dst)]
    subprocess.run(cmd, check=True)
    y, _ = sf.read(str(dst))
    y_trim, _ = librosa.effects.trim(y, top_db=34)
    fade = round(0.010 * SR)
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

TOTAL_DUR = round(cursor + 1.20, 2)  # warm lingering music outro after "Big Brother noticed."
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
