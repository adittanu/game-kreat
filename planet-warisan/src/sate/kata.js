// Semua kalimat waktu membakar sate.
export const NAMA = { dagingAyam: 'Sate ayam', dagingKambing: 'Sate kambing', dagingSapi: 'Sate sapi' };
export const PETUNJUK = {
  diam: '', tunggu: 'Tunggu sampai bawahnya cokelat', tusuk: 'Tarik tusuknya menembus keempat daging', kipas: 'Baranya redup. Kipas dulu', gulir: 'Sapu gagangnya untuk membalik', celup: 'Ketuk mangkuk kecapnya', tarik: 'Matang! Tarik gagangnya ke bawah', kepanasan: 'Terlalu panas! Berhenti mengipas', siram: 'Tahan dan geser, siram sampai rata',
};
export const SERU = { meleset: 'Meleset!', setusuk: (e) => (e.n < 4 ? `${e.n} tusuk` : 'Siap dibakar!'), dicelup: 'Celup!', siap: 'Harum!', belumMatang: 'Masih mentah!', angkatSate: 'Angkat!', tersiram: (e) => (e.rata ? 'Rata!' : '') };
export const BARA = ['Baranya redup', 'Baranya pas', 'Terlalu panas!'];
export const HASIL = { hangus: 'Hangus!', 1: (n) => `${n}, lumayan`, 2: (n) => `${n} mantap!`, 3: (n) => `${n} juara!` };
export const CATATAN = {
  hangus: 'Tinggal arang di tusuknya. Lain kali balik begitu bawahnya cokelat, dan jangan terus mengipas.', gosong: 'Ada tusuk yang gosong. Tusuk yang di tengah lebih cepat matang.', mentah: 'Dalamnya masih kurang matang. Bakar kedua sisinya sampai cokelat.', polos: 'Kecapnya belum sempat mengilap. Sesudah dicelup, bakar lagi sebentar.', siram: 'Bumbunya belum rata. Geser botolnya bolak-balik.', pas: 'Empuk, mengilap, dan bumbunya rata.',
};
export const TOMBOL = { bawa: 'Bawa', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti membakar sate?', isi: 'Dagingnya kembali ke tas, tidak ada yang hilang.' };
