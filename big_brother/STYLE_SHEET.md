# Big Brother production style sheet

**Channel** @bigBrother079 · **Medium** Original drawn 2D characters in layered, dimensional environments

**Edition** December 2026 (rev. 2) · **Master reference** [Owner-supplied character sheet](<characters/Big Brother Character Sheet(2).png>)

> **Protected. Ask the owner before changing, moving, or deleting this sheet or the canonical character artwork.**

## 1. Instructions for the production agent

Read the owner's request and the complete story first. Then read [AGENTS.md](../AGENTS.md), the [studio canon index](../docs/canon/README.md), this sheet, the [Director Bible](../docs/canon/DIRECTOR_BIBLE.md), the [Workspace Guide](../docs/canon/WORKSPACE_GUIDE.md), and the phases in the [Master Prompt](../docs/canon/MASTER_PROMPT.md). The long-form and voice specifications are in this sheet. The owner's explicit instructions take precedence.

Give a new agent this instruction with the story path:

    Produce the complete Big Brother episode from the supplied story.
    Follow big_brother/STYLE_SHEET.md. Use the owner’s current character sheet.
    Work locally with zero paid generation credits. Preserve every required story beat.
    Make the storyboard, directed voice takes and timed animatic. Then prove the
    hardest action in an 8–12 second motion test, fix failures, and build the rest.
    Review and fix the shots, render the full cut, mix the audio, apply and verify
    the captions, then play the exported MP4. All review gates are internal
    checkpoints unless the owner asks to pause. Deliver the sources, masters,
    captions, cover and QA. Report measured results and any concrete blocker.

**Priority when a shot is hard.** Keep the story meaning, character identity, readable physical contact, intelligible acting, and scene geography. Simplify the camera, background, lighting effects, or visible scope of an action first. Use an insert with bespoke artwork if it makes the action clearer. Keep a failed shot in the animatic and repair it before exporting the episode.

**Drama episodes.** When a story is based on a real person or event, or is a quiet adult drama, also follow Section 12. When a story needs characters beyond Big Brother, follow Section 13. When a story depends on a phone, map, letter or other screen/paper prop, follow Section 14.

## 2. Style and evidence

Big Brother is warm, observant, supportive, and expressive. Start on an action or reaction that makes the viewer curious. Let a specific gesture, object, sound, or choice carry the story. Match the setting and amount of dialogue to the supplied story. Start a room with a few details that belong to the characters and their situation. Avoid generic scenery, exposition that repeats the image, and a narrator added to fill silence.

| Reference | What to apply |
| --- | --- |
| Owner's character sheet | Exact identity, proportions, five-view silhouettes, expressions, glasses, watch, and approved outfit variants. |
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

For YouTube long-form, design in 16:9 at 3840×2160, render native 30 fps progressive Rec.709 SDR, deliver clean UHD and 1080p masters with 48 kHz stereo and audio-aligned en-US SRT and WebVTT, and use static lower-safe subtitles.

| Format | Starting specification |
| --- | --- |
| YouTube long-form | 3840×2160, 30 fps progressive, 16:9, Rec.709 SDR. Deliver a 1920×1080 copy. Use the requested test length or the complete story’s natural runtime. |
| Shorts or Reels | 1080×1920, native 60 fps, 9:16, progressive, SDR Rec.709. Recompose for the vertical frame and preview platform overlays. |
| Both | Render at delivery resolution. Use one frame rate per master. Export 48 kHz stereo audio. Save clean picture, captioned versions as specified in Section 10, and editable project sources. |

**Format precedence.** YouTube long-form uses native 30 fps at UHD, with 1080p as the minimum. Shorts and Reels are 1080×1920 at native 60 fps. A story file or director script that asks for another frame rate, true-peak value or lip-sync tolerance is overruled by this sheet unless the owner says otherwise. The three.js 60 fps rule in AGENTS.md applies to vertical Shorts. Rewrite live-action language in a script (lens millimetres, skin gradients, lens reflections of a light source) into this sheet's drawn language: FOV or orthographic scale, cel shadow, small lens highlights.

- Draw character and set layers in **Krita** or **Blender Grease Pencil**. Use **Blender** for the 2D character setup, prop/camera depth, compositing and shot render. Use editable artwork and keyed controls. Use hand-drawn replacement poses when the silhouette turns or a grip changes. Blender MCP can automate scene setup and repetitive operations.
- For the studio's **three.js** vertical workflow, reuse its renderer and make window.render(t) deterministic. Start only when fonts and assets are ready, set pixel ratio to 1 and fix seeds. Carry per-shot Blender renders or transparent layers into the template when the episode uses Blender for acting. Use a native export cadence.
- Edit locally with **Kdenlive or Blender VSE**, mix with **Audacity/FFmpeg** as needed, and review audio with **earshot**. REA Video analyzes reference footage. Use local **Qwen3-TTS** for directed synthetic dialogue. Render and export without paid generations or a required cloud service.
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

- **Identity.** Use the matching front, three-quarter, profile, three-quarter rear, or back view on the supplied sheet. Draw the bold asymmetric hair sweep as distinct rounded curls, a broad curly beard with a connected moustache, warm skin, rounded ears, and tall eyes with readable dark pupils. Work from large silhouette masses first, then add tapered internal curl lines and a restrained cel shadow. Keep hair and beard volume consistent when the head turns.
- **Glasses.** Dark, softly squared frames, translucent yellow tint, fitting bridge and temples. Keep the same eyes behind the tinted glass. Use small highlights off the pupils. Check the frames folded, lifted, opened, held against the face, and seated. Keep lens size and hinge positions consistent at every angle.
- **Wardrobe.** Default cream rolled-sleeve shirt, dark trousers, light sneakers, and black smartwatch on his **left wrist**. Match the outfit variants on the source sheet. Story-specified sleepwear, barefoot dressing, or a costume change takes priority. Record switch points. The watch follows the forearm when the wrist rotates and stays on the anatomical left when screen direction reverses.
- **Working sRGB swatches.** Ink #1C120F, hair/beard #302521, curl highlight #65463A, skin light #FFC08A, skin shadow #E48A52, cream #FFF2E4, charcoal #302826, yellow #FFC400. Treat these as starting colors for the polished design. Adjust the scene fill and exposure around the actor. Use the stronger line on the outer contour and thinner interior detail. At 1080 lines, start around 5–8 px outer and 2–4 px interior for a large close-up, then verify after downsampling.
- **Editable construction.** Separate hair masses, brows, eyelids, pupils, mouths, beard/jaw, ear/neck, sleeve edges, wristwatch, and near/far hands as needed. Keep clean wrist and shoulder overlaps. Store hand art with side, angle and pivot. Save lens panes and temples separately. Keep character line art out of background layers. Use approved pose replacements for turns that expose new planes.
- **Expression.** Start with neutral attention. Lead a look with pupils, follow with head, then shoulders if the person commits. Use the owner's expression sheet for the smile, laugh, surprise, thinking, confusion, seriousness, sadness, and sleepiness. Favor one clear change per beat. Give blinks a closed-lid drawing. Stagger idle motion and blinks between actors.

## 6. Animation, contact, and acting

- **Pose order.** Starting pose → anticipation → action → contact → follow-through → settle. Check the outline at each key. Use stepped drawings on twos for ordinary 24 fps acting where they read, and on ones for variable hand contact, fast change, or an acting close-up that needs them. In a 60 fps Short, 12 fps drawings hold for five frames. Evaluate camera, ambient effects, and continuous motion at 60 fps. Use deliberate holds and arcs so a higher frame rate preserves movement the animator actually designed.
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

Record camera position, target, FOV or orthographic scale at the start and end and at any necessary intermediate key. Keep one main move per shot. A thoughtful push can close around 1.5–2.5% of its starting distance per second at fixed FOV. Cut on new information, continued action, or a meaningful reaction. Preserve screen direction and the dialogue axis. Match hand, nose, eye and prop positions across related frames. In an insert where the story is in the fingertips, hold the camera. Use a dissolve only for a motivated passage of time or shift in point of view.

- **Stage in layers.** Give foreground, action, midground, and background separate layers or depth. Establish a ground plane and soft contact shadows. Keep background edges from splitting faces, hands, or props. Add parallax where a real camera move would create it and keep background contrast below the action.
- **Motivated key.** Name one dominant source per scene, such as a window, practical lamp, or outdoor sky. Define its side, height, softness and temperature. Give the fill a lower value and its own color. Around one stop of face contrast is a starting point. Use a grayscale review to confirm the face and hands separate from the set. Maintain the same light direction on reverses and inserts.
- **Rainy dawn.** Cool room and window bounce using #59677C and #90A9BC as starting swatches. Place rain behind the glass and mullions. Warm wood and small highlights can use #945E49 and #F2CE9F. If the story opens a curtain, keep the source direction fixed and animate the warm spread across the surfaces and clothing. Use layered rain and wet marks where they tell the story.
- **Warm night.** A local practical motivates a low warm key, with a quieter cool fill. Keep pupils and fingers readable. Ground props with short shadows. Let reflection, steam, rain, and other effects stay on their own layers, and place bloom away from the eyes. Review the final encode for clipped highlights, blocked-up blacks, flicker and visible banding.
- **Specific sets.** Use a small set of identifiable details that belong to the story and location. Reuse the floor plan and primary landmarks. Change the relevant light, weather, props or set dressing between scenes. Track where each object was last seen. Maintain window positions, character scale, and travel directions between views.

## 8. Dialogue and Qwen3-TTS voice direction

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

Open the [local caption and voice demo](examples/caption_and_voice/index.html) and press Play to see the effect with the Qwen audition. The demo uses 1080×1920 design coordinates and includes a reusable window.render(seconds) function. Headless Chrome verification checked the local font and WAV, first-frame opacity, phrase gaps, timed emphasis, and safe bounds. The YouTube examples demonstrate word highlighting, phrase timing, and animated emphasis. Big Brother uses the stable phrase layout and a small emphasis from those techniques. Long-form dialogue defaults to restrained subtitles. The Shorts preset adds a brief phrase entrance and optional keyword emphasis. [Premiere word-by-word caption reference](https://www.youtube.com/watch?v=SKtlEbfZPMc) · [After Effects word-highlight reference](https://www.youtube.com/watch?v=GR7KmgVWXZw)

| Rule | Long-form 1920×1080 | Short 1080×1920 |
| --- | --- | --- |
| Deliver | Clean picture and timed SRT by default. Provide a burned-caption version on request. | Captioned MP4, clean MP4 and timed SRT. |
| Font and contrast | Nunito bold/extra-bold, start 52 px at native resolution. Warm white #FFF8EC with #241916 outline, normally 4–5 px. | Nunito ExtraBold, start 64 px at native resolution. Same colors, 5–7 px dark stroke. |
| Type placement | Center in the lower safe area, width ≤78% of frame. Baseline of the lower line near y=970. | Keep text inside x=90–900. Center around x=495. Text block stays within y=1250–1450, with the lower baseline near y=1415. |
| Structure | Up to 2 lines. Aim ≤38 characters per line. | Up to 2 lines. Aim ≤26 characters per line. Keep groups short and syntactically complete. |
| Timing | Start with the actual first audible word. Prefer 0.9–4.0 s per block and around 15–18 characters/sec. | Same readability target. Extend the edit or break a phrase at a natural boundary when necessary. |
| Movement | Static subtitle blocks or a two-frame opacity transition in a burned version. | Phrase appears all at once and settles once. Optional emphasis on one meaningful word, synced to its audible onset. |

- Use a licensed local font file and include the license. Embed it into the caption renderer or package it with the project. Fix the line breaks and reserved text width before rendering. Use sentence case, appropriate punctuation, and a compact 1.12× line height. Keep a baseline and line breaks fixed while the phrase is on screen. If a bright or patterned frame beats the outline, add a dark backing behind the whole block and keep adequate padding.
- **Exact Shorts animation.** At cue start place the block at its final x with y offset **+10 px**, scale **0.98**, opacity **0.80**. Over **6 frames at 60 fps** ease out to y offset 0, scale 1.00 and opacity 1.00. Hold the position. On the chosen stressed word, change its color to **#FFC400** at its actual spoken onset. If a scale accent is appropriate, use **1.04** for 4 frames and ease back to **1.00** over the next 4 frames around its fixed center. Reserve spacing at the 1.04 size. Keep the whole phrase readable. Replace the block on the next cue. Use a 4-frame fade at an isolated end only if it still reads.
- **Timing and placement.** Start visible text within 80 ms of the actual first word. Set a highlight within one delivery frame of the reviewed word timing when a highlight is used. Read each block aloud while it is displayed. Preserve names and clauses at line breaks. Frame the action to protect the caption region. If a layout must move, change at a clean shot boundary and recheck the block for hand, face and title overlap with platform UI visible.
- **Accessibility.** The SRT is complete and verbatim where practical. Include meaningful offscreen sounds or speaker IDs when the source would otherwise be unclear. Use accurate timing from the finished cut and no dependence on color to convey meaning. Keep the styled open-caption export and selectable SRT separate. Upload the SRT with timing to YouTube when authorized to publish. Avoid showing duplicate subtitle tracks over an already-captioned cut. [YouTube supported caption files](https://support.google.com/youtube/answer/2734698) · [YouTube caption upload instructions](https://support.google.com/youtube/answer/2734796) · [Ofcom accessibility guidelines](https://www.ofcom.org.uk/siteassets/resources/documents/tv-radio-and-on-demand/broadcast-codes/other-codes/ofcoms-guidelines-on-providing-tv-and-on-demand-access-services.pdf)
- **Local build.** Keep timed cues, split lines, word ranges and emphasis in one caption source linked to timeline.json. Generate the plain SRT and the styled overlay from it. Use Blender VSE, a browser overlay with the local font embedded, or ASS for the static/fade variant with FFmpeg/libass. Review the style in the actual MP4. An animated web preview alone does not establish final caption behavior.
- **Titles and end cards.** Use the owner's requested title and timing. Keep a clear separation from captions. Use a controlled opacity or small position change only if the title helps orient the viewer. Keep intentional quiet moments free of decorative text, stickers and repeated punch-in captions.

## 11. Quality checks, render, and delivery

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

- Final clean MP4 and the styled-caption cut where required, plus final SRT. Deliver separate reframed aspect versions only when requested.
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
- **Quiet register.** Use the sheet's neutral, serious, sad and thinking expressions as the base. Keep laugh and surprise for real release. Let hands, breath, eyelids and holds carry feeling. No narrator and no spoken theme statement.
- **Fail gates.** Any real identifier on screen, a legible invented letter, a mocked lead, or an ending that claims a cure fails the episode regardless of other scores.

## 13. Story cast and ageing

- **Cast sheets.** Every speaking story character needs an approved sheet before the animatic: five views, key expressions, outfit variants, palette, and height relative to the others (for example, head to shoulder). Use the same line weights and palette rules as Big Brother. Character sheets are protected; ask the owner before adding or changing one.
- **Canon traits.** If a story needs a character whose traits contradict Big Brother's canon notes on the master sheet, make that person a separate character with their own sheet. Do not dress Big Brother as them.
- **Ageing.** Define the age stages in the story. Each stage gets an approved variant: grey amount in hair and beard as an overlay on the same masses, posture, and clothing tone. Change stage only at a marked time passage. Glasses frame, hair silhouette, watch side and body proportions stay constant. Record the stage per shot in timeline.json.
- **Wardrobe and props.** Track a per-shot table of wardrobe, hand-held props, and where each prop was last seen.

## 14. Phone, paper and screen props

- **Phone.** One authoritative transform, with face-up/face-down state recorded for every shot. Silent phones vibrate on the table; use a short wooden buzz, not a musical ringtone. Place the buzz on the frame the phone visibly moves, within ±1 delivery frame.
- **Screen text.** Draw it as a separate layer: white on dark translucent grey, sender bold, message regular. In an insert, the phone occupies at least 45% of frame height and its text stays readable at phone size. Use no brand UI, logos, carrier names, profile photos or emoji. Keep reflections off the text. Store screen text IDs in timeline.json.
- **Paper, maps and letters.** Record the orientation (degrees rotated) and fold state per shot. A map turn needs the approved hand pose at the grip and a clear before/after, so the audience reads the change with the sound off. Place paper sounds on contact frames.
- **Hands.** Draw the hand poses a shot needs, from the correct side, with the watch on the anatomical left. Keep anchor drift within 2 px at 1080-line review size, as in Section 6.