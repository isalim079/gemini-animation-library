#!/usr/bin/env python3
"""Build timeline.json, voice/zico.wav, voice/leo.wav, and out/Five_Brain_Tests_You_Can_Do_Right_Now.srt
from ASR-verified Qwen3-TTS takes. Single source of truth for film.js & audio/build_audio.py.
Duration flows naturally (~6-7 min) with real, honest play-along test pauses.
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
FPS = 30

lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
asr = json.loads((TAKES / "asr.json").read_text(encoding="utf-8")) if (TAKES / "asr.json").exists() else {}

selected = {}
for ln in lines:
    lid = ln["id"]
    slot = float(ln.get("slot_dur", 2.5))
    cands = []
    for p in sorted(TAKES.glob(f"{lid}_*.wav")):
        info = asr.get(p.stem, {})
        sc = float(info.get("score", 0.5))
        dur = sf.info(str(p)).duration
        rank = (0 if sc >= 0.85 else 1, -round(sc, 2), abs(dur - slot))
        cands.append((rank, sc, dur, p))
    cands.sort(key=lambda x: x[0])
    _, sc, dur, best = cands[0]
    (SEL / f"{lid}.wav").write_bytes(best.read_bytes())
    selected[lid] = (best, sc, dur)

placed = {}
def place(lid, t0):
    best, sc, dur = selected[lid]
    placed[lid] = {"t0": round(t0, 3), "t1": round(t0 + dur, 3), "dur": round(dur, 3), "file": best.name, "asr": sc}
    return round(t0 + dur, 3)

ev = {}
scenes = {}

# =====================================================================
# S01 — Paris failure frame 0
# =====================================================================
ev["s01_start"] = 0.00
t = place("L01", 0.35)                   # LEO: Read it. Fast.
ev["s01_read_pause"] = round(t + 0.15, 3)
t = place("L02", ev["s01_read_pause"] + 3.20)  # Viewer gets 3.2s to read! ZICO: Paris in the spring.
t = place("L03", t + 0.45)               # LEO: Again. Slow.
ev["s01_reveal_the"] = round(t + 1.60, 3) # 1.6s scan -> highlight second THE
t = place("L04", ev["s01_reveal_the"] + 0.35)  # ZICO: Paris in the... the spring?
t = place("L05", t + 0.40)               # LEO: Your brain skipped... Zero out of five.
ev["s01_score_bug"] = round(placed["L05"]["t0"] + 1.4, 3)
ev["s01_end"] = round(t + 1.20, 3)
scenes["S01"] = {"t0": ev["s01_start"], "t1": ev["s01_end"], "swap": 0.00, "title": "Paris in the / the Spring"}

# =====================================================================
# S02 — Hoodie bet + sixth started
# =====================================================================
ev["s02_start"] = ev["s01_end"]
t = place("L06", ev["s02_start"] + 0.50) # LEO: Five tests. Fail three, hoodie is mine.
t = place("L07", t + 0.45)               # ZICO: And if I win?
ev["s02_sixth_dip"] = round(t + 0.55, 3)
t = place("L08", ev["s02_sixth_dip"] + 0.15) # LEO: You won't. The sixth test already started.
t = place("L09", t + 0.45)               # ZICO: Wait, what sixth test?
t = place("L10", t + 0.45)               # LEO: Keep your eyes open. Play along...
ev["s02_end"] = round(t + 1.30, 3)
scenes["S02"] = {"t0": ev["s02_start"], "t1": ev["s02_end"], "swap": 0.00, "title": "The Hoodie Bet"}

# =====================================================================
# S03 — Test 1: False memory word list (DRM)
# =====================================================================
ev["s03_start"] = ev["s02_end"]
t = place("L11", ev["s03_start"] + 0.55) # LEO: Test one. Remember every word on this board.
ev["s03_words_start"] = round(t + 0.70, 3)
# 12 words shown sequentially, 1.85 s each = 22.2 s
word_step = 1.85
ev["s03_word_step"] = word_step
ev["s03_words_end"] = round(ev["s03_words_start"] + 12 * word_step, 3)
# Zico mutters during words 3..5
place("L12", round(ev["s03_words_start"] + 3.2 * word_step, 3))
# Distraction joke
ev["s03_distract"] = round(ev["s03_words_end"] + 0.70, 3)
t = place("L13", ev["s03_distract"])     # LEO: Quick question. What did you eat for breakfast?
t = place("L14", t + 0.45)               # ZICO: Uh, toast? Why does that matter?
# Question + 4.0 s viewer pause
ev["s03_question"] = round(t + 0.65, 3)
t = place("L15", ev["s03_question"])     # LEO: Now answer fast. Was SLEEP on the list?
ev["s03_viewer_pause"] = round(t + 0.15, 3)
t = place("L16", ev["s03_viewer_pause"] + 4.00) # ZICO: Yes! One hundred percent!
ev["s03_silence"] = round(t + 0.15, 3)
ev["s03_reveal"] = round(ev["s03_silence"] + 0.65, 3) # 0.65s designed silence
t = place("L17", ev["s03_reveal"])       # LEO: No. Your brain added it. Look at the whole list.
t = place("L18", t + 0.50)               # ZICO: Wait... it's not even there!
t = place("L19", t + 0.50)               # LEO: Many people remember a missing word...
ev["s03_end"] = round(t + 1.50, 3)
scenes["S03"] = {"t0": ev["s03_start"], "t1": ev["s03_end"], "swap": 0.08, "title": "Test 1: False Memory"}

# =====================================================================
# S04 — Test 2: Troxler fading
# =====================================================================
ev["s04_start"] = ev["s03_end"]
t = place("L20", ev["s04_start"] + 0.55) # LEO: Test two. Stare at the black cross...
ev["s04_stare_start"] = round(t + 0.75, 3)
# 16.0 s locked Troxler stare (real sensory adaptation takes 10-15 s!)
ev["s04_stare_end"] = round(ev["s04_stare_start"] + 16.0, 3)
t21 = place("L21", round(ev["s04_stare_start"] + 7.5, 3))  # ZICO [whisper]: Whoa... they are disappearing.
place("L22", round(max(t21 + 1.0, ev["s04_stare_start"] + 11.2), 3)) # LEO: Keep looking. Don't blink yet.
ev["s04_panic"] = round(ev["s04_stare_end"] + 0.25, 3)
t = place("L23", ev["s04_panic"])        # ZICO: Wait, they're gone! Am I broken?
t = place("L24", t + 0.45)               # LEO: No. Your brain deletes boring things...
ev["s04_blink_return"] = round(t + 0.30, 3)
ev["s04_end"] = round(ev["s04_blink_return"] + 2.40, 3)
scenes["S04"] = {"t0": ev["s04_start"], "t1": ev["s04_end"], "swap": 0.28, "title": "Test 2: Troxler Fading"}

# =====================================================================
# S05 — Test 3: Beep speech (Phonemic Restoration)
# =====================================================================
ev["s05_start"] = ev["s04_end"]
t = place("L25", ev["s05_start"] + 0.55) # LEO: Test three. I'll cover my mouth...
ev["s05_beep_play1"] = round(t + 0.90, 3)
t = place("L26", ev["s05_beep_play1"])   # LEO: Look at that big yellow [BEEP]nana.
# Find word timestamp of "banana" inside L26 so build_audio.py overwrites the exact "ba" phoneme!
l26_stem = Path(placed["L26"]["file"]).stem
l26_words = asr.get(l26_stem, {}).get("words", [])
banana_t0 = placed["L26"]["dur"] * 0.65
for w in l26_words:
    if "ban" in w["w"].lower() or "nana" in w["w"].lower():
        banana_t0 = w["t0"]
        break
ev["s05_beep_offset_in_l26"] = round(banana_t0, 3)
ev["s05_beep_abs1"] = round(ev["s05_beep_play1"] + banana_t0, 3)
ev["s05_viewer_pause"] = round(t + 0.40, 3) # 3.5 s viewer pause: WHAT SOUND DID YOU HEAR?
t = place("L27", ev["s05_viewer_pause"] + 3.50) # ZICO: You said ba! Banana!
ev["s05_reveal"] = round(t + 0.55, 3)
t = place("L28", ev["s05_reveal"])       # LEO: I said nothing there. Listen to the beep by itself.
ev["s05_iso_beep1"] = round(t + 0.65, 3) # Isolated pure 1 kHz beep #1
ev["s05_iso_beep2"] = round(ev["s05_iso_beep1"] + 1.05, 3) # Isolated pure 1 kHz beep #2
t = place("L29", ev["s05_iso_beep2"] + 0.95) # ZICO: No way! I literally heard the B sound!
t = place("L30", t + 0.45)               # LEO: Your brain filled the missing sound...
ev["s05_end"] = round(t + 1.50, 3)
scenes["S05"] = {"t0": ev["s05_start"], "t1": ev["s05_end"], "swap": 0.52, "title": "Test 3: Beep Speech"}

# =====================================================================
# S06 — Test 4: Spiral aftereffect (Motion Aftereffect)
# =====================================================================
ev["s06_start"] = ev["s05_end"]
t = place("L31", ev["s06_start"] + 0.55) # LEO: Test four. Quick heads up: look away if dizzy...
t = place("L32", t + 0.45)               # LEO: Look right at the center. Then look at me.
ev["s06_spiral_start"] = round(t + 0.60, 3)
# 16.0 s smooth slow spiral stare; L33 countdown ends right at spiral_end!
ev["s06_spiral_end"] = round(ev["s06_spiral_start"] + 16.0, 3)
l33_dur = selected["L33"][2]
place("L33", round(ev["s06_spiral_end"] - l33_dur, 3)) # LEO: Keep staring... 3, 2, 1... look at my face now!
ev["s06_face_cut"] = ev["s06_spiral_end"]
# 5.5 s locked static CU of Leo's face so viewer experiences the real aftereffect!
t = place("L34", round(ev["s06_face_cut"] + 2.40, 3))  # ZICO: Whoa! Your face is melting!
t = place("L35", round(max(t + 0.65, ev["s06_face_cut"] + 5.50), 3)) # LEO: I'm not moving...
ev["s06_end"] = round(t + 1.50, 3)
scenes["S06"] = {"t0": ev["s06_start"], "t1": ev["s06_end"], "swap": 0.78, "title": "Test 4: Spiral Aftereffect"}

# =====================================================================
# S07 — Test 5: Final combined challenge (Stroop Color-Word)
# =====================================================================
ev["s07_start"] = ev["s06_end"]
t = place("L36", ev["s07_start"] + 0.55) # LEO: Final test. Say the ink color, not the word...
t = place("L37", t + 0.40)               # ZICO: I can do this.
ev["s07_stroop_start"] = round(t + 0.75, 3)
# 4 rapid warmup Stroop cards, 3.0 s each = 12.0 s
ev["s07_card_dur"] = 3.0
ev["s07_final_setup"] = round(ev["s07_stroop_start"] + 4 * 3.0, 3)
t = place("L38", ev["s07_final_setup"] + 0.35) # LEO: Last chance.
ev["s07_final_card"] = round(t + 0.45, 3) # Card #5: RED printed in BLUE ink (3.2 s tension)
t = place("L39", ev["s07_final_card"] + 3.20)  # ZICO: Blue!
ev["s07_silence"] = round(t + 0.12, 3)
ev["s07_verdict"] = round(ev["s07_silence"] + 0.90, 3) # 0.90s designed silence!
t = place("L40", ev["s07_verdict"])      # LEO: ...Correct.
t = place("L41", t + 0.40)               # ZICO: Yes! Hoodie stays!
ev["s07_end"] = round(t + 1.60, 3)
scenes["S07"] = {"t0": ev["s07_start"], "t1": ev["s07_end"], "swap": 1.00, "title": "Test 5: Final Challenge"}

# =====================================================================
# S08 — Hidden sixth reveal rewind (Change Blindness)
# =====================================================================
ev["s08_start"] = ev["s07_end"]
ev["s08_sixth_drop"] = round(ev["s08_start"] + 0.70, 3)
t = place("L42", ev["s08_sixth_drop"])   # LEO: Sixth test. Look at us.
ev["s08_look_down"] = round(t + 0.85, 3)
t = place("L43", ev["s08_look_down"])    # ZICO: Wait... my hoodie is red?!
ev["s08_rewind_start"] = round(t + 0.70, 3)
ev["s08_rewind_end"] = round(ev["s08_rewind_start"] + 11.50, 3) # 11.5s rewind montage showing S02->S04->S05->S06->S07
t = place("L44", ev["s08_rewind_end"] + 0.35) # LEO: You watched the tests. You missed us...
ev["s08_end"] = round(t + 1.50, 3)
scenes["S08"] = {"t0": ev["s08_start"], "t1": ev["s08_end"], "swap": 1.00, "title": "The Hidden 6th Test"}

# =====================================================================
# S09 — Score share + rematch ending
# =====================================================================
ev["s09_start"] = ev["s08_end"]
t = place("L45", ev["s09_start"] + 0.60) # LEO: What's your score out of five? And did you spot test six?
t = place("L46", t + 0.55)               # ZICO: Send this to someone who never misses anything.
ev["s09_gorilla_start"] = round(t + 0.30, 3)
t = place("L47", t + 0.55)               # LEO: Rematch next. Next time, I test your memory.
t = place("L48", t + 0.50)               # ZICO: Subscribe if you dare!
ev["fable_knock"] = round(t + 0.45, 3)
DUR = round(ev["fable_knock"] + 2.20, 2)
ev["s09_end"] = DUR
scenes["S09"] = {"t0": ev["s09_start"], "t1": ev["s09_end"], "swap": 1.00, "title": "Your Score & Rematch"}

# =====================================================================
# Build voice stems (zico.wav, leo.wav), 30fps RMS lip-sync, captions, SRT
# =====================================================================
N = round(DUR * SR)
zico_buf = np.zeros(N, dtype=np.float64)
leo_buf = np.zeros(N, dtype=np.float64)

words_out = {}
captions = []

for idx_ln, ln in enumerate(lines):
    lid = ln["id"]
    p_info = placed[lid]
    t0 = p_info["t0"]
    y, sr = sf.read(str(SEL / f"{lid}.wav"), dtype="float64")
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
    next_t0 = DUR - 0.15
    if idx_ln + 1 < len(lines):
        next_t0 = placed[lines[idx_ln + 1]["id"]]["t0"] - 0.10
    captions.append({
        "id": lid,
        "scene": ln["scene"],
        "speaker": ln["speaker"],
        "t0": p_info["t0"],
        "t1": round(min(next_t0, p_info["t1"] + 0.18), 3),
        "text": ln["caption"],
    })

sf.write(str(ROOT / "voice" / "zico.wav"), zico_buf, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice" / "leo.wav"), leo_buf, SR, subtype="PCM_24")

def rms_fps(buf):
    frames = round(DUR * FPS)
    hop = SR // FPS
    vals = []
    for f in range(frames):
        seg = buf[f * hop : (f + 1) * hop]
        r = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        vals.append(round(min(1.0, r * 4.5), 3))
    return vals

timeline = {
    "slug": "984_23-dec-26_five_brain_tests",
    "title": "5 Brain Tests You Can Do Right Now (Don't Lose the Hoodie)",
    "duration": DUR,
    "fps": FPS,
    "scenes": scenes,
    "events": ev,
    "lines": placed,
    "words": words_out,
    "captions": captions,
    "rms_zico": rms_fps(zico_buf),
    "rms_leo": rms_fps(leo_buf),
}

(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=2), encoding="utf-8")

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
(OUT_DIR / "Five_Brain_Tests_You_Can_Do_Right_Now.srt").write_text("\n".join(srt_lines), encoding="utf-8")

print(f"TIMELINE BUILT: DUR={DUR:.2f}s ({DUR/60:.2f} min), {len(placed)} lines, {len(scenes)} scenes")
for sk, sv in scenes.items():
    print(f"  {sk}: {sv['t0']:6.2f}s .. {sv['t1']:6.2f}s ({sv['t1']-sv['t0']:5.2f}s) swap={sv['swap']:.2f} | {sv['title']}")
