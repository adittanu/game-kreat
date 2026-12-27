// Menerjemahkan urutan kursi. Server memakai urutan yang sama untuk semua orang, sedangkan layar selalu menganggap pemiliknya pemain 0.
// Kursi 0 sampai 3 di server sama dengan nomor tokohnya, jadi memilih tokoh berarti memilih kursi.
export const keLayar = (i, aku) => (i === null || i === undefined ? i : (i - aku + 4) % 4);
export const putar = (d, aku) => d.map((_, i) => d[(i + aku) % d.length]);
export const putarPandangan = (v, aku) => ({ ...v, pemain: putar(v.pemain, aku), dadu: putar(v.dadu, aku), kotak: v.kotak.map((k) => ({ ...k, milik: keLayar(k.milik, aku) })), suit: v.suit.map((r) => ({ ...r, siapa: r.siapa.map((i) => keLayar(i, aku)) })), juara: v.juara && v.juara.map((i) => keLayar(i, aku)) });
export function putarKejadian(e, aku) {
  const p = (i) => keLayar(i, aku), h = { ...e }; if (e.siapa !== undefined) h.siapa = Array.isArray(e.siapa) ? e.siapa.map(p) : p(e.siapa); if (e.menang !== undefined) h.menang = p(e.menang);
  // "dari" dan "ke" berarti pemain hanya di kejadian uang. Di kejadian lain isinya kotak atau nomor ronde.
  if (e.e === 'uang') { h.dari = p(e.dari); h.ke = p(e.ke); } if (e.e === 'ronde') h.dadu = putar(e.dadu, aku); if (e.e === 'razia') h.pilihan = putar(e.pilihan, aku);
  if (e.e === 'suit') h.rebutan = e.rebutan.map((r) => ({ ...r, siapa: r.siapa.map(p) })); if (e.e === 'selesai') { h.kekayaan = putar(e.kekayaan, aku); h.juara = e.juara.map(p); } return h;
}
// Nama pemain tampil di layar orang lain, jadi hanya huruf, angka, dan sedikit tanda baca yang dipakai.
export const PANJANG_NAMA = 10;
export const rapikanNama = (t) => [...String(t ?? '').normalize('NFKC').replace(/'/g, '’').replace(/[^\p{L}\p{M}\p{N} .’-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, PANJANG_NAMA).join('').trim();
