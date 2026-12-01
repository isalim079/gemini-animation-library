import json
import os
import numpy as np
import librosa

here = os.path.dirname(os.path.abspath(__file__))
wav_path = os.path.join(here, "mix.wav")

y, sr = librosa.load(wav_path, sr=22050, mono=True)

# Beat tracking & onset detection
tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)
beat_times = librosa.frames_to_time(beat_frames, sr=sr).tolist()

onset_env = librosa.onset.onset_strength(y=y, sr=sr)
onset_frames = librosa.onset.onset_detect(onset_envelope=onset_env, sr=sr)
onset_times = librosa.frames_to_time(onset_frames, sr=sr).tolist()

# Sample RMS and onset envelope at 24 fps for 40s (960 frames)
fps = 24
dur = 40.0
total_frames = int(dur * fps)
rms = librosa.feature.rms(y=y)[0]
rms_times = librosa.frames_to_time(np.arange(len(rms)), sr=sr)
onset_times_full = librosa.frames_to_time(np.arange(len(onset_env)), sr=sr)

frame_times = np.arange(total_frames) / fps
rms_24 = np.interp(frame_times, rms_times, rms)
onset_24 = np.interp(frame_times, onset_times_full, onset_env)

# Normalize 0..1
if rms_24.max() > 0:
    rms_24 = rms_24 / rms_24.max()
if onset_24.max() > 0:
    onset_24 = onset_24 / onset_24.max()

tempo_val = float(tempo[0]) if hasattr(tempo, "__len__") else float(tempo)

data = {
    "tempo_bpm": round(tempo_val, 2),
    "fps": fps,
    "duration": dur,
    "beat_times": [round(float(x), 4) for x in beat_times],
    "onset_times": [round(float(x), 4) for x in onset_times],
    "rms_24fps": [round(float(x), 4) for x in rms_24],
    "onset_24fps": [round(float(x), 4) for x in onset_24],
}

out_json = os.path.join(here, "audio_sync.json")
with open(out_json, "w") as f:
    json.dump(data, f)

print(f"librosa analysis done: tempo={data['tempo_bpm']} BPM, beats={len(beat_times)}, onsets={len(onset_times)}")
