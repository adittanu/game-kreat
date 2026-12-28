// Semua kalimat di dalam game.
export const PETUNJUK = {
  petik: 'Padi kuning tinggal dilewati, nanti terpetik sendiri.', tanam: 'Tahan Tanam sambil berjalan di petak kosong.', awan: 'Dekati awannya, lalu ketuk Giring.', siram: 'Tarik awannya ke atas sawah, lalu tahan Hujan.',
  kolam: 'Awannya haus. Bawa ke kolam, dia minum sendiri.', danau: 'Kolamnya sudah surut. Masih ada danau di balik gunung.', lepas: 'Semua padi sudah basah. Ketuk Lepas.', tidur: 'Semua beres. Pulang, lalu tahan Tidur di depan rumah.',
  masak: 'Padinya cukup buat nasi goreng. Ke dapur di samping rumah.', kasih: 'Mumpung hangat. Antar ke tetangga, lalu ketuk Kasih.',
};
export const TOMBOL = { giring: 'Giring', hujan: 'Hujan', kosong: 'Kosong', tanam: 'Tanam', tidur: 'Tidur', masak: 'Masak', kasih: 'Kasih' };
export const IBU = {
  awas: ['Awas, jemuran saya jangan kehujanan!', 'Eh, awannya jangan ke sini. Lagi jemur.', 'Mau hujan di mana itu? Jangan di sini, ya.'],
  basah: ['Aduh, jemuran saya!', 'Baru juga kering!', 'Sandal mana, sandal!'],
};
/** Ucapan waktu dikasih masakan, dari yang satu bintang sampai tiga. */
export const DIKASIH = {
  IBU: ['Wah, repot-repot. Dimakan, ya.', 'Enak ini! Anak-anak pasti rebutan.', 'Aduh, rasanya persis buatan kakekmu!'],
  RONDA: ['Lumayan, buat ganjal perut.', 'Mantap! Ronda jadi semangat.', 'Ini baru nasi goreng! Kakekmu pasti bangga.'],
};
export const REDA = 'Ya sudah, jemurannya saya maafkan.';
export const kurangPadi = (n) => `Kurang ${n} padi lagi buat masak`;
export const RONDA = ['Sini, ngopi dulu.', 'Danaunya di balik gunung, ikuti jalan saja.', 'Awan kalau kenyang suka netes. Hati-hati lewat jemuran.', 'Capek? Tidur saja, padinya tetap tumbuh.'];
export const KEJADIAN = { penuh: 'Awannya kenyang', kolamSurut: 'Kolamnya surut sampai besok', habis: 'Airnya habis', angin: 'Angin kencang. Pegang talinya.', kenaSandal: 'Kena sandal, airnya tumpah', tanganPenuh: 'Tanganmu penuh. Antar dulu masakannya' };
export const pagi = ({ tumbuh, layu, matang }) => (matang ? `${matang} petak siap dipanen.` : tumbuh ? `${tumbuh} petak bertambah tinggi.` : 'Belum ada yang tumbuh.') + (layu ? ` ${layu} petak layu karena kurang air, tapi masih hidup.` : '');
