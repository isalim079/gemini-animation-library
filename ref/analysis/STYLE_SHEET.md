# 2D Cinematic Style Sheet & Director Bible (Derived from Reference Study `0MX_fJAhmEE`)

> **Origin:** Reverse-engineered craft measurements from `ref/reference.mp4` (`1920×1080`, `24 fps`, `510.35 s`, `90` shots via `rea-video` + `ffmpeg` + `librosa` + K-means palette + visual review).
> **Target translation:** Original **2D flat/vector-gouache animation** (`1080×1920` Shorts @ `30 fps` or `60 fps`; `1920×1080` long-form @ `24 fps` or `30 fps`), H.264 + AAC 48 kHz.
> **Protected-file note:** Saved in `ref/analysis/STYLE_SHEET.md`. Existing channel `STYLE_SHEET.md` files were not modified.

---

## 1. Visual Look (Translating 3D CG + 2D Gouache Credits into Pure 2D)
- **What the reference actually is (visually verified):**
  - Shots `S001–S083` & `S089` (`80%` runtime): Pixar/Maya-grade **3D CG animated short** with warm-vs-cool motivated lighting, shallow optical depth-of-field, and atmospheric haze. *(Automated `rea-video` misclassified smooth CG as `ai_video`; visual inspection of `contact_sheet.jpg` confirms 3D CG.)*
  - Shots `S084–S088` (`19%` runtime, end credits): **2D flat/gouache painted illustration** — lineless warm silhouettes, soft paper texture, subtle steam curls, centered minimal sans-serif credits.
- **2D Translation Formula:**
  - **2.5D Layered Paper/Vector Diorama:** 4 depth planes (`L0` backlit window/sky haze, `L1` midground room/walls with 6–10 px Gaussian blur, `L2` crisp action plane — characters + hero food/prop, `L3` soft-blurred foreground table/door edge with 12–18 px blur).
  - **Linework:** Soft dark warm-plum/brown contour (`#26232B`, 0–3 px interior, 4–6 px outer at 1080p) or lineless painted shapes with crisp rim-light separation. Never pure `#000000` black.

---

## 2. Measured Palette (K-Means 5-Color per Emotional Act)
| Act / Mood | Primary Dark (Shadow) | Mid-Dark | Warm Midtone | Highlight / Key | Cool / Accent | Luma Contrast |
|---|---|---|---|---|---|---|
| **Act 1 — Warm Love / Childhood** (`0–60 s`) | `#26232B` (33%) | `#7E594A` (17%) | `#C28E69` (23%) | `#DECCB3` (16%) | `#798396` (10%) | **4.47 : 1** |
| **Act 2 — Distance / Late-Night Isolation** (`60–240 s`) | `#111216` (30%) | `#353131` (22%) | `#665244` (22%) | `#D1C4B8` (13%) | `#918579` (13%) | **6.83 : 1** |
| **Act 3 — Grief / Hospital / Stillness** (`240–390 s`) | `#221A1D` (27%) | `#503F41` (21%) | `#7A6F6D` (23%) | `#D9D4D6` (11%) | `#A29A9E` (18%) | **5.56 : 1** |
| **Act 4 — Reconciliation / 2D Gouache Resolve** (`390–510 s`) | `#665552` (39%) | `#7C6F6D` (23%) | `#9D908D` (19%) | `#D2C2AE` (15%) | `#B37E58` (5%) | **2.06 : 1** |

- **Shadow Rule:** Shadows are ALWAYS tinted cool slate (`#26232B`, `#111216`) or warm umber (`#503F41`, `#665552`), never neutral grey or `#000000`.
- **Accent Rule:** Reserve saturated warm gold/amber (`#C28E69` / `#B37E58`) strictly for **motivated food/hearth/window sunlight** so the viewer's eye lands on love and care first.

---

## 3. Lighting Recipes (2D Multiplane Implementation)
1. **Golden Afternoon Hearth (Warmth / Connection):**
   - Key: Directional window shaft from upper-left (`#DECCB3` @ 85% opacity, soft 18% bloom).
   - Rim: 4–6 px warm gold edge highlight on hair/shoulders facing window.
   - Shadow: Cool-plum cel shadow (`#26232B` @ 35% multiply) on far side of face/body.
2. **Isolated Overhead Pool (Loneliness / Routine):**
   - Key: Tight overhead cone (`#C28E69` @ 70%) illuminating ONLY the table/plate/character's hands.
   - Ambient/Fill: Deep night slate (`#111216` @ 65%) swallowing background walls; vignette `28%` dark corners.
   - Practical: Subtle blue-white stove flame or fridge/window glow (`#798396`) on one cheek for warm/cool split.
3. **Overcast / Hospital Cool (Grief / Pause):**
   - Key: Soft diffused side-window (`#D9D4D6`), zero harsh shadows, desaturated midtones (`#7A6F6D`), contrast `5.5:1`.
4. **Depth Faking in 2D:**
   - Atmospheric haze gradient (`#DECCB3` or `#798396` @ 12–18% opacity) between `L1` and `L2`.
   - Soft contact shadow ellipse (`#111216` @ 45% opacity, 14 px blur) under every plate, bowl, and foot.
   - Fine film grain (`2–3%` luma noise at mux) + subtle vignette (`15–25%`).

---

## 4. Camera Rules (Measured from 90 Shots)
- **Move Distribution (`rea-video`):** Smooth motivated moves (slow push-in / dolly / drift) `~58%`, static holds (subject acts inside locked frame) `~28%`, planar pan/zoom `~14%`.
- **Move Speed:** Slow push-in `1.5–2.8%` scale per second (`0.06–0.11%` per frame @ 24 fps). Never whip-pan during emotional beats.
- **Framing:** Rule-of-thirds eye-line at `33–40%` from top; `12–18%` headroom on MCU/CU; foreground food/prop occupies bottom `20–30%` as an anchor.
- **Safe Zones (9:16 Shorts adaptation):** Keep faces & hero props inside `y = 260–1320 px`, `x = 90–990 px` (leaving `y = 1340–1520 px` clear if captions are enabled).

---

## 5. Motion Rules (Frames @ 24 fps / 30 fps)
- **Drawing Cadence:** Ordinary character acting on twos (`12 fps` @ 24 fps, `15 fps` @ 30 fps); smooth camera moves, steam, particles, and eye blinks evaluated on ones.
- **Easing Curves:**
  - Camera push/pan: Cubic `ease-in-out`, `12–18 frames` ease-in, `18–24 frames` ease-out (ease-out ≥ `1.3×` ease-in).
  - Character gesture (reaching for plate, head turn): `3–4 frames` anticipation → `6–10 frames` action → `2–3 frames` subtle overshoot (`1.03×`) → `6–8 frames` settle.
- **Parallax Speed Ratios:** `L0` sky/backdrop `0.15×` · `L1` far room `0.45×` · `L2` action plane `1.00×` · `L3` foreground blurred edge `1.35×`.
- **Purposeful Holds:** Emotional beats hold `1.5–3.8 s` (`36–90 frames` @ 24 fps) with ONLY micro-motion (blinking, rising steam, breathing `±1.2%` vertical scale at `0.35 Hz`).

---

## 6. Transition Grammar (Measured from 90 Shots)
- **Default (`~88%` of cuts):** Clean **hard cut** (`0 frames`) motivated by action, eyeline, or musical phrase.
- **Time Passage (`S044`, `S081–S083`, `S085–S088`):** Soft **cross-dissolve** (`0.7–0.8 s` = `17–19 frames` @ 24 fps / `21–24 frames` @ 30 fps).
- **Act Boundary (`S057`, `S066`, `S080`, `S084`):** **Fade-through-black** (`0.8–3.9 s`).
- **Memory/Shock Shift (`S064`):** Brief **defocus/blur transition** (`0.4 s` = `10 frames` @ 24 fps).
- **Flow Chain Pattern:** `[Act 1 Warm Montage: hard cuts every 2.5–5.0s]` → `[Fade-through 0.8–3.6s]` → `[Act 2 Distance: slower 3.5–12s holds]` → `[Blur 0.4s / Fade 0.8s]` → `[Act 3 Climax: long 8–34s uninterrupted emotional holds]` → `[Dissolve 0.8s × 4]` → `[Act 4 Resolve: 2D warm cards + soft fade out]`.

---

## 7. Pacing Curve (Measured)
- **Full-film stats (`90` shots, `510.35 s`):** Mean shot length `5.67 s` (`scdet` major-scene avg `9.45 s`, median `3.62 s`), `1.74` cuts per 10 s overall.
- **Act-by-Act Acceleration/Deceleration:**
  - **Hook (`0–60 s`):** `2.0` cuts / 10 s (avg `5.0 s`, brisk visual setup).
  - **Build (`60–240 s`):** `1.83` cuts / 10 s (avg `5.5 s`, montage of years passing).
  - **Peak (`240–390 s`):** `0.53` cuts / 10 s (long `12–34 s` holds — *never* cut away from grief/reconciliation!).
  - **Resolve (`390–510 s`):** `0.08–0.4` cuts / 10 s (slow `0.8 s` dissolves, calm exhale).
- **Shorts Adaptation (45–75 s):** Scale the same ratio: Hook `2.5–3.5 s`/shot → Build `3.0–4.5 s`/shot → Peak `6.0–10.0 s` unbroken hold → Resolve `4.0–6.0 s` hold.

---

## 8. Audio, Music, Voice & Cue Sheet Rules (Measured)
- **Reference Measurements:**
  - Loudness: **`-20.8 LUFS`** (theatrical), True Peak **`-1.8 dBTP`**, LRA **`15.2 LU`** (for YouTube Shorts delivery, master to **`-14.0 LUFS ± 0.5`**, **`≤ -1.5 dBTP`**, LRA `6–9 LU`).
  - Spectral Balance: `0.3%` sub (`20–80 Hz`), `20.9%` low (`80–250 Hz`), **`73.6%` mid (`250–2000 Hz` — warm piano/strings/foley core!)**, `4.9%` high-mid, `0.2%` air; centroid `1474 Hz`, 95% rolloff `5148 Hz`.
  - Music: **`90.7 BPM`**, **D major**, acoustic piano + warm strings + light woodwind/harp, active **`86%`** of runtime (`1.5–493.2 s`), stops completely for **7 measured silence drops** (`1.4–5.8 s` at `≤ -42 dB`) before emotional turns!
  - SFX: `100` hits (`48` distinct physical Foley sounds: ceramic clinks, stove click/whoosh, footsteps, door latch, gentle cloth/paper), `1.89` onsets/s, **`39.6%`** of cuts land within `±2 frames` (`±83 ms`) of an acoustic onset.
- **Voice Direction (When Using Dialogue/VO):**
  - Reference is **wordless** (pure music + Foley + expression). If your channel adds dialogue, keep it sparse (`≤ 12` short lines/min), intimate close-mic (`-2 dB` for narrator), duck music `-10 to -14 dB` under speech, and keep `1.5–3.5 s` **music-and-voice silence** before the climax turn.
- **Cue Sheet Template (`cue_sheet.csv`):** `time_s | sound_event | layer (room/amb/foley/music/voice) | level_db | sync_visual_frame`.

---

## 9. Captions / On-Screen Text
- **Reference:** Zero dialogue captions during the story (`0:00–6:48`). End credits (`6:48–8:30`) use clean light-weight centered sans-serif, `#FFF8EC` @ `90%`, `28–36 px` @ 1080p, letter-spacing `+3 px`, zero harsh drop-shadow.
- **Shorts Adaptation (when dialogue is present):** Nunito ExtraBold `60–64 px`, `#FFF8EC` with `5–6 px` `#1C120F` stroke, `y = 1320–1450 px`, 1–3 words per pop or phrase settle (`100 ms` ease-out), single `#FFC400` gold emphasis word per sentence, never over faces or hero prop.

---

## 10. QA Checklist (Step 12 Targets)
- [ ] Average shot length matches target curve (Hook faster → Peak longest unbroken hold)
- [ ] Palette K-means matches warm-key (`#C28E69`/`#DECCB3`) vs cool-shadow (`#26232B`/`#111216`), zero `#000000` shadows
- [ ] Integrated loudness `-14.0 LUFS ± 0.5`, True Peak `≤ -1.5 dBTP`, `0` clipped samples
- [ ] At least `1–2` designed silence drops (`≥ 1.2 s` at room-tone floor) before emotional peak
- [ ] Muted watch test passes (full emotional arc readable with sound off)
- [ ] Audio-only listen test passes (Foley contacts + music swells carry the arc)

---

## 11. Do Not Copy List
- **Never copy** from `0MX_fJAhmEE` (*Let's Eat*): its characters (mother/daughter designs, hair clip, clothing), its exact plot beats/settings (Chinese-American restaurant/hospital/altar), its title, its original music recording, its sound files, or any Anamon Studios footage/logos. Clone **only** the lighting ratios, pacing curve, camera restraint, warm/cool color grammar, and Foley-driven silence discipline.
