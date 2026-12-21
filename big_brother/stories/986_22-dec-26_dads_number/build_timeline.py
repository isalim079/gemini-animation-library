#!/usr/bin/env python3
"""Flow-driven master clock for Big Brother — Dad's Number (1:1 2048x2048, 30 FPS).
Places all 14 scenes + post-S05 Animated Title Sequence from real full unclipped WAV durations.
ZERO truncation, ZERO voice cut-offs.
"""
import json
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
TAKES = ROOT / "voice" / "takes"
SEL = ROOT / "voice" / "selected"
OUT_DIR = ROOT / "out"
OUT_DIR.mkdir(parents=True, exist_ok=True)
SEL.mkdir(parents=True, exist_ok=True)

SR = 48000
FPS = 30

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
asr = json.loads((TAKES / "asr.json").read_text(encoding="utf-8")) if (TAKES / "asr.json").exists() else {}

selected = {}
for ln in lines:
    lid = ln["id"]
    cands = []
    for p in sorted(TAKES.glob(f"{lid}_*.wav")):
        info = asr.get(p.stem, {})
        last_ok = bool(info.get("last_word_ok", False))
        sc = float(info.get("score", 0.5))
        tail = float(info.get("tail_margin_s", 0.0))
        dur = sf.info(str(p)).duration
        rank = (0 if last_ok else 1, -round(sc, 2), 0 if tail >= 0.14 else 1)
        cands.append((rank, last_ok, sc, tail, dur, p))
    cands.sort(key=lambda x: x[0])
    _, last_ok, sc, tail, dur, best = cands[0]
    (SEL / f"{lid}.wav").write_bytes(best.read_bytes())
    selected[lid] = {"file": best.name, "stem": best.stem, "dur": round(dur, 3), "asr": sc, "last_ok": last_ok, "tail": tail}
    print(f"PICK {lid:5s}: {best.name:10s} (asr={sc:.2f}, last_ok={str(last_ok):5s}, tail={tail:.2f}s, dur={dur:.2f}s)")

placed = {}
shots = []
events = {}


def add(lid, t0):
    info = selected[lid]
    t1 = round(t0 + info["dur"], 3)
    placed[lid] = {"t0": round(t0, 3), "t1": t1, "dur": info["dur"], "file": info["file"], "asr": info["asr"], "last_ok": info["last_ok"]}
    return t1


cur = 0.0

# SCENE 1 — STORAGE FULL (Wide room -> Storage Full -> "Seriously?" -> Opening Narration N01, N02, N03)
s01_t0 = cur
events["s01_storage_full"] = round(s01_t0 + 2.2, 3)
t = add("A01", round(s01_t0 + 2.9, 3))
t = add("N01", round(t + 0.85, 3))
t = add("N02", round(t + 0.95, 3))
t = add("N03", round(t + 0.90, 3))
events["s01_dad_contact"] = round(t - 2.0, 3)
s01_t1 = round(t + 0.85, 3)
shots.append({"id": "S01", "name": "Storage Full", "t0": s01_t0, "t1": s01_t1})
cur = s01_t1

# SCENE 2 — DELETING EVERYTHING EXCEPT DAD (Game -> Screenshots -> Videos -> Chats)
s02_t0 = cur
events["s02_game"] = round(s02_t0 + 0.3, 3)
events["s02_screens"] = round(s02_t0 + 1.9, 3)
events["s02_videos"] = round(s02_t0 + 3.5, 3)
events["s02_chats"] = round(s02_t0 + 5.0, 3)
s02_t1 = round(s02_t0 + 6.4, 3)
shots.append({"id": "S02", "name": "Deleting Routine", "t0": s02_t0, "t1": s02_t1})
cur = s02_t1

# SCENE 3 — HIS FATHER'S PHOTOGRAPHS
s03_t0 = cur
t = add("N04", round(s03_t0 + 0.7, 3))
t = add("A02", round(t + 0.65, 3))
events["s03_window_breath"] = round(t + 1.4, 3)
s03_t1 = round(t + 2.6, 3)
shots.append({"id": "S03", "name": "Father Photos", "t0": s03_t0, "t1": s03_t1})
cur = s03_t1

# SCENE 4 — THE CONTACT CALLED DAD
s04_t0 = cur
t = add("N05", round(s04_t0 + 0.6, 3))
t = add("A03", round(t + 0.75, 3))
events["s04_play_click"] = round(t + 0.55, 3)
s04_t1 = round(t + 0.90, 3)
shots.append({"id": "S04", "name": "Contact Dad", "t0": s04_t0, "t1": s04_t1})
cur = s04_t1

# SCENE 5 — HIS FATHER'S VOICE (Emotional center, NO MUSIC, tear -> "I can't." -> Cancel -> Fade to black)
s05_t0 = cur
t = add("F01", round(s05_t0 + 0.35, 3))
events["s05_voicemail_end"] = t
events["s05_tear_drop"] = round(t + 1.85, 3)
t = add("A04", round(events["s05_tear_drop"] + 1.05, 3))
events["s05_cancel_tap"] = round(t + 0.35, 3)
events["s05_phone_chest"] = round(events["s05_cancel_tap"] + 0.75, 3)
s05_t1 = round(events["s05_phone_chest"] + 2.40, 3)
shots.append({"id": "S05", "name": "Father Voice", "t0": s05_t0, "t1": s05_t1})
cur = s05_t1

# ANIMATED TITLE SEQUENCE (POST-SCENE 5 — Hand-written brush-stroke "DAD'S NUMBER" + "A BIG BROTHER FILM")
title_t0 = cur
title_t1 = round(title_t0 + 5.20, 3)
events["title_start"] = title_t0
events["title_end"] = title_t1
shots.append({"id": "TITLE", "name": "Title Sequence", "t0": title_t0, "t1": title_t1})
cur = title_t1

# SCENE 6 — THE NEXT MORNING
s06_t0 = cur
s06_t1 = round(s06_t0 + 4.4, 3)
shots.append({"id": "S06", "name": "Next Morning", "t0": s06_t0, "t1": s06_t1})
cur = s06_t1

# SCENE 7 — DHAKA IS AWAKE
s07_t0 = cur
s07_t1 = round(s07_t0 + 4.6, 3)
shots.append({"id": "S07", "name": "Dhaka Awake", "t0": s07_t0, "t1": s07_t1})
cur = s07_t1

# SCENE 8 — THE BUS RIDE
s08_t0 = cur
s08_t1 = round(s08_t0 + 4.2, 3)
shots.append({"id": "S08", "name": "Bus Ride", "t0": s08_t0, "t1": s08_t1})
cur = s08_t1

# SCENE 9 — ARIF'S WORKPLACE (Small success -> Almost calls Dad)
s09_t0 = cur
t = add("SUP01", round(s09_t0 + 1.0, 3))
t = add("A05", round(t + 0.35, 3))
events["s09_almost_call"] = round(t + 0.85, 3)
t = add("A06", round(events["s09_almost_call"] + 1.25, 3))
s09_t1 = round(t + 1.35, 3)
shots.append({"id": "S09", "name": "Small Success", "t0": s09_t0, "t1": s09_t1})
cur = s09_t1

# SCENE 10 — ANOTHER DAY, ANOTHER HOPE (Interview)
s10_t0 = cur
events["s10_enter"] = round(s10_t0 + 1.2, 3)
t = add("INT01", round(s10_t0 + 1.6, 3))
t = add("A07", round(t + 0.40, 3))
t = add("INT02", round(t + 0.45, 3))
t = add("A08", round(t + 0.35, 3))
s10_t1 = round(t + 0.90, 3)
shots.append({"id": "S10", "name": "Interview", "t0": s10_t0, "t1": s10_t1})
cur = s10_t1

# SCENE 11 — THE REJECTION
s11_t0 = cur
events["s11_vibrate"] = round(s11_t0 + 0.65, 3)
events["s11_almost_call"] = round(s11_t0 + 2.85, 3)
t = add("A09", round(events["s11_almost_call"] + 1.35, 3))
s11_t1 = round(t + 1.65, 3)
shots.append({"id": "S11", "name": "The Rejection", "t0": s11_t0, "t1": s11_t1})
cur = s11_t1

# SCENE 12 — EID MORNING (Mother's call — 2.0s silence before "Then keep home.")
s12_t0 = cur
events["s12_ring"] = round(s12_t0 + 0.65, 3)
events["s12_answer"] = round(s12_t0 + 1.65, 3)
t = add("M01", round(events["s12_answer"] + 0.35, 3))
t = add("A10", round(t + 0.40, 3))
t = add("M02", round(t + 0.85, 3))
events["s12_open_dad"] = round(t + 0.45, 3)
t = add("A11", round(events["s12_open_dad"] + 0.65, 3))
events["s12_silence_2s"] = t
t = add("M03", round(t + 2.00, 3))  # Exact 2.0s silence before "Then keep home."!
events["s12_warm_note"] = round(t + 0.15, 3)
t = add("A12", round(t + 0.85, 3))
s12_t1 = round(t + 1.30, 3)
shots.append({"id": "S12", "name": "Eid Morning", "t0": s12_t0, "t1": s12_t1})
cur = s12_t1

# SCENE 13 — CHANGING THE NAME ("Dad" -> "Dad — Home" + minimal house icon)
s13_t0 = cur
events["s13_edit_start"] = round(s13_t0 + 1.4, 3)
events["s13_type_home"] = round(s13_t0 + 2.2, 3)
events["s13_house_icon"] = round(s13_t0 + 3.8, 3)
t = add("A13", round(events["s13_house_icon"] + 0.65, 3))
events["s13_save_chime"] = round(t + 0.35, 3)
s13_t1 = round(events["s13_save_chime"] + 1.25, 3)
shots.append({"id": "S13", "name": "Changing Name", "t0": s13_t0, "t1": s13_t1})
cur = s13_t1

# SCENE 14 — FINAL SHOT (Phone beside pillow, rack focus, N06 + 1s pause + N07, peaceful hold, slow fade to black)
s14_t0 = cur
events["s14_pillow_set"] = round(s14_t0 + 1.2, 3)
events["s14_rack_focus"] = round(s14_t0 + 2.4, 3)
t = add("N06", round(s14_t0 + 3.0, 3))
t = add("N07", round(t + 1.05, 3))
events["s14_fade_out"] = round(t + 2.4, 3)
s14_t1 = round(events["s14_fade_out"] + 2.0, 3)
shots.append({"id": "S14", "name": "Final Shot", "t0": s14_t0, "t1": s14_t1})
DUR = s14_t1

# Assemble speaker stems & word-synced kinetic caption chunks (1-to-1 aligned to Whisper ASR!)
import difflib
import re

N = round(DUR * SR)
speakers = ["narrator", "arif", "father", "mother", "supervisor", "interviewer"]
stems = {sp: np.zeros(N, dtype=np.float64) for sp in speakers}
line_meta = {ln["id"]: ln for ln in lines}
captions = []
words_out = {}

# Hero emphasis words per line (for gold #FFC400 kinetic highlight)
EMP_WORDS = {
    "A01": {"seriously?"},
    "N01": {"twenty-four.", "dhaka,", "own."},
    "N02": {"two", "mother", "eaten,"},
    "N03": {"phone,", "photographs,", "voice,", "contact", "delete."},
    "N04": {"everything.", "twice"},
    "A02": {"baba..."},
    "N05": {"two", "one", "remained."},
    "A03": {"one"},
    "F01": {"dad.", "free."},
    "A04": {"can't."},
    "SUP01": {"good"},
    "A05": {"thank"},
    "A06": {"liked"},
    "INT01": {"recent"},
    "A07": {"projects", "learned"},
    "INT02": {"touch."},
    "A08": {"time."},
    "A09": {"advice."},
    "M01": {"mubarak,", "eaten"},
    "A10": {"mubarak,", "while."},
    "M02": {"number?"},
    "A11": {"home", "one"},
    "M03": {"home."},
    "A12": {"ma."},
    "A13": {"home."},
    "N06": {"not", "someone."},
    "N07": {"love", "address."},
}


def clean_tok(w):
    return re.sub(r"[^a-z0-9]", "", w.lower())


def align_script_words(script_text, asr_words, t_start, line_dur):
    """Map every verbatim script word 1-to-1 to exact Whisper ASR timestamps."""
    s_toks = script_text.strip().split()
    n_s = len(s_toks)
    if not asr_words:
        step = max(0.15, (line_dur - 0.25) / max(1, n_s))
        return [{"w": w, "t0": round(t_start + i * step, 3), "t1": round(t_start + (i + 1) * step, 3)} for i, w in enumerate(s_toks)]

    a_clean = [clean_tok(x["w"]) for x in asr_words]
    s_clean = [clean_tok(w) for w in s_toks]
    sm = difflib.SequenceMatcher(None, s_clean, a_clean)
    mapped = [None] * n_s
    for tag, i1, i2, j1, j2 in sm.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                mapped[i1 + k] = (asr_words[j1 + k]["t0"], asr_words[j1 + k]["t1"])
        elif tag == "replace":
            span_t0 = asr_words[j1]["t0"]
            span_t1 = asr_words[j2 - 1]["t1"]
            cnt = max(1, i2 - i1)
            for k in range(cnt):
                u0 = k / cnt
                u1 = (k + 1) / cnt
                mapped[i1 + k] = (span_t0 + (span_t1 - span_t0) * u0, span_t0 + (span_t1 - span_t0) * u1)

    # Fill any unmatched script words by linear interpolation between nearest matched anchors
    first_t = asr_words[0]["t0"]
    last_t = asr_words[-1]["t1"]
    for i in range(n_s):
        if mapped[i] is not None:
            continue
        prev_i = next((p for p in range(i - 1, -1, -1) if mapped[p] is not None), None)
        next_i = next((q for q in range(i + 1, n_s) if mapped[q] is not None), None)
        t_a = mapped[prev_i][1] if prev_i is not None else first_t
        t_b = mapped[next_i][0] if next_i is not None else last_t
        span = (next_i if next_i is not None else n_s) - (prev_i if prev_i is not None else -1)
        pos = i - (prev_i if prev_i is not None else -1)
        w_t0 = t_a + (t_b - t_a) * ((pos - 1) / max(1, span - 1))
        w_t1 = t_a + (t_b - t_a) * (pos / max(1, span - 1))
        mapped[i] = (w_t0, max(w_t0 + 0.08, w_t1))

    out = []
    for i, w in enumerate(s_toks):
        t0_rel, t1_rel = mapped[i]
        out.append({"w": w, "t0": round(t_start + t0_rel, 3), "t1": round(t_start + max(t0_rel + 0.08, t1_rel), 3)})
    return out


def chunk_words(word_list, max_words=6):
    """Break long lines into natural 3-6 word readable phrases at punctuation or pauses."""
    chunks = []
    cur_c = []
    for i, wd in enumerate(word_list):
        cur_c.append(wd)
        ends_sent = wd["w"].endswith((".", "?", "!", "..."))
        ends_clause = wd["w"].endswith(",") and len(cur_c) >= 3
        long_pause = (i + 1 < len(word_list)) and (word_list[i + 1]["t0"] - wd["t1"] > 0.35) and len(cur_c) >= 2
        if ends_sent or ends_clause or long_pause or len(cur_c) >= max_words:
            chunks.append(cur_c)
            cur_c = []
    if cur_c:
        # Merge tiny 1-word orphan into previous chunk if previous has <= 5 words
        if len(cur_c) == 1 and chunks and len(chunks[-1]) <= 5:
            chunks[-1].extend(cur_c)
        else:
            chunks.append(cur_c)
    return chunks


for lid, p_info in placed.items():
    ln = line_meta[lid]
    spk = ln["speaker"]
    y, _ = sf.read(str(SEL / f"{lid}.wav"), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)
    s0 = round(p_info["t0"] * SR)
    n = min(len(y), N - s0)
    if n > 0:
        stems[spk][s0 : s0 + n] += y[:n]

    raw_asr = asr.get(selected[lid]["stem"], {}).get("words", [])
    # Special guard: on single-word whispers A02/A13 where Whisper hallucinated trailing words, keep only the first word's timestamp
    if lid in ("A02", "A13") and raw_asr:
        raw_asr = raw_asr[:1]
    aligned = align_script_words(ln["tts"], raw_asr, p_info["t0"], p_info["dur"])
    emps = EMP_WORDS.get(lid, set())
    for w in aligned:
        w["emp"] = w["w"].lower() in emps
    words_out[lid] = aligned

    chunks = chunk_words(aligned, max_words=6)
    for ci, ch in enumerate(chunks):
        c_t0 = ch[0]["t0"]
        if ci + 1 < len(chunks):
            c_t1 = min(chunks[ci + 1][0]["t0"] - 0.04, ch[-1]["t1"] + 0.25)
        else:
            c_t1 = round(min(DUR - 0.10, max(ch[-1]["t1"] + 0.32, p_info["t1"])), 3)
        captions.append({
            "id": f"{lid}_{ci}",
            "line_id": lid,
            "speaker": spk,
            "t0": round(c_t0, 3),
            "t1": round(max(c_t0 + 0.35, c_t1), 3),
            "text": " ".join(x["w"] for x in ch),
            "words": ch,
        })

for sp, buf in stems.items():
    sf.write(str(ROOT / "voice" / f"{sp}.wav"), buf, SR, subtype="PCM_24")


def rms30(buf):
    frames = round(DUR * FPS)
    hop = SR // FPS
    return [round(min(1.0, float(np.sqrt(np.mean(buf[f * hop : (f + 1) * hop] ** 2))) * 5.0), 3) for f in range(frames)]


timeline = {
    "slug": "986_22-dec-26_dads_number",
    "title": "Dad's Number",
    "dur": DUR,
    "fps": FPS,
    "shots": shots,
    "events": events,
    "lines": placed,
    "words": words_out,
    "captions": captions,
    "rms_arif": rms30(stems["arif"]),
    "rms_father": rms30(stems["father"]),
}
(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")


def fmt_srt(t):
    h, m, s = int(t // 3600), int((t % 3600) // 60), int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt_blocks = []
for i, c in enumerate(captions, 1):
    clean = c["text"].replace("*", "")
    pre = "[Voicemail — Dad] " if c["speaker"] == "father" else ("[Phone — Ma] " if c["speaker"] == "mother" else "")
    srt_blocks.append(f"{i}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'])}\n{pre}{clean}\n")
(OUT_DIR / "Dads_Number.srt").write_text("\n".join(srt_blocks), encoding="utf-8")

print(f"\nFLOW-DRIVEN RUNTIME: {DUR:.2f}s ({round(DUR * FPS)} frames @ {FPS} fps)")
for s in shots:
    print(f"  {s['id']:5s} ({s['name']:18s}): {s['t0']:6.2f} -> {s['t1']:6.2f}s ({s['t1']-s['t0']:.2f}s)")
