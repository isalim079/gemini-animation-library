#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"

STORY="$(cd "$(dirname "$0")" && pwd)"
ROOT="$(cd "$STORY/../../.." && pwd)"
DEST="$ROOT/output_video/big_brother/$(basename "$STORY")"
mkdir -p "$DEST"

cd "$STORY"

echo "=== 1. Rendering 1080x1920 @ 30fps Captioned Video ==="
node render.mjs captioned

echo "=== 2. Rendering 1080x1920 @ 30fps Clean Video ==="
node render.mjs clean

echo "=== 3. Rendering Vertical Cover (1080x1920) ==="
node cover.mjs

echo "=== 4. Muxing Final Masters with Mix.wav (48kHz AAC Stereo) ==="
ffmpeg -hide_banner -loglevel error -y \
  -i out/captioned.mp4 -i "$DEST/Mix.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy -af "alimiter=limit=-2.5dB:level=false:attack=2:release=40" -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart -shortest "$DEST/He_Saved_the_Seat_Nobody_Wanted.mp4"

ffmpeg -hide_banner -loglevel error -y \
  -i out/clean.mp4 -i "$DEST/Mix.wav" \
  -map 0:v:0 -map 1:a:0 -c:v copy -af "alimiter=limit=-2.5dB:level=false:attack=2:release=40" -c:a aac -b:a 256k -ar 48000 -ac 2 \
  -movflags +faststart -shortest "$DEST/He_Saved_the_Seat_Nobody_Wanted_Clean.mp4"

cp CREDITS.md publish_guide.md "$DEST/"
cp captions/en-US.srt captions/en-US.vtt "$DEST/"

echo "=== 5. Full Verification (ffprobe, decode, ebur128) ==="
for f in "$DEST/He_Saved_the_Seat_Nobody_Wanted.mp4" "$DEST/He_Saved_the_Seat_Nobody_Wanted_Clean.mp4"; do
  echo "--- CHECK: $(basename "$f") ---"
  ffprobe -v error -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,avg_frame_rate,nb_frames,pix_fmt,color_space,color_primaries,color_transfer,sample_rate,channels -show_entries format=duration,size -of default=noprint_wrappers=1 "$f"
  ffmpeg -v error -i "$f" -f null -
  echo "DECODE_OK: $(basename "$f")"
  ffmpeg -hide_banner -i "$f" -af ebur128=peak=true -f null - 2>&1 | tail -n 12
done
