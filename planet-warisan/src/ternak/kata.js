// Semua kalimat soal ternak: nama, corak, lembar kandang, lembar hewan, dan pasar hewan.
import { HEWAN, TERNAK, rupiah } from '../angka.js'; import { caraPakai } from '../masakan/kata.js';
export const JENIS = { ayam: 'Ayam', kambing: 'Kambing', sapi: 'Sapi' };
export const CORAK = {
  ayam: { kampung: 'Ayam kampung', putih: 'Ayam putih', blorok: 'Ayam blorok', cemani: 'Ayam cemani' }, kambing: { kacang: 'Kambing kacang', marica: 'Kambing marica', etawa: 'Kambing etawa', gembrong: 'Kambing gembrong' }, sapi: { bali: 'Sapi bali', madura: 'Sapi madura', ongole: 'Sapi ongole', perah: 'Sapi perah' },
};
/** Cerita tiap corak di buku ternak. */
export const CERITA = {
  ayam: { kampung: 'Lincah, dan hafal jalan pulang.', putih: 'Bulunya gampang ketahuan kalau habis main tanah.', blorok: 'Totol-totol dari kepala sampai ekor.', cemani: 'Hitam semua, sampai ke jenggernya.' },
  kambing: { kacang: 'Kecil, gesit, dan makannya cepat.', marica: 'Asalnya dari Sulawesi. Tahan panas.', etawa: 'Telinganya panjang. Susunya paling banyak.', gembrong: 'Poninya panjang sampai menutupi mata.' },
  sapi: { bali: 'Pantat dan kakinya putih, seperti pakai kaus kaki.', madura: 'Merah bata, dan larinya kencang.', ongole: 'Putih dan punya punuk.', perah: 'Belang hitam putih. Susunya paling banyak.' },
};
/** Nama yang dipakai sampai pemain menggantinya sendiri. */
export const NAMA_AWAL = 'Kremes';
export const PANGGILAN = {
  ayam: ['Serundeng', 'Kemiri', 'Ketumbar', 'Jinten', 'Lengkuas', 'Kencur', 'Cengkih', 'Merica', 'Kunyit', 'Pandan', 'Selasih', 'Wijen', 'Rengginang', 'Rempeyek', 'Cireng', 'Opak'],
  kambing: ['Dodol', 'Wajik', 'Klepon', 'Onde-onde', 'Cenil', 'Getuk', 'Lupis', 'Putu', 'Serabi', 'Nagasari', 'Cucur', 'Lemper'], sapi: ['Bakpao', 'Srikaya', 'Gemblong', 'Bolu', 'Bika', 'Lapis', 'Bakpia', 'Martabak', 'Apem', 'Kue Lumpur'],
};
/** Sebutan menurut umur dan kelaminnya. k kosong berarti belum ketahuan. */
export const SEBUTAN = { ayam: [['Anak ayam', 'Anak ayam'], ['Ayam dara', 'Jago muda'], ['Ayam betina', 'Ayam jago']], kambing: [['Anak kambing betina', 'Anak kambing jantan'], ['Kambing remaja betina', 'Kambing remaja jantan'], ['Kambing betina', 'Kambing jantan']], sapi: [['Anak sapi betina', 'Anak sapi jantan'], ['Sapi remaja betina', 'Sapi remaja jantan'], ['Sapi betina', 'Sapi jantan']] };
export const sebutan = (j, fase, k) => SEBUTAN[j][fase][k === 'j' ? 1 : 0], kelamin = (k) => (k === 'b' ? 'Betina' : k === 'j' ? 'Jantan' : 'Belum ketahuan jantan atau betina');
/** Ucapannya waktu dielus, tiga tingkat umur. Ayam yang berkokok hanya jago dewasa. */
export const BUNYI = { ayam: [['Ciap!', 'Ciap ciap!'], ['Petok!', 'Kok kok kok.'], ['Petok petok!', 'Kok kok kok.']], jago: ['Kukuruyuk!', 'Kok!'], kambing: [['Mbek!', 'Mbeee.'], ['Mbek!', 'Mbeeek.'], ['Mbeeek!', 'Mbek.']], sapi: [['Moo?', 'Mooh!'], ['Mooh.', 'Mooo.'], ['Mooo!', 'Mooh.']] };
export const bunyinya = (j, fase, k, hari) => { const L = j === 'ayam' && fase === 2 && k === 'j' ? BUNYI.jago : BUNYI[j][fase]; return L[hari % L.length]; };
/** Lembar kandang. */
export const KANDANG = {
  judul: (j) => `Kandang ${JENIS[j].toLowerCase()}`, tempat: (n, muat) => `Terisi ${n} dari ${muat} tempat`, pakan: 'Pakan', sisa: (n, perlu) => (perlu ? `Punya ${n}, sehari perlu ${perlu}` : `Punya ${n}`), beli: (n) => `Beli ${n} pakan`,
  punya: (n) => (n ? `Punya ${n}` : 'Belum ada'), tetaskan: 'Tetaskan satu telur', dierami: (n, malam) => `${n} telur dierami. ${malam === 1 ? 'Besok pagi ada yang menetas.' : `${malam} hari lagi ada yang menetas.`}`,
  halangTetas: { induk: 'Butuh ayam betina dewasa buat mengerami.', jago: 'Butuh ayam jago dewasa, supaya telurnya ada isinya.', telur: 'Belum ada telur. Ayam betina bertelur kalau kenyang.', penuh: `Induknya hanya muat ${TERNAK.eram} telur.`, tempat: 'Kandangnya penuh. Bangun satu lagi dulu.' },
  hewan: 'Penghuninya', kosong: (j) => `Belum ada ${JENIS[j].toLowerCase()}nya. Beli dulu, nanti Kang Asep yang mengantar.`, pesan: (j) => `Beli ${JENIS[j].toLowerCase()}`, bangun: 'Bangun kandang', buku: 'Buku ternak', tutup: 'Kembali', lapar: 'Lapar', kenyang: 'Kenyang', susu: 'Susunya siap diperah', bunting: 'Bunting',
};
/** Lembar satu hewan. */
export const HEWANNYA = {
  tutup: 'Kembali', umur: (n) => (n ? `umur ${n} hari` : 'baru lahir'), dijemput: (n) => `Kang Asep yang menjemput dan membayar ${rupiah(n)}.`, ganti: 'Ganti nama', simpan: 'Simpan', isian: 'Nama barunya', hati: (n) => `Hati ${n} dari ${TERNAK.hati.length}`, besar: (sisa) => (sisa === 1 ? 'Besar sesudah makan sehari lagi' : `Besar sesudah makan ${sisa} hari lagi`), lapar: 'Belum makan hari ini', kenyang: 'Sudah makan hari ini',
  bunting: (sisa) => (sisa === 1 ? 'Bunting, besok lahir kalau hari ini makan' : `Bunting, lahir ${sisa} hari lagi`), telur: 'Bertelur tiap pagi kalau kenyang', eram: 'Sedang mengerami', tanpaKandang: 'Belum bertelur, karena kandangnya belum jadi', susu: (n) => `Memberi ${n} susu tiap pagi kalau kenyang`, siap: 'Susunya siap diperah',
  jodohkan: 'Jodohkan', jodoh: (nama) => `Jodohnya ${nama}`, halangJodoh: { jeda: 'Baru melahirkan. Biarkan istirahat dulu.', sayang: `Belum cukup dekat denganmu. Elus dan beri makan sampai hatinya ${TERNAK.jodoh}.`, jantan: (j) => `Butuh ${JENIS[j].toLowerCase()} jantan dewasa.`, tempat: 'Kandangnya penuh. Bangun satu lagi dulu.' }, telurnya: 'Kalau mau anak ayam, tetaskan telurnya dari lembar Kandang.',
  pindah: 'Pindah kandang', jual: (n) => `Jual, ${rupiah(n)}`, sibuk: 'Kang Asep sedang ada tugas lain.', potong: 'Jadikan daging', dapat: (nama, n) => `Dapat ${n} ${nama.toLowerCase()}`,
  yakinJual: (nama) => `Jual ${nama}?`, yakinPotong: (nama) => `Jadikan ${nama} daging?`, tidakKembali: (nama) => `${nama} tidak bisa kembali lagi.`, terakhir: (j) => `Ini ${j} terakhirmu.`, yaJual: 'Ya, jual', yaPotong: 'Ya, jadikan daging', batal: 'Batal',
};
/** Lembar beli hewan. */
export const PASAR = { judul: (j) => `Beli ${JENIS[j].toLowerCase()}`, isi: 'Semuanya masih kecil. Kang Asep yang mengantar, dan besok coraknya ganti.', jadi: (n) => `Besar dalam ${n} hari`, penuh: 'Kandangnya tidak muat', halang: { kurir: 'Kang Asep sedang ada tugas lain. Tunggu sebentar.', tempat: 'Kandangnya penuh. Bangun satu lagi dulu.' }, kurang: (n) => `Kurang ${rupiah(n)}`, baru: 'Belum pernah punya', tutup: 'Kembali' };
/** Memilih kandang yang mau dibangun. */
export const BANGUN = { judul: 'Bangun kandang', isi: 'Tiap jenis hewan tinggal di kandangnya sendiri.', muat: (n) => `Muat ${n} ekor`, ada: (n) => `Punya ${n}`, tas: 'Ada di tas', kurang: (n, bahan) => `Kurang ${rupiah(n)}, atau pakai ${bahan}`, tutup: 'Kembali' };
export const BUKU = { judul: 'Buku ternak', isi: (n, semua) => `${n} dari ${semua} corak sudah pernah kamu punya.`, belum: 'Belum pernah punya', sejak: (hari) => `Sejak hari ${hari}`, caranya: 'Corak lain bisa muncul waktu beranak, atau dibeli.' };
/** Petunjuk di planet. */
export const PETUNJUK = { kandangKakek: 'Kakek menyiapkan bahan kandang ayam. Dekati, lalu tahan Bangun.', bangun: 'Kandangnya tinggal dibangun. Dekati, lalu tahan Bangun.', isiKandang: 'Kandangnya masih kosong. Ke pintunya, lalu ketuk Kandang.', kandangAyam: 'Kamu bisa bikin kandang ayam. Ketuk Kandang, lalu Bangun kandang.', kandangKambing: 'Kamu bisa bikin kandang kambing. Ketuk Kandang, lalu Bangun kandang.', kandangSapi: 'Kamu bisa bikin kandang sapi. Ketuk Kandang, lalu Bangun kandang.', ternak: 'Ayam Kakek belum makan. Ke kandangnya, lalu ketuk Pakan.', pakan: 'Ternakmu belum makan. Dekati, lalu ketuk Pakan.', perah: 'Susunya sudah siap. Dekati, lalu tahan Perah.', telur: 'Ada telur di sarang. Lewati saja, nanti terambil sendiri.', beliPakan: 'Pakannya habis. Beli lagi di depan kandang.' }, PETUNJUK_KETUK = { kandangKakek: 'Kakek menyiapkan bahan kandang ayam. Dekati, lalu ketuk Bangun.', bangun: 'Kandangnya tinggal dibangun. Dekati, lalu ketuk Bangun.', perah: 'Susunya sudah siap. Dekati, lalu ketuk Perah.' }, TOMBOL = { bangun: 'Bangun', pakan: 'Pakan', perah: 'Perah', elus: 'Elus', kandang: 'Kandang', hewan: 'Lihat' };
export const HASIL = { telur: 'Telur', susu: 'Susu', pakan: 'Pakan', dagingAyam: 'Daging ayam', dagingKambing: 'Daging kambing', dagingSapi: 'Daging sapi' };
/** Ucapan Kang Asep waktu membawa hewan. */
export const KURIR = { antar: ['Sepanjang jalan dia minta duduk di depan.', 'Ini dia. Helm saya tadi hampir dimakan.', 'Sudah sampai! Turunnya pelan-pelan, ya.'], jemput: ['Ayo naik. Pegangan yang kencang, ya.', 'Tenang, saya bawanya pelan-pelan.', 'Duduk manis di belakang, ya.'] };
/** Guna tiap barangnya di lembar Tas. */
export const GUNA = { telur: (h) => `Bisa ditetaskan dari kandang, atau dijual ${rupiah(h)} di pasar.`, susu: (h) => `${caraPakai('susu')}Laku ${rupiah(h)} di pasar.`, pakan: 'Buat makan ternak. Didapat dari jerami, rumput liar, atau beli di kandang.', daging: (h) => `Bisa digoreng di dapur, dibuat sate, atau dijual ${rupiah(h)} di pasar.` };
/** Tulisan singkat waktu ada kejadian. */
export const KEJADIAN = {
  kandangJadi: { ayam: 'Kandang ayamnya jadi!', kambing: 'Kandang kambingnya jadi!', sapi: 'Kandang sapinya jadi!' }, kandangLagi: 'Kambing dan sapi butuh kandangnya sendiri.', pakan: (n) => (n === 1 ? 'Satu ekor kenyang' : `${n} ekor kenyang`), pakanHabis: 'Pakannya habis. Beli lagi di kandang.', telur: (n) => `+${n} telur`, susu: (n) => `+${n} susu`, tetaskan: 'Telurnya mulai dierami', jodoh: (a, b) => `${a} dan ${b} berjodoh`, dijual: (nama, n) => `${nama} dibeli orang, ${rupiah(n)}`, potong: (nama, n) => `+${n} ${nama.toLowerCase()}`, tiba: (nama) => `${nama} sampai di kandang`, antar: 'Kang Asep sedang mengantarnya', jemput: (nama) => `Kang Asep sedang menjemput ${nama}`, pamit: (nama) => `${nama} ikut Kang Asep ke pasar`, pindah: (nama) => `${nama} pindah kandang`, corak: (nama) => `Corak baru di buku ternak: ${nama.toLowerCase()}`, hati: (nama, n) => `${nama} makin sayang. Hatinya ${n}`, nama: (nama) => `Sekarang namanya ${nama}`,
};
/** Kabar ternak tiap pagi. t: yang dikembalikan Ternak.pagi(). */
export function pagi(t) {
  const h = [], nama = (L) => (L.length === 1 ? L[0].nama : `${L.slice(0, -1).map((x) => x.nama).join(', ')} dan ${L.at(-1).nama}`);
  if (t.tetas.length) h.push(t.tetas.length === 1 ? 'Satu telur menetas!' : `${t.tetas.length} telur menetas!`); if (t.lahir.length) { const j = JENIS[t.lahir[0].j].toLowerCase(); h.push(t.lahir.length === 1 ? `Ada anak ${j} lahir, namanya ${t.lahir[0].nama}!` : `${t.lahir.length} anak ${j} lahir!`); } if (t.datang) h.push(`${t.datang.nama} sudah sampai di kandang.`);
  const besar = t.besar.filter((x) => x.umur === HEWAN[x.j].dewasa); if (besar.length && besar.length <= 2) h.push(`${nama(besar)} sudah dewasa.`); if (t.telur) h.push(`${t.telur} telur menunggu di sarang.`); if (t.susu) h.push(t.susu === 1 ? 'Satu ekor siap diperah.' : `${t.susu} ekor siap diperah.`); return h.slice(0, 2).join(' ');
}
