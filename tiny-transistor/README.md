# The Tiny Transistor

Silent 39-second vertical character short. `TREATMENT.md` records the directing choices. `timeline.json` is the shared picture/sound edit map. `CREDITS.md` identifies the character reference, generated media and production tools.

## Files

- `../dd-mmm-yy/The_Tiny_Transistor.mp4`: final master in a workspace-root date folder, for example `../19-nov-26/The_Tiny_Transistor.mp4`.
- `assets/`: original stills and motion clips downloaded from Flow.
- `requests/`: exact prompts, job receipts and credit caps; each motion request is a paid generation.
- `audio/score.wav`, `audio/foley.wav`, `audio/mix.wav`: original 48kHz stereo stems.
- `audio/audio_sync.json`: librosa onset and per-frame RMS data.
- `composition.json`: inspected artwork coordinates for the monitor push and nested pullback.
- `qa/`: contact sheets, frame strips, metadata and final verification.

## Rebuild the edit from existing assets

From the workspace root:

```sh
lemo-opuscar/.venv/bin/python tiny-transistor/tools/build_audio.py
lemo-opuscar/.venv/bin/python tiny-transistor/tools/finish.py
python3 tiny-transistor/tools/review.py
```

Audio analysis runs from this project folder to avoid importing the sibling librosa repository as an empty namespace:

```sh
../librosa/.venv/bin/python tools/analyze_audio.py
```

Exports use the local date. To render or verify an earlier date, set `VIDEO_EXPORT_DATE=2026-11-19` before running the command. Keep covers and other delivery assets beside the final video.

These commands only process existing assets and spend no generation credits. The `flow_client.py generate` commands create new media and must be accounted against the credit ledger, including any unresolved earlier jobs. The initial budget is 50; each of the four intended video jobs is capped at 12, with retries disabled.

The task-local Flow server uses port 8788, isolated runtime state and workspace outputs; the existing installed service remains on 8787. It uses the same browser, so only one service may drive the page at a time. `runtime/` is ignored because it contains a private local authentication token. The task-local server is stopped after production.
