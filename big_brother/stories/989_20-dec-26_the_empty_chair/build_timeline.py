#!/usr/bin/env python3
"""Single source of truth for Big Brother — The Empty Chair (17 lines: 8 explanatory narrator + 9 character).
Organic duration: set by actual selected 1.7B takes + scripted emotional pauses. Never time-stretches.
Never chops dialogue; cleanly cuts L2 at the end of 'promise' so the phone call dies mid-promise.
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

    sel = ROOT / "voice" / "selected" / f"{lid}.wav"
    sf.write(str(sel), y, SR, subtype="PCM_24")
    print(f"PICK {lid:4s} -> {best_p.name:10s} asr={score:.2f} dur={dur:.2f}s | {strip_tags(ln.get('caption', ln['text']))}")
    return y, dur, words, score


selected = {}
for ln in LINES:
    y, dur, words, score = pick_best(ln)
    selected[ln["id"]] = {"ln": ln, "y": y, "dur": dur, "words": words, "score": score}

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


# Shot 1: The ritual (N1 over Mother setting plates -> N2 over empty chair -> 3.6s animated hand-written title reveal 'THE EMPTY CHAIR')
s01_t0 = t
t += 1.40
events["s01_plate_set"] = round(s01_t0 + 0.50, 3)
events["s01_spoon_align"] = round(s01_t0 + 1.30, 3)
t = add_line("N1", t) + selected["N1"]["ln"]["hold_after"]
events["s01_chair_straighten"] = round(t - 0.30, 3)
t = add_line("N2", t) + 1.20
events["title_start"] = round(t, 3)
t += 6.20
events["title_end"] = round(t, 3)
shots.append({"id": "S01", "name": "The ritual & title", "t0": round(s01_t0, 3), "t1": round(t, 3)})

# Shot 2: The call (N3 + ringtone under 'rang' -> L1 'Son? You ate?' -> L2 promise cut -> N4 'Then the phone cut off.')
s02_t0 = t
t += 0.65
t_n3_end = add_line("N3", t)
events["s02_ring"] = round(t_n3_end - 0.65, 3)
events["s02_connect"] = round(t_n3_end + 0.55, 3)
t = t_n3_end + selected["N3"]["ln"]["hold_after"]
t = add_line("L1", t) + selected["L1"]["ln"]["hold_after"]
events["s02_son_start"] = round(t, 3)
t = add_line("L2", t)
events["s02_call_dead"] = round(t, 3)
t += selected["L2"]["ln"]["hold_after"]
t = add_line("N4", t) + selected["N4"]["ln"]["hold_after"]
shots.append({"id": "S02", "name": "The call", "t0": round(s02_t0, 3), "t1": round(t, 3)})

# Shot 3: Eating alone (N5 'But the mother still waited...' -> L3 'It will get cold.' -> bowl cover -> half glass)
s03_t0 = t
t += 0.45
t = add_line("N5", t) + selected["N5"]["ln"]["hold_after"]
events["s03_bowl_cover"] = round(t + 0.35, 3)
t = add_line("L3", t) + 0.45
events["s03_water_pour"] = round(t, 3)
t += 1.45
shots.append({"id": "S03", "name": "Eating alone", "t0": round(s03_t0, 3), "t1": round(t, 3)})

# Shot 4: The other window (rain begins -> N6 'The next evening, it rained. Still, she set the table for two, and waited again.')
s04_t0 = t
events["s04_rain_start"] = round(s04_t0, 3)
t += 0.85
t = add_line("N6", t) + selected["N6"]["ln"]["hold_after"]
shots.append({"id": "S04", "name": "The other window", "t0": round(s04_t0, 3), "t1": round(t, 3)})

# Shot 5: Rain evening, second failure (one ring dies -> L4 'Tomorrow, then.' -> N7 introduces Mrs. Rahman over her lit window -> three soft knocks)
s05_t0 = t
events["s05_ring_short"] = round(s05_t0 + 0.40, 3)
events["s05_phone_die"] = round(s05_t0 + 1.10, 3)
t = s05_t0 + 1.55
t = add_line("L4", t) + selected["L4"]["ln"]["hold_after"]
events["s05_rahman_win_start"] = round(t, 3)
t_n7_start = t + 0.25
t_n7_end = add_line("N7", t_n7_start)
n7_dur = t_n7_end - t_n7_start
events["s05_rahman_win_end"] = round(t_n7_start + n7_dur * 0.58, 3)
events["s05_knock"] = round(t_n7_end - 0.35, 3)
t = t_n7_end + selected["N7"]["ln"]["hold_after"]
shots.append({"id": "S05", "name": "Rain evening", "t0": round(s05_t0, 3), "t1": round(t, 3)})

# Shot 6: The door (Mrs. Rahman wet, two cups -> L5 'My chair was empty too.')
s06_t0 = t
events["s06_door_open"] = round(s06_t0 + 0.15, 3)
t += 0.80
t = add_line("L5", t) + selected["L5"]["ln"]["hold_after"]
shots.append({"id": "S06", "name": "The door", "t0": round(s06_t0, 3), "t1": round(t, 3)})

# Shot 7: The chair is pulled out (PEAK: chair scrape -> clean 0.15s beat -> L6 'Sit... please.' -> cane tap -> uncover)
s07_t0 = t
t += 0.70
events["s07_chair_scrape"] = round(t, 3)
t += 1.15
t = add_line("L6", t) + 0.55
events["s07_cane_tap"] = round(t, 3)
events["s07_uncover"] = round(t + 0.35, 3)
t += 1.15
shots.append({"id": "S07", "name": "The chair is pulled out", "t0": round(s07_t0, 3), "t1": round(t, 3)})

# Shot 8: Eating together (L7 -> L8 small laugh + piano enters -> N8 'That night, the empty chair was not empty anymore.')
s08_t0 = t
t += 0.65
events["s08_spoon_1"] = round(s08_t0 + 0.35, 3)
t = add_line("L7", t) + selected["L7"]["ln"]["hold_after"]
events["s08_piano_enter"] = round(t + 0.15, 3)
t = add_line("L8", t) + selected["L8"]["ln"]["hold_after"]
t = add_line("N8", t) + selected["N8"]["ln"]["hold_after"]
shots.append({"id": "S08", "name": "Eating together", "t0": round(s08_t0, 3), "t1": round(t, 3)})

# Shot 9: Ending — the light left on (L9 -> door closes -> N9 narrator closing on her hope -> 3.0s silent hold, no end text)
s09_t0 = t
t += 0.85
t = add_line("L9", t)
events["s09_door_close"] = round(t + 0.45, 3)
t += selected["L9"]["ln"]["hold_after"]
t = add_line("N9", t)
events["s09_piano_resolve"] = round(t + 0.20, 3)
t += selected["N9"]["ln"]["hold_after"]
events["s09_fade"] = round(t - 0.85, 3)
shots.append({"id": "S09", "name": "The light left on", "t0": round(s09_t0, 3), "t1": round(t, 3)})

DUR = round(t, 3)
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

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
    # Split long captions into clean pages (<= 8-9 words per page, never cramped!)
    def split_pages(items, max_w=9):
        if len(items) <= max_w:
            return [items]
        n_pages = 3 if len(items) > 17 else 2
        target = len(items) / n_pages
        cuts = []
        prev = 0
        for p_i in range(1, n_pages):
            ideal = round(p_i * target)
            best = ideal
            for k in range(max(prev + 3, ideal - 3), min(len(items) - 2, ideal + 3)):
                if items[k]["w"].endswith((".", ",", "?", "!", "—")):
                    best = k + 1
                    break
            cuts.append(best)
            prev = best
        out_p, last = [], 0
        for c in cuts:
            out_p.append(items[last:c])
            last = c
        out_p.append(items[last:])
        return [pg for pg in out_p if pg]

    pages = split_pages(word_items)

    for pi, pwords in enumerate(pages):
        pt0 = pwords[0]["t0"]
        pt1 = round((pages[pi + 1][0]["t0"] - 0.04) if pi + 1 < len(pages) else (pl["t1"] + 0.18), 3)
        captions.append({
            "id": f"{pl['id']}_p{pi}" if len(pages) > 1 else pl["id"],
            "who": pl["who"],
            "t0": pt0,
            "t1": pt1,
            "text": " ".join(w["w"] for w in pwords),
            "words": pwords,
        })
    srt_lines.append(f"{idx}\n{fmt_srt(pl['t0'])} --> {fmt_srt(pl['t1'])}\n{cap_text}\n")

(ROOT / "out" / "The_Empty_Chair.srt").write_text("\n".join(srt_lines), encoding="utf-8")

scene = {
    "fps": FPS,
    "dur": DUR,
    "shots": [
        {"id": "S01", "fov": 32, "p0": [0.04, 0.96, 4.40], "p1": [0.02, 0.94, 3.95], "l0": [0.02, 0.82, 0.0], "l1": [0.06, 0.80, 0.0]},
        {"id": "S02", "fov": 28, "p0": [-0.04, 1.06, 3.45], "p1": [-0.02, 1.04, 3.15], "l0": [-0.04, 0.96, 0.0], "l1": [-0.02, 0.95, 0.0]},
        {"id": "S03", "fov": 35, "p0": [0.00, 0.98, 4.70], "p1": [0.00, 0.98, 4.55], "l0": [0.04, 0.78, 0.0], "l1": [0.08, 0.76, 0.0]},
        {"id": "S04", "fov": 34, "p0": [-0.20, 1.12, 5.50], "p1": [0.20, 1.12, 5.50], "l0": [-0.05, 0.92, -1.6], "l1": [0.15, 0.92, -1.6]},
        {"id": "S05", "fov": 31, "p0": [-0.02, 1.04, 4.05], "p1": [0.00, 1.02, 3.75], "l0": [-0.04, 0.88, 0.0], "l1": [0.02, 0.88, 0.0]},
        {"id": "S06", "fov": 32, "p0": [0.04, 1.02, 4.15], "p1": [0.04, 1.00, 3.90], "l0": [0.02, 0.88, 0.0], "l1": [0.02, 0.88, 0.0]},
        {"id": "S07", "fov": 32, "p0": [0.02, 0.94, 4.25], "p1": [0.02, 0.92, 3.95], "l0": [0.02, 0.82, 0.0], "l1": [0.02, 0.82, 0.0]},
        {"id": "S08", "fov": 31, "p0": [-0.10, 1.04, 4.45], "p1": [0.08, 1.00, 4.05], "l0": [0.00, 0.86, 0.0], "l1": [0.00, 0.84, 0.0]},
        {"id": "S09", "fov": 36, "p0": [0.05, 1.14, 5.10], "p1": [0.00, 1.22, 6.20], "l0": [0.05, 0.92, -1.6], "l1": [0.00, 0.94, -1.6]},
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
