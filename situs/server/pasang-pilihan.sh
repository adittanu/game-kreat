#!/usr/bin/env bash
# Memasang halaman depan dan game yang disebut saja: bash situs/server/pasang-pilihan.sh <folder hasil bangun.mjs> [folder game ...]
# Misalnya: node situs/tools/bangun.mjs /tmp/susunan && bash situs/server/pasang-pilihan.sh /tmp/susunan planet-warisan
# Rilis yang tayang disalin, lalu hanya halaman depan, gambarnya, dan game yang disebut yang diganti. Game lain tidak berubah.
# Rilis lama tetap ada untuk kembali. Kalau ada yang gagal di tengah jalan, situs tetap memakai rilis sebelumnya.
set -euo pipefail
susun=$(cd "${1:?Sebutkan folder hasil bangun.mjs}" && pwd); shift; tujuan=${TUJUAN:-/var/www/game}; versi=$(date -u +%Y%m%d-%H%M%S); rilis="$tujuan/rilis/$versi"
[ -s "$susun/index.html" ] && [ -d "$susun/gambar" ] || { echo "$susun bukan hasil bangun.mjs."; exit 1; }
for g in "$@"; do [ -s "$susun/$g/index.html" ] || { echo "Tidak ada $g di $susun."; exit 1; }; done
# Setiap panel di halaman depan harus punya gamenya: yang sudah tayang, atau yang ikut dipasang sekarang.
for g in $(grep -o 'class="buka" href="[a-z-]*/' "$susun/index.html" | sed 's/.*href="//;s|/$||' | sort -u); do [ -e "$tujuan/sekarang/$g/index.html" ] || [[ " $* " == *" $g "* ]] || { echo "$g ada di halaman depan tapi belum tayang dan tidak ikut dipasang."; exit 1; }; done
sudo cp -a "$(readlink -f "$tujuan/sekarang")" "$rilis"
for g in "$@"; do sudo rm -rf "${rilis:?}/$g"; sudo cp -r "$susun/$g" "$rilis/$g"; done
for f in pustaka huruf; do beda=$(diff -rq -x '*.gz' -x LISENSI.txt "$susun/$f" "$rilis/$f" | grep '^Files' || true); [ -z "$beda" ] || { echo "Isinya berbeda dengan yang tayang, jadi tidak ditimpa:"; echo "$beda"; exit 1; }; done; sudo cp -r "$susun/huruf/." "$rilis/huruf/"
# Pustaka yang hanya dipakai game lain, misalnya pengenal benda Monster Kolong, tidak ikut.
for d in "$susun"/pustaka/*; do n=$(basename "$d"); if [ -e "$rilis/pustaka/$n" ] || grep -rqsF --include='*.html' --include='*.js' "pustaka/$n" "$susun/index.html" "${@/#/$susun/}"; then sudo cp -r "$d" "$rilis/pustaka/"; fi; done
for f in index.html index.html.gz; do sudo cp "$susun/$f" "$rilis/$f"; done; sudo cp -r "$susun/gambar/." "$rilis/gambar/"
sudo chown -R root:root "$rilis"; sudo chmod -R u=rwX,go=rX "$rilis"
lama=$(readlink "$tujuan/sekarang"); sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
echo "Terpasang: rilis $versi, berisi halaman depan${*:+ dan $*}"
echo "Kembali: sudo ln -sfn $lama $tujuan/sekarang.baru && sudo mv -T $tujuan/sekarang.baru $tujuan/sekarang"
