# Dad’s Number production files

The source for this cut is the Node 24 Canvas project in this folder. It uses FFmpeg 9 with libx264, system Arial and Georgia, and the local Python environments used by the studio. Run commands from this directory. The existing timeline and recordings are sufficient. Keep out/*.json and out/*.wav with the editable project. The WAV files there are the paced takes. Voice regeneration is optional and depends on the local Qwen models, the synthetic reference from story 983 and the ASR cache.

```sh
npm ci
PY=../../../skills/lemo-opuscar/.venv/bin/python
AUDIO=../../../skills/earshot/.venv/bin/python
"$PY" edit.py
node qa/stills.mjs
node render.mjs test
node render.mjs uhd
node render.mjs open
"$AUDIO" mix.py
bash deliver.sh
node overlay.mjs
node cover.mjs
"$PY" qa/check.py
"$AUDIO" qa/sound.py
"$PY" package_film.py
```

Use the commands in order. The last picture pass needs the finished clean UHD file and the encoded audio. Keep the room, Foley, dialogue, narration and music stems at unity gain. They sum to the master. Timing uses 1,600 samples per picture frame. Shot out points are exclusive. Rebuild recordings only when changing the performances. sources.py copies the recorded sound library from the studio archive. The files are already collected under assets/.

The opening study and full film are separate projects. Do not rerun historical source patches. The approved cast sheets stay in cast/. The working storyboard and exported film samples are in qa/. See timeline.json for the phonemes, word timings, shot boundaries and events.
