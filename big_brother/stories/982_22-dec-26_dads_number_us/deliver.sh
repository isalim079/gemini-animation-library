set -eu
D="../../../output_video/big_brother/982_22-dec-26_dads_number_us"
mux(){
ffmpeg -loglevel error -xerror -y -i "out/$1.mp4" -i out/final.m4a -map 0:v -map 1:a -c copy -movflags +faststart -metadata title="Dad’s Number" -metadata:s:a:0 language=eng "$D/Dads_Number_$2.mp4"
}
if [ "${1:-}" != "clean" ]; then
ffmpeg -hide_banner -loglevel error -y -i "$D/Mix.wav" -ar 48000 -ac 2 -c:a aac -b:a 320k out/final.m4a
mux open 1080p_open
ffmpeg -hide_banner -i "$D/Dads_Number_1080p_open.mp4" -vn -af ebur128=peak=true -f null - 2>out/levels.log
tail -13 out/levels.log
if [ "${1:-}" = "open" ];then exit;fi
fi
mux uhd 4K
ffmpeg -loglevel error -xerror -y -i out/uhd.mp4 -i out/final.m4a -map 0:v -map 1:a -c:a copy -vf "scale=1920:1080:flags=lanczos" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -crf 15 -preset veryfast -movflags +faststart -metadata title="Dad’s Number" -metadata:s:a:0 language=eng "$D/Dads_Number_1080p.mp4"
