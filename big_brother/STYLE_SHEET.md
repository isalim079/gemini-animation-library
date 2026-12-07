# BIG BROTHER (`@bigBrother079`) — Style Sheet (MEDIUM: 2D CHARACTER IN A DRAWN 3D ROOM)

> **PROTECTED: ask before editing.** Every agent follows this file. Before changing, moving, renaming or deleting it, ask the owner and wait for a clear yes. Ideas for changes go in `docs/canon_change_requests.md`.
>
> **Medium: 2D characters in a "drawn" 3D room.** All people and everything they hold are bold-ink, cel-shaded **2D drawings** (cards). The room is real three.js 3D for depth, parallax and practical light, but it is **toon-shaded and ink-outlined** so it looks painted by the same hand as the characters. The rule: a viewer should see one cel-shaded cartoon world, not "a drawing pasted into a 3D game". §14 holds the production rules.
> Precedence: the user's message in chat → **this sheet** → `docs/canon/DIRECTOR_BIBLE.md` → `big_brother/STYLE_GUIDE.md` and `big_brother/voice_profile/VOICE_PROFILE.md` (measured channel data).
>
> **Status: three.js standard v1 (2026-12-07).** Stories 998 and 999 were 2D canvas plates. This sheet defines the three.js look. The first three.js Big Brother Short the owner approves becomes the reference build, and its folder is then named here by the owner.

## 1. Identity in one breath
Quiet, relatable slice-of-life kindness and gentle life advice, seen through **Big Brother**: a calm, bearded older brother with **amber-tinted glasses**, a cream sweatshirt and a camera.
**Look: "Amber Room."** Bold-ink, cel-shaded 2D Big Brother (a card) inside a **real three.js warm interior** (café, kitchen, classroom, bedroom, street at dusk) lit by practical lamps, shot like a **photographer with a portrait lens**: shallow focus, slow push-ins, eye-level empathy.
**Feeling:** "someone finally noticed." Warm, specific, never preachy.

How it differs from MindFable (never mix them):

| | MindFable | Big Brother |
|---|---|---|
| World | Matte paper diorama, muted slate | Solid cozy rooms, warm wood, ceramic, fabric |
| Signature colour | Gold hoodie on Zico only | Amber light everywhere; cream and espresso |
| Camera | Snappy, ≥ 3 move types, mind dives | Slow, eye level, rack focus, no snaps |
| Music | Under voice, stops for silence | **Continuous** felt piano / acoustic guitar bed |

## 2. Format
| Item | Value |
|---|---|
| Frame | 1080×1920, 9:16, 60 fps, native |
| Length | **36–48 s**, 11–26 visual beats, a cut or new framing every 1.8–3.5 s |
| Units | 1 unit = 1 m = Big Brother's standing height. Feet at y = 0. |
| Tone mapping | `NeutralToneMapping` (keeps the amber lenses and cream sweatshirt true) |
| Camera | **1:1 numeric shots with motivated cuts** (each shot = data). |

## 3. Start a new Short (exact recipe)
1. Read `big_brother/STYLE_GUIDE.md` and `big_brother/voice_profile/VOICE_PROFILE.md`.
2. Next prefix: `ls big_brother/stories | sort | head -1` → new prefix = that number − 1. Create `big_brother/stories/<rev>_<dd-mmm-yy>_<slug>/`.
3. **Machinery:** until an approved Big Brother three.js build exists, copy the card-character three.js machinery from the newest MindFable three.js story (`mind_fable/stories/995_09-dec-26_ebbinghaus/`): `index.html film.js lemo_post.js timeline.json lines.json build_timeline.py generate_voices.py fonts/ audio/build_audio.py qa/render_short.mjs qa/cover.mjs qa/qa_audio.py qa/asr_takes.py qa/finalize.sh`.
4. Then **convert it to Big Brother**. Replace all MindFable look items with this sheet's values:
   - Rig: `big_brother/characters/big_brother_rig.js` → `window.BigBrotherRig.drawBigBrother(ctx, opts)` on the card (symlink it into the story). Remove Zico.
   - Sets, palette, light presets (§7), captions (§10), music (§9), sonic logo, title card.
   - Output paths in `qa/finalize.sh` → `output_video/big_brother/…`.
5. Symlink `three` (`ln -s ../../../skills/lemo-opuscar/node_modules/three three`).
6. Write `story.md` (script, beats, comment question), then `lines.json`, generate voices, build `timeline.json`, then the sets and shots.

## 4. Story shape (what performs on this channel)
| Phase | Time | Job |
|---|---|---|
| **Situation hook** | 0–2.5 s | Drop straight into a vivid, specific moment or paradox, already in motion. No logo. The hook line is on screen at t = 0 (e.g. "You weren't in the photo.", "5 minutes. No phone."). |
| **Escalating concrete beats** | 3–26 s | 3–4 visual examples (Polaroids, notifications, a dialogue contrast), Big Brother reacting naturally, listening more than talking. |
| **Emotional turn / reframe** | 26–38 s | Light shifts (Amber → Slate Pivot, or a warm rim appears). The camera is closer: CU, eyes behind amber glasses. The human truth lands in one sentence. |
| **Quiet payoff** | 38–46 s | One calm closing line. Ease back toward the frame-0 framing for a clean loop. The comment question goes in the metadata, not as a spoken CTA. |

**Writing:** simple words, one feeling, short sentences ("He ate. He smiled."). The kindness is shown, not explained. Big Brother speaks rarely; when he does, it is one sharp, kind line. Never preach, never moralise at the viewer, never mock anyone.

## 5. Big Brother (never off-model)
- Sheets: `big_brother/characters/Big_Brother_Character_Design_Sheet.jpg`, `Big_Brother_Style_Sheet.png`.
- Ink `#120906` / `#211611`, bold and consistent, clean cel-shaded planes.
- Hair, beard and brows `#2E221F` (highlight `#544237`): thick wavy hair swept left, full neat curly beard.
- **Glasses:** rectangular `#120906` frames, **amber lenses `#FBD941` / `#F8C02F`** with a diagonal specular glint. Eyes visible behind them.
- Skin `#F6C68C`, shade `#AD8161`.
- Default outfit: cream crewneck `#FCF5EE` (shade `#CCC6C1`) with sleeves pushed to mid-forearm, charcoal trousers `#39302D`, white sneakers, **dark smartwatch on the left wrist**. Variations (story-motivated only): dark hoodie `#2B2624`, navy plaid overshirt, cream kurta at home, olive field jacket `#625C4D` with backpack outdoors.
- Props: DSLR camera, coffee mug, Polaroids, laptop, notebook, a book.
- Rig options: `view` (`front`, `threeQuarter`, `seated`, `bust`), `expr` (`neutral`, `happy`, `warmSmile`, `laugh`, `curious`, `sad`, `surprised`, `empathetic`), `mouthOpen`, `blink`, `headTilt`, `bob`, `walkPhase`, arm and elbow angles, `lookX/lookY`, `outfit`, `prop` (`tray`, `mug`).
- Acting: calm, small and true. Listening poses (head tilt 4–8°, `empathetic`) are his strongest acting. Reactions start 0.25–0.45 s after a line (slower than Zico: he thinks before he reacts). Blink every 3–5.5 s. Breathing always on.
- Card rules: never view > 20° off-axis; turn by switching `view` or flipping `scale.x`. Lip-sync only on his own lines.
- **Supporting cast:** same bold-ink cel style, but muted clothes (never cream + amber glasses together; nobody else wears amber lenses). Children and others keep natural proportions; no caricature of real people.

## 6. Camera: "the photographer's eye"
Shots by eye height `E` (the world y of Big Brother's eyes in the current pose; ≈ 0.90 standing, measure it once per pose):

| Shot | FOV | visible height | Distance d | Target y |
|---|---|---|---|---|
| ECU (eyes behind lenses) | 22° | 0.30 | 0.77 | E |
| CU (head and beard) | 24° | 0.55 | 1.29 | E − 0.04 |
| MCU (chest up, hands with mug) | 26° | 0.95 | 2.06 | E − 0.14 |
| MS (waist up, table) | 28° | 1.40 | 2.81 | E − 0.28 |
| WS (full body in the room) | 30° | 2.60 | 4.85 | 0.95 |
| EWS (place, loneliness) | 34° | 4.50 | 7.36 | 1.50 |
| INSERT (Polaroid, note, mug, phone) | 22° | prop height × 1.6 | visH / 0.389 | prop centre |
| OTS (social) | 28° | 1.10 | 2.20 to the listener | Camera 0.25 right, 0.95 high, 0.45 behind the speaker's shoulder; target the listener's eyes |

Formula check: `d = visH / (2·tan(FOV/2))`.

**Camera height:** eye level (`camera.y ≈ target.y`, pitch within ±4°) for anyone being cared for. That is dignity. Never shoot down on the person being helped. No low "hero" angles on Big Brother: he is a brother, not a superhero.

**Moves:**
| Move | Numbers | When |
|---|---|---|
| Breath | `a = 0.0045·d` (Director Bible §2.5) | Always on |
| Slow push-in | 1.5–2.5 %d/s, `easeInOutCubic` | Listening, a truth landing (the default) |
| Slider | 0.05–0.10·d per second, lateral, parallax across table props | Restaurant rows, classrooms, walking |
| Pull-out | 3–5 %d/s | Loneliness, "nobody looked up" |
| **Rack focus** (signature) | Focus moves between two planes over 0.5–0.8 s; camera still | A shift of attention: from the tip to her face, from the phone to the people |
| Arc | ≤ ±12°, ≤ 8°/s | Once, at the emotional turn |
| Not used | Push snaps, whips, Dutch angles, shakes | — |

DOF: shallow. lemo DOF aperture CU 38 / MCU 42 / MS 45 / WS 55, `maxCoc 14`. Focus is always on the eyes in CU and ECU.

Every Short uses ≥ 4 shot types; CU + MCU ≥ 35% of runtime; at least one INSERT of the story's key prop; at least one rack focus.

## 7. Light: "Amber Room" presets
Rig = Director Bible §4.1, plus a **front fill for the card (mandatory)**. The key is a **motivated practical**: a pendant lamp, a window at dusk, a café bulb. One shadow caster only.

| Preset | Use | Exposure | Hemi (sky, ground, int) | Key | Rim | Fog | Grade |
|---|---|---|---|---|---|---|---|
| **AMBER** (default) | Cozy interiors, kindness | 1.00 | `#F9E3B0`, `#29130C`, 0.55 | `#FFC98A`, 2.4, from screen-left above | `#FFD49A`, 1.2 | lin `#29130C`, 6, 26 | warm +0.06, sat 1.02, vignette 0.26 |
| **SLATE PIVOT** | The emotional turn, honesty, loneliness | 0.90 | `#6C7486`, `#141318`, 0.35 | `#9AB0C8`, 1.2, high window | `#EBAD63`, 1.6 on Big Brother only | exp2 `#313036`, 0.07 | warm −0.04, sat 0.85, vignette 0.36 |
| **MEMORY** | Flashbacks, Polaroids, handwritten moments | 1.04 | `#F5E9D0`, `#4A311B`, 0.70 | `#FFE2B8`, 1.8, soft | `#F9E3B0`, 1.0 | exp2 `#4A311B`, 0.05 | sat 0.80, bloom 0.45, vignette 0.40, warm +0.10 |
| **STUDIO CREAM** | Explainer punchlines, contrast cards | 1.06 | `#FFFFFF`, `#E8DCC6`, 1.1 | `#FFF1DC`, 2.2 | `#F5E9D0`, 0.8 | none | sat 1.0, vignette 0.12 |

Fill = 30–40% of the key from the opposite side; front card fill 0.45–0.55.

**Measured targets** (8-bit luma `0.2126R + 0.7152G + 0.0722B` on the rendered still):
- Big Brother's face skin: **185–215** in AMBER and STUDIO CREAM, **≥ 150** in SLATE PIVOT and MEMORY.
- Face minus background behind the head: **≥ 50**.
- Lens amber stays amber: hue 44–54°, saturation ≥ 0.70.

Blend presets over 0.8–1.2 s, motivated (a lamp switches on, the sun sets, the memory starts). Practicals switch on before the camera arrives, each with a click SFX.

## 8. Colour and sets
- Amber walls `#C27D44` `#CD722D` `#9E4D1E`, warm cream `#F9E3B0` `#E8B26A`, espresso shadows `#29130C`, slate pivot walls `#313036`, memory vignette `#4A311B`, studio cream `#F5E9D0`, badge orange `#E38927`.
- **Sets are solid, cozy, lived-in 3D rooms:** wood tables, ceramic mugs, fabric chairs, string lights, window panes with dusk outside. Simple rounded shapes, flat or soft-toon materials, bold silhouettes. No photo textures.
- Life in every frame: steam from mugs, dust in lamp light, rain on a window, a passing silhouette outside, a flickering candle.
- Background people are soft, desaturated silhouettes 1–2 value steps darker than the subject, out of focus.
- Banned: neon, cyber colours, pure black or white backgrounds, pastel pink worlds, paper-diorama looks (that's MindFable).

## 9. Sound, music, voice
- **Continuous music bed** across 80–100% of the runtime: warm felt piano, acoustic guitar or soft lo-fi chords (CC0 or licensed, credited). Ducked **8–12 dB** under the voice. **Never dead air**, never a stop-down at a cut.
- Real foley, `p_real ≥ 0.80`: camera shutter, ceramic mug clink, paper and Polaroid slide, wooden table tap, cutlery, café chatter, rain. On the frame (±1 f).
- Soft air whoosh peaking on cuts (−14 to −18 dB). Every cut has some sound accent or a J/L bridge; no silent cuts.
- Leave a 0.75–0.85 s breath pocket in the narration around each signature foley moment.
- Real stereo: ambience and music wide, foley panned with screen x. Warm low end.
- **Voice:** calm, warm male baritone, f0 ≈ 105–130 Hz, **110–125 WPM** for stories, 0.35–0.55 s breath pauses between beats while the music holds. Qwen3-TTS narrator `ryan`; Big Brother and supporting voices via `1.7B-VoiceDesign` at natural tempo. **Never** pitch-shift or `atempo`-stretch voices.
- Master: two-stage `loudnorm=I=-14.0:TP=-1.8:LRA=10.0` + `alimiter`, to **−14.0 LUFS (±0.8), ≤ −1.5 dBTP, 0 clipped samples**. earshot verdict **launch-grade** (0 critical, 0 major).

## 10. Captions and text
- Rounded bold sans, self-hosted (Nunito from `mind_fable/stories/995_09-dec-26_ebbinghaus/fonts/` is allowed), **62 px, white with a 10 px `#120906` stroke**.
- Keyword style (one per caption): a **highlight pill** `#FBD941` with `#120906` text, radius 14, padding 6 × 14 px.
- Band y 1340–1450, ≤ 2 lines, 2–4 words per line, word gap ≥ 26 px. Words fade-rise 16 px over 0.18 s on spoken onsets. No bounce, no typewriter.
- **Handwritten memory text:** warm white cursive (Caveat, OFL, self-hosted with its licence file) over the `#4A311B` vignette or on a tilted Polaroid, 70–84 px.
- Safe zone: faces, Polaroids, bubbles and titles inside y 280–1460 and x ≤ 930. Bottom y ≥ 1520 stays empty.

## 11. Signature moments (use ≥ 3 per Short)
1. **Amber glint:** a specular sweep across the lenses at the emotional turn (0.4 s).
2. **Rack focus** from the object of kindness to the person's face.
3. **Polaroid memory slate:** a Polaroid slides in, develops (cream → image over 0.8 s), with a paper slide and shutter sound.
4. **Shutter transition:** a 0.12 s iris-close / open cut with a real camera shutter SFX (at most 2 per Short).
5. **Quiet loop:** the last frame eases back to the frame-0 composition.

## 12. Deliver
- Output folder `output_video/big_brother/<rev>_<dd-mmm-yy>_<slug>/`: `<Story_Title>.mp4` (1080×1920, 60 fps), `Cover.jpg` (1080×1920; face and focal prop inside y 480–1460, ≤ 4 hook words), `publish_guide.md` (A/B titles, description, comment question for the pinned comment, hashtags, tags < 500 chars), `CREDITS.md`, `cues_report.json`, `qa/earshot_sheet.png`. Symlink the `.mp4` and `Cover.jpg` into the story folder.

## 13. Never
- Preachy narration, spoken "like and subscribe", a logo slate at the start.
- Off-model Big Brother (no glasses, other lens colour, no beard, sleeves down in the default outfit).
- Dead-air music drops, quiet masters, mono mixes, pitch-shifted voices.
- Snappy MindFable camera moves, paper-diorama sets, Zico, gold hoodies.
- Low-res (720×1280) or 24/30 fps renders.
- Smooth, glossy or realistic PBR surfaces in the room (that's Tiny Transistor), or flat paper-card sets (that's MindFable).

## 14. Production rules: 2D people, drawn 3D room

### 14.1 What is 2D and what is 3D
| 2D drawings (canvas → `CanvasTexture` → card) | 3D, toon-shaded (built in three.js) |
|---|---|
| Big Brother (`BigBrotherRig`), every other person | Walls, floor, windows, door frames |
| Everything a hand touches: mug, Polaroid, note, phone, cash, plate, book, camera | Tables, chairs, counters, shelves, booths |
| Speech bubbles, handwritten notes, Polaroid images | Pendant lamps, string lights, window frames |
| Background people (soft silhouette cards) | Large set dressing: plants in pots, shelves of jars |

**Why props in hands are 2D:** they must match the hand's ink and cel planes exactly, and they swap drawings with the pose.

### 14.2 Making 3D look drawn (cel look)
- **Material:** `MeshToonMaterial` with a **3-step gradient map** (a 3×1 `DataTexture`, values about 0.35 / 0.7 / 1.0, `NearestFilter`). Light then falls in hard bands, like the rig's cel planes.
- **Colour:** flat palette colours from §8. No photo or noise textures; at most a 3–5% paper-grain overlay on large walls.
- **Ink outline:** inverted hull (`BackSide`, pushed along the normal), colour `#211611`:
  - furniture and props near the action plane (within 2 m): 0.006–0.010 m thick;
  - walls, windows and large shapes: 0.012–0.018 m;
  - nothing beyond 6 m (fog does the work).
- **Shapes:** chunky and slightly rounded (`RoundedBoxGeometry` radius ≥ 6% of the smallest side), slightly simplified, like the character sheet's style. No fine detail under 8 px on screen.
- **Shadows:** one shadow caster (the key practical). Character cards cast silhouette shadows (depth material `alphaTest 0.45`) onto the toon floor and table. Every card gets a soft contact-shadow ellipse.

### 14.3 Character card rules
- Copy the card shader and `cardMesh` from MindFable 995 (`tint`, `gain`, rim light, `cut 0.2`), and set the rim colour per preset: AMBER `#FFD49A`, SLATE PIVOT `#EBAD63`, MEMORY `#F9E3B0`.
- Card faces the camera within **±20°**. For other angles, switch the rig `view` (`front` → `threeQuarter` → `seated`), never orbit the card.
- Seated characters: the card's feet pivot sits behind the 3D table edge, so the table hides the cut-off. Place the card 0.02–0.05 m behind the table edge plane.
- Hand-held 2D props live **on the character's card layer** (drawn into the same canvas, or a child card 0.005 m in front), so they never drift from the hand.
- Line weight: the same ink width rule at every size (scale the rig's line width with the canvas resolution), so a CU and a WS look drawn by one hand.

### 14.4 2D acting on 12 fps
- Drawings change on 12 fps (`step12`); the camera, lights, steam, dust and rack focus move on 60 fps.
- Redraw a character canvas only when its pose parameters change.
- Pose-to-pose with rig options (`expr`, `headTilt`, `lookX/lookY`, arm and elbow angles, `blink`, `mouthOpen`, `bob`, `walkPhase`). Blend numbers between key poses.
- Big Brother's acting is small and slow: brows, eyes and a head tilt carry most of it. Big gestures are rare and mean something.
- Lip-sync only on his own lines: `mouthOpen` from voice RMS, stepped on 12 fps.

### 14.5 Depth layout (camera at +z, action plane at z ≈ 0)
| Layer | z | Content | Treatment |
|---|---|---|---|
| Background | −4 to −8 | Back wall, windows with dusk outside, far silhouettes | Toon, thin ink, fog |
| Mid | −1 to −3 | Counters, shelves, other tables, background people (cards) | Toon, ink, soft focus |
| **Action** | −0.3 to +0.3 | Big Brother, the person he notices, the table and key prop | Full ink, full contrast, in focus |
| Foreground | +0.5 to +1.2 | A chair back, a cup, a window frame edge | Dark, heavily blurred, ≤ 15% of frame |

At most 7 readable shapes in Mid + Action per shot.

### 14.6 Status
This is the v1 standard (2026-12-07); it has no approved render yet. Before the first video, render a **look test**: one AMBER MS and one SLATE PIVOT CU, with the face-luma and lens-hue targets from §7. Show it to the owner before building the full Short.
