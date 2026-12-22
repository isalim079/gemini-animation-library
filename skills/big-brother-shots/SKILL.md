---
name: big-brother-shots
description: Plan narration-led original illustrations, selective 2D acting and continuity tests for Big Brother. Inspect hands, facial profiles, prop contact and title timing in a local constant-frame-rate film. Use for shot planning, offline FLUX.2 Klein illustration on Apple Silicon and visual review. Publishing is outside this skill.
---

# Big Brother illustrated production and shot review

Start at the studio root. Read AGENTS.md and the canon in its required order, then big_brother/MASTER_PROMPT.md. Follow big_brother/STYLE_SHEET.md and BigBrother-Film-Style.md. The approved visual example is the illustrated Dad’s Number study 981. Open the three boards in big_brother/channel.json under reference.boards, relative to its study folder. Use the current story for cast, words and action. Respect the user's chosen medium and approved cast. This skill can be used on one short passage. It does not grant permission to change protected artwork or publish a film.

## First production step

Follow section 3 of big_brother/STYLE_SHEET.md to inspect the machine, install only the missing free local tools and test the selected backend. The commands below show the Apple Silicon studio setup. Use the direct skill path under skills/ when the .agents symlink is unavailable. On Windows the portable reference check runs with `py -3 skills/big-brother-shots/scripts/check_reference.py`. Keep `--runtime` for the studio Mac. On other platforms validate the selected local stack with an actual short encode, voice and image test.

## Verify the reference locally

From the studio root run the read-only check. Append `--runtime` on the production Mac for the studio interpreters, media commands and cached model files.

```sh
python3 skills/big-brother-shots/scripts/check_reference.py
```

The script reads the approved file hashes in scripts/study981.json and compares the channel configuration with the recorded measurements. It also checks any available study MP4s. A notice about missing git-ignored exports is expected on a fresh clone. Inspect the boards there. The private study archive includes selected audio for rebuilding the sample. The public checkout supplies the drawings, timeline and production code. Use the new story’s authorized takes and recordings for its own build. A mismatch identifies a changed input to investigate. Never silence it by refreshing the inventory automatically. File checks cannot evaluate artistic continuity or replace a listening review.

## Choose what moves

Mark the words that change what the audience knows. For each beat write the starting image, new information, final pose, sound cue and the frame on which anything must touch. Use the recorded performance to set the length. Consider these options when the brief allows illustrated storytelling.

- Hold a well-composed drawing for a thought. Put the change in an eyeline, practical light, passing environment or cut to a new viewpoint. Give the viewer enough time to read the expression.
- Use an insert for a physical choice. Keep the background, palm, fingertips, object, contact shadow and editable type as distinct layers wherever occlusion changes.
- Draw new poses for a consequential turn, grasp, hesitation or release. Preserve limb lengths, palm volume and the connection from sleeve through wrist. A closer camera makes a faulty gesture more visible. Use a stable reaction and a separate detail of the object if that conveys the same story.
- Test a title on the actual score. Design the reveal around a specific story detail. Reserve a quiet, fully readable hold and inspect the entry and exit on a small display.

For example, a saved message might need just a carefully composed room, the thumb stopping over a control, the sound of the recording and a close reaction. A long full-body transition warrants its own test if the story requires it.

## Keep the cast consistent

Compare each new drawing directly with the approved original views. Track eye spacing, nose bridge and tip, jaw, hair silhouette, clothing seams, handedness, prop scale and key-light direction. Reuse the same room drawing and layout across scenes with the same viewpoint. Preserve the approved source files. Keep episode-specific drawings in the episode folder.

For a local image model, record model revision, reference files, crop, dimensions, prompt, seed and chosen result. Start with the same approved character and set references for each shot. A seed alone cannot lock identity. Check a front view, profile and contact pose side by side before generating a full sequence. Reject altered fingers, different facial structure or mismatched eyelines. Composite exact phone text and captions separately. Keep local voice generation and image inference sequential on memory-limited machines.

## Render local illustrations on Apple Silicon

Use the studio environment at skills/big-brother-shots/.venv and the pinned 4-bit FLUX.2 Klein 4B snapshot. Run scripts/fetch_model.py only for initial setup when the model is missing and a download is authorized. Use scripts/illustrate.py from the repository root. It takes the path to plates.json and one or more shot IDs. It uses the local GPU with Hugging Face offline mode and never overwrites existing images. Consult the Dad’s Number study in big_brother/stories/981_22-dec-26_dads_number_illustrated for a working manifest.

Run the following from the repository root after defining STORY as the path to the new story and SHOT as a new manifest key. Use the existing environment when available. On a fresh Apple Silicon Mac create a Python 3.12 virtual environment under skills/big-brother-shots/.venv and install mflux==0.25.0 there. Fetch the pinned weights once with scripts/fetch_model.py when authorized. The generation command works offline.

```sh
skills/big-brother-shots/.venv/bin/python skills/big-brother-shots/scripts/illustrate.py "$STORY/plates.json" "$SHOT"
```

In the story folder create assets/ and qa/. In the manifest set revision to the installed snapshot, style to the shared visual direction, and shots to a map of keys to objects containing text and seed. Optional refs lists PNG basenames in assets/ without extensions. Optional size gives [width,height] in multiples of 16. Queue the source drawing before dependent angles. Give rejected attempts separate names. Review each result against the approved design even when the model accepts a reference. Keep the generated metadata JSON under qa/. Report native illustration dimensions separately from film export dimensions.

## Check a rendered gesture offline

Use FFmpeg, ffprobe and Python with Pillow. From the repository root, substitute the actual export, a fresh review folder, frame range and crop in pixels.

```sh
skills/lemo-opuscar/.venv/bin/python skills/big-brother-shots/scripts/review.py FILM.mp4 STORY/qa/reach --frames 120 180 --crop 540 220 800 660
```

Frame numbers are zero-based and the end is exclusive. Crop order is left, top, width, height in the input resolution. Omit the crop for full frames. Use a short interval to bound disk use. The script extracts every frame as a native-size JPEG, a sample sheet, a range manifest and an offline HTML viewer. Open index.html and step with the arrow keys. The play button is a preview. Check real-time motion and sound in the export.

Inspect the whole gesture at native scale. Watch the negative space between chin and shoulder, the elbow arc, wrist connection, joint lengths and fingers as they wrap and release. Check the source drawing on both sides of any cut. A held drawing can be correct. A frame-difference score cannot confirm anatomy. Record the exact frame, observed fault, proposed drawing or edit, and the result of checking the same span again. Distinguish a review from a repair.
