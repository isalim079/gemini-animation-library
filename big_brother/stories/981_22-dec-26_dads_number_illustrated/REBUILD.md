# Rebuilding the study on the studio Mac

Keep the folder structure from the archive. Restore to a separate working directory for experiments. All seven PNG illustrations and the selected voice takes are included. A rebuild from these assets needs no image model, speech model, API key or generation credits.

Use Node 24, FFmpeg and ffprobe 9, the Mac system fonts Baskerville and Avenir Next, and the studio Python environments. The audio build needs NumPy, SciPy, SoundFile and pyloudnorm. The media checks need Pillow, NumPy and SoundFile. The separate Earshot verdict uses the local Earshot environment and cached models.

Run these commands from the story directory in the studio workspace. Use npm ci only for an initial package install where node_modules is missing. The installed version of @napi-rs/canvas is 0.1.80.

```sh
mkdir -p out qa captions
test -d node_modules/@napi-rs/canvas || npm ci
../../../skills/earshot/.venv/bin/python cut.py
node qa/plate.mjs bed profile near listen
node qa/review.mjs
node qa/tap.mjs
node render.mjs test
```

Inspect qa/frames.jpg, qa/plates.jpg and qa/tap.jpg before export. The silent test spans frames 421–720. After checking the poses, run the full build.

```sh
bash delivery.sh
../../../skills/earshot/.venv/bin/python qa/sound.py
bash qa/review.sh
node qa/browser.mjs
../../../skills/lemo-opuscar/.venv/bin/python qa/package.py
```

The browser test uses installed Google Chrome and the studio Playwright Core module. It checks both 1080p variants, time retention, playback rate, full playback and the two gesture viewers. The build replaces outputs for this study only.

## Editing

The shot order, word groups, sound levels and timing are in cut.py. Camera framing lives in lenses.json in plate coordinates. Screen content, gestures, eyes and type have separate modules. Dad’s photo is reused directly. The grip is left-handed in the accepted picture even though the original prompt requested the right. The other hand taps. Follow the picture in later edits. The test covers one room and a small gesture. It gives no evidence about walking, speaking on camera or complex handoffs.

For another shot, read the included big-brother-shots skill. On this Mac the pinned snapshot is cached in the studio model directory. The optional renderer uses Python 3.12, MFLUX 0.25.0 and Metal. For a fresh installation create a virtual environment under skills/big-brother-shots/.venv and install mflux==0.25.0. Run scripts/fetch_model.py with that environment once. From the studio root pass the story manifest and new shot key to scripts/illustrate.py. Existing PNGs are preserved. The reference called close_ref is a 640 × 360 reduction of near. Retain the approved assets for pixel-identical reuse. Model weights, Python environments, node_modules and system fonts are excluded from the archive.
