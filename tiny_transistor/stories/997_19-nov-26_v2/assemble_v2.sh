#!/usr/bin/env bash
set -euo pipefail

# Run from /Volumes/Salim_EX/salim/2D_animation_test
ROOT="tiny_transistor_v2"
mkdir -p "$ROOT/assets" "$ROOT/out"

# 1. Build 48kHz stereo score + foley mix
lemo-opuscar/.venv/bin/python "$ROOT/build_audio_v2.py"

# 2. (After placing clip_A..clip_D MP4s from Flow into $ROOT/assets/)
#    Concatenate & scale to 1080x1920 24fps, append 1s black + LED end frame, and mux at -14 LUFS:
cat > "$ROOT/assets/concat.txt" << 'EOF'
file 'clip_A_fall_and_ouch.mp4'
file 'clip_B_orbit_and_phone.mp4'
file 'clip_C_reveal_and_realization.mp4'
file 'clip_D_victory_and_pullback.mp4'
EOF

ffmpeg -y -f concat -safe 0 -i "$ROOT/assets/concat.txt" \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=24,format=yuv420p" \
  -t 37.0 -an -c:v libx264 -crf 18 -preset medium "$ROOT/out/body_37s.mp4"

# Add 1.0s final black + blinking LED dot at 37.5s
ffmpeg -y -i "$ROOT/out/body_37s.mp4" \
  -f lavfi -i "color=c=black:s=1080x1920:r=24:d=1.0" \
  -filter_complex "[1:v]drawbox=x=532:y=952:w=16:h=16:color=0x00FFAA@1.0:t=fill:enable='between(t,0.45,0.85)'[led];[0:v][led]concat=n=2:v=1:a=0,format=yuv420p[v]" \
  -map "[v]" -c:v libx264 -crf 18 "$ROOT/out/video_38s.mp4"

# 3. Two-pass -14 LUFS master via lemo-opuscar mux.sh
sh lemo-opuscar/core/render/mux.sh "$ROOT/out/video_38s.mp4" "$ROOT/audio/mix.wav" "$ROOT/out/The_Tiny_Transistor_V2.mp4" 24

# 4. Verify loudness & stream specs
ffmpeg -i "$ROOT/out/The_Tiny_Transistor_V2.mp4" -af ebur128=peak=true -f null -
