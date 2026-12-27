// Pos ronda versi low poly. Semuanya warna muka; tekstur hanya untuk kartu, tulisan, dan cahaya lampu.
import * as THREE from 'three';
import { MEJA, cahayaT, kabutT, kunangKunang, lapisKabut, layar } from '../src/panggung.js';
import { kanvas } from '../src/muka.js';
import { HURUF } from '../src/kartu.js';
import { tekstur } from '../src/hantu.js';
import { NYALA, Rakit, V, acak, campur, segiN } from './alat.js';
const PI = Math.PI, sisi = [-1, 1];

// Daun pisang: tulang melengkung, dua belahan beda warna, tepinya bergerigi.
function daun(m, x, y, z, arah, panjang, lebar, layu, [terang, gelap]) {
  const n = 7, K = Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [x + Math.cos(arah) * panjang * t, y + Math.sin(arah) * panjang * t - layu * t * t * panjang]; });
  for (const s of sisi) for (let i = 0; i < n; i++) {
    const [a, b] = [K[i], K[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], h = Math.hypot(dx, dy), w = (t) => lebar * Math.pow(Math.sin(PI * Math.pow(Math.min(0.999, Math.max(0.001, t)), 0.72)), 0.75), E = (p, l, maju) => [p[0] - (dy / h) * l * s + dx * maju, p[1] + (dx / h) * l * s + dy * maju, z];
    m.bidang([[...a, z], E(a, w(i / n) * 0.72, 0.1), E(b, w((i + 1) / n) * 1.08, 0.12), [...b, z]], s > 0 ? terang : gelap, 0.1);
  }
}
function pisang(m, x, y, z, s, balik, W) {
  m.ruas([x - 0.05 * s * balik, y - 0.55 * s, z - 0.05], [x, y + 0.08 * s, z - 0.05], 0.075 * s, 0.035 * s, W.batang, 5);
  for (const [a, p, l, u, k] of [[2.75, 0.4, 0.078, 0.62, 0], [0.35, 0.46, 0.082, 0.5, 0], [2.2, 0.43, 0.085, 0.4, 0], [0.95, 0.47, 0.088, 0.42, 1], [1.72, 0.42, 0.076, 0.12, 1], [2.95, 0.32, 0.07, 1, 1], [0.12, 0.39, 0.075, 0.95, 1]]) daun(m, x, y + 0.06 * s, z + m.r() * 0.05, balik > 0 ? a : PI - a, p * s, l * s, u, W.daun[k]);
}
function latar(m, r) {
  // Langit: jala segitiga dengan gradasi dari biru tua ke ungu.
  const L = 26, T = 16.25, y0 = 2.1 - T / 2, nx = 18, ny = 13, tahap = [[0, '#4a3a86'], [0.18, '#a274bd'], [0.28, '#7a55b4'], [0.45, '#43308a'], [0.7, '#1d1650'], [1, '#0d0a2c']], warna = (t) => { for (let i = 1; i < tahap.length; i++) if (t <= tahap[i][0]) return campur(tahap[i - 1][1], tahap[i][1], (t - tahap[i - 1][0]) / (tahap[i][0] - tahap[i - 1][0])); return '#0d0a2c'; };
  const P = Array.from({ length: ny + 1 }, (_, j) => Array.from({ length: nx + 1 }, (_, i) => [(i / nx - 0.5) * L + (i % nx ? (r() - 0.5) * 0.95 : 0), y0 + (j / ny) * T + (j % ny ? (r() - 0.5) * 0.8 : 0), -9]));
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const [a, b, c, d] = [P[j][i], P[j][i + 1], P[j + 1][i + 1], P[j + 1][i]]; for (const t of (i + j) % 2 ? [[a, b, c], [a, c, d]] : [[a, b, d], [b, c, d]]) m.bidang(t, warna(((t[0][1] + t[1][1] + t[2][1]) / 3 - y0) / T), 0.09); }
  for (let i = 0; i < 90; i++) { const x = (r() - 0.5) * 20, y = 3 + r() * 6.5, k = 0.018 + r() * 0.03; m.bidang([[x, y - k * 1.5, -8.95], [x + k, y, -8.95], [x, y + k * 1.5, -8.95], [x - k, y, -8.95]], campur('#6a55b4', '#fff2d6', 0.35 + r() * 0.65), 0); }
  // Bulan bersegi dengan kawah.
  const bx = 2.86, by = 4.21, br = 1.5, tepi = segiN(bx, by, br, br, 14), dalam = segiN(bx - 0.1, by + 0.12, br * 0.62, br * 0.62, 7); tepi.forEach((p, i) => { const q = tepi[(i + 1) % 14], d = dalam[Math.floor(i / 2) % 7]; m.bidang([[...p, -8.9], [...q, -8.9], [...d, -8.9]], i % 2 ? '#ffe7ad' : '#ffdf98', 0.03); if (i % 2) m.bidang([[...d, -8.9], [...q, -8.9], [...dalam[(Math.floor(i / 2) + 1) % 7], -8.9]], '#ffeabb', 0.03); }); m.bidang(dalam.map((p) => [...p, -8.89]), '#fff3cf', 0);
  for (const [a, b, k] of [[-0.45, -0.2, 0.2], [0.35, 0.35, 0.22], [0.3, -0.5, 0.14], [-0.25, 0.5, 0.13]]) m.bidang(segiN(bx + a * br, by + b * br, k * br, k * br * 0.9, 6, a * 9).map((p) => [...p, -8.86]), '#f3cd86', 0.03);
  // Awan, bukit, dan rumah kampung.
  for (const [x, y, l] of [[1.4, 3.35, 2.2], [3.9, 3.1, 2.6], [5.2, 4.7, 1.5], [-3.8, 5.1, 2.3], [-1.6, 4.7, 1.4], [-9, 3.7, 2.4], [9.4, 5, 2]]) for (const [dx, dy, k] of [[-0.3, 0, 0.62], [0.05, 0.05, 0.9], [0.36, -0.01, 0.55]]) m.batu(1, (t, n) => campur('#4d3a94', '#8a68c4', n.y * 0.7 + 0.3), [x + dx * l, y + dy * l, -8.6, 0, dx * 5, 0, [l * k * 0.42, l * k * 0.12, 0.2]], { rinci: 1, beda: 0.05 });
  const bukit = (dasar, tinggi, f, z, w, n) => { const q = Array.from({ length: n + 1 }, (_, i) => { const x = (i / n - 0.5) * 26; return [x, dasar + tinggi * (0.5 + 0.5 * Math.sin(x * 0.62 + f) * Math.cos(x * 0.23 + f * 2)) + (i % 2) * tinggi * 0.3, z]; }); for (let i = 0; i < n; i++) { const [a, b] = [q[i], q[i + 1]], c = [(a[0] + b[0]) / 2 + 0.3, dasar - 1.2, z]; m.bidang([a, c, b], w[i % 2], 0.06); m.bidang([a, [a[0] - 0.4, dasar - 1.4, z], c], w[2], 0.06); m.bidang([b, c, [b[0] + 0.4, dasar - 1.4, z]], w[(i + 1) % 2], 0.06); } };
  bukit(0.4, 1.7, 0.4, -8.5, ['#6a4fa8', '#5d4397', '#523a8a'], 15); bukit(-0.25, 1.15, 2.2, -8.3, ['#4b3687', '#432f7c', '#392770'], 17);
  for (const [x, y, s] of [[-4.3, -0.05, 1.05], [4.7, -0.2, 0.85], [-0.65, -0.1, 0.7], [-9.6, -0.2, 0.9], [10.5, 0, 1]]) m.di([x, y, -8.1, 0, 0, 0, s], () => { m.bidang([[-1.1, -1, 0], [1.1, -1, 0], [1.1, 0, 0], [-1.1, 0, 0]], '#251a55', 0); m.bidang([[-1.55, 0, 0.02], [0, 0, 0.02], [0, 1.15, 0.02], [-0.42, 1.15, 0.02], [-0.68, 0.55, 0.02]], '#33256c', 0); m.bidang([[0, 0, 0.02], [1.55, 0, 0.02], [0.68, 0.55, 0.02], [0.42, 1.15, 0.02], [0, 1.15, 0.02]], '#291d5c', 0); for (const s of sisi) { m.bidang([[s * 0.58 - 0.2, -0.65, 0.03], [s * 0.58 + 0.2, -0.65, 0.03], [s * 0.58 + 0.2, -0.22, 0.03], [s * 0.58 - 0.2, -0.22, 0.03]], '#ffcb6b', 0); m.bidang([[s * 0.58 - 0.2, -0.65, 0.04], [s * 0.58 + 0.2, -0.65, 0.04], [s * 0.58 + 0.2, -0.22, 0.04]], '#f7a83c', 0); } });
  bukit(-0.95, 0.5, 4.4, -7.9, ['#31246a', '#2c2060', '#261b56'], 19);
  // Pohon pisang di sekeliling, makin dekat makin terang.
  const jauh = { batang: '#1d2450', daun: [['#1f2f5e', '#18234c'], ['#26396a', '#1d2d5a']] }, dekat = { batang: '#22345f', daun: [['#23406b', '#1a2f57'], ['#2d5677', '#213f66']] };
  for (const [x, y, z, s, b, W] of [[-8.2, 1.9, -6.4, 5.2, -1, jauh], [7.6, 1.8, -6.2, 5, 1, jauh], [-5.4, 1.5, -5.8, 4.4, 1, jauh], [5.6, 1.6, -5.7, 4.6, -1, jauh], [-2.35, 1.75, -5.2, 4.6, 1, dekat], [2.5, 1.55, -4.8, 4.2, -1, dekat]]) pisang(m, x, y, z, s, b, W);
  // Mata yang mengintip dari semak.
  for (const [x, y, z, l] of [[-1.78, 2.42, -4.6, 0.3], [1.66, 1.8, -4.2, 0.3]]) for (const s of sisi) { m.bidang(segiN(x + s * l * 0.3, y, l * 0.15, l * 0.105, 6, 0).map((p) => [...p, z]), '#ffdf6b', 0); m.bidang([[x + s * l * 0.3, y - l * 0.09, z + 0.01], [x + s * l * 0.3 + l * 0.035, y, z + 0.01], [x + s * l * 0.3, y + l * 0.09, z + 0.01], [x + s * l * 0.3 - l * 0.035, y, z + 0.01]], '#2a1030', 0); }
}
const bambu = (m, a, b, q, n, w = ['#d2a659', '#b98840']) => { const A = V(...a), B = V(...b); for (let i = 0; i < n; i++) { const p = A.clone().lerp(B, i / n), c = A.clone().lerp(B, (i + 1) / n), t = p.clone().lerp(c, 0.93); m.ruas(p.toArray(), t.toArray(), q, q * 0.95, w[0], 6); m.ruas(t.toArray(), c.toArray(), q * 1.16, q * 1.16, w[1], 6); } };

export function buatRonda() {
  const g = new THREE.Group(), r = acak(31), L = new Rakit(31, 0.05), m = new Rakit(13, 0.07); latar(L, r); g.add(L.jadi(NYALA));
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur(cahayaT('255,220,170')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.5, fog: false })); halo.position.set(2.86, 4.21, -8.7); halo.scale.setScalar(8); g.add(halo);
  g.add(...lapisKabut(kabutT(), [[0, 0.9, -5.4, 11, 2.6, 0.62], [-1.6, 0.75, -4.1, 7, 1.7, 0.5], [1.9, 0.6, -3.4, 6.5, 1.5, 0.45], [0, 0.35, -2.7, 7, 1.1, 0.5]]));
  // Halaman, lalu tikar anyaman.
  L.r = acak(3); const H = new Rakit(8, 0.08); for (let i = 0; i < 14; i++) for (let j = 0; j < 7; j++) { const x = -13 + i * 1.86, z = -7.6 + j * 1.8; H.bidang([[x, -0.05, z], [x, -0.05, z + 1.8], [x + 1.86, -0.05, z + 1.8], [x + 1.86, -0.05, z]], campur('#6a57b4', '#33276c', j / 5)); } g.add(H.jadi(NYALA));
  // Tiap petak anyaman terdiri dari tiga bilah, berselang mendatar dan tegak.
  for (let i = 0; i < 24; i++) for (let j = 0; j < 17; j++) { const u = 0.28, x = -3.36 + i * u, z = -2.4 + j * u, tegak = (i + j) % 2, merah = j % 6 === 3; for (let b = 0; b < 3; b++) { const [x0, x1, z0, z1] = tegak ? [x + (b * u) / 3 + 0.007, x + ((b + 1) * u) / 3 - 0.007, z, z + u] : [x, x + u, z + (b * u) / 3 + 0.007, z + ((b + 1) * u) / 3 - 0.007]; m.bidang([[x0, 0, z0], [x0, 0, z1], [x1, 0, z1], [x1, 0, z0]], merah ? (tegak ? '#a8433f' : '#c0574a') : tegak ? '#93623a' : '#bd8a54', 0.09); } }
  m.kotak(7.1, 0.03, 4.9, '#4d2f26', [0, -0.03, 0.05]);
  for (const x of [-1.62, 1.62]) bambu(m, [x, 0, -1.35], [x, 3.6, -1.35], 0.09, 7); bambu(m, [-1.75, 3.12, -1.35], [1.75, 3.12, -1.35], 0.078, 6); bambu(m, [-1.75, 3.0, -1.2], [1.75, 3.0, -1.2], 0.052, 6);
  // Atap ijuk: helai runcing bersusun.
  for (let b = 0; b < 6; b++) for (let i = 0; i < 24; i++) { const x = (i + (b % 2) * 0.5 - 12) * 0.17 * (1 + b * 0.03), y = 3.0 + b * 0.19, z = -1.12 - b * 0.03, l = 0.42 + r() * 0.16, s = 0.05 + r() * 0.02, w = ['#5a3b3c', '#472c36', '#6d4838', '#38223a'][Math.floor(r() * 4)], k = (r() - 0.5) * 0.08; m.bidang([[x - s * 1.7, y + 0.2, z], [x + k, y - l * 0.45, z + 0.02], [x, y + 0.2, z + 0.05]], w, 0.1); m.bidang([[x, y + 0.2, z + 0.05], [x + k, y - l * 0.45, z + 0.02], [x + s * 1.7, y + 0.2, z]], campur(w, '#1c1024', 0.28), 0.1); }
  m.kotak(4.6, 2, 0.05, '#2a1a2e', [0, 4.2, -1.3]);
  // Kentongan di kiri dan papan nama di kanan.
  m.di([-1.34, 2.16, -1.2, 0, 0, 0.05], () => { m.segi([[0, 0.07], [0.06, 0.112], [0.3, 0.12], [0.52, 0.108], [0.58, 0.07]], 7, '#a8632f', undefined, { beda: 0.1 }); m.kotak(0.05, 0.34, 0.03, '#24121a', [0, 0.29, 0.11]); m.ruas([0, 0.56, 0], [0, 0.88, 0], 0.012, 0.012, '#d8c08a', 4); });
  const papan = new Rakit(5, 0.06); for (const [i, w] of [[-1, '#8a5330'], [0, '#96603a'], [1, '#7f4b2b']]) papan.kotak(0.86 + (i ? 0 : 0.03), 0.117, 0.05, w, [i * 0.012, i * 0.12, 0]); for (const s of sisi) { papan.kotak(0.05, 0.37, 0.03, '#6a3d24', [s * 0.36, 0, -0.03]); papan.ruas([s * 0.32, 0.17, 0], [s * 0.3, 0.5, -0.02], 0.01, 0.01, '#d8c08a', 4); }
  const P = new THREE.Group(), tulis = layar(kanvas(512, 214, (c) => { c.textAlign = 'center'; c.fillStyle = '#ffe9b8'; c.font = `92px ${HURUF}`; c.fillText('Pos ronda', 256, 104); c.font = `66px ${HURUF}`; c.fillStyle = '#ffb35c'; c.fillText('RT 13', 256, 180); }), 0.82, 0.343); tulis.position.z = 0.03; P.add(papan.jadi(), tulis); P.position.set(0.85, 2.6, -1.18); P.rotation.z = -0.045; g.add(P);
  meja(m); sajian(m); g.add(m.jadi(), lampu(), kunangKunang(r)); return g;
}

function meja(m) {
  const n = 24, y = MEJA.y, S = (q, i, h = y) => [Math.sin((i / n) * PI * 2) * q, h, Math.cos((i / n) * PI * 2) * q], cincin = (a, b, w, beda = 0.04) => { for (let i = 0; i < n; i++) m.bidang([S(a, i), S(b, i), S(b, i + 1), S(a, i + 1)], typeof w === 'function' ? w(i) : w, beda); };
  cincin(0.95, 1, '#cf4a43'); cincin(0.915, 0.95, '#f0c766'); cincin(0.735, 0.76, '#f0c766');
  // Tumpal: segitiga merah dan emas berselang-seling.
  for (let i = 0; i < n; i++) { m.bidang([S(0.915, i), S(0.915, i + 1), S(0.77, i + 0.5)], i % 2 ? '#e9b84f' : '#d0504a', 0.04); m.bidang([S(0.76, i - 0.5), S(0.76, i), S(0.915, i)], '#0b4a54', 0.06); m.bidang([S(0.76, i), S(0.76, i + 0.5), S(0.915, i)], '#0e5560', 0.06); }
  // Tengahnya kembang bersegi berlapis dari potongan hijau toska.
  const T = ['#1f9a92', '#17827f', '#116e72', '#2bb0a2']; for (const [a, b, g] of [[0.5, 0.735, 0], [0.26, 0.5, 0.5]]) for (let i = 0; i < n; i += 2) { m.bidang([S(a, i + g * 2), S(b, i + 1 + g * 2), S(a, i + 2 + g * 2)], T[0], 0.05); m.bidang([S(a, i + g * 2), S(b, i + g * 2 - 0), S(b, i + 1 + g * 2)], T[g ? 1 : 2], 0.05); m.bidang([S(a, i + g * 2), S(b, i - 1 + g * 2), S(b, i + g * 2)], T[g ? 2 : 1], 0.05); } for (let i = 0; i < n; i += 2) m.bidang([S(0, i), S(0.26, i + 1), S(0.26, i + 3)], i % 4 ? T[3] : T[1], 0.04);
  // Rok meja berlipit.
  const k = 44, R = (q, i, h, lipit) => { const a = (i / k) * PI * 2, z = q + (i % 2 ? lipit : -lipit); return [Math.sin(a) * z, y + h, Math.cos(a) * z]; }; for (const [q, h, l, q2, h2, l2, w] of [[1, 0, 0, 1.035, -0.045, 0.004, ['#cf4a43', '#cf4a43']], [1.035, -0.045, 0.004, 1.06, -0.3, 0.03, ['#13707a', '#0b4d58']], [1.06, -0.3, 0.03, 1.066, -0.345, 0.034, ['#f0c766', '#c8953e']], [1.066, -0.345, 0.034, 1.08, -0.44, 0.042, ['#13707a', '#0b4d58']]]) for (let i = 0; i < k; i++) m.bidang([R(q2, i, h2, l2), R(q2, i + 1, h2, l2), R(q, i + 1, h, l), R(q, i, h, l)], w[i % 2], 0.05);
}
function sajian(m) {
  // Cangkir blirik berisi kopi.
  m.di([0.7, MEJA.y, 0.46, 0, -0.6, 0], () => { m.segi([[0, 0.088], [0.065, 0.1], [0.13, 0.1], [0.178, 0.104]], 9, (t, n, r) => (r() < 0.42 ? '#3a9a72' : '#f3f1e2'), undefined, { tutup: [false, false] }); m.tabung(0.108, 0.106, 0.018, 9, '#22304a', [0, 0.186, 0], { buka: true }); m.tabung(0.098, 0.098, 0.004, 9, '#3a1c10', [0, 0.17, 0]); for (const [a, b] of [[[0.095, 0.155, 0], [0.16, 0.148, 0]], [[0.16, 0.148, 0], [0.165, 0.08, 0]], [[0.165, 0.08, 0], [0.095, 0.05, 0]]]) m.ruas(a, b, 0.016, 0.016, '#22304a', 5); });
  // Pisang goreng di piring kaleng.
  m.di([-0.66, MEJA.y, 0.36], () => { m.segi([[0, 0.12], [0.03, 0.185]], 12, '#f3f1e2', undefined, { selang: false, per: 2 }); m.tabung(0.2, 0.186, 0.012, 12, '#c5453f', [0, 0.034, 0], { buka: true }); m.tabung(0.17, 0.17, 0.004, 12, '#ddd8c6', [0, 0.034, 0]);
    for (const [x, y, z, a] of [[-0.055, 0.07, 0.035, 0.4], [0.06, 0.07, 0.025, -0.5], [0, 0.075, -0.065, 1.3], [0.01, 0.13, 0, 0.1]]) m.batu(1, (t, n, r) => ['#e8a13a', '#d98a2b', '#c06f20', '#f0b354'][Math.floor(r() * 4)], [x, y, z, 0, a, 0, [0.115, 0.044, 0.046]], { rinci: 1, kocok: 0.14 }); });
}
function lampu() {
  const g = new THREE.Group(), m = new Rakit(4, 0.06), n = new Rakit(6, 0.02); g.position.set(0, 2.8, -0.35);
  m.segi([[0.155, 0.335], [0.255, 0.12], [0.33, 0.06], [0.35, 0.02]], 10, (t) => (t.y > 0.26 ? '#256a4e' : '#36926c'), undefined, { tutup: [false, true], selang: false, per: 2 }); m.segi([[0.156, 0.33], [0.245, 0.11]], 10, '#f7efcf', undefined, { tutup: [false, true], selang: false, per: 2 });
  m.segi([[-0.2, 0.08], [-0.165, 0.128], [-0.11, 0.122], [-0.065, 0.062]], 9, '#d6a445'); m.ruas([0, 0.33, 0], [0, 1.3, 0], 0.01, 0.01, '#1c1420', 4); for (const s of sisi) { m.ruas([s * 0.1, -0.12, 0], [s * 0.14, 0.05, 0], 0.009, 0.009, '#d6a445', 4); m.ruas([s * 0.14, 0.05, 0], [s * 0.1, 0.25, 0], 0.009, 0.009, '#d6a445', 4); }
  n.segi([[-0.06, 0.05], [0.04, 0.09], [0.15, 0.072], [0.24, 0.045]], 8, (t) => (t.y > 0.08 ? '#ffe39a' : '#ffd070')); n.bidang([[0, -0.03, 0.1], [0.035, 0.03, 0.1], [0, 0.14, 0.1], [-0.035, 0.03, 0.1]], '#ff9d2e', 0); n.bidang([[0, -0.02, 0.105], [0.02, 0.025, 0.105], [0, 0.09, 0.105], [-0.02, 0.025, 0.105]], '#fffbe0', 0);
  const badan = m.jadi(); badan.castShadow = false; const sinar = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur(cahayaT('255,190,100')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.72, fog: false, toneMapped: false })); sinar.scale.setScalar(2); sinar.position.y = 0.06; g.add(badan, n.jadi(NYALA), sinar); return g;
}
