# Workspace Organization & Video Exports

- **`output_video/`**: Final output videos and delivery assets organized by series and date/story, e.g. `output_video/tiny_transistor/01-dec-26_line_short/Tiny_Transistor_Line_Short.mp4`. Ignored by Git.
- **`mind_fable/`**: Channel root for `@mindFable079` containing `characters/` (Zico), `STYLE_GUIDE.md`, `voice_profile/` (`VOICE_PROFILE.md`, `generate_mindfable_voice.py`, reference WAVs), `output_video/` (linked to `output_video/mind_fable/`), and `stories/<dd-mmm-yy>_<story_slug>/`.
- **`tiny_transistor/`**: Series root containing `characters/`, `output_video/` (linked to `output_video/tiny_transistor/`), and `stories/<dd-mmm-yy>_<story_slug>/` (story `.md`, source code, audio, and QA).
- **`other_projects/`**: Standalone video projects, other character sheets, and reference clips.
- **`skills/`**: Installed engines, submodules, `sfx_library/`, `tools/`, and skill packs.
- **`docs/`**: Workspace documentation and master prompts.

Keep source files, generated inputs, and temporary renders inside their story/project folders. For `18-nov-26_v1`, use `tools/export_paths.py` so rendering and verification select the same output path.
