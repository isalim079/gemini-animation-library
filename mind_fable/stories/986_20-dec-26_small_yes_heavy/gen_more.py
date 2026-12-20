#!/usr/bin/env python3
"""Generate additional takes for lines whose first takes ended with Qwen 0.6B babble/trailing repeats.

Same rules: natural takes only, never time-stretched. max_new_tokens is capped near each line's slot
so a runaway take is cut short instead of rambling, and sampling is slightly cooler with a stronger
repetition penalty to help the tiny 0.6B model hit EOS cleanly. Alternate punctuation variants are
allowed (same words). Writes voice/takes/{lid}_{k}.wav starting at --start.
"""
import argparse
import json
import os
import time
from pathlib import Path

import numpy as np
import soundfile as sf
import torch
from scipy import signal

ROOT = Path(__file__).resolve().parent
WS = ROOT.parent.parent.parent
os.environ.setdefault("HF_HOME", str(WS / ".cache" / "huggingface"))
from qwen_tts import Qwen3TTSModel  # noqa: E402

ap = argparse.ArgumentParser()
ap.add_argument("--only", default="")
ap.add_argument("--takes", type=int, default=3)
ap.add_argument("--start", type=int, default=10)
ap.add_argument("--temp", type=float, default=0.8)
ap.add_argument("--rep", type=float, default=1.15)
args = ap.parse_args()
only = [x for x in args.only.split(",") if x]

OUT = ROOT / "voice" / "takes"
SR_OUT = 48000
lines = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}

# Same-words punctuation variants cycled through to vary prosody / help EOS
VARIANTS = {
    "leo_01": ["Seriously? How?", "Seriously, how?", "Seriously? How?!", "Seriously... how??"],
    "zico_03": ["Uh, yes. Okay.", "Uh... yes, okay.", "Yes. Okay.", "Uh... yes. Okay..."],
    "leo_04": ["And no to yourself?", "And no... to yourself?", "And no to... yourself?", "And... no to yourself?"],
    "leo_02": ["Bro. It is just five minutes!", "Bro! It is just five minutes!", "Bro... it is just five minutes!", "Bro, it is just five minutes!"],
    "zico_04": ["Was it? Or was it the tenth yes today?", "Was it... or was it the tenth yes today?", "Was it? Or was it the tenth yes, today?", "Was it? Or was it the tenth... yes today?"],
    "zico_05": ["Work. Home. Friends. I said yes to all.", "Work... Home... Friends... I said yes to all.", "Work, home, friends. I said yes to all.", "Work. Home. Friends. I said yes... to all."],
    "zico_07": ["No. Say... maybe. Let me check first.", "No. Say maybe... let me check first.", "No... say... maybe. Let me check first.", "No. Say... maybe. Let me check, first."],
    "zico_09": ["One yes is light. A hundred yeses break you.", "One yes is light... a hundred yeses break you.", "One yes is light. A hundred yeses... break you.", "One yes is light. A hundred yeses, break you."],
    "leo_06": ["The table is still whole.", "The table... is still whole.", "The table is... still whole.", "The table is still... whole."],
    "leo_05": ["So... just say no?", "So, just say no?", "So... just say no.", "So... just say no?"],
    "maya_01": ["Can you help me? Just five minutes!", "Can you help me? Just five minutes.", "Can you help me... just five minutes!", "Can you help me? Just... five minutes!"],
    "maya_02": ["Can you help me? Just five minutes!", "Can you help me? Just five minutes.", "Can you help me... just five minutes!", "Can you help me? Just... five minutes!"],
    "zico_06": ["Every time.", "Every... time.", "Every time...", "Every time!"],
    "zico_08": ["Maybe. Let me check, then I tell you.", "Maybe. Let me check... then I tell you.", "Maybe... let me check, then I tell you.", "Maybe. Let me check, then I tell you."],
    "leo_07": ["Send this to your always-yes friend.", "Send this to your always yes friend.", "Send this... to your always-yes friend.", "Send this to your always-yes... friend."],
    "zico_02": ["Look. One tiny favor.", "Look... one tiny favor.", "Look. One tiny... favor.", "Look, one tiny favor."],
    "zico_01": ["Do you know why one small yes feels so heavy?", "Do you know... why one small yes feels so heavy?", "Do you know why one small yes... feels so heavy?", "Do you know why one small yes feels... so heavy?"],
    "zico_04b": [],
}
VARIANTS["leo_03"] = ["Tenth?", "Tenth?!", "Tenth...", "Tenth?", "Tenth?!"]

ids = only or [k for k in VARIANTS if k != "zico_04b"]
device = "cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu")
try:
    torch.set_num_threads(max(1, os.cpu_count() or 8))
except Exception:
    pass
t0 = time.time()
model = Qwen3TTSModel.from_pretrained("Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice", device_map=device, dtype=torch.float32)
print(f"model loaded in {time.time() - t0:.1f}s", flush=True)

manifest_path = OUT / "extra_manifest.json"
manifest = json.loads(manifest_path.read_text(encoding="utf-8")) if manifest_path.exists() else {}

for lid in ids:
    ln = lines[lid]
    slot = ln["target_end"] - ln["target_start"]
    cap = int(min(280, max(30, round(13.0 * (slot + 0.85)))))
    vs = VARIANTS[lid]
    for j in range(args.takes):
        k = args.start + j
        text = vs[j % len(vs)]
        seed = 15000 + 53 * k + sum(map(ord, lid))
        torch.manual_seed(seed)
        np.random.seed(seed % (2**32))
        t1 = time.time()
        wavs, sr = model.generate_custom_voice(
            text=[text], language="english", speaker=[ln["voice"]],
            max_new_tokens=cap, temperature=args.temp, repetition_penalty=args.rep,
            top_p=0.95, top_k=40,
        )
        y = np.asarray(wavs[0], dtype=np.float64)
        if y.ndim > 1:
            y = y.mean(axis=-1)
        pk = np.max(np.abs(y)) + 1e-9
        idx = np.where(np.abs(y) > pk * 10 ** (-40 / 20))[0]
        if len(idx):
            pad = round(0.025 * sr)
            y = y[max(0, idx[0] - pad) : min(len(y), idx[-1] + pad)]
        g = np.gcd(sr, SR_OUT)
        y = signal.resample_poly(y, SR_OUT // g, sr // g)
        n = round(0.008 * SR_OUT)
        if len(y) > 2 * n:
            y[:n] *= np.linspace(0, 1, n)
            y[-n:] *= np.linspace(1, 0, n)
        y *= 10 ** (-3.0 / 20) / (np.max(np.abs(y)) + 1e-9)
        p = OUT / f"{lid}_{k}.wav"
        sf.write(str(p), y, SR_OUT, subtype="PCM_24")
        manifest[p.stem] = {"line": lid, "text": text, "seed": seed, "cap": cap, "dur": round(len(y) / SR_OUT, 3)}
        manifest_path.write_text(json.dumps(manifest, indent=2), encoding="utf-8")
        print(f"{p.name:13s} [{text}] cap={cap} dur={len(y)/SR_OUT:.2f}s ({time.time()-t1:.1f}s)", flush=True)
print("DONE extra gen", flush=True)
