# Workspace Organization & Video Exports

- **`output_video/`**: Final output videos and delivery assets organized by series and reverse-indexed date/story, e.g. `output_video/tiny_transistor/996_01-dec-26_line_short/Tiny_Transistor_Line_Short.mp4`. Ignored by Git.
- **`mind_fable/`**: Channel root for `@mindFable079` containing `characters/` (Zico), `STYLE_GUIDE.md`, `voice_profile/` (`VOICE_PROFILE.md`, `generate_mindfable_voice.py`, reference WAVs), `output_video/` (linked to `output_video/mind_fable/`), and `stories/<rev>_<dd-mmm-yy>_<story_slug>/` (countdown index `999, 998, ...` so the newest story always sorts first on top).
- **`tiny_transistor/`**: Series root containing `characters/`, `output_video/` (linked to `output_video/tiny_transistor/`), and `stories/<rev>_<dd-mmm-yy>_<story_slug>/` (countdown index `999, 998, ...` so the newest story always sorts first on top — story `.md`, source code, audio, and QA).
- **`other_projects/`**: Standalone video projects, other character sheets, and reference clips.
- **`skills/`**: Installed engines, submodules, `sfx_library/`, `tools/`, and skill packs.
- **`docs/`**: Workspace documentation and master prompts.

Keep source files, generated inputs, and temporary renders inside their story/project folders. For `998_18-nov-26_v1`, use `tools/export_paths.py` so rendering and verification select the same output path.

## Channel Workflows & Continuous Improvement
- Before starting a channel video, read its guide first (`mind_fable/STYLE_GUIDE.md` + `mind_fable/voice_profile/VOICE_PROFILE.md` for `@mindFable079`; `tiny_transistor/characters/` + latest story for Tiny Transistor) and apply its visual QA, still-frame inspection (`still.mjs`), audio (`earshot`), thumbnail, and `publish_guide.md` requirements.
- When the user points out a channel fix, aesthetic improvement, or recurring pitfall, update the relevant channel guide (and `README.md` only if setup/CLI changes) with the concrete rule — never overwrite unrelated docs blindly.
