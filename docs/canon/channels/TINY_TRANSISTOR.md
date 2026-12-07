# TINY TRANSISTOR — Channel Style Sheet

> **READ-ONLY CANON.** Locked by the owner. Never edit, move or delete. Suggest changes in `docs/canon_change_requests.md`.
> Precedence: the user's message in chat → **this sheet** → `docs/canon/DIRECTOR_BIBLE.md` → `tiny_transistor/STYLE_GUIDE.md` (for details this sheet does not cover).

## 1. Identity in one breath
Tiny electronics history and "how it works" stories, told by **T1**, a tiny transistor with gold gloves.
**Look:** a warm, dark miniature 1940s-style lab diorama in real three.js 3D, shot as **one continuous camera take** with no cuts.
**Sound:** pure real SFX, foley and room tone. **No music.**
**Approved reference:** `tiny_transistor/stories/993_05-dec-26_wasnt_supposed_to_work/` (the owner, 2026-12-03: *"this is perfect"*). Copy it.

## 2. Format
| Item | Value |
|---|---|
| Frame | 1080×1920, 9:16, 60 fps, native |
| Length | 25–35 s (993 = 33.0 s) |
| Tone mapping | `ACESFilmicToneMapping`, exposure 1.0 |
| Camera | One take. No cuts, ever. |

## 3. Start a new Short (exact recipe)
1. Find the next prefix: `ls tiny_transistor/stories | sort | head -1` → new prefix = that number − 1.
2. Create `tiny_transistor/stories/<rev>_<dd-mmm-yy>_<slug>/`. The date is the planned publish date.
3. Copy from 993: `index.html film.js timeline.json audio/build_soundtrack.py audio/fetch_sfx.py qa/render_short.mjs qa/cover.mjs qa/qa_audio.py qa/finalize.sh`.
4. Make symlinks: `ln -s ../../../skills/lemo-opuscar/node_modules/three three` and `ln -s ../../characters/t1_rig.js t1_rig.js`.
5. Edit `SLUG` and `NAME` at the top of `qa/finalize.sh`. Change the default stills times in `qa/render_short.mjs` to your beats.
6. Write `<slug>.md` (script and beat sheet), then `timeline.json`, then change the set and props in `film.js`. **Keep** the renderer, post chain, camera spline code, T1 rig, captions system and render scripts unchanged.

## 4. Story shape (8 beats, ~33 s)
| Beat | Time (s) | Job |
|---|---|---|
| 1 | 0.0–4.2 | **Setup A**: the plan, already mid-action at frame 0 |
| 2 | 4.2–8.0 | **Setup B**: the people |
| 3 | 8.0–12.0 | **Setup C**: the tools |
| 4 | 12.0–16.6 | **Failure**: cold grade, attempts fail |
| 5 | 16.6–20.6 | **The turn**: 1 s hush, then T1 switches ON and says his one line |
| 6 | 20.6–24.4 | **The dive**: macro explanation inside the thing |
| 7 | 24.4–28.6 | **Breakthrough**: gold light |
| 8 | 28.6–33.0 | **Title and celebration** |

**Writing:** parallel setup lines ("They had the idea / the scientists / the equipment"), then one "But…" line. T1 says **exactly one line**, in a speech bubble, at the turn. The final title restates the hook as the payoff. Facts are checked; dates are exact.

## 5. T1 (main character)
- Matches `tiny_transistor/characters/T1 Transistor Character Design Sheet.png`.
- Colours: body `#2D3139`, tab and limbs `#C8CCD2`, gloves, boots and ON glow `#FFC400`, ink `#151820`.
- In three.js: the 3D build inside 993's `film.js` (RoundedBox body with `T1` mark, extruded metal tab, canvas-texture face, inverted-hull ink outline). `root.scale = mm × 1.25`.
- Acting on 2s (`step12`). Squash and stretch are volume-preserving.
- Performance set: OFF (dark, slumped, lean 0.14) → ON (gold glow, ticks, on-ding) → walk (4 steps, a foley sound each) → point and tap → celebrate (hop every 0.625 s, `hop_land` each).
- **Scale is the story:** T1 is tiny on the bench. Frame him at FOV 34° from about 0.3 m so he fills 40–55% of frame height.
- Supporting cast: C1 Capacitor (`characters/C1 Capacitor Character Design Sheet.png`). A three.js C1 rig exists in `stories/991_08-dec-26_t1_vs_capacitor/c1_rig.js` (not yet approved canon; confirm with the user before reusing).
- Vacuum tubes and other parts: real industrial silhouettes (see `tiny_transistor/STYLE_GUIDE.md` §2.1). Never skin tints on glass.

## 6. Camera (one continuous take)
- One connected 3D set, **stacked vertically**: room-level story high (blackboard, doors), equipment in the middle (shelf, scope, PSU), bench, crystal and T1 low.
- Hermite spline through keys `{t, p, l, f}`, a key every 1.0–2.0 s, about 22 keys in 33 s.
- FOV: 38–41° room, 36° equipment, 34–35° T1 and macro. ≤ 3° change between neighbouring keys.
- Clipping: `near = clamp(0.04·d, 0.0004, 0.05)`, `far = 30`.
- Breath on always: `a = 0.0045·d` (formula in the Director Bible §2.5).
- Impact shake only on story hits: spark `0.004·d`, scope boom `0.006·d`.
- Macro dive: from the bench (d ≈ 0.3) to about 3 mm from the surface. Go *under or beside* gold and glass props, never through them. Clamp the camera above the crystal.
- DOF: BokehPass `focus = d`, `aperture = clamp(0.0016/d, 0.0005, 0.08)`, `maxblur 0.006` (0.009 when d < 0.05).
- Frame 0 is mid-action (993 uses chalk pre-roll `PRE = −0.42 s` and a caption pre-roll of 0.32 s).

## 7. Set, light and grade (993 values)
- **Set:** wooden bench, green blackboard, frosted office doors with gold lettering, green CRT scope, black PSU with an analogue meter, desk lamp, dust motes in light beams. Props are real 3D (RoundedBox, Extrude). Prop text is `CanvasTexture`.
- **Fog:** `FogExp2('#1b1612', 0.16)`.
- **Lights:**

  | Light | Value |
  |---|---|
  | Hemisphere | `#a9bfd6` / `#3a2c20`, 0.5 |
  | Window key (directional, shadows 2048) | `#a8c8ff`, 0.9, from (−2.5, 3.2, 1.6) |
  | Board spot | `#ffe2b8`, 2.2 |
  | Desk lamp (spot, shadows) | `#ffd49a`, 0.55 × level |
  | Door practicals | `#ffc98a` |
  | CRT | `#7dff9a` → `#ffbe3a` after the surge |
  | Gold breakthrough | `#ffb52e`, 0.08 |
  | Spark | `#bfe0ff`, short pulses |
  | T1 glow | `#ffc400`, inside the rig |

- **Mood arc:** warm (setup) → **cold** (failure, cold mix up to 0.85) → **hush** (1 s: hemisphere −35%, exposure −18%) → warm (T1 ON) → **gold** (breakthrough) → warm celebration.
- **Post:** `RenderPass → BokehPass → UnrealBloomPass(0.4, 0.5, 0.9)` (+0.25 at breakthrough, +0.35 pulse on the boom) `→ OutputPass →` grade: lifted blacks `c·0.94 + (0.035, 0.027, 0.02)`, flash colour `(1.0, 0.78, 0.32)`, vignette 0.32, 2-px grain at 0.018.
- `setPixelRatio(1)`, HalfFloat composer, MSAA 4.

## 8. Captions
| Item | Value |
|---|---|
| Font | Avenir Next 800, 82 px, line height 104 px, `#FFF8EC`, letter-spacing −0.5 px |
| Shadow | `0 0 2px #151820, 0 3px 0 rgba(21,24,32,.85), 0 8px 28px rgba(10,8,6,.65)` |
| Scrim | Soft radial `rgba(12,9,6,.42 → 0)`; no boxes |
| Keyword | `#FFC400` (cold mood `#9FD8FF`, gold mood `#FFE7A3`) |
| Limits | 2 lines (3 for the title), 2–3 words per line |
| Top y | Setup 1185 · macro 1220 · title 1130 · T1 speech bubble 250 |
| Animation | Words stagger 0.085 s; pop 0.22 s `backOut`; rise 26 px from 6 px blur; exit 0.2 s |
| T1 bubble | `#FFFDF6`, radius 64, 7 px ink border and tail, gold `T1` tag, 70 px text, keyword `#D99000` |
| Title card | 76 px lines, keywords Georgia italic 700 80 px, `TINY TRANSISTOR` badge (gold, ink border) pops 0.9 s after the title |

Caption bands: top 250–600 and lower 1150–1450. Subjects stay out of them.

## 9. Sound
- **No music.** Ignore earshot's "add music" suggestion.
- Bed: lab room tone plus scope buzz at −21 dB, the full length, decorrelated L/R. It dips for the hush and the macro.
- Every visible event has its sound, cued from `timeline.json` (±1 frame): chalk, switches, needle, CRT hum, lamp click, probe taps, spark, crumple, T1 on-ding, tiny steps, tap, dive whoosh, contact, surge, ding, gasp, hop-lands.
- Whoosh (`whoosh_air`, −11 to −14 dB) only on real camera travel.
- 1 s hush before the turn. The first sound after it is T1's on-ding.
- Gain range −5 dB (contact, lamp) to −20 dB (far footsteps). Pan = screen x within ±0.4.
- CC0 / CC BY only, listed in `CREDITS.md`.

## 10. Render and deliver
- `node qa/render_short.mjs --stills <times>` → check them → `node qa/render_short.mjs --video` → `node qa/cover.mjs` → `python3 audio/build_soundtrack.py` → `zsh qa/finalize.sh` → `qa_audio.py`.
- Master: two-pass `loudnorm=I=-14:TP=-1.5:LRA=11:linear=true`, then `volume=-0.2dB`; AAC 256 kbps 48 kHz. Target **−14.0 LUFS, ≤ −1.5 dBTP**.
- Video: `libx264 -preset slow -crf 17 -tune grain -pix_fmt yuv420p -r 60 -movflags +faststart`. 33 s ≈ 190 MB. Much bigger means the grain is too fine.
- Output folder `output_video/tiny_transistor/<rev>_<dd-mmm-yy>_<slug>/`: `<Title>.mp4`, `<Title>_sfx.wav`, `Cover.jpg` (1080×1920), `CREDITS.md`, `publish_guide.md`, `cues_report.json`. Relative symlinks to the `.mp4` and `Cover.jpg` in the story folder.
- Cover: `window.renderCover(t)` at the most emotional readable frame, 132 px title, gold badge.

## 11. Never
- Cuts, white-canvas 2D look (legacy, only if the user asks), music, meme SFX.
- A camera passing through props; glass between lens and subject; a light near a macro lens.
- T1 off-model (other colours, other shape), or more than one T1 line.
- Rewriting the 993 machinery instead of copying it.
