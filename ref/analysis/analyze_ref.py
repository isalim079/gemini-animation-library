#!/usr/bin/env python3
"""Measured visual, pacing, palette, and audio analysis for ref/reference.mp4 (Steps 2, 5, 6, 7)."""
import csv
import json
import re
import subprocess
from pathlib import Path

import librosa
import numpy as np
import soundfile as sf
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent  # ./ref
AN = ROOT / "analysis"
FRAMES = AN / "frames"
FRAMES.mkdir(parents=True, exist_ok=True)
VID = ROOT / "reference.mp4"
AUD = AN / "audio.wav"

# 1. Exact video metadata
probe = json.loads(
    subprocess.check_output(
        ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(VID)],
        text=True,
    )
)
vstream = next(s for s in probe["streams"] if s["codec_type"] == "video")
DUR = float(probe["format"]["duration"])
FPS_N, FPS_D = map(int, vstream["r_frame_rate"].split("/"))
FPS = FPS_N / FPS_D

# 2. Shot boundary detection via ffmpeg scdet (threshold=14, reliable for 2D animation)
p = subprocess.run(
    ["ffmpeg", "-hide_banner", "-i", str(VID), "-vf", "scdet=threshold=14", "-f", "null", "-"],
    capture_output=True, text=True,
)
cuts = [0.0]
for m in re.finditer(r"lavfi\.scd\.time:\s*([0-9.]+)", p.stderr):
    t = float(m.group(1))
    if t - cuts[-1] >= 0.45 and t < DUR - 0.5:
        cuts.append(round(t, 3))
cuts.append(round(DUR, 3))

shots = []
for i in range(len(cuts) - 1):
    s0, s1 = cuts[i], cuts[i + 1]
    d = round(s1 - s0, 3)
    shots.append({"shot_id": f"S{i+1:03d}", "start": s0, "end": s1, "duration": d})

durs = np.array([s["duration"] for s in shots])
avg_shot = float(np.mean(durs))
med_shot = float(np.median(durs))
cuts_per_10s = round((len(shots) - 1) / (DUR / 10.0), 2)

# Histogram buckets
hist = {
    "<1.5s": int(np.sum(durs < 1.5)),
    "1.5-3.0s": int(np.sum((durs >= 1.5) & (durs < 3.0))),
    "3.0-5.0s": int(np.sum((durs >= 3.0) & (durs < 5.0))),
    "5.0-8.0s": int(np.sum((durs >= 5.0) & (durs < 8.0))),
    ">8.0s": int(np.sum(durs >= 8.0)),
}

# Pace curve across 4 acts (Hook 0-60s, Build 60-240s, Peak 240-390s, Resolve 390-end)
def act_stats(a, b):
    sub = [s["duration"] for s in shots if s["start"] >= a and s["start"] < b]
    if not sub:
        return {"shots": 0, "avg_s": 0.0, "cuts_per_10s": 0.0}
    return {
        "shots": len(sub),
        "avg_s": round(float(np.mean(sub)), 2),
        "cuts_per_10s": round(len(sub) / ((b - a) / 10.0), 2),
    }

pace_curve = {
    "hook_0_60s": act_stats(0, 60),
    "build_60_240s": act_stats(60, 240),
    "peak_240_390s": act_stats(240, 390),
    "resolve_390_end": act_stats(390, DUR),
}

# 3. Extract 24 evenly spaced representative frames (every ~20s + key story beats) for visual QA & K-means palette
sample_times = [round(t, 2) for t in np.linspace(4.0, DUR - 18.0, 24)]
frame_paths = []
for idx, st in enumerate(sample_times):
    fp = FRAMES / f"f_{idx:02d}_{st:06.2f}s.jpg"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-ss", str(st), "-i", str(VID), "-frames:v", "1", "-q:v", "3", str(fp)],
        check=True,
    )
    frame_paths.append((st, fp))

# Build 6x4 contact sheet
w, h = 320, 180
sheet = Image.new("RGB", (6 * w, 4 * h), (12, 12, 14))
for i, (_, fp) in enumerate(frame_paths):
    im = Image.open(fp).resize((w, h), Image.Resampling.LANCZOS)
    sheet.paste(im, ((i % 6) * w, (i // 6) * h))
sheet.save(AN / "contact_sheet.jpg", quality=90)

# K-means 5-color palette per act (pure numpy k-means)
def kmeans5(img_paths):
    pix = []
    for p in img_paths:
        im = Image.open(p).convert("RGB").resize((96, 54))
        pix.append(np.asarray(im, dtype=np.float32).reshape(-1, 3))
    X = np.concatenate(pix, axis=0)
    rng = np.random.default_rng(42)
    centers = X[rng.choice(len(X), 5, replace=False)]
    for _ in range(18):
        dists = np.linalg.norm(X[:, None, :] - centers[None, :, :], axis=2)
        labels = np.argmin(dists, axis=1)
        for k in range(5):
            pts = X[labels == k]
            if len(pts):
                centers[k] = pts.mean(axis=0)
    counts = np.bincount(labels, minlength=5)
    order = np.argsort(-counts)
    pal = []
    lumas = []
    for k in order:
        r, g, b = [int(round(v)) for v in centers[k]]
        hx = f"#{r:02X}{g:02X}{b:02X}"
        frac = round(float(counts[k]) / len(X), 3)
        luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
        lumas.append(luma)
        pal.append({"hex": hx, "pct": round(frac * 100, 1), "luma": round(luma, 1)})
    contrast = round((max(lumas) + 12.75) / (min(lumas) + 12.75), 2)
    return {"colors": pal, "luma_contrast_ratio": contrast}

act_palettes = {
    "act1_hook_0_60s": kmeans5([fp for st, fp in frame_paths if st < 60]),
    "act2_build_60_240s": kmeans5([fp for st, fp in frame_paths if 60 <= st < 240]),
    "act3_peak_240_390s": kmeans5([fp for st, fp in frame_paths if 240 <= st < 390]),
    "act4_resolve_390_end": kmeans5([fp for st, fp in frame_paths if st >= 390]),
}

# 4. Audio analysis (librosa: spectral balance, BPM, onsets, cut sync within +-2 frames = +-83ms)
y, sr = librosa.load(str(AUD), sr=22050, mono=True)
S = np.abs(librosa.stft(y, n_fft=2048)) ** 2
freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
tot_e = float(np.sum(S)) + 1e-12
bands = {
    "sub_20_80hz_pct": round(100.0 * float(np.sum(S[(freqs >= 20) & (freqs < 80)])) / tot_e, 1),
    "low_80_250hz_pct": round(100.0 * float(np.sum(S[(freqs >= 80) & (freqs < 250)])) / tot_e, 1),
    "mid_250_2000hz_pct": round(100.0 * float(np.sum(S[(freqs >= 250) & (freqs < 2000)])) / tot_e, 1),
    "high_mid_2000_6000hz_pct": round(100.0 * float(np.sum(S[(freqs >= 2000) & (freqs < 6000)])) / tot_e, 1),
    "air_6000_plus_pct": round(100.0 * float(np.sum(S[freqs >= 6000])) / tot_e, 1),
}
centroid_hz = round(float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sr))), 1)
rolloff_hz = round(float(np.mean(librosa.feature.spectral_rolloff(y=y, sr=sr, roll_percent=0.95))), 1)
tempo, _ = librosa.beat.beat_track(y=y, sr=sr)
bpm = round(float(np.atleast_1d(tempo)[0]), 1)
onsets = librosa.onset.onset_detect(y=y, sr=sr, units="time")
onsets_per_s = round(len(onsets) / DUR, 2)

# Sync check: cuts landing within +-83ms (2 frames @ 24fps) of an audio onset
interior_cuts = cuts[1:-1]
synced = sum(1 for c in interior_cuts if len(onsets) and np.min(np.abs(onsets - c)) <= 0.083)
sync_pct = round(100.0 * synced / max(1, len(interior_cuts)), 1)

# Write shots.csv
with open(AN / "shots.csv", "w", newline="", encoding="utf-8") as f:
    wcsv = csv.writer(f)
    wcsv.writerow(["shot_id", "start_s", "end_s", "duration_s", "transition_in", "transition_out", "notes"])
    for s in shots:
        wcsv.writerow([s["shot_id"], s["start"], s["end"], s["duration"], "cut", "cut", "measured via scdet"])

# Write audio cue sheet (strongest acoustic peaks + silences)
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
rms_db = librosa.amplitude_to_db(rms, ref=np.max)
times_rms = librosa.frames_to_time(np.arange(len(rms)), sr=sr, hop_length=512)
peak_onsets = librosa.onset.onset_detect(y=y, sr=sr, units="time", delta=0.22, wait=40)
with open(AN / "cue_sheet.csv", "w", newline="", encoding="utf-8") as f:
    wcsv = csv.writer(f)
    wcsv.writerow(["time_s", "sound_event", "layer", "level_rel_db", "nearest_cut_delta_ms"])
    for ot in peak_onsets[:80]:
        idx = int(np.argmin(np.abs(times_rms - ot)))
        lvl = round(float(rms_db[idx]), 1)
        cd = round(float(np.min(np.abs(np.array(cuts) - ot))) * 1000.0, 1)
        wcsv.writerow([round(float(ot), 2), "acoustic_peak_onset", "music_or_sfx", lvl, cd])

summary = {
    "video": {"width": int(vstream["width"]), "height": int(vstream["height"]), "fps": round(FPS, 3), "duration_s": round(DUR, 2)},
    "pacing": {
        "total_shots": len(shots),
        "avg_shot_s": round(avg_shot, 2),
        "median_shot_s": round(med_shot, 2),
        "cuts_per_10s": cuts_per_10s,
        "histogram": hist,
        "pace_curve": pace_curve,
    },
    "palettes_kmeans5": act_palettes,
    "audio_spectral": {
        "bpm_est": bpm,
        "centroid_hz": centroid_hz,
        "rolloff95_hz": rolloff_hz,
        "onsets_per_s": onsets_per_s,
        "cuts_within_2frames_pct": sync_pct,
        "bands": bands,
    },
}
(AN / "metrics.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
print(json.dumps(summary, indent=2))
