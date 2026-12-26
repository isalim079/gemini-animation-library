# Credits & Asset Provenance — Which Glass Has More Water?

## Visuals & 2D Multiplane Engine
- **Characters:** Canonical `MindFableZico` (`mind_fable/characters/zico_rig.js`) and `MindFableLeo` (`leo_rig.js`) rendered as 2D canvas cards in three.js Lit Paper Diorama (`NeutralToneMapping`, `1080×1920 @ 60 fps`).
- **Props & Illusion Proof:** Custom 2D ink-outlined glass, water-pouring stream, and calibrated measuring-cup canvas card (`film.js`). Honest equal-area geometry (`88×256 = 22,528 px²` vs. `176×128 = 22,528 px²`; both pour to identical `200 mL` level).
- **Fonts:** Self-hosted `Nunito` (`fonts/`).

## Voices (Local Offline Qwen3-TTS)
- **Zico (`L01`, `L03`) & Leo (`L02`, `L04`):** Local offline `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`, Whisper-aligned with `Systran/faster-whisper-base.en`.

## Audio, SFX & Original BGM
- **SFX:** Studio local library (`skills/sfx_library/foley/clock_tick.mp3`, `spoon_bowl.mp3`, `ui/soft_chime.mp3`, `ui/phone_click.mp3`) + procedural realistic water-pouring resonance and light comedic boing (`audio/build_audio.py`).
- **BGM:** Original playful C-major marimba, pizzicato, and kalimba game-show loop with seamless rising pickup into frame 0 (`audio/build_audio.py`).
