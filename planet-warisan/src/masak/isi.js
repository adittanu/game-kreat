// Bentuk semua isi dapur dari dekat. Satuannya jari-jari wajan. Titik nol di alasnya, kecuali disebut lain.
import * as THREE from 'three'; import { V, nada, putar } from '../bentuk.js'; import { API, WAJAN, lantai } from './aturan.js';
const P2 = Math.PI / 2, TAU = Math.PI * 2, SISI = [-1, 1], { sin, cos, floor, hypot } = Math;

/* Ruangan */
export function ruang(m) {
  const papan = ['#c98f58', '#bd8450', '#d39a62', '#c48a55']; for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) m.kotak(2.32, 0.16, 0.6, papan[(i * 3 + j * 5) % 4], [-9.3 + i * 2.34 + (j % 2) * 1.1, -0.08, -2.3 + j * 0.62], { beda: 0.05 });
  m.kotak(22, 0.5, 0.14, '#8f5a34', [0, -0.33, 2.02]); m.kotak(22, 6, 0.1, '#5b3a26', [0, -3.5, 1.8]);
  // Gorden kotak-kotak di bawah meja, seperti di dapur kampung.
  m.ruas([-9, -0.66, 1.98], [9, -0.66, 1.98], 0.03, 0.03, '#d9dee6', 6); const kain = ['#e8604a', '#f7ead0', '#f2a08c', '#d94f3c']; for (let i = 0; i < 64; i++) for (let j = 0; j < 9; j++) m.kotak(0.29, 0.3, 0.05, kain[(i % 2) * 2 + (j % 2) === 3 ? 1 : (i % 2) * 2 + (j % 2) === 0 ? 0 : 2], [-9 + i * 0.28, -0.8 - j * 0.3, 1.92 + (i % 3 === 1 ? 0.05 : 0), 0, i % 3 === 0 ? 0.32 : i % 3 === 2 ? -0.32 : 0, 0], { beda: 0.03 });
  // Dinding gedek: anyaman bambu yang berselang-seling.
  const g = ['#e6c484', '#d9b26a', '#e9ca8c', '#d2a75e']; for (let i = 0; i < 40; i++) for (let j = 0; j < 8; j++) m.kotak(0.5, 0.5, 0.07, g[(i + j) % 2 ? 0 : 1 + ((i * 7 + j * 3) % 3)], [-9.8 + i * 0.5, 0.25 + j * 0.5, -2.72 + ((i + j) % 2) * 0.05], { beda: 0.05 }); m.kotak(22, 0.14, 0.16, '#8a5230', [0, 0.05, -2.62]);
  for (const x of [-6.2, -2.05, 2.05, 6.2]) m.ruas([x, 0, -2.6], [x, 4, -2.6], 0.13, 0.12, '#8a5230', 7);
}
/** Jendela dengan pemandangan kampung. langit: warna atas dan bawahnya. Digambar tanpa cahaya, jadi warnanya sudah jadi. */
export function pemandangan(m, terang) { const w = terang > 0.5 ? ['#7fd0f5', '#a9e2f7', '#d3f2f6', '#8fce5a', '#6fb848'] : ['#2b2a66', '#3a3a80', '#5a4f96', '#2f5a4a', '#24483f']; for (let i = 0; i < 3; i++) m.kotak(1.5, 0.42, 0.02, w[i], [0, 0.98 - i * 0.4, 0], { beda: 0 }); for (const [z, k, f] of [[0.02, 3, (x) => 0.2 + 0.14 * cos((x + 0.45) * 3.4)], [0.03, 4, (x) => 0.12 + 0.2 * cos((x - 0.4) * 2.6)]]) for (let i = 0; i < 10; i++) { const a = -0.75 + i * 0.15, b = a + 0.15; m.bidang([[a, -0.1, z], [b, -0.1, z], [b, f(b), z], [a, f(a), z]], w[k], 0.02); } if (terang > 0.5) for (const [x, y, r] of [[-0.3, 0.8, 0.13], [-0.14, 0.85, 0.16], [0.02, 0.79, 0.12]]) m.batu(r, '#ffffff', [x, y, 0.03, 0, 0, 0, [1.2, 0.75, 0.1]], { rinci: 1, beda: 0 }); else { m.batu(0.13, '#ffe9a8', [0.36, 0.82, 0.03, 0, 0, 0, [1, 1, 0.1]], { rinci: 2, beda: 0 }); for (const [x, y] of [[-0.45, 0.95], [-0.1, 0.7], [0.1, 1.05]]) m.kotak(0.03, 0.03, 0.02, '#ffffff', [x, y, 0.03, 0, 0, 0.78], { beda: 0 }); } }
export function bingkaiJendela(m) { const k = '#a9683a'; for (const s of SISI) { m.kotak(0.12, 1.36, 0.16, k, [s * 0.76, 0.56, 0.04]); m.kotak(0.5, 1.2, 0.05, '#4fae9f', [s * 1.03, 0.56, 0.13, 0, s * -0.5, 0]); for (let i = 0; i < 5; i++) m.kotak(0.4, 0.04, 0.03, '#3a8f83', [s * 1.03, 0.16 + i * 0.2, 0.165, 0, s * -0.5, 0]); } for (const y of [-0.1, 1.22]) m.kotak(1.76, 0.12, 0.2, k, [0, y, 0.05]); for (const x of [-0.36, 0, 0.36]) m.ruas([x, -0.05, 0.05], [x, 1.2, 0.05], 0.03, 0.03, '#c98f58', 6); }
/** Bawang, cabai kering, dan saringan yang digantung. */
export function gantungan(m) { m.ruas([-0.75, 0.62, 0], [0.75, 0.62, 0], 0.035, 0.035, '#a9683a', 6); for (let i = 0; i < 5; i++) m.batu(0.095, ['#b8447a', '#c95a8c'][i % 2], [-0.5 + (i % 2) * 0.1, 0.44 - i * 0.12, 0.04], { rinci: 1 }); m.ruas([-0.45, 0.6, 0.02], [-0.45, 0, 0.02], 0.015, 0.015, '#e8cf8f', 4); for (let i = 0; i < 6; i++) m.ruas([0.02 + (i % 2) * 0.06, 0.5 - i * 0.07, 0.03], [-0.03 + (i % 3) * 0.08, 0.28 - i * 0.07, 0.06], 0.035, 0.012, i % 2 ? '#e2452f' : '#c93a26', 5); m.tabung(0.2, 0.12, 0.1, 12, '#c9d2dc', [0.5, 0.12, 0.06, P2, 0, 0], { buka: true }); m.tabung(0.19, 0.19, 0.02, 12, '#aeb8c4', [0.5, 0.12, 0.02, P2, 0, 0]); m.ruas([0.5, 0.3, 0.05], [0.5, 0.6, 0.02], 0.025, 0.025, '#8a5230', 5); }
/** Rak kecil dengan toples, digantung di dinding. */
export function rak(m) { m.kotak(2.2, 0.09, 0.42, '#a9683a', [0, 0, 0]); [['#e2452f', 0.2], ['#ffc62e', 0.17], ['#7fd050', 0.22], ['#c98a3c', 0.18], ['#fff6e4', 0.2]].forEach(([w, r], i) => { m.tabung(r, r, 0.4, 9, w, [-0.86 + i * 0.43, 0.25, 0]); m.tabung(r * 0.8, r * 0.95, 0.09, 9, '#8a5230', [-0.86 + i * 0.43, 0.49, 0]); }); }
export function melon(m) { m.tabung(0.5, 0.5, 0.62, 12, '#6cc446', [0, 0.52, 0]); m.batu(0.5, '#6cc446', [0, 0.8, 0, 0, 0, 0, [1, 0.5, 1]], { rinci: 2 }); m.batu(0.5, '#5aae3a', [0, 0.24, 0, 0, 0, 0, [1, 0.4, 1]], { rinci: 2 }); m.tabung(0.3, 0.3, 0.2, 9, '#4f9a35', [0, 1.06, 0], { buka: true }); m.tabung(0.09, 0.12, 0.26, 7, '#c4ccd4', [0, 1.12, 0]); m.kotak(0.5, 0.3, 0.02, '#fff6e4', [0, 0.55, 0.49]); }

/* Kompor satu tungku. Panel kenopnya miring ke arah pemain. */
export const TUNGKU = 0.56, KENOP = { x: 0.66, y: 0.27, z: 1.28, miring: 0.72, putar: 4.4 };
export function kompor(m) {
  const w = '#37a79c', t = '#2c8880'; m.kotak(2.5, 0.4, 2.0, w, [0, 0.24, 0.02], { atas: 0.985 }); for (const s of SISI) for (const z of [-0.8, 0.8]) m.kotak(0.2, 0.08, 0.2, '#3a3440', [s * 1.05, 0.04, z]); m.kotak(2.34, 0.05, 1.84, '#d5dce2', [0, 0.455, 0.02], { atas: 0.98 });
  m.bidang([[-1.25, 0.44, 1.02], [1.25, 0.44, 1.02], [1.25, 0.07, 1.46], [-1.25, 0.07, 1.46]].reverse(), w); m.bidang([[-1.25, 0.07, 1.46], [1.25, 0.07, 1.46], [1.25, 0.03, 1.0], [-1.25, 0.03, 1.0]].reverse(), t); for (const s of SISI) m.bidang([[s * 1.25, 0.44, 1.02], [s * 1.25, 0.07, 1.46], [s * 1.25, 0.03, 1.0]], t);
  m.tabung(0.62, 0.66, 0.03, 18, '#aab4bd', [0, 0.49, 0]); m.tabung(0.3, 0.36, 0.1, 14, '#4b4652', [0, 0.53, 0]); m.tabung(0.2, 0.24, 0.05, 12, '#d9a441', [0, 0.6, 0]);
  for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + 0.4; m.ruas([cos(a) * 0.82, 0.48, sin(a) * 0.82], [cos(a) * 0.72, 0.76, sin(a) * 0.72], 0.045, 0.04, '#3a3440', 5); m.ruas([cos(a) * 0.72, 0.76, sin(a) * 0.72], [cos(a) * 0.42, 0.68, sin(a) * 0.42], 0.045, 0.04, '#3a3440', 5); }
}
/* Alas kenop dengan rentang api: abu-abu kekecilan, hijau pas, merah kebesaran. Titik nol di tengah kenop, menghadap +z. */
const sudut = (v) => -KENOP.putar / 2 + v * KENOP.putar; // 0 di kiri bawah, 1 di kanan bawah
export function alasKenop(m) {
  const pas = API.pas.map((s) => s / API.sampai), busur = (a, b, r0, r1, w, z) => { const n = Math.max(2, Math.ceil((b - a) * 22)); for (let i = 0; i < n; i++) { const p = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n].map((v) => [sin(sudut(v)), cos(sudut(v))]); m.bidang([[p[0][0] * r0, p[0][1] * r0, z], [p[1][0] * r0, p[1][1] * r0, z], [p[1][0] * r1, p[1][1] * r1, z], [p[0][0] * r1, p[0][1] * r1, z]], w, 0.02); } };
  busur(-0.02, 1.02, 0.285, 0.445, '#fff6dc', 0.004); busur(0.04, pas[0] - 0.015, 0.31, 0.42, '#b9c0cc', 0.012); busur(pas[0], pas[1], 0.31, 0.42, '#3fbf5a', 0.012); busur(pas[1] + 0.015, 0.99, 0.31, 0.42, '#f0503a', 0.012);
  // Api kecil dan besar di kedua ujungnya, supaya artinya tidak hanya dari warna.
  const nyala = (x, y, s) => { m.batu(0.075 * s, '#ff8f2e', [x, y, 0.02, 0, 0, 0, [0.8, 1.35, 0.3]], { rinci: 1, beda: 0 }); m.batu(0.04 * s, '#ffe08a', [x, y - 0.02 * s, 0.045, 0, 0, 0, [0.8, 1.3, 0.3]], { rinci: 0, beda: 0 }); }; nyala(-0.56, -0.27, 0.75); nyala(0.6, -0.24, 1.5);
}
export function kenop(m) { m.tabung(0.25, 0.27, 0.13, 14, '#2a2450', [0, 0, 0.075, P2, 0, 0]); m.tabung(0.2, 0.23, 0.04, 14, '#3d3568', [0, 0, 0.15, P2, 0, 0]); m.kotak(0.075, 0.44, 0.09, '#fff6dc', [0, 0, 0.19], { beda: 0.02 }); m.kotak(0.08, 0.11, 0.095, '#ffd048', [0, 0.17, 0.192], { beda: 0 }); }

/* Wajan: dasarnya di titik nol, lengkungnya sama dengan yang dipakai aturan. */
export const GAGANG = [-0.66, 0.75];
export function wajanDalam(m) { const g = [0.001, 0.16, 0.34, 0.52, 0.7, 0.86, 1].map((r) => [r, lantai(r)]); putar(m, g, 26, (t) => (hypot(t.x, t.z) > 0.8 ? '#5a6274' : hypot(t.x, t.z) > 0.5 ? '#4b5264' : '#414859'), [0, 0, 0], { beda: 0.05, dalam: true }); }
export function wajanLuar(m) {
  putar(m, [[0.001, -0.05], [0.34, lantai(0.34) - 0.06], [0.7, lantai(0.7) - 0.06], [1.02, WAJAN.dalam - 0.03], [1.055, WAJAN.dalam + 0.012], [1, WAJAN.dalam + 0.004]], 26, '#333949', [0, 0, 0], { beda: 0.05 }); const [x, z] = GAGANG, a = [x * 0.98, WAJAN.dalam - 0.02, z * 0.98], b = [x * 1.3, WAJAN.dalam + 0.12, z * 1.3], c = [x * 1.98, WAJAN.dalam + 0.3, z * 1.98]; m.ruas(a, b, 0.075, 0.065, '#333949', 7); m.ruas(b, c, 0.085, 0.1, '#a9683a', 8); m.batu(0.105, '#8a5230', c, { rinci: 1 });
  m.ruas([-x * 1.0, WAJAN.dalam, -z * 1.0 - 0.02], [-x * 1.16, WAJAN.dalam + 0.07, -z * 1.16], 0.05, 0.05, '#333949', 6);
}
/** Garis putus-putus sampai mana minyaknya dituang. Digambar menempel di dasar wajan. */
export function garisMinyak(m, r) { for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 0.55) / 16) * TAU, p = (t, q) => [cos(t) * q, lantai(q) + 0.012, sin(t) * q]; m.bidang([p(a, r - 0.018), p(b, r - 0.018), p(b, r + 0.018), p(a, r + 0.018)].reverse(), '#fff6dc', 0); } }
export function sutil(m) { m.kotak(0.36, 0.028, 0.34, '#aeb8c4', [0, 0.03, -0.02, 0.1, 0, 0], { atas: 0.98 }); m.kotak(0.38, 0.05, 0.03, '#c9d2dc', [0, 0.035, -0.19]); m.ruas([0, 0.04, 0.12], [0, 0.42, 0.36], 0.034, 0.034, '#aeb8c4', 6); m.ruas([0, 0.42, 0.36], [0, 1.5, 1.04], 0.06, 0.07, '#a9683a', 7); m.batu(0.075, '#8a5230', [0, 1.5, 1.04], { rinci: 1 }); }
export const UJUNG_SUTIL = V(0, 1.12, 0.8), ARAH_SUTIL = V(0, 1.08, 0.68).normalize();

/* Isi wajan */
export function gumpalNasi(m) { for (const [x, y, z, a, b] of [[0, 0.02, 0, 0.3, 0.2], [0.04, -0.01, 0.03, 1.4, 0.5], [-0.045, 0, 0.02, 2.3, -0.4], [0.01, -0.02, -0.045, 0.9, 0.9], [-0.01, 0.045, 0.02, 1.9, -0.2], [0.035, 0.03, -0.025, 2.8, 0.4], [-0.04, 0.03, -0.03, 0.1, -0.8]]) m.batu(0.044, '#ffffff', [x, y, z, b, a, 0, [0.62, 0.6, 1.25]], { rinci: 0, beda: 0.05 }); }
export function gumpalTelur(m) { m.batu(0.088, '#ffffff', [0, 0, 0, 0.3, 0.2, 0, [1.25, 0.6, 1]], { rinci: 1, kocok: 0.25, beda: 0.06 }); m.batu(0.05, '#fff3c8', [0.05, 0.03, 0.03, 0, 1, 0, [1.2, 0.6, 1]], { rinci: 0 }); }
export function gumpalBumbu(m) { m.batu(0.066, '#ffffff', [0, 0, 0, 0, 0, 0, [1.2, 0.55, 1]], { rinci: 1, kocok: 0.3, beda: 0.1 }); for (const [x, z] of [[0.04, 0.03], [-0.04, 0.02], [0.01, -0.05]]) m.kotak(0.024, 0.018, 0.024, '#ffe9a8', [x, 0.036, z, 0, x * 20, 0]); }

/* Potongan hasil kebun, seukuran gumpalan nasi. Warnanya asli, jadi di wajan hanya digelapkan kalau gosong. */
export const POTONG = {
  kangkung(m) { m.ruas([-0.08, 0, 0.02], [0.05, 0.01, -0.01], 0.02, 0.018, '#8fcf5a', 5); m.batu(0.07, '#3f9a3a', [0.06, 0.02, 0, 0.2, 0.3, 0.1, [1.35, 0.2, 0.75]], { rinci: 1 }); m.batu(0.055, '#4fae45', [0.0, 0.03, 0.06, 0, 1.2, 0.3, [1.3, 0.2, 0.7]], { rinci: 1 }); },
  bawang(m) { m.tabung(0.085, 0.085, 0.04, 9, '#c4568e', [0, 0, 0], { buka: true }); m.tabung(0.06, 0.06, 0.045, 9, '#f3cfe0', [0, 0.002, 0], { buka: true }); m.tabung(0.034, 0.034, 0.05, 7, '#d98ab2', [0, 0.004, 0]); },
  tomat(m) { m.batu(0.095, (t) => (t.y > 0.012 ? '#ff7a5e' : '#e23a2a'), [0, 0, 0, 0, 0, 0, [1.05, 0.62, 0.8]], { rinci: 1 }); for (const x of [-0.035, 0.035]) m.batu(0.018, '#ffd98a', [x, 0.055, 0.0], { rinci: 0, beda: 0 }); },
  jagung(m) { for (const [x, y, z] of [[0, 0, 0], [0.065, 0.01, 0.02], [-0.06, 0, 0.03], [0.01, 0.01, -0.06], [0.02, 0.045, 0.02]]) m.batu(0.04, '#ffcf2e', [x, y, z, x * 9, z * 9, 0, [1, 0.9, 1.05]], { rinci: 0, beda: 0.06 }); },
  cabai(m) { for (const [x, z, a] of [[-0.05, 0.02, 0.4], [0.045, -0.03, 1.3], [0.02, 0.06, 2.2]]) { m.tabung(0.042, 0.042, 0.035, 7, '#ee3524', [x, 0.01, z, 0.3, a, 0.2], { buka: true }); m.tabung(0.02, 0.02, 0.03, 5, '#ffe08a', [x, 0.01, z, 0.3, a, 0.2]); } },
  kacang(m) { for (const [x, z, a] of [[-0.045, 0.02, 0.4], [0.05, -0.02, 1.5], [0.0, 0.06, 2.4]]) m.batu(0.045, '#d9974e', [x, 0.01, z, 0, a, 0, [1.35, 0.8, 0.85]], { rinci: 1 }); },
  terong(m) { m.tabung(0.09, 0.09, 0.05, 9, '#6a3a8f', [0, 0, 0]); m.tabung(0.072, 0.072, 0.056, 9, '#efe3c4', [0, 0.001, 0]); for (const a of [0, 2.1, 4.2]) m.kotak(0.014, 0.06, 0.014, '#c9b98a', [cos(a) * 0.036, 0.001, sin(a) * 0.036]); },
  wortel(m) { m.tabung(0.088, 0.088, 0.045, 9, '#ff8a22', [0, 0, 0]); m.tabung(0.036, 0.036, 0.052, 6, '#ffc062', [0, 0.001, 0]); },
  jamur(m) { m.batu(0.075, '#c98a4e', [0, 0.02, 0, 0, 0, 0, [1.15, 0.55, 0.6]], { rinci: 1 }); m.kotak(0.045, 0.028, 0.08, '#fff3dc', [0, -0.005, 0.06]); m.kotak(0.11, 0.02, 0.03, '#f6dfb8', [0, 0.0, 0.035]); },
  rebung(m) { for (const [x, z, a] of [[-0.04, 0.02, 0.3], [0.045, -0.02, 1.2], [0.0, 0.06, 2.3]]) m.di([x, 0.01, z, 0.15, a, 0.1], () => { m.kotak(0.12, 0.022, 0.045, '#fbeec0', [0, 0, 0], { atas: 0.8 }); m.kotak(0.09, 0.026, 0.012, '#e3cf8a', [0, 0.001, 0.008]); }); },
  kol(m) { for (const [x, z, a, w] of [[0, 0, 0.2, '#d6efa8'], [0.03, 0.04, 1.3, '#a9d873'], [-0.04, 0.02, 2.3, '#eef8d2']]) m.kotak(0.17, 0.016, 0.04, w, [x, 0.01 + a * 0.01, z, 0.2, a, 0.1]); },
};
/** Mangkuk berisi potongan hasil kebun yang menunggu dituang. */
export function mangkukSayur(m, tambah) { let n = 0; for (let l = 0; l < 3; l++) for (let i = 0; i < 9 - l * 3; i++) { const a = i * (TAU / (9 - l * 3)) + l, r = 0.32 - l * 0.12; m.di([cos(a) * r, 0.36 + l * 0.055, sin(a) * r, 0.25 * sin(a), a * 1.7, 0.2 * cos(a), 1.12], () => POTONG[tambah[n++ % tambah.length]](m)); } }

/* Cobek dan bumbu. Cobeknya berjari-jari 1, dan dasarnya di titik nol. */
export function cobek(m) { putar(m, [[0.001, 0.13], [0.4, 0.15], [0.72, 0.24], [0.9, 0.4], [1.0, 0.46], [1.09, 0.42], [1.08, 0.28], [0.86, 0.08], [0.7, 0], [0.001, 0]], 20, (t) => (t.y > 0.34 ? '#7f7a86' : '#6b6673'), [0, 0, 0], { beda: 0.09 }); }
export const dasarCobek = (r) => 0.13 + 0.2 * r * r;
export function ulekan(m) { m.batu(0.17, '#8a8591', [0, 0.12, 0, 0, 0, 0, [1, 0.8, 1]], { rinci: 1 }); m.ruas([0, 0.12, 0], [0.02, 0.62, 0.05], 0.15, 0.105, '#7b7683', 9); m.ruas([0.02, 0.62, 0.05], [0.04, 0.98, 0.16], 0.105, 0.12, '#857f8c', 9); m.batu(0.13, '#8f8a97', [0.04, 1.0, 0.17], { rinci: 1 }); }
export function cabai(m, k = 1) { let p = [-0.24 * k, 0.05, 0.05 * k]; for (let i = 1; i <= 5; i++) { const a = i / 5, q = [(-0.24 + a * 0.48) * k, 0.05, (0.05 - 0.13 * sin(a * 3.1)) * k]; m.ruas(p, q, (0.068 - i * 0.002) * k, i === 5 ? 0.012 : (0.066 - i * 0.007) * k, '#ee3524', 7, 0.05); p = q; } m.batu(0.066 * k, '#ee3524', [-0.24 * k, 0.05, 0.05 * k], { rinci: 1 }); m.tabung(0.055 * k, 0.07 * k, 0.05, 6, '#4f9a3c', [-0.27 * k, 0.055, 0.06 * k, 0, 0, P2]); m.ruas([-0.29 * k, 0.055, 0.065 * k], [-0.4 * k, 0.1, 0.1 * k], 0.02, 0.016, '#5fae45', 5); }
export function bawangMerah(m) { m.batu(0.14, (t, n) => nada('#b8447a', 0.86 + n.y * 0.25), [0, 0.11, 0, 0, 0.4, 0.2, [0.92, 0.9, 1.05]], { rinci: 1 }); m.tabung(0.008, 0.055, 0.14, 6, '#d98a9f', [0, 0.25, 0]); m.kotak(0.07, 0.03, 0.07, '#f0dcc0', [0, 0.012, 0]); }
export function bawangPutih(m) { m.batu(0.13, '#fff4e2', [0, 0.1, 0, 0.3, 0.2, 0.4, [0.75, 0.85, 1.15]], { rinci: 1 }); m.batu(0.09, '#f4e2c8', [0.05, 0.08, 0.06], { rinci: 0 }); m.tabung(0.01, 0.045, 0.09, 5, '#ead2ae', [-0.05, 0.19, -0.03, 0, 0, 0.4]); }
export function terasi(m) { m.kotak(0.27, 0.15, 0.22, '#7d4636', [0, 0.075, 0, 0, 0.3, 0], { atas: 0.92 }); m.kotak(0.29, 0.05, 0.1, '#5fae45', [0, 0.05, 0, 0, 0.3, 0]); }
export function garam(m) { for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.03 + (i % 5) * 0.028; m.kotak(0.055, 0.045, 0.055, i % 3 ? '#ffffff' : '#e6f1fa', [cos(a) * r, 0.025 + (0.12 - r) * 0.5, sin(a) * r, a, a, 0]); } }
export const BENTUK_BUMBU = [cabai, bawangMerah, bawangPutih, terasi, garam], WARNA_BUMBU = [['#ee3524', '#ff6a4a', '#ffe08a'], ['#b8447a', '#e79ab8', '#f6dbe6'], ['#fff4e2', '#f0dcb8', '#ffffff'], ['#7d4636', '#9c5c46', '#5f3428'], ['#ffffff', '#e6f1fa', '#ffffff']];
/** Sambal yang makin luas makin halus. */
export function sambal(m) { m.batu(0.5, (t, n, r) => ['#d8432a', '#e25a34', '#c93a26', '#e8743c'][floor(r() * 4)], [0, 0, 0, 0, 0, 0, [1, 0.16, 1]], { rinci: 2, kocok: 0.16, beda: 0.06 }); for (let i = 0; i < 18; i++) { const a = i * 2.4, r = 0.08 + (i % 6) * 0.065; m.kotak(0.03, 0.02, 0.03, i % 3 ? '#ffd98a' : '#fff4e2', [cos(a) * r, 0.082 - r * r * 0.14, sin(a) * r, 0, a, 0]); } }
export function talenan(m) { m.kotak(2.5, 0.1, 0.95, '#e0ab68', [0, 0.05, 0], { atas: 0.99 }); for (const z of [-0.28, 0.02, 0.3]) m.kotak(2.46, 0.006, 0.02, '#c98f52', [0, 0.102, z]); m.ruas([1.18, 0.05, 0], [1.6, 0.05, 0], 0.09, 0.075, '#e0ab68', 6); }

/* Botol. Mulutnya di atas, dan titik nolnya di alas. */
const botol = (m, w, tutup, label) => { m.tabung(0.16, 0.17, 0.5, 9, w, [0, 0.25, 0]); m.tabung(0.065, 0.16, 0.18, 9, w, [0, 0.59, 0]); m.tabung(0.055, 0.062, 0.13, 8, w, [0, 0.74, 0]); m.tabung(0.062, 0.066, 0.05, 8, tutup, [0, 0.79, 0]); m.tabung(0.168, 0.176, 0.24, 9, label, [0, 0.27, 0], { buka: true }); };
export const botolMinyak = (m) => { botol(m, '#ffce3a', '#e2452f', '#fff6dc'); m.batu(0.06, '#e8a01e', [0, 0.27, 0.17, 0, 0, 0, [0.8, 1.2, 0.3]], { rinci: 1 }); }, botolKecap = (m) => { botol(m, '#3a1c16', '#ffc62e', '#e2452f'); m.batu(0.07, '#ffc62e', [0, 0.27, 0.17, 0, 0, 0, [1, 1, 0.3]], { rinci: 1 }); }, MULUT = 0.8;

/* Telur dan nasi yang menunggu dimasukkan */
export function telurUtuh(m, w = '#eebf94') { m.batu(0.17, w, [0, 0.19, 0, 0, 0, 0, [0.9, 1.16, 0.9]], { rinci: 2, beda: 0.02 }); }
export function sarang(m) { putar(m, [[0.001, 0.02], [0.2, 0.03], [0.32, 0.14], [0.35, 0.13], [0.24, 0], [0.001, 0]], 12, (t, n, r) => (r() > 0.5 ? '#d9b356' : '#c99a48'), [0, 0, 0], { beda: 0.12 }); }
export function mangkuk(m, w = '#fff6e4', garis = '#2f6fd0', n = 18) { putar(m, [[0.001, 0.05], [0.24, 0.07], [0.42, 0.22], [0.5, 0.4], [0.53, 0.4], [0.46, 0.18], [0.26, 0.02], [0.001, 0.02]], n, w, [0, 0, 0], { beda: 0.025 }); m.tabung(0.527, 0.52, 0.045, n, garis, [0, 0.39, 0], { buka: true, beda: 0.02 }); m.tabung(0.22, 0.2, 0.05, 12, w, [0, 0.015, 0]); }
export function gunungNasi(m, r = 0.44, warna = ['#fffaf0', '#f4ecdc', '#ffffff']) { m.batu(r, (t, n, k) => (t.y < -0.02 ? null : warna[floor(k() * 3)]), [0, 0, 0, 0, 0, 0, [1, 0.72, 1]], { rinci: 3, kocok: 0.12, beda: 0.03 }); }

/* Piring seng dan hiasannya */
export const PIRING = 1.12; export function piring(m) { putar(m, [[0.001, 0.05], [0.62, 0.055], [0.8, 0.11], [1.1, 0.17], [1.12, 0.15], [0.8, 0.05], [0.6, 0], [0.001, 0]], 30, (t) => (hypot(t.x, t.z) > 1.0 ? '#2f6fd0' : '#cfe3de'), [0, 0, 0], { beda: 0.018 }); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; m.di([cos(a) * 0.9, 0.137, sin(a) * 0.9, 0.18 * sin(a), 0, -0.18 * cos(a)], () => { m.batu(0.052, '#e2452f', [0, 0, 0, 0, a, 0, [1, 0.12, 1]], { rinci: 0, beda: 0.02 }); m.batu(0.034, '#4fae4a', [0.07 * sin(a), 0, -0.07 * cos(a), 0, a, 0, [1.3, 0.12, 0.7]], { rinci: 0, beda: 0.02 }); }); } }
export function telurCeplok(m) { const n = 16, P = (i, k, y) => { const a = (i / n) * TAU, r = (0.37 + 0.05 * sin(a * 3 + 1) + 0.03 * cos(a * 5)) * k; return [cos(a) * r, y, sin(a) * r]; }; for (let i = 0; i < n; i++) { m.bidang([[0, 0.07, 0], P(i + 1, 0.62, 0.065), P(i, 0.62, 0.065)], '#fffdf6', 0.02); m.bidang([P(i, 0.62, 0.065), P(i + 1, 0.62, 0.065), P(i + 1, 1, 0.012), P(i, 1, 0.012)], i % 3 ? '#fff8ea' : '#f3dcb0', 0.03); } m.batu(0.15, '#ffb01f', [0.02, 0.085, 0.01, 0, 0, 0, [1, 0.58, 1]], { rinci: 2, beda: 0.03 }); m.batu(0.028, '#fff3c8', [-0.03, 0.165, 0.04, 0, 0, 0, [1.4, 0.5, 1]], { rinci: 0, beda: 0 }); }
export function timun(m) { for (const [x, z, a, y] of [[-0.14, 0.04, 0.24, 0.03], [0.02, -0.02, -0.18, 0.06], [0.17, 0.05, 0.22, 0.05]]) m.di([x, y, z, a, 0, a * 0.7], () => { m.tabung(0.15, 0.15, 0.045, 12, '#4fa845', [0, 0, 0]); m.tabung(0.127, 0.127, 0.05, 12, '#d8f0a8', [0, 0.001, 0]); for (let i = 0; i < 5; i++) m.kotak(0.03, 0.054, 0.016, '#f6fbd8', [cos(i * 1.26) * 0.065, 0.002, sin(i * 1.26) * 0.065, 0, -i * 1.26, 0]); }); }
export function kerupuk(m) { m.di([0, 0.18, 0, -0.9, 0.3, 0.1], () => { const n = 14, P = (i, k) => { const a = (i / n) * TAU, r = (0.33 + 0.035 * sin(a * 4)) * k; return [cos(a) * r, 0.05 * sin(a * 5 + k * 4) * k, sin(a) * r]; }; for (const [a, b, w] of [[0.05, 0.4, '#ffe9c4'], [0.4, 0.74, '#fff3da'], [0.74, 1, '#ffd9a0']]) for (let i = 0; i < n; i++) m.bidang([P(i, a), P(i + 1, a), P(i + 1, b), P(i, b)], w, 0.09); for (let i = 0; i < 9; i++) m.batu(0.036, '#fff9ea', [cos(i * 2.4) * 0.05 * (i % 6), 0.03, sin(i * 2.4) * 0.05 * (i % 6)], { rinci: 0 }); }); }
export function bawangGoreng(m) { for (let i = 0; i < 26; i++) { const a = i * 2.4, r = 0.03 + (i % 7) * 0.035; m.di([cos(a) * r, 0.03 + (0.25 - r) * 0.28, sin(a) * r, a * 0.6, a, a], () => { m.kotak(0.1, 0.018, 0.035, ['#b8692e', '#d08a3c', '#9c5424', '#e0a552'][i % 4], [0, 0, 0]); }); } }
export const BENTUK_HIASAN = [telurCeplok, timun, kerupuk, bawangGoreng];
/** Piring yang sudah jadi, untuk tombol dan untuk dibawa pemain di planet. */
export function piringJadi(m, { warna = ['#d99a52', '#c98544', '#e0a862'], isi = [] } = {}) { piring(m); m.di([0, 0.06, 0], () => gunungNasi(m, 0.62, warna)); if (isi.length) for (let i = 0; i < 17; i++) { const a = i * 2.39996 + 0.5, k = 0.34 + 0.6 * (i / 16), y = cos(k * P2), r = sin(k * P2); m.di([cos(a) * r * 0.61, 0.06 + y * 0.45, sin(a) * r * 0.61, sin(a) * k * 1.1, a, -cos(a) * k * 1.1, 1.25], () => POTONG[isi[i % isi.length]](m)); } m.di([0.02, 0.47, 0.04, 0.18, 0, 0, 0.95], () => telurCeplok(m)); m.di([0.72, 0.1, 0.3, 0, 0.6, 0], () => timun(m)); m.di([-0.62, 0.14, -0.3], () => kerupuk(m)); }
