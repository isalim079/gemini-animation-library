# MindFable (`@mindFable079`) — Channel Style & Production Guide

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
   - **Top-center pill badges** (`SLEPT: 2 HOURS`, `FINAL INTERVIEW`, `UH-OH`, `1 IN 5 WERE HOOKED`) and animated meters (`YAWN-O-METER` shifting green → yellow → red).
   - **Clean white research cards** for psychology citations (e.g. `Robins (1974) ~900 Vietnam veterans`, `1 in 10 a year later`).
   - **Comic punctuation:** Dotted trajectory arcs, tremble lines, sweat drops, `?` / `!` icons.
3. **Captions:**
   - Placed in the lower-center safe band (`y ≈ 1380–1450` on `1080×1920`).
   - **2–4 words per phrase**, bold white sans-serif with thick `#151820` outline.
   - **Key words highlighted in `#F4B400` / `#FFC400` yellow** (often ALL-CAPS for emotional/scientific punch: `HEROIN addiction.`, `PANICKED.`, `WEIRD part.`, `the old CUES.`).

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
    └── <dd-mmm-yy>_<story_slug>/
```
