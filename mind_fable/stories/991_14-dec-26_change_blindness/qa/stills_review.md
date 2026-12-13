# Stills QA Review — `991_14-dec-26_change_blindness`

Measured face luma & hoodie hue (Pillow on `qa/stills/`):
- `t_00.00.jpg`: `face_luma = 226.2`, `bg_luma = 11.7`, `contrast = 214.5`, `hoodie_hue = 40.9°` (within MindFable targets: face 226–240, contrast ≥ 60, hue 36–48°)
- `t_06.50.jpg`: `face_luma = 226.2`, `bg_luma = 11.7`, `contrast = 214.5`, `hoodie_hue = 40.9°`
- `t_16.80.jpg`: `face_luma = 226.6`, `bg_luma = 12.2`, `contrast = 214.4`, `hoodie_hue = 44.0°`

| t (s) | subject in frame & focus | caption clear of face | no camera-in-geometry | exposure OK | on-model | verdict |
|---|---|---|---|---|---|---|
| 0.00 | Zico & Leo in WS diner booth, sharp | Top hook text `y=118..280`, clear | Yes | Yes | Zico yellow hoodie + Leo 3 fingers | PASS |
| 1.50 | Zico & Leo in WS diner booth, sharp | `Three things will change` at `y=1350`, clear | Yes | Yes | On-model | PASS |
| 3.20 | Zico & Leo in WS diner booth, sharp | `No way.` + `FOUND 0/3` top-left, clear | Yes | Yes | On-model | PASS |
| 6.15 | Pre-flicker 1: red ketchup bottle on table | `FOUND 0/3` clear | Yes | Yes | On-model | PASS |
| 6.24 | Flicker 1 dark frame: ketchup swapped to mustard | Clear | Yes | Intentional 100 ms dip | On-model | PASS |
| 6.50 | Post-flicker 1: yellow mustard + sweat drop | `Was that…?` clear | Yes | Yes | On-model | PASS |
| 9.50 | Zico `> <` flail (`My eyes!!`) | Clear | Yes | Yes | On-model | PASS |
| 11.55 | Pre-flicker 2: Leo laughing, plant visible | `Wow. Eagle eyes.` clear | Yes | Yes | On-model | PASS |
| 11.64 | Flicker 2 dark frame: window plant gone | Clear | Yes | Intentional 100 ms dip | On-model | PASS |
| 11.90 | Post-flicker 2: Leo laughing, sill empty | `Want a...` clear | Yes | Yes | On-model | PASS |
| 14.20 | Leo lifts blue mug to chin | `I saw all three` clear | Yes | Yes | On-model | PASS |
| 14.94 | Flicker 3 dark frame: mug swaps blue → pink | Clear | Yes | Intentional 100 ms dip | On-model | PASS |
| 15.30 | Post-flicker 3: Leo sipping pink mug, Zico suspicious | Clear | Yes | Yes | On-model | PASS |
| 16.80 | Comment beat: diner check `0 1 2 3` slides, Zico Look | `COMMENT YOUR NUMBER.` + `Your turn.` clear | Yes | Yes | On-model | PASS |
| 18.20 | Comment beat tail: `THEN WATCH.` | Clear | Yes | Yes | On-model | PASS |
| 19.30 | Reveal 1 split-screen BEFORE/AFTER + Zico `WHAT?!` | Stamp top + caption clear of face | Yes | Yes | On-model | PASS |
| 19.90 | Reveal 2 split-screen BEFORE/AFTER + Zico `The PLANT?!` | Stamp top + caption clear of face | Yes | Yes | On-model | PASS |
| 21.00 | Reveal 3 push-in CU Leo + red circle around pink mug | Stamp top + `Since when...` clear | Yes | Yes | On-model | PASS |
| 22.20 | Term card `CHANGE BLINDNESS` + `Simons & Levin, 1997` | Card top + caption clear | Yes | Yes (REVELATION warm glow) | On-model | PASS |
| 23.68 | Flicker 4 dark frame: room resets to Frame 0 state | Clear | Yes | Intentional 100 ms dip | On-model | PASS |
| 23.95 | Exact Frame 0 loop match (ketchup, plant, blue mug, 3 fingers) | Top hook text back cleanly | Yes | Yes | On-model | PASS |
