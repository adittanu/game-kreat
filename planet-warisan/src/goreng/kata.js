// Semua kalimat waktu menggoreng.
export const NAMA = { dagingAyam: 'Ayam goreng', dagingKambing: 'Kambing goreng', dagingSapi: 'Empal' };
export const PETUNJUK = {
  lumuri: 'Gosok bumbu kuningnya sampai rata', tungguDidih: 'Tunggu sampai tutupnya bergetar', buka: 'Sudah empuk! Tarik tutupnya ke atas', apiNyala: 'Putar kenopnya, nyalakan kompor', apiPas: 'Putar sampai garis hijau, lalu lepas', tungguPanas: 'Tunggu minyaknya panas', tes: 'Ketuk wajannya, celupkan sendok kayunya',
  masukkan: 'Taruh dagingnya pelan ke minyak', tutup: 'Mau meletup! Tahan wajannya, tutup dulu', balik: 'Bawahnya cokelat. Ketuk untuk membalik', angkat: 'Sudah garing! Tarik ke saringan', kecilkan: 'Kepanasan! Kecilkan apinya', besarkan: 'Kurang panas. Besarkan apinya', apiMati: 'Apinya mati. Putar lagi kenopnya', tungguMatang: 'Tunggu sampai bawahnya cokelat',
  tiris: 'Goyang ke kiri dan kanan sampai kesat', hias: 'Hias sesukamu',
};
export const SERU = { meresap: 'Meresap!', belumEmpuk: 'Belum empuk!', terbuka: 'Empuk!', berbuih: 'Berbuih!', bergetar: 'Awas!', belumPanas: 'Belum panas!', cemplung: (e) => (e.keras ? 'Aduh, nyiprat!' : ''), aman: 'Aman!', meletup: 'Dor!', cokelat: 'Garing!', belumMatang: 'Belum matang!', kesat: 'Kriuk!' };
export const SUHU = ['Kurang panas', 'Panasnya pas', 'Kepanasan'];
export const HASIL = { hangus: 'Hangus!', 1: (n) => `${n}, lumayan`, 2: (n) => `${n} garing!`, 3: (n) => `${n} juara!` };
export const CATATAN = {
  hangus: 'Oyen saja menolak. Lain kali balik begitu bawahnya cokelat, dan jaga apinya di garis hijau.', gosong: 'Ada bagian yang gosong. Angkat begitu kedua sisinya cokelat.', pucat: 'Kulitnya masih pucat. Tunggu sampai benar-benar cokelat.', belang: 'Satu sisinya lebih tua. Baliknya jangan terlambat.',
  letup: 'Minyaknya meletup ke mana-mana. Waktu dagingnya bergetar, tahan tutupnya.', ciprat: 'Dagingnya jangan dilempar, nanti minyaknya nyiprat. Lepas pelan di atas wajan.', kering: 'Pancinya terlalu lama di api, jadi dagingnya agak kering.', pas: 'Luarnya garing, dalamnya empuk.',
};
export const TOMBOL = { bawa: 'Bawa', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti menggoreng?', isi: 'Dagingnya kembali ke tas, tidak ada yang hilang.' };
