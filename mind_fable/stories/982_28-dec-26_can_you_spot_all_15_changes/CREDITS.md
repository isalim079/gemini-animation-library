# Credits & Asset Provenance — Can You Spot All 15 Changes? Easy to Hard

## Visuals & Animation
- **Characters:** Canonical `MindFableZico` (`mind_fable/characters/zico_rig.js`) and `MindFableLeo` (`leo_rig.js`) rendered deterministically via Node `@napi-rs/canvas` (`1080×1920`, `30 fps`, Rec.709 SDR).
- **Puzzle Artwork:** Original deterministic 5-round illustrated comparison boards (`puzzles.mjs`) with zero accidental differences across all 15 changes + Round 5 breakfast straw callback.

## Voices (Local Offline Qwen3-TTS)
- **Zico & Leo (56 lines):** Local offline `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`, word-aligned via `Systran/faster-whisper-base.en`.

## Audio, SFX & BGM
- **SFX:** Studio local library (`skills/sfx_library/foley/clock_tick.mp3`, `whoosh_soft.mp3`, `ui/soft_chime.mp3`, `ui/phone_click.mp3`) + studio room tone (`981/assets/audio/room.flac`) + procedural comedic straw boing (`audio/build_audio.py`).
- **BGM:** Original playful major-key marimba & pizzicato game-show score (`audio/build_audio.py`).
