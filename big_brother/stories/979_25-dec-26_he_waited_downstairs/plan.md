# Production Plan — He Waited Downstairs v3 (979_25-dec-26_he_waited_downstairs)

## Core Story & Format
- **Want:** Mark wants to be present when Eli wakes on Christmas morning without breaking the agreed rule.
- **Change:** After five missed Christmas mornings after divorce, Eli opens the front door himself and says Merry Christmas first; Sarah brings in the pancake tray and sets a third plate, filling the empty chair in photo six.
- **Audience feeling:** Quiet restraint in the cold giving way to earned warmth and belonging.
- **Format:** 9:16 Vertical Short — 1080×1920, native 60 fps progressive Rec.709 SDR, 48 kHz stereo AAC, mastered to −14.0 LUFS (±0.8), true peak ≤ −1.5 dBTP, 0 clipped samples. Clean and Captioned MP4s + en-US SRT & WebVTT + 9:16 Cover + audio stems.
- **Visual pipeline:** Study 981 illustrated 2D drama (offline FLUX.2 Klein 4B 4-bit, `revision: 860e87183ceb29e39627c0612ebd66d8ea66e68c`, portrait 576×1024 plates conditioned on `mark_ref.png`, `eli_ref.png`, `sarah_ref.png`) + deterministic Node `@napi-rs/canvas` compositor at 1080×1920 @ 60 fps.

## Prop Continuity Master (v3)
- **Tray + 2 pancake plates:** Already on wide porch ledge in Shot 1 (steaming) → stays untouched on ledge Shots 1–9 → Sarah lifts it Shot 10 → sets on hall table beside mug Shot 11 → brings to kitchen table Shot 12 (adds 3rd plate) → Photo 6 Shot 13 → gone from porch ledge Shot 14. Mark NEVER holds tray at door or hug.
- **Phone:** Mark's coat pocket → out/read Shot 2 → back in pocket end Shot 2 → stays pocket Shots 3–11 → Sarah's cream-case phone Shot 13.
- **Gloves:** Both dark gloves ON Shot 1 → right glove off Shot 2 for phone, back on end Shot 2 → both ON Shots 3–10 through catch/hug → removed indoors with coat Shot 12 (draped on chair) → none in snow Shot 14.
- **Watch:** Left wrist all shots; 5:58 Shot 4 → implied cut → 6:00 Shot 7 → on wrist Shot 12.
- **Sarah's mug:** Both hands Shot 5 → set on hall table Shot 6 → stays hall table Shots 7–12 (separate from 3 kitchen mugs Shot 12).
- **Door/Eli:** NO Eli or hand visible in frosted glass in Shot 1 or Cover. Eli wakes upstairs Shot 5, walks downstairs Shot 6, turns knob Shot 7 (~0:46).

## 14-Shot Map (~2:00 total, 60 fps)
| Shot | ID | Plate(s) | Voice | Visual Beat |
|---:|---|---|---|---|
| 1 | `s01_incident` | `s01_incident` | N01 | Frame 0: Mark left in snow, right gloved hand raised stopping 10 cm short of door (NOT knocking); tray+2 steaming plates already on wide porch ledge lower-right; glowing frosted glass door with NO person/hand; upper text **DON'T KNOCK**. |
| 2 | `s02_rule` | `s02_rule` | N02 | Close on Mark's bare cold right hand holding phone (right glove off, left gloved); crisp composited text: "Come at six. Don't knock. Eli wants to open the door himself." Tray untouched on ledge behind. |
| 3 | `s03_memories` | `s03_mem1`..`s03_mem5` | N03 | Five photo-like frames same kitchen table (Eli ages 3→7 with Sarah, empty chair right in shadow: plate yr 1–2 → none yr 3–4 → pushed in yr 5). Gentle cross-dissolves. |
| 4 | `s04_watch` | `s04_watch` | M01 | Extreme close left wrist smartwatch **5:58** (live ticking second hand), both dark gloves ON, right gloved hand steadying wrist, door seam & ledge tray soft behind. |
| 5 | `s05_eli_wakes` | `s05_eli_wakes` | N04 | Upstairs warm bedroom: Eli (8, red pajamas) sits up listening, bare feet to floor; Sarah doorway background holding mug both hands. |
| 6 | `s06_title` | `s06_title` | *(silent)* | Eli walks barefoot downstairs/hall toward glowing frosted door; Sarah follows setting mug on hall table; Mark's tall dark silhouette outside, hands down. Gold serif title **He Waited Downstairs** assembles lower frame. |
| 7 | `s07_knob` | `s07_knob_in`, `s07_knob_out` | E01 | Matched cuts: Eli's small hand turns brass knob inside → outside Mark hears latch, glances watch (6:00), warm seam widens onto right cheek → door opens, Eli says "Merry Christmas, Dad!" first. |
| 8 | `s08_door_opens` | `s08_door_opens` | M02 | Wide inside hall: door fully open, blue snow light floods warm floor; Mark in doorway with both gloved hands free at sides (tray still on ledge outside), glasses lightly fogged, face split blue/gold; Eli foreground; Sarah hand to mouth. |
| 9 | `s09_bare_feet` | `s09_bare_feet` | E02, M03 | Eli runs barefoot onto snowy porch; Mark (both dark gloves ON) kneels one knee catching Eli and lifting bare feet onto coat. Tray untouched on ledge. Full warm light on both faces. |
| 10 | `s10_hug_sarah` | `s10_hug_sarah` | S01 | Peak held hug in foreground; Sarah in socks at threshold lifts tray+2 plates from porch ledge with both hands, face softening into warm smile. |
| 11 | `s11_threshold` | `s11_threshold` | N05 | Inside hall: Mark carries Eli in (gloves still on); Sarah (tray already on hall table beside mug) closes door with free hand, blue seam narrows to warm home. |
| 12 | `s12_kitchen` | `s12_kitchen` | E03, M04 | Same kitchen table angle as Shot 3, healed: Mark in cream shirt (coat+gloves draped on chair back, glasses clear), Eli syrup on chin, Sarah sets 3rd plate, 3 mugs, gingerbread house, Mark's chair warm gold. |
| 13 | `s13_photo` | `s13_photo` | N06 | Sarah's cream-case phone frames Mark & Eli grinning (thumbs-up, syrup chin, 3rd plate edge) → soft shutter click → freezes into Photo Six. |
| 14 | `s14_ending` | `s14_ending` | *(silent)* | Exterior dawn rhyming Shot 1: door closed warm, porch ledge EMPTY, boot prints + knee print in snow foreground, chimney smoke, golden window showing 3 silhouettes at table (Eli waving). One quiet bell, no text, no voice. |
