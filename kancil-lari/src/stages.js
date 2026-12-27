// Daftar stage dan tokoh. Ubah angka di sini untuk mengatur panjang, laju, dan isi tiap stage.
//   panjang : jarak sampai garis finis (meter)
//   laju    : kecepatan di awal dan di akhir stage (meter per detik)
//   jeda    : waktu antarbaris rintangan di awal dan di akhir (detik)
//   padat   : peluang jalur di luar jalur aman ikut terisi
//   gerak   : peluang jalur aman butuh lompat dan butuh merunduk
//   sungai  : peluang baris lompat memenuhi ketiga jalur
//   benih   : angka pengacak. Susunan rintangan selalu sama selama angka ini sama.
// Urutan rintangan dalam daftar adalah urutan kemunculannya.
export const STAGES = [
  { id: 'kebun', nama: 'Kebun', panjang: 500, laju: [11, 14], jeda: [1.5, 1.3], padat: 0.5, gerak: [0.27, 0.22], sungai: 0.15, benih: 4,
    lompat: ['karung'], runduk: ['jemuran'], hindar: ['jerami', 'orangan', 'gerobak'] },
  { id: 'hutan', nama: 'Hutan', panjang: 660, laju: [12.5, 17], jeda: [1.34, 1.14], padat: 0.62, gerak: [0.32, 0.24], sungai: 0.2, benih: 7,
    lompat: ['batang', 'buaya'], runduk: ['gerbang'], hindar: ['batu', 'tunggul'] },
  { id: 'pantai', nama: 'Pantai', panjang: 820, laju: [14, 19.5], jeda: [1.24, 1.04], padat: 0.7, gerak: [0.35, 0.23], sungai: 0.2, benih: 12,
    lompat: ['kepiting', 'tong'], runduk: ['jaring'], hindar: ['selancar', 'peti'] },
  { id: 'kawah', nama: 'Kawah', panjang: 980, laju: [16, 22], jeda: [1.14, 0.96], padat: 0.76, gerak: [0.36, 0.24], sungai: 0.4, benih: 21,
    lompat: ['retak'], runduk: ['lengkung'], hindar: ['bongkah', 'guling'] },
];

// harga: koin untuk membuka tokoh. 0 berarti langsung bisa dipakai.
export const TOKOH = [
  { id: 'kancil', nama: 'Kancil', harga: 0 },
  { id: 'oyen', nama: 'Oyen', harga: 0 },
  { id: 'jago', nama: 'Jago', harga: 80 },
  { id: 'komo', nama: 'Komo', harga: 200 },
];
