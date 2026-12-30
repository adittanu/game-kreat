#!/bin/bash
# Jadikan satu trailer: susun, render dengan HyperFrames, lalu ratakan kerasnya ke -15 LUFS.
# bash trailer/jadi.sh <game>      hasilnya trailer/hasil/<game>.mp4
# HYPERFRAMES: letak perintah hyperframes kalau tidak dipasang di trailer/node_modules.
set -e; cd "$(dirname "$0")"; export HYPERFRAMES_TELEMETRY_DISABLED=1 DO_NOT_TRACK=1; H=${HYPERFRAMES:-$PWD/node_modules/.bin/hyperframes}; g=$1; t=$(mktemp -d); mkdir -p hasil
node susun.mjs "$g"; (cd "$g" && nice -n 3 "$H" render -o "$t/mentah.mp4" -f 30 -q delivery) > "$t/log" 2>&1 || { tail -20 "$t/log"; exit 1; }
ukur() { ffmpeg -hide_banner -i "$1" -vn -af ebur128=peak=true -f null - 2>&1 | tail -14 | awk '/I:/{i=$2} /Peak:/{p=$2} END{print i, p}'; }
read -r i p <<< "$(ukur "$t/mentah.mp4")"; naik=$(awk -v i="$i" 'BEGIN{printf "%.2f", -15 - i}')
# Beberapa putaran, karena pembatas puncaknya ikut menurunkan sedikit. Kalau puncaknya masih di atas -1 dBTP, pembatasnya diturunkan.
batas=0.80; for k in 1 2 3; do ffmpeg -v error -y -i "$t/mentah.mp4" -c:v copy -af "volume=${naik}dB,alimiter=limit=${batas}:attack=3:release=60:level=false" -c:a aac -b:a 256k -ar 48000 -movflags +faststart "$t/jadi.mp4"; read -r j q <<< "$(ukur "$t/jadi.mp4")"; naik=$(awk -v n="$naik" -v j="$j" 'BEGIN{printf "%.2f", n - 15 - j}'); batas=$(awk -v b="$batas" -v q="$q" 'BEGIN{printf "%.3f", (q > -1.1) ? b * 10 ^ ((-1.3 - q) / 20) : b}'); done
mv "$t/jadi.mp4" "hasil/$g.mp4"; rm -r "$t"; echo "$g: dari $i LUFS menjadi $j LUFS, puncak $q dBTP"
