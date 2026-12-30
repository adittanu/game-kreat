// Tingkat tiap alat: 0 bawaan Kakek, 1 tembaga, 2 perak, 3 kristal. Hanya angka, supaya bisa dipakai alat, kebun, ternak, dan bengkelnya tanpa saling mengimpor. Keadaannya di s.alat.tingkat.
import { TINGKAT } from '../angka.js'; const { max, min, floor } = Math;
/** Yang bisa ditingkatkan, urut seperti di bengkelnya. Beliung lebih dulu, karena dia yang membuka batu yang lebih keras. */
export const BISA = ['beliung', 'cangkul', 'gembor', 'kapak', 'palu', 'joran'], PALING = TINGKAT.biaya.length - 1;
export const awal = () => Object.fromEntries(BISA.map((j) => [j, 0]));
export const rapikan = (t) => Object.fromEntries(BISA.map((j) => [j, Number.isFinite(t?.[j]) ? max(0, min(PALING, floor(t[j]))) : 0]));
export const tingkat = (s, j) => s.alat.tingkat[j] || 0;
/** Banyaknya pukulan dengan alat setingkat itu. */
export const pukulan = (s, j, asli) => max(1, asli - tingkat(s, j));
/** Tambahan hasil dari alat kristal. */
export const lebih = (s, j) => (tingkat(s, j) >= PALING ? 1 : 0);
/** Bahan dan uang untuk naik satu tingkat, atau null kalau sudah paling tinggi. */
export const biaya = (s, j) => TINGKAT.biaya[tingkat(s, j) + 1] || null;
/** Yang masih kurang untuk naik satu tingkat: { bahan: { jenis: kurangnya }, uang }, atau null kalau sudah cukup. */
export function kurang(s, j) { const b = biaya(s, j); if (!b) return null; const bahan = Object.fromEntries(Object.entries(b.bahan).map(([k, n]) => [k, n - (s.tas[k] || 0)]).filter(([, n]) => n > 0)), uang = max(0, b.uang - s.uang); return uang || Object.keys(bahan).length ? { bahan, uang } : null; }
export const bisa = (s, j) => !!biaya(s, j) && !kurang(s, j);
/** Menaikkan satu tingkat. Mengembalikan tingkat barunya, atau 0 kalau belum cukup. */
export function naik(s, j) { if (!BISA.includes(j) || !bisa(s, j)) return 0; const b = biaya(s, j); for (const k in b.bahan) s.tas[k] -= b.bahan[k]; s.uang -= b.uang; return ++s.alat.tingkat[j]; }
/** Yang paling baik ditingkatkan lebih dulu kalau bahannya cukup, atau ''. Beliung didahulukan selama belum paling tinggi di antara yang lain. */
export const usul = (s) => BISA.filter((j) => bisa(s, j)).sort((a, b) => tingkat(s, a) - tingkat(s, b) || BISA.indexOf(a) - BISA.indexOf(b))[0] || '';
