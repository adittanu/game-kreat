#!/usr/bin/env bash
# Memasang atau memperbarui server meja online Sultan Kaki Lima: bash server/pasang.sh
# Permainan yang sedang berjalan disimpan sebelum server dimulai ulang, jadi pemain hanya melihat sinyal putus sebentar.
# Bagian nginx dipasang terpisah, sumbernya situs/server/nginx-game.conf.
set -euo pipefail
cd "$(dirname "$0")/.."
versi=$(date -u +%Y%m%d-%H%M%S); tujuan=/opt/sultan-online; rilis="$tujuan/rilis/$versi"; unit=/etc/systemd/system/sultan-online.service
node tools/tes-online.mjs | tail -1
id sultan-online >/dev/null 2>&1 || sudo useradd --system --no-create-home --shell /usr/sbin/nologin sultan-online
sudo install -d -m 755 "$rilis/server" "$rilis/src"
sudo install -m 644 server/server.mjs server/meja.js "$rilis/server/"
sudo install -m 644 src/aturan.js src/bot.js src/papan.js src/kursi.js "$rilis/src/"
echo '{"type":"module"}' | sudo tee "$rilis/package.json" >/dev/null
lama=$(readlink "$tujuan/sekarang" 2>/dev/null || true)
sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
sudo install -m 644 server/sultan-online.service "$unit"; sudo systemctl daemon-reload; sudo systemctl enable --quiet sultan-online; sudo systemctl restart sultan-online
for _ in $(seq 20); do curl -fsS http://127.0.0.1:4330/cek >/dev/null 2>&1 && { echo "Server meja online berjalan: rilis $versi"; [ -n "$lama" ] && echo "Kembali ke sebelumnya: sudo ln -sfn $lama $tujuan/sekarang && sudo systemctl restart sultan-online"; exit 0; }; sleep 0.5; done
echo "Server belum menjawab. Lihat: journalctl -u sultan-online -n 30"; exit 1
