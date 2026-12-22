# Big Brother • Production prompt

**@bigBrother079 · Approved 22 December 2026 · Dad’s Number, illustrated study 981**

## Paste this with a story

> Produce the supplied Big Brother story in the approved illustrated style of Dad’s Number study 981. Read AGENTS.md, docs/canon/README.md and big_brother/STYLE_SHEET.md, then follow all six phases in big_brother/MASTER_PROMPT.md. Inspect study 981’s actual cast, shot and gesture boards before drawing. Keep the story’s cast, language, action, dialogue and ending. Build around the locked voices. Paint original scenes, hold strong poses and draw the changes that matter. Check every gesture and every return to the same character or room. Derive the animated title from this story. Check the machine first, install missing compatible free local tools and verify them before production. Deliver clean and word-highlighted UHD and HD, subtitles, audio stems, cover, sources and measured QA. Finish the requested scope without pausing for routine choices. Protect the originals and keep the work private.
>
> Story or path — [insert here]
>
> Optional direction — [specific changes, scope or delivery]

## Start here on any agent

Work from the repository containing `AGENTS.md`. Respect explicit owner directions, the studio’s protected-file procedure and the channel sheet. Read the Director Bible and Workspace Guide after the sheet, then [the illustrated film guide](BigBrother-Film-Style.md), [channel settings](channel.json) and [Big Brother Shots](../skills/big-brother-shots/SKILL.md). Section 8 of the sheet is the voice profile. These six phases implement the studio process for this channel. The generic vertical Shorts recipe does not apply to a landscape film.

Use the current brief to decide scope. For a question, plan, still or short test, produce only that. For a complete film, continue through delivery. During revisions preserve approved work and recheck neighboring cuts. Never upload material, publish or spend generation credits without the owner’s authorization.

### First step for video production · Set up this machine

Before production, detect the operating system, architecture, GPU, memory and free storage. Check installed tools and model caches first. Install missing compatible free local dependencies for macOS, Windows or Linux, then verify them with a small test. Use Metal/MLX on supported Apple Silicon, a compatible local GPU backend on Windows or Linux, or a CPU fallback where supported. Respect permissions and licenses. Never silently use a paid or cloud service. If blocked, explain the exact gap and continue independent work.

Follow section 3 of the channel sheet. For a documentation or planning request, skip installations. For a film, handle routine setup yourself. Read the current machine’s setup before using any command from the Mac example. Never assume a drive name, shell, GPU vendor or virtual environment path.

Run the reference check from the repository root. On Windows use `py -3` or the local environment’s Python executable in place of `python3`.

```sh
python3 skills/big-brother-shots/scripts/check_reference.py
```

Open [four views of Ethan](stories/981_22-dec-26_dads_number_illustrated/qa/plates.jpg), [the shot board](stories/981_22-dec-26_dads_number_illustrated/qa/frames.jpg) and [the contact insert](stories/981_22-dec-26_dads_number_illustrated/qa/tap.jpg). Inspect [the local film](../output_video/big_brother/981_22-dec-26_dads_number_illustrated/review.html) if installed. Film files, voice media and model caches may be absent on another computer. If a reference is missing, identify it, use the remaining evidence and continue independent work. Label any unverified match. A text-only model can prepare the shot plan and exact production handoff. Only report work the available tools actually performed.

### 1 · Preserve the story and voice

Create `big_brother/stories/<lowest existing index minus one>_<dd-mmm-yy>_<slug>/`. Resume the same folder for interrupted work. Save the untouched story and a plan mapping each required event to a shot. Identify the decision, the detail that reveals it, and what the viewer should understand before the next line. Do not import Ethan, the host, the phone, a moral or a narrator into a story that does not call for them.

Use supplied performances first. For narrated English drama follow the synthetic reference and exact transcript in section 8. Audition connected thoughts, choose final takes and align actual words. Preserve pauses. Keep character speech distinct from narration. Write a timed animatic with room tone, dialogue, intended quiet and guide captions. Derive runtime from performance. Study 981’s 30 seconds are an example.

### 2 · Plan the drawings and camera

Write `plan.md`, `timeline.json`, `plates.json` and numeric camera keys or their equivalent. Use zero-based [in_frame,out_frame) on one clock. A 30 fps frame spans 1,600 audio samples at 48 kHz. No gaps, overlaps or accumulated rounding. Record this for every shot.

```text
Shot / event / frame range / attention at entry and change at exit
Cast reference / age / outfit / facing / gaze / hand in use
Set view / landmarks / light sources / shadow and reflected light
Plate and crop / reference images / seed / camera pivot and start–end scale
Held pose / separate moving parts / first touch / pressure / release / final pose
Prop owner and transform / foreground overlap / screen contents
Take IDs / word times / room tone / contact cues / music in or out / title
Previous exit matched / next entry / stills / defect / repair / retest
```

### 3 · Establish identity, then build

Compare an establishing view, profile, three-quarter close-up and the hardest contact against the correct cast and set references. Keep accepted drawings, palette, lighting, landmarks, voice references and prop dimensions available throughout production. Pass actual images to a reference-capable local tool. Record chosen results. Reuse the same plate for a return to a viewpoint. Change only the necessary layers. Draw a new view when the visible anatomy changes.

Study 981 is read-only. In a fresh story reuse the renderer design, overlay functions and QA methods from [the source project](stories/981_22-dec-26_dads_number_illustrated/REBUILD.md). Adapt the code **before running it**. Replace cast, assets, take IDs, script, alignment, shots, camera keys, waveform, title, cover, output names, test frames, review links and coordinates. Generalize the sample’s 900-frame clock, seconds-only subtitle formatter, fixed contact crops and 12-shot boards for the actual duration and shot count. Keep the sample’s scripts pointed away from the original delivery directory. Do not run its build in place.

### 4 · Inspect stills and the hardest movement

Render the first, middle and last frame of every shot plus all contacts. Make a side-by-side board across locations and time jumps. In an adapted Canvas project use `node qa/review.mjs` and `node qa/plate.mjs <plate IDs>`. Inspect the actual pictures. Test 8–12 seconds around the hardest passage, or the whole brief when shorter. Play at speed and step through approach, touch and release at native size. Follow the section 11 anatomy rule. Fix the drawing, timing, occlusion or camera and review again. A stable insert is preferable when it tells the whole action more clearly. Continue the full story once the test works.

### 5 · Finish picture, captions and sound

Default to native 3840×2160 composition, 30 fps progressive Rec.709 SDR. Evaluate the camera, animation and type at each delivery frame. Keep intentional holds. Record the native art dimensions separately. Render clean and highlighted versions on the same timeline. Derive 1920×1080 copies. Use the section 10 phrase layout, active word and title treatment. For a requested vertical film follow the separate vertical settings.

Mix narration, dialogue, recorded Foley, music and ambience on aligned stems. Clear the score around important speech. Place hard sounds within one frame. Measure the encoded audio. Fix clipping, speech masking, missed contact and unresolved major Earshot issues before finalizing.

### 6 · Verify the actual delivery

Use `output_video/big_brother/<story-folder>/`. Check section 11 of the sheet. From the repository root the studio checker accepts the **UHD** master.

```sh
python3 skills/tools/check_master.py big_brother long_form "$UHD_MASTER"
```

Set UHD_MASTER to the actual file path first. On Windows use the same script with the local Python executable and supply the quoted MP4 path directly. Preserve the checker’s report before checking another master in the same directory. Separately verify the HD copies at 1920×1080. Fully decode all four files, compare audio, count frames, check captions against the transcript and verify the start and ending. Include the story-specific gesture and continuity evidence. Record measured numbers, exact paths, rights, and checks still requiring human review. An automated score cannot establish identity or acting quality.

Keep `progress.md` current after each sequence. Save the last accepted frame, remaining events, cast and set reference paths, model revision, voice take IDs, prop ownership, outstanding defects and next action. On resume read this record against the actual latest render before changing a shot.
