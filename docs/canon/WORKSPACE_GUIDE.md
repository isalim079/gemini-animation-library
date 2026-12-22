# WORKSPACE GUIDE — Where Everything Lives

> **PROTECTED: ask before editing.** Every agent follows this file. Before changing, moving, renaming or deleting it, ask the owner and wait for a clear yes. Ideas for changes go in `docs/canon_change_requests.md`.

Root: `/Volumes/Salim_EX/salim/2D_animation_test` (APFS external drive).

## 1. Folder map

```text
2D_animation_test/
├── AGENTS.md  CLAUDE.md  GEMINI.md     ← agent entry points (protected)
├── README.md                           ← setup and CLI
├── docs/
│   ├── canon/                          ← protected canon: start here
│   │   ├── README.md                   ← index and reading order
│   │   ├── MASTER_PROMPT.md            ← copy-paste prompt for any agent
│   │   ├── DIRECTOR_BIBLE.md           ← shared three.js film craft
│   │   ├── WORKSPACE_GUIDE.md          ← this file
│   │   └── PROTECTED_FILES.txt         ← ask the owner before editing these
│   ├── canon_change_requests.md        ← agents write proposals here
│   ├── DOCUMENTATION.md  TOOLS_AND_SKILLS_GUIDE.md
│   └── master_prompt.md                ← legacy Timber prompt (superseded)
├── mind_fable/        (@mindFable079)  STYLE_SHEET.md (2D)  characters/ stories/ voice_profile/ research/ output_video→
├── tiny_transistor/                    STYLE_SHEET.md (3D)  characters/ stories/ output_video→
├── big_brother/       (@bigBrother079) STYLE_SHEET.md  MASTER_PROMPT.md  BigBrother-Film-Style.md  channel.json  characters/  stories/
├── other_projects/                     standalone projects, references, archive
├── output_video/<channel>/<rev>_<dd-mmm-yy>_<slug>/   ← final deliverables (git-ignored)
└── skills/
    ├── lemo-opuscar/      three.js r170 (node_modules/three), playwright-core, .venv (Python, uv-managed)
    ├── earshot/           audio realism and loudness QA
    ├── Qwen3-TTS/         voice synthesis
    ├── librosa/           audio analysis (timing, RMS)
    ├── rea-video/         benchmark video breakdowns
    ├── sfx_library/       local real SFX
    └── tools/             openverse.py (CC0/CC BY sound search)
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

**Big Brother** uses the actual repository root containing `AGENTS.md`, independent of the legacy path above. Run `python3 skills/big-brother-shots/scripts/check_reference.py` there. Read [the channel prompt](../../big_brother/MASTER_PROMPT.md) for study 981, its Canvas workflow and delivery commands. The general Shorts commands below belong to the vertical template. Use `output_video/big_brother/<story-folder>/` directly.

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

**Voices:** see `mind_fable/voice_profile/VOICE_PROFILE.md` and [Big Brother section 8](../../big_brother/STYLE_SHEET.md#8-dialogue-and-qwen3-tts-voice-direction). For Big Brother use the documented reference and transcript instead of the example presets below.
On Apple `mps`: `dtype=torch.float32`, `language="english"`, lower-case speaker names `ryan` / `aiden`.

**Headless Chrome:** `/Applications/Google Chrome.app`, flags `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`. Pages must be served over HTTP (the render scripts do this).

**zsh:** always `${VAR}`, never `$VAR:l`.

## 5. Git

- `output_video/`, `out/`, `voice/`, media files, `research/`, `.venv/`, `node_modules/` are git-ignored.
- Commit only when the user asks. Never commit secrets (`.env`, credentials).

## 6. Protected files

- The paths in `docs/canon/PROTECTED_FILES.txt` are protected by rule: **agents ask the owner and wait for a clear yes before editing, moving, renaming or deleting them.** A yes covers only the change asked about.
- Claude Code also asks for confirmation on these paths (`ask` rules in `.claude/settings.json`).
- Proposals that can't be answered right away go in `docs/canon_change_requests.md`.
