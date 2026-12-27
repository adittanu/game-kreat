#!/usr/bin/env bash
# Memasang atau memperbarui server meja online Tongkrongan Gaib: bash server/pasang.sh
# Permainan yang sedang berjalan disimpan sebelum server dimulai ulang, jadi pemain hanya melihat sinyal putus sebentar.
# Bagian nginx dipasang terpisah, sumbernya situs/server/nginx-game.conf.
set -euo pipefail
cd "$(dirname "$0")/.."
versi=$(date -u +%Y%m%d-%H%M%S); tujuan=/opt/gaib-online; rilis="$tujuan/rilis/$versi"; unit=/etc/systemd/system/gaib-online.service
isi="server/server.mjs server/meja.js src/aturan.js src/bot.js src/malam.js src/kursi.js"
# Kalau isinya sama dengan yang sedang berjalan, tidak ada yang dipasang, supaya permainan orang tidak terpotong.
sama() { cmp -s server/gaib-online.service "$unit" || return 1; for f in $isi; do cmp -s "$f" "$tujuan/sekarang/$f" || return 1; done; systemctl is-active --quiet gaib-online; }
if sama; then echo "Server meja online Tongkrongan Gaib sudah memakai versi ini."; exit 0; fi
node tools/tes-online.mjs | tail -1
id gaib-online >/dev/null 2>&1 || sudo useradd --system --no-create-home --shell /usr/sbin/nologin gaib-online
sudo install -d -m 755 "$rilis/server" "$rilis/src"
for f in $isi; do sudo install -m 644 "$f" "$rilis/$f"; done
echo '{"type":"module"}' | sudo tee "$rilis/package.json" >/dev/null
lama=$(readlink "$tujuan/sekarang" 2>/dev/null || true)
sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
sudo install -m 644 server/gaib-online.service "$unit"; sudo systemctl daemon-reload; sudo systemctl enable --quiet gaib-online; sudo systemctl restart gaib-online
for _ in $(seq 20); do curl -fsS http://127.0.0.1:4331/cek >/dev/null 2>&1 && { echo "Server meja online Tongkrongan Gaib berjalan: rilis $versi"; if [ -n "$lama" ]; then echo "Kembali ke sebelumnya: sudo ln -sfn $lama $tujuan/sekarang && sudo systemctl restart gaib-online"; fi; exit 0; }; sleep 0.5; done
echo "Server belum menjawab. Lihat: journalctl -u gaib-online -n 30"; exit 1
