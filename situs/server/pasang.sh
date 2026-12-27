#!/usr/bin/env bash
# Memasang versi terbaru ke game.kreat.id: bash server/pasang.sh
# Setiap pemasangan menjadi folder rilis baru, lalu tautan "sekarang" dipindah sekaligus. Rilis lama tetap ada untuk kembali.
# Kalau penyusunan gagal di tengah jalan, tautannya belum dipindah, jadi situs tetap memakai rilis sebelumnya.
set -euo pipefail
cd "$(dirname "$0")/.."
versi=$(date -u +%Y%m%d-%H%M%S); tujuan=/var/www/game; rilis="$tujuan/rilis/$versi"
sudo install -d -m 755 "$tujuan/rilis"
sudo install -d -m 755 -o "$(id -un)" "$rilis"
node tools/bangun.mjs "$rilis"
sudo chown -R root:root "$rilis"; sudo chmod -R u=rwX,go=rX "$rilis"
sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
echo "Terpasang: rilis $versi"
# Server meja online ikut diperbarui kalau memang sudah pernah dipasang, supaya aturannya sama dengan yang ada di HP.
if [ -e /etc/systemd/system/sultan-online.service ]; then bash ../sultan-kaki-lima/server/pasang.sh; fi
if [ -e /etc/systemd/system/gaib-online.service ]; then bash ../tongkrongan-gaib/server/pasang.sh; fi
if [ -e /etc/systemd/system/tangga-online.service ]; then bash ../tertimpa-tangga/server/pasang.sh; fi
echo "Kembali ke rilis lain: sudo ln -sfn rilis/<versi> $tujuan/sekarang.baru && sudo mv -T $tujuan/sekarang.baru $tujuan/sekarang"
