# Stills & Motion Preview QA — Revision Pass (Look & Continuity Approval)

Episode: `991_14-dec-26_journey_begins` (`Big Brother · Journey Begins`)
Local toolchain: three.js r170 + headless Chrome (`pixelRatio = 1`, zero `PAGE ERROR`s) + FFmpeg · zero paid generation credits · zero protected files modified.

## What was checked
1. **Big Brother on-model consistency (referencing `RAFI_CHARACTER_SHEET.png` and `The Second Cup`):**
   - Restored sculpted wavy dark hair with organic outer tufts and the signature loose swept S-curve forelock.
   - Restored lean angular jaw/cheek silhouette, trimmed dark beard + moustache + soul-patch, prominent straight dark brows, and almond-shaped dark eyes.
   - Restored softly squared amber-brown glasses (`#A45D31`) with 100% clear lenses and zero glare over the irises.
   - Matched the same short-sleeved sand sleep tee (`#E6D1A9`, ribbed crewneck collar) and charcoal lounge trousers (`#333A39`) from bed (`t = 1.20 s`) → curtain pull (`t = 17.40 s`) → window handoff (`t = 28.00 s`).
   - Verified Big Brother starts **without** glasses in Shot 1 (folded on the bedside table) and wears them in Shots 5 and 8.
2. **Bedroom & Curtain Continuity (`t = 1.20 s`, `15.20 s`, `17.40 s`, `preview_curtain_pull.mp4`):**
   - Retained legible analog 6:00 a.m. bedside alarm clock (clean hands, clear `12/3/6/9` numerals, `AM`) and lower-left `"Rainy day"` caption in the safe zone.
   - Unified the curtain fabric (cream-oatmeal linen `#D6CBB7` with soft vertical folds `#B3A58E`) and dark-wood rod/rings across Shot 1 (cooled by 6:00 a.m. dawn shade) and Shot 5 (warmed as the gap opens).
   - Verified `curArmsLayer` depth ordering (`z = +0.04` behind torso `z = +0.12`): zero arm/back overlap at closed seam (`t = 15.20 s`) and seamless shoulder joins as both hands visibly grip and travel with the sliding linen hems (`t = 15.35–18.0 s`) while warm mist-filtered morning light spreads dynamically across the room and Big Brother's shoulders.
3. **Ground-Floor Window Handoff & Weight Transfer (`t = 28.00 s`, `28.50 s`, `29.40 s`, `preview_newspaper_handoff.mp4`):**
   - Restaged across a clearly open ground-floor window with wooden sill, open outward casement shutter, sheltered concrete rain overhang, indoor terrazzo floor + baseboard (left), and wet concrete pavement + asphalt street (right).
   - Verified grounded contact shadows under Big Brother's indoor stance, both of Jack's shoes on the wet pavement, and both tires + kickstand of Jack's dark-green step-through bicycle (with strapped canvas satchel & folded paper edges fully in frame).
   - Verified single-newspaper transfer choreography (12 fps character hands, 60 fps rain/camera): Jack extends paper (`26.0–27.1 s`) → shared two-handed grip across the sill (`27.1–28.25 s`) → Big Brother takes weight (subtle downward settle & leftward pull, `28.25–28.60 s`) → Jack opens fingers and draws hand back (`28.60–30.0 s`).

## Measured Stills & Motion Preview Table

| Asset | Time / Span | Specs | Checks | Verdict |
| --- | --- | --- | --- | --- |
| [t_01.20.jpg](stills/t_01.20.jpg) | `1.20 s` (S01) | 1080×1920 | 6:00 a.m. clock & folded amber glasses sharp FG; on-model Big Brother soft BG (no glasses, loose forelock, short-sleeved sand tee); `"Rainy day"` clear lower-left; unified linen curtains cooled by dawn | **PASS** |
| [t_17.40.jpg](stills/t_17.40.jpg) | `17.40 s` (S05) | 1080×1920 | Unified linen curtains mid-open; both hands visibly gripping fabric hems; warm mist-filtered morning light spreading over wall & shoulders; exterior rain active | **PASS** |
| [t_28.00.jpg](stills/t_28.00.jpg) | `28.00 s` (S08) | 1080×1920 | On-model Big Brother (clear amber glasses) & approved Jack across clearly open ground-floor window; indoor floor + wet pavement + grounded shadows on feet & bicycle; both hands gripping single folded newspaper | **PASS** |
| [preview_curtain_pull.mp4](preview_curtain_pull.mp4) | `15.0–19.0 s` (4.00 s) | H.264, 1080×1920, 60 fps, 2.2 MB | Smooth curtain slide + rings; 12 fps hands locked to hems; dynamic cool→warm morning light spread; zero page errors | **PASS** |
| [preview_newspaper_handoff.mp4](preview_newspaper_handoff.mp4) | `26.0–30.0 s` (4.00 s) | H.264, 1080×1920, 60 fps, 2.6 MB | Single newspaper transfers from Jack to Big Brother; Big Brother takes weight before Jack opens hand and pulls back; zero page errors | **PASS** |
