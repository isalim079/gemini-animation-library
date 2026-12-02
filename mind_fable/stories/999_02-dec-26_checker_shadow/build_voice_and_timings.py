#!/usr/bin/env python3
"""Time-fit Qwen3-TTS voice clips to snappy Shorts pace, assemble narration.wav,
and extract librosa energy-aligned word_timings.json + rms_60fps.
"""
import json
import subprocess
from pathlib import Path
import librosa
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
VDIR = ROOT / "voice"
TIGHT = VDIR / "tight"
TIGHT.mkdir(exist_ok=True)

SR = 48000
FPS = 60

SCRIPT = [
    ("01_hook",    "narrator", 1.16, 0.25, False, "Which square is darker, A or B?"),
    ("02_pick",    "narrator", 1.15, 0.35, False, "Pick now. Don't think too long."),
    ("03_zico",    "zico",     1.12, 0.30, False, "I pick A. It looks much darker."),
    ("04_join",    "narrator", 1.12, 0.40, False, "Look again. Watch this line join them."),
    ("05_same",    "narrator", 1.10, 0.35, False, "Same grey. A and B are the same."),
    ("06_brain",   "narrator", 1.18, 0.12, False, "Your brain sees the shadow, so it fixes the colour for you. It lies to help you."),
    ("07_adelson", "narrator", 1.34, 0.12, True,  "Adelson showed this in 1995. Your eyes can lie too."),
    ("08_loop",    "narrator", 1.24, 0.12, True,  "Try it on a friend. Which one did they pick?"),
]

# 1. Tempo-adjust and trim silences cleanly
clips = []
for name, role, tempo, pause_after, compact_gaps, text in SCRIPT:
    src = VDIR / f"{name}.wav"
    dst = TIGHT / f"{name}.wav"
    af = f"atempo={tempo}"
    if compact_gaps:
        # Gently cap internal sentence pauses >0.08s so brisk delivery sounds natural without high pitch-up
        af = f"silenceremove=stop_periods=-1:stop_duration=0.08:stop_threshold=-34dB,{af}"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(src),
         "-af", af, "-ar", str(SR), "-ac", "1", str(dst)],
        check=True,
    )
    y, _ = sf.read(str(dst))
    # Trim edges tightly
    y_trim, _ = librosa.effects.trim(y, top_db=34)
    fade = round(0.008 * SR)
    if len(y_trim) > 2 * fade:
        y_trim[:fade] *= np.linspace(0, 1, fade)
        y_trim[-fade:] *= np.linspace(1, 0, fade)
    sf.write(str(dst), y_trim, SR, subtype="PCM_16")
    clips.append((name, role, text, pause_after, y_trim))

# 2. Assemble sequential narration with 0.12s opening offset and >=0.25s tail
cursor = 0.12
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

TOTAL_DUR = round(cursor + 0.15, 2)
N = round(TOTAL_DUR * SR)
narration = np.zeros(N, dtype=np.float64)

for span, (_, _, _, _, y) in zip(line_spans, clips):
    i0 = round(span["start"] * SR)
    n = min(len(y), N - i0)
    if n > 0:
        narration[i0:i0 + n] = y[:n]

# Normalize narration peak to -2.5 dBFS
narration *= (10 ** (-2.5 / 20.0)) / (np.max(np.abs(narration)) + 1e-9)
sf.write(str(VDIR / "narration.wav"), narration, SR, subtype="PCM_24")

# 3. Compute 60fps vocal RMS envelope & energy-aligned word timings
hop = SR // FPS  # 800 samples per 60fps frame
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
    # Split speech islands to respect internal sentence pauses!
    intervals = librosa.effects.split(seg, top_db=30, frame_length=1024, hop_length=256)
    # Build active time map across islands
    active_samples = []
    for a, b in intervals:
        active_samples.append((t0 + a / SR, t0 + b / SR))
    if not active_samples:
        active_samples = [(t0, t1)]

    # Flatten active intervals proportionally by word weight (chars + punctuation pause weight)
    words = span["text"].split()
    weights = []
    for w in words:
        clean = "".join(c for c in w if c.isalnum())
        wt = max(2, len(clean))
        if w.endswith((".", "?", "!")):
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
    print(f"  [{l['start']:5.2f} - {l['end']:5.2f}] ({l['role']:8s}) {l['text']}")
