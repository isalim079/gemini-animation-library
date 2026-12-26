#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

STORY="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$STORY/../../.." && pwd)"
SLUG="$(basename "$STORY")"
DEST="$ROOT/output_video/mind_fable/$SLUG"
NAME="Can_You_Spot_All_15_Changes"
mkdir -p "$DEST" "$STORY/out"
cd "$STORY"

echo "=== 1. Rendering 1080x1920 @ 30fps Video (9,000 frames) ==="
node render.mjs

echo "=== 2. Rendering Cover.jpg ==="
node cover.mjs

echo "=== 3. Muxing Final Master with Mix.wav (48kHz AAC Stereo) ==="
ffmpeg -hide_banner -loglevel error -y \
  -i out/picture.mp4 -i "$DEST/Mix.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy \
  -af "alimiter=limit=-2.0dB:level=false:attack=2:release=40" \
  -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart -shortest "$DEST/${NAME}.mp4"

cp CREDITS.md publish_guide.md "$DEST/"
cp "out/${NAME}.srt" "$DEST/${NAME}.srt"
ln -sf "../../../output_video/mind_fable/${SLUG}/${NAME}.mp4" "${NAME}.mp4"
ln -sf "../../../output_video/mind_fable/${SLUG}/Cover.jpg" Cover.jpg

echo "=== 4. Full Verification (ffprobe, decode, ebur128) ==="
ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,pix_fmt,color_space,sample_rate,channels -show_entries format=duration,size -of default=noprint_wrappers=1 "$DEST/${NAME}.mp4"
ffmpeg -v error -i "$DEST/${NAME}.mp4" -f null -
echo "DECODE_OK: ${NAME}.mp4"
ffmpeg -hide_banner -i "$DEST/${NAME}.mp4" -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I|LRA|Peak):"
