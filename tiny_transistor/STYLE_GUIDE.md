# Tiny Transistor (`T1`) — Series Style & Production Guide

- **Format:** `1080×1920` (9:16 YouTube Shorts), `60 fps`, `25–35 s`, rendered 1:1 natively (no upscaling).
- **Canon standard:** **[`stories/993_05-dec-26_wasnt_supposed_to_work/`](./stories/993_05-dec-26_wasnt_supposed_to_work/)** ("The Transistor That Wasn't Supposed to Work"). Approved by the channel owner on 2026-12-03: *"this is perfect."*
  - Every new Tiny Transistor Short starts from a copy of this build and matches its look, camera, light, captions, sound and export.
  - Section 1 records exactly what it does.
- **Main character:** T1, matching [`characters/T1 Transistor Character Design Sheet.png`](./characters/T1%20Transistor%20Character%20Design%20Sheet.png):
  - `#2D3139` silicon body;
  - `#C8CCD2` tab and limbs;
  - `#FFC400` gloves, boots and `ON` glow;
  - `#151820` ink;
  - [`C1 Capacitor`](./characters/C1%20Capacitor%20Character%20Design%20Sheet.png) for the supporting cast.

  In the three.js standard T1 is the 3D build in `film.js` (§1.6). The 2D [`characters/t1_rig.js`](./characters/t1_rig.js) (`TinyT1Rig.drawT1`) is for thumbnails and legacy 2D stories.
- **Legacy look (stories 994–999):** crisp `#FFFFFF` studio canvas with a `#151820` ground line (`y ≈ 1344–1360`). Use it only when explicitly asked.

---

## 1. The 993 Standard (three.js one-take): copy this

### 1.1 Start every new Short from the template
Copy these from `993_05-dec-26_wasnt_supposed_to_work/` into the new `<rev>_<dd-mmm-yy>_<slug>/`. Then replace the story content, never the machinery.

| File | Role |
|---|---|
| `index.html` | Importmap (`three` → `./three/build/three.module.js`, `three/addons/` → `./three/examples/jsm/`) + caption CSS (§1.7) |
| `film.js` | Scene, T1 3D rig, camera spline, lights, post, captions; exposes `window.render(t)`, `window.renderCover(t)`, `window.DUR`, `window.READY` |
| `timeline.json` | **Single source of truth**: beats, events, captions, SFX. Read by both `film.js` and the audio builder. |
| `three` | Symlink to `skills/lemo-opuscar/node_modules/three` (r170) |
| `audio/build_soundtrack.py`, `audio/fetch_sfx.py` | Pure-SFX soundtrack from `timeline.json` → `audio/sfx_only.wav`, `cues_placed.json` |
| `qa/render_short.mjs` | `--stills t1,t2,…` for QA stills, `--video` for the 60 fps render (Metal GPU) |
| `qa/cover.mjs` | `Cover.jpg` via `window.renderCover(t)` |
| `qa/qa_audio.py` | earshot audit of the final mix |
| `qa/finalize.sh` | Two-pass loudnorm mux, deliverables copy, story symlinks |
| `<slug>.md`, `CREDITS.md`, `publish_guide.md` | Script/beat sheet, licences, publishing pack |

### 1.2 Story shape (33 s, 8 beats, one continuous take)
| Beat | Time | Job | 993 example |
|---|---|---|---|
| 1 | 0.0–4.2 | **Setup A**: the plan, mid-action at frame 0 | Chalk writing the field-effect idea on a blackboard |
| 2 | 4.2–8.0 | **Setup B**: the people | Office doors light up one by one; scientist silhouettes behind frosted glass |
| 3 | 8.0–12.0 | **Setup C**: the tools | PSU switches on, needle swings, CRT warms, lamp clicks on |
| 4 | 12.0–16.6 | **Failure**: cold grade | Probe taps, a spark, a flat trace, run numbers climbing (112 → 115), a paper crumple |
| 5 | 16.6–20.6 | **The turn**: 1 s hush, then T1 switches ON and speaks | Speech bubble: "Maybe you're looking in the *wrong place*." T1 walks over and taps the crystal |
| 6 | 20.6–24.4 | **The dive**: macro explanation | Camera dives under the gold wedge into the germanium lattice; electrons trapped at the surface |
| 7 | 24.4–28.6 | **Breakthrough**: gold | Contact, surge, the scope trace blooms into a big sine: "DECEMBER 1947 / IT WORKED." |
| 8 | 28.6–33.0 | **Title + celebration** | T1 cheering in hops beside the device; the 3-line title with a `TINY TRANSISTOR` badge |

**Writing rules:**
- Parallel setup lines ("They had the idea / scientists / equipment"), then one "But…" line.
- T1 says exactly **one** line, in a speech bubble, at the turn.
- The title restates the hook as the payoff.

### 1.3 Camera: one continuous take (the user's "1 to 1 camera")
- **No cuts.** Every beat lives in **one connected 3D set**, and the camera travels between beats.
  - Stack the story **vertically**: blackboard and doors high, shelf with scope/PSU in the middle, bench, crystal and T1 low. A 9:16 frame is narrow (horizontal FOV ≈ 0.56 × vertical FOV).
- **The path** is a C1 cubic-Hermite spline through keys `{t, p[x,y,z], l[x,y,z], f}`:
  - Catmull-Rom tangents: `(K[i+1] − K[i−1]) / (t[i+1] − t[i−1])`.
  - Keys every **1.0–2.0 s**, about 22 keys in 33 s. Add a key wherever a subject would leave frame; never fix it with speed.
- **FOV:**
  - **38–41°** for the room (blackboard, doors);
  - **36°** for the shelf/equipment;
  - **34–35°** for T1 and macro.
  - Change FOV by ≤ 3° between neighbouring keys.
- **Clipping:** `near = clamp(0.04·d, 0.0004, 0.05)`, `far = 30`, where `d` = camera-to-look distance (allows millimetre macro).
- **Handheld breath, scaled to subject distance:**
  - amplitude `a = 0.0045·d`;
  - `x += (0.6·sin(0.9t) + 0.25·sin(2.3t + 1))·a`;
  - `y += (0.5·sin(1.1t + 2) + 0.2·sin(2.9t))·a`.
- **Impact shake** only on story hits: spark `0.004·d`, scope boom `0.006·d` (pulsed, `sin(90t)` / `cos(77t)`).
- **Macro dive:** go from the bench (d ≈ 0.3) to about 3 mm from the crystal surface. Pass *under or beside* transparent or gold props, never through them. Clamp the camera above the crystal top.
- **Depth of field follows the subject every frame:**
  - BokehPass `focus = d`;
  - `aperture = clamp(0.0016 / d, 0.0005, 0.08)`;
  - `maxblur = 0.006` (0.009 when `d < 0.05`).
- **Never a dead frame:** frame 0 is already mid-action (chalk pre-roll `PRE = −0.42 s`, first caption pre-roll 0.32 s), and every frame has motion (camera breath, dust motes, a live prop).

### 1.4 Set and lighting (993 values)
- **Look:** a warm, dark 1940s lab diorama. Wooden bench, green blackboard, frosted office doors with gold lettering, a green CRT scope, a black PSU with an analogue meter, a desk lamp, and dust motes in the light.
  - Props are real 3D (RoundedBox, Extrude).
  - Text on props is `CanvasTexture` (chalkboard, door names, run-number card, scope screen), redrawn per frame only where it animates.
- **Renderer:** `ACESFilmicToneMapping`, exposure `1.0` (dips −18% during the hush). `setPixelRatio(1)`, `HalfFloat` composer with MSAA 4.
- **Fog:** `FogExp2('#1b1612', 0.16)`.
- **Lights:**

  | Light | Values |
  |---|---|
  | Hemisphere | `#a9bfd6` / `#3a2c20`, 0.5 |
  | Window key (directional, shadows 2048) | `#a8c8ff`, 0.9, from (−2.5, 3.2, 1.6) |
  | Board spot | `#ffe2b8`, 2.2 |
  | Desk lamp (spot, shadows) | `#ffd49a`, 0.55 × level |
  | Door practicals (point) | `#ffc98a` |
  | CRT (point) | `#7dff9a` → `#ffbe3a` after the surge |
  | Gold breakthrough | `#ffb52e`, 0.08 |
  | Spark | `#bfe0ff`, short pulses |
  | T1 glow | `#ffc400`, inside the rig |

- **Light timing:**
  - **Light things before the camera arrives** (door lights at 4.45 / 5.25 / 6.05 s), never after.
  - Every practical switch-on is an event in `timeline.json` with a matching SFX.
- **Inverse-square rule:** macro lights stay tiny (spark at contact 0.004; gold emissive ≤ 0.22). A light millimetres from the lens whites out the frame.

### 1.5 Mood arc and grade
**Arc:** warm (setup) → **cold** (failure, 12.0–16.9 s) → **hush** (15.8–16.8 s: hemisphere −35%, exposure −18%) → warm (T1 ON) → **gold** (breakthrough) → warm celebration.

Post chain: `RenderPass → BokehPass` (hide additive Points during its depth pass) `→ UnrealBloomPass(0.4, 0.5, 0.9)` (+0.25 at the breakthrough, +0.35 pulse on the scope boom) `→ OutputPass →` display-space grade:

| Grade step | Value |
|---|---|
| Warm lifted blacks | `c = c·0.94 + (0.035, 0.027, 0.02)` |
| Cold mix | up to 0.85 during the failure |
| Flash | colour `(1.0, 0.78, 0.32)`: scope boom 0.3, T1-on 0.12, spark 0.25 |
| Vignette | 0.32 |
| Grain | soft 2-px grain at **0.018** (`floor(vUv·(540, 960))`). Finer or stronger grain doubles the file size. |

### 1.6 T1 in three.js
- **3D build of the design sheet** in millimetre units, `root.scale = mm × 1.25`:
  - RoundedBox `#2D3139` body with the `T1` mark and the extruded metal tab;
  - `#C8CCD2` limbs;
  - `#FFC400` gloves and boots;
  - a canvas-texture face;
  - inverted-hull `#151820` ink outlines (BackSide shader pushing along the normal).
- **Acting on 2s:** `step12(t) = floor(t·12)/12` (pose, breath, walk, gestures).
  - Camera, lights and particles stay smooth at 60 fps.
  - Squash and stretch are volume-preserving: `scale(1/√sq, sq, 1/√sq)`.
- **Performance beats:**
  - OFF (dark, slumped lean 0.14);
  - ON (gold glow + ticks + on-ding);
  - walk (4 steps, foley on each);
  - point and tap (side 0.72, forward −0.38);
  - celebrate (hops every 0.625 s, a `hop_land` sound on each).
- **Scale story:** T1 is tiny on the bench. Frame him at FOV 34° from about 0.3 m so he fills about 40–55% of the frame height.

### 1.7 Captions (DOM overlay, deterministic per `t`)

| Element | Spec |
|---|---|
| Font | `Avenir Next` 800, **82 px / 104 px** line height, `#FFF8EC`, letter-spacing −0.5 px |
| Text shadow | `0 0 2px #151820, 0 3px 0 rgba(21,24,32,.85), 0 8px 28px rgba(10,8,6,.65)` |
| Scrim | Soft radial `rgba(12,9,6,.42 → 0)` behind every caption. No boxes. |
| Keyword | `*word*` in `timeline.json` → `#FFC400` (cold mood `#9FD8FF`, gold mood lines `#FFE7A3`) |
| Size limits | 2 lines (3 for the title), 2–3 words per line |
| Word spacing | `join(' ')` plus `.w { margin: 0 4px }`. Never fused words. |
| Positions (top y) | Setup 1185 · macro 1220 · title 1130 · T1 speech bubble 250 (top band, clear of T1) |

**Animation:**
- Words stagger **0.085 s**.
- Each word pops over 0.22 s with `backOut`; keywords pop ×1.06.
- Words rise 26 px and come in from a 6 px blur.
- Exit is 0.2 s (fade, 20 px rise, blur 8 px).

**T1 speech bubble:** `#FFFDF6`, radius 64, 7 px ink border + tail, a gold `T1` tag, 70 px text, keyword `#D99000`.

**Title card:**
- 76 px lines;
- keywords in Georgia italic 700, 80 px;
- a `TINY TRANSISTOR` badge (gold `#FFC400`, ink border) pops 0.9 s after the title.

Choose the camera look-height per beat so subjects sit **outside** the caption bands (top 250–600, lower 1150–1450). Never move the captions onto the subject.

### 1.8 Sound (pure SFX, no music)
- **Bed:** lab room tone + scope buzz at −21 dB for the full length, decorrelated L/R. It dips for the hush and the macro.
- **Every visible event has its sound,** cued from `timeline.json` (±1 frame):
  - chalk writing and tap;
  - door switches;
  - far footsteps;
  - relay, needle and CRT hum;
  - lamp click;
  - probe taps, buzz, spark and crumple;
  - T1 on-ding, tiny steps and crystal tap;
  - dive whoosh, deep hum and sizzle;
  - contact, small spark, surge, ding and gasp;
  - laugh, bells and hop-lands.
- **Transitions:** soft `whoosh_air` (−11 to −14 dB) only on real camera travel.
- **Silence before the turn:** a 1 s hush dip before T1 switches on. The first sound after it is the on-ding.
- **Gain range:** −5 dB (contact, lamp) to −20 dB (far footsteps). Pan follows screen x within ±0.4.
- **Sources:** CC0 / CC BY only, listed in `CREDITS.md` (e.g. dobroide chalk, CC BY 35038).
- **Earshot gate `p_real ≥ 0.77`:** 993 scored **0.935**. Ignore earshot's "add music" suggestion; the series rule is no music.

### 1.9 Render, master, export
- **Render:**
  - `node qa/render_short.mjs --video`;
  - headless Chrome on the GPU (`--use-angle=metal --enable-gpu --ignore-gpu-blocklist`);
  - JPEG q96 frames piped to `libx264 -preset slow -crf 17 -tune grain -pix_fmt yuv420p -r 60 -movflags +faststart`;
  - 1,980 frames in about 5.5 min.
- **Master** (`qa/finalize.sh`):
  - two-pass `loudnorm=I=-14:TP=-1.5:LRA=11:linear=true`, then `volume=-0.2dB`, because AAC adds about +0.2 LU;
  - AAC 256 kbps 48 kHz;
  - result **−14.0 LUFS**, **≤ −1.5 dBTP**.
- **Deliverables:** in `output_video/tiny_transistor/<rev>_<dd-mmm-yy>_<slug>/`:
  - `<Title>.mp4`, `<Title>_sfx.wav`, `Cover.jpg` (1080×1920);
  - `CREDITS.md`, `publish_guide.md`, `cues_report.json`;
  - relative symlinks to the `.mp4` and `Cover.jpg` in the story folder.
- **Cover:** `window.renderCover(t)` at the most emotional readable frame (993 used 19.75 s: T1 ON, pointing), with a 132 px title and the gold badge.

### 1.10 QA gate (all must pass before delivery)
1. Stills at every beat and along **every camera transition** (`--stills`). Check:
   - no camera passing through props;
   - no transparent prop washing the frame;
   - no subject in a caption band;
   - no dark windows or props on arrival.
2. Frame 0 is complete and mid-action; no blank or black frames; zero page errors in the render log.
3. Title and captions fit 960 px. Long titles split into 3 lines.
4. Breakthrough and contact are not overexposed. Bloom, gold and CRT light are capped as in §1.4–§1.5.
5. Audio: −14.0 LUFS, ≤ −1.5 dBTP, earshot ≥ 0.77, every event cue present (`cues_placed.json`).
6. File: 1080×1920, 60 fps, 33 s at about 190 MB. If it is much bigger, the grain is too fine.

### 1.11 Pitfalls already paid for
1. Point and spot lights millimetres from a macro camera blow out the frame (inverse-square).
2. A transparent prop between the camera and the subject turns the frame into a flat colour wash. Frame the macro *under or beside* it.
3. Camera paths cross posts and shelves unless stills are checked along every transition.
4. Caption words fused (`join('')`). Always `join(' ')` with a word margin.
5. Name collisions in one big module (`pulse` the function vs the points object). Name fx objects explicitly (`wirePulse`).
6. Per-pixel grain made a 460 MB file. Use 2-px grain at 0.018 with CRF 17 `-tune grain` (194 MB).
7. zsh: use `${VAR}`, never `$VAR:l` (zsh reads `:l` as a modifier).

---

## 2. Visual & Audio Lessons (all formats)

1. **Electronic component silhouettes (e.g. vacuum tubes):**
   - Draw recognisable industrial silhouettes: a tapered ST glass envelope with cool transparent cyan-ice fill `rgba(182, 218, 240, 0.35–0.48)`. **Never** flesh, peach or pink skin tints on smooth cylindrical capsules.
   - Always include internal structural cues: chrome mercury getter cap on the top dome, mica spacer discs, finned dark steel anode plates, glowing red/orange filaments, glass stem pinch, ribbed octal base, centre keying post and brass pins.
2. **Audio: pure SFX, no background music:**
   - Tiny Transistor Shorts use **pure real SFX + foley + spatial ambience only, with no background music**, unless explicitly requested.
   - Layer decorrelated L/R room tone and diegetic ambience (e.g. 60 Hz transformer hum + high-voltage sizzle shaped to heat states).
   - Footsteps must not repeat and must alternate, panning with T1's screen x.
   - Use real whistling, and stop-down tension dips before big ideas.
   - Only earshot-audited CC0 / CC BY / Mixkit sounds (`p_real ≥ 0.77`, −14.0 LUFS, −1.5 dBTP).
3. **Standard export** (`output_video/tiny_transistor/<rev>_<dd-mmm-yy>_<story_slug>/`):
   - **Folder names:** always use a reverse countdown prefix (`<rev> = current_min_prefix − 1`, counting down from `999`) so the newest story sorts at the top.
   - **Files:**
     - final `.mp4` (60 fps, −14.0 LUFS) and `_sfx.wav` stem;
     - a **matching-ratio `Cover.jpg`** (1080×1920 for Shorts; never 16:9 for Shorts);
     - `CREDITS.md`, `cues_report.json`;
     - a concise but thorough `publish_guide.md`: A/B titles, thumbnail strategy, SEO description with CC BY URLs, backend tags under 500 characters, pinned comment, Studio checklist.
   - **Symlinks:** link the `.mp4` and `Cover.jpg` inside `tiny_transistor/stories/<rev>_<dd-mmm-yy>_<story_slug>/` (relative links to `../../../output_video/...`).

## 3. Painterly & Krita Hybrid Direction (future, only on request)

Inspired by Seth Boyden's *An Object At Rest* (`NBVCIgfyciA`, analysed with `rea-video` and `earshot`). It is **not** the default; §1 is.
- **Target look:**
  - organic ink outlines with uneven weight and subtle hatching over mottled watercolour paper washes;
  - warm lifted-black shadows (avoid stark `#000000` / `#FFFFFF`);
  - era- and mood-coded palettes;
  - blurred foreground vignettes and subtle diagonal light shafts.
- **Stepped character, smooth camera:**
  - animate character acting **on 2s/3s (12 / 8 fps)**;
  - run camera, parallax and atmosphere smoothly at 24/60 fps;
  - keep story beats 1–2.5 s for 9:16 retention.
- **Krita hybrid workflow:**
  - paint paper grain, washes and T1 sprites in **Krita Desktop** (`cli-anything-krita` for layer and filter management, `krita --export-sequence` for frame-sequence export);
  - then composite camera motion, multi-plane depth and earshot-audited pure SFX.
