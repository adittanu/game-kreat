// Urutan malam: tempat, jam, isi dek, dan sifat para hantu di tiap meja.
// Angka di sini ditimbang lewat simulasi: node tools/timbang.mjs
export const HANTU = ['kunti', 'wowo', 'poci'];   // urutan duduk searah jarum jam, sesudah pemain

// batas: banyaknya giliran sampai jamnya habis. jelangkung: jarak antarkemunculannya, dalam giliran.
// bawaan: [kursi, jenis] kartu yang pasti dipegang hantu itu di awal, supaya tamu baru di meja ini hampir selalu sempat muncul. Mbak Kunti dibawa kursi 1 dan 2, jadi pemain melihatnya menempel ke hantu lain dulu sebelum kebagian.
// ombak: banyaknya kartu bergambar yang dibagikan di awal, lalu di tiap sepuluh kartu berikutnya. Awalnya tenang, makin malam makin ramai. Diukur dengan node tools/tes-tempo.mjs
// sifat: pintar (seberapa sering memilih kartu terbaik), malas (mengambil kartu padahal punya yang cocok), ingat (teriak Kliwon), jeli (memergoki yang lupa).
export const MEJA = [
  { id: 'ronda', jam: '21.00', sampai: '23.00', nama: 'Pos ronda', kartuAwal: 6, batas: 80, baru: ['poci', 'wowo', 'kesasar'],
    bawaan: [[3, 'poci'], [1, 'poci'], [2, 'wowo'], [2, 'kesasar']], ombak: [1, 3, 4, 5, 6],
    isi: { angka: 2, poci: 3, kesasar: 1, tambah2: 2, kembang: 5, wowo: 3 }, sifat: { pintar: 0.12, malas: 0.1, ingat: 0.55, jeli: 0.4 } },
  { id: 'kebun', jam: '23.00', sampai: '00.00', nama: 'Kebun pisang', kartuAwal: 6, batas: 80, baru: ['kunti', 'nengok'],
    bawaan: [[1, 'kunti'], [2, 'kunti'], [3, 'nengok']], ombak: [1, 3, 4, 5, 6],
    isi: { angka: 2, poci: 2, kesasar: 1, tambah2: 1, kembang: 5, wowo: 2, kunti: 6, nengok: 4 }, sifat: { pintar: 0.33, malas: 0.06, ingat: 0.7, jeli: 0.55 } },
  { id: 'rumah', jam: '00.00', sampai: '02.00', nama: 'Rumah kosong', kartuAwal: 6, batas: 80, baru: ['kesurupan', 'jelangkung'], jelangkung: [8, 12],
    bawaan: [[3, 'kesurupan']], ombak: [2, 3, 4, 5, 6],
    isi: { angka: 2, poci: 1, kesasar: 1, tambah2: 1, kembang: 5, wowo: 2, kunti: 4, nengok: 3, kesurupan: 6 }, sifat: { pintar: 0.6, malas: 0.02, ingat: 0.8, jeli: 0.7 } },
];
// Kecepatan menutup mata, dalam milidetik: [rata-rata, sebaran]. Mas Poci penakut jadi paling sigap, Om Wowo paling lamban. Dek Tuyul gesit, tapi paling sering mengintip.
export const REAKSI = { tuyul: { reaksi: [600, 240], ngintip: 0.16 }, poci: { reaksi: [560, 220], ngintip: 0.05 }, kunti: { reaksi: [720, 260], ngintip: 0.12 }, wowo: { reaksi: [980, 380], ngintip: 0.08 } };
// Makin sering kalah di meja yang sama, para hantu makin mengalah. Berhenti di tiga kali.
export const mengalah = (sifat, kalah) => { const n = Math.min(3, kalah); return { ...sifat, pintar: Math.max(0, sifat.pintar - 0.12 * n), malas: sifat.malas + 0.03 * n, ingat: sifat.ingat - 0.08 * n, jeli: sifat.jeli - 0.1 * n }; };
// Pertama kali ketemu "jangan nengok", lampunya padam lebih lama lagi supaya petunjuknya sempat dibaca, dan para hantu lebih lamban menutup mata. Dalam milidetik.
export const PERTAMA = { tunda: 3600, lambat: 700 };
// Meja ke-n terbuka kalau meja sebelumnya sudah dimenangkan, atau dilewati sesudah kalah KALAH_LEWAT kali.
export const KALAH_LEWAT = 3;
export const terbuka = (n, { selesai, lewat }) => n === 0 || [...selesai, ...lewat].includes(MEJA[n - 1]?.id);
