# MindFable (`@mindFable079`) — Channel Style & Production Guide

> **Canon moved:** [`MINDFABLE_MASTER_STYLE_GUIDE.md`](MINDFABLE_MASTER_STYLE_GUIDE.md) (v1.0, 2026-12-03) is the master spec. It covers the three.js Lit Paper Diorama, the numeric 1:1 camera, lighting presets, sound, voice, captions and the scene schema; [`MINDFABLE_REFERENCE_CARD.md`](MINDFABLE_REFERENCE_CARD.md) is its compact system prompt. This file keeps the original measured channel notes; where they disagree, the master guide wins.

- **YouTube Channel:** [`@mindFable079`](https://www.youtube.com/@mindFable079)
- **Niche:** Psychology storytelling, cognitive biases, behavioral studies, everyday habits, and relatable human moments.
- **Formats:**
  - **YouTube Shorts:** `1080×1920` (9:16), `30 fps` (or `60 fps`), `33–49 s` (`~13–18` cuts per Short, `2.1–2.6 s` average shot length).
  - **Long-form:** `1920×1080` (16:9), `2.5–8.5 min`, story-driven case studies + Zico metaphors.

---

## 1. Main Protagonist — Zico

Reference sheet: [`characters/Zico_Character_Design_Sheet.jpg`](./characters/Zico_Character_Design_Sheet.jpg)

| Attribute | Spec |
| :--- | :--- |
| **Name / Age / Role** | **Zico**, age `20–24`, Main Protagonist & stand-in for the viewer |
| **Personality** | Curious, thoughtful, relatable, sometimes anxious, always learning & growing |
| **Hoodie (Signature)** | `#F4B400` warm golden yellow zip-up hoodie (swap/layer with white shirt + red tie for interview/formal skits) |
| **Body / Skin** | `#FFFFFF` pure white stylized bean/marshmallow cartoon figure |
| **Hair & Outlines** | `#2B2B2B` thick consistent ink outlines + messy friendly dark-brown hair |
| **Backpack** | `#2A3F6F` navy blue backpack (worn in walking/daily-life scenes) |
| **Accent Color** | `#F7E8C6` warm cream |
| **Face** | Simple cute black dot eyes + wide expressive mouth + dynamic eyebrows (`Happy`, `Excited`, `Curious ?`, `Thinking`, `Surprised !`, `Confused`, `Sad`, `Anxious` sweat drops, `Frustrated` anger cross-vein, `Relieved` sigh puff) |

---

## 2. Visual & Motion Language (Measured from `@mindFable079`)

Analyzed from Shorts `dEk3FEOvCN4` (*Don't Yawn in Your Job Interview*), `3lmt-RwJ2LM` (*The Woman Who Can't Feel Fear*, `1,000` views), and `kA2dLIsg3e4` (*Why Most Soldiers Didn't Stay Hooked on Heroin*, `1,100` views):

1. **Illustration & Lighting:**
   - Thick `#2B2B2B` cartoon ink outlines with clean flat + soft cel-shading.
   - Pure `#FFFFFF` characters contrast sharply against rich, moody editorial backgrounds (e.g., dark bedroom with warm string lights, bright teal medical lab, sunny suburban street vs dusty jungle tent, neutral office with Venetian blinds).
2. **UI & Study Callout Overlays:**
   - **Top-center pill badges** (`SLEPT: 2 HOURS`, `YOUR BRAIN FIXES IT`, `UH-OH`, `1 IN 5 WERE HOOKED`) — keep labels simple enough for a 10-year-old (3–4 plain words, never scientific jargon).
   - **Clean white research cards** for psychology citations (e.g. `Adelson, 1995 · MIT`, `Robins (1974) ~900 Vietnam veterans`) — hold static cards `<= 2 s` and always add slow camera zoom or character motion so no still frame sits `> 3 s`.
   - **Comic punctuation:** Dotted trajectory arcs, tremble lines, sweat drops, `?` / `!` icons.
3. **Captions & Mute-Readable Hooks:**
   - **0:00 Hook Question:** When opening with a viewer question/riddle, display the **complete question** in bold white text with dark outline right from frame `0:00` (`0–3 s`) so mute viewers read the full challenge immediately without waiting for word-by-word reveals.
   - **Lower-center captions:** Placed in `y ≈ 1380–1460` on `1080×1920`, **2–3 words per phrase**, bold sans-serif (`~58–62 px`) with `#151820` stroke (`lineWidth ≤ 9 px`).
   - **Word spacing (`gap`):** Leave **`>= 28–30 px`** between words so thick outlines and `1.10×` word-pop animations never touch or fuse (`"It looks much"`, never `"Itlooksmuch"`).
   - **Key words highlighted in `#F4B400` / `#FFC400` yellow** (often ALL-CAPS for emotional/scientific punch: `HEROIN addiction.`, `PANICKED.`, `WEIRD part.`, `the old CUES.`).
4. **Zico Rigging & Visual QA Rules:**
   - **Shared Canonical Rig:** Always use [`characters/zico_rig.js`](./characters/zico_rig.js) (`MindFableZico.drawZico`, previewed in [`characters/zico_preview.html`](./characters/zico_preview.html)) instead of re-drawing ad-hoc stick/block shapes. Symlink `zico_rig.js` into each story/thumb dir so `skills/lemo-opuscar`'s static server (`serve.mjs`) serves it inside `/@film/` without `403`.
   - **Signature `@mindFable079` Anatomy & Outfit (verified from channel frames):**
     - **Hair:** Sharp swept-right coffee-brown spiky flame tufts (`#38261E`) using tapered cusp tips + warm zigzag wisps (`#5C4033`) + bangs clear of the eyebrow line (never puffy/cloud curves).
     - **Head & Face:** Wide marshmallow dome (`#FFFFFF`) with soft lower-left `#E3E8F0` cheek rim shading, tiny side ears under sideburns, `uh-oh` wide sclera+pinpoint eyes & sweat drops for shock beats, and `Path2D`-clipped mouths (`#6B191C` throat + `#EA6958` coral tongue).
     - **Hoodie:** Open `#F4B400` zip hoodie showing a white crew-neck tee inside, plush rolled neck collar, white bead-tipped drawstrings, diagonal pocket slits, and `#2A3F6F` navy backpack with outer collar straps.
   - **Lip-sync & expression gating:** Drive mouth openness from `rms_60fps` strictly during Zico's own lines (`role === "zico"`); keep closed/expressive poses (`curious ?`, `thinking`, `surprised !`, `happy` wave) cleanly matched to the narrator's beat.
   - **Seamless Shorts loop:** At `t = duration`, ease UI pills, camera framing, and Zico visibility back to match Frame `0` (`t = 0.00`) for clean autoplay looping.
   - **Visual & optical proof QA:** Inspect key stills (`still.mjs`) for layout overlap before full `video.mjs` rendering. For optical/perception proofs, verify exact rendered pixel values with Pillow on `t_0.00.jpg` and reveal frames, use smooth blurred shadows (`multiply`) rather than tile-snapped shading so illusions hold genuinely, and keep background boards/objects at **full colour & contrast** during proof reveals so the viewer clearly sees the comparison.

---

## 3. Story Structure (MindFable Short Formula)

1. **0–3 s Hook:** Visual situation or paradox (*"Imagine you could never feel afraid again..."* or Zico knocking on an interview door after 2 hours of sleep).
2. **Body (Real Science / Case Study):** Vivid animated scenes + subtle top citation badge (`2.45–2.65 words/sec`, `~150 WPM`).
3. **Zico Interruption (~60–75% mark):** Zico chimes in directly as the viewer (*"Oh, wait. That's kind of awesome."* / *"Wait, I scroll every night in bed, so the bed is the cue?"*), pivoting from abstract science to personal daily life.
4. **Payoff Button (Last 3–5 s):** Crisp memorable closing line (*"Because sometimes the habit isn't only in you. It's in the room."*).

---

## 4. Folder Convention

```text
mind_fable/
├── characters/Zico_Character_Design_Sheet.jpg
├── STYLE_GUIDE.md
├── voice_profile/
│   ├── VOICE_PROFILE.md
│   ├── generate_mindfable_voice.py
│   ├── ref_narrator.wav          # Local extracted 8.3s narrator reference
│   └── ref_zico.wav              # Local extracted 4.2s Zico reference
├── research/                     # Git-ignored channel downloads & transcripts
├── output_video -> ../output_video/mind_fable
└── stories/
    └── <rev>_<dd-mmm-yy>_<story_slug>/   # Reverse countdown prefix (999, 998, ...) so newest sorts on top
```

---

## 5. Standard Export & Thumbnail Package

For every completed MindFable episode, export into `output_video/mind_fable/<rev>_<dd-mmm-yy>_<story_slug>/` (decrementing `<rev>` from the lowest existing prefix so the newest story stays on top, and visually inspect the cover/thumbnail before delivering):
1. `<Story_Title>.mp4` (`1080×1920`, `60 fps`, `-14.0 LUFS`, true peak `<= -1.0 dBTP`, symlinked inside `stories/<rev>_<dd-mmm-yy>_<story_slug>/`).
2. `Cover.jpg` (`1080×1920` `9:16` Shorts thumbnail matching the Shorts video ratio — keep hook text `<= 3` words + Zico + focal visual centered inside `y = 480..1460` safe band; only create a `16:9` `1280×720` thumbnail when producing a `16:9` long-form video).
3. `publish_guide.md` (primary + A/B titles, engagement pinned comment question, SEO description, hashtags, Studio backend tags, upload checklist).
4. `CREDITS.md` & `cues_report.json` (`earshot` audited: `p_real >= 0.77`, `launch-grade`, zero critical/major issues).
