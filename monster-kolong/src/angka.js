// Semua angka permainan. Jarak dalam meter, sudut dalam derajat, waktu dalam detik.
export const LANGKAH = 1 / 60;
// HP dianggap dipegang setinggi ini dari lantai. Letaknya selalu di titik nol, karena browser tidak tahu kalau pemainnya berjalan.
export const TINGGI_HP = 1.3;

// Sandalung: ikuti dengan lingkaran sampai dia capek.
export const SANDAL = {
  cincin: 10.5, // besar lingkaran
  lama: 6, // lama di dalam lingkaran sampai capek
  surut: 22, // lama di luar lingkaran sampai tenaganya penuh lagi
  maaf: 0.45, // keluar sebentar tidak dihitung
  laju: [13, 29], // derajat sedetik, dari awal sampai paling ngebut
  batas: 62, // sejauh ini dari depan pemain, supaya bisa dimainkan sambil duduk
  jarak: [1.55, 2.25],
  belok: [1.1, 2.4],
  lompat: 0.55,
};

// Korekor: HP harus diam. Kecepatan putar HP dalam derajat sedetik.
export const KOREK = {
  kenalan: 1.1, // baru ketemu, gerakan HP belum dihitung selama ini
  lihat: 15, // sejauh ini dari tengah layar masih dianggap dilihat
  tenang: 5.5, // di bawah ini dianggap diam. Tangan yang memegang santai sekitar 1 sampai 3
  kasar: 20, // sekali lewat ini langsung kaget
  sabar: 0.75, // lama boleh bergerak pelan sebelum dia kaget
  jauh: 3, dekat: 1.35, mundur: 0.9,
  laju: 0.36, // meter sedetik waktu mendekat
  dor: 2.15, // di jarak ini dia menggertak sekali
  endus: 2.4, // lama dia mengendus kamera
  longgar: 1.25, // tiap kali kaget, batas diamnya dilonggarkan sekian kali
};

// Kaoskuki: cari tempat gelap, lalu tarik.
export const KAUS = {
  gelap: 0.55, terang: 0.18, // batas masuk dan keluar dibuat berjauhan, karena kamera HP mengatur terangnya sendiri
  tahan: 0.8, // lama kamera harus melihat gelap
  intip: 1.7, // lama matanya mengintip sebelum ujung kausnya keluar
  silau: 1.5, // lama terang sebelum dia sembunyi lagi
  tarikan: 5.2, // banyaknya sapuan penuh sampai lepas
  melorot: 0.055, // bagian yang tertarik balik tiap detik
  petunjuk: 16, // setelah selama ini belum ketemu gelap, tawarkan menutup lensa
};

// Benda asli tempat monster bersembunyi. Namanya dari pengenal benda.
export const BENDA = {
  suka: { sandal: ['chair', 'couch', 'bench', 'bed', 'backpack', 'handbag', 'suitcase', 'dining table'], korek: ['cup', 'bottle', 'wine glass', 'bowl', 'remote', 'vase', 'potted plant', 'clock', 'laptop', 'tv'], kaus: [] },
  berkolong: ['bed', 'couch', 'chair', 'dining table', 'bench'],
  yakin: 0.38, // nilai terendah dari pengenal benda. Boleh agak rendah, karena harus terlihat beberapa kali di tempat yang sama
  yakinLain: 0.55, // untuk mengomentari benda lain harus lebih yakin
  cocok: 3, // berapa kali berturut-turut harus terlihat di tempat yang sama
  geser: 16, // derajat, selisih letak yang masih dianggap benda yang sama
  lupa: 1.4, // detik tanpa terlihat sampai hitungannya diulang
  gemerisik: 0.8, ngintip: 1.7, celetuk: 4.5,
  lewati: 9, // setelah selama ini, tombol "Tidak ada" muncul
};

// Menjebak dengan kaleng. Urutan geraknya diulang sampai pemain berhasil. "dalam" satu-satunya waktu yang tepat.
export const KALENG = {
  rengginang: 3,
  tahan: 1.7, // lama tutupnya harus ditahan
  kosong: 0.9, // lama tutupnya terkunci setelah terlalu cepat
  tambah: 0.18, // tiap gagal, dia lebih lama di dalam
  urutan: {
    sandal: [['lirik', 0.9], ['dekat', 0.5], ['bibir', 0.4], ['dalam', 1], ['keluar', 0.4]],
    korek: [['lirik', 1.1], ['dekat', 0.7], ['bibir', 0.7], ['mundur', 0.45], ['dekat', 0.45], ['bibir', 0.35], ['dalam', 1.05], ['keluar', 0.4]],
    kaus: [['lirik', 0.8], ['dekat', 0.9], ['bibir', 0.25], ['mundur', 0.35], ['bibir', 0.3], ['dalam', 1.15], ['keluar', 0.5]],
  },
};
