// Nama semua masakan, lembar pilihan di dapur dan di panggangan, dan kalimat soal sambal dan kopi.
import { CAMPUR, SAJIAN, rupiah } from '../angka.js';
/** Namanya di rak warung dan di tas. */
export const NAMA = { nasgor: 'Nasi goreng', ikanBakar: 'Ikan bakar', gorengAyam: 'Ayam goreng', gorengKambing: 'Kambing goreng', gorengSapi: 'Empal', sateAyam: 'Sate ayam', sateKambing: 'Sate kambing', sateSapi: 'Sate sapi', jagungBakar: 'Jagung bakar', kopi: 'Kopi tubruk', sambal: 'Sambal' };
/** Lembar memilih masakan. */
export const PILIH = {
  dapur: 'Masak apa?', tungku: 'Bakar apa?', tutup: 'Tutup', penuh: 'Tanganmu penuh. Antar dulu satu', nasgor: (n) => `Pakai ${n} padi`, kurangPadi: (n) => `Kurang ${n} padi lagi`, daging: (n) => `Dagingnya ada ${n}`,
  sambal: `Pakai ${SAJIAN.cabai} cabai`, kurangCabai: (n) => `Kurang ${n} cabai lagi`, kopi: (n) => `Kopinya ada ${n}`, ikan: (n) => `Ikannya ada ${n}`, jagung: (n) => `Jagungnya ada ${n}`,
};
/** Lembar memilih tambahannya, satu untuk tiap resep. harga(n): di sebelah kanan tiap barisnya. */
const tambah = (n) => `+${rupiah(n)}`, punya = (n) => `Punya ${n}`;
export const TAMBAH = {
  nasgor: { judul: 'Tambah campuran?', isi: (n) => `Pilih paling banyak ${n} macam. Nasi gorengnya jadi lebih mahal.`, harga: tambah, punya, masak: 'Masak', polos: 'Masak tanpa tambahan' },
  sambal: { judul: 'Tambah apa?', isi: (n) => `Pilih paling banyak ${n} macam. Dengan dua macam, sambalnya dapat satu wadah lagi.`, harga: () => '', punya, masak: 'Ulek', polos: 'Ulek tanpa tambahan' },
  kopi: { judul: 'Kopinya pakai apa?', isi: () => 'Pilih satu, atau biarkan hitam saja.', harga: tambah, punya, masak: 'Buat kopinya', polos: 'Kopi hitam saja' },
  sate: { judul: 'Bumbunya apa?', isi: () => 'Kacang tanahmu bisa jadi bumbu kacang.', harga: tambah, punya, masak: 'Pakai bumbu kacang', polos: 'Pakai kecap saja' },
};
export const KEJADIAN = {
  sambalJadi: (n) => `Dapat ${n} sambal, masuk tas`, sambalPertama: 'Gorengan, ikan bakar, atau sate berikutnya ditemani sambal ini.', sambal: 'Ditemani sambalmu',
  minumKopi: ['Lumayan melek. Kerjamu sedikit lebih cepat hari ini.', 'Segar! Kerjamu lebih cepat hari ini.', 'Melek sampai malam! Kerjamu jauh lebih cepat hari ini.'],
};
export const GUNA = { sambal: 'Dipakai sendiri waktu kamu menggoreng, membakar ikan, atau membuat sate. Bisa juga dijual di warung.', kopi: 'Diminum supaya kerjamu lebih cepat sampai besok pagi. Bisa juga diantar ke tetangga atau dijual.', minum: 'Minum' };
/** Ucapan tetangga kalau masakannya ditemani sambal. */
export const ADA_SAMBAL = ['Sambalnya bikin nambah terus. Nasinya mana?', 'Huh, hah! Pedas, tapi tangan saya tidak mau berhenti.'];
/** Bahan yang bisa dimasak, untuk penjelasannya di lembar Tas. Kosong kalau hanya bisa dijual. */
const CARA = { cabai: 'Bisa diulek jadi sambal, atau dicampur ke nasi goreng. ', jagung: 'Bisa dibakar di tepi danau, atau dicampur ke nasi goreng. ', kacang: 'Bisa jadi bumbu sate, atau dicampur ke sambal dan nasi goreng. ', tomat: 'Bisa dicampur ke sambal dan nasi goreng. ', bawang: 'Bisa dicampur ke sambal dan nasi goreng. ', kopi: 'Bisa dibuat kopi tubruk di dapur. ', limau: 'Bisa dicampur ke sambal. ' };
export const caraPakai = (j) => CARA[j] || (SAJIAN.kopi[j] ? 'Bisa dicampur ke kopi. ' : CAMPUR[j] ? 'Bisa dicampur ke nasi goreng. ' : '');
