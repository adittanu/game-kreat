// Isi planet: tempat, benda, dan yang menghalangi jalan. Dipakai aturan dan gambar, jadi yang terlihat selalu sama dengan yang ditabrak.
import { arah, jarak, letak, lokal } from './ruang.js';
// Semuanya di belahan atas. Separuh bawah planet sengaja kosong untuk kegiatan berikutnya. Planetnya dibesarkan dua kali pada 28 Desember 2026 karena layarnya bikin pusing, dan jarak antartempatnya dipertahankan.
export const HALAMAN = { sawah: arah(18.5, -6), rumah: arah(15, -92), gunung: arah(23, 162), kebun: arah(35, 26), kolam: arah(41, -26), warung: arah(22.5, 56), ronda: arah(34, 78), gersang: arah(67, -22), kandang: arah(31, -64), danau: arah(58, 176), bukit: arah(36, -128), pantai: arah(42, 132) };
export const PETAK = { n: 4, jarak: 0.98 };
export const LETAK_PETAK = Array.from({ length: PETAK.n ** 2 }, (_, k) => letak(HALAMAN.sawah, ((k % PETAK.n) - 1.5) * PETAK.jarak, (Math.floor(k / PETAK.n) - 1.5) * PETAK.jarak));
// [jenis, halaman, x, z, { putar, skala, r: jari-jari yang tidak bisa dilewati, isi: pilihan bentuk }]
export const BENDA = [
  ['joglo', 'rumah', 0, 0, { putar: 0.45, skala: 1.02, r: 1.22 }], ['sumur', 'rumah', 1.85, 0.2, { putar: 0.3, skala: 0.86, r: 0.42 }], ['pisang', 'rumah', -1.9, 0.4, { skala: 1.1, r: 0.16 }], ['pawon', 'rumah', -1.62, 1.72, { putar: 0.5, skala: 0.92, r: 0.62 }], ['pisang', 'rumah', -2.75, 1.5, { putar: 2, skala: 0.9, r: 0.16 }], ['kelapa', 'rumah', 0.3, -1.95, { isi: [2.7, -1], r: 0.16 }], ['mangga', 'rumah', 2.2, -1.5, { skala: 0.95, r: 0.2 }], ['lemari', 'rumah', -0.2, 3.4, { putar: -0.25, r: 0.4 }],
  ['gunung', 'gunung', 0, 0, { r: 2.45 }], ['mangga', 'gunung', -2.9, 0.9, { skala: 0.8, r: 0.18 }], ['mangga', 'gunung', 2.9, 0.4, { skala: 0.9, putar: 2, r: 0.18 }], ['semak', 'gunung', 2.2, 1.9, { r: 0 }],
  ['warung', 'warung', 0, 0, { putar: -0.25, r: 0.95 }], ['kelapa', 'warung', 1.6, -0.5, { isi: [2.3, 1], r: 0.16 }], ['semak', 'warung', 1.3, 0.75, { isi: ['#5fb848', '#ffd23e'], r: 0 }],
  ['kandang', 'kandang', -0.4, -0.2, { putar: 0.3, skala: 1.05, r: 0.55 }], ['pisang', 'kandang', -1.3, 0.75, { skala: 0.85, r: 0.15 }], ['semak', 'kandang', -1.5, -0.9, { r: 0 }],
  ['posRonda', 'ronda', 0, 0, { putar: -0.1, r: 0.9 }], ['bambu', 'ronda', 1.75, -0.6, { skala: 0.95, r: 0.4 }], ['pisang', 'ronda', -1.75, -0.9, { r: 0.16 }], ['semak', 'ronda', 1.7, 1.0, { isi: ['#4fa84a', null], r: 0 }], ['rumah', 'ronda', 2.5, -2.5, { putar: -0.3, isi: ['#8fd0a4'], r: 0.78 }], ['rumah', 'ronda', 0.2, 5.4, { putar: 0.1, isi: ['#f2a0a0'], r: 0.78 }], ['mangga', 'ronda', 2.4, 3.2, { skala: 0.8, r: 0.18 }],
  ['orangSawah', 'sawah', 2.45, 0.5, { skala: 0.95, r: 0.12 }], ['semak', 'sawah', -2.7, 1.5, { isi: ['#6cc04a', '#ffd23e'], r: 0 }],
  ['rumah', 'bukit', -1.5, -0.5, { putar: 0.35, isi: ['#f7c67a', '#b84c30'], r: 0.78 }], ['kelapa', 'bukit', -2.4, 0.6, { isi: [2.3, -1], r: 0.16 }], ['semak', 'bukit', 1.5, 1.2, { r: 0 }],
  ['rumah', 'pantai', 1.5, -0.6, { putar: -0.35, isi: ['#9fc4ee', '#cf5a36'], r: 0.78 }], ['bambu', 'pantai', 2.6, 0.5, { skala: 0.85, r: 0.36 }], ['kelapa', 'pantai', -1.7, -1.3, { isi: [2.2, 1], r: 0.16 }],
  ['kelapa', 'danau', -3.1, 0.2, { isi: [2.4, -1], r: 0.16 }], ['kelapa', 'danau', 3.1, -0.4, { isi: [2.1, 1], r: 0.16 }], ['bambu', 'danau', 2.5, 2.0, { skala: 0.75, r: 0.34 }], ['semak', 'danau', -2.5, 1.7, { isi: ['#5fb848', '#ff8ab0'], r: 0 }], ['panggangan', 'danau', -1.32, 2.52, { putar: 0.12, skala: 0.95, r: 0.42 }],
  ['pohonMati', 'gersang', -2.2, -2.6, { skala: 1.1, r: 0.14 }], ['pohonMati', 'gersang', 1.9, -2.3, { putar: 1.2, skala: 0.85, r: 0.14 }], ['pohonMati', 'gersang', 0.4, 1.6, { putar: 2.6, r: 0.14 }],
];
export const JEMURAN3 = [
  { h: 'sawah', x: 1.95, z: -3.3, putar: -0.12, siapa: 0, ix: -1.25, iz: 0.2 }, { h: 'bukit', x: 0.55, z: 0.2, putar: 0.3, siapa: 1, ix: 1.3, iz: 0.3 }, { h: 'pantai', x: -0.35, z: 0.5, putar: -0.3, siapa: 2, ix: -1.3, iz: 0.35 },
].map((j) => ({ ...j, n: letak(HALAMAN[j.h], j.x, j.z), orang: letak(HALAMAN[j.h], j.x + j.ix, j.z + j.iz) }));
export const AIR = { kolam: { n: HALAMAN.kolam, r: 1.12 }, danau: { n: HALAMAN.danau, r: 2.05 } };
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
/** Letak di atas dermaga [x, z], atau null kalau di luarnya. */
export const diDermaga = (n) => { if (jarak(n, HALAMAN.danau) > 3.2) return null; const [x, z] = lokal(HALAMAN.danau, n); return Math.abs(x - DERMAGA.x) <= DERMAGA.lebar + 0.02 && z > DERMAGA.dari - 0.05 && z < DERMAGA.ke ? [x, z] : null; };
/** Yang bisa dikasih masakan: tiga pemilik jemuran, lalu penjaga pos ronda. */
export const TETANGGA = [...JEMURAN3.map((j) => j.orang), HALAMAN.ronda];
/** Lingkaran yang tidak bisa dilewati: { n, r }. Tiang jemuran dan pemiliknya ikut. */
export const HALANGAN = [
  ...BENDA.filter((b) => b[4].r).map(([, h, x, z, o]) => ({ n: letak(HALAMAN[h], x, z), r: o.r })), ...Object.values(AIR).map(({ n, r }) => ({ n, r, air: true })),
  ...JEMURAN3.flatMap((j) => [-0.95, 0.95].map((s) => ({ n: letak(HALAMAN[j.h], j.x + s * Math.cos(j.putar), j.z - s * Math.sin(j.putar)), r: 0.1 }))), ...JEMURAN3.map((j) => ({ n: j.orang, r: 0.26 })),
];
/** Batu di tanah gersang: [x, z, besar]. Hanya gambar, tidak menghalangi. */
export const BATU = [[-1.0, -3.0, 0.34], [-0.6, -2.9, 0.2], [0.8, -3.0, 0.26], [2.7, -2.4, 0.3], [-3.0, -1.2, 0.4], [0.2, -1.0, 0.2], [1.4, 0.6, 0.3], [-1.3, 0.9, 0.24]];
export const GUNUNG = { n: HALAMAN.gunung, r: 1.55 };
