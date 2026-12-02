#!/usr/bin/env python3
"""Download and catalog CC0 / CC-BY real SFX candidates via Openverse API."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
RAW.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT.parents[3] / "skills"))
from tools.openverse import search_audio, download_file, convert_audio_to_wav

QUERIES = [
    ("pencil", "Pencil - drawing lines", "cc0", 3),
    ("footsteps_wood", "footstep on wood foley", "cc0", 2),
    ("footsteps_tiles", "Footsteps on Tiles", "cc0", 2),
    ("kick_stone", "kicking a stone", "cc0", 2),
    ("scream_aah", "scream_male_Bram_AAH_and_OH", "cc0,pdm,by", 2),
    ("scream_ouch", "Scream Auw Ouch", "cc0,pdm,by", 2),
    ("scream_ow", "Ow oh oh oh", "cc0,pdm,by", 2),
    ("breath", "Deep Inhale & Exhale 1", "cc0", 2),
    ("boing", "Boing Spring Mouth harp downward 1", "cc0", 2),
    ("jump", "cartoon jump", "cc0,pdm,by", 3),
    ("taunt", "Cartoon Taunt tongue and lips", "cc0,pdm,by", 2),
    ("whistle_1", "Whistling Marlene_Coetzer", "cc0,pdm,by", 2),
    ("whistle_2", "whistling cemagar", "cc0,pdm,by", 2),
    ("whistle_tune", "whistle melody", "cc0,pdm,by", 4),
    ("room_tone", "room tone quiet indoor", "cc0", 3),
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
print(f"\nDone. Cataloged {len(catalog)} audio files in {ROOT / 'sources_openverse.json'}")
