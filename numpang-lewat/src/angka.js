// Semua angka permainan ada di sini. Setelah mengubahnya, jalankan tools/timbang.mjs.
export const ANGKA = {
  lampu: 4,                 // petromak yang harus menyala, dari enam yang ada
  pompa: 68, bantu: 0.65,   // detik untuk satu petromak kalau sendirian. Orang kedua dan seterusnya menambah sekian bagian.
  cuci: 6, obati: 5, tolong: 2.4,   // detik cuci muka di sumur, mengobati teman, dan mengeluarkan teman dari alam gaib
  // Yang tersentuh waktu kesambet disembunyikan. lama: detik sampai tidak bisa pulang lagi. lepas: berapa cincin yang harus pas supaya keluar sendiri.
  gaib: { kesempatan: 1, lama: 50, lepas: 8, kebal: 4, jauh: 11 },
  panci: { sela: 1.5, jauh: 17, tanda: 6 },   // memukul panci: teman yang disembunyikan menyahut kalau jaraknya cukup dekat
  kokok: [360, 420, 480],   // ayam berkokok. Di kokok ketiga kampungnya lenyap.
  cek: { lama: 1.25, lebar: 0.16, pas: 0.05, bonus: 0.03, lumayan: 0.01, rugi: 0.06 },  // cincin di tombol waktu memompa
  kentongan: { pukulan: 44, sela: 0.13, buka: 4 },   // setelah pukulan terakhir, akarnya butuh 4 detik untuk terbuka
  orang: { r: 0.3, jalan: 1.9, lari: 4.2, kaliNgebut: 1.42, ngebut: 1.7, kaget: 1.5, kebal: 2.6, lompat: 0.85, lompatLari: 0.48, robohkan: 0.28, masuk: 0.55, napas: 5, napasLuka: 3.4, napasPulih: 8, tunggu: 0.22 },   // tunggu: ketukan yang sedikit kecepatan tetap dihitung
  jangkau: { pompa: 1.35, kentongan: 1.4, sumur: 1.75, sembunyi: 1.35, robohkan: 1.5, lompat: 0.75, obati: 1.4, tolong: 1.6 },
  dengar: { lari: 7, luka: 3.4, pompa: 4.5, cuci: 6, lompat: 8, roboh: 13, letup: 30, nyala: 12, kentongan: 60, panci: 13, ronta: 8, jepret: 8 },  // jarak kedengaran dalam meter
  // Keahlian tiap penumpang. pompa dan obat: berapa kali lebih cepat. firasat: dari jarak berapa meter arah hantunya terasa.
  tokoh: { ferdi: { pompa: 1.35 }, yanti: { obat: 1.9 }, rara: { jepret: 1, jauh: 7.5, silau: 3.4 }, karso: { firasat: 26 } },
  arwah: { laju: 6.5, sela: 6, jauh: 8, tanda: 5 },   // yang tidak bisa pulang menjadi kunang-kunang yang menuntun temannya
  hantu: {
    r: 0.34, tidur: 20, tidurPertama: 45, ronda: 3.4, selidik: 3.9, cari: 3.3, kejar: 4.3, naikTiapLampu: 0.012, naikTiapKokok: 0.05, naikKejar: 0.03,
    lihat: 9.5, lihatPelan: 6, lihatKejar: 12, sudut: 0.35, dekat: 2.4, lupa: 2.1, cariLama: 7,
    pukul: 1.3, kena: 1.55, ancangPukul: 0.26, meleset: 1.15, puas: 2.6,
    hancurkan: 1.9, silau: 2.4, periksa: 1.9, lega: 6, gelisah: 7, legaSiap: 8, pilihOrang: 2.5, bosan: 32,
    irama: [1.2, 1.1, 1, 1, 0.9],   // makin banyak petromak menyala, makin pendek istirahatnya
  },
  // Hantu yang digerakkan orang. Sisanya sama dengan angka hantu di atas dan di bawah.
  manusia: {
    tidur: 4, kunci: 20,      // baru bisa berjalan setelah 4 detik, dan baru bisa menyerang setelah 20 detik
    telinga: 1.3, selaGema: 1.5, firasat: 16, ulangFirasat: 9,   // dia mendengar lebih jauh daripada hantu komputer, tapi firasatnya hanya muncul kalau sudah lama tidak ketemu siapa-siapa
    kepergok: 8, lupa: 3, jedaKaget: 12, kaget: 2.1, puas: 3.4, serbu: 1.15, luput: 0.55, periksa: 1.1, jangkauPeriksa: 1.55,
    laju: { kunti: 0.965, pocong: 1.04, wowo: 1.02 },   // dikalikan ke kecepatan mengejar tiap hantu
    raih: { kunti: 1.5, pocong: 3.6, wowo: 2.2 }, kena: { kunti: 1.3, pocong: 1.2, wowo: 2.1 }, hancurkan: { kunti: 1.9, pocong: 2.4, wowo: 0.55 },
    ancangTerbang: 0.6, belok: 1.7, mendarat: 0.55, nyamar: 0.6, tundaPindah: 0.8, tahanArah: 0.7, bangkit: 5, gulingKosong: 0.8, guling: 1, ngamuk: 0.45,
  },
  // Yang berbeda pada tiap hantu.
  jenis: {
    kunti: { ancangTerbang: 0.95, terbang: 10.5, mendarat: 0.8, cdTerbang: 16, terbangJauh: 13, jatuh: 4.5, takutLampu: 3.1, hatiHati: 0.6 },
    // Pocong bergerak dengan lompatan yang arahnya terkunci. hop: detik di udara dan di tanah.
    pocong: { kejar: 4.55, hop: [0.3, 0.13], pukul: 2, jongkok: 0.36, kunci: 0.16, terkam: 0.3, jauhTerkam: 3.9, kena: 0.95, guling: 1.5, hancurkan: 4, cd: 11, masuk: 1, tunggu: 12, tungguKebun: 3.5, geser: 2.4, muncul: 0.45, sergap: 3.1 },
    // Genderuwo kalah cepat dari orang yang berlari, tapi menembus pagar dan bisa menyamar jadi teman.
    wowo: { kejar: 4.2, pukul: 1.8, kena: 2.1, ancangPukul: 0.33, meleset: 1.35, hancurkan: 0.55, cd: 22, salin: 1, samar: 32, buka: 2.5, ngamuk: 0.55, ancangTerjang: 0.6, terjang: 7, lamaTerjang: 1.05, cdTerjang: 11, tabrak: 1.7 },
  },
};
