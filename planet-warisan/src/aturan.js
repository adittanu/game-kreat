// Aturan Planet Warisan, terpisah dari tampilan. Permainannya tidak ada akhirnya, dan keadaannya bisa disimpan sebagai JSON. maju() dipanggil 60 kali sedetik.
import * as U from './ruang.js'; import { HARI, JALAN, AWAN, PADI, KOLAM, JEMURAN, ANGIN, TIDUR, MANCING, MASAK, BAKAR, WARUNG, HARGA, BENAHI, HIAS, BAJU, RUMAH, FOTO, KEBUN, ALAT, TERNAK, HEWAN, DAGING, SAJIAN, BULAN } from './angka.js'; import { AIR, BAJAJ, BAKARAN, CERMIN, DAPUR, DERMAGA, HALAMAN, HALANGAN, JAGA, JEMURAN3, LADANG, LIAR, MULAI, PETI, PINTU, PUNCAK, RAK, TETANGGA, diDermaga, diJembatan } from './peta.js'; import * as Petak from './petak.js'; import * as Obrolan from './obrolan/aturan.js'; import * as Musim from './musim/aturan.js'; import * as Hias from './hias/aturan.js'; import * as Baju from './baju/aturan.js'; import * as Rumah from './rumah/aturan.js'; import * as Foto from './foto/aturan.js'; import * as Kebun from './kebun/aturan.js'; import * as Alam from './alam/aturan.js'; import * as Alat from './alat/aturan.js'; import * as Ternak from './ternak/aturan.js'; import * as Denah from './ternak/kandang.js'; import * as Jelajah from './jelajah/aturan.js'; import * as Masakan from './masakan/aturan.js'; import * as Tetangga from './tetangga/aturan.js'; import * as KataTetangga from './tetangga/kata.js'; import * as Tingkat from './alat/tingkat.js'; import * as Bulan from './bulan/aturan.js'; import { BAJAJ as PARKIR } from './bulan/peta.js'; import { RAK as RAK_WARUNG, barangnya, hargaPiring } from './masakan/aturan.js';
const { jarak, menuju, rebahkan, satukan, panjang, tambah, kali, titik, geser, bawa, rangka, sudut, putar, jepit } = U, { min, max, exp, PI, sin, cos } = Math;
export const LANGKAH = 1 / 60, VERSI = 8, BULAN_TURUN = PARKIR.turun;
const acak = (s) => { s.benih = (s.benih * 16807) % 2147483647; return (s.benih - 1) / 2147483646; }, antara = (s, [a, b]) => a + (b - a) * acak(s);
const kabar = (s, jenis, isi = {}) => { s.kabar.push({ jenis, ...isi }); };

export function mulai(benih = 7) {
  const n = [...MULAI.orang];
  return { versi: VERSI, benih: (benih * 7919) % 2147483646 + 1, t: 0, hari: 1, giring: false, hujan: false, kabar: [], tahanTidur: 0,
    /* Pekerjaan di lahan. garap: yang dipilih selama tombolnya ditahan, sedang: yang benar-benar dikerjakan sekarang, garapan: lahan baru yang belum selesai dicangkul, urus dan jauh: apakah pemainnya sedang mengurus kebun atau sudah pergi. */
    garap: '', sedang: '', garapan: null, nganggur: 0, lamaGarap: 0, jedaTanam: 0, urus: 0, jauh: { apa: '', d: 0, n: 0 },
    orang: { n, v: [0, 0, 0], hadap: rangka(n).bawah, jalan: 0 }, kam: kali(rangka(n).bawah, -1),
    awan: { n: [...MULAI.awan], v: [0, 0, 0], isi: 3, minum: false, netes: false, kenyang: false, bentur: 0 },
    petak: Kebun.petakAwal(), kolam: KOLAM.jatah,
    jemuran: JEMURAN3.map(() => ({ basah: 0, marah: 0, sandal: 0 })), angin: { t: 0, tunggu: 20, arah: 0 },
    catatan: { petik: 0, tanam: 0, tumbuh: 0, layu: 0, siram: 0, buang: 0, kenaJemuran: 0, tetes: 0, jarak: 0, minum: 0, mancing: 0, hias: 0, baju: 0, rumah: 0, perabot: 0, kebun: 0, lahan: 0, bibit: 0, tebang: 0, pecah: 0, bongkar: 0, ternak: 0, goreng: 0, kandang: 0, tambang: 0, tempa: 0 },
    /* Bagian yang dipakai bersama semua kegiatan. tas: bahan menurut namanya. masakan: piring yang sedang dibawa. resep: catatan tiap masakan. minum: hari terakhir pemainnya minum kopi, dan bintang kopinya. ikan: berapa kali tiap jenis tertangkap dan yang terpanjang dalam cm. suka dan makan: hati tiap tetangga, dan hari terakhir dia dikasih. obrolan: cerita yang sudah didengar, jawaban yang diingat tetangga, dan hari terakhir mengobrol dengan masing-masing. */
    tas: { padi: 0, pakan: TERNAK.pakan.awal }, masakan: [], resep: {}, minum: { hari: 0, bintang: 0 }, ikan: {}, suka: TETANGGA.map(() => 0), makan: TETANGGA.map(() => 0), obrolan: { selesai: {}, ingat: {}, hari: TETANGGA.map(() => 0) },
    /* uang dalam rupiah. warung: hari terakhir dibuka dan banyaknya yang sudah dilayani hari itu, sesi: berapa kali dibuka, punya: yang sudah dibenahi, bon: utang tiap tetangga dan hari berutangnya. */
    hariMancing: 0, uang: 0, warung: { hari: 0, laku: 0, sesi: 0, total: 0, punya: {}, bon: TETANGGA.map(() => 0), bonHari: TETANGGA.map(() => 0) },
    /* Barang yang dipasang pemain dan yang masih di gudang. Isinya dijelaskan di hias/aturan.js. */
    hias: Hias.awal(),
    /* Yang dipakai pemain dan isi lemarinya. Isinya dijelaskan di baju/aturan.js. */
    baju: Baju.awal(),
    /* Isi rumah Kakek. Isinya dijelaskan di rumah/aturan.js. */
    rumah: Rumah.awal(),
    /* Foto, titipan Kakek, dan kartu posnya. Isinya dijelaskan di foto/aturan.js. Gambarnya sendiri disimpan terpisah, di foto/album.js. */
    foto: Foto.awal(),
    /* Bibit yang dipegang, peti kiriman, catatan panen, dan kurir pasarnya. Isinya dijelaskan di kebun/aturan.js, begitu juga isi petak. */
    kebun: Kebun.awal(), kurir: Kebun.kurirAwal(),
    /* Pohon dan batu yang sudah ada di planet, dan alat yang sedang dipegang. Isinya dijelaskan di alam/aturan.js dan alat/aturan.js. */
    alam: Alam.awal(), alat: Alat.awal(),
    /* Ayam, kambing, dan sapi, telur yang dierami, dan buku coraknya. Isinya dijelaskan di ternak/aturan.js. */
    ternak: Ternak.awal(benih),
    /* Tempat yang sudah ditemukan dan hasil alam yang sudah dipungut. Isinya dijelaskan di jelajah/aturan.js. */
    jelajah: Jelajah.awal(),
    /* Letak dan jadwal tetangga, kesukaan yang sudah ketahuan, ulang tahun, dan titipan. Isinya dijelaskan di tetangga/aturan.js. */
    tetangga: Tetangga.awal(benih),
    /* Bajaj Kakek, batu yang ada di bulan, dan yang sedang terjadi di sana. Isinya dijelaskan di bulan/aturan.js. */
    bulan: Bulan.awal(),
    /* Kembang liar, layangan putus, pelangi, dan bola salju. Isinya dijelaskan di musim/aturan.js. */
    musim: Musim.awal() };
}
/* Menaikkan simpanan lama satu versi demi satu versi. Yang sudah pernah dimainkan orang jangan pernah dihapus. Menambah isi keadaan tidak perlu versi baru, cukup nilai awalnya di mulai().
   Versi 1 tidak ada di sini karena belum pernah dibagikan ke siapa pun. */
const NAIK = {
  // Planetnya dibesarkan dua kali, jadi orang dan awannya dikembalikan ke tempat mulai. Sawah dan isi tasnya tetap.
  2: (s) => { const { orang, awan, kam } = mulai(1); return { ...s, orang, kam, giring: false, hujan: false, awan: { ...awan, isi: s.awan?.isi ?? awan.isi } }; },
  // Versi 4 dulu menambah tanah kering yang pelan-pelan menghijau. Sejak 28 Desember 2026 tanahnya selalu hijau, jadi tidak ada lagi yang perlu diisi.
  3: (s) => s,
  // Sejak 28 Desember 2026 malam lahannya boleh dibuat di mana saja, jadi sawah dan bedeng kebun disatukan jadi petak yang menyimpan letaknya sendiri.
  4: Kebun.dariVersi4,
  // Sejak 29 Desember 2026 tiap jenis hewan punya kandangnya sendiri, dan kandang Kakek yang muat semuanya sudah tidak ada. Kandang barunya didirikan di akhir lengkapi(), sesudah isi simpanan lainnya rapi.
  // Sejak 29 Desember 2026 malam sisi bawah planetnya berisi air terjun, sungai, dan tempat lain. Buatan pemain yang kebetulan ada di sana dipindahkan di akhir lengkapi(), lewat minggir().
  6: (s) => s,
  // Sejak 30 Desember 2026 bajaj Kakek diparkir di samping rumah. Buatan pemain di tempat itu digeser dengan cara yang sama.
  7: (s) => s,
  5: (s) => { const ganti = { kandangKecil: 'kandangAyam', kandangBesar: 'kandangSapi' }, h = s.hias; if (!objek(h) || !Array.isArray(h.taruh)) return { ...s, hias: { ...h, taruh: [] } }; const gudang = { ...h.gudang }; for (const j of [...Object.keys(gudang).flatMap((k) => (ganti[k] ? Array(gudang[k]).fill(k) : [])), ...h.taruh.map((t) => t?.j)]) if (ganti[j]) gudang[ganti[j]] = (gudang[ganti[j]] || 0) + 1; const t = s.ternak; if (t?.sarang > 0) s = { ...s, tas: { ...s.tas, telur: (s.tas?.telur || 0) + t.sarang } }; return { ...s, hias: { ...h, gudang, taruh: h.taruh.filter((x) => !ganti[x?.j]) } }; },
};
const angka = Number.isFinite, objek = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
/** Yang hilang atau rusak diganti nilai awalnya, dan selebihnya dibiarkan. Arah dan letak diganti utuh, karena separuh arah tidak ada artinya. */
function rapikan(lama, dasar) {
  if (Array.isArray(dasar)) { if (!Array.isArray(lama)) return dasar; if (!dasar.length) return lama; if (dasar.length === 3 && dasar.every(angka)) return lama.length === 3 && lama.every(angka) ? lama : dasar; return dasar.map((d, i) => rapikan(lama[i], d)); }
  if (objek(dasar)) { if (!objek(lama)) return dasar; const hasil = { ...lama }; for (const k in dasar) hasil[k] = rapikan(lama[k], dasar[k]); return hasil; }
  return (typeof dasar === 'number' ? angka(lama) : typeof lama === typeof dasar) ? lama : dasar;
}
/** Simpanan lama dinaikkan versinya dan dilengkapi, jadi menambah fitur tidak pernah menghapus planet pemain. Yang bukan simpanan, atau dari versi yang lebih baru, ditolak dengan null. */
export function lengkapi(s) {
  if (!objek(s) || !Array.isArray(s.petak) || !objek(s.orang)) return null; const dari = s.versi; while (s.versi !== VERSI) { const naik = NAIK[s.versi]; if (!naik) return null; s = { ...naik(s), versi: s.versi + 1 }; }
  const lama = !!s.alam, dasar = { ...mulai(s.benih % 9999 || 1), petak: [], garapan: null }; if (lama) dasar.alam.batu = []; if (s.ternak) dasar.ternak = { ...dasar.ternak, hewan: [], eram: [], buku: {} }; const punya = !!s.ternak, telantar = dari < 6 || !objek(s.hias); dasar.hias = { ...dasar.hias, taruh: [] }; const h = rapikan(s, dasar), bersih = (o, boleh) => Object.fromEntries(Object.entries(o).filter(([, v]) => boleh(v)));
  delete h.hijau; delete h.catatan.hijau; h.kabar = []; h.hari = max(1, Math.floor(h.hari)); h.t = jepit(h.t, (h.hari - 1) * HARI, h.hari * HARI); h.kolam = jepit(h.kolam, 0, KOLAM.jatah); h.awan.isi = jepit(h.awan.isi, 0, AWAN.muat); h.petak = Kebun.rapikanPetak(h.petak); Object.assign(h, { garap: '', sedang: '', garapan: null, nganggur: 0 });
  h.tas = { padi: 0, ...bersih(h.tas, (v) => angka(v) && v >= 0) }; h.masakan = h.masakan.map(Masakan.rapikan).filter(Boolean).slice(0, MASAK.bawa); h.ikan = bersih(h.ikan, (v) => objek(v) && angka(v.kali) && angka(v.cm)); h.resep = bersih(h.resep, (v) => objek(v) && angka(v.kali));
  Hias.rapikan(h.hias); Baju.rapikan(h.baju); Rumah.rapikan(h); Foto.rapikan(h.foto); Kebun.rapikan(h.kebun); Ternak.rapikan(h.ternak); Ternak.rapikanKurir(h); Kebun.rapikanKurir(h); h.uang = max(0, Math.round(h.uang / 1000) * 1000); h.warung.bon = h.warung.bon.map((v) => max(0, v)); h.warung.punya = Object.fromEntries(BENAHI.filter((b) => h.warung.punya[b.id]).map((b) => [b.id, true]));
  for (const [o, d] of [[h.orang, dasar.orang], [h.awan, dasar.awan]]) if (Math.abs(panjang(o.n) - 1) > 1e-6) o.n = panjang(o.n) > 0.5 ? satukan(o.n) : d.n; if (panjang(h.kam) < 0.5) h.kam = kali(rangka(h.orang.n).bawah, -1); Alam.rapikan(h.alam); Alat.rapikan(h.alat); if (!lama) Alam.singkirkan(h, (n, r) => h.petak.some((p) => Petak.kena(p, n, r)) || h.hias.taruh.some((t) => Hias.lingkaran(t.j, t.n, t.a).some((c) => jarak(c.n, n) < c.r + r))); Jelajah.rapikan(h); Musim.rapikan(h); Tetangga.rapikan(h.tetangga); if (h.bulan.di) keBajaj(h); Bulan.rapikan(h.bulan); if (!s.tetangga) Tetangga.tempatkan(h); if (telantar) Ternak.daftarkan(h, punya); if (dari < 8) minggir(h); return h;
}
/* Alam liar datang belakangan, jadi yang sudah dibuat pemain di sana digeser ke tempat kosong terdekat. Yang tidak kebagian tempat masuk tas, dan pohon barunya yang mengalah kalau hanya pohon yang menghalangi. */
function minggir(s) {
  let banyak = 0; const pakai = (n, r) => s.petak.some((p) => Petak.kena(p, n, r)) || s.hias.taruh.some((t) => Hias.lingkaran(t.j, t.n, t.a).some((c) => jarak(c.n, n) < c.r + r)); s.alam.batu = s.alam.batu.filter((b) => !Hias.kenaLiar(b.n, b.r)); Alam.singkirkan(s, pakai, LIAR);
  for (const p of s.petak.filter(Kebun.kenaLiar)) { s.petak.splice(s.petak.indexOf(p), 1); const q = Kebun.lahanDekat(s, p.n); banyak++; if (q) s.petak.push(Object.assign(p, { n: q.n, a: q.a })); else if (p.j && Kebun.siap(p)) s.tas[p.j] = (s.tas[p.j] || 0) + 1; }
  for (const t of s.hias.taruh.filter((t) => Hias.lingkaran(t.j, t.n, t.a).some((c) => Hias.kenaLiar(c.n, c.r)))) { banyak++; if (Hias.deret(t.j) || !Hias.pindah(s, t, Hias.cariTempat(s, t.j, t.n, t.a), t.a)) Hias.masukGudang(s, t); }
  s.musim.kembang = s.musim.kembang.filter((k) => !Hias.kenaLiar(k.n, 0.1)); for (const b of [...s.musim.boneka, ...s.musim.bola]) if (Hias.kenaLiar(b.n, 0.3)) b.n = Hias.cariTempat(s, 'gentong', b.n); if (!lega(s, s.orang.n)) { s.orang.n = tepi(s, s.orang.n); s.orang.v = [0, 0, 0]; s.orang.hadap = rangka(s.orang.n).bawah; s.kam = kali(rangka(s.orang.n).bawah, -1); } s.jelajah.geser = banyak;
}
/** Orang bisa berdiri di n tanpa menabrak apa pun, dan letak terdekat yang begitu. */
export const lega = (s, n) => !!diDermaga(n) || !!diJembatan(n) || [...HALANGAN, ...Hias.dekatnya(s, n), ...Alam.dekatnya(s, n), ...Musim.padat(s), ...Tetangga.padat(s)].every((h) => jarak(n, h.n) >= h.r + JALAN.badan - 1e-6);
export function tepi(s, n) { if (lega(s, n)) return n; const { kanan, bawah } = rangka(n); for (let d = 0.3; d < 8; d += 0.3) for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI, q = geser(n, tambah(kali(bawah, cos(a)), kanan, sin(a)), d); if (lega(s, q)) return q; } return n; }
/** Ambil atau tambah isi tas. Mengembalikan false kalau bahannya kurang, dan tasnya tidak berubah. */
export function ambil(s, bahan) { for (const k in bahan) if ((s.tas[k] || 0) < bahan[k]) return false; for (const k in bahan) s.tas[k] -= bahan[k]; return true; }
export const tambahTas = (s, bahan) => { for (const k in bahan) s.tas[k] = (s.tas[k] || 0) + bahan[k]; };
/** Arah matahari. Terbit di kiri sawah waktu harinya mulai, tepat di atasnya di seperempat hari, lalu berputar ke sisi seberang. */
const ATAS = satukan([0, 0.9, 0.44]);
export const matahari = (t) => { const a = ((t % HARI) / HARI) * PI * 2; return tambah([-cos(a), 0, 0], ATAS, sin(a)); };
/** Terang di satu tempat: 1 tepat di bawah matahari, 0 di garis senja, negatif di sisi malam. */
export const terang = (s, n) => titik(matahari(s.t), n);
/** Waktu di hari ini, waktu tempat n paling terang tapi matahari belum tepat di atasnya. Dipakai ?jelajah. */
export function jamTerang(s, n) { let b = 40, k = -9; for (let d = 12; d < HARI - 20; d += 2) { const t = titik(matahari(d), n), x = -Math.abs(t - 0.72); if (x > k) { k = x; b = d; } } return (s.hari - 1) * HARI + b; }
/** Letak matahari di langit titik n: 0 tepat di atas, negatif sebelum tengah hari, dan pi di tengah malam. Dipakai bola musim di pojok atas. */
export const sudutMatahari = (s, n) => ((s.t % HARI) / HARI) * PI * 2 - Math.atan2(titik(n, ATAS), -n[0]);
/** Pagi, Siang, Sore, atau Malam di satu tempat. */
export function waktu(s, n) { const k = terang(s, n), naik = titik(matahari(s.t + 1), n) > k; return k < -0.08 ? 'Malam' : k > 0.55 ? 'Siang' : naik ? 'Pagi' : 'Sore'; }
const terdekat = (daftar, n, boleh) => { let i = -1, d = 1e9; daftar.forEach((q, k) => { if (!boleh(k)) return; const e = jarak(q, n); if (e < d) { d = e; i = k; } }); return [i, d]; };
/** Tempat pemain bekerja. Tetangga kadang berdiri di dekatnya, jadi yang lebih dekat yang menentukan isi tombolnya. */
const KERJA = [[DAPUR, MASAK.raih], [BAKARAN, BAKAR.raih], [JAGA, WARUNG.raih], [CERMIN.n, BAJU.raih], [PINTU, TIDUR.depan], [DERMAGA.n, MANCING.raih], [BAJAJ.raih, BULAN.raih]];
/** Tetangga yang sedang didekati, untuk diajak bicara atau diberi sesuatu, atau -1. */
export function penerima(s) { const i = Tetangga.penerima(s), n = s.orang.n; if (i < 0 || Tetangga.diPos(s, i)) return i; const d = jarak(Tetangga.di(s, i), n); return KERJA.some(([q, r]) => { const e = jarak(q, n); return e < r && e < d; }) ? -1 : i; }
/** Cerita baru dari tetangga yang sedang didekati, atau tawaran titipannya, atau null. */
export const cerita = (s) => { const i = penerima(s), t = i < 0 ? null : Obrolan.ceritaBaru(s, i) || Tetangga.tawaran(s, i); return t && (t.simpul ? t : KataTetangga.tawaran(t)); };
/** Berdiri di ujung dermaga, siap mancing. */
export const diUjungDermaga = (s) => jarak(s.orang.n, DERMAGA.n) < MANCING.raih;
/** Memindahkan orangnya ke ujung dermaga, untuk ?mancing dan tes. */
export function keDermaga(s) { const n = DERMAGA.n, b = kali(rangka(n).bawah, -1); Object.assign(s.orang, { n, v: [0, 0, 0], hadap: b }); s.kam = b; s.giring = false; }
/** Memindahkan orangnya ke depan panggangan, warung, lemari, atau rumah, untuk ?bakar, ?warung, ?baju, ?rumah, dan tes. */
/** Menaruh pemain di sebelah satu tetangga, di sisi yang lega. */
export function keTetangga(s, i) { const n = Tetangga.di(s, i), jauh = Tetangga.diPos(s, i) ? 1.75 : 1.05, b = rangka(n).bawah, L = [0, 0.5, -0.5, 1, -1, 1.7, -1.7, 2.6, -2.6].map((a) => geser(n, U.putar(b, n, a), jauh)), bebas = L.filter((p) => lega(s, p)), p = bebas.find((p) => Tetangga.penerima({ ...s, orang: { ...s.orang, n: p } }) === i) || bebas[0] || L[0]; Object.assign(s.orang, { n: p, v: [0, 0, 0], hadap: menuju(p, n) }); s.kam = kali(rangka(p).bawah, -1); s.giring = false; }
export const keBakaran = (s) => keDepan(s, BAKARAN), keWarung = (s) => keDepan(s, JAGA), keLemari = (s) => keDepan(s, CERMIN.n), keKebun = (s) => keDepan(s, LADANG), keBajaj = (s) => keDepan(s, BAJAJ.raih), kePintu = (s) => keDepan(s, PINTU), keKandang = (s, j = 'ayam') => { const t = Denah.semua(s, j)[0]; keDepan(s, Denah.jadi(t) ? Denah.depan(t) : Denah.tempat(t, 'kaki')); s.orang.hadap = menuju(s.orang.n, t.n); }, keHutan = (s) => keDepan(s, U.letak(HALAMAN.hutan, 0.2, 0.5)), keTempat = (s, k) => keDepan(s, tepi(s, U.letak(HALAMAN[k], ...(BERDIRI[k] || [0, 2]))));
/** Tempat berdiri yang pemandangannya paling bagus di tiap kawasan liar, untuk ?jelajah. */
const BERDIRI = { teh: [0, 2.4], telaga: [0, 3.3], curug: [0.4, 2.2], laguna: [-1.6, 3.2], kawah: [0, 3], candi: [0, 2.6], beringin: [0, 1.9], panas: [0, 0.4] };
function keDepan(s, n) { const b = kali(rangka(n).bawah, -1); Object.assign(s.orang, { n, v: [0, 0, 0], hadap: b }); s.kam = b; s.giring = false; }
export const jarakAwan = (s) => jarak(s.orang.n, s.awan.n);
/** Berdiri tepat di depan rumah, siap masuk. */
export const diPintu = (s) => !s.giring && jarak(s.orang.n, PINTU) < TIDUR.depan;
export const bolehTidur = (s) => s.t % HARI > TIDUR.mulai, dekatPintu = (s, r = TIDUR.raih) => bolehTidur(s) && jarak(s.orang.n, PINTU) < r;
/** Isi tombol besar saat ini. Tampilan dan aturan memakai fungsi yang sama, jadi tulisannya tidak pernah bohong. Rumput hanya dicangkul kalau cangkulnya sedang dipegang. */
export function aksi(s) {
  if (s.bulan.di) return Bulan.aksi(s, !!Alat.aksi(s)); if (s.giring) return s.awan.isi > 0.01 ? 'hujan' : 'kosong'; const n = s.orang.n, alat = s.garap && s.garap !== 'usai' ? null : Alat.aksi(s), lahan = alat || Kebun.aksi(s); if (lahan) return lahan; if (Kebun.bisaKirim(s) && jarak(n, PETI) < KEBUN.raih) return 'kirim';
  if (diUjungDermaga(s)) return 'mancing'; const dekat = penerima(s); if (Tetangga.siapSerah(s, dekat)) return 'serah'; if (s.masakan.length && dekat >= 0) return 'kasih'; if (cerita(s)) return 'ngobrol'; if (Musim.mauKembang(s, dekat)) return 'kembang'; if (jarak(n, DAPUR) < MASAK.raih) return 'masak'; if (jarak(n, BAKARAN) < BAKAR.raih) return 'bakar'; if (jarak(n, JAGA) < WARUNG.raih) return 'warung'; if (jarak(n, CERMIN.n) < BAJU.raih) return 'baju'; if (jarak(n, BAJAJ.raih) < BULAN.raih) return s.bulan.bajaj ? 'terbang' : 'bajaj'; if (dekatPintu(s, TIDUR.depan)) return 'tidur'; const ternak = s.garap && s.garap !== 'usai' ? null : Ternak.aksi(s); if (ternak) return ternak;
  const awan = jarakAwan(s), kenal = Kebun.kenal(s); if (Alat.diTepi(s)) return 'mancing'; if (s.alat.pegang === 'cangkul' && !Kebun.injak(s) && !(kenal && jarak(n, RAK) < KEBUN.raih) && Kebun.calon(s)) return 'cangkul'; if (dekat >= 0) return 'sapa'; if (awan < (kenal ? AWAN.dekat : AWAN.raih)) return 'giring'; if (kenal && jarak(n, RAK) < KEBUN.raih) return 'bibit'; if (dekatPintu(s)) return 'tidur'; if (diPintu(s)) return 'masuk'; return awan < AWAN.raih ? 'giring' : null;
}
/** Isi tombol kecil: lepas atau giring awannya, masuk rumah, menyapa tetangga, memilih bibit, atau melihat petak yang diinjak. A: isi tombol besarnya. */
export function tali(s, A = aksi(s)) {
  if (s.bulan.di) return null; if (s.giring) return 'lepas'; if (diPintu(s) && A !== 'masuk') return 'masuk'; const awan = A === 'giring' ? 99 : jarakAwan(s); if (awan < AWAN.dekat) return 'giring'; if (['serah', 'kasih', 'ngobrol', 'kembang'].includes(A)) return 'sapa';
  if (Kebun.kenal(s) && !s.garap && Kebun.injak(s)) { if (A === 'tanam') return 'bibit'; if (A !== 'bibit') return 'petak'; } return Ternak.kecil(s, A) || (awan < AWAN.raih ? 'giring' : null);
}
/** Air yang sedang ada di bawah awan: kolam, danau, sendang di kaki air terjun, laguna, atau tidak ada. Hanya kolam yang bisa habis dan beku. Selama sawahnya kebanjiran awannya dipakai menyedot sawah. */
const airTutup = (s) => Musim.kebanjiran(s) > 0, kolamTutup = (s) => Musim.beku(s), SUMBER = Object.entries(AIR).map(([k, { n }]) => [k, n, k === 'kolam' ? KOLAM.raih : KOLAM[k]]);
export const airDiBawah = (s) => (airTutup(s) ? null : SUMBER.find(([k, n, r]) => jarak(s.awan.n, n) < r && (k !== 'kolam' || (s.kolam > 0.01 && !kolamTutup(s))))?.[0] ?? null);
/** Air yang tidak pernah habis: danau, atau sendang kalau air terjunnya sudah ditemukan dan jelas lebih dekat dari n. Dari sawah keduanya sama jauh, tapi jalan ke danau lebih lapang. */
const airLuas = (s, n) => (s.jelajah.ketemu.curug && jarak(n, AIR.sendang.n) < jarak(n, AIR.danau.n) * 0.6 ? 'sendang' : 'danau');

/* Satu langkah. m: { x, y } tuas (y ke atas layar), tekan dan tahan tombol besar, tali: tombol tali ditekan. */
export function maju(s, m, dt = LANGKAH) {
  if (s.bulan.di) { diBulan(s, m, dt); return; }
  s.t += dt; const o = s.orang, a = s.awan, lama = o.n, tekan = !!m.tekan, A = aksi(s), T = m.tali ? tali(s, A) : '', siapa = tekan || T === 'sapa' ? penerima(s) : -1, C = tekan && A === 'ngobrol' ? cerita(s) : null; // dihitung sebelum orangnya bergeser, supaya cocok dengan tombol yang ditekan

  /* Orang */
  const berat = s.sedang && (m.tahan || s.alat.t) ? KEBUN.pelan[s.sedang] ?? ALAT.pelan : s.giring && jarak(o.n, a.n) > AWAN.tali * 0.9 ? 1 - AWAN.seret * (a.isi / AWAN.muat) : 1;
  melangkah(s, m, JALAN.laju * berat * Jelajah.segar(s), dt, (n) => {
    const papan = diDermaga(o.n), jembatan = papan ? null : diJembatan(o.n), hiasan = [...Hias.dekatnya(s, o.n), ...Alam.dekatnya(s, o.n), ...Musim.padat(s), ...Tetangga.padat(s)], keras = HALANGAN.filter((h, i) => titik(h.n, o.n) > DEKAT[i]); if (papan) n = pijak(n); else if (jembatan) n = titi(jembatan.j, n); n = keluar(n, hiasan.length ? [...hiasan, ...keras] : keras, papan || jembatan);
    // Pagar kandang dilompati. Yang berhenti di atasnya atau berjalan menyusurinya digeser ke sisi terdekat.
    for (const t of Denah.siap(s)) { const p = Denah.pagar(t, n, 0.2), ke = p && menuju(n, p.ke); if (p && (panjang(o.v) < 0.35 || Math.abs(titik(o.v, ke)) < 0.4 * panjang(o.v))) n = geser(n, ke, min(1.4 * dt, jarak(n, p.ke))); } return n;
  });

  /* Tombol kecil */
  if (T === 'lepas') { s.giring = false; kabar(s, 'lepas'); } else if (T === 'masuk') masuk(s); else if (T === 'bibit') { o.v = [0, 0, 0]; kabar(s, 'bukaBibit'); } else if (T === 'petak') { o.v = [0, 0, 0]; kabar(s, 'bukaPetak', { i: Petak.petakDi(s.petak, lama) }); } else if (T === 'giring' || (tekan && A === 'giring')) ikat(s);

  /* Angin: sesekali bertiup beberapa detik, mulai hari kedua. */
  const g = s.angin; if (g.t > 0) g.t = max(0, g.t - dt); else if (s.hari >= ANGIN.mulai && (g.tunggu -= dt) <= 0) { g.t = ANGIN.lama; g.tunggu = antara(s, ANGIN.jeda); g.arah = acak(s) * PI * 2; kabar(s, 'angin'); }

  /* Awan */
  const massa = 1 + AWAN.berat * (a.isi / AWAN.muat), d = jarak(a.n, o.n), ke = d > 1e-4 ? menuju(a.n, o.n) : [0, 0, 0]; let F = [0, 0, 0];
  if (s.giring) { const lebih = d - AWAN.tali; if (lebih > 0) { F = tambah(F, ke, AWAN.kaku * lebih); if (lebih > AWAN.melar) F = tambah(F, ke, 45 * (lebih - AWAN.melar)); } else if (o.jalan < 0.3 && d > 0.25) F = tambah(F, ke, AWAN.lembut); }
  else { const r = rangka(a.n), h = s.t * 0.09; F = tambah(F, tambah(kali(r.kanan, cos(h)), r.bawah, sin(h * 1.7)), AWAN.hanyut * AWAN.redam); }
  if (!s.hujan && a.isi < AWAN.muat - 0.05 && !airTutup(s)) for (const [nama, w, dalam] of SUMBER) { const e = jarak(a.n, w); if (e < dalam + AWAN.cium && e > 0.1 && (nama !== 'kolam' || (s.kolam > 0.3 && !kolamTutup(s)))) F = tambah(F, menuju(a.n, w), AWAN.haus * (1 - 0.6 * (a.isi / AWAN.muat)) * min(1, e)); }
  if (g.t > 0) { const r = rangka(a.n); F = tambah(F, tambah(kali(r.kanan, cos(g.arah)), r.bawah, sin(g.arah)), ANGIN.kuat * sin((g.t / ANGIN.lama) * PI) * (s.giring ? 1 : 0.5)); }
  a.v = kali(tambah(a.v, F, dt / massa), exp((-AWAN.redam * (s.hujan ? AWAN.rem : 1) * dt) / Math.sqrt(massa))); const an = a.n; a.n = geser(a.n, a.v, dt); a.v = rebahkan(bawa(a.v, an, a.n), a.n);
  a.bentur = max(0, a.bentur - dt); for (const g of PUNCAK) { const dg = jarak(a.n, g.n), rg = g.r + AWAN.badan; if (dg >= rg) continue; const luar = menuju(g.n, a.n); a.n = geser(g.n, kali(luar, rg), 1); const keluar = kali(menuju(a.n, g.n), -1), masuk = titik(a.v, keluar); if (masuk < 0) a.v = tambah(a.v, keluar, -1.45 * masuk); if (masuk < -0.9 && !a.bentur) { a.bentur = 1.2; kabar(s, 'bentur', { kuat: -masuk }); } }

  /* Minum, hujan, dan tetesan */
  const beri = (jenis, isi) => kabar(s, jenis, isi), sedot = !(s.giring && m.tahan) && a.isi < AWAN.muat && Musim.sedot(s, dt, beri); if (sedot && !a.sedot) kabar(s, 'sedot'); a.sedot = !!sedot; if (sedot && AWAN.muat - a.isi < 0.02 && !a.kenyang) { a.kenyang = true; kabar(s, 'penuh'); }
  const air = airDiBawah(s), mauHujan = s.giring && m.tahan && a.isi > 0; const minum = !mauHujan && air && a.isi < AWAN.muat;
  if (minum) { const b = min(AWAN.minum * dt, AWAN.muat - a.isi, air === 'kolam' ? s.kolam : 9); a.isi += b; s.catatan.minum += b; if (air === 'kolam') { s.kolam = max(0, s.kolam - b); if (s.kolam < 0.05) { s.kolam = 0; kabar(s, 'kolamSurut'); } } if (AWAN.muat - a.isi < 0.05) { a.isi = AWAN.muat; if (!a.kenyang) kabar(s, 'penuh'); a.kenyang = true; } } if (a.isi < AWAN.muat * 0.8) a.kenyang = false;
  if (minum && !a.minum) kabar(s, 'minum', { air }); a.minum = !!minum;
  if (mauHujan && !s.hujan) kabar(s, 'hujan'); s.hujan = !!mauHujan;
  if (s.hujan) { const b = min(a.isi, AWAN.curah * dt); a.isi -= b; basahi(s, AWAN.jejak, (b / AWAN.curah) * PADI.siram, b); if (a.isi < 0.01) { a.isi = 0; s.hujan = false; kabar(s, 'habis'); } }
  const v = panjang(a.v); a.netes = s.giring && !s.hujan && !minum && a.isi > AWAN.bocor && v > 0.45;
  if (a.netes) { const b = min(a.isi - AWAN.bocor, AWAN.tetes * dt); a.isi -= b; s.catatan.tetes += b; basahi(s, AWAN.jejakTetes, (b / AWAN.curah) * PADI.siram, b * 2.2); }

  /* Jemuran: kalau basah, pemiliknya melempar sandal ke awan. */
  const J = Musim.jemuran(s); s.jemuran.forEach((j, i) => { j.marah = max(0, j.marah - dt); if (j.basah > 0 && !j.marah) j.basah = max(0, j.basah - dt / J.kering); if (j.sandal > 0) { j.sandal -= dt; if (j.sandal <= 0) { j.sandal = 0; const b = min(a.isi, JEMURAN.buang); a.isi -= b; s.catatan.buang += b; a.v = tambah(a.v, menuju(Tetangga.di(s, i), a.n), 1.8); a.v = rebahkan(a.v, a.n); kabar(s, 'kenaSandal', { i, buang: b }); } } });

  /* Lahan: memanen dengan melewatinya, selebihnya dengan menahan tombol sambil berjalan. */
  const catat = [s.catatan.petik, s.catatan.kebun].join(); Kebun.maju(s, m, A, dt, beri); jadiPakan(s); if (catat !== [s.catatan.petik, s.catatan.kebun].join()) hadiah(s); if (Math.floor(s.t * 4) !== Math.floor((s.t - dt) * 4) && s.urus && !s.giring) Kebun.lupakan(s, saran(s));
  // Alat dari tas: kapak, beliung, dan palu diayunkan, dan yang lama menganggur disimpan lagi.
  Alat.maju(s, m, A, dt, beri);
  if (tekan && A === 'bibit') { o.v = [0, 0, 0]; kabar(s, 'bukaBibit'); } if (tekan && A === 'kirim') { o.v = [0, 0, 0]; kabar(s, 'bukaKirim'); } Kebun.majuKurir(s, dt, beri, () => kurirTernak(s));
  // Ternaknya: diberi makan, dielus, diperah, dan berjalan-jalan sendiri. Kemasannya sama dengan lahan, tapi yang ditahan hanya memerah.
  Ternak.maju(s, m, A, T, dt, beri, (n) => terang(s, n) < -0.08);

  /* Dapur hanya membuka kegiatannya. Memasaknya terjadi di masak/aturan.js, dan hasilnya kembali lewat terimaMasakan(). */
  if (tekan && A === 'masak') { const L = Masakan.diDapur(s), ada = L.filter((x) => !x.kurang); if (!ada.length) kabar(s, 'kurangPadi', { kurang: L[0].kurang }); else kabar(s, ada.some((x) => Masakan.bisa(s, x)) ? 'bukaMasak' : 'tanganPenuh'); }
  if (tekan && A === 'mancing') kabar(s, 'bukaMancing');
  if (tekan && A === 'bakar') kabar(s, !Masakan.diTungku(s).length ? 'kurangIkan' : Masakan.penuh(s) ? 'tanganPenuh' : 'bukaBakar');
  if (tekan && A === 'warung') { const lunas = lunasi(s); kabar(s, 'bukaWarung', { lunas }); }
  if (tekan && A === 'baju') { o.v = [0, 0, 0]; s.catatan.baju++; kabar(s, 'bukaBaju'); }
  if (tekan && A === 'masuk') masuk(s);
  if (tekan && (A === 'bajaj' || A === 'terbang')) { o.v = [0, 0, 0]; kabar(s, A === 'bajaj' ? 'bukaBajaj' : 'terbang'); }
  if (C) { o.v = [0, 0, 0]; tengok(s, C.siapa); kabar(s, 'bukaObrol', { id: C.id, i: C.siapa }); }
  if (tekan && A === 'kasih') { const i = siapa, p = s.masakan.shift(), j = s.jemuran[i], reda = !!j?.marah; s.suka[i] += Masakan.hatinya(p, i); s.makan[i] = s.hari; if (j) { j.marah = 0; j.basah = 0; } kabar(s, 'dikasih', { i, ...p, reda }); Tetangga.rayakan(s, i, beri); hadiah(s); }
  if (tekan && A === 'kembang') { const i = siapa; if (Musim.kasihKembang(s, i)) { tengok(s, i); kabar(s, 'dikasihKembang', { i }); Tetangga.rayakan(s, i, beri); hadiah(s); } }
  if (tekan && A === 'serah') { tengok(s, siapa); if (Tetangga.serahkan(s, siapa, beri)) hadiah(s); }
  if (siapa >= 0 && ((tekan && A === 'sapa') || T === 'sapa')) { o.v = [0, 0, 0]; tengok(s, siapa); Tetangga.sapa(s, siapa); kabar(s, 'bukaWarga', { i: siapa }); }

  /* Tetangga berjalan menurut jadwalnya sendiri. */
  Tetangga.maju(s, dt, beri);

  /* Yang terjadi karena musimnya */
  const dulu = s.kabar.length; Musim.maju(s, dt, beri); Jelajah.maju(s, dt, beri); if (s.kabar.slice(dulu).some((k) => DAPAT.includes(k.jenis))) hadiah(s);

  /* Tidur sampai pagi, lalu pergantian hari */
  if (A === 'tidur' && m.tahan && !s.garap && !s.alat.sesi) { s.tahanTidur += dt; if (s.tahanTidur >= TIDUR.tahan) { s.tahanTidur = 0; lelap(s); } } else s.tahanTidur = 0;
  if (s.t >= s.hari * HARI - 1e-9) gantiHari(s);
}
/* Menggeser langkahnya keluar dari yang tidak bisa dilewati. kering: sedang di atas papan, jadi airnya tidak menghalangi. */
function keluar(n, daftar, kering) { for (let ulang = 0; ulang < 2; ulang++) for (const h of daftar) { if (kering && h.air) continue; const d = jarak(n, h.n), r = h.r + JALAN.badan; if (d < r && d > 1e-6) n = geser(h.n, kali(menuju(h.n, n), r), 1); } return n; }
/* Menggerakkan orangnya menurut tuas, lalu memutar badan dan kameranya. sela(n): membetulkan letak barunya sebelum dipakai. Berlaku di planet dan di bulan. */
function melangkah(s, m, laju, dt, sela) {
  const o = s.orang, lama = o.n, kuat = min(1, Math.hypot(m.x || 0, m.y || 0)), kanan = U.silang(s.kam, o.n), mau = kuat > 0.08 ? kali(satukan(tambah(kali(kanan, m.x), s.kam, m.y)), laju * min(1, kuat * 1.15)) : [0, 0, 0]; o.v = tambah(mau, tambah(o.v, mau, -1), exp(-JALAN.gesit * dt)); if (panjang(o.v) < 0.01) o.v = [0, 0, 0];
  const n = sela(geser(o.n, o.v, dt)), l = panjang(o.v); if (l > 0.25) { const mauHadap = kali(o.v, 1 / l), k = sudut(o.hadap, mauHadap, o.n); o.hadap = putar(o.hadap, o.n, k * (1 - exp(-13 * dt))); }
  for (const k of ['v', 'hadap']) o[k] = rebahkan(bawa(o[k], lama, n), n); o.hadap = satukan(o.hadap); o.n = n; const pindah = jarak(lama, n); o.jalan = pindah / dt; s.catatan.jarak += pindah;
  // Arah kamera ikut lengkung planet, lalu pelan-pelan kembali ke arah baku supaya rumah-rumah tetap menghadap layar. Di dekat kutub bawah arah bakunya berputar cepat, jadi tarikannya dilemahkan. Putarannya paling cepat 11 derajat sedetik, karena layar yang berputar sendiri bikin pusing.
  s.kam = satukan(rebahkan(bawa(s.kam, lama, n), n)); const baku = kali(rangka(n).bawah, -1), k = sudut(s.kam, baku, n), yakin = jepit((n[1] + 0.9) * 2.5, 0, 1); s.kam = putar(s.kam, n, jepit(k * 1.6 * dt, -0.2 * dt, 0.2 * dt) * yakin);
}
/* Satu langkah di bulan. Waktu, awan, tetangga, dan ternaknya berhenti sampai pemainnya pulang. */
function diBulan(s, m, dt) {
  const beri = (jenis, isi) => kabar(s, jenis, isi), A = aksi(s), pelan = s.sedang && s.alat.t ? ALAT.pelan : 1; s.sedang = ''; melangkah(s, m, JALAN.laju * BULAN.laju * pelan, dt, (n) => keluar(n, Bulan.dekatnya(s, s.orang.n)));
  if (m.tekan && A === 'pecah') Alat.pegang(s, 'beliung', beri); else if (m.tekan && A) s.orang.v = [0, 0, 0]; Alat.maju(s, m, A, dt, beri); Bulan.maju(s, m, A, dt, beri); if (s.kabar.some((k) => k.jenis === 'kucingLari')) hadiah(s);
}
/** Membetulkan bajaj Kakek dengan kayu dan batu. */
export function betulkanBajaj(s) { if (s.bulan.bajaj || !ambil(s, BULAN.bajaj)) return false; s.bulan.bajaj = true; kabar(s, 'bajajJadi', { n: BAJAJ.n }); return true; }
/** Mendarat di bulan, dan mendarat lagi di samping rumah. Mengembalikan yang dibawa pulang. */
export function berangkat(s) { if (!Bulan.berangkat(s)) return false; Object.assign(s, { giring: false, hujan: false, garap: '', garapan: null, sedang: '', tahanTidur: 0 }); keDepan(s, BULAN_TURUN); s.orang.hadap = rangka(BULAN_TURUN).bawah; Alat.pegang(s, 'beliung', () => {}); kabar(s, 'mendarat', { kali: s.bulan.kali }); hadiah(s); return true; }
export function pulang(s) { if (!s.bulan.di) return null; const hasil = Bulan.tinggalkan(s); keBajaj(s); Alat.pegang(s, '', () => {}); kabar(s, 'tibaPulang', { hasil }); hadiah(s); return hasil; }
/** Menaruh pemain di satu kawasan bulan, untuk mencobanya tanpa berjalan. */
export const keKawasan = (s, k) => { const n = Bulan.depan(k); if (n) keDepan(s, n); };
/** Menaikkan satu alat di Bengkel Ucup. */
export function tempa(s, j) { const tingkat = Tingkat.naik(s, j); if (tingkat) { s.catatan.tempa++; kabar(s, 'tempa', { j, tingkat }); } return tingkat; }
/** Jerami dari padi yang baru dipanen dan rumput liar yang habis dicabuti jadi pakan ternak. */
function jadiPakan(s) { for (const k of s.kabar) if (!k.pakan && (k.jenis === 'petik' || (k.jenis === 'cabut' && !k.sisa))) { k.pakan = k.jenis === 'petik' ? TERNAK.jerami : TERNAK.gulma; s.tas.pakan = (s.tas.pakan || 0) + k.pakan; } }
/** Kang Asep selesai menurunkan atau menaikkan hewannya. */
function kurirTernak(s) { const { jemput } = s.kurir, h = jemput ? Ternak.cari(s, jemput) : null, baru = Ternak.selesaiKurir(s); if (h) kabar(s, 'hewanPergi', { nama: h.nama, n: h.n, j: h.j }); if (baru) { kabar(s, 'hewanTiba', { id: baru.id, n: baru.n, j: baru.j }); dapatHewan(s, baru); } }
function dapatHewan(s, h) { if (Ternak.catat(s, h)) kabar(s, 'corakBaru', { id: h.id, j: h.j, v: h.v, n: h.n }); hadiah(s); }
const DAPAT = ['petikKembang', 'dapatLayangan', 'ujungPelangi', 'bonekaJadi'];
/** Selama di atas air, orangnya tidak bisa keluar dari papan dermaga. */
function pijak(n) { const danau = HALAMAN.danau; if (jarak(n, danau) > AIR.danau.r + JALAN.badan) return n; const [x, z] = U.lokal(danau, n), D = DERMAGA; return U.letak(danau, jepit(x, D.x - D.lebar, D.x + D.lebar), max(z, D.dari)); }
/** Di atas jembatan, orangnya tidak bisa jatuh ke samping. Di kedua ujungnya dia bebas keluar. */
function titi(j, n) { const d = tambah(n, j.n, -1), u = titik(d, j.u) * U.R, v = titik(d, j.arus) * U.R; return Math.abs(u) > j.p - 0.4 || Math.abs(v) <= j.lebar ? n : satukan(tambah(n, j.arus, (jepit(v, -j.lebar, j.lebar) - v) / U.R)); }
const DEKAT = HALANGAN.map((h) => cos((h.r + 0.6) / U.R));
/** Memberi satu barang dari tas ke tetangga di dekat pemain, lewat lembarnya. */
export function beriHadiah(s, i, j) { if (penerima(s) !== i) return null; const h = Tetangga.kasihHadiah(s, i, j, (jenis, isi) => kabar(s, jenis, isi)); if (h) { tengok(s, i); hadiah(s); } return h; }
const tengok = (s, i) => { const d = Tetangga.di(s, i); if (jarak(s.orang.n, d) > 1e-3) s.orang.hadap = menuju(s.orang.n, d); };
function masuk(s) { s.orang.v = [0, 0, 0]; kabar(s, 'bukaRumah'); }
function lelap(s) { s.t = s.hari * HARI; kabar(s, 'tidur'); }
/** Tidur di kasur, di dalam rumah. Harinya langsung berganti. */
export function tidur(s) { if (!bolehTidur(s)) return false; lelap(s); gantiHari(s); return true; }
/** Pekerjaan yang sedang benar-benar dilakukan di petak yang diinjaknya, atau ''. Dipakai gambar dan suara. */
export const sedangGarap = (s) => s.sedang;
/** Memilih bibit, mengurus satu petak, dan mengirim hasilnya, dari lembarnya masing-masing. */
export const pilihBibit = (s, j) => Kebun.pilih(s, j) && (kabar(s, 'pilihBibit', { j }), true);
export const ratakan = (s, p) => Kebun.ratakan(s, p) && (kabar(s, 'ratakan', { letak: p.n, a: p.a }), true);
export const cabutTanaman = (s, p) => { const { j } = p; return Kebun.cabutTanaman(s, p) && (kabar(s, 'cabutTanaman', { letak: p.n, j }), true); };
export const kirim = (s, isi) => { const nilai = Kebun.kirim(s, isi); if (nilai) kabar(s, 'panggilKurir', { nilai, isi: Object.entries(isi).flatMap(([j, n]) => Array(min(3, n)).fill(j)) }); return nilai; };
function ikat(s) { s.giring = true; kabar(s, 'ikat'); }
function basahi(s, r, banyak, deras) {
  const n = s.awan.n, J = Musim.jemuran(s); s.petak.forEach((p, i) => { const d = jarak(p.n, n); if (d > r + 0.3) return; const k = jepit((r + 0.3 - d) / 0.45, 0, 1), segar = Kebun.haus(s, p); Musim.rendam(p, banyak * k); if (Kebun.siram(p, banyak * k)) { s.catatan.siram++; kabar(s, 'subur', { i, letak: p.n, segar }); } });
  JEMURAN3.forEach((q, i) => { const j = s.jemuran[i]; if (j.marah || jarak(q.n, n) > r * 0.6 + JEMURAN.raih * 0.75) return; j.basah = min(1, j.basah + deras * 0.9); if (j.basah >= J.sabar) { j.basah = 1; j.marah = JEMURAN.marah; j.sandal = JEMURAN.terbang; s.catatan.kenaJemuran++; kabar(s, 'jemuranBasah', { i }); } });
}
/** Tanaman yang cukup air bertambah umur sehari. Yang kurang air layu dan menunggu, tidak pernah mati. Yang bukan musimnya tidur di musim salju, dan petak yang masih kebanjiran menunggu sehari lagi. */
function gantiHari(s) {
  const ternak = Ternak.pagi(s), lahan = Kebun.pagi(s, Musim.belumReda(s)); s.catatan.tumbuh += lahan.tumbuh; s.catatan.layu += lahan.layu; s.hari++; s.kolam = Musim.jatahKolam(s); Alam.pagi(s, (n) => !Hias.halangan(s, 'gentong', n)); if (s.alat.pegang) Alat.pegang(s, '', () => {}); Musim.siapkan(s); kabar(s, 'pagi', { hari: s.hari, ...lahan, ternak, musim: Musim.baruGanti(s) ? Musim.kini(s) : null, ultah: Tetangga.ulangTahun(s.hari), besok: Tetangga.ulangTahun(s.hari + 1) }); Tetangga.pagi(s, (jenis, isi) => kabar(s, jenis, isi)); Foto.pagi(s); hadiah(s);
}
/* Mengurus ternak dari lembarnya. */
export const beliPakan = (s) => Ternak.beliPakan(s) && (kabar(s, 'beliPakan', {}), true);
export const tetaskan = (s, K) => { const e = Ternak.tetaskan(s, K); if (e) { s.catatan.ternak++; kabar(s, 'tetaskan', { n: Denah.tempat(K, 'eram') }); } return e; };
export const jodohkan = (s, h) => { const b = Ternak.jodohkan(s, h); if (b) kabar(s, 'jodoh', { a: h.id, b: b.id, n: h.n }); return b; };
export const pesanHewan = (s, p, K) => { if (!Ternak.pesan(s, p, K)) return false; s.catatan.ternak++; kabar(s, 'panggilKurir', { nilai: 0, antar: true, n: s.kurir.di }); return true; };
export const jualHewan = (s, h) => { const nilai = Ternak.jual(s, h); if (nilai) kabar(s, 'panggilKurir', { nilai, jemput: h.nama, n: s.kurir.di }); return nilai; };
export const potongHewan = (s, h) => { const { n, j, nama } = h, isi = Ternak.potong(s, h); if (isi) kabar(s, 'potong', { n, j, nama, isi }); return isi; };
export const pindahKandang = (s, h) => Ternak.pindahKandang(s, h) && (kabar(s, 'pindahKandang', { id: h.id, nama: h.nama }), true);
/** Hadiah pakaian dan isi rumah yang syaratnya baru terpenuhi. Diperiksa tiap ada yang berubah, bukan tiap langkah. */
function hadiah(s) { const isi = Baju.terimaHadiah(s), rumah = Rumah.terimaHadiah(s); if (isi.length) kabar(s, 'hadiahBaju', { isi }); if (rumah.length) kabar(s, 'hadiahRumah', { isi: rumah }); }
/** Sayur di tas yang bisa ikut ke nasi goreng, yang paling menambah harga lebih dulu. */
export const bahanMasak = (s) => Masakan.tambahannya(s, 'nasgor');
/** Jenis daging yang ada di tas. */
export const jenisDaging = (s) => DAGING.filter((j) => s.tas[j] > 0), cukupPadi = (s) => (s.tas.padi || 0) >= MASAK.padi;
/** Hasil memasak masuk ke planet: satu piring seperti yang dijelaskan di masakan/aturan.js. bintang 0 berarti hangus dan dimakan ayam atau kucing. Kalau di tas ada sambal, gorengan, ikan bakar, dan sate langsung ditemani satu. */
export function terimaMasakan(s, p) {
  const { resep, bintang } = p, piring = Object.fromEntries(['resep', 'bintang', 'ikan', 'daging', 'isi', 'kacang', 'rasa'].filter((k) => p[k] && (k !== 'isi' || p.isi.length)).map((k) => [k, p[k]])); if (!ambil(s, Masakan.bahannya(piring))) return false; catatResep(s, resep, bintang);
  if (bintang > 0) { if (Masakan.MASAKAN[resep].pedas && ambil(s, { sambal: 1 })) piring.sambal = true; s.masakan.push(piring); } kabar(s, 'masakanJadi', { resep, bintang, ...(piring.sambal && { sambal: true }) }); hadiah(s); return true;
}
function catatResep(s, resep, bintang) { const r = (s.resep[resep] ||= { kali: 0, terbaik: 0, hari: 0 }); r.kali++; r.terbaik = max(r.terbaik, bintang); r.hari = s.hari; }
/** Sambal tidak dibawa di piring. Secobek jadi beberapa wadah di tas: satu tiap bintang, dan satu lagi kalau tambahannya dua macam atau lebih. */
export function terimaSambal(s, { bintang, isi = [] }) { if (!ambil(s, { cabai: SAJIAN.cabai, ...Object.fromEntries(isi.map((j) => [j, 1])) })) return 0; catatResep(s, 'sambal', bintang); const n = bintang + (bintang && isi.length >= 2 ? 1 : 0); if (n) tambahTas(s, { sambal: n }); kabar(s, 'sambalJadi', { n, bintang }); hadiah(s); return n; }
/** Minum kopi yang paling enak dari yang sedang dibawa. */
export function minumKopi(s) { const [p] = s.masakan.filter((x) => x.resep === 'kopi').sort((a, b) => b.bintang - a.bintang); if (!p) return false; s.masakan.splice(s.masakan.indexOf(p), 1); s.minum = { hari: s.hari, bintang: max(p.bintang, s.minum.hari === s.hari ? s.minum.bintang : 0) }; kabar(s, 'minumKopi', { bintang: p.bintang }); return true; }
/** Hasil mancing masuk ke tas, dan yang terpanjang dicatat. Yang lepas tidak mengurangi apa pun. */
export function terimaIkan(s, { jenis, cm, bintang }) { s.catatan.mancing++; s.hariMancing = s.hari; if (!bintang || !jenis) return false; const r = (s.ikan[jenis] ||= { kali: 0, cm: 0 }); r.kali++; r.cm = max(r.cm, cm); tambahTas(s, { [jenis]: 1 }); kabar(s, 'dapatIkan', { ikan: jenis, cm }); hadiah(s); return true; }
/** Obrolan yang sudah selesai: hatinya bertambah, dan pemberiannya masuk. Mengembalikan yang diterima pemain. */
export function selesaiObrol(s, { cerita: c, akibat }) {
  const i = c.siapa, dapat = { suka: 0, tas: {}, awan: false }; if (c.tawaran) { dapat.titip = akibat.some((a) => a.mau) ? c.tawaran : null; Tetangga.jawabTawaran(s, !!dapat.titip); return dapat; } if (s.obrolan.selesai[c.id]) return dapat; s.obrolan.selesai[c.id] = s.obrolan.hari[i] = s.hari;
  for (const a of akibat) { dapat.suka += a.suka || 0; for (const k in a.tas) { s.tas[k] = max(0, (s.tas[k] || 0) + a.tas[k]); dapat.tas[k] = (dapat.tas[k] || 0) + a.tas[k]; } Object.assign(s.obrolan.ingat, a.ingat); if (a.awan) { s.awan.isi = AWAN.muat; s.awan.kenyang = dapat.awan = true; } } s.suka[i] += dapat.suka; hadiah(s); return dapat;
}
/** Jenis ikan yang ada di tas, dan banyaknya semua ikan. Sandal tidak dihitung. */
export const jenisIkan = (s) => Object.keys(s.ikan).filter((j) => j !== 'sandal' && s.tas[j] > 0), banyakIkan = (s) => jenisIkan(s).reduce((n, j) => n + s.tas[j], 0);
/** Yang bisa dijual sekarang: [{ barang, harga: harga tiap satuannya }]. Masakan yang paling enak dijual lebih dulu. */
export function dagangan(s) {
  const h = [], padi = min(12, Math.floor(s.tas.padi || 0)); if (padi) h.push({ barang: 'beras', harga: Array(padi).fill(HARGA.beras) });
  for (const b of RAK_WARUNG.filter((b) => s.masakan.some((p) => barangnya(p) === b))) h.push({ barang: b, harga: s.masakan.filter((p) => barangnya(p) === b).map((p) => hargaPiring(p) + Musim.hangat(s)).sort((x, y) => y - x) }); if (s.tas.sambal > 0) h.push({ barang: 'sambal', harga: Array(min(9, s.tas.sambal)).fill(HARGA.sambal) }); for (const j of jenisIkan(s)) if (HARGA[j]) h.push({ barang: j, harga: Array(min(9, s.tas[j])).fill(HARGA[j]) }); return h;
}
/** Banyaknya pembeli sehari, dan yang belum datang hari ini. */
export const pembeliSehari = (s) => WARUNG.pembeli + BENAHI.reduce((n, b) => n + (s.warung.punya[b.id] ? b.pembeli || 0 : 0), 0), sisaPembeli = (s) => max(0, pembeliSehari(s) - (s.warung.hari === s.hari ? s.warung.laku : 0));
/** Yang perlu diketahui kegiatan jaga warung. */
export const bekalWarung = (s) => ({ stok: dagangan(s), pembeli: sisaPembeli(s), baru: !s.warung.sesi, bon: s.warung.bon, kerupuk: !!s.warung.punya.kerupuk, hargaKerupuk: HARGA.kerupuk });
/** Yang belum dibenahi, dari yang paling murah. */
export const belumDibenahi = (s) => BENAHI.filter((b) => !s.warung.punya[b.id]);
/** Hasil jaga warung masuk ke planet. Yang berhenti di tengah jalan tetap dihitung untuk pembeli yang sudah selesai. */
export function terimaWarung(s, { terjual, dapat, bon = [], layani }) {
  if (!layani) return false; const w = s.warung; for (const [b, n] of Object.entries(terjual)) { if (RAK_WARUNG.includes(b)) { const jual = s.masakan.filter((p) => barangnya(p) === b).sort((x, y) => hargaPiring(y) - hargaPiring(x)).slice(0, n); s.masakan = s.masakan.filter((p) => !jual.includes(p)); } else { const t = b === 'beras' ? 'padi' : b; s.tas[t] = max(0, (s.tas[t] || 0) - n); } }
  if (w.hari !== s.hari) { w.hari = s.hari; w.laku = 0; } w.laku += layani; w.sesi++; w.total += dapat; s.uang += dapat; for (const { siapa, jumlah } of bon) { w.bon[siapa] += jumlah; w.bonHari[siapa] = s.hari; s.suka[siapa]++; } if (dapat) kabar(s, 'dapatUang', { jumlah: dapat }); return true;
}
/** Bon yang sudah lewat sehari dibayar waktu warungnya didatangi lagi, dengan sedikit tambahan. Mengembalikan [{ siapa, jumlah }]. */
export function lunasi(s) { const w = s.warung, h = []; w.bon.forEach((n, i) => { if (!n || s.hari <= w.bonHari[i]) return; const jumlah = n + WARUNG.bungaBon; w.bon[i] = 0; s.uang += jumlah; w.total += jumlah; h.push({ siapa: i, jumlah }); }); return h; }
/** Membenahi satu bagian warung. Mengembalikan false kalau uangnya kurang atau sudah dibenahi. */
export function benahi(s, id) { const b = BENAHI.find((x) => x.id === id); if (!b || s.warung.punya[id] || s.uang < b.harga) return false; s.uang -= b.harga; s.warung.punya[id] = true; kabar(s, 'benahi', { id }); return true; }
const urusKebun = (s) => s.hari >= KEBUN.mulai && s.kebun.hari !== s.hari;
/** Yang paling perlu dikerjakan sekarang. Dipakai untuk petunjuk dan tanda arah. */
export function saran(s) {
  if (s.bulan.di) return Bulan.saran(s);
  const tujuan = Jelajah.tujuan(s) || Tetangga.tujuWarga(s); if (tujuan) return tujuan;
  const o = s.orang.n, tenang = Musim.belumReda(s), haus = (p) => !tenang && p.j === 'padi' && Kebun.haus(s, p), perlu = s.petak.filter(haus).length, banjir = Musim.kebanjiran(s), cari = (boleh, dari = o) => s.petak[Petak.terdekat(s.petak, dari, boleh)[0]];
  if (s.giring) {
    if (banjir) { const penuh = s.awan.isi > (s.hujan ? 1.2 : AWAN.muat - 0.4), p = cari((q) => q.banjir > 0, s.awan.n); return penuh ? { apa: 'buang', n: AIR.kolam.n, sisa: banjir } : { apa: 'sedot', n: p.n, sisa: banjir }; }
    if (perlu && s.awan.isi >= (s.awan.minum ? AWAN.muat * 0.75 : 0.6)) return { apa: 'siram', n: cari(haus, s.awan.n).n, sisa: perlu };
    if (perlu) { const air = s.kolam > 1 ? 'kolam' : airLuas(s, s.awan.n); return { apa: 'isi', air, n: AIR[air].n }; } if (urusKebun(s) && s.awan.isi >= 0.6 && !tenang) { const p = cari((q) => Kebun.haus(s, q), s.awan.n); if (p) return { apa: 'siramKebun', n: p.n }; } return { apa: 'lepas', n: null };
  }
  const ajak = Musim.ajakan(s) || Ternak.belumJadi(s, true); if (ajak) return ajak; const p = cari((q) => q.j === 'padi' && Kebun.siap(q)); if (p) return { apa: 'petik', n: p.n }; const cukup = cukupPadi(s) && s.masakan.length < MASAK.bawa, masak = { apa: 'masak', n: DAPUR }, goreng = { apa: 'goreng', n: DAPUR }, adaDaging = jenisDaging(s).length > 0 && s.masakan.length < MASAK.bawa, bakar = { apa: 'bakar', n: BAKARAN }, adaIkan = banyakIkan(s) && s.masakan.length < MASAK.bawa;
  // Masakan pertama didahulukan, supaya dapurnya cepat ditemukan. Sesudah itu, memasak dan membagi masakan menunggu lahannya beres.
  if (s.masakan.length && !s.suka.some(Boolean)) return kasih(s); if (cukup && !s.resep.nasgor) return masak; const k = cari((q) => Kebun.perlu(s, q) === 'tanam'); if (k) { const h = urusKebun(s) && cari((q) => Kebun.siap(q)); if (h && jarak(h.n, o) < jarak(k.n, o) + 2.5) return { apa: 'panenKebun', n: h.n }; if (Kebun.bibitKini(s)) return { apa: 'tanam', n: k.n }; if (urusKebun(s) && Kebun.adaBibit(s)) return { apa: 'bibit', n: k.n }; }
  // Mulai hari kedua sebagian hasilnya dijual. Masakan dibagikan dua hari sekali, selebihnya untuk warung.
  // Kalau dagangannya masih kurang dari pembelinya, mancing dulu sekali.
  const isi = dagangan(s), jual = s.hari >= WARUNG.mulai && s.warung.hari !== s.hari && isi.length > 0, mancing = s.hari >= MANCING.mulai && s.hariMancing !== s.hari && s.warung.hari !== s.hari && isi.reduce((n, d) => n + d.harga.length, 0) < sisaPembeli(s);
  if (banjir) return { apa: 'banjir', n: s.awan.n, sisa: banjir }; if (perlu) return { apa: 'awan', n: s.awan.n, sisa: perlu }; const kebun = urusKebun(s) && Kebun.tuju(s); if (kebun && !(tenang && kebun.apa === 'gembor')) return kebun.apa === 'lahan' && s.alat.pegang !== 'cangkul' && !s.garapan ? { apa: 'ambilCangkul', n: null } : kebun; if (adaIkan && !s.resep.ikanBakar) return bakar; const janji = !Musim.sedangDorong(s) && (Tetangga.ajakUltah(s) || Tetangga.ajakSerah(s)); if (janji) return janji; if (s.masakan.length && (!jual || s.hari - max(...s.makan) >= 2)) return kasih(s); const resep = Masakan.ajakan(s); if (adaDaging && s.resep.goreng?.hari !== s.hari && !(s.resep.goreng && resep === 'sate')) return goreng; if (cukup && s.resep.nasgor.hari !== s.hari) return masak; if (adaIkan && s.resep.ikanBakar.hari !== s.hari) return bakar; if (resep) return { apa: resep === 'jagungBakar' ? 'jagung' : resep, n: Masakan.MASAKAN[resep]?.di === 'tungku' ? BAKARAN : DAPUR }; if (mancing) return { apa: 'mancing', n: DERMAGA.n }; if (jual) return { apa: 'warung', n: JAGA }; if (s.hari >= HIAS.mulai && !s.catatan.hias && Hias.adaGudang(s)) return { apa: 'hias', n: null }; if (s.hari >= BAJU.mulai && !s.catatan.baju) return { apa: 'baju', n: CERMIN.n }; if (s.hari >= RUMAH.mulai && !s.catatan.rumah) return { apa: 'rumah', n: PINTU }; if (s.hari >= FOTO.mulai && !s.foto.n) return { apa: 'foto', n: null }; const kandang = s.hari >= TERNAK.mulai && Ternak.ajakan(s); if (kandang) return kandang; const ajar = ajakAlat(s); if (ajar) return ajar; const ternak = Ternak.tuju(s); if (ternak) return ternak; const bola = Musim.ajakBola(s) || ajakBulan(s); if (bola) return bola; const mauCerita = Obrolan.ajakan(s); if (mauCerita >= 0) return { apa: 'ngobrol', n: Tetangga.di(s, mauCerita) }; const warga = Tetangga.ajakan(s); if (warga) return warga; if (!bolehTidur(s) && Musim.belumReda(s)) return { apa: 'tunggu', n: null }; return Jelajah.ajakan(s) || (bolehTidur(s) ? { apa: 'tidur', n: PINTU } : { apa: 'santai', n: null });
}
/** Menebang dan memecah batu dicontohkan sekali masing-masing, di hutan dan di lembahnya. */
function ajakAlat(s) { for (const [apa, alat, ambil, tuju] of [['tebang', 'kapak', 'ambilKapak', Alam.tujuPohon], ['pecah', 'beliung', 'ambilBeliung', Alam.tujuBatu]]) { if (s.hari < ALAT.mulai[apa] || s.catatan[apa]) continue; const q = tuju(s); if (q) return s.alat.pegang === alat ? { apa, n: q.n } : { apa: ambil, n: null }; } return null; }
/** Membetulkan bajaj Kakek, lalu ke bulan dua hari sekali. Kalau bahannya kurang, panahnya ke hutan atau lembah batu. */
function ajakBulan(s) { const apa = Bulan.ajakan(s); if (!apa) return null; const q = apa === 'kayuBajaj' ? Alam.tujuPohon(s) : apa === 'batuBajaj' ? Alam.tujuBatu(s) : { n: BAJAJ.raih }, kurang = Bulan.kurangBajaj(s); return q && { apa, n: q.n, sisa: apa === 'kayuBajaj' ? kurang.kayu : kurang.batu }; }
// Didahulukan yang paling lama tidak dikasih, lalu yang paling dekat, supaya semua kebagian.
const kasih = (s) => { const lama = (k) => s.makan[k] || 0, awal = min(...TETANGGA.map((_, k) => lama(k))), i = terdekat(Tetangga.semua(s), s.orang.n, (k) => lama(k) === awal)[0]; return { apa: 'kasih', n: Tetangga.di(s, i) }; };
export { HALAMAN };
