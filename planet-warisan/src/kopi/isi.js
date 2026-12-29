// Bentuk semua benda untuk membuat kopi tubruk dari dekat: kuali tanah liat, biji kopi, lumpang dan alunya, gelas, ceret, dan pelengkapnya.
import * as THREE from 'three'; import { V, nada, putar } from '../bentuk.js'; import { SEDUH } from './aturan.js';
const { sin, cos, PI, min, max, hypot, floor } = Math, TAU = PI * 2, P2 = PI / 2, SISI = [-1, 1], jepit = (x, a = 0, b = 1) => max(a, min(b, x)), C = (w) => new THREE.Color(w), P = '#ffffff';

/* Kuali tanah liat. Tepinya berjarak 1 dari tengah, dan dasarnya di titik nol. */
export const lantai = (r) => 0.05 + 0.27 * r * r;
export function kuali(m) { putar(m, [[0.001, lantai(0)], [0.3, lantai(0.3)], [0.55, lantai(0.55)], [0.8, lantai(0.8)], [1.0, lantai(1)], [1.07, 0.37], [1.13, 0.34], [1.05, 0.2], [0.8, 0.05], [0.45, -0.04], [0.001, -0.06]], 26, (t) => (t.y > 0.31 ? '#d9875a' : hypot(t.x, t.z) < 0.6 && t.y > 0.03 ? '#8f4f34' : '#b9653f'), [0, 0, 0], { beda: 0.06 }); for (const s of SISI) { m.ruas([s * 1.06, 0.26, -0.2], [s * 1.26, 0.32, -0.12], 0.06, 0.06, '#a9573a', 6); m.ruas([s * 1.26, 0.32, -0.12], [s * 1.26, 0.32, 0.12], 0.06, 0.06, '#a9573a', 6); m.ruas([s * 1.26, 0.32, 0.12], [s * 1.06, 0.26, 0.2], 0.06, 0.06, '#a9573a', 6); } }

/* Biji kopi. Warnanya putih karena dihitung dari matangnya. */
export function biji(m) { m.batu(0.062, P, [0, 0, 0, 0, 0, 0, [1.32, 0.66, 0.95]], { rinci: 1, beda: 0.05 }); m.kotak(0.13, 0.012, 0.014, '#8f8f8f', [0, 0.038, 0, 0, 0.12, 0], { beda: 0 }); }
const HIJAU = C('#a9bd72'), KUNING = C('#e0b95c'), COKELAT = C('#a5622f'), TUA = C('#5f351d'), HITAM = C('#1a1210');
/** Warna satu biji. m: matang, g: gosong, acak: -0,5 sampai 0,5. */
export function warnaBiji(w, m, g = 0, acak = 0) { const h = (a, b, x) => { const k = jepit((x - a) / (b - a)); return k * k * (3 - 2 * k); }, v = m + acak * 0.08; return w.copy(HIJAU).lerp(KUNING, h(0.1, 0.42, v)).lerp(COKELAT, h(0.4, 0.74, v)).lerp(TUA, h(0.74, 1.08, v)).lerp(HITAM, max(h(1.2, 1.65, v), jepit(g * 1.7)) * 0.95).multiplyScalar(1 + acak * 0.2); }
export const BUBUK = '#4e2b18';

/* Lumpang kayu dan alunya. Dasar lubangnya setinggi LUBANG, dan bibirnya di BIBIR. */
export const LUBANG = 0.44, BIBIR = 0.86;
export function lumpang(m) { const w = ['#c08a50', '#b57f47', '#c99559']; putar(m, [[0.001, LUBANG], [0.3, LUBANG + 0.02], [0.45, LUBANG + 0.14], [0.55, BIBIR], [0.7, BIBIR], [0.71, 0.72], [0.52, 0.3], [0.42, 0.2], [0.44, 0.12], [0.62, 0.04], [0.62, 0], [0.001, 0]], 18, (t, n, r) => (hypot(t.x, t.z) < 0.5 && t.y > 0.4 ? '#8a5a30' : t.y > BIBIR - 0.03 ? '#dcae72' : w[floor(r() * 3)]), [0, 0, 0], { beda: 0.05 }); m.tabung(0.575, 0.56, 0.05, 18, '#7c4a28', [0, 0.36, 0], { buka: true }); }
export const GENGGAM_ALU = 1.0, GELANG = 0.62;
export function alu(m) { m.batu(0.17, '#8a5a30', [0, 0.1, 0, 0, 0, 0, [1, 0.7, 1]], { rinci: 1 }); m.ruas([0, 0.1, 0], [0, 0.5, 0], 0.17, 0.12, '#b57f47', 9); m.ruas([0, 0.5, 0], [0, 1.5, 0], 0.12, 0.1, '#c99559', 9); m.batu(0.13, '#b57f47', [0, 1.52, 0, 0, 0, 0, [1, 0.7, 1]], { rinci: 1 }); }
export function gelang(m) { m.tabung(0.135, 0.14, 0.1, 10, P, [0, GELANG, 0], { beda: 0.02 }); }

/* Gelas belimbing di atas lepek. Isi 0 sampai 1 diubah jadi tinggi lewat tinggiAir(). */
export const GELAS = { r: 0.47, alas: 0.16, t: 1.02 }, tinggiAir = (isi) => GELAS.alas + 0.03 + isi * GELAS.t, ATAS = tinggiAir(1) + 0.05;
export function lepek(m) { putar(m, [[0.001, 0.045], [0.5, 0.05], [0.72, 0.1], [0.9, 0.15], [0.92, 0.135], [0.7, 0.05], [0.5, 0], [0.001, 0]], 26, (t) => (hypot(t.x, t.z) > 0.84 ? '#e2452f' : '#fff6e4'), [0, 0, 0], { beda: 0.02 }); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU; m.batu(0.042, i % 2 ? '#2f9a8f' : '#ffc62e', [cos(a) * 0.72, 0.112, sin(a) * 0.72, 0, 0, 0, [1, 0.15, 1]], { rinci: 0, beda: 0.02 }); } }
/** Kaca gelasnya saja, digambar tembus pandang. */
export function kaca(m) { const { r } = GELAS, n = 12; m.tabung(r, r, ATAS - 0.1, n, '#e4f6fb', [0, (ATAS + 0.1) / 2, 0], { buka: true, beda: 0.12 }); }
/** Bagian gelas yang tebal: alas, bibir, dan pegangannya. */
export function rangkaGelas(m) { const { r } = GELAS, w = '#d7eef5'; m.tabung(r + 0.012, r - 0.04, 0.1, 12, '#bfe0ea', [0, 0.11, 0]); m.tambah(new THREE.TorusGeometry(r + 0.004, 0.02, 5, 24), w, [0, ATAS, 0, P2, 0, 0], { beda: 0.02 }); const p = [[r, 0.86], [r + 0.2, 0.84], [r + 0.27, 0.66], [r + 0.2, 0.46], [r, 0.42]]; for (let i = 0; i < 4; i++) m.ruas([p[i][0], p[i][1], 0], [p[i + 1][0], p[i + 1][1], 0], 0.045, 0.045, w, 6, 0.04); }
/** Garis hijau batas air yang pas, menempel di luar gelasnya. */
export function garisPas(m) { const [a, b] = SEDUH.garis.map(tinggiAir), r = GELAS.r + 0.012; m.tabung(r, r, b - a, 24, '#45c463', [0, (a + b) / 2, 0], { buka: true, beda: 0 }); }
/** Buih di atas airnya, setinggi satu satuan supaya bisa ditarik ke atas. */
export function buih(m) { const r = GELAS.r - 0.025; m.tabung(r, r, 1, 14, '#c98f58', [0, 0.5, 0], { beda: 0.05 }); }
export function gelembung(m) { for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 0.4 * Math.sqrt((i + 0.5) / 26); m.batu(0.045 + (i % 4) * 0.012, ['#e6bb84', '#d8a469', '#f2d3a4'][i % 3], [cos(a) * r, 0, sin(a) * r, 0, 0, 0, [1, 0.62, 1]], { rinci: 1, beda: 0.03 }); } }
/** Pusaran di permukaan kopi waktu diaduk. */
export function pusaran(m) { for (let l = 0; l < 3; l++) for (let i = 0; i < 9; i++) { const q = (n, d) => { const a = (l / 3) * TAU + n * 0.3, r = 0.42 - n * 0.038 + d; return [cos(a) * r, 0, sin(a) * r]; }, d = 0.022 * (1 - i / 10); m.bidang([q(i, -d), q(i + 1, -d), q(i + 1, d), q(i, d)], '#c98f58', 0.04); } }

/* Ceret blirik. Titik nolnya di tengah badannya, dan paruhnya di kiri. */
export const PARUH = V(-0.86, 0.3, 0), GAGANG_CERET = V(0.02, 0.86, 0);
export function ceret(m) {
  const blirik = (t, n, r) => (r() > 0.8 ? '#dff3ea' : r() > 0.5 ? '#2f9a78' : '#268a6b'); putar(m, [[0.001, -0.36], [0.44, -0.36], [0.56, -0.2], [0.55, 0.05], [0.4, 0.28], [0.27, 0.34], [0.001, 0.34]], 20, blirik, [0, 0, 0], { beda: 0.04 }); m.tabung(0.24, 0.3, 0.06, 14, '#1f3f38', [0, 0.36, 0]); m.batu(0.07, '#1f3f38', [0, 0.44, 0], { rinci: 1 });
  m.ruas([-0.42, -0.12, 0], [-0.7, 0.14, 0], 0.15, 0.085, '#2f9a78', 8); m.ruas([-0.7, 0.14, 0], [-0.86, 0.3, 0], 0.085, 0.06, '#268a6b', 8); m.tabung(0.066, 0.066, 0.02, 8, '#1f3f38', [-0.862, 0.302, 0, 0, 0, 0.78]);
  const p = [[-0.36, 0.26], [-0.34, 0.66], [-0.16, 0.86], [0.2, 0.86], [0.36, 0.66], [0.38, 0.26]]; for (let i = 0; i < 5; i++) m.ruas([p[i][0], p[i][1], 0], [p[i + 1][0], p[i + 1][1], 0], 0.035, 0.035, i === 2 ? '#a9683a' : '#1f3f38', 6); m.ruas([-0.14, 0.86, 0], [0.18, 0.86, 0], 0.055, 0.055, '#c98f58', 7);
}
/* Sendok teh, dipegang dari atas. */
export const GENGGAM_SENDOK = 1.35;
export function sendokTeh(m) { m.batu(0.1, '#cfd8df', [0, 0.06, 0, 0, 0, 0, [0.85, 1.25, 0.35]], { rinci: 1 }); m.ruas([0, 0.16, 0], [0, 1.55, 0], 0.022, 0.034, '#c3ccd4', 6); m.batu(0.045, '#e2452f', [0, 1.56, 0, 0, 0, 0, [1.2, 0.8, 0.6]], { rinci: 1 }); }
export function tutupGelas(m) { const r = GELAS.r + 0.07; putar(m, [[r, 0], [r + 0.02, 0.05], [r * 0.72, 0.12], [r * 0.3, 0.16], [0.001, 0.165], [0.001, 0.12], [r * 0.7, 0.07], [r - 0.03, 0.01]], 22, (t) => (hypot(t.x, t.z) > r - 0.04 ? '#c2453a' : '#e8604a'), [0, 0, 0], { beda: 0.03 }); m.tabung(0.04, 0.05, 0.06, 8, '#ffc62e', [0, 0.19, 0]); m.batu(0.085, '#ffc62e', [0, 0.27, 0], { rinci: 1 }); }

/* Pelengkapnya, ditaruh di samping gelas */
const irisJahe = (m, x, y, z, a) => m.di([x, y, z, 0, a, 0], () => { m.tabung(0.13, 0.13, 0.035, 9, '#d9a866', [0, 0, 0, 0, 0, 0, [1.25, 1, 0.85]]); m.tabung(0.112, 0.112, 0.041, 9, '#ffe49a', [0, 0.001, 0, 0, 0, 0, [1.25, 1, 0.85]]); });
export const PELENGKAP = {
  jahe(m) { for (const [x, y, z, r, a] of [[0, 0.12, 0, 0.14, 0.2], [0.2, 0.15, 0, 0.11, 0.6], [-0.2, 0.12, 0.02, 0.115, -0.4], [0.08, 0.28, 0, 0.08, 1.2]]) m.batu(r, (t, n) => nada('#e0b478', 0.88 + n.y * 0.16), [x, y, z, 0, 0, a, [1.35, 0.85, 0.9]], { rinci: 1 }); irisJahe(m, 0.1, 0.03, 0.28, 0.4); irisJahe(m, -0.16, 0.03, 0.32, 1.2); irisJahe(m, -0.02, 0.06, 0.38, 2.1); },
  madu(m) { m.tabung(0.24, 0.24, 0.4, 12, '#ffb01e', [0, 0.2, 0], { beda: 0.03 }); m.tabung(0.19, 0.24, 0.07, 12, '#ffd070', [0, 0.435, 0]); m.tabung(0.22, 0.22, 0.09, 12, '#e2452f', [0, 0.51, 0]); m.kotak(0.28, 0.18, 0.02, '#fff6dc', [0, 0.2, 0.235]); m.batu(0.05, '#ffb01e', [0, 0.2, 0.25], { rinci: 0 }); },
  susu(m) { m.tabung(0.24, 0.24, 0.42, 14, '#fff6e4', [0, 0.21, 0]); m.tabung(0.244, 0.244, 0.2, 14, '#3f8fd0', [0, 0.2, 0], { buka: true }); m.tabung(0.25, 0.25, 0.02, 14, '#c9d2dc', [0, 0.42, 0]); for (const s of SISI) m.tabung(0.03, 0.03, 0.024, 7, '#4b4652', [s * 0.13, 0.425, 0]); m.batu(0.075, '#ffffff', [0, 0.21, 0.235, 0, 0, 0, [1.2, 1, 0.25]], { rinci: 1 }); for (const s of SISI) m.batu(0.03, '#3a3440', [s * 0.04, 0.23, 0.255], { rinci: 0 }); },
  kelapa(m) { putar(m, [[0.001, 0.09], [0.16, 0.12], [0.25, 0.26], [0.26, 0.34], [0.32, 0.34], [0.32, 0.22], [0.2, 0.04], [0.001, 0]], 16, (t) => (hypot(t.x, t.z) < 0.262 && t.y > 0.08 ? '#fffdf4' : t.y > 0.33 ? '#fffdf4' : '#7d5232'), [0, 0, 0], { beda: 0.05 }); m.tabung(0.215, 0.18, 0.02, 14, '#e8f4f0', [0, 0.22, 0]); },
};
/** Yang mengendap di dasar gelas sebelum diaduk, dan warna kopinya sesudah tercampur. */
export const ENDAPAN = { jahe: '#e6c070', madu: '#ffb01e', susu: '#fff3dc', kelapa: '#f4efe2' }, WARNA = { '': '#3a1d10', jahe: '#4a2613', madu: '#5a2c0f', susu: '#a4693a', kelapa: '#7a4a2a' };
/** Jemuran biji di tampah kecil, tempat bijinya didinginkan. */
export function tampahKecil(m) { putar(m, [[0.001, 0.04], [0.56, 0.045], [0.68, 0.12], [0.73, 0.12], [0.62, 0], [0.001, 0]], 24, (t, n, r) => (hypot(t.x, t.z) > 0.66 ? '#a9683a' : r() > 0.5 ? '#ecd49a' : '#e0c27e'), [0, 0, 0], { beda: 0.05 }); }

/** Kopi yang sudah jadi, tanpa bagian tembus pandang supaya bisa dibawa di planet dan dipajang di warung. */
export function kopiJadi(m, { tambah = [] } = {}) {
  const j = tambah[0] || '', { r } = GELAS, air = tinggiAir(0.86); lepek(m); m.di([-0.06, 0.05, 0], () => {
    rangkaGelas(m); m.tabung(r - 0.005, r - 0.02, air - 0.16, 12, (t) => (t.x < -0.22 && t.x > -0.4 && t.z > 0 ? nada(WARNA[j], 1.9) : WARNA[j]), [0, (air + 0.16) / 2, 0], { beda: 0.06 }); m.tabung(r, r, ATAS - air, 12, '#e4f6fb', [0, (ATAS + air) / 2, 0], { buka: true, beda: 0.08 }); m.tabung(r - 0.03, r - 0.03, 0.02, 14, nada(WARNA[j], 1.35), [0, air + 0.012, 0]);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, d = i % 3 ? 0.4 : 0.31; m.batu(0.035 + (i % 3) * 0.012, ['#e6bb84', '#d8a469', '#f2d3a4'][i % 3], [cos(a) * d, air + 0.025, sin(a) * d, 0, 0, 0, [1, 0.5, 1]], { rinci: 0 }); } if (j === 'jahe') for (const [x, z, a] of [[0.05, 0.1, 0.4], [-0.14, -0.05, 1.6]]) irisJahe(m, x, air + 0.04, z, a); if (j === 'kelapa') for (let i = 0; i < 9; i++) m.kotak(0.13, 0.02, 0.028, '#fffdf4', [cos(i * 2.4) * 0.2, air + 0.035, sin(i * 2.4) * 0.2, 0, i * 1.3, 0]); if (j === 'susu') for (let i = 0; i < 7; i++) { const a = i * 0.62; m.batu(0.045, '#fff3dc', [cos(a) * (0.28 - i * 0.035), air + 0.028, sin(a) * (0.28 - i * 0.035), 0, 0, 0, [1.2, 0.35, 1]], { rinci: 0 }); }
  }); m.di([0.3, 0.13, 0.62, P2 * 0.96, 0, -1.25, 0.62], () => sendokTeh(m)); m.di([-0.62, 0.12, 0.48, 0, 0.5, 0, 0.62], () => (PELENGKAP[j] ? PELENGKAP[j](m) : gulaMerah(m)));
}
function gulaMerah(m) { for (const [x, y, z, a] of [[0, 0.09, 0, 0.3], [0.24, 0.09, 0.06, 1], [0.1, 0.25, 0.02, 0.6]]) m.kotak(0.22, 0.17, 0.2, '#a5562a', [x, y, z, 0, a, 0], { atas: 0.86 }); }
