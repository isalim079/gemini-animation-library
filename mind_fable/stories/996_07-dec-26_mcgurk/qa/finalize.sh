#!/bin/zsh
# Export deliverables to output_video/mind_fable/<slug>/ and symlink them back into the story folder.
set -e
cd "${0:A:h}/.."
SLUG=996_07-dec-26_mcgurk
NAME=What_Sound_Did_You_Hear
OUT=../../../output_video/mind_fable/$SLUG
mkdir -p $OUT
cp out/final_short.mp4 $OUT/$NAME.mp4
cp out/$NAME.srt $OUT/$NAME.srt
cp qa/Cover.jpg $OUT/Cover.jpg
cp audio/cues_placed.json $OUT/cues_report.json
cp CREDITS.md publish_guide.md $OUT/
ln -sf ../../../output_video/mind_fable/$SLUG/$NAME.mp4 $NAME.mp4
ln -sf ../../../output_video/mind_fable/$SLUG/Cover.jpg Cover.jpg
ffmpeg -hide_banner -i $OUT/$NAME.mp4 -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|Peak):"
ls -la $OUT
