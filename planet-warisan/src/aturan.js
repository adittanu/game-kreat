// Aturan Planet Warisan, terpisah dari tampilan. Permainannya tidak ada akhirnya, dan keadaannya bisa disimpan sebagai JSON. maju() dipanggil 60 kali sedetik.
import * as U from './ruang.js'; import { HARI, JALAN, AWAN, PADI, KOLAM, JEMURAN, ANGIN, TIDUR, MANCING, MASAK, BAKAR, KASIH, WARUNG, HARGA, BENAHI, HIAS, BAJU, RUMAH, FOTO, KEBUN, TANAMAN, ALAT } from './angka.js'; import { AIR, BAKARAN, CERMIN, DAPUR, DERMAGA, GUNUNG, HALAMAN, HALANGAN, JAGA, JEMURAN3, LADANG, MULAI, PETI, PINTU, RAK, TETANGGA, diDermaga } from './peta.js'; import * as Petak from './petak.js'; import { ceritaBaru } from './obrolan/aturan.js'; import * as Musim from './musim/aturan.js'; import * as Hias from './hias/aturan.js'; import * as Baju from './baju/aturan.js'; import * as Rumah from './rumah/aturan.js'; import * as Foto from './foto/aturan.js'; import * as Kebun from './kebun/aturan.js'; import * as Alam from './alam/aturan.js'; import * as Alat from './alat/aturan.js';
const { jarak, menuju, rebahkan, satukan, panjang, tambah, kali, titik, geser, bawa, rangka, sudut, putar, jepit } = U, { min, max, exp, PI, sin, cos } = Math;
export const LANGKAH = 1 / 60, VERSI = 5;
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
    catatan: { petik: 0, tanam: 0, tumbuh: 0, layu: 0, siram: 0, buang: 0, kenaJemuran: 0, tetes: 0, jarak: 0, minum: 0, mancing: 0, hias: 0, baju: 0, rumah: 0, perabot: 0, kebun: 0, lahan: 0, bibit: 0, tebang: 0, pecah: 0, bongkar: 0 },
    /* Bagian yang dipakai bersama semua kegiatan. tas: bahan menurut namanya. masakan: piring yang sedang dibawa. resep: catatan tiap masakan. ikan: berapa kali tiap jenis tertangkap dan yang terpanjang dalam cm. suka dan makan: hati tiap tetangga, dan hari terakhir dia dikasih. obrolan: cerita yang sudah didengar, jawaban yang diingat tetangga, dan hari terakhir mengobrol dengan masing-masing. */
    tas: { padi: 0 }, masakan: [], resep: {}, ikan: {}, suka: TETANGGA.map(() => 0), makan: TETANGGA.map(() => 0), obrolan: { selesai: {}, ingat: {}, hari: TETANGGA.map(() => 0) },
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
  if (!objek(s) || !Array.isArray(s.petak) || !objek(s.orang)) return null; while (s.versi !== VERSI) { const naik = NAIK[s.versi]; if (!naik) return null; s = { ...naik(s), versi: s.versi + 1 }; }
  const lama = !!s.alam, dasar = { ...mulai(s.benih % 9999 || 1), petak: [], garapan: null }; if (lama) dasar.alam.batu = []; const h = rapikan(s, dasar), bersih = (o, boleh) => Object.fromEntries(Object.entries(o).filter(([, v]) => boleh(v)));
  delete h.hijau; delete h.catatan.hijau; h.kabar = []; h.hari = max(1, Math.floor(h.hari)); h.t = jepit(h.t, (h.hari - 1) * HARI, h.hari * HARI); h.kolam = jepit(h.kolam, 0, KOLAM.jatah); h.awan.isi = jepit(h.awan.isi, 0, AWAN.muat); h.petak = Kebun.rapikanPetak(h.petak); Object.assign(h, { garap: '', sedang: '', garapan: null, nganggur: 0 });
  h.tas = { padi: 0, ...bersih(h.tas, (v) => angka(v) && v >= 0) }; h.masakan = h.masakan.filter((p) => objek(p) && angka(p.bintang) && typeof p.resep === 'string').slice(0, MASAK.bawa).map((p) => (Array.isArray(p.isi) ? { ...p, isi: p.isi.filter((j) => TANAMAN[j]?.masak).slice(0, MASAK.tambah) } : p)); h.ikan = bersih(h.ikan, (v) => objek(v) && angka(v.kali) && angka(v.cm)); h.resep = bersih(h.resep, (v) => objek(v) && angka(v.kali));
  Hias.rapikan(h.hias); Baju.rapikan(h.baju); Rumah.rapikan(h); Foto.rapikan(h.foto); Kebun.rapikan(h.kebun); Kebun.rapikanKurir(h); h.uang = max(0, Math.round(h.uang / 1000) * 1000); h.warung.bon = h.warung.bon.map((v) => max(0, v)); h.warung.punya = Object.fromEntries(BENAHI.filter((b) => h.warung.punya[b.id]).map((b) => [b.id, true]));
  for (const [o, d] of [[h.orang, dasar.orang], [h.awan, dasar.awan]]) o.n = panjang(o.n) > 0.5 ? satukan(o.n) : d.n; if (panjang(h.kam) < 0.5) h.kam = kali(rangka(h.orang.n).bawah, -1); Alam.rapikan(h.alam); Alat.rapikan(h.alat); if (!lama) Alam.singkirkan(h, (n, r) => h.petak.some((p) => Petak.kena(p, n, r)) || h.hias.taruh.some((t) => Hias.lingkaran(t.j, t.n, t.a).some((c) => jarak(c.n, n) < c.r + r))); Musim.rapikan(h); return h;
}
/** Ambil atau tambah isi tas. Mengembalikan false kalau bahannya kurang, dan tasnya tidak berubah. */
export function ambil(s, bahan) { for (const k in bahan) if ((s.tas[k] || 0) < bahan[k]) return false; for (const k in bahan) s.tas[k] -= bahan[k]; return true; }
export const tambahTas = (s, bahan) => { for (const k in bahan) s.tas[k] = (s.tas[k] || 0) + bahan[k]; };
/** Arah matahari. Terbit di kiri sawah waktu harinya mulai, tepat di atasnya di seperempat hari, lalu berputar ke sisi seberang. */
const ATAS = satukan([0, 0.9, 0.44]);
export const matahari = (t) => { const a = ((t % HARI) / HARI) * PI * 2; return tambah([-cos(a), 0, 0], ATAS, sin(a)); };
/** Terang di satu tempat: 1 tepat di bawah matahari, 0 di garis senja, negatif di sisi malam. */
export const terang = (s, n) => titik(matahari(s.t), n);
/** Letak matahari di langit titik n: 0 tepat di atas, negatif sebelum tengah hari, dan pi di tengah malam. Dipakai bola musim di pojok atas. */
export const sudutMatahari = (s, n) => ((s.t % HARI) / HARI) * PI * 2 - Math.atan2(titik(n, ATAS), -n[0]);
/** Pagi, Siang, Sore, atau Malam di satu tempat. */
export function waktu(s, n) { const k = terang(s, n), naik = titik(matahari(s.t + 1), n) > k; return k < -0.08 ? 'Malam' : k > 0.55 ? 'Siang' : naik ? 'Pagi' : 'Sore'; }
const terdekat = (daftar, n, boleh) => { let i = -1, d = 1e9; daftar.forEach((q, k) => { if (!boleh(k)) return; const e = jarak(q, n); if (e < d) { d = e; i = k; } }); return [i, d]; };
/** Tetangga yang cukup dekat untuk dikasih masakan, atau -1. */
export const penerima = (s) => { const [i, d] = terdekat(TETANGGA, s.orang.n, () => true); return d < (i === TETANGGA.length - 1 ? KASIH.ronda : KASIH.raih) ? i : -1; };
/** Cerita baru dari tetangga yang sedang didekati, atau null. */
export const cerita = (s) => { const i = penerima(s); return i < 0 ? null : ceritaBaru(s, i); };
/** Berdiri di ujung dermaga, siap mancing. */
export const diUjungDermaga = (s) => jarak(s.orang.n, DERMAGA.n) < MANCING.raih;
/** Memindahkan orangnya ke ujung dermaga, untuk ?mancing dan tes. */
export function keDermaga(s) { const n = DERMAGA.n, b = kali(rangka(n).bawah, -1); Object.assign(s.orang, { n, v: [0, 0, 0], hadap: b }); s.kam = b; s.giring = false; }
/** Memindahkan orangnya ke depan panggangan, warung, lemari, atau rumah, untuk ?bakar, ?warung, ?baju, ?rumah, dan tes. */
export const keBakaran = (s) => keDepan(s, BAKARAN), keWarung = (s) => keDepan(s, JAGA), keLemari = (s) => keDepan(s, CERMIN.n), keKebun = (s) => keDepan(s, LADANG), kePintu = (s) => keDepan(s, PINTU), keHutan = (s) => keDepan(s, U.letak(HALAMAN.hutan, 0.2, 0.5));
function keDepan(s, n) { const b = kali(rangka(n).bawah, -1); Object.assign(s.orang, { n, v: [0, 0, 0], hadap: b }); s.kam = b; s.giring = false; }
export const jarakAwan = (s) => jarak(s.orang.n, s.awan.n);
/** Berdiri tepat di depan rumah, siap masuk. */
export const diPintu = (s) => !s.giring && jarak(s.orang.n, PINTU) < TIDUR.depan;
export const bolehTidur = (s) => s.t % HARI > TIDUR.mulai, dekatPintu = (s, r = TIDUR.raih) => bolehTidur(s) && jarak(s.orang.n, PINTU) < r;
/** Isi tombol besar saat ini. Tampilan dan aturan memakai fungsi yang sama, jadi tulisannya tidak pernah bohong. Rumput hanya dicangkul kalau cangkulnya sedang dipegang. */
export function aksi(s) {
  if (s.giring) return s.awan.isi > 0.01 ? 'hujan' : 'kosong'; const n = s.orang.n, alat = s.garap && s.garap !== 'usai' ? null : Alat.aksi(s), lahan = alat || Kebun.aksi(s); if (lahan) return lahan; if (Kebun.bisaKirim(s) && jarak(n, PETI) < KEBUN.raih) return 'kirim';
  if (diUjungDermaga(s)) return 'mancing'; if (s.masakan.length && penerima(s) >= 0) return 'kasih'; if (cerita(s)) return 'ngobrol'; if (Musim.mauKembang(s, penerima(s))) return 'kembang'; if (jarak(n, DAPUR) < MASAK.raih) return 'masak'; if (jarak(n, BAKARAN) < BAKAR.raih) return 'bakar'; if (jarak(n, JAGA) < WARUNG.raih) return 'warung'; if (jarak(n, CERMIN.n) < BAJU.raih) return 'baju'; if (dekatPintu(s, TIDUR.depan)) return 'tidur';
  const awan = jarakAwan(s), kenal = Kebun.kenal(s); if (Alat.diTepi(s)) return 'mancing'; if (s.alat.pegang === 'cangkul' && !Kebun.injak(s) && !(kenal && jarak(n, RAK) < KEBUN.raih) && Kebun.calon(s)) return 'cangkul'; if (awan < (kenal ? AWAN.dekat : AWAN.raih)) return 'giring'; if (kenal && jarak(n, RAK) < KEBUN.raih) return 'bibit'; if (dekatPintu(s)) return 'tidur'; if (diPintu(s)) return 'masuk'; return awan < AWAN.raih ? 'giring' : null;
}
/** Isi tombol kecil: lepas atau giring awannya, masuk rumah, memilih bibit, atau melihat petak yang diinjak. A: isi tombol besarnya. */
export function tali(s, A = aksi(s)) {
  if (s.giring) return 'lepas'; if (diPintu(s) && A !== 'masuk') return 'masuk'; const awan = A === 'giring' ? 99 : jarakAwan(s); if (awan < AWAN.dekat) return 'giring';
  if (Kebun.kenal(s) && !s.garap && Kebun.injak(s)) { if (A === 'tanam') return 'bibit'; if (A !== 'bibit') return 'petak'; } return awan < AWAN.raih ? 'giring' : null;
}
/** Air yang sedang ada di bawah awan: kolam, danau, atau tidak ada. Kolam yang beku tidak bisa diminum, dan selama sawahnya kebanjiran awannya dipakai menyedot sawah. */
const airTutup = (s) => Musim.kebanjiran(s) > 0, kolamTutup = (s) => Musim.beku(s);
export const airDiBawah = (s) => (airTutup(s) ? null : jarak(s.awan.n, AIR.danau.n) < KOLAM.danau ? 'danau' : jarak(s.awan.n, AIR.kolam.n) < KOLAM.raih && s.kolam > 0.01 && !kolamTutup(s) ? 'kolam' : null);

/* Satu langkah. m: { x, y } tuas (y ke atas layar), tekan dan tahan tombol besar, tali: tombol tali ditekan. */
export function maju(s, m, dt = LANGKAH) {
  s.t += dt; const o = s.orang, a = s.awan, lama = o.n, tekan = !!m.tekan, A = aksi(s), T = m.tali ? tali(s, A) : '', siapa = tekan ? penerima(s) : -1, C = tekan && A === 'ngobrol' ? cerita(s) : null; // dihitung sebelum orangnya bergeser, supaya cocok dengan tombol yang ditekan

  /* Orang */
  const kuat = min(1, Math.hypot(m.x || 0, m.y || 0)), kanan = U.silang(s.kam, o.n), berat = s.sedang && (m.tahan || s.alat.t) ? KEBUN.pelan[s.sedang] ?? ALAT.pelan : s.giring && jarak(o.n, a.n) > AWAN.tali * 0.9 ? 1 - AWAN.seret * (a.isi / AWAN.muat) : 1, laju = JALAN.laju * berat;
  const mau = kuat > 0.08 ? kali(satukan(tambah(kali(kanan, m.x), s.kam, m.y)), laju * min(1, kuat * 1.15)) : [0, 0, 0]; o.v = tambah(mau, tambah(o.v, mau, -1), exp(-JALAN.gesit * dt)); if (panjang(o.v) < 0.01) o.v = [0, 0, 0];
  let n = geser(o.n, o.v, dt); const papan = diDermaga(o.n), hiasan = [...Hias.dekatnya(s, o.n), ...Alam.dekatnya(s, o.n), ...Musim.padat(s)]; if (papan) n = pijak(n); for (let ulang = 0; ulang < 2; ulang++) for (const h of hiasan.length ? [...hiasan, ...HALANGAN] : HALANGAN) { if (papan && h.air) continue; const d = jarak(n, h.n), r = h.r + JALAN.badan; if (d < r && d > 1e-6) n = geser(h.n, kali(menuju(h.n, n), r), 1); }
  const l = panjang(o.v); if (l > 0.25) { const mauHadap = kali(o.v, 1 / l), k = sudut(o.hadap, mauHadap, o.n); o.hadap = putar(o.hadap, o.n, k * (1 - exp(-13 * dt))); }
  for (const k of ['v', 'hadap']) o[k] = rebahkan(bawa(o[k], lama, n), n); o.hadap = satukan(o.hadap); o.n = n; const pindah = jarak(lama, n); o.jalan = pindah / dt; s.catatan.jarak += pindah;
  // Arah kamera ikut lengkung planet, lalu pelan-pelan kembali ke arah baku supaya rumah-rumah tetap menghadap layar. Di dekat kutub bawah arah bakunya berputar cepat, jadi tarikannya dilemahkan. Putarannya paling cepat 11 derajat sedetik, karena layar yang berputar sendiri bikin pusing.
  s.kam = satukan(rebahkan(bawa(s.kam, lama, n), n)); const baku = kali(rangka(n).bawah, -1), k = sudut(s.kam, baku, n), yakin = jepit((n[1] + 0.9) * 2.5, 0, 1); s.kam = putar(s.kam, n, jepit(k * 1.6 * dt, -0.2 * dt, 0.2 * dt) * yakin);

  /* Tombol kecil */
  if (T === 'lepas') { s.giring = false; kabar(s, 'lepas'); } else if (T === 'masuk') masuk(s); else if (T === 'bibit') { o.v = [0, 0, 0]; kabar(s, 'bukaBibit'); } else if (T === 'petak') { o.v = [0, 0, 0]; kabar(s, 'bukaPetak', { i: Petak.petakDi(s.petak, lama) }); } else if (T === 'giring' || (tekan && A === 'giring')) ikat(s);

  /* Angin: sesekali bertiup beberapa detik, mulai hari kedua. */
  const g = s.angin; if (g.t > 0) g.t = max(0, g.t - dt); else if (s.hari >= ANGIN.mulai && (g.tunggu -= dt) <= 0) { g.t = ANGIN.lama; g.tunggu = antara(s, ANGIN.jeda); g.arah = acak(s) * PI * 2; kabar(s, 'angin'); }

  /* Awan */
  const massa = 1 + AWAN.berat * (a.isi / AWAN.muat), d = jarak(a.n, o.n), ke = d > 1e-4 ? menuju(a.n, o.n) : [0, 0, 0]; let F = [0, 0, 0];
  if (s.giring) { const lebih = d - AWAN.tali; if (lebih > 0) { F = tambah(F, ke, AWAN.kaku * lebih); if (lebih > AWAN.melar) F = tambah(F, ke, 45 * (lebih - AWAN.melar)); } else if (o.jalan < 0.3 && d > 0.25) F = tambah(F, ke, AWAN.lembut); }
  else { const r = rangka(a.n), h = s.t * 0.09; F = tambah(F, tambah(kali(r.kanan, cos(h)), r.bawah, sin(h * 1.7)), AWAN.hanyut * AWAN.redam); }
  if (!s.hujan && a.isi < AWAN.muat - 0.05 && !airTutup(s)) for (const [nama, w] of [['danau', AIR.danau], ['kolam', AIR.kolam]]) { const e = jarak(a.n, w.n), dalam = KOLAM[nama === 'danau' ? 'danau' : 'raih']; if (e < dalam + AWAN.cium && e > 0.1 && (nama === 'danau' || (s.kolam > 0.3 && !kolamTutup(s)))) F = tambah(F, menuju(a.n, w.n), AWAN.haus * (1 - 0.6 * (a.isi / AWAN.muat)) * min(1, e)); }
  if (g.t > 0) { const r = rangka(a.n); F = tambah(F, tambah(kali(r.kanan, cos(g.arah)), r.bawah, sin(g.arah)), ANGIN.kuat * sin((g.t / ANGIN.lama) * PI) * (s.giring ? 1 : 0.5)); }
  a.v = kali(tambah(a.v, F, dt / massa), exp((-AWAN.redam * (s.hujan ? AWAN.rem : 1) * dt) / Math.sqrt(massa))); const an = a.n; a.n = geser(a.n, a.v, dt); a.v = rebahkan(bawa(a.v, an, a.n), a.n);
  a.bentur = max(0, a.bentur - dt); const dg = jarak(a.n, GUNUNG.n), rg = GUNUNG.r + AWAN.badan; if (dg < rg) { const luar = menuju(GUNUNG.n, a.n); a.n = geser(GUNUNG.n, kali(luar, rg), 1); const keluar = kali(menuju(a.n, GUNUNG.n), -1), masuk = titik(a.v, keluar); if (masuk < 0) a.v = tambah(a.v, keluar, -1.45 * masuk); if (masuk < -0.9 && !a.bentur) { a.bentur = 1.2; kabar(s, 'bentur', { kuat: -masuk }); } }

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
  const J = Musim.jemuran(s); s.jemuran.forEach((j, i) => { j.marah = max(0, j.marah - dt); if (j.basah > 0 && !j.marah) j.basah = max(0, j.basah - dt / J.kering); if (j.sandal > 0) { j.sandal -= dt; if (j.sandal <= 0) { j.sandal = 0; const b = min(a.isi, JEMURAN.buang); a.isi -= b; s.catatan.buang += b; a.v = tambah(a.v, menuju(JEMURAN3[i].orang, a.n), 1.8); a.v = rebahkan(a.v, a.n); kabar(s, 'kenaSandal', { i, buang: b }); } } });

  /* Lahan: memanen dengan melewatinya, selebihnya dengan menahan tombol sambil berjalan. */
  const catat = [s.catatan.petik, s.catatan.kebun].join(); Kebun.maju(s, m, A, dt, beri); if (catat !== [s.catatan.petik, s.catatan.kebun].join()) hadiah(s); if (Math.floor(s.t * 4) !== Math.floor((s.t - dt) * 4) && s.urus && !s.giring) Kebun.lupakan(s, saran(s));
  // Alat dari tas: kapak, beliung, dan palu diayunkan, dan yang lama menganggur disimpan lagi.
  Alat.maju(s, m, A, dt, beri);
  if (tekan && A === 'bibit') { o.v = [0, 0, 0]; kabar(s, 'bukaBibit'); } if (tekan && A === 'kirim') { o.v = [0, 0, 0]; kabar(s, 'bukaKirim'); } Kebun.majuKurir(s, dt, beri);

  /* Dapur hanya membuka kegiatannya. Memasaknya terjadi di masak/aturan.js, dan hasilnya kembali lewat terimaMasakan(). */
  if (tekan && A === 'masak') { if ((s.tas.padi || 0) < MASAK.padi) kabar(s, 'kurangPadi', { kurang: MASAK.padi - (s.tas.padi || 0) }); else if (s.masakan.length >= MASAK.bawa) kabar(s, 'tanganPenuh'); else kabar(s, 'bukaMasak', { resep: 'nasgor' }); }
  if (tekan && A === 'mancing') kabar(s, 'bukaMancing');
  if (tekan && A === 'bakar') kabar(s, !jenisIkan(s).length ? 'kurangIkan' : s.masakan.length >= MASAK.bawa ? 'tanganPenuh' : 'bukaBakar');
  if (tekan && A === 'warung') { const lunas = lunasi(s); kabar(s, 'bukaWarung', { lunas }); }
  if (tekan && A === 'baju') { o.v = [0, 0, 0]; s.catatan.baju++; kabar(s, 'bukaBaju'); }
  if (tekan && A === 'masuk') masuk(s);
  if (C) { o.v = [0, 0, 0]; o.hadap = menuju(o.n, TETANGGA[C.siapa]); kabar(s, 'bukaObrol', { id: C.id, i: C.siapa }); }
  if (tekan && A === 'kasih') { const i = siapa, p = s.masakan.shift(), j = s.jemuran[i], reda = !!j?.marah; s.suka[i] += p.bintang + ((p.isi || []).length >= 2 ? 1 : 0); s.makan[i] = s.hari; if (j) { j.marah = 0; j.basah = 0; } kabar(s, 'dikasih', { i, ...p, reda }); hadiah(s); }
  if (tekan && A === 'kembang') { const i = siapa; if (Musim.kasihKembang(s, i)) { o.hadap = menuju(o.n, TETANGGA[i]); kabar(s, 'dikasihKembang', { i }); } }

  /* Yang terjadi karena musimnya */
  const dulu = s.kabar.length; Musim.maju(s, dt, beri); if (s.kabar.slice(dulu).some((k) => DAPAT.includes(k.jenis))) hadiah(s);

  /* Tidur sampai pagi, lalu pergantian hari */
  if (A === 'tidur' && m.tahan && !s.garap) { s.tahanTidur += dt; if (s.tahanTidur >= TIDUR.tahan) { s.tahanTidur = 0; lelap(s); } } else s.tahanTidur = 0;
  if (s.t >= s.hari * HARI - 1e-9) gantiHari(s);
}
const DAPAT = ['petikKembang', 'dapatLayangan', 'ujungPelangi', 'bonekaJadi'];
/** Selama di atas air, orangnya tidak bisa keluar dari papan dermaga. */
function pijak(n) { const danau = HALAMAN.danau; if (jarak(n, danau) > AIR.danau.r + JALAN.badan) return n; const [x, z] = U.lokal(danau, n), D = DERMAGA; return U.letak(danau, jepit(x, D.x - D.lebar, D.x + D.lebar), max(z, D.dari)); }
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
  const lahan = Kebun.pagi(s, Musim.belumReda(s)); s.catatan.tumbuh += lahan.tumbuh; s.catatan.layu += lahan.layu; s.hari++; s.kolam = Musim.jatahKolam(s); Alam.pagi(s, (n) => !Hias.halangan(s, 'gentong', n)); if (s.alat.pegang) Alat.pegang(s, '', () => {}); Musim.siapkan(s); kabar(s, 'pagi', { hari: s.hari, ...lahan, musim: Musim.baruGanti(s) ? Musim.kini(s) : null }); Foto.pagi(s); hadiah(s);
}
/** Hadiah pakaian dan isi rumah yang syaratnya baru terpenuhi. Diperiksa tiap ada yang berubah, bukan tiap langkah. */
function hadiah(s) { const isi = Baju.terimaHadiah(s), rumah = Rumah.terimaHadiah(s); if (isi.length) kabar(s, 'hadiahBaju', { isi }); if (rumah.length) kabar(s, 'hadiahRumah', { isi: rumah }); }
/** Sayur di tas yang bisa ikut ke nasi goreng, yang paling menambah harga lebih dulu. */
export const bahanMasak = (s) => Kebun.SAYUR.filter((j) => TANAMAN[j].masak && s.tas[j] > 0).sort((a, b) => TANAMAN[b].masak - TANAMAN[a].masak);
/** Hasil memasak masuk ke planet. bintang 0 berarti hangus dan dimakan ayam atau kucing. ikan: jenis yang dibakar, hanya untuk ikan bakar. isi: sayur yang ikut dimasak. */
export function terimaMasakan(s, { resep, bintang, ikan, isi = [] }) {
  if (!ambil(s, ikan ? { [ikan]: 1 } : { padi: MASAK.padi, ...Object.fromEntries(isi.map((j) => [j, 1])) })) return false; const r = (s.resep[resep] ||= { kali: 0, terbaik: 0, hari: 0 }); r.kali++; r.terbaik = max(r.terbaik, bintang); r.hari = s.hari; if (bintang > 0) s.masakan.push(ikan ? { resep, bintang, ikan } : isi.length ? { resep, bintang, isi } : { resep, bintang }); kabar(s, 'masakanJadi', { resep, bintang }); hadiah(s); return true;
}
/** Hasil mancing masuk ke tas, dan yang terpanjang dicatat. Yang lepas tidak mengurangi apa pun. */
export function terimaIkan(s, { jenis, cm, bintang }) { s.catatan.mancing++; s.hariMancing = s.hari; if (!bintang || !jenis) return false; const r = (s.ikan[jenis] ||= { kali: 0, cm: 0 }); r.kali++; r.cm = max(r.cm, cm); tambahTas(s, { [jenis]: 1 }); kabar(s, 'dapatIkan', { ikan: jenis, cm }); hadiah(s); return true; }
/** Obrolan yang sudah selesai: hatinya bertambah, dan pemberiannya masuk. Mengembalikan yang diterima pemain. */
export function selesaiObrol(s, { cerita: c, akibat }) {
  const i = c.siapa, dapat = { suka: 0, tas: {}, awan: false }; if (s.obrolan.selesai[c.id]) return dapat; s.obrolan.selesai[c.id] = s.obrolan.hari[i] = s.hari;
  for (const a of akibat) { dapat.suka += a.suka || 0; for (const k in a.tas) { s.tas[k] = max(0, (s.tas[k] || 0) + a.tas[k]); dapat.tas[k] = (dapat.tas[k] || 0) + a.tas[k]; } Object.assign(s.obrolan.ingat, a.ingat); if (a.awan) { s.awan.isi = AWAN.muat; s.awan.kenyang = dapat.awan = true; } } s.suka[i] += dapat.suka; hadiah(s); return dapat;
}
/** Jenis ikan yang ada di tas, dan banyaknya semua ikan. Sandal tidak dihitung. */
export const jenisIkan = (s) => Object.keys(s.ikan).filter((j) => j !== 'sandal' && s.tas[j] > 0), banyakIkan = (s) => jenisIkan(s).reduce((n, j) => n + s.tas[j], 0);
/** Yang bisa dijual sekarang: [{ barang, harga: harga tiap satuannya }]. Masakan yang paling enak dijual lebih dulu. */
export function dagangan(s) {
  const h = [], piring = (resep, harga) => { const a = s.masakan.filter((p) => p.resep === resep).map(harga).sort((x, y) => y - x); if (a.length) h.push({ barang: resep, harga: a }); }, padi = min(12, Math.floor(s.tas.padi || 0)); if (padi) h.push({ barang: 'beras', harga: Array(padi).fill(HARGA.beras) });
  piring('nasgor', (p) => hargaNasgor(p) + Musim.hangat(s)); piring('ikanBakar', (p) => hargaBakar(p) + Musim.hangat(s)); for (const j of jenisIkan(s)) if (HARGA[j]) h.push({ barang: j, harga: Array(min(9, s.tas[j])).fill(HARGA[j]) }); return h;
}
const hargaNasgor = (p) => (HARGA.nasgor[p.bintang] || 0) + (p.isi || []).reduce((n, j) => n + (TANAMAN[j]?.masak || 0), 0), hargaBakar = (p) => (HARGA[p.ikan] || HARGA.nila) + (HARGA.bakar[p.bintang] || 0);
/** Banyaknya pembeli sehari, dan yang belum datang hari ini. */
export const pembeliSehari = (s) => WARUNG.pembeli + BENAHI.reduce((n, b) => n + (s.warung.punya[b.id] ? b.pembeli || 0 : 0), 0), sisaPembeli = (s) => max(0, pembeliSehari(s) - (s.warung.hari === s.hari ? s.warung.laku : 0));
/** Yang perlu diketahui kegiatan jaga warung. */
export const bekalWarung = (s) => ({ stok: dagangan(s), pembeli: sisaPembeli(s), baru: !s.warung.sesi, bon: s.warung.bon, kerupuk: !!s.warung.punya.kerupuk, hargaKerupuk: HARGA.kerupuk });
/** Yang belum dibenahi, dari yang paling murah. */
export const belumDibenahi = (s) => BENAHI.filter((b) => !s.warung.punya[b.id]);
/** Hasil jaga warung masuk ke planet. Yang berhenti di tengah jalan tetap dihitung untuk pembeli yang sudah selesai. */
export function terimaWarung(s, { terjual, dapat, bon = [], layani }) {
  if (!layani) return false; const w = s.warung; for (const [b, n] of Object.entries(terjual)) { if (b === 'nasgor' || b === 'ikanBakar') { const nilai = b === 'nasgor' ? hargaNasgor : hargaBakar, jual = s.masakan.filter((p) => p.resep === b).sort((x, y) => nilai(y) - nilai(x)).slice(0, n); s.masakan = s.masakan.filter((p) => !jual.includes(p)); } else { const t = b === 'beras' ? 'padi' : b; s.tas[t] = max(0, (s.tas[t] || 0) - n); } }
  if (w.hari !== s.hari) { w.hari = s.hari; w.laku = 0; } w.laku += layani; w.sesi++; w.total += dapat; s.uang += dapat; for (const { siapa, jumlah } of bon) { w.bon[siapa] += jumlah; w.bonHari[siapa] = s.hari; s.suka[siapa]++; } if (dapat) kabar(s, 'dapatUang', { jumlah: dapat }); return true;
}
/** Bon yang sudah lewat sehari dibayar waktu warungnya didatangi lagi, dengan sedikit tambahan. Mengembalikan [{ siapa, jumlah }]. */
export function lunasi(s) { const w = s.warung, h = []; w.bon.forEach((n, i) => { if (!n || s.hari <= w.bonHari[i]) return; const jumlah = n + WARUNG.bungaBon; w.bon[i] = 0; s.uang += jumlah; w.total += jumlah; h.push({ siapa: i, jumlah }); }); return h; }
/** Membenahi satu bagian warung. Mengembalikan false kalau uangnya kurang atau sudah dibenahi. */
export function benahi(s, id) { const b = BENAHI.find((x) => x.id === id); if (!b || s.warung.punya[id] || s.uang < b.harga) return false; s.uang -= b.harga; s.warung.punya[id] = true; kabar(s, 'benahi', { id }); return true; }
const urusKebun = (s) => s.hari >= KEBUN.mulai && s.kebun.hari !== s.hari;
/** Yang paling perlu dikerjakan sekarang. Dipakai untuk petunjuk dan tanda arah. */
export function saran(s) {
  const o = s.orang.n, tenang = Musim.belumReda(s), haus = (p) => !tenang && p.j === 'padi' && Kebun.haus(s, p), perlu = s.petak.filter(haus).length, banjir = Musim.kebanjiran(s), cari = (boleh, dari = o) => s.petak[Petak.terdekat(s.petak, dari, boleh)[0]];
  if (s.giring) {
    if (banjir) { const penuh = s.awan.isi > (s.hujan ? 1.2 : AWAN.muat - 0.4), p = cari((q) => q.banjir > 0, s.awan.n); return penuh ? { apa: 'buang', n: AIR.kolam.n, sisa: banjir } : { apa: 'sedot', n: p.n, sisa: banjir }; }
    if (perlu && s.awan.isi >= (s.awan.minum ? AWAN.muat * 0.75 : 0.6)) return { apa: 'siram', n: cari(haus, s.awan.n).n, sisa: perlu };
    if (perlu) return s.kolam > 1 ? { apa: 'isi', air: 'kolam', n: AIR.kolam.n } : { apa: 'isi', air: 'danau', n: AIR.danau.n }; if (urusKebun(s) && s.awan.isi >= 0.6 && !tenang) { const p = cari((q) => Kebun.haus(s, q), s.awan.n); if (p) return { apa: 'siramKebun', n: p.n }; } return { apa: 'lepas', n: null };
  }
  const ajak = Musim.ajakan(s); if (ajak) return ajak; const p = cari((q) => q.j === 'padi' && Kebun.siap(q)); if (p) return { apa: 'petik', n: p.n }; const cukup = s.tas.padi >= MASAK.padi && s.masakan.length < MASAK.bawa, masak = { apa: 'masak', n: DAPUR }, bakar = { apa: 'bakar', n: BAKARAN }, adaIkan = banyakIkan(s) && s.masakan.length < MASAK.bawa;
  // Masakan pertama didahulukan, supaya dapurnya cepat ditemukan. Sesudah itu, memasak dan membagi masakan menunggu lahannya beres.
  if (s.masakan.length && !s.suka.some(Boolean)) return kasih(s); if (cukup && !s.resep.nasgor) return masak; const k = cari((q) => Kebun.perlu(s, q) === 'tanam'); if (k) { const h = urusKebun(s) && cari((q) => Kebun.siap(q)); if (h && jarak(h.n, o) < jarak(k.n, o) + 2.5) return { apa: 'panenKebun', n: h.n }; if (Kebun.bibitKini(s)) return { apa: 'tanam', n: k.n }; if (urusKebun(s) && Kebun.adaBibit(s)) return { apa: 'bibit', n: k.n }; }
  // Mulai hari kedua sebagian hasilnya dijual. Masakan dibagikan dua hari sekali, selebihnya untuk warung.
  // Kalau dagangannya masih kurang dari pembelinya, mancing dulu sekali.
  const isi = dagangan(s), jual = s.hari >= WARUNG.mulai && s.warung.hari !== s.hari && isi.length > 0, mancing = s.hari >= MANCING.mulai && s.hariMancing !== s.hari && s.warung.hari !== s.hari && isi.reduce((n, d) => n + d.harga.length, 0) < sisaPembeli(s);
  if (banjir) return { apa: 'banjir', n: s.awan.n, sisa: banjir }; if (perlu) return { apa: 'awan', n: s.awan.n, sisa: perlu }; const kebun = urusKebun(s) && Kebun.tuju(s); if (kebun && !(tenang && kebun.apa === 'gembor')) return kebun.apa === 'lahan' && s.alat.pegang !== 'cangkul' && !s.garapan ? { apa: 'ambilCangkul', n: null } : kebun; if (adaIkan && !s.resep.ikanBakar) return bakar; if (s.masakan.length && (!jual || s.hari - max(...s.makan) >= 2)) return kasih(s); if (cukup && s.resep.nasgor.hari !== s.hari) return masak; if (adaIkan && s.resep.ikanBakar.hari !== s.hari) return bakar; if (mancing) return { apa: 'mancing', n: DERMAGA.n }; if (jual) return { apa: 'warung', n: JAGA }; if (s.hari >= HIAS.mulai && !s.catatan.hias && Hias.adaGudang(s)) return { apa: 'hias', n: null }; if (s.hari >= BAJU.mulai && !s.catatan.baju) return { apa: 'baju', n: CERMIN.n }; if (s.hari >= RUMAH.mulai && !s.catatan.rumah) return { apa: 'rumah', n: PINTU }; if (s.hari >= FOTO.mulai && !s.foto.n) return { apa: 'foto', n: null }; const ajar = ajakAlat(s); if (ajar) return ajar; const bola = Musim.ajakBola(s); if (bola) return bola; if (!bolehTidur(s)) return { apa: Musim.belumReda(s) ? 'tunggu' : 'santai', n: null }; return { apa: 'tidur', n: PINTU };
}
/** Menebang dan memecah batu dicontohkan sekali masing-masing, di hutan dan di lembahnya. */
function ajakAlat(s) { for (const [apa, alat, ambil, tuju] of [['tebang', 'kapak', 'ambilKapak', Alam.tujuPohon], ['pecah', 'beliung', 'ambilBeliung', Alam.tujuBatu]]) { if (s.hari < ALAT.mulai[apa] || s.catatan[apa]) continue; const q = tuju(s); if (q) return s.alat.pegang === alat ? { apa, n: q.n } : { apa: ambil, n: null }; } return null; }
// Didahulukan yang paling lama tidak dikasih, lalu yang paling dekat, supaya semua kebagian.
const kasih = (s) => { const lama = (k) => s.makan[k] || 0, awal = min(...TETANGGA.map((_, k) => lama(k))), i = terdekat(TETANGGA, s.orang.n, (k) => lama(k) === awal)[0]; return { apa: 'kasih', n: TETANGGA[i] }; };
export { HALAMAN };
