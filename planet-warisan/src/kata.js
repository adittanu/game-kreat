// Semua kalimat di dalam game.
import * as Ternak from './ternak/kata.js'; import { PETUNJUK as JELAJAH } from './jelajah/kata.js'; import { TOMBOL as BULAN } from './bulan/kata.js';
export const PETUNJUK = {
  petik: 'Padi kuning tinggal dilewati, nanti terpetik sendiri.', tanam: 'Tahan Tanam sambil berjalan di petak kosong.', awan: 'Dekati awannya, lalu ketuk Giring.', siram: 'Tarik awannya ke atas sawah, lalu tahan Hujan.',
  kolam: 'Awannya haus. Bawa ke kolam, dia minum sendiri.', danau: 'Kolamnya sudah surut. Masih ada danau di balik gunung.', lepas: 'Semua padi sudah beres. Ketuk Lepas.', tidur: 'Semua beres. Pulang, lalu tahan Tidur di depan rumah.', tunggu: 'Semua beres. Sebentar lagi hujannya reda, tunggu pelanginya.', santai: 'Semua beres. Jalan-jalan dulu, atau hias planetnya.',
  masak: 'Padinya cukup buat nasi goreng. Ke dapur di samping rumah.', goreng: 'Ada daging di tas. Goreng di dapur, yuk.', kasih: 'Mumpung hangat. Antar ke tetangga, lalu ketuk Kasih.', ngobrol: 'Ada tetangga yang mau cerita. Datangi, lalu ketuk Ngobrol.',
  sambal: 'Cabainya cukup buat sambal. Ulek di dapur, yuk.', kopi: 'Ada biji kopi di tas. Bikin kopi tubruk di dapur, yuk.', jagung: 'Jagungnya enak dibakar. Panggangannya di tepi danau, dekat dermaga.', sate: 'Dagingnya bisa jadi sate. Bakar di tepi danau, dekat dermaga.',
  bakar: 'Ikannya enak dibakar. Panggangannya di tepi danau, dekat dermaga.',
  warung: 'Pembeli sudah menunggu di warung Kakek.',
  lahan: 'Tahan Cangkul di rumput mana saja buat bikin lahan.', cangkul: 'Ada petak yang mengeras. Tahan Cangkul di atasnya.', bibit: 'Tanahnya sudah gembur. Ketuk Bibit untuk memilih.', gembor: 'Tanamannya haus. Tahan Siram di atas petaknya.',
  cabut: 'Ada rumput liar. Tahan Cabut di atasnya.', usir: 'Ada ulat di tanamanmu. Tahan Usir di dekatnya.', panenKebun: 'Kebunmu siap panen. Lewati saja, nanti terpetik sendiri.', kirim: 'Hasil kebunnya bisa dijual ke pasar. Ketuk Kirim di dekat peti.', siramKebun: 'Awannya masih berair. Hujani tanaman yang lain sekalian.',
  hias: 'Kakek menitipkan bibit dan hiasan di tasmu. Buka Tas, lalu ketuk Hias planet.',
  baju: 'Lemari Kakek ada di depan rumah. Coba ganti baju.',
  rumah: 'Rumah Kakek belum pernah dibuka. Ke depan pintunya, lalu ketuk Masuk.',
  foto: 'Kakek minta satu foto planetnya. Buka Tas, lalu ketuk Foto.',
  ambilCangkul: 'Bikin lahan baru, yuk. Ketuk Alat, lalu ambil cangkulnya.', ambilKapak: 'Kakek punya kapak. Ketuk Alat, lalu ambil kapaknya.', ambilBeliung: 'Batu di lembah bisa dipecah. Ketuk Alat, lalu ambil beliungnya.', tebang: 'Ikuti panahnya ke hutan. Dekati pohon, lalu tahan Tebang.', pecah: 'Ikuti panahnya. Dekati batunya, lalu tahan Pecah.',
  mancing: 'Sawahnya beres. Coba mancing di dermaga, di danau balik gunung.',
  banjir: 'Sawahnya kebanjiran. Dekati awannya, lalu ketuk Giring.', sedot: 'Lewatkan awannya di atas petak yang tergenang.', buang: 'Awannya kenyang. Tahan Hujan di luar sawah.',
  layang: 'Ada layangan putus. Kejar sebelum hilang.', pelangi: 'Ada pelangi! Ikuti panahnya ke ujungnya.', bola: 'Dorong bola saljunya sambil berjalan, biar membesar.', temukan: 'Dorong bola yang satu sampai kena bola satunya.',
  ...Ternak.PETUNJUK, ...JELAJAH,
};
/** Dipakai waktu HP-nya dipegang tegak, karena alat dan tasnya jadi satu tombol. */
export const PETUNJUK_JEMPOL = { ambilCangkul: 'Bikin lahan baru, yuk. Ketuk tasmu, lalu pilih Cangkul.', ambilKapak: 'Kakek punya kapak. Ketuk tasmu, lalu pilih Kapak.', ambilBeliung: 'Batu di lembah bisa dipecah. Ketuk tasmu, lalu pilih Beliung.', hias: 'Kakek menitipkan bibit dan hiasan. Ketuk tasmu dua kali, lalu pilih Hias planet.', foto: 'Kakek minta satu foto planetnya. Ketuk tasmu dua kali, lalu pilih Foto.' };
/** Pelajaran kendalinya, muncul sampai pemain pernah melakukannya. */
export const JEMPOL = { jalan: 'Geser jempolmu di mana saja buat jalan.', geserKerja: 'Sambil menahan, geser jempolmu buat jalan.', kipas: 'Lebih cepat: tahan tasnya, geser ke alatnya, lalu lepas.' };
/** Dipakai kalau setelan "Tombol cukup diketuk" menyala. */
export const PETUNJUK_KETUK = { tebang: 'Ikuti panahnya ke hutan. Dekati pohon, lalu ketuk Tebang.', pecah: 'Ikuti panahnya. Dekati batunya, lalu ketuk Pecah.', lahan: 'Ketuk Cangkul di rumput mana saja buat bikin lahan.', cangkul: 'Ada petak yang mengeras. Ketuk Cangkul di atasnya.', gembor: 'Tanamannya haus. Ketuk Siram di atas petaknya.', cabut: 'Ada rumput liar. Ketuk Cabut di atasnya.', usir: 'Ada ulat di tanamanmu. Ketuk Usir di dekatnya.', tanam: 'Ketuk Tanam, lalu berjalan di petak kosong.', siram: 'Tarik awannya ke atas sawah, lalu ketuk Hujan.', buang: 'Awannya kenyang. Ketuk Hujan di luar sawah.', tidur: 'Semua beres. Pulang, lalu ketuk Tidur di depan rumah.', ...Ternak.PETUNJUK_KETUK };
export const TOMBOL = { giring: 'Giring', hujan: 'Hujan', kosong: 'Kosong', tanam: 'Tanam', tidur: 'Tidur', masak: 'Masak', kasih: 'Kasih', kembang: 'Kasih', mancing: 'Mancing', bakar: 'Bakar', warung: 'Warung', cangkul: 'Cangkul', gembor: 'Siram', cabut: 'Cabut', usir: 'Usir', bibit: 'Bibit', petak: 'Petak', lepas: 'Lepas', kirim: 'Kirim', ngobrol: 'Ngobrol', baju: 'Baju', masuk: 'Masuk', tebang: 'Tebang', pecah: 'Pecah', bongkar: 'Bongkar', serah: 'Serahkan', sapa: 'Sapa', ...Ternak.TOMBOL, ...BULAN, stop: 'Stop' };
export const IBU = {
  awas: ['Awas, jemuran saya jangan kehujanan!', 'Eh, awannya jangan ke sini. Lagi jemur.', 'Mau hujan di mana itu? Jangan di sini, ya.'],
  basah: ['Aduh, jemuran saya!', 'Baru juga kering!', 'Sandal mana, sandal!'],
};
/** Ucapan waktu dikasih masakan, dari yang satu bintang sampai tiga. Yang berawalan khusus untuk masakan itu. */
export const DIKASIH = {
  IBU: ['Wah, repot-repot. Dimakan, ya.', 'Enak ini! Anak-anak pasti rebutan.', 'Aduh, rasanya persis buatan kakekmu!'],
  RONDA: ['Lumayan, buat ganjal perut.', 'Mantap! Ronda jadi semangat.', 'Ini baru nasi goreng! Kakekmu pasti bangga.'],
  IKAN_IBU: ['Ikannya matang. Bumbunya boleh ditambah, ya.', 'Wangi sekali! Nasi, mana nasi.', 'Kulitnya mengilap begini! Resepnya apa?'],
  GORENG_IBU: ['Sudah matang, kan? Ya, enak kok.', 'Garing! Bunyinya sampai ke tulang.', 'Aduh, saya minta resepnya, ya. Jangan pelit.'],
  GORENG_RONDA: ['Alot sedikit, tapi gigi saya kuat.', 'Mantap! Sambalnya ada lagi?', 'Garing luarnya, empuk dalamnya. Nambah!'],
  SATE_IBU: ['Satenya masih hangat. Tusuknya saya simpan, ya.', 'Wah, asapnya sampai ke jemuran saya. Untung enak!', 'Empuk begini! Kamu buka warung sate saja.'],
  SATE_RONDA: ['Lumayan. Nambah dua tusuk boleh?', 'Mantap! Dimakan sambil jaga, jadi tidak ngantuk.', 'Ini sate paling enak seplanet! Iya, planetnya memang kecil.'],
  JAGUNG_IBU: ['Manis jagungnya. Nyangkut di gigi, tapi manis.', 'Enak dimakan hangat begini!', 'Bumbunya rata sampai ujung! Rajin sekali kamu.'],
  JAGUNG_RONDA: ['Pas buat ganjal sebelum subuh.', 'Wah, teman ronda yang pas ini.', 'Bonggolnya saja masih saya isap!'],
  KOPI_IBU: ['Saya minumnya sedikit saja, nanti tidak bisa tidur.', 'Harum! Saya jadi mau bikin pisang goreng.', 'Kopinya harum sekali! Kakekmu dulu juga begini.'],
  KOPI_RONDA: ['Ngopi! Biar pahit, yang penting melek.', 'Nah, ini yang saya tunggu dari kemarin.', 'Kopi begini bisa bikin saya ronda sampai besok lusa!'],
  IKAN_RONDA: ['Lumayan, tinggal cari sambalnya.', 'Wah, dari jauh sudah kecium wanginya.', 'Ini baru ikan bakar! Tulangnya saja saya sayang.'],
};
/** Tambahan ucapan kalau masakannya berisi hasil kebun. */
export const ISINYA = (nama) => [`${nama}nya dari kebunmu? Enak!`, `Wah, ada ${nama.toLowerCase()}nya. Tambah lahap ini.`];
export const REDA = 'Ya sudah, jemurannya saya maafkan.';
export const kurangPadi = (n) => `Kurang ${n} padi lagi buat masak`;
export const RONDA = ['Sini, ngopi dulu.', 'Danaunya di balik gunung, ikuti jalan saja.', 'Awan kalau kenyang suka netes. Hati-hati lewat jemuran.', 'Capek? Tidur saja, padinya tetap tumbuh.'];
export const KEJADIAN = { penuh: 'Awannya kenyang', kolamSurut: 'Kolamnya surut sampai besok', habis: 'Airnya habis', angin: 'Angin kencang. Pegang talinya.', kenaSandal: 'Kena sandal, airnya tumpah', kurangIkan: 'Belum ada ikan, jagung, atau daging buat dibakar.', tanganPenuh: 'Tanganmu penuh. Antar dulu masakannya' };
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
/** Kabar tiap pagi, dihitung dalam petak. siap: bisa dipanen. terendam: menunggu karena kebanjiran. tidur: menunggu sampai saljunya lewat. */
export const pagi = ({ tumbuh, layu, siap, terendam, tidur }) => [siap ? `${siap} petak siap dipanen.` : tumbuh ? `${tumbuh} petak bertambah tinggi.` : layu || terendam || tidur ? '' : 'Belum ada yang tumbuh.', layu ? `${layu} petak layu karena kurang air, tapi masih hidup.` : '', terendam ? `${terendam} petak menunggu karena kebanjiran.` : '', tidur ? `${tidur} petak tidur sampai saljunya lewat.` : ''].filter(Boolean).join(' ');
