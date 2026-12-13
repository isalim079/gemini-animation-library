# Stills QA Review — `989_15-dec-26_revenge_bedtime_directors_cut` (Cinematic Transitions & Kinetic Ending Verified)

- **Verified via:** `node qa/render_short.mjs --stills` (`0` page/console errors) AND decoded final MP4 inspection using `.agents/skills/watch/scripts/watch.py` (`--engine local --fps 1 --resolution 1024`) across `0:00.0–0:52.0`.
- **Audio & Sync Verified via:** `earshot` (`qa/qa_audio.py`, `p_real = 0.894`, `0` of `13` windows synthesized, mean CLAP `+2.1`, `0` clipped samples, `−16.2 LUFS`, `−2.0 dBTP`, `77%` cue sync within `40 ms`, `84%` within `100 ms`, `median |offset| = 19 ms`) + `qa/earshot_sheet.png`.

## All 5 Visual Fixes Verified Cleanly in Final MP4
1. **Human Alternating Leg Walk (`Shot 1` `2.4–4.5 s`, `Shot 2` `5.5–6.95 s`, `Shot 4` `15.5–17.5 s`):**
   - `drawZicoFrontWalk` animates alternating knee bend, foot vertical lift, shoe foreshortening, body bob/sway, swinging arms, and locked briefcase grip in Shots 1 & 2.
   - `drawZicoSideWalk` animates true 2-segment human walking legs (thigh → knee → shin → pivoting sneaker) + counter-swinging arm + canonical spiky Zico hair & open `#F4B400` yellow hoodie / white tee / swinging lanyard in Shot 4.
2. **Removed Shot 4 (`~17 s`) Background Overlay Box:**
   - Removed the unclipped `fillRect` box on `zicoCard` and switched `fgFrame` to `MeshBasicMaterial(..., alphaTest: 0)`, yielding seamless transition from dark `#0E1626` bedroom to warm `#E8DFCA` washroom tiles.
3. **Fixed Shot 6A (`24 s`) Overhead Bed Character Break:**
   - Replaced the detached head/oval with canonical `MindFableZico.drawZico` resting head-on-pillow, seamlessly connected neck/collar/hoodie, tucked cleanly under the duvet blanket.
4. **Fixed Shot 7 (`~30 s` / `32.8 s`) Zico & Leo Characters:**
   - Canonical `MindFableZico.drawZico` rotated `-Math.PI / 2` sleeping with spiky hair on left pillow, dark shade applied via `source-atop` (zero box).
   - Canonical `MindFableLeo.drawLeo` (`y = 260` anchor, `holdPhone: 1`) leaning on right pillow holding the glowing cyan `#7FB3D5` smartphone with blanket over legs.
5. **Extended Morning Ending, Optical Transitions & Kinetic Caption (`Scenes 9–12`, `0:36.0–0:52.0`):**
   - **Optical Cinema Transitions:** Opening fade-in (`0.00–0.45 s`), door-close fade dip (`5.22–5.76 s`), hallway dip (`15.36–15.64 s`), basin & POV eyelid blackouts (`22.62–23.38 s`, `25.18–25.82 s`), dawn `#dawnVeil` + bloom light-veil dissolve (`34.15–35.75 s`) with clean phone & `2:14 AM` retirement before `34.80 s`, plus micro-breaths & focus settle on morning cuts (`39.5, 41.5, 44.0 s`).
   - **Scene 9 (`36.0–39.5 s`):** Continuous single-sprite sit-up rotations (`drawSittingZico` `36.20–37.35 s`, `drawSittingLeo` `37.55–39.15 s`) smoothly rotating from horizontal pillow rest to upright edge seating with zero popping or ghosting; cold grey `#9AA3AD` → soft pale morning daylight `#B8C4CE`.
   - **Scenes 10A, 10B & 11 (`39.5–47.5 s`):** Living MCU push-ins (`2.44 -> 2.34`) on Zico (`39.5–41.5 s`, calm inhale `40.2 s`) and Leo (`41.5–44.0 s`, cooler shadow, dark circles, furrowed brow, hand rubbing temple), then silent eye contact (`44.0–47.5 s`).
   - **Scene 12 (`47.5–52.0 s`):** Theatrical pull-back (`6.12 -> 6.28`) with continuous spinning ceiling fan, smooth 45% dark vignette, subtle optical focus shift, and **kinetic ending typography** (`47.95–51.85 s`): masked upward word stagger (`REVENGE` → `BEDTIME` → `PROCRASTINATION`), gold-accented hairline divider rule, staggered italic subtitle (*Staying up late just to feel free.* with warm highlight on `free.`), and upward blur/scale exit into black (`51.0–52.0 s`).
