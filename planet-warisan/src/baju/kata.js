// Semua kalimat waktu ganti baju, dan komentar tetangga.
export const LACI = { badan: 'Kulit dan rambut', kepala: 'Kepala', atas: 'Baju', bawah: 'Bawahan', kaki: 'Alas kaki', tambah: 'Tambahan' };
export const NAMA = {
  kulit: 'Kulit', pendek: 'Pendek', belah: 'Belah tengah', ikal: 'Kribo', kuncir: 'Kuncir', gerai: 'Tergerai', kepang: 'Kepang', sanggul: 'Sanggul', gundul: 'Gundul',
  caping: 'Caping', peci: 'Peci', kerudung: 'Kerudung', bunga: 'Bunga', panci: 'Panci', bandana: 'Bandana', udeng: 'Udeng', helm: 'Helm bajaj', blangkon: 'Blangkon', pancing: 'Topi pancing', koki: 'Topi koki', daun: 'Mahkota daun',
  garis: 'Kaus garis', batik: 'Batik Kakek', singlet: 'Kaus kutang', ponco: 'Jas hujan', pantai: 'Baju pantai', jersey: 'Baju bola', koko: 'Baju koko', lurik: 'Lurik', daster: 'Daster', kebaya: 'Kebaya',
  kolor: 'Celana kolor', sarung: 'Sarung', rok: 'Rok', celana: 'Celana', olahraga: 'Training', jarik: 'Kain jarik', jepit: 'Sandal jepit', bakiak: 'Bakiak', bot: 'Sepatu bot', kets: 'Sepatu kets', selen: 'Sandal selen',
  selempang: 'Selempang', kumis: 'Kumis palsu', kacamata: 'Kacamata', tas: 'Tas anyam', layangan: 'Layangan', ronda: 'Sarung ronda', celemek: 'Celemek', ayam: 'Ayam',
};
/** Muncul di atas waktu pakaiannya dicoba. */
export const CERITA = {
  pendek: 'Rapi. Kakek pasti setuju.', belah: 'Belahannya pakai penggaris.', ikal: 'Pensil suka hilang di sini.', kuncir: 'Goyang tiap kali menoleh.', gerai: 'Awas kesangkut jemuran.', kepang: 'Dua kepang, dua kali repotnya.', sanggul: 'Siap kondangan.', gundul: 'Adem, dan hemat sampo.',
  caping: 'Anyaman Kakek, sudah tiga kali ditambal.', peci: 'Peci Kakek. Bekas lipatannya masih ada.', kerudung: 'Adem, dan tidak lepas kena angin.', bunga: 'Dipetik dari pagar tetangga. Sudah izin.', panci: 'Bekas masak mi. Sudah dicuci.', bandana: 'Biar keringatnya tidak ke mata.', udeng: 'Ikatannya di depan, menghadap ke atas.', helm: 'Wajib buat yang suka mendarat miring.', blangkon: 'Yang bulat di belakang, jangan terbalik.', pancing: 'Ada kailnya. Jangan digaruk.', koki: 'Nasi gorengmu sudah layak pakai topi ini.', daun: 'Dibuat dari pucuk planetmu sendiri.',
  garis: 'Kaus yang kamu pakai waktu datang.', batik: 'Baju kondangan Kakek. Bau kapur barus.', singlet: 'Seragam bapak-bapak di hari libur.', ponco: 'Awannya sering tumpah, jadi siap-siap.', pantai: 'Danau juga termasuk pantai.', jersey: 'Nomor 17, posisi bebas.', koko: 'Bersih, disetrika, dan wangi.', lurik: 'Garisnya lurus. Yang memakai belum tentu.', daster: 'Bolongnya sudah dijahit Bu Tuti.', kebaya: 'Jahitan tangan Bu Ratmi.',
  kolor: 'Celana andalan ke sawah.', sarung: 'Sarung Kakek. Bisa jadi selimut juga.', rok: 'Mengembang kalau berputar. Coba saja.', celana: 'Kantongnya cukup buat enam biji cabai.', olahraga: 'Dipakai tidur juga boleh.', jarik: 'Langkahnya jadi kecil-kecil.', jepit: 'Karetnya baru diganti peniti.', bakiak: 'Tetangga tahu kamu datang dari jauh.', bot: 'Lumpur sudah bukan masalah.', kets: 'Tiga hari pertama jalannya hati-hati.', selen: 'Satu dari rumah, satu dari danau.',
  selempang: 'Tempat menyelipkan bibit.', kumis: 'Tidak ada yang akan mengenalimu.', kacamata: 'Biar silau bintang tidak terasa.', tas: 'Isinya bekal dan bekal cadangan.', layangan: 'Siapa tahu ada angin.', ronda: 'Hangat, sudah teruji di pos ronda.', celemek: 'Noda kecapnya tidak bisa hilang.', ayam: 'Namanya Jago. Dia tidak mau turun.',
};
export const awal = 'Geser orangnya untuk melihat dari belakang.', kosong = { kepala: 'Tanpa topi.', kaki: 'Nyeker. Rumputnya geli.', muka: 'Mukamu yang biasa.', badan: 'Lebih ringan.', bawa: 'Punggungnya lega.' }, acak = 'Kakek juga dulu berpakaian sambil merem.';
export const tertutup = (nama) => `Sudah dipakai, tapi ketutupan ${nama.toLowerCase()}.`;
export const STATUS = { dipakai: 'Dipakai', punya: 'Punyamu', hadiah: 'Hadiah', baru: 'Baru' }, TOMBOL = { beli: 'Beli', lepas: 'Lepas' }, terbeli = (nama) => `${nama} masuk lemarimu.`, kurang = (jumlah) => `Kurang ${jumlah}`;
const ORANG = ['Bu Tuti', 'Bu Nining', 'Bu Ratmi', 'Pak Ujang'], RESEP = { nasgor: 'nasi goreng', ikanBakar: 'ikan bakar' };
/** Cara mendapat hadiahnya. h: isian hadiah di angka.js, kini: sudah sampai mana. */
export function syarat(h, kini) {
  if (h.hati) return `Hadiah ${ORANG[h.hati[0]]} kalau sudah akrab. Baru ${kini} dari ${h.hati[1]} hati.`; if (h.ikan) return `Dapatkan ${h.ikan} jenis ikan. Baru ${kini} jenis.`; if (h.sandal) return 'Mancing terus. Kadang yang terkail bukan ikan.'; if (h.masak) return `Buat ${RESEP[h.masak]} yang dapat tiga bintang.`; return `Hijaukan ${h.hijau}% planetmu. Sekarang ${kini}%.`;
}
/** Muncul di planet waktu hadiahnya baru didapat. */
export const HADIAH = (isi) => (isi.length > 1 ? `${isi.length} hadiah baru di lemari Kakek` : `${NAMA[isi[0]]} masuk lemari Kakek`);
/** Komentar tetangga waktu melihat pakaian baru. */
export const PUJI = {
  peci: 'Pecinya persis punya kakekmu.', kerudung: 'Kerudungnya manis. Beli di mana?', bunga: 'Bunganya cantik. Itu dari pagar saya, ya?', panci: 'Itu panci, kan? Ya sudah, cocok juga.', bandana: 'Wah, mau kerja bakti?', udeng: 'Gagah sekali udengnya!', helm: 'Mau narik bajaj hari ini?', blangkon: 'Blangkonnya bikin kamu kelihatan bijak.', pancing: 'Topi begitu biasanya pulang bawa ikan.', koki: 'Kalau masak lagi, saya di sini, ya.', daun: 'Mahkotanya hidup! Ada semutnya juga.',
  batik: 'Itu kan batik kondangan kakekmu!', singlet: 'Awas masuk angin.', ponco: 'Sedia jas hujan. Awannya kamu yang bawa, sih.', pantai: 'Mau liburan ke mana?', jersey: 'Nomor 17! Kapan tandingnya?', koko: 'Rapi sekali. Mau ke mana?', lurik: 'Luriknya bikin kangen kampung.', daster: 'Nyaman, kan? Saya punya sembilan.', kebaya: 'Anggun sekali! Tetangga sebelah harus lihat.',
  sarung: 'Sarungnya jangan sampai melorot.', rok: 'Roknya bagus. Coba berputar!', celana: 'Tumben rapi.', olahraga: 'Rajin olahraga, ya. Atau baru bangun?', jarik: 'Jalannya pelan-pelan saja, tidak usah buru-buru.', bakiak: 'Dari jauh sudah kedengaran kamu datang.', bot: 'Nah, begitu kalau mau ke sawah.', kets: 'Sepatunya masih baru. Jangan lewat kolam.', selen: 'Sandalnya beda sebelah, lho.',
  kumis: 'Maaf, Bapak siapa, ya?', kacamata: 'Silau, ya? Padahal cuma kena saya.', tas: 'Tasnya muat berapa ikan?', layangan: 'Layangannya jangan nyangkut di jemuran.', ronda: 'Itu sarung ronda! Nanti malam ikut jaga, ya.', celemek: 'Masak apa hari ini? Baunya sampai sini.', ayam: 'Itu ayam saya, kan? Kok betah sama kamu.',
};
