// Semua kalimat yang dibaca pemain.
export const ORANG = {
  ferdi: { nama: 'Ferdi', kerja: 'Sopir travel', bisa: 'Memompa petromak lebih cepat dari yang lain.' }, yanti: { nama: 'Yanti', kerja: 'Bidan desa', bisa: 'Mengobati kesambet hampir dua kali lebih cepat.' },
  rara: { nama: 'Rara', kerja: 'Kreator uji nyali', bisa: 'Lampu kilat HP-nya bisa menyilaukan hantu, sekali saja.' }, karso: { nama: 'Mbah Karso', panggil: 'Mbah', kerja: 'Tukang pijat', bisa: 'Bisa merasakan arah hantunya dari jauh.' },
};
export const HANTU = {
  acak: { nama: 'Acak', isi: 'Kamu baru tahu setelah mendengar tandanya.' }, kunti: { nama: 'Kuntilanak', isi: 'Terbang melewati pagar. Jatuh kalau melintasi petromak yang menyala.' },
  pocong: { nama: 'Pocong', isi: 'Menyamar jadi pohon pisang. Kalau ada pagar, dia harus memutar.' }, wowo: { nama: 'Genderuwo', isi: 'Menyamar jadi temanmu, tapi tidak membawa senter. Pagar ditabraknya.' },
};
export const KATA = {
  awal: 'Cari petromak. Ikuti titik api di pinggir layar.', bangun: 'Ada yang bangun.', kepergok: 'Dia melihatmu. Lari!', letup: 'Petromaknya meletup. Dia mendengar.', sembunyi: 'Kalau dia mendekat, tahan napas.', selamat: 'Dia pergi.', reda: 'Dia kehilangan jejakmu.', kena: 'Kamu kesambet. Cuci muka di sumur, atau cari teman.', segar: 'Badanmu enteng lagi.', batuk: 'Kamu terbatuk.', siap: 'Semua menyala. Pukul kentongan di gapura.', retak: 'Akarnya mulai lepas. Dia datang!', buka: 'Gapuranya terbuka. Lari!', kembali: 'Kamu keluar. Cepat pergi.',
  jatuh: 'Kena cahaya petromak. Dia jatuh!', tertimpa: 'Dia tertimpa bambu.', silau: 'Dia kesilauan. Lari!', guling: 'Dia terguling. Lari!', tabrak: 'Dia menabrak dinding!', muncul: 'Itu bukan pohon pisang!', ngamuk: 'Itu bukan temanmu!', terbongkar: 'Samarannya terbongkar.', luputKilat: 'Kilatnya tidak kena.',
  // Kalimat waktu pertama kali mendengar tanda hantunya. Yang panjang hanya beberapa kali, setelah itu cukup namanya.
  kenal: { kunti: ['Itu kuntilanak. Makin pelan tawanya, makin dekat dia.', 'Itu kuntilanak.'], pocong: ['Itu pocong. Curigai pohon pisang yang tadi tidak ada.', 'Itu pocong.'], wowo: ['Bau singkong bakar. Itu genderuwo. Curigai teman yang tidak membawa senter.', 'Itu genderuwo.'] },
  arwah: 'Kamu jadi kunang-kunang. Tuntun temanmu dari sini.', gaib: 'Ketuk waktu jarumnya masuk garis kuning.', diobati: (n) => `Diam dulu. ${n} sedang mengobatimu.`, isyarat: (hantu, teman) => (hantu ? 'Temanmu sekarang tahu letak hantunya.' : teman ? 'Temanmu melihat tandamu.' : 'Tidak ada apa-apa di sini.'), kunang: 'Kunang-kunang menunjukkan letaknya.',
  teman: { digondol: (n) => `${n} disembunyikan. Cari sambil memukul panci.`, sahut: (n) => `${n} menyahut. Ikuti tandanya.`, kembali: (n) => `${n} sudah keluar.`, gugur: (n) => `${n} tidak bisa pulang.`, lolos: (n) => `${n} sudah keluar kampung.`, segar: (n) => `${n} menyembuhkanmu.`, menolong: (n) => `${n} mengeluarkanmu. Cepat pergi.` },
  // Petunjuk yang muncul waktu dibutuhkan, hanya di beberapa permainan pertama.
  bambu: 'Dia di belakangmu? Robohkan bambunya.', lompat: 'Lompati pagarnya. Dia harus memutar.', lompatWowo: 'Pagar tidak menahannya, tapi larinya pelan.', keluar: 'Geser jempol kiri untuk keluar.', pelan: 'Jangkriknya diam, berarti dia dekat. Jalan pelan saja.', kilat: 'Tekan "Jepret" waktu dia dekat.', berdua: 'Berdua lebih cepat menyala.',
  nyala: (sisa) => (sisa === 0 ? '' : sisa === 1 ? 'Tinggal satu petromak lagi.' : `Menyala. Tinggal ${sisa} lagi.`), kokok: ['Ayam berkokok. Tinggal dua menit.', 'Kokok kedua. Tinggal satu menit.', ''],
  cek: 'Ketuk waktu jarumnya masuk garis kuning.', kentongan: 'Ketuk terus!',
  // Yang dibaca waktu pemain menjadi hantunya.
  hantu: {
    awal: 'Empat orang masuk kampungmu. Jangan sampai mereka pulang.', bangun: 'Ikuti titik api. Mereka pasti ke petromak.', terbuka: 'Tangkap mereka!', riak: 'Riak itu asal bunyi. Datangi.', firasat: 'Firasatmu bilang ada orang di arah sana.', napas: 'Ada yang sembunyi di dekat sini.', periksa: 'Mungkin ada orang di dalam. Periksa.', panci: 'Temannya akan mencari sambil memukul panci. Dengarkan.',
    kenaDulu: (n) => `${n} kesambet. Tangkap sekali lagi.`, kena: (n) => `${n} kesambet.`, digondol: (n) => `${n} kamu sembunyikan`, gugur: (n) => `${n} tidak bisa pulang`, ketemu: (n) => `Itu ${n}!`, lolos: (n) => `${n} berhasil pulang.`, ditolong: (n) => `${n} ditemukan temannya.`, lepas: (n) => `${n} melepaskan diri.`,
    nyala: (sisa) => (sisa === 0 ? '' : sisa === 1 ? 'Satu petromak menyala. Kurang satu lagi.' : `Satu petromak menyala. Kurang ${sisa} lagi.`), siap: 'Semua petromak menyala. Jaga kentongan di gapura.', tok: 'Kentongannya dipukul! Cegah mereka.', retak: 'Akar gapuranya mulai lepas!', buka: 'Gapuranya terbuka. Tangkap yang masih di dalam.', kokok: ['Ayam berkokok. Kamu makin cepat.', 'Kokok kedua. Sebentar lagi fajar.', ''],
    menyamar: (n) => `Kamu jadi ${n}. Dekati mereka.`, samar: 'Tekan "Terkam" waktu mereka sudah dekat.', pisang: 'Tunggu mereka lewat, atau dorong jempol untuk pindah ke kebun lain.', jurus: { terbang: 'Tekan "Terbang" untuk melewati dinding. Jauhi petromak yang menyala.', nyamar: 'Tekan "Nyamar" waktu tidak ada yang melihat.', terjang: 'Tekan "Terjang" untuk menabrak ke depan. Awas dinding.' },
    diri: { jatuh: 'Kena cahaya petromak. Kamu jatuh.', silau: 'Kamu kesilauan.', tertimpa: 'Kamu tertimpa bambu.', tabrak: 'Kamu menabrak dinding.', terbongkar: 'Samaranmu terbongkar.' },
  },
};
export const TOMBOL = { pompa: 'Pompa', kentongan: 'Pukul', cuci: 'Cuci muka', masuk: 'Sembunyi', robohkan: 'Robohkan', lompat: 'Lompat', panci: 'Pukul panci', isyarat: 'Beri tanda', obati: 'Obati', tolong: 'Tolong' };
export const TOMBOL_HANTU = {
  pukul: 'Tangkap', terkam: 'Terkam', sergap: 'Terkam', periksa: 'Periksa', hancurkan: 'Hancurkan', terbang: 'Terbang', turun: 'Turun', nyamar: 'Nyamar', bangkit: 'Bangkit', terjang: 'Terjang', lepas: 'Lepas',
  // Yang tertulis di tombol besar waktu hantunya sedang tidak bisa apa-apa.
  sibuk: { tidur: 'Bangun', puas: 'Dapat', meleset: 'Meleset', silau: 'Silau', jatuh: 'Jatuh', guling: 'Terguling', mendarat: 'Mendarat', hancurkan: 'Merobek', periksa: 'Memeriksa', pukul: 'Tangkap', jongkok: 'Terkam', muncul: 'Terkam', terkam: 'Terkam', ngamuk: 'Terkam', ancang: 'Terbang', terbang: 'Terbang', masuk: 'Nyamar', salin: 'Nyamar', ancangTerjang: 'Terjang', terjang: 'Terjang' },
};
/* Waktu memilih hantu untuk dimainkan. */
export const PERAN = {
  kunti: { sebut: 'Kuntilanak', kerja: 'Cocok untuk pertama kali', bisa: 'Terbang melewati dinding dan pagar. Kamu jatuh kalau melintasi petromak yang menyala.' }, pocong: { sebut: 'Pocong', kerja: 'Cocok untuk menjebak', bisa: 'Menyamar jadi pohon pisang, lalu menerkam dari jauh. Pagar menghalangimu.' }, wowo: { sebut: 'Genderuwo', kerja: 'Cocok untuk menipu', bisa: 'Menyamar jadi teman mereka, dan menghancurkan pagar. Terjangannya bisa menabrak dinding.' },
};
/* Keadaan teman di pinggir layar, dan nasib tiap orang di layar hasil. */
export const KEADAAN = { pulang: 'pulang', gugur: 'tertinggal', gaib: 'hilang', kejar: 'dikejar', luka: 'kesambet' }, NASIB = { main: 'masih di dalam', lolos: 'pulang', arwah: 'tertinggal', lenyap: 'tertinggal' };
export const AKHIR = {
  lolos: 'Kamu lolos', gugur: 'Kamu tertinggal', lenyap: 'Kampungnya lenyap', tunggu: 'Temanmu masih di dalam…',
  hantu: { menang: 'Kamu menang', seri: 'Hasilnya seri', kalah: 'Mereka lolos', isi: (n) => (n === 0 ? 'Tidak ada yang pulang malam ini.' : n === 1 ? 'Cuma satu orang yang pulang.' : n === 2 ? 'Dua orang pulang, dua lagi tinggal bersamamu.' : n === 3 ? 'Tiga orang pulang. Satu tinggal bersamamu.' : 'Semuanya pulang.') },
  regu: (n, semua, hantu) => (n === semua ? 'Semua pulang. Kalian menang.' : n >= 3 ? `${n} dari ${semua} orang pulang. Kalian menang.` : n === 2 ? 'Dua orang pulang. Hasilnya seri.' : n === 1 ? `Cuma satu yang pulang. ${hantu} menang.` : `Tidak ada yang pulang. ${hantu} menang.`),
};
export const CARA = [
  ['Tujuan', 'Berempat, nyalakan 4 petromak, pukul kentongan di gapura, lalu keluar sebelum ayam berkokok tiga kali. Kalau tiga orang pulang, kalian menang.'], ['Gerak', 'Geser jempol kiri. Dorong sedikit untuk jalan pelan tanpa suara, dorong penuh untuk lari.'], ['Dengarkan', 'Jangkrik mendadak diam berarti hantunya dekat.'],
  ['Kuntilanak', 'Tandanya kelopak melati dan tawa. Makin pelan tawanya, makin dekat dia. Dia bisa terbang, tapi jatuh kalau melintasi petromak yang menyala.'], ['Pocong', 'Tandanya bunyi lompatan. Dia menyamar jadi pohon pisang dan berpindah lewat kebun pisang. Pagar menghalanginya.'], ['Genderuwo', 'Tandanya bau singkong bakar. Dia menyamar jadi temanmu, tapi tidak membawa senter. Dia menabrak pagar, tapi larinya paling pelan.'],
  ['Kabur', 'Lompati pagar dan jendela, atau robohkan bambu waktu dia di belakangmu.'], ['Sembunyi', 'Masuk sebelum dia melihatmu. Tahan tombolnya untuk menahan napas.'], ['Kalau tersentuh', 'Sentuhan pertama bikin kesambet. Cuci muka di sumur, atau minta diobati teman. Sentuhan berikutnya membuatmu disembunyikan.'], ['Kalau disembunyikan', 'Tunggu teman datang, atau ketuk cincinnya sampai kamu keluar sendiri. Kalau waktunya habis, atau kamu disembunyikan dua kali, kamu tidak bisa pulang.'],
  ['Mencari teman', 'Pukul panci sambil berkeliling. Kalau cukup dekat, temanmu menyahut. Hantunya ikut mendengar.'], ['Kalau tertinggal', 'Kamu jadi kunang-kunang. Terbang ke dekat hantunya, lalu beri tanda supaya temanmu tahu letaknya.'],
];
export const CARA_HANTU = [
  ['Tujuan', 'Empat orang mencoba keluar dari kampungmu. Kalau paling banyak satu yang pulang, kamu menang. Kalau dua, hasilnya seri.'], ['Mencari', 'Mereka menyalakan petromak, jadi ikuti titik api. Riak di tanah menunjukkan asal bunyi, dan tapak kaki yang menyala berarti ada yang baru berlari lewat.'], ['Menangkap', 'Dekati, lalu tekan tombol besar. Tangkapan pertama membuat mereka kesambet. Tangkapan kedua menyembunyikan mereka di tempat acak.'],
  ['Setelah disembunyikan', 'Temannya mencari sambil memukul panci, dan bunyinya sampai ke kamu. Yang tertangkap lagi sesudah itu tidak bisa pulang.'], ['Memeriksa', 'Lemari, gentong, dan semak bisa berisi orang. Napas mereka terdengar kalau tidak ditahan.'], ['Kuntilanak', 'Tekan "Terbang" untuk melewati dinding dan pagar, lalu arahkan dengan jempol. Tekan lagi untuk turun. Petromak yang menyala menjatuhkanmu.'],
  ['Pocong', 'Tekan "Nyamar" untuk jadi pohon pisang. Dari situ kamu bisa menerkam, atau mendorong jempol untuk pindah ke kebun lain.'], ['Genderuwo', 'Tekan "Nyamar" waktu tidak ada yang melihat, lalu dekati mereka. Waktu mengejar, tekan "Terjang". Pagar hancur kalau kamu dorong.'], ['Yang harus dihindari', 'Tumpukan bambu yang dirobohkan, lampu kilat Rara, dan dinding waktu menerjang. Semuanya membuatmu berhenti sebentar.'],
];
