// Penghuni planet: orang dan hewan. Menghadap +z, telapak kaki di y = 0, tinggi orang sekitar 2,2 satuan sebelum dikecilkan.
import * as THREE from 'three'; import { Model, nada } from './bentuk.js'; import * as H from './gaya/hewan.js'; import { denganRinci, duaRinci } from './gaya/rakit.js'; import * as K from './gaya/orang.js'; import { cincin } from './gaya/rakit.js'; import { KOMIK } from './gaya/mutu.js';
export const W = { kulit: '#d9955c', sawo: '#b06c3c', langsat: '#ecb884', hitam: '#2a1a1c', putih: '#fff6e4', merah: '#e2452f', jerami: '#f0c868', kayu: '#96603a', bambu: '#d9b356', daun: '#4fae4a', biru: '#2f7fd0', emas: '#ffc62e' };
const P2 = Math.PI / 2, SISI = [-1, 1];

/* Muka chibi: mata hitam lonjong, pipi merah, mulut kecil. Titik nol di tengah kepala. tekuk: miringnya alis, makin besar makin galak. */
const max0 = (v) => Math.max(0, v);
function mukaLama(m, { mata = 'bulat', mulut = 'senyum', pipi = '#ee7f68', alis = '#3a2116', kumis = null, tekuk = -0.2 } = {}) {
  for (const s of SISI) {
    m.di([s * 0.215, 0.0, 0.525, 0, s * 0.34, 0], () => {
      if (mata === 'merem' || (mata === 'kedip' && s > 0)) for (const k of SISI) m.kotak(0.1, 0.045, 0.03, W.hitam, [k * 0.04, 0, 0.01, 0, 0, k * -0.5], { beda: 0 });
      else if (mata === 'ketawa') for (const k of SISI) m.kotak(0.15, 0.042, 0.03, W.hitam, [0, k * 0.034, 0.012, 0, 0, s * k * 0.5], { beda: 0 });
      else { const b = mata === 'lebar' ? 1.3 : 1; if (b > 1) m.batu(0.15, '#ffffff', [0, 0, -0.03, 0, 0, 0, [1, 1.2, 0.36]], { rinci: 2, beda: 0, terang: 1.1 }); m.batu(0.092, W.hitam, [0, 0, b > 1 ? 0.012 : 0, 0, 0, 0, b > 1 ? [0.72, 0.92, 0.4] : [0.86, 1.3, 0.4]], { rinci: 1, beda: 0 }); m.batu(0.034, '#ffffff', [0.024, 0.05, 0.036, 0, 0, 0, [1, 1, 0.5]], { beda: 0, terang: 1.4 }); }
      if (alis) m.kotak(0.15, 0.036, 0.03, alis, [0, 0.215 + (mata === 'lebar' ? 0.06 : 0) - max0(tekuk) * 0.09, -0.02 + max0(tekuk) * 0.05, -0.1, 0, s * tekuk], { beda: 0 });
    });
    m.batu(0.085, pipi, [s * 0.365, -0.145, 0.425, 0, s * 0.66, 0, [1.15, 0.72, 0.3]], { beda: 0 });
  }
  m.di([0, -0.17, 0.545, 0.25, 0, 0], () => {
    if (mulut === 'senyum') for (const k of SISI) m.kotak(0.085, 0.034, 0.03, '#6b2a1c', [k * 0.034, 0, 0, 0, 0, k * 0.42], { beda: 0 });
    if (mulut === 'mangap') { m.tabung(0.11, 0.11, 0.03, 8, '#8a2320', [0, 0.02, -0.01, P2, 0, 0], { dari: -P2, lebar: Math.PI, beda: 0 }); m.kotak(0.17, 0.028, 0.02, '#ffffff', [0, 0.004, 0.014], { beda: 0 }); }
    if (mulut === 'o') m.tabung(0.05, 0.05, 0.03, 7, '#7a1f1c', [0, -0.02, 0, P2, 0, 0], { beda: 0 });
    if (mulut === 'datar') m.kotak(0.15, 0.034, 0.03, '#6b2a1c', [0, 0, 0], { beda: 0 }); if (mulut === 'manyun') for (const k of SISI) m.kotak(0.08, 0.034, 0.03, '#6b2a1c', [k * 0.032, 0, 0, 0, 0, k * -0.42], { beda: 0 });
    if (mulut === 'melet') { m.kotak(0.17, 0.034, 0.03, '#6b2a1c', [0, 0.01, 0], { beda: 0 }); m.batu(0.062, '#ff6f7d', [0.02, -0.045, 0.012, 0, 0, 0, [0.86, 1.05, 0.4]], { rinci: 1, beda: 0 }); }
    if (kumis) for (const k of SISI) m.kotak(0.17, 0.06, 0.05, kumis, [k * 0.075, 0.055, 0.01, 0, 0, k * -0.22]);
  });
}

/* Kerangka orang. tangan = [[siku, telapak], [siku, telapak]] untuk kiri dan kanan layar. bagian: hanya membuat satu bagian, dengan titik nol di sendinya, supaya bisa digerakkan. */
export const SENDI = { badan: [0, 0, 0], kaki0: [-0.18, 0.66, 0], kaki1: [0.18, 0.66, 0], tangan0: [-0.3, 0.97, 0], tangan1: [0.3, 0.97, 0], kepala: [0, 1.12, 0] };
export function orang(m, { bagian, ...o } = {}) { const isi = KOMIK ? K.kerangka : kerangka; if (!bagian) return isi(m, o, () => true); m.di(SENDI[bagian].map((v) => -v), () => isi(m, o, (b) => b === bagian)); }
/** Orang yang bisa bergerak: satu kelompok dengan bagian badan, kepala, kaki0, kaki1, tangan0, dan tangan1. */
/* rinci: banyaknya ruas di gaya komik. 1 untuk yang dilihat dari dekat, dan bawaannya untuk orang di planet. jauh: detailnya waktu kecil di layar, 0 kalau bentuknya cuma satu. */
export function rakitOrang(fn, o = {}, benih = 9, rinci = 0.72, jauh = 0) { const g = new THREE.Group(); g.bagian = {}; for (const b of Object.keys(SENDI)) { const bangun = () => { const m = new Model(benih); denganRinci(rinci, () => fn(m, { langkah: 0, tangan: [], ...o, bagian: b })); return m.jadi(); }, x = jauh ? duaRinci(jauh, bangun) : bangun(); if (!x.geometry.attributes.position.count) continue; x.position.set(...SENDI[b]); g.add(x); g.bagian[b] = x; } return g; }
function kerangka(m, { kulit = W.kulit, baju = W.merah, lengan = baju, celana = '#3d5a80', kakinya = kulit, sandal = '#2f7fd0', langkah = 0, rok = null, tangan = [], kepala = [], raut, badan, atas, tubuh, tungkai, hasta = kulit }, ada) {
  // tubuh, tungkai, dan hasta menggantikan baju, kaki, dan lengan bawah yang baku. Dipakai pemain, karena pakaiannya bisa berganti.
  if (!rok) SISI.forEach((s, i) => ada(`kaki${i}`) && m.di([s * 0.18, 0.5, 0, s * langkah, 0, 0], () => { if (tungkai) return tungkai(m, s); m.kotak(0.33, 0.25, 0.36, celana, [0, -0.06, 0], { atas: 0.96 }); m.kotak(0.19, 0.24, 0.2, kakinya, [0, -0.28, 0]); m.kotak(0.27, 0.07, 0.44, sandal, [0, -0.45, 0.06], { atas: 0.94 }); }));
  else if (ada('badan')) { m.tabung(0.36, 0.52, 0.5, 9, rok, [0, 0.32, 0]); for (const s of SISI) m.kotak(0.24, 0.1, 0.36, sandal, [s * 0.18, 0.05, 0.14]); }
  if (ada('badan')) { if (tubuh) tubuh(m); else m.tabung(0.31, 0.43, 0.6, 9, baju, [0, 0.76, 0]); badan?.(m); }
  SISI.forEach((s, i) => { if (!ada(`tangan${i}`)) return; const [siku, ujung] = tangan[i] || [[s * 0.55, 0.74, 0.08], [s * 0.56, 0.54, 0.26]]; m.ruas([s * 0.3, 0.97, 0], siku, 0.14, 0.13, lengan, 6); m.ruas(siku, ujung, 0.1, 0.085, hasta, 6); m.batu(0.125, kulit, ujung, { rinci: 0 }); });
  if (ada('kepala')) m.di([0, 1.52, 0, ...kepala, ...(kepala.length ? [] : [0, 0, 0]), 1.16], () => { m.batu(0.56, kulit, [0, 0, 0, 0, 0.3, 0, [1.08, 0.94, 1]], { beda: 0.03, rinci: 2 }); for (const s of SISI) m.batu(0.1, nada(kulit, 0.92), [s * 0.6, -0.06, 0, 0, 0, 0, [0.6, 1.1, 0.8]], { rinci: 0 }); muka(m, raut); atas?.(m); });
}
/** Rambut pendek berponi. batas: yang lebih tinggi dari ini dibuang, supaya tidak menembus topi. */
const rambutLama = (m, h = '#33211e', batas = 9, berponi = true) => { m.batu(0.605, (t) => ((t.z > 0.12 && t.y < 0.2) || t.y < -0.24 || t.y > batas ? null : h), [0, 0.05, -0.05, 0, 0.3, 0, [1.06, 0.98, 1]], { rinci: 2, beda: 0.05 }); if (berponi) poniLama(m, h); };
/** Poni yang menempel di dahi: [putaran dari depan, miringnya, panjangnya]. */
const poniLama = (m, h, daftar = [[-0.56, 0.3], [-0.2, 0.16], [0.17, -0.12, 0.22], [0.54, -0.34]]) => { for (const [a, k, l = 0.2] of daftar) m.di([0, 0.25, -0.02, 0, a, 0], () => m.tabung(0.14, 0.02, l, 4, h, [0, 0, 0.515, 0.2, 0.4, k, [1, 1, 0.55]])); };

function capingLama(m, [a, b, tepi] = ['#f2cf76', '#dfb558', '#b98a3a']) { // topi petani dari anyaman bambu
  const w = (t, n, r) => (r() > 0.5 ? a : b); m.tabung(0.5, 1.02, 0.24, 12, w, [0, 0, 0], { buka: true }); m.tabung(0.03, 0.5, 0.26, 12, w, [0, 0.25, 0], { buka: true }); m.tabung(1.03, 1.05, 0.05, 12, tepi, [0, -0.13, 0], { buka: true }); m.tabung(0.505, 0.515, 0.035, 12, tepi, [0, 0.125, 0], { buka: true }); m.tabung(0, 0.07, 0.09, 6, tepi, [0, 0.4, 0]);
}
const selempangLama = (m, [k, a] = ['#1f6b5c', '#f0d9a0']) => { const n = 14, P = (i) => { const a = (i / n) * Math.PI * 2, x = Math.cos(a), z = Math.sin(a), y = 0.76 + x * 0.27, r = 0.47 - (y - 0.46) * 0.17; return [x * r, y, z * r]; }; for (let i = 0; i < n; i++) m.ruas(P(i), P(i + 1.15), 0.095, 0.095, [k, k, a][i % 3], 5); };

/** Kaus bergaris dua, khusus gaya komik. */
export const kausGaris = (m, [a, b]) => { K.kaus(m, (p) => ((p.y > 0.555 && p.y < 0.645) || (p.y > 0.785 && p.y < 0.875) ? b : a), { baris: [0.555, 0.645, 0.785, 0.875] }); cincin(m, 0.19, 0.03, b, [0, 1.07, 0], { n: 16, k: 5 }); };
/* Yang dipakai: versi komik di gaya/orang.js, atau bentuk low poly di atas kalau ?gaya=lama. */
export const muka = KOMIK ? K.muka : mukaLama, rambut = KOMIK ? K.rambut : rambutLama, poni = KOMIK ? () => {} : poniLama, caping = KOMIK ? K.caping : capingLama, selempang = KOMIK ? K.selempang : selempangLama;
export const ibu = KOMIK ? K.ibu(orang, W) : ibuLama, peronda = KOMIK ? K.peronda(orang, W) : perondaLama;

/* Tokoh pemain: pewaris planet, sekaligus pawang hujan. */
export function pemain(m, { topi = 1, ...o } = {}) {
  orang(m, { kulit: W.kulit, baju: '#f4efe0', celana: '#37506e', sandal: '#2f9bd8', langkah: 0.35, tangan: [[[-0.6, 1.0, 0.16], [-0.62, 1.32, 0.34]], [[0.56, 0.8, 0.06], [0.68, 0.62, 0.22]]], raut: { mulut: 'mangap' }, ...o,
    ...(KOMIK ? { manset: W.merah, tubuh(m) { K.pinggul(m, '#37506e'); kausGaris(m, ['#f4efe0', W.merah]); selempang(m); } } : { badan(m) { m.tabung(0.405, 0.435, 0.09, 9, W.merah, [0, 0.6, 0], { buka: true }); m.tabung(0.355, 0.385, 0.09, 9, W.merah, [0, 0.83, 0], { buka: true }); selempang(m); } }),
    atas(m) { rambut(m); m.di([0, 0.42, -0.14 - (1 - topi) * 0.3, -0.34, 0, 0, topi], () => caping(m)); } });
}
/* Ibu pemilik jemuran dan warung. */
function ibuLama(m, { kerudung: k = '#ef7f9a', batik = ['#3b4f9c', '#4a62b8', '#2f3f86', '#f0c868'], ...o } = {}) {
  orang(m, { kulit: W.langsat, baju: (t, n, r) => batik[Math.floor(r() * 4)], lengan: batik[0], rok: (t, n, r) => batik[Math.floor(r() * 4)], sandal: '#7a4a2c', raut: { mulut: 'o', alis: null }, ...o,
    badan(m) { m.tabung(0.24, 0.52, 0.42, 10, k, [0, 0.98, 0]); },
    atas(m) { m.batu(0.67, (t) => (t.z > 0.3 && Math.hypot(t.x, t.y + 0.02) < 0.48 ? null : k), [0, 0, -0.06, 0, 0.3, 0], { rinci: 4, beda: 0.03 }); for (let i = 0; i < 14; i++) { const P = (j) => { const a = (j / 14) * Math.PI * 2; return [Math.cos(a) * 0.475, Math.sin(a) * 0.485 - 0.01, 0.4 - Math.abs(Math.cos(a)) * 0.1]; }; m.ruas(P(i), P(i + 1), 0.075, 0.075, k, 5, 0.03); } m.tabung(0.34, 0.5, 0.2, 10, nada(k, 0.92), [0, -0.5, -0.03], { buka: true }); } });
}
/* Bapak yang jaga malam, berselimut sarung. */
function perondaLama(m, o = {}) {
  const kotak = (t, n, r) => ['#7a2f3a', '#8f3a46', '#5f2430', '#e8c98a'][Math.floor(r() * 4)];
  orang(m, { kulit: W.sawo, baju: '#4d6a57', rok: '#4a4f66', sandal: '#3a2a22', raut: { mata: 'merem', mulut: 'senyum', kumis: '#33272a' }, ...o,
    badan(m) { m.tabung(0.4, 0.56, 0.62, 9, kotak, [0, 0.8, -0.03], { buka: true, dari: 0.55, lebar: Math.PI * 2 - 1.1 }); },
    atas(m) { const k = '#2f6f8c'; m.tabung(0.6, 0.645, 0.2, 12, nada(k, 0.8), [0, 0.25, -0.01], { buka: true }); m.batu(0.6, (t) => (t.y < 0.12 ? null : k), [0, 0.12, -0.01], { rinci: 2 }); m.batu(0.1, W.putih, [0, 0.74, -0.02], { rinci: 0 }); } });
}

function kerbauLama(m) {
  const h = '#6f6872', t = '#554f59'; m.batu(0.62, h, [0, 0.86, 0, 0, 0, 0, [0.86, 0.8, 1.28]], { rinci: 1 }); m.batu(0.4, h, [0, 1.06, 0.5], { rinci: 1 });
  for (const s of SISI) for (const z of [-0.45, 0.45]) { m.kotak(0.24, 0.5, 0.24, h, [s * 0.28, 0.33, z], { atas: 1.15 }); m.kotak(0.25, 0.12, 0.26, t, [s * 0.28, 0.06, z]); }
  m.di([0, 1.06, 0.92, 0.12, 0, 0], () => { m.kotak(0.52, 0.5, 0.52, h, [0, 0.05, 0], { atas: 0.9 }); m.kotak(0.46, 0.28, 0.24, '#a99aa2', [0, -0.1, 0.32], { atas: 0.86 }); for (const s of SISI) { m.batu(0.062, W.hitam, [s * 0.2, 0.1, 0.27], { beda: 0 }); m.kotak(0.03, 0.03, 0.02, '#ffffff', [s * 0.19, 0.125, 0.325], { beda: 0 }); m.kotak(0.05, 0.06, 0.02, t, [s * 0.1, -0.08, 0.445]); m.batu(0.06, '#ee8f86', [s * 0.24, -0.04, 0.24], { rinci: 0, beda: 0 }); m.ruas([s * 0.22, 0.28, -0.02], [s * 0.58, 0.32, -0.06], 0.085, 0.07, '#e8d6b0', 6); m.ruas([s * 0.58, 0.32, -0.06], [s * 0.72, 0.62, -0.08], 0.07, 0.015, '#d8c090', 6); m.kotak(0.3, 0.12, 0.08, h, [s * 0.4, 0.14, -0.08, 0, 0, s * -0.3]); } });
  m.ruas([0, 1.0, -0.76], [0.06, 0.55, -0.92], 0.04, 0.03, h, 4); m.batu(0.08, t, [0.06, 0.5, -0.92], { rinci: 0 });
  m.di([0.05, 1.42, -0.1, 0, 0.5, 0], () => { m.batu(0.12, '#4a3a34', [0, 0.1, 0, 0, 0, 0, [0.8, 0.9, 1.2]], { rinci: 0 }); m.batu(0.085, '#3a2c28', [0, 0.22, 0.1], { rinci: 0 }); m.tabung(0, 0.03, 0.1, 4, W.emas, [0, 0.22, 0.2, P2, 0, 0]); }); // burung jalak
}
function ayamLama(m, w = '#fff1d6') {
  m.batu(0.3, w, [0, 0.42, 0, 0, 0, 0, [0.85, 0.9, 1.05]], { rinci: 1 }); m.kotak(0.22, 0.34, 0.22, w, [0, 0.66, 0.2, 0.15, 0, 0], { atas: 0.8 }); m.kotak(0.06, 0.13, 0.18, W.merah, [0, 0.88, 0.22]); m.tabung(0, 0.06, 0.14, 4, W.emas, [0, 0.7, 0.39, P2, 0, 0]); m.kotak(0.08, 0.34, 0.26, nada(w, 0.72), [0, 0.6, -0.32, -0.6, 0, 0]);
  for (const s of SISI) { m.kotak(0.04, 0.2, 0.04, W.emas, [s * 0.09, 0.1, 0.02]); m.kotak(0.03, 0.06, 0.05, W.hitam, [s * 0.108, 0.74, 0.25], { beda: 0 }); }
}
export const kerbau = KOMIK ? H.kerbau : kerbauLama, ayam = KOMIK ? H.ayam : ayamLama;
function bebekLama(m, w = '#fff6e4', kepala = '#fff6e4') {
  m.batu(0.3, w, [0, 0.36, 0, 0, 0, 0, [0.8, 0.76, 1.2]], { rinci: 1 }); m.ruas([0, 0.44, 0.24], [0, 0.82, 0.3], 0.1, 0.085, kepala, 6); m.batu(0.15, kepala, [0, 0.9, 0.32], { rinci: 1 }); m.kotak(0.16, 0.05, 0.2, '#f59a2a', [0, 0.87, 0.5], { atas: 0.8 }); m.kotak(0.16, 0.08, 0.18, w, [0, 0.46, -0.36, 0.5, 0, 0]);
  for (const s of SISI) { m.kotak(0.03, 0.045, 0.04, W.hitam, [s * 0.125, 0.94, 0.4], { beda: 0 }); m.kotak(0.12, 0.04, 0.17, '#f59a2a', [s * 0.1, 0.03, 0.04]); m.kotak(0.04, 0.16, 0.04, '#f59a2a', [s * 0.1, 0.1, 0]); }
}
export const bebek = KOMIK ? H.bebek : bebekLama;
