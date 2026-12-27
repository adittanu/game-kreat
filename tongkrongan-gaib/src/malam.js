// Urutan malam: tempat, jam, isi dek, dan sifat para hantu di tiap meja.
// Angka di sini ditimbang lewat simulasi: node tools/timbang.mjs
export const HANTU = ['kunti', 'wowo', 'poci'];   // urutan duduk searah jarum jam, sesudah pemain

// batas: banyaknya giliran sampai jamnya habis. jelangkung: jarak antarkemunculannya, dalam giliran.
// sifat: pintar (seberapa sering memilih kartu terbaik), malas (mengambil kartu padahal punya yang cocok), ingat (teriak Kliwon), jeli (memergoki yang lupa).
export const MEJA = [
  { id: 'ronda', jam: '21.00', sampai: '23.00', nama: 'Pos ronda', kartuAwal: 6, batas: 80, baru: ['poci', 'wowo', 'kesasar'],
    isi: { angka: 2, poci: 2, kesasar: 1, tambah2: 2, kembang: 5, wowo: 3 }, sifat: { pintar: 0.15, malas: 0.08, ingat: 0.55, jeli: 0.4 } },
  { id: 'kebun', jam: '23.00', sampai: '00.00', nama: 'Kebun pisang', kartuAwal: 6, batas: 80, baru: ['kunti', 'nengok'],
    isi: { angka: 2, poci: 2, kesasar: 1, tambah2: 1, kembang: 5, wowo: 2, kunti: 6, nengok: 4 }, sifat: { pintar: 0.4, malas: 0.05, ingat: 0.7, jeli: 0.55 } },
  { id: 'rumah', jam: '00.00', sampai: '02.00', nama: 'Rumah kosong', kartuAwal: 6, batas: 80, baru: ['kesurupan', 'jelangkung'], jelangkung: [8, 12],
    isi: { angka: 2, poci: 1, kesasar: 1, tambah2: 1, kembang: 5, wowo: 2, kunti: 4, nengok: 3, kesurupan: 6 }, sifat: { pintar: 0.6, malas: 0.02, ingat: 0.8, jeli: 0.7 } },
];
// Kecepatan menutup mata, dalam milidetik: [rata-rata, sebaran]. Mas Poci penakut jadi paling sigap, Om Wowo paling lamban.
export const REAKSI = { poci: { reaksi: [560, 220], ngintip: 0.05 }, kunti: { reaksi: [720, 260], ngintip: 0.12 }, wowo: { reaksi: [980, 380], ngintip: 0.08 } };
// Makin sering kalah di meja yang sama, para hantu makin mengalah. Berhenti di tiga kali.
export const mengalah = (sifat, kalah) => { const n = Math.min(3, kalah); return { ...sifat, pintar: Math.max(0, sifat.pintar - 0.12 * n), malas: sifat.malas + 0.03 * n, ingat: sifat.ingat - 0.08 * n, jeli: sifat.jeli - 0.1 * n }; };
