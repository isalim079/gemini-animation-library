# MINDFABLE REFERENCE CARD (v1.0, system prompt)
> The compact form of `MINDFABLE_MASTER_STYLE_GUIDE.md` (canon). Every number here is defined in full there; when in doubt, the guide wins.
> Goal: **recognition → curiosity → retention → emotional payoff → brand memory.** Not "beautiful animation".

## VISUAL STYLE
- **Lit Paper Diorama.** Flat, ink-outlined 2D characters (Zico from `characters/zico_rig.js`, never 3D) stand as cards inside a real three.js miniature set of matte paper cards. The set has motivated soft light, fog, physical DOF, contact shadows and cut-out-shaped shadows.
- **Muted slate/paper/umber world; Zico's gold hoodie is the only saturated warm colour.**
- **Light carries emotion** (9 presets). Mental processes happen as objects in the **Mind Room**; cause and effect is the **Gold Thread**.
- **Units:** 1 unit = Zico height. 1080 × 1920, 60 fps. Characters step at 12 fps; camera, light and fx move smoothly at 60 fps. Neutral tone mapping.

## ZICO
- **Silhouette:** white dome head (0.48 H, wider than the body) + swept spiky dark-brown hair `#38261E` + **gold open hoodie `#F4B400`** with white tee and drawstrings + stubby legs. Optional navy backpack `#2A3F6F`.
- **Face:** dot eyes `#2B2B2B` (no highlights), short brows (carry emotion first), no nose, no teeth, D-mouth `#6B191C`/`#EA6958`. One extra at a time (`?`, `!`, sweat, anger cross, sigh).
- **Ink and shading:** `#2B2B2B` ink, `outer = clamp(0.018·H_px, 3, 14) px`; one hard crescent shade away from the key light.
- **Expressions:** the 10 canon + realization + uneasy-still. Squash/stretch 0.88–1.15. Head tilt ≤ 12°. Turn = `scale.x` flip.
- **Never:** change the hoodie, hair, eyes or colours; tint him pink; show him in frame 0 without the hoodie; dress others in gold or white; view a card > 20° off-axis.

## CAMERA (1:1 = every shot is numeric data)
- **Shots:**

  | Shot | FOV | Distance | Target y |
  |---|---|---|---|
  | ECU | 20° | 1.56 | 0.66 |
  | CU | 24° | 2.35 | 0.58 |
  | MCU | 28° | 2.61 | 0.52 |
  | MS | 28° | 3.21 | 0.46 |
  | MWS | 30° | 4.48 | 0.48 |
  | WS | 32° | 6.97 | 0.72 |
  | EWS | 36° | 13.85 | 1.44 |

  Plus LOW, HIGH, OTS, PROFILE_TRACK, TOP_DIAGRAM, INSERT, MIND_DIVE and REVEAL_PULL.
- **Lens and DOF:** FOV 20–40° (50° max). `near = clamp(0.04d, 0.01, 0.5)`, `far 60`. DOF `aper` CU 42 / MS 45 / WS 59, `maxCoc 14`.
- **Moves:**
  - `HOLD_BREATH` is the default (1.5–3 %d/s);
  - `PUSH_SNAP` is 0.20–0.35 s `easeOutExpo` (≤ 2 per Short);
  - ease-out ≥ 1.25 × ease-in;
  - ARC ≤ ±20°; WHIP ≤ 1; MIND_DIVE ≤ 1.
- **Discipline:** the camera moves *between* actions, never during them. Shake is seeded (breath 0.06–0.10°). Each Short uses ≥ 4 shot IDs and ≥ 3 moves, with CU+MCU ≥ 40% of the runtime.
- **Camera data:** `{projection, preset, move, anchor, keys[{t,pos,target,fov,roll,focus,aper}], curve:'hermite', timing, shake, dof}`.

## LIGHTING
- **Rig:** hemi + key (the only shadow caster, from screen-right above by default) + fill + rim + **front fill for cards** + ≤ 4 practicals + idea light. Interpolate preset changes over 0.6–1.2 s, always motivated.
- **Presets:** NORMAL · HAPPY · MYSTERIOUS · ANXIOUS · SAD · SHOCK (2-frame flash, exposure 1.45, τ 0.18 s) · REVELATION (idea light 0 → 8 cd, exposure 0.92 → 1.12) · DREAMLIKE (peach and mint, never pink) · DARK (one warm practical is mandatory).
- **Spec = measured targets:**
  - Zico face 226–240 (NORMAL), never below 125 (DARK);
  - face minus background ≥ 60–100;
  - the hoodie stays gold (hue 36–48°).
- **Post:** lemo DOF → bloom → grade → output. Grain goes in at ffmpeg mux, never in the page.

## COLOUR
- **Proportions:** 60% world neutrals; 30% secondary; ≤ 10% Zico plus **one** accent per shot.
- **Neutrals:** `night #10141C` `deep #182030` `slate #263043` `steel #3B4760` `dust #66718A` `fog #9AA3B5` `mist #C9CFD8` `parchment #EFE9DD` `umber #3A2E24` `clay #6E5846` `sand #BFA98A`.
- **Accents:** teal `#2F9C95`, sage `#7FA38A`, blue_sad `#4E6E9E`, rust `#C4553A`, red_danger `#B3262E`, teal_deep `#134B4F`, peach `#F2C6A7`, mint `#A8DCCF`, light_reveal `#FFF1C9`.
- **Gold is reserved:** Zico, the Gold Thread, idea light and caption keywords only (2–15% of the frame).
- **Banned as dominant colours:** purple, magenta, pink, pastel worlds, neon, pure black or white backgrounds.

## ANIMATION
- Pose-to-pose on 12 fps drawings. Blend poses; never switch them inside an `if`.
- **Timings:**

  | Action | Duration |
  |---|---|
  | Micro reaction | 0.12–0.25 s |
  | Small reaction | 0.25–0.45 s |
  | Major take | 1.0–1.8 s (anticipation 0.15–0.25, action 0.1–0.2, hold 0.5–1.0, settle 0.3–0.5) |
  | Blink | 0.15–0.20 s, every 2.5–5.5 s |
  | Walk | 0.5 s per step |
  | Group entrances | staggered 0.4–0.6 s |

- **Reacting:** every surprising fact gets a Zico reaction within 0.20–0.35 s. Disturbing facts get **uneasy-still**.
- **Craft:** anticipation on every move > 0.3 s; hair and drawstrings follow through by 1 drawing; arcs, not straight lines.
- **Nothing frozen > 0.5 s.** Lip-sync only on Zico's own lines.

## AUDIO
- **Philosophy:** restrained, physical, real (earshot `p_real ≥ 0.77`).
  - Visual event → material SFX on the frame (±1 f).
  - Emotion → breath, heartbeat or drop-out.
  - Realization → idea tick.
  - Transition → a short whoosh ending on the cut, or J/L sound.
- **Rules:**
  - room tone always, never digital silence;
  - ≥ 2 J/L cuts; 1–2 designed silences (0.4–0.9 s) before the twist;
  - no meme SFX, no per-word pops, no sample repeated within 4 s.
- **Music:** "Wood, Breath & Felt" (kalimba, hang, clarinet/bassoon, pizz bass, harp, glass harp, felt piano), original scores. Presets: curiosity · tension · mystery · sadness · wonder · revelation · playful · neutral.
  - It starts after the hook line.
  - It sits 12–16 dB under the voice.
  - It stops for the silence and the Zico Look line.
- **Sonic logo, the Fable Knock:** two wood knocks + kalimba A4 → F♯5. The minor variant (A4 → F5) is for grave or sad endings.
- **Master:** −14 LUFS ±0.5, ≤ −1.0 dBTP, LRA 4–8 LU. Check on phone (mono, band-limited), earbuds and desktop.

## VOICE
- **Narrator:** "the friend who read the study", male, late 20s to early 30s, F0 about 116 Hz. Warm, precise, curious, restrained.
  - Exactly one stressed word per sentence, and it is the gold caption keyword.
  - Never: a generic AI voice, a corporate tone, a kids'-educator tone, a trailer voice, or an imitation of any real narrator.
- **Speed (WPM):**

  | Mode | WPM |
  |---|---|
  | Hook | 160–175 |
  | Explain | 145–160 |
  | Suspense | 120–135 |
  | Reveal | 110–125 (0.5–0.8 s pre-pause) |
  | Ending | 105–120 |
  | Zico | 1.65–2.4 words/s |

- **Zico:** at most 2 lines; he applies the science, never explains it.
- **Engine:** Qwen3-TTS (narrator `ryan`, Zico `aiden`). Never mix engines. Every line passes the ASR check.
- **Chain:** 48 kHz / 24-bit, mono voice, HPF 80 Hz, presence +2 dB at 3–5 kHz, de-ess 5.5–8 kHz, 3:1 compression with 3–6 dB GR, voice at −16 LUFS-S.

## CAPTIONS
- **Fonts:** Nunito 900, 60 px, white with a 9 px `#151820` stroke, keyword `#FFC400`. Fraunces for titles. Self-hosted, never the system font.
- **Layout:** band y 1340–1480, centred, ≤ 2 lines, 2–3 words per line, ≤ 5 words per caption, word gap ≥ 28 px.
- **Timing:** words pop on spoken onsets (0.86 → 1.06 → 1.0 over 0.14 s). No typewriter, no bounce, no per-word SFX.
- **Placement:** never over faces or the key action; move the camera target, not the captions.
- **Hook text:** 3–7 words, 72–84 px, in the y 200–520 band, **fully visible at t = 0**.

## SHORTS HOOK AND RETENTION RULES (20–35 s)
- **Frame 0:**
  - Zico mid-reaction with the gold hoodie visible;
  - one anomaly;
  - hook question fully visible;
  - a non-flat light preset;
  - motion already in progress;
  - sound on frame 0.
- **Never open with:** Zico standing while the narrator explains, a logo, a title or a research card.
- **Phases:**
  - **0–1 s, STOP:** the anomaly is in motion.
  - **1–3 s, OPEN THE LOOP:** the consequence; first camera change by 2.0–2.6 s; question complete by 3 s.
  - **3–8 s, SETUP:** the study badge ≤ 2 s; first metaphor by about 6 s.
  - **8–15 s, MECHANISM:** Mind Room or Gold Thread; a lighting-preset change; Zico tries and fails.
  - **15–25 s, TURN:** a designed silence, then the **Zico Look** (60–75%, silent if grave) + REVELATION or SHOCK.
  - **End, ECHO:** payoff line + frame 0 rhymed but changed, a clean loop, and the Fable Knock.
- **Pacing:** new visual information every 1.5–2.5 s, never a 3 s gap. ASL 2.2–2.8 s (playful 1.8–2.4; grave and tender 2.6–3.4).
- **Hook types:** H1 consequence-before-cause · H2 impossible · H3 wrong reaction · H4 contradiction/illusion · H5 sudden movement · H6 strange behaviour · H7 social stakes · H8 metaphor in action · H9 transformation · H10 mystery object · H11 ticking clock · H12 scale shock · H13 broken expectation · H14 direct challenge. Never the same type twice in a row.
- **Every Short:**
  - ≥ 4 of the 5 signatures: golden Zico in a muted world · paper diorama · light is the feeling · Mind Room/Gold Thread · Zico Look + Fable Knock.
  - Every claim is sourced.
  - No competitor look: no pastel pink, white-and-pink round characters, kinetic word stacks, circle head-portals, violet/yellow saturated vectors, ghost statistics, birds, stick figures, or real-UI worlds.
