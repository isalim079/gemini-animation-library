#!/usr/bin/env python3
"""Fetch real recorded Mixkit SFX & acoustic music stems (Mixkit Free License) for 987."""
import json
import re
import subprocess
import time
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "audio" / "raw"
RAW.mkdir(parents=True, exist_ok=True)
ATTR_PATH = RAW / "attributions.json"
attrs = json.loads(ATTR_PATH.read_text(encoding="utf-8")) if ATTR_PATH.exists() else {}

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"


def fetch_mixkit_sfx(slug, idx=0):
    url = f"https://mixkit.co/free-sound-effects/{slug}/"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    # Extract (title, mp3_url) pairs or raw preview URLs
    mp3s = re.findall(r"https://assets\.mixkit\.co/active_storage/sfx/\d+/\d+-preview\.mp3", html)
    # Deduplicate preserving order
    seen = []
    for u in mp3s:
        if u not in seen:
            seen.append(u)
    if not seen:
        return None
    pick = seen[min(idx, len(seen) - 1)]
    sfx_id = re.search(r"/sfx/(\d+)/", pick).group(1)
    return pick, f"Mixkit SFX #{sfx_id} ({slug})", url


def fetch_mixkit_music(slug, idx=0):
    url = f"https://mixkit.co/free-stock-music/tag/{slug}/"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    mp3s = re.findall(r"https://assets\.mixkit\.co/music/\d+/\d+\.mp3", html)
    seen = []
    for u in mp3s:
        if u not in seen:
            seen.append(u)
    if not seen:
        return None
    pick = seen[min(idx, len(seen) - 1)]
    mid = re.search(r"/music/(\d+)/", pick).group(1)
    return pick, f"Mixkit Music #{mid} ({slug})", url


def download_wav(mp3_url, out_wav):
    tmp = out_wav.parent / f"_tmp_{out_wav.stem}.mp3"
    req = urllib.request.Request(mp3_url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as resp, open(tmp, "wb") as f:
        while True:
            ch = resp.read(65536)
            if not ch:
                break
            f.write(ch)
    res = subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", str(tmp), "-ar", "48000", "-ac", "2", "-c:a", "pcm_s24le", str(out_wav)],
        capture_output=True, text=True,
    )
    tmp.unlink(missing_ok=True)
    return res.returncode == 0 and out_wav.exists() and out_wav.stat().st_size > 8000


SFX_MAP = [
    ("wind_storm", "wind", 0),
    ("thunder_distant", "thunder", 1),
    ("thunder_crack", "thunder", 0),
    ("sub_thud", "impact", 0),
    ("stamp_paper", "wood", 0),
    ("cloth_flap", "whoosh", 2),
    ("marker_paper", "writing", 0),
    ("metal_creak", "metal", 1),
    ("jungle_ambience", "jungle", 0),
    ("leaf_rustle", "footsteps", 1),
    ("page_flip", "paper", 0),
    ("frog_call", "frog", 0),
    ("stream_water", "water", 1),
    ("river_water", "river", 0),
    ("rain_foliage", "rain", 0),
    ("wood_chime", "bell", 2),
    ("breath_in", "breath", 0),
    ("dawn_birds", "birds", 0),
    ("crowd_murmur", "crowd", 1),
    ("water_cup", "pour", 0),
    ("paddle_water", "splash", 1),
    ("wood_knock", "wood", 1),
    ("kalimba", "harp", 0),
    ("room_tone", "ambient", 0),
]

MUSIC_MAP = [
    ("felt_piano", "piano", 0),
    ("harp_calm", "calm", 0),
]

for key, slug, idx in SFX_MAP:
    out_wav = RAW / f"{key}.wav"
    if out_wav.exists() and key in attrs:
        print(f"SKIP {key}", flush=True)
        continue
    try:
        hit = fetch_mixkit_sfx(slug, idx)
        if hit and download_wav(hit[0], out_wav):
            attrs[key] = {"title": hit[1], "creator": "Mixkit", "license": "Mixkit Sound Effects Free License", "url": hit[2], "asset_url": hit[0]}
            ATTR_PATH.write_text(json.dumps(attrs, indent=2), encoding="utf-8")
            print(f"OK   {key:16s} -> {hit[1]}", flush=True)
        else:
            print(f"MISS {key:16s} ({slug})", flush=True)
    except Exception as e:
        print(f"ERR  {key:16s}: {e}", flush=True)
    time.sleep(0.25)

for key, slug, idx in MUSIC_MAP:
    out_wav = RAW / f"{key}.wav"
    if out_wav.exists() and key in attrs:
        print(f"SKIP {key}", flush=True)
        continue
    try:
        hit = fetch_mixkit_music(slug, idx)
        if hit and download_wav(hit[0], out_wav):
            attrs[key] = {"title": hit[1], "creator": "Mixkit", "license": "Mixkit Stock Music Free License", "url": hit[2], "asset_url": hit[0]}
            ATTR_PATH.write_text(json.dumps(attrs, indent=2), encoding="utf-8")
            print(f"OK   {key:16s} -> {hit[1]}", flush=True)
        else:
            print(f"MISS {key:16s} ({slug})", flush=True)
    except Exception as e:
        print(f"ERR  {key:16s}: {e}", flush=True)
    time.sleep(0.25)

print(f"DONE: {len(attrs)}/{len(SFX_MAP)+len(MUSIC_MAP)} Mixkit real recordings downloaded.", flush=True)
