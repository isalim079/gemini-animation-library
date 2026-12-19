"""Segment-aware take audit: propose a clean trim point per take (never clips intended words).

- speech segments from 20 ms RMS (> -36 dBFS, bridge <= 0.04 s, drop < 0.03 s)
- ASR words assigned to segments by midpoint
- fuzzy DP alignment of the line's target words to ASR words (difflib ratio >= 0.55 or prefix/suffix)
- trim = end of the segment holding the final intended word (+0.06 s), or just before a later
  ASR word inside that same segment (so repeated babble is cut without clipping the word tail)
"""
import difflib
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
ASR = json.loads((TAKES / "asr.json").read_text(encoding="utf-8"))
LINES = {l["id"]: l for l in json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))}
THR, GAP, HOP, BRIDGE = -36.0, 0.10, 0.02, 0.04
NUM_MAP = {"5": "five", "10": "ten", "100": "hundred"}
ALIAS = {"know": "no", "nope": "no", "ok": "okay", "okey": "okay", "ten": "tenth", "10th": "tenth",
         "u": "you", "yeah": "yes", "yep": "yes", "um": "uh", "mmm": "uh"}


def norm_tokens(s):
    s = s.lower().replace("\u2014", " ").replace("-", " ").replace("\u2019", "'").replace("'", "")
    out = []
    for t in re.findall(r"[a-z0-9]+", s):
        out.append(ALIAS.get(NUM_MAP.get(t, t), NUM_MAP.get(t, t)))
    return out


def sim(a, b):
    if a == b:
        return 1.0
    if len(a) >= 3 and len(b) >= 3 and (a.startswith(b) or b.startswith(a)):
        return 0.9
    if len(a) >= 4 and len(b) >= 4 and (a.endswith(b) or b.endswith(a)):
        return 0.8
    return difflib.SequenceMatcher(None, a, b).ratio()


def align(target, awords):
    n, m = len(target), len(awords)
    dp = [[0.0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            best = max(dp[i - 1][j], dp[i][j - 1])
            s = sim(target[i - 1], awords[j - 1])
            if s >= 0.55:
                best = max(best, dp[i - 1][j - 1] + s)
            dp[i][j] = best
    pairs = []
    i, j = n, m
    while i > 0 and j > 0:
        s = sim(target[i - 1], awords[j - 1])
        if s >= 0.55 and abs(dp[i][j] - (dp[i - 1][j - 1] + s)) < 1e-9:
            pairs.append((i - 1, j - 1))
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    pairs.reverse()
    return pairs


def segments(p):
    y, sr = sf.read(str(p), dtype="float32")
    if y.ndim > 1:
        y = y.mean(1)
    y = y / (np.max(np.abs(y)) + 1e-9)
    hop = int(HOP * sr)
    n = len(y) // hop
    env = np.sqrt(np.mean(y[: n * hop].reshape(n, hop) ** 2, axis=1) + 1e-12)
    db = 20 * np.log10(env + 1e-12)
    act = db > THR
    segs, i = [], 0
    while i < n:
        if act[i]:
            j = i
            while j < n and act[j]:
                j += 1
            segs.append([i * HOP, j * HOP, float(np.max(db[i:j]))])
            i = j
        else:
            i += 1
    merged = []
    for s in segs:
        if merged and s[0] - merged[-1][1] <= BRIDGE:
            merged[-1][1] = s[1]
            merged[-1][2] = max(merged[-1][2], s[2])
        else:
            merged.append(s)
    return [s for s in merged if s[1] - s[0] >= 0.03]


def audit(lid):
    ln = LINES[lid]
    target = norm_tokens(ln["tts"])
    slot = ln["target_end"] - ln["target_start"]
    print(f"\n{lid}  target={ln['tts']}  slot={slot:.2f}s")
    rows = []
    for p in sorted(TAKES.glob(f"{lid}_*.wav"), key=lambda q: int(q.stem.rsplit("_", 1)[1])):
        info = ASR.get(p.stem, {})
        words = info.get("words", [])
        segs = segments(p)
        awords = [norm_tokens(w["w"])[0] if norm_tokens(w["w"]) else "" for w in words]
        pairs = align(target, awords)
        cov = len(pairs) / max(1, len(target))
        end_ok = bool(pairs) and pairs[-1][0] == len(target) - 1
        dur = info.get("dur", 0.0)
        if end_ok:
            j = pairs[-1][1]
            wt = words[j]
            mid = 0.5 * (wt["t0"] + wt["t1"])
            seg_i = next((k for k, s in enumerate(segs) if s[0] - 0.05 <= mid <= s[1] + 0.05), None)
            if seg_i is None:
                trim = min(dur, wt["t1"] + 0.06)
            else:
                s = segs[seg_i]
                later = [w for w in words if w["t0"] > wt["t0"] + 0.01 and s[0] - 0.05 <= 0.5 * (w["t0"] + w["t1"]) <= s[1] + 0.05]
                if later:
                    trim = min(s[1], later[0]["t0"] + 0.02)
                else:
                    trim = min(dur, s[1] + 0.06)
        else:
            trim = dur
        tail = [s for s in segs if s[0] > trim + 0.10]
        tail_dur = sum(s[1] - s[0] for s in tail)
        rows.append((p.stem, info.get("score", 0.0), cov, end_ok, dur, trim, trim - slot, tail_dur,
                     len(segs), info.get("text", "")))
    for r in rows:
        stem, score, cov, end_ok, dur, trim, dsl, tail, nseg, text = r
        print(f"  {stem:12s} score={score:.2f} cov={cov:.2f} end={int(end_ok)} dur={dur:5.2f} trim={trim:5.2f} ({dsl:+.2f}) tail={tail:4.2f} segs={nseg} | {text[:80]}")


if __name__ == "__main__":
    for lid in sys.argv[1:]:
        audit(lid)
