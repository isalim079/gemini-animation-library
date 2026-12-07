# WORKSPACE GUIDE — Where Everything Lives

> **READ-ONLY CANON.** Locked by the owner. Agents read it; they never edit, move or delete it.

Root: `/Volumes/Salim_EX/salim/2D_animation_test` (APFS external drive).

## 1. Folder map

```text
2D_animation_test/
├── AGENTS.md  CLAUDE.md  GEMINI.md     ← agent entry points (locked)
├── README.md                           ← setup and CLI
├── docs/
│   ├── canon/                          ← LOCKED canon: start here
│   │   ├── README.md                   ← index and reading order
│   │   ├── MASTER_PROMPT.md            ← copy-paste prompt for any agent
│   │   ├── DIRECTOR_BIBLE.md           ← shared three.js film craft
│   │   ├── WORKSPACE_GUIDE.md          ← this file
│   │   ├── LOCKED_FILES.txt            ← what the lock protects
│   │   └── channels/                   ← one style sheet per channel
│   ├── canon_change_requests.md        ← agents write proposals here (NOT locked)
│   ├── DOCUMENTATION.md  TOOLS_AND_SKILLS_GUIDE.md
│   └── master_prompt.md                ← legacy Timber prompt (superseded)
├── mind_fable/        (@mindFable079)  characters/ stories/ voice_profile/ research/ output_video→
├── tiny_transistor/                    characters/ stories/ output_video→
├── big_brother/       (@bigBrother079) characters/ stories/ voice_profile/ research/ output_video→
├── other_projects/                     standalone projects, references, archive
├── output_video/<channel>/<rev>_<dd-mmm-yy>_<slug>/   ← final deliverables (git-ignored)
└── skills/
    ├── lemo-opuscar/      three.js r170 (node_modules/three), playwright-core, .venv (Python, uv-managed)
    ├── earshot/           audio realism and loudness QA
    ├── Qwen3-TTS/         voice synthesis
    ├── librosa/           audio analysis (timing, RMS)
    ├── rea-video/         benchmark video breakdowns
    ├── sfx_library/       local real SFX
    └── tools/             openverse.py (CC0/CC BY sound search), canon_lock.sh
```

## 2. Naming

- **Story folders:** `<channel>/stories/<rev>_<dd-mmm-yy>_<slug>/`
  - `<rev>` counts **down** from 999, so the newest sorts first: `ls <channel>/stories | sort | head -1`, then subtract 1.
  - `<dd-mmm-yy>` is lower-case, e.g. `08-dec-26`. Use the planned publish date.
  - `<slug>` is lower-case snake_case, ≤ 4 words.
- **Output folders:** the same name under `output_video/<channel>/`.
- **Video file:** `Title_Case_With_Underscores.mp4`.
- Story files: `<slug>.md` or `story.md`, `timeline.json`, `lines.json`, `scene.json`, `film.js`, `index.html`, `CREDITS.md`, `publish_guide.md`, folders `audio/ voice/ qa/ out/`.

## 3. What goes where

| Thing | Location |
|---|---|
| Source code, script, timeline, voice lines | The story folder |
| Downloaded SFX for one story | `<story>/audio/raw/` (+ licence in `CREDITS.md`) |
| QA stills, contact sheets, earshot sheet | `<story>/qa/` |
| Intermediate renders | `<story>/out/` (git-ignored) |
| Finals | `output_video/<channel>/<story-folder>/`, symlinked back into the story folder with relative links (`../../../output_video/...`) |
| Benchmark downloads | `<channel>/research/` (git-ignored) |
| Temp files | The story's `out/`, never the repo root |

Never put files in the repo root. Never edit another story's folder to make a new one; copy it.

## 4. Commands that work here

```bash
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"      # ffmpeg 9 lives in /opt/homebrew/bin
PY=skills/lemo-opuscar/.venv/bin/python                   # Python with qwen-tts, librosa, numpy, pillow, soundfile
uv pip install --python skills/lemo-opuscar/.venv/bin/python <pkg>   # the venv has no pip

# inside a story folder
node qa/render_short.mjs --stills 0,1.5,3,4.5        # QA stills → qa/stills/t_<t>.jpg
node qa/render_short.mjs --video                     # 60 fps render → out/picture.mp4 (headless Chrome, Metal GPU)
node qa/cover.mjs                                    # qa/Cover.jpg via window.renderCover(t)
zsh qa/finalize.sh                                   # loudnorm mux + deliverables + symlinks
$PY qa/qa_audio.py                                   # earshot audit → qa/earshot_sheet.png
ffprobe -v error -show_entries stream=width,height,r_frame_rate,codec_name -of csv=p=0 out/final_short.mp4
ffmpeg -i out/final_short.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "I:|Peak:"   # loudness check

python3 skills/tools/openverse.py --help             # search CC0 / CC BY sounds
```

**Voices:** see `mind_fable/voice_profile/VOICE_PROFILE.md` and `big_brother/voice_profile/VOICE_PROFILE.md`.
On Apple `mps`: `dtype=torch.float32`, `language="english"`, lower-case speaker names `ryan` / `aiden`.

**Headless Chrome:** `/Applications/Google Chrome.app`, flags `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`. Pages must be served over HTTP (the render scripts do this).

**zsh:** always `${VAR}`, never `$VAR:l`.

## 5. Git

- `output_video/`, `out/`, `voice/`, media files, `research/`, `.venv/`, `node_modules/` are git-ignored.
- Commit only when the user asks. Never commit secrets (`.env`, credentials).

## 6. The canon lock

- Files listed in `docs/canon/LOCKED_FILES.txt` carry the macOS **system-immutable** flag (`schg`). Nobody can change, rename or delete them, not even the owner, until the owner runs `sudo skills/tools/canon_lock.sh unlock` and types the Mac password.
- **Agents never try to unlock, copy-over, rename around, or work around the lock.** If an agent believes canon should change, it appends an entry to `docs/canon_change_requests.md` and tells the user.
- `skills/tools/canon_lock.sh status` and `verify` are read-only and safe for anyone to run.
