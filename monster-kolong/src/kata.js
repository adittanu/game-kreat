// Semua kalimat di permainan.
export const MONSTER = {
  sandal: { nama: 'Sandalung', barang: 'Sandal sebelah', ciri: 'Kiri, tali hijau, ukuran 40.', lihat: 'depan pintu, habis arisan.', cara: 'Larinya kencang. Jaga dia di dalam lingkaran sampai capek.', ketemu: ['Sekarang kamu tidak perlu pakai sandal beda warna ke warung.', 'Kiri dan kanan akhirnya bertemu lagi.'] },
  korek: { nama: 'Korekor', barang: 'Korek gas', ciri: 'Hijau, isinya tinggal separuh.', lihat: 'dipinjam teman, katanya sebentar.', cara: 'Dia pemalu. Diamkan HP-mu, nanti dia yang mendekat.', ketemu: ['Temanmu ternyata tidak salah. Minta maaf sana.', 'Isinya masih separuh. Tidak dipakai, cuma dikoleksi.'] },
  kaus: { nama: 'Kaoskuki', barang: 'Kaus kaki sebelah', ciri: 'Garis ungu, belum bolong.', lihat: 'masuk mesin cuci berdua, keluar sendirian.', cara: 'Dia tinggal di tempat gelap. Arahkan kamera ke kolong.', ketemu: ['Pasangannya sudah menunggu di laci sejak Lebaran.', 'Bukan salah mesin cuci.'] },
};
// Benda asli yang bisa dikenali kamera. Yang punya komentar sendiri dipakai waktu bendanya bukan yang dicari.
export const BENDA = {
  person: ['orang', 'Itu orang rumah, bukan monster.'], cat: ['kucing', 'Itu kucing. Kayaknya.'], dog: ['anjing', 'Itu anjing. Jangan dimasukkan kaleng.'], bird: ['burung'], chair: ['kursi'], couch: ['sofa'], bench: ['bangku'], bed: ['kasur'], 'dining table': ['meja'], backpack: ['tas ransel'], handbag: ['tas'], suitcase: ['koper'], umbrella: ['payung', 'Itu payung. Jangan dibuka di dalam rumah.'],
  cup: ['gelas'], bottle: ['botol'], 'wine glass': ['gelas'], bowl: ['mangkuk'], fork: ['garpu'], knife: ['pisau', 'Itu pisau. Hati-hati, taruh lagi.'], spoon: ['sendok'], banana: ['pisang'], apple: ['apel'], orange: ['jeruk'], cake: ['kue', 'Itu kue. Rengginang tetap lebih ampuh.'], sandwich: ['roti'], pizza: ['piza'], donut: ['donat'], remote: ['remote', 'Itu remote. Wah, tumben tidak hilang.'], tv: ['TV'], laptop: ['laptop', 'Itu laptop. Kerjaan nanti dulu.'], mouse: ['mouse'], keyboard: ['keyboard'], 'cell phone': ['HP', 'Itu HP. Lah, ini apa?'], clock: ['jam'], book: ['buku'], vase: ['vas'], scissors: ['gunting'], 'teddy bear': ['boneka', 'Itu boneka. Dia juga tidak tahu apa-apa.'], 'potted plant': ['tanaman'], refrigerator: ['kulkas', 'Itu kulkas. Lapar, ya?'], microwave: ['microwave'], oven: ['oven'], sink: ['wastafel'], toilet: ['kloset', 'Itu kloset. Jangan cari di situ.'], toothbrush: ['sikat gigi'], 'hair drier': ['pengering rambut'], motorcycle: ['motor', 'Itu motor. Kejauhan, balik ke dalam.'], bicycle: ['sepeda'], car: ['mobil', 'Itu mobil. Berburunya di dalam rumah saja.'],
};
export const namaBenda = (n) => BENDA[n]?.[0] || 'benda';
export const komentarBenda = (n, monster) => BENDA[n]?.[1] || (BENDA[n] ? `Itu ${BENDA[n][0]}. ${monster} tidak ada di situ.` : '');
export const SEMBUNYI = { sandal: 'kursi, sofa, atau tas', korek: 'gelas, botol, atau remote' };
export const PERINTAH = {
  benda: { sandal: 'Dia bersembunyi di balik kursi, sofa, atau tas. Arahkan kamera ke sana.', korek: 'Dia bersembunyi di balik gelas, botol, atau remote. Arahkan kamera ke sana.' }, belajar: 'Sebentar, kameranya sedang belajar mengenali benda.', gemerisik: 'Eh, ada yang bergerak.', ngintip: 'Itu dia!', 
  cari: { sandal: 'Dengar langkahnya. Putar HP-mu, dia lari di lantai.', korek: 'Pelan-pelan cari dia di lantai.', kaus: 'Cari tempat gelap: kolong kasur, kolong meja, belakang lemari.' },
  geser: { sandal: 'Dengar langkahnya. Geser layar, dia lari di lantai.', korek: 'Pelan-pelan geser layar, cari dia di lantai.', kaus: 'Geser layar ke kolong kasur. Dia suka yang gelap.' },
  sandal: 'Jaga dia di dalam lingkaran!', korek: 'Diam. Biar dia mendekat.', kaget: 'Yah, dia kaget. Diam dulu.', endus: 'Jangan gerak. Dia sedang mengendus kameramu.', intip: 'Ssst. Ada yang mengintip.', tarik: 'Tarik! Usap layar ke bawah berkali-kali.', petunjuk: 'Belum ketemu gelap? Tutup kameranya pakai tangan.', silau: 'Kena cahaya, dia sembunyi lagi. Cari gelap.', paling: 'Jangan berpaling. Cari gelap lagi.',
  kaleng: 'Dia mencium rengginang. Tekan layar waktu dia masuk kaleng.', dalam: 'Sekarang! Tekan dan tahan!', tutup: 'Tahan terus!', kosong: 'Kecepatan. Tunggu dia masuk dulu.', belum: 'Belum. Tunggu dia masuk kaleng.', lolos: 'Lepas! Tutupnya harus ditahan.', kabur: 'Rengginangnya habis, dia kabur! Kejar lagi.', dapat: 'Dapat!',
};
export const CELETUK = {
  sandal: { lihat: ['Eh, ketahuan!', 'Ini sandal nemu, kok!'], belok: ['Ciluk ba!', 'Kiri! Eh, kanan!', 'Sini kejar!'], hampir: ['Kok masih ngikut?', 'Haduh, betisku!'], capek: ['Istirahat... dulu...'], lompat: ['Hup!'] },
  korek: { lihat: ['Si-siapa?'], dor: ['DOR!'], kaget: ['AAA!', 'Jangan goyang!'], maju: ['Kamu baik, kan?', 'Pelan-pelan, ya...'], endus: ['Hmm. Bau tangan.', 'Ini mata apa kaca?'], lega: ['Oke, kita teman.'] },
  kaus: { gelap: ['Siapa itu?'], ujung: ['Jangan ditarik!'], melar: ['Aduduh!', 'Melar! Melar!', 'Itu ujungku!', 'Nanti kendor!'], lepas: ['PLOP!'], silau: ['Silau!'] },
  bibir: ['Hmm, wangi...', 'Rengginang?', 'Sedikit aja, deh.'], dalam: ['Kriuk kriuk!'], kecepatan: ['Hahaha!', 'Nyaris!'], lolos: ['Dadah!'], tutup: ['Woi!', 'Gelap!'],
};
export const HILANG_LAIN = ['Tutup kotak bekal', 'Remote TV', 'Gunting kuku', 'Pulpen'];
export const KAMERA = {
  ditolak: ['Kameranya belum diizinkan', 'Buka pengaturan situs di browser, izinkan Kamera, lalu coba lagi.'], tidakada: ['Kameranya tidak ketemu', 'Perangkat ini sepertinya tidak punya kamera yang bisa dipakai.'], dipakai: ['Kameranya sedang dipakai', 'Tutup aplikasi lain yang memakai kamera, lalu coba lagi.'], takbisa: ['Kameranya tidak bisa dibuka di sini', 'Coba buka game ini lewat Chrome atau Safari, bukan dari dalam aplikasi lain.'],
};
export const pilih = (d) => d[Math.floor(Math.random() * d.length)];
