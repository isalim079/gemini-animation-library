# MINDFABLE MASTER STYLE GUIDE

**Channel:** MindFable (`@mindFable079`) · **Version:** 1.0 (2026-12-03) · **Status:** canon. Change it only through §0.3.
**Audience:** any AI coding or animation agent, or human, producing MindFable Shorts or long-form videos in three.js.
**Companion files:**
- `MINDFABLE_REFERENCE_CARD.md`: compact rules, usable as a system prompt.
- `STYLE_GUIDE.md`: the original measured channel notes. Where the two disagree, this document wins.
- `voice_profile/VOICE_PROFILE.md`: voice engine settings.
- `characters/zico_rig.js`: the only approved Zico drawing code.

---

## 0. How to use this document

### 0.1 Reading order for an agent starting a video
1. Read §1–§2: what MindFable is and why.
2. Read §3 (Zico) and §9 (retention); these alone prevent most failures.
3. Write the story and `TREATMENT.md` (§17.1), then build `scene.json` from §16 using presets from §5–§8.
4. Before delivering, run every check in §21.

### 0.2 Units and conventions used everywhere
| Thing | Convention |
|---|---|
| World unit | **1 unit = 1 m = Zico's full height** (feet at y = 0, hair tip at y = 1.00) |
| Axes | Right-handed, y up. Zico's default facing is toward +z. The default camera sits at +z looking toward −z. Screen-left is −x. |
| Time | Seconds as floats. Shot-local `t` starts at 0 at the shot's first frame. Absolute `T` is film time. |
| Frames | Output is **60 fps**. "f" means output frames: 1 f = 16.7 ms. Character drawings step at **12 fps**, so each drawing is held 5 output frames. |
| FOV | three.js **vertical** FOV in degrees. |
| Focal length | The 35 mm-equivalent for a portrait frame, as `camera.getFocalLength()` reports it with `filmGauge = 35`: `f = 17.5 / tan(fov/2)` |
| Colours | sRGB HEX. Lights are given in HEX and converted with `THREE.Color` (linear working space). |
| Luminance targets | Measured on the **rendered 8-bit sRGB frame**: mean of `0.2126R + 0.7152G + 0.0722B`, 0–255 |
| Loudness | EBU R128 / ITU-R BS.1770 (LUFS, LU, dBTP) |
| Frame | **1080 × 1920, 9:16, 60 fps** for Shorts; **1920 × 1080, 16:9, 60 fps** for long-form (§19) |

### 0.3 Changing the canon
A rule changes only when the channel owner asks for it, or when a QA failure proves the rule wrong. When that happens:
1. Edit the rule here.
2. Bump the version (1.0 → 1.1) and add one line to the changelog at the end.
3. Mirror the change into the Reference Card.

Never fork a "one-off style" inside a story folder.

---

## 1. Brand Philosophy

### 1.1 What MindFable is
MindFable turns one real, surprising piece of psychology into a short *fable*. Zico, our golden-hooded stand-in for the viewer, lives through the effect before anyone explains it.

The viewer's path is fixed: **recognition → curiosity → retention → emotional payoff → brand memory.**

- **Recognition (frame 0).** A muted, softly lit paper world with one golden figure in it. Within 0.3 s the viewer should know it is MindFable without reading anything.
- **Curiosity (0–3 s).** Something is *wrong, strange or unresolved* in that frame. We show it; we do not announce it.
- **Retention (3 s → end).** Every 1.5–2.5 s the viewer gets one new piece of visual information that answers part of the question and opens a smaller one.
- **Emotional payoff (last 25%).** The science lands on Zico personally, and therefore on the viewer: the "Zico Look" (§7.9).
- **Brand memory (end).** The same sound, light and gold every time. The ending rhymes with frame 0.

### 1.2 Brand personality in five words
**Curious · warm · precise · restrained · human.**
- *Curious:* we ask before we tell.
- *Warm:* light and voice are soft; nobody is mocked.
- *Precise:* real studies, real numbers, and cameras specified to the decimal.
- *Restrained:* one idea, one accent colour, one metaphor and one big sound per beat.
- *Human:* every abstract effect becomes something a person *feels*.

### 1.3 The five MindFable signatures (what makes us *us*)
These are the brand's own devices. Every video uses at least **four of the five**.

| # | Signature | What it is | Why it is ours |
|---|---|---|---|
| S1 | **Golden Zico in a muted world** | The only fully saturated warm colour on screen is Zico's `#F4B400` hoodie, plus "idea light" of the same family. | Instant recognition at thumbnail size. Nobody else pairs a white-and-gold hero with a desaturated slate-and-paper world. |
| S2 | **The Lit Paper Diorama** | Flat, ink-outlined 2D characters stand in a real three.js miniature set made of paper cards, with real light, fog, soft shadows and lens blur. | Cheap to produce, impossible to mistake for flat vector explainers or for 3D cartoons. |
| S3 | **Light is the feeling** | Emotion changes are carried by the nine lighting presets (§6). The world's colours stay muted; the *light* changes. | Gives every psychology beat a felt, cinematic shift without new art. |
| S4 | **The Mind Room and the Gold Thread** | Invisible mental processes happen as physical objects in one recurring set, the Mind Room, a small attic inside Zico's head. Cause and effect are drawn as a single gold cord (Zico's hoodie drawstring) that ties, tangles, pulls or snaps. | A reusable metaphor system that scales from 25 s to 30 min, so we never invent a new visual language per video. |
| S5 | **The Zico Look and the Fable Knock** | Near the turn (60–75%), Zico turns to camera: the only fourth-wall break, at most once per Short. The film ends on a two-knock wood sound plus a rising kalimba sixth. | A repeatable emotional beat and a sonic logo. |

### 1.4 What we optimise for (and what we don't)
We optimise for **maximum viewer impact per unit of production complexity.**

- **Spend effort on:** frame 0, the turn, Zico's face, light changes and sound timing.
- **Save effort on:** background detail, number of sets, unique props, and "cool" camera moves.

A video that looks less beautiful but lands the turn harder is the better MindFable video.

---

## 2. Visual Identity

### 2.1 The core creative decision: compared, not assumed
The owner's preference was "stylized cinematic 2D/2.5D in three.js". It was evaluated against four alternatives on the ten required criteria. Each score runs 1–5. Weights reflect the channel goal (impact per unit of complexity, Shorts-first, must scale to long-form).

| Criterion (weight) | A. Pure 2D Canvas (current rig, flat backgrounds) | B. Full 3D toon Zico (modelled, rigged) | **C. Lit Paper Diorama: 2D Zico cards in a 3D-lit paper set** | D. Mixed media: 2D Zico over real footage/UI | E. Free-camera 2.5D (2D cards, camera orbits freely) |
|---|---|---|---|---|---|
| Recognition (×3) | 3 | 3 | **5** | 3 | 4 |
| First-second attraction (×3) | 3 | 4 | **5** | 4 | 4 |
| Retention (×2) | 3 | 4 | **4** | 4 | 3 |
| Emotional storytelling (×2) | 3 | 4 | **5** (light carries emotion) | 3 | 4 |
| Production speed (×3) | **5** | 1 | 4 | 2 (needs shoots) | 3 |
| Character consistency (×3) | **5** | 2 (model drift, uncanny risk) | **5** (same drawing code) | 5 | 2 (cards break off-axis) |
| Scalability, 50–100 videos (×2) | 4 | 2 | **5** (set library) | 2 | 3 |
| Three.js fit (×1) | 2 | 4 | **5** | 2 | 5 |
| Shorts (×2) | 4 | 3 | **5** | 4 | 3 |
| Long-form 5–30 min (×2) | 3 | 3 | **5** | 2 | 3 |
| **Weighted total (max 115)** | 84 | 66 | **110** | 74 | 76 |

**Decision: C, the Lit Paper Diorama.** It is close to the owner's preference, but **not the same thing**, and the difference matters:

1. **Zico is never a 3D model.** He is the existing 2D drawing (`zico_rig.js`) rendered onto a camera-facing card. This keeps 100% character consistency and costs nothing new. A "2.5D" Zico rebuilt in 3D (B) would be the single most expensive, least consistent and most generic-looking choice.
2. **The camera is not free.** Option E, an orbiting cinematic camera, looks impressive in a demo but breaks the 2D cards whenever they are seen more than 20° off-axis. It also tempts every video into meaningless camera moves. MindFable's camera is a *disciplined lens on a miniature stage* (§7).
3. **Three.js is used for what flat 2D can't do cheaply:** real light that changes mood, real depth of field, fog, parallax, and soft shadows from cut-out silhouettes. Line art, faces and acting stay 2D.

Option D (mixed media) was rejected: it needs filming, it reads as a different channel each time, and it borders on a known competitor's grammar (§20.2).

### 2.2 The look in one paragraph (for prompts)
> A muted miniature world of matte paper cards (slate, fog, parchment and umber) under soft, motivated cinematic light. In it stands Zico: a white, ink-outlined cartoon with spiky dark-brown hair and a saturated golden-yellow hoodie, the only warm saturated thing on screen. Real lens blur separates him from the set. Light shifts with emotion. Ideas appear as physical paper objects and a single gold cord. Captions are bold, rounded white words with a gold keyword.

### 2.3 Visual hierarchy (what the eye must read, in order)
1. **Zico's face**: its expression and eye direction.
2. **The story object**: the one thing the beat is about, ink-outlined and lit.
3. **The caption keyword** (gold).
4. **The set**: no outlines, lower contrast, slightly out of focus.

Enforced by:
- **Ink outlines belong to the story.** Only characters and story-relevant props get `#2B2B2B` ink lines. Set dressing has no outline.
- **Contrast budget:**
  - Zico's face is the brightest non-light surface in frame.
  - The story object is second.
  - Set dressing stays within the luminance band given by the active lighting preset (§6.4).
- **Focus:** Zico and the story object sit inside the focus plane. Everything else carries 2–10 px of circle of confusion (§7.5).

### 2.4 Vertical composition grid (1080 × 1920)
| Band | y range (px) | Use |
|---|---|---|
| Platform top UI (unsafe) | 0–180 | Nothing important. Hair tips may enter. |
| Hook / badge band | 200–520 | Frame-0 hook text, top pill badges, chapter labels |
| **Subject band** | 560–1300 | Zico's eyes at **640–900 px** in CU/MCU/MS; the story object; the action |
| **Caption band** | 1340–1480 | Narration captions only (canon from `STYLE_GUIDE.md`: 1380–1460 core) |
| Platform bottom UI (unsafe) | 1500–1920 | Nothing important. Zico's legs and floor may continue here. |
| Right rail (unsafe) | x 960–1080, y 1000–1750 | Like/comment buttons. Never place faces, numbers or keywords here. |

- **Horizontal placement:** Zico's face centre sits on x ≈ 400 (left third), 540 (centre) or 680 (right third).
- Alternate sides between consecutive shots unless it is a match cut.

---

## 3. Zico Character Bible

### 3.1 Identity
| Field | Canon |
|---|---|
| Name / age | Zico, 20–24 |
| Role | The viewer's stand-in: curious, slightly anxious, honest, often wrong first and then delighted to learn |
| Essence | "Asks *why?* about everyday life." Never a lecturer: the narrator explains, Zico experiences. |
| Source of truth | `characters/Zico_Character_Design_Sheet.jpg` (turnaround, 10 expressions, 7 key poses, palette) and `characters/zico_rig.js` (`MindFableZico.drawZico`) |

### 3.2 Silhouette (the 0.3-second test)
Filled solid black, Zico must still be identifiable by four features:
1. **The big dome head**, wider than the body: head width ≥ 1.15 × torso width.
2. **Swept spiky hair tufts** on top, pointing screen-right in the front view.
3. **The hood bulge** at the back of the neck, plus the open-hoodie flare at the hips.
4. **Stubby legs** with oval feet.

If a pose loses two of these, re-pose it.

### 3.3 Proportions (normalised to Zico height H = 1.00)
| Part | Value |
|---|---|
| Head including hair | 0.48 H (≈ 2.1 heads tall) |
| White face dome | width 0.52 H, height 0.40 H; bottom of dome at y = 0.52 |
| Hair above dome | +0.08 H, 5–7 tapered cusp tufts (canon: sharp swept-right flame tufts, never puffy cloud curves) |
| Eye line | y = 0.70 H |
| Torso (hoodie) | 0.30 H tall, width 0.42 H |
| Legs | 0.20 H, white, no knees drawn |
| Feet | ovals 0.14 H wide |
| Arms | 0.26 H shoulder to mitten tip; rubber-hose bend allowed, no visible elbow joint |
| Hands | Mitten with thumb, 3 implied fingers. Never realistic five-finger hands. |
| Total width, arms down | 0.62 H |

### 3.4 Face
| Feature | Default | Range |
|---|---|---|
| **Eyes** | Solid ink `#2B2B2B` dots, diameter 0.045 H, centre spacing 0.17 H, on the eye line | Scale 0.6–1.8. The *shock* variant is white sclera plus a pinpoint pupil (rig: `surprised`). No highlights, lashes or irises, ever. |
| **Brows** | Short ink strokes, length 0.07 H, weight 0.012 H, 0.05 H above the eyes | Angle −25° to +25°; vertical offset ±0.025 H. Brows carry about 60% of emotion: animate them first. |
| **Mouth** | Closed: a soft curve 0.06 H wide, 0.10 H below the eye line | Open: up to 0.16 H wide × 0.11 H tall, D-shaped, `#6B191C` throat, `#EA6958` tongue. Teeth are never drawn. |
| **Nose** | None | None |
| **Ears** | Tiny, at the sides, partly under the hair | Fixed |
| **Cheek shade** | `#E3E8F0` crescent on the side away from the key light | Flips with key direction (§6) |
| **Extras** | Sweat drop `#CBE7FF`, `?`, `!`, anger cross `#E8343F`, sigh puff | Max **one** extra on screen at a time |

### 3.5 Clothing and colour (fixed)
| Element | HEX | Rule |
|---|---|---|
| Hoodie | `#F4B400` (shade `#DE9800`) | Open zip, rolled hood collar, white bead-tipped drawstrings, diagonal pocket slits. **Always visible in frame 0 and in every shot where Zico appears**, except the formal-costume exception (§3.11). |
| Tee | `#FFFFFF` | Crew neck visible inside the open hoodie |
| Body / face | `#FFFFFF` (shade `#E3E8F0`) | Pure white. Never tinted pink, never blushed. |
| Hair | `#38261E` (highlight `#5C4033`) | Dark coffee brown, never black, never another colour |
| Ink | `#2B2B2B` | Every outline. Never pure black, never coloured. |
| Backpack | `#2A3F6F` (shade `#1D2D52`) | Optional prop: daily-life, walking and "going somewhere" scenes |
| Accent | `#F7E8C6` | Cream: sleeve cuffs and UI warmth only |

### 3.6 Line treatment and shading
- **Line weight is screen-relative**, so every shot size reads the same:
  - `outer = clamp(0.018 × H_px, 3, 14) px`
  - `inner = 0.6 × outer`
  - `H_px` is Zico's on-screen height in pixels.
  - The card's canvas is drawn at its on-screen resolution (§15.4), so lines never get blurred by scaling.
- Line ends are round; joins are round.
- **Shading:** one hard cel crescent per volume (head, torso, each limb).
  - Its width is 12–18% of the volume.
  - It sits on the side away from the active key light (`card.shadeSide`, §6).
  - No gradients on Zico, no rim gradients inside the drawing. Rim light is added by the card shader (§6.6) as a 2–4 px edge on the lit side, at ≤ 35% opacity.
- **Paper feel:** the card gets the shared paper grain at **3% strength** (sets use 5%), plus a contact shadow (§4.6).

### 3.7 Expression system (canon 10 plus 2 MindFable additions)
Each expression is a parameter set. Animate *between* them; never pop, except a deliberate one-drawing comic pop.

| Expression | Brows (angle, offset) | Eyes | Mouth | Extra | Body cue |
|---|---|---|---|---|---|
| **neutral-curious** (default) | 0°, 0 | dots ×1.0, gaze toward the story object | small closed smile | — | weight on back foot |
| **happy** | +8° outer up, +0.01 | dots ×1.0 | open smile, 0.10 wide | — | bounce 0.02 H |
| **excited** | +15°, +0.02 | dots ×1.15 | open wide, 0.14 | sparkle tick ×2 | arms up, stretch 1.08 |
| **curious** | asymmetric: L +12°, R −4° | dots ×1.05 | small "o" | `?` | head tilt 7°, lean 4° |
| **thinking** | −6°, −0.01 | dots look up-side (gaze 25° up) | flat, pushed to one side | — | hand to chin |
| **surprised** | +20°, +0.025 | **white sclera, pinpoint pupils**, ×1.4 | open "O", 0.08 × 0.11 | `!` | stretch 1.10, arms out |
| **confused** | L +15°, R −10° | dots ×0.95, one squint | wavy line | `?` | head tilt −8° |
| **sad** | inner up +18°, −0.015 | dots ×0.9, gaze down 20° | small down curve | — | head down 6°, shoulders in |
| **anxious** | inner up +14°, +0.005 | dots ×0.85, quick darts | tight wavy | sweat drop | shoulders up 0.02 H, boil tremble |
| **frustrated** | inner down −20° | dots ×0.9 | open, square-ish | anger cross | fists, lean forward |
| **relieved** | +5°, eyes closed | closed arcs | soft smile | sigh puff | shoulders drop 0.02 H |
| *MF:* **realization** | +18° snapping to +10° | dots ×1.25 → 1.0 | small "o" → slow smile | **gold idea tick** (not a lightbulb) | 0.1 s freeze, then lean back |
| *MF:* **uneasy-still** | 0°, −0.01 | dots ×0.9, fixed stare, no blink for 1.2 s | closed flat | — | no movement except breath (for disturbing facts) |

> **Rig gap (action item):** `zico_rig.js` currently implements `happy | confident | curious | thinking | surprised | excited`. The first video that needs any of `confused, sad, anxious, frustrated, relieved, realization, uneasy-still` must add it **to the shared rig**, matching the design sheet and the table above. Never add it in a story-local copy.

### 3.8 Default pose and idle
- **Default pose:** front drawing turned 15° toward the story object.
  - Weight on the back foot, arms relaxed (rig defaults `armL {dx:-56, dy:-66}`, `armR {dx:64, dy:-88}`).
  - Gaze `lookX = 2` toward the object.
- **Idle (never fully still):**
  - Breath: card scale y 1.000 ↔ 1.012, period 3.2 s, stepped at 12 fps.
  - Weight shift every 4–7 s (seeded).
  - Eye dart every 1.8–3.0 s while listening.
  - Blink as in §8.4.
- **Moving hold:** a "frozen" Zico may hold a pose for at most 1.2 s, and even then breath, hair or the camera keeps moving.

### 3.9 Walk, run and turn
| Motion | Timing | Numbers |
|---|---|---|
| Walk | step 0.50 s = 6 drawings @12 fps | stride 0.22 H; speed 0.44 H/s; bob 0.025 H; hair and drawstrings lag 1 drawing |
| Brisk walk | step 0.40 s | stride 0.25 H; bob 0.03 H |
| Run | step 0.28 s | stride 0.34 H; body lean 8°; one-drawing smear allowed |
| Turn around | 2 drawings (0.17 s) | `scale.x` flip between the front and back drawings. **Never** `rotation.y` (it shows the card edge-on). |
| Feet | walk phase is driven by distance travelled | feet never slide |

### 3.10 Emotional behaviour and exaggeration limits
| Limit | Value |
|---|---|
| Body squash / stretch | 0.88 – 1.15 (volume preserved: `sx = 1/√sy`) |
| Head squash / stretch | 0.94 – 1.06 |
| Comic extreme | one drawing at ≤ 1.25 stretch (a smear frame), max 2 per Short |
| Eye scale | 0.6 – 1.8 |
| Limb stretch | ≤ 1.2 × length |
| Head tilt | ≤ 12° (14° for one drawing on a take) |
| Body lean | ≤ 10° (15° on a fall or recoil) |

- **Emotion mapping:** curiosity leans *in*, anxiety pulls *up and in*, sadness drops *down*, joy *bounces*, shock *stretches then freezes*.
- Zico never cries tears that stream: one welled tear at most, in long-form only. He is never hurt graphically, and never humiliated for a laugh.

### 3.11 What may change and what may never change
| NEVER changes | MAY change |
|---|---|
| Gold hoodie colour, cut, open zip, white tee, drawstrings | Expressions, poses, scale in frame, facing |
| Hair shape (swept spiky tufts) and colour | Props in his hands; the backpack (on or off) |
| White dome face, dot eyes, no nose, no teeth | Costume layer *over* the hoodie (a lab coat, a scarf, a raincoat), max one scene per video and never in frame 0 or the cover |
| `#2B2B2B` ink, line-weight formula, one-crescent shading | Formal-skit exception from `STYLE_GUIDE.md` (white shirt + red tie): max 1 scene per video, never in the first 3 s, and the gold hoodie must appear again within 4 s (on a chair, in his hand, or worn again) |
| Proportions (§3.3) and silhouette features (§3.2) | Line-drawn lighting response via the card shader (tint, shade side, rim) within §6.6 limits |
| Voice (§11) | Age context in flashbacks: "child Zico" = same design at 0.75 H with head 0.55 H. Long-form only. |

### 3.12 Supporting cast (so Zico stays findable)
- Other characters use **the same construction language** (dome heads, dot eyes, ink line, mitten hands, one-crescent shading) but:
  - **never** white bodies;
  - **never** gold or yellow clothing.
- Skin tones and clothes come from the cast swatches in §5.6.
- **Crowds:**
  - Background people are outline-less silhouette cards in a set neutral, value-shifted 15–25% toward the fog colour.
  - Only characters who act get ink.
- **Recurring cast (long-form):** up to 3, each owning one *non-gold* clothing colour as a code, so a viewer can tell who is who from colour alone (principle learned from colour-coded casts, §A.4).

### 3.13 Brand-risk note: "white bean" characters
White, round-headed cartoon protagonists are common on YouTube. One of our own references, Reference A, uses a white rounded character with soft pink outlines. **Zico's white body is therefore *not* a brand differentiator. The gold hoodie, the spiky dark hair, the dark ink line and the muted lit world are.** So:
1. Never tint Zico pink, never use coloured outlines, never use pastel-pink worlds.
2. The gold hoodie and dark hair must be legible in every frame Zico appears in, including the smallest wides: hoodie ≥ 6 px tall on screen.
3. The thumbnail and cover always show the hoodie and hair at large size.

---

## 4. Environment Bible: the Lit Paper Diorama

### 4.1 Principle
The set is a **stage, not a painting.** It tells *where* and *what mood* in under 0.5 s, then gets out of the way.

- Sets are built from flat paper cards: `PlaneGeometry`, or `ExtrudeGeometry` with depth 0.01–0.04 for visible paper thickness.
- A few simple volumes are allowed (boxes, cylinders, rounded boxes for furniture). All are matte.

### 4.2 Depth layers (z measured from the action plane, camera at +z)
| Layer | z range | Content | Outline | Contrast vs. Zico | Max items |
|---|---|---|---|---|---|
| **L0 Backdrop** | −10 to −14 | Sky or wall gradient card, painted horizon, abstract void | none | lowest (≤ 25% of Zico's luminance range) | 1–2 |
| **L1 Far set** | −4 to −6 | Silhouette cards: skyline, far furniture, crowd | none | low, pushed toward fog | 1–4 |
| **L2 Mid set** | −1.2 to −2.5 | The room: wall card, windows, shelves, 2–5 props | none (props become ink-outlined only if a story object) | medium | ≤ 6 shapes |
| **L3 Action plane** | −0.3 to +0.3 | Zico, other actors, story objects | **ink** | full | ≤ 4 actors + ≤ 3 story objects |
| **L4 Foreground** | +0.5 to +1.2 (toward camera) | Framing elements: a leaf, a door frame, a desk edge, a shoulder | none | dark, heavily blurred | 0–2, ≤ 15% of frame area |

- **Readable shapes:** at most **7 readable shapes in L2 + L3 combined** per shot (count a shelf of books as one).
- **Background detail frequency:** set dressing has no fine lines thinner than 6 px on screen, no text (except story-relevant signs), and no patterns finer than 24 px.

### 4.3 Materials and texture
- Sets use `MeshStandardMaterial`: `roughness 0.92`, `metalness 0`, colour from the palette (§5). Add `alphaTest 0.5` for cut-out cards.
- **Paper grain:** one shared 512 × 512 tileable grain texture, applied at **5% luminance modulation** in world space (0.5 m tile), plus a slight 2% hue-preserving fibre noise.
- **No** photographic textures, no PBR scans, no normal-mapped detail except the grain.
- **Card edges:** cards thicker than 0.01 show a 1–2 px lighter edge (paper core `#EFE9DD` at 60%). This is the "diorama" tell.
- Cut-out shadows use a **custom depth material with the card's alpha map**, so a card's shadow is its silhouette, never a rectangle.

### 4.4 Perspective and framing of sets
- Build sets for a camera between **20° and 40° vertical FOV** (§7). A set that only works at 50° or more is too shallow; deepen L1/L2 instead.
- Floor is a large card at y = 0 with a soft radial light falloff (texture baked or `onBeforeCompile` vignette). It reads as a "stage".
- Horizon or back wall sits at **y_screen 25–45%** in WS/MWS. Never put the horizon through Zico's eyes.

### 4.5 Lighting, shadows, reflections, atmosphere in sets
- **Lighting:** always from a §6 preset; sets never define their own ad-hoc lights.
  - **Practicals** (lamps, windows, screens) are part of the set and must be motivated.
  - Each practical gets an additive glow sprite so bloom has something to catch.
- **Shadows:** one shadow-casting light (the key).
  - `shadow.mapSize 2048`, PCF soft, `bias −0.0005`, `normalBias 0.02`.
  - Shadow opacity on the floor 0.35–0.55 (darken through `shadow.intensity` in r170 or the hemisphere balance).
- **Reflections:** none, except a story prop that *is* a reflection (mirror, phone screen, window at night). That prop gets a `CanvasTexture` drawn deliberately, not a real reflection.
- **Atmosphere:**
  - Fog colour and density come from the preset.
  - Dust motes: 40–120 points, only in MYSTERIOUS, REVELATION and DREAMLIKE.
  - No volumetric god rays. Use one soft additive "light shaft" card at ≤ 18% opacity instead.

### 4.6 Contact and grounding
- Every standing actor gets a **contact shadow**: an ellipse 0.55 H × 0.12 H, blurred, `#10141C` at 0.25–0.35 opacity, on the floor under the feet. This is separate from the cast shadow.
- Props resting on surfaces get a 2-unit-scaled contact ellipse at 0.25 opacity.

### 4.7 The set library (build once, reuse forever)
Every set is a module in `engine/sets/` with a JSON descriptor. It declares:
- its palette slots (§5);
- a default lighting preset;
- its fog;
- named **marks**, the actor positions;
- named **camera anchors**.

| Set | Default preset | Palette family | Typical use |
|---|---|---|---|
| `void` | NORMAL / DREAMLIKE | Slate gradient + floor disc | Pure concept beats (≤ 4 s in Shorts) |
| `mind_room` | MYSTERIOUS ↔ REVELATION | Umber + parchment + slate | **Signature S4**: every mental process |
| `bedroom_night` | DARK / SAD | Night + umber, warm lamp | Habits, sleep, rumination |
| `street_day` | NORMAL / HAPPY | Mist + sand + sage | Social behaviour, strangers, bystanders |
| `classroom_lab` | NORMAL | Steel + parchment, teal accent | Experiments, studies |
| `office` | NORMAL / ANXIOUS | Fog + steel | Work, decision-making, conformity |
| `cafe` | HAPPY / SAD | Clay + sand | Relationships, conversation |
| `elevator_box` | ANXIOUS / NORMAL | Steel, one practical | Small-space social experiments |

**Rule:** a new video reuses at least **2 of its sets from the library**. A new set may be added once per video at most, and it goes into the library.

### 4.8 The Mind Room (signature S4)
A small attic room, entered by pushing *through* Zico's head (camera move `MIND_DIVE`, §7.8). Its fixed furniture is a **metaphor vocabulary**. New concepts map onto existing furniture before anything new is built.

| Furniture | Stands for | Typical action |
|---|---|---|
| **Desk lamp** (warm practical, gold-family light) | Attention / focus | Beam swings to what Zico notices; narrows under stress; flickers when distracted |
| **Card shelves** (paper index cards) | Memories, beliefs | Cards get pulled, misfiled, rewritten, burned (no flame, just curling and greying) |
| **Window** with a painted outside view | Perception of the world | The view changes while the room doesn't: bias, illusion |
| **Kettle on a hot plate** | Stress / arousal | Steam rises; whistle = panic threshold |
| **Wall clock** | Time pressure, delay, impulse | Hands speed up or freeze |
| **Small door** (slightly ajar) | Avoidance, the unknown, the subconscious | What stays behind the door; light under it |
| **Gold Thread** (fx, not furniture) | Cause → effect | Ties two objects, tangles (overthinking), pulls taut (habit loop), snaps (breaking a link) |

- Mind Room scale: Zico appears as a smaller "inner Zico" at 1.0 H in a room 3.2 wide × 2.4 tall × 2.5 deep.
- The room's palette is constant across all videos (§5.7); only the preset changes.

### 4.9 Abstract, psychological and surreal environments
- **Abstract** (`void`): one gradient backdrop, floor disc, at most 2 story objects. Max 4 s in Shorts, 10 s in long-form.
- **Psychological** (`mind_room`): as above. A process must be *physically manipulated* by inner Zico or the Gold Thread. Never float labels instead.
- **Surreal:** a real set with **exactly one impossible property**: scale (Zico tiny in a huge cup), gravity (papers falling up), repetition (the same Zico ×12), or time (a frozen crowd). The set keeps its palette and its light key, so the surreal reads as *meaningful*, not random.

---

## 5. Color System

### 5.1 Brand core
| Token | HEX | Use | Never |
|---|---|---|---|
| `gold` | `#F4B400` | Zico's hoodie; the Gold Thread; brand marks | Backgrounds, walls, large set areas, other characters' clothes |
| `gold_shade` | `#DE9800` | Hoodie crescent shade | — |
| `gold_light` | `#FFC94D` | "Idea light" emitters, the realization glow | Text |
| `gold_key` | `#FFC400` | Caption keyword fill (existing canon) | Fills of large shapes |
| `ink` | `#2B2B2B` | All outlines | Large fills |
| `white` | `#FFFFFF` | Zico's body, caption fill | Backgrounds |
| `cream` | `#F7E8C6` | Cuffs, UI warmth, card paper tint | — |
| `navy` | `#2A3F6F` / `#1D2D52` | Backpack; badge accents | Dominant backgrounds (use `night`/`deep`) |
| `caption_stroke` | `#151820` | Caption and pill outline/plate | — |

### 5.2 World neutrals (the 60%)
Cool family:

| Token | HEX | Typical use |
|---|---|---|
| `night` | `#10141C` | Darkest value anywhere (never `#000000`) |
| `deep` | `#182030` | Night walls, DARK backdrops |
| `slate` | `#263043` | Default backdrop / void |
| `steel` | `#3B4760` | Office, lab, elevator walls |
| `dust` | `#66718A` | Mid props, far silhouettes |
| `fog` | `#9AA3B5` | Fog colour (NORMAL), distant cards |
| `mist` | `#C9CFD8` | Day sky, light walls (keep behind Zico ≤ L* 80) |
| `parchment` | `#EFE9DD` | Paper cards, signs, research cards |

Warm family:

| Token | HEX | Typical use |
|---|---|---|
| `umber` | `#3A2E24` | Mind Room wood, night interiors |
| `clay` | `#6E5846` | Furniture, cafe |
| `sand` | `#BFA98A` | Floors, daylight ground, desk tops |

### 5.3 Emotion accents (max ONE per shot, ≤ 10% of the frame)
| Token | HEX | Emotion / meaning |
|---|---|---|
| `teal` | `#2F9C95` | Curiosity, science, "the study" |
| `sage` | `#7FA38A` | Calm, health, safety |
| `blue_sad` | `#4E6E9E` | Sadness, loneliness, memory |
| `rust` | `#C4553A` | Anxiety, pressure, warning |
| `red_danger` | `#B3262E` | Danger, harm, a disturbing fact (≤ 5% of frame) |
| `teal_deep` | `#134B4F` | Mystery, the unknown (as a light or fog colour) |
| `peach` | `#F2C6A7` | Dreamlike, nostalgia, tenderness |
| `mint` | `#A8DCCF` | Wonder, relief, discovery |
| `light_reveal` | `#FFF1C9` | Revelation light (with `gold_light`) |

### 5.4 Data / UI colours
- Positive `#6FAE5A`, negative `#C4553A`, neutral `#9AA3B5`, highlight `#FFC400`.
- Charts, if any, are drawn on parchment cards in ink.

### 5.5 Rules (measurable)
1. **60 / 30 / 10.**
   - 60% world neutral (one family dominant per set).
   - 30% the set's secondary neutral, or a tint of the accent.
   - ≤ 10% Zico (white + gold) plus the accent.
2. **Saturation ceiling.** Every set colour has HSL saturation ≤ 45% and lightness 8–90%. Only `gold`, `gold_key`, `gold_light` and the single accent may exceed 60% saturation.
3. **Gold is reserved.** It appears only on Zico, the Gold Thread, idea or revelation light, and caption keywords.
   - Gold area: **2–15% of the frame** whenever Zico is visible (QA measurable).
4. **White Zico needs value contrast.** The background directly behind Zico's head (a 1.2 H × 0.6 H box) must have mean luminance ≤ 185 (8-bit). Zico's face must be ≥ 60 levels brighter than it (§6.4). Light-coloured walls (`mist`, `parchment`) go behind him only when pushed into shadow or fog.
5. **Banned dominant hues.** No purple, violet, magenta or hot-pink (HSL hue 255–335°) as a dominant (> 10%) colour in any frame. No pastel-pink worlds. (§20.2)
6. **No pure black, no pure-white backgrounds**, no rainbow gradients, no neon (saturation > 80% outside the gold family).
7. **One accent per shot.** Accents may change between shots only with a light-preset change or a set change, never mid-shot without motivation.

### 5.6 Supporting-cast swatches
- **Skins:** `#F1D3B8`, `#D7A985`, `#A9744F`, `#7A4E34`, `#5A3A28`.
- **Clothes:**
  - neutrals: `#3B4760`, `#66718A`, `#6E5846`, `#BFA98A`;
  - muted colours: `#4E6E9E`, `#7FA38A`, `#C4553A` (rust only for a "pressure" character), `#2F9C95`.
- Never gold or yellow; never pure white bodies.

### 5.7 Set palettes (fixed)
| Set | Dominant | Secondary | Floor | Allowed accent |
|---|---|---|---|---|
| `void` | `slate` | `deep` | `steel` | any one |
| `mind_room` | `umber` | `parchment` | `clay` | `teal_deep` (mystery) or `light_reveal` (revelation) |
| `bedroom_night` | `deep` | `umber` | `night` | `blue_sad`, `peach` |
| `street_day` | `mist` | `sand` | `dust` | `sage`, `teal` |
| `classroom_lab` | `steel` | `parchment` | `dust` | `teal` |
| `office` | `fog` | `steel` | `dust` | `rust` |
| `cafe` | `clay` | `sand` | `umber` | `peach`, `blue_sad` |
| `elevator_box` | `steel` | `dust` | `night` | `rust`, `red_danger` |

---

## 6. Lighting System

### 6.1 Renderer baseline (identical in every video)
```js
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;   // ACES shifts gold toward orange and paper toward yellow: forbidden
renderer.toneMappingExposure = preset.exposure;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.setPixelRatio(1);  // render 1:1 at 1080x1920; MSAA 4 in the composer target
// three.js r170 physically based lights (no legacy mode). Directional light irradiance is divided by π
// in the Lambert BRDF, so a key of ~π gives an albedo-accurate surface.
```

### 6.2 Light rig (the same seven slots in every set)
| Slot | Type | Shadows | Role |
|---|---|---|---|
| `hemi` | HemisphereLight | — | Ambient sky/ground bounce |
| `key` | DirectionalLight | **yes** (the only shadow caster) | Motivated main light |
| `fill` | DirectionalLight | no | Opposite side, soft |
| `rim` | DirectionalLight | no | Back light for separation |
| `front` | DirectionalLight placed along the camera direction | no | **Card front fill.** Billboards lit only from behind go black (lemo hd-2d pitfall). |
| `practical[0..3]` | PointLight, `decay 2` | no | Lamps, screens, windows. Intensities are in candela; mind the inverse-square falloff. |
| `ideaLight` | PointLight, `gold_light` | no | Realization/revelation emitter near the story object |

**Direction convention:** `dir` is the vector *from the scene toward the light*. Place the light at `target + dir × 10`.
- Default key comes from **screen-right, above, in front**, matching the canon lower-left cheek shading.
- `card.shadeSide` is derived as `sign(dot(key.dir, cameraRight)) < 0 ? 'right' : 'left'`.

### 6.3 The nine presets (starting values, calibrated per set; see §6.5)
Notation:
- `hemi(sky, ground, int)`;
- lights are `(colour, intensity, dir)`;
- fog is `exp2(colour, density)` or `lin(colour, near, far)`;
- bloom is `(strength, radius, threshold)`;
- grade is `contrast, saturation, warmth, vignette`.

| Preset | Exposure | Hemi | Key | Fill | Rim | Front | Fog | Bloom | AO | Grade (con, sat, warm, vig) |
|---|---|---|---|---|---|---|---|---|---|---|
| **NORMAL** | 1.00 | `#DCE3F0`,`#3A3328`, 1.10 | `#FFF1DC`, 2.60, (0.55, 0.80, 0.55) | `#BFD0F0`, 0.55, (−0.75, 0.30, 0.60) | `#FFE2B0`, 1.20, (−0.35, 0.60, −0.75) | 0.45 | lin `#9AA3B5`, 8, 30 | 0.18, 0.45, 0.92 | 0.00 | 0.06, 1.00, 0.02, 0.22 |
| **HAPPY** | 1.08 | `#FFF2D9`,`#5A4630`, 1.30 | `#FFE6B8`, 2.90, (0.45, 0.85, 0.60) | `#FFE9C8`, 0.80, (−0.70, 0.35, 0.60) | `#FFD58A`, 1.50, (−0.40, 0.65, −0.70) | 0.55 | lin `#E9DCC4`, 10, 34 | 0.24, 0.55, 0.88 | 0.00 | 0.04, 1.08, 0.08, 0.15 |
| **MYSTERIOUS** | 0.86 | `#2A3A55`,`#0E1218`, 0.45 | `#9FB8D9`, 1.20, (0.60, 0.90, −0.50) | `#3B4760`, 0.15, (−0.80, 0.20, 0.50) | `#8FD0CC`, 2.10, (−0.45, 0.50, −0.80) | 0.30 | exp2 `#142028`, 0.060 | 0.34, 0.60, 0.75 | 0.25 | 0.12, 0.85, −0.04, 0.38 |
| **ANXIOUS** | 0.96 | `#C9C4B8`,`#2A2622`, 0.65 | `#FFF4E8`, 2.30, (0.90, 0.25, 0.35) | `#9AA3B5`, 0.18, (−0.70, 0.30, 0.60) | `#C4553A`, 1.00, (−0.40, 0.55, −0.75) | 0.40 | lin `#3B3A3A`, 5, 22 | 0.14, 0.40, 0.95 | 0.20 | 0.18, 0.82, 0.00, 0.40 |
| **SAD** | 0.88 | `#8C9BB3`,`#2B2F3A`, 0.90 | `#C9D6EA`, 1.40, (0.20, 0.85, −0.40) | `#8C9BB3`, 0.50, (−0.60, 0.40, 0.60) | `#DCE6F5`, 0.60, (−0.30, 0.50, −0.80) | 0.40 | lin `#5B6B80`, 6, 22 | 0.12, 0.40, 0.95 | 0.15 | −0.04, 0.65, −0.06, 0.30 |
| **SHOCK** (event curve, §6.7) | 1.00 → **1.45** → 1.00 | `#FFFFFF`,`#3A3A3A`, 1.60 | `#FFFFFF`, 3.60, (0.00, 0.30, 1.00) | — 0 | `#FFFFFF`, 2.00, (0, 0.5, −0.85) | 0.60 | unchanged | 0.40, 0.50, 0.70 at peak | 0.00 | 0.22, **0.55** (BG), 0.00, 0.10 → 0.45 |
| **REVELATION** | 0.92 → **1.12** (1.2 s ramp) | `#FFF4D6`,`#3A2E1C`, 1.00 | `#FFD27A`, 3.20, (−0.20, 0.90, 0.60) | `#FFE9C8`, 0.60, (0.70, 0.30, 0.60) | `#FFE7A8`, 2.40, (0.30, 0.60, −0.75) | 0.55 | lin `#E9DCC4`, 9, 32 | 0.32, 0.60, 0.80 | 0.00 | 0.08, 1.06, 0.10, 0.20 → 0.12 |
| **DREAMLIKE** | 1.05 | `#E9EEF2`,`#B8C4C9`, 1.40 | `#FFE1CC`, 1.60, (0.40, 0.70, 0.60) | `#E9EEF2`, 1.00, (−0.70, 0.40, 0.60) | `#CFEDE8`, 1.20, (−0.30, 0.60, −0.80) | 0.60 | exp2 `#E7E1D6`, 0.050 | 0.45, 0.80, 0.60 | 0.00 | −0.10, 0.78, 0.05, 0.18 |
| **DARK** | 0.80 | `#1B2230`,`#07090D`, 0.35 | `#7F93B8`, 0.60, (−0.30, 0.70, −0.65) | — 0 | `#A8B8D8`, 1.20, (0.40, 0.55, −0.75) | 0.35 | exp2 `#0E131C`, 0.080 | 0.30, 0.50, 0.70 | 0.30 | 0.15, 0.70, −0.05, 0.50 |

**Practical defaults:**
- warm lamp `#FFC48A`, 6 cd, `distance 0`, at 0.6–1.2 m from the subject;
- screen `#BFD8FF`, 2.5 cd;
- idea light `#FFC94D`, 0 → 8 cd on realization (§6.7).

In DARK, one warm practical (`#FFC48A`, 4 cd) is **mandatory**: darkness in MindFable always contains one warm source.

### 6.4 Measured targets (what makes it reproducible)
Numbers in §6.3 are starting points; **these targets are the spec.** Measure on the rendered frame with `tools/lightcheck`, using a 18%-grey calibration card and the Zico card at the action plane.

| Preset | Zico face (white area) mean | Background (behind head) mean | Face − BG | Hoodie hue / sat (HSV) |
|---|---|---|---|---|
| NORMAL | 226–240 | 70–150 | ≥ 70 | 40–47° / ≥ 0.78 |
| HAPPY | 234–246 | 110–170 | ≥ 60 | 40–47° / ≥ 0.80 |
| MYSTERIOUS | 170–205 | 25–70 | ≥ 100 | 38–47° / ≥ 0.65 |
| ANXIOUS | 205–230 | 50–110 | ≥ 90 | 38–47° / ≥ 0.70 |
| SAD | 175–210 | 60–110 | ≥ 70 | 38–47° / ≥ 0.60 |
| SHOCK (peak frame) | 245–252 | any | — | any (≤ 6 frames) |
| REVELATION | 236–248 | 100–170 | ≥ 65 | 40–48° / ≥ 0.80 |
| DREAMLIKE | 225–242 | 140–190 | ≥ 45 | 40–47° / ≥ 0.70 |
| DARK | **≥ 125** (legibility floor) – 170 | 12–45 | ≥ 95 | 36–47° / ≥ 0.55 |

**Gold invariance:** the hoodie must stay recognisably `#F4B400` under every preset except the 6 SHOCK peak frames. If it drifts, adjust the card tint (§6.6), never the hoodie colour.

### 6.5 Calibration procedure (once per set per preset)
1. Place the grey card and the Zico card at the set's main mark.
2. Render in the set's MS camera.
3. Adjust only `key.intensity` (±15%) and `front` (±0.2) until the targets in §6.4 pass.
4. Store the resulting values in the set descriptor (`sets/<id>.json → lightCalib[preset]`).
5. Videos read calibrated values and never retune by eye.

### 6.6 How light reaches the 2D Zico card
The Zico card uses one custom lit-card shader (`engine/actors/cardMaterial.js`), with these contributions:
- **Albedo:** the rig canvas.
- **Diffuse:** `hemi + key·max(N·L, 0.35) + front`, where N is the card normal.
- **Cap:** `min(lit, albedo × 1.30 + emissive)`. A light can never burn out a card (lemo hd-2d pitfall).
- **Tint:** `card.tint` from the preset (NORMAL `#FFFFFF`, HAPPY `#FFF6E6`, MYSTERIOUS `#D8E4F2`, ANXIOUS `#FFF1E6`, SAD `#E2E8F2`, REVELATION `#FFF3D6`, DREAMLIKE `#FFF4EE`, DARK `#C9D4E8`). Tint changes white and gold by at most 12% in luminance.
- **Rim:** 2–4 px screen-space edge on the key side, `rim.color`, opacity ≤ 0.35, from the alpha gradient.
- **Shadow receiving:** on (cast shadows from props may fall on Zico). Self-shadow off.
- **Tone mapping:** the card *is* tone-mapped (`toneMapped: true`) so it sits in the world. Gold invariance is guaranteed by the cap and the tint limits, verified by §6.4.

### 6.7 Emotional lighting changes (transitions between presets)
| Change | Curve |
|---|---|
| Ordinary mood shift | Interpolate every numeric parameter and colour (in linear RGB) over **0.6–1.2 s**, `easeInOutCubic`. Must coincide with a motivated cause: a narration beat, a practical switching, a door opening, a cloud. |
| **SHOCK** (event) | Exposure 1.00 → 1.45 in **2 f**; decay back with τ = 0.18 s. Background saturation 1.0 → 0.55 in 2 f, recovering over 0.6 s. Vignette 0.10 → 0.45 closing over 0.40 s. Bloom peak only during the first 6 f. Max 2 per Short. |
| **REVELATION** | Idea light 0 → 8 cd over 0.35 s (`easeOutCubic`). Exposure ramps 0.92 → 1.12 over 1.2 s (`easeInOutSine`). Vignette opens 0.20 → 0.12. |
| **LIGHTS-DOWN** (transition, §14) | Key and fill go to 0 over 0.25 s. Practicals stay on: 0.4 s of "afterglow" on one source, then the next scene lights up from its practical. |
| **ANXIOUS breathing** | Vignette pulses ±0.04 at 1.6 Hz (heart rate). Practicals flicker ±6% using summed sines at 7.1 and 11.3 Hz. |
| **Light breath** (always on) | Every practical varies ±3% using summed sines at 0.23 and 0.37 Hz. Nothing in MindFable is ever lit by a dead-constant lamp. |

### 6.8 Post-processing chain (fixed order)
```
Scene render (MSAA 4, HalfFloat)
  → physical DOF + optional GTAO     (engine/post wraps lemo core/three/post.js: CoC = aper·(1/focus − 1/z))
  → UnrealBloom (preset values)
  → grade/vignette (preset values)
  → NeutralToneMapping + sRGB output (OutputPass)
  → [ffmpeg] grain at mux time (never in the page: per-frame grain makes the encode 2× bigger)
```
- AO: GTAO off by default. Use `aoAmt` 0.15–0.30 only in interior sets (MYSTERIOUS, ANXIOUS, SAD, DARK).
- Additive particles and glow sprites are hidden during the depth pass (Tiny Transistor lesson), so they don't receive DOF artefacts.

---

## 7. Camera Bible: the 1:1 Camera

### 7.1 The 1:1 Camera rule
**Every shot carries enough numbers that a different implementation recreates the same frame without guessing.**

- A shot's camera is **data** (§7.7): projection, keys (time, position, target, FOV, roll, focus, aperture), interpolation curve, easing, shake and DOF.
- Prose like "slow push-in" is only a *label* attached to that data, never a substitute for it.
- If two renders of the same `scene.json` differ by more than 1 px of subject position, the system has a bug.

### 7.2 Fixed camera baseline
| Parameter | Value |
|---|---|
| Projection | `PerspectiveCamera`. `OrthographicCamera` only for `TOP_DIAGRAM` (frustum height 2.0 units, **no DOF**: lemo's DOF pass assumes perspective depth). |
| Aspect / resolution | 9:16 at **1080 × 1920** (Shorts). 16:9 at 1920 × 1080 (long-form, §19.3). Rendered 1:1, `pixelRatio 1`, no upscaling. |
| Film gauge | 35 (three.js default). Focal length is reported with `getFocalLength()`. |
| FOV range | **20°–40°** (99–48 mm equivalent). 45–50° only for POV or deliberate distortion (ANXIOUS, max 2 s). Never above 50°. |
| Up vector | (0, 1, 0). Roll is applied after `lookAt`, as a rotation about the view axis. |
| Near / far | `near = clamp(0.04 × d, 0.01, 0.5)`, where d is camera-to-target distance (recomputed each frame); `far = 60`. Sets are ≤ 40 m deep. |
| Card-angle limit | The camera's yaw relative to any acting card's normal is **≤ 20°** (≤ 25° for one passing frame). Beyond that, flip or redraw the card (profile drawing), never orbit further. |
| Frame rate | 60 fps. Camera, light, focus and particles update every frame. Character drawings step at 12 fps. |

### 7.3 Shot sizes (defined by visible world height, so they work for 9:16 and 16:9)
Each shot size is defined by `visH`, the world height visible at the target plane:
- `d = visH / (2·tan(fov/2))`
- `visW = visH × aspect`

Positions are relative to the **anchor**: the actor's foot point at the origin, facing +z. Eye-line placement follows the §2.4 grid.

| ID | FOV | Focal | visH | Distance d | Camera pos | Target | Pitch | Near | Zico fill |
|---|---|---|---|---|---|---|---|---|---|
| `ECU` extreme close-up (eyes/mouth) | 20° | 99.2 mm | 0.55 | 1.56 | (0, 0.70, 1.56) | (0, 0.66, 0) | −1.6° | 0.062 | 182% |
| `CU` close-up (face fills the width) | 24° | 82.3 mm | 1.00 | 2.35 | (0, 0.70, 2.35) | (0, 0.58, 0) | −2.9° | 0.094 | 100% |
| `MCU` medium close (head + hands at chest) | 28° | 70.2 mm | 1.30 | 2.61 | (0, 0.68, 2.60) | (0, 0.52, 0) | −3.6° | 0.104 | 77% |
| `MS` medium (full Zico, gesture room) | 28° | 70.2 mm | 1.60 | 3.21 | (0, 0.62, 3.20) | (0, 0.46, 0) | −2.9° | 0.128 | 62% |
| `MWS` medium-wide (Zico + story object + room) | 30° | 65.3 mm | 2.40 | 4.48 | (0, 0.80, 4.47) | (0, 0.48, 0) | −4.1° | 0.179 | 42% |
| `WS` wide (place, situation) | 32° | 61.0 mm | 4.00 | 6.97 | (0, 1.10, 6.96) | (0, 0.72, 0) | −3.1° | 0.279 | 25% |
| `EWS` extreme wide (scale, isolation) | 36° | 53.9 mm | 9.00 | 13.85 | (0, 2.60, 13.80) | (0, 1.44, 0) | −4.8° | 0.500 | 11% |
| `LOW` low angle (power, threat, awe) | 36° | 53.9 mm | 1.40 | 2.15 | (0, 0.16, 2.12) | (0, 0.56, 0) | +10.7° | 0.086 | 71% |
| `HIGH` high angle (small, overwhelmed) | 34° | 57.2 mm | 2.20 | 3.60 | (0, 3.07, 2.41) | (0, 0.40, 0) | −48° | 0.144 | 45% |
| `OTS` over the shoulder (social) | 32° | 61.0 mm | 1.40 | 2.44 to the listener | Zico at (0,0,0); camera (0.32, 0.86, 0.55) behind Zico's shoulder; listener at (−0.15, 0, −1.9) | listener face (−0.15, 0.62, −1.9) | −5.6° | 0.098 | listener 71% |
| `PROFILE_TRACK` side walk-and-talk | 30° | 65.3 mm | 1.80 | 3.36 | (x_zico + 0.18·visW lead, 0.62, 3.36) | (x_zico, 0.50, 0) | −2.0° | 0.134 | 56% |
| `TOP_DIAGRAM` top-down (plans, boards, desk, maps) | ortho, h 2.0 (or persp 30°, d 3.73) | — | 2.00 | 3.73 | (0, 3.73, 0.001), up = (0,0,−1) | (0, 0, 0) | −90° | 0.149 | — |
| `INSERT` prop / screen / data | 20° | 99.2 mm | object height ÷ 0.45 | `visH/0.3527` | perpendicular to the object face, 0.03 above its centre | object centre | ≤ ±5° | auto | — |
| `MIND_DIVE` (signature transition) | 24° → 20° | 82 → 99 mm | 1.00 → 0.05 | 2.35 → 0.12 | from CU into Zico's forehead (0, 0.80, 0) | (0, 0.80, 0) | 0° | auto | — |
| `REVEAL_PULL` (consequence) | 28° → 32° | 70 → 61 mm | 1.30 → 4.00 | 2.61 → 6.97 | MCU → WS framing of the same anchor | interpolated | auto | auto | 77% → 25% |

### 7.4 Movement library (numbers, not adjectives)
"%d" means percent of camera-to-target distance.

| Move ID | Displacement | Duration | Easing | Acceleration / deceleration split | Use |
|---|---|---|---|---|---|
| `HOLD_BREATH` | dolly **1.5–3 %d/s**, total ≤ 6 %d | whole shot | `linear` with a 0.3 s `easeInOutSine` on both ends | — | **Default for every "static" shot.** No frame in MindFable is mathematically still. |
| `PUSH_SLOW` | −4 to −8 %d/s | 2–4 s | `easeInOutCubic` | 35% / 45% | Growing interest; listening |
| `PUSH_STANDARD` | −20 to −30 %d | 1.0–1.6 s | `easeInOutCubic` | 35% / 45% | Leading into an important line |
| `PUSH_SNAP` | −35 to −50 %d (optionally FOV −15%) | **0.20–0.35 s (12–21 f)** | `easeOutExpo` | 10% / 90% | Realization, shock. Max 2 per Short. Always followed by a 0.8–1.5 s hold. |
| `PULL_OUT` | +40 to +120 %d | 1.2–2.5 s | `easeInOutCubic` | 30% / 50% | Reveal of context, consequence, loneliness |
| `TRACK_LATERAL` | matches subject speed; camera leads by 0.10–0.18 visW | shot length | `easeInOutSine` at start/stop (0.4 s) | — | Walking, process steps |
| `ARC` | yaw ±8° to ±18° around the anchor | 2–4 s | `easeInOutSine` | 40% / 40% | Reveal a second face of a situation; **never > 20°** |
| `CRANE` | ΔY 0.5–2.0 with target follow | 1.5–3 s | `easeInOutCubic` | 35% / 45% | Rising to a wide, descending into a moment |
| `WHIP` | yaw 25–40° | **0.15–0.25 s** | `easeInOutQuad` + 4-sub-frame motion blur | 50% / 50% | Same-set attention jump; hides a cut at peak velocity. Max 1 per Short. |
| `RACK` | focus distance A → B | 0.4–0.8 s | `easeInOutSine` | — | Attention changes hands in a locked frame |
| `FOLLOW` | camera target follows the subject with critically damped smoothing, half-life 0.12 s | — | — | — | Subject moves inside a held frame |

**Acceleration rule ("MindFable lands soft"):** for every move ≥ 0.5 s, the ease-out portion is **longer** than the ease-in (≥ 1.25×). Moves start decisively and arrive gently.

**Camera discipline (learned from action animation, §A.4):** the camera moves **between** actions, not during them.
- While Zico performs a key action (a take, a gesture, a fall, picking up the story object), the camera is in `HOLD_BREATH` or `FOLLOW`.
- Moves happen *before* the action (anticipation) or *after* it (consequence).

### 7.5 Depth of field (lemo `core/three/post.js` physical DOF)
- `focus` = camera-to-anchor distance, recomputed every frame (or a named story object during `RACK`).
- `CoC_px = aper × (1/focus − 1/z)`, clamped to `maxCoc = 14 px` (at 1080 wide).
- Aperture values below are chosen so a backdrop 1.5 units behind the subject blurs by the listed amount.

| Shot | `aper` | BG CoC at +1.5 | Notes |
|---|---|---|---|
| ECU | 32 | 10 px | Foreground L4 never in an ECU |
| CU | 42 | 7 px | |
| MCU | 43 | 6 px | |
| MS | 45 | 4.5 px | |
| MWS | 54 | 3 px | |
| WS | 59 | 1.5 px | Effectively sharp; DOF mostly from L4 foreground |
| EWS | 0 | 0 | DOF off (tilt-shift "toy" look is *not* our grammar) |
| LOW | 31 | 6 px | |
| OTS | 38 | 6 px | Zico's shoulder in the foreground: CoC 10–14 px |
| INSERT | 18 | 9 px | Objects are small; the aperture stays modest |

DREAMLIKE multiplies `aper` × 1.5. SHOCK holds focus locked (no breathing).

### 7.6 Shake, breath and parallax
| Type | Rotation amplitude | Frequency | Envelope | Use |
|---|---|---|---|---|
| `breath` (default on handheld-feel holds) | 0.06–0.10° | sum of sines 0.21 + 0.33 Hz, seeded phases | constant | Calm presence; on by default |
| `tremble` | 0.12–0.20° | 7–9 Hz plus breath | 0.2 s fade-in/out | ANXIOUS only |
| `impact` | 0.8° peak (positional 0.004·d) | 18 Hz | exponential decay τ = 0.15 s, 6–10 f | Physical impact, SHOCK. Max 2 per Short. |
| `none` | 0 | — | — | Diagrams, inserts, uneasy-still |

- Shake is **deterministic** (seeded sines, no `Math.random`). It is applied as a rotation about the camera after `lookAt`, never to captions or UI.
- **Parallax check (QA):** in any lateral or arc move, screen displacement must satisfy:
  - L4 foreground ÷ L3 subject between **1.5 and 3.0**;
  - L0/L1 background ÷ L3 at most **0.5**.

  If parallax is weaker, move the layers apart in z. Never fake parallax by sliding layers independently of the camera.

### 7.7 Camera data schema (consumed by `engine/camera/rig.js`)
```ts
type Vec3 = [number, number, number];
type Easing = 'linear'|'easeInOutSine'|'easeInOutQuad'|'easeInOutCubic'|'easeOutCubic'|'easeOutExpo'|'easeInOutQuint'|{ cubicBezier: [number, number, number, number] };

interface CamKey {
  t: number;                 // shot-local seconds
  pos: Vec3;                 // world position (or relative to `anchor` when anchorSpace = true)
  target: Vec3;              // look-at point
  fov: number;               // vertical degrees
  roll?: number;             // degrees, + = clockwise on screen; default 0; |roll| ≤ 6 (ANXIOUS ≤ 8)
  focus?: number | 'anchor' | string;  // metres, 'anchor', or a story-object id
  aper?: number;             // DOF aperture (px·m), see §7.5
}

interface CameraSpec {
  projection: 'perspective' | 'orthographic';
  preset?: ShotSizeId;       // 'CU' | 'MS' | … (§7.3); fills any key field left out
  move?: MoveId;             // 'HOLD_BREATH' | 'PUSH_SNAP' | … (§7.4); label + default easing
  anchor?: string | Vec3;    // actor id (foot point) or world point
  anchorSpace?: boolean;     // keys relative to the anchor (default true)
  keys: CamKey[];            // ≥ 2 (a HOLD has 2 keys)
  curve: 'hermite' | 'linear';            // hermite = Catmull-Rom tangents (K[i+1]-K[i-1])/(t[i+1]-t[i-1])
  timing: Easing;            // global time warp u = ease(t/dur), applied before curve evaluation
  shake?: { type: 'breath'|'tremble'|'impact'|'none'; amp: number; freq?: number[]; seed: number; t0?: number; decay?: number };
  dof?: { enabled: boolean; maxCoc?: number };
  near?: 'auto' | number;    // default auto: clamp(0.04·d, 0.01, 0.5)
  far?: number;              // default 60
  orthoHeight?: number;      // orthographic only
}
```

**Evaluation order, per frame:**
1. Warp time: `u = timing((t − t0)/dur)`.
2. Interpolate `pos`, `target`, `fov`, `roll`, `focus` and `aper` along the curve at `u`.
3. `camera.position = pos`, then `lookAt(target)`.
4. Apply roll and shake.
5. Recompute near, focus and aperture.

**Example: PUSH_SNAP on a realization (fully reproducible):**
```json
{
  "projection": "perspective",
  "preset": "MCU", "move": "PUSH_SNAP", "anchor": "zico", "anchorSpace": true,
  "keys": [
    { "t": 0.00, "pos": [0, 0.68, 2.60], "target": [0, 0.52, 0], "fov": 28, "focus": "anchor", "aper": 43 },
    { "t": 0.28, "pos": [0, 0.70, 1.56], "target": [0, 0.62, 0], "fov": 24, "focus": "anchor", "aper": 40 },
    { "t": 1.40, "pos": [0, 0.70, 1.52], "target": [0, 0.62, 0], "fov": 24, "focus": "anchor", "aper": 40 }
  ],
  "curve": "hermite", "timing": { "cubicBezier": [0.16, 1.0, 0.3, 1.0] },
  "shake": { "type": "breath", "amp": 0.07, "freq": [0.21, 0.33], "seed": 41 },
  "dof": { "enabled": true, "maxCoc": 14 }
}
```

### 7.8 Camera vocabulary (the only 15 shots MindFable uses)
| Shot | Use it when | Emotional purpose | FOV / distance | Movement | Max duration (Short / long-form) | Never |
|---|---|---|---|---|---|---|
| `ECU` | The single most important micro-reaction: eyes widening, a held breath | Intimacy, sudden internal change | 20° / 1.56 | HOLD_BREATH or PUSH_SNAP arrival | 1.2 s / 2.5 s | Never on dialogue; never more than 2 per Short; no L4 foreground |
| `CU` | Zico reacts or speaks; the Zico Look | Empathy; the viewer reads the face | 24° / 2.35 | HOLD_BREATH, PUSH_SLOW | 3.0 s / 6 s | Never let captions cover the mouth or eyes (§13) |
| `MCU` | Zico explains with a gesture or holds the story object | Conversation, clarity | 28° / 2.61 | HOLD_BREATH, PUSH_STANDARD | 3.5 s / 7 s | No dutch roll; no ARC during a gesture |
| `MS` | Body acting, the first beat of a situation | Shows *what Zico does* | 28° / 3.21 | HOLD_BREATH, TRACK_LATERAL | 4.0 s / 8 s | Not for a reaction: cut closer |
| `MWS` | Zico plus the story object plus the room | Cause and effect in one frame | 30° / 4.48 | HOLD_BREATH, ARC ≤ 12° | 4.0 s / 8 s | Not as an opener (too little face) unless the object *is* the hook |
| `WS` | Establishing a place; social scenes; experiments with several people | Context, situation, "where are we" | 32° / 6.97 | CRANE, PULL_OUT, HOLD_BREATH | 3.0 s / 6 s | Never longer than 3 s in a Short; never the last shot before the Zico Look |
| `EWS` | Scale: one person among many, isolation, the "everyone does this" reveal | Awe, loneliness, scale | 36° / 13.85 | PULL_OUT end state, CRANE | 2.5 s / 8 s | DOF off; never with captions over the tiny Zico; max 1 per Short |
| `LOW` | Pressure from authority, a looming object, triumph | Power, threat, awe | 36° / 2.15 at y 0.16 | HOLD_BREATH, PUSH_SLOW | 2.0 s / 4 s | Never for a neutral explanation |
| `HIGH` | Overwhelm, judgement, smallness, "the experiment watched from above" | Vulnerability, observation | 34° / 3.60 at −48° | HOLD_BREATH, CRANE down | 2.5 s / 5 s | Never for joy |
| `TOP_DIAGRAM` | Plans, choices, board games, desk experiments, simple charts on paper | Clarity, analysis | ortho h 2.0 | TRACK across, RACK none | 3.5 s / 10 s | Never with characters' faces (faces are not visible from above) |
| `OTS` | Social pressure, conversation, being judged | Shared perspective | 32° / 2.44 | HOLD_BREATH | 3.0 s / 6 s | Foreground shoulder ≤ 20% of frame; never two OTS in a row without a reaction CU between them |
| `PROFILE_TRACK` | Walking while thinking; process steps; time passing | Momentum | 30° / 3.36 | TRACK_LATERAL | 4.0 s / 10 s | Uses the **side drawing**, not a rotated card; the camera leads, never lags |
| `INSERT` | Phone screens, notes, the study card, an object's detail | Information, evidence | 20° / per object | HOLD_BREATH, RACK | 1.8 s (≥ read time, §13.6) / 4 s | Never 2 inserts in a row; never an insert that needs > 7 words read |
| `MIND_DIVE` | Entering the Mind Room | Signature transition from outside behaviour to inner process | 24 → 20° / 2.35 → 0.12 | dolly into the forehead, `easeInExpo` for 0.6 s, then a white-gold flash for 2 f, then arrival in the Mind Room with `easeOutCubic` over 0.5 s | 1.2 s total / 1.6 s | Max 1 per Short (2 in long-form per chapter); never as a decorative transition |
| `REVEAL_PULL` | The consequence: "and this happens to *everyone*" | Scale of the effect, the turn | 28 → 32° / 2.61 → 6.97 (or → EWS) | PULL_OUT | 3.0 s / 6 s | Never pull out to reveal nothing new; the last third must show the new information |

**Shot-use quotas (Shorts, 20–35 s):**
- CU + MCU ≥ 40% of the runtime;
- WS + EWS ≤ 20%;
- at least 4 different shot IDs;
- at least 3 different movement IDs;
- `PUSH_SNAP` ≤ 2; `WHIP` ≤ 1; `MIND_DIVE` ≤ 1; `ARC` ≤ 2.

### 7.9 The Zico Look (signature S5)
At the turn (60–75% of runtime), Zico turns to the lens:
1. Gaze moves to the camera over 2 drawings (0.17 s).
2. The camera does `PUSH_STANDARD` from MCU to CU over 1.2 s, *after* the look lands (camera discipline).
3. Zico says his one line. **Disturbing-topic variant:** he says nothing. He holds `uneasy-still` for 1.2–2.0 s while the camera pushes in, and the narrator delivers the line. The look must never feel like a wink at something harmful.

This is the only fourth-wall break: **once per Short, once per chapter in long-form.**

---

## 8. Animation Bible

### 8.1 Frame grammar
- **Characters are animated pose-to-pose and stepped at 12 fps.** A drawing is held 5 output frames (60 fps).
- **Camera, light, focus, particles, the Gold Thread and caption pops are smooth at 60 fps** ("characters step, everything else glides").
- Exception: fast actions (a whip of the head, a fall, a smear) may run **on ones at 60 fps for ≤ 6 frames**.
- Between key poses, in-betweens follow the easing given below. Never linear in-betweens for body motion.
- Poses blend via keyframed parameters. **Never switch poses inside an `if`** (lemo rule). The one exception is a deliberate one-drawing comic pop.

### 8.2 Timing table (60 fps output; 12-fps drawings)
| Action class | Seconds | Output frames | Drawings @12 | MindFable notes |
|---|---|---|---|---|
| Eye dart | 0.08–0.12 | 5–7 | 1 | Gaze leads the head by 1 drawing |
| Blink | 0.15–0.20 | 9–12 | 2–3 (close, closed, open) | §8.4 |
| **Micro reaction** (brow flick, small mouth change) | 0.12–0.25 | 7–15 | 1–3 | No anticipation needed |
| **Small reaction** (head turn, expression change) | 0.25–0.45 | 15–27 | 3–5 | 1-drawing anticipation (opposite dip), overshoot 4–6°, settle 0.15 s |
| **Reaction delay** (stimulus → Zico notices) | 0.20–0.35 | 12–21 | — | The viewer must see the stimulus *before* Zico reacts |
| **Double take** (comic delayed realization) | glance 0.3 → back 0.4 → hold 0.8–1.2 → snap take 0.25 | — | — | Comedic videos only, max 1 |
| **Major reaction / take** | 1.0–1.8 total | 60–108 | — | anticipation 0.15–0.25 s · action 0.10–0.20 s (ones allowed) · hold 0.5–1.0 s · settle 0.3–0.5 s |
| Gesture (point, explain) | rise 0.30 + overshoot 0.08 + hold ≥ 0.6 | — | 4–5 + hold | One gesture per narration clause, maximum |
| Pick up / put down an object | 0.6–0.9 | 36–54 | 7–11 | Anticipation reach + weight settle |
| Staggered group entrance | 0.4–0.6 between characters | 24–36 | — | Never all characters move on the same frame |
| Sit / stand | 0.8–1.2 | 48–72 | 10–14 | Squash on the seat contact (0.92 for 1 drawing) |
| Fall / recoil | anticipation 0.15 → fall 0.25 → impact squash 0.08 → settle 0.4 | — | — | Impact SFX on the squash frame exactly |
| Idle weight shift | 0.6 | 36 | 7 | Every 4–7 s |
| Breathing | period 3.2 s (calm), 1.8 s (anxious), 4.5 s (sad) | — | stepped | Scale y 1.000–1.012 |

### 8.3 The four principles we always use (and how much)
| Principle | MindFable amount |
|---|---|
| **Anticipation** | Every move > 0.3 s has a 1–3 drawing anticipation in the opposite direction at 30–50% of the main move's amplitude |
| **Follow-through and overlap** | Hair tufts, drawstrings, hood and backpack lag 1 drawing (0.083 s) and overshoot 5–10% before settling over 2 drawings |
| **Squash and stretch** | Within §3.10 limits. Volume preserved. Used on landings, jumps, takes and laughter. Not on talking. |
| **Arcs** | Hands, head tips and thrown objects move on arcs (quadratic Bézier), never straight lines, except mechanical objects |

Principles we use sparingly:
- **Smears:** one drawing, ≤ 2 per Short.
- **Moving holds:** always.
- **Exaggeration:** only at the turn and the hook.

### 8.4 Face and eyes
- **Blink:**
  - interval 2.5–5.5 s, seeded; 15% are double blinks;
  - blink *into* every head turn (the blink starts with the turn);
  - **no blink** during shock holds (≥ 0.6 s) or uneasy-still (≥ 1.2 s);
  - slow blink 0.30 s for sad and relieved.
- **Eye direction:**
  - eyes lead the head by 1 drawing;
  - Zico looks at the *story object* by default;
  - he looks at the *lens* only for the Zico Look.
  - Listening eyes dart every 1.8–3.0 s between two points ≤ 0.04 H apart.
- **Lip-sync** (Zico's own lines only, canon):
  - mouth openness from voice RMS, sampled per 12-fps drawing;
  - 5 shapes: closed, small, open, wide, "O";
  - close the mouth on gaps > 80 ms;
  - the mouth holds the last vowel shape 1 drawing after the line ends.
  - Never move Zico's mouth during narrator lines.
- **Brows first:** every expression change starts with the brows (1 drawing earlier than the mouth).

### 8.5 Head, hands and body
- **Head movement:**
  - nods 4–6°, 0.25 s each, max 2 in a row;
  - tilt ≤ 12°;
  - head turns are drawn as a different facing drawing (front ↔ 3/4 ↔ profile), not by rotating the card.
- **Hands:**
  - mitten shapes only;
  - a hand action is held ≥ 0.6 s so it reads;
  - pointing uses the full arm on an arc;
  - "explain" gestures alternate hands, never both hands mirrored (twinning).
- **Body:**
  - lean into interest (≤ 10°);
  - weight on one leg at rest;
  - no twinning of the left and right sides in any pose.

### 8.6 Reaction animation (the core of MindFable acting)
The narrator *states*; Zico *reacts*. Every narrated fact that is surprising gets a visible Zico reaction within **0.20–0.35 s** of the key word. It is chosen by intensity:

| Fact intensity | Reaction | Timing |
|---|---|---|
| Mild interest | micro: brow flick + eye dart | 0.12–0.25 s |
| Surprising | small: head turn + expression change | 0.25–0.45 s |
| Shocking / funny | major take: anticipation → stretch → hold → settle | 1.0–1.8 s |
| Disturbing | **uneasy-still**: stop all motion except breath for 1.2–2.0 s | Stillness *is* the reaction |
| Personal realization | realization expression + idea light | 0.6–1.0 s |

### 8.7 Idle and "never static"
- No visual element may be frozen for more than **0.5 s** without one of: character breath or idle, `HOLD_BREATH` camera drift, light breath, particle drift, or Gold Thread sway.
- Static cards (research cards, badges) count as frozen. They must sit in a moving camera or be held ≤ 2 s (canon).

### 8.8 The Gold Thread (fx grammar)
- A `TubeGeometry` (radius 0.006 H) along a Catmull-Rom curve, colour `#F4B400`, emissive 0.15. It ends in Zico's hoodie drawstring bead when it originates from him.
- **Draw-on:** 0.5–0.9 s, `easeInOutCubic`, with the head of the line slightly brighter.
- **Sway:** ±0.01 H at 0.4 Hz.
- **Tangle** (overthinking): 3–6 loops, drawn over 1.2 s.
- **Pull taut:** 0.15 s, with a soft "string tick" SFX.
- **Snap:** 1 frame, two ends recoil over 0.4 s.
- Max **one thread system on screen** at a time.

---

## 9. Shorts Retention System (20–35 s)

### 9.1 The first frame (frame 0) rules
Frame 0 is the cover in the feed. It must contain, *fully drawn and lit at t = 0.000*:
1. **Zico** *mid-reaction* (never a neutral standing pose), with the gold hoodie at least 6% of the frame height. Frame 0 is therefore WS or closer (hoodie 0.30 H is 7.5% of frame height in a WS), never EWS.
2. **One anomaly**: something wrong, strange, unresolved or impossible (hook types, §9.4).
3. **The hook text** (3–7 words) fully visible in the hook band (y 200–520). The complete question is visible from frame 0 (canon: no word-by-word reveal for the hook).
4. **A light preset other than flat NORMAL**, or NORMAL with a practical motivating the anomaly.
5. **Motion already in progress:** camera `HOLD_BREATH` or `PUSH_SLOW` already moving, and at least one element mid-action (a falling object, a turning head, a steaming kettle).
6. **Sound at frame 0:** the first audio sample is the anomaly's sound or room tone plus the first syllable. Never digital silence, never a logo sting.

Never in frame 0:
- Zico standing still facing the camera;
- a title card or logo;
- the narrator explaining;
- a black frame or a fade-in;
- a research card.

### 9.2 Phase table
| Phase | Visual job | Required changes | Audio | Voice |
|---|---|---|---|---|
| **0.0–1.0 s: STOP** | Freeze the thumb: the anomaly is *in progress* | 1 element finishes or escalates its motion by 1.0 s. Camera already moving. | Anomaly SFX on frame 0–6. Music off or a single held note. | Hook line starts by 0.15 s (speed: hook, §11.4) |
| **1.0–3.0 s: OPEN THE LOOP** | Show the *consequence* or escalate the strangeness. Never explain yet. | **1 camera change** by 2.0–2.6 s (cut, PUSH_SNAP or REVEAL_PULL). Zico's reaction peaks. | 1 reaction SFX. Music may enter (curiosity or tension preset) on the line end. | The question is complete by ≤ 3.0 s and ends rising or unresolved |
| **3.0–8.0 s: THE SETUP** | Who, where, which study: the rule of the game | 2–3 visual beats of 1.5–2.5 s each. The study badge appears (≤ 2 s). The first metaphor object enters by ~6 s. | Foley for every action. Music state established. | Normal explanation speed |
| **8.0–15.0 s: THE MECHANISM** | Make the invisible visible: MIND_DIVE into the Mind Room, or the Gold Thread, or a surreal set | **At least one lighting-preset change.** Zico *tries* something (and usually fails). 3–4 visual beats. | One designed near-silence (0.4–0.9 s room tone) before the twist. | Suspense speed into the twist |
| **15.0–25.0 s: THE TURN** | The twist lands *on Zico*, then on the viewer | **The Zico Look** (§7.9) at 60–75% of runtime. REVELATION or SHOCK preset. A reaction CU within 0.2–0.4 s of the twist line. | The first sound after the silence is the most important sound in the film (lemo). Music swell or stop. | Revelation speed, then Zico's line |
| **Ending (last 3–5 s): THE ECHO** | The payoff line, plus **frame 0 rhymed but changed** (same set or composition, new light or new Zico state) | The light settles. The last 0.4 s eases back toward frame 0's framing for a clean loop. | Fable Knock sonic logo (§10.6) under the last word or right after it. Music resolves. | Emotional-ending speed; last word falling |

**Visual information rate:**
- a new piece of visual information every **1.5–2.5 s**: a new action, a new object, a new framing, or a light change;
- **no** stretch of more than **3.0 s** without one.

### 9.3 Length presets
| Format | Length | Shots | ASL | Notes |
|---|---|---|---|---|
| Micro | 20–25 s | 9–12 | 2.0–2.4 s | One study, one twist, no Mind Room needed (use the Gold Thread) |
| **Standard** (default) | 26–35 s | 11–15 | 2.2–2.8 s | Full phase table |
| Extended (canon range) | 36–49 s | 15–20 | 2.3–2.8 s | Add a second mechanism beat. The Zico interruption stays at 60–75%. |

---

### 9.4 Visual Hook Library (with Zico examples)
Each hook is frame-0-capable. Pick one per Short. Never use the same type in two consecutive uploads.

| # | Hook type | Mechanism | Zico example (frame 0 + first 3 s) |
|---|---|---|---|
| H1 | **Consequence before cause** | Show the aftermath; the viewer needs the cause | Zico sits in an empty cinema with 200 seats and a ticket stub that says "Row F, Seat 12". Every seat is empty except his. Hook text: *"Why did nobody else come?"* |
| H2 | **Impossible situation** | Physically impossible but emotionally true | Zico's shadow on the wall walks *ahead* of him into the office: *"Your brain moves before you decide."* |
| H3 | **Wrong reaction** | The response doesn't fit the stimulus | A fire alarm rings (red practical flashing); Zico and 3 strangers keep calmly reading. Zico's eyes dart; nobody moves. *"Why didn't anyone leave?"* |
| H4 | **Visual contradiction / illusion** | The image lies, and we prove it | Two identical grey squares; Zico holds one in each hand and they look different. *"These are the same colour."* (canon illusion series) |
| H5 | **Sudden movement** | An unexpected motion already in progress at frame 0 | Zico mid-air, flinching from a paper ball thrown at him, smear frame: *"You'll flinch at this. Everyone does."* |
| H6 | **Strange behaviour** | A person doing something odd, with no explanation | Zico in an elevator, everyone else facing the back wall; he slowly starts turning too. *"Would you turn around?"* |
| H7 | **Social stakes** | Embarrassment, judgement, belonging | OTS: 6 people at a table stare at Zico mid-sentence; a rust accent light. *"You just said the wrong answer on purpose."* |
| H8 | **Visual metaphor in action** | A concept as a physical object behaving strangely | The Gold Thread from Zico's drawstring is tangled around 12 floating index cards in the Mind Room. *"This is what overthinking looks like."* |
| H9 | **Transformation** | Something changes as we watch | Zico's phone screen light slowly turns the whole bedroom blue (SAD) while his face goes from smiling to blank. *"20 minutes of scrolling did this."* |
| H10 | **Mystery object** | An unexplained object Zico reacts to | A marshmallow on a plate under a single lamp, a ticking clock, Zico's hand trembling above it. *"Wait 15 minutes, get two."* |
| H11 | **Countdown / a ticking clock** | Time pressure is visible | A clock card at 0:03; Zico frozen in front of two doors. *"You have 3 seconds. Choose."* |
| H12 | **Scale shock** | One becomes many | EWS: 1 gold dot among 1,000 grey silhouettes, all doing the same thing. *"95% of people do this."* |
| H13 | **Broken expectation** (comedy) | Set up the normal, then break it in 1 s | Zico confidently pushes a door marked PULL. The door doesn't move. He pushes again, harder. *"Why we never read signs."* |
| H14 | **Direct challenge to the viewer** | Zico addresses the viewer from frame 0 (*not* the Zico Look, which stays for the turn) | Zico holding two cards up to the lens, eyebrows raised: *"Which line is longer?"* (canon illusion format) |

**Hook QA:** at frame 0, could a muted viewer write the question down? Is there *something to look at* that isn't text? Does Zico have an emotion? Three yeses or rewrite.

### 9.5 Tone modes (one identity, four temperatures)
Every Short declares `tone` in `scene.json`. The tone only moves values **inside** the ranges defined elsewhere. The signatures S1–S5, Zico, the palette, the captions and the sonic logo never change.

| Parameter | `playful` (funny experiment) | `curious` (default) | `grave` (disturbing fact) | `tender` (emotional human story) |
|---|---|---|---|---|
| ASL | 1.8–2.4 s | 2.2–2.8 s | 2.6–3.4 s | 2.6–3.4 s |
| Lighting presets allowed | NORMAL, HAPPY, SHOCK, REVELATION | all except DARK | NORMAL, MYSTERIOUS, ANXIOUS, DARK, SHOCK, REVELATION | NORMAL, SAD, DREAMLIKE, REVELATION, HAPPY |
| Music presets | playful, curiosity, revelation | curiosity, mystery, wonder, revelation, neutral | tension, mystery, neutral (silence preferred) | sadness, wonder, neutral, revelation |
| Zico reactions | major takes, double take (1), smears (≤ 2) | small + major | micro + **uneasy-still**. No comic takes, no smears. | small, slow blinks, relieved, realization |
| Zico Look | with his line | with his line | **silent** variant (§7.9) | with his line, spoken softly (Zico speed 100–120 WPM) |
| SFX surprise stings | ≤ 2 | ≤ 1 | 0 (use a drop-out to room tone instead) | 0–1 |
| `!` in captions | ≤ 1 | ≤ 1 | **0** | 0 |
| Research card | optional | required if a study is named | **required** (names the study and its limits) | optional |
| Sonic logo | Fable Knock | Fable Knock | **Fable Knock, minor** | Fable Knock or minor |
| Ending light | HAPPY or REVELATION | REVELATION | NORMAL (the world is still there) | REVELATION or DREAMLIKE settling to NORMAL |

**Grave-tone ethics:**
- Never show graphic harm, self-harm methods, gore or real victims.
- Disturbing facts are shown through **consequence and stillness** (empty rooms, an unanswered phone, the uneasy-still face), never spectacle.
- End with what the viewer can *do* or *notice*, not with despair.
---

## 10. Sound Design Bible

### 10.1 Philosophy: restrained, physical, intelligent
MindFable sounds like a **quiet, well-recorded room where something interesting is happening**, not like a TikTok edit.

| Event | Sound response |
|---|---|
| **Visual event** | → **physical SFX** of the right material (paper, wood, fabric, glass, metal, skin) |
| **Emotional event** | → **emotional SFX**: breath, heartbeat, a held tone, a drop-out to room tone |
| **Psychological realization** | → **subtle cue**: the "idea tick" (§10.6). Never a cartoon "ding" or lightbulb. |
| **Transition** | → **controlled air**: a short whoosh or riser that *ends exactly on the cut*, or a J/L sound cut |

- Every SFX must be **real-sounding**. Gate: earshot `p_real ≥ 0.77` on the final mix (canon). Synthesised SFX are allowed only if they pass that gate.
- **Learned density** (§A.4): a dense action reference uses about 0.43 SFX per second with 50 distinct sounds in 82 hits. MindFable is a narrated format, so it runs at about half that rate. Like the reference, it almost never repeats a sample back-to-back.

### 10.2 Categories, levels and rules
Levels are relative to the dialogue reference: narration at −16 LUFS short-term = **0 dB**. "Peak rel." means the SFX true-peak versus the voice's typical peak.

| Category | Examples | Level (rel. to voice) | Band / filtering | Duration | When | When NOT |
|---|---|---|---|---|---|---|
| **Room tone** | Per set: bedroom hum, office HVAC, street air, Mind Room wood creak + soft air | −28 to −24 dB (≈ −44 to −40 LUFS) | HPF 60 Hz, LPF 9 kHz | always on, crossfade 0.3 s at set changes | **Always**: there is never digital silence | — |
| **Ambience bed** | Distant traffic, birds, rain, crowd murmur | −22 to −16 dB | HPF 80 Hz; duck 4 dB under voice | per set | Establishing shots; the start of a scene | Over the Zico Look or the twist line |
| **Footsteps** | Per surface: wood, tile, carpet, street | −20 to −14 dB | HPF 80 Hz | 60–150 ms each | Every visible footfall, on the contact frame ±1 f | Off-screen walking (unless story-relevant) |
| **Cloth / body** | Hoodie rustle, zip, sit, arm swing | −24 to −18 dB | HPF 120 Hz | 100–400 ms | Big gestures, sitting, takes, turning around | Small idle motion, talking gestures |
| **Object interaction** | Paper slide, cup set down, phone tap, card flip, door | −14 to −8 dB | full band (HPF 50 Hz) | material-true | Every story-object touch | Background props |
| **Whoosh** | Short air movement | −18 to −12 dB | HPF 150 Hz, no sub | 0.25–0.6 s, peak 2 f before the cut | Max 1 per 6 s, only on camera moves ≥ 0.3 s or WHIP | Never on plain hard cuts; never two in a row |
| **Impact** | Thud, fall, slam, table hit | −10 to −4 dB (peak rel. ≤ 0 dB) | low end allowed to 40 Hz, plus 2nd/3rd harmonic so phones hear it | tail ≤ 0.8 s | On the contact/squash frame exactly | Under a spoken word (move it into a gap) |
| **UI / click** | Badge pop (soft paper tick), research-card slide, caption keyword tick | −22 to −16 dB | HPF 300 Hz, LPF 8 kHz | 30–120 ms | Badges, research cards, the first keyword per Short | Every caption word (**no per-word pops**) |
| **Tension** | Low drone, sub swell, filtered clock tick, held cello harmonic | −26 to −18 dB | 40–400 Hz drone + 2–4 kHz tick | 2–8 s, fade ≥ 0.5 s | Before the twist, ANXIOUS / MYSTERIOUS beats | Throughout the video (tension needs release) |
| **Surprise** | Short orchestral pizz stab, wood block hit, breath intake | −12 to −8 dB | full | 0.2–0.6 s | A comic take, a SHOCK | More than twice per Short |
| **Realization** | The **idea tick** (§10.6) | −14 to −10 dB | 400 Hz–10 kHz | 0.6–1.2 s | Realization expression + REVELATION | As a generic "new point" sound |
| **Transitions** | J-cut ambience pre-lap 0.2–0.6 s; L-cut tail 0.3–1.0 s; MIND_DIVE "inhale" (filtered air + LPF sweep 8k → 600 Hz) | as in the component category | — | — | **≥ 2 J/L cuts per Short** (lemo rule) | Riser on every transition |
| **Psychological / internal** | Heartbeat (50–80 Hz + harmonics), tinnitus ring (4–6 kHz, ≤ −30 dB, ≤ 1.5 s), muffled world (LPF 600–900 Hz on all non-voice audio), breath in the ear (close, dry) | −20 to −12 dB | — | 0.5–4 s | Anxiety, shock, dissociation, *inside the Mind Room* | As decoration; more than one internal effect at once |

### 10.3 Layering and density
- **Max 3 simultaneous foreground SFX layers.** At most 1 foreground event per 0.5 s.
- **Layer recipe** for an important hit: *transient* (click, crack) + *body* (material thud) + *tail* (room reverb). Never three stacked whooshes.
- **Distinctness:** never use the same sample twice within 4 s. Use variants or round-robin with ±1 semitone and ±1.5 dB randomisation (seeded).
- **Sync:** SFX sit on the visual event frame **±1 f (16.7 ms)**. `cuecheck` enforces it; the aim is 0 ms.

### 10.4 Stereo, reverb, frequency
- **Voice:** centre, mono, dry.
- **SFX pan** follows screen position: `pan = clamp((x_px/1080 − 0.5) × 1.2, −0.6, 0.6)`. A vertical frame is narrow, so most values land within ±0.4.
- **Ambience:** wide stereo, decorrelated (L/R from different noise seeds or offsets).
- **Reverb:** one shared send per set.

  | Space | RT60 | Pre-delay | HF damping | Send |
  |---|---|---|---|---|
  | Small room | 0.3–0.5 s | 10 ms | 6 kHz | −18 to −14 dB |
  | Office / lab | 0.6–0.8 s | — | — | — |
  | Street | none; slap 80–120 ms at −20 dB | — | — | — |
  | **Mind Room** | **1.2–1.8 s** plate, dark (LPF 5 kHz) | — | — | — |

  Voice gets no reverb, except Zico's *inner voice* in the Mind Room: plate 0.8 s at −16 dB send, LPF 7 kHz.
- **Speech clearance:** while voice is active, every SFX and music bus gets a dynamic-EQ dip of −3 dB at 2–4 kHz (Q 1.0).

### 10.5 Designed silence
- Each Short has **1–2 designed near-silences**: room tone only, 0.4–0.9 s, before the twist and/or after the payoff line.
- The first sound after a silence is the most important sound of that section.
- Long-form uses 1 silence per chapter, 0.8–2.0 s.

### 10.6 MindFable sonic signatures (original, owned)
| Signature | Recipe | Use |
|---|---|---|
| **Idea tick** | 1 dry pencil tap on wood (40 ms) + 1 kalimba note (A5, 0.6 s decay) 30 ms later, −12 dB rel. voice, centre | Realization moments only (≤ 2 per Short) |
| **Fable Knock** (sonic logo) | Two soft knuckle knocks on a wooden table, 0.22 s apart (−10 dB) + a kalimba rising **major sixth A4 → F♯5** (second note 0.18 s after the second knock, 1.2 s ring), with a hang drum low A2 swell under it at −22 dB | Last 1.5 s of every video, under or right after the payoff word |
| **Fable Knock, minor** | Same knocks, kalimba **A4 → F5** (minor sixth), no hang swell | Disturbing or sad endings: same identity, honest mood |
| **Mind Room door** | Small wooden door creak, 0.4 s, + the room tone switching to the Mind Room bed | Every MIND_DIVE arrival |

### 10.7 Never (sound)
Meme sounds:
- vine boom, bruh, airhorn, record scratch, sad trombone, "oh no" samples, Windows/iPhone UI clones, cash register, laugh tracks;
- the generic "ding" on every fact;
- whooshes on hard cuts;
- risers longer than 1.5 s or more than 1 per Short.

Mixing faults:
- any SFX louder than the voice under a spoken word;
- SFX on idle motion.

---

## 11. Voice Bible

### 11.1 The MindFable narrator identity
**"The friend who read the study."** A smart, warm person explaining one fascinating thing to *one* listener across a small table. They are interested, not performing.

| Trait | Spec |
|---|---|
| Age impression | Late 20s to early 30s |
| Gender | Male (channel continuity; measured narrator F0 median 116.5 Hz, range 91–180 Hz) |
| Warmth | High. Smiles audibly on curious beats; never sugary. |
| Intelligence | Precise nouns, real numbers, names studies plainly ("In 1951, a psychologist named…"). Never jargon without the plain word right after it. |
| Curiosity | Sounds like they are still a bit amazed by it. Rising interest on the setup, never on every sentence. |
| Emotional restraint | Feelings shown by slowing down and lowering pitch, never by acting them out. No gasps, no whispering for drama, no shouting. |
| Authority | Calm falling cadence at sentence ends (canon "crisp falling cadence on payoffs"). Certainty about facts, honesty about limits ("most people", "in this study"). |
| Intimacy | Close-mic feel, second person ("you") in the hook and the ending only; "we" and "people" in the middle. |
| Articulation | Clear consonants, no clipped endings, natural contractions ("you're", "didn't") |
| Pronunciation | Neutral American English. Names and studies get an `asr` field and a phonetic check. |
| Pauses | Comma 0.12–0.20 s · sentence 0.25–0.40 s · beat change 0.5–0.8 s · max non-designed silence 1.2 s |
| Emphasis | **Exactly one stressed word per sentence.** It is the caption keyword (gold). Stress is shown by +2–3 semitones and +40 ms length, not by volume. |
| Emotional range | Curious (default) → concerned → quietly amazed → tender. Never: hyped, sarcastic, scared, salesy. |

Not like: a generic AI voice (flat prosody, uniform pace), a corporate documentary (cold, slow, grand), a children's educator (sing-song, over-smiling), or a trailer voice (dramatic bass, pauses on every word). **MindFable never clones or imitates any real narrator or YouTuber.** The reference clips in `voice_profile/` are MindFable's own channel voice.

### 11.2 Zico's voice
- Bright, relatable 20–24-year-old; F0 around 139 Hz (94–203 Hz).
- 1.65–2.40 words/s, with reactive pauses.
- Casual, self-aware, slightly anxious or playful.
- Speaks **at most 2 lines per Short**: the interruption at 60–75%, plus optionally one reaction word earlier ("Wait…").
- Never explains the science. He *applies* it to his own life.

### 11.3 Engine (canonical)
- **Primary engine:** Qwen3-TTS CustomVoice.
  - Narrator `speaker="ryan"`, Zico `speaker="aiden"`.
  - Settings, prompts and Apple-silicon notes are in `voice_profile/VOICE_PROFILE.md` (`float32` on `mps`, `language="english"`).
  - This is what stories 997–999 use.
- **Fallback (offline drafts and animatics only):** Kokoro `am_michael` (narrator) / `am_puck` (Zico), the defaults named in the MindFable media-lab skill.
- **Never mix engines within one video.** A switch of the published voice needs the owner's approval.
- **Every line is checked:** transcribe with faster-whisper (lemo `core/tts/asr_check.py`) and regenerate until the transcript matches the script. Word timestamps from this step drive captions and cuts.
- Spell numbers out in the TTS text; write them as digits in captions.

### 11.4 Narration speed ranges
| Mode | Words/min | Words/s | Notes |
|---|---|---|---|
| **Hook** (0–3 s) | 160–175 | 2.65–2.9 | Short sentence, 5–12 words. Ends rising or open. |
| **Normal explanation** | 145–160 | 2.4–2.65 | Channel measured 150 WPM. The narrated references measured 143–146 WPM (§A). |
| **Suspense** | 120–135 | 2.0–2.25 | Pauses 0.35–0.6 s before the key noun |
| **Revelation** | 110–125 on the reveal sentence | 1.85–2.1 | Pre-pause 0.5–0.8 s; then back to normal speed for the next sentence |
| **Emotional ending** | 105–120 | 1.75–2.0 | Last word falls; 0.8–1.2 s of room tone and the Fable Knock after it |
| Zico lines | 100–145 | 1.65–2.4 | Reactive, with natural hesitations |

**Speed control:**
- with Qwen CustomVoice 1.7B, use `instruct` ("slightly slower, thoughtful");
- otherwise time-stretch with `rubberband` or `atempo` within ±8% (never more: artefacts);
- or split sentences and insert pauses.

### 11.5 Voice recording and mixing quality
Applies to TTS output and to any human recording.

| Stage | Spec (range) |
|---|---|
| Sample rate / bit depth | Work at **48 kHz / 24-bit WAV**. TTS at 24 kHz is resampled with soxr (VHQ) at import. Final AAC **48 kHz, 256–320 kbps, stereo**. |
| Channels | Voice **mono**, panned centre. Music, ambience and SFX stereo. |
| Recording headroom (human VO) | Peaks −12 to −6 dBFS raw; never clipping |
| Noise floor | ≤ −60 dBFS (raw human VO), ≤ −70 dBFS (TTS). Reject TTS lines with audible hiss, clicks or metallic artefacts. |
| HPF | Narrator 70–90 Hz (12 dB/oct); Zico 90–110 Hz |
| Corrective EQ | −2 to −4 dB at 200–350 Hz (mud) if boxy; notch harsh resonances ≤ 4 dB |
| Tone EQ | +1.5 to +3 dB presence at 3–5 kHz (broad, Q 0.8); +1 to +2 dB air shelf at 10–12 kHz |
| De-ess | 5.5–8 kHz, 3–6 dB gain reduction on sibilants only |
| Compression | **3:1** ratio, attack 8–15 ms, release 60–120 ms, 3–6 dB GR on loud syllables; optional second stage 2:1 with 1–2 dB GR for density |
| Voice level | Short-term −16 ± 1.5 LUFS while speaking |
| Music vs. voice | Music **12–16 dB below** the voice (RMS) under speech. In gaps the music may come up by 4–8 dB (attack 0.3 s, release 0.6 s). Sidechain duck depth 6–10 dB (lemo: about 10 dB). |
| SFX vs. voice | SFX under speech: peaks ≥ 3 dB below the voice's peaks. Designed impacts and stings go **in gaps**, up to voice level. |
| Room tone vs. voice | −28 to −24 dB |
| Master limiter | True-peak limiter, ceiling **−1.0 dBTP** (−1.5 recommended before AAC), lookahead 5 ms, release 50–100 ms |
| Loudness | **−14 LUFS integrated (±0.5)**, two-pass loudnorm (lemo `mux.sh`); then measure and trim (Tiny Transistor lesson: AAC can shift +0.2 LU) |
| Loudness range | Shorts **LRA 4–8 LU** (narrated references measured 3.1–4.5 LU); long-form 5–10 LU |

**Device checks** (all three before delivery):
- **Phone speaker:**
  - fold to mono;
  - simulate with HPF 250 Hz + LPF 7 kHz;
  - every word must stay intelligible;
  - the bass of impacts and music needs harmonics above 150 Hz;
  - 20–120 Hz energy stays about −3 dB relative to the rest (lemo).
- **Earbuds:**
  - no hard pans beyond ±0.6;
  - no sustained content above 10 kHz louder than −30 dB relative;
  - check sibilance at 60% volume.
- **Desktop / TV speakers:**
  - sub content under 40 Hz is high-passed (HPF 35 Hz master);
  - the music must not get boomy;
  - check the full mix at −20 dB monitor level for balance.

---

## 12. Music Bible

### 12.1 Philosophy
Music in MindFable is a **thinking companion, not a hype track.** It changes state with the story's psychology: it can stop, thin out or tilt toward a mood. It never fights the voice.

- **Instrument palette, "Wood, Breath & Felt":**
  - kalimba (FreePats / synth), hang drum (FreePats);
  - clarinet and bassoon (VSCO 2 CE), pizzicato double bass and cellos (VSCO 2 CE);
  - harp (VCSL), glass harp (FreePats);
  - felt-touch piano (Salamander at velocity ≤ 0.45, credit required);
  - soft frame drum / brushed percussion (FreePats world percussion);
  - warm numpy-synthesised pads and drones.
- Written as **original scores** with lemo `core/audio/sampler.py` and `pluck.py`, from the cue map. No stock "corporate ukulele", no lo-fi beat packs, no generic "piano and strings" (lemo rule).
- **The MindFable motif:** the rising sixth (A → F♯) of the Fable Knock may appear inside any cue, once, at the realization.

### 12.2 When music starts, stops, and when silence wins
- **Starts:** at the end of the hook line (1.0–3.0 s), *not* on frame 0. Frame 0 belongs to the anomaly's sound. Exception: a held single note may sit under frame 0 at −30 dB relative.
- **Stops:**
  - into the designed silence before the twist (hard stop on a downbeat with a 0.6–1.2 s reverb tail);
  - or under the Zico Look.
- **Returns:** on the payoff, in the REVELATION or resolved state, and ends with or under the Fable Knock.
- **Silence is preferable:**
  - in disturbing facts (the uneasy-still reaction);
  - in the 0.4–0.9 s before a twist;
  - when Zico speaks his key line (music −20 dB or out).
- **Music and SFX:**
  - impacts and stings land on beats where possible (cue map; `cuecheck` ≤ 1 f);
  - music ducks 3 dB for 0.3 s around important foley;
  - tension drones *replace* music; they are never stacked with a full cue.

### 12.3 Presets
| Preset | BPM | Key / mode | Instruments | Density | Level under VO | Typical sections |
|---|---|---|---|---|---|---|
| **curiosity** (default) | 92–108 | D or A major / Lydian (raised 4th) | Pizz bass + kalimba ostinato (8ths), light frame drum, clarinet answer phrases | 2–3 layers | −14 dB | Setup, mechanism |
| **tension** | 70–84 (felt half-time) | D minor / Phrygian | Low bassoon or cello drone, ticking muted kalimba (16ths, sparse), heartbeat-like frame drum | 1–2 layers, rising slowly | −16 dB | Before the twist; ANXIOUS |
| **mystery** | 60–72, free | E Dorian, open fifths | Glass harp pads, harp harmonics, distant hang, reversed swells ≤ 1.5 s | 1–2 layers, lots of space | −16 dB | Mind Room, MYSTERIOUS |
| **sadness** | 60–70 | B minor / F♯ minor | Solo felt piano (sparse, low velocity), sustained cello, one clarinet line | 1–2 layers | −15 dB | SAD, emotional endings |
| **wonder** | 84–96 | G major / Lydian | Harp arpeggios, kalimba sparkle, warm pad, glockenspiel accents (≤ 3 notes) | 2–3 layers | −14 dB | REVELATION aftermath, scale reveals |
| **revelation** | Locks to the tempo of the preceding cue, or 90 | Relative major of the preceding cue | Builds from 1 layer to 3 over 1–2 bars, then **stops** on the reveal word or blooms on it; motif rising sixth | swell → stop/bloom | −12 dB in the gap, −16 under the line | The turn |
| **playful** | 108–124 | C or F major | Pizz strings, bassoon staccato, kalimba, woodblock, light brushes | 3 layers, short notes | −15 dB | Funny experiments, comic takes |
| **neutral** | 90–100 | C major / A minor ambiguous | Soft pad + single kalimba line | 1–2 layers | −16 dB | Bridges, long-form explanation |

**Rules:**
- **One preset per section.** Change presets only at section boundaries, on a downbeat, with a ≤ 1-bar crossfade.
- In a Short, at most 3 music presets.
- Low end: no pad notes below MIDI 48; bass gets its 2nd and 3rd harmonics (phone audibility); 20–120 Hz about −3 dB relative to the rest (lemo).

---

## 13. Caption Bible

### 13.1 Typography (OFL, self-hosted in `engine/fonts/`)
The system font must never be used in renders: SF Pro is not licensed for this, and its output differs across machines.

| Role | Font | Weight | Notes |
|---|---|---|---|
| Narration captions | **Nunito** | 900 (Black) | Rounded terminals echo Zico's shapes. Tabular digits for numbers. |
| Hook text (frame 0), badges | Nunito | 800 | |
| Title / chapter cards, end card | **Fraunces** (soft serif) | 700, `SOFT 100`, `WONK 0` | The "fable" voice of the brand: storybook, not tech |
| Research-card citation | Nunito | 700 italic | |

### 13.2 Narration caption style
| Property | Value |
|---|---|
| Size | **60 px** (canon 58–62), line height 1.08 |
| Fill | `#FFFFFF`; keyword fill `#FFC400` |
| Stroke | `#151820`, **9 px** outside stroke (`paint-order: stroke`), round joins |
| Shadow | 0 4 px 12 px `rgba(16,20,28,0.45)` |
| Placement | Centre x = 540; block centred in the **caption band y 1340–1480** (core 1380–1460) |
| Width | Max 860 px (x 110–970); never into the right rail |
| Lines | **Max 2** |
| Words | **2–3 words per line, max 5 per caption** (canon 2–3 per phrase) |
| Word gap | ≥ 28–30 px (canon). Never fuse words. |
| Case | Sentence case. **One** keyword per caption may be ALL CAPS when emotionally loaded (canon). |
| Punctuation | Drop trailing commas and periods. Keep `?` always, `!` max once per Short, ellipsis `…` only for a designed pause. |
| Numbers | Digits ("95%", "1951", "3 seconds") |

### 13.3 Animation
- **Word onset:** each word appears at its spoken onset (from ASR timestamps) −0.05 s.
- **Pop:** scale 0.86 → 1.06 → 1.00 over **0.14 s (8 f)**, `easeOutBack(1.4)`; opacity 0 → 1 over 0.06 s.
- **Keyword:** pop peak 1.10, colour already gold at appearance, plus one soft UI tick for the first keyword of the Short only.
- **Exit:** the whole caption fades out over 0.08 s at the phrase end, or cuts with the shot if the phrase ends on a cut.
- **Never:** typewriter effects (except long-form research quotes), bouncing loops, rotation, shake, karaoke colour sweeps, emoji, per-word SFX.

### 13.4 Hook text (frame 0)
- 3–7 words, Nunito 800, **72–84 px**, white with a 10 px `#151820` stroke, 1–2 lines in the hook band (y 200–520).
- **Fully visible at t = 0.000**: no reveal animation; a subtle 1.00 → 1.02 scale drift over 3 s.
- Leaves at 2.6–3.2 s with a 0.12 s fade as the first caption phrase begins.
- Narration captions do **not** duplicate the hook text while it is on screen.

### 13.5 Badges and research cards (canon, specified)
- **Top pill badge:** y 220–300, height 76 px, radius 38, plate `#151820` at 88%, text Nunito 800 40 px white with one gold word, 3–4 plain words (no jargon).
  - Enter: slide down 24 px + fade over 0.18 s (`easeOutCubic`) with a soft paper tick.
  - Hold ≤ 2.5 s.
- **Research card:** parchment `#FBF6EC` card in-world (a paper object, lit by the scene), ink outline 4 px, radius 28 px.
  - Shows "Author, Year · Institution" plus ≤ 6 words of finding.
  - Hold ≤ 2.0 s, always inside a moving camera.

### 13.6 Timing and reading rules
- A caption stays up for **at least** the speech duration + 0.3 s and at least **0.6 s** for single words.
- On-screen text that isn't narrated (inserts, signs, badges) must be held for **(letters ÷ 15 + 1.5) s** after its animation ends (lemo readcheck). Otherwise cut the words.
- **Captions never cover:**
  - Zico's eyes or mouth;
  - the story object during its key action;
  - the hoodie in frame 0.

  If a shot would put a face in the caption band, **move the camera target** (§2.4), never the captions. The fixed band is part of the brand.
- During the Zico Look and the 0.4–0.9 s designed silence, captions are off (no words are spoken).
- Export `.srt` from the same caption data (lemo `srt.py`).

---

## 14. Editing Bible

### 14.1 Shot length
| Format | Average shot length | Hard min | Hard max | Notes |
|---|---|---|---|---|
| Short (funny / playful) | 1.8–2.4 s | 0.6 s (flash inserts 0.25–0.4 s, max 2) | 4.0 s | |
| Short (standard) | 2.2–2.8 s (canon 2.1–2.6) | 0.6 s | 4.5 s | |
| Short (emotional / disturbing) | 2.6–3.4 s | 0.8 s | 5.5 s (max 2 shots above 4.5 s) | Final-test revision, App. B |
| Long-form | 3.5–6.0 s | 0.8 s | 15 s (a Mind Room "oner" may run 30 s if the camera and action keep changing) | |

### 14.2 When to cut, when to hold
**Cut:**
- on narration clause boundaries ±2 f;
- **on action**, at 60–70% through a movement;
- when the visual information has been read;
- to show a reaction.

**Hold:**
- through a reaction's hold phase;
- through the Zico Look;
- through a designed silence;
- through any shot where the *change* is the content (a light change, a slow transformation).

**Reaction rule:** after every revelation or surprising fact, cut to (or push into) a Zico reaction within **0.2–0.4 s**, and hold it **0.6–1.2 s**.

### 14.3 Transition grammar (complete list)
| Transition | How | Quota (Short) |
|---|---|---|
| **Hard cut** | Default; ≥ 75% of all transitions | — |
| **Match cut** | Shape, colour, position or motion matches across the cut (Zico's round head → a clock face; the gold drawstring → the Gold Thread). Matched element within 40 px across the cut. | ≥ 1 |
| **J/L sound cut** | The next scene's sound arrives 0.2–0.6 s early, or the last scene's sound runs 0.3–1.0 s over | ≥ 2 |
| **Snap zoom** | `PUSH_SNAP` (§7.4), then a cut or hold | ≤ 2 |
| **Whip** | `WHIP` pan within the same set; the cut is hidden at peak blur | ≤ 1 |
| **MIND_DIVE** | Signature: camera into Zico's head → Mind Room | ≤ 1 |
| **LIGHTS-DOWN** | Signature: the key dies, a practical holds, the next scene is lit by its own practical (§6.7) | ≤ 1 (at the twist) |
| **Visual-match light** | The bright practical in shot A becomes the bright practical in shot B, same screen position | optional |
| Fade to black | **Long-form chapter ends only** (0.5 s out, 0.3 s black with room tone, 0.5 s in) | 0 in Shorts |

**Banned:** dissolves/crossfades in Shorts, 3D cube/page spins, glitch, zoom-blur presets, star or clock wipes, light-leak overlays, flash-to-white on every cut (only SHOCK may flash).

### 14.4 Rules against repetitive editing
1. No two consecutive shots of the same size unless the camera moves ≥ 30% of the distance or the subject changes.
2. No two consecutive identical transitions, except hard cuts.
3. Alternate Zico's side of frame (left third ↔ right third) across consecutive single shots, unless it is a match cut or a continuous action.
4. Every 8–10 s at least one of the following changes: set, lighting preset, or shot-size class (close / medium / wide).
5. Each Short uses ≥ 4 shot IDs and ≥ 3 movement IDs (§7.8).
6. No camera move is repeated in the same direction twice in a row (push, push → push, *pull*).
7. Across uploads, never reuse the same hook type (§9.4) or the same opening set twice in a row.

---

## 15. Three.js Architecture

### 15.1 Principles
1. **Data, not code, per video.** A new video is a `scene.json` plus voice and audio files. The engine is shared and versioned; a story never forks engine code. If a video needs a capability, add it to the engine.
2. **The picture is a pure function of time.** Use lemo's page contract:
   - `window.DUR`;
   - `window.render(t)`: deterministic, any frame in any order;
   - `window.READY`;
   - `window.EV` (events for the mixer);
   - `window.TEXTS(t)` (for readcheck).
3. **One timeline** (§17) drives the picture, captions, SFX, music and checks.
4. **Reuse the toolkit, don't duplicate it:**
   - lemo `core/render/*` for stills, video, events, readcheck, sheets, mux and srt;
   - lemo `core/three/post.js` for physical DOF, GTAO and bloom;
   - lemo `core/audio/*` for sampler, pluck and sfx;
   - lemo `core/tts/asr_check.py` for voice checks;
   - `characters/zico_rig.js` for Zico;
   - `earshot` for audio realism QA;
   - `rea-video` for benchmark breakdowns (§A).

### 15.2 Folder layout
```
mind_fable/
├── MINDFABLE_MASTER_STYLE_GUIDE.md      ← this file (canon)
├── MINDFABLE_REFERENCE_CARD.md          ← compact system prompt
├── STYLE_GUIDE.md                       ← measured channel notes (subordinate to this file)
├── characters/                          ← zico_rig.js (shared rig), design sheet, previews
├── voice_profile/                       ← VOICE_PROFILE.md, generate_mindfable_voice.py, ref WAVs
├── engine/                              ← shared, versioned (semver in engine/VERSION)
│   ├── core/        clock.js · ease.js · spline.js (hermite/catmull) · rng.js (mulberry/hash) · units.js
│   ├── scene/       MindFableScene.js · MindFableShot.js · director.js (t → active shot, blends)
│   ├── camera/      shots.js (§7.3 table) · moves.js (§7.4) · rig.js (eval order §7.7) · shake.js
│   ├── light/       presets.js (§6.3) · rig.js (7 slots) · transitions.js (§6.7) · calib.js
│   ├── actors/      zicoCard.js (wraps zico_rig.js → CanvasTexture, LOD by screen height) ·
│   │                cardMaterial.js (§6.6) · extras.js · expressions.js (§3.7) · lipsync.js
│   ├── sets/        void.js · mind_room.js · bedroom_night.js · street_day.js · … + <id>.json (palette, marks, anchors, lightCalib)
│   ├── fx/          thread.js (Gold Thread) · particles.js · glow.js · shaft.js
│   ├── ui/          captions.js · hook.js · badge.js · researchCard.js · titleCard.js
│   ├── post/        post.js (wraps lemo core/three/post.js + grade/vignette)
│   ├── audio/       mix.py · sfx_rules.py · music_presets.py · cues.py (reads timeline.json)
│   ├── fonts/       Nunito (OFL) · Fraunces (OFL)
│   ├── presets/     palette.json · lighting.json · camera_shots.json · moves.json  ← generated from this guide
│   └── tools/       lightcheck.mjs · palettecheck.py · validate_scene.mjs · cuecheck.py · captioncheck.mjs
└── stories/<rev>_<dd-mmm-yy>_<slug>/
    ├── <slug>.md         story + beat sheet          ├── TREATMENT.md   (lemo DIRECTOR §4)
    ├── lines.json        script lines (voice)        ├── scene.json     (MindFableScene)
    ├── voice/  audio/  qa/  out/                     ├── index.html     (≤ 15 lines: loads engine + scene.json)
    ├── CREDITS.md  publish_guide.md  Cover.jpg
```

**Status note:** `engine/` is the **target architecture**. The first story built under this guide creates it by extracting proven code from stories 997–999 and the Tiny Transistor three.js build. Until then, a story may be a single `film.js`, but it **must** already use the §16 schema and §17 timeline, so its data migrates unchanged.

### 15.3 Module contracts
| Module | Responsibility | Key API |
|---|---|---|
| `MindFableScene` | Owns the renderer, the composer, the sets in use, the cast, the timeline; implements the page contract | `new MindFableScene(sceneJson)`, `.load()`, `.render(T)`, `.events()`, `.texts(T)` |
| `MindFableShot` | One shot: resolves presets into concrete numbers, evaluates the camera, lights, actors, fx and captions at shot time `t` | `.resolve(scene)`, `.apply(t)`, `.duration`, `.validate()` |
| `director` | Maps absolute `T` to the active shot (and the outgoing shot during transitions), handles J/L and transition effects | `shotAt(T)`, `transitionState(T)` |
| `camera/rig` | §7.7 evaluation order; near/far/focus per frame | `evalCamera(spec, t) → {pos, target, fov, roll, focus, aper}` |
| `light/rig` | 7 slots; preset blend; calibrated values per set | `applyPreset(id, overrides, w)`, `blend(a, b, u)` |
| `actors/zicoCard` | Draws `drawZico` into a canvas sized to on-screen height (LOD steps 256/512/1024/2048 px tall); redraws **only when the drawing parameters change** (12 fps max) | `setPose(params)`, `update(t, camera)` |
| `ui/captions` | DOM or canvas overlay in screen space (never in 3D); reads word timings | `show(T)` |
| `post/post` | lemo `makePost(renderer, scene, camera, 1080, 1920, {ssaa:1, ao:false})` + grade | `setPreset(p)`, `render()` |
| `audio/mix.py` | Builds room tone, ambience, SFX, music and voice from `timeline.json`; ducking; writes stems | CLI: `mix.py timeline.json out/` |

### 15.4 Character card implementation (Zico in three.js)
- **Geometry:** `PlaneGeometry(cardW, cardH)`, pivot at the feet. `cardH = 1.1 H` to fit the hair and squash headroom.
- **Canvas size:** `ceil(onScreenHeightPx × 1.25)`, rounded up to the next LOD step (256 / 512 / 1024 / 2048). Redraw at a new LOD only when the step changes (hysteresis 15%).
- **Line width:** passed to the rig from §3.6 (`clamp(0.018·H_px, 3, 14)` in canvas pixels scaled by the LOD ratio).
- **Material:** `cardMaterial` (§6.6), `alphaTest 0.5`, `alphaToCoverage: true`. A custom depth material uses the same alpha map, so the cast shadow is Zico's silhouette.
- **Facing:** the card is billboarded around the Y axis toward the camera *only* within ±20° (§7.2). The front/back turn is a `scale.x` flip.
- **Contact shadow:** a separate blurred ellipse mesh (§4.6).

### 15.5 Lessons already paid for (do not relearn)
- **Determinism:**
  - no `Math.random()`, no `Date.now()`; seed everything (`mulberry32`, `hash`);
  - no state carried between frames.
- **Additive Points and glow sprites:** hide them in the DOF depth pass (artefact halos otherwise). Glows behind fog need `depthTest:false` + `renderOrder`.
- **Inverse-square point lights:** intensities are in candela with `decay 2`. A lamp 0.3 m from a card burns it out. Keep practicals ≥ 0.6 m from faces or use the §6.6 cap.
- **Billboards lit only from behind go black:** the `front` slot is mandatory.
- **ACES shifts brand colours:** NeutralToneMapping only.
- **Grain in the page** makes the H.264 file 2× larger: add grain in ffmpeg at mux time. If grain must be in the page, use ≥ 2 px grain at ≤ 0.018 and `-tune grain`.
- **The first caption and the anomaly need pre-roll** (draw state at t < 0) so frame 0 is complete (Tiny Transistor blank-frame lesson).
- **Caption words joined without spaces:** always `join(' ')` and keep a ≥ 28 px gap.
- **Canvas redraw every frame is slow:** redraw on parameter change only.
- **Headless Chrome on the GPU:**
  - `--use-angle=metal --enable-gpu --ignore-gpu-blocklist`;
  - serve over HTTP (ES modules);
  - `process.exit(0)` after render (keep-alive servers).
- **zsh:** write `${VAR}`, never `$VAR:l` (zsh treats `:l` as a modifier).

---

## 16. Shot Schema (MindFableScene / MindFableShot)
One structure serves Shorts and long-form. Long-form adds `chapters`. Every unspecified field falls back to a preset, and the resolved numbers are written to `out/resolved_scene.json`. That file is what "1:1 reproducible" means.

### 16.1 TypeScript definitions
```ts
type Vec3 = [number, number, number];
type ToneMode = 'playful' | 'curious' | 'grave' | 'tender';
type LightPresetId = 'NORMAL'|'HAPPY'|'MYSTERIOUS'|'ANXIOUS'|'SAD'|'SHOCK'|'REVELATION'|'DREAMLIKE'|'DARK';
type MusicPresetId = 'curiosity'|'tension'|'mystery'|'sadness'|'wonder'|'revelation'|'playful'|'neutral';
type ExpressionId = 'neutral-curious'|'happy'|'excited'|'curious'|'thinking'|'surprised'|'confused'|'sad'|'anxious'|'frustrated'|'relieved'|'realization'|'uneasy-still';
type TransitionId = 'cut'|'match'|'snap'|'whip'|'mind_dive'|'lights_down'|'light_match'|'fade_black';

interface MindFableScene {
  schema: 'mindfable.scene/1';
  meta: { slug: string; title: string; channel: '@mindFable079'; tone: ToneMode; hookType: string; // §9.4 H1–H14
          sources: { claim: string; citation: string; url?: string }[] };          // FACTS: every claim sourced
  format: { kind: 'short' | 'long'; width: 1080 | 1920; height: 1920 | 1080; fps: 60; duration: number };
  engine: string;                       // engine semver, e.g. "1.0.0"
  sets: string[];                       // ids from engine/sets
  cast: { id: string; kind: 'zico' | 'extra'; look?: string; voice?: 'narrator' | 'zico' | string }[];
  lines: VoiceLine[];                   // all spoken lines, with ASR word timings after the voice step
  music: MusicCue[];
  chapters?: { id: string; title: string; t0: number }[];   // long-form only
  shots: MindFableShot[];               // in order; times are derived (sum of durations + transition overlaps)
}

interface MindFableShot {
  id: string;                           // "s01"
  purpose: string;                      // one sentence: WHY this shot exists (required)
  dur: number;                          // seconds (snapped to word boundaries in §17)
  set: string;                          // set id
  light: { preset: LightPresetId; overrides?: Record<string, unknown>; transition?: { to: LightPresetId; t: number; dur: number; curve?: string } };
  camera: CameraSpec;                   // §7.7, fully numeric after resolve
  actors: ActorTrack[];
  props?: PropTrack[];
  fx?: FxTrack[];                       // gold_thread, particles, glow, shaft
  dialogue?: { line: string; t: number }[];   // line ids placed at shot time t
  captions?: 'auto' | CaptionOverride[];       // auto = from line word timings (§13)
  ui?: UiItem[];                        // hook text, badge, research card, title card
  sfx?: SfxEvent[];
  music?: { state: 'start' | 'continue' | 'duck' | 'stop' | 'swell'; preset?: MusicPresetId; t?: number };
  transitionIn?: { type: TransitionId; dur?: number; matchElement?: string };
  transitionOut?: { type: TransitionId; dur?: number; jcut?: number; lcut?: number };
}

interface ActorTrack {
  id: string;                           // cast id
  mark: string | Vec3;                  // set mark name or world position (feet)
  facing: 'front' | 'three_quarter_l' | 'three_quarter_r' | 'profile_l' | 'profile_r' | 'back';
  scale?: number;                       // 1.0 = 1 H
  keys: { t: number; pose?: Partial<RigParams>; expr?: ExpressionId; pos?: Vec3; ease?: string }[];
  actions?: { t: number; type: 'walk'|'run'|'turn'|'take'|'double_take'|'point'|'explain'|'pickup'|'sit'|'stand'|'fall'|'look_lens'|'idle';
              params?: Record<string, unknown>; dur?: number }[];
  lipsync?: string;                     // line id (Zico's own lines only)
  blinkSeed?: number;
}
interface RigParams { armL: { dx: number; dy: number }; armR: { dx: number; dy: number }; headTilt: number; lookX: number; lookY: number;
                      bob: number; mouthOpen: number; blink: number; badge: '!' | '?' | null; backpack: boolean; sx: number; sy: number }
interface PropTrack { id: string; kind: string; story: boolean /* ink outline if true */; pos: Vec3; keys?: { t: number; pos?: Vec3; rot?: Vec3; state?: string }[] }
interface FxTrack { type: 'gold_thread'|'particles'|'glow'|'shaft'; params: Record<string, unknown>; t0: number; t1: number }
interface VoiceLine { id: string; speaker: 'narrator' | 'zico'; text: string; tts: string; mode: 'hook'|'normal'|'suspense'|'revelation'|'ending'|'zico';
                      keyword?: string; asr?: string; words?: { w: string; t0: number; t1: number }[]; file?: string }
interface CaptionOverride { line: string; split?: string[]; keyword?: string; hide?: [number, number] }
interface UiItem { type: 'hook'|'badge'|'research_card'|'title_card'; text: string; gold?: string; t0: number; t1: number }
interface SfxEvent { t: number; clip: string; cat: string; gain: number; pan?: number | 'auto'; on?: string /* visual event id for cuecheck */ }
interface MusicCue { id: string; preset: MusicPresetId; t0: number; t1: number; bpm: number; key: string; downbeats?: number[] }
```

### 16.2 Minimal valid example (two shots of a Short)
```json
{
  "schema": "mindfable.scene/1",
  "meta": { "slug": "smoke_room", "title": "Why Nobody Moved", "channel": "@mindFable079", "tone": "grave", "hookType": "H3",
            "sources": [{ "claim": "Alone, 75% reported the smoke; with two passive strangers, 10% did.", "citation": "Latané & Darley (1968), J. Personality and Social Psychology 10(3)" }] },
  "format": { "kind": "short", "width": 1080, "height": 1920, "fps": 60, "duration": 31.5 },
  "engine": "1.0.0",
  "sets": ["office", "mind_room"],
  "cast": [{ "id": "zico", "kind": "zico" }, { "id": "x1", "kind": "extra", "look": "steel_suit" }, { "id": "x2", "kind": "extra", "look": "sage_cardigan" }],
  "lines": [{ "id": "L1", "speaker": "narrator", "text": "The room is filling with smoke. Nobody moves.", "tts": "The room is filling with smoke. Nobody moves.", "mode": "hook", "keyword": "Nobody" }],
  "music": [],
  "shots": [
    {
      "id": "s01", "purpose": "Frame-0 anomaly: smoke pouring in while three people calmly fill in forms.",
      "dur": 2.4, "set": "office",
      "light": { "preset": "ANXIOUS" },
      "camera": { "projection": "perspective", "preset": "MWS", "move": "PUSH_SLOW", "anchor": "zico", "anchorSpace": true,
                  "keys": [ { "t": 0, "pos": [0, 0.80, 4.47], "target": [0, 0.48, 0], "fov": 30, "focus": "anchor", "aper": 54 },
                            { "t": 2.4, "pos": [0, 0.78, 3.95], "target": [0, 0.50, 0], "fov": 30, "focus": "anchor", "aper": 52 } ],
                  "curve": "hermite", "timing": "easeInOutCubic", "shake": { "type": "breath", "amp": 0.07, "freq": [0.21, 0.33], "seed": 7 } },
      "actors": [
        { "id": "zico", "mark": "desk_c", "facing": "three_quarter_r", "keys": [{ "t": 0, "expr": "anxious" }, { "t": 1.1, "expr": "uneasy-still" }],
          "actions": [{ "t": 0.0, "type": "idle" }, { "t": 0.9, "type": "take", "params": { "size": "small", "toward": "vent" } }] },
        { "id": "x1", "mark": "desk_l", "facing": "front", "keys": [{ "t": 0, "expr": "neutral-curious" }] },
        { "id": "x2", "mark": "desk_r", "facing": "front", "keys": [{ "t": 0, "expr": "neutral-curious" }] }
      ],
      "props": [{ "id": "vent", "kind": "wall_vent", "story": true, "pos": [0.9, 1.6, -1.4] }],
      "fx": [{ "type": "particles", "params": { "kind": "smoke", "count": 900, "rate": 1.0, "color": "#9AA3B5" }, "t0": -0.5, "t1": 2.4 }],
      "dialogue": [{ "line": "L1", "t": 0.12 }],
      "captions": "auto",
      "ui": [{ "type": "hook", "text": "Why didn't anyone leave?", "gold": "anyone", "t0": 0, "t1": 2.9 }],
      "sfx": [{ "t": 0.0, "clip": "vent_hiss", "cat": "ambience", "gain": -16, "pan": "auto" },
              { "t": 0.9, "clip": "cloth_shift", "cat": "cloth", "gain": -20, "on": "zico.take" }],
      "transitionOut": { "type": "cut" }
    },
    {
      "id": "s02", "purpose": "Reaction: Zico looks to the others for a cue; they stay calm. That is the effect.",
      "dur": 2.2, "set": "office",
      "light": { "preset": "ANXIOUS" },
      "camera": { "projection": "perspective", "preset": "OTS", "move": "HOLD_BREATH", "anchor": "x1", "anchorSpace": true,
                  "keys": [ { "t": 0, "pos": [0.32, 0.86, 2.43], "target": [0, 0.62, 0], "fov": 32, "focus": "anchor", "aper": 38 },
                            { "t": 2.2, "pos": [0.32, 0.86, 2.36], "target": [0, 0.62, 0], "fov": 32, "focus": "anchor", "aper": 38 } ],
                  "curve": "linear", "timing": "easeInOutSine", "shake": { "type": "tremble", "amp": 0.14, "freq": [7.5], "seed": 8 } },
      "actors": [ { "id": "zico", "mark": "desk_c", "facing": "back", "keys": [{ "t": 0, "expr": "anxious" }] },
                  { "id": "x1", "mark": "desk_l", "facing": "front", "keys": [{ "t": 0, "expr": "neutral-curious" }] } ],
      "captions": "auto",
      "sfx": [{ "t": 0.4, "clip": "pen_scratch", "cat": "object", "gain": -18, "pan": -0.2 }],
      "transitionIn": { "type": "cut" }, "transitionOut": { "type": "cut" }
    }
  ]
}
```

### 16.3 Validation (`engine/tools/validate_scene.mjs`, run before any render)
Each check fails the build:
- schema shape;
- every shot has `purpose`;
- camera FOV within 20–50°;
- card-angle limit;
- quotas (§7.8, §14.3, §14.4);
- caption band clear of faces (projected face box vs. y 1340–1480);
- frame-0 rules (§9.1);
- palette tokens only;
- tone-mode ranges (§9.5);
- `meta.sources` non-empty for every factual claim.

---

## 17. Timeline System

### 17.1 Production order (adapted from lemo DIRECTOR.md and the existing MindFable pipeline)
1. **Story** `<slug>.md`: the effect, the study (source and its limits), the hook type, the tone, the turn and the payoff line.
2. **`TREATMENT.md`** (lemo §4):
   - 3 candidate structures and the choice;
   - logline;
   - a benchmark (learn / don't learn);
   - shot list with *why*;
   - beat sheet;
   - cue map;
   - sound table;
   - caption plan.
3. **`lines.json`, then TTS, then ASR check:** word timings for every line (§11.3).
4. **`scene.json`:**
   - shot durations snap to word boundaries (a cut lands within ±2 f of a clause end);
   - the music cue map places downbeats on the key events.
5. **Compile:** `engine/scene/compile` resolves every preset into numbers, writes `out/resolved_scene.json` plus **`timeline.json`** (absolute times for shots, events, captions, SFX and music), and exports `events.json` via lemo `events.mjs`.
6. **Stills QA:**
   - lemo `still.mjs` contact sheet every 1 s;
   - 0.2 s strips on every key action;
   - frame 0 at full size;
   - `lightcheck`, `palettecheck`, `captioncheck`.
7. **Render:** lemo `video.mjs --size 1080x1920 --fps 60` (workers 2–3).
8. **Audio:** `engine/audio/mix.py timeline.json` builds the stems (voice, music, SFX, ambience, room tone), then mux with lemo `mux.sh … 60 [grain]` (two-pass −14 LUFS).
9. **Final QA (§21):**
   - earshot `p_real ≥ 0.77`;
   - ebur128;
   - `blackdetect`;
   - whisper on the final mix;
   - one full-speed viewing with sound, on a phone.
10. **Package:**
    - `<Title>.mp4`, `.srt`, `Cover.jpg`, `CREDITS.md`, `publish_guide.md`;
    - symlinks in the story folder to `output_video/mind_fable/<story>/`.

### 17.2 `timeline.json` (single source of truth for picture *and* sound)
```json
{
  "fps": 60, "duration": 31.5,
  "shots":   [{ "id": "s01", "T0": 0.0, "T1": 2.4 }, { "id": "s02", "T0": 2.4, "T1": 4.6 }],
  "events":  { "zico.take": 0.9, "vent.on": 0.0, "twist": 19.85, "zico.look": 21.2, "payoff": 28.4 },
  "captions":[{ "T0": 0.12, "T1": 2.35, "words": [{ "w": "The", "t": 0.12 }, { "w": "Nobody", "t": 1.82, "key": true }] }],
  "sfx":     [{ "T": 0.0, "clip": "vent_hiss", "gain": -16, "pan": 0.35 }],
  "music":   [{ "id": "m1", "preset": "tension", "T0": 3.0, "T1": 19.4, "bpm": 76, "downbeats": [3.0, 6.16, 9.32] }],
  "silences":[[19.4, 20.1]],
  "lights":  [{ "T": 0.0, "preset": "ANXIOUS" }, { "T": 19.85, "preset": "SHOCK" }, { "T": 21.0, "preset": "REVELATION" }]
}
```
- `cuecheck.py`: every SFX tagged `on` lands within ±1 f of its event, and every music hit within ±1 f of its downbeat.
- `readcheck.mjs` (lemo): every on-screen text is readable for long enough.

---

## 18. Performance Rules
Render budget target: **≤ 120 ms per frame** on Apple M4 (Metal ANGLE), so a 33 s Short (1,980 frames) renders in about 4 minutes per worker.

| Resource | Shorts limit | Long-form limit | Notes |
|---|---|---|---|
| Draw calls per frame | ≤ 150 | ≤ 250 | Merge static set cards (`BufferGeometryUtils.mergeGeometries`) per material |
| Triangles | ≤ 300 k | ≤ 500 k | Cards are 2 triangles. Rounded boxes ≤ 2 k each. |
| Textures | ≤ 2048² each, ≤ 24 textures live | ≤ 40 live | Set art on atlases; the Zico card canvas uses the §15.4 LOD; no 4K textures |
| CanvasTexture redraws | ≤ 12 per second per canvas, only on change | same | Faces, screens and signs |
| Materials | `MeshStandardMaterial`, `MeshLambertMaterial`, `cardMaterial`, `ShaderMaterial` for fx | same | **No** `MeshPhysicalMaterial`, transmission, refraction, clearcoat or SSR |
| Lights | 1 shadowed directional + hemi + fill + rim + front + ≤ 4 point practicals (no shadows) + idea light | same | No point-light shadows, no spot shadows, no RectAreaLight |
| Shadows | 1 map, 2048², PCF soft; static sets may freeze the shadow (`autoUpdate=false`) between actor moves | same | |
| Post | DOF (lemo) + bloom + grade/vignette + output. GTAO only in interiors at half resolution. | same | No SSAO + GTAO together; no SMAA on top of MSAA |
| Particles | ≤ 3,000 points total, one `Points` per system | ≤ 6,000 | Additive points hidden in the depth pass |
| Fog | linear or exp2 only | same | No volumetrics |
| Memory | Dispose geometry, materials and textures of sets that are no longer used, at shot boundaries | **mandatory** | Prevents slowdowns in 10–30 min renders |
| Workers | 2–3 Chrome workers on M4 | 3–4 with chunked ranges | Each worker renders an independent frame range (determinism makes this safe) |
| Assets | Reusable: sets, props and expressions live in `engine/` and are versioned | | A story-local asset that is reused twice moves into the engine |

**Fragility rules:**
- Pin three.js r170 (the version in lemo `node_modules`).
- Bump `engine/VERSION` on any change.
- Old stories record the engine version they rendered with.
- A visual-regression still set (12 frames of a fixed test scene) must match within ΔE < 2 after any engine change.

---

## 19. Long-form Scaling
The identity never changes: Zico, palette, light presets, camera vocabulary, captions, sonic logo, Mind Room. Only **structure, pacing and density** scale.

| Length | Structure | Hooks | Sets | Zico Look / Mind Room | ASL | Music | Narration |
|---|---|---|---|---|---|---|---|
| **60 s** (Short or feed) | Hook → setup → mechanism → turn → **second mini-turn** → echo | Frame 0 + a re-hook at about 30 s (a new question) | 2–3 | 1 Look, 1 MIND_DIVE | 2.4–3.0 s | ≤ 3 presets | 150 WPM |
| **3 min** | 3 acts: case → mechanism → you; one "chapter beat" title card (Fraunces) | Opening hook + 2 re-hooks (each act opens with an anomaly) | 3–4 | 2 Looks, 2 dives | 3.0–4.0 s | 3–4 cues, one silence per act | 145–155 |
| **5 min** (16:9 primary + 9:16 cut-downs) | Cold open (Short-style, ≤ 30 s) → title → 3 chapters → synthesis → echo | Each chapter opens with a hook type from §9.4 | 4–6 (≥ 70% from the library) | 1 Look per chapter; Mind Room as the "home base" | 3.5–5.0 s | per chapter; Fable Knock at chapter ends (short) and the end (full) | 145–150 |
| **10 min** | Cold open → 5–7 chapters of 60–120 s, each a mini-Short (hook → turn) → finale | Mini-hook every 60–120 s; "open loop" planted in the cold open and paid off in the finale | 6–8 | Recurring cast (≤ 3) introduced; Zico stays the only gold figure | 4.0–5.5 s | Theme and variations of one motif (rising sixth) | 140–150 |
| **20–30 min** | "Case files": cold open → 3 cases (each 6–8 min with its own mini arc) → synthesis → echo; chapter cards; LIGHTS-DOWN between cases | Mid-case re-hooks every 3–4 min (a Zico interruption, a reveal, a scale shift) | 8–12, all from the library except ≤ 2 | Zico Look once per case; Mind Room grows (new furniture added canonically) | 5.0–7.0 s; one Mind Room "oner" of ≤ 30 s per case | Fuller arrangements, longer silences (0.8–2 s) | 140–150; more "we", fewer "you" |

### 19.1 Long-form rules
- **The cold open is a Short.** It obeys §9 completely, so it can be published as a Short (cross-promotion).
- **Every chapter must survive alone.** It opens with an anomaly and ends on a turn.
- **Retention devices:**
  - a re-hook every 60–120 s (10 min) or every 3–4 min (20–30 min);
  - visible progress: chapter cards and a returning Mind Room shelf that fills with cards;
  - the Zico interruption as a "viewer break".
- **Density:** inside long-form, the §9.2 information rate relaxes to a new piece of visual information every 2.5–4 s. No frame is frozen longer than 0.5 s (§8.7).
- **Fatigue control:** at most 40% of the runtime in the Mind Room; at most 2 consecutive minutes in one set; at least 1 lighting-preset change per chapter.

### 19.2 Production scaling
- **Set library growth:** each long-form video may add ≤ 2 sets and ≤ 10 props to the library. After 20 videos, ≥ 90% of shots should use existing assets.
- **Render chunking:** chapters render as separate jobs and are concatenated losslessly (same encoder settings), then one final mux and loudness pass.

### 19.3 16:9 conversion
- Shot sizes are defined by `visH` (§7.3), so the same `preset` gives the same subject size in 16:9. The extra width becomes environment (`visW = visH × 16/9`).
- **Grid (1920 × 1080):**
  - captions: band y 880–1000, max 2 lines, max 7 words per line, 52 px Nunito 900, 8 px stroke;
  - Zico's eyes at 36–44% of the height;
  - Zico on the x thirds (640 / 1280);
  - hook and badge band y 80–200.
- **9:16 cut-downs from long-form** re-render with the 9:16 grid (re-targeted camera, §2.4). Never crop a 16:9 frame.

---

## 20. NEVER Rules

### 20.1 MindFable NEVER list
**Zico and characters**
1. Never change Zico's design: hoodie colour or cut, hair shape or colour, dot eyes, white face, ink colour, proportions (§3.11).
2. Never build Zico as a 3D model, an AI-generated image, or a story-local redrawn copy. Only `zico_rig.js`.
3. Never give Zico teeth, a nose, realistic hands, irises, eyelashes, pink blush or tears that stream.
4. Never show a card edge-on or rotated beyond ±20° from the camera; never `rotation.y` for a turn-around.
5. Never dress another character in gold or yellow, or give them a white body.
6. Never use generic AI-looking faces, photoreal people, or stock character packs.

**Look**

7. Never mix art styles in one video (no clip-art, no photos, no 3D-realistic props next to paper cards).
8. Never use purple, magenta or pink dominant palettes, pastel worlds, neon, rainbow gradients, pure black or pure white backgrounds.
9. Never use more than one accent colour per shot, or gold anywhere except Zico, the Gold Thread, idea or revelation light, and caption keywords.
10. Never over-render: no PBR scans, no physical/glass materials, no volumetric fog, no ray-traced reflections, no lens-flare presets, no chromatic aberration, no heavy film-damage filters.
11. Never let the set compete with Zico: no outlines on set dressing, no detail finer than 6 px, no more than 7 readable shapes in L2 + L3.
12. Never use ACES tone mapping or uncalibrated lights (§6.4, §6.5).

**Camera and editing**

13. Never write a camera as prose only. Every shot is numeric data (§7.1).
14. Never move the camera just because three.js can: no orbits beyond ±20°, no move during a key action, no drone-style flythroughs, no FOV above 50°.
15. Never let a frame be static for more than 0.5 s, and never open on a static frame.
16. Never use dissolves, spins, glitch, star wipes or light leaks in Shorts.
17. Never repeat the same shot size, transition or move direction twice in a row (§14.4).

**Story and retention**

18. Never open with Zico standing still while the narrator starts explaining, a logo, a title card, "In this video…", or a research card.
19. Never put exposition before curiosity: the question comes first, always by 3.0 s.
20. Never state a fact without a source in `meta.sources`. Never overclaim ("science proves…"); always "in this study", "most people".
21. Never mock the viewer or a group of people; never show graphic harm (§9.5); never parody or borrow existing IP (games, anime, films, brands, characters).

**Sound and voice**

22. Never use meme SFX, SFX spam, per-word caption pops, or SFX on idle motion (§10.7).
23. Never let music sit louder than −12 dB relative to the voice under speech, and never put music under the Zico Look line.
24. Never use robotic or monotone TTS. Never leave a line unchecked by ASR. Never mix TTS engines in one video. Never imitate a real narrator.
25. Never deliver above −13.5 or below −14.5 LUFS, or above −1.0 dBTP.

**Text**

26. Never put more than 5 words in a caption, more than 2 lines, captions outside the band, captions over faces, or the system font.
27. Never put text-heavy screens (> 7 words to read) or paragraphs of on-screen text in Shorts.

**Technical**

28. Never use `Math.random()`/`Date.now()` in render code, grain in the page, unchecked GPU fallback (software WebGL), or engine code forked into a story.

### 20.2 Competitor-copying protection
The references are **teachers, not templates.** For each reference: the principle we learned, what we never take, and what MindFable uses instead.

| Reference | Principle we learned | Never take | MindFable's own answer |
|---|---|---|---|
| **A. Psych2Go**, "The Real Reason You Can't Get Started" | Name the feeling in the viewer's words; relatable everyday props (phone, couch); the "it's not your fault" reframe; a new visual element every few seconds even inside long shots | White round character with pink outline or blush, pastel pink-and-blue worlds, handwritten kinetic word-stacks over the scene, parody of game/anime characters, "signs you…" listicle structure | Gold-hooded Zico in a muted lit diorama; a fixed caption band (never floating word stacks); feelings shown as Mind Room objects and light presets; one effect per video told as a fable |
| **B. The School of Life**, "Thinking Too Much" | One concrete metaphor per idea that the character can *handle* (hold, crush, weigh); generous negative space; mature restraint; per-section limited palettes | Textured flat purple/ochre/teal look, the "circular window into the head" device, faceless thin figures, crystal-shard thoughts, classical-piano scoring | The Mind Room reached by a camera move *into* the head (`MIND_DIVE`), not a circle portal; the Gold Thread as the single metaphor material; wood/breath/felt instrumentation |
| **C. Kurzgesagt**, "Loneliness" | A strong, consistent system that scales to long-form; warm "connected" vs cold "alone" worlds; light as emotional meaning; chapter structure; scale shifts from person to city | Saturated violet/yellow/magenta palettes, flat vector characters with gradient rim highlights, birds or any mascot animal, giant ghosted statistics behind characters, stage-spotlight isolation cones, line-drawn morph transitions, their typefaces or synth-orchestral scoring | A muted slate/paper world with one gold hero; nine calibrated lighting presets; statistics as **physical paper objects** (stacked cards, filling jars) or a badge, never ghost numerals; LIGHTS-DOWN and MIND_DIVE transitions; Nunito/Fraunces typography |
| **D. Alan Becker**, "Animation vs. Game Design" | Camera discipline (locked while acting, moves between actions); clear anticipation (about 0.3 s crouch before a leap); staggered entrances (0.4–0.6 s); colour-coded readable silhouettes; a sound on every contact | Stick figures, characters living inside a real desktop or app UI, live-action hands/screens mixed with animation, "animation vs. X" premises, fight choreography, primary-colour stick casts | Zico's acting system (§8) with the same discipline; muted cast colour codes only for long-form recurring characters; all worlds are paper dioramas |

**Weekly originality check:** put the latest Short's contact sheet next to one frame of each reference. If any frame could be mistaken for a reference at thumbnail size (palette, character silhouette, layout or text treatment), fix it before publishing.

---

## 21. Production Checklist
Every video must pass every box. Measured thresholds are in brackets. Record results in `qa/QA_REPORT.md`.

### VISUAL
- [ ] Palette compliance: ≥ 80% of the pixel area within ΔE 12 of palette tokens (`palettecheck`), no banned hue dominant (> 10%)
- [ ] Gold area 2–15% whenever Zico is visible; hoodie hue 36–48°, saturation per preset (§6.4)
- [ ] Lighting targets met per preset (`lightcheck`): face mean, BG mean, face − BG
- [ ] No black or blank frames (`blackdetect`), no NaN or bloom blocks, no z-fighting, no card edge-on
- [ ] Set dressing has no outlines; ≤ 7 readable shapes in L2 + L3
- [ ] Contact shadows on every standing actor

### CAMERA
- [ ] Every shot has full numeric camera data in `resolved_scene.json`; a re-render matches within 1 px
- [ ] FOV 20–50°; card-angle ≤ 20°; near/far automatic
- [ ] Quotas: ≥ 4 shot IDs, ≥ 3 move IDs, PUSH_SNAP ≤ 2, WHIP ≤ 1, MIND_DIVE ≤ 1, ARC ≤ 2; CU+MCU ≥ 40%
- [ ] No camera move during a key action; ease-out ≥ 1.25 × ease-in
- [ ] Parallax ratios within §7.6 on lateral and arc moves

### ANIMATION
- [ ] Zico matches the bible (side-by-side with the design sheet at 100%)
- [ ] Every surprising fact gets a Zico reaction within 0.20–0.35 s of its key word
- [ ] Anticipation on every move > 0.3 s; follow-through on hair and drawstrings
- [ ] No element frozen > 0.5 s; blink rules; lip-sync only on Zico's lines
- [ ] 0.2 s strips checked on every key action (falls, takes, pick-ups)

### STORY
- [ ] One effect, one study (with source and limits), one turn, one payoff line
- [ ] Hook type declared (§9.4), different from the previous upload
- [ ] The Zico interruption or Look at 60–75%
- [ ] The ending rhymes with frame 0; the loop is clean (the last 0.4 s eases toward frame-0 framing)
- [ ] All claims in `meta.sources`; `FACTS.md` lists quotes and URLs

### RETENTION
- [ ] Frame 0 passes all 6 rules (§9.1) and the hook QA (3 yeses)
- [ ] The question is complete by ≤ 3.0 s; the first camera change by 2.0–2.6 s
- [ ] New visual information every 1.5–2.5 s; never a 3.0 s gap
- [ ] ≥ 1 lighting-preset change by 15 s; 1–2 designed silences
- [ ] Watched once on a phone at full speed, muted: still understandable from captions and visuals

### AUDIO
- [ ] Loudness −14.0 LUFS integrated (±0.5); true peak ≤ −1.0 dBTP; LRA 4–8 LU (Shorts)
- [ ] earshot `p_real ≥ 0.77`
- [ ] Every story-object action has a sound; `cuecheck` ±1 f; ≥ 2 J/L cuts; no meme SFX; no sample repeated within 4 s
- [ ] Music 12–16 dB under the voice; no music under the Zico Look line
- [ ] Room tone never drops to digital silence
- [ ] Device checks: phone (mono + band-limit), earbuds, desktop

### VOICE
- [ ] Engine per §11.3 (no mixing); every line ASR-matched
- [ ] Speeds per mode (§11.4); exactly one stressed word per sentence, matching the gold keyword
- [ ] No artefacts (clicks, metallic tails, breath glitches); de-essed; noise floor ≤ −70 dBFS

### CAPTIONS
- [ ] Nunito 900 60 px, stroke 9 px, band y 1340–1480, ≤ 2 lines, ≤ 5 words, gap ≥ 28 px
- [ ] Words pop on spoken onsets; one gold keyword per caption at most; `!` per tone rules
- [ ] Never over a face or key action (`captioncheck`); readcheck passes; `.srt` exported

### BRAND CONSISTENCY
- [ ] ≥ 4 of 5 signatures (S1–S5) present
- [ ] Sonic logo (Fable Knock or its minor variant) at the end
- [ ] Originality check vs. the four references (§20.2) passed
- [ ] Tone mode declared and respected (§9.5)

### THREE.JS PERFORMANCE
- [ ] ≤ 120 ms/frame average; draw calls ≤ 150; triangles ≤ 300 k; textures ≤ 2048²
- [ ] Zero page errors and console warnings during render; deterministic (two renders of frame N are identical)
- [ ] GPU (Metal ANGLE) confirmed in the render log; engine version recorded

### DELIVERY PACKAGE
- [ ] `<Title>.mp4` (1080 × 1920, 60 fps, H.264 high, CRF 16–18, AAC 48 kHz ≥ 256 kbps), `.srt`, `Cover.jpg`, `CREDITS.md` (all third-party assets and licences, Salamander credit if piano), `publish_guide.md`
- [ ] Copied to `output_video/mind_fable/<rev>_<dd-mmm-yy>_<slug>/` with relative symlinks in the story folder

---

## Appendix A: Reference research (what was measured)
**Method:**
- All four reference videos were downloaded for private analysis (git-ignored under `mind_fable/research/refs/`).
- Each was decomposed with **rea-video** (`decompose --lang en`; shots, packaging, sound layers).
- Cut statistics came from ffmpeg scene detection (threshold 0.28) and loudness from ebur128.
- Contact sheets were made at 1 fps (first 30 s) and at 6–20 s intervals (full length), plus 0.1 s strips of key actions. The agent inspected every sheet directly; no automated vision model was used.
- rea-video's "made with" classifier was overridden where frames clearly contradicted it (Ref D is live-action plates with composited 2D animation, not "AI video").

| Ref | Length | Scene cuts | ASL / median | Loudness / LRA | Narration | Notes |
|---|---|---|---|---|---|---|
| A. Psych2Go | 250 s | 31 by ffmpeg / **55 by rea-video** | 4.5 s by rea-video (ffmpeg misses animated holds) | −16.1 LUFS / 3.5 LU | ≈ 143 WPM, higher-pitched narrator (≈ 190 Hz) | A new element (label word, icon bubble, prop) arrives every 1–2 s inside shots; slow scale push during holds. **Music bed under 90% of the runtime; only 1 SFX.** |
| B. School of Life | 330 s | 20 by ffmpeg / **33 by rea-video** | 10 s by rea-video; one continuous stretch of about 99 s | −24.9 LUFS / 4.5 LU | male ≈ 110 Hz; **voice on only 43% of the runtime** | Continuous morphing metaphors; colour blocks per section (purple → navy → teal); no on-screen text. **No music detected; 49 SFX hits, 28 distinct sounds.** Silence and foley carry the mood. |
| C. Kurzgesagt | 786 s (incl. sponsor) | 14–18 by ffmpeg (transitions are continuous) / **98 by rea-video** | ≈ 8.0 s by rea-video | −15.3 LUFS / 3.1 LU | ≈ 146 WPM; voice on 59% of the runtime; music on about 60%; **199 SFX hits, 74 distinct sounds (≈ 0.25/s)** | Warm-yellow "together" vs deep-violet "alone" worlds; light cones and door light as meaning; chapter cards |
| D. Alan Becker | 192 s | 37 (rea-video: 62 shots) | 5.0 s / 3.7 s | −23.4 LUFS / 13.0 LU | none (music only, ≈ 172 BPM) | 82 SFX hits, 50 distinct sounds (0.43/s); about 0.3 s anticipation crouches; entrances staggered 0.4–0.6 s; camera locked during action |

### A.1 Psych2Go: psychology storytelling structure
- Structure: relatable symptom → "it's not your fault" reframe → mechanism (brain as energy saver) → numbered practical fixes → affirmation.
- About 70% of the screen time is posed character work with small loops. Motion is concentrated on label words and icon bubbles.
- **MindFable takes:**
  - the *viewer-language label*;
  - the reframe;
  - one everyday prop per claim.
- **MindFable adds** much stronger acting (§8.6) and a single study-based turn instead of a list.
- **MindFable deliberately diverges** from its sound (a wall-to-wall music bed with almost no foley). MindFable gives every story action a real sound, and lets music start, stop and drop out (§10, §12).

### A.2 The School of Life: concept visualization
- Every idea becomes one object the character *manipulates* (thoughts held in a hand, crushed in a fist, weighed).
- Holds are long and spaces empty; narration is calm and grown-up.
- **MindFable takes:** manipulable metaphors (the Mind Room furniture and the Gold Thread), restraint, and negative space in grave and tender tones.
- **It also takes the measured proof that silence works:** a whole video carried by voice, foley and pauses with no music at all. That is why music stops for the twist and is optional in grave tone (§12.2).

### A.3 Kurzgesagt: visual system
- A small set of rules (two-world colour logic, light as meaning, consistent character construction, chapters) lets a 2D style scale to 13 minutes.
- **MindFable takes** the *existence* of a strict system (this document), light as meaning (§6), chapters (§19) and scale shifts (EWS / REVEAL_PULL). It deliberately rejects the palette, the shapes and the statistic treatment (§20.2).

### A.4 Alan Becker: motion, camera, SFX
- The camera is locked or slow while characters act, and moves between actions.
- Anticipation is short but always present. Group actions are staggered. Every contact has a sound, and samples rarely repeat.
- **MindFable takes:** camera discipline (§7.4), anticipation and stagger timings (§8.2), and SFX-on-contact with sample variety (§10.3), all at about half the density because MindFable is narrated.

### A.5 MindFable's own measured data (canon inputs)
- From `STYLE_GUIDE.md` and `VOICE_PROFILE.md`: Shorts 33–49 s; ASL 2.1–2.6 s.
- Captions at y 1380–1460, 58–62 px, `#151820` stroke, word gap ≥ 28–30 px, yellow keywords.
- Narrator F0 116.5 Hz, about 150 WPM; Zico F0 138.9 Hz, 1.65–2.4 words/s.
- Export −14.0 LUFS, ≤ −1.0 dBTP; earshot gate 0.77.
- All of these are preserved or tightened here.

### A.6 Skills and tools this guide is built on
| Skill / tool | What MindFable uses from it |
|---|---|
| **rea-video** | Benchmark decomposition (shots, packaging, sound, SFX inventory, VIDEO.md layers). Use it for every new benchmark; never run its paid remake steps without the owner's OK. |
| **lemo-opuscar** (three.js / director) | DIRECTOR method (treatment, benchmark, cue map, sound table, review loop, one fix round); TECHNIQUE pipeline (page contract, `still.mjs`/`video.mjs`/`events.mjs`/`readcheck.mjs`/`mux.sh`/`srt.py`, sampler, sfx, TTS + ASR check); `core/three/post.js` physical DOF; billboard-in-diorama pitfalls (hd-2d, paper-popup styles: front fill, light cap, `scale.x` flip, alpha-shadow cards, Neutral tone mapping) |
| **animation-director / video-motion-director** | Attention laws, caption zones, ffmpeg cookbook, QA checklist conventions |
| **mindfable-media-lab** | Qwen3-TTS (emotional lines), librosa (timing), rea-video, lemo-opuscar, and the originality rule ("learn patterns only") |
| **earshot** | Audio realism gate (`p_real ≥ 0.77`) and critique |
| Tiny Transistor three.js build (story 993) | Hermite one-take camera, `timeline.json` as single source, grain/encode lessons, inverse-square and bloom pitfalls |

---

## Appendix B: Final Test (three different videos, one channel)
Three deliberately different Shorts were planned end-to-end against this guide.

### Test A: funny psychology experiment (tone `playful`)
**"Would you face the wall?"** This is the 1962 hidden-camera "Face the Rear" elevator stunt, presented as a playful illustration of conformity, with Asch (1951) as the controlled study.

| Phase | Plan |
|---|---|
| Frame 0 (H6) | `elevator_box`, NORMAL + rust accent practical; MWS. Zico faces the doors while 3 extras face the back wall. Hook: "Would you turn around?" (gold: *turn*). Elevator hum + ding at frame 0. |
| 1–3 s | PUSH_SNAP to a Zico CU: his eyes dart left and right (double take). |
| 3–15 s | Extras shuffle to face sideways: staggered 0.5 s, each with a cloth sound. Zico copies 1 drawing late. Research card: "Asch, 1951 · conformity." Playful music, 116 BPM, pizz + bassoon. |
| Turn (≈ 20 s) | LIGHTS-DOWN into the Mind Room: the desk lamp swings to the crowd; the Gold Thread ties Zico's foot to the others'. Zico Look: "Wait… I'd turn around too." |
| End | Same elevator, now *Zico* faces the wall and a new stranger enters facing the doors. HAPPY light. Fable Knock. |

### Test B: disturbing psychology fact (tone `grave`)
**"Why nobody moved"**, the smoke-filled room study (Latané & Darley, 1968: 75% of people alone reported the smoke; with two passive strangers, 10%).

| Phase | Plan |
|---|---|
| Frame 0 (H3) | `office`, ANXIOUS; MWS. Smoke pours from a vent while 2 extras calmly fill in forms; Zico freezes mid-glance. Hook: "Why didn't anyone leave?" Vent hiss at frame 0. No music. |
| 1–8 s | OTS on a calm stranger, with tremble. Research card (required). Tension drone only. |
| 8–15 s | HIGH angle (smallness). Smoke thickens; nobody moves. MIND_DIVE: inside, the attention lamp points at the *others' faces*, not at the smoke. |
| Turn | Designed silence of 0.7 s. SHOCK (exposure flash) on "only 1 in 10 said anything." Zico's **silent** Look: uneasy-still for 1.6 s. |
| End | Same office: Zico stands and walks to the door. The ending light is NORMAL (the world is still there). Payoff: "If everyone's waiting, be the one who moves." **Fable Knock, minor.** |

### Test C: emotional human-behaviour story (tone `tender`)
**"Why the last day matters most"**: the peak-end rule (Kahneman and colleagues, 1993; Redelmeier & Kahneman, 1996). We remember experiences by their peak and their end.

| Phase | Plan |
|---|---|
| Frame 0 (H1) | `bedroom_night`, SAD; CU. Zico holds a slightly crumpled beach photo; one sand grain falls from it (particles). Hook: "Why do I only remember the end?" Paper rustle at frame 0. |
| 3–15 s | DREAMLIKE memory set (`void` with peach accent): a long beach day rendered as paper cards along a shelf. The middle cards fade; one bright card (the peak) and the last card (the goodbye at the station) stay lit. Sadness music: piano at low velocity + cello. |
| Turn | Mind Room: the card shelf has only two cards on it, each tied with the Gold Thread. Zico Look, spoken softly: "So I should end things… on purpose." |
| End | Back to frame 0's bedroom, now under REVELATION light settling to NORMAL. Zico smiles and pins the photo up. Fable Knock. |

### Same-channel check
| Identity element | A | B | C |
|---|---|---|---|
| Gold-hooded Zico in frame 0, mid-reaction | ✓ | ✓ | ✓ |
| Muted palette family + one accent | ✓ steel + rust | ✓ fog/steel + rust | ✓ deep/umber + blue_sad / peach |
| Light carries the emotional change (S3) | NORMAL → HAPPY | ANXIOUS → SHOCK → NORMAL | SAD → DREAMLIKE → REVELATION |
| Mind Room / Gold Thread (S4) | ✓ | ✓ | ✓ |
| Zico Look at 60–75% (S5) | spoken | silent | spoken softly |
| Caption system, fonts, band | identical | identical | identical |
| Camera vocabulary + quotas | ✓ | ✓ | ✓ |
| Sonic logo | Fable Knock | minor variant | Fable Knock |
| Paper diorama + DOF + contact shadows (S2) | ✓ | ✓ | ✓ |

### Problems the test exposed, and the revisions made in this guide
1. **The grave video felt rushed** at the standard ASL, and a comic take would have trivialised it. Added **tone modes** (§9.5) with ASL 2.6–3.4 s, no takes or smears, and 0 `!` captions; widened editing limits (§14.1).
2. **A spoken Zico Look in a disturbing video read as a wink.** Added the **silent Look** variant with uneasy-still (§7.9, §3.7).
3. **The happy sonic logo after a disturbing fact felt wrong**, but dropping it broke brand memory. Added **Fable Knock, minor** (§10.6): same knocks, minor sixth.
4. **DARK and ANXIOUS presets made white Zico's face too dim** to read on phones. Added the **face-luminance floor** (DARK ≥ 125/255) and face-minus-background targets (§6.4), plus the mandatory warm practical in DARK.
5. **The tender video's memory scene drifted toward pastel pink**, a Reference A risk. Fixed by making DREAMLIKE peach-and-mint with low saturation and banning hue 255–335° dominance (§5.5).
6. **The funny video wanted a Pokémon-style parody beat** (Reference A uses parodies). Rejected. Comedy comes from Zico's acting and double takes, never from parodying existing IP (§20.1 rule 21, §20.2).

After these revisions, all three plans use identical character, palette logic, light grammar, camera vocabulary, caption system and sonic logo. They differ only in tone parameters and presets, so they read as **one channel**.

---

## Appendix C: Decisions for the channel owner (flagged, not assumed)
1. **Voice engine.**
   - The media-lab skill says the narrator stays Kokoro `am_michael` and Zico `am_puck` unless a switch is approved.
   - The latest stories and `VOICE_PROFILE.md` use Qwen3-TTS (`ryan` / `aiden`).
   - This guide makes **Qwen3 canonical** because that is the live pipeline. Confirm, or revert §11.3.
2. **Fonts.** The existing stories render with the macOS system font. This guide switches to self-hosted OFL **Nunito + Fraunces** (licence-safe and identical on every machine). Expect a slight visual change.
3. **White-bean risk** (§3.13). The design stays canon; differentiation relies on the gold hoodie, the hair and the world. If you ever revise Zico, the strongest single upgrade would be a more distinctive hair silhouette.
4. **Engine extraction** (§15.2). Building `engine/` is a one-time investment, roughly the effort of one video. Everything after that becomes data-only.
5. **"1:1 camera".** This guide uses your definition: numerically reproducible shots. One-take ("oner") direction from the Tiny Transistor work remains available, as the Mind Room oner in long-form, but cuts are MindFable's default grammar.

---

## Changelog
- **1.0 (2026-12-03).** First canon. Built from four reference breakdowns, MindFable's measured channel data, and the lemo-opuscar, rea-video and earshot skills. The Final Test revisions are included.
