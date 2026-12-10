#!/usr/bin/env python3
"""Build timeline.json (30 fps lip-sync RMS + caption chunks) and subtitles_en.srt
from the selected natural-duration voice takes (zero time-stretching / pitch-shifting).
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
LINES = json.loads((ROOT / "lines.json").read_text())
MANIFEST = json.loads((ROOT / "voice" / "selected_manifest.json").read_text())

FPS = 30
DUR = 32.0
N_FRAMES = int(round(DUR * FPS))  # 960 frames

def fmt_srt_time(s: float) -> str:
    ms = int(round(max(0.0, s) * 1000))
    hh = ms // 3600000
    mm = (ms % 3600000) // 60000
    ss = (ms % 60000) // 1000
    rem = ms % 1000
    return f"{hh:02d}:{mm:02d}:{ss:02d},{rem:03d}"

zico_rms = np.zeros(N_FRAMES, dtype=np.float64)
leo_rms = np.zeros(N_FRAMES, dtype=np.float64)
placed = []
srt_entries = []

for idx, ln in enumerate(LINES):
    lid = ln["id"]
    info = MANIFEST[lid]
    wav_path = ROOT / info["file"]
    y, sr = sf.read(str(wav_path))
    if y.ndim > 1:
        y = y.mean(axis=1)
    dur = len(y) / sr
    start = ln["target_start"]
    end = start + dur

    # Compute 30 fps normalized RMS for lip-sync
    hop = int(round(sr / FPS))
    n_f = int(np.ceil(len(y) / hop))
    rms_arr = np.zeros(n_f)
    for fi in range(n_f):
        seg = y[fi * hop : min(len(y), (fi + 1) * hop)]
        if len(seg):
            rms_arr[fi] = np.sqrt(np.mean(seg ** 2))
    mx = np.max(rms_arr) + 1e-9
    rms_norm = np.clip(rms_arr / (mx * 0.72), 0.0, 1.0)

    f0 = int(round(start * FPS))
    for k, val in enumerate(rms_norm):
        gf = f0 + k
        if 0 <= gf < N_FRAMES:
            if ln["speaker"] == "Zico":
                zico_rms[gf] = max(zico_rms[gf], float(val))
            else:
                leo_rms[gf] = max(leo_rms[gf], float(val))

    # Split chunks proportional to character count (natural speech pacing)
    chunks = ln["chunks"]
    weights = [max(2, len(c["text"])) for c in chunks]
    tot_w = sum(weights)
    cur = start
    timed_chunks = []
    for c, w in zip(chunks, weights):
        cdur = dur * (w / tot_w)
        timed_chunks.append({
            "t0": round(cur, 3),
            "t1": round(cur + cdur, 3),
            "text": c["text"],
            "key": c["key"],
        })
        cur += cdur

    placed.append({
        "id": lid,
        "speaker": ln["speaker"],
        "file": info["file"],
        "start": round(start, 3),
        "end": round(end, 3),
        "duration": round(dur, 4),
        "tts": ln["tts"],
        "chunks": timed_chunks,
    })

    srt_entries.append(
        f"{idx + 1}\n{fmt_srt_time(start)} --> {fmt_srt_time(end)}\n{ln['speaker']}: {ln['tts']}\n"
    )

timeline = {
    "duration": DUR,
    "fps": FPS,
    "frames": N_FRAMES,
    "dialogue": placed,
    "zico_rms": [round(float(v), 3) for v in zico_rms],
    "leo_rms": [round(float(v), 3) for v in leo_rms],
}

(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=2))
(ROOT / "subtitles_en.srt").write_text("\n".join(srt_entries))
print(f"Wrote timeline.json ({len(placed)} lines, {N_FRAMES} frames) and subtitles_en.srt")
for p in placed:
    print(f"  {p['id']} [{p['speaker']:4s}] {p['start']:5.2f}s -> {p['end']:5.2f}s (dur={p['duration']:.2f}s) | {p['tts']}")
