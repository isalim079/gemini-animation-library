#!/bin/zsh
# Normalize mix to -16.0 LUFS / <= -1.5 dBTP, mux with out/picture.mp4, export deliverables to
# output_video/mind_fable/<slug>/ and symlink them back into the story folder.
set -e
cd "${0:A:h}/.."
SLUG=989_15-dec-26_revenge_bedtime_directors_cut
NAME=Why_You_Stay_Up_Late_When_Youre_Tired_Directors_Cut
OUT=../../../output_video/mind_fable/$SLUG
mkdir -p out "$OUT"

# Two-pass loudnorm to hit -16.0 LUFS cleanly with true peak ceiling <= -1.5 dBTP (after AAC encoding)
STATS=$(ffmpeg -hide_banner -y -i audio/mix_raw.wav -af "loudnorm=I=-16:TP=-2.2:LRA=14:print_format=json" -f null - 2>&1)
MEASURED=$(echo "$STATS" | awk '/^{/,/^}/')
MI=$(echo "$MEASURED" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_i'])")
MTP=$(echo "$MEASURED" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_tp'])")
MLRA=$(echo "$MEASURED" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_lra'])")
MTH=$(echo "$MEASURED" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_thresh'])")
OFF=$(echo "$MEASURED" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['target_offset'])")

ffmpeg -hide_banner -y -i audio/mix_raw.wav -af "loudnorm=I=-16:TP=-2.2:LRA=14:measured_I=${MI}:measured_TP=${MTP}:measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFF}:linear=true" -ar 48000 -c:a pcm_s24le out/mix_master.wav

# Mux picture + mastered audio into crisp 60fps MP4
ffmpeg -hide_banner -y -i out/picture.mp4 -i out/mix_master.wav \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_short.mp4

cp out/final_short.mp4 "$OUT/$NAME.mp4"
cp out/$NAME.srt "$OUT/$NAME.srt"
cp qa/Cover.jpg "$OUT/Cover.jpg"
cp qa/Cover.jpg "$OUT/dec15-thumbnail.jpg"
cp audio/cues_placed.json "$OUT/cues_report.json"
cp CREDITS.md publish_guide.md "$OUT/"

ln -sf "../../../output_video/mind_fable/$SLUG/$NAME.mp4" "$NAME.mp4"
ln -sf "../../../output_video/mind_fable/$SLUG/Cover.jpg" Cover.jpg

ffmpeg -hide_banner -i "$OUT/$NAME.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la "$OUT"
