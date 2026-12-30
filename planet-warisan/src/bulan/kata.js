// Semua kalimat untuk bulan, bajaj Kakek, dan Bengkel Ucup.
import { BULAN, TINGKAT, rupiah } from '../angka.js'; import { NAMA as ALAT } from '../alat/kata.js';
const kecil = (t) => t[0].toLowerCase() + t.slice(1);
export const TEMPAT = { darat: ['Bulan', '“Sepi, tapi sinyal batinnya kencang.”'], bengkel: ['Bengkel Ucup', '“Alat Kakek pernah disulap di sini.”'], anteh: ['Rumah Nini Anteh', '“Tehnya enak. Kucingnya jangan dikejar.”'], lembah: ['Lembah Tembaga', '“Batunya cokelat, bagus buat pemula.”'], kawah: ['Kawah Perak', '“Beliung biasa cuma bikin tangan pegal.”'], gelap: ['Sisi Gelap', '“Gelap, tapi kristalnya menyala sendiri.”'], laut: ['Laut Tenang', '“Tidak ada airnya. Kakek sudah cek.”'], palapa: ['Satelit Tua', '“Dulu dipakai buat siaran dangdut.”'], belakang: ['Balik Bulan', '“Kakek sampai sini, 17 Agustus.”'] };
export const TINGKATAN = ['biasa', 'tembaga', 'perak', 'kristal'], NAMA_ALAT = { ...ALAT, gembor: 'Gembor' };
/** Nama alat beserta tingkatnya: "Beliung tembaga". */
export const namanya = (j, t) => NAMA_ALAT[j] + (t ? ' ' + TINGKATAN[t] : '');
/** Kegunaan alat setelah naik ke tingkat t. */
export const GUNANYA = {
  beliung: (t) => (t === 1 ? 'Bisa memecah batu perak, dan lebih cepat.' : t === 2 ? 'Bisa memecah kristal, dan lebih cepat.' : 'Tiap batu memberi satu lebih banyak.'),
  cangkul: (t) => `Satu petak jadi dalam ${TINGKAT.ayun[t]} ayunan.`, gembor: (t) => `Sekali siram, ${TINGKAT.petak[t]} petak basah.`,
  kapak: (t) => (t < 3 ? `Menebang butuh ${t} pukulan lebih sedikit.` : 'Tiap pohon memberi satu kayu lebih banyak.'), palu: (t) => `Sekali ketuk dihitung ${TINGKAT.ketuk[t]} waktu membangun.`, joran: (t) => (t < 3 ? 'Senarnya lebih kuat dan ikannya lebih besar.' : 'Senarnya paling kuat, ikannya paling besar.'),
};
export const BENGKEL = {
  judul: 'Bengkel Ucup', sapa: ['Bijih dibawa ke sini, alatmu kutempa sampai kinclong.', 'Alat Kakek masih bagus. Tinggal dilapis lagi.', 'Pelan-pelan saja. Di bulan tidak ada yang buru-buru.', 'Semua alatmu sudah paling top. Aku tinggal bangga.'], kini: (t) => (t ? `Sekarang ${TINGKATAN[t]}` : 'Belum pernah ditempa'), tempa: 'Tempa', top: 'Paling top', dulu: 'Sebaiknya ini dulu',
  kurang: (nama, n) => `Kurang ${n} ${nama}`, uang: (n) => `Kurang ${rupiah(n)}`, jadi: (j, t) => `${namanya(j, t)} sudah jadi!`, tutup: 'Selesai',
};
export const BAJAJ = { judul: 'Bajaj Kakek', isi: 'Mogok sejak mendarat di sini. Dibetulkan dengan kayu dan batu, lalu bisa dipakai ke bulan.', betulkan: 'Betulkan', kurang: 'Belum cukup', punya: (a, b) => `${a} dari ${b}`, jadi: 'Bajajnya hidup lagi! Sekarang bisa terbang ke bulan.', nanti: 'Nanti saja' };
export const NINI = {
  kenal: ['Eh, ada tamu. Nini Anteh, yang tinggal di bulan.', 'Kucing Nini, Candramawat, suka duduk di batu yang ada kristalnya. Tolong carikan, ya.'], cari: ['Candramawat belum pulang. Coba cari di batu dekat tempat mendarat.', 'Dia suka batu yang ada kristalnya. Nini saja kalah sama batu.'],
  biasa: ['Kain ini belum selesai sejak zaman kerajaan. Santai saja.', 'Dari sini planetmu kelihatan hijau. Kakekmu pasti senang.', 'Sisi gelap itu tidak seram. Cuma lupa bayar listrik.', 'Kalau mau pulang, bajajnya di dekat lampu kuning itu.', 'Candramawat sudah tidur. Jangan berisik, ya.'],
};
/** Tulisan yang melayang dan pesan pendek. */
export const PESAN = { keras: (t) => `Terlalu keras! Butuh beliung ${TINGKATAN[t]}.`, meteor: 'Ada meteor jatuh!', kucing: 'Candramawat ketemu! Batunya menyimpan kristal.', kucingLagi: 'Candramawat pulang lagi. Batunya menyimpan kristal.', pulang: (isi) => (isi ? `Dibawa pulang: ${isi}` : 'Sudah di rumah lagi.'), baruBesok: 'Batunya sudah habis. Besok ada lagi.' };
export const PETUNJUK = {
  bajaj: 'Bahannya cukup. Betulkan bajaj Kakek di samping rumah.', kayuBajaj: (s, k) => `Bajaj Kakek bisa dibetulkan. Kurang ${k} kayu.`, batuBajaj: (s, k) => `Bajaj Kakek tinggal kurang ${k} batu.`, terbang: 'Naik bajaj ke bulan, cari bijih buat alatmu.',
  tambang: { tembaga: 'Pecahkan batu yang bergaris tembaga.', perak: 'Beliungmu sudah kuat. Pecahkan batu perak.', kristal: 'Kristal bisa dipecah sekarang. Ikuti panahnya.', meteor: 'Pecahkan meteor yang baru jatuh.' }, bengkel: 'Bijihnya cukup. Bawa ke Bengkel Ucup.', kucing: 'Cari kucing Nini Anteh. Dia duduk di atas batu.', meteor: 'Meteornya masih hangat. Pecahkan!', nini: 'Ada yang menenun di bulan. Sapa Nini Anteh.', pulangBulan: 'Batunya sudah habis hari ini. Pulang naik bajaj.',
};
/** Petunjuk untuk saran dari aturannya, atau '' kalau bukan urusan bulan. */
export const petunjuk = (g, s) => { const v = g.apa === 'tambang' ? PETUNJUK.tambang[g.j] : PETUNJUK[g.apa]; return typeof v === 'function' ? v(s, g.sisa) : v || ''; };
export const DI = 'Di bulan', JEDA = 'Waktu di planetmu berhenti. Kalau keluar, kamu langsung pulang dan hasilnya tetap di tas.';
export const TOMBOL = { bajaj: 'Bajaj', terbang: 'Terbang', pulang: 'Pulang', bengkel: 'Bengkel', nini: 'Sapa' };
export const HARGA_BAJAJ = BULAN.bajaj; export { kecil };
