#!/usr/bin/env python3
"""Single source of truth for 987_19-dec-26_girl_fell_from_sky (72.00 s, 30 fps).

Reads:
  - lines.json
  - voice/takes/asr.json (optional if --dry)

Writes:
  - voice/zico.wav, voice/leo.wav (48 kHz mono PCM_24 stems)
  - scene.json       (numeric 1:1 camera keys across all 34 shots)
  - timeline.json    (shots, events, captions with word timestamps & gold keywords, spans, rms_zico/leo)
  - out/The_Girl_Who_Fell_From_The_Sky.srt
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice" / "selected").mkdir(parents=True, exist_ok=True)

ap = argparse.ArgumentParser()
ap.add_argument("--dry", action="store_true", help="Build scene.json and timeline.json before voice takes exist")
args = ap.parse_args()

if not args.dry:
    import numpy as np
    import soundfile as sf

SR, FPS = 48000, 30
DUR = 72.00
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

LINES = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
ASR_PATH = ROOT / "voice" / "takes" / "asr.json"
ASR = json.loads(ASR_PATH.read_text(encoding="utf-8")) if ASR_PATH.exists() else {}


def pick_best_take(ln):
    lid = ln["id"]
    target_dur = ln["target_end"] - ln["target_start"]
    cands = []
    for p in sorted((ROOT / "voice" / "takes").glob(f"{lid}_*.wav")):
        stem = p.stem
        info = ASR.get(stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        overflow = max(0.0, dur - (target_dur + 0.15))
        cost = (1.0 - score) * 4.0 + abs(dur - target_dur) * 0.6 + overflow * 2.5
        cands.append((cost, score, dur, p, info.get("words", [])))
    if not cands:
        return None, []
    cands.sort(key=lambda x: x[0])
    cost, score, dur, best_p, words = cands[0]
    sel = ROOT / "voice" / "selected" / f"{lid}.wav"
    sel.write_bytes(best_p.read_bytes())
    print(f"PICK {lid:5s} -> {best_p.name:12s} asr={score:.2f} dur={dur:.2f}s (slot {target_dur:.2f}s)")
    return best_p, words


def load_clean(path):
    y, sr = sf.read(str(path))
    assert sr == SR, f"Expected {SR} Hz, got {sr}"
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


def strip_punct(w):
    return re.sub(r"[^A-Z0-9,]", "", w.upper())


stems = {"zico": np.zeros(N), "leo": np.zeros(N)} if not args.dry else None
spans = []
captions = []

for ln in LINES:
    t0 = ln["target_start"]
    target_end = ln["target_end"]
    if args.dry:
        best_p, raw_words = None, []
        t1 = round(target_end, 3)
    else:
        best_p, raw_words = pick_best_take(ln)
        if best_p is not None:
            y, trim_s = load_clean(best_p)
            max_end = target_end + 0.12
            max_n = round((max_end - t0) * SR)
            n = min(len(y), max(0, max_n), N - round(t0 * SR))
            if n < len(y):
                y = y[:n].copy()
                fade = min(round(0.025 * SR), n // 3)
                if fade > 1:
                    y[-fade:] *= np.linspace(1, 0, fade)
            s0 = round(t0 * SR)
            stems[ln["speaker"]][s0 : s0 + len(y)] += y
            t1 = round(t0 + len(y) / SR, 3)
        else:
            trim_s = 0.0
            t1 = round(target_end, 3)

    spans.append({
        "id": ln["id"],
        "speaker": ln["speaker"],
        "t0": round(t0, 3),
        "t1": t1,
        "text": ln["tts"],
    })

    kw_set = {strip_punct(k) for k in ln.get("keywords", [])}
    chunks = ln["caption_chunks"]
    # Group chunks into <=2 lines per caption display if needed; keep clean 2-3 word chunks
    # Split into sub-captions of at most 2 lines so captions always obey <=2 lines and <=5 words
    tokens = []
    for ci, ch in enumerate(chunks):
        for tok in ch.split():
            clean = strip_punct(tok)
            tokens.append({"chunk": ci, "text": tok, "kw": clean in kw_set})

    w_times = []
    if not args.dry and len(raw_words) == len(tokens):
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

    # Paginate chunks into pages of <=2 lines (and <=5 words per page)
    pages = []
    cur_chunks = []
    cur_words = 0
    for ci, ch in enumerate(chunks):
        wc = len(ch.split())
        if cur_chunks and (len(cur_chunks) >= 2 or cur_words + wc > 5):
            pages.append(cur_chunks)
            cur_chunks = [ci]
            cur_words = wc
        else:
            cur_chunks.append(ci)
            cur_words += wc
    if cur_chunks:
        pages.append(cur_chunks)

    for pi, p_chunks in enumerate(pages):
        p_set = set(p_chunks)
        line_map = {ci: idx for idx, ci in enumerate(p_chunks)}
        p_words = []
        for tok, (wt0, wt1) in zip(tokens, w_times):
            if tok["chunk"] in p_set:
                p_words.append({
                    "line": line_map[tok["chunk"]],
                    "w": tok["text"],
                    "kw": tok["kw"],
                    "t0": wt0,
                    "t1": wt1,
                })
        if p_words:
            captions.append({
                "id": f"{ln['id']}_p{pi}",
                "line_id": ln["id"],
                "speaker": ln["speaker"],
                "t0": p_words[0]["t0"],
                "t1": p_words[-1]["t1"],
                "lines": len(p_chunks),
                "words": p_words,
            })

if not args.dry:
    for spk, buf in stems.items():
        sf.write(str(ROOT / f"voice/{spk}.wav"), buf, SR, subtype="PCM_24")


def compute_rms(buf):
    if buf is None:
        return [0.0] * N_FRAMES
    hop = SR // FPS
    rms = []
    for f in range(N_FRAMES):
        seg = buf[f * hop : (f + 1) * hop]
        val = float(np.sqrt(np.mean(seg**2))) if len(seg) else 0.0
        rms.append(val)
    arr = np.array(rms)
    nz = arr[arr > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) else 1.0
    norm = np.clip(arr / (ref + 1e-9), 0.0, 1.0)
    return [round(float(x), 3) for x in norm]


events = {
    "s01_flash": 1.00,
    "s02_qmark": 2.90,
    "s03_flash": 3.37,
    "s03_snap": 3.40,
    "s04_stamp": 5.00,
    "s06_flap": 11.20,
    "s06_jcut": 12.10,
    "s06_redx": 12.12,
    "s07_lightning": 12.55,
    "s07_wing": 13.30,
    "silence1_start": 16.60,
    "silence1_end": 17.45,
    "s09_step": 19.70,
    "s11_badge92": 22.00,
    "s11_badge1": 23.30,
    "s11_dropout_start": 23.95,
    "s11_dropout_end": 24.70,
    "s13_swish": 27.30,
    "s14_page": 29.75,
    "s14_frog": 30.60,
    "s15_glint": 32.90,
    "s15_trickle": 33.00,
    "s15_kalimba": 33.70,
    "s16_wade": 34.25,
    "s17_jcut_water": 36.30,
    "s17_people_glow": 38.40,
    "s18_day3": 38.90,
    "s19_day5": 39.75,
    "s20_day7": 40.60,
    "s22_jcut_river": 44.85,
    "s23_breath": 45.90,
    "s23_day9": 46.20,
    "s24_day10": 48.10,
    "s24_stop": 49.10,
    "silence2_start": 51.00,
    "silence2_end": 51.70,
    "s27_day11": 53.25,
    "s27_cup": 54.60,
    "s28_lcut_murmur": 56.15,
    "s29_paddle1": 58.10,
    "s29_paddle2": 59.30,
    "s29_paddle3": 60.45,
    "s33_jcut_wind": 70.50,
    "s34_knock1": 71.05,
    "s34_knock2": 71.30,
    "s34_kalimba1": 71.30,
    "s34_kalimba2": 71.60,
    "end": 72.00,
}

# Master 34-shot 1:1 numeric camera table (strictly matching §8)
def shot_hold(sid, t0, t1, stype, fov, d, ty, preset, move="HOLD_BREATH", tx=0.0, drift=0.02):
    d1 = round(d * (1.0 - drift * (t1 - t0)), 3)
    return {
        "id": sid, "t0": t0, "t1": t1, "shot_type": stype, "preset": preset, "move": move,
        "keys": [
            {"t": t0, "p": [tx, ty, d], "l": [tx, ty, 0.0], "f": fov},
            {"t": t1, "p": [tx, ty, d1], "l": [tx, ty, 0.0], "f": fov},
        ],
    }

shots = [
    {"id": "S01", "t0": 0.00, "t1": 2.30, "shot_type": "WS", "preset": "ANXIOUS", "move": "PUSH_SLOW",
     "keys": [{"t": 0.00, "p": [0.0, 0.72, 6.97], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 2.30, "p": [0.0, 0.72, 5.90], "l": [0.0, 0.72, 0.0], "f": 32}]},
    shot_hold("S02", 2.30, 3.35, "CU", 24, 2.35, 0.58, "ANXIOUS", tx=-0.12),
    {"id": "S03", "t0": 3.35, "t1": 4.55, "shot_type": "CU", "preset": "ANXIOUS", "move": "PUSH_SNAP",
     "keys": [{"t": 3.35, "p": [0.0, 0.58, 2.35], "l": [0.0, 0.58, 0.0], "f": 24},
              {"t": 3.40, "p": [0.0, 0.58, 2.35], "l": [0.0, 0.58, 0.0], "f": 24},
              {"t": 3.65, "p": [0.0, 0.62, 1.56], "l": [0.0, 0.62, 0.0], "f": 21},
              {"t": 4.55, "p": [0.0, 0.62, 1.54], "l": [0.0, 0.62, 0.0], "f": 21}]},
    shot_hold("S04", 4.55, 7.40, "MS", 28, 3.21, 0.46, "MYSTERIOUS"),
    {"id": "S05", "t0": 7.40, "t1": 10.95, "shot_type": "MWS", "preset": "MYSTERIOUS", "move": "CRANE_DOWN",
     "keys": [{"t": 7.40, "p": [0.0, 0.48, 4.48], "l": [0.0, 0.48, 0.0], "f": 30},
              {"t": 10.95, "p": [0.0, 0.20, 4.48], "l": [0.0, 0.20, 0.0], "f": 30}]},
    shot_hold("S06", 10.95, 12.15, "CU", 24, 2.35, 0.58, "NORMAL"),
    {"id": "S07", "t0": 12.15, "t1": 14.90, "shot_type": "WS", "preset": "ANXIOUS", "move": "PUSH_SLOW",
     "keys": [{"t": 12.15, "p": [0.0, 0.72, 6.97], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 14.90, "p": [0.0, 0.72, 6.20], "l": [0.0, 0.72, 0.0], "f": 32}]},
    {"id": "S08", "t0": 14.90, "t1": 17.45, "shot_type": "EWS", "preset": "SAD", "move": "HOLD_BREATH",
     "keys": [{"t": 14.90, "p": [0.0, 1.44, 13.85], "l": [0.0, 1.44, 0.0], "f": 36},
              {"t": 17.45, "p": [0.0, 1.10, 13.50], "l": [0.0, 1.10, 0.0], "f": 36}]},
    {"id": "S09", "t0": 17.45, "t1": 20.40, "shot_type": "MS", "preset": "SAD", "move": "PUSH_SLOW",
     "keys": [{"t": 17.45, "p": [0.0, 0.46, 3.21], "l": [0.0, 0.46, 0.0], "f": 28},
              {"t": 20.40, "p": [0.0, 0.46, 2.85], "l": [0.0, 0.46, 0.0], "f": 28}]},
    shot_hold("S10", 20.40, 21.65, "CU", 24, 2.35, 0.58, "SAD"),
    {"id": "S11", "t0": 21.65, "t1": 24.65, "shot_type": "MCU", "preset": "SAD", "move": "PUSH_SLOW",
     "keys": [{"t": 21.65, "p": [0.0, 0.52, 2.61], "l": [0.0, 0.52, 0.0], "f": 28},
              {"t": 24.65, "p": [0.0, 0.52, 2.45], "l": [0.0, 0.52, 0.0], "f": 28}]},
    shot_hold("S12", 24.65, 26.90, "MCU", 28, 2.61, 0.52, "NORMAL"),
    {"id": "S13", "t0": 26.90, "t1": 29.65, "shot_type": "MWS", "preset": "ANXIOUS", "move": "CRANE_UP",
     "keys": [{"t": 26.90, "p": [0.0, 0.48, 4.48], "l": [0.0, 0.48, 0.0], "f": 30},
              {"t": 29.65, "p": [0.0, 0.90, 4.48], "l": [0.0, 0.90, 0.0], "f": 30}]},
    {"id": "S14", "t0": 29.65, "t1": 31.80, "shot_type": "MCU", "preset": "NORMAL", "move": "PUSH_SLOW",
     "keys": [{"t": 29.65, "p": [0.0, 0.52, 2.61], "l": [0.0, 0.52, 0.0], "f": 28},
              {"t": 31.80, "p": [0.0, 0.52, 2.40], "l": [0.0, 0.52, 0.0], "f": 28}]},
    shot_hold("S15", 31.80, 34.20, "CU", 24, 2.35, 0.58, "NORMAL"),
    {"id": "S16", "t0": 34.20, "t1": 36.70, "shot_type": "WS", "preset": "HAPPY", "move": "TRUCK_R",
     "keys": [{"t": 34.20, "p": [-0.35, 0.72, 6.97], "l": [-0.35, 0.72, 0.0], "f": 32},
              {"t": 36.70, "p": [0.45, 0.72, 6.97], "l": [0.45, 0.72, 0.0], "f": 32}]},
    {"id": "S17", "t0": 36.70, "t1": 38.85, "shot_type": "MWS", "preset": "NORMAL", "move": "PULL_OUT",
     "keys": [{"t": 36.70, "p": [0.0, 0.48, 4.00], "l": [0.0, 0.48, 0.0], "f": 30},
              {"t": 38.85, "p": [0.0, 0.48, 4.48], "l": [0.0, 0.48, 0.0], "f": 30}]},
    {"id": "S18", "t0": 38.85, "t1": 39.70, "shot_type": "MWS", "preset": "NORMAL", "move": "WHIP",
     "keys": [{"t": 38.85, "p": [-0.55, 0.48, 4.48], "l": [-0.55, 0.48, 0.0], "f": 30},
              {"t": 39.03, "p": [0.0, 0.48, 4.48], "l": [0.0, 0.48, 0.0], "f": 30},
              {"t": 39.70, "p": [0.08, 0.48, 4.42], "l": [0.08, 0.48, 0.0], "f": 30}]},
    shot_hold("S19", 39.70, 40.55, "MWS", 30, 4.48, 0.48, "SAD", move="HARD_CUT"),
    shot_hold("S20", 40.55, 41.40, "MWS", 30, 4.48, 0.48, "SAD", move="HARD_CUT"),
    shot_hold("S21", 41.40, 43.20, "MWS", 30, 4.48, 0.48, "SAD"),
    shot_hold("S22", 43.20, 45.25, "CU", 24, 2.35, 0.58, "SAD"),
    {"id": "S23", "t0": 45.25, "t1": 47.55, "shot_type": "ECU", "preset": "REVELATION", "move": "PUSH_SLOW",
     "keys": [{"t": 45.25, "p": [0.0, 0.62, 2.35], "l": [0.0, 0.62, 0.0], "f": 22},
              {"t": 47.55, "p": [0.0, 0.66, 1.56], "l": [0.0, 0.66, 0.0], "f": 20}]},
    {"id": "S24", "t0": 47.55, "t1": 49.35, "shot_type": "WS", "preset": "HAPPY", "move": "PUSH_SNAP",
     "keys": [{"t": 47.55, "p": [0.0, 0.72, 6.97], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 48.85, "p": [0.0, 0.72, 5.65], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 49.10, "p": [0.0, 0.72, 5.20], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 49.35, "p": [0.0, 0.72, 5.20], "l": [0.0, 0.72, 0.0], "f": 32}]},
    shot_hold("S25", 49.35, 51.70, "MS", 28, 3.21, 0.46, "SAD"),
    shot_hold("S26", 51.70, 53.25, "CU", 24, 2.35, 0.58, "SAD"),
    {"id": "S27", "t0": 53.25, "t1": 56.15, "shot_type": "MWS", "preset": "HAPPY", "move": "PUSH_SLOW",
     "keys": [{"t": 53.25, "p": [0.0, 0.48, 4.48], "l": [0.0, 0.48, 0.0], "f": 30},
              {"t": 56.15, "p": [0.0, 0.48, 4.00], "l": [0.0, 0.48, 0.0], "f": 30}]},
    shot_hold("S28", 56.15, 57.80, "CU", 24, 2.35, 0.58, "NORMAL"),
    {"id": "S29", "t0": 57.80, "t1": 61.10, "shot_type": "MWS", "preset": "DREAMLIKE", "move": "TRUCK_R",
     "keys": [{"t": 57.80, "p": [-0.30, 0.48, 4.48], "l": [-0.30, 0.48, 0.0], "f": 30},
              {"t": 61.10, "p": [0.40, 0.48, 4.48], "l": [0.40, 0.48, 0.0], "f": 30}]},
    shot_hold("S30", 61.10, 64.10, "MCU", 28, 2.61, 0.52, "DREAMLIKE"),
    {"id": "S31", "t0": 64.10, "t1": 66.30, "shot_type": "CU", "preset": "ANXIOUS", "move": "PUSH_SLOW",
     "keys": [{"t": 64.10, "p": [0.0, 0.58, 2.35], "l": [0.0, 0.58, 0.0], "f": 24},
              {"t": 66.30, "p": [0.0, 0.58, 2.10], "l": [0.0, 0.58, 0.0], "f": 24}]},
    shot_hold("S32", 66.30, 68.00, "ECU", 20, 1.56, 0.66, "ANXIOUS"),
    shot_hold("S33", 68.00, 70.90, "MCU", 28, 2.61, 0.52, "NORMAL"),
    {"id": "S34", "t0": 70.90, "t1": 72.00, "shot_type": "WS", "preset": "ANXIOUS", "move": "LOOP_EASE",
     "keys": [{"t": 70.90, "p": [0.0, 0.72, 5.90], "l": [0.0, 0.72, 0.0], "f": 32},
              {"t": 72.00, "p": [0.0, 0.72, 6.97], "l": [0.0, 0.72, 0.0], "f": 32}]},
]

scene_data = {
    "title": "The Girl Who Fell From the Sky",
    "duration": DUR,
    "fps": FPS,
    "shots": shots,
}
(ROOT / "scene.json").write_text(json.dumps(scene_data, indent=2), encoding="utf-8")

timeline_data = {
    "duration": DUR,
    "fps": FPS,
    "events": events,
    "spans": spans,
    "captions": captions,
    "rms_zico": compute_rms(stems["zico"] if stems else None),
    "rms_leo": compute_rms(stems["leo"] if stems else None),
}
(ROOT / "timeline.json").write_text(json.dumps(timeline_data), encoding="utf-8")


def fmt_srt(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt_lines = [f"{idx}\n{fmt_srt(sp['t0'])} --> {fmt_srt(sp['t1'])}\n{sp['text']}\n" for idx, sp in enumerate(spans, 1)]
(ROOT / "out" / "The_Girl_Who_Fell_From_The_Sky.srt").write_text("\n".join(srt_lines), encoding="utf-8")
print(f"DONE! Wrote scene.json ({len(shots)} shots), timeline.json ({DUR:.2f}s, {len(spans)} lines, {len(captions)} caption pages), and .srt")
