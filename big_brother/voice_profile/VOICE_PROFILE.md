# Big Brother (`@bigBrother079`) — Voice & Audio Profile

Derived from all 9 published Shorts on [`@bigBrother079`](https://www.youtube.com/@bigBrother079) (Nov 5 – Nov 18, 2026).

## 1. Narrator Acoustic Baseline
- **Register:** Calm, warm male baritone (`median f0 ≈ 102–130 Hz`, expressive natural highs up to `~180 Hz` on warmth/emphasis).
- **Speaking Tempo:**
  - **Storytelling Shorts (`lAenQxjoFHY`, `Zj_KEFZ5WUU`, `aEB9fm-uUo8`):** `110–120 WPM` (`~1.9 words/s`) with unhurried reflective spacing (`~0.35–0.55 s` breath pauses between beats while music holds underneath).
  - **Brisk Kinetic Explainer (`9wycbPRgqzY`):** Up to `~190 WPM` when pacing punchy micro-beats.
  - **Character Skits / Dialogues:** `30–65 WPM` with dialogue pauses around visual reactions & SFX.
- **Delivery Tone:** Conversational, reassuring, understated "older brother" warmth — intimate mic proximity, never shouty or hyped-influencer.

## 2. Mix & Mastering Standard (`earshot` Targets)
- **Loudness:** **`-14.0 LUFS`** integrated (`± 0.8 LU`), **`<= -1.5 dBTP`** true peak, **`0` clipped samples** (use two-stage `loudnorm=I=-14.0:TP=-1.8:LRA=10.0,alimiter=limit=0.81:attack=2:release=50:level=disabled` before AAC).
- **Continuous Music Bed:** Run a warm acoustic guitar, felt piano, or soft lo-fi chord bed continuously across `80–100%` of the timeline, ducked `-8 to -12 dB` under narration (never drop to dead air between lines).
- **Stereo Image & Sub Presence:** Maintain natural stereo width in ambience/music + subtly pan action Foley (keep mid/side balance around refs `-14.5 .. -5.0 dB` and warm low-end presence).
- **Foley & Cut Accents (`p_real >= 0.80`):** Real camera shutters, ceramic mugs, paper/polaroid slides, wooden table taps, and soft air whooshes peaking within `<= 1 frame` of visual cuts.
- **Required QA Check:** Always run `earshot` (`measure`, `realness`, `timeline`, `sheet`, `critique`) on every exported Short and verify `launch-grade` (`0` critical, `0` major issues) + inspect `qa/earshot_sheet.png`.
