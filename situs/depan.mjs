// Menyusun halaman depan dari daftar-game.mjs dan cetakan index.html. Dipakai tools/bangun.mjs waktu memasang, dan tools/alat.mjs waktu dilihat di mesin ini.
import { readFileSync } from 'node:fs';
import { GAME } from './daftar-game.mjs';
import { BINGKAI } from './bingkai.mjs';

/** Banyak panel tiap baris di layar lebar. Selalu dua atau tiga, jadi tidak ada baris yang sisa satu: 5 jadi [2,3], 7 jadi [2,3,2], 8 jadi [3,2,3]. */
export function bagiBaris(n) {
  if (n < 4) return [n]; const dua = (3 - (n % 3)) % 3, tiga = (n - dua * 2) / 3; if (dua === 2) return [2, ...Array(tiga).fill(3), 2]; if (dua === 1 && tiga > 1) return [3, 2, ...Array(tiga - 1).fill(3)]; return [...Array(dua).fill(2), ...Array(tiga).fill(3)];
}
const orangDua = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8.500" cy="7.500" r="4"/><path d="M1 20.500c0-4.500 3-7.500 7.500-7.500s7.500 3 7.500 7.500z"/><path d="M15.200 11.300a4 4 0 1 0-.6-7.300 6 6 0 0 1 .6 7.300zM18.300 20.500H23c0-4.300-2.600-7.200-6.700-7.500 1.400 2 2 4.500 2 7.500z"/></svg>';

function panel(g, i, [kiri, kanan, lebarBaris, awal, akhir]) {
  const gambar = (n, kelas = '') => `<img${kelas && ` class="${kelas}"`} src="gambar/${g.id}-${n}.webp" alt=""${i < 2 ? '' : ' loading="lazy"'}${i ? '' : ' fetchpriority="high"'}>`;
  return `<article class="panel ${g.id}${awal ? ' awal' : ''}${akhir ? ' akhir' : ''} ${lebarBaris === 3 ? 'kotak3' : 'lebar'}" style="--ka:${+kiri.toFixed(4)};--kb:${+kanan.toFixed(4)};--em:${g.em};--kaki:${g.kaki}">
<a class="buka" href="${g.alamat}" aria-label="Main ${g.nama}"></a>
<div class="latar" aria-hidden="true"><div class="kotak">${gambar('latar', 'dunia')}${g.tambahLatar || ''}</div></div>
<div class="isi"><h2 class="logo">${g.logo ? `<i class="baca">${g.nama}</i><span aria-hidden="true">${g.logo}</span>` : `<span>${g.judul[0]} <b>${g.judul[1]}</b></span>`}</h2><div class="teks"><p>${g.isi}</p>${g.bareng ? `<p class="bareng">${orangDua}Bisa bareng teman</p>` : ''}<span class="main" aria-hidden="true">Main</span></div></div>
<div class="tokoh" aria-hidden="true"><div class="kotak">${g.lapis.map((n) => gambar(n, `${g.id}-${n}`)).join('')}${g.tambahTokoh || ''}</div></div>
</article>`;
}

/** Halaman depan yang lengkap. daftar: game yang ditampilkan, sesuai urutannya. */
export function susunDepan(daftar = GAME.filter((g) => g.tampil)) {
  const baris = bagiBaris(daftar.length); let i = 0;
  const isi = baris.map((n, b) => { // Baris isi dua bergantian: yang besar di kiri, lalu yang besar di kanan.
    const batas = n === 2 ? [0, b % 2 ? 0.43 : 0.57, 1] : Array.from({ length: n + 1 }, (_, k) => k / n); return `<div class="baris">\n${Array.from({ length: n }, (_, k) => panel(daftar[i], i++, [batas[k], batas[k + 1], n, k === 0, k === n - 1])).join('\n')}\n</div>`; }).join('\n');
  const gaya = daftar.map((g) => g.gaya.replaceAll('&', `.${g.id}`)).join('\n'), [x, y, w, t] = BINGKAI.map((v) => `${+(v * 100).toFixed(2)}%`), pertama = daftar[0];
  const nama = daftar.map((g) => g.nama), ganti = { GAYA: `.dunia{left:${x};top:${y};width:${w};height:${t}}\n${gaya}`, GAME: isi, BARIS: String(baris.length), WARNA: pertama.gaya.match(/--langit:(#\w+)/)[1], KELAS: pertama.id, NAMA: nama.length > 1 ? `${nama.slice(0, -1).join(', ')}, dan ${nama.at(-1)}` : nama[0] };
  return readFileSync(new URL('./index.html', import.meta.url), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, k) => { if (!(k in ganti)) throw new Error(`{{${k}}} tidak dikenal`); return ganti[k]; });
}
