// Tiga hantu versi low poly. Ukuran, letak, dan userData-nya sama dengan src/hantu.js, jadi bisa saling menggantikan.
// Yang sudah ada baru ekspresi biasa.
import * as THREE from 'three';
import { kipas } from '../src/hantu.js';
import { NYALA, Rakit, V, campur, segiN, setangkup } from './alat.js';
const PI = Math.PI, dr = PI / 180, sisi = [-1, 1], pilih = (daftar) => (t, n, r) => daftar[Math.floor(r() * daftar.length)];
const pasang = (induk, m, n) => { induk.add(m.jadi()); if (n) induk.add(n.jadi(NYALA)); };

// ---------- Mbak Kunti ----------
export function buatKunti({ kartu = 5 } = {}) {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), K = new Rakit(23, 0.04), N = new Rakit(5, 0), B = new Rakit(11, 0.035), KULIT = '#dcc8ee', GELAP = '#1c1026', HELAI = ['#2a1c4c', '#231741', '#382862', '#2f2056'];
  // Kepala: batu asahan dengan bagian depan rata, tempat mukanya digambar.
  const tepi = setangkup([[0, 0.37], [0.2, 0.345], [0.335, 0.2], [0.365, 0.02], [0.325, -0.17], [0.19, -0.32], [0, -0.372]]), Z = 0.36;
  K.permata(tepi, [[-0.4, 0.7], [-0.16, 1.2], [0.14, 1.26], [Z, 1]], (t, n) => (n.z > 0.95 ? KULIT : n.y < -0.35 ? '#a886c6' : campur(KULIT, '#b592d2', 0.25 - t.y * 0.7)));
  for (const s of sisi) {
    const x = s * 0.155; N.rata(segiN(x, 0.022, 0.142, 0.15, 9), Z + 0.004, '#a98bc6'); N.rata(segiN(x, 0.02, 0.112, 0.12, 9), Z + 0.008, '#f3ecdf');
    const px = x + 0.018 - s * 0.012; N.rata(segiN(px, -0.022, 0.04, 0.046, 7), Z + 0.012, '#170d20'); N.rata(segiN(px - 0.015, -0.004, 0.014, 0.014, 4, 0), Z + 0.016, '#ffffff');
    // Kelopak turun dan bulu mata lentik.
    N.rata([[x - s * 0.122, 0.045], [x + s * 0.122, 0.03], [x + s * 0.112, 0.1], [x + s * 0.05, 0.15], [x - s * 0.05, 0.15], [x - s * 0.112, 0.1]], Z + 0.02, '#bfa3d8');
    N.coret([[x - s * 0.124, 0.05], [x, 0.036], [x + s * 0.13, 0.033]], 0.022, Z + 0.024, GELAP); N.rata([[x + s * 0.1, 0.026], [x + s * 0.185, 0.085], [x + s * 0.122, 0.046]], Z + 0.024, GELAP); N.rata([[x + s * 0.07, 0.036], [x + s * 0.145, 0.108], [x + s * 0.1, 0.046]], Z + 0.024, GELAP);
    N.coret([[x - s * 0.07, 0.186], [x + s * 0.02, 0.212 + (s > 0 ? 0.012 : 0)], [x + s * 0.112, 0.176]], 0.02, Z + 0.01, '#2a1a38');
    N.rata(segiN(s * 0.268, -0.108, 0.062, 0.038, 6, 0), Z + 0.005, '#e88fb4'); K.rata([[s * 0.012, -0.082], [s * 0.026, -0.082], [s * 0.019, -0.102]], Z + 0.005, '#80609a');
  }
  // Senyum kelebaran.
  N.rata([[-0.222, -0.115], [-0.18, -0.24], [-0.08, -0.302], [0.08, -0.302], [0.18, -0.24], [0.222, -0.115], [0.1, -0.15], [0, -0.158], [-0.1, -0.15]], Z + 0.006, GELAP);
  N.rata([[-0.196, -0.132], [-0.162, -0.23], [-0.074, -0.286], [0.074, -0.286], [0.162, -0.23], [0.196, -0.132], [0.1, -0.162], [0, -0.17], [-0.1, -0.162]], Z + 0.009, '#5a1030'); N.rata([[-0.09, -0.262], [-0.05, -0.286], [0.05, -0.286], [0.09, -0.262], [0.04, -0.238], [-0.04, -0.238]], Z + 0.012, '#e2506f');
  for (let i = -3; i <= 3; i++) { const x = i * 0.049, a = -0.166 + 0.028 * (Math.abs(i) / 3.4) ** 1.6, t = Math.abs(i) === 2 ? 0.088 : 0.048 - Math.abs(i) * 0.003; N.rata(Math.abs(i) === 2 ? [[x - 0.024, a], [x, a - t], [x + 0.024, a]] : [[x - 0.022, a], [x - 0.018, a - t], [x + 0.018, a - t], [x + 0.022, a]], Z + 0.015, i % 2 ? '#efe3d2' : '#fbf2e2'); }
  // Rambut: tutup kepala bersegi, poni belah pinggir, lalu helai panjang yang runcing.
  const warnaR = (t, n, r) => campur(HELAI[Math.floor(r() * 4)], '#6a55b4', Math.exp(-(((t.y - 0.33) / 0.1) ** 2)) * 0.42), rb = { luar: (P) => V(P.x, P.y * 0.5, P.z + 0.02) };
  K.batu(1, (t, n, r) => (t.z > 0.16 && t.y < 0.42 ? null : warnaR(V(0, t.y * 0.5, 0), n, r)), [0, 0.055, -0.07, 0, 0.2, 0, [0.52, 0.5, 0.49]], { rinci: 2, beda: 0.05 });
  for (const [mx, my, ex, ey, w] of [[-0.3, 0.36, -0.42, -0.1, 0.105], [-0.23, 0.42, -0.3, 0.1, 0.1], [-0.11, 0.45, -0.17, 0.155, 0.09], [0.02, 0.46, -0.03, 0.2, 0.075], [0.13, 0.45, 0.12, 0.165, 0.08], [0.23, 0.42, 0.27, 0.12, 0.095], [0.31, 0.35, 0.42, -0.08, 0.105]]) K.helai([[0.06, 0.57, 0.1], [mx, my + 0.02, 0.37 - Math.abs(mx) * 0.25], [(mx + ex) / 2, (my + ey) / 2 + 0.02, 0.45 - Math.abs(mx) * 0.2], [ex, ey, 0.43 - Math.abs(ex) * 0.28]], w * 1.12, warnaR, rb);
  for (let i = 0; i < 15; i++) { const f = (56 + (i / 14) * 248) * dr, l = 0.92 + K.r() * 0.42, q = K.antara(-0.05, 0.05), S = (k, y) => [Math.sin(f + q) * k, y, Math.cos(f + q) * k * 0.95 - 0.02]; K.helai([[0.05, 0.5, -0.03], S(0.38, 0.38), S(0.54, 0.05), S(0.56, -0.4), S(0.47 + q, -l)], 0.145, warnaR, { pipih: 0.4, luar: (P) => V(P.x, 0.06, P.z) }); }
  K.helai([[0.03, 0.5, 0], [-0.06, 0.63, 0.02], [-0.22, 0.65, 0.05]], [0.03, 0.03, 0], HELAI[2], rb); K.helai([[0.09, 0.5, 0], [0.18, 0.61, 0], [0.31, 0.6, 0.03]], [0.026, 0.026, 0], HELAI[2], rb);
  // Kembang kamboja.
  K.di([0.4, 0.25, 0.31, -0.1, 0.5, 0.2], () => { for (let i = 0; i < 5; i++) K.di([0, 0, 0, 0, 0, (i / 5) * PI * 2], () => { K.bidang([[0, 0.02, 0.03], [0.045, 0.085, 0.012], [0, 0.135, 0.03]], '#fffdf5', 0.03); K.bidang([[0, 0.02, 0.03], [0, 0.135, 0.03], [-0.045, 0.085, 0.012]], '#e8dff2', 0.03); }); K.batu(0.036, '#ffc93a', [0, 0, 0.035], { rinci: 0 }); });
  pasang(kepala, K, N);
  // Daster: makin ke bawah makin ungu, ujungnya sobek-sobek.
  B.segi([[-1.26, 0.5], [-0.95, 0.45], [-0.62, 0.31], [-0.34, 0.25], [-0.12, 0.27], [0.05, 0.12]], 11, (t) => campur('#fbf7ff', '#8f7fd0', (-0.35 - t.y) * 0.95), undefined, { kocok: 0.06, tutup: [false, true] });
  for (let i = 0; i < 11; i++) { const a = ((i + 0.5) / 11) * PI * 2, b = (i / 11) * PI * 2, c = ((i + 1) / 11) * PI * 2, w = campur('#fbf7ff', '#8f7fd0', 0.95); B.bidang([[Math.sin(b) * 0.5, -1.255, Math.cos(b) * 0.5], [Math.sin(a) * 0.56, -1.44 - (i % 3) * 0.04, Math.cos(a) * 0.56], [Math.sin(c) * 0.5, -1.255, Math.cos(c) * 0.5]], w, 0.06); }
  for (let i = 0; i < 12; i++) { const S = (a, q, y) => [Math.sin(a) * q, y, Math.cos(a) * q], a = (i / 12) * PI * 2, b = ((i + 1) / 12) * PI * 2, c = (a + b) / 2; B.bidang([S(a, 0.13, 0.06), S(a, 0.27, -0.03), S(b, 0.27, -0.03), S(b, 0.13, 0.06)], '#ffffff', 0.05); B.bidang([S(a, 0.27, -0.03), S(c, 0.36, -0.12), S(b, 0.27, -0.03)], '#efe8ff', 0.05); }
  for (const s of sisi) {
    B.ruas([s * 0.17, -0.09, 0], [s * 0.42, -0.34, 0.12], 0.1, 0.115, '#f6f0ff', 7); B.ruas([s * 0.42, -0.34, 0.12], [s * 0.29, -0.44, 0.42], 0.115, 0.185, '#fdfaff', 7); B.ruas([s * 0.294, -0.437, 0.41], [s * 0.288, -0.442, 0.426], 0.155, 0.155, '#4b3a82', 7);
    B.batu(0.082, KULIT, [s * 0.2, -0.425, 0.525], { rinci: 0 });
    for (let i = 0; i < 4; i++) { const x = s * (0.21 - i * 0.036), y = -0.43 + i * 0.012; B.ruas([x, y, 0.55], [x - s * 0.02, y + 0.04, 0.635], 0.022, 0.02, KULIT, 4); B.ruas([x - s * 0.02, y + 0.035, 0.63], [x - s * 0.045, y + 0.09, 0.632], 0.02, 0.004, '#c4213f', 4); }
  }
  pasang(badan, B); const kip = kipas(kartu); kip.position.set(0, -0.4, 0.585); kip.rotation.x = -0.2; badan.add(kip);
  kepala.position.y = 0.43; kepala.rotation.set(-0.05, 0, 0.07); badan.position.y = 1.42; badan.add(kepala); g.add(badan); g.userData = { nama: 'Mbak Kunti', kepala, badan, kartu: kip, ekspresi() {}, melayang: true }; return g;
}

// ---------- Mas Poci ----------
const tali = (m, y, q, tebal, simpul, z = 1) => {
  const n = 12, w = ['#d6a758', '#b98840']; for (let i = 0; i < n; i++) { const [a, b] = [i, i + 1].map((k) => (k / n) * PI * 2); m.ruas([Math.sin(a) * q, y, Math.cos(a) * q * z], [Math.sin(b) * q, y, Math.cos(b) * q * z], tebal, tebal, w[i % 2], 5); }
  if (simpul) { const f = q * z + tebal * 0.6; m.batu(tebal * 1.7, w[0], [0, y, f], { rinci: 0 }); for (const s of sisi) m.ruas([0, y, f], [s * 0.11, y - 0.17, f + 0.02], tebal * 0.8, tebal, w[1], 5); }
};
export function buatPoci({ kartu = 5 } = {}) {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), B = new Rakit(17, 0.045), K = new Rakit(29, 0.045), N = new Rakit(3, 0), kain = (t, n, r) => campur(['#fbf2df', '#f3e6cd', '#fff8ea'][Math.floor(r() * 3)], '#a98f86', (0.42 - t.y) * 0.75);
  B.segi([[0, 0.25], [0.07, 0.31], [0.17, 0.22], [0.31, 0.32], [0.54, 0.44], [0.8, 0.475], [0.99, 0.42], [1.1, 0.33], [1.17, 0.29]], 11, kain, undefined, { kocok: 0.1 });
  tali(B, 0.7, 0.475, 0.034, true); tali(B, 0.17, 0.235, 0.032); pasang(badan, B);
  // Kepala seperti kertas lecek, diikat di atas. Depannya rata untuk lubang muka.
  const R = 0.4, kepalaW = (t, n, r) => campur(['#fbf2df', '#f3e6cd', '#fff8ea'][Math.floor(r() * 3)], '#b89c86', Math.max(0.12 - t.y, (t.y - 0.82) * 2.2) * 1.3);
  K.segi([[-0.06, 0.24], [0.08, 0.41], [0.28, 0.505], [0.52, 0.505], [0.7, 0.42], [0.86, 0.27], [0.98, 0.1]], 12, kepalaW, undefined, { kocok: 0.07, rata: R, tutup: [true, false] });
  K.segi([[0.97, 0.1], [1.07, 0.17], [1.2, 0.27]], 10, (t) => campur('#fff8ea', '#cdb399', 0.5 - (t.y - 0.97) * 2), undefined, { kocok: 0.1, tutup: [false, false], gerigi: [0.09, 0.05] }); K.segi([[0.99, 0.02], [1.2, 0.25]], 10, '#b9a08a', undefined, { tutup: [false, false], gerigi: [0.09, 0.05] }); tali(K, 0.985, 0.118, 0.036);
  // Bingkai lubang muka, lalu mukanya.
  const cy = 0.41, n = 12, cincin = (rx, ry, z) => segiN(0, cy, rx, ry, n).map(([x, y]) => V(x, y, z)); K.sambung([cincin(0.36, 0.385, 0.34), cincin(0.338, 0.362, 0.455), cincin(0.285, 0.31, R + 0.004)], (t, a, r) => (r() < 0.5 ? '#fffaf0' : '#f0e2c8'), undefined, { tutup: [false, false] });
  K.rata(segiN(0, cy, 0.29, 0.315, n), R + 0.006, '#241a34'); K.rata(segiN(0, cy - 0.018, 0.244, 0.272, 10), R + 0.012, '#c3d3ab');
  for (const s of sisi) {
    const x = s * 0.106; N.rata(segiN(x, 0.415, 0.112, 0.122, 9), R + 0.016, '#93a48f'); N.rata(segiN(x, 0.426, 0.094, 0.101, 9), R + 0.019, '#39423f'); N.rata(segiN(x, 0.426, 0.083, 0.09, 9), R + 0.022, '#f8f3dc');
    const px = x - 0.032; N.rata(segiN(px, 0.415, 0.029, 0.033, 7), R + 0.026, '#1a141f'); N.rata(segiN(px - 0.01, 0.428, 0.011, 0.011, 4, 0), R + 0.03, '#ffffff');
    N.coret([[s * 0.045, 0.596], [s * 0.105, 0.58], [s * 0.178, 0.54]], 0.024, R + 0.022, '#4b5a50'); K.rata(segiN(s * 0.168, 0.288, 0.045, 0.028, 6, 0), R + 0.018, '#eda18e');
  }
  N.coret([[-0.08, 0.226], [-0.04, 0.256], [0, 0.23], [0.04, 0.206], [0.082, 0.232]], 0.02, R + 0.02, '#39433c'); N.rata([[0.2, 0.56], [0.168, 0.49], [0.2, 0.458], [0.232, 0.49]], R + 0.03, '#a9e3ff'); N.rata([[0.2, 0.56], [0.2, 0.458], [0.232, 0.49]], R + 0.032, '#6fbdec');
  pasang(kepala, K, N); kepala.position.y = 1.1; badan.add(kepala);
  const kip = kipas(kartu, { bentang: 13 }); kip.position.set(0, 0.84, 0.68); kip.rotation.x = -0.2; badan.add(kip); g.add(badan); g.userData = { nama: 'Mas Poci', kepala, badan, kartu: kip, ekspresi() {}, melompat: true }; return g;
}

// ---------- Om Wowo ----------
export function buatWowo({ kartu = 5 } = {}) {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), B = new Rakit(77, 0.06), K = new Rakit(41, 0.05), N = new Rakit(3, 0), BULU = ['#5b3a5c', '#4a2f4e', '#6d4668', '#3c2542'], KULIT = '#bd7f75', bulu = pilih(BULU);
  const lapis = [[0, 0.66], [0.24, 0.96], [0.6, 1.02], [1.02, 0.88], [1.34, 0.68], [1.5, 0.32]], jari = (y) => { for (let i = 1; i < lapis.length; i++) if (y <= lapis[i][0]) { const [a, b] = [lapis[i - 1], lapis[i]]; return a[1] + ((b[1] - a[1]) * (y - a[0])) / (b[0] - a[0]); } return 0.32; };
  B.segi(lapis, 13, pilih(['#3a2440', '#432b48']), undefined, { kocok: 0.04 });
  // Jumbai bulu tersusun seperti genting, dari bawah ke atas.
  [0.42, 0.62, 0.82, 1.02, 1.2, 1.36].forEach((y, b) => { const n = 17 - b; for (let i = 0; i < n; i++) { const a = ((i + (b % 2) * 0.5) / (n - 1) - 0.5) * 3.7, q = jari(y), q2 = jari(y - 0.3), k = B.antara(0.9, 1.15), S = (r, h) => [Math.sin(a) * r, h, Math.cos(a) * r]; B.helai([S(q - 0.04, y + 0.06), S(Math.max(q, q2) + 0.075, y - 0.14 * k), S(q2 + 0.1, y - 0.36 * k)], [0.1, 0.135, 0], bulu, { pipih: 0.4 }); } });
  // Sarung kotak-kotak diselempangkan. Garisnya dari warna muka, tanpa gambar tempel.
  const ns = 44, lebarS = [-0.2, -0.13, -0.105, 0.015, 0.045, 0.13, 0.2], garis = [0, 2, 1, 0, 3, 0], palet = [['#c02b43', '#7a1c3c', '#c02b43', '#7a1c3c'], ['#7a1c3c', '#451236', '#7a1c3c', '#451236'], ['#f6dfa4', '#f6dfa4', '#f6dfa4', '#f6dfa4'], ['#57b996', '#3e8f78', '#57b996', '#3e8f78']], sel = (i) => { const a = (i / ns) * PI * 2, y = 0.86 - 0.42 * Math.cos(a), q = jari(y) + 0.2; return [Math.cos(a) * q, y, Math.sin(a) * q]; };
  for (let i = 0; i < ns; i++) for (let j = 0; j < 6; j++) { const [A, C] = [sel(i), sel(i + 1)], [u, v] = [lebarS[j], lebarS[j + 1]], tb = (p, t) => { const k = 1 - Math.abs(t) * 0.28; return [p[0] * k, p[1] + t, p[2] * k]; }, melintang = i % 6 === 2 ? 2 : i % 6 === 5 ? 3 : garis[j]; B.bidang([tb(A, u), tb(C, u), tb(C, v), tb(A, v)].reverse(), palet[melintang][i % 6 < 2 ? 1 : 0], 0.04); }
  for (const s of sisi) {
    const L = [[s * 0.62, 1.16, 0.1], [s * 1.02, 0.86, 0.42], [s * 0.88, 0.7, 0.86], [s * 0.5, 0.86, 1.08]].map((p) => V(...p)), T = [0.27, 0.25, 0.21, 0.165]; for (let i = 0; i < 3; i++) B.ruas(L[i].toArray(), L[i + 1].toArray(), T[i], T[i + 1], '#432b48', 7);
    for (let i = 0; i < 3; i++) for (let b = 0; b < 2; b++) for (let j = 0; j < 7; j++) { const u = (b + 0.2) / 2, P = L[i].clone().lerp(L[i + 1], u), t = L[i + 1].clone().sub(L[i]).normalize(), X = V(0, 1, 0).addScaledVector(t, -t.y).normalize(), Y = t.clone().cross(X), a = ((j + b * 0.5 + i * 0.3) / 7) * PI * 2, A = X.multiplyScalar(Math.cos(a)).addScaledVector(Y, Math.sin(a)), q = T[i] + (T[i + 1] - T[i]) * u; B.helai([P.clone().addScaledVector(A, q - 0.04), P.clone().addScaledVector(A, q + 0.05).addScaledVector(t, 0.12), P.clone().addScaledVector(A, q + 0.06).addScaledVector(t, 0.3).add(V(0, -0.06, 0))], [0.07, 0.105, 0], bulu, { luar: () => A.clone(), pipih: 0.42 }); }
    B.batu(0.19, KULIT, [s * 0.41, 0.87, 1.13, 0.3, 0.2, 0, [1, 0.78, 0.9]], { rinci: 1 });
    for (let i = 0; i < 4; i++) { const x = s * (0.37 - i * 0.076), y = 0.82 + i * 0.012; B.ruas([x + s * 0.05, y + 0.02, 1.2], [x, y + 0.05, 1.31], 0.055, 0.052, KULIT, 5); B.ruas([x, y + 0.03, 1.3], [x - s * 0.03, y + 0.15, 1.31], 0.052, 0.045, KULIT, 5); B.kotak(0.05, 0.03, 0.012, '#5b3340', [x - s * 0.03, y + 0.152, 1.352, -0.12, 0, 0], { atas: 0.7 }); }
  }
  pasang(badan, B);
  // Kepala: surai melingkar tiga lapis, muka rata, moncong maju, dan dua taring.
  K.segi([[-0.1, 0.36], [0.12, 0.6], [0.4, 0.66], [0.7, 0.56], [0.92, 0.32], [1, 0.1]], 11, pilih(['#3a2440', '#432b48']), undefined, { kocok: 0.04, rata: 0.42 });
  for (const [n, r0, z, pj, w, lebih] of [[20, 0.56, -0.12, 0.62, 0.15, 0.1], [21, 0.55, 0.1, 0.52, 0.14, 0.08], [22, 0.5, 0.3, 0.38, 0.115, 0.05]]) for (let i = 0; i < n; i++) { const a = ((i + 0.5) / n - 0.5) * PI * 1.56, c = Math.cos(a), s = Math.sin(a), p = pj * K.antara(0.82, 1.2) * (1 + Math.max(0, c) * 0.35), S = (q, h) => [s * q * 1.02, 0.42 + c * q * 0.94, z + h]; K.helai([S(r0 - 0.08, 0), S(r0 + p * 0.38, lebih), S(r0 + p, lebih * 0.4 - 0.08)], [w * 0.8, w, 0], bulu, { luar: () => V(0, 0, 1), pipih: 0.42 }); }
  const muka = setangkup([[0, 0.76], [0.22, 0.765], [0.4, 0.68], [0.47, 0.47], [0.43, 0.26], [0.3, 0.12], [0, 0.08]]); K.permata(muka, [[0.2, 1.02], [0.5, 1.04, 1.02], [0.6, 0.9, 0.94, 0.02]], (t) => campur(KULIT, '#7d4558', (t.y - 0.52) * 2.6));
  for (const s of sisi) K.permata(setangkup([[0, 0.13], [0.09, 0.08], [0.1, -0.04], [0, -0.13]]), [[-0.05, 0.8], [0.02, 1.1], [0.05, 0.6]], KULIT, [s * 0.6, 0.5, 0.2, 0, s * 0.5, s * -0.3]);
  // Moncong atas, celah mulut, rahang yang maju, taring.
  K.permata(setangkup([[0, 0.4], [0.2, 0.4], [0.34, 0.32], [0.36, 0.24], [0.2, 0.215], [0, 0.21]]), [[0.45, 1.08], [0.72, 0.98], [0.77, 0.86, 0.9, 0.03]], '#cb8d80'); K.kotak(0.66, 0.1, 0.2, '#3a1020', [0, 0.2, 0.62]);
  K.permata(setangkup([[0, 0.175], [0.22, 0.19], [0.36, 0.175], [0.38, 0.09], [0.24, -0.03], [0, -0.055]]), [[0.4, 0.96], [0.76, 1.03], [0.83, 0.86, 0.8, 0.02]], (t) => campur('#d59a8a', '#94586a', (0.05 - t.y) * 4));
  for (const s of sisi) { K.ruas([s * 0.215, 0.13, 0.79], [s * 0.232, 0.3, 0.83], 0.062, 0.05, '#fff3d6', 5); K.ruas([s * 0.232, 0.3, 0.83], [s * 0.21, 0.46, 0.81], 0.05, 0.002, '#ffe9bd', 5); }
  K.permata(setangkup([[0, 0.525], [0.075, 0.51], [0.12, 0.42], [0.185, 0.385], [0.17, 0.315], [0.09, 0.3], [0, 0.315]]), [[0.58, 1], [0.8, 1.02], [0.88, 0.66, 0.7, 0.115]], (t) => campur('#a55f60', '#c47f78', (t.z - 0.7) * 4));
  for (const s of sisi) {
    K.rata([[s * 0.1, 0.345], [s * 0.145, 0.355], [s * 0.13, 0.325]], 0.842, '#3a1720');
    // Mata kuning yang melirik sebal di bawah kelopak berat.
    const P = (t) => t.map(([x, y]) => [s * x, y]); K.rata(P([[0.075, 0.535], [0.12, 0.45], [0.3, 0.45], [0.365, 0.54], [0.33, 0.64], [0.1, 0.58]]), 0.606, '#54201f'); N.rata(P([[0.1, 0.532], [0.135, 0.472], [0.285, 0.472], [0.335, 0.542], [0.31, 0.605], [0.11, 0.556]]), 0.612, '#f79a1c'); N.rata(P([[0.125, 0.53], [0.155, 0.487], [0.265, 0.487], [0.3, 0.54], [0.29, 0.592], [0.13, 0.55]]), 0.616, '#ffd84a');
    N.rata(segiN(s * 0.2, 0.527, 0.033, 0.037, 7), 0.62, '#241012'); N.rata(segiN(s * 0.2 - 0.012, 0.541, 0.012, 0.012, 4, 0), 0.624, '#fffbe6');
    K.permata(P([[0.35, 0.6], [0.345, 0.7], [0.1, 0.66], [0.07, 0.56]]), [[0.56, 1], [0.7, 1]], '#a5686a');
    // Alis tebal menukik ke tengah.
    const al = P([[0, 0.61], [0.1, 0.59], [0.43, 0.7], [0.45, 0.78], [0.24, 0.83], [0, 0.8]]); K.permata(al, [[0.55, 1], [0.76, 1], [0.79, 0.94, 0.985]], pilih(['#2f1a35', '#38203d']));
    for (let i = 0; i < 4; i++) K.helai([[s * (0.07 + i * 0.1), 0.72 + i * 0.022, 0.7], [s * (0.1 + i * 0.11), 0.81 + i * 0.02, 0.76], [s * (0.15 + i * 0.13), 0.9 + i * 0.012, 0.74]], [0.05, 0.05, 0], '#2f1a35', { luar: () => V(0, 0, 1) });
  }
  pasang(kepala, K, N); kepala.position.set(0, 1.36, 0.1); badan.add(kepala);
  const kip = kipas(kartu, { lebar: 0.22, bentang: 13 }); kip.position.set(0, 0.9, 1.22); kip.rotation.x = -0.25; badan.add(kip); g.add(badan); g.userData = { nama: 'Om Wowo', kepala, badan, kartu: kip, ekspresi() {} }; return g;
}
