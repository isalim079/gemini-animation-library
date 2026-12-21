#!/usr/bin/env python3
"""Build timeline.json, voice/zico.wav, voice/leo.wav, and out/Count_The_Fs_In_5_Seconds.srt
from the best ASR-verified Qwen3-TTS takes. Single source of truth for film.js & audio/build_audio.py.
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

SR = 48000
FPS = 60
DUR = 20.5

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
asr = json.loads((TAKES / "asr.json").read_text(encoding="utf-8")) if (TAKES / "asr.json").exists() else {}
manifest = json.loads((TAKES / "manifest.json").read_text(encoding="utf-8")) if (TAKES / "manifest.json").exists() else {}

# Select highest-ASR take (tie-break by closest duration to slot)
selected_files = {}
for ln in lines:
    lid = ln["id"]
    slot = ln["target_end"] - ln["target_start"]
    cands = []
    for p in sorted(TAKES.glob(f"{lid}_*.wav")):
        info = asr.get(p.stem, {})
        sc = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        overflow = max(0.0, dur - (slot + 0.25))
        # Prioritize ASR >= 0.85, then duration fit
        rank = (0 if sc >= 0.85 else 1, -round(sc, 2), overflow * 3.0 + abs(dur - slot))
        cands.append((rank, sc, dur, p))
    cands.sort(key=lambda x: x[0])
    _, sc, dur, best = cands[0]
    (SEL / f"{lid}.wav").write_bytes(best.read_bytes())
    selected_files[lid] = (best, sc, dur)
    print(f"PICK {lid}: {best.name} (asr={sc:.2f}, dur={dur:.2f}s, slot={slot:.2f}s)")

# Place lines cleanly on the 20.5s timeline without overlaps (duration by flow!)
# Structural anchors:
#   0.00 - 2.50 : Challenge (L01 Leo, Zico reacts, L02 Zico, brief breath; timer NOT started)
#   2.50 - 7.50 : 5-second silent countdown (5 ticks: 2.50, 3.50, 4.50, 5.50, 6.50)
#   7.50        : Buzzer + LOCKED?
#   8.05 - 10.75: Both say Four with clear separation (L03 Zico left, gap, L04 Leo right)
#   10.90, 11.20, 11.50, 11.80 : Plain F reveals 1-4
#   11.95 - 12.90: L05 Zico ("See? Four.")
#   13.05 - 13.65: 0.60s designed silence
#   13.65       : OF #1 THUNK -> 5
#   14.12       : OF #2 POP -> 6
#   14.40 - 15.30: L06 Zico CU ("SIX?!") + reaction breath
#   15.35 - 16.45: L07 Leo CU ("Those don't count.")
#   16.45 - 18.25: Big centered WHY card (1.80s comfortable read)
#   18.25 - 20.50: HOW MANY DID YOU COUNT? + L08 Zico CTA + Fable Knock + seamless loop

placed = {}
def place(lid, t0):
    best, sc, dur = selected_files[lid]
    placed[lid] = {"t0": round(t0, 3), "t1": round(t0 + dur, 3), "dur": round(dur, 3), "file": best.name, "asr": sc}
    return t0 + dur

t_l01_end = place("L01", 0.15)
t_l02_end = place("L02", round(max(t_l01_end + 0.35, 1.28), 3))

countdown_start = round(max(2.50, t_l02_end + 0.28), 3)
buzzer_t = round(countdown_start + 5.00, 3)

t_l03_end = place("L03", round(buzzer_t + 0.55, 3))
# Separate timing between "Four!" and "Four. Easy." (>= 0.45s gap)
t_l04_end = place("L04", round(max(t_l03_end + 0.48, buzzer_t + 1.65), 3))

reveal_start = round(max(t_l04_end + 0.22, buzzer_t + 3.25), 3)
f1_t = round(reveal_start + 0.15, 3)
f2_t = round(f1_t + 0.30, 3)
f3_t = round(f2_t + 0.30, 3)
f4_t = round(f3_t + 0.30, 3)

t_l05_end = place("L05", round(f4_t + 0.15, 3))
silence_start = round(t_l05_end + 0.18, 3)
of1_t = round(silence_start + 0.48, 3)  # 0.48s designed silence -> OF #1 (5)
of2_t = round(of1_t + 0.56, 3)          # 0.56s distinct beat separation -> OF #2 (6)

shock_cut = round(of2_t + 0.31, 3)
t_l06_end = place("L06", shock_cut)
leo_dry_cut = round(t_l06_end + 0.26, 3)
t_l07_end = place("L07", round(leo_dry_cut + 0.05, 3))

explain_start = round(t_l07_end + 0.22, 3)
ask_start = round(explain_start + 1.80, 3)

l08_dur = selected_files["L08"][2]
l08_t0 = round(ask_start + 0.06, 3)
t_l08_end = place("L08", l08_t0)

# Ensure DUR accommodates the full flow cleanly with Fable Knock + loop ease
fable_knock_t = round(t_l08_end + 0.06, 3)
loop_ease_t = round(fable_knock_t + 0.22, 3)
DUR = round(max(20.5, loop_ease_t + 0.35), 2)

# Build zico.wav, leo.wav, and 60fps RMS envelopes for lip-sync
N = round(DUR * SR)
zico_buf = np.zeros(N, dtype=np.float64)
leo_buf = np.zeros(N, dtype=np.float64)

words_out = {}
captions = []

for ln in lines:
    lid = ln["id"]
    p_info = placed[lid]
    t0 = p_info["t0"]
    wav_path = SEL / f"{lid}.wav"
    y, sr = sf.read(str(wav_path), dtype="float64")
    if y.ndim > 1:
        y = y.mean(axis=1)
    s0 = round(t0 * SR)
    n = min(len(y), N - s0)
    if n > 0:
        if ln["speaker"] == "zico":
            zico_buf[s0 : s0 + n] += y[:n]
        else:
            leo_buf[s0 : s0 + n] += y[:n]

    take_stem = Path(p_info["file"]).stem
    raw_words = asr.get(take_stem, {}).get("words", [])
    shifted = [{"w": w["w"], "t0": round(t0 + w["t0"], 3), "t1": round(t0 + w["t1"], 3)} for w in raw_words]
    words_out[lid] = shifted
    # Clamp caption end so it never overlaps the next line's start
    next_t0 = DUR - 0.08
    idx_ln = lines.index(ln)
    if idx_ln + 1 < len(lines):
        next_t0 = placed[lines[idx_ln + 1]["id"]]["t0"] - 0.08
    captions.append({
        "id": lid,
        "speaker": ln["speaker"],
        "t0": p_info["t0"],
        "t1": round(min(next_t0, p_info["t1"] + 0.12), 3),
        "text": ln["caption"],
    })

sf.write(str(ROOT / "voice" / "zico.wav"), zico_buf, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice" / "leo.wav"), leo_buf, SR, subtype="PCM_24")

def rms60(buf):
    frames = round(DUR * FPS)
    hop = SR // FPS
    vals = []
    for f in range(frames):
        seg = buf[f * hop : (f + 1) * hop]
        r = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        vals.append(round(min(1.0, r * 4.5), 3))
    return vals

events = {
    "hook_start": 0.00,
    "countdown_start": countdown_start,
    "tick_5": countdown_start,
    "tick_4": round(countdown_start + 1.0, 3),
    "tick_3": round(countdown_start + 2.0, 3),
    "tick_2": round(countdown_start + 3.0, 3),
    "tick_1": round(countdown_start + 4.0, 3),
    "buzzer": buzzer_t,
    "commit_start": placed["L03"]["t0"],
    "reveal_start": reveal_start,
    "f1": f1_t,
    "f2": f2_t,
    "f3": f3_t,
    "f4": f4_t,
    "silence_start": silence_start,
    "of1_thunk": of1_t,
    "of2_pop": of2_t,
    "shock_cut": shock_cut,
    "leo_dry_cut": leo_dry_cut,
    "explain_start": explain_start,
    "ask_start": ask_start,
    "cta_start": placed["L08"]["t0"],
    "fable_knock": fable_knock_t,
    "loop_ease": loop_ease_t,
}

timeline = {
    "slug": "985_22-dec-26_count_the_fs",
    "title": "Count the F's in 5 Seconds",
    "duration": DUR,
    "fps": FPS,
    "events": events,
    "lines": placed,
    "words": words_out,
    "captions": captions,
    "rms_zico": rms60(zico_buf),
    "rms_leo": rms60(leo_buf),
}

(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")

# Write clean SRT (no tags!)
def fmt_srt(t):
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = int(t % 60)
    ms = int(round((t - int(t)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"

srt_lines = []
for i, c in enumerate(captions, 1):
    clean = c["text"].replace("*", "")
    srt_lines.append(f"{i}\n{fmt_srt(c['t0'])} --> {fmt_srt(c['t1'])}\n{clean}\n")
(OUT_DIR / "Count_The_Fs_In_5_Seconds.srt").write_text("\n".join(srt_lines), encoding="utf-8")

print("EVENTS:", json.dumps(events, indent=2))
print("LINES:", json.dumps({k: (v["t0"], v["t1"]) for k, v in placed.items()}, indent=2))
