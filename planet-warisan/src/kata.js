// Semua kalimat di dalam game.
export const PETUNJUK = {
  petik: 'Padi kuning tinggal dilewati, nanti terpetik sendiri.', tanam: 'Tahan Tanam sambil berjalan di petak kosong.', awan: 'Dekati awannya, lalu ketuk Giring.', siram: 'Tarik awannya ke atas sawah, lalu tahan Hujan.',
  kolam: 'Awannya haus. Bawa ke kolam, dia minum sendiri.', danau: 'Kolamnya sudah surut. Masih ada danau di balik gunung.', lepas: 'Semua padi sudah beres. Ketuk Lepas.', tidur: 'Semua beres. Pulang, lalu tahan Tidur di depan rumah.', tunggu: 'Semua beres. Sebentar lagi hujannya reda, tunggu pelanginya.', santai: 'Semua beres. Jalan-jalan dulu, atau hias planetnya.',
  masak: 'Padinya cukup buat nasi goreng. Ke dapur di samping rumah.', kasih: 'Mumpung hangat. Antar ke tetangga, lalu ketuk Kasih.',
  bakar: 'Ikannya enak dibakar. Panggangannya di tepi danau, dekat dermaga.',
  warung: 'Pembeli sudah menunggu di warung Kakek.',
  hias: 'Kakek menyimpan bibit dan hiasan di gudang. Ketuk Hias untuk memasangnya.',
  baju: 'Lemari Kakek ada di depan rumah. Coba ganti baju.',
  rumah: 'Rumah Kakek belum pernah dibuka. Ke depan pintunya, lalu ketuk Masuk.',
  foto: 'Kakek minta satu foto planetnya. Ketuk Foto.',
  mancing: 'Sawahnya beres. Coba mancing di dermaga, di danau balik gunung.',
  banjir: 'Sawahnya kebanjiran. Dekati awannya, lalu ketuk Giring.', sedot: 'Lewatkan awannya di atas petak yang tergenang.', buang: 'Awannya kenyang. Tahan Hujan di luar sawah.',
  layang: 'Ada layangan putus. Kejar sebelum hilang.', pelangi: 'Ada pelangi! Ikuti panahnya ke ujungnya.', bola: 'Dorong bola saljunya sambil berjalan, biar membesar.', temukan: 'Dorong bola yang satu sampai kena bola satunya.',
};
/** Dipakai kalau setelan "Tombol cukup diketuk" menyala. */
export const PETUNJUK_KETUK = { tanam: 'Ketuk Tanam, lalu berjalan di petak kosong.', siram: 'Tarik awannya ke atas sawah, lalu ketuk Hujan.', buang: 'Awannya kenyang. Ketuk Hujan di luar sawah.', tidur: 'Semua beres. Pulang, lalu ketuk Tidur di depan rumah.' };
export const TOMBOL = { giring: 'Giring', hujan: 'Hujan', kosong: 'Kosong', tanam: 'Tanam', tidur: 'Tidur', masak: 'Masak', kasih: 'Kasih', kembang: 'Kasih', mancing: 'Mancing', bakar: 'Bakar', warung: 'Warung', ngobrol: 'Ngobrol', baju: 'Baju', masuk: 'Masuk', stop: 'Stop' };
export const IBU = {
  awas: ['Awas, jemuran saya jangan kehujanan!', 'Eh, awannya jangan ke sini. Lagi jemur.', 'Mau hujan di mana itu? Jangan di sini, ya.'],
  basah: ['Aduh, jemuran saya!', 'Baru juga kering!', 'Sandal mana, sandal!'],
};
/** Ucapan waktu dikasih masakan, dari yang satu bintang sampai tiga. Yang berawalan IKAN khusus ikan bakar. */
export const DIKASIH = {
  IBU: ['Wah, repot-repot. Dimakan, ya.', 'Enak ini! Anak-anak pasti rebutan.', 'Aduh, rasanya persis buatan kakekmu!'],
  RONDA: ['Lumayan, buat ganjal perut.', 'Mantap! Ronda jadi semangat.', 'Ini baru nasi goreng! Kakekmu pasti bangga.'],
  IKAN_IBU: ['Ikannya matang. Bumbunya boleh ditambah, ya.', 'Wangi sekali! Nasi, mana nasi.', 'Kulitnya mengilap begini! Resepnya apa?'],
  IKAN_RONDA: ['Lumayan, tinggal cari sambalnya.', 'Wah, dari jauh sudah kecium wanginya.', 'Ini baru ikan bakar! Tulangnya saja saya sayang.'],
};
export const REDA = 'Ya sudah, jemurannya saya maafkan.';
export const kurangPadi = (n) => `Kurang ${n} padi lagi buat masak`;
export const RONDA = ['Sini, ngopi dulu.', 'Danaunya di balik gunung, ikuti jalan saja.', 'Awan kalau kenyang suka netes. Hati-hati lewat jemuran.', 'Capek? Tidur saja, padinya tetap tumbuh.'];
export const KEJADIAN = { penuh: 'Awannya kenyang', kolamSurut: 'Kolamnya surut sampai besok', habis: 'Airnya habis', angin: 'Angin kencang. Pegang talinya.', kenaSandal: 'Kena sandal, airnya tumpah', kurangIkan: 'Belum ada ikan. Mancing dulu di dermaga.', tanganPenuh: 'Tanganmu penuh. Antar dulu masakannya' };
export const GAGAL_MUAT = 'Pintunya macet. Periksa sinyalmu, lalu coba lagi.';
/** Tulisan soal simpanan, di layar judul dan jeda. */
export const SIMPAN = {
  jeda: 'Planetnya ikut berhenti. Boleh ditutup, besok bisa dilanjutkan.', percobaan: 'Ini planet percobaan, jadi tidak disimpan. Planetmu sendiri aman.', direbut: 'Planetnya sedang dibuka di tab lain. Kalau dilanjutkan di sini, yang di sana berhenti.',
  jedaGagal: 'Planetnya belum bisa disimpan di HP ini, jadi jangan ditutup dulu. Coba kosongkan sedikit penyimpanannya, atau keluar dari mode penyamaran.', gagal: 'Planetnya belum bisa disimpan. Jangan ditutup dulu.',
  cadangan: 'Simpanan terakhir tidak terbaca, jadi planetnya kembali ke tadi pagi.', rusak: 'Simpanan lama tidak terbaca, jadi planetnya mulai dari awal.', lebihBaru: 'Planetmu disimpan oleh versi game yang lebih baru. Muat ulang dulu halamannya.',
};
/** Lembar warung: uang, yang bisa dijual, dan yang bisa dibenahi. */
export const WARUNG = {
  judul: 'Warung Kakek', uang: 'Uangmu', buka: 'Buka warung', tutup: 'Kembali', benahi: 'Benahi warungnya', beres: 'Semuanya sudah dibenahi. Warungnya ramai lagi.',
  kosong: 'Belum ada yang bisa dijual. Bawa padi, ikan, atau masakan ke sini.', habis: 'Pembeli hari ini sudah pulang semua. Besok mereka datang lagi.', menunggu: (n) => `${n} pembeli sudah menunggu.`,
  lunas: (nama, jumlah) => `${nama} melunasi bonnya, ${jumlah}.`, kurang: (jumlah) => `Kurang ${jumlah}`, dapat: (jumlah) => `Dapat ${jumlah}`, cukup: (nama) => `Uangmu cukup buat ${nama}`,
  isi: { cat: ['Cat baru', 'Dindingnya cerah lagi'], bangku: ['Bangku panjang', 'Pembeli bertambah satu'], kerupuk: ['Kaleng kerupuk', 'Bisa ikut dijual'], lampu: ['Lampu warna-warni', 'Pembeli bertambah satu'], papan: ['Papan nama', 'Pembeli bertambah satu'] },
  jadi: { cat: 'Warungnya cerah lagi', bangku: 'Pembeli bisa duduk sekarang', kerupuk: 'Kerupuknya siap dijual', lampu: 'Warungnya terang sampai malam', papan: 'Warung Kakek punya nama lagi' }, buat: { cat: 'mengecat warung', bangku: 'beli bangku', kerupuk: 'beli kaleng kerupuk', lampu: 'pasang lampu', papan: 'pasang papan nama' },
};
export const KARTU_POS = 'Ada kartu pos dari Kakek';
/** Kabar tiap pagi. beku: musim salju, padinya tidak tumbuh. terendam: petak yang menunggu karena kebanjiran. */
export const pagi = ({ tumbuh, layu, matang, terendam, beku }) => (beku ? (matang ? `${matang} petak masih bisa dipanen. ` : '') + 'Padi yang lain tidur sampai saljunya lewat.' : (matang ? `${matang} petak siap dipanen.` : tumbuh ? `${tumbuh} petak bertambah tinggi.` : 'Belum ada yang tumbuh.') + (layu ? ` ${layu} petak layu karena kurang air, tapi masih hidup.` : '') + (terendam ? ` ${terendam} petak menunggu karena kebanjiran.` : ''));
