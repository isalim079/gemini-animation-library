# Audio, Visual & Production Credits — Why One Small "Yes" Feels So Heavy (`986_20-dec-26_small_yes_heavy`)

All sound effects and acoustic underscore stems are real licensed recordings (**Mixkit Free License**, **Mixkit Stock Music Free License** and **CC0 1.0**). Dialogue voices are generated locally with **Qwen3-TTS** (`Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`, speakers `aiden`, `ryan`, `serena`). All visuals are original 2D canvas + three.js multiplane artwork (no 3D characters, no stock footage, no generative video).

## Sound Effects (Mixkit Sound Effects Free License)
- `glass_break.wav` — **Mixkit SFX #759 — Glass break with hammer thud** — https://mixkit.co/free-sound-effects/glass/ (`https://assets.mixkit.co/active_storage/sfx/759/759-preview.mp3`) — S1 glass crack boom, crack branch, crackle tail; S4 fine crack tick; S5 glass settle
- `sub_thud.wav` — **Mixkit SFX #1143 — Impact** — https://mixkit.co/free-sound-effects/impact/ (`https://assets.mixkit.co/active_storage/sfx/1143/1143-preview.mp3`) — S1 sub boom, S4 ten rising feather thuds, S8 soft landing
- `wood_knock.wav` — **Mixkit SFX #195 — Wood** — https://mixkit.co/free-sound-effects/wood/ (`https://assets.mixkit.co/active_storage/sfx/195/195-preview.mp3`) — S1 crack low knock, S3 doorway tap, S4 feather "tok" thuds
- `leaf_rustle.wav` — **Mixkit SFX #542 — Footsteps** — https://mixkit.co/free-sound-effects/footsteps/ (`https://assets.mixkit.co/active_storage/sfx/542/542-preview.mp3`) — feather touch/lift/land foley, S4 feather settles, S1 crackle tail
- `cloth_flap.wav` — **Mixkit SFX #1491 — Whoosh** — https://mixkit.co/free-sound-effects/whoosh/ (`https://assets.mixkit.co/active_storage/sfx/1491/1491-preview.mp3`) — S3 Maya step-in, S5 sleeve move, S6 head shake, S7 feather float
- `stamp_paper.wav` — **Mixkit SFX #2182 — Wood** — https://mixkit.co/free-sound-effects/wood/ (`https://assets.mixkit.co/active_storage/sfx/2182/2182-preview.mp3`) — S4 scoreboard pop, S6 NO-sign pop
- `marker_paper.wav` — **Mixkit SFX #3194 — Writing** — https://mixkit.co/free-sound-effects/writing/ (`https://assets.mixkit.co/active_storage/sfx/3194/3194-preview.mp3`) — S4 ten `YES ×N` ticks on the scoreboard
- `metal_creak.wav` — **Mixkit SFX #2858 — Metal** — https://mixkit.co/free-sound-effects/metal/ (`https://assets.mixkit.co/active_storage/sfx/2858/2858-preview.mp3`) — S4 bending glass table creak
- `breath_in.wav` — **Mixkit SFX #2234 — Breath** — https://mixkit.co/free-sound-effects/breath/ (`https://assets.mixkit.co/active_storage/sfx/2234/2234-preview.mp3`) — S6 Zico breath after the 1 s silence
- `wood_chime.wav` — **Mixkit SFX #600 — Bell** — https://mixkit.co/free-sound-effects/bell/ (`https://assets.mixkit.co/active_storage/sfx/600/600-preview.mp3`) — S7 table-whole chime, S8 Maya wave chime
- `room_tone.wav` — **Mixkit SFX #2465 — Ambient** — https://mixkit.co/free-sound-effects/ambient/ (`https://assets.mixkit.co/active_storage/sfx/2465/2465-preview.mp3`) — kitchen night room tone under the full 60 s
- `crowd_murmur.wav` — **Mixkit SFX #478 — Crowd** — https://mixkit.co/free-sound-effects/crowd/ (`https://assets.mixkit.co/active_storage/sfx/478/478-preview.mp3`) — S3 distant murmur through the doorway
- `dawn_birds.wav` — **Mixkit SFX #17 — Birds** — https://mixkit.co/free-sound-effects/birds/ (`https://assets.mixkit.co/active_storage/sfx/17/17-preview.mp3`) — S8 soft dawn birds outside the window

## Sound Effects (CC0 1.0 Universal — Public Domain Dedication)
- `phone_buzz.wav` — **Phone vibration** by Breviceps (Freesound #515295) — CC0 1.0 — https://freesound.org/people/Breviceps/sounds/515295/ (`https://cdn.freesound.org/previews/515/515295_9159316-hq.mp3`) — S3 Maya's phone buzz

## Music (Mixkit Stock Music Free License)
- `felt_piano.wav` — **Mixkit Music #32 — Piano** — https://mixkit.co/free-stock-music/tag/piano/ (`https://assets.mixkit.co/music/32/32.mp3`) — S2 question bed, S4 weight bed, S5 low bed, S6 three single notes, S7 soft note, S8 landing chord
- `harp_calm.wav` — **Mixkit Music #443 — Calm** — https://mixkit.co/free-stock-music/tag/calm/ (`https://assets.mixkit.co/music/443/443.mp3`) — S6 "maybe" pad, S7 whole-table pad, S8 warm resolved chord fading on the feather touch

## Voices (Local TTS)
- Engine: **Qwen3-TTS 12 Hz 0.6B CustomVoice** (`Qwen/Qwen3-TTS-12Hz-0.6B-CustomVoice`), generated locally on CPU, 48 kHz stems.
- Zico → `aiden` · Leo → `ryan` · Maya → `serena` *(the brief's `female_soft` is not a Qwen CustomVoice speaker; mapped to the nearest soft female preset, `serena`)*.
- No narrator: dialogue only (18 spoken lines). Leading/trailing silence is trimmed on every take; never time-stretched.
- Adaptation notes: the 0.6B CustomVoice checkpoint ignores per-line `instruct` directions, so tone is carried by punctuation, take selection (multiple seeded takes per line, selected by ASR word coverage and duration) and animation. Where a take carried trailing model babble after the final intended word, the babble was cut at the end of the last intended word with a short fade (no time-stretch, no pitch-shift).

## Fonts & Tools
- Captions/UI: **Nunito** (SIL Open Font License) — bundled in story `fonts/`.
- Renderer: three.js (MIT), Playwright + Chromium, FFmpeg.

## Story & Script
- Original MindFable script and characters (Zico, Leo, Maya). No third-party footage, images, audio or research claims are used; the "one hundred yeses / boundary" theme is a general psychology idea presented as a fictional kitchen scene, not a cited experiment.
- All illustrations (characters, glass table, kitchen set, feathers, scoreboard, signs, captions, cover) are original code-drawn artwork created for this film.
