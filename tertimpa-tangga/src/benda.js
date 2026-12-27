// Benda kecil: sandal, bintang pusing, gula, tempurung, kerupuk, bantal, dan debu.
import { nada } from './bentuk.js'; import { W } from './tokoh.js';
const P2 = Math.PI / 2, TELAPAK = [[0, 0.5], [0.13, 0.47], [0.205, 0.32], [0.195, 0.12], [0.145, -0.08], [0.16, -0.3], [0.115, -0.45], [0, -0.5], [-0.115, -0.45], [-0.16, -0.3], [-0.14, -0.08], [-0.175, 0.12], [-0.175, 0.32], [-0.1, 0.46]];
const alas = (m, y, warna, balik, k = 1) => { const p = TELAPAK.map(([x, z]) => [x * k, y, z * k]); for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; m.bidang(balik ? [[0, y, 0], a, b] : [[0, y, 0], b, a], warna, 0.015); } };

/* Sandal jepit. Panjangnya 1, titik nol di tengah tebalnya, ujung jari ke arah +z. */
export const WARNA_SANDAL = ['#2a7de0', '#2a7de0', '#e8392c', '#e8392c', '#2fa84f', '#2fa84f', '#f7941a'];
export function sandal(m, w = WARNA_SANDAL[0]) {
  const t = 0.05, gelap = nada(w, 0.72); alas(m, t, '#fff6e2', false); alas(m, t * 0.2, w, false, 1.012); alas(m, -t, w, true);
  TELAPAK.forEach((a, i) => { const b = TELAPAK[(i + 1) % TELAPAK.length]; m.bidang([[a[0], -t, a[1]], [b[0], -t, b[1]], [b[0], t, b[1]], [a[0], t, a[1]]], w, 0.05); m.bidang([[a[0] * 1.004, t * 0.2, a[1] * 1.004], [b[0] * 1.004, t * 0.2, b[1] * 1.004], [b[0] * 1.004, t, b[1] * 1.004], [a[0] * 1.004, t, a[1] * 1.004]], '#fff6e2', 0.02); });
  for (let i = 0; i < 9; i++) m.kotak(0.2 + Math.sin((i / 8) * 3.1) * 0.03, 0.02, 0.035, gelap, [0.005, -t - 0.004, 0.38 - i * 0.095]); m.batu(0.035, gelap, [0.01, -t - 0.01, 0.27], { rinci: 0 });
  for (const s of [-1, 1]) { const p = [[0.01, t, 0.27], [0.03 * s, 0.13, 0.22], [0.12 * s, 0.17, 0.08], [0.165 * s, 0.11, -0.05], [0.165 * s, t - 0.02, -0.1]]; for (let i = 0; i < 4; i++) m.ruas(p[i], p[i + 1], [0.026, 0.036, 0.038, 0.034][i], [0.036, 0.038, 0.034, 0.028][i], w, 5, 0.06); }
}
export const bintang = (m, w = W.emas) => { const p = Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * Math.PI * 2 + P2, j = i % 2 ? 0.44 : 1; return [Math.cos(a) * j, Math.sin(a) * j, 0]; }); for (const s of [1, -1]) for (let i = 0; i < 10; i++) m.bidang(s > 0 ? [[0, 0, 0.3], p[i], p[(i + 1) % 10]] : [[0, 0, -0.3], p[(i + 1) % 10], p[i]], w, 0.1); };
export function gulaBatu(m) { for (const [x, y, z, a, s] of [[0, 0.16, 0, 0.3, 0.32], [0.24, 0.12, 0.12, 0.9, 0.24], [-0.22, 0.12, 0.1, -0.4, 0.24], [0.02, 0.41, 0.02, 0.8, 0.22]]) m.kotak(s, s, s, '#ffffff', [x, y, z, 0, a, 0], { beda: 0.05, terang: 1.1 }); }
export function semut(m) { const c = '#5a2418'; for (const [z, r] of [[-0.16, 0.1], [0, 0.07], [0.14, 0.085]]) m.batu(r, c, [0, 0.12, z], { rinci: 0 }); for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) m.ruas([s * 0.04, 0.12, -0.05 + i * 0.05], [s * 0.17, 0, -0.12 + i * 0.12], 0.014, 0.01, c, 3); m.ruas([s * 0.03, 0.18, 0.18], [s * 0.09, 0.28, 0.27], 0.012, 0.008, c, 3); } }
/* Batok kelapa yang menutup kepala, lengkap dengan kataknya. Titik nol di tengah kepala. */
export function tempurung(m) {
  m.batu(0.86, (t, n, r) => (t.y < -0.28 ? null : r() > 0.82 ? '#a8794a' : '#7a4a28'), [0, 0.02, 0, 0, 0.3, 0, [1.04, 1, 1.04]], { kocok: 0.05, beda: 0.12 }); m.tabung(0.845, 0.845, 0.09, 12, '#f2e2c4', [0, -0.26, 0], { buka: true });
  for (const s of [-1, 1]) { m.tabung(0.09, 0.09, 0.03, 6, '#3a2416', [s * 0.2, 0.42, 0.72, P2 - 0.55, 0, 0]); } m.tabung(0.075, 0.075, 0.03, 6, '#3a2416', [0, 0.2, 0.84, P2 - 0.25, 0, 0]);
  m.di([0, 0.84, 0.04, 0, 0, 0, 0.62], () => katak(m));
}
export function katak(m, w = '#58c04a') {
  m.batu(0.3, w, [0, 0.2, 0, 0, 0.3, 0, [1.15, 0.72, 1.1]]); m.kotak(0.34, 0.1, 0.04, '#e9f3b0', [0, 0.13, 0.31, -0.3, 0, 0]);
  for (const s of [-1, 1]) { m.batu(0.105, w, [s * 0.16, 0.42, 0.16], { rinci: 0 }); m.tabung(0.075, 0.075, 0.03, 7, '#fffbe8', [s * 0.165, 0.43, 0.25, P2, 0, 0], { beda: 0, terang: 1.2 }); m.tabung(0.04, 0.04, 0.02, 6, W.hitam, [s * 0.16, 0.43, 0.27, P2, 0, 0], { beda: 0 }); m.kotak(0.12, 0.1, 0.36, nada(w, 0.85), [s * 0.34, 0.08, -0.02, 0, s * 0.3, 0]); m.kotak(0.18, 0.04, 0.14, nada(w, 0.85), [s * 0.24, 0.02, 0.3]); }
}
/* Kerupuk putih yang digantung, dimakan dari bawah. sisa = 5 utuh, 0 tinggal remah. */
export function kerupuk(m, sisa = 5) {
  if (!sisa) { m.batu(0.09, '#fffaf0', [0, 0.36, 0], { rinci: 0, terang: 1.15 }); return; } const N = 22, R = 0.44, batas = -R + [0, 0.18, 0.36, 0.56, 0.78][5 - sisa] * R * 1.7, p = [];
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + P2, r = R * (1 + (i % 2) * 0.06), y = Math.sin(a) * r, c = batas + (i % 2 ? 0.05 : -0.035); p.push([Math.cos(a) * r, sisa < 5 && y < c ? Math.min(c, 0.34) : y]); }
  for (const s of [1, -1]) for (let i = 0; i < N; i++) { const a = [...p[i], s * 0.03], b = [...p[(i + 1) % N], s * 0.03], c = [0, Math.max(0, batas * 0.5 + 0.2), s * 0.045]; m.bidang(s > 0 ? [c, a, b] : [c, b, a], '#fff6e2', 0.02, 1.16); }
  for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N]; m.bidang([[...a, -0.03], [...b, -0.03], [...b, 0.03], [...a, 0.03]], '#ecd7aa', 0.04); }
  // Ulir khas kerupuk putih.
  for (const [r, n, w] of [[0.34, 15, 0], [0.2, 9, 0.4], [0.07, 5, 0.2]]) for (let i = 0; i < n; i++) { const t = (j) => { const a = (j / n) * Math.PI * 2 + w, q = r + (j % 2 ? 0.045 : -0.02); return [Math.cos(a) * q, Math.sin(a) * q, 0.052]; }, a = t(i), b = t(i + 1); if (sisa === 5 || Math.min(a[1], b[1]) > batas + 0.07) m.ruas(a, b, 0.017, 0.017, '#e7cc94', 4, 0.02); }
}
/* Bantal lurik. Titik nol di pegangannya. */
export function bantal(m) { m.di([0, 0.52, 0], () => { m.batu(0.42, (t) => (Math.floor((t.x + 1) * 9) % 2 ? '#ffffff' : '#e8584a'), [0, 0, 0, 0, 0, 0, [0.95, 1.25, 0.46]], { beda: 0.04 }); for (const x of [-1, 1]) for (const y of [-1, 1]) m.tabung(0, 0.09, 0.2, 4, '#ffffff', [x * 0.32, y * 0.42, 0, 0, 0, x * y * -0.7 + (y < 0 ? Math.PI : 0)]); }); }
export const awan = (m, w = '#fff3d8') => { for (const [x, y, z, r] of [[0, 0, 0, 0.5], [0.45, -0.05, 0.1, 0.38], [-0.45, -0.02, 0.08, 0.4], [0.2, 0.32, 0, 0.36], [-0.22, 0.28, 0.05, 0.34], [0.1, -0.12, 0.35, 0.36]]) m.batu(r, w, [x, y, z, r * 9, r * 40, 0], { rinci: 1, kocok: 0.12, beda: 0.04, terang: 1.06 }); };
