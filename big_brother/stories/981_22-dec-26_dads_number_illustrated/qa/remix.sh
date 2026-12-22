#!/bin/bash
set -eu
D="../../../output_video/big_brother/$(basename "$PWD")"
cp timeline.json out/last-picture.json
../../../skills/earshot/.venv/bin/python cut.py
../../../skills/lemo-opuscar/.venv/bin/python - <<'PY'
import json
current,prev=[json.load(open(i)) for i in ('timeline.json','out/last-picture.json')]
for k in ('shots','fps','frames','wave','voices','captions'):
 assert current[k]==prev[k],k
PY
ffmpeg -v error -y -i "$D/Mix.wav" -ar 48000 -c:a aac -b:a 320k out/a.m4a
for name in "$D"/Dads_Number_Study_*.mp4; do
  ffmpeg -v error -y -i "$name" -i out/a.m4a -map 0:v -map 1:a -c copy -metadata:s:a:0 language=eng -movflags +faststart out/remix.mp4
  mv out/remix.mp4 "$name"
done
