// Bentuk ternaknya: ayam, kambing, dan sapi, tiap corak, jantan, betina, dan anaknya. Semuanya menghadap +z dan berdiri di tanah.
// Satu ekor satu bentuk utuh. Kepala, kaki, ekor, sayap, dan matanya diberi tanda sendi, lalu digerakkan kartu grafis, jadi tiga puluh ekor tetap ringan digambar.
import * as THREE from 'three'; import { BAHAN, Model, nada } from '../bentuk.js'; import { ternak } from '../gaya/hewan.js'; import { KOMIK } from '../gaya/mutu.js';
const { sin, cos, PI, abs, floor } = Math, P2 = PI / 2, SISI = [-1, 1], HITAM = '#2b2026', EMAS = '#f2a83a', PIPI = '#f0958c';
/** Besar modelnya di planet, dan tinggi kakinya, yang dilipat waktu duduk. */
export const UKUR = { ayam: 0.56, kambing: 0.62, sapi: 0.62 }, KAKI = { ayam: 0.17, kambing: 0.32, sapi: 0.4 }, TINGGI = { ayam: 0.62, kambing: 0.86, sapi: 1.08 };
/* Tanda sendinya. 0 badan, 1 kepala, 2 dan 3 kaki yang melangkah bergantian, 4 ekor, 5 dan 6 sayap kiri dan kanan, 7 mata. y dan z: letak engselnya, a: tinggi tengah matanya, atau jarak engsel sayap dari tengah. */
const SENDI = { badan: 0, kepala: 1, kakiA: 2, kakiB: 3, ekor: 4, sayap0: 5, sayap1: 6, mata: 7 };
const bagian = (m, nama, y, z, fn, a = 0) => { const dari = m.p.length / 3; fn(); (m.sendi ||= []).push({ dari, sampai: m.p.length / 3, isi: [SENDI[nama], y, z, a] }); };
const acakTitik = (t, k = 1) => { const x = sin(floor(t.x * 9 * k) * 12.9 + floor(t.y * 9 * k) * 78.2 + floor(t.z * 9 * k) * 37.7) * 43758.5; return x - floor(x); };

/* Warna tiap corak. utama: warna badan, atau fungsi (tengah muka) => warna. */
const AYAM = {
  kampung: { b: { badan: '#c4803f', dada: '#e2ab6b', ekor: '#5b3a2a', sayap: '#9c5f30' }, j: { badan: '#b8431f', dada: '#e9952f', ekor: '#1f5a4c', sayap: '#7a2a1c', leher: '#f2b03c' }, jengger: '#e2352f', kaki: EMAS, anak: ['#f2c65a', '#a9743c'] },
  putih: { b: { badan: '#fff4de', dada: '#ffffff', ekor: '#efe0c4', sayap: '#f6e8cf' }, j: { badan: '#fff6e6', dada: '#ffffff', ekor: '#e6d8c2', sayap: '#f3e4ca', leher: '#ffe9b8' }, jengger: '#e2352f', kaki: EMAS, anak: ['#ffe27a', '#ffd257'] },
  blorok: { totol: ['#f7efe2', '#4a4650', '#c9c2bd'], jengger: '#e2352f', kaki: '#e8a24a', anak: ['#c9bfae', '#6b6470'] },
  cemani: { b: { badan: '#35323f', dada: '#423e4d', ekor: '#2a2833', sayap: '#2e2b37' }, j: { badan: '#33303d', dada: '#443f52', ekor: '#2f4a55', sayap: '#2b2934', leher: '#4a4560' }, jengger: '#57475c', kaki: '#46414f', anak: ['#4d4958', '#37343f'] },
};
function mata(m, x, y, z, r, engsel, warna = HITAM) { for (const s of SISI) bagian(m, 'mata', ...engsel, () => { m.kotak(r * 0.5, r * 1.25, r, warna, [s * x, y, z], { beda: 0 }); m.kotak(r * 0.52, r * 0.42, r * 0.42, '#ffffff', [s * (x + r * 0.03), y + r * 0.34, z + r * 0.2], { beda: 0 }); }, y); }
function ayam(m, v, k, anak) {
  const C = AYAM[v], totol = C.totol && ((t) => C.totol[floor(acakTitik(t, 1.4) * 3)]), W = C[k] || { badan: totol, dada: totol, ekor: totol, sayap: totol, leher: totol }, merah = C.jengger, kuning = v === 'cemani' ? '#4a4452' : EMAS;
  if (anak) { const [a, b] = C.anak; for (const [i, s] of SISI.entries()) bagian(m, i ? 'kakiB' : 'kakiA', 0.2, 0, () => { m.kotak(0.045, 0.2, 0.045, C.kaki, [s * 0.09, 0.1, 0]); m.kotak(0.11, 0.03, 0.15, C.kaki, [s * 0.09, 0.015, 0.04]); }); m.batu(0.27, (t) => (t.y > 0.12 && abs(t.x) < 0.12 ? b : a), [0, 0.4, 0, 0, 0, 0, [0.95, 0.9, 1.05]], { rinci: 1 }); for (const [i, s] of SISI.entries()) bagian(m, `sayap${i}`, 0.46, 0, () => m.batu(0.13, b, [s * 0.25, 0.4, -0.02, 0, 0, s * 0.2, [0.4, 0.8, 1.15]], { rinci: 0 }), 0.22); bagian(m, 'ekor', 0.46, -0.2, () => m.tabung(0, 0.09, 0.18, 5, b, [0, 0.48, -0.28, -1.0, 0, 0])); const e = [0.6, 0.1]; bagian(m, 'kepala', ...e, () => { m.batu(0.24, (t) => (t.y > 0.13 && abs(t.x) < 0.1 ? b : a), [0, 0.76, 0.12], { rinci: 1 }); m.tabung(0, 0.06, 0.12, 4, EMAS, [0, 0.72, 0.38, P2, 0, 0]); for (const s of SISI) m.batu(0.045, PIPI, [s * 0.17, 0.68, 0.26], { rinci: 0, beda: 0 }); m.tabung(0, 0.03, 0.1, 4, b, [0, 1.0, 0.08, 0.4, 0, 0]); }); mata(m, 0.19, 0.78, 0.24, 0.09, e); return; }
  const jago = k === 'j', naik = jago ? 0.06 : 0; for (const [i, s] of SISI.entries()) bagian(m, i ? 'kakiB' : 'kakiA', 0.3 + naik, -0.02, () => { m.kotak(0.045, 0.26 + naik, 0.045, C.kaki, [s * 0.1, 0.13 + naik / 2, -0.02]); m.kotak(0.13, 0.03, 0.17, C.kaki, [s * 0.1, 0.015, 0.03]); if (jago) m.kotak(0.03, 0.03, 0.09, C.kaki, [s * 0.1, 0.1, -0.08]); });
  m.di([0, naik, 0], () => {
    m.batu(0.31, (t) => (C.totol ? totol(t) : t.z > 0.1 && t.y < 0.12 ? W.dada : W.badan), [0, 0.46, 0, jago ? -0.18 : -0.06, 0, 0, [0.84, 0.86, 1.12]], { rinci: 1 });
    for (const [i, s] of SISI.entries()) bagian(m, `sayap${i}`, 0.58, 0, () => { m.batu(0.2, W.sayap, [s * 0.255, 0.48, -0.04, 0.12, 0, s * 0.12, [0.34, 0.8, 1.25]], { rinci: 1 }); m.kotak(0.045, 0.1, 0.16, typeof W.sayap === 'function' ? W.sayap : nada(W.sayap, 0.8), [s * 0.275, 0.45, -0.24, 0.35, 0, 0]); }, 0.2);
    bagian(m, 'ekor', 0.55, -0.24, () => { if (!jago) { for (const [x, a] of [[0, 0], [-0.05, 0.16], [0.05, -0.16]]) m.kotak(0.055, 0.3, 0.17, W.ekor, [x, 0.68, -0.36, -0.62, a, 0], { atas: 0.8 }); return; } // ekor jago: bulu panjang yang melengkung
      for (const [x, t, l] of [[0, 0.42, 0.34], [-0.06, 0.36, 0.3], [0.06, 0.36, 0.3], [-0.03, 0.26, 0.37], [0.03, 0.26, 0.37]]) { const P = [[x * 0.5, 0.56, -0.26], [x, 0.6 + t, -0.3 - l * 0.4], [x * 1.5, 0.6 + t * 1.02, -0.3 - l], [x * 1.8, 0.6 + t * 0.5, -0.36 - l * 1.3]], w = typeof W.ekor === 'function' ? '#4a4650' : W.ekor; for (let i = 0; i < 3; i++) m.ruas(P[i], P[i + 1], [0.06, 0.062, 0.05][i], [0.062, 0.05, 0.012][i], nada(w, 1 + 0.12 * i), 4); } });
    const e = [0.58, 0.16], W2 = W.leher || W.dada; bagian(m, 'kepala', e[0] + naik * 0, e[1], () => {
      m.tabung(0.12, 0.2, 0.3, 7, W2, [0, 0.68, 0.18, 0.2, 0, 0]); m.batu(0.165, typeof W2 === 'function' ? W2 : jago ? W2 : W.badan, [0, 0.87, 0.23], { rinci: 1 }); m.tabung(0, 0.06, 0.15, 4, kuning, [0, 0.85, 0.44, P2 + 0.1, 0, 0]);
      const J = jago ? [[0.05, 0.1, 0.3], [0.09, 0.15, 0.23], [0.08, 0.14, 0.14], [0.04, 0.11, 0.06]] : [[0.02, 0.07, 0.29], [0.035, 0.09, 0.22], [0.02, 0.07, 0.15]]; for (const [y, t, z] of J) m.kotak(0.045, t, 0.075, merah, [0, 1.02 + y, z, 0.1, 0, 0], { atas: 0.7 }); for (const s of SISI) m.batu(jago ? 0.058 : 0.04, merah, [s * 0.05, jago ? 0.73 : 0.76, 0.37, 0, 0, 0, [0.7, 1.4, 0.7]], { rinci: 0 }); if (!jago) for (const s of SISI) m.batu(0.032, PIPI, [s * 0.13, 0.81, 0.33], { rinci: 0, beda: 0 });
    }); mata(m, 0.135, 0.9, 0.3, 0.075, e, v === 'cemani' ? '#14121a' : HITAM);
  });
}

const KAMBING = {
  kacang: { badan: (t) => (t.y > 0.2 ? '#6e4024' : '#b0713e'), kepala: '#b0713e', kaki: '#8a5530', telinga: '#94592f', moncong: '#d9a878', tanduk: '#8d8078', janggut: '#6e4024' },
  marica: { badan: (t) => (t.y < -0.1 ? '#efe7dc' : t.z > 0.12 ? '#45434f' : '#6d6a78'), kepala: '#4b4955', kaki: '#3c3a45', telinga: '#3f3d49', moncong: '#efe7dc', tanduk: '#b9aea0', janggut: '#efe7dc' },
  etawa: { badan: (t) => (t.z > 0.14 && t.y > -0.12 ? '#8a4a2a' : '#fff5e6'), kepala: '#8a4a2a', kaki: '#fff0dc', telinga: '#74391f', moncong: '#a5643f', tanduk: '#a89a8c', janggut: '#5c3220', panjang: 1.75 },
  gembrong: { badan: '#eedcb4', kepala: '#e6cf9f', kaki: '#c9ab78', telinga: '#cdb07c', moncong: '#f4e6c8', tanduk: '#8f7f6a', janggut: '#d9bf8c', gondrong: true },
};
function kambing(m, v, k, anak) {
  const C = KAMBING[v], jantan = k === 'j' && !anak, b = anak ? 1.24 : 1, kuku = '#3a2f33', e = [0.86, 0.36];
  for (const [i, [x, z]] of [[-1, 0.27], [1, -0.27], [1, 0.27], [-1, -0.27]].entries()) bagian(m, i < 2 ? 'kakiA' : 'kakiB', 0.42, z, () => { m.kotak(0.12, 0.5, 0.13, C.kaki, [x * 0.155, 0.28, z * 0.92], { atas: 1.25 }); m.kotak(0.125, 0.07, 0.14, kuku, [x * 0.155, 0.035, z * 0.92]); });
  m.batu(0.36, C.badan, [0, 0.66, -0.02, 0, 0, 0, [0.82, 0.8, 1.28]], { rinci: 1 }); if (C.gondrong && !anak) for (let i = 0; i < 9; i++) for (const s of SISI) m.kotak(0.05, 0.3, 0.1, nada('#eedcb4', 0.9 + (i % 3) * 0.06), [s * (0.27 - abs(i - 4) * 0.012), 0.46, -0.38 + i * 0.09, 0, 0, s * -0.12], { atas: 1.2 });
  if (k === 'b' && !anak) { m.batu(0.13, '#f3b3a6', [0, 0.4, -0.2, 0, 0, 0, [1, 0.8, 1]], { rinci: 1 }); for (const s of SISI) m.tabung(0.026, 0.02, 0.07, 5, '#e79a8e', [s * 0.06, 0.29, -0.2]); }
  bagian(m, 'ekor', 0.82, -0.42, () => m.kotak(0.1, 0.2, 0.08, C.janggut, [0, 0.9, -0.46, -0.45, 0, 0], { atas: 0.6 }));
  bagian(m, 'kepala', ...e, () => m.di([0, e[0], e[1], 0, 0, 0, b], () => m.di([0, -e[0], -e[1]], () => {
    m.ruas([0, 0.74, 0.3], [0, 1.0, 0.5], 0.17, 0.14, C.kepala, 7); m.batu(0.215, C.kepala, [0, 1.08, 0.5, 0, 0, 0, [0.92, 0.95, 1.02]], { rinci: 1 }); m.kotak(0.23, 0.2, 0.24, C.kepala, [0, 1.0, 0.68, 0.18, 0, 0], { atas: 0.86 }); m.kotak(0.21, 0.13, 0.13, C.moncong, [0, 0.95, 0.79, 0.18, 0, 0], { atas: 0.88 }); for (const s of SISI) { m.kotak(0.035, 0.03, 0.02, HITAM, [s * 0.05, 0.99, 0.862], { beda: 0 }); m.batu(0.04, PIPI, [s * 0.165, 0.99, 0.64], { rinci: 0, beda: 0 }); }
    const l = C.panjang || 1; for (const s of SISI) m.di([s * 0.18, 1.13, 0.44, 0.1, 0, s * (l > 1 ? -1.25 : -0.55)], () => { m.kotak(0.24 * l, 0.045, 0.12, C.telinga, [s * 0.12 * l, 0, 0]); m.kotak(0.17 * l, 0.03, 0.07, '#e8a598', [s * 0.12 * l, 0, 0.045], { beda: 0 }); });
    if (anak) for (const s of SISI) m.batu(0.035, C.tanduk, [s * 0.08, 1.29, 0.47], { rinci: 0 }); else for (const s of SISI) { const P = jantan ? [[0.085, 1.24, 0.46], [0.14, 1.44, 0.4], [0.23, 1.5, 0.24], [0.3, 1.4, 0.1]] : [[0.08, 1.24, 0.46], [0.1, 1.38, 0.41], [0.12, 1.46, 0.31]], r = jantan ? [0.062, 0.052, 0.04, 0.014] : [0.042, 0.032, 0.012]; for (let i = 0; i + 1 < P.length; i++) m.ruas([s * P[i][0], P[i][1], P[i][2]], [s * P[i + 1][0], P[i + 1][1], P[i + 1][2]], r[i], r[i + 1], nada(C.tanduk, 1 + 0.08 * (i % 2)), 5); }
    if (!anak) m.tabung(0.07, 0, jantan ? 0.24 : 0.15, 5, C.janggut, [0, jantan ? 0.78 : 0.82, 0.74]); if (C.gondrong) for (let i = -2; i <= 2; i++) m.kotak(0.075, anak ? 0.14 : 0.24, 0.05, nada('#f4e4be', 0.94 + abs(i) * 0.04), [i * 0.07, anak ? 1.2 : 1.17, 0.715 - abs(i) * 0.015, -0.12, 0, i * 0.07], { atas: 0.8 });
  }))); if (!C.gondrong || anak) mata(m, 0.19 * b, e[0] + (1.09 - e[0]) * b, e[1] + (0.6 - e[1]) * b, 0.085 * b, e);
}

const SAPI = {
  bali: { badan: (t) => (t.z < -0.3 && t.y < 0.2 ? '#fff3df' : '#b5642f'), jantan: (t) => (t.z < -0.3 && t.y < 0.2 ? '#fff3df' : '#4a3230'), kepala: '#b5642f', kepalaJ: '#4a3230', kaki: '#fff3df', atasKaki: '#b5642f', atasKakiJ: '#4a3230', moncong: '#5a3b36', tanduk: '#e8d9b8' },
  madura: { badan: '#c4502a', kepala: '#c4502a', kaki: '#e0986a', atasKaki: '#b04524', moncong: '#f0b896', tanduk: '#e8d9b8' },
  ongole: { badan: (t) => (t.y > 0.28 ? '#e6e2dd' : '#fbf6ee'), kepala: '#f6f1e8', kaki: '#e9e3d8', atasKaki: '#f6f1e8', moncong: '#8b8088', tanduk: '#7b7078', punuk: true },
  perah: { badan: (t) => (sin(t.x * 7 + 1.2) + sin(t.z * 6.3 + 0.4) + sin(t.y * 8 + t.z * 3) > 0.55 ? '#34303a' : '#fffaf0'), kepala: (t) => (abs(t.x) < 0.09 ? '#fffaf0' : '#34303a'), kaki: '#fffaf0', atasKaki: '#fffaf0', moncong: '#f5b3ab', tanduk: '#efe2c6' },
};
function sapi(m, v, k, anak) {
  const C = SAPI[v], J = k === 'j' && !anak, badan = (J && C.jantan) || C.badan, kepala = (J && C.kepalaJ) || C.kepala, paha = (J && C.atasKakiJ) || C.atasKaki, b = anak ? 1.2 : 1, e = [1.06, 0.62], kuku = '#3d3338';
  for (const [i, [x, z]] of [[-1, 0.42], [1, -0.42], [1, 0.42], [-1, -0.42]].entries()) bagian(m, i < 2 ? 'kakiA' : 'kakiB', 0.56, z, () => { m.kotak(0.23, 0.42, 0.24, paha, [x * 0.24, 0.53, z * 0.92], { atas: 1.18 }); m.kotak(0.2, 0.26, 0.2, C.kaki, [x * 0.24, 0.23, z * 0.92]); m.kotak(0.215, 0.1, 0.22, kuku, [x * 0.24, 0.05, z * 0.92]); });
  m.batu(0.56, badan, [0, 0.9, -0.02, 0, 0, 0, [0.84, 0.8, 1.26]], { rinci: 2 }); if (C.punuk && !anak) m.batu(0.22, '#ece7e0', [0, 1.36, 0.3, 0, 0, 0, [0.8, J ? 1.15 : 0.85, 1]], { rinci: 1 }); if ((C.punuk || J) && !anak) m.kotak(0.09, 0.34, 0.42, typeof kepala === 'function' ? '#fffaf0' : nada(kepala, 0.93), [0, 0.62, 0.62, 0.35, 0, 0], { atas: 1.3 });
  if (k === 'b' && !anak) { m.batu(0.2, '#f6b6ab', [0, 0.5, -0.32, 0, 0, 0, [1.05, 0.75, 1]], { rinci: 1 }); for (const s of SISI) for (const z of [-0.4, -0.25]) m.tabung(0.032, 0.026, 0.09, 5, '#ea9d92', [s * 0.09, 0.345, z]); }
  bagian(m, 'ekor', 1.14, -0.7, () => { m.ruas([0, 1.14, -0.68], [0, 0.66, -0.8], 0.04, 0.028, typeof paha === 'string' ? paha : '#b5642f', 5); m.batu(0.085, v === 'bali' || v === 'madura' ? '#4a2a20' : '#4b4650', [0, 0.6, -0.81, 0, 0, 0, [0.8, 1.4, 0.8]], { rinci: 0 }); });
  bagian(m, 'kepala', ...e, () => m.di([0, e[0], e[1], 0, 0, 0, b], () => m.di([0, -e[0], -e[1]], () => {
    m.ruas([0, 1.0, 0.44], [0, 1.18, 0.74], 0.3, 0.24, typeof kepala === 'function' ? '#34303a' : kepala, 8); m.kotak(0.46, 0.44, 0.42, kepala, [0, 1.24, 0.88, 0.1, 0, 0], { atas: 0.88 }); m.kotak(0.4, 0.27, 0.24, C.moncong, [0, 1.09, 1.12, 0.1, 0, 0], { atas: 0.86 }); for (const s of SISI) { m.kotak(0.05, 0.055, 0.03, nada(C.moncong, 0.55), [s * 0.095, 1.13, 1.245], { beda: 0 }); m.batu(0.06, PIPI, [s * 0.225, 1.11, 1.0], { rinci: 0, beda: 0 }); }
    for (const s of SISI) { m.di([s * 0.24, 1.33, 0.8, 0, 0, s * -0.28], () => { m.kotak(0.26, 0.09, 0.15, typeof kepala === 'function' ? '#34303a' : nada(kepala, 0.9), [s * 0.12, 0, 0]); m.kotak(0.17, 0.05, 0.08, '#eaa79c', [s * 0.12, -0.01, 0.06], { beda: 0 }); }); if (anak) continue; const P = J || C.punuk ? [[0.15, 1.45, 0.82], [0.32, 1.55, 0.8], [0.4, 1.76, 0.78]] : [[0.15, 1.45, 0.82], [0.25, 1.52, 0.82], [0.29, 1.62, 0.84]]; m.ruas([s * P[0][0], P[0][1], P[0][2]], [s * P[1][0], P[1][1], P[1][2]], 0.062, 0.05, C.tanduk, 6); m.ruas([s * P[1][0], P[1][1], P[1][2]], [s * P[2][0], P[2][1], P[2][2]], 0.05, 0.012, nada(C.tanduk, 1.08), 6); }
    m.kotak(0.16, 0.07, 0.1, v === 'perah' ? '#fffaf0' : typeof kepala === 'function' ? '#fffaf0' : nada(kepala, 0.82), [0, 1.47, 0.9]);
  }))); mata(m, 0.225 * b, e[0] + (1.29 - e[0]) * b, e[1] + (0.98 - e[1]) * b, 0.11 * b, e);
  // Klonengan kayu di leher yang sudah besar, supaya bunyinya ketahuan dari mana.
  if (!anak) { m.tabung(0.33, 0.35, 0.05, 10, '#d8483a', [0, 1.0, 0.58, 1.1, 0, 0], { buka: true }); m.kotak(0.17, 0.17, 0.11, '#c08a4a', [0, 0.72, 0.86, 0.1, 0, 0], { atas: 0.8 }); m.tabung(0.03, 0.03, 0.08, 5, '#7a4e28', [0, 0.62, 0.86]); }
}
const BADAN = { ayam, kambing, sapi };
/** Satu ekor. o: { j, v, k, anak }. */
export const hewan = (m, o) => (KOMIK ? ternak(m, o, bagian) : BADAN[o.j](m, o.v, o.k, !!o.anak));

/* Sendinya digerakkan di kartu grafis. pose: ayunan kaki, angguk kepala, toleh kepala, dan ekor atau sayap. merem: 0 melek, 1 terpejam. */
const ARAH = `
attribute vec4 sendi; attribute vec4 pose; attribute float merem;
void putarX(inout vec3 p, inout vec3 n, float a, float y, float z) { float c = cos(a), s = sin(a); p.yz -= vec2(y, z); p.yz = vec2(p.y * c - p.z * s, p.y * s + p.z * c) + vec2(y, z); n.yz = vec2(n.y * c - n.z * s, n.y * s + n.z * c); }
void putarY(inout vec3 p, inout vec3 n, float a, float z) { float c = cos(a), s = sin(a); p.z -= z; p.xz = vec2(p.x * c + p.z * s, -p.x * s + p.z * c); p.z += z; n.xz = vec2(n.x * c + n.z * s, -n.x * s + n.z * c); }
void gerakkan(inout vec3 p, inout vec3 n) {
  float j = floor(sendi.x + .5); if (j < .5) return; float y = sendi.y, z = sendi.z;
  if (j > 6.5) p.y = sendi.w + (p.y - sendi.w) * (1. - .86 * merem);
  if (j < 1.5 || j > 6.5) { putarY(p, n, pose.z, z); putarX(p, n, pose.y, y, z); }
  else if (j < 2.5) putarX(p, n, pose.x, y, z); else if (j < 3.5) putarX(p, n, -pose.x, y, z);
  else if (j < 4.5) putarY(p, n, pose.w, z);
  else { float k = j < 5.5 ? -1. : 1., a = k * abs(pose.w) * 1.6, c = cos(a), s = sin(a); vec2 q = vec2(k * sendi.w, y); p.xy -= q; p.xy = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + q; n.xy = vec2(n.x * c - n.y * s, n.x * s + n.y * c); }
}`;
export const BAHAN_TERNAK = BAHAN.clone(); BAHAN_TERNAK.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${ARAH}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\nvec3 letakGerak = position; gerakkan(letakGerak, objectNormal);').replace('#include <begin_vertex>', 'vec3 transformed = letakGerak;'); };
export const BAYANG_TERNAK = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); BAYANG_TERNAK.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>${ARAH}`).replace('#include <begin_vertex>', 'vec3 transformed = position; { vec3 buang = vec3(0., 1., 0.); gerakkan(transformed, buang); }'); };
/** Bentuk satu rupa, lengkap dengan tanda sendinya. */
export function geometri(o) { const m = new Model(5); hewan(m, o); const g = m.jadi().geometry, t = new Float32Array((m.p.length / 3) * 4); for (const { dari, sampai, isi } of m.sendi) for (let i = dari; i < sampai; i++) t.set(isi, i * 4); g.setAttribute('sendi', new THREE.BufferAttribute(t, 4)); return g; }

/* Benda di sekitar kandangnya */
/** Sarang jerami. */
export function sarang(m) { for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, b = a + 0.62; m.ruas([cos(a) * 0.34, 0.05 + 0.03 * (i % 3), sin(a) * 0.34], [cos(b) * 0.36, 0.09 + 0.035 * ((i + 1) % 3), sin(b) * 0.36], 0.055, 0.045, ['#e6c25e', '#d3a742', '#f2d67c'][i % 3], 4); } m.tabung(0.32, 0.3, 0.05, 10, '#c99b3c', [0, 0.03, 0]); }
/** Ember susu. */
export function ember(m) { m.tabung(0.24, 0.18, 0.3, 12, '#cfd9e4', [0, 0.15, 0], { buka: true }); m.tabung(0.18, 0.18, 0.02, 12, '#a9b6c4', [0, 0.01, 0]); m.tabung(0.25, 0.25, 0.03, 12, '#8d9bab', [0, 0.29, 0], { buka: true }); m.tabung(0.215, 0.215, 0.02, 12, '#ffffff', [0, 0.2, 0], { beda: 0 }); }
export const telur = (m, w = '#fff0dc') => { m.batu(0.085, w, [0, 0.1, 0, 0, 0, 0, [0.86, 1.15, 0.86]], { rinci: 1, beda: 0.03 }); };
/** Barang ternak untuk tas, peti, dan tombol. Tingginya sekitar satu satuan kalau dibagi IKON[j][1]. */
const TELUR = [[-0.13, 0, 0.02, '#fff0dc'], [0.13, 0.01, 0.06, '#f2cda0'], [0.01, 0.0, -0.16, '#fbe3c4']];
export const HASILNYA = {
  telur(m) { for (const [x, y, z, w] of TELUR) m.batu(0.16, w, [x, 0.17 + y, z, 0.1, 0, x * -0.9, [0.86, 1.18, 0.86]], { rinci: 2, beda: 0.02 }); },
  susu(m) { m.tabung(0.2, 0.24, 0.5, 10, '#f4f8fc', [0, 0.26, 0]); m.tabung(0.12, 0.2, 0.12, 10, '#e4ecf4', [0, 0.57, 0]); m.tabung(0.14, 0.14, 0.1, 10, '#4f9fd8', [0, 0.67, 0]); m.tabung(0.226, 0.236, 0.17, 10, '#8fd0f0', [0, 0.26, 0], { buka: true }); m.batu(0.06, '#ffffff', [0, 0.26, 0.22, 0, 0, 0, [1, 1.3, 0.4]], { rinci: 1, beda: 0 }); },
  pakan(m) { m.batu(0.34, '#d9b877', [0, 0.3, 0, 0, 0, 0, [0.9, 0.95, 0.72]], { rinci: 1 }); m.tabung(0.2, 0.13, 0.13, 8, '#c9a35e', [0, 0.62, 0]); m.tabung(0.15, 0.15, 0.05, 8, '#c0392b', [0, 0.56, 0]); for (const [x, y] of [[0, 0.3], [-0.09, 0.36], [0.09, 0.36], [0, 0.42]]) m.batu(0.045, '#f7d24a', [x, y, 0.235 - abs(x) * 0.2, 0, 0, 0, [0.8, 1.2, 0.5]], { rinci: 0, beda: 0 }); for (let i = 0; i < 6; i++) m.batu(0.04, '#f2c43c', [-0.3 + i * 0.11, 0.04, 0.3 - (i % 2) * 0.07], { rinci: 0 }); },
  dagingAyam(m) { m.di([0, 0.3, 0, 0, 0, 0.62], () => { m.batu(0.25, '#f6bfa4', [0, 0.12, 0, 0, 0, 0, [1, 1.12, 0.86]], { rinci: 2, beda: 0.03 }); m.tabung(0.1, 0.16, 0.2, 8, '#f2b094', [0, -0.13, 0]); m.tabung(0.045, 0.055, 0.24, 7, '#fff6e8', [0, -0.3, 0]); for (const s of SISI) m.batu(0.06, '#fffaf0', [s * 0.045, -0.43, 0], { rinci: 1 }); }); },
  dagingKambing(m) { m.di([0.02, 0.31, 0, 0, 0, -0.75], () => { m.batu(0.23, '#c4473c', [0, 0.13, 0, 0, 0, 0, [1, 1.2, 0.86]], { rinci: 2, beda: 0.04 }); m.tabung(0.15, 0.075, 0.34, 8, '#b43d34', [0, -0.16, 0]); m.batu(0.235, (t) => (abs(sin(t.y * 17 + t.x * 5)) > 0.8 ? '#f7dccd' : null), [0, 0.13, 0.004, 0, 0, 0, [1.01, 1.21, 0.87]], { rinci: 3, beda: 0.02 }); m.tabung(0.05, 0.05, 0.16, 7, '#fff6e8', [0, -0.38, 0]); m.batu(0.07, '#fffaf0', [0, -0.47, 0], { rinci: 1 }); }); },
  dagingSapi(m) { m.kotak(0.66, 0.2, 0.46, '#c23b3a', [0, 0.14, 0], { atas: 0.94 }); m.kotak(0.68, 0.07, 0.48, '#f8e2cf', [0, 0.27, 0], { atas: 0.9 }); for (const [x, z, a] of [[-0.18, 0.232, 0.5], [0.06, 0.234, -0.4], [0.22, 0.232, 0.6]]) m.kotak(0.17, 0.022, 0.012, '#f6cfc0', [x, 0.14, z, 0, 0, a], { beda: 0 }); m.kotak(0.8, 0.05, 0.6, '#7cc05a', [0, 0.02, 0, 0, 0.12, 0]); },
};
/** Bidikan gambar tombolnya: [tinggi tengahnya, jarak kamera, putaran]. */
export const IKON = { telur: [0.2, 1.05], susu: [0.36, 1.5], pakan: [0.34, 1.5], dagingAyam: [0.32, 1.45], dagingKambing: [0.28, 1.5], dagingSapi: [0.17, 1.6, 0.45] }, IKON_HEWAN = { ayam: [0.56, 2.7, 0.65], kambing: [0.78, 3.6, 0.65], sapi: [0.92, 4.7, 0.65] };
