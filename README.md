# Game di game.kreat.id

Dua game browser yang harus enak dimainkan di HP, ditambah halaman depan untuk memilihnya. Alamatnya https://game.kreat.id, dilayani dari server ini.

| Folder | Isi | Keadaan per 27 Desember 2026 |
|---|---|---|
| `situs/` | halaman depan, penyusun situs, dan pemasang ke server | tayang |
| `kancil-lari/` | game lari, kabur dari Pak Tani sampai garis finis | tayang |
| `tongkrongan-gaib/` | game kartu bareng hantu | tampilannya ada, gamenya belum dibuat |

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

Langkah berikutnya adalah versi lawan bot dengan tiga meja pertama, lalu mode online. Gaya gambarnya sudah disetujui, contohnya `tongkrongan-gaib/gambar/contoh-meja.png` dan `contoh-nempel.png`.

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

- `src/hantu.js`: model 3D Mbak Kunti, Mas Poci, dan Om Wowo, dengan ekspresi yang bisa diganti.
- `src/kartu.js`: gambar kartu. Tunggu `muatPotret()` selesai sebelum menggambar kartu hantu.
- `src/panggung.js`: meja, tumpukan kartu, dan pos ronda.
- `src/muka.js` dan `src/bentuk.js`: wajah, bentuk dasar, dan bahan permukaan.
- `contoh.html`: adegan contoh. Tambahkan `?adegan=nempel` untuk melihat Mbak Kunti menempel. Hurufnya masih diambil dari Google Fonts, jadi perlu disimpan sendiri sebelum tayang.

Setelah gamenya jadi, tambahkan ke `situs/tools/bangun.mjs` dengan alamat `/tongkrongan-gaib/`, lalu ganti tombol "Sedang dibuat" di `situs/index.html`.
