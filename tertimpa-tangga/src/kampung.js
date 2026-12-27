// Papan "Tertimpa Tangga": kampung di lereng, 45 kotak dalam 9 teras yang jalannya zigzag, ditambah jalan raya di depannya.
import * as THREE from 'three'; import { Model, V, acak, nada } from './bentuk.js'; import { W, ayam } from './tokoh.js';
export const H = 0.56, D = 0.96, KOLOM = 5, BARIS = 9, PUNCAK = (BARIS - 1) * H, JALAN = { y: -0.24, z: D / 2 + 0.74, d: 1.4 }, TIANG = 1.62, POHON = V(1.72, PUNCAK, -8 * D - 1.1); const P2 = Math.PI / 2;
export const letak = (n) => { const b = Math.floor((n - 1) / KOLOM), i = (n - 1) % KOLOM, k = b % 2 ? KOLOM - 1 - i : i; return { b, k, x: k - 2, y: b * H, z: -b * D, arah: b % 2 ? -1 : 1 }; };
const DINDING = ['#ff93a4', '#3fc3c6', '#ffce4f', '#9a86ee', '#ff9450', '#62baf5', '#fdeccb', '#80d08c'], RUMPUT = ['#79c44c', '#6db645', '#84cd54', '#62a93f'], TANAH = '#b5773f';
// p pintu, j jendela, w warung, b jemuran, k pot, r rolling door, t tangga antarteras
const MUKA = ['', 'pjwbt', 'tkrjp', 'wbpjt', 'tpwrb', 'jkbpt', 'trjpw', 'kbpjt', 'tpjkb'];

/* Muka rumah di dinding tiap teras. Titik nol di kaki dinding, menghadap +z. */
function mukaRumah(m, jenis, w) {
  m.kotak(1.002, H, 0.12, w, [0, H / 2, -0.06], { beda: 0.03 }); m.kotak(1, 0.06, 0.03, nada(w, 0.62), [0, 0.03, 0.01]);
  const pintu = (x, l, c) => { m.kotak(l + 0.06, 0.39, 0.03, W.putih, [x, 0.195, 0.012]); m.kotak(l, 0.36, 0.03, c, [x, 0.18, 0.024]); m.kotak(0.03, 0.03, 0.03, W.emas, [x + l * 0.3, 0.18, 0.045]); };
  const jendela = (x, l = 0.24, y = 0.27) => { m.kotak(l + 0.06, 0.25, 0.03, W.putih, [x, y, 0.012]); m.kotak(l, 0.19, 0.03, '#35608a', [x, y, 0.022]); m.kotak(0.022, 0.19, 0.02, W.putih, [x, y, 0.04]); m.kotak(l, 0.022, 0.02, W.putih, [x, y, 0.04]); m.kotak(l + 0.1, 0.03, 0.06, W.putih, [x, y - 0.13, 0.03]); };
  const pot = (x, c = '#e8455a') => { m.tabung(0.065, 0.045, 0.09, 6, '#d2603a', [x, 0.045, 0.1]); m.batu(0.09, '#3f9d45', [x, 0.15, 0.1], { rinci: 0 }); for (const [a, b] of [[-0.04, 0.2], [0.05, 0.17], [0.0, 0.23]]) m.kotak(0.04, 0.04, 0.04, c, [x + a, b, 0.14, 0.5, 0.5, 0]); };
  if (jenis === 'p') { pintu(-0.22, 0.22, '#7a4526'); jendela(0.2); }
  if (jenis === 'j') { jendela(-0.22); jendela(0.22); pot(0, '#ffd23e'); }
  if (jenis === 'k') { pintu(0.2, 0.22, '#2f6f9e'); jendela(-0.18); pot(-0.36); pot(0.42, '#ff8ab0'); }
  if (jenis === 'r') { m.kotak(0.76, 0.4, 0.03, '#8a97a6', [0, 0.2, 0.012]); for (let i = 0; i < 6; i++) m.kotak(0.7, 0.045, 0.03, i % 2 ? '#c4ccd4' : '#aab4bf', [0, 0.05 + i * 0.062, 0.026], { beda: 0.02 }); m.kotak(0.34, 0.12, 0.02, W.merah, [0.1, 0.25, 0.046]); m.kotak(0.24, 0.03, 0.02, W.putih, [0.1, 0.25, 0.058]); }
  if (jenis === 'b') { jendela(-0.24, 0.2); jendela(0.24, 0.2); for (const s of [-1, 1]) m.kotak(0.03, 0.42, 0.03, W.bambu, [s * 0.45, 0.21, 0.24]); m.kotak(0.9, 0.014, 0.014, W.putih, [0, 0.41, 0.24]); [['#ffffff', 0.16], ['#e02d20', 0.13], ['#2fb4e8', 0.17], ['#ffc62e', 0.12], ['#ff8ab0', 0.15]].forEach(([c, t], i) => m.kotak(0.13, t + 0.06, 0.014, c, [-0.34 + i * 0.17, 0.4 - t / 2 - 0.03, 0.245, 0, 0, (i % 2 ? 1 : -1) * 0.04])); }
  if (jenis === 'w') {
    m.kotak(0.8, 0.3, 0.03, '#4a2a1a', [0, 0.25, 0.012]); m.kotak(0.86, 0.13, 0.2, '#a9683a', [0, 0.065, 0.1]); m.kotak(0.92, 0.03, 0.24, '#d9a05f', [0, 0.145, 0.11]);
    const c = ['#e02d20', '#ffc62e', '#2fb4e8', '#3fae48', '#ff8ab0', '#fff6e4', '#f7701a']; for (let j = 0; j < 2; j++) for (let i = 0; i < 9; i++) m.kotak(0.06, 0.055, 0.012, c[(i * 3 + j * 2) % 7], [-0.32 + i * 0.08, 0.375 - j * 0.065, 0.045]); [['#ffc62e', -0.34], ['#e8584a', -0.22], ['#fff6e4', 0.24], ['#80d08c', 0.35]].forEach(([w, x]) => m.tabung(0.042, 0.042, 0.1, 6, w, [x, 0.21, 0.13]));
    for (let i = 0; i < 8; i++) m.kotak(0.125, 0.022, 0.3, i % 2 ? W.putih : W.merah, [-0.4375 + i * 0.125, 0.425, 0.15, 0.5, 0, 0], { beda: 0.02 });
  }
  if (jenis !== 'w') for (let i = 0; i < 5; i++) m.kotak(0.196, 0.04, 0.2, i % 2 ? '#e0683e' : '#cc5530', [-0.4 + i * 0.2, H - 0.075, 0.075, 0.42, 0, 0]);
}
const undakan = (m) => { for (let i = 0; i < 4; i++) m.kotak(0.52, (H * (i + 1)) / 4, 0.1, i % 2 ? W.putih : W.merah, [0, (H * (i + 1)) / 8, 0.35 - i * 0.1], { beda: 0.03 }); };

/* Satu tangga bambu. Titik nol di kakinya, batangnya ke arah +y; miringnya diatur dari luar supaya bisa roboh dan pindah. */
export const GESER_TANGGA = 0.2;
export function ukurTangga(n, tinggi) { const p = letak(n), a = V(p.x + GESER_TANGGA, p.y, p.z + 0.38), z = V(a.x, p.y + tinggi * H + 0.34, p.z - tinggi * D + 0.4); return { kaki: a, panjang: a.distanceTo(z), miring: Math.atan2(z.z - a.z, z.y - a.y) }; }
export function buatTangga(n, tinggi) {
  const g = new THREE.Group(), u = ukurTangga(n, tinggi), m = new Model(n + 3); anakTangga(m, u.panjang); const o = m.jadi(), papan = awasLicin(); papan.position.set(0, 0.5, 0.075); g.add(o, papan);
  g.position.copy(u.kaki); g.rotation.x = u.miring; g.userData = u; return g;
}
export function anakTangga(m, L, lebar = 0.21) {
  for (const s of [-1, 1]) { m.ruas([s * (lebar + 0.02), 0, 0], [s * lebar, L, 0], 0.04, 0.034, W.bambu, 6); for (let y = 0.24; y < L; y += 0.52) m.tabung(0.046, 0.046, 0.03, 6, nada(W.bambu, 0.7), [s * lebar, y, 0]); }
  for (let y = 0.16; y < L - 0.05; y += 0.265) m.ruas([-lebar - 0.06, y, 0.01], [lebar + 0.06, y, 0.01], 0.027, 0.027, nada(W.bambu, 0.78), 5);
}

/* Hiasan sisi lereng. */
export function rumah(m, w, atap = '#d85c34') {
  m.kotak(1.1, 0.72, 0.8, w, [0, 0.36, 0], { beda: 0.03 }); m.kotak(1.12, 0.07, 0.82, nada(w, 0.62), [0, 0.035, 0]);
  for (const s of [-1, 1]) { m.bidang([[s * 0.55, 0.72, 0.4], [s * 0.55, 0.72, -0.4], [s * 0.55, 1.12, 0]], w); m.di([0, 0.93, s * 0.26, s * 0.76, 0, 0], () => { for (let i = 0; i < 6; i++) m.kotak(0.212, 0.05, 0.68, i % 2 ? atap : nada(atap, 0.86), [-0.53 + i * 0.212, 0, 0]); }); }
  m.kotak(1.3, 0.07, 0.09, nada(atap, 0.7), [0, 1.17, 0]); m.kotak(0.26, 0.46, 0.03, W.putih, [-0.25, 0.23, 0.405]); m.kotak(0.21, 0.43, 0.03, '#7a4526', [-0.25, 0.215, 0.418]); m.kotak(0.34, 0.28, 0.03, W.putih, [0.24, 0.36, 0.405]); m.kotak(0.28, 0.22, 0.03, '#35608a', [0.24, 0.36, 0.418]); m.kotak(0.025, 0.22, 0.02, W.putih, [0.24, 0.36, 0.436]);
}
export function kelapa(m, t = 1.7) {
  let p = [0, 0, 0]; for (let i = 0; i < 5; i++) { const q = [0.045 * (i + 1) * (i + 1) * 0.55, (t * (i + 1)) / 5, 0]; m.ruas(p, q, 0.1 - i * 0.008, 0.082 - i * 0.008, i % 2 ? '#a87446' : '#96633a', 6); p = q; }
  for (let i = 0; i < 8; i++) m.di([p[0], p[1], 0, 0, (i / 8) * Math.PI * 2 + 0.2, 0], () => { const w = i % 2 ? '#4db04a' : '#3c9c44', a = [0, 0.02, 0], b = [0, 0.16, 0.34], c = [0, 0.02, 0.68], d = [0, -0.3, 0.92], l = 0.13; for (const s of [-1, 1]) { m.bidang([a, b, [s * l, 0.08, 0.36]], w); m.bidang([b, c, [s * l * 1.1, -0.08, 0.66], [s * l, 0.08, 0.36]], w); m.bidang([c, d, [s * l * 1.1, -0.08, 0.66]], w); } });
  for (const [a, b] of [[0.09, 0.04], [-0.07, 0.08], [0.0, -0.1]]) m.batu(0.075, '#8a5a34', [p[0] + a, p[1] - 0.08, b], { rinci: 0 });
}
function pisang(m) {
  m.ruas([0, 0, 0], [0.04, 0.72, 0], 0.11, 0.075, '#b6d06a', 6); for (let i = 0; i < 6; i++) m.di([0.04, 0.7, 0, 0, i * 1.05 + 0.4, 0], () => { const w = i % 2 ? '#7fd050' : '#62bb46', a = [0, 0, 0], b = [0, 0.4, 0.26], c = [0, 0.34, 0.62], d = [0, 0.04, 0.86]; for (const s of [-1, 1]) { m.bidang([a, b, [s * 0.15, 0.3, 0.3]], w); m.bidang([b, c, [s * 0.17, 0.2, 0.62], [s * 0.15, 0.3, 0.3]], w); m.bidang([c, d, [s * 0.17, 0.2, 0.62]], w); } });
  for (let i = 0; i < 5; i++) m.kotak(0.06, 0.2, 0.06, '#ffd23e', [0.1 + (i % 2) * 0.05, 0.52, 0.06 + i * 0.045, 0.3, 0, 0.2]);
}
export function pohon(m, w = '#4fae46') { m.ruas([0, 0, 0], [0, 0.6, 0], 0.1, 0.07, '#8f5b36', 6); for (const [x, y, z, r] of [[0, 0.95, 0, 0.42], [0.26, 0.76, 0.12, 0.28], [-0.25, 0.8, 0.05, 0.27]]) m.batu(r, (t, n) => nada(w, 0.86 + n.y * 0.2), [x, y, z], { kocok: 0.14 }); }
const semak = (m, w = '#5fb848') => { for (const [x, y, z, r] of [[0, 0.12, 0, 0.2], [0.2, 0.09, 0.04, 0.14], [-0.19, 0.08, 0.06, 0.13]]) m.batu(r, w, [x, y, z], { rinci: 0 }); for (const [x, y] of [[0.04, 0.29], [-0.16, 0.2], [0.22, 0.2]]) m.kotak(0.06, 0.06, 0.06, '#ff5a6e', [x, y, 0.13, 0.5, 0.6, 0]); };
export function umbul(m, w, arah = 1, t = 1.75) { // bendera tinggi yang melengkung di ujungnya
  const P = (u) => [arah * 0.34 * u ** 4, t * (u - 0.07 * u ** 5), 0]; for (let i = 0; i < 6; i++) m.ruas(P(i / 6), P((i + 1) / 6), 0.03 - i * 0.003, 0.027 - i * 0.003, W.bambu, 5);
  for (let i = 0; i < 6; i++) { const a = P(0.3 + i * 0.112), b = P(0.3 + (i + 1) * 0.112), l = arah * (0.3 - i * 0.012), g = 0.03 * (i % 2 ? 1 : -1); m.bidang([[a[0], a[1], 0.01], [a[0] + l, a[1] - 0.03, 0.03 + g], [b[0] + l, b[1] - 0.03, 0.03 - g], [b[0], b[1], 0.01]], Math.floor(i / 2) % 2 ? W.putih : w, 0.05); }
}
export function untaian(m, a, b, n, kendur = 0.3) { // bendera segitiga merah putih
  const A = V(...a), B = V(...b), P = (t) => { const p = A.clone().lerp(B, t); p.y -= Math.sin(Math.PI * t) * kendur; return p; };
  for (let i = 0; i < n; i++) { const p = P(i / n), q = P((i + 1) / n), t = P((i + 0.5) / n); m.ruas(p.toArray(), q.toArray(), 0.009, 0.009, W.putih, 3, 0); m.bidang([[p.x + (q.x - p.x) * 0.1, p.y, p.z], [p.x + (q.x - p.x) * 0.9, p.y + (q.y - p.y) * 0.9, q.z], [t.x, t.y - 0.2, t.z + 0.05]], i % 2 ? W.putih : W.merah, 0.04); }
}
/* Hadiah utama: kipas angin duduk. Baling-balingnya terpisah supaya bisa berputar. */
export function buatKipas() {
  const g = new THREE.Group(), m = new Model(6), c = '#23b0d8'; m.tabung(0.26, 0.32, 0.07, 10, c, [0, 0.035, 0]); m.tabung(0.04, 0.05, 0.42, 6, W.putih, [0, 0.27, 0]); m.kotak(0.2, 0.2, 0.26, c, [0, 0.6, -0.1]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2, b = ((i + 1) / 12) * Math.PI * 2; m.ruas([Math.cos(a) * 0.42, 0.62 + Math.sin(a) * 0.42, 0.08], [Math.cos(b) * 0.42, 0.62 + Math.sin(b) * 0.42, 0.08], 0.035, 0.035, W.putih, 4, 0.02); if (i % 2) m.ruas([0, 0.62, 0.17], [Math.cos(a) * 0.42, 0.62 + Math.sin(a) * 0.42, 0.1], 0.012, 0.012, W.putih, 3, 0); }
  m.ruas([0, 1.02, -0.04], [0, 1.52, -0.04], 0.02, 0.02, W.putih, 4); m.bidang([[0, 1.5, -0.04], [0.52, 1.46, 0.02], [0.52, 1.3, 0.02], [0, 1.34, -0.04]], W.merah, 0); m.bidang([[0, 1.34, -0.04], [0.52, 1.3, 0.02], [0.52, 1.14, 0.02], [0, 1.18, -0.04]], '#ffffff', 0);
  const b = new Model(8); for (let i = 0; i < 3; i++) b.di([0, 0, 0, 0, 0, i * 2.094 + 0.3], () => b.bidang([[0, 0, 0.02], [0.2, 0.05, 0.05], [0.22, 0.24, 0.05], [0.06, 0.35, 0.02], [-0.07, 0.2, -0.01]], i ? c : '#4fd0f0')); b.tabung(0.08, 0.08, 0.08, 7, W.merah, [0, 0, 0.1, P2, 0, 0]);
  const baling = b.jadi(); baling.position.set(0, 0.62, 0.07); g.add(m.jadi(), baling); g.userData.baling = baling; return g;
}
function tiangPinang(m, t = TIANG) { // hadiahnya bergantung di lingkaran, kipas angin paling atas
  m.ruas([0, 0, 0], [0, t, 0], 0.115, 0.075, '#c98f55', 8); for (let i = 0; i < 5; i++) m.kotak(0.035, 0.2, 0.02, '#ffe9b8', [-0.05 + (i % 3) * 0.045, 0.25 + i * 0.24, 0.105 - i * 0.005], { beda: 0 });
  m.batu(0.2, '#8f7a62', [0.13, 0.06, 0.1], { rinci: 0 }); m.batu(0.17, '#a08a70', [-0.14, 0.05, 0.08], { rinci: 0 }); const R = 0.62, y = t - 0.06; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2, b = ((i + 1) / 10) * Math.PI * 2; m.ruas([Math.cos(a) * R, y, Math.sin(a) * R], [Math.cos(b) * R, y, Math.sin(b) * R], 0.035, 0.035, i % 2 ? W.merah : W.putih, 5); if (i % 2) m.ruas([0, y, 0], [Math.cos(a) * R, y, Math.sin(a) * R], 0.018, 0.018, W.bambu, 4); }
  const gantung = (a, fn) => m.di([Math.cos(a) * R, y, Math.sin(a) * R], () => { m.ruas([0, 0, 0], [0, -0.16, 0], 0.008, 0.008, W.putih, 3); m.di([0, -0.16, 0], () => fn()); });
  gantung(0.35, () => { m.tabung(0.13, 0.09, 0.19, 8, '#2a8fe0', [0, -0.12, 0]); }); gantung(1.15, () => m.batu(0.13, (p, n, r) => (r() > 0.6 ? '#33292b' : '#ffffff'), [0, -0.12, 0])); gantung(1.95, () => { m.kotak(0.22, 0.24, 0.05, '#ff5a8a', [0, -0.12, 0]); m.kotak(0.36, 0.09, 0.05, '#ff5a8a', [0, -0.05, 0]); }); gantung(2.8, () => { m.tabung(0.14, 0.12, 0.12, 8, '#c4ccd4', [0, -0.08, 0]); m.kotak(0.24, 0.03, 0.05, W.hitam, [-0.2, -0.05, 0]); }); gantung(4.7, () => m.kotak(0.18, 0.24, 0.12, '#ffc62e', [0, -0.12, 0]));
}

/* Nomor kotak: satu tekstur untuk semua. */
const kanvas = (l, t) => { const c = document.createElement('canvas'); c.width = l; c.height = t; return c.getContext('2d', { willReadFrequently: true }); };
function nomor(kejutan) {
  const S = 160, K = 8, x = kanvas(S * K, S * 6), g = new THREE.BufferGeometry(), p = [], uv = [], idx = []; x.textBaseline = 'alphabetic';
  for (let n = 1; n <= KOLOM * BARIS; n++) {
    const u = (n - 1) % K, v = Math.floor((n - 1) / K), q = letak(n), X = u * S, Y = v * S, l = 0.455, d = 0.43;
    if (kejutan.includes(n)) { x.textAlign = 'center'; x.fillStyle = '#c4570f'; x.font = '400 128px Lilita'; x.fillText('?', X + S / 2, Y + 122); }
    x.textAlign = 'left'; x.fillStyle = n === 45 ? '#fff6e4' : kejutan.includes(n) ? '#8a3a08' : '#a4602c'; x.font = '400 58px Lilita'; if (n !== 45) x.fillText(n, X + 11, Y + S - 13); else { x.textAlign = 'center'; x.font = '400 84px Lilita'; x.fillText(n, X + S / 2, Y + 110); }
    const i = p.length / 3; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { p.push(q.x + a * l, q.y + 0.004, q.z + b * d); uv.push((X + (a + 1) * 0.5 * S) / (S * K), 1 - (Y + (b + 1) * 0.5 * S) / (S * 6)); } idx.push(i, i + 2, i + 1, i, i + 3, i + 2);
  }
  { x.textAlign = 'center'; x.fillStyle = '#fff6e4'; x.font = '400 118px Lilita'; const X = 5 * S, Y = 5 * S; x.fillText('MULAI', X + S * 1.5, Y + 122); const i = p.length / 3; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { p.push(-0.72 + a * 1.44, JALAN.y + 0.004, JALAN.z - 0.08 + b * 0.48); uv.push((X + a * S * 3) / (S * K), 1 - (Y + b * S) / (S * 6)); } idx.push(i, i + 2, i + 1, i, i + 3, i + 2); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); const t = new THREE.CanvasTexture(x.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const o = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: t, transparent: true })); o.receiveShadow = true; return o;
}
/* Huruf besar di puncak bukit, seperti papan nama tempat wisata. */
export function huruf(teks, { tinggi = 0.72, depan = '#fff6e4', samping = '#d02a1e', lapis = 8, tebal = 0.2, aneh = {} } = {}) {
  const g = new THREE.Group(), K = 180, s = tinggi / (K * 0.72); let X = 0; const u = kanvas(8, 8); u.font = `400 ${K}px Lilita`;
  [...teks].forEach((h, i) => {
    const l = u.measureText(h).width, w = Math.ceil(l) + 12, x = kanvas(w, K); x.font = u.font; x.fillStyle = '#fff'; x.fillText(h, 6, K * 0.86); const t = new THREE.CanvasTexture(x.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const o = new THREE.Group(), geo = new THREE.PlaneGeometry(w * s, K * s).translate(0, K * s * 0.36, 0);
    for (let j = 0; j < lapis; j++) { const q = new THREE.Mesh(geo, new (j === lapis - 1 ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial)({ map: t, alphaTest: 0.5, side: THREE.DoubleSide, color: j === lapis - 1 ? depan : samping })); q.position.z = (j / (lapis - 1) - 1) * tebal; q.castShadow = j === lapis - 1; o.add(q); }
    o.position.x = X + (l * s) / 2; X += l * s + 0.03; const [dx = 0, dy = 0, rz = 0] = aneh[i] || []; o.position.x += dx; o.position.y += dy; o.rotation.z = rz; g.add(o);
  }); for (const o of g.children) o.position.x -= X / 2; return g;
}
let kainLicin; export function awasLicin() { // papan kuning yang digantung di anak tangga
  if (!kainLicin) { const x = kanvas(200, 236); x.fillStyle = '#ffd21e'; x.fillRect(0, 0, 200, 236); x.strokeStyle = '#2a1a14'; x.lineWidth = 9; x.strokeRect(8, 8, 184, 220); x.fillStyle = '#2a1a14'; x.textAlign = 'center'; x.font = '400 60px Lilita'; x.fillText('AWAS', 100, 72); x.fillText('LICIN', 100, 134); x.beginPath(); x.moveTo(100, 148); x.lineTo(142, 214); x.lineTo(58, 214); x.fill(); x.fillStyle = '#ffd21e'; x.font = '400 50px Lilita'; x.fillText('!', 100, 208); const t = new THREE.CanvasTexture(x.canvas); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; kainLicin = [new THREE.BoxGeometry(0.27, 0.32, 0.015), new THREE.MeshLambertMaterial({ map: t })]; }
  const o = new THREE.Mesh(...kainLicin); o.castShadow = true; return o;
}

/* Kotak dan nomornya. Dibuat ulang tiap permainan karena letak kejutannya diacak. */
export function buatKotak(kejutan) {
  const m = new Model(31), g = new THREE.Group(); for (let n = 1; n <= 45; n++) { const q = letak(n), w = n === 45 ? W.merah : kejutan.includes(n) ? '#ffc93a' : (q.b + q.k) % 2 ? '#fbe6b6' : '#f3d393'; m.kotak(0.95, 0.12, D - 0.05, (t, a) => (a.y > 0.5 ? w : nada(w, 0.62)), [q.x, q.y - 0.06, q.z], { atas: 0.955, beda: 0.018 }); }
  const o = m.jadi(); o.castShadow = false; g.add(o, nomor(kejutan)); return g;
}
/* Lereng, rumah, hiasan, jalan, dan puncak. Tidak pernah berubah. */
export function buatTanah() {
  const g = new THREE.Group(), m = new Model(11), r = acak(23);
  // Tanah di bawah kotak dan lereng di kiri kanannya.
  for (let b = 0; b < BARIS; b++) {
    m.kotak(5, H + 0.6, D, '#cf9a5e', [0, b * H - (H + 0.6) / 2 - 0.05, -b * D]);
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const x = s * (2.5 + 0.4 + i * 0.8), n = i ? r() * 0.12 - 0.06 : 0; m.kotak(0.8, H + 0.6, D, (t, a) => (a.y > 0.5 ? RUMPUT[Math.floor(r() * 4)] : TANAH), [x, b * H - (H + 0.6) / 2 + n, -b * D], { per: 1, beda: 0.04 }); for (let j = 0; j < 2; j++) m.kotak(0.4, 0.1 + r() * 0.12, 0.05, RUMPUT[3], [x - 0.2 + j * 0.4, b * H + n - 0.06, -b * D + D / 2 + 0.018]); }
  }
  // Jalan raya di depan kampung, trotoar, undakan kecil ke kotak 1, dan tembok batu di bawahnya.
  const { y, z, d } = JALAN; m.kotak(12.4, 0.3, d, '#7f858f', [0, y - 0.15, z], { beda: 0 }); for (let i = 0; i < 9; i++) if (i !== 4) m.kotak(0.62, 0.012, 0.07, W.putih, [-5.2 + i * 1.3, y + 0.004, z - 0.1], { beda: 0.02 }); for (let i = 0; i < 24; i++) m.kotak(0.52, 0.12, 0.12, i % 2 ? W.putih : '#5b6069', [-6 + i * 0.52, y + 0.02, z + d / 2 - 0.02], { beda: 0.04 });
  for (let i = 0; i < 2; i++) m.kotak(0.66, 0.12 * (2 - i), 0.12, i ? W.putih : W.merah, [-2, y + 0.06 * (2 - i), D / 2 + 0.05 + i * 0.12], { beda: 0.03 }); for (let i = 0; i < 10; i++) m.kotak(1, 0.26, 0.05, ['#c9b08c', '#b99d78', '#d8c09c'][Math.floor(r() * 3)], [-4.5 + i, y + 0.11, D / 2 + 0.015]);
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) m.kotak(1, 0.42, 0.42, ['#c9b08c', '#b99d78', '#d8c09c'][Math.floor(r() * 3)], [-5.5 + i + (j % 2) * 0.5, y - 0.36 - j * 0.42, z + d / 2 - 0.16 + j * 0.02], { atas: 0.96 });
  // Muka rumah, undakan, dan bendera kecil di bawah atapnya.
  for (let b = 1; b < BARIS; b++) for (let k = 0; k < 5; k++) m.di([k - 2, (b - 1) * H, -b * D + D / 2], () => { const j = MUKA[b][k], w = DINDING[(b * 3 + k * 5) % 8]; if (j === 't') { m.kotak(1.002, H, 0.12, w, [0, H / 2, -0.06], { beda: 0.03 }); undakan(m); } else mukaRumah(m, j, w); });
  // Puncak: lapangan, tiang pinang, dan papan nama.
  for (let i = 0; i < 10; i++) for (let j = 0; j < 3; j++) m.kotak(0.9, 0.9, 0.8, (t, a) => (a.y > 0.5 ? RUMPUT[Math.floor(r() * 4)] : TANAH), [-4.05 + i * 0.9, PUNCAK - 0.45 - (j === 2 ? 0.08 : 0), -8 * D - D / 2 - 0.4 - j * 0.8], { per: 1, beda: 0.04 });
  const zp = POHON.z; m.di([1.72, PUNCAK, zp], () => tiangPinang(m)); m.kotak(4.15, 0.1, 0.46, W.merah, [-1.12, PUNCAK + 0.05, zp - 0.12]); m.kotak(4.22, 0.05, 0.52, W.putih, [-1.12, PUNCAK + 0.115, zp - 0.12]);
  const nama = huruf('SUKAJATUH', { tinggi: 0.64, aneh: { 8: [0.07, -0.03, -0.36] } }); nama.position.set(-1.16, PUNCAK + 0.14, zp + 0.02); g.add(nama);
  untaian(m, [1.72, PUNCAK + TIANG - 0.05, zp - 0.1], [-4.2, PUNCAK + 1.25, zp - 0.9], 19, 0.3); untaian(m, [1.72, PUNCAK + TIANG - 0.05, zp - 0.1], [4.6, PUNCAK + 1.1, zp - 0.4], 9, 0.18);
  // Gunung jauh di belakang puncak.
  for (const [x, y, z, l, t, w] of [[-3.1, 1.6, -15.5, 3.3, 4.2, '#7cc3cf'], [1.4, 1.2, -16.5, 3.6, 4.3, '#93d0d9'], [5.2, 1.4, -15, 2.6, 3.8, '#7cc3cf']]) m.tabung(l * 0.13, l, t, 9, w, [x, y + t / 2, z, 0, x, 0], { beda: 0.05, terang: 1.12 });
  // Lereng samping: [sisi, teras, geser x, geser z, isi].
  const kecil = (k, fn) => () => m.di([0, 0, 0, 0, 0, 0, k], fn);
  for (const [s, b, x, z, fn] of [
    [-1, 0, 0.66, 0, () => rumah(m, '#62baf5')], [1, 0, 0.72, 0.05, kecil(0.8, () => pisang(m))], [-1, 1, 0.8, 0, () => semak(m)], [1, 1, 0.68, 0, () => rumah(m, '#ff93a4', '#c84f2c')], [-1, 2, 1.0, 0, kecil(0.8, () => kelapa(m, 1.7))], [1, 2, 0.8, 0.1, () => semak(m, '#6cc04a')],
    [-1, 3, 0.68, 0, () => rumah(m, '#ffce4f', '#c84f2c')], [1, 3, 0.84, 0, kecil(0.86, () => pohon(m))], [-1, 4, 0.72, 0.12, () => m.di([0, 0, 0, 0, 0.7, 0, 0.5], () => ayam(m))], [1, 4, 0.68, 0, () => rumah(m, '#80d08c')], [-1, 5, 0.86, 0, kecil(0.86, () => pohon(m, '#66b848'))], [1, 5, 0.85, 0.1, () => semak(m)],
    [-1, 6, 0.68, 0, () => rumah(m, '#ff9450', '#b84a2c')], [1, 6, 1.02, 0, kecil(0.8, () => kelapa(m, 1.7))], [-1, 7, 0.75, 0.1, kecil(0.76, () => pisang(m))], [1, 7, 0.68, 0, () => rumah(m, '#9a86ee')], [-1, 8, 1.15, -0.1, kecil(0.8, () => pohon(m))], [1, 8, 0.9, -0.1, () => semak(m)],
    [-1, 1, 0.22, 0.3, () => umbul(m, W.merah, -1)], [-1, 4, 0.22, 0.3, () => umbul(m, '#2a8fe0', -1)], [-1, 7, 0.2, 0.3, () => umbul(m, '#ffb81e', -1)], [1, 2, 0.22, 0.3, () => umbul(m, '#ffb81e', 1)], [1, 5, 0.22, 0.3, () => umbul(m, W.merah, 1)], [1, 8, 0.2, 0.2, () => umbul(m, '#2a8fe0', 1, 1.4)],
  ]) m.di([s * (2.5 + x), b * H, -b * D + z], fn);
  g.add(m.jadi()); return g;
}
