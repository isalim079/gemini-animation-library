#!/usr/bin/env python3
"""Single source of truth for 986_20-dec-26_small_yes_heavy (60.00 s, 60 fps).

Reads:
  - lines.json
  - voice/takes/asr.json (optional if --dry)

Writes:
  - voice/zico.wav, voice/leo.wav, voice/maya.wav (48 kHz mono PCM_24 stems)
  - scene.json       (numeric 1:1 camera keys across all 8 shots)
  - timeline.json    (shots, events, captions with word timestamps & gold keywords, spans, rms_*)
  - out/Why_One_Small_Yes_Feels_So_Heavy.srt
"""
import argparse
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
(ROOT / "out").mkdir(parents=True, exist_ok=True)
(ROOT / "voice" / "selected").mkdir(parents=True, exist_ok=True)

ap = argparse.ArgumentParser()
ap.add_argument("--dry", action="store_true", help="Build scene.json and timeline.json before voice takes exist")
args = ap.parse_args()

if not args.dry:
    import numpy as np
    import soundfile as sf

SR, FPS = 48000, 60
DUR = 60.00
N = round(DUR * SR)
N_FRAMES = round(DUR * FPS)

LINES = json.loads((ROOT / "lines.json").read_text(encoding="utf-8"))
ASR_PATH = ROOT / "voice" / "takes" / "asr.json"
ASR = json.loads(ASR_PATH.read_text(encoding="utf-8")) if ASR_PATH.exists() else {}


NUM_MAP = {"5": "five", "10": "ten", "100": "hundred"}
ALIAS = {"know": "no", "nope": "no", "ok": "okay", "okey": "okay", "ten": "tenth", "10th": "tenth",
         "u": "you", "yeah": "yes", "yep": "yes"}


def norm_tokens(s):
    s = s.lower().replace("\u2014", " ").replace("-", " ").replace("\u2019", "'")
    s = s.replace("'", "")
    out = []
    for t in re.findall(r"[a-z0-9]+", s):
        t = NUM_MAP.get(t, t)
        t = ALIAS.get(t, t)
        out.append(t)
    return out


def norm_word(w):
    toks = norm_tokens(w)
    return toks[0] if toks else ""


def tokens_match(a, b):
    if a == b:
        return True
    if len(a) >= 3 and len(b) >= 3 and (a.startswith(b) or b.startswith(a)):
        return True
    return False


def align_earliest(target, awords):
    """DP alignment of target words to ASR words; returns [(target_idx, asr_idx)] covering all target
    words in order with the smallest possible ending ASR index (so trailing babble is easy to cut)."""
    n, m = len(target), len(awords)
    dp = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            best = max(dp[i - 1][j], dp[i][j - 1])
            if tokens_match(target[i - 1], awords[j - 1]):
                best = max(best, dp[i - 1][j - 1] + 1)
            dp[i][j] = best
    pairs = []
    if dp[n][m] == 0:
        return pairs, 0
    # smallest j where all n target words are covered
    j_end = next(j for j in range(1, m + 1) if dp[n][j] == dp[n][m])
    i, j = n, j_end
    while i > 0 and j > 0:
        if tokens_match(target[i - 1], awords[j - 1]) and dp[i][j] == dp[i - 1][j - 1] + 1:
            pairs.append((i - 1, j - 1))
            i -= 1
            j -= 1
        elif dp[i - 1][j] >= dp[i][j - 1]:
            i -= 1
        else:
            j -= 1
    pairs.reverse()
    end_ok = bool(pairs) and pairs[-1][0] == n - 1
    return pairs, (pairs[-1][1] if end_ok else 0)


def collapse_words(words):
    """Merge consecutive ASR duplicates (same normalized word, gap <= 0.12 s) - Whisper often
    splits one drawn-out word into two adjacent entries."""
    out = []
    for w in words:
        nw = norm_word(w["w"])
        if out and nw and out[-1]["nw"] == nw and w["t0"] - out[-1]["t1"] <= 0.12:
            out[-1]["t1"] = max(out[-1]["t1"], w["t1"])
            out[-1]["w"] += w["w"]
        else:
            out.append({"w": w["w"], "nw": nw, "t0": w["t0"], "t1": w["t1"]})
    return out


def pick_best_take(ln, next_start=None):
    lid = ln["id"]
    target_dur = ln["target_end"] - ln["target_start"]
    max_avail = (next_start - ln["target_start"] - 0.14) if next_start is not None else (DUR - ln["target_start"] - 0.25)
    target = norm_tokens(ln["tts"])
    cands = []
    for p in sorted((ROOT / "voice" / "takes").glob(f"{lid}_*.wav")):
        stem = p.stem
        info = ASR.get(stem, {})
        score = info.get("score", 0.5)
        dur = sf.info(str(p)).duration
        cwords = collapse_words(info.get("words", []))
        awords = [w["nw"] for w in cwords]
        pairs, end_j = align_earliest(target, awords)
        end_ok = bool(pairs) and pairs[-1][0] == len(target) - 1
        cov = len(pairs) / max(1, len(target))
        overflow = max(0.0, dur - max_avail)
        cost = (
            (1.0 - score) * 5.0
            + (1.0 - cov) * 4.0
            + (0.0 if end_ok else 2.5)
            + overflow * 4.0
            + abs(dur - target_dur) * 0.25
        )
        cands.append((cost, score, dur, p, cwords, pairs, dur, end_ok, False))
    if not cands:
        return None, [], None, 0.0
    cands.sort(key=lambda x: x[0])
    cost, score, dur, best_p, cwords, pairs, trim_end, end_ok, chopped = cands[0]
    sel = ROOT / "voice" / "selected" / f"{lid}.wav"
    sel.write_bytes(best_p.read_bytes())
    print(f"PICK {lid:8s} -> {best_p.name:13s} asr={score:.2f} dur={dur:.2f}s (slot {target_dur:.2f}s, avail {max_avail:.2f}s) end_ok={int(end_ok)}")
    return best_p, cwords, (pairs, dur, target), score


def load_clean(path):
    y, sr = sf.read(str(path))
    assert sr == SR, f"Expected {SR} Hz, got {sr}"
    y = y.astype(np.float64) if y.ndim == 1 else y.mean(1)
    pk = np.max(np.abs(y)) + 1e-9
    idx = np.where(np.abs(y) > pk * 10 ** (-44 / 20))[0]
    trim_s = 0.0
    if len(idx):
        pad_l = round(0.020 * SR)
        pad_r = round(0.055 * SR)
        a = max(0, idx[0] - pad_l)
        b = min(len(y), idx[-1] + pad_r)
        trim_s = a / SR
        y = y[a:b].copy()
    fade = min(round(0.008 * SR), len(y) // 8)
    if fade > 1:
        y[:fade] *= np.linspace(0, 1, fade)
        y[-fade:] *= np.linspace(1, 0, fade)
    return y, trim_s


def strip_punct(w):
    return re.sub(r"[^A-Z0-9,]", "", w.upper())


SPEAKERS = ("zico", "leo", "maya")
stems = {s: np.zeros(N) for s in SPEAKERS} if not args.dry else None
spans = []
captions = []
prev_t1 = 0.0

for li, ln in enumerate(LINES):
    next_start = LINES[li + 1]["target_start"] if li + 1 < len(LINES) else None
    t0 = max(ln["target_start"], prev_t1 + 0.14) if prev_t1 > 0 else ln["target_start"]
    target_end = ln["target_end"]
    if args.dry:
        best_p, raw_words, meta, score = None, [], None, 0.0
        trim_s = 0.0
        t1 = round(target_end, 3)
    else:
        best_p, raw_words, meta, score = pick_best_take(ln, next_start=next_start)
        trim_s = 0.0
        if best_p is not None:
            y, trim_s = load_clean(best_p)
            # NEVER chop the last word: place the complete uncut take cleanly.
            s0 = round(t0 * SR)
            n = min(len(y), N - s0)
            if n < len(y):
                y = y[:n].copy()
            stems[ln["speaker"]][s0 : s0 + len(y)] += y
            t1 = round(t0 + len(y) / SR, 3)
        else:
            trim_s = 0.0
            t1 = round(target_end, 3)
    prev_t1 = t1

    spans.append({
        "id": ln["id"],
        "speaker": ln["speaker"],
        "t0": round(t0, 3),
        "t1": t1,
        "text": ln["tts"],
    })

    kw_set = {strip_punct(k) for k in ln.get("keywords", [])}
    chunks = ln["caption_chunks"]
    tokens = []
    for ci, ch in enumerate(chunks):
        for tok in ch.split():
            clean = strip_punct(tok)
            tokens.append({"chunk": ci, "text": tok, "kw": clean in kw_set})

    w_times = []
    wtim = []
    if not args.dry and best_p is not None and meta is not None:
        pairs, trim_end, target = meta
        n_t = len(target)
        total_end = trim_s + len(y) / SR
        tt = [None] * n_t
        for ti, aj in pairs:
            if aj < len(raw_words):
                rw = raw_words[aj]
                a = min(max(0.0, rw["t0"]), total_end)
                b = min(max(a + 0.05, rw["t1"]), total_end)
                tt[ti] = [a, b]
        # fill unmatched target words evenly in the gaps between matched anchors
        last_t, prev_end = -1, 0.0
        for k in range(n_t):
            if tt[k] is not None:
                rs, cnt = last_t + 1, k - (last_t + 1)
                ga, gb = prev_end, max(tt[k][0], prev_end)
                for m in range(cnt):
                    tt[rs + m] = [ga + (gb - ga) * m / cnt, ga + (gb - ga) * (m + 1) / cnt]
                last_t, prev_end = k, tt[k][1]
        rs, cnt = last_t + 1, n_t - (last_t + 1)
        ga, gb = prev_end, max(total_end, prev_end)
        for m in range(cnt):
            tt[rs + m] = [ga + (gb - ga) * m / cnt, ga + (gb - ga) * (m + 1) / cnt]
        # map target-word timings onto caption tokens (hyphenated tokens consume several target words)
        ti = 0
        for tok in tokens:
            sub = norm_tokens(tok["text"])
            k = len(sub)
            if k == 0 or ti >= n_t:
                a = wtim[-1][1] if wtim else 0.0
                b = min(total_end, a + 0.12)
            else:
                kk = min(k, n_t - ti)
                a, b = tt[ti][0], tt[ti + kk - 1][1]
                ti += kk
            wtim.append((a, b))
        if ti != n_t:
            wtim = []  # mismatch fallback -> uniform below
    if wtim:
        for (a, b) in wtim:
            wt0 = max(t0, round(t0 + max(0.0, a - trim_s), 3))
            wt1 = min(t1, round(t0 + max(0.05, b - trim_s), 3))
            if wt1 <= wt0:
                wt1 = round(min(t1, wt0 + 0.10), 3)
            w_times.append((wt0, wt1))
    else:
        span_dur = max(0.25, t1 - t0)
        for i in range(len(tokens)):
            wt0 = round(t0 + span_dur * (i / len(tokens)), 3)
            wt1 = round(t0 + span_dur * ((i + 1) / len(tokens)), 3)
            w_times.append((wt0, wt1))

    # Paginate chunks into pages of <=2 lines (and <=5 words per page)
    pages = []
    cur_chunks = []
    cur_words = 0
    for ci, ch in enumerate(chunks):
        wc = len(ch.split())
        if cur_chunks and (len(cur_chunks) >= 2 or cur_words + wc > 5):
            pages.append(cur_chunks)
            cur_chunks = [ci]
            cur_words = wc
        else:
            cur_chunks.append(ci)
            cur_words += wc
    if cur_chunks:
        pages.append(cur_chunks)

    for pi, p_chunks in enumerate(pages):
        p_set = set(p_chunks)
        line_map = {ci: idx for idx, ci in enumerate(p_chunks)}
        p_words = []
        for tok, (wt0, wt1) in zip(tokens, w_times):
            if tok["chunk"] in p_set:
                p_words.append({
                    "line": line_map[tok["chunk"]],
                    "w": tok["text"],
                    "kw": tok["kw"],
                    "t0": wt0,
                    "t1": wt1,
                })
        if p_words:
            captions.append({
                "id": f"{ln['id']}_p{pi}",
                "line_id": ln["id"],
                "speaker": ln["speaker"],
                "t0": p_words[0]["t0"],
                "t1": p_words[-1]["t1"],
                "lines": len(p_chunks),
                "words": p_words,
            })

if not args.dry:
    for spk, buf in stems.items():
        sf.write(str(ROOT / f"voice/{spk}.wav"), buf, SR, subtype="PCM_24")


def compute_rms(buf):
    if buf is None:
        return [0.0] * N_FRAMES
    hop = SR // FPS
    rms = []
    for f in range(N_FRAMES):
        seg = buf[f * hop : (f + 1) * hop]
        val = float(np.sqrt(np.mean(seg**2))) if len(seg) else 0.0
        rms.append(val)
    arr = np.array(rms)
    nz = arr[arr > 1e-4]
    ref = float(np.percentile(nz, 92)) if len(nz) else 1.0
    norm = np.clip(arr / (ref + 1e-9), 0.0, 1.0)
    return [round(float(x), 3) for x in norm]


events = {
    "s01_feather_touch": 0.95,
    "s01_crack": 1.00,
    "s01_crack_2": 1.18,
    "s03_door": 10.25,
    "s03_phone_buzz": 10.55,
    "s04_board_in": 15.55,
    "s04_tick_1": 15.95,
    "s04_tick_2": 16.40,
    "s04_tick_3": 16.85,
    "s04_tick_4": 17.30,
    "s04_tick_5": 17.75,
    "s04_tick_6": 18.20,
    "s04_tick_7": 18.65,
    "s04_tick_8": 19.10,
    "s04_tick_9": 19.55,
    "s04_tick_10": 20.00,
    "s04_thud_1": 16.35,
    "s04_thud_2": 16.95,
    "s04_thud_3": 17.50,
    "s04_thud_4": 18.05,
    "s04_thud_5": 18.60,
    "s04_thud_6": 19.15,
    "s04_thud_7": 19.70,
    "s04_thud_8": 20.25,
    "s04_thud_9": 20.80,
    "s04_thud_10": 21.35,
    "s04_creak": 21.80,
    "s05_lift": 23.30,
    "silence_start": 30.55,
    "silence_end": 31.55,
    "s06_breath": 31.60,
    "s06_note_1": 31.95,
    "s06_note_2": 32.45,
    "s06_note_3": 32.95,
    "s06_nosign": 33.30,
    "s06_shake": 35.05,
    "s07_float": 40.00,
    "s07_piano": 41.20,
    "s07_whole": 46.60,
    "s08_land": 51.10,
    "s08_wave": 56.20,
    "s08_fade_start": 58.60,
    "end": 60.00,
}

shots = [
    {"id": "S01", "t0": 0.00, "t1": 3.00, "shot_type": "ECU", "preset": "ANXIOUS", "move": "HOLD_BREATH",
     "keys": [{"t": 0.00, "p": [0.0, 0.22, 1.56], "l": [0.0, 0.22, 0.0], "f": 20},
              {"t": 3.00, "p": [0.0, 0.22, 1.52], "l": [0.0, 0.22, 0.0], "f": 20}]},
    {"id": "S02", "t0": 3.00, "t1": 10.20, "shot_type": "MS", "preset": "MYSTERIOUS", "move": "PUSH_SLOW",
     "keys": [{"t": 3.00, "p": [0.0, 0.52, 3.92], "l": [0.0, 0.52, 0.0], "f": 28},
              {"t": 10.20, "p": [0.0, 0.52, 3.62], "l": [0.0, 0.52, 0.0], "f": 28}]},
    {"id": "S03", "t0": 10.20, "t1": 15.15, "shot_type": "WS", "preset": "NORMAL", "move": "PUSH_SLOW",
     "keys": [{"t": 10.20, "p": [0.20, 0.54, 6.70], "l": [0.20, 0.54, 0.0], "f": 26},
              {"t": 15.15, "p": [0.17, 0.54, 6.32], "l": [0.17, 0.54, 0.0], "f": 26}]},
    {"id": "S04", "t0": 15.15, "t1": 22.40, "shot_type": "MS", "preset": "ANXIOUS", "move": "PUSH_SLOW",
     "keys": [{"t": 15.15, "p": [0.0, 0.56, 3.92], "l": [0.0, 0.56, 0.0], "f": 28},
              {"t": 22.40, "p": [0.0, 0.56, 3.64], "l": [0.0, 0.56, 0.0], "f": 28}]},
    {"id": "S05", "t0": 22.40, "t1": 30.55, "shot_type": "ECU", "preset": "SAD", "move": "PUSH_SLOW",
     "keys": [{"t": 22.40, "p": [0.0, 0.25, 2.72], "l": [0.0, 0.25, 0.0], "f": 20},
              {"t": 30.55, "p": [0.0, 0.24, 2.46], "l": [0.0, 0.24, 0.0], "f": 20}]},
    {"id": "S06", "t0": 30.55, "t1": 39.70, "shot_type": "MWS", "preset": "SAD", "move": "PUSH_SLOW",
     "keys": [{"t": 30.55, "p": [0.0, 0.50, 4.10], "l": [0.0, 0.50, 0.0], "f": 28},
              {"t": 39.70, "p": [0.0, 0.50, 3.88], "l": [0.0, 0.50, 0.0], "f": 28}]},
    {"id": "S07", "t0": 39.70, "t1": 50.20, "shot_type": "WS", "preset": "NORMAL", "move": "PUSH_SLOW",
     "keys": [{"t": 39.70, "p": [0.17, 0.54, 6.32], "l": [0.17, 0.54, 0.0], "f": 26},
              {"t": 50.20, "p": [0.15, 0.54, 6.02], "l": [0.15, 0.54, 0.0], "f": 26}]},
    {"id": "S08", "t0": 50.20, "t1": 60.00, "shot_type": "WS", "preset": "HAPPY", "move": "PULL_OUT",
     "keys": [{"t": 50.20, "p": [0.15, 0.56, 6.20], "l": [0.15, 0.56, 0.0], "f": 26},
              {"t": 58.60, "p": [0.12, 0.62, 7.30], "l": [0.12, 0.62, 0.0], "f": 26},
              {"t": 59.70, "p": [0.12, 0.62, 7.30], "l": [0.12, 0.62, 0.0], "f": 26}]},
]

scene_data = {
    "title": "Why One Small \u201cYes\u201d Feels So Heavy",
    "duration": DUR,
    "fps": FPS,
    "shots": shots,
}
(ROOT / "scene.json").write_text(json.dumps(scene_data, indent=2), encoding="utf-8")

timeline_data = {
    "duration": DUR,
    "fps": FPS,
    "events": events,
    "spans": spans,
    "captions": captions,
    "rms_zico": compute_rms(stems["zico"] if stems else None),
    "rms_leo": compute_rms(stems["leo"] if stems else None),
    "rms_maya": compute_rms(stems["maya"] if stems else None),
}
(ROOT / "timeline.json").write_text(json.dumps(timeline_data), encoding="utf-8")


def fmt_srt(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = int(sec % 60)
    ms = int(round((sec - int(sec)) * 1000))
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


srt_lines = [f"{idx}\n{fmt_srt(sp['t0'])} --> {fmt_srt(sp['t1'])}\n{sp['text']}\n" for idx, sp in enumerate(spans, 1)]
(ROOT / "out" / "Why_One_Small_Yes_Feels_So_Heavy.srt").write_text("\n".join(srt_lines), encoding="utf-8")
print(f"DONE! Wrote scene.json ({len(shots)} shots), timeline.json ({DUR:.2f}s @ {FPS} fps, {len(spans)} lines, {len(captions)} caption pages), and .srt")
