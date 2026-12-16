#!/usr/bin/env python3
"""Single source of truth for 994_17-dec-26_fake_navy_surgeon (36.00 s, 12 shots).

Reads:
  - lines.json
  - voice/takes/asr.json

Writes:
  - voice/zico.wav, voice/leo.wav (48 kHz mono PCM_24 stems)
  - scene.json       (numeric 1:1 camera keys across all 12 shots)
  - timeline.json    (events, captions with Whisper word timestamps <=4 words/chunk, spans, rms_zico/leo)
  - out/Fake_Doctor_Did_Real_Surgery.srt
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice/selected").mkdir(parents=True, exist_ok=True)

SR, FPS = 48000, 60
DUR = 36.00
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
        cost = (1.0 - score) * 4.5 + abs(dur - target_dur) * 0.55 + overflow * 2.8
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


stems = {"zico": np.zeros(N), "leo": np.zeros(N)}
spans = []
captions = []

for idx_ln, ln in enumerate(LINES):
    best_p, raw_words = pick_best_take(ln)
    y, trim_s = load_clean(best_p)
    t0 = ln["target_start"]
    next_start = LINES[idx_ln + 1]["target_start"] - 0.04 if idx_ln + 1 < len(LINES) else DUR - 0.12
    max_end = next_start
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

    # Flatten all tokens across cap_chunks to align with raw_words
    chunks = ln.get("cap_chunks", [[ln["caption"]]])
    flat_tokens = []
    for ci, chunk_lines in enumerate(chunks):
        for li, cline in enumerate(chunk_lines):
            for tok in cline.split():
                kw = tok.startswith("*") and tok.endswith("*")
                clean = tok.strip("*")
                flat_tokens.append({"chunk": ci, "line": li, "text": clean, "kw": kw})

    w_times = []
    if len(raw_words) == len(flat_tokens):
        for rw in raw_words:
            wt0 = max(t0, round(t0 + max(0.0, rw["t0"] - trim_s), 3))
            wt1 = min(t1, round(t0 + max(0.05, rw["t1"] - trim_s), 3))
            if wt1 <= wt0:
                wt1 = round(wt0 + 0.14, 3)
            w_times.append((wt0, wt1))
    else:
        span_dur = max(0.25, t1 - t0)
        for i in range(len(flat_tokens)):
            wt0 = round(t0 + span_dur * (i / len(flat_tokens)), 3)
            wt1 = round(t0 + span_dur * ((i + 1) / len(flat_tokens)), 3)
            w_times.append((wt0, wt1))

    for ci, chunk_lines in enumerate(chunks):
        c_words = []
        for tok, (wt0, wt1) in zip(flat_tokens, w_times):
            if tok["chunk"] == ci:
                c_words.append({
                    "line": tok["line"],
                    "w": tok["text"],
                    "kw": tok["kw"],
                    "t0": wt0,
                    "t1": wt1,
                })
        if not c_words:
            continue
        captions.append({
            "id": f"{ln['id']}_c{ci}",
            "speaker": ln["speaker"],
            "t0": c_words[0]["t0"],
            "t1": c_words[-1]["t1"],
            "lines": len(chunk_lines),
            "words": c_words,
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
    # 12 Beat boundaries (36.00 s)
    "b1": 0.00,
    "b2": 3.00,
    "b3": 6.00,
    "b4": 9.00,
    "b5": 12.00,
    "b6": 15.00,
    "b7": 18.00,
    "b8": 21.00,
    "b9": 24.00,
    "b10": 27.00,
    "b11": 30.00,
    "b12": 33.00,
    "end": 36.00,

    # B1 Hook (0.0-3.0s)
    "b1_creak": 0.05,
    "b1_flicker": 0.40,
    "b1_page1": 0.15,
    "b1_page2": 1.35,
    "b1_lamp_squeak": 2.15,

    # B2 Stakes (3.0-6.0s)
    "b2_ship_horn": 3.15,
    "b2_strings_in": 3.50,
    "b2_stamp": 4.00,

    # B3 Escalation 1 (6.0-9.0s)
    "b3_badge1": 6.20,
    "b3_paper_rattle": 6.30,
    "b3_hb1": 6.80,
    "b3_hb2": 7.65,
    "b3_hb3": 8.45,

    # B4 Escalation 2 (9.0-12.0s)
    "b4_badge2": 9.20,
    "b4_beep1": 9.55,
    "b4_beep2": 10.25,
    "b4_beep3": 10.95,

    # B5 How? (12.0-15.0s)
    "b5_whip": 12.00,
    "b5_flip1": 12.35,
    "b5_flip2": 12.85,
    "b5_flip3": 13.30,
    "b5_flip4": 13.70,
    "b5_flip5": 14.05,
    "b5_flip6": 14.38,
    "b5_flip7": 14.68,

    # B6 Escalation 3 (15.0-18.0s)
    "b6_badge3": 15.20,
    "b6_text": 15.50,
    "b6_lamp_click": 16.20,
    "b6_silence_start": 17.50,

    # B7 Newspaper (18.0-21.0s)
    "b7_paper_flap": 18.08,
    "b7_tap1": 19.20,
    "b7_tap2": 19.65,

    # B8 Twist (21.0-24.0s)
    "b8_tear": 21.85,
    "b8_bubble": 22.00,
    "b8_piano": 22.05,
    "b8_gasp": 22.20,

    # B9 Real Doctor (24.0-27.0s)
    "b9_stamp": 24.50,
    "b9_clink": 25.40,

    # B10 Jail? (27.0-30.0s)
    "b10_bars_clang": 27.18,

    # B11 Payoff (30.0-33.0s)
    "b11_door_creak": 30.08,
    "b11_no_charges": 31.00,
    "b11_footsteps": 30.80,
    "b11_silence_start": 32.50,

    # B12 Share + Loop (33.0-36.0s)
    "b12_share_txt": 33.50,
    "b12_lamp_squeak": 34.40,
    "b12_page_loop": 35.40,
}

shots = [
    {
        "id": "B1_HOOK",
        "t0": 0.00,
        "t1": 3.00,
        "shot_type": "WS",
        "move": "SLOW_PUSH_IN",
        "keys": [
            {"t": 0.00, "p": [0.00, 0.62, 4.55], "l": [0.00, 0.60, 0.00], "f": 32},
            {"t": 1.50, "p": [0.00, 0.62, 4.35], "l": [0.00, 0.60, 0.00], "f": 32},
            {"t": 3.00, "p": [0.00, 0.62, 4.15], "l": [0.00, 0.60, 0.00], "f": 31},
        ],
    },
    {
        "id": "B2_STAKES",
        "t0": 3.00,
        "t1": 6.00,
        "shot_type": "MS",
        "move": "PUSH_END_SHIP_ROCK",
        "keys": [
            {"t": 3.00, "p": [0.00, 0.62, 4.15], "l": [0.00, 0.60, 0.00], "f": 31},
            {"t": 4.50, "p": [0.00, 0.62, 3.92], "l": [0.00, 0.60, 0.00], "f": 30},
            {"t": 6.00, "p": [0.00, 0.62, 3.85], "l": [0.00, 0.60, 0.00], "f": 30},
        ],
    },
    {
        "id": "B3_NO_TRAINING",
        "t0": 6.00,
        "t1": 9.00,
        "shot_type": "MS",
        "move": "HOLD_BREATH",
        "keys": [
            {"t": 6.00, "p": [-0.04, 0.62, 3.60], "l": [-0.04, 0.60, 0.00], "f": 28},
            {"t": 7.50, "p": [-0.04, 0.62, 3.55], "l": [-0.04, 0.60, 0.00], "f": 28},
            {"t": 9.00, "p": [-0.04, 0.62, 3.52], "l": [-0.04, 0.60, 0.00], "f": 28},
        ],
    },
    {
        "id": "B4_THREE_LIVED",
        "t0": 9.00,
        "t1": 12.00,
        "shot_type": "WS",
        "move": "PAN_RIGHT",
        "keys": [
            {"t": 9.00, "p": [-0.28, 0.62, 4.75], "l": [-0.20, 0.60, 0.00], "f": 32},
            {"t": 10.50, "p": [0.00, 0.62, 4.75], "l": [0.00, 0.60, 0.00], "f": 32},
            {"t": 12.00, "p": [0.28, 0.62, 4.75], "l": [0.20, 0.60, 0.00], "f": 32},
        ],
    },
    {
        "id": "B5_HOW_SPEEDREAD",
        "t0": 12.00,
        "t1": 15.00,
        "shot_type": "MS",
        "move": "WHIP_PAN_PUSH_IN",
        "keys": [
            {"t": 12.00, "p": [-0.95, 0.62, 3.85], "l": [-0.65, 0.60, 0.00], "f": 28},
            {"t": 12.26, "p": [0.00, 0.62, 3.80], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 15.00, "p": [0.00, 0.62, 3.35], "l": [0.00, 0.60, 0.00], "f": 27},
        ],
    },
    {
        "id": "B6_MINUTES_BEFORE",
        "t0": 15.00,
        "t1": 18.00,
        "shot_type": "MS",
        "move": "STATIC_SPLIT",
        "keys": [
            {"t": 15.00, "p": [0.00, 0.62, 4.22], "l": [0.00, 0.60, 0.00], "f": 30},
            {"t": 16.50, "p": [0.00, 0.62, 4.18], "l": [0.00, 0.60, 0.00], "f": 30},
            {"t": 18.00, "p": [0.00, 0.62, 4.16], "l": [0.00, 0.60, 0.00], "f": 30},
        ],
    },
    {
        "id": "B7_NEWSPAPER",
        "t0": 18.00,
        "t1": 21.00,
        "shot_type": "MCU",
        "move": "PUSH_IN_PAPER",
        "keys": [
            {"t": 18.00, "p": [0.00, 0.62, 3.72], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 19.50, "p": [0.00, 0.62, 3.45], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 21.00, "p": [0.00, 0.62, 3.22], "l": [0.00, 0.60, 0.00], "f": 27},
        ],
    },
    {
        "id": "B8_TWIST_MOTHER",
        "t0": 21.00,
        "t1": 24.00,
        "shot_type": "CU",
        "move": "SNAP_ZOOM_BUBBLE",
        "keys": [
            {"t": 21.00, "p": [0.00, 0.62, 3.30], "l": [0.00, 0.60, 0.00], "f": 27},
            {"t": 21.95, "p": [0.00, 0.62, 3.22], "l": [0.00, 0.60, 0.00], "f": 27},
            {"t": 22.22, "p": [0.00, 0.64, 2.75], "l": [0.00, 0.62, 0.00], "f": 25},
            {"t": 24.00, "p": [0.00, 0.64, 2.70], "l": [0.00, 0.62, 0.00], "f": 25},
        ],
    },
    {
        "id": "B9_REAL_DOCTOR",
        "t0": 24.00,
        "t1": 27.00,
        "shot_type": "MS",
        "move": "STATIC_REF",
        "keys": [
            {"t": 24.00, "p": [0.00, 0.62, 3.65], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 25.50, "p": [0.00, 0.62, 3.63], "l": [0.00, 0.60, 0.00], "f": 28},
            {"t": 27.00, "p": [0.00, 0.62, 3.62], "l": [0.00, 0.60, 0.00], "f": 28},
        ],
    },
    {
        "id": "B10_JAIL_BARS",
        "t0": 27.00,
        "t1": 30.00,
        "shot_type": "MS",
        "move": "SLIGHT_PUSH",
        "keys": [
            {"t": 27.00, "p": [0.00, 0.62, 4.15], "l": [0.00, 0.60, 0.00], "f": 30},
            {"t": 28.50, "p": [0.00, 0.62, 3.98], "l": [0.00, 0.60, 0.00], "f": 30},
            {"t": 30.00, "p": [0.00, 0.62, 3.85], "l": [0.00, 0.60, 0.00], "f": 30},
        ],
    },
    {
        "id": "B11_PAYOFF_DOOR",
        "t0": 30.00,
        "t1": 33.00,
        "shot_type": "WS",
        "move": "PAN_LEFT_EXIT",
        "keys": [
            {"t": 30.00, "p": [0.22, 0.62, 4.60], "l": [0.16, 0.60, 0.00], "f": 32},
            {"t": 31.50, "p": [-0.06, 0.62, 4.60], "l": [-0.06, 0.60, 0.00], "f": 32},
            {"t": 33.00, "p": [-0.28, 0.62, 4.60], "l": [-0.22, 0.60, 0.00], "f": 32},
        ],
    },
    {
        "id": "B12_SHARE_LOOP",
        "t0": 33.00,
        "t1": 36.00,
        "shot_type": "MCU",
        "move": "LOOP_MATCH_B1",
        "keys": [
            {"t": 33.00, "p": [0.00, 0.62, 4.35], "l": [0.00, 0.60, 0.00], "f": 31},
            {"t": 35.10, "p": [0.00, 0.62, 4.55], "l": [0.00, 0.60, 0.00], "f": 32},
            {"t": 36.00, "p": [0.00, 0.62, 4.55], "l": [0.00, 0.60, 0.00], "f": 32},
        ],
    },
]

(ROOT / "scene.json").write_text(json.dumps({
    "title": "Fake Doctor Did Real Surgery",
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
}))


def fmt_srt(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt = [f"{i}\n{fmt_srt(sp['t0'])} --> {fmt_srt(sp['t1'])}\n{sp['text']}\n" for i, sp in enumerate(spans, 1)]
(ROOT / "out/Fake_Doctor_Did_Real_Surgery.srt").write_text("\n".join(srt))
print(f"DONE! Wrote scene.json, timeline.json ({DUR:.2f}s, {len(spans)} lines, {len(captions)} cap chunks), voice stems, and .srt")
