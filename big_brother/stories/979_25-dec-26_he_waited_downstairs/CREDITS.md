# He Waited Downstairs (v3) • Big Brother (@bigBrother079)

An original fictional Christmas morning story for Big Brother (`@bigBrother079`). All characters (Mark, Sarah, Eli) and dialogue are fictional.

## Visuals & Compositing

- **Illustrations:** 21 portrait 576 × 1024 illustrated 2D plates generated locally offline with MFLUX 0.25.0 and FLUX.2 Klein 4B 4-bit (`mlx-community/flux2-klein-4b-4bit`, revision `860e87183ceb29e39627c0612ebd66d8ea66e68c`), conditioned on the channel character sheet (`mark_ref.png`) and episode cast sheets (`eli_ref.png`, `sarah_ref.png`). Seeds, references, and prompts are logged in `plates.json`.
- **Compositor:** Deterministic Node `@napi-rs/canvas` + FFmpeg renderer at native 1080 × 1920, 60 fps progressive, Rec.709 SDR (snow particles, steam curls, breath fog, phone UI text, animated 5:58 smartwatch face, Shot 6 serif title, Photo Six frame, and Shorts open captions).
- **Fonts:** macOS system fonts `Avenir Next` and `Baskerville` (font binaries excluded).

## Synthetic Voices

- **Narrator (`N01`–`N06`):** Local offline `Qwen3-TTS-12Hz-1.7B-Base` conditioned on the studio synthetic narrator reference (`stories/983_22-dec-26_dads_number_test/assets/N01.wav`). Confirm narrator likeness permission prior to public release.
- **Mark (`M01`–`M04`), Eli (`E01`–`E03`), Sarah (`S01`):** Local offline `Qwen3-TTS-12Hz-1.7B-VoiceDesign`.
- **Word alignment:** Local offline `Systran/faster-whisper-base.en` logged in `assets/audio/voices.json`.

## Recordings & Music

All sound effects, ambiences, and score extracts come from local studio CC0 / royalty-free archives:

- **Night street air bed** (`street.ogg`): hz37 on Freesound (CC0), via Big Brother story 981/988 archive.
- **Room tone** (`room.flac`): visionear on Freesound (CC0), via studio sound archive.
- **Deep Inhale & Exhale** (`breath.flac`): EverydayEldritch.com on Freesound (CC0), via studio sound archive.
- **Soft click / latch** (`pick.ogg`): Vladislav Sazonov on Freesound (CC0), via Big Brother story 981/988 archive.
- **Sweet Solo Piano** (`relaxing_piano_ar22.mp3`): `Relaxing piano-AR22-2_43` by AngeloRizzo on Freesound (`https://freesound.org/people/AngeloRizzo/sounds/717150/`, CC0).
- **Ceramic Cup** (`cup.ogg`): CC0 studio archive (Big Brother story 985).
- **Foley & UI** (`clock_tick.mp3`, `door_creak.mp3`, `fabric_rustle.mp3`, `spoon_bowl.mp3`, `morning_birds.mp3`, `phone_click.mp3`, `soft_chime.mp3`): local studio `skills/sfx_library/` royalty-free pack.

No paid image/speech API, Google Flow credits, or external cloud upload was used.
