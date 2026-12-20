#!/usr/bin/env python3
"""Collect real Mixkit Foley/ambience WAVs for Big Brother: The Empty Chair.
Reuses verified Mixkit WAVs already in 990_19-dec-26_fathers_shoes and 986_20-dec-26_small_yes_heavy,
and downloads chair_scrape.wav + phone_ring.wav from Mixkit if missing.
"""
import json
import shutil
import subprocess
from pathlib import Path
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parent
RAW = ROOT / "raw"
RAW.mkdir(parents=True, exist_ok=True)
WS = ROOT.parent.parent.parent.parent

BB990 = WS / "big_brother" / "stories" / "990_19-dec-26_fathers_shoes" / "audio" / "raw"
MF986 = WS / "mind_fable" / "stories" / "986_20-dec-26_small_yes_heavy" / "audio" / "raw"

REUSE = {
    "room_tone.wav": BB990 / "room_tone.wav",
    "clock_tick.wav": BB990 / "clock_tick.wav",
    "teacup_spoon.wav": BB990 / "teacup_spoon.wav",
    "door_creak.wav": BB990 / "door_creak.wav",
    "footsteps.wav": BB990 / "footsteps.wav",
    "street_traffic.wav": BB990 / "street_traffic.wav",
    "shot12_piano.wav": BB990 / "shot12_piano.wav",
    "rain_foliage.wav": MF986 / "rain_foliage.wav",
    "thunder_distant.wav": MF986 / "thunder_distant.wav",
    "water_cup.wav": MF986 / "water_cup.wav",
    "wood_knock.wav": MF986 / "wood_knock.wav",
    "phone_buzz.wav": MF986 / "phone_buzz.wav",
    "breath_in.wav": MF986 / "breath_in.wav",
    "metal_creak.wav": MF986 / "metal_creak.wav",
    "felt_piano.wav": MF986 / "felt_piano.wav",
}

attributions = {}
for name, src in REUSE.items():
    dst = RAW / name
    if src.exists():
        shutil.copy2(src, dst)
        attributions[name] = {"source": "Mixkit Free Sound Effects / Free Stock Music", "license": "Mixkit Free License", "reused_from": str(src.relative_to(WS))}
        print(f"OK reuse {name}")
    else:
        print(f"MISS reuse {name} ({src})")

# Optional fresh Mixkit downloads for chair scrape & phone ringtone
EXTRA_URLS = {
    "chair_scrape.wav": "https://assets.mixkit.co/active_storage/sfx/2402/2402-preview.mp3",
    "phone_ring.wav": "https://assets.mixkit.co/active_storage/sfx/1359/1359-preview.mp3",
}
for name, url in EXTRA_URLS.items():
    dst = RAW / name
    if dst.exists() and dst.stat().st_size > 8000:
        attributions[name] = {"source": url, "license": "Mixkit Free License"}
        print(f"OK cached {name}")
        continue
    try:
        tmp = RAW / (name + ".mp3")
        req = Request(url, headers={"User-Agent": "Mozilla/5.0"})
        with urlopen(req, timeout=20) as r:
            tmp.write_bytes(r.read())
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(dst)], check=True)
        tmp.unlink(missing_ok=True)
        attributions[name] = {"source": url, "license": "Mixkit Free License"}
        print(f"OK downloaded {name}")
    except Exception as e:
        print(f"WARN download {name}: {e} (will fallback cleanly in build_audio.py)")

(RAW / "attributions.json").write_text(json.dumps(attributions, indent=2), encoding="utf-8")
print(f"DONE collecting {len(attributions)} real SFX assets.")
