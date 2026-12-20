---
videomd: 1
name: reference
description: '“reference”. Made with (inferred): AI-generated video 56% (to confirm), code / template render 20%, 3D render 13%, still image + pan/zoom 11%'
source:
  file: reference.mp4
  sha256: cf4c3cfab6aef9731ad5643d36b81cb2b95fc5ebb9d90c9e9ba6d00a39601e75
  duration: 510.333
  size: 1920x1080
  fps: 24.0
  aspect: '16:9'
shots: 90
lang: en
made_mix:
  ai_video: 0.5631
  code_render: 0.2004
  cg_3d: 0.1265
  still_motion: 0.1101
confidence: 0.467
readers:
- tools
open_questions: 88
generator:
  name: rea-video
  version: 0.1.0
---

# reference.mp4

**Verdict** (inferred): Mixed production: live action or AI, to confirm 56% + code / template render 20% + 3D render 13% + still image + pan/zoom 11%; overlays: animated sticker / GIF, styled text, text labels, static graphics, static sticker, subtitles, title (composited in code / an editor); real material used: UI screenshot (5.2s); audio: music 90.7BPM (to confirm, leaning stock library music) + 100 sound effects; packaging: 26 subtitle lines, styled text ×4, text labels ×46, stickers / GIFs ×12, 8 sound effects land on text / sticker pops
**Made with** (inferred, by duration): AI-generated video 56% (to confirm), code / template render 20%, 3D render 13%, still image + pan/zoom 11%
**Remake**: 16 3D render shots + 55 AI video shots → 36 generation units, 40 MiniMax H3 / H3 Max calls; code render / screen capture 7 shots → 1 code project (3 parts); still-image move / static frame 12 shots → rebuilt locally
**Real material to collect**: 1 shots (1% of the duration), list in `video/remake.md`

## Next steps

- No VLM ran: if you can see images, review first: `rea-video review <this dir>` → fill `review_answers.json` → `rea-video apply-review <this dir>`
- Remake: Capsule Cinema does the generation, assembly and checks. `rea-video remake <this dir>` hands over to it, does what can be done automatically and keeps the original elsewhere; `remake/status.md` says per shot what is left. Add incoming clips to `remake/mine.json` and run it again
- Code-rendered shots are best rebuilt in code by a strong coding model (such as Claude Opus 5.5 or later, or the Gemini 4 series), optionally on HyperFrames or Remotion, from the rhythm and key frames in `video/rhythm.md`; `rea-video code-remake <this dir>` only makes a quick draft for particles / data-visualisation pictures
- AI shots: prompts are in the generation units of `video/remake.md`; for automatic generation use Capsule Cinema: `scripts/remake_reference.py prepare <this dir>`, then `run <jobs.json> --dry-run` (paid: ask the user first)

## Open questions

- The VLM did not run (No VLM; live action / AI / 3D are told apart from pixel statistics only, so confidence is limited. An agent that can see images: run rea-vi…
- Shot #1 (0.0–11.6s): 3D render at only 44% confidence, runner-up AI-generated video
- Shot #3 (14.9–18.5s): 3D render at only 48% confidence, runner-up AI-generated video
- Shot #4 (18.5–23.0s): photo / image: real material or generated, to confirm
- Shot #5 (23.0–26.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage a…
- Shot #6 (26.0–29.0s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage a…
- Shot #7 (29.0–29.9s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage a…
- Shot #8 (29.9–30.7s): Live action / stop motion or AI, to confirm: no AIGC label; 24fps-source marks appear in AI video, stop motion and cinema-camera footage a…
- 80 more, see the `flag` lines in `video/timeline.md`

## Map

Read this page first; for detail, open only the file you need. Each line is `path | ~tokens | what is in it · when to read it`; paths are relative to this directory.

```videomd-map
video/timeline.md | 4910 | Timeline: one line per shot · what a stretch says, which shots need review, how a shot was made
video/content.md | 87 | Content and structure · what it says, the narrative line, structure, the script
video/cast.md | 90 | Cast, scenes and props · reference images for characters, first-frame prompts
video/sound.md | 1339 | Sound · voice, music, sound effects, beats and sources
video/rhythm.md | 3875 | Rhythm and key frames · when cuts and transitions happen, shot lengths, the change curve, key frames of each shot
video/packaging.md | 3459 | Packaging · subtitles, styled text, stickers, picture-in-picture: timing and style
video/remake.md | 19818 | Remake plan · generation units, shoots, code builds, real material to collect, acting and emotion
video/shots/*.md | 528 | Per-shot detail, tokens per file on average · checking one shot: what is seen, the inference and its basis, prompts, frames
breakdown.json | 361948 | Full raw data · for programs; a model rarely needs it
shots/ | - | contact sheet, first and last frame of each shot · checking by eye
storyboard.jpg | - | storyboard of the whole video · the whole video at a glance
stems/ | - | voice, music and effects stems · listening, remaking the sound
sfx/ | - | a clip of each sound effect · finding matching effects
packaging/ | - | subtitle files, packaging timeline, sticker frames · remaking subtitles and packaging
frames/ | - | picture scenes: full-size frames, the drawn layer cut out and sampled, measurements · remaking rendered pictures
audio.png | - | waveform and beat chart · seeing the rhythm
```

## How to read

- One shot per line: `#<n> start-end (s) | key value | …`. A key ending in `~` is the tools' inference; keys without it are visible on screen or measured directly.
- `story` job in the story and the point · `seen` what is on screen · `act` acting (emotion, strength, face) · `camera` camera move · `overlay` overlays · `made~` how it was made (inferred) · `material~` where the material came from (inferred) · `remake` remake route · `flag` needs a second look
- Full detail for a shot is in `video/shots/<n>.md` (e.g. `video/shots/07.md`).
- What is “seen” can be checked against the frames; what is “inferred” is the tools' and image readers' judgement, with the basis in each shot file. When they disagree, trust the frames.
