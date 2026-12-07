#!/bin/zsh
# Normalize mix to -14.0 LUFS / <= -1.5 dBTP, mux with out/picture.mp4, export deliverables to
# output_video/tiny_transistor/991_08-dec-26_t1_vs_capacitor/ and symlink back into story folder.
set -e
cd "${0:A:h}/.."
SLUG=991_08-dec-26_t1_vs_capacitor
OUT=../../../output_video/tiny_transistor/$SLUG
NAME=Tiny_Transistor_T1_vs_Capacitor

STATS=$(ffmpeg -hide_banner -i audio/mix_raw.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json" -f null - 2>&1 | sed -n '/^{/,/^}/p')
MI=$(echo "$STATS" | /usr/bin/python3 -c "import json,sys;d=json.load(sys.stdin);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")

ffmpeg -y -loglevel error -i out/picture.mp4 -i audio/mix_raw.wav -map 0:v -map 1:a -c:v copy \
  -af "loudnorm=I=-14:TP=-1.5:LRA=11:${MI}:linear=true,volume=-0.2dB" -c:a aac -b:a 256k -ar 48000 -shortest -movflags +faststart out/final_short.mp4

mkdir -p "$OUT"
cp out/final_short.mp4 "$OUT/$NAME.mp4"
cp audio/sfx_only.wav "$OUT/${NAME}_sfx.wav"
cp "out/${NAME}.srt" "$OUT/${NAME}.srt"
cp qa/Cover.jpg "$OUT/Cover.jpg"
cp audio/cues_placed.json "$OUT/cues_report.json"
cp CREDITS.md publish_guide.md "$OUT/"

ln -sf "../../../output_video/tiny_transistor/$SLUG/$NAME.mp4" "$NAME.mp4"
ln -sf "../../../output_video/tiny_transistor/$SLUG/Cover.jpg" Cover.jpg

ffmpeg -hide_banner -i "$OUT/$NAME.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la "$OUT"
