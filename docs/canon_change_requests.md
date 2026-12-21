# Canon Change Requests (agents write here; the owner decides)

Protected files (`docs/canon/PROTECTED_FILES.txt`) are edited only after the owner says yes.
When an agent finds a rule that is wrong, missing or causing failures, it asks the owner. If the owner can't answer right away, it **appends** an entry below.
Agents never delete or rewrite earlier entries.

To apply an accepted request, the owner edits the file or tells an agent: "yes, apply request #N".

## Template

```markdown
### #<n> — <short title>
- Date / agent: 2026-12-07 / <model name>
- File and section: <channel>/STYLE_SHEET.md §<n>
- Current rule: "<exact quote>"
- Proposed rule: "<exact new text>"
- Why (evidence): <the still, render log, QA number or user feedback that proves it>
- Status: open | accepted | rejected (owner fills this in)
```

## Requests

_(none yet)_


## Channel configuration requests (Stage 1)

### #1 — Channel precedence and config lookup

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: The current entry point lists the read order. Explicit precedence and config paths route the checked settings to their own channel.

#### AGENTS.md

~~~diff
--- AGENTS.md
+++ AGENTS.md
@@ -11,0 +12,8 @@
+
+A channel's style sheet overrides these defaults for that channel. Read the owner's explicit production instructions first. Validate delivery against the channel config where one is listed.
+
+| Channel | Style sheet | Delivery config | Allowed skills |
+|---|---|---|---|
+| MindFable | `mind_fable/STYLE_SHEET.md` | `mind_fable/channel.json` | See the MindFable sheet's Pipeline and skills section. |
+| Big Brother | `big_brother/STYLE_SHEET.md` | `big_brother/channel.json` | See the Big Brother sheet's Pipeline and skills section. |
+| Tiny Transistor | `tiny_transistor/STYLE_SHEET.md` | Use its style sheet. | Use its existing style sheet and guide. |
~~~


### #2 — Name the Big Brother style sheet

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: The workspace map points to a guide and voice directory absent from this checkout. Big Brother's revision 2 sheet contains both specifications.

#### AGENTS.md

~~~diff
--- AGENTS.md
+++ AGENTS.md
@@ -27 +27 @@
-- **`big_brother/`**: `@bigBrother079`. `characters/`, `STYLE_GUIDE.md`, `voice_profile/`, `research/`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
+- **`big_brother/`**: `@bigBrother079`. `characters/`, `STYLE_SHEET.md` (includes voice direction), `research/`, `output_video` (link), `stories/<rev>_<dd-mmm-yy>_<slug>/`.
~~~


### #3 — Look up native delivery fps

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: The fixed vertical 60 fps default masks the requested per-format rates and the established local Blender pipeline.

#### AGENTS.md

~~~diff
--- AGENTS.md
+++ AGENTS.md
@@ -36 +36 @@
-- three.js, 1080×1920, 60 fps native, deterministic `window.render(t)`, 1:1 numeric camera.
+- Use the channel's native delivery resolution and the frame rate for the target format in its `channel.json`. Where the channel has no config, use its style sheet. In the three.js workflow, use deterministic `window.render(t)` and a 1:1 numeric camera.
~~~


### #4 — MindFable 30 fps and equivalent timing

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: 15 drawings/s gives uniform two-frame holds and stays closer to 12 drawings/s than 10 fps. Three-frame holds at 10 fps are an option only if the owner wants a more pronounced stepped look. Preserve seconds as the timing reference and round picture durations to whole frames as needed. #6 supplies separate audio sync wording.

#### mind_fable/STYLE_SHEET.md

~~~diff
--- mind_fable/STYLE_SHEET.md
+++ mind_fable/STYLE_SHEET.md
@@ -17,2 +17,2 @@
-| Shorts | 1080×1920, 60 fps, 18–35 s (illusion loops may be 18 s) |
-| Long-form | 1920×1080, 60 fps (master guide §19) |
+| Shorts | 1080×1920, 30 fps, 18–35 s (illusion loops may be 18 s) |
+| Long-form | 1920×1080, 30 fps (master guide §19) |
@@ -80 +80 @@
-- Nine presets with full values in master guide §6.3: NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (2-frame flash, exposure 1.45) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12 over 1.2 s) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical `#FFC48A` mandatory).
+- Nine presets with full values in master guide §6.3: NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (1-frame rise at 30 fps (about 33 ms), exposure 1.45) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12 over 1.2 s) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical `#FFC48A` mandatory).
@@ -115 +115 @@
-- Output folder `output_video/mind_fable/<rev>_<dd-mmm-yy>_<slug>/`: `<Title>.mp4` (1080×1920, 60 fps), `Cover.jpg` (1080×1920, ≤ 3 hook words + Zico + focal visual inside y 480–1460), `publish_guide.md`, `CREDITS.md`, `cues_report.json`. Symlink the `.mp4` and `Cover.jpg` into the story folder.
+- Output folder `output_video/mind_fable/<rev>_<dd-mmm-yy>_<slug>/`: `<Title>.mp4` (1080×1920, 30 fps), `Cover.jpg` (1080×1920, ≤ 3 hook words + Zico + focal visual inside y 480–1460), `publish_guide.md`, `CREDITS.md`, `cues_report.json`. Symlink the `.mp4` and `Cover.jpg` into the story folder.
@@ -163 +163 @@
-- A card is never seen more than **20° off-axis** (25° for one passing frame). Beyond that, swap to another drawing (profile view), never orbit further.
+- A card is never seen more than **20° off-axis** (25° for one passing frame at 30 fps, when needed). Beyond that, swap to another drawing (profile view), never orbit further.
@@ -169 +169 @@
-- **Drawings on 12 fps.** Redraw a character canvas only when its pose parameters change (at most 12 times a second). Canvas size follows on-screen height (256 / 512 / 1024 / 2048 px tall, 15% hysteresis).
+- **Drawings on 15 fps with two-frame holds.** Redraw a character canvas only when its pose parameters change (at most 15 times a second). Canvas size follows on-screen height (256 / 512 / 1024 / 2048 px tall, 15% hysteresis).
@@ -175 +175 @@
-- **Mouths** are replacement drawings (3–4 shapes) driven by voice RMS, stepped on 12 fps, only on Zico's own lines.
+- **Mouths** are replacement drawings (3–4 shapes) driven by voice RMS, stepped on 15 fps, only on Zico's own lines.
~~~

#### mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md

~~~diff
--- mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md
+++ mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md
@@ -27 +27 @@
-| Frames | Output is **60 fps**. "f" means output frames: 1 f = 16.7 ms. Character drawings step at **12 fps**, so each drawing is held 5 output frames. |
+| Frames | Output is **30 fps**. "f" means output frames. 1 f is about 33.3 ms. Character drawings step at **15 fps**, with each drawing held for two output frames. |
@@ -33 +33 @@
-| Frame | **1080 × 1920, 9:16, 60 fps** for Shorts; **1920 × 1080, 16:9, 60 fps** for long-form (§19) |
+| Frame | **1080 × 1920, 9:16, 30 fps** for Shorts; **1920 × 1080, 16:9, 30 fps** for long-form (§19) |
@@ -240 +240 @@
-  - Breath: card scale y 1.000 ↔ 1.012, period 3.2 s, stepped at 12 fps.
+  - Breath: card scale y 1.000 ↔ 1.012, period 3.2 s, stepped at 15 fps.
@@ -249 +249 @@
-| Walk | step 0.50 s = 6 drawings @12 fps | stride 0.22 H; speed 0.44 H/s; bob 0.025 H; hair and drawstrings lag 1 drawing |
+| Walk | step 0.50 s (alternate 7 and 8 drawings per repeated step at 15 fps) | stride 0.22 H; speed 0.44 H/s; bob 0.025 H; hair and drawstrings lag 1 drawing |
@@ -252 +252 @@
-| Turn around | 2 drawings (0.17 s) | `scale.x` flip between the front and back drawings. **Never** `rotation.y` (it shows the card edge-on). |
+| Turn around | 2–3 drawings (about 0.13–0.20 s) | `scale.x` flip between the front and back drawings. **Never** `rotation.y` (it shows the card edge-on). |
@@ -544 +544 @@
-| SHOCK (peak frame) | 245–252 | any | — | any (≤ 6 frames) |
+| SHOCK (peak frame) | 245–252 | any | — | any (≤ 3 frames (100 ms)) |
@@ -549 +549 @@
-**Gold invariance:** the hoodie must stay recognisably `#F4B400` under every preset except the 6 SHOCK peak frames. If it drifts, adjust the card tint (§6.6), never the hoodie colour.
+**Gold invariance:** the hoodie must stay recognisably `#F4B400` under every preset except the up to 3 SHOCK peak frames. If it drifts, adjust the card tint (§6.6), never the hoodie colour.
@@ -572 +572 @@
-| **SHOCK** (event) | Exposure 1.00 → 1.45 in **2 f**; decay back with τ = 0.18 s. Background saturation 1.0 → 0.55 in 2 f, recovering over 0.6 s. Vignette 0.10 → 0.45 closing over 0.40 s. Bloom peak only during the first 6 f. Max 2 per Short. |
+| **SHOCK** (event) | Exposure 1.00 → 1.45 in **1 f (about 33 ms)**; decay back with τ = 0.18 s. Background saturation 1.0 → 0.55 in 1 f, recovering over 0.6 s. Vignette 0.10 → 0.45 closing over 0.40 s. Bloom peak only during the first 3 f (100 ms). Max 2 per Short. |
@@ -611 +611 @@
-| Frame rate | 60 fps. Camera, light, focus and particles update every frame. Character drawings step at 12 fps. |
+| Frame rate | 30 fps. Camera, light, focus and particles update every frame. Character drawings step at 15 fps. |
@@ -646 +646 @@
-| `PUSH_SNAP` | −35 to −50 %d (optionally FOV −15%) | **0.20–0.35 s (12–21 f)** | `easeOutExpo` | 10% / 90% | Realization, shock. Max 2 per Short. Always followed by a 0.8–1.5 s hold. |
+| `PUSH_SNAP` | −35 to −50 %d (optionally FOV −15%) | **0.20–0.35 s (about 6–11 f)** | `easeOutExpo` | 10% / 90% | Realization, shock. Max 2 per Short. Always followed by a 0.8–1.5 s hold. |
@@ -686 +686 @@
-| `impact` | 0.8° peak (positional 0.004·d) | 18 Hz | exponential decay τ = 0.15 s, 6–10 f | Physical impact, SHOCK. Max 2 per Short. |
+| `impact` | 0.8° peak (positional 0.004·d) | 18 Hz | exponential decay τ = 0.15 s, 3–5 f (100–167 ms) | Physical impact, SHOCK. Max 2 per Short. |
@@ -767 +767 @@
-| `MIND_DIVE` | Entering the Mind Room | Signature transition from outside behaviour to inner process | 24 → 20° / 2.35 → 0.12 | dolly into the forehead, `easeInExpo` for 0.6 s, then a white-gold flash for 2 f, then arrival in the Mind Room with `easeOutCubic` over 0.5 s | 1.2 s total / 1.6 s | Max 1 per Short (2 in long-form per chapter); never as a decorative transition |
+| `MIND_DIVE` | Entering the Mind Room | Signature transition from outside behaviour to inner process | 24 → 20° / 2.35 → 0.12 | dolly into the forehead, `easeInExpo` for 0.6 s, then a white-gold flash for 1 f (about 33 ms), then arrival in the Mind Room with `easeOutCubic` over 0.5 s | 1.2 s total / 1.6 s | Max 1 per Short (2 in long-form per chapter); never as a decorative transition |
@@ -779 +779 @@
-1. Gaze moves to the camera over 2 drawings (0.17 s).
+1. Gaze moves to the camera over 2–3 drawings (about 0.13–0.20 s).
@@ -790,3 +790,3 @@
-- **Characters are animated pose-to-pose and stepped at 12 fps.** A drawing is held 5 output frames (60 fps).
-- **Camera, light, focus, particles, the Gold Thread and caption pops are smooth at 60 fps** ("characters step, everything else glides").
-- Exception: fast actions (a whip of the head, a fall, a smear) may run **on ones at 60 fps for ≤ 6 frames**.
+- **Characters are animated pose-to-pose and stepped at 15 fps.** Hold each drawing for two output frames at 30 fps.
+- **Camera, light, focus, particles, the Gold Thread and caption pops are smooth at 30 fps** ("characters step, everything else glides").
+- Exception: fast actions (a whip of the head, a fall, a smear) may run **on ones at 30 fps for ≤ 3 frames (100 ms)**.
@@ -796,2 +796,2 @@
-### 8.2 Timing table (60 fps output; 12-fps drawings)
-| Action class | Seconds | Output frames | Drawings @12 | MindFable notes |
+### 8.2 Timing table (30 fps output, 15 fps drawings)
+| Action class | Seconds | Output frames | Drawings @15 | MindFable notes |
@@ -799,5 +799,5 @@
-| Eye dart | 0.08–0.12 | 5–7 | 1 | Gaze leads the head by 1 drawing |
-| Blink | 0.15–0.20 | 9–12 | 2–3 (close, closed, open) | §8.4 |
-| **Micro reaction** (brow flick, small mouth change) | 0.12–0.25 | 7–15 | 1–3 | No anticipation needed |
-| **Small reaction** (head turn, expression change) | 0.25–0.45 | 15–27 | 3–5 | 1-drawing anticipation (opposite dip), overshoot 4–6°, settle 0.15 s |
-| **Reaction delay** (stimulus → Zico notices) | 0.20–0.35 | 12–21 | — | The viewer must see the stimulus *before* Zico reacts |
+| Eye dart | 0.08–0.12 | 3–4 | 1–2 | Gaze leads the head by 1 drawing |
+| Blink | 0.15–0.20 | 5–6 | 2–3 (close, closed, open) | §8.4 |
+| **Micro reaction** (brow flick, small mouth change) | 0.12–0.25 | 4–8 | 2–4 | No anticipation needed |
+| **Small reaction** (head turn, expression change) | 0.25–0.45 | 8–14 | 4–7 | 1-drawing anticipation (opposite dip), overshoot 4–6°, settle 0.15 s |
+| **Reaction delay** (stimulus → Zico notices) | 0.20–0.35 | 6–11 | — | The viewer must see the stimulus *before* Zico reacts |
@@ -805,5 +805,5 @@
-| **Major reaction / take** | 1.0–1.8 total | 60–108 | — | anticipation 0.15–0.25 s · action 0.10–0.20 s (ones allowed) · hold 0.5–1.0 s · settle 0.3–0.5 s |
-| Gesture (point, explain) | rise 0.30 + overshoot 0.08 + hold ≥ 0.6 | — | 4–5 + hold | One gesture per narration clause, maximum |
-| Pick up / put down an object | 0.6–0.9 | 36–54 | 7–11 | Anticipation reach + weight settle |
-| Staggered group entrance | 0.4–0.6 between characters | 24–36 | — | Never all characters move on the same frame |
-| Sit / stand | 0.8–1.2 | 48–72 | 10–14 | Squash on the seat contact (0.92 for 1 drawing) |
+| **Major reaction / take** | 1.0–1.8 total | 30–54 | — | anticipation 0.15–0.25 s · action 0.10–0.20 s (ones allowed) · hold 0.5–1.0 s · settle 0.3–0.5 s |
+| Gesture (point, explain) | rise 0.30 + overshoot 0.08 + hold ≥ 0.6 | — | 6 + hold | One gesture per narration clause, maximum |
+| Pick up / put down an object | 0.6–0.9 | 18–27 | 9–14 | Anticipation reach + weight settle |
+| Staggered group entrance | 0.4–0.6 between characters | 12–18 | — | Never all characters move on the same frame |
+| Sit / stand | 0.8–1.2 | 24–36 | 12–18 | Squash on the seat contact (0.92 for 1 drawing) |
@@ -811 +811 @@
-| Idle weight shift | 0.6 | 36 | 7 | Every 4–7 s |
+| Idle weight shift | 0.6 | 18 | 9 | Every 4–7 s |
@@ -818 +818 @@
-| **Follow-through and overlap** | Hair tufts, drawstrings, hood and backpack lag 1 drawing (0.083 s) and overshoot 5–10% before settling over 2 drawings |
+| **Follow-through and overlap** | Hair tufts, drawstrings, hood and backpack lag 1 drawing (about 0.067 s) and overshoot 5–10% before settling over 2 drawings |
@@ -839 +839 @@
-  - mouth openness from voice RMS, sampled per 12-fps drawing;
+  - mouth openness from voice RMS, sampled per 15-fps drawing;
@@ -882 +882 @@
-- **Snap:** 1 frame, two ends recoil over 0.4 s.
+- **Snap:** 1 output frame at 30 fps, two ends recoil over 0.4 s.
@@ -997 +997 @@
-| **Whoosh** | Short air movement | −18 to −12 dB | HPF 150 Hz, no sub | 0.25–0.6 s, peak 2 f before the cut | Max 1 per 6 s, only on camera moves ≥ 0.3 s or WHIP | Never on plain hard cuts; never two in a row |
+| **Whoosh** | Short air movement | −18 to −12 dB | HPF 150 Hz, no sub | 0.25–0.6 s, peak about 33 ms before the cut | Max 1 per 6 s, only on camera moves ≥ 0.3 s or WHIP | Never on plain hard cuts; never two in a row |
@@ -1228 +1228 @@
-- **Pop:** scale 0.86 → 1.06 → 1.00 over **0.14 s (8 f)**, `easeOutBack(1.4)`; opacity 0 → 1 over 0.06 s.
+- **Pop:** scale 0.86 → 1.06 → 1.00 over **0.14 s (about 4 f)**, `easeOutBack(1.4)`; opacity 0 → 1 over 0.06 s.
@@ -1273 +1273 @@
-- on narration clause boundaries ±2 f;
+- on narration clause boundaries within about 33 ms;
@@ -1372 +1372 @@
-| `actors/zicoCard` | Draws `drawZico` into a canvas sized to on-screen height (LOD steps 256/512/1024/2048 px tall); redraws **only when the drawing parameters change** (12 fps max) | `setPose(params)`, `update(t, camera)` |
+| `actors/zicoCard` | Draws `drawZico` into a canvas sized to on-screen height (LOD steps 256/512/1024/2048 px tall); redraws **only when the drawing parameters change** (15 fps max) | `setPose(params)`, `update(t, camera)` |
@@ -1421 +1421 @@
-  format: { kind: 'short' | 'long'; width: 1080 | 1920; height: 1920 | 1080; fps: 60; duration: number };
+  format: { kind: 'short' | 'long'; width: 1080 | 1920; height: 1920 | 1080; fps: 30; duration: number };
@@ -1479 +1479 @@
-  "format": { "kind": "short", "width": 1080, "height": 1920, "fps": 60, "duration": 31.5 },
+  "format": { "kind": "short", "width": 1080, "height": 1920, "fps": 30, "duration": 31.5 },
@@ -1557 +1557 @@
-   - shot durations snap to word boundaries (a cut lands within ±2 f of a clause end);
+   - shot durations snap to word boundaries (a cut lands within about 33 ms of a clause end);
@@ -1565,2 +1565,2 @@
-7. **Render:** lemo `video.mjs --size 1080x1920 --fps 60` (workers 2–3).
-8. **Audio:** `engine/audio/mix.py timeline.json` builds the stems (voice, music, SFX, ambience, room tone), then mux with lemo `mux.sh … 60 [grain]` (two-pass −14 LUFS).
+7. **Render:** lemo `video.mjs --size 1080x1920 --fps 30` (workers 2–3).
+8. **Audio:** `engine/audio/mix.py timeline.json` builds the stems (voice, music, SFX, ambience, room tone), then mux with lemo `mux.sh … 30 [grain]` (two-pass −14 LUFS).
@@ -1580 +1580 @@
-  "fps": 60, "duration": 31.5,
+  "fps": 30, "duration": 31.5,
@@ -1596 +1596 @@
-Render budget target: **≤ 120 ms per frame** on Apple M4 (Metal ANGLE), so a 33 s Short (1,980 frames) renders in about 4 minutes per worker.
+Render budget target: **≤ 120 ms per frame** on Apple M4 (Metal ANGLE), so a 33 s Short (990 frames) renders in about 2 minutes per worker.
@@ -1792 +1792 @@
-- [ ] `<Title>.mp4` (1080 × 1920, 60 fps, H.264 high, CRF 16–18, AAC 48 kHz ≥ 256 kbps), `.srt`, `Cover.jpg`, `CREDITS.md` (all third-party assets and licences, Salamander credit if piano), `publish_guide.md`
+- [ ] `<Title>.mp4` (1080 × 1920, 30 fps, H.264 high, CRF 16–18, AAC 48 kHz ≥ 256 kbps), `.srt`, `Cover.jpg`, `CREDITS.md` (all third-party assets and licences, Salamander credit if piano), `publish_guide.md`
~~~

#### mind_fable/MINDFABLE_REFERENCE_CARD.md

~~~diff
--- mind_fable/MINDFABLE_REFERENCE_CARD.md
+++ mind_fable/MINDFABLE_REFERENCE_CARD.md
@@ -9 +9 @@
-- **Units:** 1 unit = Zico height. 1080 × 1920, 60 fps. Characters step at 12 fps; camera, light and fx move smoothly at 60 fps. Neutral tone mapping.
+- **Units:** 1 unit = Zico height. 1080 × 1920, 30 fps. Characters step at 15 fps with two-frame holds; camera, light and fx move smoothly at 30 fps. Neutral tone mapping.
@@ -43 +43 @@
-- **Presets:** NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (2-frame flash, exposure 1.45, τ 0.18 s) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical is mandatory).
+- **Presets:** NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (1-frame rise at 30 fps (about 33 ms), exposure 1.45, τ 0.18 s) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical is mandatory).
@@ -58 +58 @@
-- Pose-to-pose on 12 fps drawings. Blend poses; never switch them inside an `if`.
+- Pose-to-pose on 15 fps drawings. Blend poses; never switch them inside an `if`.
~~~


### #5 — Big Brother 30 fps and caption timing

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: D1 sets the delivery rate. Drawing on twos gives uniform holds. Converting visual caption effects preserves the existing Shorts durations. The long-form two-frame opacity transition at 24 fps is about 83 ms, so its nearest 30 fps equivalent is three frames (100 ms). #6 covers audio and contact sync.

#### big_brother/STYLE_SHEET.md

~~~diff
--- big_brother/STYLE_SHEET.md
+++ big_brother/STYLE_SHEET.md
@@ -54,2 +54,2 @@
-| Long-form YouTube | 1920×1080, native 24 fps, 16:9, progressive, SDR Rec.709. Start a new production pipeline with a 60–90 second pilot, then a 3–5 minute repeatable episode. Produce a requested 15–30 minute story scene by scene and preserve the intended runtime. |
-| Shorts or Reels | 1080×1920, native 60 fps, 9:16, progressive, SDR Rec.709. Recompose for the vertical frame and preview platform overlays. |
+| Long-form YouTube | 1920×1080, native 30 fps, 16:9, progressive, SDR Rec.709. Start a new production pipeline with a 60–90 second pilot, then a 3–5 minute repeatable episode. Produce a requested 15–30 minute story scene by scene and preserve the intended runtime. |
+| Shorts or Reels | 1080×1920, native 30 fps, 9:16, progressive, SDR Rec.709. Recompose for the vertical frame and preview platform overlays. |
@@ -58 +58 @@
-**Format precedence.** Long-form is 1920×1080 at native 24 fps. Shorts and Reels are 1080×1920 at native 60 fps. A story file or director script that asks for another frame rate, true-peak value or lip-sync tolerance is overruled by this sheet unless the owner says otherwise. The three.js 60 fps rule in AGENTS.md applies to vertical Shorts. Rewrite live-action language in a script (lens millimetres, skin gradients, lens reflections of a light source) into this sheet's drawn language: FOV or orthographic scale, cel shadow, small lens highlights.
+**Format precedence.** Long-form is 1920×1080 at native 30 fps. Shorts and Reels are 1080×1920 at native 30 fps. A story file or director script that asks for another frame rate, true-peak value or lip-sync tolerance is overruled by this sheet unless the owner says otherwise. Use the delivery settings in `big_brother/channel.json` for both formats. Rewrite live-action language in a script (lens millimetres, skin gradients, lens reflections of a light source) into this sheet's drawn language: FOV or orthographic scale, cel shadow, small lens highlights.
@@ -94 +94 @@
-- **Pose order.** Starting pose → anticipation → action → contact → follow-through → settle. Check the outline at each key. Use stepped drawings on twos for ordinary 24 fps acting where they read, and on ones for variable hand contact, fast change, or an acting close-up that needs them. In a 60 fps Short, 12 fps drawings hold for five frames. Evaluate camera, ambient effects, and continuous motion at 60 fps. Use deliberate holds and arcs so a higher frame rate preserves movement the animator actually designed.
+- **Pose order.** Starting pose → anticipation → action → contact → follow-through → settle. Check the outline at each key. Use stepped drawings on twos for ordinary 30 fps acting (15 drawings per second) where they read, and on ones for variable hand contact, fast change, or an acting close-up that needs them. In a 30 fps Short, 15 fps drawings hold for two frames. Evaluate camera, ambient effects, and continuous motion on every delivery frame. Use deliberate holds and arcs to preserve the designed movement.
@@ -211 +211 @@
-| Movement | Static subtitle blocks or a two-frame opacity transition in a burned version. | Phrase appears all at once and settles once. Optional emphasis on one meaningful word, synced to its audible onset. |
+| Movement | Static subtitle blocks or a three-frame opacity transition at 30 fps in a burned version. | Phrase appears all at once and settles once. Optional emphasis on one meaningful word, synced to its audible onset. |
@@ -214,2 +214,2 @@
-- **Exact Shorts animation.** At cue start place the block at its final x with y offset **+10 px**, scale **0.98**, opacity **0.80**. Over **6 frames at 60 fps** ease out to y offset 0, scale 1.00 and opacity 1.00. Hold the position. On the chosen stressed word, change its color to **#FFC400** at its actual spoken onset. If a scale accent is appropriate, use **1.04** for 4 frames and ease back to **1.00** over the next 4 frames around its fixed center. Reserve spacing at the 1.04 size. Keep the whole phrase readable. Replace the block on the next cue. Use a 4-frame fade at an isolated end only if it still reads.
-- **Timing and placement.** Start visible text within 80 ms of the actual first word. Set a highlight within one delivery frame of the reviewed word timing when a highlight is used. Read each block aloud while it is displayed. Preserve names and clauses at line breaks. Frame the action to protect the caption region. If a layout must move, change at a clean shot boundary and recheck the block for hand, face and title overlap with platform UI visible.
+- **Exact Shorts animation.** At cue start place the block at its final x with y offset **+10 px**, scale **0.98**, opacity **0.80**. Over **100 ms (3 frames at 30 fps)** ease out to y offset 0, scale 1.00 and opacity 1.00. Hold the position. On the chosen stressed word, change its color to **#FFC400** at its actual spoken onset. If a scale accent is appropriate, use **1.04** for 2 frames (about 67 ms) and ease back to **1.00** over the next 2 frames around its fixed center. Reserve spacing at the 1.04 size. Keep the whole phrase readable. Replace the block on the next cue. Use a 2-frame fade at an isolated end only if it still reads.
+- **Timing and placement.** Start visible text within 80 ms of the actual first word. Set a highlight on the delivery frame nearest the reviewed word timing when a highlight is used. Read each block aloud while it is displayed. Preserve names and clauses at line breaks. Frame the action to protect the caption region. If a layout must move, change at a clean shot boundary and recheck the block for hand, face and title overlap with platform UI visible.
@@ -233 +233 @@
-Defaults for delivery are H.264 MP4, yuv420p, SDR Rec.709, AAC stereo 48 kHz, and fast-start. Preserve an uncompressed or lossless stereo master when practical. Test the MP4 on a standard player. Record measured resolution, frame rate, frame count, duration, video/audio codecs, file size, integrated loudness, true peak, clipped samples, cue evidence, caption QA, and earshot verdict. Include exact file paths and specific gaps for checks you could not perform. For a 24 fps cut, one frame is about 41.7 ms. For 60 fps, one frame is about 16.7 ms.
+Defaults for delivery are H.264 MP4, yuv420p, SDR Rec.709, AAC stereo 48 kHz, and fast-start. Preserve an uncompressed or lossless stereo master when practical. Test the MP4 on a standard player. Record measured resolution, frame rate, frame count, duration, video/audio codecs, file size, integrated loudness, true peak, clipped samples, cue evidence, caption QA, and earshot verdict. Include exact file paths and specific gaps for checks you could not perform. At 30 fps, one delivery frame is about 33.3 ms. Record audio sync offsets in milliseconds.
~~~


### #6 — Use sample-based audio sync tolerance

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: One 30 fps frame is 33.3 ms. Rounding a 48 kHz sample time gives about 0.021 ms resolution and supports a ±17 ms tolerance. This explicitly tightens the previous Big Brother long-form one-frame limit.

#### mind_fable/STYLE_SHEET.md

~~~diff
--- mind_fable/STYLE_SHEET.md
+++ mind_fable/STYLE_SHEET.md
@@ -99 +99 @@
-- Visual event → material SFX on the frame (±1 f). Emotion → breath, heartbeat or drop-out. Realization → idea tick. Transition → short whoosh ending on the cut, or J/L sound.
+- Visual event → material SFX within ±17 ms of the event, placed at the nearest audio sample. Emotion → breath, heartbeat or drop-out. Realization → idea tick. Transition → short whoosh ending on the cut, or J/L sound.
~~~

#### mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md

~~~diff
--- mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md
+++ mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md
@@ -994 +994 @@
-| **Footsteps** | Per surface: wood, tile, carpet, street | −20 to −14 dB | HPF 80 Hz | 60–150 ms each | Every visible footfall, on the contact frame ±1 f | Off-screen walking (unless story-relevant) |
+| **Footsteps** | Per surface: wood, tile, carpet, street | −20 to −14 dB | HPF 80 Hz | 60–150 ms each | Every visible footfall, within ±17 ms of visible contact | Off-screen walking (unless story-relevant) |
@@ -1010 +1010 @@
-- **Sync:** SFX sit on the visual event frame **±1 f (16.7 ms)**. `cuecheck` enforces it; the aim is 0 ms.
+- **Sync:** Place SFX at the nearest audio sample to the visual event time. Verify a measured offset within **±17 ms** using `cuecheck`. Aim for 0 ms.
@@ -1175 +1175 @@
-  - impacts and stings land on beats where possible (cue map; `cuecheck` ≤ 1 f);
+  - impacts and stings land on beats where possible (cue map; `cuecheck` within ±17 ms);
@@ -1590 +1590 @@
-- `cuecheck.py`: every SFX tagged `on` lands within ±1 f of its event, and every music hit within ±1 f of its downbeat.
+- `cuecheck.py`: every SFX tagged `on` lands within ±17 ms of its event, and every music hit within ±17 ms of its downbeat.
@@ -1765 +1765 @@
-- [ ] Every story-object action has a sound; `cuecheck` ±1 f; ≥ 2 J/L cuts; no meme SFX; no sample repeated within 4 s
+- [ ] Every story-object action has a sound; `cuecheck` ±17 ms; ≥ 2 J/L cuts; no meme SFX; no sample repeated within 4 s
~~~

#### mind_fable/MINDFABLE_REFERENCE_CARD.md

~~~diff
--- mind_fable/MINDFABLE_REFERENCE_CARD.md
+++ mind_fable/MINDFABLE_REFERENCE_CARD.md
@@ -76 +76 @@
-  - Visual event → material SFX on the frame (±1 f).
+  - Visual event → material SFX within ±17 ms of contact, placed by audio sample.
~~~

#### big_brother/STYLE_SHEET.md

~~~diff
--- big_brother/STYLE_SHEET.md
+++ big_brother/STYLE_SHEET.md
@@ -193 +193 @@
-- **Build contact cues from visible action.** Make a track for foot strikes, cloth motion, contact taps, object movement, hand releases, and nearby environmental events. Record or source a sound with the right surface, distance, and weight. Use small variations in footsteps and repeated moves. Place hard Foley on the frame of visible contact within **±1 delivery frame**. Let tails and continuous sounds overlap naturally. A glasses test can use one cloth movement, quiet frame lift, a subtle hinge click, and the small settle on the nose. Soft blinking or a caption usually needs no sound effect.
+- **Build contact cues from visible action.** Make a track for foot strikes, cloth motion, contact taps, object movement, hand releases, and nearby environmental events. Record or source a sound with the right surface, distance, and weight. Use small variations in footsteps and repeated moves. Place hard Foley at the nearest audio sample to visible contact and verify an offset within **±17 ms**. Let tails and continuous sounds overlap naturally. A glasses test can use one cloth movement, quiet frame lift, a subtle hinge click, and the small settle on the nose. Soft blinking or a caption usually needs no sound effect.
@@ -229 +229 @@
-| Voice and sound | Listen to actual selected WAVs and final mix. Check pronunciation, prosody, intelligibility, cues, and audio continuity. Verify loudness, peak, clipping, and earshot issues. | Retake, repair the cue, rebalance the scene, and re-export. |
+| Voice and sound | Listen to actual selected WAVs and final mix. Check pronunciation, prosody, intelligibility, cues, and audio continuity. Verify hard-contact offsets within ±17 ms, loudness, peak, clipping, and earshot issues. | Retake, repair the cue, rebalance the scene, and re-export. |
@@ -267 +267 @@
-- **Phone.** One authoritative transform, with face-up/face-down state recorded for every shot. Silent phones vibrate on the table; use a short wooden buzz, not a musical ringtone. Place the buzz on the frame the phone visibly moves, within ±1 delivery frame.
+- **Phone.** One authoritative transform, with face-up/face-down state recorded for every shot. Silent phones vibrate on the table; use a short wooden buzz, not a musical ringtone. Place the buzz at the nearest sample to first visible movement, within ±17 ms.
~~~


### #7 — Mark the legacy MindFable delivery figures as historical

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: The legacy guide includes 30/60 fps, 60 fps export and a 33–49 s historical range. Point readers to the sheet and config for the delivery gate.

#### mind_fable/STYLE_GUIDE.md

~~~diff
--- mind_fable/STYLE_GUIDE.md
+++ mind_fable/STYLE_GUIDE.md
@@ -4,0 +5,2 @@
+> **Delivery specifications:** The historical timing examples below record an earlier workflow. Read `STYLE_SHEET.md` for the current duration range and `channel.json` for the delivery frame rate and validation settings.
+
@@ -8 +10 @@
-  - **YouTube Shorts:** `1080×1920` (9:16), `30 fps` (or `60 fps`), `33–49 s` (`~13–18` cuts per Short, `2.1–2.6 s` average shot length).
+  - **Earlier YouTube Shorts sample:** `1080×1920` (9:16), `30 fps` (or `60 fps`), `33–49 s` (`~13–18` cuts per Short, `2.1–2.6 s` average shot length).
@@ -89 +91 @@
-1. `<Story_Title>.mp4` (`1080×1920`, `60 fps`, `-14.0 LUFS`, true peak `<= -1.0 dBTP`, symlinked inside `stories/<rev>_<dd-mmm-yy>_<story_slug>/`).
+1. Earlier export example: `<Story_Title>.mp4` (`1080×1920`, `60 fps`, `-14.0 LUFS`, true peak `<= -1.0 dBTP`, symlinked inside `stories/<rev>_<dd-mmm-yy>_<story_slug>/`).
~~~


### #8 — Document channel-specific pipeline and skills

- Date / agent: 2026-12-18 / Codex
- Status: open
- Why: Keep optional helpers within the channel's production medium and local tool requirements. Review the draft arrays alongside these limits.

#### mind_fable/STYLE_SHEET.md

~~~diff
--- mind_fable/STYLE_SHEET.md
+++ mind_fable/STYLE_SHEET.md
@@ -21,0 +22,4 @@
+
+### Pipeline and skills
+
+Use `channel.json` for delivery checks and the existing deterministic three.js multiplane renderer for flat artwork. Use `shot-director` for numeric shots, `earshot` for QA, `real-sfx` and `real-sound` for cue and mix work, and the listed three.js helpers only for the existing canvas layers, lighting and post chain. Keep `still-to-film`, `threejs-asset-pipeline`, `threejs-react-three-fiber`, `timber-shorts` and the AI `video` skill out of the channel production path. Use `openverse` only for authorized, rights-verified asset sourcing.
~~~

#### big_brother/STYLE_SHEET.md

~~~diff
--- big_brother/STYLE_SHEET.md
+++ big_brother/STYLE_SHEET.md
@@ -64,0 +65,4 @@
+
+### Pipeline and skills
+
+Use `channel.json` for delivery checks. Draw locally in Krita or Blender Grease Pencil. Use Blender or the existing three.js vertical workflow, local Qwen or authorized recordings, and FFmpeg. Use `shot-director` for boards and contacts, `real-sfx` and `real-sound` for cue and stem work, and `earshot` for QA. Restrict any three.js helpers to compositing and previewing drawn layers. Keep `still-to-film`, `threejs-asset-pipeline`, `threejs-react-three-fiber`, `timber-shorts` and the AI `video` skill out of the channel production path. Use `openverse` only for authorized, rights-verified asset sourcing.
~~~


---

## 2026-12-21 — Big Brother (`big_brother/STYLE_SHEET.md`): Mandatory Full Anatomy, Directional Light Shafts, Cast/Contact Shadows, Realistic Phone UI, and Kinetic Word-Synced Captions

**Requested by:** Owner feedback during `986_22-dec-26_dads_number` review.
**Target protected file:** `big_brother/STYLE_SHEET.md` (§5, §7, §10, §14)

### Proposed additions (pending owner "yes"):
1. **Full Anatomy Gate (§5 / §11):** Never render floating armless torsos or missing limbs. Every medium/wide character shot must include articulated arms, elbows, wrists, rounded hands with thumbs, and grounded legs/feet (bare feet or shoes) unless explicitly occluded by a foreground prop (e.g., seated behind a foreground desk).
2. **Directional Lighting & Shadow Gate (§7):** Every scene must establish a visible, motivated light direction (e.g., diagonal window beam, lamp cone, overhead light pool) with consistent directional cel-shadows + lit rims across face, nose, chin/neck, hair, torso, arms, hands, and legs, plus ground contact shadows and directional cast shadows beneath every character and piece of furniture.
3. **Realistic Smartphone UI (§14):** Close-up phone props must include physical chamfered bezel + side buttons, speaker slit, status bar (time, signal, Wi-Fi, battery — no brand logos), subtle glass specular reflection, realistic call/contact controls (dual Decline/Answer buttons, progress/waveform bars), and a physical cast shadow onto the surface behind the phone.
4. **Verbatim Word-by-Word Kinetic Captions (§10):** Every spoken word must appear verbatim in 3–6 word timed chunks aligned 1-to-1 to Whisper ASR word timestamps, animating in word-by-word on exact spoken onsets (`easeOutQuart` rise + unblur + gold hero keyword).
