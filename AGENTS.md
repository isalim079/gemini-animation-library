# Agent Rules — 2D/3D Animation Studio

> **PROTECTED: ask before editing.** Every agent (Claude, Gemini, Codex, Cursor, any model) follows this file.

## 1. Start here
Before any channel video, read **`docs/canon/README.md`** and then, in order:
1. The channel's own style sheet: `tiny_transistor/STYLE_SHEET.md` (**full 3D**), `mind_fable/STYLE_SHEET.md` (`@mindFable079`, **2D** on a multiplane camera), or `big_brother/STYLE_SHEET.md` (`@bigBrother079`, **illustrated drama with selective 2D animation, approved study 981**).
2. `docs/canon/DIRECTOR_BIBLE.md`: three.js camera, light, sets, animation, transitions, sound and QA craft.
3. `docs/canon/WORKSPACE_GUIDE.md`: folders, naming, commands.
4. The channel's long guide and voice profile, as named in its sheet.

**Big Brother** uses `big_brother/MASTER_PROMPT.md` for the production phases, `big_brother/BigBrother-Film-Style.md` for worked examples, section 8 of its sheet for voice and `big_brother/channel.json` for settings. Open the actual study 981 reference images before drawing. Use `skills/big-brother-shots/SKILL.md` even if your agent has no skill registry.

For the other channels, work through the phases in **`docs/canon/MASTER_PROMPT.md`**: story → shot list → build → stills QA → render and sound → final QA with measured numbers.

- **Flow credit cap (83/day):** Before any Google Flow video generation, read `FLOW_CREDIT_RULES.md` and check/update `FLOW_CREDIT_TRACKER.md`. Never exceed 83 credits/day across all agents without owner approval.

## 2. Protected files: ask permission first (owner's rule)
- The files in `docs/canon/PROTECTED_FILES.txt` are protected: `docs/canon/`, every channel's `STYLE_SHEET.md`, this file, `CLAUDE.md`, `GEMINI.md`, `.claude/settings.json`, the channel style guides, the voice profiles, and the character sheets and rigs.
- **Before you edit, overwrite, move, rename or delete any of them, ask the owner.** Say which file, what you want to change and why. Wait for a clear "yes". No answer means no.
- A "yes" covers only the change you asked about. Ask again for the next one.
- Don't work around this (editing a copy, writing a "local override" or "v2" style file, and so on).
- When the user points out a channel fix, aesthetic improvement or recurring pitfall, or you find a rule that is wrong: propose the exact new text and ask. If the owner isn't available, append a dated entry to `docs/canon_change_requests.md` and keep following the current rule.

## 3. Workspace organisation
- **`output_video/`**: final videos and delivery assets by channel and reverse-indexed story, e.g. `output_video/tiny_transistor/996_01-dec-26_line_short/Tiny_Transistor_Line_Short.mp4`. Git-ignored.
- **`mind_fable/`**: `@mindFable079`. `characters/` (Zico), guides, `voice_profile/`, `research/`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`tiny_transistor/`**: `characters/` (T1, C1), `STYLE_GUIDE.md`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`big_brother/`**: `@bigBrother079`. `characters/`, `STYLE_SHEET.md`, `MASTER_PROMPT.md`, `BigBrother-Film-Style.md`, `channel.json`, `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`other_projects/`**: standalone projects, other character sheets, reference clips.
- **`skills/`**: engines, submodules, `sfx_library/`, `tools/`, skill packs.
- **`docs/`**: `canon/` (protected), `canon_change_requests.md`, documentation.

Story folders use a countdown prefix (`999, 998, …`) so the newest story sorts first: new prefix = lowest existing prefix − 1.
Keep source files, generated inputs and temporary renders inside their story or project folder. For `tiny_transistor/stories/998_18-nov-26_v1`, use its `tools/export_paths.py` so rendering and verification select the same output path.

## 4. Quality bar (short form; the canon has the numbers)
**Big Brother long-form takes precedence over the vertical defaults below.** Use study 981’s local Canvas and FFmpeg workflow, native 3840×2160 composition at 30 fps, illustrated holds, timed acting and `node qa/review.mjs` for stills in the adapted project. Deliver clean and highlighted UHD and HD, captions, stems and measured QA. Use the vertical path only on request.

- three.js, 1080×1920, 60 fps native, deterministic `window.render(t)`, 1:1 numeric camera.
- Copy the channel's template build; change the story, not the machinery.
- Look at QA stills (`qa/render_short.mjs --stills`) before rendering video. Audio passes `earshot`. Master −14.0 LUFS.
- Deliver the cover, `publish_guide.md`, `CREDITS.md` and `cues_report.json` with every video. Never report "done" without the measured numbers.
- Update `README.md` only when setup or CLI changes.
