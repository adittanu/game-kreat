// Hijau tidaknya tanah planet, dihitung per titik supaya yang menghijau hanya tempat yang dirawat pemain. 0 kering, 1 hijau penuh. Tanah yang sudah hijau tidak pernah kering lagi.
import { HIAS, HIJAU } from './angka.js'; import { AIR, HALAMAN, TETANGGA } from './peta.js'; import { jarak, jepit } from './ruang.js';
const { sin, cos, sqrt, max, min, round } = Math, rapi = (x) => round(jepit(x, 0, 1) * 1e4) / 1e4;
/** Titik yang tersebar rata di permukaan. Jarak antartitiknya sekitar 2,3 satuan. */
export const TITIK = Array.from({ length: HIJAU.titik }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / HIJAU.titik, a = i * 2.399963, r = sqrt(1 - y * y); return [cos(a) * r, y, sin(a) * r]; });
const SEBELAH = TITIK.map((n, i) => TITIK.flatMap((q, k) => (k !== i && jarak(n, q) < HIJAU.sebelah ? [k] : []))), DARAT = TITIK.map((n) => jarak(n, AIR.danau.n) > AIR.danau.r), LUAS = DARAT.filter(Boolean).length;
const dekatkan = (d, penuh, habis) => jepit((habis - d) / (habis - penuh), 0, 1);
/** Planet yang baru diwarisi: kering, tinggal sedikit yang hijau di tepi air dan di beberapa tempat teduh. */
export const awal = () => TITIK.map((n) => rapi(max(0.46 * dekatkan(jarak(n, AIR.danau.n), AIR.danau.r + 0.4, AIR.danau.r + 2.6), 0.42 * dekatkan(jarak(n, AIR.kolam.n), 0.6, 2.8), 0.3 * max(0, sin(n[0] * 11 + 1) * cos(n[1] * 9 + n[2] * 7) - 0.35) / 0.65)));
/** Planet dari versi lama, yang sudah hijau sejak hari pertama. Hanya tanah gersangnya yang masih cokelat. */
export const lama = () => TITIK.map((n) => rapi(1 - dekatkan(jarak(n, HALAMAN.gersang), 3.3, 5)));
const tambah = (s, n, penuh, habis, banyak) => { const mekar = []; TITIK.forEach((q, i) => { const v = s.hijau[i]; if (v >= 1) return; const k = dekatkan(jarak(q, n), penuh, habis); if (!k) return; s.hijau[i] = rapi(v + banyak * k); if (v < HIJAU.mekar && s.hijau[i] >= HIJAU.mekar) mekar.push(i); }); return mekar; };
/** Hujan yang jatuh ke tanah. air: banyaknya air. Mengembalikan titik yang baru saja hidup. */
export const siram = (s, n, air) => tambah(s, n, HIJAU.penuh, HIJAU.raih, air * HIJAU.siram);
/** Tetangga yang dikasih masakan ikut merawat halamannya. */
export const rawatHalaman = (s, i, bintang) => tambah(s, TETANGGA[i], 1, HIJAU.halaman, (HIJAU.kasih * bintang) / 3);
/** Tanaman yang dipasang pemain menghijaukan tanah di sekitarnya tiap pagi. */
export const rawatTanaman = (s, n, banyak) => tambah(s, n, HIAS.penuh, HIAS.raih, banyak);
/** Tiap pagi hijaunya merambat sedikit ke sebelahnya, makin jauh makin tipis. Hanya dari tanah yang sudah dihidupkan pemain, jadi planet yang tidak dirawat tetap kering. */
export function rambat(s) { const dulu = [...s.hijau]; dulu.forEach((v, i) => { const sampai = HIJAU.pudar * max(...SEBELAH[i].map((k) => (dulu[k] >= HIJAU.mekar ? dulu[k] : 0))); if (sampai > v) s.hijau[i] = rapi(min(sampai, v + HIJAU.rambat)); }); }
/** Berapa persen planetnya yang sudah hijau. Air tidak dihitung. */
export const persen = (s) => round((100 * s.hijau.reduce((a, v, i) => a + (DARAT[i] ? min(1, v / 0.9) : 0), 0)) / LUAS);
