// Bentuk alat, bahan, dan tas. Alatnya memanjang ke +z dengan titik nol di genggaman, jadi mengayunkannya cukup memutar grupnya. Mata kapak, paruh beliung, dan kepala palu menghadap ke bawah.
import { nada, putar } from '../bentuk.js';
const { sin, cos, PI } = Math, TAU = PI * 2, P2 = PI / 2, SISI = [-1, 1], GAGANG = '#b98552';
/** Warna logam tiap tingkat: [badan, tepi yang diasah, warna catnya]. Yang biasa memakai cat lamanya. */
export const LOGAM = [['#8d97a6', '#e8eef5', ''], ['#c4713c', '#ffbf8e', '#9c4a24'], ['#aebccd', '#ffffff', '#5f7391'], ['#49b4de', '#d3faff', '#6f5ad0', '#7d68dc']];
let BESI = LOGAM[0][0], TERANG = LOGAM[0][1], CAT = '', EMBER = '';
/** Semua alat yang digambar di dalam fn memakai logam tingkat t. */
export function ditempa(t, fn) { const lama = [BESI, TERANG, CAT, EMBER]; [BESI, TERANG, CAT, EMBER = CAT && BESI] = LOGAM[t] || LOGAM[0]; try { return fn(); } finally { [BESI, TERANG, CAT, EMBER] = lama; } }
/** [besi, tepinya, catnya, warna gembornya]. Dua yang terakhir kosong kalau alatnya masih yang biasa. */
export const logam = () => [BESI, TERANG, CAT, EMBER];
const gagang = (m, ke = 0.86, r = 0.045, w = GAGANG) => { m.ruas([0, 0, -0.46], [0, 0, ke], r, r * 0.88, w, 7); m.tabung(r * 1.25, r * 1.15, 0.09, 7, '#8a5230', [0, 0, -0.45, P2, 0, 0]); };
/* Irisan yang menipis ke bawah: atasnya kotak setebal a, bawahnya mata pisau. */
const mata = (m, z0, z1, y0, a, z2, z3, y1, warna, tepi) => { const A = SISI.map((s) => [[s * a, y0, z0], [s * a, y0, z1]]), t = 0.72, C = (i, k) => A[i][k].map((v, j) => v + ([(i ? 1 : -1) * 0.007, y1, k ? z3 : z2][j] - v) * t), D = (k) => [0, y1, k ? z3 : z2]; for (const i of [0, 1]) { m.bidang([A[i][0], A[i][1], C(i, 1), C(i, 0)], warna, 0.04); m.bidang([C(i, 0), C(i, 1), D(1), D(0)], tepi, 0.02); } for (const k of [0, 1]) m.bidang([A[0][k], A[1][k], C(1, k), D(k), C(0, k)], warna, 0.04); };
export function kapak(m) { gagang(m); m.kotak(0.13, 0.17, 0.2, BESI, [0, 0, 0.76], { beda: 0.04 }); m.kotak(0.1, 0.07, 0.15, nada(BESI, 0.8), [0, 0.11, 0.76]); mata(m, 0.67, 0.85, -0.07, 0.062, 0.56, 0.98, -0.36, CAT || '#d2553a', TERANG); }
export function beliung(m) { gagang(m); m.kotak(0.14, 0.16, 0.16, nada(BESI, 0.82), [0, 0, 0.78]); for (const s of SISI) { m.ruas([0, s * 0.06, 0.79], [0, s * 0.27, 0.75], 0.068, 0.055, BESI, 5); m.ruas([0, s * 0.27, 0.75], [0, s * 0.47, 0.63], 0.055, 0.008, TERANG, 5); } }
export function palu(m) { gagang(m, 0.82, 0.05); m.kotak(0.27, 0.36, 0.27, CAT || '#e2a02c', [0, 0, 0.78], { beda: 0.03 }); for (const s of SISI) { m.kotak(0.31, 0.09, 0.31, BESI, [0, s * 0.215, 0.78], { beda: 0.03 }); m.kotak(0.25, 0.02, 0.25, TERANG, [0, s * 0.265, 0.78], { beda: 0.02 }); } }
const LENGKUNG = (k) => [0, 0.34 * k * k, -0.1 + 2.0 * k];
/** gantung: tali dan pelampungnya terurai dari ujung joran. Kalau tidak, pelampungnya terikat di batangnya. */
export function joran(m, gantung = false) { m.ruas([0, 0, -0.5], [0, 0, 0.1], 0.05, 0.045, '#c98a54', 7); m.tabung(0.056, 0.056, 0.05, 7, CAT ? BESI : '#e2452f', [0, 0, 0.1, P2, 0, 0]); for (let i = 0; i < 6; i++) m.ruas(LENGKUNG(i / 6), LENGKUNG((i + 1) / 6), 0.032 - i * 0.004, 0.028 - i * 0.004, i % 2 ? (CAT ? TERANG : '#e0b95a') : CAT ? BESI : '#c99a48', 5); m.tabung(0.09, 0.09, 0.07, 9, CAT ? BESI : '#3f9fe0', [0.05, -0.08, 0.02, 0, 0, P2]); m.tabung(0.03, 0.03, 0.09, 6, '#fff6e4', [0.06, -0.08, 0.02, 0, 0, P2]); const [, y, z] = LENGKUNG(1); if (gantung) return; const [, q, w] = LENGKUNG(0.62); m.ruas([0, y, z], [0, q - 0.09, w], 0.006, 0.006, '#ffffff', 3); m.ruas([0, q - 0.09, w], [0, -0.06, 0.08], 0.006, 0.006, '#ffffff', 3); m.batu(0.06, '#ff4a36', [0, q - 0.09, w], { rinci: 1, beda: 0 }); m.batu(0.045, '#ffffff', [0, q - 0.09, w - 0.06], { rinci: 1, beda: 0 }); }
/* Untuk ikon: jorannya berdiri miring, dan talinya jatuh lurus ke bawah. */
const joranIkon = (m) => { const a = 0.92, x0 = -0.72, y0 = -0.12, X = 1.9 * cos(a) - 0.34 * sin(a) + x0, Y = 1.9 * sin(a) + 0.34 * cos(a) + y0; m.di([x0, y0, 0, 0, 0, a], () => m.di([0, 0, 0, 0, P2, 0], () => joran(m, true))); m.ruas([X, Y, 0], [X + 0.02, Y - 0.95, 0], 0.012, 0.012, '#8a9bb5', 3); m.batu(0.13, '#ff4a36', [X + 0.02, Y - 1.0, 0], { rinci: 1, beda: 0 }); m.batu(0.1, '#ffffff', [X + 0.02, Y - 1.1, 0], { rinci: 1, beda: 0 }); };
/** Bentuk yang dipegang, dan letaknya untuk ikon: [tinggi tengah, jauh, putar], sesudah alatnya ditegakkan miring. */
export const ALATNYA = { kapak, beliung, palu, joran };

/* Bahan. Titik nolnya di tanah. */
export function gelondong(m, l = 0.62, r = 0.11) { m.tabung(r, r * 1.04, l, 8, (t, n) => (Math.abs(n.y) > 0.9 ? '#e9bf87' : nada('#9a6238', 0.9 + (Math.sin(t.x * 60) > 0 ? 0.12 : 0))), [0, r, 0, 0, 0, P2]); for (const s of SISI) m.tabung(r * 0.55, r * 0.55, 0.006, 7, '#c98f55', [s * (l / 2 + 0.003), r, 0, 0, 0, P2]); }
export function kayu(m) { m.di([0, 0, 0.115], () => gelondong(m)); m.di([0.03, 0, -0.115, 0, 0.05, 0], () => gelondong(m, 0.58)); m.di([-0.02, 0.19, 0, 0, -0.06, 0], () => gelondong(m, 0.6)); }
export function batu(m) { for (const [x, y, z, r, a] of [[-0.13, 0.11, 0.03, 0.17, 0.4], [0.16, 0.1, 0.07, 0.14, 1.7], [0.03, 0.09, -0.16, 0.13, 2.6], [0.03, 0.27, 0.0, 0.12, 0.9]]) m.batu(r, (t, n) => nada('#b3aca1', 0.88 + n.y * 0.16), [x, y, z, a, a * 2, 0, [1.1, 0.85, 1]], { rinci: 0 }); }
/* Batu akik hijau yang sudah digosok, seperti yang dijadikan mata cincin. */
export function akik(m) { putar(m, [[0.0, 0.0], [0.13, 0.0], [0.19, 0.07], [0.17, 0.14], [0.1, 0.2], [0.0, 0.22]], 9, (t, n) => (n.y > 0.75 ? '#a8f5dc' : n.y > 0.35 ? '#5fe0bd' : n.x > 0.2 ? '#1d9c80' : '#2fc3a0'), [0, 0, 0], { beda: 0.08 }); }
/* Bijih dari bulan. */
/** Satu batang kristal bersudut enam yang ujungnya runcing. T: letaknya, r: tebalnya, h: tingginya. */
export const kristalnya = (m, T, r, h, [gelap, terang] = ['#4fb4ea', '#c9f6ff']) => m.di(T, () => { const w = (t, n) => (n.x + n.z * 0.4 > 0.45 ? terang : n.x < -0.35 ? gelap : campur(gelap, terang, 0.45)); m.tabung(r, r * 0.86, h * 0.7, 6, w, [0, h * 0.35, 0], { beda: 0.03 }); m.tabung(0, r, h * 0.3, 6, w, [0, h * 0.85, 0], { beda: 0.03 }); });
const campur = (a, b, k) => { const x = parseInt(a.slice(1), 16), y = parseInt(b.slice(1), 16), c = (s) => Math.round(((x >> s) & 255) * (1 - k) + ((y >> s) & 255) * k) << s; return `#${(c(16) | c(8) | c(0)).toString(16).padStart(6, '0')}`; };
export const WARNA_BIJIH = { tembaga: ['#8a6a5c', '#e07a3c', '#ffb27a'], perak: ['#6d7894', '#cfdcec', '#ffffff'], kristal: ['#7a6fc0', '#5cc6f2', '#d3faff'] };
/* Gumpalan batunya memakai warna pertama, dan logamnya menonjol sebagai benjolan mengilap. */
const gumpal = (m, [b, l, t], daftar) => { for (const [x, y, z, r, a] of daftar) { m.batu(r, (q, n) => nada(b, 0.9 + n.y * 0.2), [x, y, z, a, a * 2, 0, [1.12, 0.86, 1]], { rinci: 1, kocok: 0.24 }); for (let i = 0; i < 4; i++) { const u = i * 1.9 + a, v = 0.35 + (i % 2) * 0.35; m.batu(r * 0.4, i % 2 ? t : l, [x + cos(u) * r * 0.86, y + v * r * 0.75, z + sin(u) * r * 0.86, u, i, 0, [1, 0.75, 1]], { rinci: 0, beda: 0.04 }); } } };
export function tembaga(m) { gumpal(m, WARNA_BIJIH.tembaga, [[-0.13, 0.13, 0.02, 0.17, 0.4], [0.17, 0.11, 0.05, 0.14, 1.7], [0.02, 0.29, -0.03, 0.12, 2.6]]); }
export function perak(m) { gumpal(m, WARNA_BIJIH.perak, [[0.13, 0.13, 0.02, 0.17, 2.1], [-0.17, 0.11, 0.05, 0.14, 0.7], [0, 0.29, -0.03, 0.12, 1.3]]); }
export function kristal(m) { m.batu(0.2, (t, n) => nada('#8d86c4', 0.9 + n.y * 0.2), [0, 0.05, 0, 0.3, 0.6, 0, [1.3, 0.5, 1.1]], { rinci: 1, kocok: 0.2 }); for (const [x, z, r, h, a, b] of [[0, 0, 0.1, 0.52, 0.05, 0], [0.14, 0.05, 0.075, 0.36, -0.5, 0.2], [-0.14, 0.03, 0.08, 0.38, 0.45, 0.1], [0.03, 0.14, 0.06, 0.26, -0.1, 0.55]]) kristalnya(m, [x, 0.06, z, b, 0, a], r, h); }
/* Tas anyaman yang disampirkan. */
export function tas(m) { const a = ['#e0b468', '#cd9a4c'], n = 5; for (let i = 0; i < n; i++) m.kotak(0.62 + i * 0.022, 0.1, 0.3 + i * 0.012, (t, q, r) => a[(i + (r() > 0.5 ? 1 : 0)) % 2], [0, 0.05 + i * 0.1, 0], { beda: 0.05 }); m.kotak(0.74, 0.07, 0.38, '#8a5230', [0, 0.53, 0]); m.kotak(0.7, 0.3, 0.05, '#d2553a', [0, 0.4, 0.2, -0.05, 0, 0], { atas: 1.05 }); m.kotak(0.12, 0.12, 0.05, '#ffd34d', [0, 0.27, 0.235], { beda: 0.02 }); const T = 11, P = (i) => { const u = (i / T) * PI; return [cos(u) * 0.34, 0.53 + sin(u) * 0.46, 0]; }; for (let i = 0; i < T; i++) m.ruas(P(i), P(i + 1), 0.034, 0.034, '#8a5230', 5); }
/* Telapak tangan, untuk tangan kosong. */
export function telapak(m, kulit = '#f2b98a') { m.kotak(0.36, 0.34, 0.13, kulit, [0, 0.3, 0], { beda: 0.03 }); m.kotak(0.27, 0.16, 0.14, '#e2452f', [0, 0.06, 0], { beda: 0.03 }); for (let i = 0; i < 4; i++) m.di([-0.135 + i * 0.09, 0.45, 0, 0, 0, (1.5 - i) * 0.09], () => { m.kotak(0.078, [0.24, 0.29, 0.27, 0.2][i], 0.1, kulit, [0, [0.12, 0.145, 0.135, 0.1][i], 0], { beda: 0.04, atas: 0.9 }); }); m.di([-0.17, 0.24, 0.02, 0, 0, 0.85], () => m.kotak(0.09, 0.23, 0.11, kulit, [0, 0.11, 0], { beda: 0.04, atas: 0.9 })); }

/* Tunggul tiap pohon, seukuran batang aslinya. */
const TUNGGUL = {
  pisang: (m) => { m.tabung(0.13, 0.15, 0.2, 8, (t, n) => (n.y > 0.9 ? '#f1f6c8' : '#a9c763'), [0, 0.09, 0]); m.tabung(0.07, 0.07, 0.008, 7, '#d3e08e', [0, 0.195, 0]); for (const a of [0.6, 2.7, 4.6]) m.bidang([[cos(a) * 0.12, 0.02, sin(a) * 0.12], [cos(a + 0.5) * 0.2, 0.01, sin(a + 0.5) * 0.2], [cos(a) * 0.34, 0.09, sin(a) * 0.34]], '#c7b06a'); },
  bambu: (m) => { for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.09 + (i % 4) * 0.085, h = 0.12 + ((i * 7) % 5) * 0.035, x = cos(a) * r, z = sin(a) * r; m.ruas([x, 0, z], [x * 1.03, h, z * 1.03], 0.047, 0.044, i % 2 ? '#8fbf4a' : '#a8cf5c', 6); m.tabung(0.036, 0.036, 0.008, 6, '#f4efc4', [x * 1.03, h, z * 1.03]); } },
  lain: (m) => { m.tabung(0.15, 0.2, 0.2, 9, (t, n) => (n.y > 0.9 ? '#edc48c' : nada('#8f5b36', 0.92 + n.x * 0.1)), [0, 0.09, 0]); m.tabung(0.095, 0.095, 0.008, 8, '#cf965a', [0, 0.194, 0]); m.tabung(0.045, 0.045, 0.008, 7, '#edc48c', [0, 0.2, 0]); for (const a of [0.3, 1.8, 3.2, 4.9]) m.ruas([cos(a) * 0.12, 0.08, sin(a) * 0.12], [cos(a) * 0.32, 0.0, sin(a) * 0.32], 0.06, 0.028, '#7d4e2e', 5); },
};
export const jenisTunggul = (j) => (TUNGGUL[j] ? j : 'lain'), tunggul = (m, j) => TUNGGUL[jenisTunggul(j)](m);
/** Batu di tanah, dengan jari-jari satu. */
export function batuTanah(m) { m.batu(1, (t, n) => nada('#b5a18d', 0.9 + n.y * 0.14), [0, 0.36, 0, 0.4, 0, 0.2, [1.16, 0.86, 1]], { rinci: 1, kocok: 0.2 }); m.batu(0.34, '#cfc2b0', [0.92, 0.12, 0.5, 1, 2, 0], { rinci: 0 }); }

/* Bidikan ikon: [tinggi tengah, jauh, putar, miring]. Alatnya ditegakkan dulu dengan kepala di atas. */
const tegak = (fn, z = 0.18) => (m) => m.di([0, 0.5, 0, 0, 0, -0.62], () => m.di([0, 0, 0, -P2, 0, 0], () => m.di([0, 0, -z, 0, 0, P2], () => fn(m))));
export const IKON = { kapak: [tegak(kapak, 0.24), 0.52, 2.8, 0], beliung: [tegak(beliung, 0.24), 0.52, 2.7, 0], palu: [tegak(palu, 0.3), 0.52, 2.85, 0.25], joran: [joranIkon, 0.72, 4, 0], telapak: [telapak, 0.4, 1.75, -0.25], tas: [tas, 0.46, 2.25, 0.35], kayu: [kayu, 0.18, 1.5, 0.6], batu: [batu, 0.17, 1.25, 0.4], akik: [akik, 0.1, 0.85, 0.3], tembaga: [tembaga, 0.2, 1.4, 0.4], perak: [perak, 0.2, 1.4, 0.4], kristal: [kristal, 0.3, 1.45, 0.3] };
