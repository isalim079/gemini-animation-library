# Dad's Number — Complete Illustrated Film Plan

## Core Dramatic Arc
- **Want:** Ethan wants to clear storage on his phone and keep moving forward with his adult life.
- **Change:** Deleting Dad's number feels like losing him twice; after his mother's call, keeping the contact stops being stuck in grief and becomes an intentional place to keep his father's memory (**Dad — Home**).
- **Audience feeling:** Quiet, restrained recognition that moving forward does not mean letting go.

## Production Standard (Study 981)
- **Visual engine:** Original 1024×576 illustrated plates via local offline FLUX.2 Klein 4B (4-bit, 4 steps, MFLUX 0.25.0, Metal) anchored to study 981's approved Ethan (`face.png`, `close_ref.png`, `bed.png`, `near.png`, `profile.png`, `listen.png`), Father (`father.png`, `dad.png`), Phone (`phone.png`), and Exterior (`night.png`).
- **Compositing:** Deterministic Node 24 + `@napi-rs/canvas` 0.1.80 + FFmpeg 9 at native 3840×2160 UHD (30 fps progressive Rec.709 SDR), plus 1920×1080 HD derived copies, both clean and word-highlighted open-caption editions.
- **Phone UI & Text:** All phone screens (Storage Full, file cleanup, Dad's photos/messages/voice notes, Delete/Cancel, voicemail waveform, call screen, rejection email, Mom's call, Edit to `Dad — Home` with house icon, and bedside screen) are rendered cleanly at export resolution in `screen.mjs` inside the phone glass transform. No AI-generated lettering.
- **Voices:** Locked American English Qwen3-TTS takes from episode 982 (`voices.json`, 31 lines: N1–N7, E1–E15, D1, S1, I1–I3, M1–M4) with exact word-level alignment and preserved pauses.
- **Sound:** Aligned 48 kHz stereo stems (`Narration`, `Dialogue`, `Foley_SFX`, `Music`, `Ambience`) mastered to −14.0 LUFS ±0.8, true peak ≤ −1.5 dBTP, 0 clipped samples, audited with Earshot. Music stays out of the voicemail, Ethan's "I can't.", and Mom's "Then keep home."

## Fixed Room Geography & Lighting
- **Bedroom:** North wall = window with horizontal blinds (cool 6300K night / 5600K morning daylight, frame-left in bedroom views). East wall = desk & 2700K amber desk lamp (frame-right in bedroom views, off during daylight). West wall = full-size bed with slate-blue sheets and white pillow. South wall = hallway/closet.
- **Wardrobe continuity:**
  - Night / Sleep: Navy crewneck T-shirt, dark jeans / sweatpants.
  - Morning commute: Charcoal zip jacket over grey T-shirt, dark jeans, white sneakers, backpack.
  - Work office: Heather grey crewneck sweater.
  - Job interview: Light blue pressed button-down shirt, navy chinos, brown shoes, slim folder.
  - Weekend morning (Mom's call): Soft heather grey long-sleeve T-shirt, dark sweatpants.
  - Final night: Navy crewneck T-shirt, dark jeans.

## Scene & Shot Structure (30 fps, ~4 minutes)
1. **Opening Night (2:14 AM):** `night` → `bed` (N1, N2) → `profile` (N3) → `storage` (Phone: Storage Full + tap) → `near_e1` (E1 "Seriously?") → `cleanup` (Phone: 5 items deleted with synchronized finger taps)
2. **Father's Memories:** `phone_photo` (Phone: Dad's photo) → `near_e2` (E2 "Dad...") → `pictures` / `messages` / `notes` (Phone: N4) → `memory_1` / `memory_2` / `memory_3` (`dad`, `dad2`, `dad3`, N5)
3. **The Contact & Voicemail:** `near_hesitate` (blink) → `hover_delete` (Phone: Delete/Cancel, thumb hovers, E3 "One tap.", accidental tap on Voicemail) → `play_vm` (Phone: Voicemail waveform playing, D1) → `freeze` (Ethan freezes on D1) → `listen` (tear forms & glints, silence) → `tear_drop` (Phone: tear lands on screen) → `cant` (E4 "I can't.", sniff) → `cancel` (Phone: finger taps Cancel, contact remains) → `chest` (Ethan holds phone to chest, eyes closed, slow pull-back, fade to black)
4. **Title Sequence:** `title` (Black `#050709`, Dad's voicemail waveform settles into gold rule, `DAD'S NUMBER` in Baskerville + `A BIG BROTHER FILM` in Avenir Next, single soft piano note)
5. **Morning & American Commute:** `day_ext` (morning brick building) → `wake` (waking in daylight) → `wake_check` (Phone day: checks Dad contact) → `wake_smile` (small smile) → `feet` (bare feet on floor) → `bathroom` (running water, hallway) → `crosswalk` (American street corner) → `bus` (American city bus window)
6. **Work Success:** `office_sup` (S1 "Good work, Ethan.") → `office_e` (E5 "Thanks.") → `office_desk` (alone at desk) → `office_phone` (Phone office: Dad contact, finger approaches Call, stops) → `office_liked` (E6 "You would've liked this.")
7. **Job Interview:** `lobby` (waiting, breath) → `int_q1` (I1) → `int_a1` (E7) → `int_q2` (I2) → `int_a2` (E8) → `int_q3` (I3) → `int_a3` (E9) → `exit` (outside office building, hopeful)
8. **Rejection:** `rejection` (blue-hour bedroom, phone buzzes) → `mail` (Phone night: rejection email) → `jaw` (profile, jaw tight) → `loss_phone` (Phone night: Dad contact, finger approaches Call, stops) → `advice` (E10 "I could've used your advice.") → `chair` (empty desk chair, quiet hold)
9. **Mother's Call (Weekend Morning):** `mom_ring` (Phone day: Incoming call — Mom, tap Answer) → `mom_wide` (M1, E11, M2, E12) → `mom_ask` (M3 "You still keep his number?") → `mom_dad` (Phone day: Dad contact) → `mom_close` (E13 "It feels like home is still one tap away.") → `mom_smile` (silence, M4 "Then keep home.", E14 "Okay, Mom.")
10. **Final Night & Epilogue:** `open_edit` (Phone night: Dad contact, tap Edit) → `edit_name` (Phone night: typing `Dad — Home` + house icon) → `home_smile` (E15 "Home.") → `save_home` (Phone night: tap Save, confirmed `Dad — Home` with house icon) → `rest` (Ethan lies down, closes eyes, phone glowing beside pillow) → `pillow` (Overhead bedside phone reading `Dad — Home`, N6, N7, piano resolution, fade to black)
