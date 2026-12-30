// Semua kalimat waktu menghias planet.
import { BARANG } from '../angka.js';
export const KELOMPOK = { kandang: 'Kandang', tanaman: 'Tanaman', hiasan: 'Hiasan', jalan: 'Jalan' };
export const NAMA = { melati: 'Melati', sepatu: 'Bunga sepatu', bugenvil: 'Bugenvil', pisang: 'Pisang', bambu: 'Bambu', kelapa: 'Kelapa', mangga: 'Mangga', gentong: 'Gentong', obor: 'Obor', umbul: 'Umbul-umbul', bangku: 'Bangku', kincir: 'Kincir angin', sangkar: 'Perkutut', ayunan: 'Ayunan ban', becak: 'Becak', palung: 'Palung', jemuranKecil: 'Jemuran kecil', teropong: 'Teropong', perahu: 'Perahu kembang', kentongan: 'Kentongan', gongTembaga: 'Gong tembaga', kucingPerak: 'Patung kucing', lampuKristal: 'Lampu kristal', kandangAyam: 'Kandang ayam', kandangKambing: 'Kandang kambing', kandangSapi: 'Kandang sapi', saung: 'Saung', gapura: 'Gapura', batu: 'Batu pijak', pagar: 'Pagar bambu', tehtehan: 'Teh-tehan' };
export const TOMBOL = { selesai: 'Selesai', batal: 'Batal', simpan: 'Simpan', putar: 'Putar', pasang: 'Pasang', kembali: 'Kembali', urung: 'Urungkan' };
export const punya = (n) => `Punya ${n}`, gudang = 'Dari tas';
export const awal = 'Ketuk barangnya, lalu geser ke tempatnya.', lama = 'Ketuk barang yang sudah terpasang untuk memindahkannya.';
export const pegang = (nama) => `Geser ${nama.toLowerCase()} ke tempatnya.`, gores = (nama) => `Geser jari di tanah untuk memasang ${nama.toLowerCase()}.`, duaJari = 'Pakai dua jari untuk menggeser planetnya.';
/** Kenapa barangnya tidak bisa ditaruh di situ. */
export const TOLAK = { air: 'Itu air. Geser ke darat.', sawah: 'Itu sawah. Geser sedikit.', benda: 'Sudah ada isinya. Geser sedikit.', lewat: 'Itu buat lewat. Geser sedikit.', orang: 'Kamu berdiri di situ. Geser sedikit.', rapat: 'Terlalu rapat. Geser sedikit.' };
export const kurangBahan = (bahan) => `Butuh ${bahan}. Bijihnya ada di bulan.`;
export const kurang = (jumlah, bahan) => (bahan ? `Uangmu kurang ${jumlah}. Bisa juga pakai ${bahan}.` : `Uangmu kurang ${jumlah}. Cari lagi di warung Kakek.`), penuh = 'Planetnya sudah penuh. Simpan dulu beberapa barang.', tersimpan = (nama) => `${nama} masuk tas. Bisa dipasang lagi kapan saja.`, habis = 'Uangnya habis.';
/** Muncul sekali, waktu tanaman pertama dipasang. */
export const TANAMAN = 'Tanamannya tumbuh sendiri. Di musim kembang, kembang liar muncul di dekatnya.';
/** Ucapan tetangga waktu melihat barang baru di dekat tempatnya. */
export const PUJI = {
  jemuranKecil: 'Jemuran kecil itu dari Bu Tuti, ya? Lucu.', teropong: 'Dari teropong itu, jemuran saya kelihatan tidak?', perahu: 'Perahunya penuh kembang. Cocok, tidak usah ke laut.', kentongan: 'Kentongannya jangan dipukul malam-malam, ya.', gongTembaga: 'Gongnya mengilap. Boleh saya pukul sekali?', kucingPerak: 'Patungnya mirip kucing betulan. Tadi saya panggil.', lampuKristal: 'Lampunya cantik. Jemuran saya ikut terang.',
  melati: 'Wangi melati, ya? Pantas saya betah.', sepatu: 'Bunga sepatunya merah sekali. Saya suka.', bugenvil: 'Bugenvilnya bikin planet ini cerah.', pisang: 'Kalau berbuah, saya dibagi, ya.', bambu: 'Adem dengar bambunya bergesekan.', kelapa: 'Nah, sekarang ada tempat berteduh.', mangga: 'Mangga! Anak-anak pasti memanjat.',
  gentong: 'Boleh minta airnya buat cuci kaki?', obor: 'Terang begini, saya tidak takut lagi.', umbul: 'Wah, serasa Agustusan!', bangku: 'Bangkunya enak buat ngobrol sore.', kincir: 'Kincirnya berputar terus. Lucu.', sangkar: 'Perkututnya sudah menyahut dari pagi.', ayunan: 'Saya sudah coba ayunannya. Jangan bilang siapa-siapa.', becak: 'Becak! Dulu kakekmu mengantar saya naik itu.', palung: 'Palungnya penuh. Pantas ternakmu gemuk-gemuk.', kandangAyam: 'Kandang ayamnya lucu. Ada tangganya segala!', kandangKambing: 'Kambingmu tidurnya di panggung. Mewah!', kandangSapi: 'Kandang sebesar ini, mau pelihara gajah?', saung: 'Nanti sore kita ngopi di saung, ya.', gapura: 'Gapuranya gagah. Kampung kita jadi resmi.',
  batu: 'Enak, sandal saya tidak becek lagi.', pagar: 'Pagarnya rapi. Ayam saya tidak kabur lagi.', tehtehan: 'Teh-tehannya rapi. Rajin memangkas, ya?',
};
/** Guna barang yang berpengaruh ke ternaknya, ditulis waktu barangnya dipegang. */
export const GUNA = { palung: 'Isinya dari pakan di tasmu, buat hewan di kandang terdekat tiap pagi.', kandangAyam: `Muat ${BARANG.kandangAyam.tempat} ayam.`, kandangKambing: `Muat ${BARANG.kandangKambing.tempat} kambing.`, kandangSapi: `Muat ${BARANG.kandangSapi.tempat} sapi.` };
/** Kandang yang baru dipasang masih harus dibangun, dan yang masih ditinggali tidak bisa disimpan. */
export const bangun = 'Tinggal dibangun. Tutup ini, lalu tahan Bangun di tempatnya.', berisi = 'Masih ada hewannya. Pindahkan atau jual dulu.';
