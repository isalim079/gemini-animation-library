#!/bin/bash
set -eu
D="../../../output_video/big_brother/$(basename "$PWD")"
mkdir -p "$D" out qa
ffmpeg -v error -y -i "$D/Mix.wav" -ar 48000 -c:a aac -b:a 320k out/a.m4a
for suffix in _open ''; do
  node render.mjs "uhd$suffix"
  ffmpeg -loglevel error -y -xerror -i "out/uhd$suffix.mp4" -i out/a.m4a \
    -map 0:v -map 1:a -c copy \
    -metadata title="Dad's Number" -metadata:s:a:0 language=eng -movflags +faststart \
    "$D/Dads_Number_4K$suffix.mp4" \
    -map 0:v -map 1:a -vf scale=1920:1080:flags=lanczos -c:a copy \
    -c:v libx264 -crf 16 -preset veryfast \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -bsf:v h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1 \
    -metadata title="Dad's Number" -metadata:s:a:0 language=eng -movflags +faststart \
    "$D/Dads_Number_1080p$suffix.mp4"
done
node cover.mjs
../../../skills/lemo-opuscar/.venv/bin/python qa/check.py > out/check.log
cat out/check.log
