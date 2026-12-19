#!/usr/bin/env python3
"""Align ASR words of every take to the line's intended words; report trimmable end of intended speech.

Used to choose clean takes and trim Qwen 0.6B's trailing babble/repeats at the last intended word.
No time-stretching: only trailing extra speech after the intended final word is cut with a short fade.
"""
import json
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parent.parent
TAKES = ROOT / "voice" / "takes"
lines = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
ASR = json.loads((TAKES / "asr.json").read_text(encoding="utf-8"))

NUM_MAP = {"5": "five", "10": "ten", "100": "hundred"}
ALIAS = {"know": "no", "nope": "no", "ok": "okay", "okey": "okay", "ten": "tenth", "10th": "tenth",
         "u": "you", "bro": "bro", "yeah": "yes", "yep": "yes"}


def norm_tokens(s):
    s = s.lower().replace("\u2014", " ").replace("-", " ").replace("\u2019", "'")
    s = s.replace("'", "")
    out = []
    for t in re.findall(r"[a-z0-9]+", s):
        t = NUM_MAP.get(t, t)
        t = ALIAS.get(t, t)
        out.append(t)
    return out


def tokens_match(a, b):
    if a == b:
        return True
    if len(a) >= 3 and len(b) >= 3 and (a.startswith(b) or b.startswith(a)):
        return True
    return False


def norm_word(w):
    toks = norm_tokens(w)
    return toks[0] if toks else ""


def align(target, words):
    """DP alignment. Returns list of (target_idx, asr_idx)."""
    n, m = len(target), len(words)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            best = max(dp[i - 1][j], dp[i][j - 1])
            if tokens_match(target[i - 1], words[j - 1]):
                best = max(best, dp[i - 1][j - 1] + 1)
            dp[i][j] = best
    pairs = []
    i, j = n, m
    while i > 0 and j > 0:
        if tokens_match(target[i - 1], words[j - 1]) and dp[i][j] == dp[i - 1][j - 1] + 1:
            pairs.append((i - 1, j - 1))
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    pairs.reverse()
    return pairs


def analyze(lid, pat=""):
    ln = next(l for l in lines if l["id"] == lid)
    target = norm_tokens(ln["tts"])
    slot = ln["target_end"] - ln["target_start"]
    rows = []
    for p in sorted(TAKES.glob(f"{lid}_{pat}*.wav")):
        info = ASR.get(p.stem)
        if info is None:
            continue
        words = info["words"]
        wn = [norm_word(w["w"]) for w in words]
        pairs = align(target, wn)
        matched = {ti: ai for ti, ai in pairs}
        cov = len(pairs) / len(target)
        end_ok = (len(target) - 1) in matched
        dur = info["dur"]
        if end_ok:
            ai = matched[len(target) - 1]
            trim_end = min(dur, words[ai]["t1"] + 0.12)
        else:
            trim_end = min(dur, ln["target_end"] - ln["target_start"] + 0.12)
        rows.append((p.stem, cov, end_ok, dur, trim_end, info["score"], info["text"]))
    for stem, cov, end_ok, dur, trim_end, score, text in rows:
        print(f"{stem:11s} cov={cov:.2f} end={int(end_ok)} dur={dur:5.2f} trim={trim_end:5.2f} (slot {slot:4.2f})+{trim_end-slot:+.2f} score={score:.2f} | {text[:70]}")


if __name__ == "__main__":
    for lid in sys.argv[1:]:
        analyze(lid)
        print()
