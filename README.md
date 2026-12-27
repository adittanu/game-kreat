# Game di game.kreat.id

Tiga game browser yang harus enak dimainkan di HP, ditambah halaman depan untuk memilihnya. Alamatnya https://game.kreat.id, dilayani dari server ini.

Arah gaya koleksinya low poly, kata pemilik proyek pada 27 Desember 2026. Tongkrongan Gaib bentuknya halus dan gayanya sudah disetujui lebih dulu, jadi jangan diubah kecuali pemilik memintanya.

| Folder | Isi | Keadaan per 27 Desember 2026 |
|---|---|---|
| `situs/` | halaman depan, penyusun situs, dan pemasang ke server | tayang |
| `kancil-lari/` | game lari, kabur dari Pak Tani sampai garis finis | tayang |
| `tongkrongan-gaib/` | game kartu bareng hantu | versi lawan bot tayang, tiga meja dari lima |
| `sultan-kaki-lima/` | rebutan lapak pasar malam, ala monopoli | versi lawan bot tayang, mode online sudah jadi tapi belum dipasang |

## Perintah

- Tes Kancil Lari: `cd kancil-lari && npm test`, sekitar 80 detik.
- Susun situs tanpa memasangnya: `node situs/tools/bangun.mjs <folder kosong>`.
- Pasang versi terbaru: `bash situs/server/pasang.sh`. Skrip ini juga menampilkan cara kembali ke rilis sebelumnya.

## Server

- Yang tayang adalah salinan di `/var/www/game/sekarang`. Perubahan di folder ini baru terlihat setelah dipasang.
- Pengaturan nginx ada di `/etc/nginx/sites-available/game`, dan sumbernya `situs/server/nginx-game.conf`. Sertifikat https diperpanjang otomatis.
- Situs hanya mengizinkan berkas dari alamatnya sendiri, jadi huruf dan pustaka harus ikut disimpan di `situs/`.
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

Versi lawan bot tayang di https://game.kreat.id/tongkrongan-gaib/ sejak 27 Desember 2026 dengan tiga meja pertama. Yang tersisa adalah dua meja terakhir dan mode online. Gaya gambarnya sudah disetujui, contohnya `tongkrongan-gaib/gambar/contoh-meja.png` dan `contoh-nempel.png`.

Yang belum pernah dicoba: HP sungguhan, Safari di iPhone, dan enak tidaknya suara. Ketawa Mbak Kunti masih suara buatan komputer.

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

Dek Tuyul, Tante Kuyang, dan jaga lilin belum ada di game.

### Yang dipilih Claude dan belum dikonfirmasi

- Jurus dipakai sekali per meja. Senter ada dari awal. Lompat, titip nempel, dan gebrak meja dipinjamkan Mas Poci, Mbak Kunti, dan Om Wowo setelah pemain menang di meja mereka.
- Tiap meja habis setelah 80 giliran. Saat itu yang kartunya paling sedikit menang. Satu ronde sekitar satu setengah sampai enam menit.
- Setiap kalah, para hantu sedikit mengalah di meja itu. Setelah kalah tiga kali, pemain boleh lewat ke meja berikutnya.
- Kesulitannya baru ditimbang dengan simulasi. Pemain tiruan menang sekitar 4 dari 10 ronde di dua meja pertama, dan 1 dari 3 di rumah kosong.

### Urutan meja

1. Jam 21.00, pos ronda: Mas Poci dan Om Wowo.
2. Jam 23.00, kebun pisang: Mbak Kunti dan jangan nengok.
3. Tengah malam, rumah kosong: Jelangkung dan kesurupan.
4. Jam 02.00, kuburan: Dek Tuyul dan Tante Kuyang.
5. Jam 04.00, beringin tua: jaga lilin, ditambah bos penunggu beringin.

### Rencana online

- Tanpa login: buat meja, dapat tautan, lalu kirim lewat WhatsApp. Teman tinggal mengisi nama dan memilih hantu.
- Kursi kosong diisi bot. Kalau ada yang putus koneksi, bot menggantikan sampai dia kembali.
- Server yang mengocok kartu, dan tiap HP hanya menerima kartunya sendiri.
- Gimmick adu cepat dihitung di HP masing-masing, supaya sinyal lambat tetap adil.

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
- `src/suara.js`: musik dan efek suara, semuanya dibuat dari kode. `src/gerak.js`: jam permainan yang bisa dijeda dan dipercepat.

### Tes dan alat

- Aturan: `node tongkrongan-gaib/tools/tes-aturan.mjs`. Setelah mengubah angka di `malam.js`, jalankan juga `node tongkrongan-gaib/tools/timbang.mjs`.
- Permainan di browser: `node tongkrongan-gaib/tools/tes-browser.mjs [ronda|kebun|rumah|sentuh|kejadian|gimik|layar|ukuran]`. Tiap kelompok sekitar setengah sampai satu menit. Awali dengan `ALAMAT=https://game.kreat.id/tongkrongan-gaib/` untuk memeriksa yang tayang.
- Suara: `node tongkrongan-gaib/tools/tes-suara.mjs` mengukur apakah ada yang pecah atau terlalu pelan di speaker HP.
- Gambar hantu di kartu: `node tongkrongan-gaib/tools/potret.mjs`. Gambar panel halaman depan: `node situs/tools/potret-gaib.mjs`. Pratinjau tautannya: `node situs/tools/gambar-bagikan.mjs gaib`.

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
- Gambar panel halaman depan: `node situs/tools/potret-sultan.mjs`. Pratinjau tautannya: `node situs/tools/gambar-bagikan.mjs sultan`.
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
