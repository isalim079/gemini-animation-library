#!/usr/bin/env python3
"""Add phone_buzz (Freesound CC0) and glass_break (Mixkit #759) attributions and print the 986 raw list."""
import json
import re
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "audio" / "raw"
ATTR = RAW / "attributions.json"
attrs = json.loads(ATTR.read_text(encoding="utf-8"))

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"


def mixkit_title(slug, sid):
    url = f"https://mixkit.co/free-sound-effects/{slug}/"
    html = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20).read().decode("utf-8", "ignore")
    i = html.find(f"sfx/{sid}/{sid}-preview.mp3")
    blk = html[i : i + 6000]
    m = re.search(r'item-grid-card__title">\s*([^<]+?)\s*</h2>', blk)
    return m.group(1) if m else "?"


title759 = mixkit_title("glass", "759")
print("mixkit 759 title:", title759)

attrs["phone_buzz"] = {
    "title": "Phone vibration",
    "creator": "Breviceps (Freesound #515295)",
    "license": "CC0 1.0 Universal (Public Domain Dedication)",
    "url": "https://freesound.org/people/Breviceps/sounds/515295/",
    "asset_url": "https://cdn.freesound.org/previews/515/515295_9159316-hq.mp3",
}
attrs["glass_break"] = {
    "title": f"Mixkit SFX #759 ({title759})",
    "creator": "Mixkit",
    "license": "Mixkit Sound Effects Free License",
    "url": "https://mixkit.co/free-sound-effects/glass/",
    "asset_url": "https://assets.mixkit.co/active_storage/sfx/759/759-preview.mp3",
}
ATTR.write_text(json.dumps(attrs, indent=2), encoding="utf-8")
wavs = sorted(p.stem for p in RAW.glob("*.wav"))
print("wavs:", len(wavs), wavs)
print("attr keys:", len(attrs), "missing attr:", [w for w in wavs if w not in attrs])
print("attr entries sample:", json.dumps({k: attrs[k] for k in ("room_tone", "felt_piano", "harp_calm", "kalimba", "wood_chime", "breath_in")}, indent=1))
