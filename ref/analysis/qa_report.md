# Step 12 QA Comparison Report — Big Brother: *The Empty Chair* (v2 Painterly Remake) vs Reference (`0MX_fJAhmEE`)

- **Reference:** `ref/reference.mp4` (*Let's Eat* — Anamon Studios, `1920×1080`, `24 fps`, `510.35 s`)
- **My Film:** `output_video/big_brother/989_20-dec-26_the_empty_chair/The_Empty_Chair.mp4` (`1080×1920`, `30 fps` native, `15 fps` stepped 2D drawings, `55.63 s`)

## Side-by-Side Measured Comparison

| Metric | Reference (`0MX_fJAhmEE`) | Mine (*The Empty Chair* v2) | Status |
|---|---|---|---|
| **Format / Codec** | `1920×1080`, `24 fps`, VP9 + Opus | `1080×1920`, `30 fps`, H.264 Rec.709 + AAC 48 kHz | **PASS** |
| **Average Shot Length** | `5.67 s` (`90` shots) | `5.06 s` (`11` shots: `S01A/B/C` + `S02–S09`) | **PASS** |
| **Cuts per 10 s** | `1.74` overall (`2.0` Hook → `0.53` Peak) | `1.80` overall (`2.7` Hook → `1.15` Peak) | **PASS** |
| **Pace Curve** | Hook fast → Build → Peak unbroken hold → Resolve | Hook 3-shot montage (`3.2 s`) → Peak `8.66 s` unbroken hold → Resolve `6.63 s` | **PASS** |
| **Transitions** | Hard cuts (`88%`), `0.7–0.8 s` dissolves, `0.8–3.9 s` fade-throughs | Hard cuts (`64%`), `0.72–0.80 s` dissolves (`S04→S05`, `S07→S08`, `S08→S09`), `0.84 s` fade-through (`S03→S04`) | **PASS** |
| **Lighting & Color** | Warm hearth (`#DECCB3`/`#C28E69`) vs cool plum/slate (`#26232B`/`#111216`), feathered window rays, vignette | Exact 4-act palette mapping, feathered golden sun-shaft, plum vignette, zero `#000000` shadows, `2.5%` film grain | **PASS** |
| **Integrated Loudness** | `-20.8 LUFS` (theatrical) | **`-14.1 LUFS`** (YouTube Shorts target `-14.0 ± 0.5`) | **PASS** |
| **True Peak / Clipped** | `-1.8 dBTP` / `0` clipped | **`-1.9 dBTP`** (`≤ -1.5 dBTP`) / **`0` clipped** | **PASS** |
| **Loudness Range (LRA)** | `15.2 LU` (theatrical) | **`7.8 LU`** (Shorts-optimized dynamic range) | **PASS** |
| **Designed Silences** | `7` drops (`1.4–5.8 s` at `≤ -42 dB`) | `2` scripted drops (`1.75 s` post-call-death, `1.20 s` pre-knock) + `3.0 s` final hold | **PASS** |
| **Audio Realness (`earshot`)** | Real/pro-produced | **`p_real = 0.893`** (`0/14` windows synthetic, CLAP `+2.0`) | **PASS** |
| **Voice Verification (ASR)** | Wordless | **`12 / 12` lines `ASR 1.00`** (`Qwen3-TTS-12Hz-1.7B-CustomVoice`), `0` cut-offs, `0` bracket tags | **PASS** |
| **Captions & Safe Zones** | No story captions | Kinetic word-pop `#FFF8EC` + `#FFC400` gold hero word, `y = 1320–1450`, never over faces/chair | **PASS** |
| **Originality Check** | — | 100% original characters, story, rigs, voices, and Mixkit Foley — zero reused reference assets | **PASS** |
