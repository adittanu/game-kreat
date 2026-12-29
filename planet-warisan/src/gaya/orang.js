// Orang-orang dalam gaya komik: kepala bulat dengan mata berkilau, rambut berhelai, tangan berjari, dan kain bercorak. Ukuran dan letak sendinya sama dengan tokoh.js, jadi semua gerakan, pose, topi, dan barang bawaannya tetap cocok.
// tokoh.js memilih isi berkas ini kalau gayanya komik. Semua fungsi menggambar ke Model biasa, lewat bentuk bulat di rakit.js.
import * as THREE from 'three'; import { V } from '../bentuk.js'; import { RUPA } from './halus.js'; import { bola, bulatkan, campur, campurWarna, cincin, garisKotak, halus, jala, kawung, kotakKotak, pelat, pipa, putar, utuhkan } from './rakit.js';
const { PI, sin, cos, abs, sqrt, floor, max, min } = Math, TAU = PI * 2, SISI = [-1, 1], MUKA = { rupa: RUPA.muka }, TINTA = '#1c1114';
const gelapkan = (w, k) => '#' + new THREE.Color(w).multiplyScalar(k).getHexString();

/* ===== Kepala ===== */
/* Kepala: elips yang pipinya sedikit lebih penuh. */
const E = [0.605, 0.526, 0.56], pipiPenuh = (v) => { const k = halus(-v.y, 0.02, 0.3) * (1 - halus(-v.y, 0.34, 0.52)); v.x *= 1 + 0.035 * k; v.z *= 1 + 0.02 * k; if (v.y < -0.4) v.y = -0.4 + (v.y + 0.4) * 0.8; };
/** Letak di permukaan kepala. a: putaran dari depan, y: tingginya, luar: seberapa jauh dari kulitnya. */
export function dimuka(a, y, luar = 0) { const s = sqrt(max(0, 1 - (y / E[1]) ** 2)), p = V(sin(a) * E[0] * s, y, cos(a) * E[2] * s); pipiPenuh(p); const n = V(p.x / E[0] ** 2, p.y / E[1] ** 2, p.z / E[2] ** 2).normalize(); return { p: p.addScaledVector(n, luar), n }; }
const di = (a, y, luar) => dimuka(a, y, luar).p.toArray(), tempel = (m, a, y, luar, fn, miring = 0) => { const { p, n } = dimuka(a, y, luar), X = V(0, 1, 0).cross(n).normalize(), Y = V().crossVectors(n, X); m.pada(new THREE.Matrix4().makeBasis(X, Y, n).setPosition(p).multiply(new THREE.Matrix4().makeRotationZ(miring)), fn); };
/** Kepala tanpa rambut, telinganya ikut. */
export function kepala(m, kulit, pipi = '#ee7f68') {
  const P = pipi && SISI.map((s) => dimuka(s * 0.7, -0.155).p); bola(m, E, pipi ? (v) => campurWarna(kulit, pipi, 0.85 * max(...P.map((p) => 1 - halus(v.distanceTo(p), 0.03, 0.18)))) : kulit, undefined, { n: 30, t: 20, bentuk: pipiPenuh, condong: 0.4 });
  for (const s of SISI) { bola(m, 0.115, kulit, [s * 0.605, -0.05, -0.02, 0, s * -0.35, 0, [0.5, 1.12, 0.82]], { n: 9, t: 6 }); bola(m, 0.07, gelapkan(kulit, 0.82), [s * 0.645, -0.05, 0.004, 0, s * -0.35, 0, [0.4, 1.05, 0.8]], { n: 7, t: 5, ...MUKA }); }
}
const goresan = (m, titik, tebal, warna, o) => pipa(m, titik, tebal, warna, { l: 6, p: 6, pipih: 0.6, ...MUKA, ...o });
/** Raut muka. Isiannya sama dengan muka() di tokoh.js. */
export function muka(m, { mata = 'bulat', mulut = 'senyum', pipi = '#ee7f68', alis = '#3a2116', kumis = null, tekuk = -0.2, kulit, lentik = !alis } = {}) {
  tempel(m, 0, -0.075, -0.012, () => bola(m, 0.052, kulit ? campurWarna(kulit, pipi || kulit, 0.35) : pipi, [0, 0, 0, 0, 0, 0, [1.15, 0.85, 0.8]], { n: 9, t: 6, ...MUKA }));
  for (const s of SISI) {
    if (mata === 'merem' || (mata === 'kedip' && s > 0)) goresan(m, [-0.1, 0, 0.1].map((x) => di(s * 0.385 + x * 1.6, x ? -0.01 : 0.05, 0.006)), [0.013, 0.024, 0.013], TINTA);
    else if (mata === 'ketawa') goresan(m, [[0.56, 0.085], [0.24, 0.012], [0.56, -0.06]].map(([a, y]) => di(s * a, y, 0.008)), [0.014, 0.024, 0.014], TINTA, { p: 10 });
    else { const b = mata === 'lebar'; tempel(m, s * 0.385, 0.01, -0.006, () => { if (b) bola(m, [0.142, 0.172, 0.036], '#ffffff', [0, 0, 0], { n: 14, t: 8, ...MUKA });
      bola(m, b ? [0.066, 0.086, 0.03] : [0.098, 0.148, 0.042], (v) => campurWarna('#140c10', '#7a4524', halus(-v.y / (b ? 0.086 : 0.148), 0.15, 0.95) * 0.9), [0, 0, b ? 0.022 : 0], { n: 14, t: 10, ...MUKA }); const k = b ? 0.7 : 1; bola(m, [0.037 * k, 0.041 * k, 0.016], '#ffffff', [0.028 * k, 0.064 * k, b ? 0.045 : 0.034], { n: 8, t: 5, ...MUKA }); bola(m, [0.017 * k, 0.017 * k, 0.009], '#ffffff', [-0.03 * k, -0.062 * k, b ? 0.044 : 0.034], { n: 6, t: 4, ...MUKA }); }); }
    if (lentik && mata !== 'ketawa') for (const [a, y, b, z] of [[0.52, 0.075, 0.6, 0.12], [0.54, 0.03, 0.635, 0.05]]) goresan(m, [di(s * a, y, 0.012), di(s * b, z, 0.016)], [0.013, 0.004], TINTA, { p: 2, l: 5 });
    if (alis) { const k = tekuk + 0.2, naik = mata === 'lebar' ? 0.055 : 0, d = k * 0.13; goresan(m, [[0.2, 0.205 - d], [0.37, 0.246 - abs(k) * 0.045], [0.56, 0.205 + d * 0.8]].map(([a, y]) => di(s * a, y + naik, 0.012)), [0.017, 0.028, 0.011], alis); }
    if (kumis) pipa(m, [[0.015, -0.145], [0.13, -0.15], [0.27, -0.2], [0.34, -0.165]].map(([a, y]) => di(s * a, y, 0.022)), [0.03, 0.042, 0.03, 0.006], kumis, { pipih: 0.6, p: 7, l: 7 });
  }
  const garis = (L, t = [0.007, 0.015, 0.017, 0.015, 0.007]) => goresan(m, L.map(([a, y]) => di(a, y, 0.005)), t, '#4a1c1c', { p: 9, pipih: 0.7 });
  if (mulut === 'senyum') garis([[-0.17, -0.215], [-0.09, -0.25], [0, -0.262], [0.09, -0.25], [0.17, -0.215]]); if (mulut === 'manyun') garis([[-0.15, -0.268], [-0.08, -0.236], [0, -0.225], [0.08, -0.236], [0.15, -0.268]]); if (mulut === 'datar') garis([[-0.16, -0.236], [0, -0.24], [0.16, -0.236]], [0.012, 0.017, 0.012]);
  if (mulut === 'o') tempel(m, 0, -0.245, 0, () => { bola(m, [0.062, 0.075, 0.016], '#4a1c1c', undefined, { n: 10, t: 6, ...MUKA }); bola(m, [0.044, 0.056, 0.014], '#8f2a2c', [0, -0.004, 0.006], { n: 9, t: 5, ...MUKA }); });
  if (mulut === 'melet') { garis([[-0.17, -0.205], [-0.09, -0.232], [0, -0.24], [0.09, -0.232], [0.17, -0.205]]); tempel(m, 0.04, -0.285, 0.004, () => { bola(m, [0.062, 0.078, 0.026], '#ff6f7d', undefined, { n: 10, t: 6, ...MUKA }); goresan(m, [[0, 0.04, 0.026], [0, -0.035, 0.027]], [0.006, 0.004], '#d84a5c', { p: 1, l: 5 }); }); }
  if (mulut === 'mangap') tempel(m, 0, -0.2, 0.004, () => {
    const bibir = new THREE.Shape(), gigi = new THREE.Shape(); bibir.moveTo(-0.135, 0.045); bibir.quadraticCurveTo(0, 0.012, 0.135, 0.045); bibir.bezierCurveTo(0.135, -0.07, 0.06, -0.115, 0, -0.115); bibir.bezierCurveTo(-0.06, -0.115, -0.135, -0.07, -0.135, 0.045); pelat(m, bibir, 0.004, '#7b1d24', [0, 0, -0.012], { tepi: 0.006, ...MUKA });
    gigi.moveTo(-0.112, 0.034); gigi.quadraticCurveTo(0, 0.006, 0.112, 0.034); gigi.lineTo(0.098, 0); gigi.quadraticCurveTo(0, -0.022, -0.098, 0); pelat(m, gigi, 0.004, '#fffaf0', [0, 0, 0.001], { tepi: 0.003, n: 5, ...MUKA }); bola(m, [0.062, 0.034, 0.018], '#f0707a', [0, -0.074, -0.002], { n: 9, t: 5, ...MUKA });
  });
}

/* ===== Rambut dan penutup kepala. Titik nolnya di tengah kepala ===== */
/* Tempurung di atas garis y. bawah: tinggi tepinya menurut putarannya. batas: yang lebih tinggi dibuang, supaya tidak menembus topi. */
const PUNCAK = 0.5255, atasnya = (batas) => min(PUNCAK, batas * 0.98 + 0.05);
export const tempurung = (m, warna, bawah, tebal = 0.055, { batas = 9, n = 34, t = 8, ...o } = {}) => jala(m, (u, v) => { const a = (u * 2 - 1) * PI, b = typeof bawah === 'function' ? bawah(a) : bawah, s0 = Math.acos(max(b + 0.01, atasnya(batas)) / PUNCAK), y = PUNCAK * cos(campur(s0, Math.acos(b / PUNCAK), v)); return di(a, y, v > 0.99 ? -0.012 : tebal); }, n, t, warna, { arahnya: 1, ...o });
const kilap = (h) => { const terang = campurWarna(h, '#8a6a5a', 0.22); return (v) => campurWarna(h, terang, halus(v.y, 0.1, 0.5)); };
/* Satu helai besar yang meruncing, dari [a, y] ke [a2, y2]. */
const helai = (m, w, batas, a, y, a2, y2, r, naik = 0.07) => { const atas = atasnya(batas) - 0.02; if (y2 > atas - 0.08) return; y = min(y, atas); const t = (a + a2) / 2, N = dimuka(t, (y + y2) / 2).n.toArray(); pipa(m, [0, 0.4, 0.75, 1].map((k) => di(campur(a, a2, k), campur(y, y2, k), campur(0.035, naik, sin(k * PI * 0.8)))), [r * 0.75, r, r * 0.62, 0.006], w, { pipih: 0.42, p: 7, l: 8, arah: N }); };
const PENDEK = (a) => { const b = abs(a); return campur(campur(campur(0.27, -0.13, halus(b, 0.82, 1.02)), 0.12, halus(b, 1.2, 1.42)), -0.33, halus(b, 1.72, 2.1)); }, RAPI = (a) => { const b = abs(a); return campur(campur(0.3, 0.02, halus(b, 0.8, 1.1)), -0.28, halus(b, 1.6, 2.1)); }, SEBAHU = (bawah) => (a) => campur(0.3, bawah, halus(abs(a), 0.72, 1.05));
const PONI = [[-0.7, 0.36, -0.86, 0.1, 0.1], [-0.34, 0.4, -0.58, 0.12, 0.12], [0.02, 0.41, -0.24, 0.145, 0.125, 0.085], [0.3, 0.4, 0.16, 0.2, 0.1], [0.42, 0.4, 0.6, 0.13, 0.125, 0.08], [0.74, 0.36, 0.93, 0.08, 0.1]];
export function rambut(m, h = '#33211e', batas = 9, berponi = true) {
  const w = kilap(h); tempurung(m, w, PENDEK, 0.055, { batas }); if (berponi) for (const p of PONI) helai(m, w, batas, ...p);
  for (const s of SISI) { helai(m, w, 9, s * 1.05, 0.12, s * 1.08, -0.2, 0.075, 0.05); helai(m, w, 9, s * 1.75, -0.02, s * 1.8, -0.32, 0.1, 0.06); } for (let i = 0; i < 6; i++) { const a = 2.12 + (i / 5) * (TAU - 4.24); helai(m, w, 9, a, -0.1, a + (i - 2.5) * 0.03, -0.42 - (i % 2) * 0.04, 0.125, 0.06); }
}
/** Rambut pendek yang rapi, tanpa helai di dahinya. */
export const rambutRapi = (m, h, batas = 9) => tempurung(m, kilap(h), RAPI, 0.05, { batas });
const karet = (m, w, T, R = 0.09) => cincin(m, R, 0.045, w, T, { n: 12, k: 6 });
export const RAMBUT = {
  pendek: rambut, gundul() {},
  belah: (m, h, b, p) => { const w = kilap(h); tempurung(m, w, SEBAHU(-0.34), 0.06, { batas: b }); if (p) for (const s of SISI) { helai(m, w, b, s * 0.05, 0.43, s * 0.8, 0.1, 0.16, 0.1); helai(m, w, b, s * 0.03, 0.36, s * 0.5, 0.17, 0.1, 0.07); } for (const s of SISI) { helai(m, w, 9, s * 0.98, 0.2, s * 1.0, -0.33, 0.14, 0.1); helai(m, w, 9, s * 1.5, 0.05, s * 1.5, -0.4, 0.16, 0.08); } for (let i = 0; i < 5; i++) { const a = 2.1 + (i / 4) * (TAU - 4.2); helai(m, w, 9, a, 0, a, -0.43, 0.15, 0.06); } },
  ikal: (m, h, b) => { const w = kilap(h); tempurung(m, w, RAPI, 0.08, { batas: b }); if (b < 1) { for (let i = 0; i < 11; i++) { const a = 1.2 + (i / 10) * (TAU - 2.4); bola(m, 0.17, h, [...di(a, 0.02 + (i % 2) * 0.13, 0.05)], { n: 9, t: 6 }); } return; } for (let i = 0; i < 36; i++) { const y = 1 - (i / 35) * 1.24, r = sqrt(max(0, 1 - y * y)), a = i * 2.4, x = sin(a) * r, z = cos(a) * r; if (z > 0.35 && y < 0.38) continue; bola(m, 0.215 + 0.02 * sin(i * 3), (v) => w({ y: v.y + 0.14 + y * 0.55 }), [x * 0.64, 0.14 + y * 0.56, z * 0.6 - 0.06], { n: 11, t: 8 }); } },
  kuncir: (m, h, b, p) => { const w = kilap(h); tempurung(m, w, RAPI, 0.055, { batas: b }); if (p) for (const q of [[-0.05, 0.42, -0.78, 0.09, 0.14, 0.09], [0.1, 0.42, -0.4, 0.17, 0.11, 0.08], [0.18, 0.42, 0.78, 0.13, 0.13, 0.08]]) helai(m, w, b, ...q); karet(m, '#e2452f', [0, 0.27, -0.66, 1.2, 0, 0], 0.085); pipa(m, [[0, 0.27, -0.62], [0, 0.34, -0.8], [0, 0.12, -1.0], [0, -0.22, -0.99], [0.03, -0.52, -0.84]], [0.07, 0.17, 0.2, 0.14, 0.01], w, { l: 10, p: 12 }); },
  gerai: (m, h, b, p) => { const w = kilap(h); tempurung(m, w, SEBAHU(-0.2), 0.055, { batas: b }); if (p) for (const q of PONI) helai(m, w, b, ...q); const y0 = min(0.2, atasnya(b)), rata = (y) => sqrt(1 - (max(0, y) / E[1]) ** 2) + 0.1; jala(m, (u, v) => { const a = 1.0 + u * (TAU - 2.0), y = campur(y0, -0.6, v), r = rata(y) + 0.05 * sin(v * PI) + sin(u * PI * 9) * 0.022 * v - 0.1 * halus(v, 0.86, 1); return [sin(a) * E[0] * r, y, cos(a) * E[2] * r - 0.02 - v * 0.03]; }, 34, 9, w, { arahnya: 1 }); for (let i = 0; i < 9; i++) { const a = 1.12 + (i / 8) * (TAU - 2.24), x = sin(a) * E[0], z = cos(a) * E[2], k = 1.09 + (i % 2) * 0.04; pipa(m, [[x * rata(y0), y0 - 0.02, z * rata(y0)], [x * k, -0.02, z * k], [x * (k + 0.05), -0.42, z * (k + 0.05) - 0.03], [x * k * 0.98, -0.7 - (i % 3) * 0.05, z * k - 0.05]], [0.01, 0.1, 0.14, 0.01], w, { l: 8, p: 8, pipih: 0.4, arah: [x, 0, z] }); } },
  kepang: (m, h, b, p) => { const w = kilap(h); tempurung(m, w, SEBAHU(-0.26), 0.055, { batas: b }); if (p) for (const s of SISI) { helai(m, w, b, s * 0.04, 0.43, s * 0.82, 0.12, 0.14, 0.08); helai(m, w, b, s * 0.02, 0.38, s * 0.42, 0.19, 0.09, 0.06); } for (const s of SISI) { helai(m, w, 9, s * 1.3, 0.24, s * 1.52, -0.2, 0.17, 0.1); for (let i = 0; i < 5; i++) bola(m, 0.135 - i * 0.012, w, [s * (0.605 + (i % 2) * 0.035), -0.16 - i * 0.135, 0.1, 0, 0, s * (i % 2 ? 0.55 : -0.55), [1, 0.78, 0.95]], { n: 10, t: 7 }); karet(m, '#e2452f', [s * 0.615, -0.8, 0.1], 0.045); pipa(m, [[s * 0.615, -0.8, 0.1], [s * 0.62, -0.88, 0.1], [s * 0.6, -0.98, 0.1]], [0.035, 0.075, 0.008], w, { l: 8, p: 5 }); } },
  sanggul: (m, h, b, p) => { const w = kilap(h); tempurung(m, w, RAPI, 0.055, { batas: b }); if (p) { helai(m, w, b, -0.28, 0.42, 0.82, 0.12, 0.17, 0.1); helai(m, w, b, -0.24, 0.42, -0.84, 0.12, 0.15, 0.09); helai(m, w, b, -0.2, 0.4, 0.36, 0.18, 0.11, 0.07); } bola(m, 0.3, w, [0, 0.1, -0.7, 0, 0, 0, [1.1, 0.95, 0.72]], { n: 18, t: 12 }); pipa(m, Array.from({ length: 9 }, (_, i) => { const s = i * 0.85, r = 0.27 - i * 0.027; return [cos(s) * r, 0.1 + sin(s) * r * 0.86, -0.84 - 0.085 * sin((1 - r / 0.29) * PI / 2)]; }), [0.03, 0.05, 0.05, 0.03], w, { l: 6, p: 20 }); pipa(m, [[-0.4, 0.2, -0.8], [0.4, 0.04, -0.8]], [0.022, 0.022], '#e0b040', { l: 6, p: 1 }); bola(m, 0.06, '#e2452f', [0.42, 0.04, -0.8], { n: 9 }); },
};
/** Caping: anyaman bambu yang melengkung, dengan rusuk, tiga gelang, dan bibir yang dililit. */
export function caping(m, [a, b, tepi] = ['#f2cf76', '#dfb558', '#b98a3a']) {
  const y = (r) => 0.4 - 0.46 * r - 0.09 * r * r, garis = Array.from({ length: 11 }, (_, i) => { const r = 0.02 + (i / 10) * 1.02; return [r, y(r)]; }), W = [a, b].map((w) => [w, campurWarna(w, tepi, 0.45)]), dalam = [campurWarna(a, '#8a5a2a', 0.42), campurWarna(b, '#8a5a2a', 0.5)];
  // Bilahnya selang-seling ke arah melingkar dan ke arah tepi, seperti anyaman.
  const anyam = (n, w) => (i, j) => w[(i + j) % 2]; putar(m, garis, undefined, undefined, { n: 40, arahnya: 1, petak: anyam(40, [W[0][0], W[1][0]]) }); putar(m, garis.map(([r, t]) => [r, t - 0.03]), undefined, undefined, { n: 40, arahnya: -1, petak: anyam(40, dalam) });
  utuhkan(() => { for (const r of [0.36, 0.7]) cincin(m, r, 0.018, tepi, [0, y(r) + 0.004, 0], { n: 30, k: 5 }); }); cincin(m, 1.035, 0.034, tepi, [0, y(1.035) - 0.012, 0], { n: 40, k: 6, petak: (i) => (floor(i / 2) % 2 ? tepi : campurWarna(tepi, a, 0.4)) }); bola(m, [0.06, 0.05, 0.06], tepi, [0, 0.405, 0], { n: 9 }); bola(m, 0.028, '#e2452f', [0, 0.455, 0], { n: 7 });
}
/** Kerudung: menutup kepala dan membingkai muka. */
export function kerudung(m, w) {
  const gelap = gelapkan(w, 0.82), P = (a, k) => { const buka = 0.9 + 0.09 * cos(2 * a), t = campur(buka, PI, k), tebal = 1.1 + 0.07 * sin(k * PI) + 0.018 * sin(a * 6 + k * 4) * halus(k, 0.1, 0.5) * (1 - halus(k, 0.5, 0.92)), v = V(sin(t) * cos(a), sin(t) * sin(a), cos(t)); return [v.x * E[0] * tebal, v.y * E[1] * tebal * 1.03 + 0.015, v.z * E[2] * tebal - 0.01]; };
  jala(m, (u, v) => P(u * TAU, v), 32, 13, (v) => campurWarna(w, gelap, halus(-v.y, 0.24, 0.4))); pipa(m, Array.from({ length: 20 }, (_, i) => P((i / 20) * TAU, 0)), [0.042], w, { tertutup: true, p: 30, l: 7, arah: (t) => { const p = P(t * TAU, 0); return [p[0], p[1], 0.4]; } });
}

/* ===== Badan ===== */
/** Jari-jari badan setinggi y, sama dengan badan di tokoh.js. */
export const jari = (y) => 0.43 - (y - 0.46) * 0.2;
const BAHU = [[0.25, 1.045], [0.16, 1.075]];
/** Baju polos sampai pinggul. warna: kode warna atau fungsi (titik). baris: letak garis mendatarnya, supaya batas coraknya tajam. */
export function kaus(m, warna, { baris = [0.6, 0.76, 0.9], lebar = 0, bawah = 0.462, o } = {}) { putar(m, [[0.34 + lebar, bawah - 0.012], [jari(bawah) + lebar - 0.02, bawah - 0.016], ...[bawah, ...baris, 1.0].map((y) => [jari(y) + lebar, y]), ...BAHU], warna, undefined, { n: 30, arahnya: -1, perMuka: typeof warna === 'function', ...o }); }
export const pinggul = (m, w) => putar(m, [[0.2, 0.42], [0.36, 0.415], [0.392, 0.45], [0.385, 0.52], [0.34, 0.56]], w, undefined, { n: 26, arahnya: -1 });
/** Kain yang jatuh dari leher menutupi bahu. buka: lebar bukaannya di depan. */
export const mantel = (m, w, { atas = 1.16, bawah = 0.8, lebar = 0.55, buka = 0, lipat = 9, n = 34, t = [0, 0.14, 0.28, 0.44, 0.6, 0.76, 0.9, 0.99, 1], ...o } = {}) => jala(m, (u, q) => { const v = min(1, q / 0.99), dalam = q > 0.995 ? 0.94 : 1, a = PI / 2 + buka / 2 + u * (TAU - buka), k = halus(v, 0, 1), r = (campur(0.2, lebar, v ** 0.62) + 0.022 * sin(a * lipat) * v) * dalam; return [cos(a) * r, campur(atas, bawah, k * 0.55 + v * 0.45) + 0.025 * sin(a * lipat + 1) * v, sin(a) * r * 0.94]; }, n, t, w, { arahnya: -1, ...o });
/** Kain selempang: gelang pipih yang miring dari bahu ke pinggang, dengan simpul dan ujung yang menjuntai. */
export function selempang(m, [k, a] = ['#1f6b5c', '#f0d9a0'], tebal = 0.088) {
  const P = (t) => { const s = t * TAU, x = cos(s), y = 0.765 + x * 0.285, r = jari(y) + 0.035 + (x > 0.8 ? 0.02 : 0); return [x * r * (x > 0 ? 0.86 + 0.14 * (1 - x) : 1), y, sin(s) * r * 0.97]; }, silang = campurWarna(k, a, 0.28), corak = (i, j) => (j % 7 === 6 ? a : j % 7 === 3 ? silang : i % 4 === 1 ? silang : k);
  pipa(m, Array.from({ length: 24 }, (_, i) => P(i / 24)), [tebal], undefined, { tertutup: true, p: 56, l: 8, pipih: 0.36, arah: (t) => { const p = P(t); return [p[0], 0, p[2]]; }, petak: corak });
  m.di([-0.43, 0.52, 0.2, 0, -0.9, 0.1], () => { bola(m, 0.085, k, [0, 0, 0, 0, 0, 0, [1, 0.85, 0.7]], { n: 10 }); for (const [x, l] of [[-0.05, 0.27], [0.06, 0.32]]) pipa(m, [[0, -0.02, 0.01], [x, -l * 0.5, 0.05], [x * 1.5, -l, 0.03]], [0.04, 0.075, 0.09], undefined, { pipih: 0.22, p: 7, l: 8, arah: [0, 0, 1], petak: (i, j) => (j === 7 ? a : k) }); });
}
/** Renda bergelombang di ujung kain, setinggi y dengan jari-jari r. */
export const jumbai = (m, w, y, r, t, n = 14) => jala(m, (u, v) => { const a = u * TAU, g = cos(u * n * TAU) * 0.018; return [[r - 0.02, y + t], [r + 0.008 + g * 0.5, y + t * 0.6], [r + 0.03 + g, y - t * 0.4 + g * 0.5], [r - 0.02 + g, y - t * 0.4 + g * 0.5]].map(([q, h]) => [sin(a) * q, h, cos(a) * q])[Math.round(v * 3)]; }, n * 4, [0, 1 / 3, 2 / 3, 1], w, { arahnya: 1 });
/* Kaki. Titik nolnya setengah satuan di atas tanah, sama dengan tungkai di tokoh.js. s: -1 kiri, 1 kanan. */
export const celanaPendek = (m, w) => { m.di([0, -0.5, 0, 0, 0, 0, [1, 1, 1.06]], () => { putar(m, [[0.1, 0.345], [0.165, 0.336], [0.186, 0.35], [0.182, 0.45], [0.17, 0.54], [0.1, 0.6]], w, undefined, { n: 16, arahnya: -1 }); cincin(m, 0.18, 0.015, campurWarna(w, '#ffffff', 0.18), [0, 0.36, 0], { n: 16, k: 5 }); }); }, celanaPanjang = (m, w, kelim = campurWarna(w, '#ffffff', 0.18)) => m.di([0, -0.5, 0, 0, 0, 0, [1, 1, 1.06]], () => { putar(m, [[0.09, 0.118], [0.132, 0.11], [0.146, 0.125], [0.152, 0.25], [0.166, 0.4], [0.17, 0.54], [0.1, 0.6]], w, undefined, { n: 16, arahnya: -1 }); cincin(m, 0.144, 0.014, kelim, [0, 0.137, 0], { n: 16, k: 5 }); });
export const betis = (m, kulit) => pipa(m, [[0, 0, 0], [0, -0.2, 0.004], [0, -0.39, -0.012]], [0.108, 0.1, 0.082], kulit, { l: 10, p: 4 });
export const telapak = (m, kulit, s, y = 0) => { bola(m, 0.13, kulit, [0, -0.392 + y, 0.05, -0.05, 0, 0, [0.8, 0.5, 1.45]], { n: 12, t: 8 }); bola(m, 0.044, kulit, [s * -0.052, -0.408 + y, 0.222, 0, 0, 0, [1, 0.85, 1.05]], { n: 7, t: 5 }); for (const [i, z] of [[0, 0.222], [1, 0.206], [2, 0.184]]) bola(m, 0.029, kulit, [s * (0.008 + i * 0.043), -0.414 + y, z], { n: 6, t: 4 }); };
const TAPAK = (k) => { const S = new THREE.Shape(); S.moveTo(-0.095 * k, -0.17 * k); S.bezierCurveTo(-0.11 * k, -0.02, -0.15 * k, 0.12, -0.125 * k, 0.2 * k); S.bezierCurveTo(-0.09 * k, 0.3 * k, 0.09 * k, 0.3 * k, 0.125 * k, 0.2 * k); S.bezierCurveTo(0.15 * k, 0.12, 0.11 * k, -0.02, 0.095 * k, -0.17 * k); S.bezierCurveTo(0.07 * k, -0.235 * k, -0.07 * k, -0.235 * k, -0.095 * k, -0.17 * k); return S; };
/** Lembaran berbentuk telapak, dari tinggi y setebal t. */
export const sol = (m, w, y, t = 0.02, k = 1, z = 0) => pelat(m, TAPAK(k), t, w, [0, y, z, PI / 2, 0, 0], { tepi: 0.012, n: 5 });
export const jepitan = (m, w, s, y = 0) => { for (const k of SISI) pipa(m, [[s * -0.018, -0.425 + y, 0.2], [s * -0.018 + k * 0.03, -0.338 + y, 0.12], [k * 0.095, -0.38 + y, 0.01], [k * 0.108, -0.45 + y, -0.03]], [0.013, 0.022, 0.021, 0.016], w, { l: 6, p: 7 }); };
export const sandal = (m, w, s, tali = '#ffffff') => { sol(m, w, -0.468); jepitan(m, tali, s); };
/* Tangan berjari. Punggung tangannya ditebak dari arah lengannya, atau ditulis di isian ketiga: { punggung, tekuk, jari: 'dua' atau 'telunjuk' }. */
export function tangan(m, s, [siku, ujung, { punggung, tekuk, jari: tunjuk } = {}], { kulit, lengan, hasta = kulit, manset = gelapkan(lengan, 0.8) }) {
  const B = V(s * 0.28, 0.965, 0), K = V(...siku), U = V(...ujung), D = U.clone().sub(K).normalize(), t = K.clone().sub(B), panjang = hasta !== kulit, buntung = lengan === kulit, arahkan = (P, a, fn) => m.pada(new THREE.Matrix4().compose(P, new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), a), V(1, 1, 1)), fn);
  punggung ??= D.y > 0.35 ? [0.1 * s, -0.1, -1] : D.z > 0.72 ? [s * 0.9, 0.35, 0] : [s * 0.85, 0.2, -0.35]; tekuk ??= D.y > 0.35 ? 0.14 : D.z > 0.72 ? 0.55 : 0.6;
  if (panjang) { const A = K.clone().lerp(U, 0.66); pipa(m, [[s * 0.18, 0.975, 0], B.toArray(), siku, A.toArray()], [0.12, 0.135, 0.12, 0.128], hasta === lengan ? lengan : undefined, { l: 11, p: 9, tutup: [true, false], ...(hasta === lengan ? null : { petak: (i, j) => (j < 6 ? lengan : hasta) }) }); arahkan(A, D, () => { cincin(m, 0.115, 0.021, manset, undefined, { n: 14, k: 5 }); bola(m, [0.113, 0.01, 0.113], gelapkan(hasta, 0.4), [0, -0.014, 0], { n: 9, t: 4, ...MUKA }); }); pipa(m, [K.clone().lerp(U, 0.55).toArray(), U.clone().addScaledVector(D, -0.02).toArray()], [0.08, 0.068], kulit, { l: 9, p: 1 }); }
  else { const ke = B.clone().addScaledVector(t, 0.8), a = t.clone().normalize(); if (!buntung) { pipa(m, [[s * 0.18, 0.975, 0], B.toArray(), ke.toArray()], [0.12, 0.135, 0.15], lengan, { l: 11, p: 5, tutup: [true, false] }); arahkan(ke, a, () => { cincin(m, 0.14, 0.022, manset, undefined, { n: 16, k: 5 }); bola(m, [0.138, 0.01, 0.138], gelapkan(lengan, 0.45), [0, -0.02, 0], { n: 9, t: 4, ...MUKA }); }); } pipa(m, [(buntung ? V(s * 0.18, 0.985, 0) : B.clone().addScaledVector(t, 0.55)).toArray(), siku, U.clone().addScaledVector(D, -0.02).toArray()], buntung ? [0.115, 0.09, 0.07] : [0.088, 0.086, 0.07], kulit, { l: 10, p: 6 }); }
  const N = V(...punggung); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() < 0.01) N.set(s, 0, 0).addScaledVector(D, -s * D.x); N.normalize(); const X = V().crossVectors(D, N); m.pada(new THREE.Matrix4().makeBasis(X, D, N).setPosition(U), () => {
    bola(m, [0.102, 0.1, 0.066], kulit, [0, 0.045, 0], { n: 11, t: 7 }); const lurus = tunjuk === 'dua' ? [2, 3] : tunjuk === 'telunjuk' ? [3] : [];
    for (let j = 0; j < 4; j++) { const q = s > 0 ? j : 3 - j, k = lurus.includes(j) ? 0.04 : tunjuk ? 1.05 : tekuk, x = (q - 1.5) * 0.05, p = (0.105 - abs(j - 1.4) * 0.014) * (lurus.includes(j) ? 1.75 : 1), buka = lurus.length > 1 && k < 0.1 ? (j === 3 ? 1 : -1) * (s > 0 ? 0.05 : -0.05) : 0; pipa(m, [[x, 0.1, 0], [x * 1.18 + buka * 0.5, 0.1 + p * 0.55, -k * 0.03 - (k > 1 ? 0.03 : 0)], [x * 1.3 + buka, 0.1 + p * (1 - k * 0.45) - (k > 1 ? 0.06 : 0), -k * 0.1]], [0.033, 0.034, 0.03], kulit, { l: 6, p: 3 }); }
    pipa(m, tunjuk ? [[s * 0.06, 0.02, -0.02], [s * 0.09, 0.08, -0.06], [s * 0.03, 0.11, -0.095]] : [[s * 0.06, 0.02, -0.01], [s * 0.125, 0.06, -0.03], [s * 0.15, 0.115, -0.04 - tekuk * 0.04]], [0.038, 0.036, 0.03], kulit, { l: 6, p: 3 });
  });
}
/* Sarung dan kain batik yang melingkar sampai mata kaki. */
const GARIS_ROK = [[0.02, 0.075], [0.47, 0.068], [0.5, 0.085], [0.505, 0.11], [0.455, 0.34], [0.405, 0.56], [0.36, 0.6]], diRok = (u, v) => { const y = campur(0.12, 0.56, v), a = u * TAU, r = y < 0.34 ? campur(0.503, 0.455, (y - 0.11) / 0.23) : campur(0.455, 0.405, (y - 0.34) / 0.22); return [sin(a) * r, y, cos(a) * r]; };
/** warna: kode warna, { batik: [dasar, dasar lain, gelap, motif] }, atau { kotak: [a, b, gelap, terang] }. */
export function rokPanjang(m, warna) {
  if (warna?.kotak) { const y = [0.11, 0.17, 0.2, 0.215, 0.245, 0.32, 0.355, 0.37, 0.405, 0.47, 0.51, 0.525, 0.56], K = kotakKotak(warna.kotak); jala(m, (u, v) => { const t = y[Math.round(v * (y.length - 1))], a = u * TAU, r = t < 0.34 ? campur(0.505, 0.455, (t - 0.11) / 0.23) : campur(0.455, 0.405, (t - 0.34) / 0.22); return [sin(a) * r, t, cos(a) * r]; }, garisKotak(9), y.map((_, i) => i / (y.length - 1)), undefined, { petak: K }); putar(m, [[0.02, 0.075], [0.47, 0.068], [0.5, 0.085], [0.505, 0.11]], warna.kotak[2], undefined, { n: 36, arahnya: -1 }); return; }
  const w = warna?.batik ? warna.batik[0] : warna; putar(m, bulatkan(GARIS_ROK, 0.03, 1), w, undefined, { n: 30, arahnya: -1 }); if (warna?.batik) { cincin(m, 0.497, 0.022, warna.batik[3], [0, 0.1, 0], { n: 30, k: 5 }); kawung(m, diRok, { kolom: 16, baris: 3, v0: 0.05, v1: 0.92, warna: [warna.batik[3], warna.batik[1]], isian: false }); }
}
const alasKaki = (m, w, kulit) => { for (const s of SISI) { bola(m, 0.13, kulit, [s * 0.18, 0.1, 0.27, 0, 0, 0, [0.8, 0.5, 1.25]], { n: 11, t: 7 }); bola(m, 0.15, w, [s * 0.18, 0.04, 0.27, 0, 0, 0, [0.85, 0.28, 1.35]], { n: 11, t: 6 }); } };
/** Sama dengan kerangka() di tokoh.js. baju dan rok boleh berupa { batik } atau { kotak }. */
export function kerangka(m, { kulit = '#d9955c', baju = '#e2452f', lengan = baju, celana = '#3d5a80', kakinya = kulit, sandal: alas = '#2f7fd0', langkah = 0, rok = null, tangan: T = [], kepala: miring = [], raut, badan, atas, tubuh, tungkai, hasta = kulit, manset }, ada) {
  if (!rok) SISI.forEach((s, i) => ada(`kaki${i}`) && m.di([s * 0.18, 0.5, 0, s * langkah, 0, 0], () => { if (tungkai) return tungkai(m, s); if (kakinya === kulit) { celanaPendek(m, celana); betis(m, kulit); } else celanaPanjang(m, celana); telapak(m, kulit, s); sandal(m, alas, s); })); else if (ada('badan')) { rokPanjang(m, rok); alasKaki(m, alas, kulit); }
  if (ada('badan')) { if (tubuh) tubuh(m); else { if (!rok) pinggul(m, celana); const w = baju?.batik ? baju.batik[0] : baju; kaus(m, w); if (baju?.batik) kawung(m, (u, v) => { const y = campur(0.5, 0.96, v), a = u * TAU; return [sin(a) * jari(y), y, cos(a) * jari(y)]; }, { kolom: 14, baris: 3, warna: [baju.batik[3], baju.batik[1]], isian: false }); } pipa(m, [[0, 0.98, 0], [0, 1.14, 0]], [0.13, 0.125], gelapkan(kulit, 0.9), { l: 10, p: 1 }); badan?.(m); }
  SISI.forEach((s, i) => { if (ada(`tangan${i}`)) tangan(m, s, T[i] || [[s * 0.53, 0.74, 0.07], [s * 0.64, 0.545, 0.22]], { kulit, lengan: lengan?.batik ? lengan.batik[0] : lengan, hasta, manset }); });
  if (ada('kepala')) m.di([0, 1.52, 0, ...(miring.length ? miring : [0, 0, 0]), 1.16], () => { kepala(m, kulit, raut?.pipi); muka(m, { kulit, ...raut }); atas?.(m); });
}

/* ===== Tetangga ===== */
/** Ibu berkerudung dengan baju dan kain batik. dasar: orang() dari tokoh.js, warna: daftar warna tokoh.js. */
export const ibu = (orang, W) => (m, { kerudung: k = '#ef7f9a', batik = ['#3b4f9c', '#4a62b8', '#2f3f86', '#f0c868'], ...o } = {}) => orang(m, { kulit: W.langsat, baju: { batik }, lengan: batik[0], hasta: batik[0], manset: batik[3], rok: { batik }, sandal: '#7a4a2c', raut: { mulut: 'o', alis: null }, ...o, badan: (m) => mantel(m, k), atas: (m) => kerudung(m, k) });
/** Bapak yang jaga malam: berkemeja, berselimut sarung, dan berkupluk. */
export const peronda = (orang, W) => (m, o = {}) => orang(m, { kulit: W.sawo, baju: '#4d6a57', lengan: '#4d6a57', hasta: '#4d6a57', manset: '#3d5747', rok: '#4a4f66', sandal: '#3a2a22', raut: { mata: 'merem', mulut: 'senyum', kumis: '#33272a' }, ...o,
  badan(m) { for (const y of [0.62, 0.76, 0.9]) bola(m, 0.026, '#e8c98a', [0, y, jari(y) + 0.004], { n: 7 }); const u = garisKotak(6), v = garisKotak(2.5).filter((x) => x <= 1.001); mantel(m, undefined, { atas: 1.13, bawah: 0.48, lebar: 0.6, buka: 1.15, lipat: 7, n: u.map((x) => x / u.at(-1)), t: [...v.map((x) => (x / v.at(-1)) * 0.99), 1], petak: kotakKotak(['#7a2f3a', '#8f3a46', '#5f2430', '#e8c98a']) }); },
  atas(m) { const k = '#2f6f8c'; for (const s of SISI) for (const y of [0.1, -0.02]) pipa(m, [di(s * 1.3, y + 0.08, 0.01), di(s * 1.34, y - 0.07, 0.014)], [0.05, 0.02], '#33272a', { pipih: 0.5, p: 2, l: 6, arah: [s, 0, 0] }); kupluk(m, [k, '#3a82a2', '#25596f']); for (let i = 0; i < 9; i++) { const a = i * 2.4; bola(m, 0.062, i % 2 ? '#fff6e4' : '#f1e2c8', [cos(a) * 0.05, 0.68 + sin(i * 1.7) * 0.045, sin(a) * 0.05], { n: 7, t: 5 }); } } });
/** Topi rajut yang rapat di kepala: dua warna berselang, dan lipatan di tepinya. */
export function kupluk(m, [a, b, lipatan], y = 0.2, tebal = 0.09) { tempurung(m, undefined, y, tebal, { n: 34, petak: (i) => (i % 2 ? a : b) }); pita(m, y, lipatan, 0.075, { pipih: 0.7 }); }
/** Tepi helm: terbuka di depan, dan menutup sampai bawah telinga di samping serta belakang. */
export const pinggirHelm = (s) => campur(0.27, -0.12, halus(abs(s), 0.72, 1.05));
/** Gelang kain yang melingkari kepala setinggi y. */
export const pita = (m, y, w, r = 0.075, { pipih = 0.6, n = 36, luar = 0.05, titik = 18, ...o } = {}) => { const P = (t, l) => { const a = ((t * TAU + PI) % TAU) - PI; return dimuka(a, typeof y === 'function' ? y(a) : y, l); }; return pipa(m, Array.from({ length: titik }, (_, i) => P(i / titik, luar).p.toArray()), [r], w, { tertutup: true, p: n, l: 7, pipih, arah: (t) => { const q = P(t).n; return [q.x, 0, q.z]; }, ...o }); };
export { gelapkan };
