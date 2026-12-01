#!/usr/bin/env python3
"""Download & catalog real CC0 / CC-BY SFX via Openverse API for Dec 3 Vacuum Tube Short."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
RAW.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT.parents[3] / "skills"))
from tools.openverse import search_audio, download_file, convert_audio_to_wav

QUERIES = [
    ("electric_hum", "electricity buzz hum", "cc0", 3),
    ("electric_spark", "electric zap spark", "cc0,pdm,by", 3),
    ("sizzle", "steam hiss hot", "cc0,pdm,by", 2),
    ("gasp", "gasp surprised", "cc0,pdm,by", 3),
    ("evil_laugh", "evil laugh", "cc0,pdm,by", 4),
    ("chuckle", "sinister chuckle", "cc0,pdm,by", 3),
    ("idea_ding", "bell ding", "cc0", 3),
    ("power_up", "power up energy", "cc0,pdm,by", 3),
    ("whistle_happy", "happy whistling", "cc0,pdm,by", 3),
    ("hero_fanfare", "victory chime", "cc0", 2),
]

catalog = []
for slot, query, lic, limit in QUERIES:
    print(f"\n=== {slot}: {query} ===")
    try:
        res = search_audio(query, duration="short", license=lic, page_size=limit)
    except Exception as e:
        print(f"Search error for {slot}: {e}")
        continue
    items = res.get("results", [])
    if not items and lic != "cc0,pdm,by":
        res = search_audio(query, duration="short", license="cc0,pdm,by", page_size=limit)
        items = res.get("results", [])
    for idx, item in enumerate(items[:2]):
        url = item.get("url")
        if not url:
            continue
        ext = Path(url.split("?")[0]).suffix or ".mp3"
        dl_path = RAW / f"{slot}_{idx}{ext}"
        wav_path = RAW / f"{slot}_{idx}.wav"
        try:
            if not wav_path.exists():
                download_file(url, str(dl_path))
                if ext.lower() != ".wav":
                    convert_audio_to_wav(str(dl_path), str(wav_path), sample_rate=48000)
                    dl_path.unlink(missing_ok=True)
            entry = {
                "slot": slot,
                "idx": idx,
                "file": wav_path.name,
                "title": item.get("title"),
                "creator": item.get("creator"),
                "license": item.get("license"),
                "license_version": item.get("license_version"),
                "foreign_landing_url": item.get("foreign_landing_url"),
                "url": url,
                "duration_ms": item.get("duration"),
            }
            catalog.append(entry)
            print(f"  Saved {wav_path.name} ({entry['license']}) - {entry['title']}")
        except Exception as e:
            print(f"  Failed {url}: {e}")

(ROOT / "sources_openverse.json").write_text(json.dumps(catalog, indent=2))
print(f"\nDone. Cataloged {len(catalog)} files in {ROOT / 'sources_openverse.json'}")
