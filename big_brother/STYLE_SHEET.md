# Big Brother production style sheet

**@bigBrother079 · Approved 22 December 2026 · Illustrated 2D drama with selective drawn motion**

**Production reference** [Dad’s Number, study 981](stories/981_22-dec-26_dads_number_illustrated/qa/frames.jpg) · [Character comparison](stories/981_22-dec-26_dads_number_illustrated/qa/plates.jpg) · [Hand contact](stories/981_22-dec-26_dads_number_illustrated/qa/tap.jpg) · [Host design](<characters/Big Brother Character Sheet(2).png>)

> **Protected. Ask the owner before changing, moving, or deleting this sheet or the canonical character artwork.**

## 1. Instructions for the production agent

Use Dad’s Number study 981 as Big Brother’s approved production reference. Make original illustrated scenes with consistent cast and sets, selective drawn motion, intimate story-led voices, restrained music, timed word highlights and a story-specific title. Follow the local workflow and check identity, gestures, sound and delivery against the study. Default to 16:9 UHD at 30 fps with clean and captioned UHD and HD exports.

Read the current brief, [AGENTS.md](../AGENTS.md), [the canon index](../docs/canon/README.md), this sheet, [Director Bible](../docs/canon/DIRECTOR_BIBLE.md) and [Workspace Guide](../docs/canon/WORKSPACE_GUIDE.md). Use [the channel master prompt](MASTER_PROMPT.md) to run production. [The film guide](BigBrother-Film-Style.md) gives examples and [channel.json](channel.json) mirrors the numeric defaults. Section 8 is the voice profile. Agents without skill discovery can read [Big Brother Shots](../skills/big-brother-shots/SKILL.md) directly.

The owner’s brief controls scope. This sheet controls Big Brother defaults where shared or historic directions differ. Inspect the three boards above. The illustrated study supersedes earlier vector, glasses and reference-film tests for the overall look. Keep its sources unchanged. The approval covers the production approach. Preserve the new story’s people, language, location, mood and duration.

**Priority when a shot is hard.** Keep the story meaning, character identity, readable physical contact, intelligible acting, and scene geography. Simplify the camera, background, lighting effects, or visible scope of an action first. Use an insert with bespoke artwork if it makes the action clearer. Keep a failed shot in the animatic and repair it before exporting the episode.

**Drama episodes.** When a story is based on a real person or event, or is a quiet adult drama, also follow Section 12. When a story needs characters beyond Big Brother, follow Section 13. When a story depends on a phone, map, letter or other screen/paper prop, follow Section 14.

## 2. Style and evidence

**What must carry across episodes.** Use expressive tapered ink around the silhouette, finer internal contours, broad shaped cel shadows and painterly gouache-like settings. Keep texture fine, matte and fixed to the surface. Reserve the sharpest contrast for a pupil, hand or meaningful object. Soften distant planes. Give light a physical source and place short shadows where bodies and props touch. Let an intentional hold make a sentence land. A change in gaze, a button responding or a held breath can be the entire action.

**What may change.** At night, study 981 balances indigo or petrol-blue fill against a small amber practical. In daylight translate the same value hierarchy into the local light. Decide the palette from the story. Avoid putting every character in Ethan’s shirt, forcing a tear or repeating his apartment. Keep camera movement subordinate to the action. Reject glossy skin, stiff cutout joints, constant zoom, animated noise, random blinking and a new generated face on each frame.

Big Brother is warm, observant, supportive, and expressive. Start on an action or reaction that makes the viewer curious. Let a specific gesture, object, sound, or choice carry the story. Match the setting and amount of dialogue to the supplied story. Start a room with a few details that belong to the characters and their situation. Avoid generic scenery, exposition that repeats the image, and a narrator added to fill silence.

| Reference | What to apply |
| --- | --- |
| Study 981 | Default drawing, lighting, pacing, caption and sound reference. Its original contact portrait is reused in the memory shot. The visible grip and the moving finger have separate roles. |
| Owner's character sheet, when the recurring host appears | Exact identity, proportions, five-view silhouettes, expressions, glasses, watch, and approved outfit variants. |
| [Polished glasses test](../other_projects/big_brother_glasses_test/Big_Brother_Glasses_Test.mp4) and [editable Blender scene](../other_projects/big_brother_glasses_test/Big_Brother_Glasses_Test.blend) | Local production proof for the yellow lenses, same eyes showing through glass, steady two-handed hinge grip, and clear release. The shot is a silent test with simplified fingers. For close episode action, draw the extra hand poses the shot needs. |
| [Snow Bear](https://www.youtube.com/watch?v=xOXolSQcEb4) and [Aaron Blaise's making-of](https://www.youtube.com/watch?v=opH7FSFR6z0) | Study changing silhouettes, anticipation and release, held compositions, contact inserts, and painted light. Use Big Brother's own art, layouts, performance, story, and soundtrack. |

### REA Video observations

REA Video ran locally on the polished test and on about **03:10–03:22** of *Snow Bear*. The frame strips and cut candidates were visually reviewed. The initial automated analysis mistook hand-drawn passages for code-rendered shots and a piece of the snow action for a sticker. The creator identifies the animation as hand-drawn. No external VLM was used. The evidence below is visual. The automated music-source, BPM, and sound-effect guesses were left unverified.

| Visible observation | Shot instruction |
| --- | --- |
| The close shot holds while the paw changes from back to edge to pad. Toes change shape and pass in front of or behind the snow. | Draw the hand from the correct side at each stage. Establish its approach, first touch, pressure, and release. Check occlusion at contact. |
| Snow moves with the grip and leaves an impression behind when the paws withdraw. | The prop and hand share motion while held. A soft object responds on the touch frame. Show the result after release. |
| Warm light on the snow keeps a cool colored shadow across angles. A quieter field lets the silhouette carry the moment. | Give the scene one identifiable key direction. Use a lower-contrast environment and keep the strongest readable shape around the action. |
| Big Brother's test keeps the hands readable in one locked composition. | Test a new gesture with a locked camera. Add a move only when it helps the audience see a new part of the action or reaction. |

## 3. Local pipeline, formats, and files

### Install missing tools before making the film

Before production, detect the operating system, architecture, GPU, memory and free storage. Check installed tools and model caches first. Install missing compatible free local dependencies for macOS, Windows or Linux, then verify them with a small test. Use Metal/MLX on supported Apple Silicon, a compatible local GPU backend on Windows or Linux, or a CPU fallback where supported. Respect permissions and licenses. Never silently use a paid or cloud service. If blocked, explain the exact gap and continue independent work.

1. **Inspect first.** Identify the OS release, CPU architecture, available RAM, GPU and usable graphics memory, acceleration support, writable project location and free disk space. Check versions and actual imports in the selected environment. Reuse working installations and local checkpoints. Install only components needed for this request. Avoid replacing a working driver, global Python or unrelated environment.
2. **Install for the host.** Use trusted packages and a project-local environment where possible. On macOS use available native packages or Homebrew. On Windows use a supported package manager such as WinGet or official installers, PowerShell and the virtual environment’s `Scripts/python.exe`. On Linux use the distribution’s package manager and the environment’s `bin/python`. Check required system permissions. Use the actual repository root and platform-native paths. Translate shell wrappers when needed.
3. **Prepare each required stage.** Check Python and its package tools, Node and npm, FFmpeg with ffprobe and the needed codecs, the Canvas dependency from the project lockfile, licensed fonts, audio processing and alignment libraries, Earshot and the review player. Install missing image and speech runtimes with compatible local weights when generation is required. Verify source, license, revision, storage and device support before downloads. Keep private story material and inference on the machine.
4. **Choose a supported backend.** The bundled MFLUX illustration script and MLX checkpoint are specific to supported Apple Silicon. On Windows or Linux select a compatible local runtime and matching weights with image reference support. Use CUDA, ROCm or another backend only where the hardware, OS and model actually support it. Check acceleration inside the selected runtime. If local generation is impractical, reuse approved art, local drawing tools or supplied recordings as appropriate. Preserve the channel style and disclose substitutions.
5. **Prove readiness.** In the new story folder test one representative drawing or reference-conditioned shot, one authorized voice line when needed, correct font shaping and a short picture-and-sound encode. Decode with ffprobe and FFmpeg, verify audio measurement and compare the picture with the approved boards. Record tool versions, model revisions, device, substitutions and results in the project’s progress record. Repair failures before committing to a long render. Ask only when a real permission, license acceptance or missing input requires the owner.

### Picture and delivery

For US dramatic films, follow the story’s cast and setting. Draw in 2D with shaped cel shadows and contact shadows. Use a restrained title reveal, intimate narration and, in the open-caption cut, bold phrases with a smooth highlight on the current spoken word from the locked alignment.

For YouTube long-form, design in 16:9 at 3840×2160, render native 30 fps progressive Rec.709 SDR, deliver clean UHD and 1080p masters with 48 kHz stereo and audio-aligned en-US SRT and WebVTT, and keep selectable subtitles separate from the highlighted open-caption picture. Use the actual speech language for other locales.

| Format | Starting specification |
| --- | --- |
| YouTube long-form | 3840×2160, 30 fps progressive, 16:9, Rec.709 SDR. Deliver a 1920×1080 copy. Use the requested test length or the complete story’s natural runtime. |
| Shorts or Reels | 1080×1920, native 60 fps, 9:16, progressive, SDR Rec.709. Recompose for the vertical frame and preview platform overlays. |
| Both | Render at delivery resolution. Use one frame rate per master. Export 48 kHz stereo audio. Save clean picture, captioned versions as specified in Section 10, and editable project sources. |

**Format precedence.** For YouTube long-form render at UHD 30 fps and derive the HD copies. Report an HD-only fallback as incomplete unless requested. Shorts and Reels are 1080×1920 at native 60 fps. A story file or director script that asks for another frame rate, true-peak value or lip-sync tolerance is overruled by this sheet unless the owner says otherwise. The three.js 60 fps rule in AGENTS.md applies to vertical Shorts. Rewrite live-action language in a script (lens millimetres, skin gradients, lens reflections of a light source) into this sheet's drawn language: FOV or orthographic scale, cel shadow, small lens highlights.

- **Local illustrated route.** Use original art and reference-conditioned stills. Study 981 used MFLUX 0.25.0, FLUX.2 Klein 4B at 4-bit precision and four steps, with 1024×576 drawings. Match the visible result with the approved reference art on other hardware. Keep the chosen PNG files, generation records, editable overlays and exact crops. Draw repairs or replacement views locally in Krita or Grease Pencil where helpful. Report the drawing size separately from the 4K film size.
- **Composite deterministically.** The reference uses Node, @napi-rs/canvas and FFmpeg. Resolve each image from its integer frame and fixed inputs. Hold the painting, evaluate camera and effects each frame, and draw text directly at delivery resolution. Blender or three.js can help when genuine depth or the vertical workflow calls for them. Never stretch a flat face, bend a painted limb or synthesize intermediate faces to fill time.
- **Local sound.** Use selected recordings or directed local Qwen3-TTS, aligned WAVs, recorded effects, FFmpeg and Earshot. No paid generation, hosted inference or external upload is part of the default pipeline. On a small unified-memory Mac run voice and image inference sequentially.

- Put the project at **big_brother/stories/<reverse-index>_<dd-mmm-yy>_<slug>/**. Keep story.md, timeline.json, shot list, assets/, shots/, voice/, audio/, captions/, qa/, and out/ there as applicable. Final files go under **output_video/big_brother/<episode>/**. Save reusable scenes and performance beats under big_brother/library/scenes/ and big_brother/library/beats/ with version, source episode, dependencies, and motion preview. Keep an episode tied to the asset version it used.
- **One clock.** timeline.json stores master FPS and integer ranges with inclusive in_frame and exclusive out_frame. Master frame 0 equals scene frame 1 in Blender for a shot starting at the beginning. For later shots, store their timeline in-point and add their shot-relative frame offset. Keep cut, contact, sound cue, and caption references on the master clock. For sample placement, convert seconds to the nearest sample at 48,000 Hz. Preserve actual word times from the final spoken take.

## 4. Story to shot plan

1. Read the whole story. Write one sentence each for the character's want, what changes, and what the audience should feel. List all required actions, dialogue, captions, costumes, props, locations, time-of-day changes, and ending conditions. Keep those mapped to shots.
2. Split the story into scenes, then beats. For each beat, write what the viewer notices and what changes by the end. Show action first when possible. Let the reaction or object state tell the audience what the action meant. Give a wordless scene enough room tone and visual information to carry it.
3. Storyboard with a wide when geography matters, medium for a physical action, close-up for a reaction, and insert for a contact too small to read at that scale. Keep screen direction and prop positions continuous. Make a shot count that can sustain quality for the requested runtime.
4. Cut an animatic with selected dialogue, guide Foley, pauses, and temporary captions. Watch it end to end before polishing art. If the scene feels slow, fix the beat order, action or cut position. If a line feels rushed, re-time the shot or re-perform the line.
5. Render the 8–12 second hardest-beat test. Review in motion, then inspect the contact frames. Once it passes, build and render the remaining shots by scene. Continue through all required beats and QA. Keep prior verified shots if a later shot must be rerendered.

| Every shot record | What to write |
| --- | --- |
| Story | Shot ID, master frame range, beat, audience attention, change at the end |
| Camera | Size, angle/height, screen direction, look target, movement motivation, numeric start/end keys |
| Performance | Character view, wardrobe, eyeline, leading body part, anticipation, contact, follow-through, settle |
| Continuity | Hand/foot grip frames, prop ownership and state, occlusion, set version, light direction, adjacent shot match |
| Sound and text | Dialogue IDs, voice direction, ambience, Foley cues, score or silence, caption IDs and placement |
| QA | Start/mid/end stills, exact contact frames, motion interval, issue and correction |

## 5. Character design and treatment

**Every cast member.** Identify who appears in the story before choosing art. Follow section 13. Compare the approved views side by side at a common head height. Track hairline, brows, eye spacing, nose bridge and tip, chin, ear height, facial hair, complexion, shoulder width, sleeve length and jewelry. Show the correct side of each asymmetric feature. Compare the same actor at the start, middle and end of the episode. Carry a stable set drawing and palette in the same review. Correct any change viewers might read as a different person, age or room.

**Recurring Big Brother host only.** Apply the following design traits when the host appears. For a story-specific lead, match that character’s own approved design. Never transfer the host’s beard, glasses or watch by default.

- **Identity.** Use the matching front, three-quarter, profile, three-quarter rear, or back view on the supplied sheet. Draw the bold asymmetric hair sweep as distinct rounded curls, a broad curly beard with a connected moustache, warm skin, rounded ears, and tall eyes with readable dark pupils. Work from large silhouette masses first, then add tapered internal curl lines and a restrained cel shadow. Keep hair and beard volume consistent when the head turns.
- **Glasses.** Dark, softly squared frames, translucent yellow tint, fitting bridge and temples. Keep the same eyes behind the tinted glass. Use small highlights off the pupils. Check the frames folded, lifted, opened, held against the face, and seated. Keep lens size and hinge positions consistent at every angle.
- **Wardrobe.** Default cream rolled-sleeve shirt, dark trousers, light sneakers, and black smartwatch on his **left wrist**. Match the outfit variants on the source sheet. Story-specified sleepwear, barefoot dressing, or a costume change takes priority. Record switch points. The watch follows the forearm when the wrist rotates and stays on the anatomical left when screen direction reverses.
- **Working sRGB swatches.** Ink #1C120F, hair/beard #302521, curl highlight #65463A, skin light #FFC08A, skin shadow #E48A52, cream #FFF2E4, charcoal #302826, yellow #FFC400. Treat these as starting colors for the polished design. Adjust the scene fill and exposure around the actor. Use the stronger line on the outer contour and thinner interior detail. At 1080 lines, start around 5–8 px outer and 2–4 px interior for a large close-up, then verify after downsampling.
- **Editable construction.** Separate hair masses, brows, eyelids, pupils, mouths, beard/jaw, ear/neck, sleeve edges, wristwatch, and near/far hands as needed. Keep clean wrist and shoulder overlaps. Store hand art with side, angle and pivot. Save lens panes and temples separately. Keep character line art out of background layers. Use approved pose replacements for turns that expose new planes.
- **Expression.** Start with neutral attention. Lead a look with pupils, follow with head, then shoulders if the person commits. Use the owner's expression sheet for the smile, laugh, surprise, thinking, confusion, seriousness, sadness, and sleepiness. Favor one clear change per beat. Give blinks a closed-lid drawing. Stagger idle motion and blinks between actors.

## 6. Animation, contact, and acting

- **Pose order.** Starting pose → anticipation → action → contact → follow-through → settle. Check the outline at each key. At 30 fps hold a settled pose as long as the performance needs. For a moving passage try two frames per new drawing when it reads, with individual frames for quick contact, eyelids or a change of pressure. In a requested 60 fps Short, 12 fps drawings hold for five frames. Evaluate camera, ambient effects and continuous motion at the delivery rate. Use deliberate holds and arcs so a higher frame rate preserves movement the animator actually designed.
- **Rounded hands.** Keep consistent hand size and the thumb readable. Draw open, approaching, cupped, pinching, gripping, release, palm, edge and back-of-hand forms when the shot requires them. Use a replacement drawing at the wrist turn where the visible side changes. Keep cuffs overlapping the skin, elbows bending in a consistent direction, and shoulders following the wrist with a small delay where appropriate. Check that the watch travels with the forearm.
- **Prop ownership.** Put named grip targets on the object. A prop has one authoritative transform. Lock each hand to its target during the shared grip, keep the prop independent during approach and release, and animate the object's final settling. Keep finger overlap and pressure readable. During a held grip, inspect the rendered alignment and keep measured anchor drift within **2 px at 1080-line review size**. Marker accuracy still needs a visual check for finger placement and layer order.
- **Weight.** Plant the support foot in world space and transfer the hips over it before lifting the other foot. Draw a clear bend and level change for a seat, rise or crouch. The torso follows and contact shadows help the audience read the surface. For a small prop, show weight in the receiving fingers, wrists, and shoulders.
- **Speech and listening.** Use the final take to place visemes. Prepare closed, small open, wide, rounded and teeth/lip shapes. Check M/B/P closures and F/V contacts where visible. Audio amplitude can guide intensity after shapes and timing are set. Close the mouth on pauses. Give the listener an independent expression and a reaction beat.
- **Glasses action example.** Look down, reach, pinch both hinges, lift the shared frames, unfold both arms, raise to the face, seat bridge and temples, peel fingers away, then settle. Check first contact, both halfway-open frames, placement, release, and glasses continuity in the following shot. Avoid holding the hand shape unchanged through those wrist turns.

## 7. Camera, lighting, set, and cuts

| Camera | Starting choice |
| --- | --- |
| Room / orientation | 34–40° vertical FOV. Establish landmarks, floor plane, walking distance, and path between characters or objects. |
| Medium action | 28–34° vertical FOV or matched orthographic scale. Keep both hands and the object in frame when their relationship matters. |
| Close-up / insert | 20–27° vertical FOV or orthographic equivalent. Give the viewer a clear eyeline or object landmark on the cut. |

Record camera position, target, FOV or orthographic scale at the start and end and at any necessary intermediate key. Keep one main move per shot. A thoughtful push can close around 1.5–2.5% of its starting distance per second at fixed FOV. Cut on new information, continued action, or a meaningful reaction. Preserve screen direction and the dialogue axis. Match hand, nose, eye and prop positions across related frames. For a contact insert, lock the camera for the first test. A small push is acceptable when hand, object and shadow share the same camera and the contact still reads. Use a dissolve only for a motivated passage of time or shift in point of view.

- **Stage in layers.** Give foreground, action, midground, and background separate layers or depth. Establish a ground plane and soft contact shadows. Keep background edges from splitting faces, hands, or props. Add parallax where a real camera move would create it and keep background contrast below the action.
- **Motivated key.** Name one dominant source per scene, such as a window, practical lamp, or outdoor sky. Define its side, height, softness and temperature. Give the fill a lower value and its own color. Around one stop of face contrast is a starting point. Use a grayscale review to confirm the face and hands separate from the set. Maintain the same light direction on reverses and inserts.
- **Rainy dawn.** Cool room and window bounce using #59677C and #90A9BC as starting swatches. Place rain behind the glass and mullions. Warm wood and small highlights can use #945E49 and #F2CE9F. If the story opens a curtain, keep the source direction fixed and animate the warm spread across the surfaces and clothing. Use layered rain and wet marks where they tell the story.
- **Warm night.** A local practical motivates a low warm key, with a quieter cool fill. Keep pupils and fingers readable. Ground props with short shadows. Let reflection, steam, rain, and other effects stay on their own layers, and place bloom away from the eyes. Review the final encode for clipped highlights, blocked-up blacks, flicker and visible banding.
- **Specific sets.** Use a small set of identifiable details that belong to the story and location. Reuse the floor plan and primary landmarks. Change the relevant light, weather, props or set dressing between scenes. Track where each object was last seen. Maintain window positions, character scale, and travel directions between views.

## 8. Dialogue and Qwen3-TTS voice direction

**English narration.** For narration-led stories use the smooth, close and conversational delivery of [study 981’s selected takes](stories/981_22-dec-26_dads_number_illustrated/assets/audio/voices.json). Address one listener. Carry each thought through its last consonant. Pause before a decision, keep the father’s everyday ease distinct from the listener’s restraint, and let room tone carry the reaction. Do not perform grief on every syllable. Preserve intentional silence in dialogue-only or wordless stories.

**Reproduce the narrator.** With the appropriate permission, use local Qwen3-TTS 1.7B Base with [the synthetic N01 reference](stories/983_22-dec-26_dads_number_test/assets/N01.wav) and the exact text of the entry whose id is N01 in [its timeline](stories/983_22-dec-26_dads_number_test/timeline.json). The reference transcript belongs in ref_text. Put only the new story line in text. Do not read reference words into the new story. The approved comparison takes in study 981 are N1, N3_b, N4 and N5. Keep the reference and language constant within a voice. A voice audition or a model name alone cannot reproduce this performance. Keep private source audio local. Confirm likeness rights for the intended release. When the reference is unavailable or unauthorized, use a supplied authorized recording or identify a temporary voice and report the difference.

**Big Brother's screen voice.** Warm mid-low register, clear natural English, calm and unhurried when reassuring someone. Smile can lift the placement slightly. Questions can rise on the intended word, while a sincere promise often falls. Use the range that fits the line and keep an identifiable speaker across the episode. For characters with an accent, audition respectful, natural pronunciation against an agreed reference. A real person’s voice can be recorded directly if the owner wants human performance. Qwen takes are synthetic performances directed toward natural speech.

### Choose a voice route

| Need | Route |
| --- | --- |
| Direct a fixed preset with emotion instructions | Qwen3-TTS-12Hz-**1.7B-CustomVoice**. Audition supported English presets, lock one per character, and pass a compact delivery direction in instruct. This model may need a one-time local model download. |
| Design an original character voice | Qwen3-TTS-12Hz-**1.7B-VoiceDesign**. Audition several timbres, then select one design. Store the audition text, model revision, exact direction and approved clean take. |
| Maintain the same original designed voice across episodes | Qwen3-TTS-12Hz-**1.7B-Base** with a clean, approved short reference and exact transcript. Test consistency and emotion before locking this route. Base uses reference conditioning. It does not expose the same per-take instruction field as the directed CustomVoice route. |
| Lightweight timing scratch | Qwen3-TTS-12Hz-**0.6B-CustomVoice**. Useful for draft timing. The local wrapper discards instruct for this model. Keep the final voice decision based on the approved sound. |
| Genuine human recording | Record an actor locally with consent and keep clean WAVs. Clone a real voice only with permission and save the scope of use. Do not imitate voices from a reference film or tutorial. |

Use the local environment **skills/lemo-opuscar/.venv/bin/python**. This workspace has Qwen model snapshots under **.cache/huggingface/hub/**. Load a cached snapshot directory with local_files_only=True for reliable offline use. Use PyTorch MPS on Apple Silicon or CUDA on an NVIDIA/Linux machine, with float32 if supported. CPU is a local fallback. Write at the rate returned by Qwen, then convert selected takes to 48 kHz mono WAV for edit. Model capability and support vary by checkpoint. [Qwen model and API documentation](https://github.com/QwenLM/Qwen3-TTS#qwen3-tts-models)

### Run a directed take

Run the workspace Python used above. Set HF_HOME to the repo’s .cache/huggingface directory and HF_HUB_OFFLINE=1 once the model is cached. Use the resolved snapshot path so the processor can load without a Hub request. This example uses a designed original voice. Use the selected approved speaker route for episodes.

    from huggingface_hub import snapshot_download
    from qwen_tts import Qwen3TTSModel
    import soundfile as sf
    import torch

    model_path = snapshot_download(
        "Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign", local_files_only=True
    )
    model = Qwen3TTSModel.from_pretrained(
        model_path,
        device_map="cuda" if torch.cuda.is_available() else ("mps" if torch.backends.mps.is_available() else "cpu"),
        dtype=torch.float32,
        local_files_only=True,
        attn_implementation="sdpa",
    )
    takes, sample_rate = model.generate_voice_design(
        text="Come sit a minute. I'll put the kettle on.",
        language="english",
        instruct="Warm mid-low older brother speaking to one person. A gentle invitation, a small pause, and a soft natural fall on kettle on.",
    )
    sf.write("take_01.wav", takes[0], sample_rate, subtype="PCM_16")

For an approved CustomVoice preset, load the matching 1.7B-CustomVoice model and call generate_custom_voice with the supported speaker name. For Base, call generate_voice_clone with the authorized clean reference audio and its exact ref_text. Do not pass the VoiceDesign direction as spoken text.

### Direct one intention at a time

1. Record the speaker, what the person wants to do to the listener, mood/intensity, operative word, pitch contour, beats/pauses, intended energy at the end, and pronunciation notes. Keep these directions separate from the words sent as text.
2. Generate **2–4 takes per important line**. Use one conversational thought or short exchange per clip so the model has enough context. Keep contractions from the script. Use punctuation as phrasing support. Avoid artificial line breaks every few words. Do not send acting tags like “(sighs)” as text unless the speaker should say them.
3. Ask for a concrete delivery, such as “half-awake recognition, a small lift on up, a light question rising at wake you, pause, an easy invitation, then a soft fall on kettle on.” Keep emotional changes small unless the scene actually calls for a shout or surprise.
4. Listen to the raw takes and the exchange in order. Choose the take with a believable intention, connected words, clear pronunciation, natural onset/tail, and an unforced rise or fall. Preserve appropriate breaths. Trim only silence that drags or causes a bad edit. Retake flat emphasis, sing-song ends, squeezed sibilants, repeated words, missing syllables, inconsistent speaker identity, and unintentional gaps.
5. For a weak take, change one variable: operative word, sentence phrasing, pause placement, or intensity. Try again on the same approved speaker. If the performance consistently fails, use an authorized human recording or flag the line and finish other shots. Keep synthetic audio labeled as such in credits.
6. Lock the selected WAV and measure its actual length before animating lip shapes. Run local ASR or forced alignment as a timing aid. Review names, unclear phonemes, syllable onsets, and the final transcript manually. Use actual word times for captions. RMS is an intensity cue. Use the final audio and phonemes for lip sync.
7. Start with a natural pace around **120–155 words/minute** for conversational Big Brother, varied by the scene. A small breath pause may be 100–250 ms and a decision beat 250–600 ms. Keep useful spoken irregularity. Re-time the animation around the best delivery before stretching voice audio.

### Reusable line record

    {
      "id": "SC01_L03",
      "speaker": "Big Brother",
      "text": "Oh, you're up. Did the rain wake you? Come sit a minute. I'll put the kettle on.",
      "language": "english",
      "intent": "Notice someone is awake, check on them, then reassure.",
      "delivery": "Small lift on up, rise on wake you, brief pause, warm invitation, fall gently on kettle on.",
      "emphasis": ["up", "wake", "sit", "kettle"],
      "intensity_1_to_5": 2,
      "pronunciation_notes": [],
      "takes": [],
      "selected_take": null,
      "in_frame": null
    }

Keep model ID/revision, speaker or reference authorization, seed when available, exact instruction, WAV path, and selected take in the episode records. Render only the words in text. Generate extra take files rather than overwriting an approved one. The sample line above is voice-direction material. Use the owner's story lines for an episode. The [Warm Morning WAV](examples/caption_and_voice/Big_Brother_Warm_Morning_Audition.wav) is a 5.44-second VoiceDesign audition. Local ASR recovered the intended words. A second take with a possible misread was excluded. The audition is supplied for listening and casting, not as a locked final speaker.

## 9. Foley, room tone, music, and mix

- **Lay ambience first.** Start a believable room bed from frame 0 when the space is established. Crossfade or bridge it on cuts within the same location. Change perspective at a doorway or when cutting outside. Layer exterior rain and muffled interior rain separately. Let quiet moments keep the room alive. Keep a stereo placement that matches the image without extreme panning.
- **Build contact cues from visible action.** Make a track for foot strikes, cloth motion, contact taps, object movement, hand releases, and nearby environmental events. Record or source a sound with the right surface, distance, and weight. Use small variations in footsteps and repeated moves. Place hard Foley on the frame of visible contact within **±1 delivery frame**. Let tails and continuous sounds overlap naturally. A glasses test can use one cloth movement, quiet frame lift, a subtle hinge click, and the small settle on the nose. Soft blinking or a caption usually needs no sound effect.
- **Use silence and music deliberately.** Keep dialogue and the action readable first. Bring in a restrained original or licensed cue when the scene needs a shift. Leave entrances, exits, and reaction space. Duck score gently under speech and use approved stems for revisions. Fit the music around the performance. Keep sound from the reference film out of the production.
- **Mix in stems.** Save dialogue, Foley, ambience and music WAVs with the same origin, plus a stereo mix. Use clip gain and manual rides before heavy compression. Preserve consonants, breaths and quiet acting. During dialogue start with the bed 8–14 dB below the voice in that scene, then adjust by ear. Avoid hard gating, overdone denoise, one loud sound on every cut, and a music cue louder than a key line.
- **Master and verify.** Target **−14.0 LUFS integrated ±0.8**, **true peak ≤ −1.5 dBTP**, **zero clipped samples** on the final encoded file. Measure with FFmpeg ebur128 or loudnorm, audit with the workspace earshot tooling, and play the export on headphones and a small speaker. Review any major or critical earshot findings and retest after fixes. Verify individual cue contacts from the picture and waveform, including quiet ones earshot may miss. Report measured results, realness diagnostics if available, sync evidence, and unresolved issues. Never use a score to certify an unheard performance.
- **Scored silence (drama).** Write silence into the cue sheet as a decision. Keep music out of a reveal, a hard question and a held reaction until a character acts. Bring in a note or phrase after the action, not before it. Duck room tone under lines. Never trim a scripted pause for pace.
- **Rights and files.** Prefer studio recordings, then verifiable CC0/CC BY or equivalent commercially allowed files. Save source URL, creator, license, version or download date, and alteration notes in CREDITS.md. Confirm source permissions for music and voice. Store no third-party sample whose license is missing in the finished master.

## 10. Captions and on-screen text

Use [study 981’s type module](stories/981_22-dec-26_dads_number_illustrated/type.mjs) and [the shot board](stories/981_22-dec-26_dads_number_illustrated/qa/frames.jpg). Use one aligned transcript for the clean film’s SRT and WebVTT and the highlighted film’s editable overlay. Preserve real pauses. Omit invented speech during silent passages. Titles and meaningful on-screen props remain in both cuts.

| Rule | Landscape at 1920×1080 design size | Requested Short at 1080×1920 |
| --- | --- | --- |
| Delivery | Clean and highlighted at UHD and HD. Double design coordinates for UHD. | Clean and captioned vertical MP4 with timed text. |
| Type | Avenir Next 700, 54 px, #FFF9EC. Active word #FFD16A. Dark backing rgba(6,12,21,0.81). | Nunito ExtraBold 64 px. Warm white #FFF8EC with #241916 stroke 5–7 px. |
| Placement | Center x=960, baseline y=966. Backing extends 26 px each side, 62 above and 28 below baseline, radius 17. | Keep inside x=90–900 and y=1250–1450. Lower baseline near y=1415. |
| Layout | Prefer one complete short phrase. Keep width within 78% of frame. Split at natural boundaries. At most two lines with backing resized to fit. | At most two short lines of roughly 26 characters each. |
| Motion | Show the phrase together. Highlight only the currently spoken word. Keep the rest in place. | Use the entrance below. |

- **Landscape timing.** Use the first frame at or after word onset. Treat the end as exclusive. During gaps leave words neutral. Ease phrase opacity from 80% to 100% over 55 ms. Reserve each word’s measured width and 15 px spaces. Lift the active word up to 1.75 px over 70 ms, capped by its duration. Grow a 3 px #FFBD4F underline at baseline +12 from 40% to 100% of its width. No whole-phrase bounce. Check emphasis in the encoded video against the clean frame and the audio.
- **Fonts and language.** Use installed licensed fonts. If Avenir Next or Baskerville is missing, choose a licensed local face with similar weight and metrics, remeasure all breaks, inspect at phone size and record the substitution. For Bangla use a properly shaped Bengali face such as Noto Sans Bengali Bold and verify conjuncts, vowel signs and punctuation. Never distribute restricted font files.

- **Exact Shorts animation.** At cue start place the block at its final x with y offset **+10 px**, scale **0.98**, opacity **0.80**. Over **6 frames at 60 fps** ease out to y offset 0, scale 1.00 and opacity 1.00. Hold the position. On the chosen stressed word, change its color to **#FFC400** at its actual spoken onset. If a scale accent is appropriate, use **1.04** for 4 frames and ease back to **1.00** over the next 4 frames around its fixed center. Reserve spacing at the 1.04 size. Keep the whole phrase readable. Replace the block on the next cue. Use a 4-frame fade at an isolated end only if it still reads.
- **Timing and placement.** Start visible text within 80 ms of the actual first word. Set a highlight within one delivery frame of the reviewed word timing when a highlight is used. Read each block aloud while it is displayed. Preserve names and clauses at line breaks. Frame the action to protect the caption region. If a layout must move, change at a clean shot boundary and recheck the block for hand, face and title overlap with platform UI visible.
- **Accessibility.** The SRT is complete and verbatim where practical. Include meaningful offscreen sounds or speaker IDs when the source would otherwise be unclear. Use accurate timing from the finished cut and no dependence on color to convey meaning. Keep the styled open-caption export and selectable SRT separate. Upload the SRT with timing to YouTube when authorized to publish. Avoid showing duplicate subtitle tracks over an already-captioned cut. [YouTube supported caption files](https://support.google.com/youtube/answer/2734698) · [YouTube caption upload instructions](https://support.google.com/youtube/answer/2734796) · [Ofcom accessibility guidelines](https://www.ofcom.org.uk/siteassets/resources/documents/tv-radio-and-on-demand/broadcast-codes/other-codes/ofcoms-guidelines-on-providing-tv-and-on-demand-access-services.pdf)
- **Local build.** Keep timed cues, split lines, word ranges and emphasis in one caption source linked to timeline.json. Generate the plain SRT and the styled overlay from it. Use the Canvas overlay for the reference treatment. An equivalent local renderer must preserve word timing, layout and the separation of editions. Review the style in the actual MP4. An animated web preview alone does not establish final caption behavior.
- **Titles and end cards.** Animate a detail of the current story into a quiet title on #050709. For study 981 an amber #F1B263 waveform from Dad’s actual recording settles into a thin line. Use warm ivory #FFF4DD Baskerville regular at 149 px around baseline 526 in the HD design space. Adjust size and tracking for the real title. A small spaced Avenir Next credit can follow. Allow a readable hold and a restrained exit. Use the worked timing in the film guide. Keep title, captions and credits clear of one another.

## 11. Quality checks, render, and delivery

For each new gesture, inspect the face in profile, shoulder, elbow, wrist and fingertips through the full motion. Review the approach, contact and release at full size. If a joint breaks or the face drifts, redraw the pose or cut to a stable insert before rendering the episode.

### Review gates

| Gate | Pass evidence | If it fails |
| --- | --- | --- |
| Story and animatic | Every required story beat has a timed shot or deliberate visual equivalent. Dialogue and reaction have room. | Fix script mapping, panels, or pacing. |
| On-model stills | Inspect the first, middle, and last frame of each shot and the exact action contacts. Compare hair, beard, eyes, glasses, proportions, wardrobe, hands, and light direction with references. | Fix the drawing, angle, layer order, light, or prop position. Rerender the affected stills. |
| Motion | Play the hardest contact and all important transitions at normal speed. Step through the first contact, transfer, and release. Inspect feet, wrists, edges, and overlaps at 1× image size. | Fix timing/spacing, parent targets, pose drawings, or continuity. Recheck the whole span. |
| Voice and sound | Listen to actual selected WAVs and final mix. Check pronunciation, prosody, intelligibility, cues, and audio continuity. Verify loudness, peak, clipping, and earshot issues. | Retake, repair the cue, rebalance the scene, and re-export. |
| Captions | Review text, line breaks, word emphasis timing, contrast, and UI-safe placement on a phone-sized preview. Read each block at playback speed with sound off. | Re-time or split the phrase, correct wording or move framing, and recheck the rendered version. |
| Master | Watch all of the final MP4 with sound. Run ffprobe and a full decode. Confirm the release is the actual latest render, the intended runtime and aspect, correct stream formats, native cadence, frame count, audio sync, and clean start/end. | Diagnose failures, render or mux the affected material, and recheck the new master. |

Defaults for delivery are H.264 MP4, yuv420p, SDR Rec.709, AAC stereo 48 kHz, and fast-start. Preserve an uncompressed or lossless stereo master when practical. Test the MP4 on a standard player. Record measured resolution, frame rate, frame count, duration, video/audio codecs, file size, integrated loudness, true peak, clipped samples, cue evidence, caption QA, and earshot verdict. Include exact file paths and specific gaps for checks you could not perform. For a 24 fps cut, one frame is about 41.7 ms. For 60 fps, one frame is about 16.7 ms.

    ffprobe -v error -show_streams -show_format Final.mp4
    ffmpeg -v error -i Final.mp4 -f null -
    ffmpeg -hide_banner -i Final.mp4 -af ebur128=peak=true -f null -

### Deliverable checklist

- For landscape delivery supply clean and highlighted UHD and HD MP4s, plus final SRT and WebVTT. Deliver separate reframed aspect versions only when requested.
- Cover art from an on-model shot, composed for the actual upload format. For landscape use a readable 1280×720 or higher cover. Make a vertical cover for the vertical release.
- Editable episode project, linked assets, timeline, caption source, voice choices and stems, and a short rebuild note with versions or command.
- publish_guide.md with title, description, credits, content language, caption file and upload details. Add chapter times for a long story when it has meaningful chapter breaks. CREDITS.md with source provenance and rights.
- cues_report.json and the QA records with shot checks, measured final media results, earshot report, and any limitations. Save proven reusable shots, rigs or set/beat assets when the episode creates them. Keep a preview and minimal instructions to reproduce each asset.

Run the internal gates in order and finish the whole requested story once the owner has asked for production. Keep draft and preview files identifiable. Deliver the master only after the actual export has been checked.

## 12. Drama and true-story episodes

- **Source and facts.** Name the source in publish_guide.md. List which story elements are verified and which are dramatised. Title, description, pinned comment and cover state only the verified core. Dramatised dialogue, messages, letters, jobs and chronology are never described as real events.
- **Anonymise.** Use new names and an invented face. Show no real employer, address, school, library, licence plate, city skyline or readable sign. End card for true-story episodes: "Inspired by a true story reported by [source]. Names and dialogue changed." Hold it long enough to read, with no logo animation or subscribe prompt.
- **Dignity.** The lead is competent, observant and loved. No character laughs at them or plays their struggle for comedy. A witness reacts with confusion, then understanding, then tenderness. Pity, miracle endings and "fixed" outcomes are failures. The ending shows continuing effort.
- **Invented documents.** Letters, forms and private messages that the story invents are not read aloud or shown legibly unless the owner supplies the exact wording. Draw handwriting as shapes, show the folded paper and the reader's face, and let the reaction carry it.
- **Quiet register.** Use the sheet's neutral, serious, sad and thinking expressions as the base. Keep laugh and surprise for real release. Let hands, breath, eyelids and holds carry feeling. Honor the story’s narrative form. Keep supplied narration and the approved narration-led format where appropriate. For observational scenes, let the action speak. Avoid adding a spoken moral.
- **Fail gates.** Any real identifier on screen, a legible invented letter, a mocked lead, or an ending that claims a cure fails the episode regardless of other scores.

## 13. Story cast and ageing

- **Cast sheets.** Every depicted speaking character needs an approved sheet before the animatic with five views, key expressions, outfit variants, palette, and height relative to the others (for example, head to shoulder). Use the same line weights and palette rules as Big Brother. Character sheets are protected. Ask the owner before adding or changing one. A purely offscreen voice needs an approved voice reference. Visual turnaround checks apply when the character is depicted.
- **Canon traits.** If a story needs a character whose traits contradict Big Brother's canon notes on the master sheet, make that person a separate character with their own sheet. Do not dress Big Brother as them.
- **Ageing.** Define the age stages in the story. Each stage gets an approved variant: grey amount in hair and beard as an overlay on the same masses, posture, and clothing tone. Change stage only at a marked time passage. Glasses frame, hair silhouette, watch side and body proportions stay constant. Record the stage per shot in timeline.json.
- **Wardrobe and props.** Track a per-shot table of wardrobe, hand-held props, and where each prop was last seen.

## 14. Phone, paper and screen props

- **Phone.** One authoritative transform, with face-up/face-down state recorded for every shot. Silent phones vibrate on the table; use a short wooden buzz, not a musical ringtone. Place the buzz on the frame the phone visibly moves, within ±1 delivery frame.
- **Screen text.** Draw it as a separate layer: white on dark translucent grey, sender bold, message regular. In an insert, the phone occupies at least 45% of frame height and its text stays readable at phone size. Keep brand UI, logos, carrier names, unrelated photos and decorative emoji out. A story-relevant fictional contact portrait may reuse the same approved character drawing seen elsewhere, as in study 981. Keep reflections off the text. Store screen text IDs in timeline.json.
- **Paper, maps and letters.** Record the orientation (degrees rotated) and fold state per shot. A map turn needs the approved hand pose at the grip and a clear before/after, so the audience reads the change with the sound off. Place paper sounds on contact frames.
- **Hands.** Draw the hand poses a shot needs, from the correct side, with the recurring host’s watch on his anatomical left when present. Keep anchor drift within 2 px at 1080-line review size, as in Section 6.