// Bentuk semua benda untuk menggoreng dari dekat: potongan daging yang bisa matang, panci ungkep, minyak, capit, saringan, tutup, dan lalapannya. Kompor, wajan, dan ruangannya dari masak/isi.js.
// Potongannya rebah di titik nol dengan kedua sisi menghadap atas dan bawah, dan jari-jarinya sekitar 0,3 satuan wajan.
import * as THREE from 'three'; import { Model, V, putar } from '../bentuk.js'; import { cobek, gunungNasi, piring, sambal, timun } from '../masak/isi.js';
const { sin, cos, PI, min, max, abs, hypot, floor } = Math, TAU = PI * 2, P2 = PI / 2, SISI = [-1, 1], jepit = (x, a = 0, b = 1) => max(a, min(b, x)), halus = (a, b, x) => { const k = jepit((x - a) / (b - a)); return k * k * (3 - 2 * k); }, C = (w) => new THREE.Color(w), P = '#ffffff';

/* Potongan daging: [dagingnya, tulangnya]. Dagingnya putih, karena warnanya dihitung dari matangnya. */
const bongkol = (m, x, z) => { for (const s of SISI) m.batu(0.042, '#fff6e6', [x, 0, z + s * 0.03], { rinci: 1, beda: 0.03 }); };
export const POTONGAN = {
  dagingAyam: [
    [(m) => { m.batu(0.21, P, [-0.09, 0, 0, 0, 0, 0, [1.12, 0.78, 0.98]], { rinci: 2, kocok: 0.05 }); m.ruas([0, 0, 0], [0.23, 0, 0], 0.145, 0.062, P, 9); }, (m) => { m.ruas([0.2, 0, 0], [0.37, 0, 0], 0.032, 0.03, '#fff1da', 6); bongkol(m, 0.38, 0); }],
    [(m) => { m.ruas([-0.26, 0, 0.1], [-0.02, 0, -0.12], 0.115, 0.085, P, 8); m.batu(0.115, P, [-0.26, 0, 0.1, 0, 0, 0, [1, 0.85, 1]], { rinci: 1 }); m.batu(0.09, P, [-0.01, 0, -0.13], { rinci: 1 }); m.ruas([0, 0, -0.12], [0.24, 0, 0.09], 0.088, 0.062, P, 8); m.batu(0.066, P, [0.24, 0, 0.09], { rinci: 1 }); m.ruas([0.24, 0, 0.09], [0.36, 0, -0.03], 0.052, 0.022, P, 6); }, null],
    [(m) => { m.batu(0.26, P, [0, 0, 0, 0, 0.3, 0, [1.12, 0.6, 0.86]], { rinci: 2, kocok: 0.12 }); m.batu(0.15, P, [0.13, 0.01, 0.1, 0, 0, 0, [1.1, 0.75, 0.8]], { rinci: 1, kocok: 0.1 }); }, (m) => { for (let i = 0; i < 3; i++) m.ruas([-0.22 + i * 0.05, 0, -0.16 + i * 0.03], [-0.31 + i * 0.02, 0, -0.21 + i * 0.05], 0.018, 0.012, '#fff1da', 5); }],
    [(m) => { m.batu(0.235, P, [-0.03, 0, 0.01, 0, 0.5, 0, [1.06, 0.7, 1]], { rinci: 2, kocok: 0.09 }); m.batu(0.14, P, [0.15, 0, -0.08, 0, 0, 0, [1.1, 0.8, 0.9]], { rinci: 1 }); }, (m) => { m.ruas([0.2, 0, -0.1], [0.32, 0, -0.16], 0.034, 0.03, '#fff1da', 6); bongkol(m, 0.33, -0.165); }],
  ],
  dagingKambing: [0, 1, 2, 3].map((i) => (i % 2 ? [(m) => { m.batu(0.21, P, [-0.06, 0, 0, 0, i * 0.4, 0, [1.05, 0.72, 0.98]], { rinci: 2, kocok: 0.14 }); m.ruas([0, 0, 0], [0.2, 0, 0.02], 0.13, 0.07, P, 8); }, (m) => { m.ruas([0.17, 0, 0.02], [0.34, 0, 0.03], 0.038, 0.036, '#fff1da', 7); m.tabung(0.05, 0.05, 0.04, 8, '#fffaf0', [0.35, 0, 0.03, 0, 0, P2]); m.tabung(0.024, 0.024, 0.046, 6, '#d9907c', [0.352, 0, 0.03, 0, 0, P2]); }]
    : [(m) => { for (const s of SISI) m.batu(0.17, P, [-0.02, 0, s * 0.1, 0, s * 0.2, 0, [1.35, 0.62, 0.85]], { rinci: 2, kocok: 0.1 }); }, (m) => { for (const s of SISI) { let p = [0.12, 0, s * 0.1]; for (let j = 1; j <= 4; j++) { const q = [0.12 + j * 0.065, 0.012 * j, s * (0.1 + 0.012 * j)]; m.ruas(p, q, 0.032, 0.03, '#fff1da', 6); p = q; } m.batu(0.036, '#fffaf0', p, { rinci: 0 }); } }])),
  dagingSapi: [0, 1, 2, 3].map((i) => [(m) => { m.batu(0.28, P, [0, 0, 0, 0, i * 0.5, 0, [1.12 - (i % 2) * 0.1, 0.34, 0.84 + (i % 2) * 0.1]], { rinci: 2, kocok: 0.1 }); for (const s of SISI) for (let j = -2; j < 3; j++) m.ruas([-0.17 + abs(j) * 0.04, s * 0.086, j * 0.072], [0.17 - abs(j) * 0.04, s * 0.086, j * 0.072 + 0.02], 0.014, 0.012, P, 4); }, null]),
};
const MENTAH = { dagingAyam: C('#f3bfa0'), dagingKambing: C('#c9574b'), dagingSapi: C('#b9423f') }, KUKUS = { dagingAyam: C('#eec063'), dagingKambing: C('#c08a4c'), dagingSapi: C('#ad7440') }, BUMBU = C('#f2a81e'), EMAS = C('#e09a2e'), COKELAT = C('#b2601c'), TUA = C('#6a3816'), HITAM = C('#1b1413');
/** Warna satu titik daging. bumbu: 0 sampai 1. ungkep: sudah diungkep. m dan g: matang dan gosongnya. acak: -0,5 sampai 0,5. */
export function warnaDaging(w, daging, { bumbu = 1, ungkep = 1, m = 0, g = 0, acak = 0 }) { w.copy(MENTAH[daging]).lerp(BUMBU, jepit(bumbu * 1.7 - (acak + 0.5) * 0.7) * 0.82); if (ungkep) w.lerp(KUKUS[daging], 0.8); return w.lerp(EMAS, halus(0.12, 0.75, m + acak * 0.16) * 0.92).lerp(COKELAT, halus(0.72, 1.3, m + acak * 0.3) * 0.9).lerp(TUA, halus(1.35, 2.15, m + acak * 0.25) * 0.9).lerp(HITAM, jepit(g * 1.7 + acak * 0.3 * min(1, g * 4)) * 0.95).multiplyScalar(1 + acak * 0.13); }
const muka = (fn, benih) => { const m = new Model(benih, 0); fn(m); const isi = []; for (let i = 0; i < m.p.length; i += 9) isi.push({ atas: jepit(0.5 + (m.p[i + 1] + m.p[i + 4] + m.p[i + 7]) / 0.36), acak: ((i / 9) * 0.618034) % 1 - 0.5 }); return { m, isi }; };

/** Satu potong yang warnanya mengikuti aturan. */
export function buatPotong(P, daging, i, induk) {
  const g = P.grup(induk), [isi, tulang] = POTONGAN[daging][i], { m, isi: F } = muka(isi, 4 + i), bahan = new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#000000', shininess: 50 }), o = m.jadi(bahan), a = o.geometry.attributes.color, w = C('#fff'); o.geometry.userData.kaku = true; g.add(o); if (tulang) P.benda(tulang, { induk: g, benih: 4 + i }); let lalu = '';
  return { g, gambar(q, ungkep) { const [s0, s1] = q.sisi, kunci = [q.bumbu, s0.matang, s1.matang, s0.gosong, s1.gosong].map((v) => floor(v * 40)).join() + (ungkep ? 1 : 0); if (kunci === lalu) return; lalu = kunci; F.forEach((f, n) => { const h = f.atas; warnaDaging(w, daging, { bumbu: q.bumbu, ungkep, m: s1.matang * h + s0.matang * (1 - h), g: s1.gosong * h + s0.gosong * (1 - h), acak: f.acak }); for (let j = 0; j < 3; j++) w.toArray(a.array, n * 9 + j * 3); }); a.needsUpdate = true; bahan.specular.setScalar(ungkep ? 0.1 + 0.12 * min(1, (s0.matang + s1.matang) / 2) : 0.05 * q.bumbu); } };
}
/** Potongan yang sudah matang, sekali cetak. Dipakai untuk tombol, warung, dan yang dibawa pemain. */
export function potongMatang(m, daging, i, matang = 1.05) { const [isi, tulang] = POTONGAN[daging][i], { m: q, isi: F } = muka(isi, 4 + i), w = C('#fff'); F.forEach((f, n) => { warnaDaging(w, daging, { m: matang, acak: f.acak }); const t = [0, 1, 2].map((j) => [q.p[n * 9 + j * 3], q.p[n * 9 + j * 3 + 1], q.p[n * 9 + j * 3 + 2]]); m.bidang(t, '#' + w.getHexString(), 0); }); tulang?.(m); }

/* Tampah enamel, mangkuk bumbu, dan rempahnya */
export function tampah(m) { putar(m, [[0.001, 0.05], [0.86, 0.055], [1.0, 0.13], [1.06, 0.19], [1.1, 0.18], [1.02, 0.08], [0.9, 0], [0.001, 0]], 30, (t) => (hypot(t.x, t.z) > 1.04 ? '#2f8f7f' : '#f2ede0'), [0, 0, 0], { beda: 0.02 }); }
export function mangkukKuning(m) { putar(m, [[0.001, 0.04], [0.26, 0.05], [0.4, 0.2], [0.44, 0.34], [0.4, 0.34], [0.37, 0.27], [0.001, 0.27]], 20, (t) => (t.y > 0.262 && hypot(t.x, t.z) < 0.39 ? '#f0a51c' : '#c4683f'), [0, 0, 0], { beda: 0.04 }); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.05 + (i % 5) * 0.06; m.batu(0.024, i % 3 ? '#ffc648' : '#d9861a', [cos(a) * r, 0.278, sin(a) * r, 0, a, 0, [1.4, 0.5, 1]], { rinci: 0 }); } }
export function rempah(m) {
  for (const [x, z, a] of [[-0.75, 0.02, 0.2], [-0.62, 0.16, 0.05]]) m.di([x, 0.06, z, 0, a, 0], () => { m.ruas([-0.36, 0, 0], [0.12, 0, 0], 0.055, 0.045, '#eef3cc', 7); m.ruas([0.12, 0, 0], [0.5, 0.01, 0], 0.045, 0.02, '#9ccf62', 6); });
  for (const [x, z, r] of [[0.12, -0.06, 0.12], [0.3, 0.08, 0.1], [0.02, 0.12, 0.085]]) { m.batu(r, '#e2a24a', [x, r * 0.7, z, 0.3, x * 9, 0, [1.35, 0.8, 0.9]], { rinci: 1, kocok: 0.16 }); m.batu(r * 0.6, '#d98a30', [x + r, r * 0.8, z + r * 0.3, 0, 0, 0, [1, 0.9, 0.9]], { rinci: 1, kocok: 0.14 }); }
  for (const [x, z, a] of [[0.68, -0.05, 0.3], [0.84, 0.1, -0.5], [0.72, 0.18, 1.2]]) m.di([x, 0.05 + abs(a) * 0.02, z, 0, a, 0], () => { m.bidang([[-0.2, 0, 0], [-0.02, 0.02, 0.085], [0.22, 0.01, 0], [-0.02, 0.02, -0.085]], '#3f8f3f', 0.05); m.ruas([-0.24, 0.012, 0], [0.18, 0.02, 0], 0.008, 0.005, '#a9d86a', 4); });
}

/* Panci ungkep dan tutupnya */
export const PANCI = { r: 0.82, t: 0.62 };
export function panci(m) { const { r, t } = PANCI; putar(m, [[0.001, -0.02], [r * 0.9, -0.02], [r, 0.08], [r, t], [r + 0.04, t + 0.02], [r - 0.03, t + 0.01], [r - 0.05, 0.1], [r * 0.85, 0.03], [0.001, 0.03]], 26, (p) => (hypot(p.x, p.z) < r - 0.02 ? '#b9c3cc' : p.y > t - 0.05 ? '#e6ecf1' : '#cfd8df'), [0, 0, 0], { beda: 0.03 }); for (const s of SISI) { m.ruas([s * r, t - 0.12, -0.13], [s * (r + 0.17), t - 0.1, -0.13], 0.03, 0.03, '#9aa6b1', 6); m.ruas([s * r, t - 0.12, 0.13], [s * (r + 0.17), t - 0.1, 0.13], 0.03, 0.03, '#9aa6b1', 6); m.ruas([s * (r + 0.17), t - 0.1, -0.16], [s * (r + 0.17), t - 0.1, 0.16], 0.045, 0.045, '#3a3440', 7); } }
export function tutupPanci(m) { const r = PANCI.r; putar(m, [[r + 0.05, 0], [r + 0.03, 0.05], [r * 0.7, 0.15], [r * 0.35, 0.2], [0.001, 0.215], [0.001, 0.19], [r * 0.7, 0.12], [r, 0.02]], 26, (p) => (p.y < 0.055 ? '#aab5bf' : '#d9e1e7'), [0, 0, 0], { beda: 0.03 }); m.tabung(0.05, 0.06, 0.08, 8, '#9aa6b1', [0, 0.25, 0]); m.batu(0.1, '#3a3440', [0, 0.34, 0, 0, 0, 0, [1, 0.75, 1]], { rinci: 1 }); }
/** Daun salam dan serai yang mengapung di kuah ungkepnya. */
export function kuahnya(m) { for (const [x, z, a] of [[-0.3, 0.25, 0.4], [0.34, -0.18, 1.6]]) m.di([x, 0.012, z, 0, a, 0], () => m.bidang([[-0.19, 0, 0], [0, 0.02, 0.08], [0.2, 0, 0], [0, 0.02, -0.08]], '#5a9a44', 0.05)); m.ruas([-0.1, 0.02, -0.42], [0.42, 0.02, 0.36], 0.036, 0.024, '#dfe8a8', 6); }

/* Tutup wajan: kubah enamel yang cekung. Titik nolnya di tengah bibirnya. */
export function tutupWajan(m) { putar(m, [[1.03, 0], [1.02, 0.05], [0.8, 0.17], [0.42, 0.27], [0.001, 0.3], [0.001, 0.27], [0.8, 0.13], [0.98, 0.01]], 28, (p) => (hypot(p.x, p.z) > 0.97 ? '#23577f' : p.y > 0.16 && floor((Math.atan2(p.z, p.x) / TAU) * 8 + 8) % 2 === 0 && hypot(p.x, p.z) > 0.5 ? '#4f97cf' : '#3f86c0'), [0, 0, 0], { beda: 0.03 }); m.tabung(0.05, 0.07, 0.09, 8, '#23577f', [0, 0.33, 0]); m.batu(0.11, '#a9683a', [0, 0.42, 0, 0, 0, 0, [1, 0.8, 1]], { rinci: 1 }); }
export const GAGANG_TUTUP = 0.42;
/** Capit. Titik nolnya di antara kedua ujungnya, dan x-nya dirapatkan waktu menjepit. */
export function capit(m) { for (const s of SISI) { m.batu(0.06, '#cfd8df', [s * 0.2, 0, 0, 0, 0, 0, [0.45, 1, 1.1]], { rinci: 1 }); m.ruas([s * 0.2, 0.02, 0.02], [s * 0.21, 0.42, 0.28], 0.03, 0.034, '#c3ccd4', 6); m.ruas([s * 0.21, 0.42, 0.28], [s * 0.05, 1.12, 0.76], 0.036, 0.05, '#e2452f', 7); } m.batu(0.085, '#b8321f', [0, 1.18, 0.8], { rinci: 1 }); }
export const UJUNG_CAPIT = V(0, 0.92, 0.62), ARAH_CAPIT = V(0, 0.7, 0.48).normalize();
/** Sendok kayu untuk mengetes minyak. Titik nolnya di ujungnya. */
export function sendok(m) { m.batu(0.13, '#c98f52', [0, 0.05, -0.02, 0.5, 0, 0, [0.85, 0.35, 1.2]], { rinci: 2 }); m.ruas([0, 0.08, 0.08], [0, 1.25, 0.82], 0.04, 0.05, '#b87c42', 7); }
export const UJUNG_SENDOK = V(0, 0.95, 0.63), ARAH_SENDOK = V(0, 1.17, 0.74).normalize();
/** Saringan kawat bergagang. Titik nolnya di tengah bibirnya, dan gagangnya ke +x +z. */
export function saringan(m) { const r = 0.62; m.tambah(new THREE.TorusGeometry(r, 0.03, 6, 30), '#aab5bf', [0, 0, 0, P2, 0, 0]); const y = (d) => -0.2 * max(0, 1 - (d / r) ** 2); for (let i = -4; i <= 4; i++) { const a = (i / 5) * r, b = Math.sqrt(r * r - a * a); for (let j = 0; j < 6; j++) { const u = -b + (2 * b * j) / 6, v = -b + (2 * b * (j + 1)) / 6; m.ruas([a, y(hypot(a, u)), u], [a, y(hypot(a, v)), v], 0.0095, 0.0095, '#c9d2da', 3); m.ruas([u, y(hypot(a, u)), a], [v, y(hypot(a, v)), a], 0.0095, 0.0095, '#dbe2e8', 3); } } m.ruas([r * 0.7, 0, r * 0.7], [r * 1.35, 0.08, r * 1.35], 0.03, 0.03, '#9aa6b1', 6); m.ruas([r * 1.3, 0.075, r * 1.3], [r * 2.05, 0.17, r * 2.05], 0.055, 0.065, '#a9683a', 7); }
export const GAGANG_SARING = V(0.62 * 1.62, 0.12, 0.62 * 1.62), ARAH_SARING = V(-0.7, -0.09, -0.7).normalize();
/** Piring alas untuk potongan yang menunggu digoreng. */
export function piringAlas(m) { putar(m, [[0.001, 0.04], [0.44, 0.045], [0.62, 0.11], [0.64, 0.095], [0.46, 0], [0.001, 0]], 24, (t) => (hypot(t.x, t.z) > 0.58 ? '#e2452f' : '#f4efe2'), [0, 0, 0], { beda: 0.02 }); }
export function alasSaring(m) { putar(m, [[0.001, 0.03], [0.4, 0.035], [0.56, 0.2], [0.6, 0.2], [0.44, 0], [0.001, 0]], 22, '#8fb8ae', [0, 0, 0], { beda: 0.03 }); }

/* Lalapan dan pelengkapnya */
export function sambalKecil(m) { m.di([0, 0, 0, 0, 0, 0, 0.27], () => { cobek(m); m.di([0, 0.3, 0, 0, 0, 0, 1.35], () => sambal(m)); }); m.ruas([0.05, 0.13, 0.02], [0.3, 0.24, -0.16], 0.02, 0.028, '#8f8a97', 6); }
export function kemangi(m) { for (const [x, z, a] of [[-0.07, 0.03, 0.4], [0.08, -0.04, -0.5], [0.02, 0.09, 1.5]]) m.di([x, 0.05, z, 0, a, 0], () => { m.ruas([-0.22, 0, 0], [0.16, 0.03, 0], 0.012, 0.009, '#7fae4a', 4); for (let i = 0; i < 4; i++) for (const s of SISI) { const p = -0.08 + i * 0.075; m.di([p, 0.02 + i * 0.008, 0, s * 0.5, s * -0.9, 0, 0.95 - i * 0.1], () => m.bidang([[0, 0, 0], [0.06, 0.012, s * 0.035], [0.15, 0.004, 0], [0.06, 0.012, -s * 0.035]], ['#4fae4a', '#3f9a42', '#66c054'][(i + (s > 0)) % 3], 0.05)); } }); }
/** Kremes lengkuas yang renyah. */
export function kremes(m) { for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 0.02 + ((i * 7) % 11) * 0.024; m.di([cos(a) * r, 0.025 + max(0, 0.24 - r) * 0.34 * ((i % 3) * 0.3 + 0.5), sin(a) * r, a, a * 1.7, a * 0.6], () => m.kotak(0.075, 0.018, 0.022, ['#e6a83c', '#f2c25a', '#c9822a', '#ffd98a'][i % 4], [0, 0, 0])); } }
export const BENTUK_HIASAN = [sambalKecil, timun, kemangi, kremes];
/** Letak nasi dan dagingnya di piring. Dipakai piring sajian dan piring jadinya. */
export const NASI = [-0.36, 0.07, -0.26], SAJI = [[0.36, 0.17, -0.3, 0.5], [0.5, 0.17, 0.2, -0.5], [0.06, 0.17, 0.42, 2.6], [0.27, 0.34, -0.02, 1.6]];
/** Piring yang sudah jadi, untuk tombol dan untuk dibawa pemain di planet. */
export function gorengJadi(m, { daging = 'dagingAyam' } = {}) { piring(m); m.di([...NASI], () => gunungNasi(m, 0.43)); SAJI.forEach(([x, y, z, a], i) => m.di([x, y, z, 0, a, 0, 1.06], () => potongMatang(m, daging, i))); m.di([-0.62, 0.08, 0.36], () => sambalKecil(m)); m.di([-0.15, 0.09, 0.72, 0, 0.5, 0, 0.85], () => timun(m)); m.di([-0.1, 0.1, -0.78, 0, 0.3, 0], () => kemangi(m)); m.di([0.3, 0.44, 0.0], () => kremes(m)); }
