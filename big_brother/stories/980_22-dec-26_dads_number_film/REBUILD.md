# Rebuilding Dad's Number (980)

All illustrated PNG plates (`assets/*.png`), locked voice takes (`assets/audio/*.wav`, `voices.json`), and recorded SFX/ambience/music files are stored in this project folder. Rebuilding the video and audio masters from these assets requires no image model, speech model, or network access.

## Environment
- macOS arm64, Node 24.21.0, `@napi-rs/canvas` 0.1.80, FFmpeg / ffprobe 9.0.2
- System fonts: Baskerville, Avenir Next
- Python environments: `skills/earshot/.venv/bin/python` (audio & Earshot), `skills/lemo-opuscar/.venv/bin/python` (media QA), `skills/big-brother-shots/.venv/bin/python` (optional MFLUX 0.25.0 plate regeneration)

## Rebuild Commands
Run from `big_brother/stories/980_22-dec-26_dads_number_film/`:

```sh
../../../skills/earshot/.venv/bin/python cut.py
node qa/review.mjs
node render.mjs test
bash delivery.sh
../../../skills/earshot/.venv/bin/python qa/sound.py
../../../skills/lemo-opuscar/.venv/bin/python qa/package.py
```

## Notes
- Native illustration plates are `1024 × 576` PNGs generated offline via FLUX.2 Klein 4B (4-bit, 4 steps, revision `860e87183ceb29e39627c0612ebd66d8ea66e68c`).
- Delivery masters are composed deterministically at `3840 × 2160` (30 fps progressive Rec.709 SDR) with phone UI, hand acting, blinks, title, and word-highlighted captions drawn at export resolution.
