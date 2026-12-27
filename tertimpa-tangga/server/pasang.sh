#!/usr/bin/env bash
# Memasang atau memperbarui server meja online Tertimpa Tangga: bash server/pasang.sh
# Permainan yang sedang berjalan disimpan sebelum server dimulai ulang, jadi pemain hanya melihat sinyal putus sebentar. Kalau aturan mainnya berganti, mejanya kembali ke ruang tunggu.
# Berkas gamenya harus dipasang bersamaan, karena HP dan server menjalankan aturan yang sama. Bagian nginx terpisah, sumbernya situs/server/nginx-game.conf.
set -euo pipefail
cd "$(dirname "$0")/.."
versi=$(date -u +%Y%m%d-%H%M%S); tujuan=/opt/tangga-online; rilis="$tujuan/rilis/$versi"; unit=/etc/systemd/system/tangga-online.service
node tools/tes-online.mjs | tail -1
id tangga-online >/dev/null 2>&1 || sudo useradd --system --no-create-home --shell /usr/sbin/nologin tangga-online
sudo install -d -m 755 "$rilis/server" "$rilis/src"
sudo install -m 644 server/server.mjs server/meja.js server/versi.mjs "$rilis/server/"
sudo install -m 644 src/aturan.js src/bot.js src/kursi.js src/langkah.js src/lomba.js src/tanding.js "$rilis/src/"
echo '{"type":"module"}' | sudo tee "$rilis/package.json" >/dev/null
lama=$(readlink "$tujuan/sekarang" 2>/dev/null || true)
sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
sudo install -m 644 server/tangga-online.service "$unit"; sudo systemctl daemon-reload; sudo systemctl enable --quiet tangga-online; sudo systemctl restart tangga-online
for _ in $(seq 20); do curl -fsS http://127.0.0.1:4332/cek >/dev/null 2>&1 && { echo "Server meja online berjalan: rilis $versi"; [ -n "$lama" ] && echo "Kembali ke sebelumnya: sudo ln -sfn $lama $tujuan/sekarang && sudo systemctl restart tangga-online"; exit 0; }; sleep 0.5; done
echo "Server belum menjawab. Lihat: journalctl -u tangga-online -n 30"; exit 1
