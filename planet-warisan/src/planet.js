// Permukaan planet yang tidak bergerak: tanah, jalan, bangunan, air, dan rumput. Letaknya dari peta.js, jadi yang terlihat sama dengan yang ditabrak.
import * as THREE from 'three'; import { Model, V, acak } from './bentuk.js'; import * as B from './benda.js'; import * as T from './tokoh.js'; import * as Kebun from './kebun/isi.js'; import { R, jarak, letak, satukan } from './ruang.js'; import { AIR, BENDA, DERMAGA, HALAMAN as H, JALUR } from './peta.js'; import { kena, rangka } from './petak.js'; import { BAHAN_MUSIM, JENIS as J, tanda, terbuka } from './musim/bahan.js';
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

/** Matriks petak lahan p, dengan x ke kanannya dan z ke bawahnya. Isi petaknya digambar di kebun/gambar.js, karena petaknya bisa dibuat dan diratakan kapan saja. */
export function letakPetak(p, tinggi = 0) { const { kanan, bawah } = rangka(p), n = p.n, r = R + tinggi; return new THREE.Matrix4().set(kanan[0], n[0], bawah[0], n[0] * r, kanan[1], n[1], bawah[1], n[1] * r, kanan[2], n[2], bawah[2], n[2] * r, 0, 0, 0, 1); }

/* Lampu yang menyala waktu malam: [halaman, x, z, tinggi, warna, kuat, besar pendarnya, pakai bentuk lampu] */
export const LAMPU = [['ronda', 0.5, 0.42, 1.4, '#ffb060', 9, 2.2, true], ['warung', 0.08, 0.62, 0.95, '#ffb14a', 7, 1.7, true], ['rumah', 0.55, 1.25, 1.15, '#ffb14a', 7, 1.7, true], ['ronda', 2.65, -1.7, 0.42, '#ffb14a', 4, 1.3], ['ronda', 0.45, 6.2, 0.42, '#ffb14a', 4, 1.3], ['bukit', -1.05, 0.3, 0.42, '#ffb14a', 4, 1.3], ['pantai', 1.55, 0.25, 0.42, '#ffb14a', 4, 1.3]];

const BENTUK = { rakBibit: Kebun.rakBibit, petiKirim: (m) => m.di([0, 0, 0, 0, 0, 0, 0.56], () => Kebun.peti(m)) }, TUMBUH = { semak: J.hijau, gunung: J.hijau };
/** Mengembalikan grup berisi seluruh permukaan planet. Kembang kecilnya terpisah di .kembang, karena bisa masuk ke tanah dan tidak perlu bayangan. */
export function buatPlanet() {
  const m = new Model(11), mk = new Model(12), jenis = [], tutup = [], r = acak(77);
  // catat: jenis mukanya. berdiri: benda tegak yang atapnya menahan salju, M letaknya.
  const catat = (j, fn) => { const dari = m.p.length; fn(); if (j) jenis.push([dari, m.p.length, j]); }, berdiri = (j, M, fn) => { const dari = m.p.length; catat(j, () => m.pada(M, fn)); const I = M.clone().invert(), q = V(), b = terbuka(dari, m.p.length, (i) => q.set(m.p[i], m.p[i + 1], m.p[i + 2]).applyMatrix4(I).toArray()); b.forEach((x, i) => { if (!x) tutup.push(dari / 9 + i); }); }, di = (h, x, z, fn, o, j = 0) => berdiri(j, taruh(H[h], x, z, { tinggi: -0.02, ...o }), fn);
  catat(J.hijau, () => tanah(m));
  // Jalan setapak yang menghubungkan semua halaman, termasuk ke danau di balik gunung.
  catat(J.jalan, () => { for (const { titik, lebar, tinggi } of JALUR) pita(m, titik, lebar, JALAN, tinggi); });
  // Semua bangunan di peta. Pohon dan batunya digambar alam/gambar.js, karena bisa ditebang dan dipecah. Warungnya dipasang di adegan.js, karena berubah waktu dibenahi.
  for (const [jenis, h, x, z, o] of BENDA) if (jenis !== 'warung') di(h, x, z, () => (BENTUK[jenis] || B[jenis])(m, ...(o.isi || [])), o, TUMBUH[jenis]);
  // Danau penuh, dan dasar kolam yang berlumpur. Air kolamnya terpisah karena bisa surut.
  m.pada(taruh(AIR.danau.n), () => { const dari = m.p.length / 9; genangan(m, AIR.danau.r, 22, ['#2f86b8', '#3f9fc8', '#5dbcd8']); for (let i = dari; i < m.p.length / 9; i++) tutup.push(i); /* airnya tidak ikut memutih */ batuTepi(m, AIR.danau.r, 24, 0.19, (x, z) => z > 0 && Math.abs(x - DERMAGA.x) < 0.62); m.di([0.7, 0, -0.6], () => teratai(m)); m.di([-0.95, -0.06, 0.5], () => teratai(m)); });
  // Dermaga tempat mancing. Papannya dipasang satu-satu supaya mengikuti lengkung planet.
  { const D = DERMAGA, n = 11, l = (D.ke - D.dari + 0.12) / n; for (let i = 0; i < n; i++) m.pada(taruh(AIR.danau.n, D.x, D.dari - 0.12 + (i + 0.5) * l, { tinggi: D.tinggi - 0.04 }), () => m.kotak(0.86 + (i % 3) * 0.03, 0.06, l * 0.88, ['#c58a54', '#b97e4a', '#d09860'][i % 3], [(i % 2) * 0.02, 0, 0])); for (const s of [-1, 1]) for (const [z, t] of [[D.dari - 0.05, 0.42], [1.75, 0.28]]) m.pada(taruh(AIR.danau.n, D.x + s * 0.45, z), () => { m.ruas([0, -0.15, 0], [0, t, 0], 0.055, 0.05, '#96643c', 7); m.tabung(0.05, 0.05, 0.02, 7, '#e0b07a', [0, t, 0]); }); m.pada(taruh(AIR.danau.n, D.x + 0.45, D.dari - 0.05, { tinggi: 0.42, skala: 0.55 }), () => B.lampuMinyak(m)); m.pada(taruh(AIR.danau.n, D.x - 0.3, D.dari + 0.28, { tinggi: D.tinggi }), () => { m.tabung(0.09, 0.07, 0.13, 9, '#3fb98a', [0, 0.06, 0]); m.tabung(0.08, 0.08, 0.01, 9, '#5fc4e2', [0, 0.115, 0]); }); m.pada(taruh(AIR.danau.n, D.x + 0.36, D.dari + 0.5, { tinggi: D.tinggi }), () => { m.ruas([0, 0, 0.1], [0.16, 0.75, -0.75], 0.018, 0.008, '#e0b95a', 5); m.ruas([0.16, 0.75, -0.75], [0.17, -0.1, -0.95], 0.004, 0.004, '#ffffff', 3); }); }
  m.pada(taruh(AIR.kolam.n), () => { m.di([0, -0.035, 0], () => genangan(m, AIR.kolam.r, 14, ['#6e5138', '#7d5d40', '#8d6b4a'])); batuTepi(m, AIR.kolam.r, 15, 0.16); });
  // Rumput, bunga, dan batu kecil di sela-selanya.
  const larang = [[AIR.kolam.n, AIR.kolam.r + 0.35], [AIR.danau.n, AIR.danau.r + 0.6], [H.rumah, 1.4], [H.warung, 1.1], [H.ronda, 1.05], [H.gunung, 2.4]], jauh = (n) => larang.every(([p, d]) => jarak(n, p) > d), kelopak = ['#ffffff', '#ffd23e', '#ff8ab0', '#ff7a5a'];
  const mr = new Model(13), jenisMr = [], rumpunR = [], rumpunK = [], tumbuh = (M, L, n, fn) => { const dari = M.p.length; fn(); L.push({ n, dari, ke: M.p.length }); };
  const mekar = (n, i, putar, j) => tumbuh(mk, rumpunK, n, () => mk.pada(taruh(n, 0, 0, { putar }), () => { const dari = mk.p.length, w = kelopak[floor(i / 5) % 4], a = j === J.mekar; mk.kotak(0.02, 0.13, 0.02, '#5aa53e', [0, 0.06, 0]); if (a) { for (let k = 0; k < 4; k++) mk.kotak(0.075, 0.02, 0.075, w, [cos(k * 1.571) * 0.05, 0.14, sin(k * 1.571) * 0.05, 0, 0.3, 0]); mk.kotak(0.05, 0.04, 0.05, w === '#ffd23e' ? '#ff8a3e' : '#ffd23e', [0, 0.15, 0]); } else mk.batu(0.055, w, [0, 0.15, 0], { rinci: 0 }); jenisMk.push([dari, mk.p.length, j]); })), jenisMk = [];
  const semai = (n, i, putar) => { if (i % 5 === 0) mekar(n, i, putar, J.bunga); else tumbuh(mr, rumpunR, n, () => mr.pada(taruh(n, 0, 0, { putar }), () => { const dari = mr.p.length; if (i % 23 === 0) mr.batu(0.12, '#b4aca0', [0, 0.04, 0], { rinci: 0 }); else { for (const [x, b] of [[-0.05, -0.08], [0, 0.02], [0.05, 0.09]]) mr.bidang([[x - 0.025, 0, 0], [x + 0.025, 0, 0], [x + b, 0.15, 0.02]], i % 2 ? '#5aa53e' : '#97dc62'); jenisMr.push([dari, mr.p.length, J.hijau]); } })); };
  // Yang berumpun hanya tumbuh di musim kembang.
  for (let i = 0; i < 2100; i++) { const y = r() * 2 - 1, a = r() * PI * 2, s = Math.sqrt(1 - y * y), n = [cos(a) * s, y, sin(a) * s]; if (jauh(n)) semai(n, i, r() * 6); } { const q = acak(31); for (let i = 0; i < 95; i++) { const y = q() * 2 - 1, a = q() * PI * 2, s = Math.sqrt(1 - y * y), n = [cos(a) * s, y, sin(a) * s], k = 3 + floor(q() * 5); for (let j = 0; j < k; j++) { const b = letak(n, (q() - 0.5) * 1.5, (q() - 0.5) * 1.5); if (jauh(b)) mekar(b, (i % 4) * 5, q() * 6, J.mekar); } } }
  const grup = potong(m, 18, beriTanda(m, jenis, tutup)); grup.kembang = potong(mk, 12, beriTanda(mk, jenisMk, []), rumpunK); const rumput = potong(mr, 12, beriTanda(mr, jenisMr, []), rumpunR); for (const o of grup.kembang.children) o.castShadow = false; grup.add(rumput, grup.kembang);
  /** Rumput dan kembang kecil di bawah petak-petak ini dilipat, dan yang lain berdiri lagi. */
  const semai2 = [...rumpunR, ...rumpunK]; grup.tutupi = (petak) => { const ubah = new Set(); for (const q of semai2) { const tutup = petak.some((p) => kena(p, q.n, 0.07)); if (tutup === !!q.asli) continue; const a = q.o.geometry.attributes.position, i = q.di * 3, j = i + q.ke - q.dari; if (tutup) { q.asli = a.array.slice(i, j); for (let k = i; k < j; k += 3) { a.array[k] = q.n[0] * R * 0.98; a.array[k + 1] = q.n[1] * R * 0.98; a.array[k + 2] = q.n[2] * R * 0.98; } } else { a.array.set(q.asli, i); q.asli = null; } ubah.add(a); } for (const a of ubah) a.needsUpdate = true; }; return grup;
}
/* Tanda musim tiap muka, lihat musim/bahan.js. Arah atasnya dihitung dari pusat planet. */
function beriTanda(m, daftar, tutup) { const n = m.p.length / 9, j = new Uint8Array(n), buka = new Uint8Array(n).fill(1), k = new Uint8Array(n * 4); for (const [a, b, x] of daftar) j.fill(x, a / 9, b / 9); for (const i of tutup) buka[i] = 0; for (let i = 0; i < n; i++) { const o = i * 9, x = m.p[o] + m.p[o + 3] + m.p[o + 6], y = m.p[o + 1] + m.p[o + 4] + m.p[o + 7], z = m.p[o + 2] + m.p[o + 5] + m.p[o + 8], l = Math.hypot(x, y, z); k.set(tanda(m.p, m.c, o, j[i], (x * m.n[o] + y * m.n[o + 1] + z * m.n[o + 2]) / l, buka[i]), i * 4); } return k; }
/* Satu Model besar dibagi menurut letaknya, supaya sisi planet yang tidak kelihatan tidak ikut digambar. */
function potong(m, banyak, ikut, rumpun = null) { // rumpun: [{ n, dari, ke }], yang selalu masuk ke satu potongan utuh dan dicatat letaknya: o potongannya, di titik keberapa
  const pusat = Array.from({ length: banyak }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / banyak, a = i * 2.399963, r = Math.sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; }), S = pusat.map(() => Object.assign(new Model(), { k: [] })), grup = new THREE.Group(); let q0 = -1;
  for (let i = 0; i < m.p.length; i += 9) { let b = 0, k = -9; const baru = rumpun && (q0 < 0 || i >= rumpun[q0].ke) && rumpun[++q0], [x, y, z] = rumpun ? rumpun[q0].n : [0, 1, 2].map((j) => m.p[i + j] + m.p[i + 3 + j] + m.p[i + 6 + j]); pusat.forEach((c, j) => { const t = c[0] * x + c[1] * y + c[2] * z; if (t > k) { k = t; b = j; } }); if (baru) Object.assign(baru, { b, di: S[b].p.length / 3 }); for (let j = i; j < i + 9; j++) { S[b].p.push(m.p[j]); S[b].n.push(m.n[j]); S[b].c.push(m.c[j]); } const q = (i / 9) * 4; for (let j = 0; j < 3; j++) S[b].k.push(ikut[q], ikut[q + 1], ikut[q + 2], ikut[q + 3]); }
  for (const x of S) if (x.p.length) { const o = x.jadi(BAHAN_MUSIM); o.geometry.setAttribute('musim', new THREE.BufferAttribute(new Uint8Array(x.k), 4, true)); o.geometry.computeBoundingSphere(); o.matrixAutoUpdate = false; grup.add(o); x.o = o; } for (const q of rumpun || []) q.o = S[q.b].o; return grup;
}
