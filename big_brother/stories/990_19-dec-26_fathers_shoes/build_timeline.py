#!/usr/bin/env python3
"""Organic flow timeline builder for Big Brother 990 (Father's Shoes) — Rev 2 (tighter cinematic rhythm + per-word timestamps).
Never hardcodes total runtime or time-stretches dialogue.
Computes exact shot in/out times from actual selected 1.7B Qwen3-TTS takes + emotional beats.
"""
import argparse
import json
import re
from pathlib import Path

def strip_tags(s):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]+\]", "", s)).strip()

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice" / "selected").mkdir(parents=True, exist_ok=True)

ap = argparse.ArgumentParser()
ap.add_argument("--dry", action="store_true")
args = ap.parse_args()

if not args.dry:
    import numpy as np
    import soundfile as sf

SR = 48000
FPS = 60

LINES = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
LINE_MAP = {l["id"]: l for l in LINES}
ASR_PATH = ROOT / "voice" / "takes" / "asr.json"
ASR = json.loads(ASR_PATH.read_text(encoding="utf-8")) if ASR_PATH.exists() else {}


def pick_best_take(lid):
    clean_txt = strip_tags(LINE_MAP[lid]["text"])
    if args.dry:
        est = max(0.95, len(clean_txt.split()) / 2.5)
        return None, est, []
    cands = []
    # Target natural conversational pace (~2.4-2.8 words/s, never sluggish!)
    n_words = len(clean_txt.split())
    ideal_dur = max(0.85, n_words / 2.55)
    for p in sorted((ROOT / "voice" / "takes").glob(f"{lid}_*.wav")):
        info = ASR.get(p.stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        penalty = 6.0 if dur > 5.5 else 0.0
        # Prefer 1.00 ASR first, then crisp natural pace (penalize overly slow takes)
        slow_pen = max(0.0, dur - ideal_dur * 1.35) * 1.4
        cost = (1.0 - score) * 6.0 + penalty + slow_pen + abs(dur - ideal_dur) * 0.4
        cands.append((cost, score, dur, p, info.get("words", [])))
    assert cands, f"No takes for {lid}"
    cands.sort(key=lambda x: x[0])
    _, score, dur, best_p, words = cands[0]
    (ROOT / "voice" / "selected" / f"{lid}.wav").write_bytes(best_p.read_bytes())
    print(f"PICK {lid:10s} -> {best_p.name:14s} asr={score:.2f} dur={dur:.2f}s (ideal {ideal_dur:.2f}s)")
    return best_p, dur, words


selected = {l["id"]: pick_best_take(l["id"]) for l in LINES}

# Tighter, emotionally punchy cinematic flow across all 12 shots
t = 0.0
shots = []
placed_lines = []
events = {}


def add_line(lid):
    global t
    ln = LINE_MAP[lid]
    best_p, dur, words = selected[lid]
    t0 = round(t, 3)
    t1 = round(t0 + dur, 3)
    placed_lines.append({
        "id": lid, "who": ln["who"], "text": strip_tags(ln["text"]),
        "emphasis": ln.get("emphasis", ""),
        "t0": t0, "t1": t1, "dur": round(dur, 3),
        "path": str(best_p) if best_p else None, "words": words,
    })
    t = t1 + float(ln.get("hold_after", 1.0))
    return t0, t1


def start_shot(sid, name, stype, light_side, keys_fn):
    return {"id": sid, "name": name, "t0": round(t, 3), "shot_type": stype, "light_side": light_side, "keys_fn": keys_fn}


def end_shot(sh):
    sh["t1"] = round(t, 3)
    sh["in_frame"] = round(sh["t0"] * FPS)
    sh["out_frame"] = round(sh["t1"] * FPS)
    sh["keys"] = sh.pop("keys_fn")(sh["t0"], sh["t1"])
    shots.append(sh)


# S01 — The door, morning (punchy opening silence -> N1 -> N2 + 1.0s narrator->character gap)
s01 = start_shot("S01", "The door, morning", "LOW_CU", "right",
                 lambda a, b: [{"t": a, "p": [0.0, 0.44, 3.30], "l": [0.0, 0.36, 0.0], "f": 32},
                               {"t": b, "p": [0.0, 0.40, 2.75], "l": [0.0, 0.36, 0.0], "f": 32}])
events["s01_door"] = round(t + 0.12, 3)
t += 1.45
events["s01_n1"], _ = add_line("narr_01")
events["s01_n2"], _ = add_line("narr_02")
end_shot(s01)

# S02 — The table, breakfast (Sam line 1, Father line 2 + egg)
s02 = start_shot("S02", "The table, breakfast", "MS", "left",
                 lambda a, b: [{"t": a, "p": [0.16, 0.88, 3.40], "l": [0.02, 0.84, 0.0], "f": 30},
                               {"t": b, "p": [-0.16, 0.88, 3.18], "l": [-0.04, 0.84, 0.0], "f": 30}])
events["clock_start"] = round(t, 3)
t += 0.45
add_line("sam_01")
events["s02_egg"] = round(t + 0.25, 3)
add_line("father_01")
end_shot(s02)

# S03 — The road, school gate (laughter -> Sam steps one pace away, shadows separate)
s03 = start_shot("S03", "The road, school gate", "MWS", "left",
                 lambda a, b: [{"t": a, "p": [-0.42, 0.78, 4.45], "l": [-0.28, 0.74, 0.0], "f": 32},
                               {"t": b, "p": [0.42, 0.78, 4.30], "l": [0.28, 0.74, 0.0], "f": 32}])
events["s03_bell"] = round(t + 0.25, 3)
t += 0.75
events["s03_laugh"], _ = add_line("kid_01")
end_shot(s03)

# S04 — Father at work, close on shoes (ECU dirty shoes -> expressive tilt up to father's sweat-lit face)
s04 = start_shot("S04", "Father at work", "ECU", "top",
                 lambda a, b: [{"t": a, "p": [0.0, 0.30, 2.00], "l": [0.0, 0.26, 0.0], "f": 24},
                               {"t": round(a + 1.45, 3), "p": [0.0, 0.30, 1.92], "l": [0.0, 0.26, 0.0], "f": 24},
                               {"t": b, "p": [0.0, 1.38, 2.15], "l": [0.0, 1.34, 0.0], "f": 24}])
events["s04_work"] = round(t, 3)
t += 3.30
end_shot(s04)

# S05 — Shoe shop, new shoes (N3 time jump -> 1.0s gap -> smiles then sees price tag)
s05 = start_shot("S05", "Shoe shop, new shoes", "MS", "top",
                 lambda a, b: [{"t": a, "p": [0.0, 0.92, 3.25], "l": [0.0, 0.88, 0.0], "f": 30},
                               {"t": b, "p": [0.0, 0.92, 2.95], "l": [0.0, 0.88, 0.0], "f": 30}])
events["s05_trans"] = round(t, 3)
t += 0.30
add_line("narr_03")
events["s05_box"] = round(t + 0.15, 3)
t += 2.60
end_shot(s05)

# S06 — Buying the bag (Peak decision: hands, money, bag)
s06 = start_shot("S06", "Buying the bag", "CU", "right",
                 lambda a, b: [{"t": a, "p": [0.0, 1.15, 2.38], "l": [0.0, 1.08, 0.0], "f": 26},
                               {"t": b, "p": [0.0, 1.15, 1.98], "l": [0.0, 1.08, 0.0], "f": 26}])
events["s06_money"] = round(t + 0.18, 3)
t += 0.70
add_line("shop_01")
events["s06_decision"], f2_end = add_line("father_02")
events["s06_silence_start"] = round(f2_end, 3)
events["s06_silence_end"] = round(t, 3)
end_shot(s06)

# S07 — Sam sees it (OTS outside glass, gold backlight, grips white strap string)
s07 = start_shot("S07", "Sam sees it", "CU", "back",
                 lambda a, b: [{"t": a, "p": [0.0, 0.95, 2.55], "l": [0.0, 0.92, 0.0], "f": 26},
                               {"t": b, "p": [0.0, 0.95, 2.22], "l": [0.0, 0.92, 0.0], "f": 26}])
events["s07_start"] = round(t, 3)
t += 2.90
end_shot(s07)

# S08 — Father comes home, bag hidden (Two color temperatures = two secrets)
s08 = start_shot("S08", "Father comes home", "WS", "right",
                 lambda a, b: [{"t": a, "p": [0.0, 0.95, 5.10], "l": [0.0, 0.88, 0.0], "f": 35},
                               {"t": b, "p": [0.0, 0.95, 4.72], "l": [0.0, 0.88, 0.0], "f": 35}])
events["s08_door"] = round(t + 0.15, 3)
t += 3.00
end_shot(s08)

# S09 — Night, Sam polishes shoes (N4 time jump -> quiet moonlight polishing heart of the film)
s09 = start_shot("S09", "Night, Sam polishes shoes", "LOW_CU", "left",
                 lambda a, b: [{"t": a, "p": [0.0, 0.36, 2.30], "l": [0.0, 0.32, 0.0], "f": 25},
                               {"t": b, "p": [0.0, 0.36, 1.95], "l": [0.0, 0.32, 0.0], "f": 25}])
events["s09_trans"] = round(t, 3)
t += 0.30
_, n4_end = add_line("narr_04")
events["s09_polish_start"] = round(n4_end + 0.25, 3)
t += 4.20
end_shot(s09)

# S10 — Morning, father sees (Exact Shot 1 callback angle, polished shoes gleam, hand touches shoe & Sam's head)
s10 = start_shot("S10", "Morning, father sees", "LOW_CU", "right",
                 lambda a, b: [{"t": a, "p": [0.0, 0.44, 3.30], "l": [0.0, 0.36, 0.0], "f": 32},
                               {"t": b, "p": [0.0, 0.40, 2.75], "l": [0.0, 0.36, 0.0], "f": 32}])
events["s10_start"] = round(t, 3)
t += 3.60
end_shot(s10)

# S11 — The new bag (Exact Shot 2 callback framing, BOTH in soft window light, lines 7-10, clock stops!)
s11 = start_shot("S11", "The new bag", "MS", "left",
                 lambda a, b: [{"t": a, "p": [0.16, 0.88, 3.40], "l": [0.02, 0.84, 0.0], "f": 30},
                               {"t": b, "p": [-0.16, 0.88, 3.18], "l": [-0.04, 0.84, 0.0], "f": 30}])
events["s11_bag_set"] = round(t + 0.25, 3)
t += 0.65
add_line("sam_02")
add_line("father_03")
add_line("sam_03")
events["clock_stop"] = round(t, 3)
add_line("father_04")
end_shot(s11)

# S12 — The gate again: the finishing touch (shoe-level track -> Sam kneels & ties lace -> "They still walk, Dad." -> hand on head -> merged shadow crosses gate -> fade on footsteps; NO end text!)
s12 = start_shot("S12", "The gate again: finishing touch", "WS", "back",
                 lambda a, b: [{"t": a, "p": [-0.30, 0.34, 2.55], "l": [0.0, 0.28, 0.0], "f": 28},
                               {"t": round(a + 2.80, 3), "p": [0.0, 0.72, 3.35], "l": [0.0, 0.68, 0.0], "f": 30},
                               {"t": round(b - 3.00, 3), "p": [0.0, 0.88, 3.85], "l": [0.0, 0.80, 0.0], "f": 32},
                               {"t": b, "p": [0.0, 1.38, 5.40], "l": [0.0, 0.92, 0.0], "f": 36}])
events["s12_kneel_start"] = round(t + 1.30, 3)
events["s12_lace_tie"] = round(t + 1.85, 3)
events["s12_stand_up"] = round(t + 3.40, 3)
t += 4.00  # Walk in -> lace loose -> Sam kneels & ties lace -> stands straight -> held silence before line
events["s12_final_line"], s4_end = add_line("sam_04")  # includes 2.6s hold after line
events["s12_hand_head"] = round(s4_end + 0.35, 3)
events["s12_piano"] = round(s4_end + 0.50, 3)  # Piano enters ONLY AFTER Sam's final line!
t += 2.60  # Hold merged shadow crossing gate together in silence/footsteps
events["s12_fade"] = round(t - 1.00, 3)
end_shot(s12)

DUR = round(t, 3)
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

stems = None if args.dry else {k: np.zeros(N) for k in ("narrator", "father", "sam", "other")}
captions = []

for pl in placed_lines:
    t0, t1 = pl["t0"], pl["t1"]
    if not args.dry and pl["path"]:
        y, sr = sf.read(pl["path"], dtype="float64")
        if y.ndim > 1:
            y = y.mean(axis=1)
        s0 = round(t0 * SR)
        m = min(len(y), N - s0)
        if m > 0:
            bucket = pl["who"] if pl["who"] in stems else "other"
            stems[bucket][s0 : s0 + m] += y[:m]

    # Exact per-word timestamps from Whisper ASR (for 4vLwhXY0ZRw rhythmic kinetic ramp-up!)
    toks = pl["text"].split()
    raw_w = pl["words"]
    emp_word = pl["emphasis"]
    word_list = []
    if len(raw_w) == len(toks):
        for tok, rw in zip(toks, raw_w):
            wt0 = round(t0 + max(0.0, rw["t0"]), 3)
            wt1 = round(t0 + max(rw["t0"] + 0.12, rw["t1"]), 3)
            word_list.append({"w": tok, "t0": wt0, "t1": wt1, "emp": tok == emp_word})
    else:
        span = max(0.25, t1 - t0)
        for i, tok in enumerate(toks):
            wt0 = round(t0 + span * (i / len(toks)), 3)
            wt1 = round(t0 + span * ((i + 1) / len(toks)), 3)
            word_list.append({"w": tok, "t0": wt0, "t1": wt1, "emp": tok == emp_word})

    captions.append({
        "id": pl["id"], "who": pl["who"], "text": pl["text"],
        "start": t0, "end": t1, "words": word_list,
    })

if not args.dry:
    for k, buf in stems.items():
        sf.write(str(ROOT / f"voice/{k}.wav"), buf, SR, subtype="PCM_24")


def compute_rms(buf):
    if buf is None:
        return [0.0] * N_FRAMES
    hop = SR // FPS
    arr = np.array([float(np.sqrt(np.mean(buf[f * hop : (f + 1) * hop] ** 2))) if (f + 1) * hop <= len(buf) else 0.0 for f in range(N_FRAMES)])
    nz = arr[arr > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) else 1.0
    return [round(float(x), 3) for x in np.clip(arr / (ref + 1e-9), 0.0, 1.0)]


(ROOT / "scene.json").write_text(json.dumps({"title": "Father's Shoes", "duration": DUR, "fps": FPS, "shots": shots}, indent=2), encoding="utf-8")
(ROOT / "timeline.json").write_text(json.dumps({
    "duration": DUR, "fps": FPS, "events": events, "shots": shots,
    "lines": [{k: v for k, v in pl.items() if k != "words"} for pl in placed_lines],
    "captions": captions,
    "rms_father": compute_rms(stems["father"] if stems else None),
    "rms_sam": compute_rms(stems["sam"] if stems else None),
}), encoding="utf-8")


def fmt_srt(sec):
    h, m, s = int(sec // 3600), int((sec % 3600) // 60), int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt = [f"{i}\n{fmt_srt(c['start'])} --> {fmt_srt(c['end'])}\n{c['text']}\n" for i, c in enumerate(captions, 1)]
(ROOT / "out" / "Fathers_Shoes.srt").write_text("\n".join(srt), encoding="utf-8")
print(f"DONE! Organic duration = {DUR:.2f}s ({N_FRAMES} frames @ {FPS} fps, {len(shots)} shots, {len(captions)} lines)")
