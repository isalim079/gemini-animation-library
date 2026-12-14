#!/usr/bin/env python3
"""Single source of truth for 993_16-dec-26_phineas_gage (30.00 s).

Reads:
  - lines.json
  - voice/takes/asr.json

Writes:
  - voice/zico.wav, voice/leo.wav, voice/gage.wav (48 kHz mono PCM_24 stems)
  - scene.json       (numeric 1:1 camera keys per beat across 7 beats + 4b insert)
  - timeline.json    (events, captions with Whisper word timestamps, spans, rms_zico/leo/gage)
  - out/A_Rod_Went_Through_His_Head_Phineas_Gage.srt
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice/selected").mkdir(parents=True, exist_ok=True)

SR, FPS = 48000, 60
DUR = 30.00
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
        info = ASR.get(p.stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        overflow = max(0.0, dur - (target_dur + 0.15))
        cost = (1.0 - score) * 4.5 + abs(dur - target_dur) * 0.55 + overflow * 2.5
        cands.append((cost, score, dur, p, info.get("words", [])))
    assert cands, f"No takes found for {lid}"
    cands.sort(key=lambda x: x[0])
    cost, score, dur, best_p, words = cands[0]
    sel = ROOT / "voice/selected" / f"{lid}.wav"
    sel.write_bytes(best_p.read_bytes())
    print(f"PICK {lid:6s} -> {best_p.name:12s} asr={score:.2f} dur={dur:.2f}s (slot {target_dur:.2f}s)")
    return best_p, words


def load_clean(path):
    y, sr = sf.read(str(path))
    assert sr == SR
    y = y.astype(np.float64) if y.ndim == 1 else y.mean(1)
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


stems = {"zico": np.zeros(N), "leo": np.zeros(N), "gage": np.zeros(N)}
spans = []
captions = []

for ln in LINES:
    best_p, raw_words = pick_best_take(ln)
    y, trim_s = load_clean(best_p)
    t0 = ln["target_start"]
    max_end = ln["target_end"] + 0.18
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
        "text": ln["caption"],
    })

    cap_lines = ln["cap"]
    tokens = []
    for li, cline in enumerate(cap_lines):
        for tok in cline.split():
            kw = tok.startswith("*") and tok.endswith("*")
            clean = tok.strip("*")
            tokens.append({"line": li, "text": clean, "kw": kw})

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
        rms.append(float(np.sqrt(np.mean(seg ** 2))) if len(seg) else 0.0)
    arr = np.array(rms)
    nz = arr[arr > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) else 1.0
    norm = np.clip(arr / (ref + 1e-9), 0.0, 1.0)
    return [round(float(x), 3) for x in norm]


events = {
    # Beat boundaries (30.00 s)
    "b1": 0.00,
    "b2": 2.50,
    "b3": 6.00,
    "b4": 9.50,
    "b4b": 13.60,
    "b5": 15.00,
    "b6": 20.00,
    "b7": 23.50,
    "end": 30.00,

    # B1 Hook (0.0–2.5s)
    "b1_boom": 0.00,
    "b1_silence": 0.30,
    "b1_hb1": 0.95,
    "b1_hb2": 1.90,

    # B2 1848 (2.5–6.0s): 3rd strike spark tease at 5.70s
    "b2_clink1": 3.10,
    "b2_clink2": 4.35,
    "b2_clink3": 5.70,
    "b2_strings_in": 4.80,
    "b2_rod_raise": 5.88,

    # B3 Blast (6.0–9.5s)
    "b3_spark": 6.05,
    "b3_blast": 6.20,
    "b3_whip_end": 6.42,
    "b3_rod_start": 6.32,
    "b3_rod_exit": 7.70,
    "b3_freeze_end": 8.10,
    "b3_hb1": 7.70,
    "b3_hb2": 8.15,
    "b3_silence_start": 8.50,

    # B4 He Talks (9.5–15.0s)
    "b4_cart_in": 9.50,
    "b4_cart_stop": 10.35,
    "b4_piano_in": 9.80,
    "b4_gasps": 10.05,
    "b4_talking_txt": 11.40,
    "b4_leo_cu": 13.60,

    # B5 Size (15.0–20.0s)
    "b5_rod_drop": 15.00,
    "b5_rod_land": 15.32,
    "b5_zico_gulp": 15.65,
    "b5_arm_stretch": 17.25,
    "b5_leo_shrug": 18.45,

    # B6 Change (20.0–23.5s, tightened 3.5s w/ fist shake x2)
    "b6_laugh_left": 20.25,
    "b6_fist_shake1": 20.95,
    "b6_fist_shake2": 22.05,
    "b6_door_slam": 21.00,
    "b6_piano_minor": 21.00,
    "b6_cal_wipe": 23.15,

    # B7 Payoff Loop (23.5–30.0s, +1.5s for calendar + Leo reaction hold)
    "b7_cal_start": 23.55,
    "b7_cal_stop": 24.90,
    "b7_payoff_txt": 24.50,
    "b7_share_txt": 28.20,
    "b7_loop_pose": 29.45,
    "b7_boom_echo": 29.78,
}

shots = [
    {
        "id": "B1_HOOK",
        "t0": 0.00,
        "t1": 2.50,
        "shot_type": "MCU",
        "move": "FAST_PUSH_IN",
        "keys": [
            {"t": 0.00, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 1.25, "p": [0.00, 0.62, 3.38], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 2.50, "p": [0.00, 0.62, 3.14], "l": [0.00, 0.60, 0.00], "f": 28},
        ],
    },
    {
        "id": "B2_SETUP_1848",
        "t0": 2.50,
        "t1": 6.00,
        "shot_type": "WS",
        "move": "SLOW_PUSH_IN",
        "keys": [
            {"t": 2.50, "p": [-0.22, 0.64, 5.35], "l": [-0.10, 0.68, 0.00], "f": 32},
            {"t": 4.25, "p": [0.00, 0.62, 4.90], "l": [0.00, 0.66, 0.00], "f": 32},
            {"t": 6.00, "p": [0.16, 0.60, 4.45], "l": [0.08, 0.64, 0.00], "f": 32},
        ],
    },
    {
        "id": "B3_BLAST_DIAGRAM",
        "t0": 6.00,
        "t1": 9.50,
        "shot_type": "CU",
        "move": "WHIP_FREEZE_SNAP_OUT",
        "keys": [
            {"t": 6.00, "p": [-0.95, 0.62, 2.78], "l": [-0.65, 0.62, 0.00], "f": 25},
            {"t": 6.42, "p": [0.00, 0.62, 2.75], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 8.10, "p": [0.00, 0.62, 2.75], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 8.60, "p": [0.00, 0.62, 3.35], "l": [0.00, 0.62, 0.00], "f": 25},
            {"t": 9.50, "p": [0.00, 0.62, 3.38], "l": [0.00, 0.62, 0.00], "f": 25},
        ],
    },
    {
        "id": "B4A_HE_TALKS",
        "t0": 9.50,
        "t1": 13.60,
        "shot_type": "MS",
        "move": "PUSH_IN_GAGE_FACE",
        "keys": [
            {"t": 9.50, "p": [0.00, 0.62, 4.05], "l": [0.00, 0.58, 0.00], "f": 28},
            {"t": 10.40, "p": [0.00, 0.62, 3.92], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 13.60, "p": [-0.02, 0.72, 3.15], "l": [-0.02, 0.70, 0.00], "f": 27},
        ],
    },
    {
        "id": "B4B_LEO_CU",
        "t0": 13.60,
        "t1": 15.00,
        "shot_type": "CU",
        "move": "PUSH_SNAP",
        "keys": [
            {"t": 13.60, "p": [0.00, 0.64, 2.55], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 13.90, "p": [0.00, 0.64, 2.22], "l": [0.00, 0.62, 0.00], "f": 24},
            {"t": 15.00, "p": [0.00, 0.64, 2.18], "l": [0.00, 0.62, 0.00], "f": 24},
        ],
    },
    {
        "id": "B5_SIZE_PROOF",
        "t0": 15.00,
        "t1": 20.00,
        "shot_type": "MS",
        "move": "SLOW_DOLLY_LEFT",
        "keys": [
            {"t": 15.00, "p": [0.12, 0.68, 4.18], "l": [0.06, 0.66, 0.00], "f": 28},
            {"t": 17.50, "p": [0.00, 0.68, 4.12], "l": [0.00, 0.66, 0.00], "f": 28},
            {"t": 20.00, "p": [-0.12, 0.68, 4.05], "l": [-0.06, 0.66, 0.00], "f": 28},
        ],
    },
    {
        "id": "B6_CHANGE_SPLIT",
        "t0": 20.00,
        "t1": 23.50,
        "shot_type": "WS",
        "move": "HOLD_BREATH",
        "keys": [
            {"t": 20.00, "p": [0.00, 0.60, 4.45], "l": [0.00, 0.58, 0.00], "f": 30},
            {"t": 21.75, "p": [0.00, 0.60, 4.42], "l": [0.00, 0.58, 0.00], "f": 30},
            {"t": 23.50, "p": [0.00, 0.60, 4.40], "l": [0.00, 0.58, 0.00], "f": 30},
        ],
    },
    {
        "id": "B7_PAYOFF_LOOP",
        "t0": 23.50,
        "t1": 30.00,
        "shot_type": "MCU",
        "move": "SLOW_PUSH_LOOP",
        "keys": [
            {"t": 23.50, "p": [0.00, 0.62, 3.86], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 26.50, "p": [0.00, 0.62, 3.74], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 29.45, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 30.00, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
        ],
    },
]

(ROOT / "scene.json").write_text(json.dumps({
    "title": "A Rod Went Through His Head. He Walked Away. (Phineas Gage)",
    "duration": DUR,
    "fps": FPS,
    "shots": shots,
}, indent=2))

(ROOT / "timeline.json").write_text(json.dumps({
    "duration": DUR,
    "fps": FPS,
    "events": events,
    "spans": spans,
    "captions": captions,
    "rms_zico": compute_rms_60(stems["zico"]),
    "rms_leo": compute_rms_60(stems["leo"]),
    "rms_gage": compute_rms_60(stems["gage"]),
}))


def fmt_srt(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt = [f"{i}\n{fmt_srt(sp['t0'])} --> {fmt_srt(sp['t1'])}\n{sp['text']}\n" for i, sp in enumerate(spans, 1)]
(ROOT / "out/A_Rod_Went_Through_His_Head_Phineas_Gage.srt").write_text("\n".join(srt))
print(f"DONE! Wrote scene.json, timeline.json ({DUR:.2f}s, {len(spans)} lines), voice stems, and .srt")
