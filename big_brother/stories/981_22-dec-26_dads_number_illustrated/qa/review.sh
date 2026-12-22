#!/bin/bash
set -eu
D="../../../output_video/big_brother/$(basename "$PWD")"
V="$D/Dads_Number_Study_4K_open.mp4"
cp review.html "$D/"
cp qa/plates.jpg "$D/Consistency.jpg"
for key in contact blink; do
    if [ "$key" = contact ]; then set -- 539 581 1670 1420 1160 740
    else set -- 485 498 1560 810 910 414
    fi
    dir=$(mktemp -d out/inspect.XXXXXX)
    ../../../skills/lemo-opuscar/.venv/bin/python ../../../skills/big-brother-shots/scripts/review.py "$V" "$dir/$key" --frames "$1" "$2" --crop "$3" "$4" "$5" "$6"
    mkdir -p "$D/$key"
    cp "$dir/$key/"* "$D/$key/"
done
