// Tokoh pemain untuk percobaan gaya: ukuran, warna, dan bajunya sama dengan yang di game, hanya bentuknya dibuat lebih rinci.
// R: Rakit dari rakit.js. Telapak di y = 0, menghadap +z. Kepala berpusat di y = 1,52 dan diperbesar 1,16, sama seperti kerangka() di src/tokoh.js.
import * as THREE from 'three'; import { V, halus, campur, bulatkan } from './rakit.js';
const { PI, sin, cos, abs, sqrt, floor, atan2 } = Math, TAU = PI * 2, SISI = [-1, 1];
export const SENDI = { badan: [0, 0, 0], kaki0: [-0.18, 0.62, 0], kaki1: [0.18, 0.62, 0], tangan0: [-0.27, 0.95, 0], tangan1: [0.27, 0.95, 0], kepala: [0, 1.1, 0] };
export const WARNA = { kulit: '#d9955c', gelap: '#c47c47', pipi: '#ee7f68', rambut: '#33211e', kaus: '#f4efe0', merah: '#e2452f', celana: '#37506e', sandal: '#2f9bd8', hijau: '#1f6b5c', kuning: '#f0d9a0', jerami: '#f2cf76', jerami2: '#dfb558', tepi: '#b98a3a' };
const campurWarna = (a, b, k) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString();

/* Kepala: elips yang pipinya sedikit lebih penuh. */
const E = [0.605, 0.526, 0.56], pipiPenuh = (v) => { const k = halus(-v.y, 0.02, 0.3) * (1 - halus(-v.y, 0.34, 0.52)); v.x *= 1 + 0.035 * k; v.z *= 1 + 0.02 * k; if (v.y < -0.4) v.y = -0.4 + (v.y + 0.4) * 0.8; };
/** Letak di permukaan kepala. a: putaran dari depan, y: tingginya. */
export function dimuka(a, y, luar = 0) { const s = sqrt(Math.max(0, 1 - (y / E[1]) ** 2)), p = V(sin(a) * E[0] * s, y, cos(a) * E[2] * s); pipiPenuh(p); const n = V(p.x / E[0] ** 2, p.y / E[1] ** 2, p.z / E[2] ** 2).normalize(); return { p: p.addScaledVector(n, luar), n }; }
const tempel = (R, a, y, luar, fn, putar = 0) => { const { p, n } = dimuka(a, y, luar), X = V(0, 1, 0).cross(n).normalize(), Y = V().crossVectors(n, X); R.di(new THREE.Matrix4().makeBasis(X, Y, n).setPosition(p).multiply(new THREE.Matrix4().makeRotationZ(putar)), fn); };

/** rambutnya dan topinya: fungsi pengganti rambut dan caping. mata: bulat atau merem. mulut: tawa atau senyum. Dipakai juga oleh warga.js. */
export function kepala(R, { rias, rambutnya = rambut, topinya = caping, mata = 'bulat', mulut = 'tawa', alis = true, kumis, lentik } = {}) {
  const W = WARNA, d = R.datar;
  R.bola(1, 'kulit', (v) => { if (d) return W.kulit; let k = 0; for (const s of SISI) { const { p } = dimuka(s * 0.68, -0.15); k = Math.max(k, 1 - halus(v.distanceTo(p), 0.03, 0.17)); } return campurWarna(W.kulit, W.pipi, k * (rias ? 0.85 : 0.75)); }, [0, 0, 0], { n: d ? 21 : 40, perMuka: d, bentuk: (v) => { v.set(v.x * E[0], v.y * E[1], v.z * E[2]); pipiPenuh(v); } });
  for (const s of SISI) { R.bola(0.115, 'kulit', W.kulit, [s * 0.605, -0.05, -0.02, 0, s * -0.35, 0, [0.5, 1.12, 0.82]], { n: 14 }); R.bola(0.07, 'kulit', W.gelap, [s * 0.645, -0.05, 0.004, 0, s * -0.35, 0, [0.4, 1.05, 0.8]], { n: 10 }); if (d) tempel(R, s * 0.7, -0.15, 0.002, () => R.bola(0.092, 'pipi', W.pipi, [0, 0, 0, 0, 0, 0, [1.15, 0.72, 0.16]], { n: 14 })); }
  tempel(R, 0, -0.075, -0.012, () => R.bola(0.052, 'kulit', d ? W.gelap : campurWarna(W.kulit, W.pipi, 0.35), [0, 0, 0, 0, 0, 0, [1.15, 0.85, 0.8]], { n: 12 }));
  // Mata: bola mata gelap, selaput cokelat di bawahnya, dan dua pantulan cahaya.
  if (mata === 'merem') for (const s of SISI) R.pipa([-0.1, 0, 0.1].map((x) => dimuka(s * 0.385 + x * 1.6, x ? -0.01 : 0.05, 0.004).p.toArray()), [0.012, 0.022, 0.012], 'alis', '#1c1114', { m: 8, n: 7, pipih: 0.6 });
  else for (const s of SISI) tempel(R, s * 0.385, 0.01, -0.006, () => {
    R.bola(1, 'mata', (v) => campurWarna('#140c10', '#7a4524', halus(-v.y, 0.15, 0.95) * 0.9), [0, 0, 0, 0, 0, 0, [0.098, 0.148, 0.042]], { n: 24, perMuka: false });
    R.bola(0.037, 'pantul', '#ffffff', [0.028, 0.064, 0.034, 0, 0, 0, [1, 1.1, 0.45]], { n: 12 }); R.bola(0.017, 'pantul', '#ffffff', [-0.03, -0.062, 0.034, 0, 0, 0, [1, 1, 0.45]], { n: 9 });
  });
  if (lentik) for (const s of SISI) for (const [a, y, b, z] of [[0.52, 0.075, 0.6, 0.12], [0.54, 0.03, 0.635, 0.05]]) R.pipa([dimuka(s * a, y, 0.012).p.toArray(), dimuka(s * b, z, 0.016).p.toArray()], [0.013, 0.004], 'alis', '#1c1114', { m: 3, n: 6 });
  if (kumis) for (const s of SISI) R.pipa([[0.015, -0.145], [0.13, -0.15], [0.27, -0.2], [0.34, -0.165]].map(([a, y]) => dimuka(s * a, y, 0.022).p.toArray()), [0.03, 0.042, 0.03, 0.006], 'rambut', kumis, { pipih: 0.6, m: 9, n: 9 });
  if (alis) for (const s of SISI) { const T = [[0.2, 0.205], [0.36, 0.245], [0.56, 0.205]].map(([a, y]) => dimuka(s * a, y, 0.006).p.toArray()); R.pipa(T, [0.016, 0.026, 0.01], 'alis', W.rambut, { pipih: 0.6, m: 8, n: 8, arah: [0, 0, 1] }); }
  // Mulut tertawa: rongga, gigi, dan lidah, melengkung mengikuti muka.
  if (mulut === 'senyum') R.pipa([[-0.17, -0.215], [-0.09, -0.25], [0, -0.262], [0.09, -0.25], [0.17, -0.215]].map(([a, y]) => dimuka(a, y, 0.003).p.toArray()), [0.007, 0.014, 0.016, 0.014, 0.007], 'alis', '#4a1c1c', { m: 12, n: 7, pipih: 0.7 });
  const lengkung = (g) => g; if (mulut === 'tawa') tempel(R, 0, -0.2, 0.004, () => { const bibir = new THREE.Shape(); bibir.moveTo(-0.135, 0.045); bibir.quadraticCurveTo(0, 0.012, 0.135, 0.045); bibir.bezierCurveTo(0.135, -0.07, 0.06, -0.115, 0, -0.115); bibir.bezierCurveTo(-0.06, -0.115, -0.135, -0.07, -0.135, 0.045); lengkung(R.pelat(bibir, 0.004, 'mulut', '#7b1d24', [0, 0, -0.012], { tepi: 0.006 })); const gigi = new THREE.Shape(); gigi.moveTo(-0.112, 0.034); gigi.quadraticCurveTo(0, 0.006, 0.112, 0.034); gigi.lineTo(0.098, 0.0); gigi.quadraticCurveTo(0, -0.022, -0.098, 0.0); R.pelat(gigi, 0.004, 'gigi', '#fffaf0', [0, 0, 0.001], { tepi: 0.003 }); R.bola(0.058, 'lidah', '#f0707a', [0, -0.076, -0.006, 0, 0, 0, [1.1, 0.55, 0.32]], { n: 12 }); });
  rambutnya(R); topinya?.(R);
}
/* Rambut: tempurung yang tepinya bergelombang, lalu helai-helai besar yang meruncing. */
export function rambut(R) {
  const W = WARNA, h = W.rambut, w = (v) => (R.datar ? h : campurWarna(h, '#5a3a30', halus(v.y, 0.1, 0.5) * 0.4)), tepi = (a) => { const b = abs(a); return campur(campur(campur(0.27, -0.13, halus(b, 0.82, 1.02)), 0.12, halus(b, 1.2, 1.42)), -0.33, halus(b, 1.72, 2.1)); };
  R.jala((u, v) => { const a = (u * 2 - 1) * PI, y0 = tepi(a), y = campur(0.5255, y0, v ** 0.8), { p, n } = dimuka(a, y, 0.055 * halus(v < 0.96 ? 1 : 0, 0, 1)); return p.addScaledVector(n, v > 0.96 ? -0.01 : 0).toArray(); }, 44, 9, 'rambut', w, {});
  const helai = (a, y, a2, y2, r, naik = 0.07) => { const P = [0, 0.4, 0.75, 1].map((t) => dimuka(campur(a, a2, t), campur(y, y2, t), campur(0.035, naik, sin(t * PI * 0.8))).p.toArray()), t = (a + a2) / 2, N = dimuka(t, (y + y2) / 2).n.toArray(); R.pipa(P, [r * 0.75, r, r * 0.62, 0.006], 'rambut', w, { pipih: 0.42, m: 9, n: 10, arah: N }); };
  helai(-0.7, 0.36, -0.86, 0.1, 0.1); helai(-0.34, 0.4, -0.58, 0.12, 0.12); helai(0.02, 0.41, -0.24, 0.145, 0.125, 0.085); helai(0.3, 0.4, 0.16, 0.2, 0.1); helai(0.42, 0.4, 0.6, 0.13, 0.125, 0.08); helai(0.74, 0.36, 0.93, 0.08, 0.1);
  for (const s of SISI) { helai(s * 1.05, 0.12, s * 1.08, -0.2, 0.075, 0.05); helai(s * 1.75, -0.02, s * 1.8, -0.32, 0.1, 0.06); } for (let i = 0; i < 6; i++) { const a = 2.12 + (i / 5) * (TAU - 4.24); helai(a, -0.1, a + (i - 2.5) * 0.03, -0.42 - (i % 2) * 0.04, 0.125, 0.06); }
}
/* Caping: anyaman bambu yang melengkung, dengan rusuk, tiga gelang, dan bibir yang dililit. */
export const TOPI = [0, 0.42, -0.188, -0.34, 0, 0, 0.84];
export function caping(R) {
  const W = WARNA, d = R.datar, y = (r) => 0.4 - 0.46 * r - 0.09 * r * r, garis = []; for (let i = 0; i <= 9; i++) { const r = 0.03 + (i / 9) * 1.01; garis.push([r, y(r)]); }
  R.di(TOPI, () => {
    const anyam = (v, n, i) => { const a = floor((atan2(v.x, v.z) / TAU + 0.5) * 24), r = floor(Math.hypot(v.x, v.z) * 9); return (a + r) % 2 ? W.jerami : W.jerami2; };
    R.putar([...garis].reverse(), 'caping', d ? anyam : '#ffffff', undefined, { n: d ? 24 : 48 }); R.putar(garis.map(([r, y]) => [r, y - 0.028]), 'capingDalam', d ? (v) => campurWarna(anyam(v), '#8a5a2a', 0.35) : '#ffffff', undefined, { n: d ? 24 : 48 });
    if (d) for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; R.pipa([0.06, 0.5, 1.02].map((r) => [sin(a) * r, y(r) + 0.006, cos(a) * r]), [0.012, 0.014], 'capingTepi', W.tepi, { n: 5, m: 4, pipih: 0.7, arah: [0, 1, 0] }); }
    for (const r of [0.36, 0.7]) R.cincin(r, 0.016, 'capingTepi', W.tepi, [0, y(r) + 0.004, 0, PI / 2, 0, 0], { n: 36, k: 6 }); R.cincin(1.035, 0.03, 'capingTepi', d ? (v) => (floor((atan2(v.y, v.x) / TAU + 0.5) * 36) % 2 ? W.tepi : campurWarna(W.tepi, W.jerami, 0.45)) : W.tepi, [0, y(1.035) - 0.012, 0, PI / 2, 0, 0], { n: 52, k: 8, perMuka: true });
    R.bola(0.055, 'capingTepi', W.tepi, [0, 0.405, 0, 0, 0, 0, [1, 0.8, 1]], { n: 12 }); R.bola(0.028, 'capingTepi', W.merah, [0, 0.455, 0], { n: 9 });
  });
}
/* Badan: kaus bergaris yang agak longgar, kerah, dan sarung yang diselempangkan. */
export const jari = (y) => 0.42 - (y - 0.46) * 0.2 + 0.022 * sin(((y - 0.46) / 0.6) * PI);
export function badan(R) {
  const W = WARNA, d = R.datar, y = [0.462, 0.5, 0.555, 0.6, 0.645, 0.7, 0.755, 0.785, 0.83, 0.875, 0.93, 0.98, 1.02], g = [[0.36, 0.452], [0.405, 0.447], ...y.map((v) => [jari(v), v]), [0.24, 1.055], [0.17, 1.075]];
  R.pipa([[0, 0.98, 0], [0, 1.14, 0]], [0.13, 0.125], 'kulit', W.gelap, { m: 3, n: 14 });
  R.di([0, 0, 0, 0, 0, 0, [1, 1, 0.94]], () => { R.putar(g, 'kaus', (v) => ((v.y > 0.555 && v.y < 0.645) || (v.y > 0.785 && v.y < 0.875) ? W.merah : W.kaus), undefined, { n: d ? 18 : 40, perMuka: true }); R.cincin(0.185, 0.028, 'kaus', W.merah, [0, 1.07, 0, PI / 2, 0, 0], { n: 24, k: 8 }); R.putar(bulatkan([[0.2, 0.42], [0.375, 0.42], [0.395, 0.5], [0.36, 0.56]], 0.03), 'celana', W.celana, undefined, { n: d ? 18 : 36 }); });
  // Kain selempang: gelang pipih yang miring dari bahu ke pinggang, dengan simpul dan ujung yang menjuntai.
  const P = (t, luar = 0) => { const a = t * TAU, x = cos(a), y = 0.765 + x * 0.285, r = jari(y) + 0.03 + luar + (x > 0.8 ? 0.02 : 0); return [x * r * (x > 0 ? 0.86 + 0.14 * (1 - x) : 1), y, sin(a) * r * 0.95]; }, N = 28; R.pipa(Array.from({ length: N }, (_, i) => P(i / N)), [0.088, 0.088], 'kain', d ? (v) => { const a = floor((atan2(v.z, v.x) / TAU + 0.5) * 28); return a % 3 === 2 ? W.kuning : W.hijau; } : '#ffffff', { tertutup: true, m: d ? 46 : 80, n: 10, pipih: 0.34, arah: (t) => { const p = P(t); return [p[0], 0, p[2]]; } });
  R.di([-0.42, 0.52, 0.2, 0, -0.9, 0.1], () => { R.bola(0.085, 'kain', d ? W.hijau : '#ffffff', [0, 0, 0, 0, 0, 0, [1, 0.85, 0.7]], { n: 14 }); for (const [x, k, l] of [[-0.05, 0.3, 0.27], [0.06, -0.22, 0.32]]) R.pipa([[0, -0.02, 0.01], [x, -l * 0.5, 0.05], [x * 1.5, -l, 0.03]], [0.04, 0.075, 0.09], 'kain', d ? (v) => (v.y < -0.18 && v.y > -0.24 ? W.kuning : W.hijau) : '#ffffff', { pipih: 0.22, m: 7, n: 10, arah: [0, 0, 1] }); });
}
/* Kaki: celana pendek, betis, dan sandal jepit. */
export function kaki(R, s) {
  const W = WARNA, d = R.datar, x = s * 0.18; R.di([x, 0, 0, 0, 0, 0, [1, 1, 1.06]], () => { R.putar(bulatkan([[0.1, 0.345], [0.172, 0.335], [0.186, 0.345], [0.182, 0.45], [0.17, 0.54], [0.1, 0.6]], 0.014), 'celana', W.celana, undefined, { n: d ? 12 : 26 }); R.cincin(0.182, 0.014, 'celana', '#5b7594', [0, 0.356, 0, PI / 2, 0, 0], { n: 24, k: 6 }); });
  R.pipa([[x, 0.42, 0], [x, 0.26, 0.004], [x, 0.11, -0.012]], [0.105, 0.1, 0.082], 'kulit', W.kulit, { n: d ? 9 : 16, m: 6 }); R.di([x, 0, 0, 0, s * 0.12, 0], () => {
    R.bola(0.13, 'kulit', W.kulit, [0, 0.108, 0.05, -0.05, 0, 0, [0.8, 0.5, 1.45]], { n: 18 }); R.bola(0.044, 'kulit', W.kulit, [s * -0.052, 0.092, 0.222, 0, 0, 0, [1, 0.85, 1.05]], { n: 10 }); for (const [i, z] of [[0, 0.222], [1, 0.206], [2, 0.184]]) R.bola(0.029, 'kulit', W.kulit, [s * (0.008 + i * 0.043), 0.086, z], { n: 9 });
    const tapak = (k) => { const S = new THREE.Shape(); S.moveTo(-0.095 * k, -0.17 * k); S.bezierCurveTo(-0.11 * k, -0.02, -0.15 * k, 0.12, -0.125 * k, 0.2 * k); S.bezierCurveTo(-0.09 * k, 0.3 * k, 0.09 * k, 0.3 * k, 0.125 * k, 0.2 * k); S.bezierCurveTo(0.15 * k, 0.12, 0.11 * k, -0.02, 0.095 * k, -0.17 * k); S.bezierCurveTo(0.07 * k, -0.235 * k, -0.07 * k, -0.235 * k, -0.095 * k, -0.17 * k); return S; };
    R.pelat(tapak(1), 0.02, 'sandal', W.sandal, [0, 0.032, 0, PI / 2, 0, 0], { tepi: 0.012 }); R.pelat(tapak(0.96), 0.004, 'sandal', '#bfe6f7', [0, 0.05, 0, PI / 2, 0, 0], { tepi: 0.006 });
    for (const k of SISI) R.pipa([[s * -0.018, 0.075, 0.2], [s * -0.018 + k * 0.03, 0.162, 0.12], [k * 0.095, 0.12, 0.01], [k * 0.108, 0.05, -0.03]], [0.013, 0.021, 0.02, 0.016], 'karet', '#ffffff', { n: 8, m: 10 });
  });
}
/* Tangan: lengan kaus yang longgar, lengan, lalu telapak dengan empat jari dan jempol. pose: [siku, telapak, arah punggung tangan, tekukan jari]. */
export const POSE = { 0: [[-0.55, 0.98, 0.1], [-0.72, 1.3, 0.24], [0.1, -0.2, -1], 0.12], 1: [[0.5, 0.74, 0.05], [0.63, 0.55, 0.2], [0.85, 0.2, -0.35], 0.6] };
/** panjang: lengan bajunya sampai pergelangan, dan ini nama bahannya. */
export function tangan(R, i, { pose = POSE, panjang } = {}) {
  const W = WARNA, d = R.datar, s = i ? 1 : -1, [siku, ujung, punggung, tekuk] = pose[i], B = [s * 0.25, 0.96, 0], K = V(...siku), U = V(...ujung), t = K.clone().sub(V(...B)), lengan = V(...B).addScaledVector(t, 0.8);
  if (panjang) { const A = K.clone().lerp(U, 0.62), a = U.clone().sub(K).normalize(); R.pipa([[s * 0.17, 0.97, 0], B, siku, A.toArray()], [0.125, 0.135, 0.118, 0.125], panjang, W.kaus, { n: 16, m: 10, tutup: [true, false] }); R.di(new THREE.Matrix4().compose(A, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), a), V(1, 1, 1)), () => { R.cincin(0.112, 0.02, panjang, W.merah, undefined, { n: 20, k: 7 }); R.bola(0.112, 'gelap', '#6a4a4a', [0, 0, -0.02, 0, 0, 0, [1, 1, 0.05]], { n: 10 }); }); }
  else R.pipa([[s * 0.17, 0.97, 0], B, lengan.toArray()], [0.125, 0.135, 0.15], 'kaus', W.kaus, { n: d ? 9 : 18, m: 6, tutup: [true, false] }); const a = t.clone().normalize(); if (!panjang) R.di(new THREE.Matrix4().compose(lengan, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), a), V(1, 1, 1)), () => { R.cincin(0.138, 0.022, 'kaus', W.merah, undefined, { n: 24, k: 8 }); R.bola(0.138, 'gelap', '#8a6a5a', [0, 0, -0.03, 0, 0, 0, [1, 1, 0.05]], { n: 12 }); });
  const D = U.clone().sub(K).normalize(); if (panjang) R.pipa([K.clone().lerp(U, 0.5).toArray(), U.clone().addScaledVector(D, -0.02).toArray()], [0.08, 0.068], 'kulit', W.kulit, { n: 14, m: 4 }); else R.pipa([V(...B).addScaledVector(t, 0.55).toArray(), siku, U.clone().addScaledVector(D, -0.02).toArray()], [0.088, 0.086, 0.07], 'kulit', W.kulit, { n: d ? 8 : 16, m: 8 });
  const N = V(...punggung).addScaledVector(D, -V(...punggung).dot(D)).normalize(), X = V().crossVectors(D, N); R.di(new THREE.Matrix4().makeBasis(X, D, N).setPosition(U), () => {
    R.bola(0.1, 'kulit', W.kulit, [0, 0.045, 0, 0, 0, 0, [1.02, 1, 0.66]], { n: 18 }); for (let j = 0; j < 4; j++) { const x = (j - 1.5) * 0.05, p = 0.105 - abs(j - 1.6) * 0.014, z = -tekuk; R.pipa([[x, 0.1, 0], [x * 1.18, 0.1 + p * 0.55, z * 0.03], [x * 1.3, 0.1 + p * (1 - tekuk * 0.45), z * 0.1]], [0.033, 0.034, 0.03], 'kulit', W.kulit, { n: 8, m: 5 }); }
    const j = -s * Math.sign(X.x || 1) * (i ? -1 : 1); R.pipa([[j * 0.06, 0.02, -0.01], [j * 0.125, 0.06, -0.03], [j * 0.15, 0.115, -0.04 - tekuk * 0.04]], [0.038, 0.036, 0.03], 'kulit', W.kulit, { n: 8, m: 5 }); });
}
export function tokoh(R, o = {}) { R.bagian('badan', () => badan(R)); for (const i of [0, 1]) { R.bagian(`kaki${i}`, () => kaki(R, i ? 1 : -1)); R.bagian(`tangan${i}`, () => tangan(R, i, o)); } R.bagian('kepala', () => R.di([0, 1.52, 0, 0, 0, 0, 1.16], () => kepala(R, o))); return R; }
