set -eu
f=output_video/big_brother/982_22-dec-26_dads_number_us/Dads_Number_1080p.mp4
dir=other_projects/big_brother_reference_review
inspect_range(){
 skills/lemo-opuscar/.venv/bin/python skills/big-brother-shots/scripts/review.py "$f" "$dir/$1" --frames "$2" "$3" --crop "$4" "$5" "$6" "$7"
}
inspect_range place 6654 6718 890 164 1030 916
inspect_range cancel 1970 2002 548 262 958 804
inspect_range profile 2974 3006 311 2 693 488
inspect_range hug 2050 2130 600 60 742 746
inspect_range title 2269 2466 110 286 1700 495
