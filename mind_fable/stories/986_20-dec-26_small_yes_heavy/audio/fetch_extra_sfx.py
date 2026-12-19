#!/usr/bin/env python3
"""Fetch the two missing real recordings for 986: phone vibration buzz + glass crack/shatter (Mixkit)."""
import json
import re
import subprocess
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "audio" / "raw"
ATTR_PATH = RAW / "attributions.json"
attrs = json.loads(ATTR_PATH.read_text(encoding="utf-8")) if ATTR_PATH.exists() else {}
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"


def list_sfx(slug):
    url = f"https://mixkit.co/free-sound-effects/{slug}/"
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    html = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "ignore")
    # find item blocks: title near id
    mp3s = re.findall(r"https://assets\.mixkit\.co/active_storage/sfx/(\d+)/\1-preview\.mp3", html)
    seen = []
    for m in mp3s:
        if m not in seen:
            seen.append(m)
    out = []
    for sid in seen[:12]:
        # try to locate a nearby title
        m = re.search(rf'sfx/{sid}/{sid}-preview\.mp3[^<]*.*?alt="([^"]+)"', html, re.S)
        title = m.group(1)[:60] if m else ""
        out.append((sid, title))
    return url, out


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
    return res.returncode == 0 and out_wav.exists() and out_wav.stat().st_size > 4000


for slug in ["phone", "vibration", "cell-phone", "glass", "broken-glass", "glass-break", "window-break"]:
    try:
        url, items = list_sfx(slug)
        print(slug, "->", items[:10], flush=True)
    except Exception as e:
        print(slug, "ERR", e, flush=True)
