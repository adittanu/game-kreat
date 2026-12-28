// Semua kalimat di cerita pembuka. Naskahnya di contoh/naskah-pembuka.md.
export const PETUNJUK = { '': '', lakban: 'Tarik lakbannya', ambil: 'Ambil kuncinya', putar: 'Putar kuncinya', putarLagi: 'Putar lagi', dorong: 'Dorong ke TERBANG', belok: 'Geser untuk belok', lanjut: 'Ketuk untuk lanjut' };
/** Tulisan cerita tiap langkah. */
export const KISAH = { paket: 'Ada paket di depan kamarmu. Dikirimnya sebelas tahun yang lalu.', surat: '', kunci: 'Paket keduanya agak besar.', tuas: '', terbang: 'Kakek tidak bilang bajajnya bisa terbang.', mendarat: '', buku: 'Halaman pertama diisi Kakek. Sisanya masih kosong.' };
export const SERU = { batuk: (e) => (e.ke === 1 ? 'Brrt...' : 'Brrt... brrt...'), nyala: 'BRRRM!', tumpah: 'Byur!', jatuh: 'Bruk!', lambai: 'Dadah!' };
/** Suratnya, baris demi baris: [tulisan, baris ke berapa di kertas]. */
export const SURAT = [['Cucuku,', 1], ['Kakek mau jalan-jalan dulu.', 3], ['Titip planet, ya. Kecil,', 4], ['jadi jangan protes.', 5], ['Ini warisanmu. Kakek masih', 7], ['sehat, cuma tidak sabar.', 8], ['Paling lama seminggu.', 10], ['Kakek', 12]];
/** Sambutan tetangga. siapa: urutannya sama dengan TETANGGA di peta.js. */
export const SAMBUTAN = [{ siapa: 0, kata: 'Kamu cucunya? Katanya datang minggu depan.' }, { siapa: 3, kata: 'Itu sebelas tahun lalu, Bu.' }, { siapa: 1, kata: 'Saya sudah bilang ke semua orang, kamu pasti datang.' }, { siapa: 2, kata: 'Sawahnya tidak ada yang urus. Duduk dulu, baru kaget.' }];
export const BUKU = { dulu: 'Panen ke-40', pesan: ['Kalau sudah panen', 'lagi, fotokan', 'buat Kakek, ya.', '', 'Kakek'], kini: 'Hari 1', kosong: ['fotomu|berikutnya', 'kartu pos|dari Kakek'] };
export const TOMBOL = { lewati: 'Lewati', mulai: 'Mulai Hari 1', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Jeda', isi: 'Ceritanya sekitar satu menit. Boleh dilewati, nanti bisa ditonton lagi dari layar judul.', tombol: 'Lewati ceritanya' };
