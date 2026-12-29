// Semua kalimat waktu membakar jagung.
export const NAMA = { mentega: 'Jagung mentega', pedas: 'Jagung pedas manis', keju: 'Jagung keju' }, PILIHAN = { mentega: 'Mentega', pedas: 'Pedas manis', keju: 'Keju' };
export const PETUNJUK = {
  diam: '', kupas: 'Tarik kelobotnya ke bawah', rambut: 'Gosok rambutnya sampai mulus', putar: 'Sentil jagungnya supaya berputar', angin: 'Baranya membesar! Putar terus', tarik: 'Matang! Tarik gagangnya ke bawah', pilih: 'Mau bumbu apa?', oles: 'Sapu kuasnya ke kiri dan kanan',
};
export const SERU = { terkupas: (e) => (e.n === 4 ? 'Terkupas!' : ''), mulus: 'Mulus!', angin: 'Wus!', letus: (e, k) => (k.catatan.letus === 1 ? 'Pletok!' : ''), siap: 'Matang!', belumMatang: 'Masih mentah!', angkatJagung: 'Angkat!', pilihRasa: (e) => `${PILIHAN[e.rasa]}!`, tersaji: 'Mengilap!' };
export const MATANG = ['Masih muda', 'Matang rata', 'Terlalu tua'];
export const HASIL = { hangus: 'Hangus!', 1: (n) => `${n}, lumayan`, 2: (n) => `${n} mantap!`, 3: (n) => `${n} juara!` };
export const CATATAN = {
  hangus: 'Kucingnya saja menyingkir. Lain kali jagungnya diputar terus, apalagi waktu anginnya datang.', gosong: 'Ada baris yang gosong. Jangan biarkan satu sisi terlalu lama di bawah.', mentah: 'Bijinya masih agak keras. Tunggu sampai semua sisinya kuning tua.', belang: 'Matangnya belang. Putar sedikit-sedikit supaya semua sisinya kena bara.', polos: 'Bumbunya belum rata. Sapu kuasnya sampai ke kedua ujung.', pas: 'Manis, gurih, dan matangnya rata.',
};
export const TOMBOL = { bawa: 'Bawa', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti membakar jagung?', isi: 'Jagungnya kembali ke tas, tidak ada yang hilang.' };
