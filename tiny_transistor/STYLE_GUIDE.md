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
3. **Standard Export (`output_video/tiny_transistor/<rev>_<dd-mmm-yy>_<story_slug>/`):**
   - Always name new story/output folders with a reverse countdown prefix (`<rev> = current_min_prefix - 1`, counting down from `999`: e.g. `994_04-dec-26_1947_origin`, next `993_05-dec-26_...`) so the newest story always sorts at the top across VS Code, Finder, and GitHub.
   - Final `.mp4` (`60 fps`, `-14.0 LUFS`), `_sfx.wav` stem, **matching-ratio thumbnail `Cover.jpg`** (`1080×1920` `9:16` for Shorts — do NOT generate mismatched `16:9` thumbnails for Shorts), `CREDITS.md`, concise+thorough `publish_guide.md` (A/B titles, thumbnail strategy, copy-paste SEO description with CC-BY URLs, backend tags `< 500` chars, pinned comment, Studio checklist), and `cues_report.json`.
   - Also symlink the `.mp4` and `Cover.jpg` directly inside `tiny_transistor/stories/<rev>_<dd-mmm-yy>_<story_slug>/` (relative links to `../../../output_video/...`) for quick browsing.

## three.js One-Take Direction (user rule: "always use 1 to 1 camera")

Reference build: [`stories/993_05-dec-26_wasnt_supposed_to_work/`](./stories/993_05-dec-26_wasnt_supposed_to_work/) (`film.js`, `timeline.json`, `qa/render_short.mjs`).
- **One continuous camera take, no cuts.** Build every beat into ONE connected 3D set and travel between them with a C1-smooth Hermite spline through `{t, pos, look, fov}` keys. Render 1:1 at native `1080×1920` (`setPixelRatio(1)`, no upscaling) at `60 fps`, with T1's acting stepped on 2s (`Math.floor(t*12)/12`).
- **Fully animated:** every frame needs motion (camera drift + dust motes + a live prop), and frame 1 is already mid-action (pre-roll chalk/captions).
- **One source of truth:** `timeline.json` holds events, captions and SFX cues, and both `film.js` and `audio/build_soundtrack.py` read it. Move a cue there, never by hand on one side.
- **Render stack:** three.js `0.170` from `skills/lemo-opuscar/node_modules/three` (symlinked as `./three`), headless Chrome on the Metal GPU (`--use-angle=metal`), `EffectComposer` → `BokehPass` (hide additive/points objects during its depth pass) → `UnrealBloomPass` (threshold ≈ 0.9) → `OutputPass` → display-space grade (warm lifted blacks, vignette, grain).
- **Pitfalls found in QA:** (1) Point/spot lights placed millimetres from a macro camera blow the frame out (inverse-square), so keep macro lights tiny. (2) A transparent prop between the camera and the subject turns the frame into a flat colour wash; frame the macro *under/beside* it. (3) Watch camera paths for passing through posts and shelves, and render stills along every transition. (4) Keep caption bands (y 250–600 top, 1150–1450 lower) clear of the subject by choosing look-heights per beat. (5) For 9:16 the frame is narrow (hfov ≈ 0.56 × vfov), so stack the story vertically (shelf above bench) rather than side by side.
- **Light the dark windows/props before the camera arrives**, never after (no dead-dark frames mid-move).

## Painterly & Krita Hybrid Direction (Future Evolution)

Inspired by Seth Boyden's *An Object At Rest* (`NBVCIgfyciA`, analyzed via `rea-video` & `earshot`):
- **Target Look:** Organic ink outlines with uneven weight & subtle hatching over mottled watercolor paper washes, warm lifted-black shadows (avoid stark `#000000` / `#FFFFFF`), era/mood-coded color palettes, blurred foreground vignettes, and subtle diagonal light shafts.
- **Stepped Character + Smooth Camera Cadence:** Animate character acting poses **on 2s/3s (`12 fps` / `8 fps`)** for tactile storybook weight while running camera pans, slow push-ins, multi-plane parallax, and atmosphere smoothly in a `24/60 fps` compositor. Keep `1–2.5 s` story beats for `9:16` Shorts retention.
- **Krita Hybrid Workflow:** Paint paper grain overlays, watercolor washes, and expressive T1 cel/prop sprites in **Krita Desktop** (`/Applications/Krita.app`, using `cli-anything-krita` for layer/filter management and `krita --export-sequence` for frame sequence export), then composite camera motion, multi-plane depth, and `earshot`-audited pure-SFX dynamics (warm ~600 Hz spectral centroid, quiet breath dips before reveals, `-14.0 LUFS`).
