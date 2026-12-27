// Pemain dan orang pasar. Kepalanya besar supaya wajahnya tetap terbaca di papan. Tingginya sekitar 1,3 dan menghadap ke z positif.
import { balok, bola, cincin, irisan, kerucut, tabung } from './bentuk.js';
const PI = Math.PI, HITAM = '#241a2b';
const mata = (r, y, z, jarak = 0.105, s = 0.05) => { for (const x of [-jarak, jarak]) r.tambah(bola(s, s * 1.25, 0.03), HITAM, { x, y, z }, { belang: 0 }).tambah(bola(s * 0.36, s * 0.36, 0.02), '#ffffff', { x: x + 0.014, y: y + 0.024, z: z + 0.026 }, { belang: 0 }); };
const pipi = (r, y, z, w = '#ff8d7a') => { for (const x of [-0.19, 0.19]) r.tambah(bola(0.05, 0.034, 0.02), w, { x, y, z, ry: x * 2 }, { belang: 0 }); };
const senyum = (r, y, z, l = 0.075, w = '#8c2230') => r.tambah(irisan([[-l, 0.02], [l, 0.02], [l * 0.55, -0.045], [-l * 0.55, -0.045]], 0.03), w, { y, z }, { belang: 0 });
const kaki = (r, warna, sandal, y = 0.2) => { for (const x of [-0.1, 0.1]) r.tambah(tabung(0.055, 0.05, y, 6), warna, { x, y: 0.03 }).tambah(balok(0.11, 0.045, 0.2), sandal, { x, z: 0.035 }); };
const tangan = (r, lengan, kulit, y, buka = 0.5, kanan = buka, x = 0.2) => { for (const k of [-1, 1]) r.di({ x: k * x, y, rz: k * (k > 0 ? kanan : buka) + PI }, () => { r.tambah(tabung(0.05, 0.065, 0.15, 6), lengan).tambah(tabung(0.04, 0.045, 0.14, 6), kulit, { y: 0.14 }).tambah(bola(0.058), kulit, { y: 0.3 }); }); };

export function tanteLis(r) {
  const K = '#eeb58a', R = '#3a1d2e'; kaki(r, K, '#ffd23c'); r.tambah(tabung(0.17, 0.27, 0.42, 8), '#ff5d8f', { y: 0.2 }).tambah(tabung(0.275, 0.29, 0.06, 8), '#ffd23c', { y: 0.2 }).tambah(cincin(0.13, 0.03, 9), '#ffd23c', { y: 0.6, z: 0.03, rx: PI / 2 - 0.3 });
  tangan(r, '#ff5d8f', K, 0.57, 0.55, 2.2); r.tambah(balok(0.2, 0.15, 0.09), '#8a3df0', { x: -0.36, y: 0.16, z: 0.05 }).tambah(cincin(0.07, 0.014, 8, PI), '#ffd23c', { x: -0.36, y: 0.31, z: 0.05 });
  r.tambah(bola(0.27, 0.26, 0.25), K, { y: 0.84 }); for (const [x, y, z, s] of [[0, 1.08, -0.05, 0.27], [-0.14, 1.2, -0.05, 0.2], [0.14, 1.2, -0.05, 0.2], [0, 1.34, -0.05, 0.2], [-0.22, 0.95, -0.1, 0.17], [0.22, 0.95, -0.1, 0.17], [0, 0.88, -0.17, 0.22]]) r.tambah(bola(s), R, { x, y, z, ry: x * 6 }); r.tambah(bola(0.07), '#ffd23c', { x: 0.17, y: 1.16, z: 0.13 });
  // Kacamata hitam besar dan anting.
  for (const x of [-0.11, 0.11]) r.tambah(tabung(0.105, 0.105, 0.03, 8), '#fff1d6', { x, y: 0.88, z: 0.22, rx: PI / 2 }).tambah(tabung(0.083, 0.083, 0.04, 8), '#2b1a48', { x, y: 0.88, z: 0.223, rx: PI / 2 }, { belang: 0 }).tambah(balok(0.03, 0.05, 0.01), '#9a86d8', { x: x - 0.025, y: 0.88, z: 0.266, rz: -0.5 }, { belang: 0 }); for (const x of [-0.27, 0.27]) r.tambah(bola(0.045), '#ffd23c', { x, y: 0.74 }); senyum(r, 0.74, 0.225, 0.07, '#d3164a');
}
export function masBagyo(r) {
  const K = '#b97a4c'; kaki(r, '#4b2e20', '#5b3320', 0.14); r.tambah(tabung(0.2, 0.18, 0.2, 8), (i) => (i % 3 ? '#5b3320' : '#d9a45b'), { y: 0.13 }); for (let i = 0; i < 6; i++) r.tambah(tabung(0.2 - i * 0.004, 0.202 - i * 0.004, 0.056, 9), i % 2 ? '#0f8f86' : '#25c9b8', { y: 0.32 + i * 0.054 }, { belang: 0.02 });
  tangan(r, '#1fb3a5', K, 0.59, 0.35, 0.9); r.tambah(bola(0.27, 0.26, 0.25), K, { y: 0.86 }).tambah(tabung(0.2, 0.285, 0.2, 9), (i) => (i % 2 ? '#5b2f1a' : '#7a4424'), { y: 0.95 }, { belang: 0.08 }).tambah(tabung(0.288, 0.288, 0.05, 9), '#d9a45b', { y: 0.94 }).tambah(bola(0.09, 0.08, 0.09), '#5b2f1a', { y: 1.0, z: -0.26 }).tambah(irisan([[-0.07, 0], [0.07, 0], [0, 0.13]], 0.02), '#d9a45b', { y: 0.98, z: 0.24, rx: -0.25 });
  mata(r, 0.85, 0.235); pipi(r, 0.77, 0.205, '#d9694f'); senyum(r, 0.745, 0.232, 0.085, '#ffffff'); r.tambah(bola(0.045, 0.04, 0.05), '#a5683d', { y: 0.8, z: 0.25 }); for (const k of [-1, 1]) r.tambah(balok(0.1, 0.022, 0.02), HITAM, { x: k * 0.11, y: 0.93, z: 0.235, rz: -k * 0.2 }, { belang: 0 });
}
export function siUdin(r) {
  const K = '#c98a58'; kaki(r, K, '#e2342d', 0.16); r.tambah(tabung(0.19, 0.2, 0.12, 8), '#2f6fd0', { y: 0.16 }).tambah(tabung(0.16, 0.26, 0.32, 8), '#ffc531', { y: 0.25 }).tambah(irisan([[-0.07, 0], [0, 0.1], [0.07, 0], [0, -0.1]], 0.02), '#e2342d', { y: 0.4, z: 0.215, rx: -0.3 }); tangan(r, '#ffc531', K, 0.52, 0.9, 2.5);
  r.tambah(tabung(0.012, 0.012, 0.22, 4), '#ffffff', { x: 0.4, y: 0.78 }).tambah(tabung(0.1, 0.1, 0.05, 9), (i) => (i % 2 ? '#ff4b7d' : '#ffffff'), { x: 0.4, y: 1.03, z: -0.02, rx: PI / 2 });
  r.tambah(bola(0.29, 0.27, 0.27), K, { y: 0.8 });r.di({ y: 0.93, z: -0.03, rx: -0.3 }, () => r.tambah(tabung(0.21, 0.27, 0.17, 9), '#2f6fd0', { y: 0.03 }).tambah(tabung(0.27, 0.37, 0.08, 9), '#3f86ee', { y: -0.02 })); mata(r, 0.79, 0.255, 0.115, 0.056); pipi(r, 0.71, 0.225); senyum(r, 0.69, 0.25, 0.09, '#8c2230'); r.tambah(balok(0.05, 0.03, 0.02), '#ffffff', { x: 0.02, y: 0.682, z: 0.268 }, { belang: 0 }); for (const x of [-0.29, 0.29]) r.tambah(bola(0.06), K, { x, y: 0.79 });
}
export function pakKos(r) {
  const K = '#dba072'; for (const x of [-0.1, 0.1]) r.tambah(balok(0.12, 0.05, 0.2), '#3da34d', { x, z: 0.05 }).tambah(tabung(0.05, 0.05, 0.1, 6), K, { x, y: 0.04 }); for (let i = 0; i < 5; i++) r.tambah(tabung(0.25 - i * 0.004, 0.254 - i * 0.004, 0.064, 8), (f) => ((Math.floor(f / 2) + i) % 2 ? '#7c5cff' : i % 2 ? '#b9a5ff' : '#5a3bd6'), { y: 0.11 + i * 0.062 }, { belang: 0.02 }); r.tambah(tabung(0.265, 0.265, 0.05, 8), '#b9a5ff', { y: 0.4 });
  r.tambah(bola(0.25, 0.2, 0.23), '#f4f7ff', { y: 0.5, z: 0.04 }, { belang: 0.02 }).tambah(tabung(0.15, 0.215, 0.16, 8), K, { y: 0.56 }).tambah(balok(0.2, 0.05, 0.02), K, { y: 0.63, z: 0.17 }); tangan(r, K, K, 0.62, 0.75, 0.6, 0.21); for (const x of [-0.155, 0.155]) r.tambah(balok(0.05, 0.13, 0.3), '#f4f7ff', { x, y: 0.52, rz: x * 1.4 }); r.tambah(balok(0.17, 0.25, 0.02), '#e9c383', { x: 0.42, y: 0.3, z: 0.08, rz: 0.2 }).tambah(balok(0.03, 0.16, 0.03), '#a9683a', { x: 0.39, y: 0.2, z: 0.08, rz: 0.2 });
  r.tambah(bola(0.27, 0.26, 0.25), K, { y: 0.92 }); for (const x of [-0.24, 0.24]) r.tambah(bola(0.09, 0.1, 0.13), '#5a5560', { x, y: 0.9, z: -0.06 }); for (const k of [-1, 0, 1]) r.tambah(tabung(0.008, 0.012, 0.16, 4), '#5a5560', { x: k * 0.05, y: 1.15, rz: -k * 0.45 }); mata(r, 0.91, 0.235); for (const k of [-1, 1]) r.tambah(balok(0.12, 0.034, 0.03), '#5a5560', { x: k * 0.11, y: 1.0, z: 0.225, rz: -k * 0.35 }, { belang: 0 }).tambah(balok(0.13, 0.045, 0.04), '#5a5560', { x: k * 0.06, y: 0.8, z: 0.245, rz: -k * 0.28 }, { belang: 0 }); r.tambah(bola(0.055, 0.05, 0.055), '#c9855a', { y: 0.855, z: 0.255 });
}
export function kangParkir(r) {
  const K = '#a86b42'; kaki(r, '#2b3350', HITAM, 0.24); r.tambah(tabung(0.19, 0.2, 0.36, 8), '#ff7a1a', { y: 0.24 }).tambah(tabung(0.203, 0.205, 0.05, 8), '#e9ff6a', { y: 0.34 }, { nyala: true }); tangan(r, '#ff7a1a', K, 0.55, 2.6, 1.55); r.tambah(tabung(0.035, 0.045, 0.2, 6), '#ff3b2e', { x: 0.5, y: 0.56 }, { nyala: true });
  r.tambah(bola(0.26, 0.25, 0.24), K, { y: 0.83 }).tambah(tabung(0.2, 0.265, 0.13, 9), '#2b3350', { y: 0.95 }).tambah(balok(0.34, 0.03, 0.17), '#1d2438', { y: 0.95, z: 0.28 }); mata(r, 0.84, 0.225); r.tambah(bola(0.05, 0.05, 0.07), '#ffd23c', { y: 0.72, z: 0.27 }).tambah(balok(0.16, 0.03, 0.03), HITAM, { y: 0.77, z: 0.235 }, { belang: 0 });
}
// Pengunjung pasar: sederhana saja, karena mereka hanya mengisi latar.
export function pengunjung(r, baju, bawah, rambut, kulit = '#c98a58', kerudung = false) { kaki(r, bawah, HITAM, 0.22); r.tambah(tabung(0.13, 0.2, 0.36, 7), baju, { y: 0.22 }); tangan(r, baju, kulit, 0.52, 0.35, 0.35, 0.16); r.tambah(bola(0.21, 0.21, 0.2), kulit, { y: 0.74 }); if (kerudung) r.tambah(bola(0.25, 0.25, 0.2), rambut, { y: 0.77, z: -0.07 }).tambah(kerucut(0.26, 0.3, 7), rambut, { y: 0.42 }); else r.tambah(bola(0.225, 0.17, 0.21), rambut, { y: 0.84, z: -0.05 }); mata(r, 0.74, 0.185, 0.08, 0.036); }
export const PEMAIN = [
  { id: 'lis', nama: 'Tante Lis', warna: '#ff5d8f', buat: tanteLis }, { id: 'bagyo', nama: 'Mas Bagyo', warna: '#19c2b1', buat: masBagyo },
  { id: 'udin', nama: 'Si Udin', warna: '#ffc531', buat: siUdin }, { id: 'kos', nama: 'Pak Kos', warna: '#8a6bff', buat: pakKos },
];

// Tiga pilihan suit. Gajah menang dari orang, orang menang dari semut, semut menang dari gajah.
export function gajah(r) {
  const G = '#9aa3bd', M = '#ffb3c1'; r.tambah(bola(0.4, 0.36, 0.42), G, { y: 0.5, z: -0.15 }); for (const x of [-0.2, 0.2]) for (const z of [-0.35, 0.08]) r.tambah(tabung(0.11, 0.12, 0.3, 7), G, { x, z }); r.tambah(bola(0.31, 0.3, 0.28), G, { y: 0.8, z: 0.22 });
  for (const k of [-1, 1]) r.tambah(bola(0.25, 0.28, 0.06), G, { x: k * 0.4, y: 0.84, z: 0.14, ry: k * 0.35 }).tambah(bola(0.17, 0.2, 0.05), M, { x: k * 0.41, y: 0.83, z: 0.175, ry: k * 0.35 }).tambah(kerucut(0.045, 0.22, 6), '#fff6e2', { x: k * 0.13, y: 0.64, z: 0.45, rx: 1.9 }); for (const [y, z, a, s] of [[0.74, 0.5, 0.5, 0.1], [0.6, 0.58, 0.15, 0.085], [0.46, 0.62, -0.2, 0.07], [0.36, 0.68, -1.1, 0.06]]) r.tambah(bola(s, s * 1.25, s), G, { y, z, rx: a }); mata(r, 0.88, 0.47, 0.13, 0.045);
}
export function semut(r) {
  const W = '#d8321f', G = '#a81f14'; r.tambah(bola(0.3, 0.26, 0.32), G, { y: 0.42, z: -0.42 }).tambah(bola(0.18, 0.17, 0.2), W, { y: 0.42 }).tambah(bola(0.29, 0.27, 0.26), W, { y: 0.62, z: 0.3 }); for (const k of [-1, 1]) { for (const [z, a] of [[-0.14, 0.4], [0, 0], [0.14, -0.4]]) r.tambah(tabung(0.022, 0.028, 0.42, 5), G, { x: k * 0.44, y: 0, z: z * 2.2, rz: k * 0.85, ry: k * a }); r.tambah(tabung(0.018, 0.022, 0.3, 5), G, { x: k * 0.1, y: 0.82, z: 0.34, rz: -k * 0.45, rx: 0.3 }).tambah(bola(0.05), G, { x: k * 0.24, y: 1.1, z: 0.43 }); } mata(r, 0.67, 0.52, 0.12, 0.065); senyum(r, 0.52, 0.525, 0.08, '#5b0f0a');
}
export function orang(r) { pengunjung(r, '#ffc531', '#2f6fd0', '#2a1a20'); }
