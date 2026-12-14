#!/usr/bin/env python3
"""Single source of truth for 988_16-dec-26_phineas_gage (28.00 s).

Reads:
  - lines.json
  - voice/takes/asr.json
  - voice/selected_manifest.json

Writes:
  - voice/zico.wav, voice/leo.wav, voice/gage.wav (48 kHz mono PCM_24 stems)
  - scene.json       (numeric 1:1 camera keys per shot across 7 shots + 4b insert)
  - timeline.json    (shots, events, captions with word timestamps, spans, rms_zico/leo/gage)
  - out/A_Rod_Went_Through_His_Head_Phineas_Gage.srt
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice/selected").mkdir(parents=True, exist_ok=True)

SR, FPS = 48000, 60
DUR = 28.00
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

LINES = json.loads((ROOT / "lines.json").read_text())
ASR_PATH = ROOT / "voice/takes/asr.json"
ASR = json.loads(ASR_PATH.read_text()) if ASR_PATH.exists() else {}


def pick_best_take(ln):
    lid = ln["id"]
    target_dur = ln["target_end"] - ln["target_start"]
    cands = []
    for p in sorted((ROOT / "voice/takes").glob(f"{lid}_*.wav")):
        stem = p.stem
        info = ASR.get(stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        # Prefer high ASR score first, then fitting cleanly inside slot
        overflow = max(0.0, dur - (target_dur + 0.15))
        cost = (1.0 - score) * 4.0 + abs(dur - target_dur) * 0.6 + overflow * 2.5
        cands.append((cost, score, dur, p, info.get("words", [])))
    assert cands, f"No takes found for {lid}"
    cands.sort(key=lambda x: x[0])
    cost, score, dur, best_p, words = cands[0]
    sel = ROOT / "voice/selected" / f"{lid}.wav"
    sel.write_bytes(best_p.read_bytes())
    print(f"PICK {lid:10s} -> {best_p.name:16s} asr={score:.2f} dur={dur:.2f}s (slot {target_dur:.2f}s)")
    return best_p, words


def load_clean(path):
    y, sr = sf.read(str(path))
    assert sr == SR
    y = y.astype(np.float64) if y.ndim == 1 else y.mean(1)
    # Trim leading/trailing silence > -42 dB
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * 10 ** (-42 / 20))[0]
    trim_s = 0.0
    if len(idx):
        pad = round(0.02 * SR)
        a = max(0, idx[0] - pad)
        b = min(len(y), idx[-1] + pad)
        trim_s = a / SR
        y = y[a:b].copy()
    fade = min(round(0.008 * SR), len(y) // 4)
    if fade > 1:
        y[:fade] *= np.linspace(0, 1, fade)
        y[-fade:] *= np.linspace(1, 0, fade)
    return y, trim_s


stems = {
    "zico": np.zeros(N),
    "leo": np.zeros(N),
    "gage": np.zeros(N),
}
spans = []
captions = []

for ln in LINES:
    best_p, raw_words = pick_best_take(ln)
    y, trim_s = load_clean(best_p)
    t0 = ln["target_start"]
    max_end = ln["target_end"] + 0.12
    max_n = round((max_end - t0) * SR)
    n = min(len(y), max(0, max_n), N - round(t0 * SR))
    if n < len(y):
        y = y[:n].copy()
        fade = min(round(0.025 * SR), n // 3)
        if fade > 1:
            y[-fade:] *= np.linspace(1, 0, fade)

    s0 = round(t0 * SR)
    stems[ln["speaker"]][s0:s0 + len(y)] += y
    t1 = round(t0 + len(y) / SR, 3)

    spans.append({
        "id": ln["id"],
        "speaker": ln["speaker"],
        "t0": round(t0, 3),
        "t1": t1,
        "text": ln["text"],
    })

    # Map caption tokens (preserving *keyword* markup) onto word timings
    cap_lines = ln["cap"]
    tokens = []
    for li, cline in enumerate(cap_lines):
        for tok in cline.split():
            kw = tok.startswith("*") and tok.endswith("*")
            clean = tok.strip("*")
            tokens.append({"line": li, "text": clean, "kw": kw})

    # Build monotonic word timestamps from Whisper (or evenly spaced fallback)
    w_times = []
    if len(raw_words) == len(tokens):
        for rw in raw_words:
            wt0 = max(t0, round(t0 + max(0.0, rw["t0"] - trim_s), 3))
            wt1 = min(t1, round(t0 + max(0.05, rw["t1"] - trim_s), 3))
            if wt1 <= wt0:
                wt1 = round(wt0 + 0.14, 3)
            w_times.append((wt0, wt1))
    else:
        span_dur = max(0.25, t1 - t0)
        for i in range(len(tokens)):
            wt0 = round(t0 + span_dur * (i / len(tokens)), 3)
            wt1 = round(t0 + span_dur * ((i + 1) / len(tokens)), 3)
            w_times.append((wt0, wt1))

    cap_words = []
    for tok, (wt0, wt1) in zip(tokens, w_times):
        cap_words.append({
            "line": tok["line"],
            "w": tok["text"],
            "kw": tok["kw"],
            "t0": wt0,
            "t1": wt1,
        })

    captions.append({
        "id": ln["id"],
        "speaker": ln["speaker"],
        "t0": round(t0, 3),
        "t1": t1,
        "lines": len(cap_lines),
        "words": cap_words,
    })

for spk, buf in stems.items():
    sf.write(str(ROOT / f"voice/{spk}.wav"), buf, SR, subtype="PCM_24")


def compute_rms_60(buf):
    hop = SR // FPS
    rms = []
    for f in range(N_FRAMES):
        seg = buf[f * hop:(f + 1) * hop]
        val = float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0
        rms.append(val)
    arr = np.array(rms)
    nz = arr[arr > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) else 1.0
    norm = np.clip(arr / (ref + 1e-9), 0.0, 1.0)
    return [round(float(x), 3) for x in norm]


# Canonical Events (single source of truth for both film.js and audio/build_audio.py)
events = {
    # Shot boundaries
    "shot1": 0.00,
    "shot2": 2.00,
    "shot3": 5.00,
    "shot4": 8.00,
    "shot4b": 11.50,
    "shot5": 13.00,
    "shot6": 18.00,
    "shot7": 23.00,
    "end": 28.00,

    # Shot 1 Hook events
    "s1_boom": 0.00,
    "s1_silence": 0.30,
    "s1_hb1": 1.00,
    "s1_hb2": 1.80,

    # Shot 2 1848 Railroad events
    "s2_clink1": 2.35,
    "s2_clink2": 3.15,
    "s2_clink3": 3.95,
    "s2_strings_in": 4.00,
    "s2_rod_raise": 4.80,

    # Shot 3 Blast + Diagram events
    "s3_spark": 5.05,
    "s3_blast": 5.20,
    "s3_rod_start": 5.25,
    "s3_rod_exit": 6.50,
    "s3_hb1": 6.50,
    "s3_hb2": 7.25,
    "s3_snap_out": 7.50,

    # Shot 4 He Talks events
    "s4_cart_creak": 8.05,
    "s4_piano_in": 8.20,
    "s4_gasps": 8.35,
    "s4_talking_txt": 10.00,
    "s4_leo_insert": 11.50,

    # Shot 5 Size Proof events
    "s5_rod_tap": 14.40,
    "s5_arm_stretch": 15.60,

    # Shot 6 Change (Hedged) events
    "s6_warm_laugh": 18.30,
    "s6_angry_fist": 19.95,
    "s6_door_slam": 20.00,
    "s6_piano_minor": 20.00,
    "s6_cal_wipe": 22.65,

    # Shot 7 Payoff + Loop events
    "s7_cal_start": 23.05,
    "s7_cal_stop": 24.20,
    "s7_payoff_txt": 24.00,
    "s7_share_txt": 26.50,
    "s7_loop_pose": 27.50,
    "s7_boom_echo": 27.80,
}

# 1:1 Numeric Camera Keys per Shot (Hermite spline inside each shot, hard cuts between)
shots = [
    {
        "id": "S1_HOOK",
        "t0": 0.00,
        "t1": 2.00,
        "shot_type": "MCU",
        "move": "FAST_PUSH_IN",
        "keys": [
            {"t": 0.00, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 1.00, "p": [0.00, 0.62, 3.40], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 2.00, "p": [0.00, 0.62, 3.16], "l": [0.00, 0.60, 0.00], "f": 28},
        ],
    },
    {
        "id": "S2_SETUP_1848",
        "t0": 2.00,
        "t1": 5.00,
        "shot_type": "WS",
        "move": "SLOW_PAN_RIGHT",
        "keys": [
            {"t": 2.00, "p": [-0.24, 0.62, 5.20], "l": [-0.16, 0.68, 0.00], "f": 32},
            {"t": 3.50, "p": [0.00, 0.62, 5.10], "l": [0.00, 0.68, 0.00], "f": 32},
            {"t": 5.00, "p": [0.24, 0.62, 5.00], "l": [0.16, 0.68, 0.00], "f": 32},
        ],
    },
    {
        "id": "S3_BLAST_DIAGRAM",
        "t0": 5.00,
        "t1": 8.00,
        "shot_type": "CU",
        "move": "STATIC_SNAP_OUT",
        "keys": [
            {"t": 5.00, "p": [0.00, 0.62, 2.75], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 7.50, "p": [0.00, 0.62, 2.75], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 8.00, "p": [0.00, 0.62, 3.35], "l": [0.00, 0.62, 0.00], "f": 25},
        ],
    },
    {
        "id": "S4A_HE_TALKS",
        "t0": 8.00,
        "t1": 11.50,
        "shot_type": "MS",
        "move": "HOLD_BREATH",
        "keys": [
            {"t": 8.00, "p": [0.00, 0.62, 3.95], "l": [0.00, 0.58, 0.00], "f": 28},
            {"t": 9.75, "p": [0.00, 0.62, 3.86], "l": [0.00, 0.58, 0.00], "f": 28},
            {"t": 11.50, "p": [0.00, 0.62, 3.78], "l": [0.00, 0.58, 0.00], "f": 28},
        ],
    },
    {
        "id": "S4B_LEO_INSERT",
        "t0": 11.50,
        "t1": 13.00,
        "shot_type": "CU",
        "move": "PUSH_SNAP",
        "keys": [
            {"t": 11.50, "p": [0.00, 0.64, 2.55], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 11.82, "p": [0.00, 0.64, 2.25], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 13.00, "p": [0.00, 0.64, 2.20], "l": [0.00, 0.62, 0.00], "f": 24},
        ],
    },
    {
        "id": "S5_SIZE_PROOF",
        "t0": 13.00,
        "t1": 18.00,
        "shot_type": "MS",
        "move": "SLOW_DOLLY_LEFT",
        "keys": [
            {"t": 13.00, "p": [0.12, 0.68, 4.15], "l": [0.06, 0.66, 0.00], "f": 28},
            {"t": 15.50, "p": [0.00, 0.68, 4.10], "l": [0.00, 0.66, 0.00], "f": 28},
            {"t": 18.00, "p": [-0.12, 0.68, 4.05], "l": [-0.06, 0.66, 0.00], "f": 28},
        ],
    },
    {
        "id": "S6_CHANGE_SPLIT",
        "t0": 18.00,
        "t1": 23.00,
        "shot_type": "WS",
        "move": "HOLD_BREATH",
        "keys": [
            {"t": 18.00, "p": [0.00, 0.60, 4.45], "l": [0.00, 0.58, 0.00], "f": 30},
            {"t": 20.50, "p": [0.00, 0.60, 4.42], "l": [0.00, 0.58, 0.00], "f": 30},
            {"t": 23.00, "p": [0.00, 0.60, 4.40], "l": [0.00, 0.58, 0.00], "f": 30},
        ],
    },
    {
        "id": "S7_PAYOFF_LOOP",
        "t0": 23.00,
        "t1": 28.00,
        "shot_type": "MCU",
        "move": "SLOW_PUSH_LOOP",
        "keys": [
            {"t": 23.00, "p": [0.00, 0.62, 3.82], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 25.50, "p": [0.00, 0.62, 3.74], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 27.50, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 28.00, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
        ],
    },
]

scene_data = {
    "title": "A Rod Went Through His Head. He Walked Away. (Phineas Gage)",
    "duration": DUR,
    "fps": FPS,
    "shots": shots,
}
(ROOT / "scene.json").write_text(json.dumps(scene_data, indent=2))

timeline_data = {
    "duration": DUR,
    "fps": FPS,
    "events": events,
    "spans": spans,
    "captions": captions,
    "rms_zico": compute_rms_60(stems["zico"]),
    "rms_leo": compute_rms_60(stems["leo"]),
    "rms_gage": compute_rms_60(stems["gage"]),
}
(ROOT / "timeline.json").write_text(json.dumps(timeline_data))


def fmt_srt(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt_lines = []
for idx, sp in enumerate(spans, 1):
    srt_lines.append(f"{idx}\n{fmt_srt(sp['t0'])} --> {fmt_srt(sp['t1'])}\n{sp['text']}\n")
(ROOT / "out/A_Rod_Went_Through_His_Head_Phineas_Gage.srt").write_text("\n".join(srt_lines))

print(f"DONE! Wrote scene.json, timeline.json ({DUR:.2f}s, {len(spans)} lines), voice stems, and .srt")
