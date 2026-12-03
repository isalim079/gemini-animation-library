#!/usr/bin/env python3
"""Fetch real CC0 / CC-BY chalk Foley via Openverse for 'The Transistor That Wasn't Supposed to Work'."""
import json, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"; RAW.mkdir(exist_ok=True)
sys.path.insert(0, str(ROOT.parents[3] / "skills"))
from tools.openverse import search_audio, download_file, convert_audio_to_wav
QUERIES = [("chalk_write", "chalk writing blackboard", "cc0,by", 4), ("chalk_tap", "chalk tap board", "cc0,by", 3)]
cat = []
for slot, q, lic, n in QUERIES:
    res = search_audio(q, duration="short", license=lic, page_size=n)
    for i, it in enumerate(res.get("results", [])[:3]):
        url = it.get("url");  ext = Path(url.split("?")[0]).suffix or ".mp3"
        dl, wav = RAW / f"{slot}_{i}{ext}", RAW / f"{slot}_{i}.wav"
        try:
            if not wav.exists():
                download_file(url, str(dl))
                if ext.lower() != ".wav": convert_audio_to_wav(str(dl), str(wav), sample_rate=48000); dl.unlink(missing_ok=True)
            cat.append({"slot": slot, "file": wav.name, "title": it.get("title"), "creator": it.get("creator"), "license": it.get("license"), "license_version": it.get("license_version"), "url": it.get("foreign_landing_url")})
            print(slot, i, it.get("title"), it.get("license"), it.get("foreign_landing_url"))
        except Exception as e: print("fail", slot, i, e)
(ROOT / "sources_openverse.json").write_text(json.dumps(cat, indent=2))
