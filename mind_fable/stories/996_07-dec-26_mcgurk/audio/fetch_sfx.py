#!/usr/bin/env python3
"""Fetch real CC0 / CC-BY Foley via Openverse for 996_07-dec-26_mcgurk (What Sound Did You Hear?).

Writes raw/<slot>_<i>.wav (48 kHz) + sources_openverse.json (title, creator, licence, landing URL) for CREDITS.md.
"""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
RAW.mkdir(exist_ok=True)
sys.path.insert(0, str(ROOT.parents[3] / "skills"))
from tools.openverse import search_audio, download_file, convert_audio_to_wav  # noqa: E402

QUERIES = [
    ("hand_slap", "hand slap", 3),
    ("cloth_whoosh", "cloth whoosh", 3),
    ("fabric_rustle", "fabric rustle", 2),
    ("wood_knock", "knock wood", 3),
    ("cushion_sit", "sitting on couch", 2),
    ("tv_on", "crt television turn on", 3),
    ("clap", "single hand clap", 2),
]
cat = []
for slot, q, n in QUERIES:
    try:
        res = search_audio(q, duration="short", license="cc0,by", page_size=8)
    except Exception as e:  # network or API error: keep going with what we have
        print("search fail", slot, e)
        continue
    got = 0
    for it in res.get("results", []):
        if got >= n:
            break
        url = it.get("url") or ""
        ext = Path(url.split("?")[0]).suffix or ".mp3"
        dl, wav = RAW / f"{slot}_{got}{ext}", RAW / f"{slot}_{got}.wav"
        try:
            if not wav.exists():
                download_file(url, str(dl))
                if ext.lower() != ".wav" or True:
                    convert_audio_to_wav(str(dl), str(wav), sample_rate=48000)
                    if dl != wav:
                        dl.unlink(missing_ok=True)
            cat.append({"slot": slot, "file": wav.name, "title": it.get("title"), "creator": it.get("creator"),
                        "license": it.get("license"), "license_version": it.get("license_version"),
                        "url": it.get("foreign_landing_url"), "duration_ms": it.get("duration")})
            print(slot, got, "|", it.get("title"), "|", it.get("creator"), "|", it.get("license"), it.get("duration"))
            got += 1
        except Exception as e:
            print("fail", slot, e)
(ROOT / "sources_openverse.json").write_text(json.dumps(cat, indent=2))
print("catalogued", len(cat))
