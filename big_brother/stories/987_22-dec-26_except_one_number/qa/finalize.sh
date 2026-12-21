#!/bin/zsh
# Mux mastered 48kHz audio with captioned & clean 60fps Rec.709 picture, export deliverables to
# output_video/big_brother/987_22-dec-26_except_one_number/ and symlink back.
set -e
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
cd "${0:A:h}/.."
SLUG=987_22-dec-26_except_one_number
NAME=He_Deleted_Everything_Of_Dads_Except_One_Number
OUT=../../../output_video/big_brother/${SLUG}
mkdir -p out "${OUT}"

ffmpeg -hide_banner -y -i out/picture.mp4 -i audio/master.wav \
  -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_short.mp4

if [ -f out/picture_clean.mp4 ]; then
  ffmpeg -hide_banner -y -i out/picture_clean.mp4 -i audio/master.wav \
    -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/final_clean.mp4
  cp out/final_clean.mp4 "${OUT}/${NAME}_Clean.mp4"
fi

# Generate 1920x1080 horizontal cover crop/letterbox from vertical cover without text
ffmpeg -hide_banner -y -i qa/Cover_Vertical.jpg \
  -vf "scale=1920:-1,crop=1920:1080:0:280" -q:v 2 qa/Cover_Horizontal.jpg

cp out/final_short.mp4 "${OUT}/${NAME}.mp4"
cp out/${NAME}.srt "${OUT}/${NAME}.srt"
cp qa/Cover_Vertical.jpg "${OUT}/Cover_Vertical.jpg"
cp qa/Cover_Horizontal.jpg "${OUT}/Cover_Horizontal.jpg"
cp audio/cues_placed.json "${OUT}/cues_report.json"
cp CREDITS.md publish_guide.md "${OUT}/"

ln -sf "../../../output_video/big_brother/${SLUG}/${NAME}.mp4" "${NAME}.mp4"
ln -sf "../../../output_video/big_brother/${SLUG}/Cover_Vertical.jpg" Cover_Vertical.jpg

ffmpeg -hide_banner -i "${OUT}/${NAME}.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la "${OUT}"
