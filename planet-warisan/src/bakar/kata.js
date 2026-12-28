// Semua kalimat waktu membakar ikan.
import { NAMA } from '../mancing/kata.js';
export { NAMA };
export const PETUNJUK = {
  pilih: 'Ketuk ikan yang mau dibakar', sisik: 'Gosok sisiknya sampai bersih', lendir: 'Lele tidak bersisik. Gosok lendirnya', kerat: 'Iris mengikuti tiga garisnya', kipas: 'Kipas cepat sampai baranya merah',
  tunggu: 'Tunggu sampai bawahnya matang', api: 'Apinya menyambar! Angkat sebentar', kipasLagi: 'Baranya redup, kipas lagi', kepanasan: 'Terlalu panas! Berhenti mengipas', oles: 'Olesi bumbu sampai rata', balik: 'Bawahnya matang! Tarik gagangnya ke atas', tarik: 'Sudah matang! Tarik gagangnya ke bawah', peras: 'Tahan untuk memeras jeruk limau',
};
export const SERU = { pilihIkan: (e, k) => `${NAMA[k.ikan]}!`, bersih: 'Bersih!', sayat: (e) => (e.rapi ? 'Rapi!' : ''), membara: 'Membara!', apiBesar: 'Awas, api!', merata: 'Rata!', siap: 'Matang!', belumMatang: 'Masih mentah!', segar: 'Segar!' };
export const BARA = ['Baranya redup', 'Baranya pas', 'Terlalu panas!'];
export const HASIL = { hangus: 'Hangus!', 1: (ikan) => `${ikan} bakar`, 2: (ikan) => `${ikan} bakar mantap!`, 3: (ikan) => `${ikan} bakar juara!` };
export const CATATAN = {
  hangus: 'Kucingnya yang senang. Lain kali balik begitu bawahnya matang, dan jangan terus mengipas.', api: 'Apinya sempat menjilat ikannya. Kalau menyambar, tarik gagangnya ke atas sebentar.', gosong: 'Ada bagian yang gosong. Jaga panas baranya tetap di hijau.', mentah: 'Bagian dalamnya masih kurang matang.',
  polos: 'Bumbunya kurang. Olesi kedua sisinya, lalu balik supaya kena bara.', miring: 'Irisannya agak miring, tapi bumbunya tetap meresap.', balik: 'Sering dibalik, untung ikannya tidak hancur.', pas: 'Kulitnya mengilap dan bumbunya meresap sampai ke dalam.',
};
export const TOMBOL = { bawa: 'Bawa', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti membakar?', isi: 'Ikannya tidak hilang, tapi nanti mulai lagi dari awal.' };
