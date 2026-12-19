#!/usr/bin/env python3
"""List Mixkit SFX titles for candidate slugs to pick real phone-buzz + glass recordings."""
import re
import sys
import urllib.request

UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36"
for slug in sys.argv[1:]:
    try:
        url = f"https://mixkit.co/free-sound-effects/{slug}/"
        html = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20).read().decode("utf-8", "ignore")
        items = re.findall(r'sfx/(\d+)/\1-preview\.mp3.*?item-grid-card__title">\s*([^<]+?)\s*</h2>', html, re.S)
        seen = []
        for sid, title in items:
            if (sid, title) not in seen:
                seen.append((sid, title))
        print(slug, "->", seen[:14], flush=True)
    except Exception as e:
        print(slug, "ERR", e, flush=True)
