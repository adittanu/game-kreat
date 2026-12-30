// Semua angka permainan. Setelah mengubahnya: node tools/tes-aturan.mjs, lalu node tools/timbang.mjs
export const HARI = 180;          // detik satu hari. Harinya tidak ada batasnya
export const JALAN = { laju: 2.9, gesit: 14, badan: 0.24 };
export const AWAN = {
  muat: 8, tinggi: 2.75,          // muat dalam satuan air; tinggi dari tanah
  tali: 1.7, melar: 1.0, kaku: 11, redam: 1.15, lembut: 0.8,   // tali: panjang sebelum kencang. lembut: tarikan pelan waktu talinya kendur
  berat: 0.9, seret: 0.3,         // awan penuh seberat 1,9 kali awan kosong, dan melambatkan yang menariknya
  raih: 2.3, dekat: 1.3, hanyut: 0.16, badan: 0.75,      // dekat: sesudah pemain kenal cangkul, di luar jarak ini tombol besarnya untuk lahan dan Giring pindah ke tombol kecil
  haus: 3.4, cium: 1.5, rem: 2.4, // awan haus tertarik ke air yang tercium dari jarak itu, dan lebih mudah diam waktu sedang hujan
  minum: 2.2, curah: 1.0, jejak: 1.12,                        // air per detik, dan jari-jari hujannya
  bocor: 6, tetes: 0.3, jejakTetes: 0.62,                     // di atas 6 airnya menetes waktu awannya bergerak
};
export const PADI = { matang: 4, siram: 1.2 };                // hari sampai kuning, dan detik hujan awan sampai satu petak basah. Berlaku juga untuk tanaman lain
export const KOLAM = { raih: 1.35, danau: 2.3, sendang: 1.7, laguna: 3.3, telaga: 2.1, jatah: 8 };     // kolam kecil surut setelah 8 air, sedangkan danau, sendang, dan laguna tidak pernah habis
export const JEMURAN = { raih: 0.85, sabar: 0.32, kering: 40, marah: 9, buang: 2, terbang: 0.75 };
export const ANGIN = { jeda: [16, 30], lama: 3.2, kuat: 1.5, mulai: 2 };
export const TIDUR = { raih: 1.75, depan: 1.0, tahan: 0.7, mulai: 30 };   // tepat di depan pintu, tidur didahulukan daripada mengikat awan. mulai: setengah menit pertama belum ditawari tidur
export const MASAK = { padi: 3, raih: 1.05, bawa: 3, tambah: 3 };   // padi untuk satu piring, paling banyak piring yang dibawa, dan paling banyak macam sayur di satu piring
export const MANCING = { raih: 0.75, mulai: 2 };              // jarak dari ujung dermaga. Mulai hari kedua pemain diberi tahu ada dermaga
export const BAKAR = { raih: 0.8 };                           // jarak dari depan panggangan di tepi danau
/* Sambal, kopi, sate, dan jagung bakar. mulai: hari pertama dicontohkan. cabai: untuk satu cobek. sambal dan kopi: tambahan yang boleh dan yang ditambahkannya ke harga, untuk sambal menambah isinya. kacang dan pedas: tambahan harga bumbu kacang dan sambal. semangat: kali kecepatan bekerja sesudah minum kopi, menurut bintangnya. */
export const SAJIAN = { mulai: 3, cabai: 2, tambah: 3, sambal: { tomat: 1, bawang: 1, limau: 1, kacang: 1 }, kopi: { madu: 5000, susu: 4000, jahe: 2000, kelapa: 2000 }, kacang: 3000, pedas: 3000, semangat: [1, 1.15, 1.25, 1.35] };
export const KASIH = { raih: 1.15, ronda: 1.75 };             // pos ronda lebih lebar, jadi jaraknya lebih jauh
/* Musim. hari: lamanya satu musim. pindah: bagian hari pertama yang dipakai untuk berganti suasana. */
export const MUSIM = {
  hari: 4, pindah: 0.35, kolam: 5, hangat: 3000, jemuran: { sabar: 0.55, kering: 18 },   // kolam: jatah airnya di musim kemarau. hangat: tambahan harga masakan di musim salju
  kembang: { banyak: 6, hias: 4, batas: 10, raih: 0.55 },                                // hias: tambahan dari tanaman yang sudah besar
  layang: { mulai: 20, paksa: 80, lama: 44, jatuh: 14, jauh: 4.4, laju: 1.7, raih: 0.8, uang: 4000, ajar: 3 },   // jatuh: detik terakhir, waktu layangannya sudah tergeletak. paksa: detik terakhir menunggu pemain melepas awannya. ajar: ditunjukkan sampai pernah dapat sebanyak ini
  hujan: { mulai: 3, lama: 21, basah: 12 }, banjir: { petak: 6, air: 0.9, sedot: 1.6 }, pelangi: { lama: 75, jauh: [5, 8], raih: 1, uang: 5000, ajar: 2 },
  bola: { awal: 0.22, jadi: 0.4, paling: 0.62, tumbuh: 0.02, hujan: 0.06, lurus: 7, kikis: 0.15, banyak: 2 }, boneka: { batas: 3, r: 0.36 },
};

/* Warung. Semua uang dalam rupiah dan kelipatan seribu. Yang membatasi penghasilan sehari adalah banyaknya pembeli, bukan banyaknya barang. */
export const WARUNG = { raih: 0.8, mulai: 2, pembeli: 3, bungaBon: 1000 };   // mulai: hari pertama pemain diberi tahu soal warung. bungaBon: tambahan waktu bonnya dilunasi
/** Harga satuan. Yang berupa daftar menurut bintangnya. bakar, goreng, dan sate ditambahkan ke harga ikan atau daging mentahnya. */
export const HARGA = { beras: 3000, mujair: 6000, nila: 8000, lele: 9000, mas: 12000, gabus: 14000, gurame: 16000, nasgor: [0, 10000, 13000, 16000], bakar: [0, 4000, 8000, 12000], goreng: [0, 5000, 9000, 13000], sate: [0, 6000, 10000, 14000], jagungBakar: [0, 7000, 10000, 13000], kopi: [0, 6000, 9000, 12000], sambal: 5000, kerupuk: 2000 };
/** Yang bisa dibenahi di warung Kakek. pembeli: tambahan pembeli tiap hari. */
export const BENAHI = [{ id: 'cat', harga: 25000 }, { id: 'bangku', harga: 45000, pembeli: 1 }, { id: 'kerupuk', harga: 70000 }, { id: 'lampu', harga: 110000, pembeli: 1 }, { id: 'papan', harga: 160000, pembeli: 1 }];
/** 12000 jadi 12.000. */
export const ribuan = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), rupiah = (n) => `Rp${ribuan(n)}`;

/* Lahan. batas: paling banyak petak di seluruh planet, supaya tetap ringan di HP. rapat: di dalam jarak ini, petak baru mengikuti barisan petak yang sudah ada. lepas: sejauh apa orangnya boleh bergeser selama satu petak baru belum selesai dicangkul. */
export const LAHAN = { batas: 64, rapat: 2.3, lepas: 1.05 };
/* Mengurus lahannya. mulai: hari pertama pemain diajak membuat lahan sendiri. gratis: berapa petak yang bibitnya dari Kakek. raih: jarak ke rak bibit dan peti kiriman. petik: jarak dari tengah petak sampai hasilnya terpetik.
   gulma dan ulat: peluang munculnya tiap pagi di satu petak, dan paling: paling banyak petak yang kena semalam. ayun: ayunan cangkul sampai satu petak gembur. kerja: detik tiap pekerjaan, untuk cangkul dan gembor satu petak penuh, untuk yang lain tiap rumput atau ulat. pelan: laju jalan sambil bekerja. usai: detik cangkulnya menganggur sampai dianggap selesai. sekitar: jarak petak yang masih dihitung satu rombongan pekerjaan. titip: hasil kebun di tas yang sudah pantas dikirim. */
export const KEBUN = { mulai: 3, gratis: 6, raih: 0.78, petik: 0.56, jedaTanam: 0.22, gulma: { kembang: 0.2, kemarau: 0.12, hujan: 0.28, salju: 0.07 }, ulat: 0.12, paling: { gulma: 3, ulat: 2 }, ayun: 4, kerja: { cangkul: 1.1, gembor: 0.45, cabut: 0.24, usir: 0.32 }, pelan: { cangkul: 0.24, gembor: 0.42, cabut: 0.3, usir: 0.3 }, usai: 0.5, sekitar: 3.2, titip: 4 };
/** Kurir pasar yang terbang menjemput isi peti: berapa detik tiap tahapnya. */
export const KURIR = { datang: 3.4, muat: 1.7, pulang: 3.2 };
/* Tanaman. musim: kapan bibitnya dijual. bibit: harga untuk satu petak. hari: umur panen pertama. lagi dan kali: yang bisa dipanen berkali-kali, jarak harinya dan berapa kali. buah: hasil satu petak, ditambah satu kalau tidak pernah telantar. jual: harga satuannya di pasar, atau beberapa harga yang bergantian tiap hari. tahan: tidak perlu disiram. masak: tambahan harga nasi goreng kalau ikut dimasak, kosong kalau tidak cocok. */
export const TANAMAN = {
  padi: { musim: '', bibit: 0, hari: 4, buah: 1, jual: 2000 },
  kangkung: { musim: 'kembang', bibit: 1000, hari: 2, lagi: 2, kali: 3, buah: 2, jual: 1000, masak: 2000 }, bawang: { musim: 'kembang', bibit: 2000, hari: 3, buah: 2, jual: 2000, masak: 3000 }, tomat: { musim: 'kembang', bibit: 3000, hari: 3, lagi: 1, kali: 4, buah: 2, jual: 1000, masak: 2000 },
  jagung: { musim: 'kemarau', bibit: 2000, hari: 3, buah: 2, jual: 2000, masak: 3000 }, cabai: { musim: 'kemarau', bibit: 4000, hari: 3, lagi: 2, kali: 2, buah: 3, jual: [1000, 2000, 1000, 3000, 1000], masak: 3000, sisa: 2 }, semangka: { musim: 'kemarau', bibit: 4000, hari: 4, buah: 2, jual: 3000 },
  singkong: { musim: 'hujan', bibit: 1000, hari: 4, buah: 3, jual: 1000, tahan: true }, kacang: { musim: 'hujan', bibit: 2000, hari: 3, buah: 2, jual: 2000, masak: 3000 }, terong: { musim: 'hujan', bibit: 3000, hari: 3, lagi: 2, kali: 4, buah: 2, jual: 1000, masak: 2000 },
  wortel: { musim: 'salju', bibit: 1000, hari: 2, buah: 2, jual: 1000, masak: 2000 }, kol: { musim: 'salju', bibit: 2000, hari: 3, buah: 1, jual: 3000, masak: 4000 }, stroberi: { musim: 'salju', bibit: 5000, hari: 3, lagi: 2, kali: 3, buah: 2, jual: 2000 },
};

/* Alat yang disimpan di tas. ayun: detik satu ayunan, kena: detik ke berapa ayunannya mengenai sasaran, raih: jarak dari badan ke pinggir sasaran, pelan: laju jalan sambil mengayun, simpan: detik alatnya menganggur sampai masuk tas sendiri, tepi: jarak dari air danau untuk mancing. mulai: hari pertama pemain diajak memakainya. */
export const ALAT = { ayun: 0.44, kena: 0.2, raih: 0.45, pelan: 0.15, simpan: 45, tepi: 0.62, mulai: { tebang: 8, pecah: 9 } };
/* Pohon dan batu yang bisa diambil. pohon: banyaknya pukulan, kayu yang didapat, dan hari sampai tumbuh lagi. batu: [paling besar, pukulan, hasil]. akik: peluang ada batu akik di dalamnya. batas dan sehari: banyaknya batu di planet, dan yang baru tiap pagi. besar: jari-jari batu baru. halang: batu sebesar ini tidak bisa dilewati. */
export const ALAM = { pohon: { pisang: { pukul: 3, kayu: 1, hari: 3 }, bambu: { pukul: 3, kayu: 2, hari: 3 }, kelapa: { pukul: 4, kayu: 2, hari: 4 }, mangga: { pukul: 5, kayu: 3, hari: 5 }, flamboyan: { pukul: 5, kayu: 3, hari: 5 }, pinus: { pukul: 4, kayu: 3, hari: 5 }, kamboja: { pukul: 4, kayu: 1, hari: 5 } }, batu: [[0.255, 2, 1], [0.335, 3, 2], [9, 4, 3]], akik: 0.14, batas: 16, sehari: 2, besar: [0.2, 0.42], halang: 0.255 };
/** Bahan di tas, di luar hasil kebun. jual: harga di pasar, kosong kalau hanya untuk membangun atau dimakan ternak. sisa: yang tidak ikut terkirim kalau pemainnya tidak mengubah isiannya. */
export const DAGING = ['dagingAyam', 'dagingKambing', 'dagingSapi'];
export const BAHAN = { kayu: {}, batu: {}, akik: { jual: 8000 }, pakan: {}, jamur: { jual: 1000, masak: 2000 }, madu: { jual: 4000 }, kopi: { jual: 1000, sisa: 1 }, limau: { jual: 1000, sisa: 1 }, jahe: { jual: 1000, sisa: 1 }, rebung: { jual: 1000, masak: 3000 }, kelapa: { jual: 1000, sisa: 1 }, kerang: { jual: 1000 }, liat: {}, teh: { jual: 1000 }, teratai: { jual: 2000 }, telur: { jual: 1000, sisa: 3 }, susu: { jual: 3000 }, dagingAyam: { jual: 8000, sisa: 99 }, dagingKambing: { jual: 9000, sisa: 99 }, dagingSapi: { jual: 11000, sisa: 99 }, sambal: {}, tembaga: { jual: 1000, sisa: 99 }, perak: { jual: 2000, sisa: 99 }, kristal: { jual: 6000, sisa: 99 } };

/* Alat yang ditingkatkan di Bengkel Ucup di bulan. Tiap isian menurut tingkatnya: 0 bawaan Kakek, 1 tembaga, 2 perak, 3 kristal.
   biaya: bahan dan uang untuk naik ke tingkat itu. ayun: ayunan cangkul sampai satu petak gembur, dan lamanya ikut berkurang. petak: petak sayur yang tersiram sekali siram, dan jauh: jaraknya dari petak yang disiram. ketuk: ketukan yang terhitung tiap palunya kena waktu membangun. senar: kali cepatnya senar joran menegang dan mengendur, dan panjang: kali panjang ikannya.
   Kapak, beliung, dan palu waktu membongkar butuh satu pukulan lebih sedikit tiap tingkat, paling sedikit satu. Di tingkat 3, kapak dan beliung juga mendapat satu hasil lebih banyak. */
export const BIJIH = ['tembaga', 'perak', 'kristal'];
export const TINGKAT = { biaya: [null, { bahan: { tembaga: 5 }, uang: 8000 }, { bahan: { perak: 6 }, uang: 25000 }, { bahan: { kristal: 4 }, uang: 60000 }], ayun: [4, 3, 2, 1], petak: [1, 2, 4, 9], jauh: 1.6, ketuk: [1, 2, 3, 4], senar: [1, 0.82, 0.66, 0.5], panjang: [1, 1.06, 1.12, 1.2] };
/* Bulan. mulai: hari pertama pemain diajak membetulkan bajajnya, dan jeda: hari antara dua ajakan. bajaj: bahan untuk membetulkannya. raih: jarak ke bajaj, bengkel, dan Nini Anteh. laju: kali kecepatan jalan di sana, karena badannya ringan. isi: batu yang ada tiap hari, menurut kawasannya. meteor: detik sesudah mendarat sampai ada yang jatuh, dan jatuh: lamanya. kabur: jarak yang membuat kucingnya turun dari batu. */
export const BULAN = { mulai: 10, jeda: 2, bajaj: { kayu: 6, batu: 4 }, raih: 0.95, laju: 1.12, isi: { tembaga: 6, perak: 4, kristal: 3, batu: 5 }, meteor: 22, jatuh: 1.5, kabur: 1.25, besar: [0.24, 0.4], ramai: 2.3 };
/* Batu di bulan. butuh: tingkat beliung yang diperlukan. pukul: banyaknya pukulan dengan beliung yang pas. dapat: isinya, dan yang besar berisi satu lebih banyak. */
export const BATU_BULAN = { tembaga: { butuh: 0, pukul: 3, dapat: 'tembaga' }, perak: { butuh: 1, pukul: 4, dapat: 'perak' }, kristal: { butuh: 2, pukul: 5, dapat: 'kristal' }, batu: { butuh: 0, pukul: 3, dapat: 'batu' }, meteor: { butuh: 0, pukul: 5, dapat: 'perak' } };
/** Yang enak dicampur ke nasi goreng, dan tambahan harganya. */
export const CAMPUR = Object.fromEntries(Object.entries({ ...TANAMAN, ...BAHAN }).filter(([, v]) => v.masak).map(([j, v]) => [j, v.masak]));

/* Alam liar. mulai: hari pertama pemain diajak jalan-jalan. sisa: ajakannya tidak muncul kalau harinya tinggal sekian detik. raih: jarak dari badan sampai hasil alamnya terpungut. dekat: jarak dari tengah tempatnya sampai dianggap ketemu. hadiah: uang tiap tempat baru, dan lengkap: tambahannya kalau semuanya sudah ketemu. tiba: jarak yang dianggap sampai di rumah, warung, atau dermaga. rendam: detik berendam sampai badannya segar, dan segar: kali kecepatan jalannya sampai harinya berganti. */
export const JELAJAH = { mulai: 2, sisa: 60, raih: 0.36, dekat: 3.6, luas: { laguna: 4.6 }, hadiah: 2000, lengkap: 20000, tiba: 1.5, rendam: 3, segar: 1.15 };
/* Hasil alam. hari: lamanya tumbuh lagi. banyak: isi satu titik, dan dua kali lipat di musimnya. tanaman: tidak tumbuh selama musim salju. Harganya di BAHAN. */
export const HASIL = { jamur: { hari: 2, banyak: 1, musim: 'hujan', tanaman: true }, madu: { hari: 3, banyak: 1, musim: 'kembang', tanaman: true }, kopi: { hari: 4, banyak: 1, musim: 'kemarau', tanaman: true }, limau: { hari: 3, banyak: 2, musim: 'kemarau', tanaman: true }, jahe: { hari: 3, banyak: 1, musim: 'hujan', tanaman: true }, rebung: { hari: 2, banyak: 1, musim: 'hujan', tanaman: true }, kelapa: { hari: 2, banyak: 1, musim: 'kemarau' }, kerang: { hari: 2, banyak: 1, musim: 'salju' }, liat: { hari: 2, banyak: 1, musim: 'hujan' }, teh: { hari: 2, banyak: 1, musim: 'kembang', tanaman: true }, teratai: { hari: 3, banyak: 1, musim: 'hujan', tanaman: true } };

/* Ternak. mulai: hari pertama pemain diajak menengok kandangnya. batas: paling banyak hewan di planet, supaya tetap ringan di HP. tetas: malam sampai telurnya menetas, dan eram: paling banyak telur yang dierami bersamaan. sarang: paling banyak telur yang menunggu dipungut.
   raih: jarak dari badan pemain ke badan hewannya. ajak: jarak hewan lapar yang memunculkan tombol Pakan, dan sebar: jarak hewan yang ikut makan dari satu taburan. petik: jarak dari sarang sampai telurnya terpungut. pakan: bekal dari Kakek, isi satu karung, dan harganya. jerami dan gulma: pakan dari satu petak padi dan satu petak rumput liar. perah: detik sampai selesai.
   hati: rasa sayang yang dibutuhkan untuk tiap hati. elus dan kenyang: tambahannya sehari. jodoh: hati yang dibutuhkan sebelum dijodohkan. jeda: malam istirahat sesudah melahirkan. mutasi: peluang anaknya tidak mirip bapak ibunya. palung: jarak palung ke kandang yang diisinya. main: sejauh apa hewan yang belum punya kandang berjalan. pintu: jarak dari depan pintu kandang, dan bangun: jarak ke bangunan yang belum jadi. */
export const TERNAK = { mulai: 4, batas: 30, tetas: 2, eram: 4, sarang: 12, raih: 0.42, ajak: 1.5, sebar: 3.6, petik: 0.62, pakan: { awal: 10, karung: 10, harga: 5000 }, jerami: 1, gulma: 1, perah: 1.5, hati: [2, 6, 12, 20, 30], elus: 2, kenyang: 1, jodoh: 2, jeda: 2, mutasi: 0.16, palung: 4.2, main: 2.4, pintu: 0.55, bangun: 0.72 };
/* Hewannya. pakan: yang dimakan sehari. remaja dan dewasa: umurnya dalam hari kenyang. harga: anaknya di pasar hewan, dan jual: yang sudah dewasa. daging: [bahan, banyaknya]. bunting: malam sampai lahir, dan kembar: peluangnya. susu: hasil perahan sehari. laju: kecepatan jalannya. jari: besar badan dewasanya. */
export const HEWAN = {
  ayam: { pakan: 1, remaja: 2, dewasa: 4, harga: 6000, jual: 10000, daging: ['dagingAyam', 1], laju: 1.0, jari: 0.17 },
  kambing: { pakan: 2, remaja: 2, dewasa: 4, harga: 25000, jual: 38000, daging: ['dagingKambing', 3], bunting: 3, kembar: 0.35, susu: 1, laju: 0.95, jari: 0.27 },
  sapi: { pakan: 3, remaja: 3, dewasa: 6, harga: 70000, jual: 95000, daging: ['dagingSapi', 6], bunting: 4, kembar: 0, susu: 2, laju: 0.7, jari: 0.38 },
};
/* Denah tiap kandang, dalam letak setempat: [kanan, depan] dari tengah halamannya. w dan d: setengah lebar dan setengah panjang pagarnya. rumah: [kiri, kanan, belakang, depan] lantai bangunannya, dan lantai: tingginya. kaki: ujung bawah tangganya, atau tempat masuknya. buka: [tengah pintu pagar, setengah lebarnya]. tidur: tempat tiap ekor waktu malam. sarang dan eram: tempat telur dipungut dan tempat induknya mengerami. minum: tempat minum atau rak daunnya, isi: yang di halaman tidak bisa dilewati, ditulis [kanan, depan, jari-jari], dan lampu: [kanan, atas, depan]. */
export const DENAH = {
  ayam: { w: 1.2, d: 1, rumah: [-1.06, 0.14, -0.86, -0.2], lantai: 0.3, kaki: [-0.46, 0.36], buka: [0.62, 0.34], tidur: [[-0.61, -0.68], [-0.32, -0.68], [-0.9, -0.68], [-0.03, -0.68], [-0.61, -0.38], [-0.32, -0.38], [-0.9, -0.38], [-0.03, -0.38]], sarang: [0.78, -0.5], eram: [0.72, 0.1], minum: [-0.9, 0.6], isi: [[-0.9, 0.6, 0.13], [0.78, -0.5, 0.17]], lampu: [0.04, 0.86, -0.12] },
  kambing: { w: 1.5, d: 1.25, rumah: [-1.32, 0.42, -1.12, -0.18], lantai: 0.3, kaki: [-0.45, 0.46], buka: [0.94, 0.38], tidur: [[-0.45, -0.72], [-1.02, -0.78], [0.12, -0.78], [-0.74, -0.42], [-0.16, -0.42]], minum: [0.98, -0.72], isi: [[0.86, -0.72, 0.15], [1.1, -0.72, 0.15]], lampu: [0.3, 1.02, -0.1] },
  sapi: { w: 1.9, d: 1.55, rumah: [-1.62, 1.02, -1.38, -0.3], lantai: 0.06, kaki: [-0.3, 0], buka: [1.28, 0.44], tidur: [[-0.62, -0.72], [0.02, -0.72], [-1.24, -0.72], [0.64, -0.72]], minum: [-0.8, 0.98], isi: [[-1.16, 0.98, 0.17], [-0.8, 0.98, 0.17], [-0.44, 0.98, 0.17]], lampu: [0.86, 1.34, -0.12] },
};
/** Corak tiap hewan. sering: seberapa sering muncul, kali: kelipatan harganya, susu: tambahan hasil perahan. */
export const CORAK = {
  ayam: { kampung: { sering: 5, kali: 1 }, putih: { sering: 3, kali: 1.2 }, blorok: { sering: 2, kali: 1.6 }, cemani: { sering: 0.6, kali: 3 } },
  kambing: { kacang: { sering: 5, kali: 1 }, marica: { sering: 3, kali: 1.2 }, etawa: { sering: 1.5, kali: 1.6, susu: 1 }, gembrong: { sering: 0.6, kali: 2.4 } },
  sapi: { bali: { sering: 5, kali: 1 }, madura: { sering: 3, kali: 1.15 }, ongole: { sering: 2, kali: 1.4 }, perah: { sering: 0.8, kali: 1.8, susu: 1 } },
};

/* Menghias planet. mulai: hari pertama pemain diberi tahu. batas: paling banyak barang yang terpasang, supaya tetap ringan di HP. puji: berapa macam barang yang menambah hati tiap tetangga. */
export const HIAS = { mulai: 4, batas: 150, puji: 6, lihat: 3.4, gudang: { sepatu: 3, melati: 2, pisang: 1, obor: 1, batu: 8 } };
/* Barang hiasan, urut seperti di lacinya. luas: jari-jari tempat yang dipakainya. r: jari-jari yang tidak bisa dilewati, kosong kalau bisa diinjak. jejak dan halang: sama, untuk barang yang bentuknya bukan bulat, ditulis [x, z, jari-jari].
   tumbuh: hari sampai besar. jeda: jarak antarpotong, untuk barang yang dipasang dengan menggeser jari. datar: boleh menutupi jalan dan depan pintu. nyala: [tinggi, warna, terang, besar pendarnya, kanan, depan] waktu malam, dan dua yang terakhir boleh kosong. bahan: kayu dan batu yang bisa dipakai sebagai ganti uangnya. ternak: jenis hewan yang tinggal di situ, tempat: berapa ekor yang muat, dan pukul: ketukan palu sampai kandangnya jadi. isi: yang tidak bisa dilewati, tapi baru ada sesudah kandangnya jadi. */
/** Lingkaran-lingkaran yang menutupi seluruh halaman kandang, dan yang menutupi bangunannya saja. */
const petak = ({ w, d }, x, z) => Array.from({ length: x * z }, (_, i) => [w * ((2 * (i % x) + 1) / x - 1), d * ((2 * Math.floor(i / x) + 1) / z - 1), Math.hypot(w / x, d / z)]), deret = ({ rumah: [x0, x1, z0, z1] }, n) => Array.from({ length: n }, (_, i) => { const r = (z1 - z0) / 2; return [x0 + r + (i / (n - 1)) * (x1 - x0 - 2 * r), (z0 + z1) / 2, r + 0.04]; });
export const BARANG = {
  kandangAyam: { kel: 'kandang', harga: 30000, bahan: { kayu: 10, batu: 2 }, jejak: petak(DENAH.ayam, 2, 2), halang: deret(DENAH.ayam, 3), isi: DENAH.ayam.isi, ternak: 'ayam', tempat: 8, pukul: 8, nyala: [0.78, '#ffb14a', 7, 1.7, 0.04, -0.1] },
  kandangKambing: { kel: 'kandang', harga: 55000, bahan: { kayu: 18, batu: 4 }, jejak: petak(DENAH.kambing, 3, 3), halang: deret(DENAH.kambing, 3), isi: DENAH.kambing.isi, ternak: 'kambing', tempat: 5, pukul: 11, nyala: [0.94, '#ffb14a', 7, 1.8, 0.3, -0.08] },
  kandangSapi: { kel: 'kandang', harga: 90000, bahan: { kayu: 28, batu: 10 }, jejak: petak(DENAH.sapi, 3, 3), halang: deret(DENAH.sapi, 4), isi: DENAH.sapi.isi, ternak: 'sapi', tempat: 4, pukul: 14, nyala: [1.24, '#ffb14a', 8, 2, 0.86, -0.1] },
  melati: { kel: 'tanaman', harga: 2000, luas: 0.27, tumbuh: 2 }, sepatu: { kel: 'tanaman', harga: 3000, luas: 0.27, tumbuh: 2 }, bugenvil: { kel: 'tanaman', harga: 6000, luas: 0.32, r: 0.16, tumbuh: 3 }, pisang: { kel: 'tanaman', harga: 8000, luas: 0.36, r: 0.15, tumbuh: 3 },
  bambu: { kel: 'tanaman', harga: 10000, luas: 0.42, r: 0.34, tumbuh: 3 }, kelapa: { kel: 'tanaman', harga: 14000, luas: 0.4, r: 0.16, tumbuh: 4 }, mangga: { kel: 'tanaman', harga: 18000, luas: 0.55, r: 0.2, tumbuh: 5 },
  gentong: { kel: 'hiasan', harga: 5000, bahan: { liat: 3 }, luas: 0.24, r: 0.2 }, obor: { kel: 'hiasan', harga: 8000, bahan: { kayu: 3, batu: 1 }, luas: 0.18, r: 0.07, nyala: [0.98, '#ffa040', 9, 2.0] }, umbul: { kel: 'hiasan', harga: 9000, bahan: { kayu: 4 }, luas: 0.2, r: 0.07 }, bangku: { kel: 'hiasan', harga: 12000, bahan: { kayu: 6 }, jejak: [[-0.26, 0, 0.24], [0.26, 0, 0.24]], halang: [[-0.28, 0, 0.17], [0.28, 0, 0.17]] },
  kincir: { kel: 'hiasan', harga: 18000, bahan: { kayu: 8 }, luas: 0.34, r: 0.12 }, sangkar: { kel: 'hiasan', harga: 22000, bahan: { kayu: 9 }, luas: 0.24, r: 0.07 }, ayunan: { kel: 'hiasan', harga: 30000, bahan: { kayu: 12 }, jejak: [[-0.55, 0, 0.26], [0, 0, 0.3], [0.55, 0, 0.26]], halang: [[-0.6, 0, 0.16], [0, 0, 0.2], [0.6, 0, 0.16]] }, becak: { kel: 'hiasan', harga: 45000, jejak: [[0, -0.34, 0.34], [0, 0.32, 0.42]], halang: [[0, -0.34, 0.24], [0, 0.32, 0.36]] },
  palung: { kel: 'kandang', harga: 15000, bahan: { kayu: 6 }, jejak: [[-0.2, 0, 0.2], [0.2, 0, 0.2]], halang: [[-0.2, 0, 0.14], [0.2, 0, 0.14]] },
  saung: { kel: 'hiasan', harga: 60000, bahan: { kayu: 24, batu: 6 }, luas: 0.98, r: 0.78, nyala: [1.02, '#ffb14a', 8, 2.0] }, gapura: { kel: 'hiasan', harga: 80000, bahan: { batu: 24, kayu: 8 }, jejak: [[-0.95, 0, 0.3], [0.95, 0, 0.3]], halang: [[-0.95, 0, 0.2], [0.95, 0, 0.2]], nyala: [1.62, '#ffb14a', 8, 2.2] },
  jemuranKecil: { kel: 'hiasan', hadiah: true, jejak: [[-0.3, 0, 0.2], [0.3, 0, 0.2]], halang: [[-0.36, 0, 0.09], [0.36, 0, 0.09]] }, teropong: { kel: 'hiasan', hadiah: true, luas: 0.24, r: 0.16 }, perahu: { kel: 'hiasan', hadiah: true, jejak: [[-0.42, 0, 0.26], [0, 0, 0.28], [0.42, 0, 0.26]], halang: [[-0.4, 0, 0.18], [0, 0, 0.24], [0.4, 0, 0.18]] }, kentongan: { kel: 'hiasan', hadiah: true, luas: 0.24, r: 0.12, nyala: [0.86, '#ffb14a', 7, 1.7] },
  gongTembaga: { kel: 'hiasan', bahan: { tembaga: 5, kayu: 4 }, jejak: [[-0.24, 0, 0.2], [0.24, 0, 0.2]], halang: [[-0.3, 0, 0.12], [0.3, 0, 0.12]] }, kucingPerak: { kel: 'hiasan', bahan: { perak: 4, batu: 2 }, luas: 0.26, r: 0.19 }, lampuKristal: { kel: 'hiasan', bahan: { kristal: 2, kayu: 2 }, luas: 0.2, r: 0.1, nyala: [0.8, '#8fe6ff', 9, 2.2] },
  batu: { kel: 'jalan', harga: 1000, bahan: { batu: 1 }, luas: 0.17, jeda: 0.44, datar: true }, pagar: { kel: 'jalan', harga: 1000, bahan: { kayu: 1 }, jeda: 0.5, jejak: [[-0.14, 0, 0.1], [0.14, 0, 0.1]], halang: [[-0.16, 0, 0.11], [0.16, 0, 0.11]] }, tehtehan: { kel: 'jalan', harga: 2000, jeda: 0.42, luas: 0.19, r: 0.17, tumbuh: 2 },
};

/* Ganti baju. raih: jarak dari depan cermin. mulai: hari pertama pemain diajak ke lemari. puji: berapa macam pakaian yang menambah hati tiap tetangga. lihat: jarak tetangga mulai berkomentar. */
export const BAJU = { raih: 0.72, mulai: 5, puji: 5, lihat: 2.4 };
export const KULIT = ['#f3cda0', '#ecb884', '#d9955c', '#b06c3c', '#7d4a2c'], WARNA_RAMBUT = ['#33211e', '#5a3524', '#96603a', '#d9b066', '#b9b3b0', '#a8402c', '#3f63b8'];
/* Isi lemari, urut seperti di lacinya. di: tempat memakainya, satu tempat hanya bisa satu. warna: pilihan warnanya, tiap pilihan [utama, kedua, aksen]. Yang tanpa harga dan tanpa hadiah sudah ada di lemari sejak awal.
   hadiah: didapat karena perbuatan. hati: [tetangga ke berapa, berapa hati], ikan: berapa jenis yang pernah didapat, sandal: pernah mengail sandal, masak: resep yang pernah tiga bintang, musim: [yang didapat dari musim, berapa kali], bulan: berapa kali ke bulan. */
export const PAKAIAN = {
  pendek: { di: 'rambut' }, belah: { di: 'rambut' }, ikal: { di: 'rambut' }, kuncir: { di: 'rambut' }, gerai: { di: 'rambut' }, kepang: { di: 'rambut' }, sanggul: { di: 'rambut' }, gundul: { di: 'rambut' },

  caping: { di: 'kepala', warna: [['#f2cf76', '#dfb558', '#b98a3a'], ['#a9cf7a', '#8dbb60', '#5f8a3c'], ['#f3a9b8', '#e78fa2', '#b8566e']] },
  peci: { di: 'kepala', warna: [['#2b2936', '#3d3b4c', '#d9b356'], ['#1f5c46', '#2f7a5f', '#f0d9a0'], ['#7a2434', '#983347', '#f0d9a0']] },
  kerudung: { di: 'kepala', warna: [['#57b8a8'], ['#ef7f9a'], ['#f0b23e'], ['#8f7fd0'], ['#f3ead2'], ['#3f4f86']] },
  bunga: { di: 'kepala', harga: 2000, warna: [['#e2452f', '#ffd23e'], ['#ffd23e', '#e2452f'], ['#fff6e4', '#ffc62e'], ['#ff8ab0', '#ffd23e']] },
  panci: { di: 'kepala', harga: 4000, warna: [['#c3c9d3', '#9aa3b2', '#3a4050'], ['#4d9a6a', '#dfeee0', '#2c5a3e'], ['#d9573f', '#f3e0c8', '#3a4050']] },
  bandana: { di: 'kepala', harga: 5000, warna: [['#e2452f', '#ffffff'], ['#2f7fd0', '#ffffff'], ['#ffc62e', '#e2452f']] },
  udeng: { di: 'kepala', harga: 12000, warna: [['#fff6e4', '#ffc62e'], ['#b5303a', '#ffc62e'], ['#33313f', '#fff6e4']] },
  helm: { di: 'kepala', harga: 15000, warna: [['#ff8a2e', '#fff6e4', '#2a2f45'], ['#2f9bd8', '#fff6e4', '#2a2f45'], ['#7a5fc0', '#ffd23e', '#2a2f45']] },
  blangkon: { di: 'kepala', harga: 18000, warna: [['#6b4026', '#e0b878', '#3a2116'], ['#2f3f6e', '#d9c08a', '#1c2644'], ['#7a2f3a', '#f0d9a0', '#4a1a22']] },
  pancing: { di: 'kepala', hadiah: { ikan: 4 }, warna: [['#c9b27a', '#a9925c', '#e2452f'], ['#6f9a6a', '#567d52', '#ffc62e'], ['#5f8fb8', '#4a759a', '#ff8a2e']] },
  koki: { di: 'kepala', hadiah: { masak: 'nasgor' }, warna: [['#ffffff', '#f0ece0'], ['#ffd9e2', '#f3bccb']] },
  daun: { di: 'kepala', hadiah: { musim: ['kembang', 8] }, warna: [['#4fae4a', '#7cc64e', '#ff8ab0'], ['#e0a02c', '#d8743c', '#fff6e4']] },
  kupluk: { di: 'kepala', hadiah: { musim: ['boneka', 1] }, warna: [['#d9443a', '#fff6e4', '#ffc62e'], ['#2f7fd0', '#fff6e4', '#8fd0ff'], ['#3f8a5a', '#fff6e4', '#ff8ab0']] },

  toples: { di: 'kepala', hadiah: { bulan: 1 }, warna: [['#cfeefb', '#e2452f', '#fff6e4'], ['#cfeefb', '#2f7fd0', '#fff6e4'], ['#cfeefb', '#ffc62e', '#e2452f']] },

  garis: { di: 'atas', warna: [['#f4efe0', '#e2452f'], ['#f4efe0', '#2f7fd0'], ['#ffd76a', '#2c6e5c'], ['#8fd0ff', '#ffffff']] },
  batik: { di: 'atas', warna: [['#6b4026', '#d9a55c', '#f3e0b8'], ['#2f4f8c', '#8fb4e0', '#f6efd8'], ['#2c6e5c', '#8ac0a0', '#f6e0a8'], ['#8c2f3f', '#e08f7a', '#f6e0a8']] },
  singlet: { di: 'atas', harga: 3000, warna: [['#ffffff', '#e4e8ef'], ['#5fc6c0', '#48aaa4'], ['#ff8a5a', '#e87444']] },
  ponco: { di: 'atas', harga: 7000, warna: [['#ffd23e', '#f0b92a'], ['#48a9ee', '#3590d4'], ['#ff8fb0', '#e8759a']] },
  pantai: { di: 'atas', harga: 9000, warna: [['#f2603e', '#ffd76a', '#ffffff'], ['#2a9d9a', '#ffd76a', '#ffffff'], ['#5a4fb0', '#ff8ab0', '#ffe9a8']] },
  jersey: { di: 'atas', harga: 10000, warna: [['#e2452f', '#ffffff'], ['#2c8a4e', '#ffd23e'], ['#2f5fc0', '#8fd0ff'], ['#2b2936', '#ff8a2e']] },
  koko: { di: 'atas', harga: 12000, warna: [['#ffffff', '#c9d6e4', '#7fa8c8'], ['#bfe0ee', '#8fc0d8', '#3f7fa0'], ['#bfe0b4', '#8fc088', '#3f8050']] },
  lurik: { di: 'atas', harga: 14000, warna: [['#6b4a34', '#c9a06a', '#2f2420'], ['#3b4f7a', '#a9bcd8', '#222b44'], ['#4a6b4a', '#c0d0a0', '#28382a']] },
  daster: { di: 'atas', hadiah: { hati: [0, 2] }, warna: [['#ff9fb4', '#ffffff', '#e2452f'], ['#8fc8f0', '#ffffff', '#ffc62e'], ['#c8a8e8', '#ffffff', '#ff8ab0']] },
  kebaya: { di: 'atas', hadiah: { hati: [2, 3] }, warna: [['#f06a8a', '#ffd9e2', '#ffc62e'], ['#37a79c', '#cdeee6', '#ffc62e'], ['#fff1d6', '#f0c868', '#d9573f'], ['#8f5fb8', '#e8d5f3', '#ffc62e']] },

  kolor: { di: 'bawah', warna: [['#37506e', '#2b4058'], ['#b98a52', '#9f7542'], ['#c23a2c', '#a32e22'], ['#3f7a4e', '#32633f']] },
  sarung: { di: 'bawah', warna: [['#2c6e5c', '#1f5246', '#f0d9a0'], ['#8c2f3f', '#6e2230', '#f0d9a0'], ['#3b4f9c', '#2c3c7a', '#ffffff'], ['#6f4a94', '#563775', '#ffd76a']] },
  rok: { di: 'bawah', warna: [['#e2574a', '#c94438'], ['#ffc62e', '#e6ac18'], ['#37a79c', '#2a8d84'], ['#4a5fae', '#3b4d92']] },
  celana: { di: 'bawah', harga: 8000, warna: [['#3a3a4a', '#2c2c3a'], ['#4a6fa5', '#3a5a8a'], ['#a5825a', '#8a6a46'], ['#f3ead2', '#dccfae']] },
  olahraga: { di: 'bawah', harga: 9000, warna: [['#2b2f4a', '#ffffff'], ['#c23a2c', '#ffd23e'], ['#2c8a4e', '#ffffff']] },
  jarik: { di: 'bawah', harga: 11000, warna: [['#7a4a2a', '#d9a55c', '#f3e0b8'], ['#2f3f6e', '#8fa4d0', '#f3e0b8'], ['#7a2f4a', '#e0a08f', '#f6e0a8']] },

  jepit: { di: 'kaki', warna: [['#2f9bd8', '#ffffff'], ['#e2452f', '#ffffff'], ['#3fae5a', '#ffd23e'], ['#ffc62e', '#e2452f']] },
  bakiak: { di: 'kaki', harga: 4000, warna: [['#c98a52', '#a86c38', '#e2452f'], ['#c98a52', '#a86c38', '#2c8a4e'], ['#7a4a2c', '#5f3820', '#ffc62e']] },
  bot: { di: 'kaki', harga: 9000, warna: [['#3f7a4e', '#2f5f3c'], ['#ffc62e', '#e0a818'], ['#e2574a', '#c04034'], ['#33313f', '#24222e']] },
  kets: { di: 'kaki', harga: 13000, warna: [['#ffffff', '#e2452f'], ['#e2452f', '#ffffff'], ['#2b2936', '#ffffff'], ['#5fc6c0', '#ffffff']] },
  selen: { di: 'kaki', hadiah: { sandal: 1 }, warna: [['#2f7fd0', '#e2452f', '#ffffff'], ['#ffc62e', '#8f5fb8', '#ffffff'], ['#3fae5a', '#ff8ab0', '#ffffff']] },

  selempang: { di: 'badan', warna: [['#1f6b5c', '#f0d9a0'], ['#8c2f3f', '#f0d9a0'], ['#3b4f9c', '#ffd76a']] },
  kumis: { di: 'muka', harga: 3000, warna: [['#2a1a1c'], ['#8a5a36'], ['#d9d4cc']] },
  kacamata: { di: 'muka', harga: 6000, warna: [['#23222e', '#5a6a8a'], ['#e2452f', '#ffb0a0'], ['#ffc62e', '#fff0b8']] },
  syal: { di: 'badan', harga: 8000, warna: [['#e2452f', '#fff6e4'], ['#3b6fc0', '#ffd76a'], ['#8f5fb8', '#ffd9e2'], ['#2c8a6e', '#fff6e4']] },
  payung: { di: 'bawa', hadiah: { musim: ['pelangi', 2] }, warna: [['#5fae48', '#86cc5a', '#c9b27a'], ['#3f9a6a', '#6cc08a', '#b98a52'], ['#e0b040', '#f0cc68', '#a86c38']] },
  tas: { di: 'bawa', harga: 10000, warna: [['#d9b356', '#b98a3a', '#e2452f'], ['#8fb86a', '#6f9a4e', '#ffc62e'], ['#c97a5a', '#a85f42', '#fff6e4']] },
  layangan: { di: 'bawa', hadiah: { musim: ['layang', 3] }, warna: [['#e2452f', '#ffffff', '#ffc62e'], ['#2f7fd0', '#ffd23e', '#ffffff'], ['#8f5fb8', '#ff8ab0', '#ffd23e']] },
  ronda: { di: 'badan', hadiah: { hati: [3, 2] }, warna: [['#7a2f3a', '#5f2430', '#e8c98a'], ['#2f5f7a', '#244a60', '#e8dcc0'], ['#4a6b3f', '#395430', '#f0d9a0']] },
  celemek: { di: 'badan', hadiah: { masak: 'ikanBakar' }, warna: [['#fff1d6', '#e2574a'], ['#8fd0c0', '#fff6e4'], ['#ffd76a', '#c25a2c']] },
  ayam: { di: 'bawa', hadiah: { hati: [1, 3] }, warna: [['#fff1d6', '#e2574a'], ['#c9713a', '#3b4f9c'], ['#3a3644', '#ffc62e']] },
};

/* Isi rumah. mulai: hari pertama pemain diajak masuk. kotak: besar satu kotak lantai, dan dinding dibagi setengahnya. tinggi: tinggi dinding dalam bagian itu. batas: paling banyak barang di dalam. puji: berapa macam barang yang menambah hati tiap tetangga. debu: banyaknya gumpalan debu waktu pertama masuk. */
export const RUMAH = { mulai: 6, kotak: 0.5, tinggi: 9, batas: 70, puji: 6, debu: 24 };
/** Besar rumahnya dalam kotak: lebar dan dalam. Yang pertama besar aslinya, selanjutnya dibeli berurutan. */
export const LUAS = [{ l: 8, d: 7 }, { l: 10, d: 8, harga: 60000 }, { l: 12, d: 9, harga: 140000 }];
/** Nilai yang dibutuhkan untuk naik ke tiap tingkat betah. */
export const BETAH = [0, 14, 30, 52, 80];
/* Perabot, urut seperti di lacinya. kel: perabot berdiri di lantai, kecil boleh di lantai atau di atas meja, dinding digantung, dan alas digelar. u: lebar dan dalam dalam kotak, atau lebar dan tinggi dalam setengah kotak untuk yang digantung. meja: tinggi permukaannya kalau barang kecil boleh ditaruh di atasnya.
   guna: yang terjadi kalau diketuk. nyala: bisa dinyalakan. duduk: letak duduknya dari tengah barang, [x, tinggi, z]. cahaya: [tinggi, warna, terang] waktu menyala. betah: nilainya untuk rumah.
   hadiah: tidak dijual. hati: [tetangga ke berapa, berapa hati], ikan: berapa jenis yang pernah didapat, betah: tingkat betah yang harus dicapai, kucing: berapa kali menemukan kucing Nini Anteh di bulan. Yang tanpa harga dan tanpa hadiah peninggalan Kakek. */
export const PERABOT = {
  dipan: { kel: 'perabot', u: [2, 3], guna: 'tidur', kasur: 0.36, betah: 2 }, meja: { kel: 'perabot', u: [2, 2], meja: 0.42, betah: 1 }, kursi: { kel: 'perabot', u: [1, 1], guna: 'duduk', duduk: [[0, 0.3, 0.02]], betah: 1 },
  kursiRotan: { kel: 'perabot', harga: 9000, u: [1, 1], guna: 'duduk', duduk: [[0, 0.27, 0.02]], betah: 2 }, lincak: { kel: 'perabot', harga: 14000, u: [3, 1], guna: 'duduk', duduk: [[-0.36, 0.3, 0.04], [0.36, 0.3, 0.04]], betah: 2 }, bufet: { kel: 'perabot', harga: 24000, u: [3, 1], meja: 0.6, betah: 3 }, mejaMakan: { kel: 'perabot', harga: 28000, u: [3, 2], meja: 0.5, betah: 3 },
  rak: { kel: 'perabot', harga: 18000, u: [2, 1], betah: 3 }, lemariKaca: { kel: 'perabot', harga: 34000, u: [2, 1], betah: 4 }, kipas: { kel: 'perabot', harga: 16000, u: [1, 1], guna: 'nyala', betah: 2 }, guci: { kel: 'perabot', harga: 12000, u: [1, 1], betah: 2 }, sepeda: { kel: 'perabot', harga: 40000, u: [3, 1], guna: 'bunyi', betah: 4 },
  mesinJahit: { kel: 'perabot', harga: 32000, u: [2, 1], guna: 'bunyi', betah: 3 }, akuarium: { kel: 'perabot', harga: 45000, u: [2, 1], guna: 'nyala', cahaya: [0.75, '#7fd8ff', 3], betah: 4 }, gong: { kel: 'perabot', harga: 36000, u: [2, 1], guna: 'bunyi', betah: 4 }, ranjang: { kel: 'perabot', harga: 65000, u: [3, 4], guna: 'tidur', kasur: 0.44, betah: 5 }, goyang: { kel: 'perabot', hadiah: { betah: 4 }, u: [1, 2], guna: 'duduk', duduk: [[0, 0.33, 0]], betah: 5 },

  lampuMinyak: { kel: 'kecil', u: [1, 1], guna: 'nyala', cahaya: [0.3, '#ffb35a', 5], betah: 1 }, radio: { kel: 'kecil', u: [1, 1], guna: 'nyala', betah: 2 }, kaleng: { kel: 'kecil', u: [1, 1], guna: 'bunyi', betah: 1 },
  vas: { kel: 'kecil', harga: 3000, u: [1, 1], betah: 1 }, teko: { kel: 'kecil', harga: 4000, u: [1, 1], betah: 1 }, kaktus: { kel: 'kecil', harga: 4000, u: [1, 1], betah: 1 }, celengan: { kel: 'kecil', harga: 5000, u: [1, 1], guna: 'bunyi', betah: 1 }, monstera: { kel: 'kecil', harga: 7000, u: [1, 1], betah: 2 }, congklak: { kel: 'kecil', harga: 8000, u: [1, 1], guna: 'bunyi', betah: 2 },
  mesinTik: { kel: 'kecil', harga: 12000, u: [1, 1], guna: 'bunyi', betah: 2 }, telepon: { kel: 'kecil', harga: 15000, u: [1, 1], guna: 'bunyi', betah: 2 }, tv: { kel: 'kecil', harga: 38000, u: [1, 1], guna: 'nyala', cahaya: [0.35, '#9fc4ff', 4], betah: 4 }, nastar: { kel: 'kecil', hadiah: { hati: [0, 3] }, u: [1, 1], guna: 'bunyi', betah: 2 }, catur: { kel: 'kecil', hadiah: { hati: [3, 3] }, u: [1, 1], guna: 'bunyi', betah: 3 }, piala: { kel: 'kecil', hadiah: { ikan: 5 }, u: [1, 1], betah: 4 },

  foto: { kel: 'dinding', u: [2, 3], betah: 2 }, pigura: { kel: 'dinding', harga: 4000, u: [2, 3], betah: 1 }, kalender: { kel: 'dinding', harga: 3000, u: [2, 3], betah: 1 }, umbul: { kel: 'dinding', harga: 5000, u: [6, 2], betah: 1 }, layangan: { kel: 'dinding', harga: 6000, u: [3, 3], betah: 1 }, piring: { kel: 'dinding', harga: 7000, u: [4, 2], betah: 1 }, lukisan: { kel: 'dinding', harga: 8000, u: [4, 3], betah: 2 },
  lampuDinding: { kel: 'dinding', harga: 9000, u: [1, 2], guna: 'nyala', cahaya: [0.12, '#ffb35a', 5], betah: 2 }, cermin: { kel: 'dinding', harga: 10000, u: [2, 3], betah: 2 }, topeng: { kel: 'dinding', harga: 11000, u: [2, 2], betah: 2 }, rekor: { kel: 'dinding', harga: 12000, u: [4, 2], betah: 2 }, gunungan: { kel: 'dinding', harga: 14000, u: [2, 4], betah: 3 }, jam: { kel: 'dinding', harga: 18000, u: [2, 4], guna: 'bunyi', betah: 3 }, bordir: { kel: 'dinding', hadiah: { hati: [1, 2] }, u: [3, 2], betah: 3 }, sirih: { kel: 'dinding', hadiah: { hati: [2, 2] }, u: [2, 3], betah: 3 }, tenun: { kel: 'dinding', hadiah: { kucing: 3 }, u: [3, 4], betah: 4 },

  tikar: { kel: 'alas', u: [4, 3], betah: 1 }, keset: { kel: 'alas', harga: 3000, u: [2, 1], betah: 1 }, perca: { kel: 'alas', harga: 9000, u: [3, 3], betah: 2 }, permadani: { kel: 'alas', harga: 15000, u: [4, 3], betah: 2 }, batik: { kel: 'alas', harga: 20000, u: [5, 3], betah: 3 }, macan: { kel: 'alas', harga: 30000, u: [4, 3], guna: 'bunyi', betah: 4 },
};
/** Dinding dan lantai. Yang tanpa harga sudah terpasang sejak Kakek tinggal di situ. */
export const GAYA = {
  gedek: { di: 'dinding', betah: 0 }, kapur: { di: 'dinding', harga: 15000, betah: 2 }, papan: { di: 'dinding', harga: 20000, betah: 3 }, bata: { di: 'dinding', harga: 24000, betah: 3 }, kawung: { di: 'dinding', harga: 32000, betah: 4 },
  plester: { di: 'lantai', betah: 0 }, bambu: { di: 'lantai', harga: 14000, betah: 2 }, ubin: { di: 'lantai', harga: 20000, betah: 3 }, jati: { di: 'lantai', harga: 26000, betah: 3 }, tegel: { di: 'lantai', harga: 36000, betah: 4 },
};
/** Foto: mulai hari ke berapa diajak memotret sekali, hati yang dibutuhkan supaya tetangga mau diajak, upah titipan acak dari Kakek, banyaknya rumpun padi yang harus kelihatan, dan sekecil apa bendanya boleh terlihat dibanding tinggi foto. album, surat, dan stiker: paling banyak berapa yang disimpan. */
export const FOTO = { mulai: 7, hati: 1, upah: 10000, padi: 4, kecil: 0.05, album: 40, surat: 48, stiker: 12 };

/* Tetangga, urut seperti TETANGGA di peta.js: Bu Tuti, Bu Nining, Bu Ratmi, Pak Ujang. mulai: hari pertama ada ulang tahun, titipan, dan ajakan menyapa. laju dan lari: kecepatan jalannya. bagian: detik mulainya siang, sore, dan malam, dan susul: detik antara keberangkatan dua tetangga. raih: jarak yang membuat mereka berhenti dan menengok, dan tunggu: paling lama berhenti sebelum meneruskan jalan.
   nilai: hati dari hadiah yang kurang disukai, biasa, disukai, dan yang paling disukai. ultah: [musim, hari ke berapa] ulang tahun, dan pesta: tambahan hatinya kalau hari itu diberi sesuatu. angpau: balasan ulang tahun sesudah kenang-kenangannya pernah diberikan. */
export const WARGA = { mulai: { ultah: 5, titip: 4, sapa: 10 }, laju: 1.5, lari: 2.7, bagian: [38, 78, 114], susul: 2.6, raih: 1.45, tunggu: 6, badan: 0.26, meja: 0.34, nilai: [0, 1, 2, 3], ultah: [['kemarau', 2], ['kembang', 4], ['salju', 2], ['hujan', 3]], pesta: 5, angpau: 10000 };
/* Selera tiap tetangga. cinta: yang paling disukai, dan ketiganya dicatat di lembarnya. suka dan kurang: sesuai namanya. masakan: piring kesukaannya, yang menambah satu hati waktu dikasih. Selebihnya biasa saja. */
export const SELERA = [
  { cinta: ['terong', 'madu', 'kelapa'], suka: ['tomat', 'kangkung', 'kacang', 'telur', 'wortel', 'dagingAyam', 'kol'], kurang: ['jamur', 'lele'], masakan: 'sate' },
  { cinta: ['stroberi', 'teh', 'teratai'], suka: ['jagung', 'semangka', 'limau', 'susu', 'tomat', 'mujair'], kurang: ['kerang', 'gabus'], masakan: 'jagungBakar' },
  { cinta: ['cabai', 'kerang', 'gurame'], suka: ['sambal', 'limau', 'jahe', 'bawang', 'nila', 'mas', 'rebung'], kurang: ['madu', 'semangka'], masakan: 'ikanBakar' },
  { cinta: ['singkong', 'akik', 'jahe'], suka: ['kacang', 'jagung', 'telur', 'gabus', 'lele', 'kelapa', 'kopi', 'dagingKambing'], kurang: ['susu', 'wortel'], masakan: 'kopi' },
];
/* Jadwal tetangga. Empat isian untuk hari pertama sampai keempat tiap musim, masing-masing [pagi, siang, sore]. Malamnya selalu di rumah. Tempatnya di SINGGAH pada peta.js. */
export const JADWAL = [
  [['rumah', 'warung', 'ronda'], ['rumah', 'kebun', 'rumah'], ['rumah', 'warung', 'nining'], ['rumah', 'danau', 'ronda']],
  [['rumah', 'padang', 'ronda'], ['rumah', 'ronda', 'tuti'], ['rumah', 'teh', 'rumah'], ['rumah', 'warung', 'ratmi']],
  [['danau', 'rumah', 'danau'], ['rumah', 'warung', 'danau'], ['danau', 'telaga', 'rumah'], ['rumah', 'danau', 'rumah']],
  [['rumah', 'warung', 'rumah'], ['rumah', 'kebun', 'danau'], ['rumah', 'warung', 'danau'], ['rumah', 'danau', 'rumah']],
];
/* Titipan. aktif: paling banyak yang berjalan bersamaan. jeda: hari antara dua tawaran, dan batas: hari sebelum yang dititipkan dicari sendiri. kali dan tambah: upahnya dari harga pasar. antar: upah mengantar bungkusan. hati: tambahan hati waktu selesai. */
export const TITIPAN = { aktif: 2, jeda: 1, batas: 6, kali: 1.6, tambah: 3000, antar: 6000, hati: 2 };
