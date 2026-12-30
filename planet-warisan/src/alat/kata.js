// Semua kalimat untuk alat, bahan, dan tas.
import { rupiah } from '../angka.js';
export const NAMA = { '': 'Simpan', cangkul: 'Cangkul', kapak: 'Kapak', beliung: 'Beliung', palu: 'Palu', joran: 'Joran' };
export const GUNA = { cangkul: 'Membuat lahan di rumput mana saja.', kapak: 'Menebang pohon untuk kayunya.', beliung: 'Memecah batu di lembah.', palu: 'Membongkar lahan, hiasan, kandang kosong, dan tunggul.', joran: 'Memancing di tepi danau.' };
/** Muncul dua kali pertama tiap alat diambil. */
export const AJAR = { cangkul: 'Tahan Cangkul di rumput mana saja.', kapak: 'Dekati pohon, lalu ketuk Tebang.', beliung: 'Dekati batu, lalu ketuk Pecah.', palu: 'Dekati lahan atau hiasan, lalu ketuk Bongkar.', joran: 'Ke tepi danau, lalu ketuk Mancing.' };
export const AJAR_KETUK = { ...AJAR, cangkul: 'Ketuk Cangkul di rumput mana saja.' };
export const TOMBOL = { alat: 'Alat', tas: 'Tas' };
export const BAHAN = { kayu: 'Kayu', batu: 'Batu', akik: 'Batu akik', tembaga: 'Tembaga', perak: 'Perak', kristal: 'Kristal', liat: 'Tanah liat' };
/** Bahan yang diperlukan, misalnya "24 kayu dan 6 batu". */
export const resep = (b) => Object.entries(b).map(([j, n]) => `${n} ${BAHAN[j].toLowerCase()}`).join(' dan ');

export const TAS = {
  judul: 'Tas', alat: 'Alat', barang: 'Barang', kosong: 'Tasnya masih kosong.', hias: 'Hias planet', foto: 'Foto', tutup: 'Kembali', pasang: 'Pasang di planet', dipegang: 'Dipakai', pakai: (j) => `Pakai ${NAMA[j].toLowerCase()}`, simpan: 'Simpan lagi', pilih: 'Ketuk satu untuk melihat gunanya.',
  padi: 'Buat nasi goreng, dijual di warung, atau dikirim ke pasar.', sayur: (harga, cara) => `${cara}Laku ${rupiah(harga)} di pasar.`, ikan: 'Bisa dibakar di tepi danau, atau dijual di warung.', sandal: 'Sandal siapa ini? Mungkin ada yang mencarinya.', masakan: 'Antar ke tetangga, atau jual di warung.', kembang: 'Kasih ke tetangga mana saja.',
  kayu: 'Buat bangku, pagar, sampai saung. Pakai lewat Hias planet.', batu: 'Buat batu pijak, kandang, sampai gapura. Pakai lewat Hias planet.', akik: (harga) => `Laku ${rupiah(harga)} di pasar. Kirim lewat peti di kebun.`, bijih: (harga) => `Dari bulan. Buat menempa alat di Bengkel Ucup, atau dijual ${rupiah(harga)}.`, siapPasang: 'Siap dipasang, tidak perlu bayar lagi.',
};
export const KEJADIAN = {
  sendiri: (j) => `${NAMA[j]}nya masuk tas lagi`, kecil: (sisa) => `Masih kecil. Tunggu ${sisa} hari lagi.`, tunggul: 'Pohonnya tumbuh lagi beberapa hari. Tunggulnya bisa dibuang pakai palu.', kayu: 'Kayunya bisa buat bangku atau pagar. Buka Tas, lalu Hias planet.', akik: 'Dapat batu akik! Laku mahal di pasar.', masukTas: 'Masuk tas', bongkar: 'Yang dibongkar masuk tas, dan bisa dipasang lagi.', boneka: 'Boneka saljunya jadi salju lagi',
};
