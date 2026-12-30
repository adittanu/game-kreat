// Bentuk yang dibawa dan dipakai tetangga: payung daun pisang, topi pesta, bakul, serta tumpeng dan benderanya. Yang dibawa memakai ukuran orang (tingginya sekitar 2,2), sedangkan tumpeng dan bendera memakai ukuran planet.
import { nada } from '../bentuk.js'; import { W } from '../tokoh.js'; import { joran } from '../alat/isi.js';
const { sin, cos, PI, min } = Math, TAU = PI * 2, P2 = PI / 2, SISI = [-1, 1];

/** Daun pisang yang dipegang tangan kanan yang terangkat, menaungi kepala dan bahunya. naik: tambahan tinggi untuk yang memakai kupluk. */
export function payungDaun(m, naik = 0) {
  const y0 = 2.18 + naik, P = (k) => [0.72 - 1.72 * k, y0 + 0.5 * sin(PI * min(1, 0.1 + k * 0.86)), 0.02 - 0.1 * k], L = (k) => 0.56 * sin(PI * (0.07 + 0.9 * k)) ** 0.55, n = 9;
  m.ruas([0.56, 1.32, 0.12], [0.66, y0 - 0.3, 0.06], 0.045, 0.042, '#8fae4a', 6); m.ruas([0.66, y0 - 0.3, 0.06], P(0.03), 0.042, 0.036, '#8fae4a', 6);
  for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, p = P(a), q = P(b); m.ruas(p, q, 0.034 - a * 0.018, 0.032 - a * 0.018, '#c4d977', 5); for (const s of SISI) { const T = (r, k, j) => [r[0] - 0.05 * j, r[1] - 0.2 * j * j - 0.02, r[2] + s * L(k) * j]; for (const [u, v] of [[0, 0.55], [0.55, 1]]) m.bidang([T(p, a, u), T(q, b, u), T(q, b, v), T(p, a, v)], (i + (u ? 1 : 0)) % 2 ? '#4fa544' : '#64bb4e', 0.05); } }
}
/** Topi kerucut kertas. Titik nolnya di leher, sama dengan sendi kepalanya. miring: ke samping, untuk yang kepalanya sudah memakai kupluk. */
export const topiPesta = (m, [a, b] = ['#ff5a7a', '#ffd23e'], miring = 0) => m.di(miring ? [0.36, 1.02, 0.1, 0.05, 0, -0.5] : [0.06, 1.08, -0.02, -0.08, 0, -0.14], () => { for (let i = 0; i < 4; i++) { const r = (k) => 0.3 * (1 - k * 0.96); m.tabung(r((i + 1) / 4), r(i / 4), 0.155, 14, i % 2 ? b : a, [0, 0.08 + i * 0.155, 0], { buka: true }); } for (let i = 0; i < 6; i++) m.batu(0.052, i % 2 ? '#ffffff' : b, [cos(i * 1.05) * 0.05, 0.66 + sin(i * 2) * 0.03, sin(i * 1.05) * 0.05], { rinci: 1 }); });
export const WARNA_TOPI = [['#ff5a7a', '#ffd23e'], ['#3fb9a8', '#fff6e4'], ['#8f5fb8', '#ffd23e'], ['#2f7fd0', '#ffffff']];
/** Bakul bambu di lengan kiri. isi: 'padang' kembang, 'teh' pucuk teh. */
export function bakul(m, isi) {
  m.di([-0.66, 0.5, 0.24], () => { m.tabung(0.25, 0.18, 0.26, 12, (t) => (Math.round(t.y * 22) % 2 ? '#d9b356' : '#c0924a'), [0, -0.1, 0]); m.tabung(0.265, 0.265, 0.045, 12, '#a87a38', [0, 0.03, 0]); for (let i = 0; i < 8; i++) { const P = (k) => [cos((k / 8) * PI) * 0.24, 0.04 + sin((k / 8) * PI) * 0.3, 0]; m.ruas(P(i), P(i + 1), 0.022, 0.022, '#a87a38', 5); }
    if (isi === 'padang') for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.05 + (i % 3) * 0.06; m.batu(0.08, ['#ff6f9f', '#ffc62e', '#fff6e4', '#b98cf0'][i % 4], [cos(a) * r, 0.09 + (i % 2) * 0.035, sin(a) * r, 0, a, 0, [1, 0.7, 1]], { rinci: 1 }); } else for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.04 + (i % 4) * 0.048; m.batu(0.075, i % 3 ? '#7cc64e' : '#a5dc6a', [cos(a) * r, 0.07 + (i % 2) * 0.03, sin(a) * r, 0.3, a, 0, [0.6, 0.45, 1.3]], { rinci: 1 }); } });
}
/** Joran yang dipegang di depan perut, ujungnya di atas air. */
export const joranJaga = (m) => m.di([0.36, 0.72, 0.36, -0.42, 0.06, 0, 0.9], () => joran(m, true));

/** Tumpeng di atas tampah, dengan tikar, lauk, dan gelasnya. */
export function tumpeng(m) {
  const t = 0.012; for (let i = 0; i < 8; i++) m.kotak(0.125, t, 0.78, ['#d9574a', '#f2d79a', '#3f9f8a', '#f2d79a'][i % 4], [-0.4375 + i * 0.125, 0.02, 0], { beda: 0.03 }); for (const s of SISI) m.kotak(1.0, t, 0.05, '#a8443a', [0, 0.022, s * 0.37]);
  m.tabung(0.33, 0.29, 0.05, 20, '#d9b356', [0, 0.065, -0.04]); m.tabung(0.3, 0.3, 0.012, 20, '#4fa544', [0, 0.094, -0.04]);
  m.tabung(0.0, 0.155, 0.36, 16, '#ffd23e', [0, 0.28, -0.05], { beda: 0.05 }); m.tabung(0.0, 0.05, 0.12, 10, '#4fa544', [0, 0.45, -0.05]); m.batu(0.024, '#ef2f1f', [0, 0.52, -0.05], { rinci: 1 });
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, w = ['#8a4a26', '#fff6e4', '#6cc446', '#ef4a2f'][i % 4]; m.batu(i % 4 === 1 ? 0.05 : 0.043, w, [cos(a) * 0.225, 0.118, -0.04 + sin(a) * 0.225, 0, a, 0, [1.15, i % 4 === 1 ? 0.95 : 0.7, 1]], { rinci: 1 }); if (i % 4 === 1) m.batu(0.024, '#ffb62e', [cos(a) * 0.215, 0.152, -0.04 + sin(a) * 0.215, 0, 0, 0, [1, 0.5, 1]], { rinci: 1 }); }
  for (const [x, z, w] of [[-0.4, 0.2, '#e8895a'], [0.41, 0.16, '#e8895a'], [0.33, 0.29, '#8fd07a'], [-0.42, -0.24, '#8fd07a']]) { m.tabung(0.036, 0.028, 0.085, 9, '#dff1f6', [x, 0.07, z]); m.tabung(0.031, 0.031, 0.006, 9, w, [x, 0.112, z]); }
}
/** Bendera segitiga warna-warni di antara dua tiang bambu. */
export function bendera(m) { const l = 1.05; for (const s of SISI) tiangBendera(m, [s * l, 0, 0], 1.5); untai(m, (k) => [-l + 2 * l * k, 1.42 - 0.24 * sin(PI * k), 0], 9); }
const tiangBendera = (m, [x, y, z], t) => { m.ruas([x, y, z], [x, y + t, z], 0.034, 0.026, W.bambu, 7); m.batu(0.042, '#e2452f', [x, y + t + 0.02, z], { rinci: 1 }); for (let i = 0; i < 3; i++) m.batu(0.05, '#a39c92', [x + cos(i * 2.1) * 0.06, y + 0.02, z + sin(i * 2.1) * 0.06], { rinci: 0 }); };
const untai = (m, T, n) => { for (let i = 0; i < n; i++) { const a = T(i / n), b = T((i + 1) / n), c = T((i + 0.5) / n), g = (p, q, k) => p.map((v, d) => v + (q[d] - v) * k); m.ruas(a, b, 0.009, 0.009, '#fff6e4', 4); m.bidang([g(a, b, 0.08), g(b, a, 0.08), [c[0], c[1] - 0.23, c[2] + 0.035]], ['#e2452f', '#ffc62e', '#3fb98a', '#3f9fe0', '#ff8fc0'][i % 5], 0.03); } };
/** Bendera untuk pos ronda: dari bubungan atapnya turun ke dua tiang di kiri dan kanan, supaya muka Pak Ujang tidak tertutup. */
export function benderaPos(m) { for (const s of SISI) { const a = [s * 0.36, 2.5, 0.06], b = [s * 1.7, 1.52, 0.45]; tiangBendera(m, [b[0], 0, b[2]], 1.6); untai(m, (k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k - 0.16 * sin(PI * k), a[2] + (b[2] - a[2]) * k], 7); } }
/** Bungkusan titipan, untuk ikon. */
export const bungkusan = (m) => { m.kotak(0.62, 0.42, 0.46, '#c99a5a', [0, 0.21, 0], { atas: 0.96 }); m.kotak(0.1, 0.43, 0.475, '#e2452f', [0, 0.212, 0]); m.kotak(0.63, 0.43, 0.09, '#e2452f', [0, 0.212, 0]); for (const s of SISI) { m.batu(0.13, '#e2452f', [s * 0.12, 0.5, 0, 0, 0, s * 0.5, [1.15, 0.6, 0.5]], { rinci: 1 }); m.bidang([[0, 0.45, 0.02], [s * 0.2, 0.43, 0.14], [s * 0.12, 0.43, 0.2]], nada('#e2452f', 0.88), 0.02); } m.batu(0.06, '#ffc62e', [0, 0.49, 0], { rinci: 1 }); };
/** Kado, untuk ikon tombol memberi hadiah dan tanda ulang tahun. */
export const kado = (m) => { m.kotak(0.5, 0.42, 0.5, '#ff6f9f', [0, 0.21, 0], { beda: 0.03 }); m.kotak(0.56, 0.12, 0.56, '#ff86b0', [0, 0.45, 0], { beda: 0.03 }); m.kotak(0.12, 0.53, 0.57, '#fff6e4', [0, 0.255, 0], { beda: 0.02 }); m.kotak(0.57, 0.53, 0.12, '#fff6e4', [0, 0.256, 0], { beda: 0.02 }); for (const s of SISI) m.batu(0.15, '#ffd23e', [s * 0.14, 0.6, 0, 0, 0, s * 0.6, [1.2, 0.62, 0.55]], { rinci: 1 }); m.batu(0.075, '#ffb01f', [0, 0.57, 0], { rinci: 1 }); };
