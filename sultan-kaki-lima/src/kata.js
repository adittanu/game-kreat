// Semua tulisan yang berubah selama permainan.
import { PAPAN } from './papan.js';
export const rb = (n) => `${n}rb`, nama = (n) => PAPAN[n].nama;
const pilih = (d) => d[Math.floor(Math.random() * d.length)];

// Celetukan tiap tokoh. Pendek, karena balonnya hanya tampil sebentar.
const UCAPAN = {
  lis: { lapak: ['Cantik kan, lapakku?', 'Beli dua, bonus gosip.'], bayar: ['Dompetku nangis, Jeng.', 'Mahal amat, Jeng.'], kabur: ['Sanggulku jangan goyang!', 'Lari pakai hak tinggi, nih!'], nekat: ['Senyumin saja petugasnya.'], kena: ['Aduh, dilihat tetangga.'], lolos: ['Tuh, kan. Aman.'], menang: ['Arisan bulan ini aku yang traktir!'] },
  bagyo: { lapak: ['Pelan-pelan jadi juragan.', 'Monggo, mampir!'], bayar: ['Ikhlas. Ikhlas.', 'Kok mahal, ya?'], kabur: ['Mlayu!', 'Dorong, dorong!'], nekat: ['Kalem. Kalem.'], kena: ['Yo wis, nasib.'], lolos: ['Rezeki nggak ke mana.'], menang: ['Bu, aku jadi juragan!'] },
  udin: { lapak: ['Aku punya warung!', 'Uangnya dihitung nanti.'], bayar: ['Uang jajanku…', 'Bu, uangku habis!'], kabur: ['Kabuuur!', 'Ayo balapan!'], nekat: ['Aku kan masih kecil.'], kena: ['Aku bilangin Ibu, lho!'], lolos: ['Weee, nggak kena!'], menang: ['Besok beli layangan sekarung!'] },
  kos: { lapak: ['Sewa bayar di muka.', 'Buat tambahan uang kos.'], bayar: ['Masuk tagihan kos.', 'Ini belum termasuk listrik?'], kabur: ['Kunci gerbang!', 'Bubar, bubar!'], nekat: ['Tenang, ini tanah saya.'], kena: ['Bulan depan kos naik.'], lolos: ['Sudah kenal lama.'], menang: ['Menang ya menang. Kos tetap naik.'] },
};
export const ucapan = (id, kapan) => pilih(UCAPAN[id][kapan]);
export const PANGGILAN = ['Boleh, Kak!', 'Mampir dulu!', 'Cicip dulu, Kak!', 'Masih hangat, nih!', 'Sini, Kak, duduk!', 'Murah, Kak!'];
export const panggilan = () => pilih(PANGGILAN);

// Petunjuk di atas pilihan dadu. Tiga ronde pertama menjelaskan aturan, sesudahnya mengabarkan keadaan pasar.
// saingan: ada orang lain yang bisa datang ke kotak yang sama, dan pemain baru belum pernah diberi tahu artinya.
export function petunjuk(s, pemula, saingan = false) {
  if (s.ronde > s.A.ronde - s.A.ramai) return s.ronde === s.A.ronde ? 'Ronde terakhir. Harga masih dobel.' : 'Jam ramai! Semua harga dobel.';
  if (s.viral !== null) return `${nama(s.viral)} lagi viral, harganya tiga kali lipat.`;
  if (s.hujan) return 'Hujan. Yang panas mahal, yang dingin setengah harga.';
  if (saingan) return 'Muka di kartu: dia juga bisa ke kotak itu.';
  if (pemula) return ['', 'Kotak kosong bisa jadi lapakmu.', 'Lewat di depan lapak orang juga kena jajan.', 'Berhenti di lapak sendiri membuatnya naik kelas.', 'Lewat Gapura bikin satu lapak naik kelas gratis.'][s.ronde] || 'Ketuk kotak di papan untuk melihat harganya.';
  return 'Ketuk kotak di papan untuk melihat harganya.';
}
export const KEJUTAN = {
  hujan: ['Hujan turun', 'Ronde depan yang panas laris, yang dingin sepi.'], viral: ['Mendadak viral', ''], thr: ['Dapat THR', 'Rezeki 25rb.'],
  kondangan: ['Diundang kondangan', 'Isi amplop 5rb untuk tiap lawan.'], bocor: ['Ban gerobak bocor', 'Tambal ban 10rb.'],
};
export const SUIT = { gajah: ['Gajah', 'Menang dari orang'], orang: ['Orang', 'Menang dari semut'], semut: ['Semut', 'Menang dari gajah'] };
