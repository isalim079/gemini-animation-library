# Production Progress — He Waited Downstairs (v3)

- **Episode folder:** `big_brother/stories/979_25-dec-26_he_waited_downstairs/`
- **Delivery folder:** `output_video/big_brother/979_25-dec-26_he_waited_downstairs/`
- **Source script:** `He-Waited-Downstairs-v3.md` (14 shots, 14 spoken lines; Shots 6 & 14 silent)
- **Status:** Complete local production build & measured verification PASS. No upload/publish performed.

## Models & Pipeline
- **Illustrations:** Offline MFLUX 0.25.0 + `mlx-community/flux2-klein-4b-4bit` (`revision: 860e87183ceb29e39627c0612ebd66d8ea66e68c`), 21 native `576×1024` plates (`mark_ref.png`, `eli_ref.png`, `sarah_ref.png`, `s01`–`s14`).
- **Voices:** Offline `Qwen3-TTS-12Hz-1.7B-Base` (Narrator `N01`–`N06`, `N06` retaken at seed 702 for verbatim `"Year six had him in it."`) and `Qwen3-TTS-12Hz-1.7B-VoiceDesign` (Mark `M01`–`M04`, Eli `E01`–`E03`, Sarah `S01`), aligned with `Systran/faster-whisper-base.en`.
- **Compositor:** Deterministic Node `@napi-rs/canvas` + FFmpeg at `1080×1920`, `60 fps` progressive, Rec.709 SDR.

## QA & Repairs Performed
1. **Voice alignment:** `N06` initial take transcribed as `"Year 6 had a minute."` → retaken (`seed=702`) → Whisper verified `"Year 6 had him in it."`.
2. **Phone & watch alignment:** Visually inspected `s02_rule.png` and `s04_watch.png` → aligned Shot 2 phone UI bezel (`cx=562, cy=1210`) and Shot 4 tilted `5:58` smartwatch face (`cx=528, cy=945, rot=-0.72 rad`).
3. **Plate continuity:** Visual QA of `qa/plates.jpg` caught two Marks in `s13_photo` and Mark still outside in `s14_ending` → regenerated both cleanly (`seed=718`, `seed=719`) and re-verified.
4. **AAC True Peak:** Initial 192k AAC mux measured `-0.6 dBTP` → re-muxed with `alimiter=limit=-2.5dB:level=false` + 256k AAC → verified `-14.0 LUFS` / `-2.4 dBTP` on both final MP4s.

## Measured Final Media Results
- `He_Waited_Downstairs.mp4` (captioned): `1080×1920`, `60/1 fps`, `7,200` frames, `120.000 s`, H.264 `yuv420p` `bt709`, AAC `48000 Hz` stereo, **−14.0 LUFS**, **−2.4 dBTP**, **14.8 LU LRA**, `0` clipped samples, full decode PASS.
- `He_Waited_Downstairs_Clean.mp4` (clean): `1080×1920`, `60/1 fps`, `7,200` frames, `120.000 s`, H.264 `yuv420p` `bt709`, AAC `48000 Hz` stereo, **−14.0 LUFS**, **−2.4 dBTP**, **14.8 LU LRA**, `0` clipped samples, full decode PASS.
- `Mix.wav` (uncompressed 24-bit 48 kHz stereo): Earshot measured **−14.0 LUFS**, **−2.3 dBTP**, `120.000 s`; spectrogram reviewed in `qa/earshot_sheet.png`.
- **Human review still required:** Listening check of full MP4 on headphones/phone speaker and owner approval before any upload to `@bigBrother079`.
