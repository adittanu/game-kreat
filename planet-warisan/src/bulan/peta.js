// Isi bulan: letak kawasan, bangunan, kawah, dan jejaknya. Besarnya sama dengan planet Kakek, jadi semua hitungan di ruang.js tetap berlaku. Setelah mengubahnya: node tools/tes-bulan.mjs
import { R, arah, jarak, letak, lengkung } from '../ruang.js'; const { min, max } = Math;
/** Tengah tiap kawasan. darat: tempat bajajnya mendarat. gelap: sisi yang tidak pernah kena matahari. */
export const TEMPAT = { darat: arah(38, 0), bengkel: arah(26, 27), anteh: arah(25, -31), lembah: arah(61, 17), kawah: arah(57, -43), gelap: arah(99, -11), laut: arah(71, 62), palapa: arah(84, -76), belakang: arah(76, 172) };
/** Mataharinya diam, karena di bulan satu hari lamanya sebulan. */
export const SURYA = arah(8, 150);
const t = (h, x, z) => letak(TEMPAT[h], x, z);
/* [jenis, kawasan, kanan, depan, { putar, skala, r: yang tidak bisa dilewati, lingkar: kalau bentuknya tidak bulat }]. Bentuknya di isi.js. */
export const BENDA = [
  ['bengkel', 'bengkel', 0, 0, { putar: -0.3, lingkar: [[-0.55, 0, 0.72], [0.5, 0.05, 0.62]] }], ['tungku', 'bengkel', 1.45, 0.62, { putar: -0.5, r: 0.36 }], ['paron', 'bengkel', 0.62, 1.12, { putar: 0.2, r: 0.2 }], ['antena', 'bengkel', -1.55, -0.85, { putar: 0.6, r: 0.24 }], ['lampuBulan', 'bengkel', -1.3, 1.25, { r: 0.08 }], ['peti', 'bengkel', 1.62, -0.42, { putar: 0.3, r: 0.26 }],
  ['rumahAnteh', 'anteh', 0, 0, { putar: 0.35, r: 0.95 }], ['tenun', 'anteh', 1.42, 0.72, { putar: -0.35, r: 0.42 }], ['lampuBulan', 'anteh', -1.35, 1.05, { r: 0.08 }], ['jemurKain', 'anteh', -1.65, -0.45, { putar: 0.5, lingkar: [[-0.5, 0, 0.1], [0.5, 0, 0.1]] }],
  ['lampuBulan', 'darat', 1.55, -0.95, { r: 0.08 }], ['bendera', 'laut', 0, -0.4, { r: 0.1 }], ['kursiKakek', 'laut', 0.85, 0.35, { putar: -0.5, r: 0.28 }],
  ['satelit', 'palapa', 0, 0, { putar: 0.5, lingkar: [[-0.62, 0, 0.42], [0.3, 0, 0.6]] }], ['tiang', 'belakang', 0, 0, { r: 0.5 }],
  ['kristalBesar', 'gelap', -1.7, -1.5, { r: 0.5 }], ['kristalBesar', 'gelap', 2.5, 0.4, { putar: 1.4, skala: 0.8, r: 0.4 }], ['kristalBesar', 'gelap', 0.4, 2.9, { putar: 2.7, skala: 0.9, r: 0.45 }], ['kristalBesar', 'gelap', -3.0, 1.4, { putar: 4, skala: 0.6, r: 0.3 }],
  ['batuBesar', 'lembah', -2.7, -1.1, { skala: 1, r: 0.55 }], ['batuBesar', 'lembah', 2.9, 1.3, { putar: 1.8, skala: 1.2, r: 0.65 }], ['batuBesar', 'lembah', -1.6, 3.0, { putar: 3, skala: 0.8, r: 0.44 }], ['batuBesar', 'kawah', -3.9, 0.6, { putar: 0.9, skala: 1.1, r: 0.6 }], ['batuBesar', 'kawah', 1.2, 4.2, { putar: 2.2, skala: 0.9, r: 0.5 }],
  ['batuBesar', 'laut', -2.6, 1.8, { putar: 1.1, skala: 0.7, r: 0.38 }], ['batuBesar', 'darat', -3.3, 1.9, { putar: 0.5, skala: 0.7, r: 0.38 }], ['batuBesar', 'darat', 3.4, 2.3, { putar: 2.6, skala: 0.9, r: 0.5 }], ['batuBesar', 'belakang', 3, -1, { putar: 0.3, skala: 1.3, r: 0.7 }], ['batuBesar', 'belakang', -2.6, 1.6, { putar: 2.1, skala: 1, r: 0.55 }], ['batuBesar', 'palapa', 2.6, -1.4, { putar: 1.5, skala: 0.8, r: 0.44 }],
].map(([jenis, h, x, z, o = {}]) => ({ jenis, n: t(h, x, z), putar: o.putar || 0, skala: o.skala || 1, r: o.r || 0, lingkar: o.lingkar, h, x, z }));
/** Bajaj Kakek yang sedang diparkir, dan tempat turun di sebelahnya. */
export const BAJAJ = { n: t('darat', -1.25, -0.35), putar: 0.55, turun: t('darat', 0.6, 0.8), raih: t('darat', -0.72, 0.42) };
export const UCUP = { n: t('bengkel', 0.05, 1.32), putar: 0.1 }, NINI = { n: t('anteh', 1.12, 1.42), putar: 0.35 };
/** Tempat duduk kucingnya waktu dia di rumah. */
export const TIKAR = t('anteh', 0.42, 1.62);
export const HALANGAN = [...BENDA.flatMap((b) => (b.lingkar ? b.lingkar.map(([x, z, r]) => ({ n: letak(b.n, x * Math.cos(b.putar) + z * Math.sin(b.putar), z * Math.cos(b.putar) - x * Math.sin(b.putar)), r })) : b.r ? [{ n: b.n, r: b.r }] : [])), ...[[-0.24, -0.16, 0.34], [0.12, 0.16, 0.32]].map(([x, z, r]) => ({ n: letak(BAJAJ.n, x, z), r })), { n: UCUP.n, r: 0.24 }, { n: NINI.n, r: 0.26 }];

/* Kawah: [tengah, jari-jari bibirnya]. Dasarnya sedikit cekung dan bibirnya naik, jadi permukaannya tidak pernah jauh lebih rendah dari planet biasa. */
export const KAWAH = [[t('kawah', 0, 0), 3], [t('gelap', 0.2, 0.3), 3.6], [t('belakang', 0, 0), 3.4], [arah(50, 40), 1.35], [arah(12, -150), 1.9], [arah(44, -78), 1.5], [arah(46, 82), 1.7], [arah(80, 32), 1.5], [arah(78, -38), 1.2], [arah(96, 40), 2.2], [arah(60, 115), 2.0], [arah(98, 100), 1.8], [arah(60, -115), 2.2], [arah(110, -60), 2.4], [arah(124, 20), 2.3], [arah(136, 120), 3], [arah(130, -130), 2.7], [arah(158, -20), 2.2], [arah(100, 150), 1.5], [arah(104, -160), 1.7], [arah(38, 130), 1.4], [arah(52, 158), 1.3], [arah(40, -140), 1.3], [t('lembah', 0.6, 0.4), 1.1]].map(([n, r]) => ({ n, r }));
/** Tanah yang membukit pelan. */
const BUKIT = [[arah(50, -12), 1.8, 0.16], [arah(68, -8), 2.4, 0.3], [arah(76, 6), 2, 0.22], [arah(30, 75), 2.4, 0.34], [arah(62, 88), 2.2, 0.26], [arah(38, -100), 2.4, 0.32], [arah(82, -56), 2.2, 0.28], [arah(112, 12), 2.4, 0.3], [arah(60, 145), 2.2, 0.28], [arah(120, -100), 3, 0.4], [arah(120, 70), 3, 0.36], [arah(150, 60), 3, 0.4]].map(([n, r, h]) => ({ n, r, h }));
const halus = (x) => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
/** Tinggi tanah di n, dalam satuan planet. Bangunan berdiri di tanah yang diratakan. */
const RATA = [...['bengkel', 'anteh', 'darat', 'laut', 'palapa'].map((h) => ({ n: TEMPAT[h], r: h === 'laut' ? 1.6 : 2.1 }))];
export function tinggi(n) {
  let h = 0; for (const k of KAWAH) { const d = jarak(n, k.n) / k.r; if (d > 1.6) continue; const bibir = min(0.3, 0.1 + k.r * 0.07); h += d < 1 ? -0.09 + (bibir + 0.09) * halus((d - 0.45) / 0.55) : bibir * (1 - halus((d - 1) / 0.6)); }
  for (const b of BUKIT) { const d = jarak(n, b.n) / b.r; if (d < 1) h += b.h * (1 - halus(d)); } let rata = 1; for (const q of RATA) rata = min(rata, halus((jarak(n, q.n) - q.r) / 0.9)); return max(-0.1, h) * rata;
}
/** Jejak kaki yang menuntun dari tempat mendarat ke tiap kawasan. */
export const JEJAK = [[TEMPAT.darat, t('bengkel', -0.7, 2.6), t('bengkel', 0.3, 2)], [TEMPAT.darat, t('anteh', 2.2, 2.6), t('anteh', 1.3, 2.2)], [t('darat', 0.2, 0.9), t('darat', 0.9, 3), t('lembah', -0.9, -2.4)], [t('darat', -0.3, 1), t('darat', -2.2, 2.7), t('kawah', 2.9, -1.6)], [t('lembah', -1.2, 1.6), t('lembah', -2.6, 4.4), t('gelap', 0.6, -4.2)], [t('bengkel', 1.9, 2.4), t('laut', -3.4, -4.6), t('laut', -0.6, -0.1)], [t('kawah', -2.6, 2.4), t('palapa', 3, -1.6), t('palapa', 1.1, 0.6)]].map((L) => lengkung(L, 0.36));
export { R };
