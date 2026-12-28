// Bentuk benda musim. Titik nol di tanah, menghadap +z, ukurannya satuan planet: orang sekitar 1,1 satuan.
import { nada } from '../bentuk.js'; import * as T from '../tokoh.js'; import { TAMBAHAN } from '../baju/isi.js';
const { sin, cos, PI } = Math, TAU = PI * 2, SISI = [-1, 1], TANGKAI = '#4f9e3e', kitar = (n, fn) => { for (let i = 0; i < n; i++) fn((i / n) * TAU, i); };

/* Lima jenis kembang liar. Tangkainya sekitar 0,4 satuan, dan kelopaknya besar supaya kelihatan dari kamera planet. */
const tangkai = (m, t, x = 0) => { m.ruas([0, 0, 0], [x, t, 0], 0.02, 0.016, TANGKAI, 4); for (const s of SISI) m.batu(0.09, nada(TANGKAI, 1.1), [s * 0.08, t * 0.3, 0.01, 0, 0, s * -0.7, [1.3, 0.4, 0.55]], { rinci: 0 }); };
const KELOPAK = [
  (m) => { tangkai(m, 0.36); m.di([0, 0.38, 0, 0.55, 0, 0], () => { kitar(7, (a) => m.batu(0.085, '#ff7fae', [cos(a) * 0.105, 0, sin(a) * 0.105, 0, -a, 0, [1.3, 0.35, 0.72]], { rinci: 0, beda: 0.06 })); m.batu(0.062, '#ffd23e', [0, 0.025, 0], { rinci: 1 }); }); },
  (m) => { tangkai(m, 0.42); m.di([0, 0.44, 0, 0.6, 0, 0], () => { kitar(11, (a, i) => m.batu(0.085, i % 2 ? '#ffc62e' : '#ffdc5a', [cos(a) * 0.13, 0, sin(a) * 0.13, 0, -a, 0, [1.3, 0.3, 0.5]], { rinci: 0 })); m.batu(0.09, '#7a4a26', [0, 0.02, 0, 0, 0, 0, [1, 0.6, 1]], { rinci: 1 }); }); },
  (m) => { for (const [x, z, t] of [[0, 0, 0.44], [0.11, 0.05, 0.34], [-0.1, 0.04, 0.37]]) { m.ruas([x * 0.3, 0, z], [x, t, z], 0.016, 0.014, TANGKAI, 4); for (let i = 0; i < 4; i++) m.batu(0.062 - i * 0.009, i % 2 ? '#a272e0' : '#8a58cc', [x, t - 0.1 + i * 0.062, z, i, i, 0], { rinci: 0 }); } },
  (m) => { tangkai(m, 0.34); m.di([0, 0.35, 0, 0.12, 0, 0], () => { kitar(5, (a) => m.batu(0.095, '#ff7a3e', [cos(a) * 0.062, 0.07, sin(a) * 0.062, sin(a) * -0.25, 0, cos(a) * 0.25, [0.72, 1.35, 0.72]], { rinci: 0, beda: 0.08 })); m.batu(0.05, '#ffd86a', [0, 0.14, 0], { rinci: 0 }); }); },
  (m) => { tangkai(m, 0.32, 0.04); m.batu(0.09, nada(TANGKAI, 1.05), [-0.12, 0.05, 0.03, 0, 0, 0.4, [1.4, 0.4, 0.8]], { rinci: 0 }); for (const [x, y, z, r] of [[0.04, 0.36, 0, 0.1], [-0.07, 0.31, 0.06, 0.075], [0.13, 0.3, 0.06, 0.075], [0.03, 0.29, 0.12, 0.07]]) { m.batu(r, '#ffffff', [x, y, z, x * 9, y * 9, 0], { rinci: 1, beda: 0.05 }); m.batu(r * 0.4, '#ffd23e', [x, y + r * 0.45, z + r * 0.75], { rinci: 0, beda: 0 }); } },
];
export const kembangLiar = (m, w = 0) => KELOPAK[w % KELOPAK.length](m), WARNA_KEMBANG = ['#ff7fae', '#ffc62e', '#a272e0', '#ff7a3e', '#ffffff'];
/** Seikat kembang, untuk tombol Kasih. */
export const ikatan = (m) => { for (const [w, x, z, a] of [[0, -0.12, 0.02, 0.3], [1, 0.12, -0.03, -0.3], [2, 0, -0.1, 0], [3, 0.02, 0.1, 0.05]]) m.di([x * 0.4, 0, z, 0.1, 0, a, 1.15], () => kembangLiar(m, w)); m.tabung(0.12, 0.07, 0.2, 6, '#fff6e4', [0, 0.12, 0.02]); m.tabung(0.125, 0.115, 0.04, 6, '#ff5a7e', [0, 0.13, 0.02]); };

/* Layangan putus. Titik nolnya di tengah layangan, benangnya menjuntai. */
export const WARNA_LAYANG = [['#ff4f3a', '#ffffff', '#ffc62e'], ['#2f7fd0', '#ffd23e', '#ffffff'], ['#8f5fb8', '#ff9fc0', '#ffd23e'], ['#2ca06a', '#fff6e4', '#ff7a3e']];
export function layangan(m, [a, b, c] = WARNA_LAYANG[0]) {
  const P = { a: [0, 0.6, 0], b: [0.45, 0.14, 0], c: [0, -0.5, 0], d: [-0.45, 0.14, 0], o: [0, 0.14, 0.07] }; for (const [x, y, w] of [['a', 'b', a], ['b', 'c', b], ['c', 'd', a], ['d', 'a', b]]) m.bidang([P.o, P[x], P[y]], w, 0.03);
  m.ruas(P.a, P.c, 0.014, 0.014, '#d9b356', 4); m.ruas(P.d, P.b, 0.014, 0.014, '#d9b356', 4); let q = P.c; for (let i = 0; i < 6; i++) { const p = [(i % 2 ? 0.07 : -0.06) * (1 + i * 0.12), q[1] - 0.13, 0.02 * i]; m.ruas(q, p, 0.01, 0.01, '#ffffff', 3); m.kotak(0.14, 0.055, 0.02, i % 2 ? c : a, [p[0], p[1], p[2], 0, 0, i % 2 ? 0.5 : -0.5]); q = p; }
  let r = [0, 0.1, 0.07]; for (let i = 0; i < 7; i++) { const p = [0.1 * sin(i * 0.9), -0.1 - i * 0.16, 0.16 + i * 0.03]; m.ruas(r, p, 0.006, 0.006, '#fff6e4', 3); r = p; }
}

/* Salju. SALJU: warna mukanya, sedikit kebiruan supaya bentuknya tetap kelihatan di atas tanah yang putih. */
const SALJU = ['#e6edf8', '#d9e3f3', '#f2f6fc'], salju = (t, n, r) => SALJU[Math.floor(r() * 3)];
/** Bola berjari-jari 1 dengan titik nol di tengah. Ada sedikit rumput yang ikut tergulung. */
export function bolaSalju(m) { m.batu(1, salju, [0, 0, 0], { rinci: 3, kocok: 0.05, beda: 0.03 }); for (const [a, b] of [[0.6, 0.3], [2.4, -0.5], [4.1, 0.8], [5.2, -0.9], [1.5, 1.2]]) m.di([0, 0, 0, b, a, 0], () => { m.kotak(0.05, 0.2, 0.03, '#7cc64e', [0, 0.02, 0.985, 0.4, 0, a]); m.kotak(0.04, 0.15, 0.03, '#5aa53e', [0.08, 0, 0.98, 0.3, 0, -a]); }); }
/** Boneka salju bercaping, bersyal, dan hidungnya cabai. */
export function bonekaSalju(m, k = 0) {
  m.batu(0.4, salju, [0, 0.33, 0], { rinci: 2, kocok: 0.05, beda: 0.03 }); m.batu(0.3, salju, [0, 0.86, 0], { rinci: 2, kocok: 0.04, beda: 0.03 }); for (const s of SISI) { m.batu(0.036, '#2a1a1c', [s * 0.1, 0.94, 0.27], { rinci: 1, beda: 0 }); m.ruas([s * 0.32, 0.5, 0.02], [s * 0.68, 0.78, 0.08], 0.022, 0.014, '#7a5232', 4); m.ruas([s * 0.56, 0.69, 0.06], [s * 0.6, 0.86, 0.1], 0.013, 0.008, '#7a5232', 3); m.ruas([s * 0.56, 0.69, 0.06], [s * 0.72, 0.68, 0.14], 0.013, 0.008, '#7a5232', 3); }
  m.tabung(0.045, 0.004, 0.24, 6, '#f03a24', [0, 0.86, 0.38, PI / 2 + 0.12, 0, 0]); m.tabung(0.03, 0.04, 0.03, 5, '#4fae4a', [0, 0.873, 0.275, PI / 2, 0, 0]); for (let i = 0; i < 5; i++) m.batu(0.02, '#2a1a1c', [-0.1 + i * 0.05, 0.775 - 0.016 * cos((i - 2) * 0.9), 0.283 - Math.abs(i - 2) * 0.008], { rinci: 0, beda: 0 }); for (const y of [0.3, 0.45]) m.batu(0.034, '#2a1a1c', [0, y, 0.395 - (y - 0.3) * 0.28], { rinci: 0, beda: 0 });
  const [a, b] = [['#e2452f', '#fff6e4'], ['#2f7fd0', '#ffd76a'], ['#2c8a6e', '#fff6e4']][k % 3]; m.di([0, 0.03, 0, 0, 0, 0, [0.72, 0.66, 0.72]], () => TAMBAHAN.syal.badan(m, [a, b])); if (k % 3 === 1) m.di([0, 1.1, -0.04, -0.12, 0, 0.08], () => { m.tabung(0.17, 0.23, 0.26, 9, '#3fb98a', [0, 0.1, 0]); m.tabung(0.235, 0.235, 0.03, 9, '#2c9a70', [0, -0.03, 0]); }); else m.di([0, 1.03, -0.03, -0.14, 0, 0, 0.56], () => T.caping(m));
}

/* Hewan musim. */
export const kupuSayap = (m, w = '#ffffff') => { m.bidang([[0, 0, -0.02], [0.11, 0, -0.12], [0.15, 0, -0.02], [0, 0, 0.03]], w, 0.02); m.bidang([[0, 0, 0.0], [0.11, 0, 0.02], [0.08, 0, 0.1], [0, 0, 0.06]], w, 0.1); };
export function katak(m) { const h = '#5cb84a'; m.batu(0.2, h, [0, 0.15, 0, -0.25, 0, 0, [1, 0.72, 1.12]], { rinci: 1 }); m.batu(0.15, '#dff0a8', [0, 0.1, 0.09, 0, 0, 0, [1, 0.6, 0.8]], { rinci: 1 }); for (const s of SISI) { m.batu(0.062, h, [s * 0.1, 0.29, 0.1], { rinci: 1 }); m.batu(0.036, '#ffffff', [s * 0.105, 0.3, 0.145], { rinci: 1, beda: 0 }); m.batu(0.022, '#22181c', [s * 0.107, 0.302, 0.175], { rinci: 0, beda: 0 }); m.batu(0.1, nada(h, 0.88), [s * 0.17, 0.08, -0.09, 0, s * 0.5, 0, [0.7, 0.7, 1.2]], { rinci: 0 }); m.kotak(0.09, 0.025, 0.12, nada(h, 0.92), [s * 0.16, 0.015, 0.12]); } m.kotak(0.12, 0.012, 0.02, '#3c7a34', [0, 0.17, 0.212], { beda: 0 }); }
/** Syal untuk tetangga di musim salju. */
export const syalTetangga = (m, k) => TAMBAHAN.syal.badan(m, [['#e2452f', '#fff6e4'], ['#ffc62e', '#8a5a2e'], ['#8f5fb8', '#ffd9e2'], ['#2c8a6e', '#fff6e4']][k % 4]);
