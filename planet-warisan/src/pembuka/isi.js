// Bentuk untuk cerita pembuka: kamar kos, paket nyasar, kunci, ruang kemudi bajaj, bulan, dan buku catatan Kakek. Dipakai adegan.js di folder ini dan gambar konsep di contoh/pembuka.html.
import { V, nada, putar } from '../bentuk.js'; import { W, orang } from '../tokoh.js'; import * as Tamu from '../gaya/tamu.js'; import { KOMIK } from '../gaya/mutu.js';
const P2 = Math.PI / 2, TAU = Math.PI * 2, SISI = [-1, 1], { sin, cos, floor, abs } = Math;

/* Kakek: rambut dan kumisnya putih, badannya sehat, dan dia belum meninggal. gaya: 'rumah' memakai kaus dan sarung, 'jalan' memakai kemeja pantai dan kacamata hitam. */
function kakekLama(m, { gaya = 'rumah', ...o } = {}) {
  const jalan = gaya === 'jalan', kotak = (t, n, r) => ['#2f6f8c', '#3a82a3', '#25596f', '#f0e2c0'][floor(r() * 4)], pantai = (t, n, r) => ['#ff8a4a', '#ff9d5e', '#ffd048', '#fff6e4'][floor(r() * 4)];
  orang(m, { kulit: W.kulit, baju: jalan ? pantai : '#fbf6ea', lengan: jalan ? '#ff8a4a' : W.kulit, ...(jalan ? { celana: '#c9b48a' } : { rok: kotak }), sandal: '#2f7fd0', raut: { mata: jalan ? 'merem' : 'bulat', mulut: 'senyum', kumis: '#fbf8f0', alis: '#fbf8f0' }, ...o,
    badan(m) { if (!jalan) m.tabung(0.45, 0.47, 0.13, 9, '#f0e2c0', [0, 0.55, 0], { buka: true }); },
    atas(m) { const u = '#f4f1ea'; m.batu(0.6, (t) => (t.y > 0.3 || t.y < -0.24 || t.z > 0.06 ? null : u), [0, 0.02, -0.03, 0, 0.3, 0, [1.08, 0.98, 1.02]], { rinci: 2, beda: 0.04 }); for (const s of SISI) m.batu(0.13, u, [s * 0.57, 0.1, 0.06], { rinci: 0 });
      if (jalan) { for (const s of SISI) m.batu(0.17, '#241c30', [s * 0.21, 0.02, 0.545, 0, s * 0.34, 0, [1.1, 0.85, 0.3]], { beda: 0 }); m.kotak(0.12, 0.035, 0.03, '#241c30', [0, 0.05, 0.6], { beda: 0 }); m.tabung(0.98, 1.0, 0.05, 12, '#f0d79a', [0, 0.33, -0.06, -0.16, 0, 0]); m.tabung(0.42, 0.58, 0.34, 10, '#f5e0aa', [0, 0.5, -0.09, -0.16, 0, 0]); m.tabung(0.575, 0.6, 0.1, 10, W.merah, [0, 0.4, -0.075, -0.16, 0, 0], { buka: true }); } } });
}

export const kakek = KOMIK ? Tamu.kakek : kakekLama;

/* Kamar kos */
export const KAMAR = { belakang: -2.5, jendela: [0.62, 3.2] };
export function kamar(m) {
  const ubin = ['#cfd6cf', '#bcc6c1', '#d8ddd4']; for (let i = 0; i < 12; i++) for (let j = 0; j < 9; j++) m.kotak(0.94, 0.1, 0.94, ubin[(i + j) % 2 ? 1 : (i * 3 + j) % 5 ? 0 : 2], [-5.4 + i * 0.96, -0.05, -2.3 + j * 0.96], { beda: 0.03 });
  const z = KAMAR.belakang; for (let i = 0; i < 12; i++) for (let j = 0; j < 6; j++) m.kotak(0.97, 0.97, 0.1, j ? '#79b3a4' : '#4f8c84', [-5.4 + i * 0.96, 0.48 + j * 0.96, z - 0.1], { beda: 0.035 }); m.kotak(12, 0.1, 0.08, '#e9e0c8', [0, 0.98, z - 0.02]); m.kotak(12, 0.16, 0.1, '#3a6a68', [0, 0.08, z]);
  // Kasur lantai dengan seprai garis, bantal, dan guling.
  m.di([-2.35, 0, -0.9, 0, 0.06, 0], () => { m.kotak(2.0, 0.34, 3.2, '#f2ead6', [0, 0.17, 0], { atas: 0.97 }); for (let i = 0; i < 8; i++) m.kotak(0.255, 0.05, 3.16, i % 2 ? '#e8604a' : '#fff1dc', [-0.87 + i * 0.249, 0.36, 0], { beda: 0.03 }); m.kotak(1.3, 0.3, 0.66, '#fff6e4', [0.12, 0.52, -1.14, -0.25, 0.06, 0], { atas: 0.8 }); m.ruas([0.66, 0.54, -0.6], [0.5, 0.54, 0.9], 0.2, 0.2, '#7fb6e6', 8); });
  // Baju pemain di gantungan, dan kalender.
  m.di([-1.42, 3.0, z + 0.1], () => { m.batu(0.05, '#d9dee6', [0, 0.48, 0]); for (let i = 0; i < 5; i++) m.kotak(0.74 + i * 0.03, 0.18, 0.12, i % 2 ? W.merah : '#f4efe0', [0, 0.26 - i * 0.18, 0]); for (const s of SISI) { m.ruas([s * 0.3, 0.3, 0], [s * 0.62, 0.0, 0.04], 0.12, 0.12, '#f4efe0', 6); m.ruas([s * 0.55, 0.06, 0.03], [s * 0.64, -0.04, 0.04], 0.125, 0.125, W.merah, 6); } });
  // Kipas angin kecil dan mi gelas yang sudah dingin.
  m.di([2.05, 0, -1.55, 0, -0.5, 0], () => { m.tabung(0.34, 0.42, 0.12, 12, '#3a4a78', [0, 0.06, 0]); m.ruas([0, 0.1, 0], [0, 0.9, 0], 0.06, 0.05, '#d9dee6', 6); m.di([0, 1.12, 0.06], () => { m.batu(0.13, '#3a4a78', [0, 0, 0.04]); for (let i = 0; i < 4; i++) m.di([0, 0, 0.06, 0, 0, i * P2 + 0.4], () => m.bidang([[0, 0, 0], [0.12, 0.2, 0.03], [0.1, 0.44, 0.03], [-0.08, 0.44, 0]], '#6fc0e0')); for (let i = 0; i < 16; i++) { const a = (i / 16) * TAU, b = ((i + 1) / 16) * TAU; for (const r of [0.52, 0.34]) m.ruas([cos(a) * r, sin(a) * r, 0.14], [cos(b) * r, sin(b) * r, 0.14], 0.016, 0.016, '#e6ebf2', 4); if (i % 2) m.ruas([0, 0, 0.17], [cos(a) * 0.52, sin(a) * 0.52, 0.14], 0.01, 0.01, '#e6ebf2', 3); } }); });
  m.di([1.62, 0, 0.62, 0, 0.4, 0], () => { m.tabung(0.24, 0.17, 0.42, 12, (t) => (abs(t.y) < 0.1 ? '#ffd048' : '#e2452f'), [0, 0.21, 0]); m.tabung(0.215, 0.215, 0.02, 12, '#f0c868', [0, 0.41, 0]); m.ruas([0.05, 0.4, 0], [0.3, 0.78, -0.12], 0.022, 0.026, '#fff6e4', 5); m.ruas([0.0, 0.4, 0.06], [0.26, 0.8, 0.0], 0.022, 0.026, '#fff6e4', 5); });
}
/** Pemandangan kota malam di balik jendela. Digambar tanpa cahaya. */
export function kota(m) {
  ['#1d2150', '#262a62', '#343474', '#4a4286'].forEach((w, i) => m.kotak(2.1, 0.44, 0.02, w, [0, 1.5 - i * 0.42, 0], { beda: 0 }));
  for (const [x, l, t, w] of [[-0.82, 0.36, 0.8, '#181a3c'], [-0.44, 0.34, 0.52, '#20234e'], [-0.1, 0.3, 1.06, '#15173a'], [0.26, 0.38, 0.62, '#20234e'], [0.62, 0.28, 0.9, '#181a3c'], [0.92, 0.3, 0.5, '#20234e']]) { m.kotak(l, t, 0.02, w, [x, t / 2 - 0.02, 0.02], { beda: 0 }); for (let i = 0; i < floor(t / 0.15) - 1; i++) for (const s of SISI) if (m.r() > 0.4) m.kotak(0.06, 0.07, 0.01, m.r() > 0.3 ? '#ffd870' : '#9fd8f0', [x + s * l * 0.22, 0.14 + i * 0.15, 0.035], { beda: 0 }); }
}
export function bingkaiKota(m) { const k = '#e9e0c8'; for (const s of SISI) m.kotak(0.12, 1.9, 0.18, k, [s * 1.02, 0.82, 0.04]); for (const y of [-0.12, 1.74]) m.kotak(2.26, 0.13, 0.24, k, [0, y, 0.05]); m.kotak(0.06, 1.8, 0.08, k, [0, 0.8, 0.05]); m.kotak(2.0, 0.06, 0.08, k, [0, 0.82, 0.05]); m.kotak(0.3, 0.3, 0.02, '#4fae5a', [-0.7, 0.05, 0.16], { atas: 1.3 }); m.tabung(0.14, 0.1, 0.2, 8, '#c9552f', [-0.7, 0.04, 0.14]); for (let i = 0; i < 6; i++) { const a = i * 1.05; m.bidang([[-0.7, 0.12, 0.14], [-0.7 + cos(a) * 0.12, 0.3, 0.14 + sin(a) * 0.1], [-0.7 + cos(a) * 0.26, 0.42 + (i % 2) * 0.1, 0.14 + sin(a) * 0.14]], i % 2 ? '#4fae4a' : '#7fd050'); } }

/* Paket yang nyasar sebelas tahun: penyok, dilakban berkali-kali. Titik nol di alasnya. kupas: 0 sampai 1, lakban yang sudah ditarik. */
export const DUS = { l: 2.1, t: 1.24, d: 1.6 };
export function dus(m, { kupas = 0, buka = 0 } = {}) {
  const { t } = DUS; badanDus(m); ENGSEL.forEach((e, i) => m.di([...e.p, ...e.sumbu.map((s) => s * (buka ? 0.45 + buka * 1.5 : 0))], () => tutupDus(m, i))); if (buka) return;
  m.kotak(DUS.l, 0.02, 0.03, '#7a5230', [0, t + 0.018, 0]); lakban(m, kupas);
}
/** Empat tutupnya, masing-masing dengan engselnya sendiri. sumbu: arah membukanya. */
export const ENGSEL = [...SISI.map((s) => ({ p: [0, DUS.t + 0.015, s * (DUS.d / 2 - 0.02)], sumbu: [s, 0, 0] })), ...SISI.map((s) => ({ p: [s * (DUS.l / 2 - 0.02), DUS.t - 0.02, 0], sumbu: [0, 0, -s] }))];
export function tutupDus(m, i) { const { l, d } = DUS, s = i % 2 ? 1 : -1; if (i < 2) m.kotak(l, 0.04, d / 2 - 0.01, '#d19d63', [0, 0, -s * d / 4]); else m.kotak(d / 2, 0.03, d - 0.1, '#bf8a50', [-s * d / 4, 0, 0]); }
export function badanDus(m) {
  const { l, t, d } = DUS, w = ['#c99459', '#bf8a50', '#d19d63'];
  for (const s of SISI) { m.kotak(l, t, 0.05, w[0], [0, t / 2, s * (d / 2 - 0.02), s * 0.02, 0, 0]); m.kotak(0.05, t, d, w[1], [s * (l / 2 - 0.02), t / 2, 0, 0, 0, s * -0.02]); } m.kotak(l - 0.1, 0.04, d - 0.1, '#8f6236', [0, 0.05, 0]);
  // Penyok di pojok, dan sisa lakban dari tiap kali dia salah alamat.
  m.batu(0.16, '#a87542', [l / 2 - 0.06, t - 0.12, d / 2 - 0.05], { rinci: 0 }); m.kotak(0.3, 0.2, 0.012, '#e8d9b0', [0.78, 0.98, d / 2 + 0.02, 0, 0, -0.4]);
}
/** Lakban yang melintang di atas kardus. Ujung kirinya terkelupas dan menggulung sejauh kupas. */
export function lakban(m, kupas) {
  const { l, t } = DUS, L = '#f3c14e', x0 = -l / 2 + kupas * l; if (l / 2 - x0 > 0.01) m.kotak(l / 2 - x0, 0.016, 0.26, L, [(l / 2 + x0) / 2, t + 0.052, 0], { beda: 0.02 }); for (const s of SISI) if (s > 0 || !kupas) m.kotak(0.016, 0.42, 0.26, L, [s * (l / 2 + 0.02), t - 0.17, 0]);
  if (kupas) { let p = [x0, t + 0.06]; const n = 7, g = kupas * 0.75; for (let i = 0; i < n; i++) { const a = 2.2 - i * 0.42, q = [p[0] + cos(a) * g * 0.36, p[1] + sin(a) * g * 0.36]; m.bidang([[p[0], p[1], -0.13], [p[0], p[1], 0.13], [q[0], q[1], 0.13], [q[0], q[1], -0.13]], i % 2 ? L : '#ffd873'); p = q; } }
}

/* Kunci bajaj dengan gantungan planet kecil. Batangnya ke arah -y, kepalanya di titik nol. */
export function kunci(m) {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU, b = ((i + 1) / 12) * TAU; m.ruas([cos(a) * 0.15, 0.1 + sin(a) * 0.13, 0], [cos(b) * 0.15, 0.1 + sin(b) * 0.13, 0], 0.058, 0.058, '#e2452f', 6); }
  m.ruas([0, -0.03, 0], [0, -0.62, 0], 0.045, 0.04, '#e9d48a', 6); for (const [y, l] of [[-0.42, 0.13], [-0.5, 0.09], [-0.58, 0.13]]) m.kotak(l, 0.05, 0.05, '#e9d48a', [l / 2, y, 0]);
}
export function gantunganPlanet(m) { let p = [0, 0.22, 0]; for (let i = 0; i < 5; i++) { const q = [0.1 + i * 0.09, 0.3 - i * 0.03, 0.02]; m.ruas(p, q, 0.02, 0.02, i % 2 ? '#d9dee6' : '#aeb8c4', 5); p = q; } m.di([0.68, 0.14, 0.02], () => { m.batu(0.2, (t) => (sin(t.x * 21) + cos(t.y * 17 + t.z * 9) > -0.2 ? '#6cc04a' : '#4fa9dc'), [0, 0, 0], { rinci: 2 }); m.di([0, 0.18, 0], () => { m.kotak(0.1, 0.07, 0.08, '#fff1dc', [0, 0.03, 0]); m.tabung(0, 0.1, 0.08, 4, '#d9502f', [0, 0.1, 0]); }); }); }

/* Ruang kemudi bajaj yang sempit, dilihat dari kursi sopir. Depannya ke -z. Titik nol di tengah dasbor. */
export const KEMUDI = { ukur: [-0.62, 0.13, 0.56], tuas: [0, 0.12, 0.42], kunci: [0.55, 0.0, 0.62], miring: -0.62 };
export function kemudi(m) {
  const o = '#f2742a', t = '#c9551a', h = '#33303d';
  // Rangka kaca depan dan atapnya.
  for (const s of SISI) { m.ruas([s * 1.24, 0.5, -0.42], [s * 1.16, 3.1, -0.1], 0.11, 0.09, o, 7); m.ruas([s * 1.18, 0.5, -0.38], [s * 1.1, 3.1, -0.05], 0.035, 0.035, W.putih, 5); m.kotak(0.12, 3.2, 1.6, h, [s * 1.36, 1.9, 0.6]); } m.kotak(2.9, 0.7, 0.9, h, [0, 3.42, 0.1]); m.kotak(2.5, 0.09, 0.12, o, [0, 3.06, -0.1]);
  // Dasbor: bibir atas, panel miring, dan badan di bawahnya.
  m.kotak(2.7, 0.18, 0.9, t, [0, 0.5, -0.12], { atas: 0.97 }); m.di([0, 0.12, 0.42, KEMUDI.miring, 0, 0], () => { m.kotak(2.7, 0.95, 0.2, o, [0, 0, 0]); m.kotak(2.72, 0.05, 0.24, W.putih, [0, 0.47, 0]); m.kotak(2.72, 0.05, 0.24, W.putih, [0, -0.47, 0]); }); m.kotak(2.7, 2.6, 0.3, t, [0, -1.6, 0.62]); for (let i = 0; i < 4; i++) m.kotak(1.1, 0.05, 0.04, nada(t, 0.72), [0, -0.72 - i * 0.15, 0.785]);
  // Celah tuas dari JALAN ke TERBANG.
  m.di([...KEMUDI.tuas, KEMUDI.miring, 0, 0], () => { m.kotak(0.3, 0.44, 0.06, h, [0, -0.05, 0.1]); m.kotak(0.08, 0.35, 0.08, '#15131c', [0, -0.05, 0.11]); });
  // Rumah kunci.
  m.di([KEMUDI.kunci[0], KEMUDI.kunci[1], KEMUDI.kunci[2] - 0.1, 0.72, 0, 0], () => { m.tabung(0.25, 0.27, 0.26, 14, '#aeb8c4', [0, -0.02, 0]); m.tabung(0.18, 0.18, 0.28, 12, h, [0, -0.01, 0]); });
  // Setang, seperti motor.
  m.ruas([-1.2, -0.5, 1.16], [1.2, -0.5, 1.16], 0.06, 0.06, '#aeb8c4', 7); for (const s of SISI) m.ruas([s * 0.62, -0.5, 1.16], [s * 1.24, -0.5, 1.16], 0.095, 0.095, h, 8); m.ruas([0, -0.5, 1.16], [0, -1.3, 0.8], 0.09, 0.12, h, 7);
  // Tanaman kecil yang dirawat Kakek di atas dasbor.
  m.di([-0.84, 0.58, 0.0], () => { m.tabung(0.15, 0.11, 0.2, 9, '#5fc4e2', [0, 0.1, 0]); for (let i = 0; i < 7; i++) { const a = i * 0.9; m.bidang([[0, 0.18, 0], [cos(a) * 0.09, 0.32, sin(a) * 0.09], [cos(a) * 0.2, 0.38 + (i % 2) * 0.13, sin(a) * 0.17]], i % 2 ? '#4fae4a' : '#7fd050'); } });
}
export function tuas(m) { m.ruas([0, 0, 0], [0, 0, 0.42], 0.045, 0.04, '#d9dee6', 7); m.batu(0.13, W.merah, [0, 0, 0.5], { rinci: 2, beda: 0.02 }); }
export function wiper(m) { m.ruas([0, 0, 0], [0, 0.8, 0.08], 0.018, 0.014, '#22202a', 5); m.ruas([0, 0.38, 0.06], [0, 1.4, 0.16], 0.022, 0.022, '#22202a', 4); }
/** Hiasan yang tergantung di kaca: sandal jepit kecil. */
export function gantunganKaca(m) { m.ruas([0, 0, 0], [0, -1.0, 0], 0.012, 0.012, '#fff6e4', 4); m.di([0, -1.24, 0, -P2, -0.2, 0.15], () => { m.kotak(0.2, 0.06, 0.44, '#2f7fd0', [0, 0, 0], { atas: 0.92 }); m.kotak(0.165, 0.03, 0.4, '#fff6e4', [0, -0.035, 0]); for (const s of SISI) m.ruas([0, -0.05, -0.12], [s * 0.09, -0.07, 0.06], 0.022, 0.022, W.merah, 5); }); }
/** Gang di depan kos, malam dan basah. Jalannya ke arah -z, permukaannya di y = 0. */
export function gang(m) {
  for (let j = 0; j < 22; j++) for (let i = 0; i < 6; i++) m.kotak(1.02, 0.1, 1.02, ['#4a4a68', '#42425f', '#525274'][(i * 2 + j * 3) % 3], [-2.6 + i * 1.04, -0.05, 2 - j * 1.04], { beda: 0.06 });
  const rumah = ['#c97a6a', '#6f9fc0', '#d9b06a', '#7fb08a', '#b080b0']; for (const s of SISI) for (let i = 0; i < 6; i++) { const z = 0.6 - i * 3.6 - (s > 0 ? 1.4 : 0), w = rumah[(i * 2 + (s > 0 ? 3 : 0)) % 5]; m.kotak(1.6, 3.1, 3.4, w, [s * 3.7, 1.5, z]); m.kotak(1.64, 0.5, 3.42, nada(w, 0.7), [s * 3.7, 0.25, z]); m.di([s * 3.5, 3.2, z, 0, 0, s * 0.42], () => m.kotak(2.4, 0.12, 3.6, '#a8452f', [0, 0, 0])); m.kotak(0.06, 1.7, 0.8, '#5a3b2c', [s * 2.88, 0.85, z + 0.8]); }
  for (const [x, z] of [[-2.55, -3.4], [2.5, -8]]) { m.ruas([x, 0, z], [x, 4.0, z], 0.07, 0.05, '#2e2f48', 6); m.ruas([x, 3.95, z], [x * 0.68, 4.1, z], 0.045, 0.04, '#2e2f48', 5); }
  // Kucing kampung yang menonton dari pinggir, dan ember yang menampung bocor.
  m.di([-1.62, 0, -4.6, 0, 0.5, 0, 1.5], () => { m.batu(0.2, '#f0a04a', [0, 0.2, 0, 0, 0, 0, [0.85, 1, 0.9]], { rinci: 1 }); m.batu(0.16, '#f0a04a', [0, 0.46, 0.06], { rinci: 1 }); for (const s of SISI) { m.tabung(0, 0.06, 0.1, 4, '#d98a38', [s * 0.09, 0.62, 0.05]); m.batu(0.028, '#fff3a0', [s * 0.06, 0.48, 0.2], { beda: 0, terang: 1.4 }); } m.ruas([0.1, 0.06, -0.12], [0.36, 0.2, -0.1], 0.045, 0.035, '#d98a38', 5); });
}
export function jendelaGang(m) { for (const s of SISI) for (let i = 0; i < 6; i++) { if ((i + (s > 0 ? 1 : 0)) % 3 === 2) continue; const z = 0.6 - i * 3.6 - (s > 0 ? 1.4 : 0); m.kotak(0.05, 0.8, 0.9, '#ffd870', [s * 2.88, 1.7, z - 0.6], { beda: 0 }); } for (const [x, z] of [[-2.55, -3.4], [2.5, -8]]) m.kotak(0.4, 0.08, 0.16, '#fff0b0', [x * 0.68, 4.05, z], { beda: 0 }); }

/* Bulan, tempat Nini Anteh menenun ditemani kucingnya. Jari-jarinya 1. */
export function bulan(m) {
  const kawah = [[0.5, 0.35, 0.79, 0.3], [-0.42, 0.1, 0.9, 0.24], [0.1, -0.45, 0.88, 0.28], [-0.62, -0.42, 0.66, 0.2], [0.72, -0.2, 0.66, 0.17], [-0.2, 0.62, 0.75, 0.16]].map(([x, y, z, r]) => [V(x, y, z).normalize(), r]);
  m.batu(1, (t) => { const n = t.clone().normalize(); for (const [k, r] of kawah) { const d = n.distanceTo(k); if (d < r * 0.78) return '#b9a889'; if (d < r) return '#fff6dc'; } return '#ecdcb4'; }, [0, 0, 0], { rinci: 9, beda: 0.035 });
}
export function anteh(m) { rumahAnteh(m); m.di([...NINI.p, 0, NINI.putar, 0, NINI.skala], () => niniAnteh(m)); }
/** Tempat duduk Nini Anteh di dalam rumahnya. */
export const NINI = { p: [0.06, 0.08, 0], putar: 0.35, skala: 0.29 };
const niniLama = (m, o) => orang(m, { kulit: W.langsat, baju: '#b8447a', rok: '#5a3f98', tangan: [[[-0.5, 0.8, 0.3], [-0.3, 0.8, 0.62]], [[0.5, 0.8, 0.3], [0.3, 0.8, 0.62]]], raut: { mulut: 'senyum', mata: 'merem' }, atas(m) { m.batu(0.61, (t) => (t.z > 0.12 && t.y < 0.26 ? null : '#e9e6f2'), [0, 0.05, -0.05], { rinci: 2 }); m.batu(0.26, '#e9e6f2', [0, 0.52, -0.3]); m.ruas([-0.3, 0.6, -0.3], [0.3, 0.66, -0.3], 0.03, 0.03, W.emas, 4); }, ...o });
export const niniAnteh = KOMIK ? Tamu.niniAnteh : niniLama;
export function rumahAnteh(m) { // titik nol di tanah bulan, tinggi rumahnya sekitar 1
  m.kotak(1.1, 0.08, 0.8, '#a9683a', [0, 0.04, 0]); for (const x of SISI) for (const z of SISI) m.ruas([x * 0.48, 0.05, z * 0.32], [x * 0.48, 0.8, z * 0.32], 0.035, 0.035, '#8a5230', 5); m.tabung(0.16, 0.92, 0.42, 4, '#6a4fa8', [0, 1.0, 0, 0, P2 / 2, 0]); m.tabung(0, 0.17, 0.12, 4, '#8a6fd0', [0, 1.26, 0, 0, P2 / 2, 0]);
  m.di([-0.62, 0.02, 0.5, 0, 0.6, 0, 0.62], () => { m.batu(0.2, '#2a2436', [0, 0.2, 0, 0, 0, 0, [0.85, 1, 0.9]], { rinci: 1 }); m.batu(0.16, '#2a2436', [0, 0.46, 0.06], { rinci: 1 }); for (const s of SISI) { m.tabung(0, 0.06, 0.1, 4, '#2a2436', [s * 0.09, 0.62, 0.05]); m.batu(0.028, '#fff3a0', [s * 0.06, 0.48, 0.2], { beda: 0, terang: 1.4 }); } });
}
/** Kain batik panjang yang ditenun di bulan dan melambai di antariksa. */
export function kainBulan(m, n = 26) { const w = ['#b8447a', '#ffd048', '#5a3f98', '#fff1dc'], P = (i) => { const t = i / n; return [t * 2.6, sin(t * 7) * 0.16 - t * t * 0.7, cos(t * 5) * 0.12]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1); for (let j = 0; j < 3; j++) m.bidang([[a[0], a[1] - j * 0.1, a[2]], [a[0], a[1] - (j + 1) * 0.1, a[2]], [b[0], b[1] - (j + 1) * 0.1, b[2]], [b[0], b[1] - j * 0.1, b[2]]], w[(i + j) % 4], 0.04); } }

/* Buku catatan Kakek yang terbuka. Dilihat dari atas, bagian atas bukunya ke -z. */
export const BUKU = { l: 1.5, d: 3.3, t: 0.2 };
export function buku(m) {
  const { l, d, t } = BUKU, batik = (q, n, r) => ['#6b3a2a', '#7d4632', '#5a2f22', '#e0b45a'][floor(r() * 4)]; m.kotak(l * 2 + 0.26, 0.06, d + 0.2, batik, [0, 0.03, 0], { per: 1 });
  for (const s of SISI) { const n = 7; for (let i = 0; i < n; i++) { const f = (k) => 0.08 + t * (0.35 + 0.65 * sin(Math.min(1, (k / n) * 1.25 + 0.1) * P2 * 1.35)), x = (k) => s * (k / n) * l; for (const [a, b] of [[i, i + 1]]) { const q = [[x(a), f(a), -d / 2], [x(a), f(a), d / 2], [x(b), f(b), d / 2], [x(b), f(b), -d / 2]]; m.bidang(s > 0 ? q : q.reverse(), i ? '#fbf1d8' : '#ecdcb8', 0.012); m.bidang([[x(a), 0.05, d / 2], [x(b), 0.05, d / 2], [x(b), f(b), d / 2], [x(a), f(a), d / 2]], '#e2cfa2', 0.05); } } m.kotak(0.03, 0.2, d, '#e8d6ac', [s * l, 0.14, 0]); }
}
export function pensil(m) { m.ruas([0, 0, -0.55], [0, 0, 0.45], 0.05, 0.05, '#2f9b6a', 6); m.ruas([0, 0, 0.45], [0, 0, 0.6], 0.05, 0.008, '#f0d2a0', 6); m.ruas([0, 0, -0.66], [0, 0, -0.55], 0.05, 0.05, '#ef7f9a', 6); }
/** Sudut foto dari kertas, supaya fotonya kelihatan ditempel. */
export function selotip(m, w = '#ffe08acc') { m.kotak(0.34, 0.008, 0.12, w.slice(0, 7), [0, 0, 0], { beda: 0.02 }); }
/** Sandal jepit terbang. */
export function sandal(m) { m.kotak(0.17, 0.05, 0.36, '#2f7fd0', [0, 0, 0], { atas: 0.92 }); m.kotak(0.14, 0.02, 0.32, '#fff6e4', [0, 0.03, 0]); m.kotak(0.15, 0.04, 0.05, '#e2452f', [0, 0.07, 0.05]); }
/** Kertas cokelat yang membungkus bajajnya, dilihat dari dalam. s: -1 separuh kiri, 1 separuh kanan. Titik nol di tepi luarnya. */
export function bungkus(m, s) { const n = 9, a = -0.2, b = 2.9, ujung = (i) => -s * (1.42 + (i % 2 ? 0.1 : -0.08) + 0.05 * sin(i * 2.3)); for (let i = 0; i < n; i++) { const y0 = a + ((b - a) * i) / n, y1 = a + ((b - a) * (i + 1)) / n; m.bidang([[0, y0, 0], [ujung(i), y0, 0], [ujung(i + 1), y1, 0], [0, y1, 0]], i % 2 ? '#c99459' : '#c28c52', 0.04); } m.kotak(0.14, 1.1, 0.012, '#f3c14e', [-s * 0.7, 1.6, 0.02, 0, 0, s * 0.5]); }
/** Kertas cokelat bekas bungkus bajaj, sobek dan terbang tertinggal. */
export function sobekan(m) { for (const [x, y, z, a, s] of [[0, 0, 0, 0.3, 1], [0.7, -0.5, 0.2, 1.4, 0.7], [-0.5, -0.9, -0.2, 2.2, 0.8], [0.3, -1.5, 0.1, 0.9, 0.55]]) m.di([x, y, z, a, a * 2, a * 0.7, s], () => { m.bidang([[-0.3, 0, -0.2], [0.1, 0.08, -0.28], [0.34, 0.02, 0.05], [0.02, -0.05, 0.26]], '#c99459'); m.bidang([[-0.3, 0, -0.2], [0.02, -0.05, 0.26], [-0.28, 0.04, 0.2]], '#b9824a'); }); }
export { putar };
