# Game di game.kreat.id

Kumpulan game browser yang harus enak dimainkan di HP, ditambah halaman depan untuk memilihnya. Alamatnya https://game.kreat.id.

Arah gaya koleksinya low poly, kata pemilik proyek pada 27 Desember 2026. Tongkrongan Gaib bentuknya halus dan gayanya sudah disetujui lebih dulu, jadi jangan diubah kecuali pemilik memintanya. Pemilik sudah melihat percobaan low poly-nya dan memilih tetap memakai versi yang halus. Percobaan itu ada di `tongkrongan-gaib/coba-low-poly/` dan tidak dipakai. Planet Warisan memakai gaya komik, dipilih pemilik pada 29 Desember 2026.

| Folder | Isi | Keadaan per 30 Desember 2026 |
|---|---|---|
| `situs/` | halaman depan, penyusun situs, dan pemasang ke server | tayang |
| `kancil-lari/` | game lari, kabur dari Pak Tani sampai garis finis | tayang |
| `tongkrongan-gaib/` | game kartu bareng hantu | versi lawan bot dan main bareng teman tayang, tiga meja dari lima |
| `sultan-kaki-lima/` | rebutan lapak pasar malam, ala monopoli | versi lawan bot tayang, mode online sudah jadi tapi belum dipasang |
| `tertimpa-tangga/` | ular tangga di kampung lereng | versi lawan bot dan main bareng teman tayang |
| `numpang-lewat/` | game horor kejar-kejaran, empat orang kabur dari satu hantu | versi lawan bot dan main sebagai hantu tayang |
| `monster-kolong/` | berburu monster pencuri barang lewat kamera HP | prototipe tiga monster sudah jadi, belum dipasang |
| `planet-warisan/` | merawat planet kecil tanpa akhir yang berganti musim: giring awan, membuat lahan dan bertani, menebang pohon dan memecah batu, menjelajahi alam liarnya, menghias planetnya, mengisi rumah, ganti baju, menambang di bulan, serta masak, mancing, bakar ikan, jaga warung, dan memotret dari dekat | konsepnya diperluas pada 28 Desember 2026, tas, alat, kendali satu jempol, ternak, alam liar, dan empat resep baru selesai pada 29 Desember 2026, tetangga serta tambang di bulan pada 30 Desember 2026, tayang sejak hari itu |
| `trailer/` | trailer tegak tiap game untuk YouTube Shorts dan Reels | tujuh trailer dan satu gabungan, belum diunggah ke mana pun |

## Perintah

- Panduan membuat game ada di `.claude/skills/`: `game-ui-ux`, `game-feel`, `level-design`, `audio-design`, dan `physics-tuning`. Contoh kodenya untuk Godot dan Unity, jadi yang dipakai di sini prinsip dan cara mengukurnya. Sudah diterapkan di Numpang Lewat, Tongkrongan Gaib, dan Tertimpa Tangga.
- Enam panduan lagi dipasang pada 28 Desember 2026: `save-systems`, `input-systems`, `dialogue-systems`, `threejs-fundamentals`, `threejs-materials-lighting`, dan `threejs-gltf-loading`. Tiga yang pertama sudah diterapkan di Planet Warisan. Yang terakhir belum terpakai, karena semua bentuk di sini dibuat dari kode.
- Tes Kancil Lari: `cd kancil-lari && npm test`, sekitar 80 detik.
- Susun situs tanpa memasangnya: `node situs/tools/bangun.mjs <folder kosong>`.
- Pasang versi terbaru: `bash situs/server/pasang.sh`. Skrip ini juga menampilkan cara kembali ke rilis sebelumnya.
- Skrip itu memasang isi folder kerja apa adanya, termasuk game lain yang belum selesai dan belum di-commit.
- Kalau hanya sebagian yang siap: `node situs/tools/bangun.mjs <folder kosong>`, lalu `bash situs/server/pasang-pilihan.sh <folder itu> planet-warisan`. Yang diganti hanya halaman depan dan game yang disebut. Tanpa nama game, hanya halaman depannya.

## Halaman depan

Pada 27 Desember 2026 pemilik meminta halaman depannya dibuat ulang karena gamenya makin banyak. Hasilnya tayang pada hari yang sama dengan kelima gamenya. Contohnya `situs/contoh/depan-hp.jpg` dan `depan-lebar.jpg`.

- Susunannya seperti halaman komik. Di HP tiap game satu lajur miring, dan yang pertama paling besar. Di layar lebar dua atau tiga game sebaris, dan pembagian barisnya dihitung sendiri menurut banyaknya game.
- Seluruh panel bisa diketuk, bukan hanya tombolnya.
- Urutannya dari siang ke malam: Kancil Lari, Planet Warisan, Tertimpa Tangga, Sultan Kaki Lima, Tongkrongan Gaib, lalu Numpang Lewat. Urutan ini pilihan Claude dan belum dikonfirmasi.
- Pemilik mengizinkan Tertimpa Tangga dan Numpang Lewat ikut tampil pada 27 Desember 2026, dan Planet Warisan pada 30 Desember 2026. Game baru yang belum diizinkan diberi `tampil: false`, supaya tidak muncul dan tidak dicatat mesin pencari.

Menambah game:

1. Tulis satu isian di `situs/daftar-game.mjs`. Keterangan tiap isinya ada di awal berkas itu.
2. Tambahkan adegannya di `situs/tools/potret-panel.html`, lalu jalankan `node situs/tools/potret-panel.mjs <id>`. Periksa lapisannya di `situs/tools/lihat-lapisan.html?game=<id>`.
3. Tambahkan penyusunan gamenya di `situs/tools/bangun.mjs` dan pratinjau tautannya di `gambar-bagikan.mjs`.
4. Jalankan `node situs/tools/tes-depan.mjs hp` dan `node situs/tools/tes-depan.mjs lebar`. Keduanya boleh bersamaan, masing-masing sekitar 20 detik. Awali dengan `ALAMAT=https://game.kreat.id/` untuk memeriksa yang tayang.

`situs/index.html` hanya cetakan, dan isinya disusun `situs/depan.mjs`. Untuk melihat hasilnya: `node situs/tools/foto-depan.mjs <folder hasil> 390x844 1440x900`. Tambahkan `?semua` di belakang ukurannya untuk ikut menampilkan game yang belum diizinkan, atau `?banyak=12` untuk mencoba dua belas game.

Yang belum pernah dicoba: HP sungguhan dan Safari di iPhone.

## Trailer

Pada 27 Desember 2026 pemilik meminta satu trailer untuk tiap game, format YouTube Shorts dan Reels, dan dibuat dengan HyperFrames. Hasilnya di `trailer/hasil/<game>.mp4`: 1080x1920, 30 gambar sedetik, sekitar 23 sampai 30 detik.

- Gambar, efek suara, dan musiknya direkam dari kode gamenya sendiri, bukan dari HP sungguhan. Sultan Kaki Lima memakai kode di folder ini, jadi sedikit berbeda dari yang tayang.
- Di akhir trailer Monster Kolong dan Planet Warisan tertulis "Segera" tanpa alamat, karena keduanya belum tayang waktu trailernya dibuat. Planet Warisan sudah tayang sejak 30 Desember 2026, jadi penutup trailernya perlu diperbarui. Monster Kolong direkam di kamar buatan, bukan lewat kamera. Planet Warisan direkam dari isi folder ini pada 29 Desember 2026.
- Trailer gabungan diminta pemilik pada 29 Desember 2026, sekitar 52 detik, di `trailer/hasil/gabungan.mp4`. Versi pertamanya bercerita sambung-menyambung dan tidak disukai pemilik. Sekarang isinya memperkenalkan game satu per satu: logo, tiga keterangan, dan tiga rekaman. Penutupnya, atas permintaan pemilik, menyebut gamenya masih versi beta tapi sudah bisa langsung dimainkan.
- Klip dan musik trailer gabungan disalin dari trailer tiap game, sedangkan penutupnya diambil dari `situs/daftar-game.mjs`. Kalau ada game baru yang tayang, bagian dan letak lajurnya di `trailer/gabungan/naskah.mjs` perlu ditambah.
- Rekam klip: `AKAR=<salinan game> node trailer/rekam/<game>.mjs <bagian>`. Awali dengan `FOTO=<folder>` untuk memotret saja, jauh lebih cepat. Musiknya lewat `rekam/musik.mjs`, bunyi perpindahannya lewat `rekam/bunyi.mjs`.
- Isi trailernya ada di `trailer/<game>/naskah.mjs`: urutan klip, tulisan, dan perpindahannya. `index.html` disusun ulang oleh `susun.mjs`, jadi jangan diubah langsung.
- Jadikan video: `HYPERFRAMES=<letak hyperframes> GSAP=<letak gsap.min.js> bash trailer/jadi.sh <game>`, dua sampai lima menit. Kerasnya diratakan ke -15 LUFS.
- Rekaman dan hasil rendernya tidak ikut disimpan di git, karena besarnya ratusan MB.
- Pemilik meminta pekerjaan berat hanya memakai sepertiga CPU. Awali perintahnya dengan `taskset -c <lima inti>`.

Yang belum pernah dicoba: enak tidaknya suara di HP, dan tampilannya di aplikasi YouTube dan Instagram.

## Server

- Yang tayang adalah salinan di `/var/www/game/sekarang`. Perubahan di folder ini baru terlihat setelah dipasang.
- Semua perintah pemasangan dijalankan di server itu. Kalau `/var/www/game` tidak ada, berarti sedang bekerja di mesin lain.
- Pengaturan nginx ada di `/etc/nginx/sites-available/game`, dan sumbernya `situs/server/nginx-game.conf`. Sertifikat https diperpanjang otomatis.
- Situs hanya mengizinkan berkas dari alamatnya sendiri, jadi huruf dan pustaka harus ikut disimpan di `situs/`.
- Mode online Tongkrongan Gaib dilayani `gaib-online.service` di port 4331, terpasang sejak 27 Desember 2026. Di nginx yang tayang baru bagian Gaib dan Tertimpa Tangga yang dipasang, sedangkan `nginx-game.conf` juga memuat bagian Sultan Kaki Lima yang belum diizinkan.
- Mode online Sultan Kaki Lima butuh layanan tambahan, `sultan-online.service` di port 4330. Situs tetap jalan tanpa layanan itu, hanya tombol "Bareng teman" yang tidak muncul.
- Pengunjungnya hanya tercatat di catatan akses nginx, `/var/log/nginx/access.log`, yang disimpan sekitar dua minggu dan bercampur dengan saku serta nutra. Isinya kebanyakan bot. Pencatat yang lebih rinci sempat dibuat pada 30 Desember 2026, lalu pemilik memilih tidak memakainya.
- Mode online Tertimpa Tangga juga punya layanan sendiri, `tangga-online.service` di port 4332, terpasang sejak 27 Desember 2026. Tanpa layanan itu, "Main bareng" hanya menawarkan satu HP bergantian.
- Di server yang sama ada saku.kreat.id dan nutra.kreat.id. Setiap kali pengaturan nginx diubah, pastikan keduanya tetap bisa dibuka.
- Mesinnya 2 vCPU tanpa GPU, jadi gambar 3D di browser tes lambat. Jalankan paling banyak dua browser sekaligus.

## Kancil Lari

Yang diminta pemilik proyek:

- ada garis finis, bukan lari tanpa akhir
- Pak Tani mengejar pemain
- beberapa stage yang berbeda
- karakter bisa diganti
- yang dikumpulkan hanya koin
- bisa dibuka siapa saja tanpa login

Yang dipilih Claude dan belum dikonfirmasi: semua stage terbuka dari awal, tiga bintang per stage, dan harga karakter.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, dan enak tidaknya suara.

## Tongkrongan Gaib

Versi lawan bot dan main bareng teman tayang di https://game.kreat.id/tongkrongan-gaib/ sejak 27 Desember 2026 dengan tiga meja pertama. Yang tersisa adalah dua meja terakhir. Gaya gambarnya sudah disetujui, contohnya `tongkrongan-gaib/gambar/contoh-meja.png` dan `contoh-nempel.png`. Tampilan yang tayang ada di `main-tiga-layar.jpg` dan `online-tiga-layar.jpg`, folder yang sama.

Pada 27 Desember 2026 rasa main, tampilan tombol, gerak benda, dan tempo mejanya diperbaiki dengan empat skill game. Hasilnya tayang sejak 30 Desember 2026 atas izin pemilik. Contohnya `rasa-sebelum-sesudah.jpg` dan `rasa-tiga-layar.jpg`.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, main bareng lewat sinyal seluler, dan enak tidaknya suara. Ketawa Mbak Kunti masih suara buatan komputer.

Ceritanya, pemain kebagian ronda di malam Jumat Kliwon, lalu para hantu mengajak main kartu. Aturan dasarnya seperti UNO. Tiap menang satu meja, jam maju. Kalau pemain bertahan sampai fajar, para hantu bubar. Hantu yang kalah bisa dipakai pemain, lengkap dengan jurusnya.

### Hantu dan gimmick

- Mbak Kunti, andalannya: menempel di satu pemain sambil ketawa. Makin pelan ketawanya, makin dekat dia. Usir ke pemain lain dengan kartu merah. Kalau telat, ambil 5 kartu.
- Mas Poci: melompati giliran pemain berikutnya.
- Om Wowo si genderuwo: muncul saat ada +2 atau +4. Tiap ditumpuk badannya makin besar, dan yang tidak bisa membalas kena semuanya.
- Dek Tuyul: mencuri kartu terbaik lawan, lalu menukarnya dengan kartu terjelekmu.
- Tante Kuyang: kepalanya terbang keliling meja, dan semua kartu di tangan pindah ke pemain sebelah.
- Kesurupan: pilih satu lawan, lalu mainkan giliran dia.
- Jaga lilin: selama lilin menyala, babi ngepet membuang satu kartumu tiap giliran. Kalau lawan sempat meniup lilinnya, ambil 4.
- Jelangkung: muncul sesukanya membawa kejutan, misalnya mati lampu sehingga angka di kartumu tidak kelihatan.
- Jangan nengok: lampu mendadak padam, dan semua harus menahan layar untuk tutup mata. Yang telat ambil 2.
- Teriak "Kliwon!" saat kartu sisa satu. Kalau lupa, hantu lain bisa memergoki.

Dek Tuyul baru ada di mode online, sebagai hantu yang bisa dipilih pemain. Tante Kuyang dan jaga lilin belum ada di game.

### Yang dipilih Claude dan belum dikonfirmasi

- Jurus dipakai sekali per meja. Senter ada dari awal. Lompat, titip nempel, dan gebrak meja dipinjamkan Mas Poci, Mbak Kunti, dan Om Wowo setelah pemain menang di meja mereka.
- Tiap meja habis setelah 80 giliran. Saat itu yang kartunya paling sedikit menang. Satu ronde sekitar satu setengah sampai enam menit.
- Setiap kalah, para hantu sedikit mengalah di meja itu. Setelah kalah tiga kali, pemain boleh lewat ke meja berikutnya.
- Kesulitannya baru ditimbang dengan simulasi. Pemain tiruan menang sekitar 4 dari 10 ronde di pos ronda, dan 1 dari 3 di dua meja berikutnya.
- Hantu tiap meja pasti memegang kartu andalannya sejak awal, supaya gimmick meja itu hampir selalu muncul. Pemain tidak pernah diberi kartu diam-diam.
- Kartu bergambar datang bergelombang: awalnya tenang, makin malam makin sering. Isi deknya tetap sama. Meja online belum memakai ini.
- "Jangan nengok" yang pertama kali ditemui pemain dibuat lebih pelan.
- Pukulan keras mengguncang kamera, menahan gerak sekejap, dan menggetarkan HP. Bisa dimatikan lewat "Matikan guncangan" di menu jeda. Getarnya hanya ada di Android, karena Safari di iPhone tidak mendukungnya.
- Kartu bisa dilempar dengan sentilan pendek yang cepat. Kalau jarinya turun lagi sebelum lepas, lemparannya batal.
- Tanda panah di papan nama menunjukkan siapa yang main sesudah pemain.

### Urutan meja

1. Jam 21.00, pos ronda: Mas Poci dan Om Wowo.
2. Jam 23.00, kebun pisang: Mbak Kunti dan jangan nengok.
3. Tengah malam, rumah kosong: Jelangkung dan kesurupan.
4. Jam 02.00, kuburan: Dek Tuyul dan Tante Kuyang.
5. Jam 04.00, beringin tua: jaga lilin, ditambah bos penunggu beringin.

### Mode online

- Tanpa login: buat meja, dapat tautan, lalu kirim lewat WhatsApp. Teman tinggal mengisi nama dan memilih hantu.
- Kursi kosong diisi bot, dan teman yang terlambat bisa meneruskan kartu bot di tengah permainan.
- Server yang mengocok kartu dan menjalankan aturan. Tiap HP hanya menerima kartunya sendiri.
- Adu cepat Kliwon dan jangan nengok dihitung menurut layar HP masing-masing, supaya sinyal lambat tetap adil.

Yang dipilih Claude dan belum dikonfirmasi:

- Empat hantunya Dek Tuyul, Mbak Kunti, Om Wowo, dan Mas Poci. Jurusnya ikut hantunya: nyolong, titip nempel, gebrak meja, dan lompat.
- Hanya pembuat meja yang memilih tempat dan memulai. Ketiga tempat langsung terbuka.
- Tiap giliran ada waktu 25 detik. Kalau habis, bot memainkan satu langkah. Setelah dua kali berturut-turut, bot menggantikan sampai pemainnya menekan "Lanjut main".
- Yang sinyalnya putus atau pindah aplikasi digantikan bot setelah 12 detik. Kursinya baru boleh diduduki orang lain setelah semenit.
- Meja yang ditinggal semua orang dihapus setelah 30 menit. Catatan menangnya ikut hilang.

### Batasan

- Karakternya harus baru. Jangan membawa tokoh atau dunia Kancil Lari.
- Nuansanya lucu seram. Hantunya imut dan gampang ngambek, sedangkan seramnya dari kabut, lampu minyak, dan suara malam. Tanpa darah.
- Nyi Roro Kidul dan leak tidak dipakai, karena masih sakral buat banyak orang.
- Jangan memakai nama, logo, atau desain kartu UNO, karena gamenya terbuka untuk umum. Judul "Kliwon" juga sudah dipakai game lain.
- Tulis aturan main terpisah dari tampilan, supaya bisa dites tanpa browser dan dipakai lagi oleh server online.

### Kode yang sudah ada

- `src/aturan.js`, `src/bot.js`, dan `src/malam.js`: aturan, bot, dan susunan meja, terpisah dari tampilan. Keadaan permainannya bisa disimpan sebagai JSON, dan bot hanya melihat kartunya sendiri lewat `pandangan()`.
- `index.html` dan `src/main.js`: alur gamenya, dari layar judul sampai layar hasil. Tampilan memainkan kejadian dari aturan satu per satu, lalu mencocokkan diri lagi dengan aturan.
- `src/adegan.js`: adegan 3D dan animasinya. Tempatnya ada di `panggung.js` dan `tempat.js`, sedangkan hantunya di `hantu.js`, `muka.js`, dan `bentuk.js`.
- `src/hud.js`, `src/tangan.js`, dan `src/kartu.js`: tulisan dan tombol, kartu di tangan, dan gambar kartu. `src/kata.js`: celetukan dan penjelasan kartu.
- `src/suara.js`: musik dan efek suara, semuanya dibuat dari kode. `src/gerak.js`: jam permainan yang bisa dijeda, dipercepat, dan ditahan sekejap waktu ada pukulan.
- `src/rasa.js`: besar kecilnya guncangan, percikan, dan getar tiap kejadian. Semua efek pukulan lewat sini. `src/pegas.js`: fisika lampu gantung, cangkir, dan kartu yang mendarat, dihitung 120 langkah sedetik supaya sama di semua HP.
- `src/online.js`: layar isi nama, ruang tunggu, dan hasil bersama. `src/sambungan.js`: sambungan ke server. `src/kursi.js`: urutan hantu dan penyaring kartu, supaya tiap pemain melihat dirinya di depan dan tidak bisa mengintip kartu orang.
- `server/meja.js`: aturan satu meja online, yaitu siapa yang duduk, siapa yang ditunggu, dan kapan bot menggantikan. `server/server.mjs`: servernya, tanpa pustaka tambahan. Meja disimpan ke berkas, jadi permainan tetap lanjut setelah server dimulai ulang.

### Tes dan alat

- Aturan: `node tongkrongan-gaib/tools/tes-aturan.mjs`. Setelah mengubah angka di `malam.js`, jalankan juga `node tongkrongan-gaib/tools/timbang.mjs` dan `node tongkrongan-gaib/tools/tes-tempo.mjs`. Yang kedua mengukur seberapa sering tiap gimmick muncul, bagian yang sepi, dan apakah ada pemain yang bisa buntu.
- Fisika dan jeda pukulan: `node tongkrongan-gaib/tools/tes-gerak.mjs`, tanpa browser.
- Permainan di browser: `node tongkrongan-gaib/tools/tes-browser.mjs [ronda|kebun|rumah|sentuh|kejadian|gimik|rasa|layar|meja-tegak|meja-miring|layar-tegak|layar-miring|bareng-tegak|bareng-miring]`. Tiap kelompok berdiri sendiri dan selesai dalam semenit, jadi dua kelompok boleh dijalankan bersamaan. Awali dengan `ALAMAT=https://game.kreat.id/tongkrongan-gaib/` untuk memeriksa yang tayang. Kelompok `bareng` hanya untuk folder ini, karena mengubah keadaan di servernya langsung.
- Meja online tanpa browser: `node tongkrongan-gaib/tools/tes-online.mjs`, sekitar 15 detik.
- Beberapa HP di browser: `node tongkrongan-gaib/tools/coba-online.mjs [tamat|empat|jurus|putus|pergi|kacau|tautan|susul]`. Isi tiap layar dicocokkan dengan server di setiap langkah. Bagian `empat` membuka empat halaman sekaligus, jadi jalankan sendirian.
- Pasang server online: `bash tongkrongan-gaib/server/pasang.sh`. Kalau kodenya tidak berubah, servernya tidak disentuh. `situs/server/pasang.sh` ikut menjalankannya.
- Setelah memasang: `ALAMAT=https://game.kreat.id/tongkrongan-gaib/ node tongkrongan-gaib/tools/coba-tayang.mjs [ronda|kebun|rumah]`. Dua HP main satu ronde di situs yang tayang, lalu keluar supaya tidak ada meja yang tertinggal.
- `tools/keadaan.js` berisi 44 keadaan meja dan pemeriksa tulisan yang saling menutupi. Setiap menambah gimmick atau tombol, tambahkan keadaannya di sini, lalu jalankan `meja-tegak` dan `meja-miring`.
- Suara: `node tongkrongan-gaib/tools/tes-suara.mjs` mengukur apakah ada yang pecah atau terlalu pelan di speaker HP.
- Gambar hantu di kartu: `node tongkrongan-gaib/tools/potret.mjs`. Gambar panel halaman depan: `node situs/tools/potret-panel.mjs gaib`. Gambar halaman 404: `node situs/tools/potret-kaget.mjs`. Pratinjau tautannya: `node situs/tools/gambar-bagikan.mjs gaib`.

## Sultan Kaki Lima

Yang diminta pemilik proyek: seperti monopoli tapi Indonesia, tidak terlalu serius, temponya cepat, dan mainnya tidak lama. Gayanya low poly supaya ringan dan cepat dibuat. Konsepnya sudah disetujui.

Versi lawan bot tayang di https://game.kreat.id/sultan-kaki-lima/ sejak 27 Desember 2026, lengkap dengan panelnya di halaman depan. Pemilik meminta gamenya tidak dimasukkan ke Artifact. Mode online lewat tautan selesai dibuat dan dites pada 27 Desember 2026, tapi belum dipasang karena menunggu izin pemilik. Contoh gambar yang disetujui ada di `sultan-kaki-lima/gambar/`.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, dan enak tidaknya suara.

Pada 27 Desember 2026 rasa main, tampilan tombol, gerak benda, dan tempo permainannya mulai diperbaiki dengan empat skill game. Hasilnya baru ada di folder ini, belum selesai dan belum dipasang. Yang tersisa: gambar makanan sedikit menutupi tulisan di dua kartu pilihan, tujuh ukuran layar lain belum diperiksa, dan suara barunya belum diukur.

### Aturan

- Empat pemain jalan bersamaan. Tiap ronde semua mendapat dua dadu dan memilih salah satu, jadi cukup satu ketukan per ronde.
- Kotak kosong: buka lapak. Lapak orang: wajib jajan. Lapak sendiri: naik kelas dari gerobak ke tenda, lalu kios.
- Yang lewat di depan lapak orang ikut dipanggil dan jajan sedikit.
- Lewat Gapura: satu lapak naik kelas gratis.
- Berebut kotak kosong yang sama diselesaikan dengan suit gajah, orang, semut.
- Razia terjadi dua kali per permainan. Satu sisi yang didatangi truk kelihatan, satu lagi rahasia. Pilih kabur (tutup satu ronde) atau tetap jualan (dapat uang borongan kalau lolos, menebus kalau kena). Gerobak kabur gratis, tenda bayar ongkos bongkar, kios tidak bisa kabur.
- Tidak ada yang bangkrut. Uang boleh minus sebagai kasbon, tapi yang berutang tidak bisa membuka lapak.
- Permainan selesai setelah 12 ronde, dan dua ronde terakhir harganya dobel. Pemenangnya yang uang ditambah nilai lapaknya paling besar.

### Mode online

- Pembuat meja mengisi nama, lalu mengirim tautan lewat WhatsApp. Temannya membuka tautan, mengisi nama, dan memilih tokoh. Tanpa login.
- Dua sampai empat orang. Kursi kosong diisi bot, dan teman yang terlambat bisa menggantikan bot di tengah permainan.
- Server yang mengocok dadu dan menjalankan aturan. HP hanya mengirim pilihan, lalu memutar kejadian yang diterima. Rahasia seperti sisi kedua truk razia tidak pernah dikirim.

Yang dipilih Claude dan belum dikonfirmasi:

- Waktu memilih 20 detik, dihitung sejak pilihannya tampil di HP masing-masing.
- Yang sinyalnya hilang atau pindah aplikasi digantikan bot setelah 12 detik, dan bisa kembali kapan saja.
- Yang dua kali berturut-turut tidak memilih dimainkan bot sampai dia mengetuk layar.
- Meja yang ditinggal semua orang dihapus setelah setengah jam.

### Rasa main yang dipilih Claude dan belum dikonfirmasi

- Di ronde pertama tiap orang mendapat satu lapak yang tidak bisa direbut. Dulu 8 dari 10 permainan langsung dibuka dengan suit, sekarang 3 dari 10.
- Razia pertama datang di ronde 4 sampai 6 dan yang kedua di ronde 9 sampai 11, supaya ada jeda sebelum puncaknya. Akibatnya, di 1 dari 10 permainan ada lima ronde sepi berturut-turut, dulunya empat.
- Jajan gratis cukup dengan 5 permen, dulunya 8. Uang borongan waktu lolos razia sedikit lebih kecil.
- Muka lawan muncul di kartu pilihan kalau dadunya juga bisa sampai ke kotak itu.
- Pukulan mengguncang kamera, menahan gerak sekejap, dan menggetarkan HP. Yang mengenai pemain lain dibuat lebih pelan. Semuanya bisa dimatikan lewat "Guncangan dan getar" di menu jeda. Getarnya hanya ada di Android.

### Batasan

- Jangan memakai nama, logo, atau desain Monopoly.
- Petugas razia adalah tokoh rekaan. Jangan memakai nama atau seragam Satpol PP.
- Judulnya belum dicek apakah sudah dipakai game lain.
- Angka permainan baru ditimbang dengan bot, belum dicoba orang.

### Kode yang sudah ada

- `src/papan.js`: isi papan dan semua angka permainan.
- `src/aturan.js` dan `src/bot.js`: aturan dan bot, terpisah dari tampilan.
- `src/bentuk.js`: perakit bentuk low poly. Dagangan, lapak, tokoh, dan pasarnya ada di `makanan.js`, `lapak.js`, `tokoh.js`, dan `pasar.js`.
- Tes aturan: `node sultan-kaki-lima/tools/tes-aturan.mjs`. Setelah mengubah angka, jalankan juga `node sultan-kaki-lima/tools/timbang.mjs`.
- `index.html` dan `src/main.js`: gamenya, dari layar judul sampai layar hasil. `?benih=7` mengulang urutan dadu yang sama.
- `src/panggung.js`: gambar 3D, kamera, dan animasi. `src/suara.js`: musik dan efek suara, semuanya dibuat dari kode. `src/kata.js`: celetukan dan petunjuk.
- Tes di browser: `node sultan-kaki-lima/tools/coba.mjs <folder hasil> [lebar] [tinggi] [benih]`. Skrip ini memainkan satu permainan penuh, memotret tiap layar, dan mencocokkan uang di layar dengan aturan.
- Gambar panel halaman depan: `node situs/tools/potret-panel.mjs sultan`. Pratinjau tautannya: `node situs/tools/gambar-bagikan.mjs sultan`.
- `server/meja.js`: aturan satu meja online, yaitu siapa yang duduk, siapa yang ditunggu, dan kapan bot menggantikan. `server/server.mjs`: servernya, tanpa pustaka tambahan. Meja disimpan ke berkas, jadi permainan tetap lanjut setelah server dimulai ulang.
- `src/sambungan.js`: sambungan dari HP ke server. `src/kursi.js`: penerjemah urutan kursi, karena layar selalu menganggap pemiliknya pemain 0.
- Pasang server online: `bash sultan-kaki-lima/server/pasang.sh`, lalu salin `situs/server/nginx-game.conf` ke nginx. Setelah pertama kali dipasang, `situs/server/pasang.sh` ikut memperbaruinya.
- Tes meja online tanpa browser: `node sultan-kaki-lima/tools/tes-online.mjs`, sekitar 5 detik.
- Tes dua HP di browser: `node sultan-kaki-lima/tools/coba-online.mjs <folder hasil> [lebar] [tinggi] [potret|potret-main|putus|pergi|tamat]`. Tiap bagian sekitar satu menit. Tambahkan `FOTO=tidak` supaya cepat.
- Uji banyak permainan sekaligus: `node sultan-kaki-lima/tools/maraton.mjs`, sekitar 45 detik. Uji kenyaringan suara: `node sultan-kaki-lima/tools/tes-suara.mjs`.
- `src/gerak.js`: jam animasi, yang bisa dipercepat dan ditahan sekejap waktu ada pukulan. `src/pegas.js`: fisika lapak yang jatuh, truk, lemparan, dan serpihan, dihitung 120 langkah sedetik supaya sama di semua HP. `src/rasa.js`: besar kecilnya guncangan, jeda, dan getar tiap kejadian. Semua efek pukulan lewat sini.
- Fisika dan jeda pukulan: `node sultan-kaki-lima/tools/tes-gerak.mjs`. Tempo permainan: `node sultan-kaki-lima/tools/tes-tempo.mjs`. Keduanya tanpa browser, dan yang kedua dijalankan setelah mengubah angka.
- Tulisan dan tombol di delapan ukuran layar: `node sultan-kaki-lima/tools/tes-layar.mjs [lebarxtinggi ...]`. Awali dengan `SATU=ya LAMA=400` kalau servernya sedang dipakai.
- `tools/keadaan.js` berisi 37 keadaan layar. Setiap menambah tombol atau kejadian, tambahkan keadaannya di sini. `tools/potret-keadaan.mjs` memotretnya, tapi belum pernah dijalankan.

## Tertimpa Tangga

Yang diminta pemilik proyek: ular tangga bernuansa Indonesia yang tidak seperti ular tangga biasa, ada perangnya dan ada lucunya. Gayanya low poly.

Versi lawan bot bisa dimainkan di https://game.kreat.id/tertimpa-tangga/ sejak 27 Desember 2026, sendirian atau bergantian 2 sampai 4 orang di satu HP. Panelnya di halaman depan diizinkan pemilik dan tayang pada hari yang sama. Mode online lewat tautan dipasang pada hari yang sama atas izin pemilik. Gambarnya ada di `tertimpa-tangga/gambar/`.

Judul, cerita, aturan, dan tokohnya usulan Claude dan belum dikonfirmasi.

Pada 27 Desember 2026 rasa main, tampilan tombol, gerak benda, dan susunan papannya diperbaiki dengan empat skill game. Hasilnya sudah tayang. Contohnya `rasa-sebelum-sesudah.jpg`.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, enak tidaknya suara, dan seru tidaknya dimainkan orang.

Ceritanya, tiap 17 Agustus warga Kampung Sukajatuh berebut naik ke puncak bukit demi kipas angin.

### Aturan

- Papannya 45 kotak dalam 9 teras, dengan 5 tangga dan 9 kotak kejutan. Pemainnya selalu empat, dan kursi kosong diisi bot.
- Papannya diacak bertahap, supaya hal baru datang satu per satu. Teras pertama tidak punya tangga. Kejutan di bawah yang ramah, di tengah yang mengajak ribut, dan di atas campuran.
- Ularnya mulai di kotak 30, jadi baru mengejar dari belakang sekitar ronde kedua atau ketiga.
- Tiap giliran pemain melempar tujuh sandal. Yang tengadah dan yang tengkurap dihitung sendiri-sendiri. Satu jumlah dipilih untuk jalan, sisanya menggerakkan ular.
- Pemain paling belakang boleh melempar ulang sekali tiap giliran.
- Ularnya barisan bocah berkepala ular kardus. Yang kena kepalanya digotong ke belakang ekor, lalu barisannya bertambah satu.
- Dua pemain di kotak yang sama perang lewat lomba 17-an: tarik tambang, makan kerupuk, atau gebuk bantal. Yang kalah menggelinding satu teras dan menimpa siapa pun di situ.
- Tangganya licin. Untuk naik satu teras, pemain mengetuk waktu jarumnya di hijau, lalu memilih berhenti atau lanjut. Yang terpeleset balik ke bawah dan diam satu giliran, lalu tangganya pindah.
- Di puncak masih ada tiang pinang dengan tiga pijakan. Yang pertama mengambil kipas angin menang. Tiap ada yang merosot, minyaknya menipis dan tiangnya jadi lebih mudah buat semua orang.

### Kotak kejutan

- Kambing hitam: sial berikutnya pindah ke pemain terdepan.
- Senjata makan tuan: sandalnya melayang ke pemain terdepan, tapi satu dari tiga lemparan balik ke pelemparnya.
- Ada gula ada semut: pemain terdekat ikut ditarik ke kotak yang sama, jadi langsung lomba.
- Malu bertanya sesat di jalan: tanya dulu berarti pasti maju 6 kotak lalu diam satu giliran, sok tahu berarti bisa maju atau mundur.
- Gali lubang tutup lubang: maju 6 kotak sekarang, mundur 8 kotak tiga giliran lagi.
- Katak dalam tempurung: pilihan di lemparan berikutnya tidak kelihatan.

### Tokoh

- Mas Galon: siapa pun yang dia lewati terdorong mundur 3 kotak.
- Bang Ojol: punya 2 liter bensin, dan tiap liter menambah satu langkah.
- Pak RT: lawan yang berhenti di terasnya diam satu giliran. Setelah itu jurusnya istirahat tiga giliran.
- Bocil Layangan: lolos dua kali dari ular, karena bocahnya teman main dia.

### Mode online

- Pembuat meja mengisi nama dan memilih tokoh, lalu mengirim tautan lewat WhatsApp. Temannya membuka tautan, mengisi nama, dan memilih tokoh lain. Tanpa login.
- Dua sampai empat orang. Kursi kosong diisi bot, dan teman yang terlambat bisa menggantikan bot di tengah permainan.
- Server yang mengundi sandal dan menjalankan aturan. HP menjalankan aturan yang sama dari catatan server, jadi papannya selalu sama. Isi kotak kejutan baru dikirim waktu kotaknya diinjak.
- Lomba dimainkan bersamaan di HP masing-masing. Yang dihitung adalah kapan orangnya mengetuk menurut layarnya sendiri, supaya sinyal lambat tetap adil.

Yang dipilih Claude dan belum dikonfirmasi:

- Waktu menjawab 15 sampai 25 detik, dihitung sejak pertanyaannya tampil di HP masing-masing.
- Yang sinyalnya hilang atau pindah aplikasi digantikan bot setelah 12 detik, dan bisa kembali kapan saja.
- Yang dua kali berturut-turut tidak menjawab dimainkan bot sampai dia mengetuk layar.
- Meja yang ditinggal semua orang dihapus setelah setengah jam.

### Rasa main yang dipilih Claude dan belum dikonfirmasi

- Kotak tempat kepala ular akan berhenti ditandai hijau untuk tiap pilihan. Kartunya menyebut jaraknya kalau ularnya tinggal 1 sampai 7 kotak di belakang.
- Sandal bisa dilempar lewat tombol atau disentil ke atas. Kuatnya sentilan hanya mengubah gerakannya, bukan hasilnya.
- Ketukan tepat di tengah hijau mendapat bunyi dan kilau sendiri, tanpa keuntungan apa pun.
- Pukulan mengguncang kamera, menahan gerak sekejap, dan menggetarkan HP. Yang mengenai pemain lain dibuat lebih pelan. Yang paling keras tetap "Sudah jatuh, tertimpa tangga". Semuanya bisa dimatikan lewat "Guncangan dan getar" di menu jeda. Getarnya hanya ada di Android.
- Giliran bot yang tidak menyentuh pemain diputar 1,4 sampai 2 kali lebih cepat. Waktu membacanya tidak ikut dipersingkat.

### Batasan

- Jaket Bang Ojol sengaja ungu, supaya tidak mirip perusahaan ojek mana pun.
- Lagu "Ular Naga Panjangnya" jangan dipakai karena tercatat ciptaan Ibu Sud. Musiknya karangan sendiri.
- Pemilik memutuskan game ini dan Sultan Kaki Lima dibuat dua-duanya. Supaya tidak kembar, di sini Kang Parkir diganti Mas Galon dan dadu diganti lempar sandal.
- Pemain terbelakang yang mengatur arah ular sudah dicoba di simulasi dan tidak membantu mengejar.
- Belum ditemukan game lain berjudul "Tertimpa Tangga" di Google dan Play Store.
- Angka permainan baru ditimbang dengan bot, belum dicoba orang.

### Kode yang sudah ada

- `src/aturan.js` dan `src/bot.js`: aturan dan bot, terpisah dari tampilan. Aturannya menyerahkan kejadian satu per satu dan berhenti saat butuh jawaban pemain, jadi bisa dipakai lagi oleh server online.
- `src/lomba.js`: aturan tiga lomba dan jarum keseimbangan.
- `index.html` dan `src/main.js`: alur gamenya, dari layar judul sampai layar hasil. `?benih=7` mengulang urutan lemparan yang sama, dan `?cepat=3` mempercepat animasinya.
- `src/adegan.js`: papan 3D, kamera, dan animasinya. `src/gelanggang.js`: tempat lomba. Bentuknya ada di `kampung.js`, `tokoh.js`, `boneka.js`, `benda.js`, dan `bentuk.js`.
- `src/hud.js`: panel, sandal, dan tulisan di atas papan. `src/kata.js`: celetukan dan petunjuk. `src/suara.js`: musik dan efek suara, semuanya dibuat dari kode.
- `src/gerak.js`: jam animasi, yang bisa dipercepat dan ditahan sekejap waktu ada pukulan. `src/pegas.js`: fisika tangga yang bergoyang, barisan ular, lemparan, dan tangga roboh, dihitung 120 langkah sedetik supaya sama di semua HP. `src/rasa.js`: besar kecilnya guncangan, jeda, dan getar tiap kejadian. Semua efek pukulan lewat sini.
- `src/arena.js`: layar lomba, dipakai lomba di satu HP maupun lawan orang di HP lain. `src/tanding.js`: lomba yang bisa diputar ulang dari catatan ketukan, dipakai HP dan server.
- `src/langkah.js`: satu permainan sebagai daftar jawaban. Server mencatatnya dan HP memutarnya ulang. Kalau `aturan.js`, `langkah.js`, `lomba.js`, atau `tanding.js` berubah, HP dan server harus dipasang bersamaan.
- `src/online.js`: layar meja, antrean langkah, dan sambungan ulang. `src/sambungan.js`: sambungan ke server. `src/kursi.js`: pembersih nama.
- `server/meja.js`: aturan satu meja online, yaitu siapa yang duduk, siapa yang ditunggu, dan kapan bot menggantikan. `server/server.mjs`: servernya, tanpa pustaka tambahan. Meja disimpan ke berkas, jadi permainan tetap lanjut setelah server dimulai ulang.
- Pasang server online: `bash tertimpa-tangga/server/pasang.sh`. Bagiannya di nginx sudah terpasang. `situs/server/pasang.sh` ikut memperbarui servernya.

### Tes dan alat

- Aturan: `node tertimpa-tangga/tools/tes-aturan.mjs`. Setelah mengubah angka, jalankan juga `node tertimpa-tangga/tools/timbang.mjs` dan `node tertimpa-tangga/tools/tes-tempo.mjs`. Yang kedua menjaga supaya hal baru datang satu per satu dan permainannya tidak berlarut-larut.
- Fisika dan jeda pukulan: `node tertimpa-tangga/tools/tes-gerak.mjs`, tanpa browser.
- Tulisan dan tombol di delapan ukuran layar: `node tertimpa-tangga/tools/tes-layar.mjs`, sekitar setengah menit. Yang dicari tulisan yang terlalu kecil, terpotong, atau saling menutupi. Skrip ini membuka dua browser, jadi jalankan sendirian.
- Sentilan jari, papan ketik, guncangan, dan getar: `node tertimpa-tangga/tools/tes-sentuh.mjs`.
- Lomba: `node tertimpa-tangga/tools/tes-lomba.mjs` menaksir peluang menang orang biasa lawan bot.
- Permainan di browser: `FOTO=tidak node tertimpa-tangga/tools/coba.mjs <folder hasil> [lebar] [tinggi] [benih] [tokoh,tokoh]`. Skrip ini memainkan satu permainan penuh dan mencocokkan papannya dengan aturan, sekitar setengah menit. Tanpa `FOTO=tidak`, tiap jenis layar ikut dipotret.
- Suara: `node tertimpa-tangga/tools/tes-suara.mjs` mengukur apakah ada yang pecah atau terlalu pelan di pengeras suara HP.
- Lomba lewat sinyal lambat: `node tertimpa-tangga/tools/tes-tanding.mjs`, sekitar 5 detik.
- Meja online tanpa browser: `node tertimpa-tangga/tools/tes-online.mjs [aturan|server]`. Tiap bagian sekitar 10 detik, dan keduanya boleh dijalankan bersamaan.
- Dua HP di browser: `node tertimpa-tangga/tools/coba-online.mjs <folder hasil> [lebar] [tinggi] [tamat|putus|pergi|keadaan|potret|potret-main|potret-lomba]`. Papan di kedua HP dicocokkan dengan server di setiap langkah. Tiap bagian selesai dalam semenit kalau servernya lengang. `FOTO=tonton` hanya memotret keadaan yang namanya cocok.
- Setelah memasang: `ALAMAT=https://game.kreat.id/tertimpa-tangga/ node tertimpa-tangga/tools/coba-online.mjs <folder hasil> 390 844 singkat`. Dua HP main beberapa langkah di situs yang tayang, lalu keluar supaya tidak ada meja yang tertinggal. `tes-sentuh.mjs` juga menerima `ALAMAT`.

## Numpang Lewat

Yang diminta pemilik proyek: cara mainnya terinspirasi Dead by Daylight, tapi cepat dan paling lama 10 menit. Hantu dan tokohnya Indonesia, dan suasananya mencekam. Konsep dan judulnya sudah disetujui.

Versi lawan bot yang lengkap ada di https://game.kreat.id/numpang-lewat/ sejak 27 Desember 2026. Panelnya di halaman depan diizinkan pemilik dan tayang pada hari yang sama. Tampilannya ada di `numpang-lewat/gambar/versi-lengkap.jpg`.

Main sebagai hantu selesai dibuat dan dites pada 27 Desember 2026, dan tayang sejak 30 Desember 2026 atas izin pemilik. Tampilannya ada di `numpang-lewat/gambar/main-hantu.jpg`.

Keputusan pemilik setelah melihat prototipenya, 27 Desember 2026: suasananya sudah cukup tapi lebih mencekam lebih bagus. Tingkat sulitnya medium dulu, karena nanti lawannya orang lewat mode online. Suara dikerjakan paling akhir, termasuk tawa kuntilanak yang mungkin dibuat lewat ElevenLabs.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, enak tidaknya suara, dan seram tidaknya buat orang. Bunyi pocong, genderuwo, panci, dan lampu kilat masih sementara.

Ceritanya, mobil travel mogok di kampung yang tidak ada di peta. Penumpangnya harus keluar sebelum ayam berkokok tiga kali, karena setelah itu kampungnya lenyap.

### Urutan pengerjaan yang disetujui

1. Prototipe kejar-kejaran: satu peta, satu pemain, dan kuntilanak yang digerakkan bot. Selesai.
2. Versi lawan bot yang lengkap, dengan tiga hantu dan empat tokoh. Selesai.
3. Main sebagai hantu. Selesai.
4. Online lewat tautan.

### Aturan

- Pemain memilih satu dari empat penumpang. Tiga lainnya digerakkan bot. Hantunya dipilih atau diacak, dan 20 detik pertama dia belum bergerak.
- Nyalakan empat dari enam petromak. Makin banyak yang memompa bersama, makin cepat. Sesekali muncul cincin yang harus diketuk pada waktunya. Kalau meleset, petromaknya meletup dan hantunya datang.
- Setelah itu pukul kentongan di salah satu gapura, tunggu empat detik sampai akarnya lepas, lalu keluar.
- Dorong tuas sedikit untuk jalan tanpa suara, dorong penuh untuk lari.
- Jangkrik berhenti berbunyi kalau hantunya dekat. Tandanya juga ditulis di layar.
- Pagar dan jendela bisa dilompati, dan tumpukan bambu bisa dirobohkan ke arah hantu.
- Sembunyi di lemari, gentong, atau semak, lalu tahan napas waktu dia memeriksa. Selama sembunyi, layarnya mengintip dari celah.
- Sentuhan pertama membuat orang kesambet. Obatnya cuci muka di sumur, atau diobati teman.
- Yang kesambet lalu tersentuh lagi disembunyikan di tempat acak. Temannya mencari sambil memukul panci, dan yang disembunyikan menyahut kalau cukup dekat. Hantunya ikut mendengar.
- Yang disembunyikan bisa lepas sendiri dengan delapan ketukan cincin yang pas. Setelah 50 detik tanpa pertolongan, atau kalau tertangkap lagi sesudahnya, dia gugur.
- Yang gugur jadi kunang-kunang. Dia terbang menembus dinding dan memberi tanda letak hantu serta teman yang hilang.
- Tiga atau empat orang pulang berarti penumpang menang, dua berarti seri, dan kurang dari itu hantunya menang.
- Ayam berkokok di menit 6, 7, dan 8. Tiap kokok hantunya makin cepat. Di kokok ketiga permainan berakhir.
- Penghuni kampung, orang-orang tanpa muka, berdiri di gelap dan menoleh mengikuti pemain. Mereka tidak bisa menyentuh.

### Hantu

- Kuntilanak: terbang melewati pagar dan dinding, tapi jatuh kalau melintasi petromak yang menyala. Tawanya terbalik, kencang berarti jauh dan pelan berarti dekat.
- Pocong: berpindah lewat kebun pisang, menyamar jadi pohon pisang, dan menerkam. Arah terkamannya terkunci sesaat sebelum dia melompat, jadi bisa dihindari dengan berbelok. Pagar memaksanya memutar.
- Genderuwo: menyamar jadi salah satu teman, tapi tidak membawa senter. Dia menerjang dan menghancurkan pagar. Kalau menabrak dinding, dia pusing sebentar. Tandanya bau singkong bakar.

### Tokoh

- Ferdi, sopir travel: memompa petromak sepertiga lebih cepat.
- Yanti, bidan desa: mengobati hampir dua kali lebih cepat.
- Rara, kreator uji nyali: lampu kilat HP-nya menyilaukan hantu, sekali tiap permainan.
- Mbah Karso, tukang pijat: merasakan arah hantu dari jarak 26 meter.

### Main sebagai hantu

- Pemain memilih "Hantu" di layar pilih, lalu salah satu dari tiga hantu. Keempat penumpangnya digerakkan bot.
- Tujuannya kebalikan dari penumpang. Paling banyak satu orang pulang berarti menang, dua berarti seri, tiga atau empat berarti kalah.
- Hantunya bisa berjalan setelah 4 detik dan baru bisa menangkap setelah 20 detik.
- Ada tuas dan dua tombol. Tombol besar isinya berganti: menangkap, memeriksa tempat sembunyi, atau merobek pagar. Tombol kecil untuk jurus.
- Kuntilanak terbang ke arah tuas dan mendarat kalau tombolnya ditekan lagi. Dia jatuh kalau melintasi petromak yang menyala.
- Pocong berubah jadi pohon pisang di mana saja, lalu menerkam dari jauh. Selama menyamar, menahan tuas ke arah kebun memindahkannya ke kebun itu.
- Genderuwo menyamar jadi salah satu penumpang kalau sedang tidak dilihat orang. Kalau sedang dilihat, tombolnya menjadi terjangan.
- Penumpang hanya kelihatan kalau tidak terhalang dinding. Yang lari meninggalkan tapak menyala, dan bunyi keras muncul sebagai riak di tanah serta tanda di pinggir layar.
- Kalau lama tidak bertemu siapa-siapa, hantunya mendapat firasat ke arah orang terdekat.

### Yang dipilih Claude dan belum dikonfirmasi

- Semua aturan main sebagai hantu di atas, termasuk batas menang, seri, dan kalah.
- Di simulasi, pemain hantu menang di sekitar 40% sampai 55% permainan, seri di seperempatnya, dan satu permainan sekitar lima menit. Pemain tiruan yang jago hampir tidak lebih sering menang daripada yang biasa, jadi angka ini perlu dicoba orang.
- Regu bot lebih pintar waktu pemain jadi hantu, supaya tidak terlalu gampang ditangkap.
- Memompa satu petromak butuh 68 detik kalau sendirian. Orang kedua dan seterusnya menambah 65%.
- Satu permainan sekitar empat sampai lima menit di simulasi, dan paling lama delapan menit. Rencananya lima sampai tujuh menit, dan orang biasanya lebih lambat daripada pemain tiruan.
- Di simulasi, pemain lolos di sekitar 50% sampai 75% permainan, tergantung hantunya. Hantunya menang di sekitar 10% sampai 25%.
- Hantu lebih sering mendatangi pemain daripada temannya yang digerakkan bot. Kalau pemain sudah tenang lebih dari 32 detik, dia yang diincar.
- Tiga teman punya kemampuan berbeda-beda: ada yang pemula, ada yang jago.
- Di permainan pertama seseorang, hantunya kuntilanak kalau pilihannya acak. Dia baru bangun setelah satu petromak menyala, atau setelah 45 detik.
- Setelah pemain pulang atau gugur, "Lihat hasil" menghitung sisa permainannya tanpa menunggu.

### Batasan

- Jangan memakai nama, tokoh, generator, kait, atau logo Dead by Daylight.
- Jangan memakai doa, azan, Nyi Roro Kidul, leak, atau lagu "Lingsir Wengi".
- Tanpa darah. Seramnya dari gelap, sunyi, dan suara.
- Hantunya dirancang baru, bukan hantu imut dari Tongkrongan Gaib.
- Muka hantu yang muncul mendadak harus bisa dimatikan di pengaturan. Setelan yang sama juga mematikan senter padam dan penghuni yang muncul di belakang atau di depan celah.
- Kedipan yang memenuhi layar paling banyak tiga kali sedetik, supaya aman buat orang yang peka cahaya.

### Kode yang sudah ada

- `src/angka.js`: semua angka permainan. `src/peta.js`: isi kampungnya, termasuk kebun pisang dan tempat orang disembunyikan.
- `src/aturan.js`, `src/hantu.js`, dan `src/ruang.js`: aturan, otak ketiga hantu, serta tabrakan dan pencarian jalan. Semuanya terpisah dari tampilan, dan keadaan permainannya bisa disimpan sebagai JSON. Pemain selalu orang nomor 0.
- `src/bot.js`: teman yang digerakkan komputer, dipakai juga untuk menimbang angka. Mereka hanya memakai yang bisa diketahui orang.
- `index.html` dan `src/main.js`: alur gamenya, layar pilih, tuas, tombol, dan tulisan. `?benih=7` mengulang susunan yang sama. `?tokoh=rara&hantu=pocong` langsung memilihkan.
- `src/adegan.js`: gambar 3D, senter, kegelapan, dan kamera. Bentuknya ada di `kampung.js`, `tokoh.js`, dan `bentuk.js`.
- `src/penghuni.js`: penghuni kampung. Hanya gambar, jadi tidak mengubah aturan dan tidak perlu dikirim di mode online. `src/tirai.js`: celah tempat sembunyi, dan tangan hantu di pinggir layar.
- `src/kendali.js`: aturan hantu yang digerakkan orang. `src/pemburu.js`: isi tombol, tanda, bunyi, dan pesan waktu pemain jadi hantu. Alamatnya bisa langsung `?sebagai=hantu&hantu=pocong`.
- `src/pilot.js`: orang tiruan yang bermain sebagai hantu, hanya untuk tes dan menimbang angka.
- `src/suara.js`: semua suara, dibuat dari kode. `src/kata.js`: semua kalimat.
- Aturannya selalu berjalan 60 langkah sedetik, dan `adegan.js` menghaluskan gerak di antaranya. Jangan mengubah letak tokoh dari luar `maju()`.

### Tes dan alat

- Aturan: `node numpang-lewat/tools/tes-aturan.mjs [sendiri|regu|hantu|pemburu|kunti|pocong|wowo]`. Empat kelompok pertama selesai dalam sepuluh detik. Yang `pemburu` untuk hantu yang digerakkan orang. Tiga terakhir sekitar 20 detik per hantu, dan dua kelompok boleh dijalankan bersamaan.
- Setelah mengubah angka: `node numpang-lewat/tools/timbang.mjs 24 campur [kunti|pocong|wowo]`, sekitar semenit per hantu. Isi `campur` bisa diganti `pemula`, `biasa`, atau `jago`. Tambahkan salah satu dari tiga kata itu di belakang nama hantunya untuk menimbang main sebagai hantu, misalnya `timbang.mjs 18 campur pocong biasa`.
- Permainan di browser: `FOTO=tidak node numpang-lewat/tools/coba.mjs <folder hasil> [lebar] [tinggi] [benih] [sifat] [hantu] [tokoh]`. Skrip ini memainkan satu permainan penuh dan memeriksa tulisan yang keluar layar atau saling menutupi, sekitar 40 detik. Isi `FOTO` dengan nama keadaan untuk memotretnya, misalnya `FOTO='kejar|sergap'`. Kalau tokohnya diisi `hantu`, skrip ini bermain sebagai hantu.
- Keadaan yang jarang muncul: `node numpang-lewat/tools/potret-keadaan.mjs <awalan berkas> [lebar] [tinggi] [saring]`. Isinya 67 keadaan, yang sisi hantu berawalan `h-`, dan `DAFTAR=ya` menampilkan namanya. Setiap menambah tombol atau kejadian, tambahkan keadaannya di sini.
- Sentuhan jari, pilih tokoh, jeda, layar diputar, dan papan ketik: `node numpang-lewat/tools/tes-sentuh.mjs`, sekitar 40 detik. Untuk sisi hantu: `tes-sentuh-hantu.mjs`. Keduanya boleh bersamaan.
- Suara: `node numpang-lewat/tools/tes-suara.mjs` mengukur apakah ada yang pecah atau terlalu pelan di pengeras suara HP.
- Keras satu sesi penuh: `node numpang-lewat/tools/ukur-sesi.mjs [detik] [benih] [hantu]`. Sasarannya sekitar -18 LUFS, dengan puncak paling tinggi -1 dBTP. Butuh ffmpeg.
- Peta dan irama ketegangan: `node numpang-lewat/tools/ukur-peta.mjs [peta|irama] [banyak] [hantu]`. Jalankan `peta` setelah mengubah `peta.js`, dan `irama` setelah mengubah angka hantu.
- Bentuk tokoh dan hantu dari dekat: buka `numpang-lewat/tools/lihat-model.html?lihat=orang`, `hantu`, atau `muka`.
- Awali `coba.mjs` dan kedua `tes-sentuh` dengan `ALAMAT=https://game.kreat.id/numpang-lewat/` untuk memeriksa yang tayang.

## Monster Kolong

Yang diminta pemilik proyek: game yang memakai kamera, seperti menangkap monster. Konsepnya sudah disetujui. Pemilik juga menanyakan apakah monsternya bisa berhubungan dengan benda di sekitar pemain, jadi pengenal benda ikut dimasukkan ke prototipe.

Prototipe tiga monster selesai pada 27 Desember 2026, tapi baru ada di folder ini. Pemasangannya menunggu izin pemilik, karena butuh satu tambahan di pengaturan nginx. Contohnya `prototipe.jpg` dan `dari-balik-kursi.jpg` di `monster-kolong/gambar/`.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, enak tidaknya suara, dan seru tidaknya menangkap monster di kamar sendiri.

Ceritanya, barang yang sering hilang di rumah dicuri monster kolong. Pemain mendapat selebaran "HILANG", mencari pencurinya lewat kamera belakang, lalu memancingnya masuk kaleng rengginang.

### Aturan

- Sandalung, pencuri sandal sebelah: bersembunyi di balik kursi, sofa, atau tas. Setelah ketahuan dia lari, dan pemain menjaganya di dalam lingkaran sampai capek.
- Korekor, pencuri korek: bersembunyi di balik gelas, botol, atau remote. Dia pemalu dan hanya mendekat kalau HP-nya didiamkan.
- Kaoskuki, pencuri kaus kaki: hanya keluar di tempat gelap. Pemain mengarahkan kamera ke kolong, lalu menarik ujung kaus kakinya dengan mengusap layar ke bawah.
- Penutupnya sama: monsternya mendekati kaleng rengginang, dan pemain menekan lalu menahan layar waktu dia sudah di dalam. Rengginangnya tiga. Kalau habis, dia kabur dan sebagian buruan diulang.
- Kalau bendanya tidak ada, setelah 9 detik muncul tombol "Tidak ada bendanya" dan monsternya keluar dari mana saja.
- Setelah tertangkap, monsternya bisa difoto di kamar pemain. Fotonya bisa disimpan atau dikirim ke teman.

### Yang dipilih Claude dan belum dikonfirmasi

- Judul, cerita, ketiga monster, dan semua angka permainan. Menurut pemain tiruan, satu buruan sekitar 10 sampai 27 detik.
- Bisa dimainkan tanpa kamera. Tempatnya jadi kamar buatan, dan arahnya digeser dengan jari.
- Gambar kamera hanya diolah di HP pemain, tidak dikirim atau disimpan.

### Batasan

- Browser belum bisa membaca bentuk lantai dan ruangan di iPhone. Letak HP dianggap tetap, dan lantainya dianggap 1,3 meter di bawahnya. Jadi monsternya ikut arah HP, tapi tidak ikut kalau pemain berjalan.
- Benda yang dikenali terbatas pada daftar 80 benda umum, dan kadang salah. Karena itu komentarnya memakai "kayaknya".
- Pengenal bendanya sekitar 8 MB, dan baru diunduh setelah pemain memilih memakai kamera. Kalau gagal, gamenya tetap jalan tanpa pengenal benda.
- Pustaka MediaPipe aslinya mengirim data pemakaian ke Google. Di salinan kita bagian itu sudah dimatikan oleh `tools/ambil-pengenal.mjs`, jadi jangan mengganti berkasnya langsung.

### Kode yang sudah ada

- `src/angka.js` dan `src/aturan.js`: angka dan aturan, terpisah dari tampilan. Keadaan permainannya bisa disimpan sebagai JSON.
- `src/indra.js`: kamera, arah HP, dan terang gelapnya kamar. `src/benda.js` dan `src/pengenal.js`: pengenal benda, yang berjalan terpisah supaya gambarnya tidak tersendat.
- `src/adegan.js`: gambar 3D dan animasinya. Bentuknya ada di `monster.js`, `kamar.js`, dan `bentuk.js`.
- `index.html` dan `src/main.js`: alur gamenya. `?benih=7` mengulang urutan yang sama.
- `src/kata.js`: semua kalimat. `src/suara.js`: musik dan efek suara, semuanya dibuat dari kode.
- `server/nginx-monster.conf`: tambahan nginx yang mengizinkan pengenal benda, hanya untuk alamat game ini.

### Tes dan alat

- Aturan: `node monster-kolong/tools/tes-aturan.mjs [pasti|sandal|korek|kaus]`, beberapa detik. Kelompok selain `pasti` menaksir lamanya buruan.
- Permainan di browser: `FOTO=tidak node monster-kolong/tools/coba.mjs <folder hasil> [sandal|korek|kaus|benda|tanpa|izin|layar] [lebar] [tinggi]`. Kamera dan sensornya tiruan. Tiap kelompok selesai dalam semenit, dan dua kelompok boleh dijalankan bersamaan. Isi `FOTO` dengan nama layar untuk memotretnya, misalnya `FOTO='kaleng|foto'`. Awali dengan `ALAMAT=https://game.kreat.id/monster-kolong/` untuk memeriksa yang tayang.
- Suara: `node monster-kolong/tools/tes-suara.mjs` mengukur apakah ada yang pecah atau terlalu pelan di pengeras suara HP.
- Bentuk monster dari dekat: `node monster-kolong/tools/lihat-monster.mjs <folder hasil>`.
- Pasang game ini saja: `bash monster-kolong/server/pasang.sh`. Rilis yang tayang disalin, jadi game lain tidak ikut berubah. Skrip ini juga menambahkan bagian nginx-nya, lalu memeriksa saku.kreat.id dan nutra.kreat.id. Skripnya belum pernah dijalankan.

## Planet Warisan

Yang diminta pemilik proyek:

- gabungan game planet kecil bergaya chibi dan Harvest Moon, dengan unsur Indonesia yang kuat
- fiturnya sangat lengkap, misalnya memancing, memasak, dan pindah planet
- masak dan mancing dilihat dari dekat dan dikerjakan dengan jari, misalnya memasukkan bumbu, memutar kenop kompor, dan mengaduk wajan
- bertani tetap dikerjakan langsung di planet seperti menanam padi, hanya ditambah mencangkul dan seterusnya. Kebun yang dilihat dari dekat sudah dicoba pada 28 Desember 2026 dan tidak disukai pemilik
- lahannya bisa dibuat di mana saja, padi maupun sayur, dan hasilnya untuk dimasak atau dijual ke pasar lewat kurir terbang
- cangkul dan alat lain disimpan di tas, tidak dibawa terus: kapak untuk pohon, alat pemecah batu, joran, dan alat untuk menghancurkan apa pun yang dibangun pemain. Tasnya juga tempat menyimpan barang
- beternak ayam, kambing, dan sapi. Ayam mulai dari telur, lalu jadi anak ayam dan dewasa. Ada jantan dan betina supaya bisa beranak lagi, dan dagingnya bisa dimasak, misalnya ayam goreng. Hewan lain juga begitu
- kandangnya dibangun dulu oleh pemain, dan tiap jenis hewan punya kandang yang berbeda
- dunianya jangan terasa kosong: ada sumber daya yang bisa diambil dan tempat seperti air terjun, sebagai bekal fitur berikutnya
- layarnya bersih, dan tombolnya baru muncul waktu dibutuhkan. Kalau HP-nya dipegang tegak, semuanya cukup dengan jempol kanan. Di layar miring dan komputer, susunan tombolnya boleh seperti semula
- tidak ada tamatnya, jadi pemain terus merawat planetnya
- ada cerita di awal, lalu pemain membentuk planetnya sesuka hati: membangun rumah, mengisi dalamnya, ganti baju, dan beternak
- bisa terbang ke planet orang lain, memamerkan planet ke media sosial, dan bermain bersama: mancing, mengobrol, dan menambang di bulan

Gaya gambarnya komik penuh, dipilih pemilik pada 29 Desember 2026. Tampilannya ada di `komik-planet.jpg`, `komik-orang.jpg`, dan `komik-dekat.jpg` di `planet-warisan/gambar/`, dan penjelasannya di bagian Gaya gambar. Gambar yang lebih lama masih low poly, tapi isinya tetap berlaku: `prototipe.jpg`, `memasak.jpg`, `mancing.jpg`, `bakar.jpg`, `warung.jpg`, `obrolan.jpg`, `pembuka.jpg`, `musim.jpg`, `menghias.jpg`, `ganti-baju.jpg`, `isi-rumah.jpg`, `foto-pamer.jpg`, `kebun.jpg`, `alat.jpg`, `ternak.jpg`, `goreng.jpg`, `alam-liar.jpg`, `satu-jempol.jpg`, `resep-baru.jpg`, `pilih-masakan.jpg`, `tetangga.jpg`, `bulan.jpg`, dan `bengkel.jpg`, folder yang sama. Tombol di planetnya yang terbaru hanya ada di `bulan.jpg`, `bengkel.jpg`, `tetangga.jpg`, `satu-jempol.jpg`, `ternak.jpg`, `alam-liar.jpg`, dan `pilih-masakan.jpg`, sedangkan gambar lain masih memuat susunan lama. Pada 30 Desember 2026 pemilik meminta gamenya masuk halaman depan. Panelnya dan gamenya tayang di https://game.kreat.id/planet-warisan/ pada hari yang sama, atas izin pemilik.

Pemilik mencobanya lewat tautan sementara sejak 28 Desember 2026. Alamatnya tidak ditulis di sini karena repo ini terbuka untuk umum. Tambahkan `?masak`, `?goreng`, `?sambal`, `?kopi`, `?sate`, `?jagung`, `?mancing`, `?bakar`, `?warung`, `?hias`, `?baju`, `?rumah`, `?foto`, `?kebun`, `?alat`, `?ternak`, `?jelajah`, `?tetangga`, `?bulan`, `?musim=salju`, atau `?pembuka` untuk langsung membuka bagiannya di planet percobaan, yang tidak disimpan. Isinya salinan, jadi baru berubah kalau diperbarui.

### Konsep yang disepakati

Disepakati pada 28 Desember 2026, setelah pemilik meminta berhenti menambah fitur dan membahas konsepnya lagi.

Intinya: rawat planet kecil warisan Kakek, bentuk sesukamu, lalu pamerkan dan kunjungi planet teman. Tiap kegiatan harus menghasilkan sesuatu yang bisa dibangun, dipakai, atau dipamerkan.

Keputusan pemilik:

- Kakek merantau, tidak meninggal.
- Bagian online hanya untuk teman yang punya tautannya. Mengobrol dengan orang asing dan jual beli antarpemain tidak dibuat dulu.
- Tumbuk padi ditunda, dan pekerjaan dimulai dari tahap 1 di bawah.
- Tanahnya selalu hijau, dan planetnya berganti musim. Diputuskan pada hari yang sama setelah pemilik mencoba planet yang mulai dari kering dan tidak menyukainya.

Supaya awet dimainkan:

- Tiap hari: bertani, beternak, memancing, dan memasak untuk mendapat uang dan bahan.
- Tiap beberapa hari: membangun atau menghias satu hal.
- Tiap empat hari: musim baru dengan kejadiannya sendiri.
- Sesekali: planet baru, pesta panen, dan kartu pos Kakek.

Cerita pembukanya disetujui pada hari yang sama, dan sekarang sudah bisa dimainkan. Naskahnya di `planet-warisan/contoh/naskah-pembuka.md`, gambarnya `contoh-pembuka-1.jpg` dan `contoh-pembuka-2.jpg` di folder `gambar/`. Singkatnya, paket dari Kakek nyasar sebelas tahun. Pemain terbang naik bajaj ke planetnya yang sawahnya sudah kosong, lalu mengisi buku catatan Kakek.

### Tahap yang disetujui

Urutannya disusun ulang pada 28 Desember 2026, setelah pemilik ingin gamenya lebih mirip Harvest Moon, dan disetujui pada hari yang sama. Fondasi, nasi goreng, memancing, bakar ikan, cerita awal, warung, menghias planet, ganti baju, isi rumah, foto, dan musim sudah selesai sebelumnya.

1. Selesai: bertani, dengan lahan yang bisa dibuat di mana saja.
2. Selesai: tas dan alat. Diminta pemilik pada 29 Desember 2026, setelah tombol Cangkul yang selalu muncul terasa mengganggu.
3. Selesai: ternak, yaitu ayam, kambing, dan sapi, beserta menggoreng dagingnya. Diperluas pemilik pada 29 Desember 2026: mulai dari telur, ada jantan dan betina, bisa beranak, dan bisa jadi bahan masak. Diperluas lagi pada hari yang sama: kandangnya dibangun dulu, dan tiap jenis hewan punya kandangnya sendiri.
4. Selesai: alam liar, yaitu 16 tempat, sungai, dan hasil alam yang bisa dipungut. Diminta pemilik pada 29 Desember 2026 karena dunianya terasa kosong.
5. Selesai: resep baru, yaitu sambal, sate, jagung bakar, dan kopi tubruk. Disetujui pemilik pada 29 Desember 2026.
6. Selesai: tetangga, yaitu jadwal harian, hadiah kesukaan, ulang tahun, dan titipan.
7. Selesai: alat yang bisa ditingkatkan, dan tambang di bulan. Disetujui pemilik pada 30 Desember 2026.
8. Berikutnya: pacaran dan menikah. Pada 30 Desember 2026 pemilik memutuskan keduanya bisa. Usul Claude, pasangannya tokoh baru, karena keempat tetangga lebih cocok jadi bapak-ibu kampung. Usul ini belum dijawab.
9. Perayaan di tiap musim.
10. Online: simpanan di server, main ke planet teman lewat tautan tanpa pemiliknya harus online, lalu mancing dan mengobrol bareng.

Yang belum dapat giliran: tumbuk padi, batik, planet Garam, Kopi, dan Rempah, serta keseimbangan harga. Subagent hanya dipakai kalau pemilik setuju.

### Ukuran planet dan rasa pusing

Pada 28 Desember 2026 pemilik merasa planetnya terlalu kecil dan pusing waktu bergerak, lalu memilih planet yang dua kali lebih besar.

- Jari-jari planetnya `R = 13` di `ruang.js`, dulu 6,5. Halamannya ikut berjauhan. Sisi bawahnya diisi alam liar sejak 29 Desember 2026.
- Kamera berputar paling cepat 0,2 radian sedetik. Batas inilah yang mengurangi pusingnya, jadi jangan dinaikkan tanpa dicoba di HP.
- Simpanan lama dipindahkan ke ukuran baru oleh `lengkapi()`.

### Gaya gambar

Pada 29 Desember 2026 pemilik ingin gambarnya ditingkatkan, lalu membandingkan beberapa gaya pada tokohnya dan pada satu pemandangan. Yang dipilih komik penuh. Perbandingannya ada di `contoh-gaya-*.jpg` dan `contoh-komik-*.jpg` di folder `gambar/`.

- Cirinya: garis tinta di tepi, cahaya dua tingkat dengan batas tegas, bayangan ungu, goresan kuas di tanah, dan arsiran di tempat gelap. Bentuknya bulat, dan pohonnya berdaun kecil.
- Orang, pakaian, tamu, ternak, dan hewan lain bentuknya dibuat ulang. Benda selain itu bentuknya tetap, lalu dihaluskan sendiri waktu gamenya dibuka.
- `?gaya=lama` menampilkan low poly yang lama sebagai pembanding. Planet yang tersimpan tidak berubah.
- Mutunya empat tingkat dan turun sendiri kalau HP-nya kewalahan: 3 lengkap, 2 tanpa goresan kuas dan arsiran, 1 tanpa daun kecil, 0 tanpa garis tinta. `?mutu=0` sampai `3` menguncinya. Tingkatnya diingat di browser, dan lain kali gamenya mulai satu tingkat di atasnya. Kalau semenit lancar, tingkat itu yang dicatat, jadi bisa naik lagi.
- Pada 30 Desember 2026 bebannya diringankan tanpa mengubah tampilannya, karena pemilik merasa gamenya jadi lebih berat. Yang digambar sekarang hanya yang kelihatan. Di kebun, dari sekitar 607 ribu segitiga menjadi 250 ribu, sedangkan gaya lama 286 ribu.
- Menurut mesin tes yang tidak punya kartu grafis, satu gambar di kebun jadi sekitar 40% lebih cepat, tapi masih sekitar 1,4 kali gaya lama. Beratnya di HP sungguhan belum diketahui.
- Layar "Memuat" baru dibuka sesudah bentuknya halus dan gambar pertamanya jadi.

### Aturan di planet

- Satu hari paling lama tiga menit, dan harinya tidak ada batasnya. Matahari mengelilingi planet, jadi selalu ada sisi siang dan sisi malam.
- Awan diikat dengan tali, lalu ditarik sambil berjalan. Awan yang penuh lebih berat dan menetes sepanjang jalan.
- Awannya minum sendiri di atas air. Kolam surut setelah satu kali isi penuh, sedangkan danau di balik gunung tidak pernah habis.
- Padi yang cukup air tumbuh setiap pagi dan matang setelah empat hari.
- Kalau jemuran tetangga kehujanan, pemiliknya melempar sandal ke awan dan sebagian airnya tumpah. Yang sedang bepergian lari pulang dulu.
- Tidur di depan rumah langsung membawa pemain ke pagi berikutnya.
- Tiga padi bisa dimasak jadi nasi goreng di dapur samping rumah, dicampur paling banyak tiga macam sayur dari kebun. Masakannya dibawa ke tetangga, dan tetangga yang marah jadi reda.
- Kalau bahannya cukup untuk lebih dari satu masakan, dapurnya menanyakan dulu mau memasak apa: nasi goreng, gorengan daging, sambal, atau kopi tubruk. Panggangannya juga begitu, untuk ikan, sate, atau jagung.
- Di ujung dermaga danau, tombolnya menjadi Mancing. Sambil memegang joran, pemain bisa memancing dari tepi mana saja di danau, telaga, laguna, dan kaki air terjun. Mulai hari kedua pemain diberi tahu soal dermaga ini.
- Panggangan ikannya di tepi danau, di sebelah dermaga. Satu ikan dari tas jadi satu ikan bakar, yang dibawa ke tetangga seperti nasi goreng.

- Warung Kakek ada di antara kebun dan pos ronda. Mulai hari kedua petunjuknya mengajak mancing sekali kalau dagangannya masih sedikit, lalu ke warung.

### Bertani di planet

Pada 28 Desember 2026 pemilik meminta lahannya bisa dibuat di mana saja, termasuk untuk padi, lalu ditanami sesuai bibitnya. Hasilnya untuk bahan masak atau dijual ke pasar lewat kurir terbang.

- Lahannya dibuat sendiri. Ambil cangkul dari tas, berdiri di rumput mana pun, tahan Cangkul, dan empat ayunan membuat satu petak. Sambil menahan, pemain boleh berjalan supaya petak sebelahnya ikut jadi. Petak yang berdekatan merapat ke barisannya.
- Bayangan petak di tanah menunjukkan tempat yang akan dicangkul. Yang tidak bisa hanya air, jalan setapak, depan pintu, dan tempat yang sudah ada isinya.
- Paling banyak 64 petak. Petak bisa dijadikan rumput lagi, dan tanaman yang salah bisa dicabut, lewat palu, tombol kecil Petak, atau lembar bibit.
- Semua petak sama, jadi padi hanyalah salah satu bibit. Kakek meninggalkan 16 petak sawah dan dua petak singkong yang siap dicabut. Petak yang ditanami padi berubah jadi sawah berair.
- Urutannya: tahan Cangkul, ketuk Bibit untuk memilih, tahan Tanam, lalu tahan Siram. Semuanya dikerjakan di planet dengan tombol besar yang isinya berganti menurut petak yang diinjak.
- Sayur disiram dengan gembor atau dihujani awan, sedangkan padi hanya lewat awan. Yang tidak disiram hanya layu dan terlambat tumbuh, tidak pernah mati.
- Panennya cukup dilewati. Tanahnya tetap gembur, jadi bisa langsung ditanami lagi.
- Kadang tumbuh rumput liar atau datang ulat, tapi tidak di padi. Tahan Cabut atau Usir. Petak sayur yang tidak pernah telantar panennya lebih banyak dan disebut lebat. Rumput liar di petak kosong membuat tanahnya keras lagi.
- Satu tahanan membereskan beberapa pekerjaan berturut-turut. Hanya menanam yang selalu butuh tekanan baru, karena bibitnya dibayar.
- Ada padi dan 12 sayur atau buah, tiga tiap musim. Kembang: kangkung, bawang merah, dan tomat. Kemarau: jagung, cabai, dan semangka. Hujan: singkong, kacang tanah, dan terong. Salju: wortel, kol, dan stroberi.
- Bibit padi gratis dan ada di semua musim kecuali salju. Bibit lain hanya dijual di musimnya, seribu sampai 5 ribu rupiah sepetak, dan enam yang pertama gratis dari Kakek. Yang sudah tertanam tetap tumbuh di musim berikutnya, kecuali di musim salju, waktu tanaman musim lain tidur.
- Kangkung, tomat, cabai, terong, dan stroberi berbuah beberapa kali. Singkong tidak perlu disiram. Harga cabai berubah tiap hari.
- Mulai hari ketiga petunjuknya mengajarkan bertani satu per satu: panen, pilih bibit, tanam, buat lahan baru, siram, lalu kirim. Yang membuat lahan lebih dulu juga boleh.
- Dengan papan ketik: tahan Spasi untuk bekerja, dan E untuk mengganti bibit atau membuka lembar petaknya.

### Tas dan alat

- Tangan pemain kosong sejak awal. Alatnya lima: Cangkul, Kapak, Beliung, Palu, dan Joran. Yang dipilih dibawa di tangan, dan gambarnya tampil di tombolnya.
- Di HP yang dipegang tegak hanya ada satu tombol tas. Cara memakainya ada di bagian Kendali.
- Di layar miring dan komputer, tombol Alat membuka deretan alatnya dan tombol Tas membuka lembarnya. Memilih alat tidak menghentikan permainan.
- Menanam, menyiram, mencabut rumput liar, dan memanen tidak perlu alat. Gembor keluar sendiri.
- Alat yang tidak dipakai 45 detik masuk tas sendiri.
- Kapak menebang pohon: tiga sampai lima ayunan, lalu pohonnya roboh dan jadi satu sampai tiga kayu. Tunggulnya tumbuh jadi pohon lagi setelah tiga sampai lima hari. Pohon yang ditanam pemain sama saja.
- Beliung memecah batu jadi batu bangunan, kadang berisi batu akik yang laku 8 ribu rupiah di pasar. Tiap pagi muncul dua batu baru, paling banyak 16.
- Hutannya di sisi bawah planet, dan lembah batunya di sebelahnya. Pohon di tempat lain juga bisa ditebang, termasuk pinus dan bambu di hutannya sendiri.
- Palu membongkar yang dibuat pemain: lahan, hiasan, boneka salju, dan tunggul. Tanamannya tercabut dulu, baru lahannya jadi rumput. Hiasan masuk tas utuh dan bisa dipasang lagi. Tunggul yang dibongkar jadi satu kayu, dan pohonnya tidak tumbuh lagi di situ.
- Bangunan Kakek tidak bisa dirusak alat apa pun.
- Yang akan kena ditandai lingkaran di tanah, merah kalau memegang palu. Satu ketukan satu ayunan, dan ditahan berarti mengayun terus sampai selesai.
- Lembar Tas berisi alat, hasil kebun, hasil alam, hasil ternak, ikan, masakan, kayu, batu, dan hiasan. Satu ketukan menjelaskan gunanya, lalu tombol di bawahnya memakai alatnya atau memasang barangnya. Hias planet, Foto, dan Peta juga dibuka dari sini.
- Lima belas barang di Hias planet bisa dibeli dengan kayu dan batu sebagai ganti uang, misalnya bangku 6 kayu dan saung 24 kayu 6 batu. Gentong dibuat dari 3 tanah liat. Kalau bahannya cukup, bahan yang dipakai lebih dulu.
- Mulai hari kedelapan pemain diajak mengambil kapak sekali, dan mulai hari kesembilan mengambil beliung.
- Dengan papan ketik: 1 sampai 5 mengambil alat, 0 menyimpannya, dan T membuka Tas.

### Alam liar

- Sisi bawah dan samping planet berisi 16 tempat: Padang Kembang, Kebun Teh, Telaga Teratai, Air Terjun, Hutan, Kebun Kopi, Beringin Tua, Lembah Batu, Candi Lumut, Ladang Matahari, Pemandian Hangat, Savana, Hutan Pinus, Hutan Bambu, Kawah, dan Laguna.
- Dari kaki air terjun mengalir sungai sampai ke laguna. Sungainya hanya bisa diseberangi lewat dua jembatan bambu, dan telaganya lewat titian yang membelah balainya. Jalan setapak menghubungkan semuanya.
- Waktu satu tempat pertama kali didatangi, namanya muncul bersama coretan Kakek, dan pemain mendapat 2 ribu rupiah. Kalau ke-16 tempatnya ketemu, tambah 20 ribu.
- Mulai hari kedua petunjuknya mengajak ke satu tempat baru, paling banyak sekali sehari, sesudah pekerjaan lain beres dan selama masih sempat.
- Ada 11 hasil alam yang dipungut dengan melewatinya: jamur, madu, kopi, jeruk limau, jahe, rebung, kelapa, kerang, tanah liat, pucuk teh, dan bunga teratai. Semuanya tumbuh atau ada lagi dua sampai empat hari kemudian, dan hasilnya dua kali lipat di musimnya. Selama musim salju tanamannya tidak tumbuh.
- Hasilnya laku di pasar lewat Kang Asep. Jamur dan rebung juga bisa dicampur ke nasi goreng, dan tanah liat dibuat gentong.
- Tombol Peta di lembar Tas membuka Peta Kakek: daftar tempat yang sudah ketemu, isinya, dan berapa yang siap dipungut. Ketuk satu tempat, lalu panahnya menuntun sampai tiba. Rumah, warung, dan dermaga sudah ada sejak awal.
- Berendam tiga detik di Pemandian Hangat membuat jalan pemain 15% lebih cepat sampai harinya berganti.
- Awan bisa minum di kaki air terjun, telaga, dan laguna, dan ketiganya tidak pernah habis. Petunjuknya hanya mengarah ke air terjun kalau jelas lebih dekat daripada danau.
- Rusa, bangau, lebah, dan burung camar hanya pemandangan. Rusanya lari kalau didekati. Suara air terjun, sungai, dan ombak makin keras kalau didekati.
- Lahan, hiasan, dan kandang tetap bisa dibuat di sekitarnya. Menurut hitungan tes, hampir 60% daratan masih bisa dijadikan lahan, dan tanah lapang terbesar ada di antara hutan dan sungai.
- Simpanan lama: petak dan barang yang kebetulan ada di tempat barunya digeser ke tanah kosong terdekat, atau masuk tas kalau tidak kebagian. Pemainnya diberi tahu sekali.

### Ternak

- Tiap jenis punya kandangnya sendiri, dan harus dibangun dulu. Kandang ayam berupa rumah panggung kecil berpagar bambu, muat 8 ekor. Kandang kambing panggung beratap rumbia dengan tangga, muat 5. Kandang sapi yang paling besar, terbuka di depan, muat 4.
- Kakek meninggalkan bahan kandang ayam di sebelah rumah, beserta satu induk ayam bernama Kremes yang mengerami tiga telur. Tiga hari kemudian menetas dua betina dan satu jantan. Mulai hari keempat pemain diajak mendirikan kandangnya, lalu memberi makan.
- Membangun: berdiri di dekatnya, lalu tahan tombol Bangun. Palunya keluar sendiri, tanpa memilih alat. Kandang ayam butuh 8 ketukan, kambing 11, sapi 14, dan bentuknya bertambah sedikit demi sedikit. Boleh berhenti di tengah jalan.
- Kandang berikutnya dipilih dari lembar Kandang, lalu Bangun kandang, atau dari laci Kandang di Hias planet. Tempatnya bebas. Dibayar dengan uang (30, 55, dan 90 ribu rupiah) atau kayu dan batu (10 dan 2, 18 dan 4, 28 dan 10).
- Kandang kambing lalu kandang sapi disarankan sekali, di pagi pertama uang atau bahannya cukup. Hewannya baru bisa dibeli kalau kandangnya sudah jadi.
- Siangnya hewan ada di halaman berpagar, dan malamnya naik ke kandangnya untuk tidur. Pagarnya bisa dilompati pemain. Pemain yang berdiri di tengah pintu disenggol pelan oleh hewan yang mau lewat.
- Kandang bisa dipindah beserta isinya lewat Hias planet. Yang masih ada penghuninya tidak bisa disimpan atau dibongkar.
- Ada ayam, kambing, dan sapi, masing-masing empat corak. Semuanya tumbuh dari kecil, remaja, lalu dewasa, dan badannya membesar sedikit tiap hari. Ayam dan kambing dewasa sesudah empat hari makan, sapi enam hari.
- Dikerjakan langsung di planet dengan tombol besar: Pakan, Kandang, Perah yang ditahan satu setengah detik, Elus, lalu Lihat. Satu taburan pakan untuk semua hewan di dekatnya. Telur di sarang terambil sambil lewat.
- Pakan didapat dari jerami waktu memanen padi, dari rumput liar yang dicabut, atau dibeli di kandang, 10 pakan 5 ribu rupiah.
- Yang tidak diberi makan hanya berhenti tumbuh, bertelur, dan memberi susu. Hewannya tidak pernah sakit atau mati.
- Yang diberi makan dan dielus bertambah sayang, paling banyak lima hati. Yang sudah sayang mengikuti pemain.
- Ayam betina bertelur tiap pagi. Telurnya bisa dijual, atau ditetaskan dari lembar Kandang kalau di kandang itu ada induk, dan ada jago dewasa. Dua malam kemudian keluar anaknya. Jantan atau betinanya baru ketahuan waktu remaja.
- Kambing dan sapi betina memberi susu tiap pagi. Kalau hatinya sudah dua dan ada jantan dewasa, dia bisa dijodohkan. Kambing bunting tiga malam dan kadang beranak dua, sapi empat malam.
- Corak anaknya ikut induk atau bapaknya, dan sesekali muncul corak lain. Semua corak yang pernah dipunyai tercatat di Buku ternak.
- Anak hewan bisa dibeli dan hewan bisa dijual lewat Kang Asep. Tiap hari dijual dua corak untuk tiap jenis, dan coraknya berganti.
- Yang sudah dewasa bisa dijadikan daging: ayam satu, kambing tiga, sapi enam. Selalu ditanya dulu, dan yang terlihat hanya kepulan bulu, tanpa darah.
- Nama hewannya bisa diganti, paling panjang 12 huruf.
- Telur yang dierami juga memakai tempat, dan yang bunting memakai dua. Kalau penuh, bangun kandang sejenis satu lagi. Paling banyak 30 hewan di seluruh planet.
- Palung yang dipasang di dekat kandang memberi makan sendiri tiap pagi dari pakan di tas.
- Simpanan lama tidak kehilangan apa pun: tiap jenis hewan yang sudah dipunyai langsung mendapat kandang yang sudah jadi.

### Menjual ke pasar

- Peti kirimannya ada di sebelah kebun Kakek. Tombol Kirim membuka lembarnya, lalu pemain memilih apa saja dan berapa yang dijual. Isian awalnya menyisakan padi dan satu dari tiap sayur yang bisa dimasak.
- Kurirnya Kang Asep, naik motor terbang berkeranjang bambu. Dia mendarat di sebelah peti, barangnya melompat ke keranjang, dan uangnya langsung dibayar. Sekitar delapan detik dari dipanggil sampai pulang.
- Selama itu pemain bebas berjalan. Kalau ditinggal tidur atau gamenya ditutup, uangnya tetap sampai.
- Kurirnya bisa dipanggil berkali-kali sehari.

### Cerita pembuka

- Diputar sekali, waktu pemain baru menekan Main. Lamanya sekitar 40 detik sampai semenit, dan tidak ada yang bisa gagal.
- Urutannya: tarik lakban, ambil kunci, putar kunci tiga kali, dorong tuas ke TERBANG, belok melewati bulan, lalu mendarat dan membuka buku catatan.
- "Lewati" selalu ada dan langsung membawa pemain ke Hari 1.
- Ceritanya bisa ditonton lagi lewat "Cerita awal" di layar judul. Planet pemain tidak ikut berubah.
- Waktu memilih "Mulai dari awal", planet lama baru dihapus sesudah ceritanya selesai atau dilewati.
- Tanpa jari pun bisa: tahan Spasi sampai ke tombol terakhir.

### Musim

- Ada empat musim: kembang, kemarau, hujan, lalu salju. Masing-masing empat hari, dan planet baru mulai di musim kembang.
- Musim kembang: pohonnya berbunga, dan tiap pagi tumbuh beberapa kembang liar. Dipetik dengan melewatinya, lalu dikasih ke tetangga dengan tombol Kasih. Tiap tetangga mau menerima satu sehari, dan hatinya bertambah. Tanaman hiasan yang sudah besar menambah kembangnya.
- Musim kemarau: tanahnya tetap hijau, tapi kolamnya lebih cepat surut dan jemuran lebih tahan air. Sekali sehari ada layangan putus. Kalau terkejar, dapat 4 ribu rupiah.
- Musim hujan: tiap pagi hujan turun sekitar 20 detik dan menyiram semua petak. Sesudahnya sebagian petak padi kebanjiran dan airnya disedot pakai awan. Petak yang dibiarkan hanya terlambat tumbuh. Ujung pelanginya berisi 5 ribu rupiah.
- Musim salju: tanah dan atap memutih, kolamnya beku, dan padinya tidur. Danau tetap cair. Masakan hangat laku 3 ribu lebih mahal di warung. Dua bola salju yang sudah besar jadi boneka salju kalau dipertemukan, paling banyak tiga, dan meleleh waktu musimnya habis. Bola yang tersangkut di antara dua bangunan mengecil sampai lolos.
- Nama musimnya muncul di layar pagi waktu baru berganti. Bola di pojok atas ikut berganti musim, dan sisa harinya ditulis di menu jeda.
- Langit, cahaya, ucapan tetangga, dan bunyinya ikut berganti. Begitu juga pemandangan di luar warung, dermaga, panggangan, dapur, dan rumah.

### Memasak nasi goreng

- Urutannya: masukkan bumbu, ulek, nyalakan kompor, tuang minyak, tumis, pecahkan telur dan masukkan nasi, beri kecap, aduk, cetak di piring, lalu hias.
- Kalau di tas ada sayur kebun, lembar "Tambah campuran?" muncul dulu. Paling banyak tiga macam, dari sembilan tanaman dan dua hasil alam: kangkung, bawang merah, tomat, jagung, cabai, kacang tanah, terong, wortel, kol, jamur, dan rebung. Potongannya dituang ke wajan sesudah bumbunya harum, lalu kelihatan di piring dan di piring yang dibawa di planet.
- Tiap sayur menaikkan harga jualnya 2 sampai 4 ribu rupiah. Dengan dua macam atau lebih, tetangga yang diberi lebih senang.
- Isi wajannya butiran yang punya berat, jadi mengaduk dan menyentil gagang wajan benar-benar memindahkannya. Bintangnya dihitung dari rata tidaknya kecap, matangnya nasi, yang gosong, dan yang tumpah.
- Kenop bisa diputar jari kedua sambil mengaduk. Sesekali angin dari jendela membesarkan apinya.
- Selama memasak, planetnya berhenti. Berhenti di tengah jalan tidak menghabiskan bahan, sedangkan yang hangus menghabiskannya.
- Jari hantu menunjukkan gerakannya sampai pemain pernah melakukannya dua kali, atau kalau pemain lama diam.

### Menggoreng daging

- Untuk ayam goreng, kambing goreng, dan empal. Dilihat dari dekat seperti memasak nasi goreng, di dapur yang sama.
- Urutannya: gosok bumbu kuning, ungkep sampai tutupnya bergetar, panaskan minyak, goreng, tiriskan dengan menggoyang saringan, lalu hias.
- Panas minyaknya dites dengan mencelupkan sendok kayu. Dagingnya diturunkan pelan, karena yang dijatuhkan membuat minyaknya menyiprat.
- Tiap potong punya dua sisi yang matang dan gosong sendiri-sendiri. Diketuk untuk dibalik, dan ditarik ke saringan untuk diangkat. Yang masih mentah ditolak.
- Potongan yang bergetar mau meletup. Menahan layar menutup wajannya supaya aman.
- Satu piring memakai satu daging, tanpa padi. Berhenti di tengah jalan tidak menghabiskan dagingnya, sedangkan yang hangus menghabiskannya.
- Hasilnya bisa dibawa ke tetangga atau dijual di warung, dan tiap jenis punya tempat sendiri di raknya.

### Sambal, kopi, sate, dan jagung bakar

Keempatnya dilihat dari dekat dan dikerjakan dengan jari. Berhenti di tengah jalan tidak menghabiskan bahan. Kopi, sate, dan jagung bisa hangus kalau ditinggal, dan bahannya ikut habis.

- Sambal memakai dua cabai, dan boleh ditambah paling banyak tiga dari tomat, bawang merah, jeruk limau, dan kacang tanah. Urutannya: tarik tangkai cabainya, ulek sampai lumat, lalu cicip dan tambah garam, gula merah, atau jeruk limau sampai pas.
- Sekali mengulek jadi satu sampai tiga wadah menurut bintangnya, ditambah satu kalau tambahannya dua macam atau lebih. Sambalnya masuk tas, tidak dibawa di tangan.
- Selama ada sambal di tas, gorengan daging, ikan bakar, dan sate berikutnya otomatis ditemani satu wadah. Harganya naik 3 ribu rupiah dan tetangga lebih senang. Sambalnya juga laku 5 ribu di warung.
- Kopi tubruk memakai satu biji kopi, dan boleh ditambah satu dari madu, susu, jahe, atau kelapa. Urutannya: sangrai sambil diaduk, ketuk tampahnya waktu warnanya pas, tumbuk menurut iramanya, tuang airnya tanpa meluap, aduk, lalu tutup.
- Kopinya bisa diantar, dijual, atau diminum sendiri lewat Tas. Yang diminum membuat bertani, menebang, memecah, membangun, dan memerah lebih cepat 15, 25, atau 35 persen menurut bintangnya, sampai harinya berganti. Pak Ujang paling senang diberi kopi.
- Sate memakai satu daging, dan kacang tanah bisa jadi bumbunya. Urutannya: tusuk empat potong sekali tarik sebanyak empat tusuk, bakar sambil dibalik, celup ke kecap sekali, lalu siram bumbunya. Baranya dikipas kalau redup.
- Jagung bakar memakai satu jagung. Urutannya: kupas kelobotnya, bersihkan rambutnya, bakar sambil diputar, pilih mentega, pedas manis, atau keju, lalu oleskan.
- Bahannya bisa ditanam, dipungut, atau diberi tetangga. Mulai hari ketiga petunjuknya mengajak mencoba tiap resep sekali, paling banyak satu resep sehari, kalau bahannya sudah ada.
- Lembar kiriman menyisakan dua cabai serta satu kopi, jeruk limau, jahe, dan kelapa, supaya tidak ikut terjual.

### Memancing

- Urutannya: pasang umpan, lempar, tunggu lalu sentak, tarik-menarik, dan serok.
- Tarik jari ke bawah untuk melempar. Makin panjang tarikannya, makin jauh jatuhnya. Kail yang jatuh di teratai nyangkut.
- Ikannya mencium umpan dulu. Kalau disentak sebelum pelampungnya tenggelam, ikannya kaget dan pergi.
- Waktu ikannya tenang, putar gulungannya. Waktu dia lari, berhenti menggulung dan tarik joran ke arah sebaliknya. Senar yang terlalu kencang bisa putus, dan yang terlalu kendur membuat ikannya lepas.
- Ada enam ikan: mujair, nila, lele, gurame, gabus, dan ikan mas. Tiap ikan punya umpan kesukaan. Lele lebih sering muncul malam hari, dan ikan besar tinggal lebih ke tengah. Kadang yang terkail sandal jepit.
- Ikan yang lepas tidak merugikan apa-apa. Yang didapat masuk tas, dan ukuran terpanjangnya dicatat.
- Selama memancing, planetnya berhenti.

### Membakar ikan

- Urutannya: pilih ikan, gosok sisiknya, iris tiga garis, kipas baranya, panggang, lalu peras jeruk limau. Lele tidak bersisik, jadi yang digosok lendirnya.
- Tiap sisi ikan matang, terolesi, dan gosong sendiri-sendiri. Bumbu dioleskan ke sisi atas, lalu ikannya dibalik supaya bumbunya mengilap kena bara.
- Gagang ditarik sedikit ke atas untuk mengintip bagian bawah, dan ditarik terus untuk membalik. Ditarik ke bawah berarti diangkat. Yang masih mentah ditolak.
- Bara yang redup dikipas lagi, sedangkan yang terlalu panas membuat gosong. Kipasnya bisa digerakkan jari kedua.
- Sesekali lemaknya menyambar jadi api. Angkat ikannya sebentar sampai apinya padam.
- Berhenti di tengah jalan tidak menghabiskan ikan, sedangkan yang hangus menghabiskannya. Selama membakar, planetnya berhenti.

### Jaga warung

- Tombol Warung membuka lembarnya dulu: uang pemain, banyaknya pembeli yang menunggu, tombol "Buka warung", dan daftar yang bisa dibenahi.
- Yang dijual hanya isi tas dan masakan yang sedang dibawa: beras dari padi, ikan mentah, sambal, nasi goreng, gorengan daging, ikan bakar, sate, jagung bakar, dan kopi tubruk. Masakan yang bintangnya lebih banyak lebih mahal.
- Urutannya: tarik kerainya, lalu untuk tiap pembeli ambilkan pesanannya, timbang atau bungkus, dan beri kembalian.
- Beras dituang dengan menahan layar sampai jarum timbangannya di hijau. Yang kebanyakan diambil lagi sedikit.
- Ikan dan masakan dibungkus: lipat kertasnya dari kiri dan kanan, lalu tarik karetnya sampai hijau dan lepas.
- Kembaliannya disusun dengan mengetuk uang di kaleng. Kadang koin seribunya habis, jadi diganti permen.
- Tetangga kadang minta ngebon. Pemain mencoret buku bon untuk mengizinkan, atau mengetuk papan tunai untuk menolak. Bonnya dilunasi waktu warungnya didatangi lagi besok, dengan tambahan seribu.
- Pembeli yang dilayani cepat dan rapi memberi tip. Barang tidak pernah hilang karena salah ambil atau salah hitung.
- Sehari ada tiga pembeli, dan yang belum dilayani menunggu sampai hari berganti. Tamunya datang dari Planet Kopi, Garam, Rempah, dan Bulan naik bajaj.
- Uangnya dipakai membenahi warung: cat, bangku, kaleng kerupuk, lampu, dan papan nama. Bangku, lampu, dan papan nama masing-masing menambah satu pembeli sehari. Hasilnya langsung kelihatan di planet.
- Berhenti di tengah jalan tetap menghitung pembeli yang sudah selesai. Selama jaga warung, planetnya berhenti.

### Menghias planet

- Dibuka lewat Tas, lalu Hias planet. Mulai hari keempat pemain diajak memakainya sekali, karena Kakek menitipkan bibit dan sebuah obor di tas.
- Ada 24 barang dalam empat kelompok: kandang, tanaman, hiasan, dan jalan. Harganya dari seribu sampai 90 ribu rupiah.
- Barangnya diketuk atau ditarik dari laci, digeser ke tempatnya, diputar, lalu dipasang. Baru dibayar waktu Pasang ditekan.
- Batu pijak, pagar bambu, dan teh-tehan dipasang dengan menggeser jari di tanah. Satu goresan bisa diurungkan sekaligus, dan uangnya kembali.
- Menggeser tanah memutar planetnya, dan dua jari memperbesar. Selama menghias, planetnya berhenti.
- Barang tidak bisa ditaruh di air, di atas petak, di jalan masuk, atau menumpuk barang lain. Alasannya ditulis di layar.
- Barang yang sudah terpasang diketuk untuk dipindahkan. Yang disimpan masuk tas dan bisa dipasang lagi tanpa membayar.
- Tanaman mulai dari kecil dan besar setelah dua sampai lima hari. Yang sudah besar menambah kembang liar di musim kembang.
- Obor, saung, dan gapura menyala di malam hari.
- Tetangga memuji barang baru di dekat tempatnya, paling banyak sekali sehari. Enam pujian pertama tiap tetangga menambah hatinya.
- Dengan papan ketik: panah menggeser, R memutar, Enter memasang, Delete menyimpan, dan Escape membatalkan.

### Ganti baju

- Lemari Kakek ada di halaman depan rumah, karena tidak muat lewat pintu. Mulai hari kelima pemain diajak ke sana sekali.
- Di depan lemari, orangnya terlihat dari dekat dan bisa diputar dengan jari. Mengetuk bagian badannya membuka laci yang cocok.
- Pakaiannya diketuk atau ditarik ke badan. Semua yang dimiliki bisa diganti warnanya tanpa membayar.
- Ada 44 pakaian, 8 gaya rambut, 7 warna rambut, dan 5 warna kulit. Rambut, kulit, dan sepuluh pakaian gratis sejak awal, termasuk batik, sarung, dan peci Kakek.
- Yang dijual boleh dicoba dulu. Kalau tidak dibeli, pakaiannya kembali ke lemari waktu selesai.
- Dua belas pakaian tidak dijual dan didapat dari bermain. Contohnya daster dari Bu Tuti, topi koki dari nasi goreng tiga bintang, topi pancing dari empat jenis ikan, mahkota kembang dari delapan kembang yang dipetik, dan kupluk dari boneka salju pertama. Syaratnya ditulis di lemari.
- Tombol Acak memilihkan setelan dari yang sudah dimiliki.
- Bajunya ikut terlihat di planet, dan lengannya ikut terlihat waktu memasak, memancing, membakar, dan jaga warung. Kain dan sarung membuat langkahnya lebih kecil, tapi tidak lebih lambat.
- Tetangga mengomentari pakaian yang baru dilihatnya, paling banyak sekali sehari. Lima komentar pertama tiap tetangga menambah hatinya.
- Dengan papan ketik: panah memutar orangnya, Enter memakai, dan Escape menutup lemari. Selama di depan lemari, planetnya berhenti.

### Isi rumah

- Tombol Masuk muncul di depan pintu rumah Kakek. Malam hari tombol besarnya tetap Tidur, dan Masuk menjadi tombol kecil di sebelahnya. Mulai hari keenam pemain diajak masuk sekali.
- Rumahnya sebelas tahun tidak dibuka. Urutannya: geser daun jendela, usap sarang laba-laba, sapu lantainya, lalu buka kardus Kakek yang berisi radio dan kaleng biskuit.
- Sesudah bersih, ketuk lantai untuk berjalan dan ketuk barang untuk memakainya: duduk, berbaring, menyalakan lampu atau radio, memukul gong, dan seterusnya. Tiap barang punya bunyi dan cerita sendiri.
- Berbaring di dipan malam hari lalu mengetuk Tidur membawa pemain ke pagi berikutnya, tetap di dalam rumah.
- Tombol Tata rumah membuka laci. Barangnya diketuk atau ditarik ke dalam ruang, digeser, diputar, lalu dipasang. Baru dibayar waktu Pasang ditekan.
- Barang yang sudah terpasang ditarik langsung ke tempat baru, diketuk untuk diputar, atau ditarik ke laci supaya masuk gudang. Yang ada di atas meja ikut pindah bersama mejanya.
- Ada 53 barang dalam empat kelompok: perabot, barang kecil, hiasan dinding, dan alas lantai. Harganya 3 sampai 65 ribu rupiah.
- Enam barang tidak dijual. Empat kiriman tetangga yang hatinya cukup, piala dari lima jenis ikan, dan kursi goyang dari Kakek kalau rumahnya sudah "Betah sekali".
- Pigura bisa diisi foto dari album. Yang baru dipasang langsung berisi foto terbaru, dan diketuk untuk menggantinya.
- Dinding dan lantainya bisa diganti, masing-masing lima corak. Coraknya dilihat dulu sebelum dibayar.
- Rumahnya bisa diperluas dua kali, seharga 60 dan 140 ribu rupiah.
- Tingkat betah naik dari jumlah barang yang berbeda: Sepi, Lumayan, Betah, Betah sekali, dan Rumah idaman. Yang sudah dicapai tidak pernah turun.
- Di tingkat Lumayan, kucing bernama Oyen ikut tinggal. Dia berjalan-jalan di dalam rumah, dan dari planet kelihatan duduk di samping pintu.
- Mulai tingkat Betah, tiap hari ada satu tetangga yang bertamu dan memuji satu barang baru. Enam pujian pertama tiap tetangga menambah hatinya.
- Selama di dalam rumah, planetnya berhenti.
- Dengan papan ketik: panah berjalan atau menggeser, R memutar, Enter memasang, Delete menyimpan, Spasi memakai yang terdekat, dan Escape mundur.

### Foto untuk dipamerkan

- Dibuka lewat Tas, lalu Foto. Mulai hari ketujuh pemain diajak memakainya sekali. Selama memotret, planetnya berhenti.
- Pemain berpose di tempatnya berdiri. Menggeser layar mengelilinginya, dan dua jari memperbesar. Tombol Jauh memotret seluruh planet dari angkasa.
- Ada 15 pose dan 9 raut muka. Pose pamer masakan dan pamer ikan baru terbuka setelah pemain pernah memasak dan memancing.
- Tetangga yang hatinya minimal satu mau diajak, begitu juga Oyen kalau sudah tinggal di rumah. Mereka berdiri di kiri dan kanan pemain, melewati tempat yang tertutup benda atau air.
- Cahayanya bisa dipilih: sekarang, pagi, siang, senja, atau malam. Ukurannya empat: Feed 4:5, Story 9:16, Kotak 1:1, dan Lebar 16:9.
- Fotonya keluar seperti polaroid dan timbul sendiri dalam dua detik lebih. Dikibaskan dengan jari supaya lebih cepat.
- Sesudah itu fotonya dihias: 11 bingkai, tulisan yang mengikuti isi fotonya atau ditulis sendiri sampai 40 huruf, dan paling banyak 12 stiker. Stiker digeser, ditarik gagangnya untuk membesarkan dan memutar, dan ditarik keluar untuk dibuang.
- Bagikan membuka menu berbagi di HP, jadi bisa langsung ke WhatsApp atau Instagram. Kalau HP-nya tidak bisa, yang ada hanya Unduh. Alamat gamenya belum ditulis di foto.
- Tiap foto masuk album di browser pemain, paling banyak 40. Kalau penuh, yang paling lama terhapus, kecuali yang sedang dipajang di rumah.
- Kakek menitip satu foto sekali waktu, misalnya bareng Bu Tuti atau pos ronda malam hari. Tulisannya menyala hijau kalau yang kelihatan sudah pas.
- Foto yang pas bisa dikirim ke Kakek. Paginya datang kartu pos dari tempat dia singgah, berisi cerita, hadiah bingkai atau stiker, dan titipan berikutnya. Kartunya diketuk untuk dibalik.
- Setelah 12 titipan, permintaannya diacak dan tidak ada habisnya. Hadiahnya 10 ribu rupiah tiap foto. Air terjun, candi, beringin, dan mercusuar ikut diminta kalau pemain sudah pernah ke sana.
- Dengan papan ketik: panah memutar kamera atau menggeser stiker, Spasi menjepret, R memutar stiker, + dan - mengubah besarnya, Delete mencopotnya, dan Escape mundur.

### Tetangga

- Keempat tetangga punya urusan masing-masing. Paginya di rumah, siangnya ke warung, danau, kebun, Padang Kembang, Kebun Teh, atau Telaga Teratai, sorenya bertamu, dan malamnya pulang. Jadwalnya berulang tiap empat hari.
- Yang sedang berjalan berhenti sebentar kalau didekati. Di musim hujan mereka menunggu hujannya reda dulu, dan yang kehujanan di jalan memakai payung daun pisang.
- Kalau dua tetangga bertemu di dekat pemain, obrolan mereka kedengaran.
- Tombol besarnya jadi Sapa, bergambar muka orangnya. Lembarnya berisi sapaan hari itu, hati, ulang tahun, tiga barang kesukaan, masakan kesukaan, dan titipannya.
- Beri hadiah: pilih satu barang dari tas, sekali sehari untuk tiap orang. Kesukaannya menambah tiga hati, yang disukai dua, yang biasa satu, dan yang kurang cocok tidak menambah.
- Kesukaan yang belum diketahui tertulis "Belum tahu". Ketahuannya dengan mencoba, atau dibocorkan tetangga lain waktu disapa. Bu Nining yang paling sering.
- Masakan kesukaan: Bu Tuti sate, Bu Nining jagung bakar, Bu Ratmi ikan bakar, dan Pak Ujang kopi.
- Tiap tetangga berulang tahun sekali dalam 16 hari, satu orang tiap musim. Sehari sebelumnya dan paginya ditulis di layar pagi. Di rumahnya ada tumpeng dan bendera, dan sorenya semua datang.
- Hadiah, masakan, atau kembang di hari itu menambah lima hati lagi. Balasannya kenang-kenangan untuk menghias planet: jemuran kecil, teropong, perahu, atau kentongan. Tahun berikutnya amplop 10 ribu rupiah.
- Titipan: mulai hari keempat ada tetangga yang minta dicarikan barang, dibuatkan masakan, atau diantarkan bungkusan ke tetangga lain. Yang diminta hanya yang sudah bisa didapat pemain.
- Titipan paling banyak dua sekaligus dan waktunya enam hari. Yang terlambat dicari sendiri oleh orangnya, tanpa mengurangi hati. Bungkusan tidak ada batas waktunya, dan menolak juga tidak apa-apa.
- Kalau barangnya sudah cukup, tombol besar di dekat orangnya menjadi Serahkan. Upahnya langsung dibayar, dan hatinya bertambah.
- Tanda di atas kepala: balon untuk cerita, tanda seru untuk titipan, dan kado untuk ulang tahun.
- Tombol Tetangga di lembar Tas membuka daftar keempatnya, tempatnya sekarang, dan titipannya. Tunjukkan jalannya membuat panahnya mengikuti orang itu sampai ketemu.
- Dengan papan ketik: Spasi memakai tombol besar, dan E menyapa kalau tombol besarnya sedang dipakai yang lain.

### Bajaj Kakek dan bulan

- Bajaj Kakek mogok di sebelah kiri rumah. Mulai hari kesepuluh pemain diajak mengumpulkan 6 kayu dan 4 batu untuk membetulkannya. Sesudah itu tombolnya menjadi Terbang, dan petunjuknya mengajak ke bulan dua hari sekali selama masih ada alat yang bisa ditingkatkan.
- Boleh ke bulan kapan saja. Selama di sana, waktu di planet berhenti. Kendali, tas, dan tombol besarnya sama, dan beliungnya langsung di tangan.
- Batunya 18 dan terisi lagi tiap hari planet. Batu tembaga bisa langsung dipecah, perak butuh beliung tembaga, dan kristal butuh beliung perak. Yang masih terlalu keras diberi tahu butuh beliung apa.
- Ada sembilan tempat: tempat mendarat, Bengkel Ucup, Rumah Nini Anteh, Lembah Tembaga, Kawah Perak, Sisi Gelap, Laut Tenang, Satelit Tua, dan Balik Bulan. Namanya muncul bersama coretan Kakek waktu pertama kali didatangi.
- Nini Anteh menenun di bulan, dan kucingnya, Candramawat, tiap hari duduk di satu batu. Kalau didekati dia lari pulang, dan batunya pasti berisi satu kristal. Sesudah tiga kali ketemu, Nini memberi kain Tenun bulan untuk dipajang di rumah.
- Sekali sehari satu meteor jatuh tidak jauh dari pemain. Isinya perak, dan bisa dipecah dengan beliung apa pun.
- Helm toples didapat waktu pertama kali mendarat. Di bulan dipakai otomatis, dan di planet bisa dipilih di lemari.
- Pulangnya lewat bajaj yang sama. Yang keluar ke layar judul atau menutup gamenya di bulan dianggap sudah pulang, dan hasilnya tetap di tas.
- Bijihnya bisa dijual lewat Kang Asep, tapi lembar kirimannya tidak pernah memilihkannya sendiri. Dengan bijih juga bisa dibuat tiga hiasan: gong tembaga, patung kucing perak, dan lampu kristal.
- Di bulan belum bisa memotret, menghias, atau membuka Peta.

### Meningkatkan alat

- Bengkel Ucup di bulan menempa enam alat: beliung, cangkul, gembor, kapak, palu, dan joran. Tiap alat punya tiga tingkat: tembaga, perak, dan kristal. Sekali ketuk langsung ditempa.
- Biayanya 5 tembaga dan 8 ribu rupiah, 6 perak dan 25 ribu, lalu 4 kristal dan 60 ribu.
- Beliung memecah batu yang lebih keras. Cangkul membuat petak dengan tiga, dua, lalu satu ayunan. Gembor membasahi dua, empat, lalu sembilan petak sekali siram.
- Kapak butuh pukulan lebih sedikit. Palu membangun kandang lebih cepat. Senar joran lebih kuat dan ikannya lebih besar.
- Kapak dan beliung kristal memberi satu hasil lebih banyak dari tiap pohon dan batu.
- Bentuk dan warna alatnya ikut berganti di tangan, di tombol, dan di Tas.

### Mengobrol dengan tetangga

- Tetangga yang punya cerita baru diberi tanda balon di atas kepalanya. Dekati, lalu ketuk Ngobrol. Masakan yang sedang dibawa tetap didahulukan.
- Tiap tetangga paling banyak satu cerita sehari. Sebagian baru muncul kalau hatinya cukup, atau setelah pemain memasak, memancing, atau membasahi jemuran. Sandal jepit dari danau juga ada ceritanya.
- Jawaban pemain bisa diingat dan disebut lagi di cerita berikutnya. Hadiahnya kecil: hati, bahan masakan, atau awan yang terisi penuh.
- Tiap tetangga punya satu cerita yang memberi bahan resep: Bu Tuti daging ayam dan kacang tanah, Bu Nining jagung, Bu Ratmi cabai, dan Pak Ujang biji kopi. Mulai hari ketiga petunjuknya mengajak mendatangi mereka, paling banyak satu orang sehari.
- Yang ditutup di tengah jalan dianggap belum selesai, jadi ceritanya bisa diulang.

### Simpanan pemain

- Planetnya disimpan di browser tiap lima detik, dan tiap pagi dibuat satu cadangan. Kalau simpanannya rusak, cadangan itu yang dipakai dan pemainnya diberi tahu.
- `?masak`, `?goreng`, `?sambal`, `?kopi`, `?sate`, `?jagung`, `?mancing`, `?bakar`, `?warung`, `?hias`, `?baju`, `?rumah`, `?foto`, `?kebun`, `?alat`, `?ternak`, `?jelajah`, `?tetangga`, `?bulan`, `?musim`, dan `?pembuka` tidak menyentuh planet yang tersimpan. Sebelum 28 Desember 2026 siang, `?masak` dan `?mancing` menimpanya.
- Kalau planetnya dibuka di dua tab, yang terakhir dimainkan yang berhak menyimpan.
- Kalau HP-nya menolak menyimpan, pemain diberi tahu supaya tidak menutup halamannya dulu.
- Menambah isi keadaan cukup menulis nilai awalnya di `mulai()`. Kalau arti isinya berubah, naikkan `VERSI`, tambahkan satu langkah di `NAIK` pada `aturan.js`, dan simpan satu contoh versi lamanya di `tools/simpanan/`.
- Album fotonya disimpan terpisah di IndexedDB, karena gambarnya terlalu besar untuk simpanan biasa. Kalau HP-nya menolak, fotonya tetap bisa dibagikan dan pemain disuruh mengunduhnya.
- Simpanannya bisa hilang kalau pemain menghapus data browser atau berganti HP. Belum ada cara memindahkannya.

### Kendali

Disusun ulang pada 29 Desember 2026, karena pemilik merasa layarnya terlalu ramai dan ingin bermain dengan jempol kanan saja.

HP yang dipegang tegak:

- Di atas hanya ada bola musim, planet kecil yang berputar. Matahari dan bulannya mengikuti waktu di tempat pemain berdiri, dan isinya ikut hujan, salju, kelopak, atau daun kering. Mengetuknya membuka menu jeda, yang memuat hari, musim, uang, dan setelan.
- Berjalan: geser jempol di mana saja, termasuk mulai dari atas tombol besar. Tuasnya baru kelihatan waktu digeser.
- Bekerja: tahan tombol besar. Sambil menahan, geser jempolnya untuk bekerja sambil berjalan. Tombolnya hanya ada kalau ada yang bisa dikerjakan.
- Alat: tahan tombol tas, geser ke alatnya, lalu lepas. Kalau hanya diketuk, kipas alatnya tetap terbuka untuk dipilih. Alat yang sedang dipegang dipilih lagi untuk menyimpannya.
- Ketuk tombol tas dua kali untuk membuka lembar Tas. Dari situ juga ke Hias planet dan Foto.
- Petunjuknya muncul di sebelah bola sekitar enam detik, lalu sembunyi selama pemain berjalan dan kembali waktu dia diam.
- Semua lembar naik dari bawah, dan mengetuk di luarnya menutupnya.
- Pemain baru hanya melihat jari yang menggeser sampai dia berjalan sebentar. Tombol lainnya datang sesudah itu.
- Memakai dua tangan tetap bisa.

Layar miring dan komputer: susunan lama dengan tuas di kiri, tombol di kanan, serta hari, padi, dan jeda di atas. Hanya jamnya yang diganti bola musim.

Di semua layar:

- Hujan, Tidur, dan semua pekerjaan bertani ditahan. Menebang, memecah, dan membongkar bisa diketuk satu-satu atau ditahan. Setelan "Tombol cukup diketuk" di menu jeda mengubahnya jadi ketuk, supaya bisa dimainkan satu tangan.
- Ketukan yang sangat singkat atau sedikit terlalu cepat tetap dihitung.
- Nama tombol papan ketik (Spasi, E, T, dan angka alat) hanya muncul waktu papan ketiknya dipakai.

### Yang dipilih Claude dan belum dikonfirmasi

- Kendali satu jempol: bola yang sekaligus tombol jeda, kipas alat, lamanya petunjuk tampil, dan pelajaran pertamanya. Banyaknya padi, masakan, dan ikan tidak lagi tertulis di layar tegak, jadi dilihat di lembar Tas.
- Nama keempat tetangga (Bu Tuti, Bu Nining, Bu Ratmi, dan Pak Ujang) serta 18 ceritanya. Di dalamnya sudah disinggung bajaj ke planet lain dan pesta panen, yang belum dibuat.
- Urutan dan lama musimnya, isi tiap musim, dan hadiahnya. Sebelas bintang di jalan waktu terbang hanya berbunyi, tanpa hadiah.
- Semua angkanya, letak dapur, dermaga, dan panggangan, urutan memasak, memancing, membakar, dan jaga warung, jenis ikan, serta ucapan tetangga dan pembeli.
- Bertaninya: ke-12 tanaman beserta harga dan umurnya, bibit padi yang gratis, membuat lahan tanpa membayar, batas 64 petak supaya gambarnya tetap ringan, padi yang hanya bisa disiram awan, dan bergesernya semua ajakan lain satu hari.
- Semua angka tas dan alat: banyaknya ayunan, kayu, dan batu, lamanya pohon tumbuh lagi, batu akik, 45 detik sebelum alatnya masuk tas sendiri, serta ajakan di hari kedelapan dan kesembilan. Kayu dan batu belum bisa dijual, dan isi tas tidak ada batasnya.
- Alam liarnya: ke-16 tempat beserta nama, letak, dan coretan Kakeknya, ke-11 hasil alam beserta harga, musim, dan lama tumbuhnya, hadiah menemukannya, dan gentong dari tanah liat. Berendam yang membuat jalan lebih cepat juga usulan Claude.
- Mengikuti petunjuknya, orang tiruan menemukan hampir satu tempat sehari, dan semuanya ketemu sekitar hari ke-20.
- Dari hasil alamnya, kerang, pucuk teh, dan bunga teratai baru bisa dijual. Selebihnya sudah dipakai di masakan atau untuk membuat gentong.
- Keempat resep barunya: urutan memasaknya, banyak bahannya, harganya, dan sambal yang otomatis menemani masakan. Begitu juga kopi yang mempercepat kerja, empat cerita yang memberi bahannya, dan urutan ajakannya.
- Mengikuti petunjuknya, orang tiruan mencoba keempat resepnya antara hari ke-4 dan ke-10. Penghasilan warungnya naik sekitar seperlima.
- Menurut orang tiruan, sambal dibuat sekitar 20 detik, kopi 30 detik, jagung 20 sampai 30 detik, dan sate 30 sampai 45 detik. Yang biasa saja hampir selalu mendapat tiga bintang, jadi mungkin terlalu gampang.
- Kandangnya: bentuk dan ukuran ketiganya, harganya, banyaknya ketukan, urutan sarannya, dan bahan kandang ayam yang gratis dari Kakek.
- Semua angka ternak: harga, lama tumbuh, hati, pakan, tempat di kandang, dan banyaknya daging. Begitu juga nama-nama hewannya, coraknya, dan urutan isi tombol besarnya.
- Menjadikan daging tanpa darah, dan hewan yang tidak pernah mati.
- Kegiatan menggorengnya: urutannya, satu daging tanpa padi, harganya di warung, dan ajakan menggoreng sekali sehari kalau ada daging.
- Menurut orang tiruan, satu piring gorengan sekitar 40 sampai 60 detik. Yang biasa saja mendapat tiga bintang di 57 dari 60 percobaan, jadi mungkin terlalu gampang. Yang ceroboh hampir selalu mendapat satu bintang.
- Susu baru dipakai di kopi. Telur di nasi goreng juga belum diambil dari ternak.
- Kang Asep dan motornya, kiriman tanpa batas sehari, serta paling banyak tiga sayur di satu nasi goreng beserta tambahan harganya. Hasil kebun belum bisa dijual di warung.
- Harga jual dan harga membenahi warung. Orang tiruan yang hanya mengikuti petunjuk mendapat sekitar 21 sampai 22 ribu rupiah sehari dari warung, ditambah 6 sampai 10 ribu dari pasar dengan 19 petak, atau sampai 24 ribu dengan 30 sampai 45 petak. Dia membenahi yang pertama di hari ketiga, dan warungnya selesai dibenahi sekitar hari ke-18 sampai ke-20.
- Menurut orang tiruan, 30 petak masih bisa diurus dalam sehari bersama kegiatan lain, dan dia sempat tidur di 16 dari 18 hari.
- Uangnya hanya ditulis di lembar warung, di menu jeda, dan waktu baru didapat, supaya papan atasnya tidak penuh di HP yang sempit.
- Memancing dan membakar belum dibatasi per hari. Yang membatasi uangnya adalah banyaknya pembeli.
- Daftar barang hiasan beserta harganya, isi titipan Kakek, dan ajakan menghias di hari keempat. Dengan penghasilan orang tiruan tadi, saung dan gapura setara sekitar dua hari kerja.
- Paling banyak 150 barang terpasang, supaya gambarnya tetap ringan di HP.
- Hiasan yang bukan tanaman belum ada gunanya selain dipandang dan dipuji tetangga.
- Daftar pakaian, harganya (2 sampai 18 ribu rupiah), syarat hadiahnya, letak lemari, dan ajakan di hari kelima. Pakaian belum ada gunanya selain dipandang dan dikomentari.
- Kerbaunya pindah ke tepi depan sawah, karena di tempat lama dia menutupi pemain yang sedang ganti baju. Pohon dan bangunan juga tidak bisa ditaruh tepat di depan lemari.
- Daftar isi rumah beserta harganya, syarat hadiahnya, urutan bersih-bersih, ajakan di hari keenam, kucing, dan tamunya. Isi rumah belum ada gunanya selain dipakai, dipandang, dan dipuji tamu.
- Orang tiruan yang membenahi warung dulu baru mengisi rumah sampai di tingkat Betah pada sekitar hari ke-20 dan Rumah idaman pada sekitar hari ke-35. Ini diatur waktu harganya diseimbangkan.
- Isi dan syarat bagian foto: pose, bingkai, stiker, 12 titipan Kakek dengan urutannya, upah 10 ribu, ajakan di hari ketujuh, dan tulisan bercandanya. Belum ada cap alamat di fotonya.
- Caping digantung di tiang dekat pintu selama di dalam rumah, karena dari atas dia menutupi seluruh orangnya.
- Menurut orang tiruan, satu pembeli dilayani sekitar 10 sampai 17 detik.
- Menurut orang tiruan, sekali memancing sekitar 20 detik dan hampir selalu dapat ikan. Yang terus menggulung waktu ikannya lari putus senarnya di 7 dari 10 kali.
- Menurut orang tiruan, satu ikan dibakar sekitar 30 sampai 45 detik. Yang biasa saja mendapat tiga bintang di hampir 9 dari 10 percobaan, jadi mungkin masih terlalu gampang. Yang tidak pernah membalik ikannya selalu hangus.
- Tetangganya: jadwal dan tempat singgahnya, kesukaan masing-masing, hari ulang tahun, kenang-kenangan, upah dan batas waktu titipan, serta semua sapaan dan obrolannya. Berteman saja, tanpa pacaran.
- Hati tetangga berguna untuk membuka cerita, mengajak berfoto, dan mendapat kiriman isi rumah. Orang tiruan yang tiap hari mengurus tetangga sampai di lima hati antara hari ke-30 dan ke-40, dan mendapat sekitar 3 ribu rupiah sehari dari titipan. Yang rajin berkunjung mendengar semua ceritanya dalam sekitar delapan hari.
- Sawahnya masih gampang. Orang tiruan yang ceroboh pun panennya sama dengan yang rapi. Ini diatur waktu harganya diseimbangkan.
- Bulannya: ceritanya, kesembilan tempat dan coretan Kakeknya, bajaj yang mogok beserta bahannya, ajakan di hari kesepuluh, waktu planet yang berhenti, banyaknya batu, meteor, serta Ucup. Nini Anteh dan Candramawat diambil dari dongeng Sunda.
- Alat yang ditempa: tiga tingkatnya, gunanya, dan biayanya. Ketiga hiasan dari bijih dan Tenun bulan juga usulan Claude.
- Menurut orang tiruan, kunjungan pertama ke bulan sekitar semenit dan berikutnya 20 sampai 40 detik. Yang membatasinya uang, bukan bijih. Beliungnya paling tinggi di hari ke-12, sedangkan alat lain rata-rata baru perak di hari ke-24.

### Yang belum pernah dicoba

HP sungguhan, Safari di iPhone, enak tidaknya suara, lancar tidaknya gaya komik di HP murah, dan seru tidaknya dimainkan orang.

### Batasan

- Jangan memakai nama atau tokoh Harvest Moon.
- Yang diminta di awal hanya modul yang dipakai planetnya. Kegiatan dari dekat, isi rumah, dan foto baru diunduh waktu dibuka, dan `situs/tools/bangun.mjs` menghitung sendiri mana yang mana.

### Kode di planet

- `src/angka.js`, `src/peta.js`, dan `src/ruang.js`: angka permainan, isi planet, dan hitungan di permukaan bola.
- `src/aturan.js`: aturan, terpisah dari tampilan. Berjalan 60 langkah sedetik, dan keadaannya bisa disimpan sebagai JSON. Bahan disimpan di `tas`, piring yang dibawa di `masakan`, catatan masakan di `resep`, catatan ikan di `ikan`, serta uang di `uang` dan `warung`. `lengkapi()` memperbarui simpanan lama, jadi setiap menambah isi keadaan, nilai awalnya cukup ditulis di `mulai()`.
- `src/musim/`: musimnya. `aturan.js` (musim hari ini, kembang, layangan, hujan dan banjir, bola salju) dan `kata.js` dites tanpa browser. `isi.js` bentuk bendanya, `gambar.js` cuaca dan kejadiannya. Keadaannya di `musim`, dan angkanya di `MUSIM` pada `angka.js`.
- `src/musim/bahan.js`: warna tanah, pohon, dan atap ikut musim lewat kartu grafis, jadi bentuknya tidak dihitung ulang. Benda baru di luar ruangan dibuat dengan `rakitMusim()`, dan di kegiatan dari dekat dengan `benda(fn, { musim: JENIS.hijau })`.
- `src/alat/`: tas dan alat. `aturan.js` (memegang, mencari sasaran, mengayun, membongkar) dan `kata.js` dites tanpa browser. `isi.js` bentuk alat, kayu, batu, dan tunggulnya, dan `tas.js` deretan alat serta lembar Tas. Keadaannya di `alat`, dan angkanya di `ALAT` pada `angka.js`.
- `src/alam/`: pohon dan batu yang bisa ditebang dan dipecah. `aturan.js` dites tanpa browser, dan `gambar.js` menggambar semuanya sekaligus tiap jenis, termasuk pohon yang roboh. Yang di luar layar tidak digambar, lihat `diLayar` di `adegan.js`. Letak awalnya `POHON` dan `BATU` di `peta.js`, keadaannya di `alam`, dan angkanya di `ALAM`. Bentuk alat dan tunggul dari dekat: `tools/lihat-alat.html?lihat=ikon` atau `tunggul`.
- `src/jelajah/`: alam liarnya. `aturan.js` (menemukan tempat, memungut, peta, berendam, dan suara air) dan `kata.js` dites tanpa browser. `isi.js` bentuk tempat, hasil alam, dan hewannya, `gambar.js` yang bergerak (air, uap, rusa, burung) serta hasil alamnya sekaligus tiap jenis, dan `lembar.js` lembar Peta. Keadaannya di `jelajah`, dan angkanya di `JELAJAH`, `HASIL`, dan `BAHAN` pada `angka.js`.
- Letaknya di `peta.js`: `HALAMAN` (tengah tiap tempat), `BENDA`, `ALUR` dan `JEMBATAN` (sungai), `JALUR` (jalan setapak), dan `TITIK` (hasil alam). `BASAH` memuat semua air, dan `LIAR` daftar tempat yang datang belakangan. Setelah mengubahnya, jalankan `tes-jelajah.mjs`, karena di sana diperiksa apakah semua tempat dan hasil alam masih bisa dicapai.
- Menambah hasil alam: satu isian di `HASIL` dan `BAHAN`, letaknya di `TITIK`, bentuknya di `tumbuhan`, `ditas`, dan `IKON` pada `isi.js`, lalu namanya di `kata.js` dan `src/kebun/kata.js`. Menambah tempat: letaknya di `HALAMAN` dan `BENDA`, namanya di `TEMPAT` pada `aturan.js` dan `kata.js`, dan gambarnya di `GAMBAR` pada `lembar.js`. Periksa di `tools/lihat-jelajah.html?lihat=benda`, `hasil`, `hewan`, atau nama satu bentuk.
- `src/tetangga/`: tetangganya. `aturan.js` (jadwal, berjalan, hadiah, ulang tahun, titipan, sapaan) dan `kata.js` dites tanpa browser. `jalan.js` mencari jalan di sela bangunan dan air, `letak.js` menjawab di mana seseorang sekarang, `isi.js` bentuk bawaannya, `gambar.js` geraknya, dan `lembar.js` lembarnya. Keadaannya di `tetangga`, dan angkanya di `WARGA`, `SELERA`, `JADWAL`, dan `TITIPAN` pada `angka.js`.
- Tetangganya bepergian, jadi letaknya selalu ditanyakan ke `di()` di `letak.js`. `TETANGGA` di `peta.js` hanya letak rumahnya, dan tempat singgahnya di `SINGGAH`. Setelah mengubah salah satunya, jalankan `tes-tetangga.mjs`, karena di sana semua jalannya dicoba.
- Barang baru yang bisa dititipkan butuh satu kalimat di `ALASAN` pada `src/tetangga/kata.js`.
- `src/bulan/`: bulannya. `peta.js` (letak tempat, bangunan, kawah, dan tinggi tanahnya), `aturan.js` (batu, kucing, meteor, ajakan), dan `kata.js` dites tanpa browser. `isi.js` bentuk bendanya, `adegan.js` gambar 3D dan langitnya, `lembar.js` lembar bengkel dan bajaj, dan `suara.js` bunyi serta musiknya. Keadaannya di `bulan`, dan angkanya di `BULAN` dan `BATU_BULAN` pada `angka.js`.
- Berangkat dan pulang ada di `aturan.js` planet (`berangkat`, `pulang`, `tempa`), dan `terbang()` di `main.js` mengurus layarnya. Adegan, bentuk, dan suaranya baru diunduh waktu terbang, atau sehari sebelum pemain diajak ke sana. Bulannya sebesar planet, jadi hitungan di `ruang.js` tetap berlaku.
- `src/alat/tingkat.js`: tingkat tiap alat, biayanya, dan pengaruhnya. Angkanya di `TINGKAT` pada `angka.js`, dan keadaannya di `alat.tingkat`. Bentuk alat di tiap tingkat ada di `src/alat/isi.js`, dan gembornya di `src/kebun/isi.js`.
- `src/baju/kaca.js`: kaca helm toples. Dipisah karena bening, sedangkan bentuk lain digabung jadi satu bahan.
- `src/jempol.js`: aturan satu jempol dan arah kipas alat, tanpa layar. `main.js` menyambungkannya ke layar, dan `body.jempol` di `index.html` memuat semua gaya layar tegaknya.
- `src/bola.js`: bola musim. Digambar di kanvas yang sama sesudah planetnya, tepat di letak tombol `#bola`. Bentuknya dari dekat di semua musim dan waktu: `tools/lihat-bola.html`.
- `src/petak.js`: bentuk dan letak petak di permukaan bola, yaitu merapatkan petak baru, mencari petak yang diinjak, dan memeriksa yang bertumpuk.
- `src/kebun/`: bertaninya. `aturan.js` (membuat dan meratakan lahan, bibit, menyiram, gulma dan ulat, panen, peti, kurir) dan `kata.js` dites tanpa browser. `isi.js` bentuk tanaman, tanah, dan alatnya, `gambar.js` menggambar semua petaknya sekaligus tiap jenis, dan `kurir.js` Kang Asep beserta motornya. Petaknya di `petak`, kurirnya di `kurir`, dan selebihnya di `kebun`. Angkanya di `LAHAN`, `KEBUN`, `TANAMAN`, dan `KURIR` pada `angka.js`.
- `src/ternak/`: ternaknya. `aturan.js` (tumbuh, makan, telur, susu, beranak, jual beli, daging, dan geraknya) dan `kata.js` dites tanpa browser. `isi.js` bentuk hewan dan bendanya, `gambar.js` menggambar semuanya sekaligus tiap corak, dan `lembar.js` lembar Kandang, satu hewan, Beli hewan, Bangun kandang, dan Buku ternak. Keadaannya di `ternak`, dan angkanya di `TERNAK`, `HEWAN`, `CORAK`, dan `BAHAN` pada `angka.js`.
- Kandangnya barang hiasan biasa di `hias.taruh`, ditambah `bangun` (ketukan yang sudah masuk, kosong kalau sudah jadi) dan `telur`. Denahnya di `DENAH` pada `angka.js`: pagar, lantai, tangga, pintu, dan tempat tidur. `src/ternak/kandang.js` menghitung letaknya dan jalan lewat pintu serta tangganya, dan `bangunan.js` bentuknya di tiap tahap. Setelah mengubah denah, jalankan `tes-ternak.mjs` dan lihat `tools/lihat-ternak.html?lihat=kandang` serta `bangun`.
- Menambah corak: satu isian di `CORAK`, warnanya di `isi.js` dan `src/gaya/hewan.js`, lalu nama dan ceritanya di `kata.js`. Periksa di `tools/lihat-ternak.html?lihat=ayam`, `kambing`, `sapi`, `gerak`, `hasil`, atau `benda`.
- `src/masakan/`: daftar semua masakan, dipakai dapur, panggangan, tas, warung, foto, dan piring yang dibawa. `aturan.js` (bahan, harga, tambahan, sambal yang menemani, ajakan, dan kopi yang diminum) dan `kata.js` dites tanpa browser. `isi.js` bentuk piringnya di planet, di tombol, dan di warung. Angkanya di `SAJIAN` dan `HARGA` pada `angka.js`, dan kopi yang diminum di `minum`.
- `src/sambal/`, `src/kopi/`, `src/sate/`, dan `src/jagung/`: keempat resep baru, dengan susunan yang sama seperti kegiatan dari dekat lainnya. Tepi danaunya dari `src/bakar/tepi.js`.
- Menambah masakan: satu isian di `MASAKAN` pada `src/masakan/aturan.js`, harganya di `HARGA`, nama dan kalimatnya di `kata.js`, dan bentuk piringnya di `isi.js`. Sesudah itu kegiatannya didaftarkan di `KEGIATAN` dan `KERJANYA` pada `main.js`.
- `src/goreng/`: menggoreng daging, dengan susunan yang sama seperti kegiatan dari dekat lainnya. Ruangan dapurnya diambil dari `src/masak/dapur.js`. Bentuk potongan daging dan alatnya: `tools/lihat-goreng.html?lihat=daging` atau `benda`.
- Menambah tanaman: satu isian di `TANAMAN`, bentuk dan `IKON`-nya di `isi.js`, dan namanya di `kata.js`. Kalau bisa dimasak, isi juga `masak` dan bentuk potongannya di `POTONG` pada `src/masak/isi.js`. Periksa di `tools/lihat-kebun.html?lihat=<nama>`, `hasil`, `benda`, atau `potong`.
- `src/gaya/`: gaya komiknya. `komik.js` memasang bahan, garis tinta, dan penghalusan ke semua yang digambar, jadi benda baru cukup dibuat dari bentuk low poly biasa. `halus.js` menghaluskan bentuknya, dan yang besar dikerjakan di latar belakang lewat `pekerja.js`. `mutu.js` memuat gaya dan mutu yang sedang dipakai.
- Yang tidak kelihatan dibuang di `komik.js`: yang di luar layar, dan yang tertutup lengkung planet. Benda besar yang diberi `userData.hampar = true`, misalnya tanah, dibagi jadi kotak-kotak kecil oleh `halus.js`, lalu hanya kotak yang kelihatan yang digambar. `InstancedMesh` yang mengisi `userData.tampak` hanya menggambar sebanyak itu. Bayangan yang jatuh ke layar tetap dihitung. Dipakai kalau adegannya mengisi `userData.gaya.dasar`, jadi benda di planet jangan ditaruh lebih rendah dari `DASAR` pada `planet.js`.
- Orang di planet punya dua bentuk lewat `duaRinci()` di `rakit.js`: yang ringkas untuk jarak biasa, dan yang utuh waktu dia besar di layar. Bagian yang memakai `petak` tidak pernah diringkas, karena coraknya dihitung dari nomor ruasnya. Bentuknya dibuang dengan `buangBentuk()`.
- `src/gaya/rakit.js`: bentuk bulat seperti bola, pipa, dan lembaran, untuk yang dibuat khusus gaya komik. Dipakai `orang.js`, `baju.js`, `tamu.js`, dan `hewan.js`. Fungsi yang sama untuk gaya lama ada di `tokoh.js` dan `isi.js` masing-masing, dan dipilih menurut `KOMIK`. Ukuran serta letak engselnya harus sama di keduanya.
- Benda yang titiknya digerakkan terus oleh gamenya, misalnya ikan yang dibakar, diberi `geometry.userData.kaku = true` supaya tidak dibelah. Isinya `'lentur'` kalau arah permukaannya juga dihitung ulang. `userData.polos` pada bendanya menghilangkan garis tintanya.
- Corak hewan baru wajib ditulis juga warnanya di `AYAM`, `KAMBING`, atau `SAPI` pada `src/gaya/hewan.js`. Pakaian baru tidak wajib: kalau tidak ada di `src/gaya/baju.js`, yang dipakai bentuk dari `src/baju/isi.js` yang dihaluskan.
- `src/adegan.js`: gambar 3D dan kamera. Isinya dibantu `planet.js`, `langit.js`, `efek.js`, `benda.js`, `tokoh.js`, dan `bentuk.js`.
- `index.html` dan `src/main.js`: alur gamenya. `?benih=7` mengulang susunan yang sama, `?masak` langsung ke dapur (`?masak=jagung,tomat` sekalian memilih campurannya, dan `?masak=polos` tanpa campuran), `?goreng` membuka pilihan masakan di dapur (`?goreng=ayam`, `kambing`, atau `sapi` langsung menggorengnya), `?sambal`, `?kopi`, `?sate`, dan `?jagung` langsung ke resepnya dengan bahan yang lengkap (`?kopi=jahe` sekalian memilih tambahannya, dan `=polos` tanpa tambahan), `?ternak` menaruh pemain di depan kandang ayam, dengan ketiga kandang sudah jadi dan berisi (`?ternak=kambing` atau `sapi` di depan kandang itu, dan `?ternak=baru` di depan kandang Kakek yang belum didirikan, dengan uang dan bahan yang banyak), `?mancing` langsung ke dermaga, `?bakar` langsung ke panggangan, `?warung` langsung ke warung, `?hias` membuka mode menghias dengan uang yang banyak, `?baju` membuka lemari dengan sebagian hadiahnya, `?rumah` masuk ke rumah Kakek yang masih berdebu dengan uang yang banyak, `?foto` membuka kameranya dengan semua tetangga sudah kenal, `?kebun` menaruh pemain di kebun yang sudah ada isinya (juga `?kebun=kemarau`, `hujan`, dan `salju`), `?alat` menaruh pemain di antara hutan dan lembah batu dengan tas yang terisi (`?alat=kapak` sekalian memegangnya), `?jelajah` menaruh pemain di depan air terjun dengan sebagian tempat sudah ketemu (`?jelajah=laguna` atau nama tempat lain langsung ke sana), `?tetangga` menaruh pemain di dekat Bu Tuti dengan tas yang terisi (`?tetangga=nining`, `ratmi`, atau `ujang` di dekat yang lain, dan `?tetangga=ultah` di hari ulang tahun Bu Tuti), `?bulan` mendaratkan pemain di bulan (`?bulan=lembah` atau nama kawasan lain di `src/bulan/peta.js` langsung ke sana, `?bulan=bengkel` ke depan Ucup dengan uang dan bijih yang banyak, dan `?bulan=bajaj` ke depan bajaj yang masih mogok), `?musim=salju` memindahkan harinya ke musim itu (juga `kembang`, `kemarau`, dan `hujan`), dan `?pembuka` memutar ceritanya. `?lewati` menghilangkan cerita pembuka dan pelajaran jempol, dipakai tes.
- `src/pembuka/`: cerita pembuka, dengan susunan yang sama seperti kegiatan dari dekat. `adegan.js` meminjam planet yang asli, lalu mengembalikannya lewat `kembalikanPlanet()`.
- `src/kata.js`, `src/rasa.js`, dan `src/suara.js`: kalimat, getar dan guncangan, serta suara yang dibuat dari kode.
- `src/simpanan.js`: menyimpan, memulihkan, dan menjaga dua tab. `src/obrolan/aturan.js` menjalankan obrolan, dan isinya di `src/obrolan/kata.js`.
- `src/hias/`: menghias planet. `aturan.js` (tempat yang boleh, membeli, gudang, menggores, pujian) dites tanpa browser. `isi.js` bentuk barangnya, `gambar.js` menggambar semuanya sekaligus tiap jenis, `hias.js` laci, jari, dan kameranya, dan `kata.js` kalimatnya. Keadaannya di `hias`, dan harganya di `BARANG` pada `angka.js`.
- Menambah barang hiasan: satu isian di `BARANG`, bentuknya di `BADAN` dan `IKON` pada `isi.js` (yang bergerak di `GERAK`), nama dan pujiannya di `kata.js`, lalu periksa di `tools/lihat-hias.html?lihat=<nama>`.
- `src/baju/`: ganti baju. `aturan.js` (yang dimiliki dan dipakai, membeli, hadiah, acak, komentar) dan `kata.js` dites tanpa browser. `isi.js` bentuk pakaian dan badannya, dan `baju.js` laci, jari, serta kameranya. Keadaannya di `baju`, dan daftarnya di `PAKAIAN` pada `angka.js`. Kosong ditulis `''`, bukan `null`.
- Menambah pakaian: satu isian di `PAKAIAN` dengan tempat, harga atau syarat hadiah, dan warnanya, bentuknya di `isi.js`, nama, cerita, dan komentarnya di `kata.js`, lalu periksa di `tools/lihat-baju.html?lihat=<nama>`.
- `src/rumah/`: isi rumah. `aturan.js` (tempat yang boleh, membeli, gudang, bersih-bersih, betah, tamu, dan mencari jalan) dan `kata.js` dites tanpa browser. `isi.js` bentuk perabotnya, `bangun.js` dinding dan lantainya, `adegan.js` gambar 3D, orang, dan kucingnya, `suara.js` bunyi dan lagu radionya, dan `rumah.js` laci, jari, serta papan ketiknya. Keadaannya di `rumah`. Folder ini baru diunduh waktu pintunya dibuka.
- Menambah perabot: satu isian di `PERABOT` pada `angka.js`, bentuknya di `isi.js`, nama, cerita, dan pujiannya di `kata.js`, dan bunyinya di `BUNYINYA` pada `suara.js`, lalu periksa di `tools/lihat-rumah.html?lihat=<nama>`. Ukurannya dihitung dalam kotak setengah meter, dan untuk dinding seperempat meter.
- `src/foto/`: foto untuk dipamerkan. `aturan.js` (isi foto, titipan, kartu pos, hadiah), `kata.js`, dan `gaya.js` (pose dan raut) dites tanpa browser. `regu.js` orang-orang yang berfoto, `cetak.js` bingkai dan tulisannya, `isi.js` stikernya, `kartu.js` gambar kartu pos, `album.js` penyimpannya, dan `foto.js` laci, jari, serta kameranya. Keadaannya di `foto`. Folder ini baru diunduh waktu kameranya dibuka.
- Menambah pose: satu isian di `GAYA` pada `aturan.js`, gerakannya di `gaya.js`, dan namanya di `kata.js`. Bingkai baru digambar di `cetak.js`, stiker baru di `isi.js`. Periksa di `tools/lihat-foto.html?lihat=gaya`, `muka`, `teman`, `bingkai`, `stiker`, atau `kartu`.
- Warungnya satu-satunya bangunan yang tidak digabung ke planet, karena bentuknya berubah tiap dibenahi. Bentuknya `warung()` di `benda.js`, dan dipasang `adegan.js`.
- Cahaya langit dan tanah serta bayangan yang lebih pendek sudah dicoba. Gambarnya dan bebannya hampir sama, jadi tidak dipakai.
- `contoh/index.html`: halaman pembuat gambar konsep pertama, dengan salinan bentuknya sendiri. `contoh/pembuka.html`: gambar cerita pembuka, dengan bentuk dari `src/`. Bentuk barunya dari `src/pembuka/isi.js`, sama dengan yang dipakai gamenya. Memotretnya: `node planet-warisan/tools/foto.mjs <berkas hasil> pembuka:1,2,3 1.6`.

### Menambah kegiatan dari dekat

`src/dekat/` dipakai semua kegiatan dan biasanya tidak perlu diubah: `bingkai.js` (layar, jari, petunjuk, jeda, hasil), `panggung.js` (kamera dan cahaya), `tangan.js`, `efek.js` (percik, uap, api, aliran), `jari.js` (memutar dan menyentil), `pegang.js` (jari yang memegang benda), `dasar.js` (langkah, bintang, dan kejadian yang dipakai aturan resep baru), dan `kucing.js` (kucing yang menonton).

Tiap kegiatan punya folder sendiri. Contohnya `src/masak/`, `src/goreng/`, `src/mancing/`, `src/bakar/`, dan `src/warung/`:

1. `aturan.js`: `URUT`, `mulai(benih, bekal)`, `maju(k, masukan)`, `hasil(k)`, dan `saran(k)`. Tanpa gambar, supaya bisa dites tanpa browser.
2. `isi.js`: bentuk bendanya, dan bentuk hasil akhirnya untuk tombol.
3. `dapur.js`, `kuali.js`, `danau.js`, `tungku.js`, atau `lapak.js`: gambar, `BIDIK` atau bidikan kamera tiap langkah, dan `petunjuk` untuk jari hantu. `jari` mengubah sentuhan jadi masukan aturan.
4. `kata.js` dan `suara.js`: kalimat, bunyi, dan `SASARAN` keras tiap bunyi. Isi `SERU` boleh berupa fungsi. Bunyinya hanya berlaku selama kegiatannya terbuka, jadi namanya boleh sama dengan bunyi planet.
5. `masak.js`, `goreng.js`, `mancing.js`, `bakar.js`, atau `warung.js`: menyambungkan semuanya. Berkas inilah yang dibuka `bingkai.js`. Isian `ikonUkur`, `gagal`, dan `TOMBOL.lagi` di `kata.js` boleh dikosongkan.

Cerita pembuka juga memakai bingkai ini. Pilihan tambahannya, misalnya menutup layar sebelum pindah tempat atau menggantikan jari dengan Spasi, dijelaskan di awal `bingkai.js`.

Setelah itu tambahkan aksinya di `aturan.js` planet, daftarkan di `KEGIATAN` pada `main.js` dan `tools/tes-suara.mjs`, lalu buat orang tiruannya seperti `tools/koki.js`, `tools/penggoreng.js`, `tools/pemancing.js`, `tools/pembakar.js`, atau `tools/penjaga.js`. Kalau kegiatannya ikut disarankan di planet, ajari juga `tools/pilot.js` dan bagian `hari` di `tools/coba.mjs`, supaya tes tiga harinya tidak macet.

- Benda bulat dibuat dengan `putar()` di `bentuk.js`, karena permukaan yang terbalik jadi gelap.
- Pegas dihitung lewat `ayunkan()` di `ruang.js`. Tanpa itu, bendanya bisa membesar tanpa batas waktu gambarnya tersendat.
- Tangan masuk dari sudut bawah layar, jadi jangan menaruh yang penting di jalurnya.

### Tes dan alat

- Aturan planet: `node planet-warisan/tools/tes-aturan.mjs`. Aturan memasak dan gerakan jari: `node planet-warisan/tools/tes-masak.mjs`. Aturan menggoreng: `node planet-warisan/tools/tes-goreng.mjs`. Aturan keempat resep baru: `node planet-warisan/tools/tes-resep.mjs`. Daftar masakan dan sambungannya ke planet: `node planet-warisan/tools/tes-masakan.mjs`. Aturan ternak: `node planet-warisan/tools/tes-ternak.mjs`, dan tambahkan `lama ukur` untuk melihat hasil orang tiruan beternak 24 hari. Aturan memancing: `node planet-warisan/tools/tes-mancing.mjs`. Aturan membakar: `node planet-warisan/tools/tes-bakar.mjs`. Aturan jaga warung: `node planet-warisan/tools/tes-warung.mjs`. Aturan pembuka: `node planet-warisan/tools/tes-pembuka.mjs`. Aturan musim: `node planet-warisan/tools/tes-musim.mjs`. Aturan kebun: `node planet-warisan/tools/tes-kebun.mjs`. Aturan alat, pohon, dan batu: `node planet-warisan/tools/tes-alam.mjs`. Aturan alam liar: `node planet-warisan/tools/tes-jelajah.mjs`, dan tambahkan `ukur` untuk melihat kapan orang tiruan menemukan tiap tempat. Aturan tetangga: `node planet-warisan/tools/tes-tetangga.mjs`, dan tambahkan `ukur` untuk melihat 40 hari orang tiruan yang hanya mengurus tetangga. Aturan bulan dan tingkat alat: `node planet-warisan/tools/tes-bulan.mjs`, dan tambahkan `ukur` untuk melihat kapan orang tiruan menempa tiap alat. Aturan satu jempol: `node planet-warisan/tools/tes-jempol.mjs`. Aturan menghias: `node planet-warisan/tools/tes-hias.mjs`. Aturan ganti baju: `node planet-warisan/tools/tes-baju.mjs`. Aturan isi rumah: `node planet-warisan/tools/tes-rumah.mjs`. Aturan foto: `node planet-warisan/tools/tes-foto.mjs`, dan awali dengan `BACA=ya` untuk mencetak kartu posnya. Semuanya beberapa detik.
- Simpanan: `node planet-warisan/tools/tes-simpanan.mjs`. Obrolan: `node planet-warisan/tools/tes-obrolan.mjs`, dan awali dengan `BACA=ya` untuk mencetak semua kalimatnya. Jalankan setiap menambah cerita, karena yang dicari jalan buntu dan kalimat yang tidak muat.
- Setelah mengubah angka: `node planet-warisan/tools/timbang.mjs 4 [rapi|cukup|ceroboh|gugup|pemula]`, dengan orang tiruan dari `tools/pilot.js`.
- Planet di browser: `FOTO=tidak node planet-warisan/tools/coba.mjs <folder hasil> [hari|lanjut|sentuh|obrol|simpanan|rusak] [lebar] [tinggi]`. `hari` memainkan tiga hari pertama dengan orang tiruan, `lanjut` memainkan dua hari di planet yang sudah berumur sebelas hari, termasuk terbang ke bulan, `sentuh` memeriksa jari, tidur, jeda, dan layar diputar, `obrol` memeriksa obrolan dan setelan ketuk, `simpanan` memeriksa planet percobaan dan HP penuh, dan `rusak` memeriksa simpanan rusak dan dua tab. Kalau komputernya sedang sibuk, awali `hari` dan `lanjut` dengan `LAMA=88`.
- Satu jempol di browser: `FOTO=tidak node planet-warisan/tools/coba-jempol.mjs <folder hasil> [jalan|tas|layar|bola] [lebar] [tinggi]`. `jalan` memeriksa pelajaran pertama, berjalan dari mana saja, dan bekerja sambil berjalan. `tas` memeriksa kipas alat dan lembar Tas. `layar` memeriksa susunan tombol di delapan ukuran, tegak dan miring. `bola` memeriksa bola musim, layar yang diputar, dan komputer tanpa layar sentuh. Jalankan setiap mengubah tombol di planet.
- Memasak di browser: `FOTO=tidak node planet-warisan/tools/coba-masak.mjs <folder hasil> [masak|sela] [lebar] [tinggi]`. `masak` memasak satu piring dengan sentuhan jari lalu mengantarnya, dan `sela` memeriksa jeda, dua jari, serta layar diputar.
- Memancing di browser: `FOTO=tidak node planet-warisan/tools/coba-mancing.mjs <folder hasil> [mancing|sela] [lebar] [tinggi]`. `mancing` berjalan ke dermaga lalu memancing dua kali, dan `sela` memeriksa jeda, dua jari, senar putus, serta layar diputar.
- Membakar di browser: `FOTO=tidak node planet-warisan/tools/coba-bakar.mjs <folder hasil> [bakar|sela] [lebar] [tinggi]`. `bakar` berjalan ke panggangan, membakar satu ikan dengan sentuhan jari, lalu mengantarnya. `sela` memeriksa tas tanpa ikan, jeda, dua jari, ikan mentah dan hangus, serta layar diputar.
- Jaga warung di browser: `FOTO=tidak node planet-warisan/tools/coba-warung.mjs <folder hasil> [jual|sela] [lebar] [tinggi]`. `jual` berjalan ke warung, melayani semua pembeli dengan sentuhan jari, lalu membenahi warungnya. `sela` memeriksa tanpa dagangan, salah ambil, beras dan uang yang kebanyakan, bon, jeda, layar diputar, dan tutup di tengah jalan.
- Berkebun di browser: `FOTO=tidak node planet-warisan/tools/coba-kebun.mjs <folder hasil> [tani|pasar|sela] [lebar] [tinggi]`. `tani` membuat dua petak di rumput kosong dalam satu tahanan, memilih bibit, menanam sayur dan padi, menyiram, dan memanen dengan jari, lalu memuat ulang halamannya. `pasar` memilih isi kiriman, memanggil kurirnya sampai dibayar, meninggalkannya tidur, lalu memasak hasil kebun dan membagikannya. `sela` memeriksa rumput liar dan ulat, uang kurang, mencabut dan meratakan petak, lahan penuh, setelan ketuk, papan ketik, jeda, layar diputar, dan memori gambar.
- Ternak di browser: `FOTO=tidak node planet-warisan/tools/coba-ternak.mjs <folder hasil> [bangun|rawat|tetas|dagang|sela] [lebar] [tinggi]`. `bangun` mendirikan kandang Kakek dengan jari, memasang dan mendirikan kandang kambing, membeli isinya, lalu memuat ulang halamannya. `rawat` memberi makan, memungut telur, memerah, mengelus, dan ganti nama. `tetas` menetaskan telur sampai anaknya keluar, lalu memuat ulang halamannya. `dagang` membeli lewat Kang Asep, menjodohkan sampai beranak, menjual, menjadikan daging, dan membuka buku ternaknya. `sela` memeriksa uang kurang, kandang penuh, setelan ketuk, papan ketik, jeda, layar diputar, dan memori gambar.
- Menggoreng di browser: `FOTO=tidak node planet-warisan/tools/coba-goreng.mjs <folder hasil> [goreng|sela] [lebar] [tinggi]`. `goreng` memilih ayam goreng di dapur, menggorengnya dengan sentuhan jari, lalu mengantarnya. `sela` memeriksa jeda, dua jari, daging mentah dan hangus, menutup yang mau meletup, layar diputar, dan memori gambar.
- Keempat resep baru di browser: `FOTO=tidak node planet-warisan/tools/coba-resep.mjs <folder hasil> [sambal|kopi|sate|jagung|sela|warung] [lebar] [tinggi]`. Empat bagian pertama memilih masakan dan tambahannya, memasaknya dengan sentuhan jari, lalu mengantar, meminum, atau memakainya. `sela` memeriksa jeda, layar diputar, berhenti di tengah, sate yang hangus, tangan penuh, dan memori gambar. `warung` menjual keempatnya.
- Alat dan tas di browser: `FOTO=tidak node planet-warisan/tools/coba-alat.mjs <folder hasil> [pakai|bongkar|tas|sela] [lebar] [tinggi]`. `pakai` memilih alat, menebang, memecah batu, dan memancing dari tepi danau. `bongkar` memalu lahan, hiasan, tunggul, dan boneka salju. `tas` memeriksa guna tiap barang, memasang langsung dari tas, dan membeli dengan kayu. `sela` memeriksa papan ketik, setelan ketuk, pohon kecil, jeda, layar diputar, dan memori gambar.
- Alam liar di browser: `FOTO=tidak node planet-warisan/tools/coba-jelajah.mjs <folder hasil> [temu|peta|keliling|sela] [lebar] [tinggi]`. `temu` mengikuti ajakan sampai menemukan satu tempat, memungut kopi, melihat hasilnya di Tas dan di lembar kiriman, lalu memuat ulang halamannya. `peta` memilih tujuan dan mengikuti panahnya menyeberangi jembatan. `keliling` menggambar ke-16 tempat di dua musim dan memeriksa memori gambar. `sela` memeriksa berendam, layar diputar, dan simpanan lama yang barangnya digeser.
- Bertetangga di browser: `FOTO=tidak node planet-warisan/tools/coba-tetangga.mjs <folder hasil> [sapa|titip|ultah|sela] [lebar] [tinggi]`. `sapa` menyapa, memberi hadiah, dan mencari orangnya lewat lembar Tas. `titip` menerima, menyerahkan, mengantar, dan menolak titipan, lalu memuat ulang halamannya. `ultah` memeriksa layar pagi, pestanya, sore yang ramai, dan memasang kenang-kenangannya. `sela` memeriksa tas kosong, setelan ketuk, papan ketik, jemuran basah, sapaan yang menunggu nama tempat selesai tampil, layar diputar, dan memori gambar.
- Bulan di browser: `FOTO=tidak node planet-warisan/tools/coba-bulan.mjs <folder hasil> [bajaj|tambang|bengkel|sela|layar] [lebar] [tinggi]`. `bajaj` membetulkan bajajnya, terbang, pulang, lalu memuat ulang halamannya di rumah dan di bulan. `tambang` berjalan ke batu, memecahnya, menemukan kucingnya, memecah meteor, dan menyapa Nini Anteh. `bengkel` menempa sampai kristal, lalu memakai cangkulnya di planet. `sela` memeriksa adegan yang gagal diunduh, setelan ketuk, papan ketik, layar diputar, memori gambar, dan keluar ke layar judul. `layar` memeriksa tombol dan lembarnya di delapan ukuran, dan `LEBAR=320,568` memilih sebagian. Bentuk benda di bulan: `tools/lihat-bulan.html?lihat=batu`.
- Menghias di browser: `FOTO=tidak node planet-warisan/tools/coba-hias.mjs <folder hasil> [pasang|sela] [lebar] [tinggi]`. `pasang` mengetuk dan menarik barang dari laci, memutar, memasang, menyimpan, dan menggores pagar dengan jari, lalu memuat ulang halamannya. `sela` memeriksa memutar planet, dua jari, layar diputar, papan ketik, uang kurang, planet penuh, dan pujian tetangga.
- Ganti baju di browser: `FOTO=tidak node planet-warisan/tools/coba-baju.mjs <folder hasil> [ganti|sela] [lebar] [tinggi]`. `ganti` berjalan ke lemari, mengganti baju dan warnanya, memutar orangnya, menarik topi ke badan, membeli, melepas, lalu memuat ulang halamannya. `sela` memeriksa uang kurang, hadiah yang terkunci, mencoba tanpa membeli, acak, layar diputar, papan ketik, dan komentar tetangga.
- Isi rumah di browser: `FOTO=tidak node planet-warisan/tools/coba-rumah.mjs <folder hasil> [tata|sela] [lebar] [tinggi]`. `tata` membersihkan rumahnya dengan jari, memasang, menarik, memutar, dan menyimpan barang, ganti dinding, duduk, tidur sampai pagi, lalu memuat ulang halamannya. `sela` memeriksa uang kurang, tempat tertutup, memperluas, layar diputar, dua jari, papan ketik, kucing, tamu, dan memori gambar. Tiap bagian sekitar semenit.
- Memotret di browser: `FOTO=tidak node planet-warisan/tools/coba-foto.mjs <folder hasil> [jepret|sela|pigura|semua] [lebar] [tinggi]`. `jepret` menjalani alurnya dengan jari sampai membalik kartu pos balasannya. `sela` memeriksa mode jauh, pose terkunci, stiker penuh, berbagi, layar diputar, dan papan ketik. `pigura` memajang fotonya di rumah dan mencoba album yang gagal disimpan. `semua` memeriksa gambar semua pilihan dan memori gambar.
- Musim di browser: `FOTO=tidak node planet-warisan/tools/coba-musim.mjs <folder hasil> [cerah|basah|jari|ganti|dekat] [lebar] [tinggi]`. `cerah` dan `basah` menjalani sehari di tiap musim dengan orang tiruan. `jari` memeriksa memetik dan memberi kembang, `ganti` keempat pergantian musim waktu tidur, dan `dekat` membuka tiap kegiatan di musim salju dan musim kembang.
- Cerita pembuka di browser: `FOTO=tidak node planet-warisan/tools/coba-pembuka.mjs <folder hasil> [cerita|sela] [lebar] [tinggi]`. `cerita` menjalani semua adegan dengan sentuhan jari sampai Hari 1. `sela` memeriksa Lewati, jeda, layar diputar, papan ketik, menonton lagi, dan mulai dari awal.
- Bentuk orang, tamu, dan tokoh cerita dari dekat: `tools/lihat-model.html?lihat=warga`, `tamu`, atau `cerita`. Tambahkan `&putar=2.7` untuk melihat dari belakang, dan `&gaya=lama` untuk bentuk lamanya. Ternaknya di `tools/lihat-ternak.html`, pakaiannya di `tools/lihat-baju.html`.
- Semua tes browser membuka gamenya lewat `tools/buka.mjs`, yang menunggu gambar sebelumnya jadi sebelum menggambar lagi. Tanpa itu, antrean gambarnya di mesin tanpa kartu grafis bisa belasan detik dan ketukan pertama seolah tidak dijawab.
- Tiap bagian `coba` selesai dalam semenit, dan dua bagian boleh bersamaan. Tanpa `FOTO=tidak`, tiap langkahnya ikut dipotret. Untuk membakar dan jaga warung, tiap langkahnya baru dipotret dengan `FOTO=semua`.
- Memotret keadaan: `node planet-warisan/tools/potret-keadaan.mjs <awalan berkas> [lebar] [tinggi] [saring]` untuk planet (kebunnya dengan saringan `'kebun-.*'`, alat dan tasnya dengan `'alat-.*'`, alam liarnya dengan `'alam-.*'`, dan tetangganya dengan `'.*warga.*'`), `potret-masak.mjs` untuk dapur, `potret-goreng.mjs` untuk menggoreng (`DAGING=kambing` atau `sapi` mengganti dagingnya), `potret-resep.mjs <sambal|kopi|sate|jagung>` untuk keempat resep baru (`BEKAL=1` atau `2` mengganti bahannya), `potret-mancing.mjs` untuk danau, `potret-bakar.mjs` untuk panggangan, `potret-warung.mjs` untuk warung (`RESEP=ya` menambah sate, jagung, kopi, dan sambal), `potret-hias.mjs` untuk menghias, `potret-baju.mjs` untuk ganti baju, `potret-rumah.mjs` untuk isi rumah, `potret-foto.mjs` untuk memotret, dan `potret-pembuka.mjs` untuk cerita pembuka. `BAJU=kebaya` di depan `potret-masak.mjs` mengganti baju kokinya. `DAFTAR=ya` menampilkan namanya. Untuk dapur, danau, panggangan, dan warung, `MALAM=ya` memotret malam harinya. Bentuk ikan dan alatnya dari dekat: buka `tools/lihat-mancing.html?lihat=ikan` atau `benda`, dan `tools/lihat-bakar.html` dengan isian yang sama.
- Ruang rumahnya dari dekat, tanpa menjalankan game: `tools/lihat-ruang.html?isi=penuh`. Pilihan lainnya ditulis di awal berkasnya.
- Suara: `node planet-warisan/tools/tes-suara.mjs`. Tambahkan nama kegiatannya, atau `planet`, untuk mengukur satu bagian saja. `setel bakar` menulis ulang penyetel keras satu kegiatan, dan `setel` saja untuk semuanya.
