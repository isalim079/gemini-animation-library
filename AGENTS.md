# Agent Rules — 2D/3D Animation Studio

> This file is **locked** (read-only canon). Every agent (Claude, Gemini, Codex, Cursor, any model) follows it.

## 1. Start here
Before any channel video, read **`docs/canon/README.md`** and then, in order:
1. `docs/canon/channels/<CHANNEL>.md`: `MIND_FABLE.md` (`@mindFable079`), `TINY_TRANSISTOR.md`, or `BIG_BROTHER.md` (`@bigBrother079`).
2. `docs/canon/DIRECTOR_BIBLE.md`: three.js camera, light, sets, animation, transitions, sound and QA craft.
3. `docs/canon/WORKSPACE_GUIDE.md`: folders, naming, commands.
4. The channel's long guide and voice profile, as named in its sheet.

Then work through the phases in **`docs/canon/MASTER_PROMPT.md`**: story → shot list → build → stills QA → render and sound → final QA with measured numbers.

## 2. The canon is read-only (owner's rule)
- **Never** edit, overwrite, move, rename, delete, `chmod` or `chflags` any path listed in `docs/canon/LOCKED_FILES.txt`. That covers `docs/canon/`, this file, `CLAUDE.md`, `GEMINI.md`, `.claude/settings.json`, the channel style guides, the voice profiles, the character sheets and rigs, and `skills/tools/canon_lock.sh`.
- **Never** run `canon_lock.sh unlock`, use `sudo`, or work around the lock (copying a guide elsewhere and editing the copy, writing a "local override" or "v2" style file, and so on).
- When the user points out a channel fix, aesthetic improvement or recurring pitfall, or you find a rule that is wrong: **append** a dated entry to `docs/canon_change_requests.md` (template inside) and tell the user. Keep following the current rule until the owner changes it.
- Only when the owner says the canon is unlocked *and* asks for a specific change may you edit canon files, and then only that change.

## 3. Workspace organisation
- **`output_video/`**: final videos and delivery assets by channel and reverse-indexed story, e.g. `output_video/tiny_transistor/996_01-dec-26_line_short/Tiny_Transistor_Line_Short.mp4`. Git-ignored.
- **`mind_fable/`**: `@mindFable079`. `characters/` (Zico), guides, `voice_profile/`, `research/`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`tiny_transistor/`**: `characters/` (T1, C1), `STYLE_GUIDE.md`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`big_brother/`**: `@bigBrother079`. `characters/`, `STYLE_GUIDE.md`, `voice_profile/`, `research/`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
- **`other_projects/`**: standalone projects, other character sheets, reference clips.
- **`skills/`**: engines, submodules, `sfx_library/`, `tools/`, skill packs.
- **`docs/`**: `canon/` (locked), `canon_change_requests.md`, documentation.

Story folders use a countdown prefix (`999, 998, …`) so the newest story sorts first: new prefix = lowest existing prefix − 1.
Keep source files, generated inputs and temporary renders inside their story or project folder. For `tiny_transistor/stories/998_18-nov-26_v1`, use its `tools/export_paths.py` so rendering and verification select the same output path.

## 4. Quality bar (short form; the canon has the numbers)
- three.js, 1080×1920, 60 fps native, deterministic `window.render(t)`, 1:1 numeric camera.
- Copy the channel's template build; change the story, not the machinery.
- Look at QA stills (`qa/render_short.mjs --stills`) before rendering video. Audio passes `earshot`. Master −14.0 LUFS.
- Deliver the cover, `publish_guide.md`, `CREDITS.md` and `cues_report.json` with every video. Never report "done" without the measured numbers.
- Update `README.md` only when setup or CLI changes.
