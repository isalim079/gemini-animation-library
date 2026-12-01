# Production assets and tools

- T1 design: user's supplied `characters/T1 Transistor Character Design Sheet.png`.
- Scene artwork: generated with Google Flow / Nano Banana 2.1. Prompts in `requests/still_*.json`.
- Character motion: Google Flow / Omni 1.1 Flash, requested at 720p in 9:16. Prompts and caps in `requests/motion_*.json`.
- Original electronic score and foley: synthesized for this film in `tools/build_audio.py`; no third-party recorded music or vocal performances. Lemo-Opuscar's `core/audio/sfx.py` supplies synthesis helpers.
- Directing, compositing and master: task scripts in this folder, FFmpeg, Pillow, NumPy, SciPy, SoundFile and Lemo-Opuscar finishing tools.
- Audio onset and per-frame energy analysis: librosa.
- Image/video prompting skills: Serge Shima, [smixs/visual-skills](https://github.com/smixs/visual-skills), CC BY 4.0. Applied and adapted to the supplied wordless film brief.

The requested 1080×1920 master is made from the generated 720p motion sources and original local finishing. Upscaling does not create native 1080p source detail.
