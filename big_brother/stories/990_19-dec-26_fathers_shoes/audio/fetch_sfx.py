#!/usr/bin/env python3
"""Fetch real recorded Mixkit Foley & Shot-12 piano recordings for Big Brother 990 (Father's Shoes)."""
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
    html = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20).read().decode("utf-8", "ignore")
    seen = []
    for u in re.findall(r"https://assets\.mixkit\.co/active_storage/sfx/\d+/\d+-preview\.mp3", html):
        if u not in seen:
            seen.append(u)
    if not seen:
        return None
    pick = seen[min(idx, len(seen) - 1)]
    sid = re.search(r"/sfx/(\d+)/", pick).group(1)
    return pick, f"Mixkit SFX #{sid} ({slug})", url


def fetch_mixkit_music(slug, idx=0):
    url = f"https://mixkit.co/free-stock-music/tag/{slug}/"
    html = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20).read().decode("utf-8", "ignore")
    seen = []
    for u in re.findall(r"https://assets\.mixkit\.co/music/\d+/\d+\.mp3", html):
        if u not in seen:
            seen.append(u)
    if not seen:
        return None
    pick = seen[min(idx, len(seen) - 1)]
    mid = re.search(r"/music/(\d+)/", pick).group(1)
    return pick, f"Mixkit Music #{mid} ({slug})", url


def download_wav(mp3_url, out_wav):
    tmp = out_wav.parent / f"_tmp_{out_wav.stem}.mp3"
    with urllib.request.urlopen(urllib.request.Request(mp3_url, headers={"User-Agent": UA}), timeout=30) as r, open(tmp, "wb") as f:
        while True:
            ch = r.read(65536)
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
    ("room_tone", "ambient", 0),
    ("door_creak", "door", 0),
    ("morning_birds", "birds", 0),
    ("footsteps", "footsteps", 0),
    ("teacup_spoon", "glass", 1),
    ("clock_tick", "clock", 0),
    ("rickshaw_bell", "bicycle", 0),
    ("kids_laugh", "laugh", 2),
    ("street_traffic", "traffic", 0),
    ("work_breath", "breath", 0),
    ("shop_fan", "fan", 0),
    ("shoe_box", "box", 0),
    ("money_paper", "paper", 1),
    ("cloth_rub", "brush", 0),
    ("night_crickets", "crickets", 0),
    ("school_bell", "bell", 0),
    ("bag_set", "bag", 0),
]

MUSIC_MAP = [
    ("shot12_piano", "piano", 1),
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
    time.sleep(0.2)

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

print(f"DONE: {len(attrs)}/{len(SFX_MAP)+len(MUSIC_MAP)} Mixkit real recordings downloaded.", flush=True)
