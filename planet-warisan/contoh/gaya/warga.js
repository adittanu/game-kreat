// Orang-orang di planet dalam gaya komik penuh. Pemainnya dari tokoh.js, tetangga dan pembelinya dirakit di sini. Letak sendinya sama dengan rakitOrang() di game, jadi gerakannya ikut game.
import * as THREE from 'three'; import { mergeGeometries } from '../../../situs/pustaka/three-0.187.0/addons/utils/BufferGeometryUtils.js'; import { Rakit, V, halus, campur, bulatkan } from './rakit.js'; import * as K from './tokoh.js'; import { gambarCaping, gambarKain, gambarKaus, goresan, kanvas } from './gaya.js'; import { komikkan, garis } from './planet-komik.js'; import { SENDI as SENDI0 } from '../../src/tokoh.js'; import { acak } from '../../src/bentuk.js';
const { PI, sin, cos, abs, floor, max } = Math, TAU = PI * 2, SISI = [-1, 1];
const POSE = [-1, 1].map((s) => [[s * 0.53, 0.74, 0.07], [s * 0.64, 0.545, 0.22], [s * 0.85, 0.2, -0.35], 0.6]);
const berwarna = (w, fn) => { const lama = { ...K.WARNA }; Object.assign(K.WARNA, w); try { fn(); } finally { Object.assign(K.WARNA, lama); } };

/* Kain bermotif. Batiknya motif kawung, sarungnya kotak-kotak. */
const gambarBatik = ([a, b, c, d]) => kanvas(1024, 512, (g, l, t) => { const r = acak(5), n = 16, u = l / n; g.fillStyle = a; g.fillRect(0, 0, l, t); goresan(g, r, 120, l, t, [b, c], 9, 60, 1.4); for (let y = 0; y < t / u; y++) for (let x = 0; x < n; x++) { const X = (x + 0.5) * u, Y = (y + 0.5) * u; for (let i = 0; i < 4; i++) { g.save(); g.translate(X, Y); g.rotate(PI / 4 + (i * PI) / 2); g.fillStyle = d; g.beginPath(); g.ellipse(u * 0.33, 0, u * 0.25, u * 0.13, 0, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.ellipse(u * 0.33, 0, u * 0.14, u * 0.055, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = d; g.beginPath(); g.arc(X, Y, u * 0.06, 0, TAU); g.fill(); } });
const gambarKotak = ([a, b, c, d]) => kanvas(512, 512, (g, l, t) => { const r = acak(8), n = 8, u = l / n; g.fillStyle = a; g.fillRect(0, 0, l, t); for (let i = 0; i < n; i++) { g.globalAlpha = 0.6; g.fillStyle = b; g.fillRect(i * u, 0, u * 0.45, t); g.fillRect(0, i * u, l, u * 0.45); g.globalAlpha = 0.9; g.fillStyle = d; g.fillRect(i * u + u * 0.68, 0, u * 0.09, t); g.fillRect(0, i * u + u * 0.68, l, u * 0.09); } g.globalAlpha = 0.5; goresan(g, r, 90, l, t, [c], 4, 40, 1.4); g.globalAlpha = 1; });
const BAHAN = new Map(), bahan = (nama, map) => { if (!BAHAN.has(nama)) { const m = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, map: map?.() ?? null }); if (nama !== 'muka') komikkan(m, true, 15); m.userData.garis = nama !== 'muka'; BAHAN.set(nama, m); } return BAHAN.get(nama); };
const MUKA = ['mata', 'pantul', 'gigi', 'lidah', 'mulut', 'alis', 'gelap', 'pipi'], PETA = { kaus: gambarKaus, kain: gambarKain, caping: () => gambarCaping(false), capingDalam: () => gambarCaping(true) };
/** Kelompok bagian badan. Semua yang bahannya sama digabung, supaya satu bagian cukup satu sampai tiga kali gambar. */
function jadi(R, motif = {}, sendi = SENDI0) {
  const g = new THREE.Group(); g.bagian = {}; g.segitiga = 0; for (const b in R.isi) { const k = new THREE.Group(), P = sendi[b] || [0, 0, 0], per = new Map(); k.position.set(...P); for (const s in R.isi[b]) { const m = MUKA.includes(s) ? bahan('muka') : motif[s] ? bahan(`motif ${motif[s].nama}`, motif[s].buat) : PETA[s] ? bahan(s, PETA[s]) : bahan('polos'); if (!per.has(m)) per.set(m, []); per.get(m).push(...R.isi[b][s]); }
    for (const [m, L] of per) { const q = mergeGeometries(L); q.translate(-P[0], -P[1], -P[2]); g.segitiga += q.attributes.position.count / 3; const x = new THREE.Mesh(q, m); x.castShadow = m.userData.garis; x.receiveShadow = true; x.userData.sudahKomik = true; x.userData.bergaris = m.userData.garis; k.add(x); } g.add(k); g.bagian[b] = k; } return g;
}
export const pemain = () => { const R = K.tokoh(new Rakit({ rinci: 0.5 }), { rias: true, pose: POSE }); return jadi(R, {}, K.SENDI); };

/* Kerudung: menutup kepala, membingkai muka, lalu jatuh menutup bahu. */
const TUTUP = [0.605, 0.526, 0.56], kerudung = (w) => (R) => {
  const gelap = '#' + new THREE.Color(w).multiplyScalar(0.8).getHexString(), P = (a, k) => { const buka = 0.86 + 0.09 * cos(2 * a), t = campur(buka, PI, k), tebal = 1.1 + 0.07 * sin(k * PI) + 0.018 * sin(a * 6 + k * 4) * halus(k, 0.1, 0.5), v = V(sin(t) * cos(a), sin(t) * sin(a), cos(t)); return [v.x * TUTUP[0] * tebal, v.y * TUTUP[1] * tebal * 1.03 + 0.015, v.z * TUTUP[2] * tebal - 0.01]; };
  R.jala((u, v) => P(u * TAU, v), 36, 16, 'kerudung', (v) => (v.y < -0.3 ? gelap : w)); R.pipa(Array.from({ length: 24 }, (_, i) => P((i / 24) * TAU, 0)), [0.045, 0.045], 'kerudung', w, { tertutup: true, m: 40, n: 9, arah: (t) => { const p = P(t * TAU, 0); return [p[0], p[1], 0.4]; } });
};
const mantel = (R, bahanNya, w, { atas = 1.16, bawah = 0.8, lebar = 0.55, buka = 0, lipat = 9 } = {}) => R.jala((u, v) => { const a = PI / 2 + buka / 2 + u * (TAU - buka), k = halus(v, 0, 1), r = campur(0.2, lebar, v ** 0.62) + 0.022 * sin(a * lipat) * v, y = campur(atas, bawah, k * 0.55 + v * 0.45) + 0.025 * sin(a * lipat + 1) * v; return [cos(a) * r, y, sin(a) * r * 0.94]; }, 40, 9, bahanNya, w);
const alasKaki = (R, w, kulit) => { for (const s of SISI) { R.bola(0.13, 'kulit', kulit, [s * 0.18, 0.1, 0.24, 0, 0, 0, [0.8, 0.5, 1.25]], { n: 14 }); R.bola(0.15, 'sandal', w, [s * 0.18, 0.04, 0.24, 0, 0, 0, [0.85, 0.28, 1.35]], { n: 14 }); } };
const BIASA = ['#3b4f9c', '#4a62b8', '#2f3f86', '#f0c868'];
export function ibu({ kerudung: k = '#ef7f9a', batik = BIASA, mulut = 'senyum' } = {}) {
  const R = new Rakit({ rinci: 0.5 }), kulit = '#ecb884'; berwarna({ kulit, gelap: '#d99a68', kaus: '#ffffff', merah: batik[3] }, () => {
    R.bagian('badan', () => { alasKaki(R, '#7a4a2c', kulit); R.putar(bulatkan([[0.02, 0.07], [0.5, 0.065], [0.525, 0.1], [0.45, 0.36], [0.4, 0.62], [0.385, 0.82], [0.3, 1.0], [0.16, 1.1]], 0.05), 'batik', '#ffffff', undefined, { n: 40 }); R.cincin(0.512, 0.022, 'batik', batik[3], [0, 0.1, 0, PI / 2, 0, 0], { n: 40, k: 7 }); mantel(R, 'kerudung', k); });
    for (const i of [0, 1]) R.bagian(`tangan${i}`, () => K.tangan(R, i, { pose: POSE, panjang: 'batik' })); R.bagian('kepala', () => R.di([0, 1.52, 0, 0, 0, 0, 1.16], () => K.kepala(R, { rias: true, rambutnya: kerudung(k), topinya: null, mulut, lentik: true })));
  }); return jadi(R, { batik: { nama: batik.join(), buat: () => gambarBatik(batik) } });
}
/* Tempurung rambut atau kain di atas garis y. */
const tempurung = (R, b, w, bawah, tebal, puncak = 0.52) => R.jala((u, v) => { const a = (u * 2 - 1) * PI, y = campur(puncak, typeof bawah === 'function' ? bawah(a) : bawah, v ** 0.75); return K.dimuka(a, y, tebal * (0.75 + 0.25 * v)).p.toArray(); }, 36, 8, b, w);
const SARUNG = ['#7a2f3a', '#8f3a46', '#5f2430', '#e8c98a'];
export function peronda() {
  const R = new Rakit({ rinci: 0.5 }), kulit = '#b06c3c', k = '#2f6f8c'; berwarna({ kulit, gelap: '#96572e', kaus: '#4d6a57', merah: '#3d5747', rambut: '#33272a' }, () => {
    R.bagian('badan', () => { alasKaki(R, '#3a2a22', kulit); R.putar(bulatkan([[0.02, 0.07], [0.49, 0.065], [0.51, 0.1], [0.42, 0.5]], 0.04), 'polos', '#4a4f66', undefined, { n: 32 }); R.putar(bulatkan([[0.4, 0.45], [0.43, 0.5], [0.4, 0.75], [0.31, 1.0], [0.16, 1.1]], 0.04), 'polos', '#4d6a57', undefined, { n: 32 }); for (const y of [0.62, 0.76, 0.9]) R.bola(0.024, 'polos', '#e8c98a', [0, y, K.jari(y) * 0.99], { n: 9 }); mantel(R, 'sarung', '#ffffff', { atas: 1.13, bawah: 0.5, lebar: 0.6, buka: 1.15, lipat: 7 }); });
    for (const i of [0, 1]) R.bagian(`tangan${i}`, () => K.tangan(R, i, { pose: POSE, panjang: 'polos' }));
    R.bagian('kepala', () => R.di([0, 1.52, 0, 0, 0, 0, 1.16], () => K.kepala(R, { rias: true, mata: 'merem', mulut: 'senyum', kumis: '#33272a', topinya: null, rambutnya() { for (const s of SISI) for (const y of [0.1, -0.02]) R.pipa([K.dimuka(s * 1.3, y + 0.08, 0.01).p.toArray(), K.dimuka(s * 1.34, y - 0.07, 0.014).p.toArray()], [0.05, 0.02], 'rambut', '#33272a', { pipih: 0.5, m: 5, n: 8, arah: [s, 0, 0] });
      tempurung(R, 'polos', (v) => (floor((Math.atan2(v.x, v.z) / TAU + 0.5) * 34) % 2 ? k : '#3a82a2'), 0.2, 0.09); R.pipa(Array.from({ length: 20 }, (_, i) => K.dimuka((i / 20) * TAU, 0.2, 0.05).p.toArray()), [0.075, 0.075], 'polos', '#25596f', { tertutup: true, m: 40, n: 9, pipih: 0.7, arah: (t) => { const n = K.dimuka(t * TAU, 0.2).n; return [n.x, 0, n.z]; } }); for (let i = 0; i < 9; i++) { const a = i * 2.4; R.bola(0.062, 'polos', i % 2 ? '#fff6e4' : '#f1e2c8', [cos(a) * 0.05, 0.68 + sin(i * 1.7) * 0.045, sin(a) * 0.05], { n: 9 }); } } })));
  }); return jadi(R, { sarung: { nama: 'sarung', buat: () => gambarKotak(SARUNG) } });
}
const RAPI = (a) => { const b = abs(a); return campur(campur(0.3, 0.02, halus(b, 0.8, 1.1)), -0.28, halus(b, 1.6, 2.1)); };
/* Tamu dari Planet Rempah: berikat kepala, berkalung biji-bijian. */
export function kapu() {
  const R = new Rakit({ rinci: 0.5 }), kulit = '#8a5230', B = ['#8f2f3a', '#a83c44', '#7a2632', '#f0c868']; berwarna({ kulit, gelap: '#6f3f22', kaus: '#e8a02c', merah: '#c9302c', rambut: '#241a1c', pipi: '#d0603f' }, () => {
    R.bagian('badan', () => { alasKaki(R, '#5a3b2c', kulit); R.putar(bulatkan([[0.02, 0.07], [0.5, 0.065], [0.52, 0.1], [0.43, 0.5], [0.41, 0.58]], 0.04), 'batik', '#ffffff', undefined, { n: 36 }); R.putar(bulatkan([[0.4, 0.5], [0.44, 0.53], [0.42, 0.7], [0.33, 0.98], [0.16, 1.1]], 0.05), 'polos', '#e8a02c', undefined, { n: 32 }); R.cincin(0.43, 0.04, 'polos', '#c9302c', [0, 0.56, 0, PI / 2, 0, 0], { n: 30, k: 8 }); for (let i = 0; i < 11; i++) { const a = -1.15 + i * 0.23; R.bola(0.05, 'polos', ['#8a4a2c', '#e2452f', '#f6e6c4'][i % 3], [sin(a) * 0.32, 1.0 - cos(a) * 0.15, cos(a) * 0.36], { n: 10 }); } });
    for (const i of [0, 1]) R.bagian(`tangan${i}`, () => K.tangan(R, i, { pose: POSE, panjang: 'polos' }));
    R.bagian('kepala', () => R.di([0, 1.52, 0, 0, 0, 0, 1.16], () => K.kepala(R, { rias: true, mulut: 'senyum', kumis: '#241a1c', topinya: null, rambutnya() { tempurung(R, 'rambut', '#241a1c', RAPI, 0.05); const cincin = (y, r, w) => R.pipa(Array.from({ length: 20 }, (_, i) => K.dimuka((i / 20) * TAU, y, 0.05).p.toArray()), [r, r], 'polos', w, { tertutup: true, m: 44, n: 8, pipih: 0.5, perMuka: true, arah: (t) => { const n = K.dimuka(t * TAU, y).n; return [n.x, 0, n.z]; } }); cincin(0.25, 0.085, (v) => (floor((Math.atan2(v.x, v.z) / TAU + 0.5) * 22) % 2 ? '#c9302c' : '#f0b23e')); R.pipa([[-0.44, 0.3, 0.34], [-0.56, 0.52, 0.36], [-0.6, 0.74, 0.28]], [0.03, 0.085, 0.01], 'polos', '#c9302c', { pipih: 0.3, m: 8, n: 9 }); } })));
  }); return jadi(R, { batik: { nama: B.join(), buat: () => gambarBatik(B) } });
}
/* Anak dari Bulan: baju putih, leher bergelang, dan antena. */
export function ucup() {
  const R = new Rakit({ rinci: 0.5 }), kulit = '#ecb884', w = '#eef1f8', c = '#c9d2e4'; berwarna({ kulit, gelap: '#d99a68', kaus: w, merah: '#8fa2c8', celana: c, sandal: '#8a94b0', rambut: '#5a3a24' }, () => {
    R.bagian('badan', () => { R.putar(bulatkan([[0.1, 0.4], [0.38, 0.42], [0.43, 0.52], [0.41, 0.75], [0.33, 0.98], [0.2, 1.08]], 0.05), 'polos', w, undefined, { n: 32 }); R.cincin(0.4, 0.05, 'polos', '#aab6d0', [0, 1.08, 0, PI / 2, 0, 0], { n: 32, k: 9 }); R.pelat([[-0.15, -0.1], [0.15, -0.1], [0.15, 0.1], [-0.15, 0.1]], 0.02, 'polos', '#3f8fd8', [0, 0.8, 0.385], { tepi: 0.02 }); for (const [x, q] of [[-0.08, '#ff5d6c'], [0.06, '#ffd048']]) R.bola(0.035, 'polos', q, [x, 0.81, 0.43], { n: 9 }); R.bola(0.27, 'polos', c, [0, 0.82, -0.4, 0, 0, 0, [1, 1, 0.6]], { n: 18 }); });
    for (const i of [0, 1]) { R.bagian(`kaki${i}`, () => K.kaki(R, i ? 1 : -1)); R.bagian(`tangan${i}`, () => K.tangan(R, i, { pose: POSE, panjang: 'polos' })); }
    R.bagian('kepala', () => R.di([0, 1.52, 0, 0, 0, 0, 1.16], () => K.kepala(R, { rias: true, mulut: 'senyum', topinya: null, rambutnya(R) { K.rambut(R); R.pipa([[0.2, 0.52, 0], [0.24, 0.72, 0], [0.26, 0.92, 0]], [0.018, 0.014], 'polos', '#8a94b0', { m: 5, n: 7 }); R.bola(0.075, 'polos', '#ffd048', [0.26, 0.97, 0], { n: 12 }); } })));
  }); return jadi(R);
}

/* Mengenali orang di adegan game dari warna yang hanya dia punya, lalu menggantinya. Bagian aslinya tetap di tempatnya dan tetap digerakkan game, hanya tidak digambar. */
const DAFTAR = [['#1f6b5c', pemain], ['#ef7f9a', () => ibu()], ['#57b8a8', () => ibu({ kerudung: '#57b8a8', batik: ['#8a3f5c', '#a34d6d', '#73324b', '#f0c868'] })], ['#f0b23e', () => ibu({ kerudung: '#f0b23e', batik: ['#2f6f5c', '#3b8a72', '#275c4c', '#f6e0a8'] })], ['#f2f6f7', () => ibu({ kerudung: '#f2f6f7', batik: ['#2f8fae', '#49a9c4', '#267a98', '#eaf6f8'] })]], UTUH = [['#4d6a57', '#2f6f8c', peronda], ['#e8a02c', '#8a5230', kapu], ['#eef1f8', '#3f8fd8', ucup]], HILANG = new THREE.MeshBasicMaterial({ visible: false });
const punya = (g, w) => { const c = new THREE.Color(w), a = g?.attributes.color; if (!a) return 0; let n = 0; for (let i = 0; i < a.count; i += 3) { const x = a.getX(i) / c.r, y = a.getY(i) / c.g, z = a.getZ(i) / c.b; if (x > 0.9 && x < 1.1 && abs(x - y) < 0.02 && abs(y - z) < 0.02) n++; } return n; };
export function ganti(adegan) {
  const L = [], hasil = []; adegan.traverse((o) => { if (o.bagian?.badan && o.bagian.kepala) L.push(o); }); const ikut = (di, x) => { x.traverse((o) => { if (o.userData.bergaris) { const y = new THREE.Mesh(o.geometry, garis(o.material)); y.userData.garis = true; y.geometry = o.geometry; hasil.garis.push([o, y]); } }); di.add(x); }; hasil.garis = [];
  for (const o of L) { let pilih = null, n = 8; for (const [w, fn] of DAFTAR) { const k = punya(o.bagian.badan.geometry, w); if (k > n) { n = k; pilih = fn; } } if (!pilih) continue; const x = pilih(); hasil.push(pilih.name || 'ibu'); for (const b in o.bagian) { const a = o.bagian[b]; a.material = HILANG; a.castShadow = false; const k = x.bagian[b]; if (!k) continue; k.position.sub(a.position); ikut(a, k); } }
  // Pak Ujang dan tamu warung satu bentuk utuh, tidak dipisah tiap bagian. Masing-masing dikenali dari dua warna.
  const utuh = []; adegan.traverse((o) => { if (!o.isMesh || o.parent?.bagian || o.userData.sudahKomik || !(o.geometry.attributes.position?.count > 900) || o.geometry.attributes.musim) return; const q = UTUH.find(([a, b]) => punya(o.geometry, a) > 10 && punya(o.geometry, b) > 10); if (q) utuh.push([o, q[2]]); });
  for (const [o, fn] of utuh) { o.material = HILANG; o.castShadow = false; ikut(o, fn()); hasil.push(fn.name); }
  return hasil;
}
