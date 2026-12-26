#!/usr/bin/env python3
"""Generate Zico and Leo dialogue takes via local offline Qwen3-TTS-12Hz-1.7B-VoiceDesign and Whisper-align them."""
import json
import os
import re
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from huggingface_hub import snapshot_download
from scipy import signal

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent.parent.parent
os.environ["HF_HOME"] = str(WS / ".cache" / "huggingface")
os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["TOKENIZERS_PARALLELISM"] = "false"

from qwen_tts import Qwen3TTSModel  # noqa: E402

OUT = ROOT / "voice" / "takes"
SEL = ROOT / "voice" / "selected"
OUT.mkdir(parents=True, exist_ok=True)
SEL.mkdir(parents=True, exist_ok=True)
SR_OUT = 48000

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
snap_root = WS / ".cache" / "huggingface" / "hub" / "models--Qwen--Qwen3-TTS-12Hz-1.7B-VoiceDesign" / "snapshots"
model_path = str(sorted(snap_root.iterdir())[0])
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")

t0 = time.time()
model = Qwen3TTSModel.from_pretrained(
    model_path,
    device_map=device,
    dtype=torch.float32,
    local_files_only=True,
    attn_implementation="sdpa",
)
print(f"Loaded Qwen3-TTS VoiceDesign on {device} in {time.time()-t0:.1f}s", flush=True)

manifest = {}
for idx, ln in enumerate(lines):
    lid = ln["id"]
    target_dur = ln["target_end"] - ln["target_start"]
    candidates = []
    for k in range(2):
        seed = 8100 + idx * 41 + k * 19
        torch.manual_seed(seed)
        np.random.seed(seed)
        t1 = time.time()
        wavs, sr = model.generate_voice_design(
            text=ln["tts"],
            language="english",
            instruct=ln["instruct"],
            max_new_tokens=180,
        )
        y = np.asarray(wavs[0], dtype=np.float64)
        if y.ndim > 1:
            y = y.mean(axis=-1)
        pk = np.max(np.abs(y)) + 1e-9
        nz = np.where(np.abs(y) > pk * 10 ** (-40 / 20))[0]
        if len(nz):
            y = y[max(0, nz[0] - round(0.02 * sr)) : min(len(y), nz[-1] + round(0.04 * sr))]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        n = round(0.008 * SR_OUT)
        if len(y) > 2 * n:
            y[:n] *= np.linspace(0, 1, n)
            y[-n:] *= np.linspace(1, 0, n)
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        dur = len(y) / SR_OUT
        p = OUT / f"{lid}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        overflow = max(0.0, dur - (target_dur + 0.12))
        cost = abs(dur - target_dur) + overflow * 3.0
        candidates.append((cost, dur, p))
        print(f"  {p.name} [{ln['speaker']}] dur={dur:.2f}s (slot {target_dur:.2f}s) ({time.time()-t1:.1f}s)", flush=True)

    candidates.sort(key=lambda x: x[0])
    _, best_dur, best_p = candidates[0]
    (SEL / f"{lid}.wav").write_bytes(best_p.read_bytes())
    manifest[lid] = {"speaker": ln["speaker"], "selected": best_p.name, "dur": round(best_dur, 3)}

# Align with faster-whisper
from faster_whisper import WhisperModel  # noqa: E402
fw_path = snapshot_download("Systran/faster-whisper-base.en", local_files_only=True)
wm = WhisperModel(fw_path, device="cpu", compute_type="int8")

aligned = {}
for ln in lines:
    lid = ln["id"]
    p = SEL / f"{lid}.wav"
    info = sf.info(str(p))
    dur = info.frames / info.samplerate
    segs, _ = wm.transcribe(str(p), word_timestamps=True, language="en")
    raw_words, heard_parts = [], []
    for seg in segs:
        heard_parts.append(seg.text.strip())
        for w in (seg.words or []):
            tok = w.word.strip()
            if tok:
                raw_words.append([tok, round(float(w.start), 3), round(float(w.end), 3)])
    heard = " ".join(heard_parts).strip()
    tokens = ln["caption"].split()
    if len(raw_words) == len(tokens):
        words = [[tokens[i], raw_words[i][1], max(raw_words[i][2], raw_words[i][1] + 0.08)] for i in range(len(tokens))]
    elif raw_words:
        t_a, t_b = raw_words[0][1], max(raw_words[-1][2], raw_words[0][1] + 0.2)
        wts = [max(2, len(re.sub(r"[^A-Za-z0-9]", "", t))) for t in tokens]
        cur = t_a
        words = []
        for t, w in zip(tokens, wts):
            dt = (t_b - t_a) * (w / sum(wts))
            words.append([t, round(cur, 3), round(cur + dt, 3)])
            cur += dt
    else:
        dt = max(0.12, (dur - 0.08) / len(tokens))
        words = [[t, round(0.04 + i * dt, 3), round(0.04 + (i + 1) * dt, 3)] for i, t in enumerate(tokens)]
    aligned[lid] = {
        "id": lid,
        "speaker": ln["speaker"],
        "text": ln["caption"],
        "heard": heard,
        "dur": round(dur, 3),
        "words": words,
    }
    print(f"  ALIGN {lid} ({dur:.2f}s): heard={heard!r}", flush=True)

(ROOT / "voice" / "aligned.json").write_text(json.dumps(aligned, indent=2) + "\n", encoding="utf-8")
print("DONE generate_voices.py")
