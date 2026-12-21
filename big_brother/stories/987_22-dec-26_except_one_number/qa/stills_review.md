# Stills QA Review — Big Brother `987_22-dec-26_except_one_number`

## Fixes Applied After Pass 1
1. Extended foreground thumb silhouette in `arif_rig.js` smoothly off-screen bottom-right so no cut edge floats mid-frame.
2. Fixed S05 top-down ECU camera X alignment (`pos.x = 0.0`) so phone remains strictly upright during the tear-on-Delete push.
3. Positioned `#captions` at `y = 1412` and S10 `#endQuestion` at `y = 1372` so neither overlaps the phone `Delete` dialog, Arif's face/chin, or the warm `Dad — Home` contact avatar.

## Per-Scene Pass Summary
- **S01 (`0.00`, `1.20`):** Frame 0 mid-action (`DELETE CONTACT? Dad`, thumb hovering, voicemail waveform active). PASS.
- **S02 (`5.25`):** Arif MCU with cool phone glow below, dark forehead, red clock rim right, cool moon fill left, navy sweater, tired brown eyes with red lower lids. PASS.
- **S03 (`9.84`, `11.84`):** Generic UI sweep (Recent Items → Gallery → Dad chat `"Did you eat something?"`), zero brand logos. PASS.
- **S04 (`14.54`, `16.55`):** Contacts (1) Dad only → dim → wake tap returns `DELETE CONTACT? Dad`. PASS.
- **S05 (`19.25`):** Upright ECU thumb hovering over red `Delete` with refracting tear droplet. PASS.
- **S06 (`22.15`, `23.58`):** Thumb curves to `Cancel` → eye-level CU Arif eyes shut, brows knit, tear catchlight, caption clear below chin. PASS.
- **S07 (`27.17`):** CU hold during voicemail replay, glistening wet eyes, red rim right. PASS.
- **S08 (`32.91`):** Top-down rename `Dad — Home` with warm amber glow & glowing house icon. PASS.
- **S09 (`36.38`, `37.88`):** Profile medium Arif with warm amber nose/lip edge & moon hair rim lowering phone onto pillow. PASS.
- **S10 (`39.83`, `42.69`):** Warm amber `Dad — Home` on pillow with clean reflection line below → seamless loop reset to Frame 0. PASS.
- **Cover (`Cover_Vertical.jpg`):** Warm amber `Dad — Home` steering-wheel hand avatar + glowing house icon + `EXCEPT ONE NUMBER.`. PASS.
