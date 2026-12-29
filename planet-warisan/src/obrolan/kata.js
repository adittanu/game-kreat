// Isi obrolan tetangga. Menambah cerita cukup menambah satu isian di CERITA, lalu jalankan node tools/tes-obrolan.mjs.
// siapa: urutan di TETANGGA pada peta.js. syarat: lihat cukup() di aturan.js. awal: [simpul, syarat], dipakai yang pertama cocok, dan yang terakhir tanpa syarat.
// simpul: { kata, ke } lanjut, { kata, pilih: [{ kata, ke, akibat }] } bertanya, dan { kata } selesai. akibat: { suka, tas, ingat, awan }.
export const NAMA = ['Bu Tuti', 'Bu Nining', 'Bu Ratmi', 'Pak Ujang'];
export const PANGGIL = ['Sini sebentar, Nak!', 'Eh, mampir dulu!', 'Duduk sini sebentar.', 'Ngopi dulu, sini.'];
export const TOMBOL = { lanjut: 'Lanjut', selesai: 'Permisi dulu, ya' };
export const hadiah = { barang: (n, nama, siapa) => `${n} ${nama.toLowerCase()} dari ${siapa}`, awan: 'Awanmu sudah diisi penuh' };
export const CERITA = [
  /* Bu Tuti: paling dekat sawah, dan jemurannya paling sering kehujanan. */
  { id: 'tuti-kenalan', siapa: 0, awal: [['a']], simpul: {
    a: { kata: 'Oh, kamu cucunya. Pantas jalannya sama, sambil melamun.', pilih: [{ kata: 'Kakek suka melamun?', ke: 'b' }, { kata: 'Salam kenal, Bu', ke: 'c', akibat: { suka: 1 } }] },
    b: { kata: 'Suka. Pernah menyiram jemuran saya, dikiranya sawah.', ke: 'c', akibat: { suka: 1 } }, c: { kata: 'Saya Tuti. Kalau butuh apa-apa, teriak saja. Planet segini pasti kedengaran.' } } },
  { id: 'tuti-panci', siapa: 0, syarat: { setelah: 'tuti-kenalan', hati: 1 }, awal: [['a']], simpul: {
    a: { kata: 'Kakekmu dulu pinjam panci saya. Sampai sekarang belum kembali.', pilih: [{ kata: 'Nanti saya cari, Bu', ke: 'b', akibat: { suka: 1, ingat: { panci: 'janji' } } }, { kata: 'Mungkin sudah karatan', ke: 'c', akibat: { suka: 1, ingat: { panci: 'karatan' } } }] },
    b: { kata: 'Nah, begitu. Tidak usah buru-buru, baru sebelas tahun.' }, c: { kata: 'Karatan tidak apa-apa. Yang saya kangeni pancinya, bukan kilapnya.' } } },
  { id: 'tuti-panci-ketemu', siapa: 0, syarat: { setelah: 'tuti-panci', hati: 2 }, awal: [['janji', { ingat: { panci: 'janji' } }], ['karatan']], simpul: {
    janji: { kata: 'Soal panci yang mau kamu cari itu, sudah tidak usah.', ke: 'a' }, karatan: { kata: 'Soal panci yang katamu karatan itu, ternyata masih kinclong.', ke: 'a' },
    a: { kata: 'Pancinya ada di dapur saya. Dari dulu.', pilih: [{ kata: 'Sebelas tahun, Bu?', ke: 'b' }, { kata: 'Yang penting ketemu', ke: 'b', akibat: { suka: 1 } }] }, b: { kata: 'Jangan bilang siapa-siapa. Ini padi, anggap saja uang tutup mulut.', akibat: { suka: 1, tas: { padi: 3 } } } } },
  { id: 'tuti-sandal', siapa: 0, syarat: { setelah: 'tuti-kenalan', tas: { sandal: 1 } }, awal: [['a']], simpul: {
    a: { kata: 'Itu sandal jepit yang di tasmu! Biru, sebelah kanan. Punya saya!', pilih: [{ kata: 'Ini, saya kembalikan', ke: 'b', akibat: { suka: 3, tas: { sandal: -1 } } }, { kata: 'Kok bisa ada di danau?', ke: 'c' }] },
    c: { kata: 'Dilempar ke awan, jatuhnya di danau. Namanya juga usaha.', pilih: [{ kata: 'Ini, saya kembalikan', ke: 'b', akibat: { suka: 3, tas: { sandal: -1 } } }, { kata: 'Saya simpan dulu, ya', ke: 'd' }] },
    b: { kata: 'Akhirnya sepasang lagi. Sekarang saya siap melempar.' }, d: { kata: 'Silakan. Nanti kalau awanmu lewat, saya pakai yang kiri.' } } },
  { id: 'tuti-basah', siapa: 0, syarat: { setelah: 'tuti-kenalan', pernah: 'basah' }, awal: [['a']], simpul: {
    a: { kata: 'Soal jemuran saya yang kehujanan waktu itu...', pilih: [{ kata: 'Maaf, Bu', ke: 'b', akibat: { suka: 1 } }, { kata: 'Itu salah awannya, Bu', ke: 'c' }] }, b: { kata: 'Ya sudah. Lain kali tarik awannya lewat belakang, jangan di atas daster saya.' }, c: { kata: 'Awannya tidak punya telinga, jadi yang saya marahi kamu.' } } },
  { id: 'tuti-sate', siapa: 0, bekal: true, syarat: { setelah: 'tuti-kenalan', hari: 5 }, awal: [['a']], simpul: {
    a: { kata: 'Tukang sate keliling tidak pernah lewat sini. Sekali keliling, planetnya habis.', pilih: [{ kata: 'Saya bisa bakar sendiri, Bu', ke: 'b', akibat: { suka: 1 } }, { kata: 'Ibu lagi ingin sate, ya?', ke: 'c' }] },
    c: { kata: 'Ingin sejak sebelas tahun yang lalu.', ke: 'b', akibat: { suka: 1 } }, b: { kata: 'Ini daging sama kacang tanahnya. Bakar di tepi danau, asapnya jangan ke jemuran saya.', akibat: { tas: { dagingAyam: 2, kacang: 2 } } } } },

  /* Bu Nining: di bukit, melihat semuanya, dan tidak bisa menyimpan rahasia. */
  { id: 'nining-kenalan', siapa: 1, awal: [['a']], simpul: {
    a: { kata: 'Dari bukit ini semuanya kelihatan. Kamu tadi hampir menabrak pohon, ya?', pilih: [{ kata: 'Tidak, kok', ke: 'b' }, { kata: 'Ibu lihat, ya?', ke: 'c', akibat: { suka: 1 } }] },
    b: { kata: 'Oh, berarti pohonnya yang maju.', ke: 'd', akibat: { suka: 1 } }, c: { kata: 'Lihat. Sudah saya ceritakan ke semua orang juga.', ke: 'd' }, d: { kata: 'Saya Nining. Kalau mau tahu kabar siapa pun, ke sini saja.' } } },
  { id: 'nining-jagung', siapa: 1, bekal: true, syarat: { setelah: 'nining-kenalan', hari: 4 }, awal: [['a']], simpul: {
    a: { kata: 'Dari sini kelihatan panggangan kakekmu di tepi danau. Menganggur terus.', pilih: [{ kata: 'Bisa buat apa saja, Bu?', ke: 'b', akibat: { suka: 1 } }, { kata: 'Ibu mengintip terus, ya', ke: 'c' }] },
    c: { kata: 'Bukan mengintip. Bukitnya yang ketinggian.', ke: 'b', akibat: { suka: 1 } }, b: { kata: 'Bakar jagung, dong. Ini jagungnya. Putar terus, jangan ditinggal melamun.', akibat: { tas: { jagung: 2 } } } } },
  { id: 'nining-angin', siapa: 1, syarat: { setelah: 'nining-kenalan', hari: 3 }, awal: [['a']], simpul: {
    a: { kata: 'Di sini suka ada angin kencang tiba-tiba. Awanmu sudah pernah kabur?', pilih: [{ kata: 'Harus bagaimana, Bu?', ke: 'b', akibat: { suka: 1 } }, { kata: 'Awan saya penurut', ke: 'c' }] }, b: { kata: 'Pegang talinya, jangan dilepas. Anginnya cuma sebentar.' }, c: { kata: 'Kakekmu juga bilang begitu. Awannya baru ketemu seminggu kemudian.' } } },
  { id: 'nining-awan', siapa: 1, syarat: { setelah: 'nining-angin', hati: 2 }, awal: [['a']], simpul: {
    a: { kata: 'Awanmu tadi lewat sini, kelihatannya haus. Jadi saya siram.', pilih: [{ kata: 'Awannya disiram?', ke: 'b' }, { kata: 'Terima kasih, Bu', ke: 'b', akibat: { suka: 1 } }] }, b: { kata: 'Pakai gayung. Sekarang dia kenyang, tinggal kamu tarik ke sawah.', akibat: { suka: 1, awan: true } } } },

  /* Bu Ratmi: di pantai, bicaranya pelan dan jarang bercanda. Kelihatannya. */
  { id: 'ratmi-kenalan', siapa: 2, awal: [['a']], simpul: {
    a: { kata: 'Ombaknya kecil, ya. Planetnya juga kecil, jadi jangan protes.', pilih: [{ kata: 'Saya suka yang kecil', ke: 'b', akibat: { suka: 1 } }, { kata: 'Ibu tidak bosan?', ke: 'c' }] }, b: { kata: 'Kakekmu juga. Katanya planet besar capek menyapunya.' }, c: { kata: 'Bosan itu buat orang yang jemurannya sudah kering.' } } },
  { id: 'ratmi-sambal', siapa: 2, bekal: true, syarat: { setelah: 'ratmi-kenalan', hari: 3 }, awal: [['a']], simpul: {
    a: { kata: 'Ikan bakar tanpa sambal itu namanya ikan kepanasan.', pilih: [{ kata: 'Ibu bisa bikin sambal?', ke: 'b' }, { kata: 'Saya tidak kuat pedas, Bu', ke: 'c' }] },
    c: { kata: 'Tidak ada yang kuat. Kita semua cuma pura-pura.', ke: 'b', akibat: { suka: 1 } }, b: { kata: 'Ini cabai saya. Ulek di dapurmu, dan cicip dulu sebelum orang lain menangis.', akibat: { suka: 1, tas: { cabai: 4 } } } } },
  { id: 'ratmi-ikan', siapa: 2, syarat: { setelah: 'ratmi-kenalan', pernah: 'mancing' }, awal: [['a']], simpul: {
    a: { kata: 'Kamu bau ikan. Itu pujian.', pilih: [{ kata: 'Ada saran, Bu?', ke: 'b' }, { kata: 'Saya sudah mandi, Bu', ke: 'c' }] }, c: { kata: 'Berarti ikannya yang suka sama kamu.', ke: 'b', akibat: { suka: 1 } },
    b: { kata: 'Mau ikan apa?', pilih: [{ kata: 'Lele', ke: 'lele' }, { kata: 'Gabus', ke: 'gabus' }, { kata: 'Yang paling besar', ke: 'besar' }] }, lele: { kata: 'Pakai cacing, dan datanglah malam-malam. Lele tidak suka silau.', akibat: { suka: 1 } }, gabus: { kata: 'Pakai jangkrik. Gabus itu galak, jadi jangan kaget.', akibat: { suka: 1 } }, besar: { kata: 'Lempar jauh ke tengah. Ikan besar malas ke pinggir.', akibat: { suka: 1 } } } },
  { id: 'ratmi-bajaj', siapa: 2, syarat: { setelah: 'ratmi-kenalan', hati: 2 }, awal: [['a']], simpul: {
    a: { kata: 'Tiap sore kakekmu duduk di sini, menghitung planet lain.', ke: 'b' }, b: { kata: 'Katanya suatu hari cucunya bisa mampir ke sana.', pilih: [{ kata: 'Naik apa, Bu?', ke: 'c' }, { kata: 'Planet lain ada apanya?', ke: 'd' }] }, c: { kata: 'Bajaj. Jangan tanya saya, saya juga bingung.', akibat: { suka: 1 } }, d: { kata: 'Ada yang asin semua. Kakekmu pulang-pulang minta air.', akibat: { suka: 1 } } } },

  /* Pak Ujang: jaga ronda di planet yang selalu punya sisi malam. */
  { id: 'ujang-kenalan', siapa: 3, awal: [['a']], simpul: {
    a: { kata: 'Saya Ujang, tugasnya jaga malam. Masalahnya, di sini selalu ada sisi yang malam.', pilih: [{ kata: 'Jadi tidak pernah libur?', ke: 'b', akibat: { suka: 1 } }, { kata: 'Tidak ronda keliling, Pak?', ke: 'c' }] }, b: { kata: 'Sudah sebelas tahun. Kopinya yang libur, sering habis.' }, c: { kata: 'Pernah. Sampai di sini lagi sebelum kopinya dingin.', akibat: { suka: 1 } } } },
  { id: 'ujang-kopi', siapa: 3, bekal: true, syarat: { setelah: 'ujang-kenalan', hari: 3 }, awal: [['a']], simpul: {
    a: { kata: 'Kopi saya habis. Tinggal biji mentah, dan saya tidak sabar menyangrainya.', pilih: [{ kata: 'Sini, saya buatkan', ke: 'b', akibat: { suka: 1 } }, { kata: 'Beli yang sasetan saja, Pak', ke: 'c' }] },
    c: { kata: 'Sasetan? Kakekmu bisa langsung pulang kalau dengar itu.', ke: 'b', akibat: { suka: 1 } }, b: { kata: 'Ini bijinya. Aduk terus waktu disangrai. Pohonnya ada di Kebun Kopi, di sisi bawah planet.', akibat: { tas: { kopi: 3 } } } } },
  { id: 'ujang-nasgor', siapa: 3, syarat: { setelah: 'ujang-kenalan', pernah: 'masak' }, awal: [['a']], simpul: {
    a: { kata: 'Ada bau nasi goreng sampai ke sini. Kamu yang masak?', pilih: [{ kata: 'Iya, Pak', ke: 'b', akibat: { suka: 1 } }, { kata: 'Yang gosong bukan saya', ke: 'c', akibat: { suka: 1 } }] }, b: { kata: 'Wanginya persis buatan kakekmu. Dulu seisi planet datang. Ya, empat orang.', ke: 'd' }, c: { kata: 'Saya tidak bilang gosong, lho.', ke: 'd' }, d: { kata: 'Pesan kakekmu: begitu berasap, kecilkan apinya.' } } },
  { id: 'ujang-pesta', siapa: 3, syarat: { setelah: 'ujang-nasgor', hati: 2 }, awal: [['a']], simpul: {
    a: { kata: 'Dulu di sini ada pesta panen. Saya yang bagian memukul kentongan.', pilih: [{ kata: 'Bikin lagi, yuk', ke: 'b', akibat: { suka: 1 } }, { kata: 'Bapak kangen, ya?', ke: 'c' }] }, c: { kata: 'Kangen makanannya.', ke: 'b', akibat: { suka: 1 } }, b: { kata: 'Kalau planetnya sudah hijau lagi, kita adakan. Ini padi buat awalnya.', akibat: { tas: { padi: 2 } } } } },
];
