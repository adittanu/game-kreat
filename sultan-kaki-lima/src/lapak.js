// Tiga tingkat lapak: gerobak, tenda, kios. Lebarnya sekitar 0,9 kotak, menghadap ke pemain (arah z positif), dan alasnya di y = 0.
import { bola, balok, irisan, kerucut, tabung } from './bentuk.js'; import { MAKANAN } from './makanan.js';
const KAYU = '#a9683a', KAYU2 = '#7d4826', KREM = '#fff1d6', LAMPU = '#ffe9a8';
const belang = (r, n, w, warna, fn) => { for (let i = 0; i < n; i++) fn(-w / 2 + (w / n) * (i + 0.5), i % 2 ? KREM : warna, w / n); };
const atap = (r, warna, { w, d, y, z = 0, miring = 0.32, n = 6, rumbai = 0.09 }) => r.di({ y, z, rx: miring }, () => belang(r, n, w, warna, (x, c, l) => { r.tambah(balok(l, 0.035, d), c, { x }, { belang: 0.02 }); r.tambah(irisan([[-l / 2, 0.02], [l / 2, 0.02], [l / 2, -rumbai * 0.6], [0, -rumbai], [-l / 2, -rumbai * 0.6]], 0.02), c, { x, z: d / 2 }, { belang: 0.02 }); }));
const roda = (r, x, z, s = 0.15) => r.tambah(tabung(s, s, 0.06, 10), '#2b2a3a', { x: x - 0.03, y: s, z, rz: -Math.PI / 2 }).tambah(tabung(s * 0.5, s * 0.5, 0.08, 8), '#ffd23c', { x: x - 0.04, y: s, z, rz: -Math.PI / 2 });
const bohlam = (r, x, y, z, s = 0.045) => r.tambah(bola(s), LAMPU, { x, y, z }, { nyala: true });
const pasangMakanan = (r, nama, letak) => r.di(letak, () => MAKANAN[nama](r));

export function gerobak(r, nama, warna) {
  r.tambah(balok(0.74, 0.3, 0.36), warna, { y: 0.17 }).tambah(balok(0.6, 0.16, 0.02), KREM, { y: 0.24, z: 0.185 }).tambah(balok(0.8, 0.05, 0.42), KAYU, { y: 0.47 }); for (const x of [-0.2, 0, 0.2]) r.tambah(kerucut(0.05, 0.08, 4), warna, { x, y: 0.28, z: 0.19 });
  roda(r, -0.41, 0.02); roda(r, 0.41, 0.02); for (const x of [-0.35, 0.35]) r.tambah(tabung(0.02, 0.02, 0.46, 5), KAYU2, { x, y: 0.5, z: 0.14 }).tambah(tabung(0.02, 0.02, 0.52, 5), KAYU2, { x, y: 0.5, z: -0.14 });
  r.tambah(balok(0.36, 0.17, 0.2), '#bfe9ee', { x: -0.12, y: 0.52, z: 0.04 }).tambah(tabung(0.08, 0.07, 0.13, 7), '#c9d3da', { x: 0.24, y: 0.52, z: 0.05 }); atap(r, warna, { w: 0.92, d: 0.5, y: 1.0, miring: 0.16, n: 7 }); bohlam(r, 0.05, 0.9, 0.16); pasangMakanan(r, nama, { y: 1.02, s: 0.62 });
}
export function tenda(r, nama, warna) {
  for (const x of [-0.44, 0.44]) for (const z of [-0.2, 0.24]) r.tambah(tabung(0.022, 0.022, z > 0 ? 0.92 : 1.06, 5), KAYU2, { x, z });
  // Spanduk depan khas warung tenda: kain krem dengan garis warna pemiliknya.
  r.tambah(balok(0.9, 0.34, 0.02), KREM, { y: 0.1, z: 0.25 }, { belang: 0.01 }).tambah(balok(0.9, 0.07, 0.025), warna, { y: 0.1, z: 0.25 }).tambah(balok(0.9, 0.04, 0.025), warna, { y: 0.38, z: 0.25 }); for (let i = 0; i < 5; i++) r.tambah(irisan([[-0.05, 0], [0, 0.06], [0.05, 0], [0, -0.06]], 0.012), i % 2 ? '#e2342d' : warna, { x: -0.32 + i * 0.16, y: 0.275, z: 0.265 });
  r.tambah(balok(0.86, 0.05, 0.3), KAYU, { y: 0.46, z: 0.1 }).tambah(balok(0.9, 0.95, 0.02), '#3c6b74', { z: -0.21 }).tambah(tabung(0.12, 0.09, 0.14, 8), '#c9d3da', { x: 0.24, y: 0.51, z: 0.08 }).tambah(balok(0.2, 0.12, 0.16), '#ffb13d', { x: -0.22, y: 0.51, z: 0.08 });
  atap(r, warna, { w: 1.02, d: 0.4, y: 1.03, z: 0.13, miring: 0.4, n: 8 }); atap(r, warna, { w: 1.02, d: 0.3, y: 1.06, z: -0.16, miring: -0.35, n: 8, rumbai: 0.02 }); for (const x of [-0.36, -0.12, 0.12, 0.36]) bohlam(r, x, 0.86, 0.33, 0.035); pasangMakanan(r, nama, { y: 1.08, s: 0.7 });
}
export function kios(r, nama, warna) {
  r.tambah(balok(0.98, 0.08, 0.62), '#8a8fa3', { z: 0 }).tambah(balok(0.94, 0.98, 0.42), '#ffe2ae', { y: 0.08, z: -0.08 }).tambah(balok(0.76, 0.5, 0.02), '#5b3320', { y: 0.36, z: 0.135 }).tambah(balok(0.72, 0.46, 0.02), '#ffc765', { y: 0.38, z: 0.14 }, { nyala: true });
  for (const x of [-0.26, 0, 0.26]) r.tambah(tabung(0.05, 0.06, 0.16, 6), ['#e2342d', '#3da34d', '#ff8a1f'][Math.round(x * 4) + 1], { x, y: 0.42, z: 0.17 }); r.tambah(balok(0.86, 0.07, 0.2), KAYU, { y: 0.34, z: 0.2 }).tambah(balok(0.86, 0.26, 0.04), warna, { y: 0.09, z: 0.15 }).tambah(balok(0.7, 0.06, 0.05), KREM, { y: 0.18, z: 0.155 });
  atap(r, warna, { w: 1.02, d: 0.26, y: 0.88, z: 0.22, miring: 0.55, n: 8 }); r.tambah(balok(1.02, 0.08, 0.56), warna, { y: 1.06, z: -0.08 }).tambah(balok(0.9, 0.22, 0.08), '#2a2350', { y: 1.13, z: 0.12 }); for (let i = 0; i < 9; i++) for (const y of [1.15, 1.33]) bohlam(r, -0.42 + i * 0.105, y, 0.17, 0.022); for (let i = 0; i < 5; i++) r.tambah(irisan([[-0.05, 0], [0, 0.055], [0.05, 0], [0, -0.055]], 0.02), ['#ff5d8f', '#ffd23c', '#49e0cf'][i % 3], { x: -0.3 + i * 0.15, y: 1.24, z: 0.17 }, { nyala: true });
  pasangMakanan(r, nama, { y: 1.14, z: -0.12, s: 0.86 });
}
// Tanah kosong: papan kecil dengan gambar dagangan yang bisa dibuka di situ.
export function tanahKosong(r, nama) { r.tambah(balok(0.62, 0.16, 0.34), KAYU, { y: 0 }).tambah(balok(0.66, 0.035, 0.38), '#c98a52', { y: 0.16 }); for (const x of [-0.2, 0, 0.2]) r.tambah(balok(0.02, 0.17, 0.35), KAYU2, { x }); r.di({ y: 0.19, s: 0.46 }, () => MAKANAN[nama](r)); }
export const BANGUN = [tanahKosong, gerobak, tenda, kios];
