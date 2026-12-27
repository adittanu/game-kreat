// Warga Kampung Sukajatuh. Tinggi tokoh sekitar 2,3 satuan, menghadap +z, telapak kaki di y = 0.
import { nada } from './bentuk.js';
export const W = { kulit: '#d9955c', sawo: '#b8733f', langsat: '#e8b27c', oranye: '#f7701a', lemon: '#f6ec4a', biru: '#2a6ad8', kupluk: '#23418f', teal: '#0f7d86', navy: '#26395f', ungu: '#7d3fc0', hitam: '#2a1a14', merah: '#e02d20', putih: '#fff6e4', krem: '#f7e0b0', kayu: '#9a6237', bambu: '#e8b84c', emas: '#ffc62e', ular: '#3fae48', ularTua: '#1f7d3c', perut: '#d6e85c' };
const P2 = Math.PI / 2;

/* Muka. Titik nol di tengah kepala. */
function wajah(m, kulit, { mata = 'bulat', lirik = [0, 0], alis = 0.1, warnaAlis = W.hitam, mulut = 'senyum', hidung = 1, besar = 1 } = {}) {
  for (const s of [-1, 1]) m.di([s * 0.205, 0.05, 0.5, 0, s * 0.3, 0], () => {
    if (mata === 'pusing') for (const a of [0.78, -0.78]) m.kotak(0.27, 0.06, 0.05, W.hitam, [0, 0, 0.03, 0, 0, a], { beda: 0 });
    else if (mata === 'ketawa') for (const k of [-1, 1]) m.kotak(0.15, 0.055, 0.05, W.hitam, [k * 0.055, 0, 0.02, 0, 0, k * -0.62], { beda: 0 });
    else {
      m.tabung(0.14 * besar, 0.14 * besar, 0.05, 8, W.putih, [0, 0, 0, P2, 0, 0], { beda: 0, terang: 1.35 });
      m.tabung(0.075, 0.075, 0.03, 6, W.hitam, [lirik[0] * 0.06, lirik[1] * 0.06, 0.036, P2, 0, 0], { beda: 0 });
      m.kotak(0.034, 0.034, 0.012, '#ffffff', [lirik[0] * 0.06 + 0.024, lirik[1] * 0.06 + 0.03, 0.055], { beda: 0 });
    }
    if (alis !== null) m.kotak(0.25, 0.06, 0.05, warnaAlis, [0, mata === 'ketawa' ? 0.16 : 0.2 * besar, -0.01, -0.1, 0, s * alis], { beda: 0.03 });
  });
  if (hidung) m.batu(0.095 * hidung, nada(kulit, 0.84), [0, -0.08, 0.56, 0, 0, 0, [1.05, 0.85, 1]], { rinci: 0 });
  m.di([0, -0.27, 0.492, 0.46, 0, 0], () => {
    const g = '#5c1712';
    if (mulut === 'senyum') { m.bidang([[-0.17, 0.05, 0], [0.17, 0.05, 0], [0.1, -0.06, 0], [-0.1, -0.06, 0]], g, 0); m.bidang([[-0.155, 0.05, 0.008], [0.155, 0.05, 0.008], [0.13, 0.012, 0.008], [-0.13, 0.012, 0.008]], W.putih, 0); }
    if (mulut === 'mangap') { m.bidang([[-0.22, 0.1, 0.01], [0.22, 0.1, 0.01], [0.18, -0.11, 0], [0.08, -0.19, 0], [-0.08, -0.19, 0], [-0.18, -0.11, 0]], g, 0); m.bidang([[-0.2, 0.1, 0.018], [0.2, 0.1, 0.018], [0.18, 0.045, 0.016], [-0.18, 0.045, 0.016]], W.putih, 0); m.bidang([[-0.1, -0.09, 0.01], [0.1, -0.09, 0.01], [0.07, -0.17, 0.008], [-0.07, -0.17, 0.008]], '#e8584a', 0); }
    if (mulut === 'o') m.tabung(0.09, 0.09, 0.03, 6, g, [0, 0, 0, P2, 0, 0], { beda: 0 });
    if (mulut === 'datar') m.kotak(0.2, 0.045, 0.03, g, [0, 0, 0], { beda: 0 });
  });
}

function telapak(m, T, kulit) { // tangan terbuka
  m.di(T, () => { m.kotak(0.25, 0.22, 0.1, kulit, [0, 0, 0], { atas: 1.1 }); for (let i = 0; i < 4; i++) m.kotak(0.056, 0.15, 0.08, kulit, [-0.105 + i * 0.07, 0.17 + [0, 0.03, 0.03, 0][i], 0, 0, 0, 0.14 - i * 0.09], { atas: 0.85 }); m.kotak(0.06, 0.14, 0.08, kulit, [-0.165, 0.03, 0.01, 0, 0, 0.75], { atas: 0.85 }); });
}

/* Kerangka semua warga: kaki, badan, lengan, kepala. tangan = [[siku, telapak], [siku, telapak]] untuk kiri dan kanan layar.
   Dengan bagian = nama sendi, hanya bagian itu yang digambar, dan titik nolnya pindah ke sendinya. */
export const SENDI = { kaki0: [-0.21, 0.52, 0], kaki1: [0.21, 0.52, 0], torso: [0, 0, 0], tangan0: [-0.4, 1, 0], tangan1: [0.4, 1, 0], kepala: [0, 1.12, 0] };
function badan(m, o) {
  const { kulit = W.kulit, baju = W.teal, celana = W.navy, sepatu = '#5a3b2c', pendek = false, lengan = baju, bawah = kulit, kaki = [0, 0], kangkang = 0, tangan = [], kepala = [], angkat = 0, bagian = null } = o;
  const sisi = [-1, 1], gambar = (nama, fn) => { if (!bagian) fn(); else if (bagian === nama) m.di(SENDI[nama].map((v) => -v), fn); };
  m.di([0, angkat, 0], () => {
    if (celana) sisi.forEach((s, i) => gambar(`kaki${i}`, () => m.di([s * 0.21, 0.52, 0, kaki[i], s * kangkang * 0.6, s * kangkang], () => {
      if (pendek) { m.kotak(0.37, 0.27, 0.38, celana, [0, -0.1, 0], { atas: 0.95 }); m.kotak(0.21, 0.2, 0.22, kulit, [0, -0.3, 0]); } else m.kotak(0.35, 0.4, 0.36, celana, [0, -0.17, 0], { atas: 1.06 });
      m.kotak(0.33, 0.15, 0.5, sepatu, [0, -0.445, 0.08], { atas: 0.84 });
    })));
    gambar('torso', () => { m.tabung(0.4, 0.5, 0.68, 10, baju, [0, 0.81, 0, 0, Math.PI / 10, 0]); o.isiBadan?.(m); });
    if (tangan) sisi.forEach((s, i) => gambar(`tangan${i}`, () => {
      const [siku, ujung, buka] = tangan[i] || [[s * 0.66, 0.74, 0.1], [s * 0.62, 0.52, 0.34]];
      if (!o.tanpaBarang) o.isiTangan?.(m, i);
      m.ruas([s * 0.4, 1, 0], siku, 0.16, 0.14, lengan, 6); m.ruas(siku, ujung, 0.118, 0.092, bawah, 6);
      if (buka) telapak(m, [ujung[0] + (ujung[0] - siku[0]) * 0.28, ujung[1] + (ujung[1] - siku[1]) * 0.28, ujung[2], 0, 0, buka], kulit); else m.batu(0.13, kulit, ujung, { rinci: 0 });
    }));
    gambar('kepala', () => m.di([0, 1.56, 0, ...kepala], () => { m.batu(0.56, kulit, [0, 0, 0, 0, 0.3, 0, [1.06, 0.98, 1]], { beda: 0.045 }); if (o.telinga !== false) for (const s of sisi) m.batu(0.12, nada(kulit, 0.9), [s * 0.59, -0.02, 0, 0, 0, 0, [0.6, 1.1, 0.8]], { rinci: 0 }); wajah(m, kulit, o.muka); o.isiKepala?.(m); }));
  });
}

/* Mas Galon: kaus biru laut, handuk di leher, topi oranye dibalik, dan galon air di pundak. */
export function galon(m, o = {}) {
  badan(m, {
    kulit: W.kulit, baju: W.teal, celana: '#5b4636', sepatu: '#2f9bd8', muka: { lirik: [0.4, 0], alis: -0.05, mulut: 'senyum' }, tangan: [null, [[0.8, 0.94, 0.1], [0.96, 1.2, 0.16]]], ...o,
    isiBadan(m) {
      m.tabung(0.43, 0.5, 0.17, 10, W.putih, [0, 1.13, 0, 0, 0.2, 0]); for (const s of [-1, 1]) { m.kotak(0.17, 0.4, 0.05, W.putih, [s * 0.2, 0.92, 0.475, -0.2, s * 0.35, 0], { atas: 0.85 }); m.kotak(0.175, 0.06, 0.06, W.merah, [s * 0.205, 0.79, 0.505, -0.2, s * 0.35, 0]); }
      m.tabung(0.487, 0.5, 0.08, 10, '#3a2a1e', [0, 0.52, 0, 0, Math.PI / 10, 0], { buka: true });
    },
    isiTangan(m, i) { if (i) m.di([1.0, 1.24, 0.1, 0.06, 0, -0.1], () => galonAir(m)); },
    isiKepala(m) {
      const t = W.oranye; for (const s of [-1, 1]) m.kotak(0.1, 0.16, 0.3, '#3a2116', [s * 0.56, 0.12, -0.02]); m.kotak(0.9, 0.3, 0.3, '#3a2116', [0, -0.02, -0.42], { atas: 0.9 }); m.kotak(0.2, 0.05, 0.05, '#3a2116', [0, -0.175, 0.545], { atas: 0.7, beda: 0.02 });
      m.di([0, 0.03, -0.03, -0.08, 0, 0], () => { m.tabung(0.56, 0.62, 0.2, 10, t, [0, 0.28, 0], { buka: true }); m.tabung(0.32, 0.56, 0.2, 10, t, [0, 0.48, 0], { buka: true }); m.tabung(0.02, 0.32, 0.06, 10, t, [0, 0.61, 0]); m.kotak(0.62, 0.06, 0.36, nada(t, 0.78), [0, 0.22, -0.68, 0.1, 0, 0], { atas: 0.86 }); m.kotak(0.34, 0.1, 0.03, W.putih, [0, 0.31, 0.585, -0.24, 0, 0]); m.batu(0.07, W.putih, [0, 0.66, 0], { rinci: 0 }); });
    },
  });
}
/* Galon air 19 liter tanpa merek. Titik nol di dasarnya. */
export function galonAir(m) {
  const a = '#8fd3f7', b = '#6bbdec'; m.tabung(0.3, 0.28, 0.08, 10, b, [0, 0.04, 0]); for (let i = 0; i < 3; i++) { m.tabung(0.31, 0.31, 0.14, 10, a, [0, 0.15 + i * 0.19, 0], { terang: 1.08 }); m.tabung(0.275, 0.275, 0.05, 10, b, [0, 0.245 + i * 0.19, 0], { buka: true }); }
  m.tabung(0.12, 0.31, 0.16, 10, a, [0, 0.72, 0], { terang: 1.12 }); m.tabung(0.1, 0.1, 0.08, 8, b, [0, 0.83, 0]); m.tabung(0.115, 0.125, 0.1, 8, '#1f5fcf', [0, 0.9, 0]);
}

/* Bang Ojol: jaket ungu dan helm. Warnanya sengaja bukan warna perusahaan ojek mana pun. */
export function ojol(m, { hp = [0.6, 1.16, 0.6], ...o } = {}) {
  badan(m, {
    kulit: W.sawo, baju: W.ungu, lengan: W.ungu, bawah: W.ungu, telinga: false, celana: '#3a3f55', muka: { mata: 'bulat', besar: 1.12, lirik: [0.7, 0], alis: 0.3, mulut: 'mangap' }, tangan: [[[-0.74, 1.12, 0.12], [-0.86, 1.46, 0.24], 0.1], [[0.74, (hp[1] - 0.18) * 0.6 + 0.24, 0.16], [hp[0], hp[1] - 0.18, hp[2] - 0.1]]], ...o,
    isiBadan(m) { m.tabung(0.443, 0.458, 0.09, 10, W.putih, [0, 0.93, 0, 0, Math.PI / 10, 0], { buka: true }); m.tabung(0.483, 0.498, 0.07, 10, W.lemon, [0, 0.66, 0, 0, Math.PI / 10, 0], { buka: true }); m.kotak(0.045, 0.6, 0.04, nada(W.ungu, 0.5), [0, 0.8, 0.44, -0.14, 0, 0]); },
    isiTangan(m, i) { if (i && hp) m.di([...hp, -0.25, -0.2, 0], () => { m.kotak(0.22, 0.4, 0.05, W.hitam, []); m.kotak(0.18, 0.32, 0.01, '#8fe3ff', [0, 0.01, 0.028]); m.kotak(0.18, 0.32, 0.01, '#8fe3ff', [0, 0.01, -0.028]); }); },
    isiKepala(m) {
      const u = W.ungu, a = 0.86; m.tabung(0.67, 0.6, 0.5, 11, u, [0, -0.06, -0.02], { buka: true, dari: a, lebar: Math.PI * 2 - a * 2 }); m.tabung(0.58, 0.67, 0.2, 11, u, [0, 0.29, -0.02], { buka: true }); m.tabung(0.32, 0.58, 0.18, 11, u, [0, 0.48, -0.02], { buka: true }); m.tabung(0, 0.32, 0.05, 11, u, [0, 0.595, -0.02]);
      m.tabung(0.665, 0.685, 0.07, 11, W.putih, [0, 0.17, -0.02], { buka: true, dari: a, lebar: Math.PI * 2 - a * 2 }); m.kotak(0.26, 0.05, 0.34, W.putih, [0, 0.545, 0.32, 0.62, 0, 0]); m.tabung(0.76, 0.72, 0.17, 8, '#4b5a86', [0, 0.31, 0, -0.2, 0, 0], { buka: true, dari: -a, lebar: a * 2 });
    },
  });
}

/* Pak RT: peci, kacamata, batik, dan TOA. */
export function pakRT(m, { toa = true, ...o } = {}) {
  const batik = ['#8c4a22', '#a85f2a', '#d79a45', '#6b3318', '#f0d49a'];
  badan(m, {
    kulit: W.langsat, baju: (t, n, r) => batik[Math.floor(r() * 5)], celana: '#4b4f57', sepatu: '#2c2724', muka: { lirik: [-0.4, -0.2], alis: -0.06, warnaAlis: '#cfc8ba', mulut: toa ? 'o' : 'datar' }, tangan: [[[-0.72, 0.84, 0.16], [-0.34, 1.0, 0.66]], [[0.64, 0.74, 0.06], [0.44, 0.62, 0.34]]], ...o,
    isiBadan(m) { m.kotak(0.05, 0.62, 0.04, '#f0d49a', [0, 0.8, 0.455, -0.14, 0, 0]); for (const s of [-1, 1]) m.kotak(0.2, 0.09, 0.05, '#f0d49a', [s * 0.11, 1.1, 0.37, 0, 0, s * -0.5]); },
    isiTangan(m, i) { if (toa && !i) m.di([-0.2, 1.24, 0.66, -0.12, -1.02, 0], () => { m.tabung(0.07, 0.05, 0.16, 7, W.merah, [0, 0, 0, P2, 0, 0]); m.tabung(0.3, 0.07, 0.4, 8, W.putih, [0, 0, 0.27, P2, 0, 0], { buka: true }); m.tabung(0.31, 0.3, 0.05, 8, W.merah, [0, 0, 0.48, P2, 0, 0], { buka: true }); m.kotak(0.07, 0.24, 0.07, W.hitam, [0, -0.15, 0.06]); }); },
    isiKepala(m) {
      m.tabung(0.5, 0.56, 0.36, 10, '#2b2430', [0, 0.48, -0.02, -0.06, 0, 0, [1, 1, 1.04]]); m.kotak(0.12, 0.09, 0.03, W.emas, [0.26, 0.44, 0.49, -0.1, 0.5, 0]);
      for (const s of [-1, 1]) { m.kotak(0.1, 0.24, 0.36, '#cfc8ba', [s * 0.55, 0.13, -0.08]); m.di([s * 0.205, 0.05, 0.545, 0, s * 0.3, 0], () => { for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2, b = ((i + 1) / 8) * Math.PI * 2; m.ruas([Math.cos(a) * 0.18, Math.sin(a) * 0.17, 0], [Math.cos(b) * 0.18, Math.sin(b) * 0.17, 0], 0.02, 0.02, '#4a3020', 4, 0); } }); m.kotak(0.17, 0.08, 0.06, '#cfc8ba', [s * 0.09, -0.18, 0.55, 0, 0, s * -0.25]); }
      m.kotak(0.09, 0.03, 0.03, '#4a3020', [0, 0.06, 0.58]);
    },
  });
}

/* Bocil Layangan: rambut acak-acakan, kaus kuning, layangan di punggung. */
export function bocil(m, o = {}) {
  badan(m, {
    kulit: W.sawo, baju: '#ffc62e', lengan: W.sawo, celana: W.merah, pendek: true, sepatu: '#2f9bd8', muka: { mata: 'ketawa', alis: 0.16, mulut: 'mangap' }, tangan: [[[-0.7, 1.1, 0.06], [-0.86, 1.42, 0.12], 0.1], [[0.7, 0.8, 0.1], [0.72, 1.0, 0.4]]], ...o,
    isiBadan(m) {
      m.kotak(0.3, 0.3, 0.03, W.merah, [0, 0.84, 0.455, -0.14, 0, 0], { atas: 0.7 });
      m.di([0.5, 1.92, -0.5, -0.1, 0, -0.3, 1.12], () => { const a = [0, 1.05, 0], b = [0.78, 0.18, 0], c = [0, -1.0, 0], d = [-0.78, 0.18, 0], z = [0, 0.18, 0.06]; m.bidang([a, z, d], '#ff5a4a'); m.bidang([a, b, z], '#fff6e4'); m.bidang([z, b, c], '#2fb4e8'); m.bidang([d, z, c], '#ffd23e'); m.ruas([0, 1.05, 0.05], [0, -1, 0.05], 0.022, 0.022, W.kayu, 4); m.ruas([-0.78, 0.18, 0.05], [0.78, 0.18, 0.05], 0.022, 0.022, W.kayu, 4); });
    },
    isiKepala(m) {
      const h = '#3a2116'; m.batu(0.6, (t) => ((t.z > 0.16 && t.y < 0.24) || t.y < -0.2 ? null : h), [0, 0.07, -0.05, 0, 0.3, 0]);
      for (const [x, y, z, a, b] of [[0, 0.66, 0.1, 0.35, 0.1], [0.26, 0.58, 0.05, 0.2, -0.6], [-0.26, 0.58, 0.02, 0.2, 0.65], [0.08, 0.6, -0.25, -0.7, -0.1], [-0.12, 0.5, 0.42, 1, 0.2], [0.2, 0.46, 0.42, 1, -0.35]]) m.tabung(0, 0.15, 0.36, 4, h, [x, y, z, a, 0, b]);
    },
  });
}

/* Bocah barisan ular: kain sarung hijau dan topi merah. */
const KULIT = [W.kulit, W.sawo, W.langsat, '#c98550', W.kulit];
export function bocah(m, i = 0, { langkah = 0.45, muka, kepala = [], ...o } = {}) {
  const k = KULIT[i % 5], arah = i % 2 ? 1 : -1;
  badan(m, {
    kulit: k, baju: W.ular, celana: '#e02d20', pendek: true, sepatu: ['#2f9bd8', '#ffc62e', '#e8584a'][i % 3], kaki: [langkah * arah, -langkah * arah], muka: { mata: i % 3 === 1 ? 'bulat' : 'ketawa', lirik: [0.3, 0], alis: 0.14, mulut: 'mangap', ...muka }, kepala, tangan: null, ...o,
    isiBadan: o.isiBadan || ((m) => sisik(m, [[0.3, 0.6], [0.56, 0.6], [0.86, 0.55], [1.17, 0.42]])),
    isiKepala: o.isiKepala || ((m) => { m.di([0, 0.04, -0.03, -0.1, 0.2, 0], () => { m.tabung(0.53, 0.61, 0.22, 9, W.merah, [0, 0.3, 0], { buka: true }); m.tabung(0.26, 0.53, 0.19, 9, W.merah, [0, 0.505, 0], { buka: true }); m.tabung(0.02, 0.26, 0.05, 9, W.merah, [0, 0.62, 0]); }); m.kotak(0.6, 0.06, 0.3, nada(W.merah, 0.72), [0, 0.32, 0.6, -0.06, 0, 0], { atas: 0.8 }); m.kotak(0.2, 0.17, 0.03, W.putih, [0, 0.45, 0.52, -0.5, 0, 0], { terang: 1.15 }); }),
  });
}
const sisik = (m, p, n = 10) => { for (let i = 0; i < p.length - 1; i++) m.tabung(p[i + 1][1], p[i][1], p[i + 1][0] - p[i][0], n, (t) => ((Math.floor(((Math.atan2(t.x, t.z) + Math.PI) / (Math.PI * 2)) * n) + i) % 2 ? W.ular : W.ularTua), [0, (p[i][0] + p[i + 1][0]) / 2, 0], { buka: true }); };
/* Yang paling depan memakai kepala ular dari kardus; mukanya mengintip dari mulut ular. */
export function kepalaUlar(m, o = {}) {
  bocah(m, 0, {
    telinga: false, muka: { mata: 'bulat', besar: 1.05, lirik: [0, 0], alis: -0.3, mulut: 'mangap' }, ...o,
    isiKepala(m) {
      const h = W.ular, t = W.ularTua;
      m.batu(0.8, (c) => (c.z > 0.12 ? null : c.y > 0.3 ? h : t), [0, 0.03, -0.06, 0, 0.3, 0, [1.02, 1, 0.95]]);
      m.di([0, 0.56, 0.3, 0.1, 0, 0], () => { m.kotak(1.34, 0.36, 1.5, (c, n) => (n.y < -0.5 ? '#e8584a' : h), [0, 0, 0], { atas: 0.74 }); m.kotak(1.42, 0.08, 1.58, '#c98f52', [0, -0.2, 0]); for (const s of [-1, 1]) { m.tabung(0.03, 0.03, 0.02, 5, W.hitam, [s * 0.2, 0.08, 0.68, P2, 0, 0]); m.tabung(0, 0.09, 0.34, 4, W.putih, [s * 0.46, -0.38, 0.6, Math.PI, 0.4, 0]); m.batu(0.25, W.putih, [s * 0.36, 0.3, 0.12], { beda: 0.02 }); m.tabung(0.11, 0.11, 0.05, 6, W.hitam, [s * 0.37, 0.31, 0.36, P2, 0, 0], { beda: 0 }); m.kotak(0.46, 0.1, 0.34, t, [s * 0.35, 0.5, 0.2, 0.1, 0, s * 0.32]); } });
      m.kotak(1.2, 0.16, 1.2, (c, n) => (n.y > 0.5 ? '#e8584a' : W.perut), [0, -0.62, 0.34, 0.12, 0, 0], { atas: 1.08 });
      m.bidang([[-0.09, -0.5, 0.8], [0.09, -0.5, 0.8], [0.09, -0.56, 1.4], [-0.09, -0.56, 1.4]], W.merah); m.bidang([[-0.09, -0.56, 1.4], [0, -0.56, 1.4], [-0.16, -0.5, 1.72]], W.merah); m.bidang([[0.09, -0.56, 1.4], [0, -0.56, 1.4], [0.16, -0.5, 1.72]], W.merah);
    },
  });
}

/* Kambing hitam. */
export function kambing(m, { karcis = false } = {}) {
  const h = '#33292b', a = '#4a3d40'; m.kotak(0.62, 0.58, 1.1, h, [0, 0.86, 0], { atas: 0.86 }); for (const s of [-1, 1]) for (const z of [-0.36, 0.38]) { m.kotak(0.17, 0.52, 0.17, h, [s * 0.2, 0.34, z]); m.kotak(0.18, 0.1, 0.2, '#e8dcc4', [s * 0.2, 0.05, z]); }
  m.kotak(0.34, 0.5, 0.36, h, [0, 1.22, 0.56, 0.45, 0, 0]); m.di([0, 1.52, 0.76, 0.2, 0, 0], () => {
    m.kotak(0.42, 0.42, 0.58, a, [0, 0, 0], { atas: 0.84 }); m.kotak(0.34, 0.26, 0.22, '#6d5a5c', [0, -0.07, 0.36], { atas: 0.86 }); m.kotak(0.1, 0.24, 0.08, h, [0, -0.3, 0.24], { atas: 1.5 });
    for (const s of [-1, 1]) { m.ruas([s * 0.12, 0.18, -0.06], [s * 0.2, 0.46, -0.2], 0.075, 0.055, '#e8cf9a', 5); m.ruas([s * 0.2, 0.46, -0.2], [s * 0.28, 0.5, -0.46], 0.055, 0.01, '#d3b67c', 5); m.kotak(0.34, 0.1, 0.16, a, [s * 0.33, 0.08, -0.12, 0, 0, s * -0.35]); m.tabung(0.085, 0.085, 0.03, 6, '#ffd23e', [s * 0.2, 0.06, 0.16, 0, 0, P2], { beda: 0 }); m.kotak(0.02, 0.03, 0.12, W.hitam, [s * 0.217, 0.06, 0.16], { beda: 0 }); }
    if (karcis) m.di([0.05, -0.17, 0.55, 0.2, 0, 0.2], () => { m.kotak(0.42, 0.28, 0.015, W.putih, []); m.kotak(0.3, 0.05, 0.02, W.merah, [0, 0.05, 0.002]); m.kotak(0.24, 0.05, 0.02, W.navy, [0, -0.05, 0.002]); });
  }); m.kotak(0.14, 0.24, 0.1, h, [0, 1.16, -0.58, -0.6, 0, 0]);
}

export function ayam(m, w = '#fff1d6') {
  m.batu(0.3, w, [0, 0.42, 0, 0, 0, 0, [0.8, 0.85, 1.1]]); m.kotak(0.2, 0.36, 0.2, w, [0, 0.68, 0.24, 0.2, 0, 0], { atas: 0.8 }); m.kotak(0.06, 0.14, 0.18, W.merah, [0, 0.91, 0.26]); m.tabung(0, 0.06, 0.14, 4, W.emas, [0, 0.72, 0.42, P2, 0, 0]); m.kotak(0.06, 0.34, 0.3, nada(w, 0.7), [0, 0.6, -0.36, -0.6, 0, 0]);
  for (const s of [-1, 1]) { m.kotak(0.04, 0.2, 0.04, W.emas, [s * 0.09, 0.1, 0.02]); m.kotak(0.03, 0.05, 0.05, W.hitam, [s * 0.1, 0.78, 0.29]); }
}
