# Credits & Provenance — The Little Boy Who Changed an Old Man's Life (My Friend Wade)

- **Channel:** Big Brother (`@bigBrother079`)
- **Episode ID:** `977_28-dec-26_my_friend_wade`
- **Format:** 1080×1920 vertical (9:16), 30 fps progressive Rec.709 SDR, 165.0 s (4,950 frames)

## Visuals & Animation
- **Original Illustrations:** Generated locally offline with MFLUX 0.25.0 (`mlx-community/flux2-klein-4b-4bit`, revision `860e87183ceb29e39627c0612ebd66d8ea66e68c`, 4 steps, 576×1024 native plates) in the approved Big Brother study 981 illustrated 2D style.
- **Compositing & Typography:** Deterministic Node.js `@napi-rs/canvas` renderer (`film.mjs`, `overlays.mjs`, `type.mjs`, `render.mjs`) with FFmpeg H.264 Rec.709 SDR encode.

## Voices (Synthetic — Local Offline)
- **Narrator (`N01`–`N04`):** Synthetic local Qwen3-TTS (`Qwen/Qwen3-TTS-12Hz-1.7B-Base`) conditioned on approved studio reference `big_brother/stories/983_22-dec-26_dads_number_test/assets/N01.wav`.
- **Roman (`R01`–`R04`), Old Wade (`W01`–`W03`), Roman's Mother (`M01`):** Synthetic local Qwen3-TTS (`Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`), word-aligned with local `Systran/faster-whisper-base.en`.

## Music & Recorded Sound Effects
- **Original Score (`assets/audio/wade_bgm.wav`):** Original G-major / E-minor felt piano, acoustic guitar, and warm string arrangement composed locally via `compose_bgm.py` (studio-owned original work).
- **Ambience & Foley (Local Studio SFX Library & Study 981 CC0/Studio Assets):**
  - `skills/sfx_library/ambience/morning_birds.mp3` — Morning & evening neighborhood birdsong.
  - `skills/sfx_library/ambience/night_rain.mp3` — Rainy morning exterior/window rain bed.
  - `skills/sfx_library/foley/clock_tick.mp3` — Quiet room clock ticking during Scene 4.
  - `skills/sfx_library/foley/paper_rustle.mp3` — Handmade drawing paper handling in Scene 5.
  - `skills/sfx_library/foley/fabric_rustle.mp3` — Curtain opening & clothing movement.
  - `skills/sfx_library/foley/spoon_bowl.mp3` — Ceramic teacup clink / set-down.
  - `skills/sfx_library/foley/door_creak.mp3` — Wade's front door opening in Scene 6.
  - `big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio/room.flac`, `cloth.mp3`, `tap.mp3`, `pick.ogg` — Interior room tone and soft contact Foley.
