#!/bin/zsh
# Mux mastered 48kHz audio with 1:1 2048x2048 30fps Rec.709 captioned & clean picture,
# export deliverables to output_video/big_brother/986_22-dec-26_dads_number/ and symlink back.
set -e
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/.."
SLUG=986_22-dec-26_dads_number
NAME=Dads_Number
OUT=../../../output_video/big_brother/${SLUG}
mkdir -p out "${OUT}"

ffmpeg -hide_banner -y -i out/picture.mp4 -i audio/master.wav \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_film.mp4

if [ -f out/picture_clean.mp4 ]; then
  ffmpeg -hide_banner -y -i out/picture_clean.mp4 -i audio/master.wav \
    -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_clean.mp4
  cp out/final_clean.mp4 "${OUT}/${NAME}_Clean.mp4"
fi

cp out/final_film.mp4 "${OUT}/${NAME}.mp4"
cp out/${NAME}.srt "${OUT}/${NAME}.srt"
cp qa/Cover_Square.jpg "${OUT}/Cover_Square.jpg"
cp audio/cues_placed.json "${OUT}/cues_report.json"
cp PRODUCTION_BIBLE.md CREDITS.md publish_guide.md "${OUT}/"

ln -sf "../../../output_video/big_brother/${SLUG}/${NAME}.mp4" "${NAME}.mp4"
ln -sf "../../../output_video/big_brother/${SLUG}/Cover_Square.jpg" Cover_Square.jpg

ffmpeg -hide_banner -i "${OUT}/${NAME}.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la "${OUT}"
