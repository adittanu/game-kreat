// Satu permainan sebagai daftar langkah. Server menjalankan aturan, lalu mencatat tiap jawaban beserta angka acak yang dipakai sesudahnya.
// HP menjalankan aturan yang sama dengan catatan itu, jadi papannya selalu sama tanpa mengirim seluruh keadaan. Angka acak yang belum terjadi tidak pernah dikirim.
import { TOKOH, buatKeadaan, permainan } from './aturan.js';
const PENUH = 2 ** 32;
// Isi kotak kejutan baru diberitahukan waktu kotaknya diinjak.
const awalUntukHP = (s) => { const v = structuredClone({ ...s }); for (const x of Object.values(v.isi)) if (x.t === 'kejutan') delete x.jenis; return v; };

/** Permainan di server. jawaban: jawaban yang sudah terjadi, untuk melanjutkan permainan yang tersimpan. */
export function pandu({ benih, mulai, jawaban = [] }) {
  const s = buatKeadaan({ pemain: TOKOH.map((tokoh) => ({ tokoh })), benih }), awal = awalUntukHP(s), asli = s.acak, langkah = []; let rekam = [], k = null;
  s.acak = () => { const v = asli(); rekam.push(v * PENUH); return v; };
  const g = permainan(s, mulai), lanjutkan = (isi) => { const b = []; let n = 0, r = g.next(isi); while (!r.done && !r.value.perlu) { n++; if (r.value.t === 'kejutan') b.push([s.pemain[r.value.siapa].n, r.value.jenis]); r = g.next(); } k = r.done ? null : r.value; return [b, n]; }; lanjutkan();
  // orang: jawaban ini dari orang, bukan bot. Mengembalikan jumlah kejadian yang akan diputar di HP.
  const P = { s, awal, mulai, langkah, get k() { return k; }, get usai() { return k === null; }, jawab(j, orang = false) { rekam = []; const [b, n] = lanjutkan(j), l = { j, a: rekam }; if (b.length) l.b = b; if (orang) l.o = 1; langkah.push(l); return n; } };
  for (const [j, orang] of jawaban) P.jawab(j, !!orang); return P;
}
/** Permainan di HP. pakai(l) menyiapkan satu langkah dari server dan mengembalikan jawabannya, untuk diteruskan ke g.next(). */
export function ikuti({ awal, mulai }) {
  const s = JSON.parse(JSON.stringify(awal)), acak = []; Object.defineProperty(s, 'acak', { value: () => { if (!acak.length) throw new Error('Langkahnya tidak cocok dengan server.'); return acak.shift() / PENUH; }, enumerable: false, writable: true });
  return { s, g: permainan(s, mulai), sisa: acak, pakai(l) { acak.push(...l.a); for (const [n, jenis] of l.b || []) s.isi[n].jenis = jenis; return l.j; } };
}
/** Benar kalau langkahnya lengkap sampai ada yang menang. */
export function tamat({ awal, mulai, langkah }) { const R = ikuti({ awal, mulai }); let n = 0, r = R.g.next(); while (!r.done) { if (!r.value.perlu) r = R.g.next(); else if (n < langkah.length) r = R.g.next(R.pakai(langkah[n++])); else return false; } return true; }
