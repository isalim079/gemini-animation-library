# MINDFABLE (`@mindFable079`) — Style Sheet (MEDIUM: 2D)

> **PROTECTED: ask before editing.** Every agent follows this file. Before changing, moving, renaming or deleting it, ask the owner and wait for a clear yes. Ideas for changes go in `docs/canon_change_requests.md`.
>
> **Medium: 2D.** MindFable is a **2D cartoon film**. Every character, prop, symbol and story object is a flat, ink-outlined **drawing**. three.js is only the **multiplane camera stand**: it holds the 2D drawings on paper layers at different depths and gives them a real lens, real light and real parallax. If the viewer can tell something is a 3D model, it is wrong. §14 holds the 2D production rules.
> Precedence: the user's message in chat → **this sheet** → `docs/canon/DIRECTOR_BIBLE.md` → `mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md` (full tables; the § numbers below point into it) → `MINDFABLE_REFERENCE_CARD.md` → `STYLE_GUIDE.md`.

## 1. Identity in one breath
Psychology, perception and behaviour science told as short stories with **Zico**, a white-dome cartoon guy in a **gold hoodie**.
**Look: "Lit Paper Diorama."** Flat, ink-outlined 2D Zico (a card) stands inside a real three.js miniature set of matte paper cards, with motivated soft light, fog, depth of field and cut-out shadows.
**Feeling:** the friend who read the study. Curious, precise, warm, never preachy.
**Goal:** recognition → curiosity → retention → emotional payoff → brand memory.

## 2. Format
| Item | Value |
|---|---|
| Shorts | 1080×1920, 60 fps, 18–35 s (illusion loops may be 18 s) |
| Long-form | 1920×1080, 60 fps (master guide §19) |
| Units | 1 unit = 1 m = Zico's height. Feet at y = 0. |
| Tone mapping | **`NeutralToneMapping` only** (ACES turns the gold orange) |
| Camera | **1:1 numeric shots with cuts** (each shot = data; master guide §7). Not a one-take. |

## 3. Start a new Short (exact recipe)
1. Read `mind_fable/MINDFABLE_REFERENCE_CARD.md` fully, and `mind_fable/voice_profile/VOICE_PROFILE.md`.
2. Next prefix: `ls mind_fable/stories | sort | head -1` → new prefix = that number − 1. Create `mind_fable/stories/<rev>_<dd-mmm-yy>_<slug>/`.
3. **Copy the newest three.js MindFable story** (currently `995_09-dec-26_ebbinghaus`; `996_07-dec-26_mcgurk` is the other three.js build): `index.html film.js lemo_post.js scene.json timeline.json lines.json build_timeline.py generate_voices.py fonts/ audio/build_audio.py qa/render_short.mjs qa/cover.mjs qa/qa_audio.py qa/asr_takes.py qa/finalize.sh`.
4. Symlink `three` (`ln -s ../../../skills/lemo-opuscar/node_modules/three three`). Copy or symlink `zico_rig.js` from `mind_fable/characters/`.
5. Edit the slug and output names in `qa/finalize.sh`.
6. Write `<slug>.md` (story, beat sheet, the source study with authors and year), then `lines.json` (voice lines), generate voices, run `build_timeline.py`, then change the set, props and shots in `scene.json` / `film.js`.
7. **Note:** `mind_fable/engine/` in master guide §15.2 is planned, not built. Today the story's own `film.js` is the engine. Keep its renderer, post, card shader, caption and render code; change story content only.

## 4. Story shape (retention system, master guide §9)
| Phase | Time | Job |
|---|---|---|
| **STOP** | 0–1 s | The anomaly is already in motion. Zico mid-reaction, gold hoodie visible, hook question fully on screen, a non-flat light preset, sound on frame 0. |
| **OPEN THE LOOP** | 1–3 s | The consequence. First camera change by 2.0–2.6 s. The question is complete by 3 s. |
| **SETUP** | 3–8 s | Study badge ≤ 2 s. First metaphor by about 6 s. |
| **MECHANISM** | 8–15 s | Mind Room or Gold Thread. A light-preset change. Zico tries and fails. |
| **TURN** | 15–25 s | Designed silence, then the **Zico Look** (at 60–75% of runtime; silent if grave) with REVELATION or SHOCK light. |
| **ECHO** | End | Payoff line. Frame 0 rhymed but changed. Clean loop. The Fable Knock. |

- New visual information every 1.5–2.5 s; never a 3 s gap. Average shot length 2.2–2.8 s (playful 1.8–2.4; grave 2.6–3.4).
- Hook types H1–H14 (reference card). Never the same type twice in a row.
- **Never open with** Zico standing while the narrator explains, a logo, a title or a research card.
- Every claim is sourced (study badge: `Author, Year · Place`).
- Every Short has ≥ 4 of the 5 signatures: golden Zico in a muted world · paper diorama · light is the feeling · Mind Room / Gold Thread · Zico Look + Fable Knock.

## 5. Zico (never off-model)
- Rig: `mind_fable/characters/zico_rig.js` → `window.MindFableZico.drawZico(ctx, opts)`, drawn into a `CanvasTexture` on a card. **Never** a 3D Zico; never hand-drawn substitutes.
- Silhouette: white dome head (0.48 H, wider than the body), swept spiky dark-brown hair `#38261E`, **gold open hoodie `#F4B400`** with white tee and drawstrings, stubby legs. Optional navy backpack `#2A3F6F`.
- Face: dot eyes `#2B2B2B` (no highlights), short brows (carry emotion first), no nose, no teeth, D-mouth `#6B191C` / `#EA6958`. One extra at a time (`?`, `!`, sweat, anger cross, sigh).
- Ink `#2B2B2B`, line width `clamp(0.018·H_px, 3, 14)` px. One hard crescent shade away from the key light.
- Squash and stretch 0.88–1.15. Head tilt ≤ 12°. Turn = `scale.x` flip. Never view the card > 20° off-axis.
- Every surprising fact gets a Zico reaction within 0.20–0.35 s. Disturbing facts get **uneasy-still**.
- Zico has at most 2 lines. He applies the science; he never explains it. Lip-sync only on his own lines.
- Never: change hoodie, hair, eyes or colours; tint him pink; dress anyone else in gold or white.

## 6. Camera (1:1 = every shot is numbers)
Shot table (anchor = Zico's feet at origin; full table with OTS, LOW, HIGH etc. in master guide §7.3):

| Shot | FOV | Distance | Target y |
|---|---|---|---|
| ECU | 20° | 1.56 | 0.66 |
| CU | 24° | 2.35 | 0.58 |
| MCU | 28° | 2.61 | 0.52 |
| MS | 28° | 3.21 | 0.46 |
| MWS | 30° | 4.48 | 0.48 |
| WS | 32° | 6.97 | 0.72 |
| EWS | 36° | 13.85 | 1.44 |

- FOV 20–40° (≤ 50° only for POV, max 2 s). `near = clamp(0.04·d, 0.01, 0.5)`, `far = 60`.
- DOF (lemo `makePost`): aperture CU 42 / MS 45 / WS 59, `maxCoc 14`.
- Moves: **HOLD_BREATH** is the default (1.5–3 %d/s drift). PUSH_SNAP 0.20–0.35 s `easeOutExpo` (≤ 2 per Short). ARC ≤ ±20°. WHIP ≤ 1. MIND_DIVE ≤ 1. Ease-out ≥ 1.25 × ease-in.
- The camera moves *between* actions, never during them. Breath shake 0.06–0.10°, seeded.
- Each Short uses ≥ 4 shot IDs and ≥ 3 moves; CU + MCU ≥ 40% of runtime.
- Camera data per shot: `{projection, preset, move, anchor, keys[{t,pos,target,fov,roll,focus,aper}], curve:'hermite', timing, shake, dof}`.

## 7. Light (light carries the emotion)
- Rig: hemi + key (the only shadow caster, default from screen-right above) + fill + rim + **front fill for cards (mandatory, or the card goes black)** + ≤ 4 practicals + idea light.
- Nine presets with full values in master guide §6.3: NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (2-frame flash, exposure 1.45) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12 over 1.2 s) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical `#FFC48A` mandatory).
- Blend presets over 0.6–1.2 s, always motivated.
- **Measured targets:** Zico face 226–240 in NORMAL, never below 125 in DARK; face minus background ≥ 60–100; hoodie hue 36–48°. Measure on stills; don't judge by eye.
- Post: lemo DOF → bloom → grade → output. Grain at ffmpeg mux, not in the page.

## 8. Colour
- 60% world neutrals, 30% secondary, ≤ 10% Zico plus **one** accent per shot.
- Neutrals: night `#10141C` deep `#182030` slate `#263043` steel `#3B4760` dust `#66718A` fog `#9AA3B5` mist `#C9CFD8` parchment `#EFE9DD` umber `#3A2E24` clay `#6E5846` sand `#BFA98A`.
- Accents: teal `#2F9C95` sage `#7FA38A` blue_sad `#4E6E9E` rust `#C4553A` red_danger `#B3262E` teal_deep `#134B4F` peach `#F2C6A7` mint `#A8DCCF` light_reveal `#FFF1C9`.
- **Gold is reserved** for Zico, the Gold Thread, the idea light and caption keywords (2–15% of the frame).
- Banned as dominant colours: purple, magenta, pink, pastel worlds, neon, pure black or white backgrounds.

## 9. Sets
- Matte paper-card diorama with real depth layers, fog, contact shadows and cut-out-shaped shadows (master guide §4).
- **Mind Room:** mental processes happen as objects in a room inside Zico's head. **Gold Thread:** cause and effect drawn as a gold line.
- Reuse set types from master guide §4.7 (bedroom night, street day, office, lab, void, Mind Room).

## 10. Sound, music, voice
- Restrained, physical, real (earshot `p_real ≥ 0.77`). Room tone always.
- Visual event → material SFX on the frame (±1 f). Emotion → breath, heartbeat or drop-out. Realization → idea tick. Transition → short whoosh ending on the cut, or J/L sound.
- ≥ 2 J/L cuts; 1–2 designed silences (0.4–0.9 s) before the twist. No meme SFX, no per-word pops, no sample repeated within 4 s.
- **Music "Wood, Breath & Felt":** kalimba, hang, clarinet/bassoon, pizz bass, harp, glass harp, felt piano. Starts after the hook line; 12–16 dB under the voice; stops for the silence and the Zico Look.
- **Fable Knock** (sonic logo): two wood knocks + kalimba A4 → F♯5 (minor variant A4 → F5 for grave endings).
- **Voice:** Qwen3-TTS only. Narrator `ryan`, Zico `aiden` (see `VOICE_PROFILE.md`; on Apple `mps` use `float32` and `language="english"`). Exactly one stressed word per sentence = the gold caption keyword. Every line passes the ASR check (`qa/asr_takes.py`).
- WPM: hook 160–175 · explain 145–160 · suspense 120–135 · reveal 110–125 (0.5–0.8 s pre-pause) · ending 105–120.
- Master: **−14 LUFS ±0.5, ≤ −1.0 dBTP**, LRA 4–8 LU.

## 11. Captions
- Nunito 900, 60 px, white with a 9 px `#151820` stroke; keyword `#FFC400`. Fraunces for titles. Self-hosted fonts (`fonts/`).
- Band y 1340–1480, centred, ≤ 2 lines, 2–3 words per line, ≤ 5 words per caption, word gap ≥ 28 px.
- Words pop on spoken onsets (0.86 → 1.06 → 1.0 over 0.14 s). No typewriter, no bounce.
- **Hook text:** 3–7 words, 72–84 px, y 200–520, fully visible at t = 0.
- Never over faces or key action. Move the camera target, not the captions.

## 12. Deliver
- Output folder `output_video/mind_fable/<rev>_<dd-mmm-yy>_<slug>/`: `<Title>.mp4` (1080×1920, 60 fps), `Cover.jpg` (1080×1920, ≤ 3 hook words + Zico + focal visual inside y 480–1460), `publish_guide.md`, `CREDITS.md`, `cues_report.json`. Symlink the `.mp4` and `Cover.jpg` into the story folder.
- For optical illusions: verify the real pixel values of the proof with Pillow on the stills (the illusion must be honest).
- Seamless loop: at `t = DUR`, camera, UI and Zico ease back to match frame 0.

## 13. Never
- Competitor looks: pastel pink, white-and-pink round characters, kinetic word stacks, circle head-portals, violet/yellow saturated vectors, ghost statistics, birds, stick figures, real-UI worlds.
- Generic AI voice, trailer voice, kids'-educator tone, or imitating a real narrator.
- ACES tone mapping. Gold anywhere it isn't reserved. Unsourced claims.
- 3D models: no spheres, rounded PBR props, metal, glass, 3D characters or 3D text. If it isn't a drawing or a paper slab, it doesn't belong.

## 14. 2D production rules (a 2D film shot on a multiplane camera)

### 14.1 The principle
Think of the classic **multiplane animation stand**: painted 2D layers stacked at different distances under one camera. MindFable does the same in three.js:
- **Drawings** (Zico, other actors, story objects, symbols, UI-like props) are 2D canvas drawings → `CanvasTexture` → a flat card (`cardMesh`).
- **The set** is paper: flat wall cards and thin paper slabs. No modelled furniture with rounded shading.
- **The camera** adds what 2D can't fake well: true parallax, depth of field, motivated light and soft cut-out shadows.

### 14.2 What may exist in the scene
| Allowed | How | Never |
|---|---|---|
| Character cards | `cardMesh(tex, w, h, {pivotBottom:true, castShadow:true})`, drawn by the rig | 3D character models |
| Story-object cards (pizza plates, rulers, signs, phones, books) | Drawn in canvas with the same ink as Zico, `cardMesh` | Modelled 3D props |
| Wall and backdrop cards | `PlaneGeometry` + `paperMat(hex)` (roughness 0.88–0.92, metalness 0, paper grain) | Photo or PBR textures |
| Paper slabs (tabletop, shelf, wainscot) | Thin `BoxGeometry`, 0.04–0.16 deep, `paperMat` | Bevelled, rounded or glossy objects |
| Paper lamp shades, cords | Open `ConeGeometry` / thin `CylinderGeometry` in `paperMat` | Metal or glass |
| Glows, pulse rings, light shafts | Flat additive planes (`AdditiveBlending`, `depthWrite:false`) | Volumetric 3D effects |

### 14.3 Depth layers (master guide §4.2; z measured from the action plane, camera at +z)
| Layer | z | Content | Ink outline |
|---|---|---|---|
| L0 Backdrop | −10 to −14 | Sky or wall gradient, horizon | none |
| L1 Far set | −4 to −6 | Silhouette cards: skyline, far furniture, crowd | none |
| L2 Mid set | −1.2 to −2.5 | The room: wall, windows, shelves, 2–5 props | none (unless a story object) |
| **L3 Action plane** | −0.3 to +0.3 | Zico, actors, story objects | **ink** |
| L4 Foreground | +0.5 to +1.2 | Framing cards: door frame, desk edge, a leaf | none, dark, heavily blurred |

- **Only L3 has ink outlines.** The ink tells the eye what matters.
- At most 7 readable shapes in L2 + L3 per shot. No set detail thinner than 6 px on screen, no patterns finer than 24 px.

### 14.4 How a 2D card takes light (995 card shader; copy it)
- Card colour = drawing × `tint` × `gain` (0.90–0.96), plus a **rim** on the edge facing away from the key (`rimCol` per light preset, `rimAmt` 0.22–0.42, `rimW` 6 texels).
- `cut 0.2` discards transparent pixels; the shadow uses a depth material with `alphaTest 0.45`, so **the shadow is the drawing's silhouette**.
- Flat graphic cards (plates, guides, rulers) use `castShadow:false, depthWrite:false`.
- Each light preset sets the card values too (`card: [tint, gain]`, `cardRim: [colour, amount]`), so 2D drawings shift with the room's light like paper under a lamp.
- The front fill light is mandatory; without it, cards lit from behind go black.

### 14.5 Card rules (keep the 2D illusion)
- A card is never seen more than **20° off-axis** (25° for one passing frame). Beyond that, swap to another drawing (profile view), never orbit further.
- Turning around = flip `scale.x` on a held drawing, or switch to a profile drawing. Never rotate a card in 3D to "turn" a character.
- Card height `1.1 H` for headroom; pivot at the feet. Every actor card gets a blurred contact-shadow ellipse under its feet.
- The camera moves **across** the layers (push, truck, crane, small arcs ≤ ±20°), never around them.

### 14.6 2D animation craft
- **Drawings on 12 fps.** Redraw a character canvas only when its pose parameters change (at most 12 times a second). Canvas size follows on-screen height (256 / 512 / 1024 / 2048 px tall, 15% hysteresis).
- **Pose-to-pose** with the rig's options (expression, brows, mouth, arms, tilt, squash); blend numbers between key poses, never jump inside an `if`.
- **Ink weight is consistent:** `clamp(0.018·H_px, 3, 14)` px for Zico, and the same formula for story-object drawings, so everything in L3 looks drawn by one hand.
- **Fast moves** (> 1/3 of the screen in < 0.15 s) get 1–2 smear or multiple drawings, then a clean pose.
- **Follow-through:** hair tufts and drawstrings lag by 1 drawing and settle.
- **Comic punctuation is drawn**, in the same ink: `?`, `!`, sweat drops, tremble lines, dotted trajectory arcs. One extra at a time.
- **Mouths** are replacement drawings (3–4 shapes) driven by voice RMS, stepped on 12 fps, only on Zico's own lines.
- **Gold Thread:** a drawn gold stroke (canvas path revealed over time, or a line on a card) that connects cause to effect. It is flat, never a 3D tube.

### 14.7 Illusions and proofs (MindFable's specialty)
- Draw the illusion geometry in 2D canvas with exact numbers (radii, lengths, grey values), on a card facing the camera straight on (≤ 5° off-axis), so perspective doesn't distort the proof.
- During the reveal, keep the boards at full colour and contrast. Verify the real pixel values with Pillow on the stills; the proof must be honest.
