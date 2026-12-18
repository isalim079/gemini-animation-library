# Channel configuration audit

Stage 0 · 2026-12-18 · Source revision `7ffb146` · Branch `setup/channel-config`

The opening `git status` reported `nothing to commit, working tree clean`. `git branch --all --list '*channel-config*'` and `git log --all --oneline -- docs/audit_channel_config.md mind_fable/channel.json big_brother/channel.json skills/tools/check_master.py` returned no entries before the branch was created. The Big Brother revision 2 sheet was already committed. `docs/canon_change_requests.md` had no requests. This audit is the Stage 0 deliverable. Stages 1–4 are pending and Stage 5 requires its own explicit go.

## Channel requirements

`MF` below means [`mind_fable/STYLE_SHEET.md`](../mind_fable/STYLE_SHEET.md), `BB` means [`big_brother/STYLE_SHEET.md`](../big_brother/STYLE_SHEET.md), `Master` means [`mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md`](../mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md), and `Card` means [`mind_fable/MINDFABLE_REFERENCE_CARD.md`](../mind_fable/MINDFABLE_REFERENCE_CARD.md). The table records source values. Owner D1 requests 30 fps in both formats for both channels and Stage 1 will propose corresponding protected text changes.

| Field | MindFable (`@mindFable079`) | Big Brother (`@bigBrother079`) |
|---|---|---|
| Sheet and medium | `mind_fable/STYLE_SHEET.md` preamble, §§1, 14. Flat 2D drawings in a Lit Paper Diorama, with three.js as the multiplane camera stand. | `big_brother/STYLE_SHEET.md` header, §§2–3. Rev. 2. Original drawn 2D characters in layered dimensional environments with drawn shading and support for camera/prop depth. |
| Long-form format and output fps | MF §2, Master §19.3. 1920×1080 (16:9), 60 fps. MF specifies `NeutralToneMapping` and Master §6.8 describes sRGB renderer output. The sheet gives no encoded color tag. | BB §§3, 11. 1920×1080 (16:9), native 24 fps, progressive Rec.709 SDR. Pipeline milestones are a 60–90 s pilot and 3–5 min repeatable episode, with requested 15–30 min stories produced scene by scene. |
| Shorts format and output fps | MF §§2, 12. 1080×1920 (9:16), 60 fps, 18–35 s, `NeutralToneMapping`. Master §21 specifies H.264 High and AAC for Shorts. | BB §§3, 11. 1080×1920 (9:16), native 60 fps, progressive Rec.709 SDR. No sheet-wide duration range. H.264 MP4, yuv420p, AAC stereo 48 kHz, fast-start defaults apply to both formats. |
| Drawing cadence | MF §14.6 and Master §§0, 8.1–8.2. 12 fps drawings, generally five output frames per drawing. Camera, light and effects update on ones. Master allows brief on-ones fast action. | BB §6. Ordinary 24 fps acting on twos where it reads (12 drawings/s), on ones as needed for fast acting/contact. Shorts use 12 fps drawings with five-frame holds and continuous motion at 60 fps. |
| Loudness and tolerance | MF §10. −14 LUFS integrated ±0.5, LRA 4–8 LU as written. Master §11.5 specifies 4–8 LU for Shorts, 5–10 LU for long-form, and 48 kHz stereo AAC. | BB §§3, 9, 11. −14.0 LUFS integrated ±0.8, 48 kHz stereo, zero clipped samples. No LRA range stated. |
| True peak and realism | MF §10. ≤ −1.0 dBTP and earshot `p_real ≥ 0.77`. Master §11.5 recommends a −1.5 dBTP pre-AAC limiter ceiling. | BB §9. ≤ −1.5 dBTP on the encoded file. Use earshot and review major/critical findings. No numeric `p_real` threshold stated. |
| Captions, Shorts | MF §11, Master §13.2. Nunito 900, 60 px, white, 9 px `#151820` stroke and `#FFC400` keyword. Centered in y 1340–1480, up to two lines, five words per caption. | BB §10. Nunito ExtraBold starting at 64 px, warm white `#FFF8EC`, 5–7 px `#241916` stroke. Bounds x 90–900, center x ≈495, y 1250–1450, lower baseline y ≈1415. Optional `#FFC400` emphasis, six-frame entrance at 60 fps. Captioned plus clean MP4 and timed SRT. |
| Captions, long-form | MF §2 points to Master §19.3, which gives Nunito 900, 52 px, 8 px stroke, y 880–1000, up to two lines and seven words per line. MF §11 lists the vertical values without naming an aspect. | BB §10. Nunito bold/extra-bold starting at 52 px, warm white, normally 4–5 px dark outline. Centered lower safe area, width ≤78%, lower baseline y ≈970. Clean master and timed SRT by default, burned version on request. |
| Voice route | MF §10 and §§3, 13. Qwen3-TTS only, narrator `ryan`, Zico `aiden`, verify every line with ASR. Master §11.3 identifies CustomVoice. Voice profile §§1–4 also documents VoiceDesign and zero-shot reference routes. | BB §8. Local directed Qwen3-TTS 1.7B CustomVoice or VoiceDesign, or Base with an approved clean reference and transcript for continuity. 0.6B CustomVoice for timing scratch. Local human recordings supported with consent. Selected takes are 48 kHz mono WAV. No locked speaker in the sheet. BB §12 bars narration in drama/true-story episodes. |
| Production tools | MF §§3, 10, 12, 14 and Master §§15, 17, A.6. Story-local three.js/lemo renderer, canvas drawing cards, Qwen3-TTS, ASR, FFmpeg, earshot and Pillow for pixel proofs. Use locally available tools for this setup. | BB §§1, 3, 8–11. Local Krita or Blender Grease Pencil, Blender including MCP for setup, optional three.js for vertical, Kdenlive/Blender VSE, Audacity/FFmpeg, REA Video for reference analysis, earshot, local Qwen3-TTS and browser overlay or FFmpeg/libass for captions. Zero paid generation credits. |

## Conflicts and source differences

1. **Delivery fps and scope.** Owner D1 is 30 fps for both formats. MF §§2, 12 say “60 fps”. BB §3 says “native 24 fps” for long-form and “native 60 fps” for vertical. `AGENTS.md:36`, `docs/canon/DIRECTOR_BIBLE.md:17,293`, `docs/canon/MASTER_PROMPT.md:33,81,107` and `docs/canon/WORKSPACE_GUIDE.md:71` all hardcode a 60 fps vertical workflow. BB §3 scopes the shared 60 fps rule to vertical and its long-form uses Blender. `tiny_transistor/STYLE_SHEET.md:17` still specifies native 60 fps and sits outside D1.
2. **Precedence wording.** `docs/canon/README.md:24–28` gives owner → sheet → Bible → long guide. MF preamble adds Master → Card → legacy `STYLE_GUIDE.md` after the Bible. `mind_fable/STYLE_GUIDE.md:3` says “where they disagree, the master guide wins”. BB §§1, 3 specify owner precedence and say a divergent story/director instruction is “overruled by this sheet unless the owner says otherwise”. `docs/canon/MASTER_PROMPT.md:20` says the sheet “wins on every number”, while the same prompt's fixed defaults still read as channel-wide. `AGENTS.md` §1 is reading order, with no explicit general conflict order. The precedence lists largely agree. Their scope and the placement of lower-ranked sources differ.
3. **Guide names and paths.** `AGENTS.md:8` points to `big_brother/STYLE_SHEET.md`, while `AGENTS.md` §3 lists `STYLE_GUIDE.md` for Big Brother and Tiny Transistor. Tiny Transistor has a separate long guide. The current Big Brother checkout has neither `big_brother/STYLE_GUIDE.md` nor `big_brother/voice_profile/VOICE_PROFILE.md`, despite references in `docs/canon/README.md:28`, `docs/canon/WORKSPACE_GUIDE.md` §4 and `docs/canon/PROTECTED_FILES.txt`. BB §1 says “The long-form and voice specifications are in this sheet”. MindFable has all four named sheet/guide/card files plus its voice profile.
4. **MindFable runtime and historical delivery.** MF §2 says “18–35 s” at 60 fps. The Card's Shorts retention heading and Master §9 say “20–35 s”. `mind_fable/STYLE_GUIDE.md:8` says “30 fps (or 60 fps)” and “33–49 s”, while the same file's §5 export says 60 fps. Master §A.5 records 33–49 s as historical measured input. The newest dated MindFable story, `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/fake_navy_surgeon.md:5`, specifies 36.00 s. `mind_fable/stories/993_11-dec-26_which_side_has_more_dots/render_frames.py:5` defines a 330-frame 30 fps Short (11 s), and `mind_fable/stories/992_12-dec-26_barnum_wrapped/qa/render_short.mjs:3,72` defines 32 s at 30 fps.
5. **Drawing holds and timing.** MF §14.6, Card §§Visual Style/Animation, and Master §§0, 8 use 12 fps. BB §6 also gives 12 drawings/s via separate rules for 24 fps acting on twos and 60 fps Shorts on fives. At 30 fps, 12 drawings/s requires alternating two- and three-frame holds. A 15 fps cadence holds for two frames uniformly, while 10 fps holds for three and reads as slower. This audit records the tradeoff for Stage 1. `docs/canon/DIRECTOR_BIBLE.md:35,217,245` hardcodes stepped 12 fps and smooth 60 fps continuous motion, including 60 Hz RMS input. `big_brother/stories/991_14-dec-26_journey_begins/story.md:11,49,57` preserves the old 60/12 specification for that story.
6. **Frame-based effects and sync.** MF §7 and Card Lighting say “2-frame flash” for SHOCK. Master §§6.4, 6.7 describe a two-frame rise and up to six peak/bloom frames. Preserve both windows when proposing conversions. One frame at 60 fps is 16.67 ms, while one frame at 30 fps is 33.33 ms. MF §10, Card Audio, Master §§10.2–10.3, 12.2, 17.2, 21, Bible §§0, 7.2 and Master Prompt's locked rules use a one-frame audio tolerance. BB §§9, 14 do so for hard Foley and phone buzz, BB §10 does so for visual highlight timing, and BB §11 lists 24/60 fps frame durations. BB §3 already defines sample placement from seconds at 48 kHz. A ±17 ms audio target can use sample placement. Caption display still needs picture-frame quantization. The 80 ms phrase onset allowance in BB §10 is a separate visual-caption rule.
7. **Other frame counts for Stage 1.** Master lines 240, 249, 611, 646, 686, 767, 790–818, 839, 882, 997, 1228, 1273, 1372, 1421, 1479, 1557, 1565–1566, 1580, 1596 and 1792 cover walk/breath cadence, camera/shake, Mind Dive flash, fast-action windows, timings in drawings, Gold Thread snap, whoosh offset, caption pop, clause-boundary tolerance, engine/schema/examples, render/mux commands, frame budget and export. MF §14.2's one passing frame at 25° also changes duration. Master §18's 12 regression stills are a fixed test sample count. BB §10's six-frame entrance and four-frame accent/fade are nominally 100 ms and 66.7 ms each at 60 fps. Its separate two-frame burned long-form opacity transition is about 83.3 ms at 24 fps. The BB demo does a triangular scale accent (`examples/caption_and_voice/index.html:110–112`) while the sheet specifies a four-frame hold followed by a four-frame ease. Verify that discrepancy during proposal review.
8. **Peak ceiling and loudness.** MF §10 says “≤ −1.0 dBTP” and “±0.5”. BB §9 says “≤ −1.5 dBTP” and “±0.8”. The Bible §7.2 explicitly allows the MF exception. The stricter `TP=-1.5` in most recent MF `qa/finalize.sh` files is pre-AAC headroom (Master §11.5), which is distinct from the encoded peak limit. `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/qa/finalize.sh:12,20` sets `I=-16:TP=-2.2:LRA=14`. The corresponding `990_15-dec-26_revenge_bedtime/qa/finalize.sh:12,20` uses `I=-16:TP=-2.2:LRA=7`. Those inputs differ from the sheet target; encoded measurements are separate. Recent MF finalize scripts use `-b:a 192k` (for example `994_17-dec-26_fake_navy_surgeon/qa/finalize.sh:25`), while Master §§11.5, 21 specify 256–320 kbps / ≥256 kbps. MF §10's unqualified 4–8 LU and Master §11.5's long-form 5–10 LU need owner resolution. The Bible's shared `p_real ≥ 0.77` and blanket cue rule go beyond BB §9, which specifies review of findings and says soft blinks/captions usually need no effect.
9. **Captions and voice.** MF §11 says words pop “on spoken onsets”, Master §13.3 says “−0.05 s” relative to those onsets, and the legacy guide §2 lists y ≈1380–1460 and `~58–62 px` as measured shorthand. Master §13.2 calls 1380–1460 the core inside the broader y 1340–1480 band. MF §10 fixes the Qwen speaker names, Master §11.3 mentions Kokoro for offline drafts, and `mind_fable/voice_profile/VOICE_PROFILE.md` §§1–4 also offers VoiceDesign and cloning. The latest dated story uses VoiceDesign (`mind_fable/stories/994_17-dec-26_fake_navy_surgeon/generate_voices.py:67`) and speaker IDs `leo`/`zico` (`timeline.json:1`). BB has its own font, placement, onset and approved voice options. Those differences are channel requirements.
10. **Filename and template names.** `docs/canon/WORKSPACE_GUIDE.md` §§2–3 specifies `Title_Case_With_Underscores.mp4`, a ≥3-digit countdown naming pattern as illustrated, and relative symlinks. MF §12 uses `<Title>.mp4`; the legacy guide §5 specifies `<Story_Title>.mp4`; BB §11 shows `Final.mp4` as a CLI example and specifies distinct delivery variants without a basename convention. MF §3 labels `995_09-dec-26_ebbinghaus` “newest”. The lowest existing prefix is `988_16-dec-26_phineas_gage`, while the latest dated folder is `994_17-dec-26_fake_navy_surgeon`. Prefixes `993` and `994` each occur twice. The description of descending prefix as chronological order therefore diverges from the observed folders. Resolve which template qualifies before Stage 5.
11. **Credits and paid tools.** BB §1 and its story brief require zero paid generation credits. `AGENTS.md:14` and `FLOW_CREDIT_RULES.md` §§1–4 describe a conditional studio-wide 83/day cap and priority for local/zero-credit tools, which is a ceiling and gives no channel-level permission to spend. `docs/canon/DIRECTOR_BIBLE.md:267` requires real recorded SFX with credits, while Master §§10.1, 12.1, 21 allow passing real-sounding synthesis and require third-party/music credits. BB §§8–9, 11 expressly require synthetic voice labeling, verified commercial rights, and provenance including creator, URL, license, version/date and alterations. `docs/canon/README.md:14` characterizes BB as “continuous music”, while BB §9 prescribes deliberate quiet and score-free dramatic beats. Tiny Transistor's “No music” and full-3D policy apply to its own work.
12. **Medium and QA defaults.** `docs/canon/DIRECTOR_BIBLE.md` §5 says “Build a real 3D set with depth” and §6.4 uses RMS for mouth control. MF §§13–14 restrict visible assets to drawings/paper slabs, while BB §§3, 5–8 require drawn forms and final phonemes for lip-sync, with RMS as an intensity cue. The BB caption preview's `requestAnimationFrame` drives playback UI (`examples/caption_and_voice/index.html:118`); its explicit `window.render(seconds)` still accepts deterministic time. The preview and QA artifacts do not establish how an encoded release looks or sounds.

## Skill fit from front matter

`O` = overlaps another discovered skill or documented tool. `M` = a default method or target medium can contradict the channel pipeline. `V` = the trigger is broad enough to route ordinary work away from the channel pipeline. MF and BB fit assessments are provisional. Paths are under `.agents/skills/<name>/SKILL.md` unless shown otherwise. All six registered submodules were uninitialized per `git submodule status`, so their internal skill front matter was unavailable locally.

| Skill | Purpose from front matter | MindFable fit | Big Brother fit | Flags |
|---|---|---|---|---|
| `earshot` | Audio realism, candidate comparison and audio QA | Final audio QA per sheet, local diagnostics | Final audio QA per sheet, local diagnostics | O, V · overlaps audio production skills and reaches any sound decision |
| `openverse` | Find licensed audio and reference images | Provenance-checked sourcing if authorized | Provenance-checked sourcing if authorized | O · sourcing overlaps `real-sound` |
| `real-sfx` | Place recorded cue effects and produce cue report | Recorded Foley matching the visual event | Recorded Foley for visible contacts | O, V · overlaps `real-sound` and earshot's SFX kit, broad motion/UI triggers |
| `real-sound` | Source, edit, mix and master licensed sound | Channel-specific stems, cue placement and mix | Dialogue-led stems, selective score and mix | O, V · broad sound, asset sourcing, QA and mux triggers |
| `shot-director` | Storyboard, plan shots and describe camera moves | Numeric multiplane shot planning with card angle limits | Drawn layouts, animatics and contact blocking | O, M, V · overlaps video and still-to-film, broad cinematic and generation triggers |
| `still-to-film` | Depth-map parallax and animation of generated/photo stills | No default use, limited camera concepts with existing drawn cards | No default use, limited layout ideas for approved drawn layers | O, M, V · overlaps shot-director, broad still/parallax trigger routes to depth maps/CG |
| `threejs-animation` | Keyframe, skeletal and morph animation | Continuous camera/props within paper rules | Continuous controls for vertical compositor | M, V · mesh/glTF character and generic animation triggers |
| `threejs-asset-pipeline` | Compress and validate glTF assets | Outside established drawing pipeline | Outside established drawing pipeline | O, M · glTF and compression overlap loaders and performance |
| `threejs-fundamentals` | Scene, camera and renderer setup | Existing multiplane renderer maintenance | Existing vertical renderer maintenance if used | M, V · generic from-scratch scene setup may displace channel template |
| `threejs-geometry` | Shapes, meshes, 3D text, instancing and geometry | Flat cards and paper slab geometry only | Plane/layer placement or permitted drawn prop scaffolding | O, M · meshes and 3D text, batching overlaps performance |
| `threejs-interaction` | Pointer picking and interactive controls | Optional preview tooling | Optional preview tooling | O · browser tooling and preview input overlap webapp-testing and R3F |
| `threejs-lighting` | Physical lights, shadows and environment maps | Motivated multiplane lighting and authored shadows | Restricted to sheet's drawn light language in vertical workflow | M · HDR/PBR-style lighting can replace drawn shading |
| `threejs-loaders` | Load glTF, textures and image environments | Load local 2D layers | Load local 2D layers in vertical workflow | O, M · glTF/HDR examples and overlap with textures/asset pipeline |
| `threejs-materials` | Material, transparency and blending behavior | Card shaders and paper surfaces | Drawn layer compositing and prescribed glass treatment | O, M, V · PBR examples and broad materials triggers, overlaps shaders |
| `threejs-performance` | Measure and improve three.js runtime | Profile existing renderer and card redraws | Profile an existing vertical renderer | O · geometry/asset optimization overlaps |
| `threejs-postprocessing` | Composer, depth of field and screen effects | Existing NeutralToneMapping/post chain with sheet presets | Only effects consistent with drawn lighting and vertical compositor | O, M · grading/effects can change the paper or drawn look; overlaps shaders |
| `threejs-react-three-fiber` | React/drei three.js scene authoring | No established React renderer | No established React renderer | O, M · new app framework would replace renderer workflow |
| `threejs-shaders` | Custom GLSL/TSL shaders and rendering effects | Maintain card, paper and post shaders | Maintain drawn layer and alpha compositing if needed | O, M · overlaps materials/post, geometry deformation can break drawn outlines |
| `threejs-textures` | Canvas, image and GPU texture color/UV handling | `CanvasTexture` for drawings and paper | Drawn layer image/alpha and local textures | O, M · overlaps loaders/materials, HDR use outside channel treatment |
| `watch` | Extract video stills/transcript or call cloud video analysis | Owner-provided local references, stills and text only here | Owner-provided local references, stills and text only here | O, V · broad video trigger and remote modes compete with local REA Video and QA |
| `webapp-testing` | Playwright tests, screenshots and browser logs | Test deterministic renderer and inspect stills | Test local caption demo and vertical renderer | O · overlaps renderer QA layers |
| `skills/timber-shorts-skill` (`timber-shorts`) | 40-second cartoon template with neural VO and word pops | Wrong runtime/template defaults | Wrong captioning, runtime and acting defaults | O, M · direct channel/template overlap |
| `skills/visual-skills/image` (`image`) | Prompt image generation, boards and sheets | Optional references/boards only with permission as applicable | Optional references/boards only with permission as applicable | O, M, V · broad image and character-sheet triggers that can replace approved drawings |
| `skills/visual-skills/video` (`video`) | AI-video prompts, shot plans and motion direction | Outside local renderer workflow | Outside zero-paid local production workflow | O, M, V · broad storyboarding/shot triggers, overlaps shot-director |

## Verification limits and open questions

- Confirm MindFable's encoded color tags. Renderer sRGB and encoded Rec.709 describe different stages. Confirm long-form LRA precedence and whether the sheet should expressly scope its 4–8 LU range to Shorts.
- Big Brother leaves a numeric earshot threshold, LRA range, and general Shorts duration bounds unspecified. Its 55-second story brief records a story-specific value.
- Stage 1 should settle the drawing cadence, preserve flash/animation timings, state sample-based sync, address the caption demo's accent discrepancy, and specify the protected docs to update, including the reference card if desired.
- Existing release and story render quality needs owner's eyes/ears. This audit reads source and front matter and contains no new media measurements. Stage 3 has no PASS/FAIL output yet.

## Hardcoded timing and numeric search

GNU grep 3.12 scanned both channels' scripts and machine-readable templates, including every MindFable story present. The command skipped binaries, generated render/voice directories, and dependencies.

```bash
grep -rnIE --exclude-dir=node_modules --exclude-dir=.git --exclude-dir=out --exclude-dir=voice \
  --include=\*.{js,mjs,cjs,ts,tsx,jsx,py,sh,bash,zsh,ps1,html,json,jsonc,yml,yaml,bat,cmd} \
  '60 ?fps|\b60\b|\b24\b|\b12\b|fps|framerate|r_frame_rate|-r [0-9]+' mind_fable big_brother
```

### Timing dependencies to trace

- `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/qa/render_short.mjs:69,70,76,84` sets the render fps, computes frame count, passes the picture input rate to FFmpeg and samples the scene at frame divided by rate. `build_timeline.py:24,27,156,406,412` uses that same assumed rate for RMS count/hop and emits it into JSON. `timeline.json:1` and `scene.json:4` store the rate. `film.js:12,44` separately hardcodes the RMS indexing rate. Changing just the renderer leaves the RMS timebase at its prior rate.
- The same story's `film.js:30,1366,1537,2281` sets and consumes 12 Hz stepping. `qa/finalize.sh:13,21,23–25` sets loudness targets, labels the picture as 60 fps and stream-copies the picture at its existing cadence. `audio/build_audio.py:32` sets 48 kHz sample rate and places cues on a seconds/sample clock. `lemo_post.js` has no hits in either timing search for this story.
- `mind_fable/stories/992_12-dec-26_barnum_wrapped/qa/render_short.mjs:72,79,81,87` drives a 30 fps picture, and `build_timeline.py:14,43,53,95` builds 30 Hz RMS data. `film.js:6,31` reads its rate from the timeline. `mind_fable/stories/993_11-dec-26_which_side_has_more_dots/render_frames.py:21` and `audio/build_audio.py:18` independently use a 30 fps clock. `mind_fable/stories/996_07-dec-26_mcgurk/film.js:35` uses a distinct 30 fps clock for in-world TV footage.
- `big_brother/examples/caption_and_voice/index.html:64,86,88,105,108,110,112` snaps to a 60 fps preview clock and applies the six-frame entrance and four-frame accent/fade. This is the only channel script that matched the timing search. The story brief carries the production fps. The channel directory has no render or finalize script.

### File and line index

F means frame rate or a frame-clock consumer, including RMS indexing, frame-addressed cues and preview timing. D means drawing cadence or its redraw helpers. T means other timing such as seconds-based story timestamps, fades and cue durations. U means incidental numbers such as geometry, gain, font size or color values. These classifications use the surrounding source context. Minified JSON can have several kinds of values on one indexed line.


The exact command matched **1,816 source lines across 134 files**. Supplemental search for `\bFPS\b|step12|lastStep12|\bT12\b|[0-9]-[Ff]rames?|±1 ?(f\b|frame)|\b(33\.33|16\.67) ?ms|\bFRAME_MS\b` added 151 lines. Manual inspection adds the caption accent at `big_brother/examples/caption_and_voice/index.html:112`. The index contains 238 F, 88 D, 458 T, 1,184 U lines.

| File | F | D | F + D | T | U |
|---|---|---|---|---|---|
| `big_brother/examples/caption_and_voice/index.html` | 64, 86, 88, 105, 108, 110, 112 |  |  | 70 | 47 |
| `mind_fable/characters/zico_rig.js` |  |  |  |  | 53, 68, 81, 164, 183, 255, 257, 358, 370 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/audio/build_audio.py` |  |  |  | 190, 191, 192, 211, 231, 247, 259, 263 | 58, 149, 165, 214, 256 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/audio/cues_placed.json` |  |  |  | 229, 274, 283, 291 | 52, 61, 70, 132 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/build_timeline.py` | 26, 29, 161, 340, 347 |  |  | 245, 246, 247, 257, 259, 269, 270, 293, 294, 295, 305, 307, 317, 318, 319, 329, 330, 331, 332 | 91, 218, 229, 230, 360, 361 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/film.js` | 2, 12, 44 | 30, 345, 1227, 1231, 1232, 1233, 1326, 1336, 1345, 1379, 1386, 1387, 1396, 1426, 1444, 1474, 1482, 1486, 1494, 1495, 1497, 1498, 1509, 1523, 1533, 1553, 1554, 1564 |  | 1610 | 74, 170, 256, 257, 269, 288, 297, 332, 333, 349, 410, 586, 640, 667, 702, 705, 722, 750, 948, 1016, 1073, 1109, 1121, 1145, 1283, 1347, 1348, 1360, 1455, 1456, 1489, 1493, 1566, 1567, 1611, 1612, 1644, 1647, 1687, 1691, 1716 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/gage_rig.js` |  |  |  |  | 36, 62, 83, 85, 86, 97, 181, 183, 196, 197, 241, 248, 249, 372, 486 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/index.html` |  |  |  |  | 144 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 150, 187, 188, 200, 219, 245, 334, 348, 359 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/lines.json` |  |  |  |  | 32, 33, 54 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/qa/finalize.sh` | 23 |  |  |  |  |
| `mind_fable/stories/988_16-dec-26_phineas_gage/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/scene.json` | 4 |  |  |  | 67, 95, 127, 141, 229, 243, 257, 271, 299 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/timeline.json` | 1 |  |  |  |  |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/audio/build_audio.py` |  |  |  | 121, 149, 150, 161, 163, 166, 167, 170, 171, 184, 201, 207, 208, 212, 214, 215, 216 | 38, 96, 97, 127 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/audio/cues_placed.json` |  |  |  | 237 | 32, 33, 213, 339, 348, 364, 373, 382 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/build_timeline.py` | 21, 162, 163, 176, 383 |  |  | 215, 216, 282, 289 | 26, 106, 113, 181, 247, 255, 279, 287, 309, 315, 318, 319, 321, 323, 324, 325, 334, 337, 345, 370, 374 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/film.js` | 2, 12, 1193, 1880, 2206, 2253, 2264 | 26, 1881 |  | 2047, 2332, 2452, 2455 | 60, 151, 177, 195, 311, 313, 326, 382, 394, 408, 417, 419, 431, 483, 497, 501, 505, 507, 533, 535, 540, 661, 763, 771, 781, 921, 949, 992, 1017, 1209, 1212, 1301, 1341, 1344, 1356, 1360, 1361, 1382, 1384, 1395, 1405, 1409, 1414, 1422, 1517, 1550, 1554, 1560, 1610, 1695, 1730, 1931, 1957, 1958, 2006, 2054, 2056, 2057, 2123, 2247, 2248, 2271, 2320, 2340, 2346, 2354, 2358, 2360, 2362, 2363, 2389, 2430, 2459, 2533 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/index.html` |  |  |  |  | 29, 32, 35 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 148, 185, 186, 198, 217, 243, 332, 346, 357 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/lines.json` |  |  |  |  | 11, 21 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/qa/finalize.sh` | 22 |  |  |  |  |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/scene.json` | 4 |  |  |  | 14, 176, 190, 354, 393, 510, 531, 549, 556 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/timeline.json` | 3 |  |  | 667, 685, 689, 735, 743, 747 | 25, 26, 47, 90, 252, 266, 430, 469, 586, 607, 625, 632 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/audio/build_audio.py` |  |  |  | 7, 12, 141, 173, 181, 187 | 48, 104, 123, 193, 198, 209, 223, 225 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/audio/cues_placed.json` |  |  |  | 4, 198, 199 | 14 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/build_timeline.py` | 22, 191, 192, 206, 338 |  |  | 5, 23, 108, 202, 213, 214, 215, 216, 257, 258, 260, 261, 262, 263, 293, 296, 297, 298, 361 | 114, 116, 134, 321, 323, 324, 333 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/film.js` | 2, 12, 985, 1036 | 31, 1035, 1123 |  | 284, 680, 1001 | 64, 124, 198, 203, 213, 224, 304, 308, 320, 327, 357, 363, 398, 401, 408, 436, 479, 489, 510, 511, 532, 533, 756, 761, 772, 776, 806, 836, 838, 927, 928, 938, 939, 940, 941, 946, 965, 980, 988, 1002, 1005, 1067, 1069, 1080, 1081, 1092, 1107, 1108, 1114 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/index.html` | 73 |  |  |  | 28, 93 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 148, 185, 186, 198, 217, 243, 332, 346, 357 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/lines.json` |  |  |  |  | 9, 60, 70, 71 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/qa/cover.mjs` |  |  |  |  | 2 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/qa/finalize.sh` | 22 |  |  |  |  |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/scene.json` | 4 |  |  | 5, 310, 324, 515, 550 | 28, 42, 56, 70, 279, 293, 335, 349, 533, 547, 561 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/timeline.json` | 3 |  |  | 2, 333, 347, 538, 573, 652, 661, 850, 856, 857, 861, 913, 917, 1124, 1153, 1159, 1167, 1168, 1172, 1235, 1239 | 17, 18, 27, 51, 65, 79, 93, 302, 316, 358, 372, 556, 570, 584, 2404 |
| `mind_fable/stories/991_14-dec-26_change_blindness/audio/build_audio.py` |  |  |  | 146, 162, 186, 187 | 6, 44, 100, 119, 132, 133, 148, 159, 173, 196 |
| `mind_fable/stories/991_14-dec-26_change_blindness/audio/cues_placed.json` |  |  |  | 4 | 24, 33, 42, 51, 131, 149, 167, 185, 194 |
| `mind_fable/stories/991_14-dec-26_change_blindness/build_timeline.py` | 23, 186, 187, 188, 204, 347 |  |  | 4, 6, 24, 111, 198, 223, 228, 232, 235, 259, 263, 267, 270, 278, 279, 280, 292, 296 | 120, 200, 209, 324, 326, 335, 337 |
| `mind_fable/stories/991_14-dec-26_change_blindness/film.js` | 2, 12, 392, 767, 1117 | 31, 1116, 1188, 1254 |  | 236 | 64, 124, 204, 206, 220, 341, 343, 362, 404, 439, 463, 464, 506, 522, 541, 640, 653, 654, 664, 705, 714, 733, 747, 755, 763, 769, 770, 800, 813, 850, 857, 904, 905, 1016, 1017, 1025, 1170, 1174, 1182, 1200, 1206, 1211, 1226, 1247, 1266 |
| `mind_fable/stories/991_14-dec-26_change_blindness/index.html` |  |  |  |  | 19, 24, 42, 70, 79 |
| `mind_fable/stories/991_14-dec-26_change_blindness/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 148, 185, 186, 198, 217, 243, 332, 346, 357 |
| `mind_fable/stories/991_14-dec-26_change_blindness/lines.json` |  |  |  |  | 84, 146 |
| `mind_fable/stories/991_14-dec-26_change_blindness/qa/finalize.sh` | 22 |  |  |  |  |
| `mind_fable/stories/991_14-dec-26_change_blindness/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/991_14-dec-26_change_blindness/scene.json` | 4 |  |  | 5, 521, 548 | 20, 441, 455, 469 |
| `mind_fable/stories/991_14-dec-26_change_blindness/timeline.json` | 3 |  |  | 2, 521, 548, 638, 647, 902, 906, 907, 913, 914, 918, 1250, 1279, 1283, 1284, 1290, 1298, 1299, 1303 | 441, 455, 469, 2293, 2502, 3424, 3435, 4282 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/audio/build_audio.py` |  |  |  | 72, 74 | 4, 81, 91, 130, 145, 147, 176, 262, 272, 302, 307, 327, 328, 330, 334, 335, 336, 342, 348, 351, 352, 355, 364, 386, 387 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/build_timeline.py` | 2, 14, 16, 42, 43, 53, 95 |  |  |  |  |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/film.js` | 2, 6, 31 |  |  |  | 83, 118, 284, 293, 339, 347, 451, 452, 453, 467, 517, 537, 544, 559, 600, 647, 676, 694, 735, 736, 744, 751, 755, 758, 774, 775, 776, 822, 823, 824, 845, 846, 847, 869, 871, 883, 884, 987, 992, 1009, 1021, 1026, 1050 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/index.html` |  |  |  |  | 60 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/leo_rig.js` |  |  |  |  | 36, 37, 38, 87, 123, 160, 161, 173, 206, 288, 302, 312 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/qa/cues_report.json` |  |  |  | 101, 131, 149, 155 | 36, 108, 120, 126, 132, 138, 282, 288, 330 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/qa/render_short.mjs` | 3, 72, 73, 79, 81, 87 |  |  |  | 60 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/timeline.json` | 3 |  |  | 115, 133, 173, 178, 179, 184 | 265, 2024 |
| `mind_fable/stories/993_11-dec-26_which_side_has_more_dots/audio/build_audio.py` | 18, 29 |  |  | 125, 277, 279, 313, 315, 317, 354 | 94, 278, 280, 285, 291, 292, 328 |
| `mind_fable/stories/993_11-dec-26_which_side_has_more_dots/qa/cues_report.json` | 44 |  |  |  | 18, 25, 32, 39, 46, 53 |
| `mind_fable/stories/993_11-dec-26_which_side_has_more_dots/render_frames.py` | 5, 21, 323 |  |  | 416 | 45, 70, 82, 83, 392, 394, 624, 626, 635, 681, 734 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/audio/build_audio.py` |  |  |  | 196, 216, 219, 239, 243 | 53, 155, 199, 217 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/audio/cues_placed.json` |  |  |  | 193, 201, 202, 210, 211, 219, 220, 274, 282 | 123, 187, 196, 214, 223 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/build_timeline.py` | 24, 27, 150, 335, 341 |  |  | 238, 239, 240, 252, 263, 264, 265, 272, 277, 278, 283, 288, 289, 290, 300, 301, 302, 312, 313, 314, 324, 325, 326, 327 | 168, 204, 223, 224, 353, 354 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/film.js` | 2, 12, 45, 1479, 1809 | 31, 1326, 1330, 1331, 1332, 1433, 1442, 1443, 1454, 1487, 1488, 1499, 1520, 1521, 1525, 1558, 1594, 1596, 1613, 1615, 1616, 1617, 1655, 1663, 1667, 1675, 1676, 1677, 1678, 1689, 1701, 1710, 1730, 1731, 1741 |  | 1102 | 75, 190, 296, 297, 307, 327, 337, 383, 384, 446, 452, 682, 765, 797, 800, 829, 858, 1013, 1126, 1179, 1212, 1222, 1246, 1247, 1378, 1414, 1416, 1417, 1455, 1456, 1468, 1507, 1512, 1528, 1541, 1542, 1590, 1591, 1670, 1743, 1744, 1833, 1836, 1877, 1900 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/gage_rig.js` |  |  |  |  | 36, 62, 83, 85, 86, 97, 181, 183, 196, 197, 241, 248, 249, 372, 486 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/generate_voices.py` |  |  |  |  | 30 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/index.html` |  |  |  |  | 62, 136 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 150, 187, 188, 200, 219, 245, 334, 348, 359 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/lines.json` |  |  |  |  | 38 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/qa/finalize.sh` | 23 |  |  |  |  |
| `mind_fable/stories/993_16-dec-26_phineas_gage/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/scene.json` | 4 |  |  |  | 141, 155, 257, 271, 285, 299, 315, 327 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/timeline.json` | 1 |  |  |  |  |
| `mind_fable/stories/994_09-dec-26_poggendorff/audio/build_audio.py` |  |  |  | 152, 157, 158, 169, 191, 195, 199 | 49, 105, 130, 131, 155, 188, 196, 208, 218, 220 |
| `mind_fable/stories/994_09-dec-26_poggendorff/audio/cues_placed.json` |  |  |  | 83, 84, 92, 93 |  |
| `mind_fable/stories/994_09-dec-26_poggendorff/build_timeline.py` | 5, 21, 93, 94, 95, 108, 242 |  |  | 136, 156, 162, 168, 173, 177, 178, 189, 199, 235 | 39, 41, 115, 210, 212, 213, 221, 222, 224 |
| `mind_fable/stories/994_09-dec-26_poggendorff/film.js` | 2, 12, 917 | 31, 916, 1016 |  |  | 64, 124, 197, 210, 216, 223, 224, 229, 361, 412, 423, 458, 520, 564, 595, 613, 816, 878, 881, 886, 949, 956, 966, 972, 974, 978, 998, 1001, 1006, 1065, 1070, 1071, 1078, 1082, 1107, 1123 |
| `mind_fable/stories/994_09-dec-26_poggendorff/index.html` |  |  |  |  | 18, 49, 62, 71 |
| `mind_fable/stories/994_09-dec-26_poggendorff/qa/cover.mjs` |  |  |  |  | 35 |
| `mind_fable/stories/994_09-dec-26_poggendorff/qa/finalize.sh` | 22 |  |  |  |  |
| `mind_fable/stories/994_09-dec-26_poggendorff/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/994_09-dec-26_poggendorff/scene.json` | 4 |  |  | 251, 292, 312, 320 | 29, 125, 216, 322, 339, 455 |
| `mind_fable/stories/994_09-dec-26_poggendorff/timeline.json` | 2 |  |  | 60, 110, 114, 185, 186, 190, 191, 195, 196, 200, 1647, 1897, 1938, 1958, 1966 | 19, 20, 1098, 1296, 1372, 1771, 1862, 1968, 1985, 2101 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/audio/build_audio.py` |  |  |  | 2, 197, 216, 219, 221, 226, 245, 247, 254, 271 | 57, 190, 206, 225, 266 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/audio/cues_placed.json` |  |  |  | 15, 131, 132, 140, 149, 150, 158, 275, 276 | 53, 107, 116, 125, 144, 243, 252, 314 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/build_timeline.py` | 24, 27, 156, 406, 412 |  |  | 2, 169, 203, 209, 230, 236, 263, 264, 265, 275, 276, 277, 287, 288, 289, 295, 299, 300, 301, 306, 311, 312, 313, 323, 324, 325, 335, 336, 337, 343, 347, 348, 350, 355, 360, 361, 362, 372, 373, 374, 384, 385, 386, 396, 397, 398 | 10, 82, 174, 178, 210, 211, 212, 237, 423, 424 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/film.js` | 2, 12, 44 | 30, 1366, 1537, 2281 |  | 1, 1836 | 84, 186, 214, 245, 264, 318, 377, 387, 418, 420, 442, 492, 493, 585, 587, 718, 753, 755, 759, 783, 788, 789, 794, 795, 802, 841, 842, 894, 898, 923, 1054, 1088, 1122, 1136, 1157, 1158, 1159, 1176, 1205, 1237, 1284, 1289, 1429, 1462, 1649, 1720, 1735, 1754, 1764, 1792, 1793, 1801, 1815, 1835, 1873, 1874, 1909, 1959, 1995, 2024, 2034, 2056, 2065, 2067, 2123, 2141, 2142, 2189, 2208, 2220, 2234, 2393, 2395, 2424, 2432 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/generate_voices.py` |  |  |  |  | 30 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/index.html` |  |  |  |  | 17, 27, 29, 37, 56, 64, 90, 99, 109, 123 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/leo_rig.js` |  |  |  |  | 36, 37, 38, 94, 100, 107, 150, 187, 188, 200, 219, 245, 334, 348, 359 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/lines.json` |  |  |  |  | 55, 97, 111, 125, 140, 198 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/qa/finalize.sh` | 23 |  |  |  |  |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/scene.json` | 4 |  |  | 162, 195, 212, 218, 232, 366, 413, 430, 436 |  |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/timeline.json` | 1 |  |  |  |  |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/audio/build_audio.py` |  |  |  | 143, 144, 157, 162, 166, 169 | 11, 51, 107, 132, 133, 188, 193, 195, 197, 198, 200, 216, 218 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/audio/cues_placed.json` |  |  |  |  | 32, 139 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/build_timeline.py` | 5, 19, 85, 86, 87, 98, 255 |  |  | 123, 124, 133, 134, 143, 144, 153, 154, 163, 183 | 101, 238 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/film.js` | 2, 12, 733 | 30, 732, 747 |  |  | 63, 233, 280, 285, 294, 308, 310, 327, 370, 393, 431, 457, 468, 515, 516, 556, 569, 664, 666, 816 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/index.html` |  |  |  |  | 18, 38, 47 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/qa/cover.mjs` |  |  |  |  | 39 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/qa/finalize.sh` | 22 |  |  |  |  |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/qa/render_short.mjs` | 3, 69, 70, 76, 84 |  |  |  | 60 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/scene.json` | 4 |  |  |  | 9, 92, 109, 137, 154, 185, 202, 222, 238, 243, 267, 367 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/timeline.json` | 2 |  |  | 161, 171, 175, 176, 180, 181, 185, 186 | 1424, 1441, 1469, 1486, 1517, 1534, 1554, 1570, 1575, 1599, 1699 |
| `mind_fable/stories/996_07-dec-26_mcgurk/audio/build_audio.py` | 120 |  |  | 125, 126, 128, 129, 130, 133, 143, 144 | 7, 43, 82, 103, 111, 113, 178 |
| `mind_fable/stories/996_07-dec-26_mcgurk/audio/cues_placed.json` |  |  |  | 222, 223 | 59, 94, 208 |
| `mind_fable/stories/996_07-dec-26_mcgurk/build_timeline.py` | 5, 20, 104, 105, 263, 276, 281 |  |  | 57, 254 | 38, 121, 125, 159, 163, 164, 165, 179, 184, 185, 186, 187, 198, 199, 200, 244, 273 |
| `mind_fable/stories/996_07-dec-26_mcgurk/film.js` | 2, 9, 35, 450, 452, 594 | 34, 271, 449, 461, 540, 553 |  |  | 28, 51, 62, 130, 134, 138, 161, 163, 172, 176, 186, 188, 237, 239, 252, 254, 258, 263, 265, 277, 286, 293, 333, 360, 368, 382, 386, 404, 405, 444, 453, 457, 477, 488, 493, 504, 542, 567, 568, 580, 581, 586, 595, 630, 644 |
| `mind_fable/stories/996_07-dec-26_mcgurk/index.html` |  |  |  |  | 15, 17, 21 |
| `mind_fable/stories/996_07-dec-26_mcgurk/qa/cover.mjs` |  |  |  |  | 15 |
| `mind_fable/stories/996_07-dec-26_mcgurk/qa/render_short.mjs` | 3, 53, 55, 59 |  |  |  | 45 |
| `mind_fable/stories/996_07-dec-26_mcgurk/scene.json` | 21 |  |  | 144, 150, 236, 240, 241, 245, 246, 250, 285, 289, 305, 309, 428, 432, 433, 437, 1119 | 514, 548, 565, 580, 587, 621, 638, 656, 678, 752, 825, 859, 876, 898, 1006, 1079, 1147, 1165, 1187, 1260, 1351 |
| `mind_fable/stories/996_07-dec-26_mcgurk/timeline.json` | 2, 673 |  |  | 136, 262, 356, 361, 366, 405, 432, 547, 562, 568, 574, 616 | 100, 108, 1371 |
| `mind_fable/stories/997_05-dec-26_ponzo/audio/build_audio.py` |  |  |  |  | 38, 45, 116, 120, 123, 125, 129, 130, 131 |
| `mind_fable/stories/997_05-dec-26_ponzo/audio/cues_placed.json` |  |  |  |  | 6, 22, 54, 62, 70 |
| `mind_fable/stories/997_05-dec-26_ponzo/build_voice_and_timings.py` | 2, 18, 80, 81, 82, 86, 136, 140, 143 |  |  |  | 23, 25, 26 |
| `mind_fable/stories/997_05-dec-26_ponzo/index.html` |  |  |  |  | 59, 60, 66, 87, 88, 118, 119, 126, 186, 249, 264, 265, 327, 328, 375, 376, 381, 412, 415, 475 |
| `mind_fable/stories/997_05-dec-26_ponzo/qa/render_short.mjs` | 47, 48, 51, 57 |  |  |  | 39 |
| `mind_fable/stories/997_05-dec-26_ponzo/qa/thumb/index.html` |  |  |  |  | 61, 62, 78, 110 |
| `mind_fable/stories/997_05-dec-26_ponzo/voice_timings.json` | 3, 584 |  |  | 357, 363, 364, 370, 371, 377, 378, 384, 385, 391, 392, 398, 539, 545, 560, 566 |  |
| `mind_fable/stories/998_03-dec-26_muller_lyer/audio/build_audio.py` |  |  |  |  | 40, 47, 120, 124, 147 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/audio/cues_placed.json` |  |  |  | 67, 68 | 78 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/build_voice_and_timings.py` | 2, 18, 80, 81, 82, 86, 136, 140, 143 |  |  |  | 23, 26, 27, 28, 29 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/index.html` |  |  |  | 58, 60, 84, 265, 272 | 52, 59, 61, 71, 72, 128, 215, 264, 321, 342, 343, 348, 438 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/qa/render_short.mjs` | 47, 48, 51, 57 |  |  |  | 39 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/qa/thumb/index.html` |  |  |  |  | 63, 64, 85, 118 |
| `mind_fable/stories/998_03-dec-26_muller_lyer/voice_timings.json` | 3, 507 |  |  | 50, 321, 322, 328, 329, 335, 336, 342, 343, 349 |  |
| `mind_fable/stories/999_02-dec-26_checker_shadow/audio/build_audio.py` |  |  |  |  | 40, 47, 108, 132, 133, 136, 148, 149, 161 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/audio/cues_placed.json` |  |  |  |  | 38, 86 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/build_voice_and_timings.py` | 3, 18, 84, 85, 86, 87, 91, 144, 148, 151 |  |  |  | 23, 24, 26, 27, 28, 56 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/index.html` | 627, 628 |  |  | 102, 630 | 103, 129, 132, 185, 240, 255, 357, 404, 421, 460, 478, 496, 497, 502, 532, 533, 551, 595, 631, 632 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/qa/thumb/index.html` |  |  |  |  | 114 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/qa/thumb_16x9/index.html` |  |  |  |  | 74, 99 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/voice_timings.json` | 3, 577 |  |  | 10, 35, 238, 244, 245, 251, 252, 258, 259, 469, 475, 476, 482, 483, 489 |  |

### Source sizes

`AGENTS.md` is **3,954 bytes** in this checkout. The audit read 24 skill front-matter blocks. The 17 files below exceed 32,768 bytes in the documentation, skill and script inventory. Sizes are bytes on disk.

| File | Bytes |
|---|---:|
| `.agents/skills/real-sfx/SKILL.md` | 50,319 |
| `big_brother/STYLE_SHEET.md` | 42,011 |
| `mind_fable/MINDFABLE_MASTER_STYLE_GUIDE.md` | 151,306 |
| `mind_fable/stories/988_16-dec-26_phineas_gage/film.js` | 59,353 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/film.js` | 94,352 |
| `mind_fable/stories/989_15-dec-26_revenge_bedtime_directors_cut/timeline.json` | 45,985 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/film.js` | 47,545 |
| `mind_fable/stories/990_15-dec-26_revenge_bedtime/timeline.json` | 53,284 |
| `mind_fable/stories/991_14-dec-26_change_blindness/film.js` | 48,340 |
| `mind_fable/stories/991_14-dec-26_change_blindness/timeline.json` | 57,169 |
| `mind_fable/stories/992_12-dec-26_barnum_wrapped/film.js` | 35,313 |
| `mind_fable/stories/993_16-dec-26_phineas_gage/film.js` | 66,482 |
| `mind_fable/stories/994_09-dec-26_poggendorff/film.js` | 46,190 |
| `mind_fable/stories/994_17-dec-26_fake_navy_surgeon/film.js` | 84,196 |
| `mind_fable/stories/995_09-dec-26_ebbinghaus/film.js` | 33,046 |
| `mind_fable/stories/996_07-dec-26_mcgurk/film.js` | 53,379 |
| `mind_fable/stories/999_02-dec-26_checker_shadow/voice_timings.json` | 34,749 |
