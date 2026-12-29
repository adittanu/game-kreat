// Isi planet: tempat, benda, dan yang menghalangi jalan. Dipakai aturan dan gambar, jadi yang terlihat selalu sama dengan yang ditabrak.
import { arah, jarak, letak, lokal } from './ruang.js';
// Bangunannya di belahan atas. Hutan dan lembah batu ada di sekitar khatulistiwa, dan di bawahnya sengaja kosong untuk kegiatan berikutnya. Planetnya dibesarkan dua kali pada 28 Desember 2026 karena layarnya bikin pusing, dan jarak antartempatnya dipertahankan.
export const HALAMAN = { sawah: arah(18.5, -6), rumah: arah(15, -92), gunung: arah(23, 162), kebun: arah(35, 26), kolam: arah(41, -26), warung: arah(22.5, 56), ronda: arah(34, 78), padang: arah(67, -22), kandang: arah(31, -64), danau: arah(58, 176), bukit: arah(36, -128), pantai: arah(42, 132), hutan: arah(92, 8), lembah: arah(94, 58) };
const t = (h, x, z) => letak(HALAMAN[h], x, z);
/** Jalan setapak yang menghubungkan semua halaman, termasuk ke danau di balik gunung. Tidak bisa dijadikan lahan. */
export const JALUR = [
  { lebar: 0.44, tinggi: 0.055, titik: [t('rumah', 0.62, 1.25), t('rumah', 1.5, 1.75), t('sawah', -2.35, 0.3), t('sawah', -2.3, 2.3), t('sawah', 0, 2.55), t('sawah', 2.3, 2.4), t('warung', -0.6, 1.2), t('warung', 0.9, 1.3), t('ronda', -0.4, 1.4), t('ronda', 1.2, 1.5), t('ronda', 3.6, 1.1), t('pantai', -1.9, 1.7), t('pantai', 0.2, 1.75), t('danau', -2.9, -1.6)] },
  { titik: [t('sawah', -2.3, 2.3), t('kandang', 1.0, 0.9), t('kandang', 0.3, 1.4), t('kolam', -1.9, 0.2)] }, { titik: [t('sawah', 2.3, 2.4), t('kebun', 1.75, -0.4), t('kebun', 1.6, 1.4), t('kebun', 0.4, 2.3)] },
  { titik: [t('rumah', 0.62, 1.25), t('rumah', -0.6, 2.1), t('bukit', 1.6, -0.9), t('bukit', 0.2, 1.4), t('danau', 2.9, -1.3)] }, { titik: [t('danau', 2.9, -1.3), t('danau', 2.95, 0.6), t('danau', 1.85, 2.5), t('danau', 0.75, 3.15), t('danau', 0.1, 2.75)] }, { titik: [t('danau', -2.9, -1.6), t('danau', -2.95, 0.9), t('danau', -2.5, 2.6), t('danau', -1.3, 3.36), t('danau', 0.1, 3.05)] },
].map((j) => ({ lebar: 0.38, tinggi: 0.05, ...j }));
// [jenis, halaman, x, z, { putar, skala, r: jari-jari yang tidak bisa dilewati, isi: pilihan bentuk }]
export const BENDA = [
  ['joglo', 'rumah', 0, 0, { putar: 0.45, skala: 1.02, r: 1.22 }], ['sumur', 'rumah', 1.85, 0.2, { putar: 0.3, skala: 0.86, r: 0.42 }], ['pawon', 'rumah', -1.62, 1.72, { putar: 0.5, skala: 0.92, r: 0.62 }], ['lemari', 'rumah', -0.2, 3.4, { putar: -0.25, r: 0.4 }],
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
];
// Pohon, dengan susunan yang sama. Bisa ditebang dan tumbuh lagi, jadi dipisah dari bangunannya. Hutannya ditambahkan pada 29 Desember 2026 bersama kapaknya.
const POHONNYA = [
  ['pisang', 'rumah', -1.9, 0.4, { skala: 1.1, r: 0.16 }], ['pisang', 'rumah', -2.75, 1.5, { putar: 2, skala: 0.9, r: 0.16 }], ['kelapa', 'rumah', 0.3, -1.95, { isi: [2.7, -1], r: 0.16 }], ['mangga', 'rumah', 2.2, -1.5, { skala: 0.95, r: 0.2 }], ['mangga', 'gunung', -2.9, 0.9, { skala: 0.8, r: 0.18 }], ['mangga', 'gunung', 2.9, 0.4, { skala: 0.9, putar: 2, r: 0.18 }], ['kelapa', 'warung', 1.6, -0.5, { isi: [2.3, 1], r: 0.16 }], ['pisang', 'kandang', -2.1, 0.8, { skala: 0.85, r: 0.15 }], ['bambu', 'ronda', 1.75, -0.6, { skala: 0.95, r: 0.4 }], ['pisang', 'ronda', -1.75, -0.9, { r: 0.16 }], ['mangga', 'ronda', 2.4, 3.2, { skala: 0.8, r: 0.18 }], ['kelapa', 'bukit', -2.4, 0.6, { isi: [2.3, -1], r: 0.16 }], ['bambu', 'pantai', 2.6, 0.5, { skala: 0.85, r: 0.36 }], ['kelapa', 'pantai', -1.7, -1.3, { isi: [2.2, 1], r: 0.16 }], ['kelapa', 'danau', -3.1, 0.2, { isi: [2.4, -1], r: 0.16 }], ['kelapa', 'danau', 3.1, -0.4, { isi: [2.1, 1], r: 0.16 }], ['bambu', 'danau', 2.5, 2.0, { skala: 0.75, r: 0.34 }], ['flamboyan', 'padang', -2.2, -2.6, { skala: 1.1, r: 0.2 }], ['flamboyan', 'padang', 1.9, -2.3, { putar: 1.2, skala: 0.85, r: 0.18 }],
  ['mangga', 'hutan', 0.2, -0.3, { skala: 1.05, r: 0.2 }], ['flamboyan', 'hutan', -1.7, -1.1, { skala: 0.95, putar: 0.6, r: 0.2 }], ['bambu', 'hutan', 1.9, -1.2, { skala: 0.9, r: 0.38 }], ['kelapa', 'hutan', -0.5, -2.3, { isi: [2.6, 1], r: 0.16 }], ['pisang', 'hutan', 1.3, 0.9, { putar: 1, r: 0.16 }], ['mangga', 'hutan', -1.4, 0.9, { skala: 0.85, putar: 2.4, r: 0.19 }],
  ['kelapa', 'hutan', 3.1, 0.3, { isi: [2.2, -1], r: 0.16 }], ['pisang', 'hutan', -2.9, 0.1, { putar: 3, skala: 0.95, r: 0.16 }], ['bambu', 'hutan', -2.7, 1.9, { skala: 0.8, r: 0.35 }], ['mangga', 'hutan', 0.4, 2.3, { skala: 0.95, putar: 4, r: 0.2 }], ['flamboyan', 'hutan', 2.6, 2.1, { skala: 0.85, putar: 2, r: 0.18 }], ['kelapa', 'hutan', 1.1, -2.9, { isi: [2.4, -1], r: 0.16 }],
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
/** LADANG: tempat berdiri di pojok kebun, di pinggir jalan setapak, di antara rak bibit dan peti kiriman. Kurir pasar mendarat di KURIR. */
export const LADANG = letak(HALAMAN.kebun, 1.42, 0.24), RAK = letak(HALAMAN.kebun, 1.12, -0.62), PETI = letak(HALAMAN.kebun, 1.12, 1.02), MENDARAT = letak(HALAMAN.kebun, 2.35, 0.75);
/** Kandang ayam yang belum sempat diselesaikan Kakek. Pemain sendiri yang membangunnya, dan boleh memindahkannya. */
export const KANDANG_KAKEK = { n: letak(HALAMAN.kandang, -0.56, 0.04), a: 0.12 };
/** Letak di atas dermaga [x, z], atau null kalau di luarnya. */
export const diDermaga = (n) => { if (jarak(n, HALAMAN.danau) > 3.2) return null; const [x, z] = lokal(HALAMAN.danau, n); return Math.abs(x - DERMAGA.x) <= DERMAGA.lebar + 0.02 && z > DERMAGA.dari - 0.05 && z < DERMAGA.ke ? [x, z] : null; };
/** Yang bisa dikasih masakan: tiga pemilik jemuran, lalu penjaga pos ronda. */
export const TETANGGA = [...JEMURAN3.map((j) => j.orang), HALAMAN.ronda];
/** Lingkaran yang tidak bisa dilewati: { n, r }. Tiang jemuran dan pemiliknya ikut. Pohon dan batu tidak ada di sini, karena bisa hilang. Mintalah ke alam/aturan.js. */
export const HALANGAN = [
  ...BENDA.filter((b) => b[4].r).map(([, h, x, z, o]) => ({ n: letak(HALAMAN[h], x, z), r: o.r })), ...Object.values(AIR).map(({ n, r }) => ({ n, r, air: true })),
  ...JEMURAN3.flatMap((j) => [-0.95, 0.95].map((s) => ({ n: letak(HALAMAN[j.h], j.x + s * Math.cos(j.putar), j.z - s * Math.sin(j.putar)), r: 0.1 }))), ...JEMURAN3.map((j) => ({ n: j.orang, r: 0.26 })),
];
/** Pohon di planet: { id: tetap sama walau urutannya berubah, j: jenis, n, r, putar, skala, h: halamannya }. Kelapa yang condong ke kiri cukup diputar, dan tingginya lewat skala. */
export const POHON = POHONNYA.map(([j, h, x, z, { putar = 0, skala = 1, r, isi: [tinggi, condong] = [2.3, 1] }]) => ({ id: `${h}:${x}:${z}`, j, h, n: letak(HALAMAN[h], x, z), r, putar: putar + (condong < 0 ? Math.PI : 0), skala: j === 'kelapa' ? (skala * tinggi) / 2.3 : skala }));
/** Batu waktu planetnya masih baru: di padang, dan yang lebih banyak di lembah. Batunya bisa dipecah, dan yang baru muncul di dua tempat ini. */
export const BATU = [['padang', -1.0, -3.0, 0.34], ['padang', -0.6, -2.9, 0.2], ['padang', 0.8, -3.0, 0.26], ['padang', 2.7, -2.4, 0.3], ['padang', -3.0, -1.2, 0.4], ['padang', 0.2, -1.0, 0.2], ['padang', 1.4, 0.6, 0.3], ['padang', -1.3, 0.9, 0.24],
  ['lembah', 0.1, -0.2, 0.42], ['lembah', -1.2, -0.9, 0.28], ['lembah', 1.3, -0.8, 0.34], ['lembah', 0.9, 0.9, 0.24], ['lembah', -1.0, 0.8, 0.36], ['lembah', -2.2, 0.1, 0.22], ['lembah', 2.3, 0.4, 0.3], ['lembah', 0.2, -1.9, 0.26]].map(([h, x, z, r]) => ({ n: letak(HALAMAN[h], x, z), r }));
export const GUNUNG = { n: HALAMAN.gunung, r: 1.55 };
