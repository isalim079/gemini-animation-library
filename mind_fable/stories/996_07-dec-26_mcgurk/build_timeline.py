#!/usr/bin/env python3
"""Single source of truth for 996_07-dec-26_mcgurk ("What Sound Did You Hear?").

Places the picked voice takes on the film clock, takes word timings from Whisper (word timestamps),
computes Zico's lip-sync RMS at 60 fps, and writes:
  voice/zico.wav, voice/tv.wav   — mono 48 kHz voice stems (TV = the same "bah bah bah" clip, bit-identical both plays)
  scene.json                     — MindFableScene (§16): every shot with numeric camera keys (1:1 camera, §7.7)
  timeline.json                  — absolute shots / events / captions / sfx / music / lights (§17.2), read by film.js and the mixer
Run with the lemo-opuscar venv.
"""
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from faster_whisper import WhisperModel

ROOT = Path(__file__).resolve().parent
SR, FPS = 48000, 60
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text())}

# ------------------------------------------------------------------ picked takes (seeded, see voice/takes/asr.json)
PICK = {
    "Z1_lying": "voice/takes/Z1_lying_0.wav",
    "TV_ba": "voice/variants/tvBa3_1.wav",      # "Bah. Bah. Bah." heard as "bah, bah, bah"
    "Z2_da": "voice/takes/Z2_da_0.wav",
    "Z3_again": "voice/takes/Z3_again_1.wav",
    "Z3_ba": "voice/variants/z3buh_1.wav",      # "...was ba, the whole time!" heard as "bah"
    "Z4_mixed": "voice/takes/Z4_mixed_2.wav",
    "Z5_secret": "voice/takes/Z5_secret_1.wav",
    "Z6_loop": "voice/takes/Z6_loop_2.wav",
}
# Absolute placement (film seconds). TV clip is placed twice: identical samples, the illusion's proof.
PLACE = [
    ("Z1_lying", 0.10),
    ("TV_ba", 2.95, "tv1"),
    ("Z2_da", 5.12),
    ("Z3_again", 7.42),
    ("TV_ba", 8.85, "tv2"),      # designed silence 8.17 → 8.85 (room tone only)
    ("Z3_ba", 11.02),
    ("Z4_mixed", 14.30),
    ("Z5_secret", 17.50),
    ("Z6_loop", 23.72),
]
Z6_CUT = 1.86          # hard cut inside the clip, right as "and" ends → loop to frame 0
TV_SYL = [0.10, 0.82, 1.53]   # syllable onsets inside the TV clip (librosa split, top_db 28)
TV_SYL_LEN = 0.36

def load(p):
    y, sr = sf.read(str(ROOT / p))
    assert sr == SR
    return y.astype(np.float64) if y.ndim == 1 else y.mean(1)

clips = {k: load(v) for k, v in PICK.items()}
WORD_END = round(PLACE[-1][1] + Z6_CUT, 3)   # "and—" is cut here
TAIL = 0.40                                  # loop finish: reach (0.24 s) + exact pre-roll of the frame-0 yank (0.16 s)
DUR = round(WORD_END + TAIL, 3)
N = round(DUR * SR)
zico = np.zeros(N)
tv = np.zeros(N)
spans = []
for item in PLACE:
    lid, t0 = item[0], item[1]
    y = clips[lid]
    if lid == "Z6_loop":
        y = y[: round(Z6_CUT * SR)].copy()
        f = round(0.012 * SR)
        y[-f:] *= np.linspace(1, 0, f)
    i0 = round(t0 * SR)
    n = min(len(y), N - i0)
    (tv if lid == "TV_ba" else zico)[i0:i0 + n] += y[:n]
    spans.append({"id": item[2] if len(item) > 2 else lid, "line": lid, "speaker": LINES[lid]["speaker"],
                  "text": LINES[lid]["text"], "T0": round(t0, 3), "T1": round(t0 + n / SR, 3)})

sf.write(str(ROOT / "voice/zico.wav"), zico, SR, subtype="PCM_24")
sf.write(str(ROOT / "voice/tv.wav"), tv, SR, subtype="PCM_24")

# ------------------------------------------------------------------ word timings (Whisper word timestamps → display tokens)
asr = WhisperModel("base.en", device="cpu", compute_type="int8")
def words_for(lid, t0, clip_len):
    segs, _ = asr.transcribe(str(ROOT / PICK[lid]), language="en", word_timestamps=True, beam_size=5)
    hw = [(w.start, w.end) for s in segs for w in s.words]
    toks = LINES[lid]["text"].replace("—", "").split()
    if len(hw) != len(toks):  # fall back to proportional spread over the detected speech span
        a, b = (hw[0][0], hw[-1][1]) if hw else (0.03, clip_len)
        L = [max(2, len(re.sub(r"\W", "", t))) for t in toks]
        c = np.cumsum([0] + L) / sum(L)
        hw = [(a + (b - a) * c[i], a + (b - a) * c[i + 1]) for i in range(len(toks))]
    out = []
    for tok, (s, e) in zip(toks, hw):
        if t0 + s > t0 + clip_len:
            break
        out.append({"w": tok, "t0": round(t0 + s, 3), "t1": round(min(t0 + e, t0 + clip_len), 3)})
    return out

words = {}
for sp in spans:
    if sp["speaker"] == "zico":
        words[sp["id"]] = words_for(sp["line"], sp["T0"], sp["T1"] - sp["T0"])
tv_on = {sp["id"]: [round(sp["T0"] + s, 3) for s in TV_SYL] for sp in spans if sp["speaker"] == "tv"}

# ------------------------------------------------------------------ lip-sync RMS (Zico only)
hop = SR // FPS
nf = round(DUR * FPS)
rms = [round(float(np.sqrt(np.mean(zico[f * hop:(f + 1) * hop] ** 2))), 5) for f in range(nf)]
pk = np.percentile([r for r in rms if r > 0], 95)
rms = [round(min(1.0, r / pk), 3) for r in rms]

S = {sp["id"]: sp for sp in spans}
E = {
    "yank": 0.0, "blindfold_land": 0.62,
    "tv1": S["tv1"]["T0"], "tv1_syl": tv_on["tv1"],
    "lean": 5.02, "snap_da": 5.0,
    "lunge": 6.92, "slap": 7.16,
    "silence": [S["Z3_again"]["T1"], S["tv2"]["T0"]],
    "tv2": S["tv2"]["T0"], "tv2_syl": tv_on["tv2"],
    "laugh": 11.0,
    "fly": 13.32, "smash": 14.02,
    "tap1": 15.42, "tap2": 15.70,
    "look": 17.12, "look_push": 17.32,
    "ba_in": 20.35, "da_out": 21.55,
    "blind_on0": 23.02, "blind_on1": 23.55,
    "knock1": 23.06, "knock2": 23.30,
    "point": 24.12, "cut": WORD_END, "reach": WORD_END + 0.02, "preroll": round(DUR - 0.16, 3), "loop": DUR,
}

# ------------------------------------------------------------------ set marks (world units, 1 = Zico height; feet points)
MARK = {
    "pouf": [-0.17, 0.05, 0.20],       # seated Zico: card feet sink into the pouf so the legs hide behind it
    "block": [0.40, 0.00, -0.98],      # standing Zico in front of the TV, body over the screen
    "tv_mouth": [0.40, 0.70, -1.262],  # centre of the giant mouth on the screen
    "mind": [40.0, 0.00, 0.00],        # mind set origin (far from the den so it never shows)
}

def key(t, pos, tgt, fov, aper, roll=0.0, ease=None):
    k = {"t": round(t, 3), "pos": [round(v, 4) for v in pos], "target": [round(v, 4) for v in tgt],
         "fov": fov, "roll": roll, "focus": "anchor", "aper": aper}
    if ease:  # schema extension: easing of the segment that ENDS at this key (applied after the global timing warp)
        k["ease"] = ease
    return k

def add(a, b):
    return [a[i] + b[i] for i in range(3)]

def breath(seed, amp=0.07):
    return {"type": "breath", "amp": amp, "freq": [0.21, 0.33], "seed": seed}

P, B, TVm, MI = MARK["pouf"], MARK["block"], MARK["tv_mouth"], MARK["mind"]
mid = [0.13, 0.70, -0.50]
SHOTS = [
    dict(id="s01", T0=0.0, T1=2.80, set="tv_den", size="MWS", move="PUSH_SLOW", light="MYSTERIOUS", anchor=mid,
         purpose="Frame-0 hook: Zico rips the blindfold off in front of a giant mouth on the TV; the full question is on screen.",
         timing="easeInOutCubic",
         keys=[key(0, [0.02, 0.96, 3.90], mid, 32, 54), key(2.80, [0.02, 0.94, 3.55], mid, 32, 52)], shake=breath(11)),
    dict(id="s02", T0=2.80, T1=4.98, set="tv_den", size="CU", move="PUSH_SLOW", light="MYSTERIOUS", anchor=TVm,
         purpose="The test: the mouth makes GA-shapes (lips never close) while the speaker plays BA. Viewer must watch.",
         timing="easeInOutCubic",
         keys=[key(0, add(TVm, [0, 0.03, 2.95]), TVm, 24, 36), key(2.18, add(TVm, [0, 0.02, 2.62]), TVm, 24, 34)], shake=breath(12, 0.06)),
    dict(id="s03", T0=4.98, T1=7.00, set="tv_den", size="CU", move="PUSH_SNAP", light="MYSTERIOUS", anchor=P,
         purpose="Zico leans in and asks the viewer: you heard DA, right? (the snap lands his certainty).",
         timing="linear", curve="linear",
         keys=[key(0, add(P, [0.02, 0.80, 3.05]), add(P, [0.02, 0.62, 0]), 24, 42),
               key(0.30, add(P, [0.02, 0.76, 2.30]), add(P, [0.02, 0.63, 0]), 24, 42, ease="easeOutExpo"),
               key(2.02, add(P, [0.02, 0.76, 2.22]), add(P, [0.02, 0.63, 0]), 24, 42)], shake=breath(13)),
    dict(id="s04", T0=7.00, T1=8.30, set="tv_den", size="INSERT", move="HOLD_BREATH", light="MYSTERIOUS", anchor=TVm,
         purpose="Zico's hands slap over the mouth: now the eyes get nothing, only the ears.",
         timing="linear",
         keys=[key(0, add(TVm, [0, 0.02, 2.45]), TVm, 22, 22), key(1.30, add(TVm, [0, 0.02, 2.39]), TVm, 22, 22)],
         shake={"type": "impact", "amp": 0.8, "freq": [18], "seed": 14, "t0": 0.16, "decay": 0.15}),
    dict(id="s05", T0=8.30, T1=10.96, set="tv_den", size="MS", move="HOLD_BREATH", light="DIM_TV_BLOCKED", anchor=B,
         purpose="Same sound again with the mouth hidden behind Zico: the viewer now hears BA. Light drops because his body blocks the screen.",
         timing="linear",
         keys=[key(0, add(B, [0, 0.64, 3.25]), add(B, [0, 0.50, 0]), 28, 45), key(2.66, add(B, [0, 0.64, 3.05]), add(B, [0, 0.50, 0]), 28, 45)],
         shake=breath(15)),
    dict(id="s06", T0=10.96, T1=13.30, set="tv_den", size="CU", move="HOLD_BREATH", light="HAPPY", anchor=B,
         purpose="Laughing disbelief: the sound was BA the whole time.",
         timing="linear",
         keys=[key(0, add(B, [0, 0.72, 2.42]), add(B, [0, 0.60, 0]), 24, 42), key(2.34, add(B, [0, 0.72, 2.30]), add(B, [0, 0.60, 0]), 24, 42)],
         shake=breath(16)),
    dict(id="s07", T0=13.30, T1=15.00, set="mind", size="MCU", move="PUSH_SNAP", light="REVELATION", anchor=MI,
         purpose="Mechanism made physical: a blue ear and a yellow mouth smash into one purple brain.",
         timing="linear",
         keys=[key(0, add(MI, [0, 0.66, 2.75]), add(MI, [0, 0.60, 0]), 28, 40),
               key(0.70, add(MI, [0, 0.66, 2.70]), add(MI, [0, 0.60, 0]), 28, 40),
               key(0.98, add(MI, [0, 0.64, 1.95]), add(MI, [0, 0.60, 0]), 28, 40, ease="easeOutExpo"),
               key(1.70, add(MI, [0, 0.64, 1.90]), add(MI, [0, 0.60, 0]), 28, 40)],
         curve="linear", shake=breath(17)),
    dict(id="s08", T0=15.00, T1=17.08, set="tv_den", size="MCU", move="HOLD_BREATH", light="REVELATION", anchor=P,
         purpose="Zico grins and taps his head: your brain mixed them. Small research badge names the 1976 study.",
         timing="linear",
         keys=[key(0, add(P, [0.03, 0.72, 2.75]), add(P, [0.03, 0.55, 0]), 28, 43), key(2.08, add(P, [0.03, 0.72, 2.62]), add(P, [0.03, 0.55, 0]), 28, 43)],
         shake=breath(18)),
    dict(id="s09", T0=17.08, T1=20.05, set="tv_den", size="MCU→CU", move="PUSH_STANDARD", light="REVELATION_WARM", anchor=P,
         purpose="The Zico Look: he turns to the lens and shares the secret; the push starts only after the look lands.",
         timing="linear",
         keys=[key(0, add(P, [0.0, 0.72, 2.70]), add(P, [0.0, 0.56, 0]), 28, 43),
               key(0.24, add(P, [0.0, 0.72, 2.70]), add(P, [0.0, 0.56, 0]), 28, 43),
               key(1.44, add(P, [0.0, 0.74, 2.05]), add(P, [0.0, 0.62, 0]), 24, 42, ease="easeInOutCubic"),
               key(2.97, add(P, [0.0, 0.74, 1.98]), add(P, [0.0, 0.62, 0]), 24, 42)],
         curve="linear", shake=breath(19)),
    dict(id="s10", T0=20.05, T1=22.98, set="mind", size="MCU", move="ARC", light="REVELATION", anchor=MI,
         purpose="What the brain thinks it heard: a BA card goes into the brain and a DA card comes out.",
         timing="easeInOutSine",
         keys=[key(0, add(MI, [-0.20, 0.70, 3.36]), add(MI, [0, 0.56, 0]), 28, 46), key(2.93, add(MI, [0.18, 0.68, 3.40]), add(MI, [0, 0.56, 0]), 28, 46)],
         shake=breath(20)),
    dict(id="s11", T0=22.98, T1=DUR, set="tv_den", size="MCU→MWS", move="PULL_OUT", light="MYSTERIOUS", anchor=mid,
         purpose="Echo: blindfold back on, he points at the viewer and is cut off mid-word; his hand flies back to the blindfold and the last frame is the yank pre-roll of frame 0 (seamless loop).",
         timing="linear", curve="linear",
         keys=[key(0, [-0.06, 0.86, 2.95], [0.0, 0.66, -0.10], 30, 46), key(round(WORD_END - 22.98, 3), [0.02, 0.96, 3.90], mid, 32, 54, ease="easeInOutCubic"),
               key(round(DUR - 22.98, 3), [0.02, 0.96, 3.90], mid, 32, 54)],
         shake=breath(11)),
]
for s in SHOTS:
    s.setdefault("curve", "hermite")
    s["dur"] = round(s["T1"] - s["T0"], 3)

LIGHTS = [{"T": s["T0"], "preset": s["light"]} for s in SHOTS]

# ------------------------------------------------------------------ captions (2–3 words a line, ≤ 5 words a card; keyword gold)
CAPS_SPLIT = {
    "Z1_lying": [[0, 3], [3, 6], [6, 9]],
    "Z2_da": [[0, 4]],
    "Z3_again": [[0, 2]],
    "Z3_ba": [[0, 4], [4, 7]],
    "Z4_mixed": [[0, 3], [3, 6], [6, 10]],
    "Z5_secret": [[0, 2], [2, 7], [7, 11], [11, 15]],
    "Z6_loop": [[0, 3], [3, 4]],
}
KEYW = {"lying": 1, "DA,": 1, "BA": 1, "mixed": 1, "thinks": 1}
caps = []
for sp in spans:
    if sp["speaker"] != "zico":
        continue
    W = words[sp["id"]]
    for a, b in CAPS_SPLIT[sp["id"]]:
        ws = W[a:b]
        if not ws:
            continue
        nxt = W[b]["t0"] if b < len(W) else (min(sp["T1"] + 0.25, WORD_END + 0.10) if sp["id"] == "Z6_loop" else sp["T1"] + 0.25)
        caps.append({"T0": ws[0]["t0"] - 0.04, "T1": round(min(nxt - 0.02, ws[-1]["t1"] + 0.45), 3), "line": sp["id"],
                     "words": [{"w": w["w"], "t": w["t0"], "key": w["w"].strip("!?.,") in ("lying", "DA", "BA", "mixed", "thinks")} for w in ws]})
# the second TV play is captioned (the truth); the first is not (the test)
caps.append({"T0": tv_on["tv2"][0] - 0.02, "T1": S["tv2"]["T1"] + 0.12, "line": "tv2", "tv": True,
             "words": [{"w": "BA...", "t": t, "key": True} for t in tv_on["tv2"]]})
caps.sort(key=lambda c: c["T0"])

UI = [
    {"type": "hook", "text": "What Sound Did You Hear?", "gold": "Hear?", "T0": 0.0, "T1": 2.80},
    {"type": "hook_return", "text": "What Sound Did You Hear?", "gold": "Hear?", "T0": round(DUR - 0.30, 3), "T1": DUR},
    {"type": "badge", "text": "WATCH THE MOUTH", "T0": 2.86, "T1": 4.96},
    {"type": "badge", "text": "NOW JUST LISTEN", "T0": 8.36, "T1": 10.94},
    {"type": "badge", "text": "EYES + EARS MIX", "T0": 13.36, "T1": 14.98},
    {"type": "research_card", "text": "McGurk & MacDonald · Nature, 1976", "T0": 15.12, "T1": 16.98},
]

scene = {
    "schema": "mindfable.scene/1",
    "meta": {"slug": "996_07-dec-26_mcgurk", "title": "What Sound Did You Hear?", "channel": "@mindFable079", "tone": "curious", "hookType": "H14",
             "sources": [{"claim": "Seeing a face say 'ga' while hearing 'ba' makes most adults report 'da' (the McGurk effect).",
                          "citation": "McGurk, H. & MacDonald, J. (1976). Hearing lips and seeing voices. Nature 264, 746–748.",
                          "url": "https://doi.org/10.1038/264746a0"}]},
    "format": {"kind": "short", "width": 1080, "height": 1920, "fps": FPS, "duration": DUR},
    "engine": "story-film.js (pre-engine, §15.1 status note)",
    "sets": ["tv_den", "mind"],
    "marks": MARK,
    "cast": [{"id": "zico", "kind": "zico", "voice": "zico"}, {"id": "tv", "kind": "prop_voice", "voice": "ryan"}],
    "lines": [{**LINES[sp["line"]], "id": sp["id"], "T0": sp["T0"], "T1": sp["T1"], "file": PICK[sp["line"]],
               "words": words.get(sp["id"], [])} for sp in spans],
    "shots": [{"id": s["id"], "purpose": s["purpose"], "dur": s["dur"], "set": s["set"], "light": {"preset": s["light"]},
               "camera": {"projection": "perspective", "preset": s["size"], "move": s["move"], "anchor": s["anchor"], "anchorSpace": False,
                          "keys": s["keys"], "curve": s["curve"], "timing": s["timing"], "shake": s["shake"], "dof": {"enabled": True, "maxCoc": 14},
                          "near": "auto", "far": 60}} for s in SHOTS],
}
timeline = {
    "fps": FPS, "duration": DUR,
    "shots": [{"id": s["id"], "T0": s["T0"], "T1": s["T1"], "set": s["set"]} for s in SHOTS],
    "events": E, "lines": spans, "captions": caps, "ui": UI, "lights": LIGHTS,
    "silences": [E["silence"]],
    "tv_syllable_len": TV_SYL_LEN,
    "rms_60fps": rms,
}
(ROOT / "scene.json").write_text(json.dumps(scene, indent=1))
(ROOT / "timeline.json").write_text(json.dumps(timeline, indent=1))
print(f"DUR {DUR:.3f}s  frames {nf}")
for sp in spans:
    print(f"  [{sp['T0']:6.2f} – {sp['T1']:6.2f}] {sp['speaker']:4s} {sp['text']}")
for s in SHOTS:
    print(f"  {s['id']} {s['T0']:6.2f}–{s['T1']:6.2f} ({s['dur']:.2f}s) {s['size']:8s} {s['move']:14s} {s['light']}")
for c in caps:
    print("  cap", c["T0"], " ".join(w["w"] for w in c["words"]))
