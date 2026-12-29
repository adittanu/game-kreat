// Semua kalimat soal lahan, bibit, dan pasar.
import { LAHAN, TANAMAN, rupiah } from '../angka.js'; import { HASIL } from '../ternak/kata.js'; import { HASIL as ALAM } from '../jelajah/kata.js';
export const NAMA = { padi: 'Padi', kangkung: 'Kangkung', bawang: 'Bawang merah', tomat: 'Tomat', jagung: 'Jagung', cabai: 'Cabai', semangka: 'Semangka', singkong: 'Singkong', kacang: 'Kacang tanah', terong: 'Terong', wortel: 'Wortel', kol: 'Kol', stroberi: 'Stroberi', akik: 'Batu akik', ...HASIL, ...ALAM };
export const TUTUP = 'Kembali', UANG = 'Uangmu';
/** Lembar bibit. laku: kira-kira hasil penjualan satu petak sampai habis dipanen. */
export const BIBIT = {
  judul: 'Mau tanam apa?', harga: (n) => (n ? rupiah(n) : 'Gratis'), kurang: (n) => `Kurang ${rupiah(n)}`,
  isi: (j, laku) => (j === 'padi' ? `${TANAMAN[j].hari} hari. Disiram pakai awan` : `${TANAMAN[j].hari} hari${TANAMAN[j].kali ? `, ${TANAMAN[j].kali} kali panen` : ''}. Laku ±${Math.round(laku / 1000)} ribu`),
  gratis: (n) => `Bibit dari Kakek masih cukup buat ${n} petak.`, satu: 'Harganya untuk satu petak, dibayar waktu ditanam.', jelangSalju: (sisa) => `${sisa === 1 ? 'Besok' : `${sisa} hari lagi`} turun salju. Yang belum panen akan tidur dulu.`,
};
/** Lembar satu petak. sisa: hari sampai panen. */
export const PETAK = {
  kosong: 'Petak kosong', keras: 'Tanahnya mengeras. Cangkul dulu sebelum ditanami.', gembur: 'Tanahnya gembur, siap ditanami.', cabut: 'Cabut tanamannya', ratakan: 'Jadikan rumput lagi', hilang: 'Tanaman yang dicabut tidak kembali.',
  panen: (sisa) => (sisa === 1 ? 'Panen besok pagi.' : `Panen ${sisa} hari lagi.`), lagi: (n) => (n === 1 ? 'Masih bisa dipanen sekali lagi sesudah ini.' : `Masih bisa dipanen ${n} kali lagi sesudah ini.`),
  air: { tidur: 'Sedang tidur sampai saljunya lewat.', banjir: 'Masih kebanjiran. Sedot pakai awan.', cukup: 'Airnya sudah cukup hari ini.', tahan: 'Tidak perlu disiram.', awan: 'Belum disiram hari ini. Bawa awan ke sini.', gembor: 'Belum disiram hari ini.' }, gulma: 'Ada rumput liar di sela-selanya.', ulat: 'Ada ulat yang ikut makan.',
};
/** Lembar kirim ke pasar. Kurirnya Kang Asep. */
export const KIRIM = { judul: 'Kirim ke pasar', isi: 'Kang Asep menjemputnya naik motor terbang.', satuan: (harga, punya) => `${rupiah(harga)}, punya ${punya}`, tambah: (nama) => `Tambah ${nama.toLowerCase()}`, kurangi: (nama) => `Kurangi ${nama.toLowerCase()}`, semua: 'Semua', kosongkan: 'Kosongkan', panggil: (n) => `Panggil kurir, ${rupiah(n)}`, pilih: 'Pilih dulu barangnya' };
export const KURIR = { nama: 'Kang Asep', tiba: ['Paket!', 'Paket! Eh, saya yang ambil, ya?', 'Pasar lagi ramai, mari!', 'Awas, kipasnya masih muter.', 'Angin dari timur. Rambut saya jangan ditanya.'], pamit: (n) => `Laku ${rupiah(n)} di pasar` };
/** Lembar isi nasi goreng, sebelum masuk dapur. */
export const TAMBAH = { judul: 'Tambah campuran?', isi: (n) => `Pilih paling banyak ${n} macam. Nasi gorengnya jadi lebih mahal.`, harga: (n) => `+${rupiah(n)}`, punya: (n) => `Punya ${n}`, masak: 'Masak', polos: 'Masak tanpa tambahan' };
/** Tulisan singkat waktu ada kejadian. */
export const KEJADIAN = { panggil: 'Kang Asep sedang ke sini', petakPertama: 'Lahan baru! Sekarang pilih bibitnya.', penuh: `Lahannya sudah ${LAHAN.batas} petak. Ratakan satu dulu.`, ratakan: 'Petaknya jadi rumput lagi', cabut: (j) => `${NAMA[j]} dicabut`, pilih: (j) => `Pegang bibit ${NAMA[j].toLowerCase()}`, bibitHabis: 'Uangnya habis buat bibit ini. Padi selalu gratis.', bibitHabisSalju: 'Uangnya habis buat bibit ini.' };
/** Yang melayang di atas petak yang baru dipanen. */
export const PANEN = (n, lebat) => (lebat ? `Lebat! +${n}` : `+${n}`);
