---
name: openverse
description: Search, retrieve, and download CC0 and Creative Commons licensed audio tracks, SFX, Foley, ambient recordings, and reference imagery from the Openverse catalog (https://api.openverse.org/v1/). Use when you need royalty-free sound effects, background music, Foley sounds, or image references for animation and video production.
---

# Openverse API v1 Integration Skill

Use this skill to query and download openly-licensed media (CC0, PDM, CC-BY) from the **Openverse API** (`https://api.openverse.org/v1/`), which indexes hundreds of thousands of audio files (from Freesound, Jamendo, Wikimedia Commons) and visual assets.

---

## 1. Quick CLI Tool Usage

In this project, a pre-configured CLI and Python module is located at:
[`/Volumes/Salim_EX/salim/2D_animation_test/skills/tools/openverse.py`](file:///Volumes/Salim_EX/salim/2D_animation_test/skills/tools/openverse.py)

### Search Audio & SFX:
```bash
# Search for sound effects (e.g. whoosh, splat, boing, electrical hum)
python3 skills/tools/openverse.py audio "whoosh" --limit 5

# Search specifically for short SFX with CC0 license
python3 skills/tools/openverse.py audio "splat" --duration short --license cc0 --limit 5

# Download specific items (e.g. item 1 and 3) to the project's audio folder
python3 skills/tools/openverse.py audio "boing" --download 1 --dest ./reference/audio --convert-wav
```

### Search Reference Images:
```bash
# Search for CC0 or CC-BY reference photos
python3 skills/tools/openverse.py image "motherboard macro" --limit 5

# Download reference image #1
python3 skills/tools/openverse.py image "transistor to-220" --download 1 --dest ./reference/images
```

---

## 2. Python API in Video Scripts

You can also import and use Openverse directly in Python pipelines:

```python
import sys
sys.path.append("/Volumes/Salim_EX/salim/2D_animation_test/skills")

from tools.openverse import search_audio, search_images, download_file, convert_audio_to_wav

# Search for short CC0 sound effects
data = search_audio("electric spark", duration="short", license="cc0", page_size=3)

for result in data.get("results", []):
    title = result["title"]
    url = result["url"]
    print(f"Found: {title} -> {url}")
    # Download directly into project
    # download_file(url, f"./reference/audio/{result['id']}.mp3")
```

---

## 3. Direct REST Endpoints

* **Base URL:** `https://api.openverse.org/v1/`
* **Audio Search:** `GET /v1/audio/?q={query}&category=sound_effects&license=cc0&page_size=10`
* **Audio Detail:** `GET /v1/audio/{id}/`
* **Image Search:** `GET /v1/images/?q={query}&license=cc0&page_size=10`
* **License Values:** `cc0`, `pdm` (public domain), `by` (attribution), `by-sa`

