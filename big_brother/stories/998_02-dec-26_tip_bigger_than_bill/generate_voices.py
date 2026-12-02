#!/usr/bin/env python3
"""Generate clean natural voices for Big Brother Ep. 2 (He Left a Tip Bigger Than the Bill).
Uses Qwen3-TTS CustomVoice ('ryan') for Narrator and VoiceDesign (1.7B) for Big Brother,
picking the highest earshot-realness take in natural baritone register (no atempo/pitch_shift).
"""
import os
import sys
import time
from pathlib import Path
import librosa
import numpy as np
import soundfile as sf
import torch
from scipy import signal

WS = Path("/Volumes/Salim_EX/salim/2D_animation_test")
os.environ["HF_HOME"] = str(WS / ".cache/huggingface")
os.environ.setdefault("EARSHOT_HOME", str(WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/earshot-cache"))
os.environ.setdefault("EARSHOT_OFFLINE", "1")
sys.path.insert(0, str(WS / "tiny_transistor/stories/998_18-nov-26_v1/revision/audio/work/python-deps"))
sys.path.insert(0, str(WS / "skills/earshot"))

from earshot import api
from qwen_tts import Qwen3TTSModel

OUT = WS / "big_brother/stories/998_02-dec-26_tip_bigger_than_bill/voice"
CAND = OUT / "candidates"
OUT.mkdir(parents=True, exist_ok=True)
CAND.mkdir(parents=True, exist_ok=True)

BB_INSTRUCT = (
    "A calm, warm, reliable older-brother man in his late 20s with a smooth gentle baritone voice, "
    "speaking sincerely and kindly with an unhurried soft smile."
)
NOTE_INSTRUCT = (
    "The same calm, warm older-brother man in his late 20s with a gentle baritone voice, "
    "speaking softly and thoughtfully as if heard quietly while reading a handwritten note."
)

LINES = [
    ("01_hook",        "custom", "ryan",          "It was hard work. She had been on her feet for twelve hours. Nobody said thank you."),
    ("02a_tables",     "custom", "ryan",          "Table after table. Nobody looked up."),
    ("02b_name",       "custom", "ryan",          "Nobody asked her name."),
    ("03_last_table",  "custom", "ryan",          "Big Brother was her last table."),
    ("04a_he_said",    "custom", "ryan",          "He ate. He smiled. He said,"),
    ("04b_bb_thanks",  "design", BB_INSTRUCT,     "Thank you. This was the best part of my day."),
    ("05_left_tip",    "custom", "ryan",          "Then he left a tip. Bigger than the bill."),
    ("06a_note_intro", "custom", "ryan",          "And a note, under the plate."),
    ("06b_note_quote", "design", NOTE_INSTRUCT,   "You were the best part of my day."),
    ("07a_read",       "custom", "ryan",          "She read the note. She looked up."),
    ("07b_smiled",     "custom", "ryan",          "She smiled, for the first time all day."),
    ("08_kind_word",   "custom", "ryan",          "One kind word. That was all it took."),
    ("09_ending",      "custom", "ryan",          "Big Brother noticed."),
]

# Keep exact script line on 01_hook:
LINES[0] = ("01_hook", "custom", "ryan", "She had been on her feet for twelve hours. Nobody said thank you.")

SR_OUT = 48000
device = "mps" if torch.backends.mps.is_available() else "cpu"


def process_clip(wav: np.ndarray, sr: int, out_path: Path) -> tuple[float, float]:
    y = wav.astype(np.float64)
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
    sf.write(str(out_path), y48, SR_OUT, subtype="PCM_16")
    f0, voiced, _ = librosa.pyin(y48, fmin=70, fmax=360, sr=SR_OUT)
    fv = f0[voiced & ~np.isnan(f0)]
    f0_med = float(np.median(fv)) if len(fv) else 0.0
    r = api.realness(str(out_path))
    p_real = float(r.get("p_real") or 0.0)
    return f0_med, p_real


t0 = time.time()
todo_custom = [item for item in LINES if item[1] == "custom" and not (OUT / f"{item[0]}.wav").exists()]
todo_design = [item for item in LINES if item[1] == "design" and not (OUT / f"{item[0]}.wav").exists()]

if todo_custom:
    cv = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map=device, dtype=torch.float32)
    print(f"Loaded CustomVoice in {time.time()-t0:.1f}s ({len(todo_custom)} lines left)", flush=True)
    for name, mode, spec, text in todo_custom:
        best = None
        for k in range(2):
            wavs, sr = cv.generate_custom_voice(text=[text], language="english", speaker=[spec], max_new_tokens=260)
            cand_p = CAND / f"{name}_t{k}.wav"
            f0_med, p_real = process_clip(wavs[0], sr, cand_p)
            baritone_bonus = 0.25 if (95 <= f0_med <= 165) else -0.25
            score = p_real + baritone_bonus
            print(f"  {cand_p.name:20s} f0={f0_med:5.1f}Hz p_real={p_real:.3f} dur={len(sf.read(str(cand_p))[0])/SR_OUT:.2f}s", flush=True)
            if best is None or score > best[0]:
                best = (score, cand_p, f0_med, p_real)
        final_p = OUT / f"{name}.wav"
        final_p.write_bytes(best[1].read_bytes())
        print(f"-> CHOSE {final_p.name} (f0={best[2]:.1f}Hz, p_real={best[3]:.3f})", flush=True)
    del cv
    if torch.backends.mps.is_available():
        torch.mps.empty_cache()

if todo_design:
    t1 = time.time()
    vd = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", device_map=device, dtype=torch.float32)
    print(f"Loaded VoiceDesign in {time.time()-t1:.1f}s ({len(todo_design)} lines left)", flush=True)
    for name, mode, spec, text in todo_design:
        best = None
        for k in range(2):
            wavs, sr = vd.generate_voice_design(text=text, language="english", instruct=spec, max_new_tokens=220)
            cand_p = CAND / f"{name}_t{k}.wav"
            f0_med, p_real = process_clip(wavs[0], sr, cand_p)
            baritone_bonus = 0.25 if (95 <= f0_med <= 165) else -0.25
            score = p_real + baritone_bonus
            print(f"  {cand_p.name:20s} f0={f0_med:5.1f}Hz p_real={p_real:.3f} dur={len(sf.read(str(cand_p))[0])/SR_OUT:.2f}s", flush=True)
            if best is None or score > best[0]:
                best = (score, cand_p, f0_med, p_real)
        final_p = OUT / f"{name}.wav"
        final_p.write_bytes(best[1].read_bytes())
        print(f"-> CHOSE {final_p.name} (f0={best[2]:.1f}Hz, p_real={best[3]:.3f})", flush=True)
