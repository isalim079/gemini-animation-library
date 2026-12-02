#!/usr/bin/env python3
"""Download & catalog real CC0 / CC-BY period Foley & era SFX via Openverse API for 1947 Origin Short."""
import json
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
RAW.mkdir(parents=True, exist_ok=True)
sys.path.insert(0, str(ROOT.parents[3] / "skills"))
from tools.openverse import search_audio, download_file, convert_audio_to_wav

QUERIES = [
    ("paper_crumple", "paper crumple ball", "cc0,pdm,by", 3),
    ("paper_flip", "page turn calendar", "cc0", 3),
    ("switch_click", "metal toggle switch click", "cc0", 3),
    ("radio_static", "vintage radio tuning static", "cc0,pdm,by", 3),
    ("phone_ring", "vintage rotary telephone ring", "cc0,pdm,by", 3),
    ("computer_relay", "vintage computer beep mechanical", "cc0,pdm,by", 3),
    ("smart_chime", "glass notification chime ping", "cc0", 3),
    ("space_hum", "deep space drone ambience", "cc0,pdm,by", 3),
    ("gasp_shock", "man gasp surprised breath", "cc0,pdm,by", 3),
    ("crowd_murmur", "small room applause murmur", "cc0,pdm,by", 3),
    ("oscilloscope_buzz", "60hz electrical hum buzz", "cc0", 3),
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
