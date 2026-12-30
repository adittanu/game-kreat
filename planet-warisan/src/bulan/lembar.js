// Lembar Bengkel Ucup dan lembar bajaj Kakek. Hanya membaca keadaan; yang mengubahnya aturan.js planet.
import { BULAN, rupiah } from '../angka.js'; import { BAHAN } from '../alat/kata.js'; import * as Tingkat from '../alat/tingkat.js'; import { kurangBajaj } from './aturan.js'; import * as Kata from './kata.js';
const B = Kata.BENGKEL, J = Kata.BAJAJ, bahannya = (j) => Kata.kecil(BAHAN[j]);
/** s(): keadaan planet. ikonAlat(j, t): alat j di tingkat t. bahan(j): gambar satu bahan. bajaj(): gambar bajajnya. mulai(): menghentikan permainannya, false kalau belum boleh. tempa(j) dan betulkan(): yang dilakukan sesudah lembarnya ditutup. */
export function buatLembarBulan({ s, ikonAlat, bahan, bajaj, bunyi, mulai, tutup, tempa, betulkan, lembar: { buat, tombol, buka } }) {
  const gambar = (src, className = '') => buat('img', undefined, { src, alt: '', className });
  /** Satu alat: gambar dan guna tingkat berikutnya, atau yang masih kurang. */
  function baris(j, disarankan) {
    const x = s(), t = Tingkat.tingkat(x, j), b = Tingkat.biaya(x, j), k = Tingkat.kurang(x, j); if (!b) { const e = buat('div', [gambar(ikonAlat(j, t)), buat('span', [Kata.namanya(j, t), buat('small', Kata.GUNANYA[j](t))]), buat('b', B.top)], { className: 'benahi puncak' }); e.dataset.id = j; return e; }
    const [jenis, n] = Object.entries(b.bahan)[0], ket = !k ? Kata.GUNANYA[j](t + 1) : k.bahan[jenis] ? B.kurang(bahannya(jenis), k.bahan[jenis]) : B.uang(k.uang), harga = buat('b', [buat('i', [String(n), gambar(bahan(jenis))]), buat('i', rupiah(b.uang))]), e = buat('button', [gambar(ikonAlat(j, t + 1)), buat('span', [Kata.namanya(j, t + 1), buat('small', ket)]), harga], { className: `benahi${k ? ' kurang' : ''}${disarankan ? ' saran' : ''}` });
    harga.setAttribute('role', 'img'); harga.setAttribute('aria-label', `${n} ${bahannya(jenis)} dan ${rupiah(b.uang)}`); e.dataset.id = j; e.disabled = !!k; e.addEventListener('click', () => { tutup(); tempa(j); }); return e;
  }
  function bukaBengkel() {
    if (!mulai()) return; bunyi('bukaTas'); const x = s(), usul = Tingkat.usul(x), sisa = Tingkat.BISA.filter((j) => Tingkat.biaya(x, j)), sapa = !sisa.length ? B.sapa[3] : B.sapa[(x.catatan.tempa + x.bulan.kali) % 3], punya = buat('div', [buat('b', rupiah(x.uang)), ...Object.entries(BAHAN).filter(([j]) => ['tembaga', 'perak', 'kristal'].includes(j)).map(([j, nama]) => { const e = buat('span', [gambar(bahan(j)), String(x.tas[j] || 0)]); e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${x.tas[j] || 0} ${Kata.kecil(nama)}`); return e; })], { className: 'bijihnya' });
    buka([buat('h2', B.judul), buat('p', `“${sapa}”`, { className: 'ucapan' }), punya, buat('div', Tingkat.BISA.map((j) => baris(j, j === usul)), { className: 'daftar gulir panjang' }), tombol(B.tutup, tutup)], tutup, 'warung bengkel');
  }
  function bukaBajaj() {
    if (!mulai()) return; const x = s(), kurang = kurangBajaj(x), cukup = !Object.keys(kurang).length, isi = Object.entries(BULAN.bajaj).map(([j, n]) => { const punya = Math.min(n, x.tas[j] || 0), e = buat('div', [gambar(bahan(j)), buat('span', BAHAN[j]), buat('b', J.punya(punya, n))], { className: `benahi ${punya < n ? 'kurang' : 'cukup'}` }); e.dataset.id = j; return e; }), jadi = tombol(cukup ? J.betulkan : J.kurang, () => { tutup(); betulkan(); }, 'utama'); jadi.disabled = !cukup;
    buka([gambar(bajaj(), 'gambarnya besarnya'), buat('h2', J.judul), buat('p', J.isi), buat('div', isi, { className: 'daftar' }), jadi, tombol(J.nanti, tutup)], tutup, 'warung bajaj');
  }
  return { bukaBengkel, bukaBajaj };
}
