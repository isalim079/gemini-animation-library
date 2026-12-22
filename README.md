# 2D Animation Studio & Antigravity Pipeline

A complete, Antigravity-ready production workspace for creating **9:16 (1080×1920)** YouTube Shorts and 2D animated stories—combining **60 fps HTML5 Canvas/SVG vector animation** (rendered via headless Chrome), **Python/Pillow & Krita workflows**, **real recorded SFX** (Openverse CC0/CC-BY + `real-sfx` + `earshot` QA), **neural voiceovers** (`Qwen3-TTS` / `edge-tts` + `librosa`), and YouTube-ready **`-14.0 LUFS`** FFmpeg mastering.

> **Agents start at [`docs/canon/README.md`](docs/canon/README.md).** It holds the master prompt ([`docs/canon/MASTER_PROMPT.md`](docs/canon/MASTER_PROMPT.md)) and the shared three.js [`DIRECTOR_BIBLE.md`](docs/canon/DIRECTOR_BIBLE.md). Each channel folder has its own `STYLE_SHEET.md`: [`tiny_transistor/`](tiny_transistor/STYLE_SHEET.md) (full 3D), [`mind_fable/`](mind_fable/STYLE_SHEET.md) (2D on a multiplane camera), [`big_brother/`](big_brother/STYLE_SHEET.md) (illustrated 2D drama with selective motion). These files are **protected**: agents ask the owner before editing them (list in [`docs/canon/PROTECTED_FILES.txt`](docs/canon/PROTECTED_FILES.txt)).

---

## 1. Repository Architecture

```text
2D_animation_test/
├── AGENTS.md                           # Workspace conventions read automatically by Antigravity
├── README.md                           # Setup, Antigravity usage & CLI reference (this file)
├── .agents/skills/                     # Workspace-scoped Antigravity skills (real-sfx, real-sound, earshot, openverse)
│
├── output_video/                       # (Git-ignored) ALL final exported MP4s, SFX stems, covers & credits
│   ├── mind_fable/                     # Final videos, covers & publish guides for @mindFable079 (Zico)
│   │   └── 02-dec-26_checker_shadow/   # Your_Eyes_Lie_About_These_Squares.mp4, Cover.jpg, Thumbnail_16x9.jpg, publish_guide.md
│   ├── tiny_transistor/
│   │   ├── 01-dec-26_line_short/       # Tiny_Transistor_Line_Short.mp4 (60fps), _sfx.wav, Cover.jpg, CREDITS.md
│   │   ├── 19-nov-26_the_tiny_transistor/
│   │   └── 16-nov-26_archive/
│   └── other_shorts/                   # Standalone Shorts (poor_garifield, why_your_phone_gets_hot, jensen_huang)
│
├── mind_fable/                         # Channel root for @mindFable079 (Zico)
│   ├── characters/                     # Zico_Character_Design_Sheet.jpg
│   ├── STYLE_GUIDE.md                  # Visual, caption, Zico rigging & export rules for @mindFable079
│   ├── voice_profile/                  # Qwen3-TTS voice specs, ref_narrator.wav, ref_zico.wav & CLI helper
│   ├── output_video -> ../output_video/mind_fable
│   └── stories/                        # <dd-mmm-yy>_<story_slug>/ (e.g. 02-dec-26_checker_shadow)
│
├── tiny_transistor/                    # Series root for "The Tiny Transistor"
│   ├── characters/                     # Character design sheets (T1 MOSFET, C1 Capacitor)
│   ├── output_video -> ../output_video/tiny_transistor
│   └── stories/
│       ├── 01-dec-26_line_short/       # line_short.md, index.html, timeline.json, audio/, qa/, Tiny_Transistor_Line_Short.mp4
│       ├── 19-nov-26_v2/               # Offline Pillow 2D cel-shaded version
│       ├── 18-nov-26_v1/               # Google Flow + narrated revision version
│       └── 16-nov-26_archive/
│
├── other_projects/                     # Non-Tiny-Transistor projects, catzz_characters/, reference/ clips
│
├── skills/                             # Engines, submodules, SFX library & CLI helpers
│   ├── lemo-opuscar/                   # Chrome/Playwright 60fps renderer (video.mjs, still.mjs) & mux.sh
│   ├── earshot/                        # Objective audio QA (CLAP/AST realness, sync, LUFS, spectrogram sheets)
│   ├── Qwen3-TTS/                      # Local neural TTS, VoiceDesign & 3-second voice cloning
│   ├── librosa/                        # Speech-energy & beat alignment for captions
│   ├── rea-video/                      # Shot-by-shot reference video analyzer
│   ├── youtube-scout/                  # YouTube topic/hook/comment research workbook generator
│   ├── flow-mcp/                       # Local copy of Google Flow MCP server (git-ignored)
│   ├── sfx_library/                    # Real recorded SFX bank for real-sfx
│   ├── tools/openverse.py              # Openverse API v1 CC0/CC-BY audio & image downloader
│   ├── timber-shorts-skill/            # Reusable 2D Shorts skill template
│   └── visual-skills/                  # Image/video prompting references
│
└── docs/                               # Deep-dive docs (DOCUMENTATION.md, TOOLS_AND_SKILLS_GUIDE.md, master_prompt.md)
```

---

## 2. System Requirements & What to Install

### Core System Tools

| Tool | Purpose | Install (macOS Homebrew) |
| :--- | :--- | :--- |
| **Git** | Repo & submodules (`git --version`) | `brew install git` |
| **FFmpeg 7+ (`ffmpeg` / `ffprobe`)** | Video encoding, audio conversion, two-pass `-14 LUFS` mastering | `brew install ffmpeg` |
| **Node.js 20+ & npm** | Playwright/Chrome frame rendering & `flow-mcp` | `brew install node` |
| **Python 3.10+ & `uv`** | Audio mixing, `earshot`, `librosa`, `Qwen3-TTS`, `rea-video` | `brew install python uv` |
| **Google Chrome** | Headless HTML5 Canvas/SVG 60fps rendering (`PLAYWRIGHT_CHROME`) | `brew install --cask google-chrome` |
| **GitHub CLI (`gh`)** *(optional)* | Repo/PR workflows and fetching assets | `brew install gh` |
| **Krita + `cli-anything-krita`** *(optional)* | Headless Krita layer/filter/export automation & hand-drawn frames | `brew install --cask krita` |

Verify core tools:
```bash
ffmpeg -version && ffprobe -version && node -v && python3 --version && uv --version
```

### Setting Up Project Environments (from repo root)

1. **Clone with submodules:**
   ```bash
   git clone --recurse-submodules https://github.com/isalim079/gemini-animation-library.git
   cd gemini-animation-library
   ```

2. **Node rendering dependencies (`skills/lemo-opuscar`):**
   ```bash
   cd skills/lemo-opuscar && npm install && cd ../..
   ```
   *(If you already have `/Applications/Google Chrome.app` installed, you do not need to download a separate Chromium binary—set `PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"` when running `video.mjs` or `still.mjs`.)*

3. **Python environments (managed with `uv`):**
   * **Main rendering & audio env (`skills/lemo-opuscar/.venv`):**
     ```bash
     uv venv skills/lemo-opuscar/.venv --python 3.12
     uv pip install --python skills/lemo-opuscar/.venv/bin/python \
       pillow numpy scipy soundfile librosa edge-tts pyloudnorm matplotlib
     uv pip install --python skills/lemo-opuscar/.venv/bin/python -e skills/Qwen3-TTS
     ```
   * **Reference video analyzer (`skills/rea-video/.venv`):**
     ```bash
     uv venv skills/rea-video/.venv --python 3.12
     uv pip install --python skills/rea-video/.venv/bin/python -e skills/rea-video
     ```
   * **Optional `cli-anything-krita` harness** *(requires Krita installed)*:
     ```bash
     uv tool install "git+https://github.com/HKUDS/CLI-Anything.git#subdirectory=krita/agent-harness"
     ```

4. **Configure `real-sfx` library path** *(already configured for this machine in `.agents/skills/real-sfx/config.json`)*:
   ```bash
   python3 .agents/skills/real-sfx/scripts/setup.py check
   # If setting up on a new machine:
   python3 .agents/skills/real-sfx/scripts/setup.py add-library main "$(pwd)/skills/sfx_library" --index
   ```

---

## 3. Using This Project with Antigravity

Open `/Volumes/Salim_EX/salim/2D_animation_test` as your workspace in **Antigravity**. Antigravity automatically loads:
- **Workspace Rules:** [`AGENTS.md`](./AGENTS.md) (keeps outputs in `output_video/`, story source files in `tiny_transistor/stories/<dd-mmm-yy>_<story_slug>/`, and engines in `skills/`).
- **Workspace Skills (`.agents/skills/`):** `real-sfx`, `real-sound`, `earshot`, `openverse`.
- **Global Skills (`~/.gemini/config/skills/` / `~/.agents/skills/`):** `video-motion-director`, `lemo-opuscar`, `qwen3-tts`, `librosa`, `rea-video`, `cli-anything-krita`, `image`, `video`, `scout`, etc.

### Recommended Skills & When Antigravity Uses Them

| Skill | Role in Production |
| :--- | :--- |
| **`video-motion-director`** | Breaks your story idea into a retention-focused beat sheet, timing map, camera choreography & QA checklist |
| **`openverse`** | Searches & downloads CC0 / CC-BY real Foley, screams, whistling, footsteps & ambient beds via `skills/tools/openverse.py` |
| **`earshot`** | Audits every sound trim (`find`, `describe`, `realness`), checks frame sync (`timeline`, `sheet`), and catches silence/gaps |
| **`real-sfx` / `real-sound`** | Places real recorded SFX on exact frames without doubling or synthetic artifacts, and generates `CREDITS.md` |
| **`lemo-opuscar`** | Renders 60 fps HTML5 Canvas/SVG scenes via `video.mjs` / `still.mjs` and masters audio to `-14 LUFS` via `mux.sh` |
| **`qwen3-tts` / `librosa`** | Generates expressive neural voiceovers / character voices and aligns word-level pop captions *(when narration is needed)* |
| **`rea-video`** | Reverse-engineers reference videos shot-by-shot into pacing/style specs |
| **`cli-anything-krita`** | Automates Krita project layers, filters, and `.kra` frame exports |

### Optional: Google Flow MCP (for AI Video/Stills)
If using `flow` MCP tools (`~/.gemini/config/mcp_config.json`), launch Flow login with a dedicated Chrome profile so it doesn't collide with your everyday browser (see [`docs/TOOLS_AND_SKILLS_GUIDE.md`](./docs/TOOLS_AND_SKILLS_GUIDE.md)):
```bash
FLOW_MCP_USE_DEFAULT_PROFILE=false npm run login
```

### How to Prompt Antigravity for a New Short
Give Antigravity a script or beat-by-beat idea and specify the **target channel/series**:
1. **Channel / Character:**
   - **MindFable (`@mindFable079`):** Follows [`mind_fable/STYLE_GUIDE.md`](./mind_fable/STYLE_GUIDE.md) and [`mind_fable/voice_profile/VOICE_PROFILE.md`](./mind_fable/voice_profile/VOICE_PROFILE.md) (Zico character sheet, dual Narrator `ryan` + Zico `aiden` voices, `>= 28 px` word-pop captions, seamless loop).
   - **Tiny Transistor (`T1`):** Uses [`tiny_transistor/characters/T1 Transistor Character Design Sheet.png`](./tiny_transistor/characters/T1%20Transistor%20Character%20Design%20Sheet.png) (non-narrated physical comedy + SFX).
   - **Big Brother (`@bigBrother079`):** Follows [`big_brother/STYLE_SHEET.md`](big_brother/STYLE_SHEET.md) (illustrated 2D drama with selective motion) and [`big_brother/MASTER_PROMPT.md`](./big_brother/MASTER_PROMPT.md). From the repository root run `python3 skills/big-brother-shots/scripts/check_reference.py` to verify the approved study 981 assets. Add `--runtime` to check local Mac dependencies. See the [illustrated film guide](big_brother/BigBrother-Film-Style.md) for examples.
   - For any channel, the fastest route is to paste [`docs/canon/MASTER_PROMPT.md`](docs/canon/MASTER_PROMPT.md) with the channel, topic and date filled in.
2. **Format & Pacing:** e.g. *9:16 YouTube Short, 60 fps, ~25–35 s*.
3. **Channel Guideline Updates:** Style sheets, guides and the canon are protected. Agents propose the exact change and ask you first; they edit only after your yes. Open proposals are kept in [`docs/canon_change_requests.md`](docs/canon_change_requests.md).

Antigravity will automatically:
- Create `<channel>/stories/<dd-mmm-yy>_<story_slug>/` with script `.md`, audio scripts, QA checks, and `index.html`.
- Render key stills (`still.mjs`) and inspect layout, characters, and visual proof pixels before rendering full `60 fps` video (`video.mjs`).
- Audition & verify real SFX sync/loudness with `earshot`, master to `-14.0 LUFS` (`mux.sh`), render/inspect `Cover.jpg` + `Thumbnail_16x9.jpg`, and export everything with `CREDITS.md` and `publish_guide.md` to `output_video/<channel>/<dd-mmm-yy>_<story_slug>/`.

---

## 4. Manual / CLI Rendering Workflows

### Workflow A: 60 fps 2D Vector/Canvas Short (Example: `01-dec-26_line_short`)

1. **Inspect key frames with `still.mjs`:**
   ```bash
   PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
     node skills/lemo-opuscar/core/render/still.mjs \
     tiny_transistor/stories/01-dec-26_line_short \
     0.45 4.05 10.80 14.80 17.80 20.10 \
     --size 1080x1920 \
     --out tiny_transistor/stories/01-dec-26_line_short/qa/stills
   ```

2. **Render 60 fps picture (`1080×1920`):**
   ```bash
   PLAYWRIGHT_CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
     node skills/lemo-opuscar/core/render/video.mjs \
     tiny_transistor/stories/01-dec-26_line_short \
     --fps 60 --workers 4 --size 1080x1920 \
     --out tiny_transistor/stories/01-dec-26_line_short/out/picture.mp4
   ```

3. **Download real CC0/CC-BY SFX & mix:**
   ```bash
   skills/lemo-opuscar/.venv/bin/python tiny_transistor/stories/01-dec-26_line_short/audio/fetch_sfx.py
   skills/lemo-opuscar/.venv/bin/python tiny_transistor/stories/01-dec-26_line_short/audio/build_soundtrack.py
   ```

4. **Master to YouTube `-14.0 LUFS` & verify with `earshot`:**
   ```bash
   sh skills/lemo-opuscar/core/render/mux.sh \
     tiny_transistor/stories/01-dec-26_line_short/out/picture.mp4 \
     tiny_transistor/stories/01-dec-26_line_short/audio/mix_raw.wav \
     output_video/tiny_transistor/01-dec-26_line_short/Tiny_Transistor_Line_Short.mp4 60

   skills/lemo-opuscar/.venv/bin/python tiny_transistor/stories/01-dec-26_line_short/qa/qa_audio.py
   ```

### Workflow B: Narrated Channel Short (`@mindFable079` Example: `02-dec-26_checker_shadow`)
Run `Qwen3-TTS` (Apple Silicon `mps` with `dtype=torch.float32`, `language="english"`, lowercase speakers `"ryan"` / `"aiden"`, cached in `.cache/huggingface`), generate `voice_timings.json` + ducked SFX mix, render, QA with `earshot`, and generate dual covers:
```bash
skills/lemo-opuscar/.venv/bin/python mind_fable/stories/02-dec-26_checker_shadow/generate_voices.py
skills/lemo-opuscar/.venv/bin/python mind_fable/stories/02-dec-26_checker_shadow/build_voice_and_timings.py
skills/lemo-opuscar/.venv/bin/python mind_fable/stories/02-dec-26_checker_shadow/audio/build_audio.py
skills/lemo-opuscar/.venv/bin/python mind_fable/stories/02-dec-26_checker_shadow/qa/qa_audio.py
```
See [`mind_fable/STYLE_GUIDE.md`](./mind_fable/STYLE_GUIDE.md), [`mind_fable/voice_profile/VOICE_PROFILE.md`](./mind_fable/voice_profile/VOICE_PROFILE.md), and [`docs/DOCUMENTATION.md`](./docs/DOCUMENTATION.md) for full details.

### Workflow C: Reverse-Engineering Reference Videos (`rea-video`)
```bash
skills/rea-video/.venv/bin/rea-video decompose other_projects/reference/reference_1.mp4
```

---

## 5. YouTube Shorts Output Standards

| Property | Standard |
| :--- | :--- |
| **Resolution** | `1080 × 1920` (9:16 vertical) |
| **Frame Rate** | `60 fps` (HTML5 Canvas) or `24 fps` (Pillow / narrated) |
| **Video Codec** | H.264 (`libx264`, `yuv420p`) |
| **Audio Codec** | AAC, `48000 Hz`, Stereo |
| **Loudness** | `-14.0 LUFS` integrated, `<= -1.0 dBTP` true peak |

---

## 6. Git & Storage Notes

- `output_video/`, `out/`, `*.mp4`, `*.wav`, `.venv/`, `node_modules/`, and `skills/flow-mcp/` are excluded by [`.gitignore`](./.gitignore) so the GitHub repository stays lightweight and clean.
- Always keep CC-BY attribution files (`CREDITS.md`) alongside delivered videos.
