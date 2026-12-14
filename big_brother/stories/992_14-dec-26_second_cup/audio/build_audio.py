"""Mix the practical audio cues from the shared picture timeline."""
import json
from pathlib import Path
import subprocess

import numpy as np

STORY = Path(__file__).resolve().parents[1]
LIBRARY = STORY.parents[2] / "skills/sfx_library"
RATE = 48_000

def decode(path):
    audio = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le",
        "-ac", "2", "-ar", str(RATE), "-",
    ])
    return np.frombuffer(audio, dtype="<f4").reshape(-1, 2)

def ffmpeg(*args):
    return subprocess.run(
        ["ffmpeg", "-y", "-hide_banner", "-nostats", *args],
        check=True, capture_output=True, text=True,
    )

timeline = json.loads((STORY / "timeline.json").read_text())
mix = np.zeros((round(timeline["duration"] * RATE), 2), dtype=np.float32)

for cue in timeline["cues"]:
    source = decode(LIBRARY / cue["file"])
    offset = round(cue["offset"] * RATE)
    start = round(cue["t"] * RATE)
    count = min(round(cue["end"] * RATE) - start, len(source) - offset)
    clip = source[offset : offset + count].copy()
    fade_in = round((0.012 if cue["id"] == "rain" else 0.006) * RATE)
    fade_out = round((0.12 if cue["id"] == "rain" else 0.09) * RATE)
    clip[:fade_in] *= np.linspace(0, 1, fade_in)[:, None]
    clip[-fade_out:] *= np.linspace(1, 0, fade_out)[:, None]
    angle = (cue["pan"] + 1) * np.pi / 4
    pan = np.array([np.cos(angle), np.sin(angle)]) * np.sqrt(2)
    mix[start : start + count] += clip * pan * cue["gain"]

raw = STORY / "out/mix.raw"
raw.write_bytes(mix.astype("<f4").tobytes())
source_args = ("-f", "f32le", "-ar", str(RATE), "-ac", "2", "-i", str(raw))
norm = "loudnorm=I=-14:TP=-2.0:LRA=10"
pass_one = ffmpeg(*source_args, "-af", f"{norm}:print_format=json", "-f", "null", "-")
measurements, _ = json.JSONDecoder().raw_decode(pass_one.stderr[pass_one.stderr.rfind("{") :])
measured = ":".join(
    f"measured_{key}={measurements[f'input_{key.lower()}']}"
    for key in ("I", "TP", "LRA", "thresh")
)
ffmpeg(
    *source_args, "-af", f"{norm}:{measured}:offset={measurements['target_offset']}:linear=true",
    "-ar", str(RATE), "-c:a", "pcm_s24le", str(STORY / "out/mix.wav"),
)
