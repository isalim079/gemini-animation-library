# Spot the 3 Changes. Don't Blink. (Change Blindness)

- **Channel:** MindFable (`@mindFable079`)
- **Slug:** `991_14-dec-26_change_blindness`
- **Publish target:** `14-dec-26` (5:00 AM Asia/Dhaka)
- **Duration:** `24.00 s` · `1080×1920` · `60 fps` · seamless loop
- **Characters:** Zico (aiden / Puck) & Leo (ryan / Fenrir) — no narrator
- **Source Study:** Simons, D. J., & Levin, D. T. (1997). *Change blindness.* Trends in Cognitive Sciences, 1(7), 261–267. (Plus Rensink, O'Regan, & Clark, 1997 flicker paradigm: *To see or not to see: The need for attention to perceive changes in scenes.*)

## Hook & Concept
- **Hook Type:** H14 Direct Challenge + H6 Strange Behaviour
- **Frame 0 (t = 0.00):** Mid-action late-night diner booth. Leo points three fingers toward the camera; Zico props his eyelids wide open with his fingers, tears running down his cheeks. Steam rises from both mugs, and the neon `OPEN` window sign flickers subtly from frame 0.
- **Top Hook Text (visible at t = 0):** `3 THINGS WILL CHANGE.` / `DON'T BLINK.`
- **Masking:** Ceiling light flicker dims the frame for ~100 ms (6 frames) at `6.20 s`, `11.60 s`, `14.90 s`, and `23.60 s`. Each swap happens on the darkest flicker frame.
- **Graded Difficulty:**
  - **Change A (Easy, 6.20 s):** Red ketchup bottle (table centre) → yellow mustard bottle.
  - **Change B (Medium, 11.60 s):** Potted plant on diner window sill vanishes (masked at peak of Leo's laugh while Zico flails).
  - **Change C (Hard, 14.90 s):** Leo's mug turns from blue → pink as it reaches his chin while he lies ("I saw all three").
  - **Change D (Hidden Loop Reset, 23.60 s):** Fourth flicker resets room and characters back to exact Frame 0 state.

## Timed Script (24.00 s)

| Time | Speaker | Line | Note |
|---|---|---|---|
| 0.00–3.00 | Leo | "Three things will change. Bet you miss them all." | Points 3 fingers |
| 2.05–2.95 | Zico | "No way. I'm not even blinking." | Props eyelids open, tears |
| 3.20–4.70 | Leo | "Easy. A baby could spot it." | Top-left `FOUND 0/3` |
| 6.20 | — | **FLICKER 1 (Change A)** | Ketchup → Mustard |
| 6.45–7.20 | Zico | "Was that…?" | Sweat drop |
| 7.25–8.45 | Leo | "Nothing. You're sweating." | Smug |
| 8.70–9.50 | Zico | "My eyes!!" | Blinks hard, flails |
| 9.60–11.50 | Leo | "Wow. Eagle eyes. Want a medal?" | Cracks up laughing |
| 11.60 | — | **FLICKER 2 (Change B)** | Window plant vanishes |
| 11.85–12.80 | Zico | "I BLINKED!" | Panicked |
| 13.45–15.05 | Leo | "I saw all three. Obviously." | Lifts blue mug to sip |
| 14.90 | — | **FLICKER 3 (Change C)** | Blue mug → Pink mug |
| 15.20–15.90 | Zico | "Liar." | Deadpan / suspicious |
| 16.00–19.00 | Zico | "Your turn. How many?" | Slides check `0 1 2 3`, designed silence + clock ticks |
| 19.00–20.30 | Zico | "WHAT?!" | Split-screen Reveal 1: `KETCHUP → MUSTARD` |
| 20.30–21.50 | Zico | "The PLANT?!" | Split-screen Reveal 2: `PLANT GONE` |
| 21.50–22.90 | Leo | "…Since when is this pink?" | Push-in CU on Leo, Reveal 3: `LEO'S OWN MUG` |
| 22.90–23.50 | — | *(Term stamp)* | `CHANGE BLINDNESS` + explanation + `Simons & Levin, 1997` |
| 23.50–24.00 | Leo | "Again. Don't blink." | **FLICKER 4 (23.60 s)** resets room to Frame 0 |

## Shot List (1:1 Numeric Camera & Beat Table)

| Beat | t0–t1 | Shot ID | Camera Keys `{t, p, l, f}` | Move | Light Preset | Character Pose / Expr | Props / FX | Caption / UI (*keyword*) | SFX Cues |
|---|---|---|---|---|---|---|---|---|---|
| 1. Hook | 0.00–3.00 | `S1_hook` (WS) | `{t:0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:3.0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` | LOCKED_BREATH | `MYSTERIOUS` (warm diner booth + cool night window) | Leo: `smug`, 3 fingers raised; Zico: `surprised`, holding eyes open, tears | Rising mug steam, neon `OPEN` flicker, ketchup, plant, blue mug | Top: `3 THINGS WILL CHANGE.` / `DON'T BLINK.` · Caps: `*Three* things will change.` / `Not even *blinking*.` | `0.00` neon hum + soft chime; `0.10` Leo; `2.05` Zico |
| 2. Setup + Flicker 1 | 3.00–8.60 | `S2_setup` (WS) | `{t:3.0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:8.6, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` | LOCKED_BREATH | `MYSTERIOUS` → `FLICKER` dip at `6.20–6.30` | Zico strains eyes, sweat drop at `6.5`; Leo `smug` | `6.20`: Ketchup → Mustard on dark flicker frame | Top-left: `FOUND 0/3` · Caps: `A *baby* could spot it.` / `*Was* that…?` / `You're *sweating*.` | `3.00` music bed start; `6.20` electrical flicker click |
| 3. Distract + Flicker 2 | 8.60–13.40 | `S3_distract` (WS) | `{t:8.6, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:13.4, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` | LOCKED_BREATH | `ANXIOUS` → `FLICKER` dip at `11.60–11.70` | Zico `> <` flail (`8.6–11.4`), then panicked; Leo `laughing` (`9.6–11.8`) | `11.60`: Window sill plant vanishes at peak laugh | Top-left: `FOUND 0/3` · Caps: `My *eyes*!!` / `Want a *medal*?` / `I *BLINKED!*` | `8.60` fabric rustle; `11.60` flicker click |
| 4. Mug Lie + Flicker 3 | 13.40–16.00 | `S4_mug_lie` (WS) | `{t:13.4, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:16.0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` | LOCKED_BREATH | `MYSTERIOUS` → `FLICKER` dip at `14.90–15.00` | Leo lifts mug to chin & sips (`smug`); Zico squints `suspicious` | `14.90`: Leo's mug turns blue → pink | Top-left: `FOUND 0/3` · Caps: `I saw all *three*.` / `*Liar.*` | `13.40` mug lift clink; `14.90` flicker click |
| 5. Comment Beat | 16.00–19.00 | `S5_comment` (MS) | `{t:16.0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:18.8, p:[-0.08,0.98,4.05], l:[-0.04,0.84,0], f:28}` | SLOW_PUSH | `MYSTERIOUS` (music out) | Leo slides check `0 1 2 3`; Zico looks straight to camera | Diner check card slides onto centre table | Top: `COMMENT YOUR NUMBER.` → `THEN WATCH.` · Caps: `Your *turn*. How many?` | `16.00` music stops (designed silence), paper slide; `16.2, 17.0, 17.8, 18.6` clock ticks |
| 6. Reveal 1 | 19.00–20.30 | `S6_reveal_1` (MCU) | `{t:19.0, p:[-0.36,0.98,2.95], l:[-0.36,0.92,0], f:28}` → `{t:20.25, p:[-0.36,0.98,2.85], l:[-0.36,0.92,0], f:28}` | HOLD_BREATH | `SHOCK` (brief pop) | Zico `surprised` jaw-drop | Split-screen card BEFORE ketchup / AFTER mustard + red circle + stamp `KETCHUP → MUSTARD` | Caps: `*WHAT?!*` | `19.00` soft whoosh + wood knock |
| 7. Reveal 2 | 20.30–21.50 | `S7_reveal_2` (MCU) | `{t:20.3, p:[-0.30,1.00,2.90], l:[-0.30,0.92,0], f:28}` → `{t:21.45, p:[-0.28,1.00,2.80], l:[-0.28,0.92,0], f:28}` | HOLD_BREATH | `ANXIOUS` | Zico `surprised` pointing back toward window | Split-screen card BEFORE plant / AFTER empty sill + red circle + stamp `PLANT GONE` | Caps: `The *PLANT?!*` | `20.30` soft whoosh + wood knock |
| 8. Reveal 3 | 21.50–22.90 | `S8_reveal_3` (CU) | `{t:21.5, p:[0.44,0.98,2.55], l:[0.46,0.92,0], f:24}` → `{t:22.85, p:[0.44,0.98,2.30], l:[0.46,0.92,0], f:24}` | PUSH_SNAP | `MYSTERIOUS` | Leo `stunned`, holding pink mug near chin | Red circle around pink mug + stamp `LEO'S OWN MUG` | Caps: `Since when is this *pink?*` | `21.50` soft whoosh + wood knock |
| 9. Term | 22.90–23.50 | `S9_term` (MCU) | `{t:22.9, p:[0.18,1.00,2.95], l:[0.18,0.90,0], f:26}` → `{t:23.48, p:[0.18,1.00,2.95], l:[0.18,0.90,0], f:26}` | HOLD_BREATH | `REVELATION` (warm gold glow) | Leo frozen `stunned` | Top stamp `CHANGE BLINDNESS`, explanation subtitle, `Simons & Levin, 1997` | Term card above faces | `22.90` idea chime |
| 10. Loop | 23.50–24.00 | `S10_loop` (WS) | `{t:23.5, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` → `{t:24.0, p:[0,1.08,5.55], l:[0,0.88,0], f:32}` | LOCKED_BREATH | `MYSTERIOUS` → `FLICKER 4` at `23.60–23.70` | Leo flat `deadpan`; at `23.60` resets to Frame 0 | `23.60`: room resets ketchup, plant, blue mug, Frame 0 poses | Top: `THE ROOM JUST CHANGED AGAIN.` · Caps: `Again. Don't *blink*.` | `23.50` Fable Knock; `23.60` flicker click |
