// Isi planet: tempat, benda, dan yang menghalangi jalan. Dipakai aturan dan gambar, jadi yang terlihat selalu sama dengan yang ditabrak.
import { R, arah, jarak, lengkung, letak, lokal, panjang, rangka, satukan, silang, tambah, titik } from './ruang.js';
// Bangunannya di belahan atas. Alam liarnya melingkari khatulistiwa sampai ke bawah: air terjun, kebun kopi, candi, pemandian, sampai laguna di kutub selatan. Planetnya dibesarkan dua kali pada 28 Desember 2026 karena layarnya bikin pusing, dan jarak antartempatnya dipertahankan.
export const HALAMAN = { sawah: arah(18.5, -6), rumah: arah(15, -92), gunung: arah(23, 162), kebun: arah(35, 26), kolam: arah(41, -26), warung: arah(22.5, 56), ronda: arah(34, 78), padang: arah(67, -22), kandang: arah(31, -64), danau: arah(58, 176), bukit: arah(36, -128), pantai: arah(42, 132), hutan: arah(92, 8), lembah: arah(94, 58),
  curug: arah(74, -76), kopi: arah(86, -122), candi: arah(90, -166), panas: arah(92, 146), matahari: arah(94, 102), beringin: arah(122, 12), savana: arah(126, 62), pinus: arah(128, 118), kawah: arah(126, 178), bambu: arah(124, -116), laguna: arah(171, -20), teh: arah(67, 24), telaga: arah(64, 61) };
const t = (h, x, z) => letak(HALAMAN[h], x, z);
/** Sungai dari kaki air terjun sampai laguna. ALUR: titik di sepanjang tengahnya, dan w: setengah lebarnya di titik itu, makin ke hilir makin lebar. */
export const ALUR = (() => { const L = lengkung([t('curug', -1.15, 0.35), arah(83, -76), arah(90, -69), arah(98, -62), arah(108, -62), arah(117, -56), arah(126, -46), arah(135, -45), arah(144, -38), arah(153, -26), arah(159.5, -20)], 0.3); return L.map((n, i) => ({ n, w: 0.4 + 0.24 * (i / (L.length - 1)) })); })();
/* Jembatan bambu, melintang di atas sungai. di: titik sungai yang dilewatinya. u: arah menyeberangnya, ke kiri kalau dilihat dari hulu. p: setengah panjangnya, lebar: setengah lebarnya. ujung: tempat kaki jembatannya, dari sisi desa lalu sisi seberang. */
const jembatan = (dekat, lebar = 0.4) => { let i = 1; ALUR.forEach((q, j) => { if (j && j < ALUR.length - 1 && jarak(q.n, dekat) < jarak(ALUR[i].n, dekat)) i = j; }); const { n, w } = ALUR[i], arus = satukan(tambah(ALUR[i + 1].n, ALUR[i - 1].n, -1)), u = satukan(silang(arus, n)), p = w + 0.62, ke = (k) => satukan(tambah(n, u, k / R)); return { n, u, arus, p, lebar, ujung: [ke(-p - 0.12), ke(p + 0.12)] }; };
/* Titian yang membelah telaga lewat balai di tengahnya. Aturannya sama dengan jembatan sungai. */
const titian = (n, r, lebar = 0.42) => { const { kanan, bawah } = rangka(n), p = r + 0.62, ke = (k) => satukan(tambah(n, bawah, k / R)); return { n, u: bawah, arus: kanan, p, lebar, ujung: [ke(-p - 0.12), ke(p + 0.12)] }; };
export const JEMBATAN = [jembatan(arah(97, -62.5)), jembatan(arah(128, -45.5)), titian(HALAMAN.telaga, 1.9)];
/** Letak di atas jembatan: { u: menyeberang, v: ke samping, j }, atau null kalau di luarnya. */
export const diJembatan = (n) => { for (const j of JEMBATAN) { if (titik(n, j.n) < 0.98) continue; const d = tambah(n, j.n, -1), u = titik(d, j.u) * R, v = titik(d, j.arus) * R; if (Math.abs(u) < j.p && Math.abs(v) <= j.lebar + 0.02) return { u, v, j }; } return null; };
/** Tinggi papan jembatan di jarak u dari tengahnya. Papannya melengkung ke atas. */
export const tinggiJembatan = (j, u) => 0.07 + 0.2 * Math.max(0, 1 - (u / j.p) ** 2);
/** Jalan setapak yang menghubungkan semua halaman, termasuk ke danau di balik gunung. Tidak bisa dijadikan lahan. */
export const JALUR = [
  { lebar: 0.44, tinggi: 0.055, titik: [t('rumah', 0.62, 1.25), t('rumah', 1.5, 1.75), t('sawah', -2.35, 0.3), t('sawah', -2.3, 2.3), t('sawah', 0, 2.55), t('sawah', 2.3, 2.4), t('warung', -0.6, 1.2), t('warung', 0.9, 1.3), t('ronda', -0.4, 1.4), t('ronda', 1.2, 1.5), t('ronda', 3.6, 1.1), t('pantai', -1.9, 1.7), t('pantai', 0.2, 1.75), t('danau', -2.9, -1.6)] },
  { titik: [t('sawah', -2.3, 2.3), t('kandang', 1.0, 0.9), t('kandang', 0.3, 1.4), t('kolam', -1.9, 0.2)] }, { titik: [t('sawah', 2.3, 2.4), t('kebun', 1.75, -0.4), t('kebun', 1.6, 1.4), t('kebun', 0.4, 2.3)] },
  { titik: [t('rumah', 0.62, 1.25), t('rumah', -0.6, 2.1), t('bukit', 1.6, -0.9), t('bukit', 0.2, 1.4), t('danau', 2.9, -1.3)] }, { titik: [t('danau', 2.9, -1.3), t('danau', 2.95, 0.6), t('danau', 1.85, 2.5), t('danau', 0.75, 3.15), t('danau', 0.1, 2.75)] }, { titik: [t('danau', -2.9, -1.6), t('danau', -2.95, 0.9), t('danau', -2.5, 2.6), t('danau', -1.3, 3.36), t('danau', 0.1, 3.05)] },
  // Dari desa ke alam liar, lalu melingkar di sekitar khatulistiwa.
  { titik: [t('kolam', -1.9, 0.2), t('kolam', -1.7, 2.0), t('padang', 0.07, -3.0), t('padang', -0.5, -1.4), t('padang', 0.2, 0.6), t('padang', 1.4, 2.7), t('hutan', -4.2, -2.6), t('hutan', -2.35, -0.6), t('hutan', -0.7, 0.3), t('hutan', 0.4, 0.65), t('hutan', 1.6, 0.05), t('hutan', 2.9, -0.4), t('hutan', 4.8, -0.5), t('lembah', -2.0, 3.4), t('lembah', -0.2, 2.0), t('lembah', 1.9, 1.6), t('lembah', 3.4, -0.4), t('lembah', 4.0, -3.4), t('matahari', 1.2, 3.4), t('matahari', -0.4, 1.9), t('matahari', -2.8, 1.5), t('matahari', -3.7, -0.8), t('matahari', -3.0, -4.0), t('panas', 3.6, 2.4), t('panas', 1.7, 2.1), t('panas', -0.8, 2.0), t('panas', -2.7, 0.7), t('panas', -4.4, -1.8), t('candi', 4.6, -0.6), t('candi', 3.7, 1.5), t('candi', 1.8, 2.75), t('candi', 0, 2.9), t('candi', -3.0, 3.0), t('kopi', 2.6, -4.6), t('kopi', 0, -2.4), t('kopi', 0, 0), t('kopi', 0, 2.4), t('kopi', -0.6, 3.8), t('curug', -4.5, -4.4), t('curug', -5.2, -0.8), t('curug', -5.9, 2.0), JEMBATAN[0].ujung[1]] },
  { titik: [t('padang', -0.5, -1.4), t('padang', -2.7, 0.2), t('padang', -5.0, -1.4), t('curug', 3.2, 4.2), t('curug', 1.3, 2.7), t('curug', -1.0, 3.6), JEMBATAN[0].ujung[0]] }, { titik: [t('danau', -2.9, -1.6), t('candi', 2.7, 3.7), t('candi', 1.8, 2.75)] },
  // Lingkaran bawah: beringin, laguna, savana, pinus, kawah, dan hutan bambu.
  { titik: [t('hutan', 0.4, 0.65), t('hutan', -0.55, 1.9), t('hutan', -0.3, 3.1), t('beringin', -1.6, -2.3), t('beringin', -1.7, -0.6), t('beringin', -1.0, 1.6), t('beringin', 1.6, 1.7), t('beringin', 4.6, 1.0), t('savana', -1.2, 3.8), t('savana', 0, 0.9), t('savana', 1.6, -0.9), t('savana', 3.4, -3.2), t('pinus', 3.6, 3.8), t('pinus', 2.0, 1.9), t('pinus', 0.2, 1.3), t('pinus', -1.3, 0.3), t('pinus', -1.6, -2.0), t('pinus', -1.4, -4.6), t('kawah', 4.6, -1.2), t('kawah', 2.9, 1.6), t('kawah', 0.4, 2.95), t('kawah', -2.4, 2.1), t('kawah', -4.4, -1.2), t('bambu', 0.5, -4.4), t('bambu', 0.1, -1.6), t('bambu', 0, 0.1), t('bambu', -2.4, 0.1), t('bambu', -4.8, -0.6), JEMBATAN[1].ujung[1]] },
  { titik: [t('bambu', 0, 0.1), t('bambu', 2.4, 0.2), t('kopi', -4.2, -2.6), t('kopi', -2.0, -3.0), t('kopi', 0, -2.4)] }, { titik: [t('kawah', 0.4, 2.95), t('kawah', -0.9, 4.0), t('candi', 2.6, -3.2), t('candi', 4.6, -0.6)] }, { titik: [t('savana', 0, 0.9), t('savana', -2.6, -0.6), t('lembah', 3.2, 2.0), t('lembah', 1.9, 1.6)] },
  { titik: [JEMBATAN[1].ujung[0], t('beringin', -4.6, 3.7), t('beringin', -1.0, 1.6)] }, { titik: [t('beringin', -1.0, 1.6), t('beringin', 0.2, 5.0), t('laguna', 4.9, -3.0), t('laguna', 4.3, -1.2)] },
  // Sisi depan: dari kebun Kakek ke kebun teh dan hutan, lalu lewat telaga ke pos ronda dan lembah.
  { titik: [t('kebun', 0.4, 2.3), t('teh', -1.6, -3.6), t('teh', 0, -2.3), t('teh', 0, 0), t('teh', 0, 2.3), t('teh', 0.6, 3.9), t('hutan', 2.9, -0.4)] },
  { titik: [t('teh', 0, -2.3), t('teh', 2.4, -2.7), t('telaga', -4.4, 3.4), t('telaga', -2.0, 3.5), JEMBATAN[2].ujung[1], t('telaga', 1.9, 3.5), t('telaga', 3.1, 5.0), t('lembah', -2.0, 3.4)] }, { titik: [JEMBATAN[2].ujung[0], t('telaga', -1.6, -3.4), t('ronda', 1.2, 1.5)] },
].map((j) => ({ lebar: 0.38, tinggi: 0.05, ...j }));
/** Semak teh di kebunnya: [x, z, sedang berpucuk]. Barisnya melengkung sedikit, dan lorong tengahnya dilewati jalan. Sela antarbarisnya terlalu sempit untuk dimasuki, jadi yang berpucuk di dua baris dalam hanya yang di ujungnya. */
export const SEMAK_TEH = [-1.65, -0.55, 0.55, 1.65].flatMap((z, i) => [-2.5, -1.8, -1.1, 1.1, 1.8, 2.5].map((x, k) => [x, Math.round((z + 0.05 * x * x * (z < 0 ? 0.7 : 1)) * 100) / 100, [0, 2, 0, 1][i] === k % 3]));
// [jenis, halaman, x, z, { putar, skala, r: jari-jari yang tidak bisa dilewati, isi: pilihan bentuk }]
export const BENDA = [
  ['joglo', 'rumah', 0, 0, { putar: 0.45, skala: 1.02, r: 1.22 }], ['sumur', 'rumah', 1.85, 0.2, { putar: 0.3, skala: 0.86, r: 0.42 }], ['pawon', 'rumah', -1.62, 1.72, { putar: 0.5, skala: 0.92, r: 0.62 }], ['lemari', 'rumah', -0.2, 3.4, { putar: -0.25, r: 0.4 }],
  // Bajaj Kakek, mogok sejak mendarat. Dipasang sendiri oleh adegan.js, karena bentuknya berubah sesudah dibetulkan dan kadang sedang terbang.
  ['bajajKakek', 'rumah', -4.1, -1.35, { putar: 0.7, lingkar: [[-0.24, -0.2, 0.34], [0.14, 0.2, 0.34]] }],
  ['gunung', 'gunung', 0, 0, { r: 2.45 }], ['semak', 'gunung', 2.2, 1.9, { r: 0 }],
  ['warung', 'warung', 0, 0, { putar: -0.25, r: 0.95 }], ['semak', 'warung', 1.3, 0.75, { isi: ['#5fb848', '#ffd23e'], r: 0 }],
  ['semak', 'kandang', -2.05, -1.05, { r: 0 }],
  ['rakBibit', 'kebun', 1.12, -0.62, { putar: -0.35, r: 0.24 }], ['petiKirim', 'kebun', 1.12, 1.02, { putar: 0.2, r: 0.26 }],
  ['posRonda', 'ronda', 0, 0, { putar: -0.1, r: 0.9 }], ['semak', 'ronda', 1.7, 1.0, { isi: ['#4fa84a', null], r: 0 }], ['rumah', 'ronda', 2.5, -2.5, { putar: -0.3, isi: ['#8fd0a4'], r: 0.78 }], ['rumah', 'ronda', 0.2, 5.4, { putar: 0.1, isi: ['#f2a0a0'], r: 0.78 }],
  ['orangSawah', 'sawah', 2.45, 0.5, { skala: 0.95, r: 0.12 }], ['semak', 'sawah', -2.7, 1.5, { isi: ['#6cc04a', '#ffd23e'], r: 0 }],
  ['rumah', 'bukit', -1.5, -0.5, { putar: 0.35, isi: ['#f7c67a', '#b84c30'], r: 0.78 }], ['semak', 'bukit', 1.5, 1.2, { r: 0 }],
  ['rumah', 'pantai', 1.5, -0.6, { putar: -0.35, isi: ['#9fc4ee', '#cf5a36'], r: 0.78 }],
  ['semak', 'danau', -2.5, 1.7, { isi: ['#5fb848', '#ff8ab0'], r: 0 }], ['panggangan', 'danau', -1.32, 2.52, { putar: 0.12, skala: 0.95, r: 0.42 }],
  ['semak', 'padang', 0.4, 1.6, { putar: 2.6, r: 0 }], ['semak', 'hutan', 1.0, -1.5, { r: 0 }], ['semak', 'hutan', -0.7, 1.9, { putar: 1.4, isi: ['#5fb848', '#ff8ab0'], r: 0 }],
  // Alam liar. Bentuknya di jelajah/isi.js. lingkar: beberapa lingkaran [x, z, jari-jari] untuk benda yang lebar.
  ['tebing', 'curug', 0, 0, { lingkar: [[-2.5, -2.3, 1.0], [-1.25, -2.35, 1.0], [0, -2.6, 1.1], [1.25, -2.35, 1.0], [2.5, -2.3, 1.0]] }], ['gua', 'lembah', -0.4, -4.3, { lingkar: [[-1.2, 0, 0.85], [0, -0.3, 1.0], [1.2, 0, 0.85]] }], ['kawah', 'kawah', 0, 0, { r: 2.2 }],
  ['candi', 'candi', 0, -0.7, { r: 1.55 }], ['gapuraBatu', 'candi', 0, 1.85, { lingkar: [[-0.78, 0, 0.3], [0.78, 0, 0.3]] }], ['reruntuhan', 'candi', -2.75, 0.5, { putar: 0.6, r: 0.42 }], ['reruntuhan', 'candi', 2.7, 0.6, { putar: 2.4, skala: 0.8, r: 0.34 }],
  ['pemandian', 'panas', 0, 0, { r: 0 }], ['bilik', 'panas', 2.3, -1.5, { putar: -0.45, r: 0.5 }], ['beringin', 'beringin', 0, 0, { r: 0.72 }], ['menara', 'pinus', 0, -0.4, { putar: 0.2, r: 0.55 }], ['paraKopi', 'kopi', 3.0, 0.5, { putar: -0.3, r: 0.6 }], ['gubuk', 'kopi', -3.4, -0.2, { putar: 0.5, r: 0.62 }],
  ['ladangMatahari', 'matahari', 0, -1.3, { r: 0, tutup: [[-1.7, -0.3, 1.05], [0, -0.3, 1.05], [1.7, -0.3, 1.05]] }], ['jukung', 'laguna', 3.5, 1.7, { putar: 0.5, r: 0.42 }], ['mercusuar', 'laguna', 2.4, -3.9, { putar: 2.2, r: 0.52 }], ['pulau', 'laguna', -0.7, 0.5, { r: 0 }],
  ['kebunTeh', 'teh', 0, 0, { lingkar: SEMAK_TEH.filter((q) => !q[2]).map(([x, z]) => [x, z, 0.33]) }], ['gubuk', 'teh', 3.6, 0.2, { putar: -0.6, r: 0.62 }], ['balai', 'telaga', 0, 0, { r: 0 }],
];
// Pohon, dengan susunan yang sama. Bisa ditebang dan tumbuh lagi, jadi dipisah dari bangunannya. Hutannya ditambahkan pada 29 Desember 2026 bersama kapaknya.
const POHONNYA = [
  ['pisang', 'rumah', -1.9, 0.4, { skala: 1.1, r: 0.16 }], ['pisang', 'rumah', -2.75, 1.5, { putar: 2, skala: 0.9, r: 0.16 }], ['kelapa', 'rumah', 0.3, -1.95, { isi: [2.7, -1], r: 0.16 }], ['mangga', 'rumah', 2.2, -1.5, { skala: 0.95, r: 0.2 }], ['mangga', 'gunung', -2.9, 0.9, { skala: 0.8, r: 0.18 }], ['mangga', 'gunung', 2.9, 0.4, { skala: 0.9, putar: 2, r: 0.18 }], ['kelapa', 'warung', 1.6, -0.5, { isi: [2.3, 1], r: 0.16 }], ['pisang', 'kandang', -2.1, 0.8, { skala: 0.85, r: 0.15 }], ['bambu', 'ronda', 1.75, -0.6, { skala: 0.95, r: 0.4 }], ['pisang', 'ronda', -1.75, -0.9, { r: 0.16 }], ['mangga', 'ronda', 2.4, 3.2, { skala: 0.8, r: 0.18 }], ['kelapa', 'bukit', -2.4, 0.6, { isi: [2.3, -1], r: 0.16 }], ['bambu', 'pantai', 2.6, 0.5, { skala: 0.85, r: 0.36 }], ['kelapa', 'pantai', -1.7, -1.3, { isi: [2.2, 1], r: 0.16 }], ['kelapa', 'danau', -3.1, 0.2, { isi: [2.4, -1], r: 0.16 }], ['kelapa', 'danau', 3.1, -0.4, { isi: [2.1, 1], r: 0.16 }], ['bambu', 'danau', 2.5, 2.0, { skala: 0.75, r: 0.34 }], ['flamboyan', 'padang', -2.2, -2.6, { skala: 1.1, r: 0.2 }], ['flamboyan', 'padang', 1.9, -2.3, { putar: 1.2, skala: 0.85, r: 0.18 }],
  ['mangga', 'hutan', 0.2, -0.3, { skala: 1.05, r: 0.2 }], ['flamboyan', 'hutan', -1.7, -1.1, { skala: 0.95, putar: 0.6, r: 0.2 }], ['bambu', 'hutan', 1.9, -1.2, { skala: 0.9, r: 0.38 }], ['kelapa', 'hutan', -0.5, -2.3, { isi: [2.6, 1], r: 0.16 }], ['pisang', 'hutan', 1.3, 0.9, { putar: 1, r: 0.16 }], ['mangga', 'hutan', -1.4, 0.9, { skala: 0.85, putar: 2.4, r: 0.19 }],
  ['kelapa', 'hutan', 3.1, 0.3, { isi: [2.2, -1], r: 0.16 }], ['pisang', 'hutan', -2.9, 0.1, { putar: 3, skala: 0.95, r: 0.16 }], ['bambu', 'hutan', -2.7, 1.9, { skala: 0.8, r: 0.35 }], ['mangga', 'hutan', 0.4, 2.3, { skala: 0.95, putar: 4, r: 0.2 }], ['flamboyan', 'hutan', 2.6, 2.1, { skala: 0.85, putar: 2, r: 0.18 }], ['kelapa', 'hutan', 1.1, -2.9, { isi: [2.4, -1], r: 0.16 }],
  ['bambu', 'curug', 3.3, -0.9, { skala: 0.8, r: 0.34 }], ['pisang', 'curug', 2.35, 1.15, { putar: 1, r: 0.16 }], ['pisang', 'curug', -2.35, -0.75, { putar: 3.4, skala: 0.95, r: 0.16 }], ['mangga', 'curug', -7.3, 0.4, { skala: 0.95, r: 0.2 }],
  ['mangga', 'kopi', -3.0, -1.9, { putar: 1, skala: 0.95, r: 0.2 }], ['mangga', 'kopi', 2.4, -1.9, { putar: 3, skala: 0.85, r: 0.18 }], ['kamboja', 'candi', -2.5, -1.7, { r: 0.18 }], ['kamboja', 'candi', 2.2, -1.9, { putar: 2, skala: 0.85, r: 0.16 }], ['flamboyan', 'candi', -3.6, 1.7, { skala: 0.9, r: 0.18 }],
  ['kamboja', 'panas', -1.9, -1.7, { putar: 1, skala: 0.95, r: 0.17 }], ['pisang', 'panas', -0.6, -2.4, { putar: 2, r: 0.16 }], ['kelapa', 'panas', 3.4, 0.4, { isi: [2.2, -1], r: 0.16 }], ['mangga', 'matahari', 3.3, -1.0, { skala: 0.9, r: 0.18 }],
  ['flamboyan', 'savana', -1.0, -2.8, { skala: 1.15, r: 0.2 }], ['flamboyan', 'savana', 1.5, 3.2, { putar: 2, skala: 0.95, r: 0.18 }],
  ...[[-2.7, -1.4, 1], [-3.3, 0.5, 0.85], [-0.3, -2.7, 1.1], [1.2, -1.9, 0.95], [2.4, -0.6, 1.05], [2.9, -2.4, 0.9], [-3.0, -3.3, 0.95], [-2.3, 2.3, 0.9], [-0.5, 3.0, 1], [1.4, 4.1, 0.85], [-2.0, 4.4, 0.95]].map(([x, z, s], i) => ['pinus', 'pinus', x, z, { putar: i * 1.3, skala: s, r: 0.17 }]),
  ...[[-2.4, -1.2, 0.9], [-1.2, -1.4, 1], [1.3, -1.3, 0.95], [2.6, -1.1, 0.85], [-2.5, 1.6, 0.85], [-1.2, 1.5, 0.95], [1.2, 1.6, 0.9], [2.5, 1.7, 1], [-1.9, -2.7, 0.85], [2.1, -2.6, 0.9]].map(([x, z, s], i) => ['bambu', 'bambu', x, z, { putar: i * 0.9, skala: s, r: 0.36 }]),
  ['mangga', 'teh', -3.5, -1.2, { skala: 0.9, putar: 1, r: 0.18 }], ['flamboyan', 'telaga', -3.1, 0.9, { putar: 2.2, skala: 0.95, r: 0.18 }], ['kamboja', 'telaga', 2.7, -1.6, { putar: 1, r: 0.17 }], ['kelapa', 'telaga', 3.4, 1.3, { isi: [2.3, -1], r: 0.16 }], ['pisang', 'teh', 3.0, 2.9, { putar: 2, r: 0.16 }],
  ...[[3.9, 0.3, 2.3, 1], [2.3, 3.2, 2.5, -1], [-1.6, 3.7, 2.2, 1], [-3.9, 0.9, 2.4, -1], [-2.9, -2.7, 2.2, 1], [-0.9, -4.0, 2.5, -1]].map(([x, z, h, c]) => ['kelapa', 'laguna', x, z, { isi: [h, c], r: 0.16 }]),
];
export const JEMURAN3 = [
  { h: 'sawah', x: 1.95, z: -3.3, putar: -0.12, siapa: 0, ix: -1.25, iz: 0.2 }, { h: 'bukit', x: 0.55, z: 0.2, putar: 0.3, siapa: 1, ix: 1.3, iz: 0.3 }, { h: 'pantai', x: -0.35, z: 0.5, putar: -0.3, siapa: 2, ix: -1.3, iz: 0.35 },
].map((j) => ({ ...j, n: letak(HALAMAN[j.h], j.x, j.z), orang: letak(HALAMAN[j.h], j.x + j.ix, j.z + j.iz) }));
export const AIR = { kolam: { n: HALAMAN.kolam, r: 1.12 }, danau: { n: HALAMAN.danau, r: 2.05 }, sendang: { n: HALAMAN.curug, r: 1.5 }, laguna: { n: HALAMAN.laguna, r: 3.1 }, telaga: { n: HALAMAN.telaga, r: 1.9 } };
/** Sungainya sebagai lingkaran yang berderet, untuk ditabrak. PANAS: kolam air hangat, satu-satunya air yang boleh dimasuki. dalam: seberapa turun orangnya. */
export const ALIRAN = ALUR.map(({ n, w }) => ({ n, r: w - 0.06, air: true })), PANAS = { n: HALAMAN.panas, r: 1.25, dalam: 0.2 };
/** Semua yang basah, tempat yang tidak bisa dijadikan lahan atau ditaruhi barang. */
export const BASAH = [...Object.values(AIR), ...ALUR.map(({ n, w }) => ({ n, r: w + 0.08 })), { n: PANAS.n, r: PANAS.r + 0.2 }];
export const MULAI = { orang: letak(HALAMAN.rumah, 0.9, 1.75), awan: letak(HALAMAN.sawah, -3.2, 0.9) };
export const PINTU = letak(HALAMAN.rumah, 0.62, 1.32);
/** Oyen duduk di samping pintu sesudah dia tinggal di rumah Kakek. putar: arah hadapnya. */
export const OYEN = { n: letak(HALAMAN.rumah, 1.56, 1.24), x: 1.56, z: 1.24, putar: 0.2 };
/** Tempat berdiri waktu memasak, di depan pawon. */
export const DAPUR = letak(HALAMAN.rumah, -1.14, 2.62);
/** Tempat berdiri waktu ganti baju, di depan lemari Kakek. Lemarinya di halaman karena tidak muat lewat pintu. putar: arah hadapnya, sama dengan lemarinya. */
export const CERMIN = { n: letak(HALAMAN.rumah, -0.2 + Math.sin(-0.25) * 0.84, 3.4 + Math.cos(-0.25) * 0.84), lemari: letak(HALAMAN.rumah, -0.2, 3.4), putar: -0.25 };
/** Kerbau tidur di tepi sawah. Dulu di sebelah kiri, tapi di situ dia menutupi pemain yang sedang ganti baju. */
export const KERBAU = [1.3, 3.55];
/** Dermaga di danau: papan yang menjorok ke air. x tengahnya, dari dan ke: ujung air dan ujung darat, lebar: setengahnya. */
export const DERMAGA = { x: 0.1, dari: 1.0, ke: 2.8, lebar: 0.33, tinggi: 0.17, n: letak(HALAMAN.danau, 0.1, 1.22) };
/** Tempat berdiri waktu membakar ikan, di depan panggangan dan dekat dermaga. */
export const BAKARAN = letak(HALAMAN.danau, -1.25, 3.24);
/** Tempat berdiri di depan warung Kakek, di jalan setapak. */
export const JAGA = letak(HALAMAN.warung, -0.1, 1.5);
/** LADANG: tempat berdiri di pojok kebun, di pinggir jalan setapak, di antara rak bibit dan peti kiriman. Kurir pasar mendarat di KURIR. */
export const LADANG = letak(HALAMAN.kebun, 1.42, 0.24), RAK = letak(HALAMAN.kebun, 1.12, -0.62), PETI = letak(HALAMAN.kebun, 1.12, 1.02), MENDARAT = letak(HALAMAN.kebun, 2.35, 0.75);
/** Kandang ayam yang belum sempat diselesaikan Kakek. Pemain sendiri yang membangunnya, dan boleh memindahkannya. */
export const KANDANG_KAKEK = { n: letak(HALAMAN.kandang, -0.56, 0.04), a: 0.12 };
/** Letak di atas dermaga [x, z], atau null kalau di luarnya. */
export const diDermaga = (n) => { if (jarak(n, HALAMAN.danau) > 3.2) return null; const [x, z] = lokal(HALAMAN.danau, n); return Math.abs(x - DERMAGA.x) <= DERMAGA.lebar + 0.02 && z > DERMAGA.dari - 0.05 && z < DERMAGA.ke ? [x, z] : null; };
/** Tempat parkir bajaj Kakek, dan tempat berdiri di sebelahnya. */
export const BAJAJ = { n: letak(HALAMAN.rumah, -4.1, -1.35), putar: 0.7, raih: letak(HALAMAN.rumah, -3.62, -0.42), lingkar: [[-4.34, -1.55, 0.34], [-3.96, -1.15, 0.34], [-3.62, -0.42, 0.3]].map(([x, z, r]) => ({ n: letak(HALAMAN.rumah, x, z), r })) };
/** Rumah tiap tetangga: tiga pemilik jemuran, lalu penjaga pos ronda. Sejak 30 Desember 2026 mereka bepergian, jadi letaknya sekarang ditanyakan ke di() pada tetangga/letak.js. */
export const TETANGGA = [...JEMURAN3.map((j) => j.orang), HALAMAN.ronda];
/** Tempat tetangga bepergian. di: tempat berdiri tiap tetangga, urut seperti TETANGGA, dan kosong untuk yang tidak pernah ke sana. lihat: yang dipandang waktu berdiri. gaya: yang dikerjakan di sana. TURUN: tempat Pak Ujang turun dari posnya. */
export const TURUN = t('ronda', 0, 1.35), SINGGAH = {
  warung: { di: [t('warung', 1.0, 1.95), t('warung', 1.6, 2.05), t('warung', 2.15, 1.75), t('warung', 0.45, 2.4)], lihat: HALAMAN.warung, gaya: 'ngobrol' },
  ronda: { di: [t('ronda', 0.55, 2.0), t('ronda', -0.62, 2.05), t('ronda', 1.25, 2.1), HALAMAN.ronda], lihat: HALAMAN.ronda, gaya: 'ngobrol' },
  danau: { di: [t('danau', 1.62, 2.15), t('danau', 2.62, 0.55), t('danau', 2.22, 1.45), t('danau', -2.32, 0.72)], lihat: HALAMAN.danau, gaya: 'pandang' },
  kebun: { di: [t('kebun', 0.5, 2.6), t('kebun', -0.45, 3.2), t('kebun', 0.02, 2.95), t('kebun', 1.12, 2.2)], lihat: HALAMAN.kebun, gaya: 'pandang' },
  padang: { di: [null, t('padang', 0.6, -0.55), null, null], lihat: t('padang', 1.6, 0.2), gaya: 'petik' }, teh: { di: [null, t('teh', 0.42, -2.75), null, null], lihat: t('teh', 0.85, -1.6), gaya: 'petik' }, telaga: { di: [null, null, t('telaga', -0.95, -3.0), null], lihat: HALAMAN.telaga, gaya: 'pandang' },
  // Bertamu ke rumah tetangga lain. Yang punya rumah tetap di tempatnya sendiri.
  tuti: { di: [JEMURAN3[0].orang, t('sawah', 0.02, -3.4), t('sawah', 0.05, -2.72), t('sawah', 1.35, -2.55)], lihat: t('sawah', 0.7, -2.6), gaya: 'ngobrol' }, nining: { di: [t('bukit', 2.5, 0.42), JEMURAN3[1].orang, t('bukit', 2.38, 1.12), t('bukit', 1.2, 0.98)], lihat: t('bukit', 1.85, 1.0), gaya: 'ngobrol' }, ratmi: { di: [t('pantai', -2.35, 0.95), t('pantai', -1.0, 1.25), JEMURAN3[2].orang, t('pantai', -2.25, 1.55)], lihat: t('pantai', -1.65, 1.35), gaya: 'ngobrol' },
};
/** Tempat tumpeng waktu tiap tetangga berulang tahun, di tengah tempat tamunya berdiri. */
export const MEJA = [SINGGAH.tuti.lihat, SINGGAH.nining.lihat, SINGGAH.ratmi.lihat, t('ronda', 0.35, 1.45)];
/** Hasil alam yang bisa dipungut dengan melewatinya, dan tumbuh lagi beberapa hari kemudian: { id, j: jenis, n, putar, skala, r: batang yang tidak bisa dilewati }. */
export const TITIK = [
  ...[['hutan', -2.2, -2.0], ['hutan', 1.95, 1.4], ['hutan', -1.7, 2.9], ['beringin', 1.15, -0.25], ['beringin', 0.45, 1.0], ['beringin', -0.55, -1.15], ['pinus', 1.5, 0.45], ['pinus', -2.3, -2.4]].map((q) => ['jamur', ...q]), ...[['matahari', -1.9, 0.6], ['matahari', 0.1, 0.65], ['matahari', 2.0, 0.7]].map((q) => ['madu', ...q, 0.12]),
  ...[[-0.85, -1.1], [0.85, -1.1], [-1.75, -0.9], [-0.85, 0], [0.85, 0], [-1.8, 0.1], [1.8, 0], [-0.85, 1.1], [0.85, 1.1], [1.8, 1.05]].map((q) => ['kopi', 'kopi', ...q]), ...[[2.6, 1.0], [-2.2, 1.5], [-2.8, -2.1], [0.7, -2.2]].map((q) => ['limau', 'savana', ...q, 0.13]),
  ...[['panas', 0.7, -2.1], ['panas', -2.9, 2.0], ['panas', 2.6, 0.3], ['kawah', 2.75, -0.6], ['kawah', -2.7, -0.6]].map((q) => ['jahe', ...q]), ...[[-1.85, 0.85], [0, 1.25], [1.9, 0.95], [0.65, -0.65], [-1.8, -0.65]].map((q) => ['rebung', 'bambu', ...q]),
  ...[[3.55, -0.4], [2.2, 2.75], [-1.1, 3.45], [-3.6, 0.3], [-2.4, -2.6]].map((q) => ['kelapa', 'laguna', ...q]), ...[[0.5, 3.5], [-2.5, 2.5], [-3.3, -1.3], [2.8, 2.15], [-1.5, -3.2], [3.0, -1.9]].map((q) => ['kerang', 'laguna', ...q]),
  ...SEMAK_TEH.filter((q) => q[2]).map(([x, z]) => ['teh', 'teh', x, z, 0.33]), ...[[1.54, 0.8], [-1.48, 0.92], [-1.55, -0.75], [1.4, -1.03]].map((q) => ['teratai', 'telaga', ...q]),
].map(([j, h, x, z, r = 0], i) => ({ id: `${h}:${x}:${z}`, j, h, n: letak(HALAMAN[h], x, z), putar: i * 1.7, skala: 0.94 + (i % 3) * 0.07, r })).concat([9, 26, 38, 57, 67].map((i, k) => { const { n, w } = ALUR[i], u = satukan(silang(tambah(ALUR[i + 1].n, ALUR[i - 1].n, -1), n)); return { id: `sungai:${i}`, j: 'liat', h: 'sungai', n: satukan(tambah(n, u, ((k % 2 ? 1 : -1) * (w + 0.3)) / R)), putar: k * 2, skala: 1, r: 0 }; }));
/** Yang ditempati bangunan dan benda besar di BENDA. h: halamannya. */
export const LINGKAR = BENDA.flatMap(([, h, x, z, { r, lingkar }]) => (lingkar ? lingkar.map(([a, b, c]) => ({ n: letak(HALAMAN[h], x + a, z + b), r: c, h })) : r ? [{ n: letak(HALAMAN[h], x, z), r, h }] : []));
/** Halaman yang ditambahkan belakangan di sisi bawah planet. Simpanan dari sebelum itu bisa saja punya bangunan di tempatnya. */
export const LIAR = ['teh', 'telaga', 'curug', 'kopi', 'candi', 'panas', 'matahari', 'beringin', 'savana', 'pinus', 'kawah', 'bambu', 'laguna'];
/** Lingkaran yang tidak bisa dilewati: { n, r }. Tiang jemuran ikut. Pohon dan batu tidak ada di sini, karena bisa hilang. Mintalah ke alam/aturan.js. Tetangga juga tidak ada, karena mereka bepergian. Mintalah ke tetangga/aturan.js. */
export const HALANGAN = [
  ...LINGKAR, ...TITIK.filter((q) => q.r), ...Object.values(AIR).map(({ n, r }) => ({ n, r, air: true })), ...ALIRAN,
  ...JEMURAN3.flatMap((j) => [-0.95, 0.95].map((s) => ({ n: letak(HALAMAN[j.h], j.x + s * Math.cos(j.putar), j.z - s * Math.sin(j.putar)), r: 0.1 }))),
];
/** Pohon di planet: { id: tetap sama walau urutannya berubah, j: jenis, n, r, putar, skala, h: halamannya }. Kelapa yang condong ke kiri cukup diputar, dan tingginya lewat skala. */
export const POHON = POHONNYA.map(([j, h, x, z, { putar = 0, skala = 1, r, isi: [tinggi, condong] = [2.3, 1] }]) => ({ id: `${h}:${x}:${z}`, j, h, n: letak(HALAMAN[h], x, z), r, putar: putar + (condong < 0 ? Math.PI : 0), skala: j === 'kelapa' ? (skala * tinggi) / 2.3 : skala }));
/** Batu waktu planetnya masih baru: di padang, dan yang lebih banyak di lembah. Batunya bisa dipecah, dan yang baru muncul di dua tempat ini. */
export const BATU = [['padang', -1.0, -3.0, 0.34], ['padang', -0.6, -2.9, 0.2], ['padang', 0.8, -3.0, 0.26], ['padang', 2.7, -2.4, 0.3], ['padang', -3.0, -1.2, 0.4], ['padang', 0.2, -1.0, 0.2], ['padang', 1.4, 0.6, 0.3], ['padang', -1.3, 0.9, 0.24],
  ['lembah', 0.1, -0.2, 0.42], ['lembah', -1.2, -0.9, 0.28], ['lembah', 1.3, -0.8, 0.34], ['lembah', 0.9, 0.9, 0.24], ['lembah', -1.0, 0.8, 0.36], ['lembah', -2.2, 0.1, 0.22], ['lembah', 2.3, 0.4, 0.3], ['lembah', 0.2, -1.9, 0.26]].map(([h, x, z, r]) => ({ n: letak(HALAMAN[h], x, z), r }));
/** Yang cukup tinggi untuk ditabrak awan. */
export const GUNUNG = { n: HALAMAN.gunung, r: 1.55 }, PUNCAK = [GUNUNG, { n: letak(HALAMAN.curug, -0.9, -2.5), r: 0.9 }, { n: letak(HALAMAN.curug, 0.9, -2.5), r: 0.9 }];
