// Semua kalimat di dalam rumah Kakek.
export const KELOMPOK = { perabot: 'Perabot', kecil: 'Kecil', dinding: 'Dinding', alas: 'Alas', gaya: 'Gaya' };
export const NAMA = {
  dipan: 'Dipan', meja: 'Meja kayu', kursi: 'Kursi kayu', kursiRotan: 'Kursi rotan', lincak: 'Lincak', bufet: 'Bufet', mejaMakan: 'Meja makan', rak: 'Rak buku', lemariKaca: 'Lemari kaca', kipas: 'Kipas angin', guci: 'Guci', sepeda: 'Onthel', mesinJahit: 'Mesin jahit', akuarium: 'Akuarium', gong: 'Gong', ranjang: 'Ranjang besi', goyang: 'Kursi goyang',
  lampuMinyak: 'Lampu minyak', radio: 'Radio', kaleng: 'Kaleng biskuit', vas: 'Vas bunga', teko: 'Teko blirik', kaktus: 'Kaktus', celengan: 'Celengan', monstera: 'Monstera', congklak: 'Congklak', mesinTik: 'Mesin tik', telepon: 'Telepon', tv: 'TV tabung', nastar: 'Nastar', catur: 'Papan catur', piala: 'Piala mancing',
  foto: 'Foto Kakek', pigura: 'Pigura', kalender: 'Kalender', umbul: 'Bendera kecil', layangan: 'Layangan', piring: 'Piring hias', lukisan: 'Lukisan', lampuDinding: 'Lampu tempel', cermin: 'Cermin', topeng: 'Topeng', rekor: 'Papan rekor', gunungan: 'Gunungan', jam: 'Jam bandul', bordir: 'Bordiran', sirih: 'Sirih gantung',
  tikar: 'Tikar pandan', keset: 'Keset', perca: 'Karpet perca', permadani: 'Permadani', batik: 'Karpet batik', macan: 'Karpet macan',
  gedek: 'Gedek', kapur: 'Kapur hijau', papan: 'Papan', bata: 'Bata', kawung: 'Kawung', plester: 'Plester', bambu: 'Bambu', ubin: 'Ubin', jati: 'Kayu jati', tegel: 'Tegel kunci', luas: 'Perluas',
};
export const TOMBOL = { keluar: 'Keluar', selesai: 'Selesai', tata: 'Tata rumah', tidur: 'Tidur', batal: 'Batal', simpan: 'Simpan', putar: 'Putar', pasang: 'Pasang', beres: 'Sudah pas', perluas: 'Perluas' };
export const STATUS = { punya: (n) => `Punya ${n}`, hadiah: 'Hadiah', baru: 'Baru!', dipakai: 'Dipakai', milik: 'Punya', gudang: 'Dari gudang' };
/** Lima tingkat betah. */
export const TINGKAT = ['Sepi', 'Lumayan', 'Betah', 'Betah sekali', 'Rumah idaman'];
export const betah = (n) => `Tingkat betah ${n} dari 5: ${TINGKAT[n - 1]}`;

/* Membersihkan rumah waktu pertama masuk */
export const BERSIH = {
  jendela: 'Gelap. Geser daun jendelanya supaya terang.', sarang: 'Usap sarang labah-labahnya.', debu: 'Sebelas tahun tidak disapu. Geser sapunya.', kardus: 'Bersih! Ada kardus di bawah dipan. Ketuk.', isi: 'Isinya radio dan kaleng biskuit Kakek. Ketuk Tata rumah untuk memasangnya.',
};
export const simpanSini = 'Lepas di sini untuk menyimpannya ke gudang.', coba = (nama) => `Begini kalau pakai ${nama.toLowerCase()}.`, SELESAI_BERSIH = 'Rumahnya bersih!';
export const awal = 'Ketuk lantai untuk berjalan, dan ketuk barang untuk memakainya.', awalTata = 'Tarik perabotnya langsung ke tempat baru.';
export const pegang = (j, dinding) => (dinding ? `Geser ${NAMA[j].toLowerCase()} di dinding.` : `Geser ${NAMA[j].toLowerCase()} ke tempatnya.`), pilih = (nama) => `${nama}. Geser untuk memindahkan.`;
/** Kenapa barangnya tidak bisa ditaruh di situ. */
export const TOLAK = { luar: 'Terlalu ke pinggir. Geser sedikit.', rapat: 'Sudah ada isinya. Geser sedikit.', pintu: 'Itu jalan masuk. Geser sedikit.', jendela: 'Itu jendela. Geser sedikit.' };
export const kurang = (jumlah) => `Uangmu kurang ${jumlah}. Cari lagi di warung Kakek.`, penuh = 'Rumahnya sudah penuh. Simpan dulu beberapa barang.', sempit = 'Tidak ada tempat kosong. Geser atau simpan dulu yang lain.', putarSempit = 'Tidak muat kalau diputar di sini.';
export const tersimpan = (nama, n) => (n > 1 ? `${nama} dan yang di atasnya masuk gudang.` : `${nama} masuk gudang.`), gayaBaru = (nama) => `${nama} terpasang.`, diperluas = 'Rumahnya jadi lebih luas!', palingLuas = 'Rumahnya sudah paling luas.', luasKe = (l, d) => `Jadi ${l} x ${d} kotak`;
export const naik = (n) => `Rumahmu naik jadi "${TINGKAT[n - 1]}"!`, KUCING = 'Ada kucing masuk lewat jendela. Kayaknya dia mau tinggal di sini.', TAMU = 'Mulai besok, tetangga akan datang bertamu.';
const SIAPA = ['Bu Tuti', 'Bu Nining', 'Bu Ratmi', 'Pak Ujang'];
/** Kabar waktu hadiahnya datang. dari: tetangga yang memberi, atau null. */
export const HADIAH = { nastar: 'Bu Tuti mengirim nastar ke rumahmu', bordir: 'Bu Nining mengirim bordiran ke rumahmu', sirih: 'Bu Ratmi mengirim sirih gantung ke rumahmu', catur: 'Pak Ujang mengirim papan catur ke rumahmu', piala: 'Piala mancing menunggu di rumahmu', goyang: 'Kakek mengirim kursi goyangnya ke rumahmu' };
/** Syarat hadiah yang belum didapat. kini: sudah sejauh mana. */
export const syarat = (h, kini) => (h.hati ? `Hadiah ${SIAPA[h.hati[0]]} kalau hatinya ${h.hati[1]}. Sekarang ${kini}.` : h.ikan ? `Tangkap ${h.ikan} jenis ikan. Sekarang ${kini}.` : `Kiriman Kakek kalau rumahmu "${TINGKAT[h.betah - 1]}".`);

/* Yang ditulis waktu barangnya diketuk. Kalau lebih dari satu, dipakai bergantian. */
export const CERITA = {
  dipan: ['Dipan Kakek. Bunyinya sudah hafal di telinga.'], meja: ['Mejanya sedikit goyang. Ganjal kertas saja.'], kursi: ['Kursinya masih kuat.'], kursiRotan: ['Rotannya berderit tiap diduduki.'], lincak: ['Paling enak buat tidur siang sebentar.'], bufet: ['Lacinya macet satu. Jangan ditarik keras-keras.'], mejaMakan: ['Muat buat makan bareng tetangga.'], rak: ['Kebanyakan buku resep dan komik silat.', 'Ada buku tabungan tahun 1998. Isinya tiga ribu.'], lemariKaca: ['Piring bagusnya cuma keluar kalau ada tamu.'],
  kipas: ['Bilang "aaa" di depannya. Suaramu jadi robot.'], guci: ['Kosong. Tapi jangan disenggol.'], sepeda: ['Kring kring! Rantainya perlu diminyaki.'], mesinJahit: ['Dredek dek dek. Celana bolong aman.'], akuarium: ['Isinya ikan yang pernah kamu pancing.'], gong: ['Goooong. Getarannya sampai ke lutut.'], ranjang: ['Kelambunya bikin nyamuk putus asa.'], goyang: ['Kakek biasa ketiduran di sini sambil pegang koran.'],
  lampuMinyak: ['Lampu Kakek. Baunya seperti rumah.'], radio: ['Radionya cuma dapat satu siaran, tapi lagunya enak.'], kaleng: ['Isinya bukan biskuit. Rengginang.', 'Masih rengginang.', 'Ditutup, dibuka lagi. Tetap rengginang.'], vas: ['Bunganya segar terus. Entah kenapa.'], teko: ['Kopinya tinggal ampas.'], kaktus: ['Jangan dielus.'], celengan: ['Cring! Ada isinya, tapi sayang dipecah.'], monstera: ['Daunnya bolong dari sananya.'],
  congklak: ['Tuk tuk tuk. Bijinya kurang satu.'], mesinTik: ['Tik tik tik, ting! Huruf R-nya macet.'], tv: ['Gambarnya baru jernih kalau antenanya dipegang.'], nastar: ['Satu lagi. Habis ini berhenti.', 'Tadi katanya satu.', 'Ya sudah, sekalian.'], catur: ['Kudanya hilang satu, diganti tutup botol.'], piala: ['Juara satu lomba mancing. Pesertanya satu.'],
  telepon: ['"Halo? Ini Kakek. Sudah makan belum?"', '"Kakek lagi di Planet Kopi. Kopinya pahit, orangnya manis."', '"Jangan lupa buka jendela tiap pagi, ya."', '"Rumahnya kamu apakan? Tetangga pada cerita ke Kakek."', '"Nanti Kakek telepon lagi. Pulsanya tinggal sedikit."'],
  foto: ['Kakek waktu muda. Kumisnya baru tumbuh separuh.'], pigura: ['Piguranya kosong. Ketuk untuk memajang fotomu.'], kalender: ['Tanggal merahnya kurang banyak.'], umbul: ['Sisa lomba 17-an tahun lalu.'], layangan: ['Pernah nyangkut di bulan, katanya.'], piring: ['Piring bergambar bunga. Jangan dipakai makan.'], lukisan: ['Dua gunung, satu matahari, sawah di tengah. Semua orang pernah menggambar ini.'], lampuDinding: ['Terangnya cukup buat baca.'], cermin: ['Lumayan, ganteng atau cantik tergantung lampunya.'], topeng: ['Matanya mengikuti. Cuma perasaan, kok.'], gunungan: ['Tanda ceritanya dimulai. Atau selesai.'], jam: ['Dong! Jamnya telat sebelas tahun.'], bordir: ['"Rumahku istanaku." Benangnya rapi sekali.'], sirih: ['Tumbuhnya cepat. Minggu depan sampai lantai.'],
  tikar: ['Tikar pandan. Anti pegal, katanya.'], keset: ['Kesetnya tersenyum. Sopan sekali.'], perca: ['Dijahit dari baju lama satu kampung.'], permadani: ['Belum bisa terbang. Sudah dicoba.'], batik: ['Sayang kalau diinjak, tapi memang buat diinjak.'], macan: ['Macannya palsu. Aumannya juga.'],
};
export const rekor = (nama, cm) => (nama ? `${nama} ${cm} cm. Itu ikan terpanjangmu.` : 'Masih kosong. Mancing dulu di dermaga.'), kosongIkan = 'Belum ada ikannya. Mancing dulu di dermaga.', mati = { radio: 'Radionya dimatikan.', kipas: 'Kipasnya berhenti.', tv: 'TV-nya dimatikan.', akuarium: 'Lampu akuariumnya mati.', lampuMinyak: 'Lampunya padam.', lampuDinding: 'Lampunya padam.' };
/** Memilih foto untuk pigura. */
export const PAJANG = { judul: 'Pajang foto yang mana?', kosong: 'Belum ada foto. Potret dulu lewat tombol Foto di luar rumah.', lepas: 'Lepas fotonya', kembali: 'Kembali', jadi: 'Fotonya terpajang.', dilepas: 'Piguranya kosong lagi.' };
export const DUDUK = 'Enak juga duduk di sini.', BARING = 'Empuk. Mau tidur sampai pagi?', BARU_BANGUN = 'Kamu baru bangun. Nanti saja, ya.', BUNTU = 'Jalannya tertutup perabot.', PAGI = (n) => `Selamat pagi. Hari ${n}.`;
export const MEONG = ['Meong.', 'Prrrr.', 'Oyen minta dielus lagi.', 'Oyen pura-pura tidak dengar.', 'Oyen mengincar ikanmu.'];
/** Ucapan tamu waktu tidak ada barang baru yang dilihatnya. */
export const TAMUNYA = [['Rumahnya jadi hidup lagi, ya.', 'Saya numpang duduk sebentar, boleh?'], ['Dulu kakekmu suka mengundang kami ke sini.', 'Bersih sekali. Rajin, ya.'], ['Kopinya mana? Bercanda.', 'Jendelanya enak buat melamun.'], ['Aman, Pak Ujang sudah cek kolong dipan.', 'Kalau malam, rumah ini kelihatan terang dari pos.']];
/** Ucapan tamu waktu melihat barang baru. */
export const PUJI = {
  kursiRotan: 'Kursi rotan begini sudah susah dicari.', lincak: 'Lincaknya enak buat ngobrol sore.', bufet: 'Bufetnya persis punya ibu saya.', mejaMakan: 'Kapan kita makan bareng di sini?', rak: 'Boleh pinjam buku? Janji dikembalikan.', lemariKaca: 'Piringnya bagus-bagus. Tidak berani pegang.', kipas: 'Wah, adem. Saya pindah ke sini saja.', guci: 'Gucinya besar. Muat anak saya.', sepeda: 'Onthel! Dulu saya dibonceng pakai ini.', mesinJahit: 'Nanti saya titip jahitan, ya.', akuarium: 'Ikannya bikin betah melamun.', gong: 'Boleh saya pukul sekali?', ranjang: 'Ranjangnya seperti punya pengantin.', goyang: 'Kakekmu pasti senang kursinya dipakai lagi.',
  vas: 'Bunganya cantik. Metik di mana?', teko: 'Teko blirik! Kopi jadi lebih enak.', kaktus: 'Saya pernah menduduki kaktus. Jangan tanya.', celengan: 'Rajin menabung, ya. Bagus.', monstera: 'Tanamannya subur sekali.', congklak: 'Ayo main congklak. Saya jagonya.', mesinTik: 'Bisa buat surat RT ini.', telepon: 'Kakekmu masih sering telepon?', tv: 'Nanti malam nonton bareng, ya!', nastar: 'Nastarnya masih ada? Buat saya satu.', catur: 'Sekali main, kalah cuci piring.', piala: 'Juara mancing? Wah, bangga saya.',
  pigura: 'Fotonya bagus. Saya boleh minta satu?', kalender: 'Kalendernya gratisan toko, ya?', umbul: 'Benderanya bikin semangat.', layangan: 'Layangannya bagus. Sayang tidak diterbangkan.', piring: 'Piringnya ditempel begitu tidak jatuh?', lukisan: 'Gunungnya mirip gambar anak saya.', lampuDinding: 'Terangnya hangat. Saya suka.', cermin: 'Cerminnya jujur sekali.', topeng: 'Topengnya seram, tapi gagah.', rekor: 'Itu ikan apa buaya?', gunungan: 'Gunungannya megah. Serasa mau nonton wayang.', jam: 'Bunyi jamnya bikin ingat rumah nenek.', bordir: 'Rapi sekali bordirannya.', sirih: 'Sirihnya sudah panjang, ya.',
  keset: 'Disambut keset. Sopan sekali.', perca: 'Itu kan potongan baju saya!', permadani: 'Permadaninya empuk.', batik: 'Karpet batiknya indah. Saya lepas sandal dulu.', macan: 'Astaga! Oh, karpet.',
};
