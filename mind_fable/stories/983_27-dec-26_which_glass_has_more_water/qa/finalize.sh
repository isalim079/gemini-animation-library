#!/bin/zsh
# Normalize mix to -14.0 LUFS / <= -1.2 dBTP, mux with out/picture.mp4, export deliverables to
# output_video/mind_fable/983_27-dec-26_which_glass_has_more_water/ and symlink back.
set -e
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/.."
SLUG=983_27-dec-26_which_glass_has_more_water
NAME=Which_Glass_Has_More_Water
OUT=../../../output_video/mind_fable/${SLUG}
mkdir -p out "${OUT}"

STATS=$(ffmpeg -hide_banner -y -i audio/mix_raw.wav -af "loudnorm=I=-14.0:TP=-1.5:LRA=6:print_format=json" -f null - 2>&1)
MEASURED=$(echo "${STATS}" | awk '/^{/,/^}/')
MI=$(echo "${MEASURED}" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_i'])")
MTP=$(echo "${MEASURED}" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_tp'])")
MLRA=$(echo "${MEASURED}" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_lra'])")
MTH=$(echo "${MEASURED}" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['input_thresh'])")
OFF=$(echo "${MEASURED}" | /usr/bin/python3 -c "import sys,json; d=json.load(sys.stdin); print(d['target_offset'])")

ffmpeg -hide_banner -y -i audio/mix_raw.wav -af "loudnorm=I=-14.0:TP=-1.5:LRA=6:measured_I=${MI}:measured_TP=${MTP}:measured_LRA=${MLRA}:measured_thresh=${MTH}:offset=${OFF}:linear=true" -ar 48000 -c:a pcm_s24le out/mix_master.wav

ffmpeg -hide_banner -y -i out/picture.mp4 -i out/mix_master.wav \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_short.mp4

cp out/final_short.mp4 "${OUT}/${NAME}.mp4"
cp out/${NAME}.srt "${OUT}/${NAME}.srt"
cp qa/Cover.jpg "${OUT}/Cover.jpg"
cp audio/cues_placed.json "${OUT}/cues_report.json"
cp CREDITS.md publish_guide.md "${OUT}/"

ln -sf "../../../output_video/mind_fable/${SLUG}/${NAME}.mp4" "${NAME}.mp4"
ln -sf "../../../output_video/mind_fable/${SLUG}/Cover.jpg" Cover.jpg

ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,pix_fmt,sample_rate,channels -show_entries format=duration,size -of default=noprint_wrappers=1 "${OUT}/${NAME}.mp4"
ffmpeg -v error -i "${OUT}/${NAME}.mp4" -f null -
echo "DECODE_OK: ${NAME}.mp4"
ffmpeg -hide_banner -i "${OUT}/${NAME}.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):"
ls -la "${OUT}"
