// Planet warisan: bola kecil yang permukaannya dibagi jadi beberapa halaman. Tiap halaman punya titik tengah, dan isinya ditaruh dengan jarak dari titik itu.
import * as THREE from 'three'; import { Model, V, acak, nada } from './bentuk.js'; import * as B from './benda.js'; import * as T from './tokoh.js';
export const R = 6.5; const D = Math.PI / 180, ATAS = V(0, 1, 0), { sin, cos } = Math;
/** Arah dari pusat planet. t: derajat dari puncak, p: derajat memutar, 0 menghadap kamera dan 90 ke kanan. */
export const arah = (t, p) => V(sin(t * D) * sin(p * D), cos(t * D), sin(t * D) * cos(p * D));
const datar = (n) => new THREE.Quaternion().setFromUnitVectors(ATAS, n);
/** Letak di sekitar satu titik: x ke kanan, z mendekati kamera, keduanya diukur menyusuri permukaan. */
export function letak(tengah, x = 0, z = 0, { putar = 0, tinggi = 0, skala = 1 } = {}) {
  const n = V(x, R, z).normalize(), q = datar(tengah).multiply(datar(n)), p = ATAS.clone().applyQuaternion(q).multiplyScalar(R + tinggi);
  return new THREE.Matrix4().compose(p, q.multiply(new THREE.Quaternion().setFromAxisAngle(ATAS, putar)), V(skala, skala, skala));
}
export const titik = (tengah, x, z, tinggi = 0) => V().setFromMatrixPosition(letak(tengah, x, z, { tinggi }));
export const HALAMAN = { sawah: arah(37, -6), rumah: arah(30, -92), gunung: arah(44, 160), kebun: arah(70, 26), kolam: arah(80, -24), warung: arah(45, 52), ronda: arah(68, 78), gersang: arah(128, -20), kandang: arah(62, -62) };
export const PETAK = { n: 4, jarak: 0.98 };
const RUMPUT = ['#7cc64e', '#70ba48', '#88d158', '#67ae42'], KERING = ['#c98d52', '#bb7d46', '#d69c60', '#c4854a'];
const goyang = (n) => 0.035 * (sin(n.x * 9 + 1) + sin(n.y * 8 + n.z * 5) + cos(n.z * 10 - n.x * 4)) * 0.6;

// Bidang yang selalu menghadap keluar. Kalau terbalik, bayangannya jatuh ke dirinya sendiri dan warnanya jadi gelap.
function luar(m, q, warna, beda, lokal) { const [a, b, c] = q.map((v) => V(...v)), n = b.sub(a).cross(c.sub(a)); m.bidang((lokal ? n.y : n.dot(a)) < 0 ? [...q].reverse() : q, warna, beda); }
function pita(m, titik, lebar, warna, tinggi = 0.05, langkah = 0.3) { // jalan atau kali yang mengikuti lengkung planet
  const k = new THREE.CatmullRomCurve3(titik.map((n) => n.clone().multiplyScalar(R))), n = Math.ceil(k.getLength() / langkah), P = [];
  for (let i = 0; i <= n; i++) { const a = k.getPoint(i / n).normalize(), t = k.getTangent(i / n), s = V().crossVectors(t, a).normalize(), l = lebar * (0.92 + m.r() * 0.16); P.push([1, -1].map((j) => a.clone().multiplyScalar(R + tinggi).addScaledVector(s, (j * l) / 2).toArray())); }
  for (let i = 0; i < n; i++) luar(m, [P[i][0], P[i][1], P[i + 1][1], P[i + 1][0]], typeof warna === 'string' ? warna : warna[i % warna.length], 0.06);
}

/* Bola tanahnya: hijau di tempat yang sudah dihidupkan, cokelat di tempat yang masih gersang. */
function tanah(m) {
  const g = new THREE.IcosahedronGeometry(R, 20), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const t = R + goyang(v); p.setXYZ(i, v.x * t, v.y * t, v.z * t); }
  m.tambah(g, (t, n, r) => { const a = t.clone().normalize(), d = a.angleTo(HALAMAN.gersang) / D + 5 * sin(a.x * 9) + 4 * cos(a.y * 11 + a.z * 6); return d < 44 ? KERING[Math.floor(r() * 4)] : d < 50 ? (r() > 0.5 ? '#b9b05a' : '#a5b654') : RUMPUT[Math.floor(r() * 4)]; }, [], { beda: 0.035 });
}
function sawah(m, siram) { // siram(i, j): 1 berair, 0 kering
  const { n, jarak } = PETAK, tua = [[1, 1, 2, 2], [1, 1, 2, 2], [0, 0, 1, 1], [0, 0, 1, 1]];
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) m.pada(letak(HALAMAN.sawah, (i - 1.5) * jarak, (j - 1.5) * jarak, { tinggi: 0.02 }), () => {
    const air = siram(i, j), L = 0.99; m.kotak(L, 0.1, L, '#8a5a36', [0, 0.02, 0]); m.kotak(0.82, 0.02, 0.82, air ? (t, a, r) => (r() > 0.5 ? '#8adbe8' : '#7accdf') : (t, a, r) => (r() > 0.5 ? '#b98552' : '#a87446'), [0, 0.085, 0], { per: 1 });
    for (const s of [-1, 1]) { m.kotak(0.13, 0.17, L, s > 0 ? '#86c850' : '#79bd48', [s * 0.44, 0.07, 0], { atas: 0.8 }); m.kotak(L, 0.17, 0.13, '#80c34c', [0, 0.07, s * 0.44], { atas: 0.92 }); }
    if (!air) for (const [x, z, a] of [[-0.12, 0.1, 0.5], [0.16, -0.14, -0.7], [0.1, 0.22, 1.3]]) m.kotak(0.3, 0.008, 0.02, '#7a4e2c', [x, 0.099, z, 0, a, 0]);
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) m.di([a * 0.25 + (m.r() - 0.5) * 0.04, 0.09, b * 0.25 + (m.r() - 0.5) * 0.04], () => B.padi(m, air ? tua[j][i] : -1));
  });
}

/* Semua yang tidak bergerak di permukaan planet. */
export function buatPlanet({ siram = () => 1 } = {}) {
  const m = new Model(11), H = HALAMAN, di = (h, x, z, fn, o) => m.pada(letak(H[h], x, z, { tinggi: -0.02, ...o }), fn), r = acak(77); tanah(m); sawah(m, siram);
  // Jalan setapak yang menghubungkan semua halaman, dan kali dari gunung ke kolam.
  const TANAH = ['#dcb478', '#d3a86a', '#e3bf86'], t = (h, x, z) => titik(H[h], x, z).normalize();
  pita(m, [t('rumah', 0.2, 1.2), t('rumah', 1.6, 1.7), t('sawah', -2.35, 0.3), t('sawah', -2.3, 2.3), t('sawah', 0, 2.55), t('sawah', 2.3, 2.4), t('warung', -0.6, 1.2), t('warung', 0.9, 1.3), t('ronda', -0.4, 1.4), t('ronda', 1.2, 1.5), t('ronda', 3.4, 1.1)], 0.44, TANAH, 0.055);
  pita(m, [t('sawah', -2.3, 2.3), t('kandang', 1.0, 0.9), t('kandang', 0.3, 1.4), t('kolam', -2.2, 0.4)], 0.38, TANAH, 0.05); pita(m, [t('sawah', 2.3, 2.4), t('kebun', 1.75, -0.4), t('kebun', 1.6, 1.4), t('kebun', 0.4, 2.3)], 0.38, TANAH, 0.05);
  // Rumah warisan dan halamannya.
  di('rumah', 0, 0, () => B.joglo(m), { putar: 0.45, skala: 1.02 }); di('rumah', 1.75, 0.35, () => B.sumur(m), { putar: 0.3, skala: 0.86 }); di('rumah', -1.8, 0.4, () => B.pisang(m), { skala: 1.1 }); di('rumah', -1.5, 1.4, () => B.pisang(m), { putar: 2, skala: 0.9 }); di('rumah', 0.4, -1.9, () => B.kelapa(m, 2.7, -1)); di('rumah', 2.3, -1.2, () => B.mangga(m), { skala: 0.95 });
  // Gunung kecil di punggung planet.
  di('gunung', 0, 0, () => B.gunung(m)); for (const [x, z, s] of [[-2.4, 1.1, 0.9], [2.5, 0.9, 1], [1.5, 2.3, 0.8], [-1.3, 2.4, 0.7]]) di('gunung', x, z, () => B.mangga(m), { skala: s, putar: x });
  // Warung dan jemuran, di garis senja.
  di('warung', 0, 0, () => B.warung(m), { putar: -0.25 }); di('sawah', 1.85, -3.15, () => B.jemuran(m), { putar: -0.12 }); di('warung', 1.6, -0.5, () => B.kelapa(m, 2.3, 1)); di('warung', 1.3, 0.55, () => B.semak(m, '#5fb848', '#ffd23e'));
  // Kebun cabai dan singkong.
  for (let j = 0; j < 3; j++) { m.pada(letak(H.kebun, -0.35, -0.6 + j * 0.62), () => m.kotak(2.5, 0.16, 0.4, (q, a, k) => (k() > 0.5 ? '#8f5a36' : '#9c6640'), [0, 0.06, 0], { atas: 0.86, per: 1 })); for (let i = 0; i < 5; i++) di('kebun', -1.35 + i * 0.5, -0.6 + j * 0.62, () => (j ? B.cabai(m) : B.singkong(m)), { tinggi: 0.12, putar: i + j, skala: 1.05 }); }
  for (let i = 0; i < 7; i++) di('kebun', -1.72 + i * 0.46, 1.28, () => { m.kotak(0.07, 0.42, 0.05, T.W.bambu, [0, 0.2, 0]); m.kotak(0.48, 0.05, 0.03, '#c99a48', [0.2, 0.28, 0.02]); });
  // Kolam.
  m.pada(letak(H.kolam, 0, 0), () => { const n = 14, P = (i, k) => { const a = (i / n) * Math.PI * 2, f = 1 + 0.12 * sin(a * 3 + 1); return V(cos(a) * 1.35 * f * k, 0, sin(a) * 0.98 * f * k); }; for (let i = 0; i < n; i++) { for (const [a, b, w] of [[0, 0.5, '#3f9fc8'], [0.5, 0.93, '#58b6d6']]) { const q = [P(i, a), P(i, b), P(i + 1, b), P(i + 1, a)].map((v) => [v.x, 0.09 - (v.x * v.x + v.z * v.z) * 0.074, v.z]); luar(m, a ? q : q.slice(0, 3), w, 0.07, true); } const s = P(i + 0.5, 1); m.batu(0.17, ['#b9b3a8', '#a39c92', '#cbc5ba'][i % 3], [s.x, 0.02 - (s.x * s.x + s.z * s.z) * 0.074, s.z, i, i * 2, 0], { rinci: 0 }); } });
  for (const [x, z] of [[0.55, -0.3], [-0.62, 0.32]]) di('kolam', x, z, () => { for (let i = 0; i < 3; i++) m.di([i * 0.17, 0.07, (i % 2) * 0.16], () => { m.tabung(0.11, 0.11, 0.012, 7, '#4fae5a', [0, 0, 0], { lebar: 5.4 }); }); m.batu(0.06, '#ff9fc0', [0.02, 0.11, 0.02], { rinci: 0 }); });
  // Kandang ayam dan ternak.
  di('kandang', -0.4, -0.2, () => B.kandang(m), { putar: 0.3, skala: 1.05 }); di('kandang', -1.3, 0.75, () => B.pisang(m), { skala: 0.85 }); di('kandang', -1.5, -0.9, () => B.semak(m)); for (const [x, z, a, s, w] of [[0.4, 0.42, 0.6, 0.62], [0.85, 0.1, -0.8, 0.56, '#c9713a'], [0.3, 0.86, 1.4, 0.3, '#ffd95a'], [0.52, 0.94, 1.1, 0.28, '#ffd95a'], [0.72, 0.8, 0.8, 0.29, '#ffd95a']]) di('kandang', x, z, () => T.ayam(m, w), { putar: a, skala: s });
  // Pos ronda dan rumah tetangga di sisi malam.
  di('ronda', 0, 0, () => B.posRonda(m), { putar: -0.1 }); di('ronda', 1.75, -0.6, () => B.bambu(m), { skala: 0.95 }); di('ronda', -1.75, -0.9, () => B.pisang(m)); di('ronda', 1.7, 1.0, () => B.semak(m, '#4fa84a', null)); di('ronda', -1.45, -0.1, () => B.semak(m, '#5fb848', '#fff6e4'), { skala: 0.8 });
  di('ronda', 2.5, -2.5, () => B.rumah(m, '#8fd0a4'), { putar: -0.3 }); di('ronda', -2.6, 1.7, () => B.rumah(m, '#f7c67a', '#b84c30'), { putar: 0.25 }); di('ronda', 0.2, 5.6, () => B.rumah(m, '#f2a0a0'), { putar: 0.1 }); di('ronda', 2.4, 3.4, () => B.mangga(m), { skala: 0.8 }); di('ronda', -2.7, -2.6, () => B.bambu(m, 8), { skala: 0.9 }); di('ronda', 0.1, -3.0, () => B.mangga(m)); di('ronda', 1.0, -4.6, () => B.kelapa(m, 2.4, 1));
  // Orang-orangan sawah dan pohon tepi.
  di('sawah', 2.4, 0.4, () => B.orangSawah(m), { skala: 0.95 }); di('sawah', -2.6, 1.5, () => B.semak(m, '#6cc04a', '#ffd23e'));
  // Tanah gersang: pohon mati, batu, dan retakan.
  di('gersang', -2.2, -2.6, () => B.pohonMati(m), { skala: 1.1 }); di('gersang', 1.9, -2.3, () => B.pohonMati(m), { putar: 1.2, skala: 0.85 }); for (const [x, z, s] of [[-1.0, -3.0, 0.34], [-0.6, -2.9, 0.2], [0.8, -3.0, 0.26], [2.7, -2.9, 0.3], [-3.2, -1.8, 0.4], [0.2, -2.0, 0.2]]) di('gersang', x, z, () => m.batu(s, '#a98a72', [0, s * 0.4, 0, x, z, 0, [1.2, 0.8, 1]], { rinci: 0 }));
  for (const [x, z] of [[-1.6, -2.1], [0.4, -2.6], [1.2, -1.9], [-0.3, -3.4], [2.3, -1.8], [-2.8, -2.7]]) { let a = r() * 6, p = [x, z]; for (let i = 0; i < 4; i++) { const q = [p[0] + cos(a) * 0.32, p[1] + sin(a) * 0.32]; pita(m, [t('gersang', ...p), t('gersang', ...q)], 0.05, '#8a5630', 0.045, 0.2); p = q; a += (r() - 0.5) * 2; } }
  // Rumput, bunga, dan batu kecil di sela-selanya.
  const jauh = (n) => n.angleTo(H.sawah) * R > 2.75 && n.angleTo(H.kolam) * R > 1.6 && n.angleTo(H.kebun) * R > 1.75 && n.angleTo(H.rumah) * R > 1.5 && n.angleTo(H.warung) * R > 1.1 && n.angleTo(H.ronda) * R > 1.05 && n.angleTo(H.gersang) / D > 50, bunga = ['#ffffff', '#ffd23e', '#ff8ab0', '#ff7a5a'];
  for (let i = 0; i < 620; i++) { const y = r() * 2 - 1, a = r() * Math.PI * 2, s = Math.sqrt(1 - y * y), n = V(cos(a) * s, y, sin(a) * s); if (!jauh(n)) continue; m.pada(letak(n, 0, 0, { putar: r() * 6 }), () => { if (i % 5 === 0) { m.kotak(0.02, 0.13, 0.02, '#5aa53e', [0, 0.06, 0]); m.batu(0.055, bunga[i % 4], [0, 0.15, 0], { rinci: 0 }); } else if (i % 23 === 0) m.batu(0.12, '#b4aca0', [0, 0.04, 0], { rinci: 0 }); else for (const [x, b] of [[-0.05, -0.08], [0, 0.02], [0.05, 0.09]]) m.bidang([[x - 0.025, 0, 0], [x + 0.025, 0, 0], [x + b, 0.15, 0.02]], i % 2 ? '#5aa53e' : '#97dc62'); }); }
  return m.jadi();
}
