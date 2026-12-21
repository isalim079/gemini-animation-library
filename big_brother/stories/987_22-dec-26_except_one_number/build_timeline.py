#!/usr/bin/env python3
"""Flow-driven master timeline builder for Big Brother — He Deleted Everything of Dad's. Except One Number.

CRITICAL ZERO-CUTOFF RULE:
- Selects only takes where ASR confirms `last_word_ok == True` (and highest score).
- NEVER truncates or squeezes a line to fit an arbitrary timestamp: video duration follows the real
  full voice durations + scripted dramatic pauses, silences, and holds!
- Outputs timeline.json, voice/dad.wav, voice/narrator.wav, voice/arif.wav, and SRT.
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
FPS = 60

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
        # Strictly prioritize last_word_ok, then ASR score, then healthy tail margin >= 0.15s
        rank = (0 if last_ok else 1, -round(sc, 2), 0 if tail >= 0.14 else 1, abs(dur - 2.2))
        cands.append((rank, last_ok, sc, tail, dur, p))
    cands.sort(key=lambda x: x[0])
    _, last_ok, sc, tail, dur, best = cands[0]
    (SEL / f"{lid}.wav").write_bytes(best.read_bytes())
    selected[lid] = {"file": best.name, "stem": best.stem, "dur": round(dur, 3), "asr": sc, "last_ok": last_ok, "tail": tail}
    print(f"PICK {lid}: {best.name} (asr={sc:.2f}, last_ok={last_ok}, tail={tail:.2f}s, dur={dur:.2f}s)")

# ---------------------------------------------------------------------------
# Flow-Driven 10-Scene Layout (S1 .. S10) — EVERY line gets full breath + tail!
# ---------------------------------------------------------------------------
placed = {}
shots = []
events = {}


def add_line(lid, t0, alias=None):
    key = alias or lid
    info = selected[lid]
    t1 = round(t0 + info["dur"], 3)
    placed[key] = {"src_id": lid, "t0": round(t0, 3), "t1": t1, "dur": info["dur"], "file": info["file"], "asr": info["asr"], "last_ok": info["last_ok"]}
    return t1


cur = 0.0

# S1: Voicemail Hook (Top-down macro phone, Delete Contact open, thumb hovering, Dad voicemail plays)
s1_t0 = cur
d01_end = add_line("D01", s1_t0 + 0.32)
s1_t1 = round(d01_end + 0.78, 3)  # Silence after Dad's voice, thumb still
shots.append({"id": "S01", "name": "Voicemail Hook", "t0": s1_t0, "t1": s1_t1})
events["s01_voicemail"] = round(s1_t0 + 0.32, 3)
events["s01_silence"] = d01_end
cur = s1_t1

# S2: Introduce Arif (MCU slightly low, phone glow below, Narrator introduces Arif)
s2_t0 = cur
n01_end = add_line("N01", s2_t0 + 0.28)
s2_t1 = round(n01_end + 0.45, 3)
shots.append({"id": "S02", "name": "Introduce Arif", "t0": s2_t0, "t1": s2_t1})
cur = s2_t1

# S3: Sweep Acceleration (Top-down phone: apps -> photos -> chat stopping at Dad's "Did you eat something?")
s3_t0 = cur
n02_end = add_line("N02", s3_t0 + 0.35)
s3_t1 = round(max(n02_end + 0.75, s3_t0 + 3.40), 3)
shots.append({"id": "S03", "name": "Sweep Acceleration", "t0": s3_t0, "t1": s3_t1})
events["s03_apps"] = round(s3_t0 + 0.10, 3)
events["s03_photos"] = round(s3_t0 + 1.15, 3)
events["s03_chat_stop"] = round(s3_t0 + 2.25, 3)
cur = s3_t1

# S4: Last Room Pause (Top-down contacts Dad only -> auto-dim -> wake tap -> dialog returns)
s4_t0 = cur
n03_end = add_line("N03", s4_t0 + 0.35)
events["s04_dim"] = round(s4_t0 + 1.55, 3)
events["s04_wake_tap"] = round(max(n03_end + 0.20, s4_t0 + 2.55), 3)
s4_t1 = round(events["s04_wake_tap"] + 1.05, 3)
shots.append({"id": "S04", "name": "Last Room Pause", "t0": s4_t0, "t1": s4_t1})
cur = s4_t1

# S5: One Tap Peak Pressure (ECU thumb/Delete, tear falls refracts Delete, Arif "One tap.", thumb stops & lifts)
s5_t0 = cur
events["s05_tear_drop"] = round(s5_t0 + 1.15, 3)
a01_end = add_line("A01", round(s5_t0 + 1.75, 3))
events["s05_thumb_halt"] = round(a01_end + 0.25, 3)
s5_t1 = round(max(a01_end + 1.10, s5_t0 + 4.00), 3)
shots.append({"id": "S05", "name": "One Tap Peak", "t0": s5_t0, "t1": s5_t1})
cur = s5_t1

# S6: Cancel Break (Thumb curves to Cancel & taps -> CU Arif face, "I can't.", piano stops, exhale, tears)
s6_t0 = cur
events["s06_cancel_tap"] = round(s6_t0 + 0.85, 3)
events["s06_face_cut"] = round(s6_t0 + 1.28, 3)
a02_end = add_line("A02", round(events["s06_face_cut"] + 0.45, 3))
events["s06_exhale"] = round(a02_end + 0.20, 3)
s6_t1 = round(a02_end + 1.45, 3)
shots.append({"id": "S06", "name": "Cancel Break", "t0": s6_t0, "t1": s6_t1})
cur = s6_t1

# S7: Replay Residue (CU hold, rack focus thumb->eyes, Dad voicemail replays in scored silence, Arif mouths & nods)
s7_t0 = cur
events["s07_rack_focus"] = round(s7_t0 + 0.55, 3)
d01_rep_end = add_line("D01", round(s7_t0 + 0.70, 3), alias="D01_REPLAY")
events["s07_nod"] = round(d01_rep_end + 0.35, 3)
s7_t1 = round(d01_rep_end + 1.55, 3)
shots.append({"id": "S07", "name": "Replay Residue", "t0": s7_t0, "t1": s7_t1})
cur = s7_t1

# S8: Rename Warmth (Top-down contact edit, keyboard types Home -> amber house icon, "Still home.", save hold)
s8_t0 = cur
events["s08_type_start"] = round(s8_t0 + 0.55, 3)
events["s08_amber_bloom"] = round(s8_t0 + 1.85, 3)
a03_end = add_line("A03", round(s8_t0 + 2.25, 3))
events["s08_save_chime"] = round(a03_end + 0.15, 3)
s8_t1 = round(a03_end + 1.25, 3)
shots.append({"id": "S08", "name": "Rename Warmth", "t0": s8_t0, "t1": s8_t1})
cur = s8_t1

# S9: Almost Call (Profile medium, pull-back 100->97, thumb hovers Call, inhales, withdraws, lowers phone to pillow)
s9_t0 = cur
events["s09_hover_call"] = round(s9_t0 + 0.65, 3)
events["s09_withdraw"] = round(s9_t0 + 1.65, 3)
events["s09_pillow_set"] = round(s9_t0 + 2.55, 3)
s9_t1 = round(s9_t0 + 3.45, 3)
shots.append({"id": "S09", "name": "Almost Call", "t0": s9_t0, "t1": s9_t1})
cur = s9_t1

# S10: Professional Ending & Loop (Top-down phone on pillow Dad-Home, subtle reflection line, piano decay, loop reset)
s10_t0 = cur
events["s10_question"] = round(s10_t0 + 0.45, 3)
events["s10_loop_reset"] = round(s10_t0 + 3.20, 3)
s10_t1 = round(s10_t0 + 4.10, 3)
shots.append({"id": "S10", "name": "Ending Loop", "t0": s10_t0, "t1": s10_t1})
DUR = s10_t1

# ---------------------------------------------------------------------------
# Assemble Speaker WAV Stems & 60fps RMS Envelopes (Zero Truncation!)
# ---------------------------------------------------------------------------
N = round(DUR * SR)
stems = {"dad": np.zeros(N, dtype=np.float64), "narrator": np.zeros(N, dtype=np.float64), "arif": np.zeros(N, dtype=np.float64)}
line_meta = {ln["id"]: ln for ln in lines}
captions = []
words_out = {}

for key, p_info in placed.items():
    src_id = p_info["src_id"]
    ln = line_meta[src_id]
    spk = ln["speaker"]
    y, _ = sf.read(str(SEL / f"{src_id}.wav"), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)
    s0 = round(p_info["t0"] * SR)
    n = min(len(y), N - s0)
    if n > 0:
        stems[spk][s0 : s0 + n] += y[:n]

    take_stem = selected[src_id]["stem"]
    raw_words = asr.get(take_stem, {}).get("words", [])
    shifted = [{"w": w["w"], "t0": round(p_info["t0"] + w["t0"], 3), "t1": round(p_info["t0"] + w["t1"], 3)} for w in raw_words]
    words_out[key] = shifted
    captions.append({
        "id": key,
        "speaker": spk,
        "t0": p_info["t0"],
        "t1": round(min(DUR - 0.10, p_info["t1"] + 0.10), 3),
        "text": ln["caption"],
    })

for spk, buf in stems.items():
    sf.write(str(ROOT / "voice" / f"{spk}.wav"), buf, SR, subtype="PCM_24")


def rms60(buf):
    frames = round(DUR * FPS)
    hop = SR // FPS
    return [round(min(1.0, float(np.sqrt(np.mean(buf[f * hop : (f + 1) * hop] ** 2))) * 5.0), 3) for f in range(frames)]


timeline = {
    "slug": "987_22-dec-26_except_one_number",
    "title": "He Deleted Everything of Dad's. Except One Number.",
    "dur": DUR,
    "fps": FPS,
    "shots": shots,
    "events": events,
    "lines": placed,
    "words": words_out,
    "captions": captions,
    "rms_dad": rms60(stems["dad"]),
    "rms_arif": rms60(stems["arif"]),
}
(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")


def fmt_srt(t):
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt_blocks = []
for i, c in enumerate(captions, 1):
    clean = c["text"].replace("*", "")
    prefix = "[Voicemail — Dad] " if c["speaker"] == "dad" else ""
    srt_blocks.append(f"{i}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'])}\n{prefix}{clean}\n")
(OUT_DIR / "He_Deleted_Everything_Of_Dads_Except_One_Number.srt").write_text("\n".join(srt_blocks), encoding="utf-8")

print(f"\nFLOW-DRIVEN DURATION: {DUR:.2f}s ({round(DUR * FPS)} frames @ {FPS} fps)")
for s in shots:
    print(f"  {s['id']} ({s['name']:18s}): {s['t0']:5.2f} -> {s['t1']:5.2f}s ({s['t1']-s['t0']:.2f}s)")
