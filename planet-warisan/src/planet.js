// Permukaan planet yang tidak bergerak: tanah, jalan, bangunan, pohon, air, dan rumput. Letaknya dari peta.js, jadi yang terlihat sama dengan yang ditabrak.
import * as THREE from 'three'; import { Model, V, acak } from './bentuk.js'; import * as B from './benda.js'; import * as T from './tokoh.js'; import { R, jarak, letak, satukan } from './ruang.js'; import { AIR, BATU, BENDA, DERMAGA, HALAMAN as H, LETAK_PETAK, PETAK } from './peta.js'; import { BAHAN_MUSIM, JENIS as J, tanda, terbuka } from './musim/bahan.js';
const ATAS = V(0, 1, 0), { sin, cos, PI, floor } = Math, datar = (n) => new THREE.Quaternion().setFromUnitVectors(ATAS, n);
/** Matriks untuk menaruh benda di sekitar satu titik: x ke kanan, z mendekati kamera. Hitungannya sama dengan letak() di ruang.js. */
export function taruh(tengah, x = 0, z = 0, { putar = 0, tinggi = 0, skala = 1 } = {}) {
  const n = V(x, R, z).normalize(), q = datar(V(...tengah)).multiply(datar(n)), p = ATAS.clone().applyQuaternion(q).multiplyScalar(R + tinggi);
  return new THREE.Matrix4().compose(p, q.multiply(new THREE.Quaternion().setFromAxisAngle(ATAS, putar)), V(skala, skala, skala));
}
const RUMPUT = ['#7cc64e', '#70ba48', '#88d158', '#67ae42'], PASIR = ['#ecd59a', '#e2c888', '#f2dfab'], JALAN = ['#dcb478', '#d3a86a', '#e3bf86'];
/** Naik turunnya tanah di arah n, sebuah Vector3. */
export const goyang = (n) => 0.02 * (sin(n.x * 9 + 1) + sin(n.y * 8 + n.z * 5) + cos(n.z * 10 - n.x * 4));

// Bidang yang selalu menghadap keluar. Kalau terbalik, bayangannya jatuh ke dirinya sendiri dan warnanya jadi gelap.
function luar(m, q, warna, beda, lokal) { const [a, b, c] = q.map((v) => V(...v)), n = b.sub(a).cross(c.sub(a)); m.bidang((lokal ? n.y : n.dot(a)) < 0 ? [...q].reverse() : q, warna, beda); }
function pita(m, titik, lebar, warna, tinggi = 0.05, langkah = 0.3) { // jalan yang mengikuti lengkung planet
  const k = new THREE.CatmullRomCurve3(titik.map((n) => V(...n).multiplyScalar(R))), n = Math.ceil(k.getLength() / langkah), P = [];
  for (let i = 0; i <= n; i++) { const a = k.getPoint(i / n).normalize(), t = k.getTangent(i / n), s = V().crossVectors(t, a).normalize(), l = lebar * (0.92 + m.r() * 0.16); P.push([1, -1].map((j) => a.clone().multiplyScalar(R + tinggi).addScaledVector(s, (j * l) / 2).toArray())); }
  for (let i = 0; i < n; i++) luar(m, [P[i][0], P[i][1], P[i + 1][1], P[i + 1][0]], typeof warna === 'string' ? warna : warna[i % warna.length], 0.06);
}
/* Bola tanahnya. Warnanya ikut musim lewat musim/bahan.js. */
function tanah(m) {
  const g = new THREE.IcosahedronGeometry(R, 42), p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const t = R + goyang(v); p.setXYZ(i, v.x * t, v.y * t, v.z * t); }
  m.tambah(g, (t, n, r) => {
    const a = satukan([t.x, t.y, t.z]), beda = 0.55 * sin(a[0] * 9) + 0.45 * cos(a[1] * 11 + a[2] * 6);
    if (jarak(a, AIR.danau.n) < AIR.danau.r + 0.62 + beda * 0.35 || jarak(a, AIR.kolam.n) < AIR.kolam.r + 0.32) return PASIR[floor(r() * 3)]; return RUMPUT[floor(r() * 4)];
  }, [], { beda: 0.035 });
}
/* Bentuk air di dataran setempat, mengikuti lengkung planet. k: bagian jari-jarinya. */
const tepiAir = (r, i, n, k, tinggi = 0.075) => { const a = (i / n) * PI * 2, f = 0.95 + 0.07 * sin(a * 3 + 1) + 0.04 * cos(a * 5), x = cos(a) * r * f * k, z = sin(a) * r * f * k; return [x, tinggi - (x * x + z * z) / (2 * R), z]; };
export function genangan(m, r, n, warna) { for (let i = 0; i < n; i++) for (const [a, b, w] of [[0, 0.34, warna[0]], [0.34, 0.68, warna[1]], [0.68, 0.97, warna[2]]]) { const q = [tepiAir(r, i, n, a), tepiAir(r, i, n, b), tepiAir(r, i + 1, n, b), tepiAir(r, i + 1, n, a)]; luar(m, a ? q : q.slice(1), w, 0.05, true); } }
const batuTepi = (m, r, n, besar, lewati) => { for (let i = 0; i < n; i++) { const [x, y, z] = tepiAir(r, i + 0.5, n, 1, 0), b = besar * (0.8 + m.r() * 0.5); if (!lewati?.(x, z)) m.batu(b, ['#b9b3a8', '#a39c92', '#cbc5ba'][i % 3], [x, y + 0.03, z, i, i * 2, 0], { rinci: 0 }); } };
const teratai = (m) => { for (let i = 0; i < 3; i++) m.di([i * 0.17, 0.09, (i % 2) * 0.16], () => { m.tabung(0.11, 0.11, 0.012, 7, '#4fae5a', [0, 0, 0], { lebar: 5.4 }); }); m.batu(0.06, '#ff9fc0', [0.02, 0.13, 0.02], { rinci: 0 }); };

// Satu petak sawah tanpa padi dan tanpa airnya, karena dua itu berubah selama permainan.
function petak(m) {
  const L = 0.99; m.kotak(L, 0.1, L, '#8a5a36', [0, 0.02, 0]); m.kotak(0.82, 0.02, 0.82, (t, a, r) => (r() > 0.5 ? '#b98552' : '#a87446'), [0, 0.085, 0], { per: 1 });
  for (const s of [-1, 1]) { m.kotak(0.13, 0.17, L, s > 0 ? '#86c850' : '#79bd48', [s * 0.44, 0.07, 0], { atas: 0.8 }); m.kotak(L, 0.17, 0.13, '#80c34c', [0, 0.07, s * 0.44], { atas: 0.92 }); }
  for (const [x, z, a] of [[-0.12, 0.1, 0.5], [0.16, -0.14, -0.7], [0.1, 0.22, 1.3]]) m.kotak(0.3, 0.008, 0.02, '#7a4e2c', [x, 0.099, z, 0, a, 0]);
}
/** Letak petak ke-k sebagai matriks. */
export const letakPetak = (k, tinggi = 0.02) => taruh(H.sawah, ((k % PETAK.n) - 1.5) * PETAK.jarak, (floor(k / PETAK.n) - 1.5) * PETAK.jarak, { tinggi });

/* Lampu yang menyala waktu malam: [halaman, x, z, tinggi, warna, kuat, besar pendarnya, pakai bentuk lampu] */
export const LAMPU = [['ronda', 0.5, 0.42, 1.4, '#ffb060', 9, 2.2, true], ['warung', 0.08, 0.62, 0.95, '#ffb14a', 7, 1.7, true], ['rumah', 0.55, 1.25, 1.15, '#ffb14a', 7, 1.7, true], ['ronda', 2.65, -1.7, 0.42, '#ffb14a', 4, 1.3], ['ronda', 0.45, 6.2, 0.42, '#ffb14a', 4, 1.3], ['bukit', -1.05, 0.3, 0.42, '#ffb14a', 4, 1.3], ['pantai', 1.55, 0.25, 0.42, '#ffb14a', 4, 1.3]];

const TUMBUH = { pisang: J.hijau, kelapa: J.hijau, mangga: J.pohon, semak: J.hijau, bambu: J.hijau, gunung: J.hijau, flamboyan: J.flamboyan };
/** Mengembalikan grup berisi seluruh permukaan planet. Kembang kecilnya terpisah di .kembang, karena bisa masuk ke tanah dan tidak perlu bayangan. */
export function buatPlanet() {
  const m = new Model(11), mk = new Model(12), jenis = [], tutup = [], r = acak(77), t = (h, x, z) => letak(H[h], x, z);
  // catat: jenis mukanya. berdiri: benda tegak yang atapnya menahan salju, M letaknya.
  const catat = (j, fn) => { const dari = m.p.length; fn(); if (j) jenis.push([dari, m.p.length, j]); }, berdiri = (j, M, fn) => { const dari = m.p.length; catat(j, () => m.pada(M, fn)); const I = M.clone().invert(), q = V(), b = terbuka(dari, m.p.length, (i) => q.set(m.p[i], m.p[i + 1], m.p[i + 2]).applyMatrix4(I).toArray()); b.forEach((x, i) => { if (!x) tutup.push(dari / 9 + i); }); }, di = (h, x, z, fn, o, j = 0) => berdiri(j, taruh(H[h], x, z, { tinggi: -0.02, ...o }), fn);
  catat(J.hijau, () => { tanah(m); LETAK_PETAK.forEach((_, k) => m.pada(letakPetak(k), () => petak(m))); });
  // Jalan setapak yang menghubungkan semua halaman, termasuk ke danau di balik gunung.
  catat(J.jalan, () => { pita(m, [t('rumah', 0.62, 1.25), t('rumah', 1.5, 1.75), t('sawah', -2.35, 0.3), t('sawah', -2.3, 2.3), t('sawah', 0, 2.55), t('sawah', 2.3, 2.4), t('warung', -0.6, 1.2), t('warung', 0.9, 1.3), t('ronda', -0.4, 1.4), t('ronda', 1.2, 1.5), t('ronda', 3.6, 1.1), t('pantai', -1.9, 1.7), t('pantai', 0.2, 1.75), t('danau', -2.9, -1.6)], 0.44, JALAN, 0.055);
  pita(m, [t('sawah', -2.3, 2.3), t('kandang', 1.0, 0.9), t('kandang', 0.3, 1.4), t('kolam', -1.9, 0.2)], 0.38, JALAN, 0.05); pita(m, [t('sawah', 2.3, 2.4), t('kebun', 1.75, -0.4), t('kebun', 1.6, 1.4), t('kebun', 0.4, 2.3)], 0.38, JALAN, 0.05);
  pita(m, [t('rumah', 0.62, 1.25), t('rumah', -0.6, 2.1), t('bukit', 1.6, -0.9), t('bukit', 0.2, 1.4), t('danau', 2.9, -1.3)], 0.38, JALAN, 0.05); pita(m, [t('danau', 2.9, -1.3), t('danau', 2.95, 0.6), t('danau', 1.85, 2.5), t('danau', 0.75, 3.15), t('danau', 0.1, 2.75)], 0.38, JALAN, 0.05); pita(m, [t('danau', -2.9, -1.6), t('danau', -2.95, 0.9), t('danau', -2.5, 2.6), t('danau', -1.3, 3.36), t('danau', 0.1, 3.05)], 0.38, JALAN, 0.05); });
  // Semua bangunan dan pohon di peta. Warungnya dipasang di adegan.js, karena berubah waktu dibenahi.
  for (const [jenis, h, x, z, o] of BENDA) if (jenis !== 'warung') di(h, x, z, () => B[jenis](m, ...(o.isi || [])), o, TUMBUH[jenis]);
  // Kebun cabai dan singkong, berikut pagar bambunya. Di prototipe ini baru jadi pemandangan.
  for (let j = 0; j < 3; j++) { m.pada(taruh(H.kebun, -0.35, -0.6 + j * 0.62), () => m.kotak(2.5, 0.16, 0.4, (q, a, k) => (k() > 0.5 ? '#8f5a36' : '#9c6640'), [0, 0.04, 0], { atas: 0.86, per: 1 })); for (let i = 0; i < 5; i++) di('kebun', -1.35 + i * 0.5, -0.6 + j * 0.62, () => (j ? B.cabai(m) : B.singkong(m)), { tinggi: 0.1, putar: i + j, skala: 1.05 }, J.hijau); }
  for (let i = 0; i < 7; i++) di('kebun', -1.72 + i * 0.46, 1.28, () => { m.kotak(0.07, 0.42, 0.05, T.W.bambu, [0, 0.2, 0]); if (i < 6) m.kotak(0.48, 0.05, 0.03, '#c99a48', [0.2, 0.28, 0.02]); });
  // Danau penuh, dan dasar kolam yang berlumpur. Air kolamnya terpisah karena bisa surut.
  m.pada(taruh(AIR.danau.n), () => { const dari = m.p.length / 9; genangan(m, AIR.danau.r, 22, ['#2f86b8', '#3f9fc8', '#5dbcd8']); for (let i = dari; i < m.p.length / 9; i++) tutup.push(i); /* airnya tidak ikut memutih */ batuTepi(m, AIR.danau.r, 24, 0.19, (x, z) => z > 0 && Math.abs(x - DERMAGA.x) < 0.62); m.di([0.7, 0, -0.6], () => teratai(m)); m.di([-0.95, -0.06, 0.5], () => teratai(m)); });
  // Dermaga tempat mancing. Papannya dipasang satu-satu supaya mengikuti lengkung planet.
  { const D = DERMAGA, n = 11, l = (D.ke - D.dari + 0.12) / n; for (let i = 0; i < n; i++) m.pada(taruh(AIR.danau.n, D.x, D.dari - 0.12 + (i + 0.5) * l, { tinggi: D.tinggi - 0.04 }), () => m.kotak(0.86 + (i % 3) * 0.03, 0.06, l * 0.88, ['#c58a54', '#b97e4a', '#d09860'][i % 3], [(i % 2) * 0.02, 0, 0])); for (const s of [-1, 1]) for (const [z, t] of [[D.dari - 0.05, 0.42], [1.75, 0.28]]) m.pada(taruh(AIR.danau.n, D.x + s * 0.45, z), () => { m.ruas([0, -0.15, 0], [0, t, 0], 0.055, 0.05, '#96643c', 7); m.tabung(0.05, 0.05, 0.02, 7, '#e0b07a', [0, t, 0]); }); m.pada(taruh(AIR.danau.n, D.x + 0.45, D.dari - 0.05, { tinggi: 0.42, skala: 0.55 }), () => B.lampuMinyak(m)); m.pada(taruh(AIR.danau.n, D.x - 0.3, D.dari + 0.28, { tinggi: D.tinggi }), () => { m.tabung(0.09, 0.07, 0.13, 9, '#3fb98a', [0, 0.06, 0]); m.tabung(0.08, 0.08, 0.01, 9, '#5fc4e2', [0, 0.115, 0]); }); m.pada(taruh(AIR.danau.n, D.x + 0.36, D.dari + 0.5, { tinggi: D.tinggi }), () => { m.ruas([0, 0, 0.1], [0.16, 0.75, -0.75], 0.018, 0.008, '#e0b95a', 5); m.ruas([0.16, 0.75, -0.75], [0.17, -0.1, -0.95], 0.004, 0.004, '#ffffff', 3); }); }
  m.pada(taruh(AIR.kolam.n), () => { m.di([0, -0.035, 0], () => genangan(m, AIR.kolam.r, 14, ['#6e5138', '#7d5d40', '#8d6b4a'])); batuTepi(m, AIR.kolam.r, 15, 0.16); });
  // Batu besar di padang, di bawah dua flamboyan.
  for (const [x, z, s] of BATU) di('padang', x, z, () => m.batu(s, '#a98a72', [0, s * 0.4, 0, x, z, 0, [1.2, 0.8, 1]], { rinci: 0 }));
  // Rumput, bunga, dan batu kecil di sela-selanya.
  const larang = [[H.sawah, 2.75], [AIR.kolam.n, AIR.kolam.r + 0.35], [AIR.danau.n, AIR.danau.r + 0.6], [H.kebun, 1.75], [H.rumah, 1.4], [H.warung, 1.1], [H.ronda, 1.05], [H.gunung, 2.4]], jauh = (n) => larang.every(([p, d]) => jarak(n, p) > d), kelopak = ['#ffffff', '#ffd23e', '#ff8ab0', '#ff7a5a'];
  const mekar = (n, i, putar, j) => mk.pada(taruh(n, 0, 0, { putar }), () => { const dari = mk.p.length, w = kelopak[floor(i / 5) % 4], a = j === J.mekar; mk.kotak(0.02, 0.13, 0.02, '#5aa53e', [0, 0.06, 0]); if (a) { for (let k = 0; k < 4; k++) mk.kotak(0.075, 0.02, 0.075, w, [cos(k * 1.571) * 0.05, 0.14, sin(k * 1.571) * 0.05, 0, 0.3, 0]); mk.kotak(0.05, 0.04, 0.05, w === '#ffd23e' ? '#ff8a3e' : '#ffd23e', [0, 0.15, 0]); } else mk.batu(0.055, w, [0, 0.15, 0], { rinci: 0 }); jenisMk.push([dari, mk.p.length, j]); }), jenisMk = [];
  const semai = (n, i, putar) => { if (i % 5 === 0) mekar(n, i, putar, J.bunga); else m.pada(taruh(n, 0, 0, { putar }), () => { if (i % 23 === 0) m.batu(0.12, '#b4aca0', [0, 0.04, 0], { rinci: 0 }); else catat(J.hijau, () => { for (const [x, b] of [[-0.05, -0.08], [0, 0.02], [0.05, 0.09]]) m.bidang([[x - 0.025, 0, 0], [x + 0.025, 0, 0], [x + b, 0.15, 0.02]], i % 2 ? '#5aa53e' : '#97dc62'); }); }); };
  // Yang berumpun hanya tumbuh di musim kembang.
  for (let i = 0; i < 2100; i++) { const y = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - y * y), n = [cos(a) * s, y, sin(a) * s]; if (jauh(n)) semai(n, i, r() * 6); } { const q = acak(31); for (let i = 0; i < 95; i++) { const y = q() * 2 - 1, a = q() * PI * 2, s = Math.sqrt(1 - y * y), n = [cos(a) * s, y, sin(a) * s], k = 3 + floor(q() * 5); for (let j = 0; j < k; j++) { const b = letak(n, (q() - 0.5) * 1.5, (q() - 0.5) * 1.5); if (jauh(b)) mekar(b, (i % 4) * 5, q() * 6, J.mekar); } } }
  const grup = potong(m, 18, beriTanda(m, jenis, tutup)); grup.kembang = potong(mk, 12, beriTanda(mk, jenisMk, [])); for (const o of grup.kembang.children) o.castShadow = false; grup.add(grup.kembang); return grup;
}
/* Tanda musim tiap muka, lihat musim/bahan.js. Arah atasnya dihitung dari pusat planet. */
function beriTanda(m, daftar, tutup) { const n = m.p.length / 9, j = new Uint8Array(n), buka = new Uint8Array(n).fill(1), k = new Uint8Array(n * 4); for (const [a, b, x] of daftar) j.fill(x, a / 9, b / 9); for (const i of tutup) buka[i] = 0; for (let i = 0; i < n; i++) { const o = i * 9, x = m.p[o] + m.p[o + 3] + m.p[o + 6], y = m.p[o + 1] + m.p[o + 4] + m.p[o + 7], z = m.p[o + 2] + m.p[o + 5] + m.p[o + 8], l = Math.hypot(x, y, z); k.set(tanda(m.p, m.c, o, j[i], (x * m.n[o] + y * m.n[o + 1] + z * m.n[o + 2]) / l, buka[i]), i * 4); } return k; }
/* Satu Model besar dibagi menurut letaknya, supaya sisi planet yang tidak kelihatan tidak ikut digambar. */
function potong(m, banyak, ikut) {
  const pusat = Array.from({ length: banyak }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / banyak, a = i * 2.399963, r = Math.sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; }), S = pusat.map(() => Object.assign(new Model(), { k: [] })), grup = new THREE.Group();
  for (let i = 0; i < m.p.length; i += 9) { let b = 0, k = -9; const x = m.p[i] + m.p[i + 3] + m.p[i + 6], y = m.p[i + 1] + m.p[i + 4] + m.p[i + 7], z = m.p[i + 2] + m.p[i + 5] + m.p[i + 8]; pusat.forEach((c, j) => { const t = c[0] * x + c[1] * y + c[2] * z; if (t > k) { k = t; b = j; } }); for (let j = i; j < i + 9; j++) { S[b].p.push(m.p[j]); S[b].n.push(m.n[j]); S[b].c.push(m.c[j]); } const q = (i / 9) * 4; for (let j = 0; j < 3; j++) S[b].k.push(ikut[q], ikut[q + 1], ikut[q + 2], ikut[q + 3]); }
  for (const x of S) if (x.p.length) { const o = x.jadi(BAHAN_MUSIM); o.geometry.setAttribute('musim', new THREE.BufferAttribute(new Uint8Array(x.k), 4, true)); o.geometry.computeBoundingSphere(); o.matrixAutoUpdate = false; grup.add(o); } return grup;
}
