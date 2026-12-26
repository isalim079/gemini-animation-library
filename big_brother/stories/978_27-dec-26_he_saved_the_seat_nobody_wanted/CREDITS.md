# Credits & Asset Provenance — He Saved the Seat Nobody Wanted

## Visuals & Animation
- **Original Character Host Reference:** `big_brother/characters/Big Brother Character Sheet(2).png` (Studio owner canonical asset, cropped to `assets/bb_ref.png`)
- **Illustrations:** Generated locally offline using MFLUX `0.25.0` with `mlx-community/flux2-klein-4b-4bit` (`revision: 860e87183ceb29e39627c0612ebd66d8ea66e68c`, 4 steps, native `576 × 1024` plates)
- **Compositor & Typography:** Deterministic Node.js + `@napi-rs/canvas` + FFmpeg (`1080 × 1920`, `30 fps`, Rec.709 SDR). Fonts: system-licensed `Avenir Next` / `Helvetica Neue`

## Voices (Synthetic Local Generation — Disclosed)
- **Narrator (`N01`–`N04`):** Local offline `Qwen/Qwen3-TTS-12Hz-1.7B-Base` conditioned on studio synthetic reference `big_brother/stories/983_22-dec-26_dads_number_test/assets/N01.wav`
- **Characters (`B01`–`B04` Ben, `NB01`–`NB02` New boy, `BB01` Big Brother, `M01` Mom):** Local offline `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign`
- **Word Alignment:** Local offline `Systran/faster-whisper-base.en`

## Recorded SFX, Ambience & Score (Studio Local Library)
All audio cues are built from local studio-cleared recordings (CC0 / studio library):
- `big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio/room.flac` — interior room tone bed
- `big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio/cloth.mp3` — soft backpack fabric thump, apron rustle, bag floor settle
- `big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio/tap.mp3` — bakery box table touch, chair feet touch, tray land
- `big_brother/stories/981_22-dec-26_dads_number_illustrated/assets/audio/pick.ogg` — chair lift handling
- `assets/audio/peaceful_bgm.wav` — original C-major acoustic-modeled felt piano, gentle orchestral string pad, and opening pizzicato (`compose_bgm.py`, studio original)
- `skills/sfx_library/foley/spoon_bowl.mp3` — small cutlery rattle (Shot 2) & gentle plate scrape (Shot 7)
- `skills/sfx_library/foley/paper_rustle.mp3` — cardboard bakery box hinge (Shot 5) & cupcake paper liner (Shot 7)
- `skills/sfx_library/foley/fabric_rustle.mp3` — apron untie & hang on hook (Shot 4)
