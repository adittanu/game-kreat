// Kamar buatan: latar layar judul, dan tempat bermain kalau kameranya tidak dipakai. Pemain berdiri di titik nol, kasurnya di depan.
import { Model, MATA } from './bentuk.js';
export const KASUR = { z: -2.75, lebar: 2.7, dalam: 1.6, kolong: 0.56 };
/** Arah dari HP ke tengah kolong. */
export const arahKolong = (tinggi) => { const y = 0.26 - tinggi, z = KASUR.z, n = Math.hypot(y, z); return [0, y / n, z / n]; };
export function buatKamar() {
  const m = new Model(71, 0.05), L = 3.4, D = -4.6, B = 3, T = 2.9, { z, lebar, dalam, kolong } = KASUR;
  // Lantai tegel kunci.
  const s = 0.34; for (let i = -10; i < 10; i++) for (let j = -14; j < 9; j++) { const x = i * s, y = j * s, g = (i + j) & 1, w = g ? '#e9d8b4' : '#2f8f86'; m.bidang([[x, 0, y + s], [x + s, 0, y + s], [x + s, 0, y], [x, 0, y]], w, 0.07); if (!g) m.bidang([[x + s / 2, 0.001, y + s * 0.82], [x + s * 0.82, 0.001, y + s / 2], [x + s / 2, 0.001, y + s * 0.18], [x + s * 0.18, 0.001, y + s / 2]], '#f2b84b', 0.05); }
  // Tembok dua warna.
  const tembok = (a, b) => { const [x1, z1] = a, [x2, z2] = b; for (const [y1, y2, w] of [[0, 0.12, '#7a4b35'], [0.12, 1.02, '#58b59c'], [1.02, 1.07, '#fff1da'], [1.07, T, '#f7dfae']]) m.bidang([[x1, y1, z1], [x2, y1, z2], [x2, y2, z2], [x1, y2, z1]], w, 0); };
  tembok([-L, D], [L, D]); tembok([L, D], [L, B]); tembok([L, B], [-L, B]); tembok([-L, B], [-L, D]); m.bidang([[-L, T, D], [L, T, D], [L, T, B], [-L, T, B]], '#fff6e4', 0);
  // Ranjang kayu dan kasur kapuk lurik.
  const zt = z - dalam / 2, kayu = '#8c5230'; m.kotak(lebar, 0.1, dalam, kayu, [0, kolong + 0.03, zt]); for (const x of [-1, 1]) for (const d of [0.05, dalam - 0.05]) m.kotak(0.12, kolong, 0.12, '#74411f', [x * (lebar / 2 - 0.07), kolong / 2, z - d]);
  m.kotak(0.09, 1.1, dalam, kayu, [-lebar / 2 - 0.02, kolong + 0.3, zt]); const n = 26, l = (lebar - 0.06) / n; for (let i = 0; i < n; i++) { const x = -lebar / 2 + 0.03 + l * (i + 0.5), w = i % 4 === 0 ? '#c8283c' : i % 4 === 2 ? '#2b4fa3' : '#fff1da'; m.kotak(l, 0.24, dalam - 0.04, w, [x, kolong + 0.2, zt + 0.02], { beda: 0.03 }); }
  m.kotak(0.5, 0.17, 0.78, '#ffd9e3', [-0.98, kolong + 0.4, zt - 0.1, 0, 0.08, 0.05], { atas: 0.8 }).tabung(0.13, 0.13, 1.15, 9, '#ffb347', [0.25, kolong + 0.44, zt - 0.3, 0, 0.25, Math.PI / 2]).tabung(0.08, 0.132, 0.05, 9, '#ff8b3d', [-0.33, kolong + 0.44, zt - 0.155, 0, 0.25, Math.PI / 2]);
  // Selimut yang menjuntai di ujung kasur.
  m.bidang([[0.72, kolong + 0.325, z - dalam + 0.1], [1.3, kolong + 0.325, z - dalam + 0.1], [1.32, kolong + 0.325, z + 0.02], [0.7, kolong + 0.325, z + 0.02]], '#7a5cf0', 0.02); for (let i = 0; i < 5; i++) { const x = 0.7 + i * 0.124, b = 0.3 + ((i * 37) % 11) * 0.014; m.bidang([[x, kolong + 0.325, z + 0.02], [x + 0.124, kolong + 0.325, z + 0.02], [x + 0.124, b, z + 0.05 + (i % 2) * 0.03], [x, b, z + 0.05 + ((i + 1) % 2) * 0.03]], i % 2 ? '#7a5cf0' : '#a28bff', 0.02); }
  // Lemari, meja, pintu, kalender, jendela, dan keset.
  m.kotak(0.62, 2, 1.1, '#b9713d', [L - 0.33, 1, -1.5]).kotak(0.02, 1.8, 0.5, '#d88f52', [L - 0.65, 1, -1.77]).kotak(0.02, 1.8, 0.5, '#d88f52', [L - 0.65, 1, -1.23]).kotak(0.04, 0.16, 0.04, '#ffcf4a', [L - 0.67, 1, -1.5]);
  m.kotak(0.7, 0.05, 1.2, '#d88f52', [-L + 0.37, 0.74, -1.4]); for (const x of [-L + 0.08, -L + 0.66]) for (const y of [-1.92, -0.88]) m.kotak(0.06, 0.72, 0.06, '#b9713d', [x, 0.36, y]); m.kotak(0.3, 0.05, 0.22, '#ef4b83', [-L + 0.32, 0.79, -1.65]).kotak(0.28, 0.05, 0.2, '#3cc3e8', [-L + 0.34, 0.84, -1.63, 0, 0.3]).tabung(0.13, 0.15, 0.03, 9, '#e8edf2', [-L + 0.35, 0.78, -1.1]).ruas([-L + 0.35, 0.79, -1.1], [-L + 0.35, 1.02, -1.1], 0.02, 0.02, '#e8edf2').tabung(0.19, 0.19, 0.08, 12, '#7fd0f0', [-L + 0.38, 1.15, -1.1, 0, 0, Math.PI / 2]);
  m.kotak(0.95, 2.1, 0.05, '#8c5230', [1.4, 1.05, B - 0.03]).kotak(0.8, 1.95, 0.05, '#b9713d', [1.4, 1.0, B - 0.05]).bola(0.045, '#ffcf4a', [1.1, 1, B - 0.1]).kotak(0.9, 0.02, 0.5, '#e8533f', [1.4, 0.012, B - 0.5]);
  m.kotak(0.52, 0.7, 0.02, '#fffdf6', [-1.35, 1.75, D + 0.02]).kotak(0.52, 0.24, 0.022, '#e23d2e', [-1.35, 1.98, D + 0.021]); for (let i = 0; i < 20; i++) m.kotak(0.045, 0.035, 0.022, i % 5 === 4 ? '#e23d2e' : '#1b1626', [-1.55 + (i % 5) * 0.1, 1.78 - Math.floor(i / 5) * 0.08, D + 0.022]);
  m.kotak(1.3, 1, 0.06, '#8c5230', [0.55, 1.95, D + 0.02]); for (const x of [0.24, 0.86]) m.bidang([[x - 0.28, 1.5, D + 0.06], [x + 0.28, 1.5, D + 0.06], [x + 0.28, 2.4, D + 0.06], [x - 0.28, 2.4, D + 0.06]], '#ffb26b', 0); m.kotak(0.26, 1.15, 0.05, '#ef4b83', [-0.16, 1.93, D + 0.1], { atas: 0.8 }).kotak(0.26, 1.15, 0.05, '#ef4b83', [1.26, 1.93, D + 0.1], { atas: 0.8 }).ruas([-0.36, 2.52, D + 0.1], [1.46, 2.52, D + 0.1], 0.02, 0.02, '#74411f');
  const o = m.jadi(), g = new Model(72, 0), h = lebar / 2 - 0.02, za = z - 0.1, zb = z - dalam; // Isi kolongnya gelap, tidak ikut kena cahaya.
  g.bidang([[-h, 0.004, za], [h, 0.004, za], [h, 0.004, zb], [-h, 0.004, zb]], '#0d0a1c').bidang([[-h, 0, zb + 0.1], [h, 0, zb + 0.1], [h, kolong, zb + 0.1], [-h, kolong, zb + 0.1]], '#0a0716').bidang([[-h, kolong - 0.03, za], [-h, kolong - 0.03, zb], [h, kolong - 0.03, zb], [h, kolong - 0.03, za]], '#0a0716').bidang([[-h, 0, za], [-h, 0, zb], [-h, kolong, zb], [-h, kolong, za]], '#0d0a1c').bidang([[h, 0, za], [h, kolong, za], [h, kolong, zb], [h, 0, zb]], '#0d0a1c');
  const gelap = g.jadi(MATA); o.add(gelap); return o;
}
