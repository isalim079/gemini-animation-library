# The Transistor That Wasn't Supposed to Work — Tiny Transistor

- **Series:** Tiny Transistor (`T1`)
- **Date Slug:** `993_05-dec-26_wasnt_supposed_to_work`
- **Format:** `1080×1920` (9:16 Short), `60 fps`, `33.0 s`
- **Engine:** three.js `0.170` (vendored from `skills/lemo-opuscar`), deterministic `window.render(t)`, rendered 1:1 at native 1080×1920 on headless Chrome (Metal GPU).
- **Camera rule:** **ONE continuous take.** No cuts. A single camera travels through one connected 1947 lab set: chalkboard → frosted-glass office doors → bench equipment → oscilloscope → crystal + T1 → macro dive into the germanium surface → out along the wire to the oscilloscope → wide pull-back. Camera and light run at smooth 60 fps; T1's acting is stepped on 2s (12 fps) per the series guide.
- **Audio:** pure real SFX + Foley + room tone (no music), `earshot`-audited, `-14 LUFS`, `-1.5 dBTP`.
- **Source of truth:** `timeline.json` — beats, captions and every SFX cue. Both `index.html` and `audio/build_soundtrack.py` read it.

## Logline
Bell Labs had a brilliant idea, three great scientists and a bench full of equipment, and the amplifier still did nothing. The answer was hiding on the crystal's surface.

## Facts kept honest
- Shockley's 1945 field-effect amplifier idea gave no measurable effect.
- Bardeen explained why (1946): electrons trapped in **surface states** screened the field.
- Brattain's surface experiments led to the gold point-contact device: **December 1947**, the first working transistor (Computer History Museum).

## Beat sheet (one camera move, no cuts)

| # | Time | Caption | Picture / camera | Key sound |
|---|---|---|---|---|
| 1 | 0.0–4.2 | **They had the idea.** | Hook: chalk *draws itself* on a slate board: Shockley's field-effect amplifier sketch (`FIELD-EFFECT AMPLIFIER · 1945`). Camera slides right along the board, chalk dust in the lamp shaft. | chalk scratch, chalk tap |
| 2 | 4.2–8.0 | **They had the scientists.** | Camera keeps sliding onto three frosted-glass office doors. Lights flick on behind each one in turn; backlit silhouettes lean, write, scratch heads. Gold-leaf names `SHOCKLEY · BARDEEN · BRATTAIN`. | 3 light-switch clicks, distant footsteps |
| 3 | 8.0–12.0 | **They had the equipment.** | Camera swoops down over the bench: power supply flips on, meter needle swings, CRT oscilloscope warms up, desk lamp clicks on over the germanium crystal. | relay click, needle twist, CRT hum, lamp click |
| 4 | 12.0–16.6 | **But it still refused to work.** | Push into the scope: **flat line.** Probe taps, a spark, still flat. Attempt counter `#112 → #113 → #114`. A crumpled note drops past. Light cools and dims, then quiet. | probe taps, spark, buzz, paper crumple, room tone dips |
| 5 | 16.6–20.6 | T1: **"Maybe you're looking in the wrong place."** | Tilt down from scope to the crystal: tiny T1 sits beside it. Eyes switch ON (gold glow). T1 hops up, walks over, taps the crystal, points **down at its surface**. | ON ding, tiny footsteps, tap |
| 6 | 20.6–24.4 | **The electrons were stuck at the surface.** | Camera follows the finger and dives into the surface. The crystal turns to glass to reveal the atom lattice; a glowing red sheet of trapped electrons blocks the blue field lines coming down. | dive whoosh, low hum, sizzle |
| 7 | 24.4–28.6 | **So they touched it. Dec 1947: IT WORKED.** | Two gold points press onto the surface. The electrons break free: a small cyan input wave goes in and a big gold wave comes out. Camera rides the output wire up to the scope as a huge amplified wave erupts. Bloom flash. | contact click, power surge, ding, human gasp |
| 8 | 28.6–33.0 | **The transistor that wasn't supposed to work.** / `TINY TRANSISTOR` | Continuous wide pull-back: whole lab, warm lamp, T1 cheering on the bench, golden wave glowing. The camera keeps drifting until the end. | whoosh, laugh, bell chime, room tone out |

## Retention notes
- Frame 1 is chalk already mid-stroke, with the caption on screen. Something moves on every frame.
- Rule of three: idea, scientists, equipment, then "but" with a light flip (warm to cold) at 12.0 s.
- One dramatic hush (15.8–16.8 s) before T1's line.
- Payoff = visible amplification (small wave in, big wave out). It closes the loop opened by the flat line.
