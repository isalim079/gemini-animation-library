#!/usr/bin/env python3
"""Single source of truth for Big Brother — The Empty Chair (989_20-dec-26_the_empty_chair).
Organic duration: set by actual selected 1.7B takes + scripted emotional pauses. Never time-stretches.
Never chops normal dialogue; intentionally cuts L2 ('Ma, I—') mid-sentence right after 2 words so the call dies!
Emits: timeline.json, scene.json, voice/*.wav stems, out/The_Empty_Chair.srt.
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice" / "selected").mkdir(parents=True, exist_ok=True)

SR, FPS = 48000, 60
LINES = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
ASR_PATH = ROOT / "voice" / "takes" / "asr.json"
ASR = json.loads(ASR_PATH.read_text(encoding="utf-8")) if ASR_PATH.exists() else {}


def strip_tags(s):
    return re.sub(r"\s+", " ", re.sub(r"\[[^\]]+\]", "", s)).strip()


def pick_best(ln):
    lid = ln["id"]
    clean = strip_tags(ln["text"])
    ideal_wpm = 115.0 if ln["who"] == "narrator" else (145.0 if ln["who"] == "son_phone" else 125.0)
    ideal_dur = max(0.75, len(clean.split()) / (ideal_wpm / 60.0))
    cands = []
    for p in sorted((ROOT / "voice" / "takes").glob(f"{lid}_*.wav")):
        info = ASR.get(p.stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        cost = (1.0 - score) * 5.0 + abs(dur - ideal_dur) * 0.25
        cands.append((cost, score, dur, p, info.get("words", [])))
    cands.sort(key=lambda x: x[0])
    cost, score, dur, best_p, words = cands[0]
    y, sr = sf.read(str(best_p), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)

    # Special dramatic cut for L2 ('Ma, I—'): call dies mid-word right after 2 words!
    if ln.get("cut_after_words") and len(words) >= ln["cut_after_words"]:
        cut_s = words[ln["cut_after_words"] - 1]["t1"] + 0.05
        cut_n = min(len(y), max(int(0.45 * SR), round(cut_s * SR)))
        y = y[:cut_n].copy()
        fade = min(round(0.012 * SR), len(y) // 4)
        if fade > 1:
            y[-fade:] *= np.linspace(1, 0, fade)
        words = words[: ln["cut_after_words"]]
        dur = len(y) / SR

    sel = ROOT / "voice" / "selected" / f"{lid}.wav"
    sf.write(str(sel), y, SR, subtype="PCM_24")
    print(f"PICK {lid:4s} -> {best_p.name:10s} asr={score:.2f} dur={dur:.2f}s | {strip_tags(ln.get('caption', ln['text']))}")
    return y, dur, words, score


selected = {}
for ln in LINES:
    y, dur, words, score = pick_best(ln)
    selected[ln["id"]] = {"ln": ln, "y": y, "dur": dur, "words": words, "score": score}

# Assemble organic 9-shot timeline
shots = []
events = {}
placements = []
t = 0.0


def add_line(lid, start_t):
    s = selected[lid]
    ln = s["ln"]
    t0 = round(start_t, 3)
    t1 = round(t0 + s["dur"], 3)
    placements.append({"id": lid, "who": ln["who"], "t0": t0, "t1": t1, "ln": ln, "y": s["y"], "words": s["words"]})
    return t1


# Shot 1: The ritual (opening silence -> N1 over spoon alignment -> N2 over chair straighten)
s01_t0 = t
t += 1.60
events["s01_plate_set"] = round(s01_t0 + 0.55, 3)
events["s01_spoon_align"] = round(s01_t0 + 1.45, 3)
t = add_line("N1", t) + selected["N1"]["ln"]["hold_after"]
events["s01_chair_straighten"] = round(t - 0.35, 3)
t = add_line("N2", t) + selected["N2"]["ln"]["hold_after"]
shots.append({"id": "S01", "name": "The ritual", "t0": round(s01_t0, 3), "t1": round(t, 3)})

# Shot 2: The call (ring -> smile -> L1 'You ate?' -> frozen son L2 'Ma, I—' -> call dies -> silence)
s02_t0 = t
events["s02_ring"] = round(s02_t0 + 0.25, 3)
events["s02_connect"] = round(s02_t0 + 1.35, 3)
t = s02_t0 + 1.55
t = add_line("L1", t) + selected["L1"]["ln"]["hold_after"]
events["s02_son_start"] = round(t, 3)
t = add_line("L2", t)
events["s02_call_dead"] = round(t, 3)
t += selected["L2"]["ln"]["hold_after"]
shots.append({"id": "S02", "name": "The call", "t0": round(s02_t0, 3), "t1": round(t, 3)})

# Shot 3: Eating alone (L3 'It will get cold.' -> cover bowl -> one bite -> half water glass)
s03_t0 = t
t += 0.65
events["s03_bowl_cover"] = round(t + 0.45, 3)
t = add_line("L3", t) + 0.55
events["s03_water_pour"] = round(t, 3)
t += 1.80
shots.append({"id": "S03", "name": "Eating alone", "t0": round(s03_t0, 3), "t1": round(t, 3)})

# Shot 4: The other window (exterior rain insert -> N3 'The next evening, it rained.')
s04_t0 = t
events["s04_rain_start"] = round(s04_t0, 3)
t += 0.90
t = add_line("N3", t) + selected["N3"]["ln"]["hold_after"] + 0.65
shots.append({"id": "S04", "name": "The other window", "t0": round(s04_t0, 3), "t1": round(t, 3)})

# Shot 5: Rain evening, second failure (one ring -> dies -> L4 'Tomorrow, then.' -> three soft knocks)
s05_t0 = t
events["s05_ring_short"] = round(s05_t0 + 0.45, 3)
events["s05_phone_die"] = round(s05_t0 + 1.15, 3)
t = s05_t0 + 1.65
t = add_line("L4", t) + 1.25
events["s05_knock"] = round(t, 3)
t += 1.15
shots.append({"id": "S05", "name": "Rain evening", "t0": round(s05_t0, 3), "t1": round(t, 3)})

# Shot 6: The door (door opens -> Mrs. Rahman wet with two steaming cups -> L5 'My chair was empty too.')
s06_t0 = t
events["s06_door_open"] = round(s06_t0 + 0.15, 3)
t += 0.85
t = add_line("L5", t) + selected["L5"]["ln"]["hold_after"]
shots.append({"id": "S06", "name": "The door", "t0": round(s06_t0, 3), "t1": round(t, 3)})

# Shot 7: The chair is pulled out (PEAK: pause -> chair scrape -> L6 'Sit... please.' -> uncover plate)
s07_t0 = t
t += 0.90
events["s07_chair_scrape"] = round(t, 3)
t += 0.95
t = add_line("L6", t) + 0.65
events["s07_cane_tap"] = round(t, 3)
events["s07_uncover"] = round(t + 0.40, 3)
t += 1.25
shots.append({"id": "S07", "name": "The chair is pulled out", "t0": round(s07_t0, 3), "t1": round(t, 3)})

# Shot 8: Eating together (L7 -> reaction -> L8 small laugh -> piano enters gently at L8)
s08_t0 = t
t += 0.70
events["s08_spoon_1"] = round(s08_t0 + 0.35, 3)
t = add_line("L7", t) + selected["L7"]["ln"]["hold_after"]
events["s08_piano_enter"] = round(t + 0.15, 3)
t = add_line("L8", t) + selected["L8"]["ln"]["hold_after"]
shots.append({"id": "S08", "name": "Eating together", "t0": round(s08_t0, 3), "t1": round(t, 3)})

# Shot 9: Ending — the light left on (L9 -> door closes -> 3.0s silent hold on two lit windows + porch light)
s09_t0 = t
t += 0.90
t = add_line("L9", t)
events["s09_door_close"] = round(t + 0.45, 3)
events["s09_piano_resolve"] = round(t + 0.25, 3)
t += selected["L9"]["ln"]["hold_after"]
events["s09_fade"] = round(t - 0.85, 3)
shots.append({"id": "S09", "name": "The light left on", "t0": round(s09_t0, 3), "t1": round(t, 3)})

DUR = round(t, 3)
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

# Write 48 kHz voice stems
stems = {k: np.zeros(N, dtype=np.float64) for k in ("narrator", "mother", "son_phone", "mrs_rahman")}
for pl in placements:
    s0 = round(pl["t0"] * SR)
    y = pl["y"]
    n = min(len(y), N - s0)
    if n > 0:
        stems[pl["who"]][s0 : s0 + n] += y[:n]

for k, arr in stems.items():
    sf.write(str(ROOT / "voice" / f"{k}.wav"), arr, SR, subtype="PCM_24")


def rms_env(arr):
    hop = SR // FPS
    out = []
    for f in range(N_FRAMES):
        seg = arr[f * hop : (f + 1) * hop]
        r = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        out.append(round(min(1.0, r * 4.2), 3))
    return out


# Build clean captions (NO bracket tags!) with Whisper word timestamps + gold emphasis
captions = []
srt_lines = []


def fmt_srt(sec):
    ms = round(sec * 1000)
    h, rem = divmod(ms, 3600000)
    m, rem = divmod(rem, 60000)
    s, ms = divmod(rem, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


for idx, pl in enumerate(placements, 1):
    ln = pl["ln"]
    cap_text = strip_tags(ln.get("caption", ln["text"]))
    emp_set = {w.lower().strip(".,?!—") for w in ln.get("emphasis", [])}
    toks = cap_text.split()
    aw = pl["words"]
    word_items = []
    dur_line = pl["t1"] - pl["t0"]
    for wi, tok in enumerate(toks):
        if wi < len(aw):
            wt0 = round(pl["t0"] + aw[wi]["t0"], 3)
            wt1 = round(pl["t0"] + aw[wi]["t1"], 3)
        else:
            wt0 = round(pl["t0"] + dur_line * (wi / max(1, len(toks))), 3)
            wt1 = round(pl["t0"] + dur_line * ((wi + 1) / max(1, len(toks))), 3)
        clean_w = tok.lower().strip(".,?!—")
        word_items.append({"w": tok, "t0": wt0, "t1": wt1, "emp": clean_w in emp_set})
    captions.append({
        "id": pl["id"],
        "who": pl["who"],
        "t0": pl["t0"],
        "t1": round(pl["t1"] + 0.18, 3),
        "text": cap_text,
        "words": word_items,
    })
    srt_lines.append(f"{idx}\n{fmt_srt(pl['t0'])} --> {fmt_srt(pl['t1'])}\n{cap_text}\n")

(ROOT / "out" / "The_Empty_Chair.srt").write_text("\n".join(srt_lines), encoding="utf-8")

# Numeric 1:1 camera keys per shot (STYLE_SHEET §7)
scene = {
    "fps": FPS,
    "dur": DUR,
    "shots": [
        {"id": "S01", "fov": 32, "p0": [0.05, 0.92, 4.35], "p1": [0.02, 0.90, 3.85], "l0": [0.02, 0.72, 0.0], "l1": [0.08, 0.70, 0.0]},
        {"id": "S02", "fov": 25, "p0": [-0.32, 0.96, 2.35], "p1": [-0.26, 0.95, 2.10], "l0": [0.10, 0.78, 0.0], "l1": [0.12, 0.78, 0.0]},
        {"id": "S03", "fov": 35, "p0": [0.00, 0.98, 4.70], "p1": [0.00, 0.98, 4.62], "l0": [0.06, 0.72, 0.0], "l1": [0.12, 0.70, 0.0]},
        {"id": "S04", "fov": 34, "p0": [-0.45, 1.05, 4.80], "p1": [0.45, 1.05, 4.80], "l0": [-0.25, 0.85, 0.0], "l1": [0.25, 0.85, 0.0]},
        {"id": "S05", "fov": 28, "p0": [-0.15, 0.96, 3.25], "p1": [-0.10, 0.95, 3.00], "l0": [-0.08, 0.80, 0.0], "l1": [0.06, 0.80, 0.0]},
        {"id": "S06", "fov": 30, "p0": [0.18, 1.00, 3.65], "p1": [0.14, 1.00, 3.45], "l0": [0.10, 0.86, 0.0], "l1": [0.10, 0.86, 0.0]},
        {"id": "S07", "fov": 29, "p0": [0.08, 0.72, 3.40], "p1": [0.04, 0.76, 3.05], "l0": [0.06, 0.62, 0.0], "l1": [0.04, 0.68, 0.0]},
        {"id": "S08", "fov": 28, "p0": [-0.22, 0.94, 3.50], "p1": [0.18, 0.90, 2.85], "l0": [0.00, 0.74, 0.0], "l1": [0.00, 0.66, 0.0]},
        {"id": "S09", "fov": 36, "p0": [0.00, 1.08, 4.20], "p1": [0.00, 1.18, 5.65], "l0": [0.00, 0.86, 0.0], "l1": [0.00, 0.90, 0.0]},
    ],
}

tl = {
    "fps": FPS,
    "dur": DUR,
    "frames": N_FRAMES,
    "shots": shots,
    "events": events,
    "captions": captions,
    "spans": [{"id": p["id"], "who": p["who"], "t0": p["t0"], "t1": p["t1"], "text": strip_tags(p["ln"].get("caption", p["ln"]["text"]))} for p in placements],
    "rms_mother": rms_env(stems["mother"]),
    "rms_rahman": rms_env(stems["mrs_rahman"]),
}

(ROOT / "scene.json").write_text(json.dumps(scene, indent=2), encoding="utf-8")
(ROOT / "timeline.json").write_text(json.dumps(tl, indent=2), encoding="utf-8")
print(f"DONE! Organic duration = {DUR:.2f}s ({N_FRAMES} frames @ {FPS} fps, {len(shots)} shots, {len(placements)} lines)")
