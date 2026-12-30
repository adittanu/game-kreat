// Letak tetangga sekarang. Dipisah dari aturan.js supaya aturan hias, baju, dan musim bisa memakainya tanpa saling menunggu.
import { TETANGGA } from '../peta.js';
/** Letak satu tetangga. Yang tidak punya keadaan, misalnya di tes yang ringkas, dianggap di rumahnya. */
export const di = (s, i) => s.tetangga?.orang[i]?.n || TETANGGA[i];
/** Letak semuanya, urut seperti TETANGGA. */
export const semua = (s) => TETANGGA.map((_, i) => di(s, i));
/** Pak Ujang sedang di posnya, jadi dia duduk lebih tinggi. */
export const diPos = (s, i) => i === 3 && di(s, 3).every((x, k) => Math.abs(x - TETANGGA[3][k]) < 1e-9);
/** Barang di tas yang sudah dijanjikan ke tetangga, supaya tidak ikut terkirim ke pasar. */
export const dijanjikan = (s, j) => (s.tetangga?.titip || []).reduce((n, t) => n + (t.barang === j ? t.banyak : 0), 0);
