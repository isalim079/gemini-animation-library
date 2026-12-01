# 2D Animation Studio — Tools & Skills Reference Guide

Root workspace: `/Volumes/Salim_EX/salim/2D_animation_test`

---

## 1. `flow-mcp` (Google Flow: Stills, Veo Video, Gemini TTS)

- **Why `npm run login` fails when Chrome is already open:** By default, `flow-mcp/dist/chrome.js` sets `USE_DEFAULT_PROFILE = process.env.FLOW_MCP_USE_DEFAULT_PROFILE !== "false"` and tries to connect to CDP port `9333` on your everyday Chrome.
- **Fix — always launch Flow in a dedicated Chrome profile (`~/.flow-mcp/chrome-profile`):**
  ```bash
  cd /Volumes/Salim_EX/salim/2D_animation_test/flow-mcp
  FLOW_MCP_USE_DEFAULT_PROFILE=false npm run login
  ```
- **Start Flow Studio web UI:**
  ```bash
  FLOW_MCP_USE_DEFAULT_PROFILE=false npm run studio
  ```
- **MCP Server config (for Claude / Gemini / Antigravity):**
  ```json
  {
    "mcpServers": {
      "flow": {
        "command": "node",
        "args": ["/Volumes/Salim_EX/salim/2D_animation_test/flow-mcp/dist/index.js"],
        "env": {
          "FLOW_MCP_USE_DEFAULT_PROFILE": "false"
        }
      }
    }
  }
  ```
- **Credits & rules:** Free Google accounts get **50 credits/day** (stills = 0 credits, video clips = 7–12 credits). Always check status first and ask before spending video credits. Keep Flow in English (`?hl=en`).

---

## 2. Python Environments & `uv`

- `lemo-opuscar/.venv` is managed by **`uv`** (there is no `pip` binary inside `.venv/bin/`).
  - Install packages with:
    ```bash
    uv pip install --python lemo-opuscar/.venv/bin/python <package>
    ```
  - Installed in `lemo-opuscar/.venv`: `qwen-tts`, `edge-tts`, `librosa`, `numpy`, `pillow`, `scipy`, `soundfile`.
- `ffmpeg` (`9.0.2`) lives in `/opt/homebrew/bin/ffmpeg` (ensure `export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"` in non-interactive shells).

---

## 3. Audio & SFX Skills (`.agents/skills/`)

### `real-sfx` (`.agents/skills/real-sfx/`)
- **Purpose:** Places real recorded SFX (never synthesized) onto video cue lists or picture moments, removes baked synthesis without doubling, and runs a self-critique loop.
- **Check setup:** `python3 .agents/skills/real-sfx/scripts/setup.py check`
- **Register a real SFX folder (`sfx_library/`):**
  ```bash
  python3 .agents/skills/real-sfx/scripts/setup.py add-library main /Volumes/Salim_EX/salim/2D_animation_test/sfx_library --index
  ```
- **Pipeline:**
  1. `python3 .agents/skills/real-sfx/scripts/from_cues.py <cues.json> --video <film.mp4> --out work/cues.json`
  2. `python3 .agents/skills/real-sfx/scripts/mix.py work/cues.json --out out/film_sfx.mp4 --target-lufs -14`
  3. `python3 .agents/skills/real-sfx/scripts/critique.py out/film_sfx_resolved_cues.json out/film_sfx_sfx_track.wav`

### `earshot` (`.agents/skills/earshot/`)
- **Purpose:** Objective audio QA (LUFS, true peak dBTP, CLAP/AST tagging, real-vs-synthesized `realness`, `find` clean trims, `timeline`, `sheet`, `critique`).
- **Rule:** Never claim how audio sounds without an `earshot` or `ebur128` measurement.

### `real-sound` (`.agents/skills/real-sound/`)
- **Purpose:** Multi-agent soundtrack pipeline using only licensed real recordings (Freesound CC0/CC BY, Mixkit, composer tracks), bar-aligned music (`arrange.py`), deterministic JSON mixer (`mix.py`), licence audit (`audit.py`), and `CREDITS.md` generation (`credits.py`).

### `openverse` (`.agents/skills/openverse/` & `tools/openverse.py`)
- **Purpose:** Search and download CC0/CC BY audio and visual references from Openverse API v1.

---

## 4. Video Rendering, Analysis & Mastering

- **Loudness mastering (`lemo-opuscar`):**
  ```bash
  sh lemo-opuscar/core/render/mux.sh <video.mp4> <audio.wav> <out.mp4> 24
  ```
  Produces two-pass `-14.0 LUFS` integrated loudness with `<= -1.0 dBFS` true peak.
- **Beat & speech alignment (`librosa`):** Use `librosa/.venv/bin/python` (or `lemo-opuscar/.venv/bin/python`) for RMS envelopes, beat grids, and word-level caption timing.
- **Video reverse-engineering (`rea-video`):** `rea-video/.venv/bin/python` decomposes reference videos into shot lists and rhythm reports.
- **Exports (`AGENTS.md`):** Save final deliverables in `<workspace>/<dd-mmm-yy>/` (e.g., `19-nov-26/`).
