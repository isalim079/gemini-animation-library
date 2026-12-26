# Production Progress — The Little Boy Who Changed an Old Man's Life (My Friend Wade)

- **Episode folder:** `big_brother/stories/977_28-dec-26_my_friend_wade/`
- **Delivery folder:** `output_video/big_brother/977_28-dec-26_my_friend_wade/`
- **Planned Publish Date:** December 28, 2026
- **Status:** Complete — captioned master, clean master, vertical cover, aligned SRT/VTT, 5 audio stems + `Mix.wav`, `CREDITS.md`, `publish_guide.md`, `cues_report.json`, and measured verification PASS. No upload or publish performed.

## Production Stack & Provenance
- **Illustrations:** Local offline MFLUX `0.25.0`, `mlx-community/flux2-klein-4b-4bit` (`860e87183ceb29e39627c0612ebd66d8ea66e68c`), 4 steps, `576×1024` native vertical plates (3 character reference sheets + 24 story plates; 2 continuity repairs applied on `s01b_woman` and `s07b_wade_friends`).
- **Voices (Local Offline):** `Qwen/Qwen3-TTS-12Hz-1.7B-Base` (study 981/983 narrator ref for `N01`–`N04`) and `Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign` (Roman `R01`–`R04`, Mother `M01`, Wade `W01`–`W03`), all 12 takes verified verbatim via local `Systran/faster-whisper-base.en`.
- **Score & Foley:** Original 165-second G-major / E-minor felt piano, acoustic guitar, and warm strings score (`compose_bgm.py` → `assets/audio/wade_bgm.wav`) mixed with real recorded ambience & Foley from `skills/sfx_library/` and study 981 (`morning_birds.mp3`, `night_rain.mp3`, `clock_tick.mp3`, `paper_rustle.mp3`, `fabric_rustle.mp3`, `spoon_bowl.mp3`, `door_creak.mp3`, `room.flac`, `cloth.mp3`, `tap.mp3`).
- **Compositing:** Deterministic Node.js `@napi-rs/canvas` (`film.mjs`, `overlays.mjs`, `type.mjs`, `render.mjs`) with Canvas-rendered childlike crayon `"MY FRIEND WADE."` on `s05c_drawing_cu`, animated rain on window in Scene 4, sunrise/sunset glow, and vertical open captions (`STYLE_SHEET.md §10`).

## v2 Narration & Caption Animation Update
- **Full Story Narration Added (30 total voice lines):** Added 18 connecting Big Brother narrator lines (`N01a`–`N07a`) via local offline `Qwen3-TTS-12Hz-1.7B-Base` (study 981/983 reference) alongside all 12 original script lines, so the story is warmly narrated from `0:00.8` through `2:40` with zero unexplained silent stretches.
- **Voice-to-Music Balance:** Raised active speech target to `−14.0 LUFS` and ducked music `−6.5 dB` under speech (`Narration.wav` `−19.2 dB RMS` vs `Music.wav` `−35.8 dB RMS`).
- **Word-by-Word Caption Animation Fixed (`type.mjs` + `cut.py`):** Eliminated caption-group window overlaps and frozen hero blocks; every single spoken word across all 75 caption groups now animates with a gold active-word pop (`scale 1.075`, `-3.5px` lift) and animated gold underline synced to Whisper timestamps.
- **Measured Final Media Results (v2):**
  - `My_Friend_Wade.mp4` (captioned): `1080×1920`, `30/1 fps`, `4,950` frames, `165.000 s`, `184,977,801` bytes, H.264 `yuv420p` `bt709`, AAC `48 kHz` stereo, **−14.1 LUFS**, **−2.5 dBFS** true peak, `10.8 LU` LRA, `0` clipped samples, full decode PASS.
  - `My_Friend_Wade_Clean.mp4` (clean): `1080×1920`, `30/1 fps`, `4,950` frames, `165.000 s`, `184,950,257` bytes, **−14.1 LUFS**, **−2.5 dBFS** true peak, `10.8 LU` LRA, `0` clipped samples, full decode PASS.
