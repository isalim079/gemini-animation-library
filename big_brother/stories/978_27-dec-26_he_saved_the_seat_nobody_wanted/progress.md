# Production Progress — He Saved the Seat Nobody Wanted (v2 Director's Master)

- **Episode folder:** `big_brother/stories/978_27-dec-26_he_saved_the_seat_nobody_wanted/`
- **Delivery folder:** `output_video/big_brother/978_27-dec-26_he_saved_the_seat_nobody_wanted/`
- **Status:** v2 Director's Master build & measured verification PASS. No upload/publish performed.

## v2 Fixes & Polish Applied
1. **Dialogue pauses fixed (Shots 1–3 & across full cut):**
   - Regenerated the 7 updated Director's Master lines (`N01_v2`, `B01_v2`, `N02_v2`, `NB01_v2`, `N03_v2`, `BB01_v2`, `B03_v2`) offline on MPS via Qwen3-TTS and Whisper-aligned in `voices_v2.json`.
   - Added clean natural pauses between every turn: `0.62s` (`N01→B01`), `0.44s` (`B01→N02`), `0.35s` (`N02→NB01`), `0.40s` (`NB01→N03`), `0.54s` (`N03→BB01`), `1.53s` (`BB01→B02`), `2.54s` (`B02→M01`), `1.19s` (`M01→B03`).
2. **Peaceful BGM replacing dark/horror cue at 24–26s:**
   - Removed the dark minor-key `note.wav` / `resolve.wav` from study 981 completely.
   - Composed an original peaceful C-major acoustic-modeled felt piano, gentle warm string pad, and light opening pizzicato (`assets/audio/peaceful_bgm.wav`) following §3 of the Director's Master Script: playful opening pizzicato (0–4s) → sparse tender piano (4–8s) → warm hopeful strings (8–13s) → uplifting birthday melody (13–23s) → peaceful warm build on the invitation & chair (23–29s) → gentle peak on `"You get the flower."` resolving into a warm Cmaj9 piano chord ringing out softly into room tone.
   - Ducked ~4 dB smoothly under dialogue so music breathes naturally in pauses.
3. **Updated shot boundaries & ending polish:**
   - Aligned all 7 shots to the Director's Master Version boundaries (`[0,120)`, `[120,240)`, `[240,390)`, `[390,540)`, `[540,690)`, `[690,870)`, `[870,1080)`), cut to the new boy's face on `"You sure?"` (`frame 903`), held the warm smile through `frame 1079` with a gentle 10-frame fade-out, no logo and no end card.

## Measured Final Media Results (v2)
- `He_Saved_the_Seat_Nobody_Wanted.mp4` (captioned): `1080×1920`, `30/1 fps`, `1,080` frames, `36.000 s`, `25,394,826` bytes, H.264 `yuv420p` `bt709`, AAC `48000 Hz` stereo, **−14.0 LUFS**, **−3.4 dBTP**, `6.6 LU` LRA, `0` clipped samples, full decode PASS.
- `He_Saved_the_Seat_Nobody_Wanted_Clean.mp4` (clean): `1080×1920`, `30/1 fps`, `1,080` frames, `36.000 s`, `24,681,400` bytes, H.264 `yuv420p` `bt709`, AAC `48000 Hz` stereo, **−14.0 LUFS**, **−3.4 dBTP**, `6.6 LU` LRA, `0` clipped samples, full decode PASS.
- `Mix.wav`: `36.000 s`, **−14.0 LUFS**, **−3.5 dBTP**, `6.6 LU` LRA (Earshot verified).
- **Still open for visual polish if desired:** Adding small visual badge props (Ben's birthday badge, Big Brother's `SCHOOL BUDDY` badge, and Mom's handwritten birthday note on the box lid) would require regenerating those plates or adding custom artwork overlays; let me know if you want a plate pass for those badges too.
