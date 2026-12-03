#!/usr/bin/env python3
"""Try spelling variants for hard syllables; writes voice/variants/<tag>_<k>.wav and prints ASR."""
import os, sys, json
from pathlib import Path
import numpy as np, soundfile as sf, torch
from scipy import signal
os.environ["HF_HOME"] = "/Volumes/Salim_EX/salim/2D_animation_test/.cache/huggingface"
from qwen_tts import Qwen3TTSModel
from faster_whisper import WhisperModel
ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "voice" / "variants"; OUT.mkdir(parents=True, exist_ok=True)
VARS = json.loads(sys.argv[1])  # [[tag, speaker, text], ...]
K = int(sys.argv[2]) if len(sys.argv) > 2 else 2
m = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map="mps", dtype=torch.float32)
asr = WhisperModel("base.en", device="cpu", compute_type="int8")
for tag, sp, text in VARS:
    for k in range(K):
        seed = 7000 + 31 * k + sum(map(ord, tag)); torch.manual_seed(seed)
        w, sr = m.generate_custom_voice(text=[text], language="english", speaker=[sp], max_new_tokens=200)
        y = w[0].astype(np.float64); pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 0.01)[0]
        y = y[max(0, idx[0] - 720): idx[-1] + 720]
        g = np.gcd(sr, 48000); y = signal.resample_poly(y, 48000 // g, sr // g); y *= 0.7 / (np.max(np.abs(y)) + 1e-9)
        p = OUT / f"{tag}_{k}.wav"; sf.write(str(p), y, 48000, subtype="PCM_24")
        segs, _ = asr.transcribe(str(p), language="en", beam_size=5)
        print(f"{p.stem:14s} seed={seed} {len(y)/48000:.2f}s | {text!r} -> {' '.join(s.text for s in segs).strip()!r}", flush=True)
