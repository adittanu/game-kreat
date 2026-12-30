// Semua kalimat tentang tetangga: sapaan, hadiah, ulang tahun, titipan, dan obrolan antartetangga. Urutannya selalu Bu Tuti, Bu Nining, Bu Ratmi, Pak Ujang.
// Tidak mengubah keadaan. Setiap menambah barang yang bisa dititipkan atau tempat singgah, tambahkan kalimatnya di sini, lalu jalankan node tools/tes-tetangga.mjs.
import { rupiah } from '../angka.js'; import { NAMA as SIAPA } from '../obrolan/kata.js'; import { NAMA as BARANG } from '../kebun/kata.js'; import { NAMA as IKAN } from '../mancing/kata.js'; import { NAMA as MASAKAN } from '../masakan/kata.js';
export { SIAPA };
export const nama = (j) => BARANG[j] || IKAN[j] || (j === 'sambal' ? 'Sambal' : j === 'sate' ? 'Sate' : MASAKAN[j]) || j;
const kecil = (j) => nama(j).toLowerCase(), panggil = (i) => (i === 3 ? 'Pak' : 'Bu');
export const RESEP = { nasgor: 'Nasi goreng', ikanBakar: 'Ikan bakar', goreng: 'Gorengan daging', sate: 'Sate', jagungBakar: 'Jagung bakar', kopi: 'Kopi tubruk' };
/** Tempat, seperti yang ditulis di lembarnya. */
export const DI = { rumah: 'di rumahnya', warung: 'di depan warung', ronda: 'di pos ronda', danau: 'di tepi danau', kebun: 'di kebun Kakek', padang: 'di Padang Kembang', teh: 'di Kebun Teh', telaga: 'di Telaga Teratai', tuti: 'di rumah Bu Tuti', nining: 'di rumah Bu Nining', ratmi: 'di rumah Bu Ratmi' };
export const dimana = (i, ke, tiba) => (ke === 'rumah' && i === 3 ? (tiba ? 'di pos ronda' : 'jalan ke pos ronda') : ke === 'rumah' ? (tiba ? 'di rumahnya' : 'jalan pulang') : tiba ? DI[ke] : DI[ke].replace('di ', 'jalan ke '));
/** Sekilas tentang tiap orang, di lembarnya. */
export const TENTANG = ['Tetangga paling dekat dari sawah. Lemparan sandalnya jarang meleset.', 'Tinggal di atas bukit. Tahu semua kabar, dan tidak bisa menyimpannya.', 'Tinggal di pantai. Jarang bercanda, kelihatannya.', 'Penjaga ronda. Di planet yang selalu punya sisi malam, dia tidak pernah libur.'];
export const MUSIMNYA = { kembang: 'musim kembang', kemarau: 'musim kemarau', hujan: 'musim hujan', salju: 'musim salju' };
export const ultah = ([m, h], sisa) => (sisa === 0 ? 'Hari ini ulang tahunnya!' : sisa === 1 ? 'Besok ulang tahunnya' : `Ulang tahun: hari ${h} ${MUSIMNYA[m]}`);
export const LEMBAR = {
  warga: 'Tetangga', isiWarga: 'Mereka punya urusan masing-masing. Ketuk satu untuk melihat kesukaannya.', suka: 'Paling suka', belum: 'Belum tahu', masakan: 'Masakan kesukaannya', titip: 'Titipan', sisa: (n) => (n > 0 ? `sisa ${n} hari` : 'hari ini terakhir'), kado: 'Beri hadiah', kadoIsi: 'Pilih satu dari tasmu. Sehari sekali.', kadoUntuk: (i) => `Hadiah buat ${SIAPA[i]}`, pilih: 'Pilih dulu', kasih: 'Kasih', belumKenal: 'Belum tahu dia suka atau tidak.', janji: 'Ini sudah dijanjikan buat titipan.', kosong: 'Di tasmu belum ada yang bisa dijadikan hadiah.', sudah: 'Hadiahnya besok lagi', cari: 'Tunjukkan jalannya', batal: 'Berhenti mencari', kembali: 'Kembali', tutup: 'Permisi dulu, ya', tutupDaftar: 'Kembali ke planet', kenal: { 0: 'Dia kurang suka ini.', 1: 'Biasa saja buat dia.', 2: 'Dia suka ini.', 3: 'Ini kesukaannya!' }, siap: 'Sudah ada', punya: (n, dari) => `Baru ada ${n} dari ${dari}`, dibuat: 'Belum dibuat', kapanSaja: 'Tidak buru-buru', pesta: 'Hari ini ulang tahun!',
  antar: (t) => `Antar bungkusan dari ${SIAPA[t.siapa]} ke ${SIAPA[t.ke]}`, bawa: (t) => (t.resep ? `${RESEP[t.resep]} untuk ${SIAPA[t.siapa]}` : `${t.banyak} ${kecil(t.barang)} untuk ${SIAPA[t.siapa]}`), tawaran: 'Ada yang mau dititipkan', hati: (n) => `${n} dari 5 hati`,
};
export const KABAR = {
  titip: (t) => (t.ke === undefined ? `Titipan dicatat: ${t.resep ? RESEP[t.resep].toLowerCase() : `${t.banyak} ${kecil(t.barang)}`}` : `Bungkusannya masuk tas. Antar ke ${SIAPA[t.ke]}`), selesai: (t) => `${rupiah(t.upah)} dari ${SIAPA[t.i]}`, lewat: (t) => `${SIAPA[t.siapa]} sudah dapat ${t.resep ? RESEP[t.resep].toLowerCase() : kecil(t.barang)}nya sendiri`,
  hadiah: (e) => ['Kurang cocok, tapi diterima', 'Hadiahnya diterima', 'Dia suka!', 'Kesukaannya!'][e.nilai], pesta: (e) => (e.barang ? `Kamu dapat kenang-kenangan dari ${SIAPA[e.i]}` : `Kamu dapat amplop ${rupiah(e.uang)}`), ketemu: (i) => `Nah, ini ${SIAPA[i]}`, besok: (i) => `Besok ${SIAPA[i]} ulang tahun`, kini: (i) => `Hari ini ${SIAPA[i]} ulang tahun`, pasang: 'Ada di tasmu. Pasang lewat Hias planet',
};
/** Waktu pemain lewat dan orangnya mau menitip sesuatu. */
export const PANGGIL = ['Nak, boleh minta tolong?', 'Sini, saya butuh bantuan!', 'Ada yang mau saya titip.', 'Eh, bisa bantu saya?'];
/** Petunjuk di atas layar. g: isi saran() di aturan.js. */
export const petunjuk = ({ apa, i, antar }) => ({ temui: `Ikuti panahnya ke ${SIAPA[i]}.`, ultah: `${SIAPA[i]} ulang tahun. Bawakan sesuatu, yuk.`, serah: antar ? `Bungkusannya ditunggu ${SIAPA[i]}.` : `Pesanan ${SIAPA[i]} sudah ada. Antar, yuk.`, tawaran: `${SIAPA[i]} mau minta tolong. Datangi, lalu ketuk Ngobrol.`, sapa: `Dekati ${SIAPA[i]}, lalu ketuk Sapa.` })[apa] || '';
/** Baris di layar pagi. */
export const pagi = ({ ultah = -1, besok = -1 }) => (ultah >= 0 ? PAGI.kini(ultah) : besok >= 0 ? PAGI.besok(besok) : '');
export const PAGI = { kini: (i) => `Hari ini ${SIAPA[i]} ulang tahun. Sorenya semua kumpul di sana.`, besok: (i) => `Besok ${SIAPA[i]} ulang tahun. Siapkan sesuatu, yuk.` };

/** Ucapan waktu menerima hadiah, menurut seberapa sukanya: kurang, biasa, suka, dan paling suka. */
export const HADIAH = [
  [['Wah... nanti saya kasih ke kucing, ya.', 'Terima kasih. Niatnya yang saya simpan.'], ['Terima kasih, Nak. Pasti kepakai.', 'Repot-repot. Sini, saya bawa ke dapur.'], ['Nah, ini berguna! Sebentar lagi jadi sayur.', 'Aduh, pas sekali. Dapur saya lagi kosong.'], ['Kok tahu saya suka ini? Siapa yang bilang?', 'Ini! Ini yang saya cari seplanet!']],
  [['Oh... begini ya bentuknya dari dekat.', 'Saya terima. Tapi jangan bilang siapa-siapa.'], ['Terima kasih! Nanti saya ceritakan ke yang lain.', 'Baik sekali. Bu Tuti harus dengar ini.'], ['Wah, saya suka! Seisi bukit akan tahu.', 'Dari jauh tadi saya sudah menebak isinya!'], ['Aduh, kesukaan saya! Saya mau teriak dulu.', 'Ini kesukaan saya! Rahasia saya bocor, ya?']],
  [['Hm. Saya terima dengan berat hati.', 'Terlalu ramai rasanya buat saya.'], ['Terima kasih.', 'Boleh juga. Saya taruh dekat jendela.'], ['Saya senang. Ini muka senang saya.', 'Bagus. Saya hampir tersenyum.'], ['Ini kesukaan saya. Lihat, saya tersenyum.', 'Kamu bikin saya terharu. Sebentar saja, tapi.']],
  [['Wah, perut saya kurang cocok. Buat ganjal pintu, ya.', 'Terima kasih. Yang penting bukan tugas tambahan.'], ['Lumayan, buat teman jaga.', 'Terima kasih. Saya kantongi di sarung.'], ['Mantap! Malam ini tidak jadi ngantuk.', 'Wah, rezeki orang ronda!'], ['Ini kesukaan saya! Saya jadi melek betulan.', 'Kamu ini paling mengerti orang ronda!']],
];
/** Ucapan terima kasih di hari ulang tahunnya. */
export const PESTA = ['Kamu ingat! Sini, ada yang mau saya kasih.', 'Kamu ingat! Saya bahkan tidak perlu mengingatkan.', 'Kamu ingat. Saya simpan ini sejak lama.', 'Wah, kamu ingat! Saya sendiri hampir lupa.'];
/** Ucapan waktu titipannya sampai. */
export const SELESAI = [['Cepat sekali! Ini upahnya, jangan ditolak.', 'Nah, ini dia. Jadi masak juga saya.'], ['Terima kasih! Semua orang harus tahu kamu rajin.', 'Pas sekali! Tadi saya lihat kamu dari jauh.'], ['Tepat waktu. Saya kagum, diam-diam.', 'Terima kasih. Ini upahnya, sudah saya hitung.'], ['Mantap. Saya jadi tidak perlu bangun.', 'Wah, beres! Ini buat beli kopi.']];

/** Sapaan sehari-hari. k menentukan kalimat mana yang dipakai hari itu. */
const SAPA = [
  { ultah: ['Hari ini saya ulang tahun. Umurnya jangan ditanya, sandal saya dekat.'], kini: (n) => `Nanti sore kita ke tempat ${n}. Saya bawa panci, isinya masih rahasia.`, besok: (n) => `Besok ${n} ulang tahun. Kamu mau bawa apa? Jangan sama dengan saya.`,
    akrab: ['Kamu sudah saya anggap keluarga. Jadi kalau jemuran basah, kamu yang angkat.', 'Kalau lapar, ke rumah saja. Pancinya sekarang sudah ada.'],
    biasa: ['Sudah makan? Belum? Aduh, anak ini.', 'Sawahmu makin rapi. Kakekmu dulu barisannya miring semua.', 'Kalau lihat sandal saya yang kiri, tolong dibawa pulang.', 'Dari pagi saya sudah mencuci tiga kali. Yang dua karena awanmu.'],
    musim: { kembang: ['Musim kembang begini jemuran saya wangi sendiri.', 'Kembangnya banyak. Kemarin ada yang tumbuh di ember saya.'], kemarau: ['Panas begini jemuran kering sebelum sempat dijepit.', 'Musim kemarau itu musimnya ibu-ibu. Semua kering.'], hujan: ['Musim hujan. Jemuran saya sudah seminggu, sudah seperti keluarga.', 'Hujan lagi. Sandal saya pun ikut berenang.'], salju: ['Jemuran saya kaku semua. Daster saya bisa berdiri sendiri.', 'Dingin begini enaknya masak terus. Biar dekat api.'] },
    di: { warung: ['Saya cuma lihat-lihat. Pulangnya biasanya bawa satu keranjang.'], ronda: ['Pak Ujang butuh teman ngobrol. Kalau tidak, dia tidur.'], kebun: ['Saya mampir lihat kebunmu. Terongnya jangan lupa, ya.'], danau: ['Saya mencari sandal. Kemarin jatuhnya ke arah sini.'], nining: ['Mau dengar kabar? Bu Nining punya semuanya.'], ratmi: ['Bu Ratmi tadi tersenyum. Saya lihat sendiri.'] } },
  { ultah: ['Hari ini ulang tahun saya! Sudah saya umumkan dari atas bukit.'], kini: (n) => `Tahu tidak, ${n} hari ini ulang tahun. Saya sudah bilang ke semua orang.`, besok: (n) => `Besok ${n} ulang tahun. Katanya rahasia, makanya saya kasih tahu kamu.`,
    akrab: ['Rahasiamu aman di saya. Ya, amannya sekitar satu jam.', 'Kalau kamu cerita sesuatu, baru saya sebar kalau kamu izinkan.'],
    biasa: ['Tadi pagi saya lihat kamu jalan ke sana, lalu balik lagi. Lupa apa?', 'Dari bukit sini, kelihatan siapa yang sudah nyapu dan siapa yang belum.', 'Bukan mau ikut campur, tapi bajumu hari ini bagus.', 'Kang Asep kemarin mendaratnya miring. Saya lihat semuanya.'],
    musim: { kembang: ['Dari atas, planet kita seperti kue ulang tahun.', 'Lebahnya sibuk sekali. Saya jadi capek melihatnya.'], kemarau: ['Musim layangan. Saya paling tahu putusnya ke mana.', 'Udaranya bening. Saya bisa lihat sampai dapurmu.'], hujan: ['Kalau hujan, kabarnya jadi terlambat. Saya tersiksa.', 'Pelanginya kelihatan duluan dari bukit saya. Itu untungnya.'], salju: ['Semua putih. Jejak kaki siapa saja jadi ketahuan.', 'Sore ini ke pos ronda, ya. Semua kumpul, kabarnya lengkap.'] },
    di: { padang: ['Saya petik sedikit saja. Kembangnya tidak keberatan.'], teh: ['Pucuk teh paling enak dipetik sambil bergosip.'], ronda: ['Saya ke sini demi kabar. Kopinya bonus.'], warung: ['Di warung, kabar datang sendiri. Saya tinggal duduk.'], tuti: ['Bu Tuti lagi cerita soal panci. Sudah bagian ketiga.'], ratmi: ['Bu Ratmi itu pendiam. Jadi saya yang bicara buat berdua.'] } },
  { ultah: ['Hari ini saya ulang tahun. Biasa saja. Tapi terima kasih sudah datang.'], kini: (n) => `${n} ulang tahun. Saya sudah latihan tersenyum dari tadi pagi.`, besok: (n) => `Besok ${n} ulang tahun. Saya sudah siap, sejak tahun lalu.`,
    akrab: ['Kamu boleh duduk di sini tanpa bicara. Itu pujian tertinggi dari saya.', 'Kakekmu orang baik. Kamu mirip. Jangan besar kepala.'],
    biasa: ['Ombaknya hari ini datang tepat waktu.', 'Kamu datang. Pantas burung camarnya minggir.', 'Saya sedang tidak sibuk. Jangan bilang siapa-siapa.', 'Air laut asin karena ikannya tidak pernah mandi air tawar.'],
    musim: { kembang: ['Kembangnya bagus. Sayang, tidak bisa dimakan pakai sambal.', 'Serbuk kembang bikin saya bersin. Itu bukan menangis.'], kemarau: ['Musim cabai. Musim yang jujur.', 'Panas. Laut saya hampir jadi kuah.'], hujan: ['Hujan turun ke laut. Buang-buang air saja.', 'Jemuran saya menyerah. Saya belum.'], salju: ['Dingin. Ikannya pun minta dibakar.', 'Orang bilang saya dingin. Sekarang ada saingannya.'] },
    di: { danau: ['Danau itu laut yang belum percaya diri.'], warung: ['Saya beli garam. Rumah saya di laut, saya tahu.'], telaga: ['Teratainya tenang. Kami cocok.'], ronda: ['Saya di sini karena apinya hangat. Bukan karena kangen.'], tuti: ['Bu Tuti bicara, saya mengangguk. Kerja sama yang baik.'], nining: ['Dari sini laut saya kelihatan kecil. Jangan bilang lautnya.'] } },
  { ultah: ['Saya ulang tahun hari ini. Hadiahnya boleh tidur siang?'], kini: (n) => `${n} ulang tahun. Saya jaga dari sini dulu, siapa tahu kuenya lewat.`, besok: (n) => `Besok ${n} ulang tahun. Saya diingatkan Bu Nining. Tujuh kali.`,
    akrab: ['Kalau ada apa-apa, pukul kentongan. Saya bangun pada pukulan ketiga.', 'Kamu ini teman ronda terbaik. Yang lain pada tidur, termasuk saya.'],
    biasa: ['Aman. Semalam cuma ada satu maling, ternyata bayangan saya.', 'Saya tidak tidur. Mata saya cuma sedang istirahat.', 'Sarung ini serbaguna. Selimut, tas, dan alasan.', 'Ronda itu gampang. Yang susah meleknya.'],
    musim: { kembang: ['Musim kembang, nyamuknya ikut mekar.', 'Harum begini, saya jadi makin ngantuk.'], kemarau: ['Musim kemarau malamnya pendek. Saya untung.', 'Panas. Sarung saya jadi kipas.'], hujan: ['Hujan begini, maling pun malas.', 'Atap pos bocor satu. Sudah saya beri nama Tetes.'], salju: ['Dingin-dingin begini, sore kita kumpul di pos. Ada api.', 'Semalam ada orang putih berdiri diam. Ternyata boneka salju.'] },
    di: { warung: ['Saya jaga warungmu. Ya, sambil jaga kopinya.'], kebun: ['Singkongmu sudah besar belum? Saya tanya buat keamanan.'], danau: ['Saya memancing. Ikannya juga ronda, jadi saling jaga.'], tuti: ['Saya ke sini karena ada bau masakan.'], nining: ['Naik bukit bikin melek. Turunnya bikin tidur.'], ratmi: ['Suara ombak itu lagu tidur. Bahaya buat saya.'] } },
];
/** Kesukaan yang dibocorkan tetangga lain. */
export const BOCOR = [
  { terong: 'Bu Tuti itu kalau dapat terong, panci langsung naik ke kompor.', madu: 'Bu Tuti suka madu. Katanya buat tamu, tapi tamunya dia sendiri.', kelapa: 'Bu Tuti senang sekali kalau ada yang bawa kelapa. Semua dia beri santan.' },
  { stroberi: 'Bu Nining suka stroberi. Dia pernah cerita tiga jam soal itu.', teh: 'Kasih Bu Nining pucuk teh, nanti kabarnya makin lengkap.', teratai: 'Bu Nining suka bunga teratai. Diam-diam, tapi semua orang tahu.' },
  { cabai: 'Bu Ratmi makan cabai seperti makan kerupuk.', kerang: 'Bu Ratmi mengumpulkan kerang. Katanya tiap kerang ada orangnya.', gurame: 'Bu Ratmi pernah terharu gara-gara gurame. Matanya berkaca-kaca.' },
  { singkong: 'Pak Ujang rela bangun demi singkong.', akik: 'Pak Ujang suka batu akik. Jarinya sudah penuh, sekarang giliran jempol.', jahe: 'Kasih Pak Ujang jahe. Dia ronda sampai pagi betulan.' },
];
const putar = (L, k) => L[k % L.length];
/** Kalimat dari ucapan yang dipilih sapa() di aturan.js. hari: supaya kalimatnya berganti tiap hari. */
export function sapaan(i, ucap, hari = 1) { const [apa, a, b] = ucap.split('.'), K = SAPA[i]; return apa === 'kini' || apa === 'besok' ? K[apa](SIAPA[a]) : apa === 'bocor' ? BOCOR[a][b] : apa === 'di' ? putar(K.di[a] || K.biasa, hari) : apa === 'musim' ? putar(K.musim[a], hari >> 1) : putar(K[apa] || K.biasa, hari >> 1); }

/** Kenapa barangnya dibutuhkan. Kalimat pertama tawarannya. */
export const ALASAN = {
  kangkung: 'Saya mau menumis, tapi kangkungnya masih di kebunmu.', bawang: 'Bawang merah saya habis. Dapur jadi tidak punya alasan buat menangis.', tomat: 'Saya mau bikin sayur bening, tapi belum ada merahnya.', jagung: 'Malam ini saya mau bikin perkedel jagung.', cabai: 'Masakan saya hambar terus. Kurang cabai.', semangka: 'Panas-panas begini saya melamun soal semangka.',
  singkong: 'Saya mau bikin keripik singkong buat teman ngobrol.', kacang: 'Saya mau bikin rempeyek, tapi baru ada tepungnya.', terong: 'Saya sedang ingin terong balado.', wortel: 'Saya mau masak sop, tapi supnya masih air semua.', kol: 'Saya mau bikin bakwan. Kolnya yang belum ada.', stroberi: 'Saya belum pernah bikin selai. Mau coba sekali seumur hidup.',
  jamur: 'Sehabis hujan biasanya ada jamur. Saya mau bikin pepes.', madu: 'Tenggorokan saya kering karena kebanyakan ngobrol. Butuh madu.', kopi: 'Toples kopi saya tinggal toplesnya.', limau: 'Sambal tanpa jeruk limau itu seperti ada yang lupa disebut.', jahe: 'Badan saya masuk angin. Butuh jahe.', rebung: 'Saya mau bikin lumpia. Isinya rebung, bukan harapan.', kelapa: 'Saya mau bikin santan, tapi pohonnya ketinggian.', kerang: 'Saya mau bikin hiasan jendela dari kerang.', teh: 'Teh di rumah tinggal ampasnya.', teratai: 'Meja saya kosong. Cocoknya bunga teratai.', akik: 'Cincin saya bolong. Batunya jatuh entah ke mana.',
  telur: 'Saya mau bikin kue, tapi ayam saya tidak punya.', kayu: 'Kursi saya patah satu kaki. Sekarang jadi ayunan.', sambal: 'Nasi saya sudah matang, tapi sepi tanpa sambal.', mujair: 'Saya ingin pindang mujair seperti buatan ibu saya dulu.', nila: 'Saya mau masak nila kuah kuning.', lele: 'Sudah lama saya tidak makan pecel lele.', gabus: 'Kata orang ikan gabus bagus buat tenaga.', mas: 'Saya mau bikin pepes ikan mas.', gurame: 'Ada tamu yang mau datang. Masa disuguhi kerupuk?',
  susu: 'Saya mau bikin puding susu.', dagingAyam: 'Saya mau masak opor.', dagingKambing: 'Saya mau masak gulai.', dagingSapi: 'Saya mau masak rendang.',
  nasgor: 'Saya lagi malas masak.', ikanBakar: 'Dari tadi kecium asap ikan, tapi piring saya kosong.', goreng: 'Saya ingin yang digoreng garing.', sate: 'Semalam saya mimpi makan sate. Bangunnya kecewa.', jagungBakar: 'Sore begini enaknya makan jagung bakar.', kopiJadi: 'Mata saya sudah tinggal setengah watt.',
};
/** Bungkusan antartetangga: isinya, kata yang menitip, dan kata yang menerima. Kuncinya siapa.ke. */
export const ANTAR = {
  '0.1': ['rantang', 'Rantang Bu Nining ketinggalan di dapur saya sejak lebaran.', 'Rantang saya! Kok jadi lebih ringan? Oh, sudah dicuci.'], '0.2': ['daster', 'Daster Bu Ratmi terbang ke jemuran saya. Jangan tanya bagaimana.', 'Pantas saya merasa ada yang kurang.'], '0.3': ['lauk', 'Pak Ujang belum makan, saya yakin. Tolong antar lauk ini.', 'Wah, masih hangat! Ronda jadi ada artinya.'],
  '1.0': ['surat', 'Ini surat buat Bu Tuti. Isinya rahasia, soal siapa yang suka mendengkur.', 'Mendengkur? Suami saya itu. Saya cuma bernapas mantap.'], '1.2': ['teropong mainan', 'Bu Ratmi harus lihat bukit saya dari dekat. Antar teropong ini, ya.', 'Sekarang saya bisa melihat Bu Nining melihat saya.'], '1.3': ['daftar tamu', 'Ini catatan siapa saja yang lewat semalam. Pak Ujang pasti butuh.', 'Lengkap sekali. Sebenarnya yang ronda siapa, ya?'],
  '2.0': ['ikan asin', 'Ikan asin buat Bu Tuti. Bungkusnya tiga lapis, demi perdamaian.', 'Wanginya sampai duluan! Terima kasih, Nak.'], '2.1': ['kerang', 'Kerang buat Bu Nining. Bilang suaranya ombak, supaya dia mau mendengar.', 'Sst, diam. Kerangnya lagi cerita.'], '2.3': ['selimut', 'Selimut buat Pak Ujang. Supaya sarungnya bisa istirahat.', 'Selimut! Sekarang saya bisa jaga sambil... jaga.'],
  '3.0': ['sandal kiri', 'Semalam ada sandal jatuh dari langit. Pasti punya Bu Tuti.', 'Sandal kiri saya! Awas kalian, awan-awan.'], '3.1': ['kentongan kecil', 'Kentongan kecil buat Bu Nining. Supaya kalau ada kabar, tidak usah teriak.', 'Pak Ujang perhatian sekali. Nanti saya pukul tiap jam.'], '3.2': ['lampu', 'Lampu ini buat Bu Ratmi. Rumahnya gelap kalau malam.', 'Terang. Sekarang ikannya yang tidak bisa tidur.'],
};
const JANJI = [(u) => `Nah, begitu. Upahnya ${u}, dan jangan ditawar.`, (u) => `Asyik! Upahnya ${u}. Saya umumkan dulu, ya.`, (u) => `Baik. Upahnya ${u}. Saya tunggu di sini, atau di sana.`, (u) => `Mantap. Upahnya ${u}. Bangunkan saya kalau sudah ada.`], TOLAK = ['Tidak apa-apa. Saya tanya ayam dulu.', 'Ya sudah. Saya cuma cerita ke tiga orang, kok.', 'Tidak apa-apa. Saya terbiasa menunggu ombak.', 'Tidak apa-apa. Saya juga sering bilang begitu.'];
/** Tawaran titipan sebagai obrolan biasa, supaya layarnya sama dengan cerita. akibat.mau berarti diterima. */
export function tawaran(t) {
  const i = t.siapa, B = panggil(i), minta = t.ke !== undefined ? `Bisa antarkan ke ${SIAPA[t.ke]}?` : t.resep ? `Bisa buatkan ${RESEP[t.resep].toLowerCase()}?` : `Bisa carikan ${t.banyak} ${kecil(t.barang)}?`, awal = t.ke !== undefined ? ANTAR[`${i}.${t.ke}`][1] : ALASAN[t.resep === 'kopi' ? 'kopiJadi' : t.resep || t.barang];
  return { id: 'titipan', tawaran: t, siapa: i, awal: [['a']], simpul: { a: { kata: awal, ke: 'b' }, b: { kata: `${minta} ${t.ke === undefined ? 'Enam hari cukup, kan?' : 'Tidak buru-buru, kok.'}`, pilih: [{ kata: `Siap, ${B}!`, ke: 'ya', akibat: { mau: true } }, { kata: `Lain kali ya, ${B}`, ke: 'tidak' }] }, ya: { kata: JANJI[i](rupiah(t.upah)) }, tidak: { kata: TOLAK[i] } } };
}
export const terima = (t, k) => (t.ke !== undefined ? ANTAR[`${t.siapa}.${t.ke}`][2] : putar(SELESAI[t.siapa], k)), bungkusan = (t) => ANTAR[`${t.siapa}.${t.ke}`][0];

/** Obrolan yang terdengar waktu dua tetangga bertemu. Tiap baris: siapa dan katanya. */
export const RUMPI = [
  [[0, 'Panci saya yang besar sudah ketemu, lho.'], [1, 'Saya tahu. Saya yang cerita ke semua orang.']], [[0, 'Bu, jemuran saya wangi, ya?'], [1, 'Wangi. Dari bukit saja kecium.']], [[1, 'Bu Tuti, tahu tidak...'], [0, 'Belum. Cepat, sebelum awan itu lewat.']],
  [[0, 'Bu Ratmi kok diam saja?'], [2, 'Saya sedang ramai di dalam.']], [[2, 'Ikannya habis saya beri sambal.'], [0, 'Ikannya atau sambalnya?'], [2, 'Air minum saya.']], [[0, 'Senyum sedikit, Bu.'], [2, 'Ini sudah.']],
  [[3, 'Semalam aman, Bu.'], [0, 'Semalam Bapak mendengkur.'], [3, 'Itu suara patroli.']], [[0, 'Sarungnya dicuci kapan, Pak?'], [3, 'Kalau hujan.']], [[3, 'Bu, masak apa hari ini?'], [0, 'Bapak kok datangnya selalu jam segini?']],
  [[1, 'Bu Ratmi, ada kabar apa?'], [2, 'Tidak ada.'], [1, 'Nah, itu dia kabarnya!']], [[1, 'Kemarin ibu tersenyum, ya?'], [2, 'Itu silau.']], [[2, 'Kok tahu saya masak ikan?'], [1, 'Saya tahu ikannya juga.']],
  [[1, 'Pak, semalam siapa yang lewat?'], [3, 'Saya, Bu. Dua kali.']], [[3, 'Bu Nining tidak capek naik bukit?'], [1, 'Capek itu kalau kabarnya basi.']],
  [[3, 'Dingin ya, Bu.'], [2, 'Anginnya atau saya?']], [[2, 'Bapak jaga atau tidur?'], [3, 'Bergantian, Bu. Mata kiri dulu.']],
];
/** Obrolan ke-k untuk dua orang yang bertemu. */
export const rumpi = (a, b, k) => { const L = RUMPI.filter((r) => r.every(([i]) => i === a || i === b)); return L[k % L.length]; };
