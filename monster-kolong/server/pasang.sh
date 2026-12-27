#!/usr/bin/env bash
# Memasang Monster Kolong saja ke game.kreat.id/monster-kolong/: bash monster-kolong/server/pasang.sh
# Rilis yang tayang disalin, lalu hanya folder game ini dan pustaka atau huruf yang belum ada yang ditambahkan. Game lain tidak ikut berubah.
# Pertama kali dijalankan, blok nginx-monster.conf ikut ditambahkan ke pengaturan nginx. Pengaturan lamanya disalin dulu dan dikembalikan kalau ada yang tidak beres.
set -euo pipefail
cd "$(dirname "$0")/../.."
tujuan=/var/www/game; versi=$(date -u +%Y%m%d-%H%M%S); rilis="$tujuan/rilis/$versi"; atur=/etc/nginx/sites-available/game; tetangga="https://game.kreat.id/ https://saku.kreat.id/ https://nutra.kreat.id/"
jawab() { curl -s -o /dev/null -m 15 -w '%{http_code}' "$1" || true; }
susun=$(mktemp -d "$HOME/.cache/monster-pasang.XXXXXX"); trap 'rm -rf "$susun"' EXIT
node situs/tools/bangun.mjs "$susun/situs"
sudo cp -a "$(readlink -f "$tujuan/sekarang")" "$rilis"
sudo rm -rf "$rilis/monster-kolong"; sudo cp -r "$susun/situs/monster-kolong" "$rilis/monster-kolong"
for f in pustaka huruf; do sudo cp -r --update=none "$susun/situs/$f/." "$rilis/$f/"; done
sudo chown -R root:root "$rilis"; sudo chmod -R u=rwX,go=rX "$rilis"
if ! sudo grep -q 'location /monster-kolong/' "$atur"; then
  sebelum=$(for u in $tetangga; do echo "$u $(jawab "$u")"; done); cadangan="$HOME/.cache/nginx-game-$versi.conf"; sudo cat "$atur" > "$cadangan"
  python3 - "$cadangan" monster-kolong/server/nginx-monster.conf "$susun/game" <<'PY'
import sys
lama, blok, baru = sys.argv[1:]; t = open(lama).read(); tanda = "    # Berkas yang tidak dimaksudkan untuk umum."
assert t.count(tanda) == 1, "Tempat menyisipkan blok nginx tidak ditemukan."
open(baru, "w").write(t.replace(tanda, open(blok).read() + tanda))
PY
  kembalikan() { sudo cp "$cadangan" "$atur"; sudo nginx -t && sudo systemctl reload nginx; echo "Pengaturan nginx dikembalikan. Rilisnya belum dipakai." >&2; exit 1; }
  sudo cp "$susun/game" "$atur"; sudo nginx -t || kembalikan; sudo systemctl reload nginx; sleep 1
  [ "$(for u in $tetangga; do echo "$u $(jawab "$u")"; done)" = "$sebelum" ] || kembalikan
  echo "Pengaturan nginx ditambah. Salinan yang lama: $cadangan"
fi
lama=$(readlink "$tujuan/sekarang"); sudo ln -sfn "rilis/$versi" "$tujuan/sekarang.baru"; sudo mv -T "$tujuan/sekarang.baru" "$tujuan/sekarang"
echo "Terpasang: rilis $versi. https://game.kreat.id/monster-kolong/ menjawab $(jawab https://game.kreat.id/monster-kolong/)"
echo "Kembali: sudo ln -sfn $lama $tujuan/sekarang.baru && sudo mv -T $tujuan/sekarang.baru $tujuan/sekarang"
