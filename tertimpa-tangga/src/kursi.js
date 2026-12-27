// Nama pemain tampil di layar orang lain, jadi hanya huruf, angka, dan sedikit tanda baca yang dipakai.
export const PANJANG_NAMA = 10;
export const rapikanNama = (t) => [...String(t ?? '').normalize('NFKC').replace(/'/g, '’').replace(/[^\p{L}\p{M}\p{N} .’-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, PANJANG_NAMA).join('').trim();
