#!/bin/bash
# Lembar contoh satu atau beberapa klip: lembar.sh <keluaran.jpg> <bingkai per detik> <klip...>
o=$1; f=$2; shift 2; d=$(mktemp -d); i=0
for k in "$@"; do ffmpeg -v error -y -i "$k" -vf "fps=$f,scale=216:-1,drawtext=text='$(basename "$k" .mp4) %{pts\:flt}':fontsize=15:fontcolor=yellow:box=1:boxcolor=black@0.6:x=3:y=3" $d/$(printf %03d $i)_%03d.jpg; i=$((i+1)); done
montage $d/*.jpg -tile 9x -geometry +3+3 -background '#222' "$o"; rm -r $d
