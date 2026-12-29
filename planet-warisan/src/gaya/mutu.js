// Gaya gambar dan mutunya. Gayanya komik, dan ?gaya=lama menampilkan low poly yang lama sebagai pembanding.
// Mutu 3 lengkap. 2 tanpa goresan kuas dan arsiran. 1 tanpa daun kecil di tajuk pohon. 0 tanpa garis tepi. Turun sendiri kalau HP-nya kewalahan, dan ?mutu=1 menguncinya.
const q = new URLSearchParams(globalThis.location?.search || ''), kunci = q.has('mutu') ? Math.max(0, Math.min(3, +q.get('mutu') || 0)) : null;
export const KOMIK = q.get('gaya') !== 'lama'; export const MUTU = { tingkat: kunci ?? 3 };
/** Turun satu tingkat. false kalau sudah paling rendah atau dikunci. */
export const turunkan = () => { if (!KOMIK || kunci !== null || !MUTU.tingkat) return false; MUTU.tingkat--; return true; };
