# DIRECTOR BIBLE — three.js Film Craft for All Channels

> **PROTECTED: ask before editing.** Every agent follows this file. Before changing, moving, renaming or deleting it, ask the owner and wait for a clear yes. Ideas for changes go in `docs/canon_change_requests.md`.

This file is the shared craft for **MindFable**, **Tiny Transistor** and **Big Brother**.
It tells you *how a professional director and animator thinks*, in numbers you can copy.
Each channel's `STYLE_SHEET.md` (in `tiny_transistor/`, `mind_fable/`, `big_brother/`) sets the channel's own values and its **medium**: Tiny Transistor is full 3D, MindFable is 2D on a multiplane camera, Big Brother uses illustrated scenes with selective drawn motion. **When the two differ, the channel sheet wins.**

**Big Brother** follows [the dedicated prompt](../../big_brother/MASTER_PROMPT.md) and study 981. For that channel use the sheet’s rendering, timing, holds, gesture, voice, type, mix and QA rules in place of generic Shorts or three.js requirements below. A held illustration can carry a line. Sync audible contacts within one delivery frame and use phonemes for visible speech. A blink can be silent.

---

## 0. The ten laws (memorise these)

1. **Copy the template; change only the story.** Every channel has an approved build. Copy it, then replace story data. Never rewrite the renderer, post chain, render script or mixer.
2. **One source of truth.** `timeline.json` holds every beat, event, caption and sound cue. Picture and audio both read it. Never type a time in two places.
3. **Deterministic frames.** `window.render(t)` draws frame `t` the same way every time. No `Math.random()`, `Date.now()`, `performance.now()`, `requestAnimationFrame` timing or video elements. Use a seeded RNG (`mulberry32(seed)`).
4. **1:1 camera.** Every camera position is numbers: `{t, pos[x,y,z], look[x,y,z], fov}`. Nobody may need to guess a shot.
5. **Native resolution.** 1080×1920, 60 fps, `setPixelRatio(1)`. Never render small and upscale.
6. **Never a dead frame.** Frame 0 is already mid-action. Nothing on screen is frozen for more than 0.5 s. There is no blank, black or loading frame.
7. **Motivated everything.** The camera moves because the story moves. A light changes because a lamp turned on or a feeling changed. A sound plays because something on screen made it.
8. **Light the subject before the camera arrives.** Never reveal a dark set and then switch it on.
9. **Every visible event has a sound** within ±1 frame (±16.7 ms at 60 fps).
10. **Prove it with stills before rendering video.** Render QA stills, look at every one, fix, and only then render the full video.

---

## 1. The render contract (every channel, every story)

| Item | Rule |
|---|---|
| Page | `index.html` with an importmap: `three` → `./three/build/three.module.js`, `three/addons/` → `./three/examples/jsm/` |
| three.js | r170, via the symlink `three -> ../../../skills/lemo-opuscar/node_modules/three` |
| Globals the page must set | `window.render(t)`, `window.renderCover(t)`, `window.DUR` (seconds), `window.READY = true` only after fonts, textures and JSON are loaded |
| Canvas | 1080×1920, `antialias:false` plus MSAA in the composer, `preserveDrawingBuffer:true`, `setPixelRatio(1)` |
| Colour | `outputColorSpace = SRGBColorSpace`; tone mapping as the channel sheet says |
| Time | `t` in seconds, float. Character drawings step on 12 fps: `step12 = t => Math.floor(t*12 + 1e-6)/12`. Camera, light and fx stay smooth at 60 fps. |
| Randomness | Seeded only: `const rnd = mulberry32(1234)`, called in a fixed order at build time, never inside `render()` unless re-seeded per frame |
| Text on props | `CanvasTexture`; redraw only the textures that animate |
| Fonts | Self-hosted files, `await document.fonts.load(...)` before READY. Never fall back to the system font. |
| Errors | Zero `pageerror` lines in the render log. A single error fails the build. |

---

## 2. Camera — how a director shoots

### 2.1 The 1:1 camera key
```js
// one camera key; all values are required
{ t: 4.20, p: [0.10, 1.32, 2.40], l: [0.00, 1.10, 0.00], f: 36 }
```
- `p` = camera position, `l` = look-at target, `f` = vertical FOV in degrees.
- Interpolate with a **cubic Hermite spline** and Catmull-Rom tangents `(K[i+1] − K[i−1]) / (t[i+1] − t[i−1])`. Position, target and FOV each get their own spline. This gives smooth, C1-continuous motion with no jerks at keys.
- Put keys **every 1.0–2.0 s**. If a subject would leave the frame between two keys, add a key there. Never fix it by speeding up.
- Never animate the camera with ad-hoc `if (t > x)` jumps. Every move lives in the key list.

### 2.2 Lens and FOV (vertical FOV, 9:16)
A 9:16 frame is narrow: **horizontal FOV ≈ 0.56 × vertical FOV**. Stack the story *vertically*, not side by side.

| Feeling | Vertical FOV | Use |
|---|---|---|
| Intimate, portrait | 20–26° | Eyes, faces, small props, emotion |
| Natural | 28–34° | Character with context |
| Room, establishing | 34–41° | Sets, geography |
| Never | > 50° | Wide lenses distort 2D cards and look cheap |

- Change FOV by **≤ 3° between neighbouring keys**. Zooming is not dollying. Move the camera instead.
- Clipping: `near = clamp(0.04·d, minNear, maxNear)`, where `d` = camera-to-target distance. Keep `far` as small as the set allows (30–60), so depth precision stays good.

### 2.3 Shot sizes by visible height
Define shot sizes by how much world height fits in frame, so they are exact:
`visibleHeight = 2 · d · tan(fov/2)` → `d = (visibleHeight / 2) / tan(fov/2)`.

| Shot | Shows | Typical visible height (character height = 1.0) |
|---|---|---|
| ECU | Eyes, one prop detail | 0.30–0.40 |
| CU | Head and shoulders | 0.55–0.65 |
| MCU | Chest up | 0.90–1.00 |
| MS | Waist up | 1.30–1.50 |
| WS | Full body plus room | 2.40–2.80 |
| EWS | The whole place | 4.0+ |
| INSERT | A prop that matters | Prop height × 1.6 |

Each channel sheet gives its exact table.

### 2.4 Framing for 9:16
- **Faces sit on the upper third line** (y ≈ 640 px of 1920). Eyes never go above y = 400 or below y = 1100.
- **Look room:** a character looking right sits left of centre, with open space in front of the eyes.
- **Headroom:** CU and MCU keep 4–8% of the frame height above the head. ECU may crop the forehead, never the eyes.
- **Caption bands are sacred.** Pick the camera target so subjects stay out of the channel's caption bands. **Move the camera, never the captions.**
- **YouTube UI:** keep key content inside x 60–930 and y 280–1460. The right edge has the like/comment buttons; the bottom has the channel name and title.
- **180° rule:** in a conversation, the camera stays on one side of the line between the two characters. Crossing it needs a visible move across the line.
- **Eyeline match:** if A looks at B off-screen, B's next shot looks back the opposite way.

### 2.5 Movement library (numbers, not adjectives)

| Move | Numbers | When |
|---|---|---|
| **Breath / handheld** | Amplitude `a = 0.0045·d`. `x += (0.6·sin(0.9t) + 0.25·sin(2.3t+1))·a`, `y += (0.5·sin(1.1t+2) + 0.2·sin(2.9t))·a` | Always on. It keeps "still" shots alive. |
| **Slow push-in** | Distance shrinks 1.5–3% per second | Default for listening, thinking, a truth landing |
| **Pull-out reveal** | 3–6% of d per second, ease-in-out | Showing scale, loneliness, the "whole picture" |
| **Push snap** | 0.20–0.35 s, `easeOutExpo`, at most 2 per Short | Shock, realisation |
| **Slider / truck** | Lateral 0.05–0.15 × d per second, with 2–4% parallax between layers | Following a walk, revealing a row of things |
| **Arc / orbit** | ≤ ±20° total, ≤ 15° per second | Giving a character weight at a turning point |
| **Crane / tilt down** | Vertical travel between stacked story levels | One-take travel between beats |
| **Dive (macro)** | From working distance to millimetres, 1.5–3.0 s, `easeInOutCubic` | Going *inside* an idea (lattice, mind, object) |
| **Rack focus** | Focus distance moves over 0.4–0.8 s, camera still | Shifting attention between two planes |
| **Whip** | 0.15–0.25 s pan with motion blur, at most 1 per Short | High-energy transitions only |

**Easing rules**
- Ease-out time ≥ 1.25 × ease-in time. Things arrive softly.
- Use `easeInOutCubic` for travel, `easeOutExpo` for snaps, `easeOutBack(1.7)` for UI pops only. Never `linear` on a visible move.
- **The camera moves between actions, not during them.** When a character performs a key gesture, the camera settles to breath only, then moves again.

**Shake**
- Story impacts only (a spark, a slam, a boom): `0.004–0.006·d`, pulsed `sin(90t)` and `cos(77t)`, decaying over 0.15–0.30 s. Seeded, never random.

### 2.6 Rotation and roll
- Roll (Dutch angle) is 0° by default. Use ±2–6° only for anxiety, disorientation or danger, eased in over ≥ 0.6 s.
- Objects turning on screen: show the rotation on an arc with anticipation (2–5° back first), then overshoot 3–6% and settle over 0.2–0.4 s.
- 2D character cards: never view them more than 20° off-axis. Turn a card character by flipping `scale.x` on a held drawing, not by rotating the card.

### 2.7 Depth of field (the "real camera" feel)
- Focus follows the subject every frame: `focus = distance(camera, subject)`.
- Aperture scales with distance, so close shots get creamier: e.g. `aperture = clamp(0.0016/d, 0.0005, 0.08)` (BokehPass), or the channel's lemo DOF values.
- Keep `maxblur` small (0.006–0.009). Strong blur reads as a mistake on a phone.
- Additive particles (`Points`) must be hidden during the DOF depth pass, or they punch holes in it.

### 2.8 Camera safety
- The camera **never passes through geometry**. Check stills along every transition (§9).
- Never put a transparent or glass prop between the lens and the subject. It washes the frame to a flat colour. Go under or beside it.
- Clamp the camera above floors, tables and crystal tops during dives.

---

## 3. Transitions — the complete grammar

**One-take channels (Tiny Transistor):** there are no cuts. Beats connect by camera **travel** (crane, slider, dive) through one connected set. Hide seams with:
- **Occlusion wipe:** a foreground prop passes the lens (0.2–0.4 s) while the camera travels.
- **Light wipe:** the next area lights up as the camera turns to it.
- **Dive / surface:** into macro and back out.
- **Focus wipe:** rack from the foreground to the background.

**Cut channels (MindFable, Big Brother):** cuts are allowed, but each one has a reason.

| Transition | Rule | Sound |
|---|---|---|
| Straight cut | The default. Cut on an action or on a new line of narration. | Optional cut accent at −18 to −22 dB |
| Match cut | Same shape, motion or position across the cut (a coin → the moon, a mug → a lamp) | Shared sound bridges it |
| J-cut | The next scene's sound starts 0.2–0.6 s before the picture | — |
| L-cut | This scene's sound continues 0.2–0.6 s into the next | — |
| Push-in cut | Cut from MS to CU on the same axis (move ≥ 30% closer, or it reads as a jump cut) | — |
| Light dip | Exposure dips 25–40% over 0.25 s, cut at the bottom, rise over 0.35 s | Soft air whoosh that ends on the cut |
| Whip | At most 1 per Short | Whoosh peaking on the cut frame |
| Memory slate | (Big Brother) cut to a meaningful detail or a motivated change of light | Carry room tone or a story cue |
| Mind dive | (MindFable) push into Zico's head into the Mind Room, at most 1 per Short | Low swell plus idea tick |

**Never:** star wipes, spins, page curls, glitch, zoom-blur stacks, or any transition preset from a template editor.
Average shot length is set per channel. Never hold one framing longer than 3.5 s without a camera move or new action.

---

## 4. Lighting — paint with light

### 4.1 The rig (same slots everywhere)

| Slot | Job | Rule |
|---|---|---|
| Hemisphere | Base sky and ground colour | Low (0.3–0.6). It sets the mood colour, not the brightness. |
| **Key** | The main light, the only strong shadow caster | Directional or spot, shadows 2048, from high and to one side |
| Fill | Opens the shadows | 25–45% of the key, opposite side, no shadows |
| Rim / back | Separates the subject from the background | Behind the subject, warm or cool against the key |
| Practicals | Lamps, screens, windows that you *see* in frame | 1–4 point or spot lights, each a story object with a switch-on event and SFX |
| Story light | The emotional light (idea glow, breakthrough gold, ON glow) | Animated by events in `timeline.json` |

### 4.2 Colour temperature (hex)
| Source | Hex |
|---|---|
| Candle / warm bulb | `#FFC98A` – `#FFD49A` |
| Desk lamp | `#FFE2B8` |
| Daylight window | `#A8C8FF` |
| Overcast / sad | `#9AB0C8` |
| Screen / CRT green | `#7DFF9A` |
| Idea / reveal | `#FFF1C9` |
| Breakthrough gold | `#FFB52E` |

### 4.3 Rules
- **Light carries the emotion.** Change the light preset when the feeling changes: warm to cold for failure, a hush dip before a turn, gold for the payoff. Blend presets over 0.6–1.2 s.
- **A hush before every big reveal:** drop the hemisphere 25–35% and exposure 15–20% for 0.6–1.0 s. Then the reveal light comes on with its sound.
- **Inverse-square trap:** a point light millimetres from the lens blows out the frame. Macro lights stay tiny (≈ 0.004 intensity); emissive gold ≤ 0.22.
- **Measure, don't guess:** sample the subject's face luma in a still. Each channel sheet gives its targets. The subject is always the brightest-contrast area of the frame.
- Bloom is a spice: strength 0.3–0.5 by default, short pulses for impacts only.

### 4.4 Post chain (fixed order)
`RenderPass → DOF (Bokeh or lemo) → UnrealBloom → OutputPass → display-space grade (lift, colour mix, flash, vignette)`.
- Vignette 0.25–0.35.
- Grain: soft 2-px grain at about 0.018, or grain added at ffmpeg mux, as the channel sheet says. Per-pixel grain doubles the file size.

---

## 5. Sets and backgrounds — never a flat backdrop

- **One connected world.** Build a real 3D set with depth: foreground (0–0.5 m from the lens: frame edges, blurred props), mid-ground (the action plane), background (walls, windows), and far (sky, fog).
- **Fog** (`FogExp2`) unifies depth and colour. Its colour is the darkest shadow colour of the set.
- **Parallax:** when the camera moves, layers move at different speeds. That is what makes the frame feel filmed.
- **Life in every frame:** dust motes in light beams, steam from a mug, a flickering practical, a ticking clock hand, rain on a window. At least one live element per beat.
- **Dressing density:** 3–7 readable props per framing. Each one belongs to the story or the place. Empty walls look unfinished; clutter steals the eye.
- **Composition by value:** the subject has the strongest value contrast in frame. Backgrounds are 1–2 value steps darker (or lighter) than the subject.
- **Readable silhouettes:** if a prop matters, its silhouette must read at phone size. Test it by turning the still to grey and shrinking it to 25%.
- **Textures** come from `CanvasTexture` (paper grain, wood, chalk, labels) or simple procedural noise. No downloaded textures unless CC0 and credited.
- **Stack levels vertically** for one-take stories (e.g. top: blackboard; middle: shelf; bottom: bench). The camera cranes between them.

---

## 6. Animation — make it act

### 6.1 Frame grammar
- **Characters on 2s:** drawings change 12 times a second (`step12(t)`). This gives the hand-made feel.
- **Camera, light, particles and fx on 1s:** smooth 60 fps.
- **Pose to pose:** block key poses first, then blend between them. Never switch a pose inside an `if` with no blend.

### 6.2 Timing table (seconds)

| Action | Duration |
|---|---|
| Blink | 0.15–0.20 (every 2.5–5.5 s, randomised by the seeded RNG) |
| Micro reaction (brow, eye dart) | 0.12–0.25 |
| Small reaction (head turn, shrug) | 0.25–0.45 |
| Major take | 1.0–1.8: anticipation 0.15–0.25, action 0.10–0.20, hold 0.5–1.0, settle 0.3–0.5 |
| Walk step | 0.5 (small characters 0.25) |
| Hop / celebrate | 0.6 per hop, with a land sound each time |
| Reaction after a surprising line | It starts 0.20–0.35 s after the word |
| Group entrances | Staggered 0.4–0.6 s |
| UI pop (badge, caption word) | 0.14–0.22, `easeOutBack` |

### 6.3 The principles (always used)
1. **Anticipation:** every move longer than 0.3 s first goes slightly the opposite way.
2. **Squash and stretch:** volume-preserving `scale(1/√s, s, 1/√s)`, range 0.88–1.15.
3. **Follow-through and overlap:** hair, cables, drawstrings and tails lag by 1 drawing and settle.
4. **Arcs:** hands, heads and thrown objects travel on curves, never straight lines.
5. **Slow in, slow out:** all body moves ease.
6. **Secondary action:** breathing (scale y ±1.5%, 3–4 s period), a fidget, an idle sway.
7. **Holds that live:** a "hold" still breathes and blinks. Nothing freezes for more than 0.5 s.
8. **Staging:** one main action at a time. The eye can't watch two.

### 6.4 Lip-sync
Drive the mouth from the voice line's RMS at 60 fps, mapped to 3–4 mouth shapes and stepped on 12 fps. Lip-sync **only** while that character speaks.

---

## 7. Sound design — the half of the film people feel

### 7.1 Layers (bottom to top)

| Layer | Level (pre-master) | Rule |
|---|---|---|
| Room tone / ambience | −24 to −20 dB | Always on, stereo, decorrelated L/R. **Never digital silence.** |
| Music | Channel rule | MindFable: under voice by 12–16 dB. Big Brother uses restrained cues and deliberate gaps around dialogue and reactions. Tiny Transistor: **no music**. |
| Foley (steps, cloth, hands) | −20 to −12 dB | Real recordings, no repeats within 4 s, alternate step samples |
| Hard SFX (switches, impacts) | −12 to −5 dB | On the exact frame of the visual event |
| Whooshes | −14 to −11 dB | Only on real camera travel or a cut; the whoosh *ends* on the cut |
| Voice | Loudest, −16 LUFS short-term | Clean chain; never under music |

### 7.2 Rules
- **Sync:** each cue sits within ±1 frame of its event in `timeline.json`. Write the placed cues to `audio/cues_placed.json`.
- **Pan follows the picture:** pan = screen x mapped to ±0.4.
- **Distance:** far sounds are quieter, duller (low-pass 3–6 kHz) and wetter.
- **Designed silence:** 0.4–1.0 s of near-silence (room tone only) right before the twist. The first sound after it is the reveal.
- **Real, not synthetic:** CC0 / CC BY / Mixkit recordings, all credited in `CREDITS.md`. No meme sounds, no cartoon boings, no per-word pops.
- **Quality gate:** earshot `p_real ≥ 0.77`, master −14.0 LUFS integrated, true peak ≤ −1.5 dBTP (MindFable allows ≤ −1.0), zero clipped samples.

---

## 8. Captions and text

- Captions are a DOM overlay drawn deterministically from `t`, or canvas text. They never depend on wall-clock time.
- 2–3 words per line, at most 2 lines (3 for a title card). Words pop on the spoken onset.
- **One keyword per caption** gets the channel's accent colour (`*word*` in `timeline.json`).
- Join words with spaces plus a margin (`.w { margin: 0 4px }`). Fused words ("Itlooksmuch") fail QA.
- Every line of text must fit inside 960 px width. Split long titles.
- A hook question, when used, is **fully visible at t = 0** so muted viewers read it.

---

## 9. QA — how a professional checks the work

Run these before calling anything finished. Write the results in the story's `qa/` folder.

1. **Stills pass** (`node qa/render_short.mjs --stills 0,1.5,...`):
   - Frame 0, every beat start, every beat middle, and **3 stills along every camera transition**.
   - Open and look at each still. Check: subject in frame and in focus; no caption over a face or key action; no camera inside geometry; no washed-out or black frame; no dark set on arrival; text fits; character on model (colours and silhouette match the design sheet).
2. **Contact sheet:** tile the stills into `qa/sheet.jpg` and read the story from it alone. If the story isn't clear from the sheet, the shots are wrong.
3. **Video render** (`--video`). The render log must show zero page errors.
4. **Audio:** `qa/qa_audio.py` (earshot). Pass: LUFS, peak, `p_real`, every cue present.
5. **File check** (`ffprobe`): 1080×1920, 60 fps, correct duration, H.264 yuv420p, AAC 48 kHz.
6. **Cover:** `qa/cover.mjs`, 1080×1920, title readable at 25% size.
7. **Watch the final MP4 start to end once** (or inspect frames at 1 s intervals if you cannot play video).

**Never report "done" without listing the measured numbers** (LUFS, dBTP, p_real, resolution, fps, duration, file size).

---

## 10. Failures already paid for (don't repeat them)

| Failure | Fix |
|---|---|
| Light millimetres from a macro camera whites out the frame | Macro lights ≈ 0.004; gold emissive ≤ 0.22 |
| Glass prop between lens and subject washes the frame | Frame under or beside it |
| Camera path cuts through shelves and posts | Stills along every transition, add keys |
| Fused caption words | `join(' ')` plus word margin |
| Name collisions in one big module (`pulse` function vs `pulse` object) | Name fx objects explicitly (`wirePulse`) |
| Per-pixel grain made a 460 MB file | 2-px grain at 0.018, CRF 17 `-tune grain` |
| zsh `$VAR:l` read as a modifier | Always `${VAR}` |
| `float16` on Apple `mps` makes Qwen3-TTS produce NaN | `dtype=torch.float32` |
| Dark set revealed, then lit | Light switches on before the camera arrives |
| Sound ends abruptly at a cut ("dead stop-down") | Room tone and music beds run under every cut |
| Too-quiet uploads (−16 to −23 LUFS) | Two-pass `loudnorm` to −14.0 LUFS, then verify |
| Static image held for 3+ s | Always a camera move or new action within 3.5 s |
