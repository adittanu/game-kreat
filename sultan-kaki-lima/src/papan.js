// Isi papan dan semua angka permainan. Uang dihitung dalam ribuan rupiah.
// Papannya cincin 5 x 7 kotak supaya pas di layar HP yang tegak. Ada 20 kotak dengan sudut di 0, 4, 10, dan 14.
const lapak = (nama, harga, rasa) => ({ jenis: 'lapak', nama, harga, rasa });
export const PAPAN = [
  { jenis: 'gapura', nama: 'Gapura' }, lapak('Es Teh Jumbo', 20, 'dingin'), lapak('Cilok', 20, 'panas'), lapak('Telur Gulung', 25, 'panas'),
  { jenis: 'parkir', nama: 'Kang Parkir' }, lapak('Seblak', 30, 'panas'), lapak('Es Cendol', 30, 'dingin'), { jenis: 'kejutan', nama: 'Kejutan' }, lapak('Gulali', 30, 'biasa'), lapak('Pancing Ikan', 35, 'biasa'),
  { jenis: 'arisan', nama: 'Arisan' }, lapak('Bakso', 40, 'panas'), lapak('Es Campur', 40, 'dingin'), lapak('Pecel Lele', 45, 'panas'),
  { jenis: 'bianglala', nama: 'Bianglala' }, lapak('Nasi Goreng', 50, 'panas'), lapak('Martabak', 55, 'panas'), { jenis: 'kejutan', nama: 'Kejutan' }, lapak('Es Duren', 55, 'dingin'), lapak('Sate', 60, 'panas'),
];
export const TINGKAT = ['kosong', 'gerobak', 'tenda', 'kios'];
// Sisi yang bisa didatangi truk razia: 0 depan, 1 kanan, 2 belakang, 3 kiri. Tiap sudut ikut sisi yang dimulainya.
export const sisi = (n) => (n < 4 ? 0 : n < 10 ? 1 : n < 14 ? 2 : 3);
// Letak kotak di papan: kolom -2 sampai 2 dari kiri, baris -3 sampai 3 dari belakang.
export const letak = (n) => (n <= 4 ? [n - 2, 3] : n <= 10 ? [2, 7 - n] : n <= 14 ? [12 - n, -3] : [-2, n - 17]);

export const ANGKA = {
  modal: 140, ronde: 12, ramai: 2,          // dua ronde terakhir jam ramai
  jajan: [0, 0.5, 1.1, 2], omzet: 0.1,      // jajan: bagian dari harga lapak per tingkat. omzet: bagian dari jajan yang masuk tiap ronde dari pengunjung
  lewat: 0.3,                               // bagian dari jajan yang dibayar orang yang cuma lewat di depan lapak
  naik: [1, 0.6, 0.9],                      // biaya buka, lalu naik ke tenda, lalu ke kios
  gapura: 20, parkir: 5, arisan: 10, permen: 5, // permen: kembalian dari tiap jajan; kalau cukup, jajan besar berikutnya gratis
  razia: [[4, 6], [9, 11]],                 // satu razia di tiap rentang ronde. Ronde 7 dan 8 sengaja tenang, supaya puncaknya di akhir
  hadiahNekat: 'borong', borong: 0.7,       // 'borong': langsung dapat uang jajan tiap lapak yang lolos. 'dobel': harga dobel satu ronde
  bongkar: 10, tebus: 0.7,                  // ongkos membongkar satu tenda, dan tebusan sebagai bagian dari nilai lapak
};
