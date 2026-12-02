#!/usr/bin/env python3
"""Generate all voice lines for Big Brother Ep. 1 (Nobody Sat With the New Boy at Lunch)."""
import os
import time
from pathlib import Path
import numpy as np
import soundfile as sf
import torch
from scipy import signal

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")

from qwen_tts import Qwen3TTSModel

OUT = WS / "big_brother/stories/999_02-dec-26_nobody_sat_lunch/voice"
OUT.mkdir(parents=True, exist_ok=True)

# Split dialogue cleanly so Narrator, Big Brother, and The New Boy have distinct natural voices!
LINES = [
    ("01_hook",     "custom", "ryan",  "It was his first day. He ate lunch alone. Again."),
    ("02_lunchbox", "custom", "ryan",  "He opened his lunch box. Nobody looked at him. Nobody asked his name."),
    ("03_spotted",  "custom", "ryan",  "Big Brother saw him. From across the room."),
    ("04a_walk",    "custom", "ryan",  "He walked over. He sat down. He said,"),
    ("04b_bb",      "custom", "aiden", "Hey. What game do you play?"),
    ("05a_boy",     "custom", "ryan",  "The boy looked up. He smiled a little."),
    ("05b_boyline", "design", "A shy, gentle 10-year-old boy speaking softly with a warm hopeful smile and natural rising question intonation.", "You play it too?"),
    ("06_talk",     "custom", "ryan",  "They talked the whole lunch. About games. About school. About nothing."),
    ("07_next_day", "custom", "ryan",  "The next day, the boy came back to the same table."),
    ("08_friends",  "custom", "ryan",  "This time, three other kids sat with them. He was not new anymore."),
    ("09_ending",   "custom", "ryan",  "Big Brother noticed."),
]

t0 = time.time()
device = "mps" if torch.backends.mps.is_available() else "cpu"
cv_model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map=device, dtype=torch.float32)
vd_model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map=device, dtype=torch.float32)
print(f"Models loaded in {time.time() - t0:.1f}s")

SR_OUT = 48000
for name, mode, spec, text in LINES:
    t1 = time.time()
    print(f"Generating {name} ({mode})...", flush=True)
    if mode == "design":
        wavs, sr = vd_model.generate_voice_design(text=text, language="english", instruct=spec, max_new_tokens=160)
    else:
        wavs, sr = cv_model.generate_custom_voice(text=[text], language="english", speaker=[spec], max_new_tokens=320)
    y = wavs[0].astype(np.float64)
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * (10 ** (-40 / 20)))[0]
    if len(idx):
        pad = round(0.03 * sr)
        y = y[max(0, idx[0] - pad):min(len(y), idx[-1] + pad)]
    g = np.gcd(sr, SR_OUT)
    y48 = signal.resample_poly(y, SR_OUT // g, sr // g)
    n = round(0.01 * SR_OUT)
    if len(y48) > 2 * n:
        y48[:n] *= np.linspace(0, 1, n)
        y48[-n:] *= np.linspace(1, 0, n)
    y48 *= (10 ** (-3.0 / 20.0)) / (np.max(np.abs(y48)) + 1e-9)
    p = OUT / f"{name}.wav"
    sf.write(str(p), y48, SR_OUT, subtype="PCM_16")
    print(f"  {p.name:16s} dur={len(y48)/SR_OUT:.2f}s ({time.time()-t1:.1f}s) | {text}", flush=True)
