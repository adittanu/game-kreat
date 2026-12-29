// Semua kalimat untuk alam liar: nama tempatnya, catatan Kakek, dan hasil yang bisa dipungut.
import { HASIL as H, rupiah } from '../angka.js'; import { caraPakai } from '../masakan/kata.js'; import { TITIK } from '../peta.js';
export const HASIL = { jamur: 'Jamur', madu: 'Madu', kopi: 'Kopi', limau: 'Jeruk limau', jahe: 'Jahe', rebung: 'Rebung', kelapa: 'Kelapa', kerang: 'Kerang', liat: 'Tanah liat', teh: 'Pucuk teh', teratai: 'Bunga teratai' };
/** Tempat yang sudah dikenal sejak awal ikut di petanya, supaya pemain selalu bisa pulang. */
export const TEMPAT = {
  rumah: 'Rumah', warung: 'Warung Kakek', danau: 'Dermaga danau', padang: 'Padang Kembang', teh: 'Kebun Teh', telaga: 'Telaga Teratai', curug: 'Air Terjun', hutan: 'Hutan', kopi: 'Kebun Kopi', beringin: 'Beringin Tua', lembah: 'Lembah Batu', candi: 'Candi Lumut', matahari: 'Ladang Matahari', panas: 'Pemandian Hangat', savana: 'Savana', pinus: 'Hutan Pinus', bambu: 'Hutan Bambu', kawah: 'Kawah', laguna: 'Laguna',
};
/** Coretan Kakek di buku catatannya, muncul waktu tempatnya pertama kali ditemukan. */
export const CATATAN = {
  padang: 'Tempat Kakek tidur siang. Rumputnya empuk.', teh: 'Petik pucuknya saja. Daun tuanya pahit.', telaga: 'Balainya Kakek bikin sendiri. Miring sedikit, tapi kuat.', curug: 'Airnya dingin. Kakek mandi di sini sekali, sambil teriak.',
  hutan: 'Kayunya banyak. Jamurnya juga, kalau kamu teliti.', kopi: 'Petik yang merah. Yang hijau suruh tunggu.', beringin: 'Umurnya jauh di atas Kakek. Yang sopan, ya.', lembah: 'Kakek pernah menghitung batunya, lalu ketiduran.', candi: 'Sudah ada sebelum Kakek datang. Jaga baik-baik.',
  matahari: 'Bunganya menoleh terus. Kakek jadi merasa diperhatikan.', panas: 'Berendam sebentar, pegalnya hilang.', savana: 'Jalan pelan-pelan. Rusanya pemalu.', pinus: 'Di sini anginnya bernyanyi. Agak fals.', bambu: 'Rebungnya enak. Ambil secukupnya.', kawah: 'Baunya seperti telur busuk. Itu bukan Kakek.', laguna: 'Kalau malam, lampunya menuntun bajaj pulang.',
};
export const KETEMU = { hitung: (n, dari) => `${n} dari ${dari} tempat`, uang: (n) => `+${rupiah(n)}`, semua: 'Semua tempat sudah ketemu!' };
/** Lembar peta: daftar tempat, dan penunjuk jalannya. */
export const PETA = { tombol: 'Peta', judul: 'Peta Kakek', isi: 'Ketuk satu tempat, nanti ditunjukkan jalannya.', sisa: (n) => `${n} tempat lagi belum ketemu. Kakek sengaja tidak mencatat letaknya.`, lengkap: 'Semua tempatnya sudah ketemu.', ke: 'Tujuan', batal: 'Batalkan tujuan', tutup: 'Kembali' };
export const PETUNJUK = { jelajah: 'Ada tempat yang belum pernah kamu datangi. Ikuti panahnya.', sendang: 'Kolamnya sudah surut. Air terjun tidak pernah habis.' };
export const tuju = (k) => `Ke ${TEMPAT[k]}. Ikuti panahnya.`, sampai = (k) => `Sampai di ${TEMPAT[k]}`;
/** Yang bisa dicari di satu tempat, di luar hasil alamnya. */
const ADA = { rumah: 'Tidur, masak, dan ganti baju', warung: 'Jualan', danau: 'Ikan', hutan: 'Kayu', pinus: 'Kayu', lembah: 'Batu', curug: 'Air dan ikan', telaga: 'Ikan', laguna: 'Ikan', panas: 'Air hangat', savana: 'Rusa', kawah: 'Uap hangat', padang: 'Rumput lapang', candi: 'Peninggalan lama' };
export const isinya = (k, siap) => { const j = [...new Set(TITIK.filter((t) => t.h === k).map((t) => t.j))], isi = [ADA[k], ...j.map((x) => HASIL[x])].filter(Boolean).join(', '); return `${isi[0]}${isi.slice(1).toLowerCase()}${siap ? `. ${siap} siap dipungut` : ''}`; };
const angkanya = ['', 'besok', 'dua hari lagi', 'tiga hari lagi', 'empat hari lagi'];
/** Muncul waktu satu jenis pertama kali dipungut. */
export const PERTAMA = (j) => (j === 'liat' ? 'Tanah liat! Bisa buat gentong.' : `${HASIL[j]} masuk tas. ${H[j].tanaman ? 'Tumbuh' : 'Ada'} lagi ${angkanya[H[j].hari]}.`);
export const SEGAR = 'Badanmu segar. Jalanmu lebih cepat sampai besok.';
/** Barang yang dipindahkan karena tempatnya sekarang berisi alam liar. */
export const GESER = (n) => `Planetnya tambah ramai. ${n} barangmu digeser sedikit.`;
/** Tempat tumbuhnya, untuk lembar Tas. */
export const DI = Object.fromEntries(Object.keys(HASIL).map((j) => [j, TEMPAT[TITIK.find((t) => t.j === j).h] || 'tepi sungai']));
export const GUNA = (j, harga) => (j === 'liat' ? `Buat gentong, lewat Hias planet. Ada di ${DI[j]}.` : `${caraPakai(j)}Laku ${rupiah(harga)} di pasar. Ada di ${DI[j]}.`);
