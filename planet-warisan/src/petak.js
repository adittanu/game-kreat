// Letak petak lahan di permukaan planet: arah sisinya, petak sebelahnya, dan apa saja yang menyentuhnya. Hanya hitungan, dipakai aturan dan gambar.
// Satu petak ditulis { n: letak tengahnya, a: putarannya dari rangka baku }, dan sisinya sepanjang SISI. Petak yang bersebelahan selalu mengikuti arah petak yang sudah ada, jadi barisnya tetap rapi walau tanahnya melengkung.
import * as U from './ruang.js'; import { HALAMAN, JALUR } from './peta.js';
const { jarak, titik, satukan, tambah, kali, rebahkan, bawa } = U, { cos, sin, atan2, abs, max, hypot, round } = Math;
export const SISI = 0.98, TENGAH = SISI / 2;
const INGAT = new WeakMap(), DEKAT = (r) => cos(r / U.R);
/** Arah kanan dan bawah petak p. Disimpan, karena petaknya tidak pernah bergeser. */
export function rangka(p) { let c = INGAT.get(p.n); if (!c || c.a !== p.a) { const { kanan: K, bawah: B } = U.rangka(p.n), x = cos(p.a), z = sin(p.a); c = { a: p.a, kanan: tambah(kali(K, x), B, -z), bawah: tambah(kali(K, z), B, x) }; INGAT.set(p.n, c); } return c; }
/** Letak n dilihat dari tengah petak p: [x, z]. */
export function lokal(p, n) { const { kanan, bawah } = rangka(p), t = titik(p.n, n); return [(titik(n, kanan) / t) * U.R, (titik(n, bawah) / t) * U.R]; }
/** Titik di sekitar petak p, x ke kanannya dan z ke bawahnya. */
export const titikDi = (p, x, z) => { const { kanan, bawah } = rangka(p); return satukan(tambah(tambah(kali(p.n, U.R), kanan, x), bawah, z)); };
const rapi = (n) => satukan(n).map((x) => round(x * 1e6) / 1e6);
/** Petak yang bergeser x dan z satuan dari p dan searah dengannya. */
export function geserPetak(p, x, z) { const n = rapi(titikDi(p, x, z)), b = rebahkan(bawa(rangka(p).bawah, p.n, n), n), r = U.rangka(n); return { n, a: round(atan2(titik(b, r.kanan), titik(b, r.bawah)) * 1e5) / 1e5 }; }
/** Petak baru yang berdiri sendiri, sejajar layar. */
export const petakBaru = (n) => ({ n: rapi(n), a: 0 });
/** Lingkaran di n berjari-jari r menyentuh petak p. */
export function kena(p, n, r = 0) { if (titik(p.n, n) < DEKAT(r + 0.75)) return false; const [x, z] = lokal(p, n); return hypot(max(0, abs(x) - TENGAH), max(0, abs(z) - TENGAH)) <= r; }
/** Petak yang diinjak di n, atau -1. lebih: pinggiran yang masih dihitung. */
export function petakDi(daftar, n, lebih = 0.07) { let b = -1, d = DEKAT(0.8); for (let i = 0; i < daftar.length; i++) { const t = titik(daftar[i].n, n); if (t <= d) continue; const [x, z] = lokal(daftar[i], n); if (abs(x) <= TENGAH + lebih && abs(z) <= TENGAH + lebih) { b = i; d = t; } } return b; }
/** Petak yang tengahnya paling dekat dari n: [ke berapa, jaraknya]. boleh(p, i) menyaringnya. */
export function terdekat(daftar, n, boleh = () => true) { let b = -1, t = -2; for (let i = 0; i < daftar.length; i++) { const k = titik(daftar[i].n, n); if (k > t && boleh(daftar[i], i)) { t = k; b = i; } } return [b, b < 0 ? 1e9 : jarak(daftar[b].n, n)]; }
/* Dua petak bertumpuk kalau titik di pinggir yang satu masuk ke yang lain. Sedikit bersinggungan tidak apa-apa. */
const PINGGIR = [-1, 0, 1].flatMap((x) => [-1, 0, 1].map((z) => [x * 0.42, z * 0.42])), didalam = (p, q) => PINGGIR.some(([x, z]) => { const [a, b] = lokal(p, titikDi(q, x, z)); return abs(a) < TENGAH - 0.03 && abs(b) < TENGAH - 0.03; });
export const bertumpuk = (p, q) => titik(p.n, q.n) > DEKAT(1.4) && (didalam(p, q) || didalam(q, p));
/** Petaknya menutupi jalan setapak. */
const LINTAS = JALUR.flatMap(({ titik: T, lebar }) => U.lengkung(T, 0.24).map((n) => ({ n, r: lebar / 2 - 0.1 })));
export const diJalan = (p) => LINTAS.some(({ n, r }) => kena(p, n, r));

/* Petak yang sudah ada waktu pemain pertama datang: sawah Kakek empat kali empat, dan sebagian kebunnya di sebelah peti. Sesudah itu semuanya boleh diratakan atau ditambah. */
const kisi = (h, kolom, baris, x0, z0) => Array.from({ length: kolom * baris }, (_, k) => geserPetak({ n: HALAMAN[h], a: 0 }, x0 + (k % kolom) * SISI, z0 + Math.floor(k / kolom) * SISI));
export const SAWAH_KAKEK = kisi('sawah', 4, 4, -1.5 * SISI, -1.5 * SISI), KEBUN_KAKEK = kisi('kebun', 3, 2, -1.6, -0.24);
