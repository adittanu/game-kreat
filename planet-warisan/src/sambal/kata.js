// Semua kalimat waktu membuat sambal.
export const PETUNJUK = {
  tunggu: '', petik: 'Tarik tangkai cabainya sampai copot', ulek: 'Ulek sampai semuanya lumat', pelan: 'Pelan-pelan, nanti kena mata', cicip: 'Dicicip dulu',
  kurang_asin: 'Kurang asin. Tahan mangkuk garamnya', kurang_manis: 'Kurang manis. Tahan gula merahnya', kurang_asam: 'Kurang asam. Tahan jeruk limaunya', terlalu_asin: 'Keasinan. Tutupi dengan rasa lain', terlalu_manis: 'Kemanisan. Tutupi dengan rasa lain', terlalu_asam: 'Keasaman. Tutupi dengan rasa lain',
  tabur_asin: 'Lepas kalau garamnya sudah cukup', tabur_manis: 'Lepas kalau gulanya sudah cukup', tabur_asam: 'Lepas kalau asamnya sudah cukup',
};
const SEDIKIT = { asin: 'Kurang asin sedikit', manis: 'Kurang manis sedikit', asam: 'Kurang asam sedikit' }, KURANG = { asin: 'Hambar!', manis: 'Kurang manis', asam: 'Kurang segar' }, LEBIH = { asin: 'Keasinan!', manis: 'Kemanisan!', asam: 'Kecut!' };
export const SERU = { copot: (e) => (e.n === 5 ? 'Beres!' : ''), lembut: 'Lumat!', muncrat: 'Perih!', cicip: (e) => (e.apa === 'pas' ? 'Pas!' : !e.kurang ? LEBIH[e.apa] : e.jauh < 0.12 ? SEDIKIT[e.apa] : KURANG[e.apa]), mantap: 'Huh-hah!' };
export const RASA = { asin: 'Garam', manis: 'Gula merah', asam: 'Jeruk limau' };
export const HASIL = { 1: 'Sambal ulek', 2: 'Sambal mantap!', 3: 'Sambal juara!' };
export const CATATAN = {
  kurang_asin: 'Masih hambar. Garamnya boleh ditambah sedikit lagi.', kurang_manis: 'Pedasnya tajam sekali. Gula merah sedikit bisa menenangkannya.', kurang_asam: 'Kurang segar. Peras jeruk limaunya sedikit lagi.', terlalu_asin: 'Keasinan. Tahan garamnya sebentar saja, lalu cicip.', terlalu_manis: 'Kemanisan. Tahan gulanya sebentar saja, lalu cicip.', terlalu_asam: 'Kecut. Peras jeruknya sebentar saja, lalu cicip.',
  lewat: 'Bumbunya beberapa kali kebanyakan, untung masih tertolong.', muncrat: 'Sambalnya muncrat ke mana-mana. Uleknya tidak perlu buru-buru.', pas: 'Pedas, asin, manis, dan asamnya pas semua.',
};
export const TOMBOL = { bawa: 'Simpan', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti membuat sambal?', isi: 'Bahannya kembali ke tas, tidak ada yang hilang.' };
