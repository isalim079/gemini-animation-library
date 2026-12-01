# Tiny Transistor (`T1`) — Series Style & Production Guide

- **Format:** `1080×1920` (9:16 YouTube Shorts), `60 fps`, `20–30 s`.
- **Main Character:** Use [`characters/t1_rig.js`](./characters/t1_rig.js) (`TinyT1Rig.drawT1`), matching [`characters/T1 Transistor Character Design Sheet.png`](./characters/T1%20Transistor%20Character%20Design%20Sheet.png) (`#2D3139` silicon body, `#C8CCD2` tab/limbs, `#FFC400` gloves/boots & `ON` Current Flow glow, `#151820` ink outlines) and [`characters/C1 Capacitor Character Design Sheet.png`](./characters/C1%20Capacitor%20Character%20Design%20Sheet.png). Symlink `characters/t1_rig.js` into each story/thumb directory for `serve.mjs`.
- **Stage & Background:** Crisp `#FFFFFF` studio canvas with a bold `#151820` ground line (`y ≈ 1344–1360`).

## Visual & Audio Lessons (Do Not Repeat)

1. **Electronic Component Silhouettes (e.g., Vacuum Tubes):**
   - Draw recognizable industrial engineering silhouettes (`tapered ST glass envelope`, cool transparent cyan-ice glass fill `rgba(182, 218, 240, 0.35–0.48)` — **never** flesh/peach/pink skin tints on smooth cylindrical capsules!).
   - Always include internal structural cues: chrome mercury getter cap on top dome, mica spacer discs, finned dark steel anode plates, glowing red/orange filaments, glass stem pinch, ribbed octal base, center keying post, and brass pins.
2. **Audio & Pure SFX Direction (Zero Unfitted Background Music):**
   - **Tiny Transistor Shorts use pure real SFX + Foley + spatial ambience only — NO background music**, unless explicitly requested.
   - Layer decorrelated L/R real room tone & diegetic ambience (e.g., 60Hz transformer hum + high-voltage thermal sizzle shaped to heat states), non-repetitive alternating footsteps (`footsteps_wood_0/1`, `footsteps_tiles_0`) panning with T1's screen X, real whistling, stop-down tension dips before big ideas (`💡`), and `earshot`-audited CC0/CC-BY/Mixkit sounds (`p_real >= 0.77`, `-14.0 LUFS`, `-1.5 dBTP`).
3. **Standard Export (`output_video/tiny_transistor/<dd-mmm-yy>_<story_slug>/`):**
   - Final `.mp4` (`60 fps`, `-14.0 LUFS`), `_sfx.wav` stem, `Cover.jpg` (`1080×1920`), `Thumbnail_16x9.jpg` (`1280×720`), `CREDITS.md`, `publish_guide.md`, and `cues_report.json`.
