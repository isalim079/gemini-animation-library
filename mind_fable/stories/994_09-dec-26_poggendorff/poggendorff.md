# MindFable Short — "Which Road Is Straight?" (Poggendorff Illusion)
**Story Folder:** `994_09-dec-26_poggendorff`
**Channel:** MindFable (`@mindFable079`) — 2D Lit Paper Diorama on multiplane three.js camera
**Publish Date:** Dec 9, 2026 (5:00 AM Asia/Dhaka)
**Target Length:** 22.00 s · 1080×1920 · 60 fps · Seamless Loop
**Format:** Zico-only voice (`aiden`, Qwen3-TTS), no narrator. Frame 1 is the test; Zico guesses B and gets it WRONG; ending sells tomorrow ("Another brain test tomorrow."), not subscribe.

---

## Phase 1 — Story & Sources

### Source Fact (Verified)
- **Poggendorff Illusion** — Johann Christian Poggendorff, 1860 (first noticed in Johann Karl Friedrich Zöllner's 1860 paper on the Zöllner illusion, *Annalen der Physik und Chemie*, 1860).
- **Optical Principle:** A straight diagonal line (here, a straight country road) passing behind a tall vertical occluder (a wooden fence) appears misaligned — the brain over-estimates the acute angle at the fence edge, so the road seems to cross the fence at a shallower slope and the eye expects it to come out LOWER than it really does. The decoy (**B**) is therefore placed just BELOW the true road; the mathematically collinear continuation (**A**, the upper road) looks "too high". (Fixed Dec 8: v1 had the decoy above A, which made A obviously right.) Geometry: road 54° from horizontal (36° to the fence), 28 px wide, decoy 44 px perpendicular below.
- Note per director script: The name "Poggendorff" is NOT spoken in the Short; it goes in the YouTube description only.

### Story Shape & Retention Map (22.00 s)
| Phase | Time | Shot | Zico Line (only voice) | Visual & Retention Job |
|---|---|---|---|---|
| **STOP** | 0.00–1.40 s | S1 Hook | "Which road is straight?" | Frame 0 mid-bounce: road behind wooden fence, A (upper, true) & B (lower, decoy) visible, Zico in gold hoodie centre, hook text `"WHICH ROAD IS STRAIGHT?"` + `"A or B?"` on frame 0, bright chime on frame 0. |
| **OPEN THE LOOP** | 1.40–4.40 s | S2 Pick | "Pick! A or B? Quick!" | Pan L→R with Zico pointing at A then B, subtle 2° roll, rack focus, "A" & "B" signs pop in, 3-second countdown bar fills across bottom (`PICK ONE!`). |
| **COMMIT (WRONG)** | 4.40–7.20 s | S3 Zico Picks B | "Easy! B! It has to be B!" | Fast push-in to CU on Zico's confident grin & pointing finger, stops dead, huge `"B!"` pop, nods twice, confident ding. |
| **TURN / REVEAL** | 7.20–12.00 s | S4 Reveal (A!) | "Wait... WHAT? A?!" | 0.5 s designed silence (music stops) → high drone pull-back with −3° counter-roll settling to 0°, fence lifts out of frame, true road (Left → A) lights up gold, B fades like a ghost, `"IT WAS A!"` gold pulse, Zico jaw-drop + stumble back. REVELATION light. |
| **MECHANISM** | 12.00–16.00 s | S5 Explain | "The broken lines trick your brain into seeing the road as bent." | MS tracking side-to-side, Zico taps fence, taps eyes, traces straight gold road line in air. Small text `"The fence tricks your eyes."` Warm HAPPY daylight. |
| **SECOND LOOK** | 16.00–19.00 s | S6 Second Look | "I was so sure. So sure!" | Low-angle CU on road tilting up to Zico's squinting face (racking focus), Zico frames gap with hands then laughs, distant paper bird glides past L1 sky. `"Look again..."` |
| **ECHO / LOOP** | 19.00–22.00 s | S7 Tomorrow + Loop | "Another brain test tomorrow." | Fast push-in CU as Zico leans in & points at viewer (`"ANOTHER BRAIN TEST TOMORROW"`), then turns/waves and eases smoothly back to Frame 0 pose + road/fence reset for seamless loop. |

---

## Phase 2 — 1:1 Numeric Shot List

World coordinates: 1 unit = 1 m = Zico height. Zico feet at `y = 0.0`, standing at `z = +0.22`. Road proof card at `(0, 0.96, -0.05)`, vertical facing camera. Fence card at `(0, 0.96, +0.03)`.

| Beat | t0–t1 | Shot ID | Camera Keys `{t, pos, target, fov, roll, focus, aper}` | Move | Light Preset | Zico Pose / Expr | Props / FX | Captions (`*keyword*`) | SFX Cues |
|---|---|---|---|---|---|---|---|---|---|
| S1 Hook | 0.00–1.40 | `MS` | `t=0.00: p[0,0.92,4.35] l[0,0.86,0] f=33 r=0` → `t=1.40: p[0,0.90,4.15] l[0,0.86,0] f=32.5 r=0` | Slow push-in (`HOLD_BREATH`) | `NORMAL` | `excited`, bounce on toes, arms out | Hook text on frame 0, road + fence + sunlight motes | Top hook: `WHICH ROAD IS *STRAIGHT?*` / `A or B?` | Bright chime at 0.00, outdoor ambience, BG acoustic/kalimba bed starts |
| S2 Pick | 1.40–4.40 | `MS` | `t=1.40: p[-0.18,0.90,3.65] l[-0.08,0.88,0] f=31 r=0` → `t=2.90: p[0.14,0.92,3.55] l[0.14,0.90,0] f=30.5 r=2.0` → `t=4.40: p[0.18,0.90,3.50] l[0.18,0.88,0] f=30.5 r=2.0` | Pan L→R + 2° roll + rack focus | `MYSTERIOUS` | `curious`, points at A then B, hands up waiting | `"A"` & `"B"` signs pop in, 3s countdown bar + `PICK ONE!` | `Pick! *A* or *B?*` / `*Quick!*` | Soft tick each second (1.6, 2.6, 3.6), tiny tap on A & B points |
| S3 Pick B | 4.40–7.20 | `CU` | `t=4.40: p[0.06,0.72,2.55] l[0.04,0.64,0.22] f=25 r=0` → `t=5.10: p[0.08,0.68,2.18] l[0.06,0.62,0.22] f=24 r=0` → `t=7.20: p[0.08,0.68,2.18] l[0.06,0.62,0.22] f=24 r=0` | `PUSH_SNAP` then dead stop | `NORMAL` | `confident`, wide grin, points hard at B, nods twice | Huge `"B!"` callout over finger | `Easy! *B!*` / `It has to be *B!*` | Confident ding on B pick, soft beat per nod |
| S4 Reveal | 7.20–12.00 | `WS_HIGH` | `t=7.20: p[0.0,1.52,3.90] l[0.0,0.86,0] f=32 r=-3.0` → `t=9.20: p[0.0,1.62,4.35] l[0.0,0.86,0] f=33 r=-1.5` → `t=12.00: p[0.0,1.56,4.55] l[0.0,0.86,0] f=33.5 r=0.0` | High drone pull-back + −3° roll settling | `ANXIOUS` (hush 7.2–7.7) → `REVELATION` | `surprised` jaw drop, huge eyes, stumbles back | Fence lifts out of frame! True road Left→A lights up gold; B fades to ghost; `"IT WAS A!"` pulses twice | `Wait... *WHAT?*` / `*A?!*` | 0.5s silence (7.2–7.7), then bright pop + piano/harp sting on fence lift |
| S5 Explain | 12.00–16.00 | `MS` | `t=12.00: p[-0.14,0.88,3.45] l[-0.06,0.82,0.10] f=30 r=0` → `t=16.00: p[0.14,0.88,3.45] l[0.06,0.82,0.10] f=30 r=0` | Side-to-side track | `HAPPY` | `confident` → half-laughing, taps fence, taps eyes, traces road | Fence half-transparent/ghosted, Gold Thread traces straight road, small pill `"The fence tricks your eyes."` | `The *broken* lines` / `trick your *brain.*` | Soft whoosh as road glows gold, tiny tap on eyes, warmer BG bed |
| S6 Look Again | 16.00–19.00 | `CU_LOW` | `t=16.00: p[0.0,0.48,2.55] l[0.0,0.84,0.0] f=25 r=0` → `t=17.40: p[0.0,0.62,2.40] l[0.0,0.66,0.22] f=24 r=0` → `t=19.00: p[0.0,0.64,2.36] l[0.0,0.66,0.22] f=24 r=0` | Low tilt up + rack focus | `HAPPY` | `thinking` squint → `happy` laughing at himself | Hands frame gap, small paper bird glides past L1 sky, `"Look again..."` | `I was *so* sure.` / `So *sure!*` | Warm BG bed, no SFX on laugh |
| S7 Tomorrow | 19.00–22.00 | `CU` → `MS` | `t=19.00: p[0.0,0.72,2.45] l[0.0,0.64,0.22] f=24.5 r=0` → `t=20.20: p[0.0,0.70,2.18] l[0.0,0.64,0.22] f=24 r=0` → `t=22.00: p[0.0,0.92,4.35] l[0.0,0.86,0.0] f=33 r=0` | Fast push-in on finger, then smooth return to Frame 0 | `NORMAL` | `excited` leans in pointing at viewer, waves, returns to Frame 0 bounce pose | `"ANOTHER BRAIN TEST TOMORROW"` center-top; fence returns cleanly for loop | `Another *brain test*` / `*tomorrow.*` | BG softens, footsteps as Zico walks/resets, voice is last sound |

### Shot Coverage Check
- Shot types used: `MS`, `CU`, `WS_HIGH`, `CU_LOW` (4 distinct types).
- CU + MCU share: S3 (2.8s) + S6 (3.0s) + S7a (1.5s) + close S2/S5 portions ≈ >40% of runtime.
- Moves used: push-in, pan+roll, push-snap, high pull-back, lateral track, low tilt + rack focus (6 distinct moves).
- Designed silence: 0.50 s right before the fence lifts (7.20–7.70 s).
- Light changes: `NORMAL` → `MYSTERIOUS` → `NORMAL` → `ANXIOUS` hush → `REVELATION` → `HAPPY` → `NORMAL`.
