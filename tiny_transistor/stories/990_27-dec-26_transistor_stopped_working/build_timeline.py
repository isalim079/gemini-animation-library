#!/usr/bin/env python3
"""Build timeline.json from real generated voice durations + RMS mouth envelopes.

Single source of truth read by both film.js and audio/build_soundtrack.py.
Every scene boundary, dialogue line, visual event, caption, and lip-sync RMS curve
is anchored to the real WAV durations so nothing ever overlaps or drifts.
"""
import json
from pathlib import Path
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent
LINES = json.loads((ROOT / "lines.json").read_text())
VOICE_DIR = ROOT / "voice" / "lines"

# Leading visual beats before the first line of each scene (gives camera/action room to breathe)
SCENE_LEAD = {
    1: 1.60,   # Dive through giant chip into electronic city before narrator starts
    2: 1.80,   # Signal #1 approaches T1 and fails subtly before "Huh?"
    3: 1.80,   # Cut to CPU Control Room, glitching face + SYSTEM ERROR before CPU speaks
    4: 1.20,   # R1 walks into switching station before "What's going on here?"
    5: 1.40,   # Cut to 3D MOSFET cutaway with GATE/SOURCE/DRAIN labels before R1 VO
    6: 0.70,   # R1 points to supply station
    7: 2.80,   # Traveling wave of light restores the entire city before CPU speaks
    8: 1.30,   # T1 stands proudly in front of towering CPU before speaking
}

# Extra dramatic pauses inserted *before* specific lines for visual beats
PRE_PAUSE = {
    "S01_02_T1": 0.90,   # Camera settles on T1 at switching station
    "S02_02_T1": 0.60,   # Signal #2 approaches T1
    "S02_03_T1": 1.10,   # Rear trace flashes red, city lights turn off
    "S03_02_C1": 0.75,   # Cut from CPU room to T1's station; C1 rushes in
    "S04_07_R1": 1.50,   # R1 scans the control trace -> INPUT VOLTAGE: TOO LOW appears
    "S05_02_C1": 1.60,   # Side-by-side OFF vs ON MOSFET demo holds, then cuts back to characters
    "S06_03_R1": 1.40,   # C1 discharges into supply rail, weak signal visibly strengthens
    "S06_05_T1": 0.70,   # Strong signal arrives at T1's gate, eyes widen, body glows gold
    "S08_02_CPU": 0.90,  # Brief comedic silence + cut to giant CPU face
    "S08_03_T1": 1.40,   # Hold on frozen T1, C1 laughing, R1 shaking head
}

RMS_FPS = 12  # matches step12 character animation

def compute_rms_12fps(wav_path):
    y, sr = sf.read(str(wav_path), always_2d=False)
    if y.ndim > 1:
        y = y.mean(axis=1)
    dur = len(y) / sr
    n_frames = max(1, int(np.ceil(dur * RMS_FPS)))
    hop = max(1, int(round(sr / RMS_FPS)))
    vals = []
    for i in range(n_frames):
        seg = y[i * hop : (i + 1) * hop]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        vals.append(rms)
    mx = max(vals) if vals else 1.0
    if mx < 1e-6:
        mx = 1.0
    # Quantize to 0..3 mouth openness (0=closed, 1=small, 2=med, 3=wide)
    out = []
    for v in vals:
        n = v / mx
        if n < 0.14:
            out.append(0)
        elif n < 0.36:
            out.append(1)
        elif n < 0.66:
            out.append(2)
        else:
            out.append(3)
    return round(dur, 4), out


def main():
    t = 0.0
    cur_scene = 0
    scenes = {}
    dialogue = []
    captions = []

    for ln in LINES:
        sc = ln["scene"]
        if sc != cur_scene:
            if cur_scene != 0:
                scenes[cur_scene]["t1"] = round(t, 3)
            scenes[sc] = {"scene": sc, "t0": round(t, 3), "t1": None}
            t += SCENE_LEAD.get(sc, 0.8)
            cur_scene = sc

        t += PRE_PAUSE.get(ln["id"], 0.0)
        wav = VOICE_DIR / f"{ln['id']}.wav"
        dur, mouth = compute_rms_12fps(wav)
        t0 = round(t, 3)
        t1 = round(t + dur, 3)

        dialogue.append({
            "id": ln["id"],
            "scene": sc,
            "speaker": ln["speaker"],
            "tts": ln["tts"],
            "t0": t0,
            "t1": t1,
            "dur": dur,
            "mouth": mouth,
        })
        captions.append({
            "id": ln["id"],
            "scene": sc,
            "speaker": ln["speaker"],
            "text": ln["caption"],
            "t0": t0,
            "t1": round(t1 + 0.18, 3),
        })
        t = t1 + ln.get("gap_after", 0.35)

    # End of final scene (Scene 8 zoom-out + end card)
    t += 2.20
    scenes[cur_scene]["t1"] = round(t, 3)
    total_dur = round(t, 3)

    # Helper to look up dialogue timing by ID
    D = {d["id"]: d for d in dialogue}

    # Named key story events (single source of truth for picture + SFX)
    events = {
        "chip_dive_end":      round(scenes[1]["t0"] + 3.2, 3),
        "s1_t1_switch_on":    round(D["S01_02_T1"]["t1"] + 0.10, 3),
        "s2_sig1_fail":       round(scenes[2]["t0"] + 1.10, 3),
        "s2_sig2_fail":       round(D["S02_02_T1"]["t1"] - 0.15, 3),
        "s2_red_alarm":       round(D["S02_02_T1"]["t1"] + 0.35, 3),
        "s2_lights_out":      round(D["S02_02_T1"]["t1"] + 1.05, 3),
        "s3_cpu_glitch":      round(scenes[3]["t0"] + 0.35, 3),
        "s3_cpu_freeze":      round(D["S03_01_CPU"]["t1"] + 0.15, 3),
        "s3_c1_rush":         round(D["S03_02_C1"]["t0"] - 0.55, 3),
        "s4_r1_arrive":       round(scenes[4]["t0"] + 0.25, 3),
        "s4_scan_start":      round(D["S04_06_T1"]["t1"] + 0.35, 3),
        "s4_low_volt_reveal": round(D["S04_07_R1"]["t0"] - 0.35, 3),
        "s5_mosfet_cut":      round(scenes[5]["t0"], 3),
        "s5_split_demo":      round(D["S05_01_R1"]["t0"] + 2.60, 3),
        "s5_return_chars":    round(D["S05_02_C1"]["t0"] - 0.45, 3),
        "s6_c1_discharge":    round(D["S06_02_C1"]["t1"] + 0.30, 3),
        "s6_signal_recover":  round(D["S06_02_C1"]["t1"] + 1.35, 3),
        "s6_signal_travel":   round(D["S06_04_T1"]["t1"] + 0.05, 3),
        "s6_t1_ignite":       round(D["S06_05_T1"]["t0"] - 0.12, 3),
        "s6_mega_pulse":      round(D["S06_05_T1"]["t0"] + 0.35, 3),
        "s7_city_wave":       round(scenes[7]["t0"] + 0.10, 3),
        "s7_cpu_normal":      round(scenes[7]["t0"] + 1.65, 3),
        "s7_c1_clap":         round(D["S07_02_T1"]["t1"] + 0.05, 3),
        "s8_music_stop":      round(D["S08_01_T1"]["t1"] + 0.10, 3),
        "s8_cpu_punchline":   round(D["S08_02_CPU"]["t0"], 3),
        "s8_comedic_impact":  round(D["S08_02_CPU"]["t1"] + 0.05, 3),
        "s8_c1_laugh":        round(D["S08_02_CPU"]["t1"] + 0.45, 3),
        "s8_zoom_out":        round(D["S08_03_T1"]["t1"] + 0.25, 3),
        "s8_end_badge":       round(total_dur - 2.60, 3),
    }

    tl = {
        "title": "The Transistor Who Stopped Working",
        "fps": 60,
        "width": 1920,
        "height": 1080,
        "duration": total_dur,
        "scenes": [scenes[k] for k in sorted(scenes)],
        "events": events,
        "dialogue": dialogue,
        "captions": captions,
    }
    (ROOT / "timeline.json").write_text(json.dumps(tl, indent=2))
    print(f"Wrote timeline.json: duration={total_dur:.2f}s ({int(round(total_dur*60))} frames at 60 fps)")
    for s in tl["scenes"]:
        print(f"  Scene {s['scene']:02d}: {s['t0']:6.2f}s -> {s['t1']:6.2f}s  ({s['t1']-s['t0']:5.2f}s)")


if __name__ == "__main__":
    main()
