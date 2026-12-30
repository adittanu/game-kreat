// Lembar tetangga: satu orang, memilih hadiah, dan daftar keempatnya beserta titipannya. Hanya membaca keadaan; yang mengubahnya aturan.js planet.
import * as Aturan from '../aturan.js'; import { SELERA, WARGA } from '../angka.js'; import * as Obrol from '../obrolan/aturan.js'; import * as T from './aturan.js'; import * as Kata from './kata.js';
const HATI = '<svg viewBox="0 0 24 22" aria-hidden="true"><path d="M12 20.500C4 14.500 1.500 11 1.500 7a5.300 5.300 0 0 1 10.500-1.600A5.300 5.300 0 0 1 22.500 7c0 4-2.500 7.500-10.500 13.500Z"/></svg>', W = Kata.LEMBAR;
/** s(): keadaan planet. muka(i) dan barang(j): alamat gambar satu orang, dan gambar satu barang, masakan, atau 'bungkusan'. mulai(): menghentikan planetnya, false kalau belum boleh. tutup(): kembali ke planet. */
export function buatLembarWarga({ s, muka, barang, bunyi, mulai, tutup, lembar: { buat, tombol, buka, tutup: lepas } }) {
  let terbuka = false; const pasang = (isi, batal) => { if (terbuka) lepas(); terbuka = true; buka(isi, batal, 'warung ternak warga'); }, selesai = () => { terbuka = false; tutup(); }, awali = () => terbuka || mulai();
  const gambar = (src, className = '') => buat('img', undefined, { src, alt: '', className }), hatinya = (n) => { const e = buat('div', Array.from({ length: 5 }, (_, i) => Object.assign(buat('i', undefined, { className: i < n ? 'ada' : '' }), { innerHTML: HATI })), { className: 'hatiTernak' }); e.setAttribute('role', 'img'); e.setAttribute('aria-label', W.hati(n)); return e; };
  const baris = ({ id, src, nama, ket, akhir = [], fn }) => { const b = buat('button', [gambar(src), buat('span', [nama, buat('small', ket)]), ...akhir], { className: 'benahi' }); b.dataset.id = id; b.addEventListener('click', () => { bunyi('ketuk'); fn(); }); return b; };
  const cari = (i) => { selesai(); T.cariWarga(s(), i); };
  /** Satu titipan. Diketuk berarti minta ditunjukkan ke siapa barangnya diserahkan. */
  const titipan = (x, t) => baris({ id: 'titipan', src: barang(t.ke !== undefined ? 'bungkusan' : t.resep || t.barang), nama: t.ke !== undefined ? W.antar(t) : W.bawa(t), ket: t.ke !== undefined ? W.kapanSaja : `${T.cukup(x, t) ? W.siap : t.barang ? W.punya(x.tas[t.barang] || 0, t.banyak) : W.dibuat}, ${W.sisa(T.sisaTitip(x, t))}`, fn: () => cari(T.penerimanya(t)) });

  /** Satu tetangga. dari: true kalau dibuka dari daftarnya, jadi yang ditulis tempatnya dan bukan sapaannya. */
  function bukaWarga(i, dari = false) {
    if (!awali()) return; const x = s(), o = x.tetangga.orang[i], dekat = Aturan.penerima(x) === i, balik = () => (dari ? bukaDaftar() : selesai()), sisa = T.hariKeUltah(x, i), kini = T.ulangTahun(x.hari) === i, titip = x.tetangga.titip.filter((t) => t.siapa === i || t.ke === i), boleh = T.bisaHadiah(x, i), ada = T.isiKado(x).length;
    const suka = [...SELERA[i].cinta.map((j) => [j, x.tetangga.kenal[i][j]]), [SELERA[i].masakan, true, 'piring']].map(([j, tahu, kelas = '']) => { const e = buat('div', [tahu ? gambar(barang(j)) : buat('b', '?'), buat('span', tahu ? Kata.nama(j) : W.belum)], { className: `petakTas${tahu ? '' : ' rahasia'} ${kelas}` }); e.dataset.j = tahu ? j : ''; return e; });
    const kado = tombol(boleh ? W.kado : W.sudah, () => bukaKado(i, dari), 'utama'); kado.disabled = !boleh || !ada; kado.dataset.ke = 'kado'; const dicari = x.tetangga.tuju === i;
    const atas = [gambar(muka(i), 'gambarnya besarnya'), buat('h2', Kata.SIAPA[i]), hatinya(Obrol.tingkatHati(x, i)), buat('p', dari ? `${Kata.TENTANG[i]} Sekarang ${Kata.dimana(i, o.ke, o.tiba)}.` : `“${Kata.sapaan(i, T.sapa(x, i), x.hari)}”`, { className: 'ucapan' })], bawah = [buat('p', Kata.ultah(WARGA.ultah[i], sisa), { className: kini ? 'kecil pesta' : 'kecil' }), buat('div', suka, { className: 'kisi sukanya' }), ...(titip.length ? [buat('div', titip.map((t) => titipan(x, t)), { className: 'daftar gulir' })] : [])];
    const aksi = dekat ? [...(ada || !boleh ? [kado] : [buat('p', W.kosong, { className: 'kecil' })])] : [tombol(dicari ? W.batal : W.cari, () => cari(dicari ? -1 : i), 'utama')]; pasang([buat('div', atas, { className: 'sisi' }), buat('div', [...bawah, buat('div', [...aksi, tombol(dari ? W.kembali : W.tutup, balik)], { className: 'aksinya' })], { className: 'sisi' })], balik);
  }
  /** Memilih hadiah. Satu ketukan menjelaskan barangnya, lalu tombol di bawahnya yang memberikan. */
  function bukaKado(i, dari) {
    if (!awali()) return; const x = s(), kembali = () => bukaWarga(i, dari), ket = buat('p', W.kadoIsi, { className: 'ket' }), kasih = tombol(W.pilih, () => { selesai(); Aturan.beriHadiah(x, i, pilih); }, 'utama'); let pilih = ''; kasih.disabled = true; ket.setAttribute('role', 'status');
    const kenal = (j) => (x.tetangga.kenal[i][j] ? T.selera(i, j) : -1), isi = T.isiKado(x).sort((a, b) => kenal(b) - kenal(a)).map((j) => { const e = buat('button', [gambar(barang(j)), buat('span', Kata.nama(j)), buat('b', String(x.tas[j]))], { className: `petakTas${kenal(j) === 3 ? ' cinta' : ''}` }); e.dataset.j = j; e.setAttribute('aria-pressed', false); e.addEventListener('click', () => { pilih = j; bunyi('letak'); for (const b of isi) b.setAttribute('aria-pressed', b === e); const janji = T.dijanjikan(x, j); ket.replaceChildren(buat('strong', `${Kata.nama(j)}.`), ` ${kenal(j) >= 0 ? W.kenal[kenal(j)] : W.belumKenal}${janji && x.tas[j] <= janji ? ` ${W.janji}` : ''}`); kasih.textContent = W.kasih; kasih.disabled = false; }); return e; });
    pasang([buat('h2', W.kadoUntuk(i)), buat('div', isi, { className: 'kisi kadonya gulir' }), ket, buat('div', [tombol(W.kembali, kembali), kasih], { className: 'berdua' })], kembali);
  }
  /** Keempat tetangga dan semua titipannya. Dibuka dari lembar Tas. */
  function bukaDaftar() {
    if (!awali()) return; const x = s(), daftar = Kata.SIAPA.map((nama, i) => { const o = x.tetangga.orang[i], n = Obrol.tingkatHati(x, i), e = buat('em', [Object.assign(buat('i', undefined, { className: 'ada' }), { innerHTML: HATI }), String(n)]); e.setAttribute('aria-label', W.hati(n)); return baris({ id: i, src: muka(i), nama, ket: T.ulangTahun(x.hari) === i ? W.pesta : T.tawaran(x, i) ? W.tawaran : Kata.dimana(i, o.ke, o.tiba).replace(/^./, (c) => c.toUpperCase()), akhir: [e], fn: () => bukaWarga(i, true) }); });
    pasang([buat('h2', W.warga), buat('p', W.isiWarga, { className: 'kecil' }), buat('div', [...daftar, ...(x.tetangga.titip.length ? [buat('h3', W.titip), ...x.tetangga.titip.map((t) => titipan(x, t))] : [])], { className: 'daftar gulir panjang' }), tombol(W.tutupDaftar, selesai)], selesai);
  }
  return { bukaWarga, bukaKado, bukaDaftar };
}
