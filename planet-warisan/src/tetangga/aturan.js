// Aturan tetangga: jadwal dan jalan-jalannya, hadiah kesukaan, ulang tahun, titipan, dan sapaan. Tanpa gambar, supaya bisa dites tanpa browser. Tetangganya urut seperti TETANGGA di peta.js, dan hatinya tetap di s.suka.
/* Keadaannya di s.tetangga.
   orang: n letak, hadap arah, ke tujuan sekarang, tiba sudah sampai, henti detik menunggu pemain, buru detik tergesa pulang karena jemurannya basah, sapa hari terakhir disapa, ucap kalimat sapaan hari itu.
   hadiah: hari terakhir tiap tetangga diberi hadiah. kenal: { barang: 1 } yang seleranya sudah ketahuan. pesta: hari terakhir ulang tahunnya dirayakan, dan kenang: sudah memberi kenang-kenangan.
   titip: titipan yang sedang berjalan, { siapa, barang, banyak, upah, hari } atau { siapa, resep, upah, hari } atau { siapa, ke, upah, hari } untuk mengantar bungkusan. tawar: titipan yang belum dijawab, paling banyak satu. jeda: hari terakhir tawaran dijawab. tuju: tetangga yang sedang dicari pemain, atau -1. */
import * as U from '../ruang.js'; import { BAHAN, HARGA, HARI, HASIL, JADWAL, KASIH, SELERA, TANAMAN, TITIPAN, WARGA } from '../angka.js'; import { HALANGAN, MEJA, SINGGAH, TETANGGA, TITIK, TURUN } from '../peta.js'; import { ceritaBaru, tingkatHati } from '../obrolan/aturan.js'; import * as Musim from '../musim/aturan.js'; import * as Hias from '../hias/aturan.js'; import * as Alam from '../alam/aturan.js'; import * as Ternak from '../ternak/aturan.js'; import { MASAKAN, contoh, hargaPiring } from '../masakan/aturan.js'; import { cari, kosong } from './jalan.js'; import { di, dijanjikan, diPos, semua } from './letak.js';
export { di, dijanjikan, diPos, semua };
const { jarak, menuju, geser, kali, rangka, rebahkan, bawa, satukan, sudut, putar } = U, { min, max, floor, round, exp } = Math, ORANG = TETANGGA.map((_, i) => i), UJANG = 3;
/** Nama tempat rumah tiap tetangga di SINGGAH, dipakai kalau yang lain bertamu ke sana. */
export const RUMAHNYA = ['tuti', 'nining', 'ratmi', 'ronda'];
/** Barang yang diberikan tiap tetangga di ulang tahunnya yang pertama dirayakan. */
export const KENANG = ['jemuranKecil', 'teropong', 'perahu', 'kentongan'];
/** Yang bisa dijadikan hadiah dari tas. Kembang punya tombolnya sendiri, dan sandal bukan hadiah. */
export const KADO = [...Object.keys(TANAMAN).filter((j) => j !== 'padi'), ...Object.keys(BAHAN).filter((j) => BAHAN[j].jual), 'sambal', 'mujair', 'nila', 'lele', 'gabus', 'mas', 'gurame'];
const undi = (T) => { T.acak = (T.acak * 16807) % 2147483647; return (T.acak - 1) / 2147483646; }, pilih = (T, L) => L[floor(undi(T) * L.length)];
export const awal = (benih = 7) => ({ orang: TETANGGA.map((n) => ({ n: [...n], hadap: rangka(n).bawah, ke: 'rumah', tiba: 1, henti: 0, buru: 0, laju: 0, marah: 0, sapa: 0, ucap: '' })), hadiah: ORANG.map(() => 0), kenal: ORANG.map(() => ({})), pesta: ORANG.map(() => 0), kenang: ORANG.map(() => 0), titip: [], tawar: [], jeda: 0, tuju: -1, rumpi: 0, acak: (benih * 48271) % 2147483646 + 1, hitung: { hadiah: 0, titip: 0, antar: 0, pesta: 0, sapa: 0, rumpi: 0 } });

/* Jadwal dan ulang tahun. */
/** Tetangga yang berulang tahun di satu hari, atau -1. */
export const ulangTahun = (hari) => (hari < WARGA.mulai.ultah ? -1 : WARGA.ultah.findIndex(([m, h]) => m === Musim.diHari(hari) && (hari - 1) % 4 === h - 1));
/** Berapa hari lagi ulang tahun satu tetangga. 0 berarti hari ini. */
export const hariKeUltah = (s, i) => { for (let d = 0; d < 40; d++) if (ulangTahun(s.hari + d) === i) return d; return 40; };
/** Ulang tahunnya hari ini dan belum dirayakan pemain. */
export const belumPesta = (s) => { const i = ulangTahun(s.hari); return i >= 0 && s.tetangga.pesta[i] !== s.hari ? i : -1; };
const detik = (s) => s.t - (s.hari - 1) * HARI;
/** Bagian hari untuk satu tetangga: 0 pagi, 1 siang, 2 sore, 3 malam. Berangkatnya bergantian, supaya tidak semua berjalan sekaligus. */
export const bagian = (s, i) => { const t = detik(s) - i * WARGA.susul; return WARGA.bagian.filter((b) => t >= b).length; };
/** Tempat yang seharusnya didatangi satu tetangga sekarang. */
export function tujuan(s, i) {
  const o = s.tetangga.orang[i], b = bagian(s, i); if (o.buru > 0 || b > 2 || (b < 2 && Musim.belumReda(s))) return 'rumah'; const u = ulangTahun(s.hari);
  // Yang berulang tahun di rumah seharian, dan sorenya semua datang. Sore di musim salju dihabiskan bareng di pos ronda.
  if (u === i) return 'rumah'; if (b === 2 && u >= 0) return RUMAHNYA[u]; if (b === 2 && Musim.kini(s) === 'salju') return i === UJANG ? 'rumah' : 'ronda'; return JADWAL[i][(s.hari - 1) % 4][b];
}
const tempat = (i, ke) => (ke === 'rumah' || (i === UJANG && ke === 'ronda') ? (i === UJANG ? TURUN : TETANGGA[i]) : SINGGAH[ke]?.di[i] || TETANGGA[i]);
/** Yang sedang dikerjakan: diam, jalan, lari, ngobrol, petik, atau pandang. Dipakai gambar. */
export const gaya = (s, i) => { const o = s.tetangga.orang[i]; return !o.tiba ? (o.laju > 0.2 ? (o.buru > 0 ? 'lari' : 'jalan') : 'diam') : o.ke === 'rumah' ? 'diam' : SINGGAH[o.ke]?.gaya || 'diam'; };
/** Yang berdiri diam tidak bisa ditembus. Yang sedang berjalan mengalah, jadi pemain tidak pernah terkurung. */
export const padat = (s) => { if (!s.tetangga) return []; const m = meja(s), L = s.tetangga.orang.filter((o, i) => !(o.laju > 0.2) && !diPos(s, i)).map((o) => ({ n: o.n, r: WARGA.badan })); if (m) L.push({ n: m.n, r: WARGA.meja }); return L; };
/** Tumpeng di hari ulang tahun: { i, n, hadap }, atau null. Kalau tempatnya sudah dipakai barang pemain, tumpengnya digelar di tanah kosong terdekat. */
const GELARAN = new WeakMap();
export function meja(s) { const i = ulangTahun(s.hari), kunci = `${s.hari} ${s.hias.taruh.length}`; if (i < 0) return null; let m = GELARAN.get(s.tetangga); if (m?.kunci !== kunci) { const n = Hias.dekatnya(s, MEJA[i]).some((h) => jarak(h.n, MEJA[i]) < h.r + WARGA.meja) ? Hias.cariTempat(s, 'gentong', MEJA[i]) : MEJA[i]; GELARAN.set(s.tetangga, (m = { kunci, i, n, hadap: rangka(n).bawah })); } return m; }

/* Jalannya tidak ikut disimpan. Kalau gamenya dibuka lagi, dicari ulang dari tempat berdirinya. */
const RUTE = new WeakMap(), LUNAK = 0.6, bentur = (s, n) => [...Hias.dekatnya(s, n), ...Alam.dekatnya(s, n), ...Musim.padat(s)];
function hadapi(o, arah, dt, cepat = 7) { if (U.panjang(arah) < 1e-6) return; const k = sudut(o.hadap, satukan(arah), o.n); o.hadap = satukan(rebahkan(putar(o.hadap, o.n, k * (1 - exp(-cepat * dt))), o.n)); }
function jalan(s, i, dt, beri) {
  const o = s.tetangga.orang[i], p = s.orang.n, dp = jarak(o.n, p), ke = tujuan(s, i), J = s.jemuran[i]; if (J?.marah > 0 && J.marah !== o.marah && !o.buru && !diPos(s, i)) o.buru = 14; o.marah = J?.marah || 0; if (o.buru > 0) o.buru = max(0, min(o.buru, o.tiba && o.ke === 'rumah' ? 4 : 14) - dt);
  if (ke !== o.ke) { o.ke = ke; o.tiba = 0; o.henti = 0; RUTE.delete(o); } o.laju = 0; if (dp > WARGA.raih + 1.2) o.henti = 0;
  if (o.tiba) { // Tempatnya terlanjur dipakai barang yang baru dipasang pemain, jadi dia bergeser.
    if (floor(s.t * 2 + i / 4) !== floor((s.t - dt) * 2 + i / 4) && !diPos(s, i) && bentur(s, o.n).some((h) => jarak(h.n, o.n) < h.r + 0.1)) { o.tiba = 0; return; }
    hadapi(o, dp < 2.1 && dp > 1e-3 ? menuju(o.n, p) : ke === 'rumah' ? rangka(o.n).bawah : jarak(o.n, SINGGAH[ke].lihat) > 0.05 ? menuju(o.n, SINGGAH[ke].lihat) : rangka(o.n).bawah, dt, 5); return;
  }
  if (dp < WARGA.raih + (o.henti > 0 ? 0.5 : 0) && o.henti < WARGA.tunggu && !o.buru) { o.henti += dt; if (dp > 1e-3) hadapi(o, menuju(o.n, p), dt); return; }
  let r = RUTE.get(o); if (!r) { if (diPos(s, i)) o.n = [...TURUN]; const akhir = kosong(s, tempat(i, ke)); r = { L: cari(s, o.n, akhir), k: 0, macet: 0, ulang: 0, tembus: 0 }; RUTE.set(o, r); }
  const l = o.buru > 0 ? WARGA.lari : WARGA.laju, q = r.L[r.k], d = jarak(o.n, q), lama = o.n; o.laju = l; r.tembus = max(0, r.tembus - dt);
  if (d <= l * dt * 1.5) { o.n = [...q]; if (++r.k >= r.L.length) { o.tiba = 1; o.laju = 0; RUTE.delete(o); if (i === UJANG && ke === 'rumah') { o.n = [...TETANGGA[UJANG]]; o.hadap = rangka(o.n).bawah; } beri('wargaTiba', { i, ke }); } }
  else {
    const v = menuju(o.n, q); let n = geser(o.n, v, l * dt); if (!r.tembus) for (const h of bentur(s, n)) { const e = jarak(n, h.n), t = h.r + 0.2; if (e < t && e > 1e-6) n = geser(h.n, kali(menuju(h.n, n), t), 1); } o.n = n; o.hadap = bawa(o.hadap, lama, n); hadapi(o, bawa(v, lama, n), dt, 9);
    // Pemain bisa membangun di tengah jalannya. Dicari ulang dua kali, dan kalau tetap macet, ditembus sebentar.
    if (jarak(n, q) > d - l * dt * 0.35) { if ((r.macet += dt) > LUNAK) { r.macet = 0; if (r.ulang++ < 2) { r.L = cari(s, o.n, r.L.at(-1)); r.k = 0; } else { r.ulang = 0; r.tembus = 1.6; } } } else r.macet = max(0, r.macet - dt);
  }
}
/** Dua tetangga yang bertemu kadang mengobrol sendiri, dan pemain yang dekat ikut mendengarnya. */
function rumpi(s, dt, beri) {
  const T = s.tetangga; if ((T.rumpi = max(0, T.rumpi - dt)) > 0) return; T.rumpi = 1; const p = s.orang.n; if (penerima(s) >= 0) return;
  for (const a of ORANG) for (const b of ORANG) if (a < b && T.orang[a].tiba && T.orang[b].tiba && jarak(di(s, a), di(s, b)) < 2.6 && jarak(di(s, a), p) < 4.6 && !s.jemuran[a]?.marah && !s.jemuran[b]?.marah) { T.rumpi = 16; beri('rumpi', { a, b, k: T.hitung.rumpi++ }); return; }
}
/** Satu langkah. beri(jenis, isi) mengabarkan kejadiannya. */
export function maju(s, dt, beri) { for (const i of ORANG) jalan(s, i, dt, beri); rumpi(s, dt, beri); const T = s.tetangga; if (T.tuju >= 0 && jarak(s.orang.n, di(s, T.tuju)) < 1.7) { const i = T.tuju; T.tuju = -1; beri('ketemuWarga', { i }); } }
/** Semuanya langsung ada di tempat yang seharusnya. Dipakai waktu harinya baru berganti, di planet percobaan, dan di tes. */
export function tempatkan(s) { for (const i of ORANG) { const o = s.tetangga.orang[i], ke = tujuan(s, i), q = tempat(i, ke); Object.assign(o, { ke, tiba: 1, henti: 0, buru: 0, laju: 0, n: [...(i === UJANG && ke === 'rumah' ? TETANGGA[UJANG] : kosong(s, q))] }); o.hadap = ke === 'rumah' ? rangka(o.n).bawah : menuju(o.n, SINGGAH[ke].lihat); RUTE.delete(o); } }

/* Mendekati tetangga. */
/** Tetangga yang cukup dekat untuk diajak bicara, atau -1. Pak Ujang di posnya lebih jauh, karena panggungnya lebar. */
export function penerima(s) { let b = -1, d = 1e9; for (const i of ORANG) { const e = jarak(di(s, i), s.orang.n) - (diPos(s, i) ? KASIH.ronda - KASIH.raih : 0); if (e < d) { d = e; b = i; } } return d < KASIH.raih ? b : -1; }
export const bisaHadiah = (s, i) => s.tetangga.hadiah[i] !== s.hari, isiKado = (s) => KADO.filter((j) => (s.tas[j] || 0) >= 1);
/** Seberapa suka: 0 kurang, 1 biasa, 2 suka, 3 yang paling disukai. */
export const selera = (i, j) => (SELERA[i].cinta.includes(j) ? 3 : SELERA[i].suka.includes(j) ? 2 : SELERA[i].kurang.includes(j) ? 0 : 1);
/** Sesudah pemberian apa pun di hari ulang tahunnya. Hatinya bertambah sekali, dan dia membalas: kenang-kenangan di tahun pertama, lalu amplop. */
export function rayakan(s, i, beri) {
  if (belumPesta(s) !== i) return null; const T = s.tetangga; T.pesta[i] = s.hari; T.hitung.pesta++; s.suka[i] += WARGA.pesta; let balas; if (T.kenang[i]) { s.uang += WARGA.angpau; balas = { uang: WARGA.angpau }; } else { T.kenang[i] = s.hari; s.hias.gudang[KENANG[i]] = (s.hias.gudang[KENANG[i]] || 0) + 1; balas = { barang: KENANG[i] }; } beri('pesta', { i, ...balas }); return balas;
}
/** Memberi satu barang dari tas, sekali sehari tiap tetangga. Mengembalikan { nilai, tambah, balas }, atau null. */
export function kasihHadiah(s, i, j, beri) { const T = s.tetangga; if (!bisaHadiah(s, i) || !KADO.includes(j) || !((s.tas[j] || 0) >= 1)) return null; s.tas[j]--; const nilai = selera(i, j), tambah = WARGA.nilai[nilai]; T.hadiah[i] = s.hari; T.kenal[i][j] = 1; T.hitung.hadiah++; s.suka[i] += tambah; beri('dikasihHadiah', { i, j, nilai, tambah }); return { nilai, tambah, balas: rayakan(s, i, beri) }; }
/** Kalimat sapaan hari ini: { jenis, k, bocor }. bocor: kesukaan tetangga lain yang ikut disebut. Yang sudah disapa mengulang kalimatnya sampai besok. */
export function sapa(s, i) {
  const T = s.tetangga, o = T.orang[i], baru = o.sapa !== s.hari; if (baru || !o.ucap) {
    o.sapa = s.hari; if (baru) T.hitung.sapa++; const rahasia = ORANG.filter((x) => x !== i).flatMap((x) => SELERA[x].cinta.filter((j) => !T.kenal[x][j]).map((j) => [x, j])), besok = ulangTahun(s.hari + 1), kini = ulangTahun(s.hari);
    // Bu Nining tidak bisa menyimpan rahasia, jadi dari dia bocorannya dua hari sekali. Dari yang lain lima hari sekali.
    const bocor = kini < 0 && !(besok >= 0 && besok !== i) && rahasia.length && (i === 1 ? s.hari % 2 === 0 : (s.hari + i) % 5 === 0) ? pilih(T, rahasia) : null; if (bocor) T.kenal[bocor[0]][bocor[1]] = 1;
    o.ucap = kini === i ? 'ultah' : kini >= 0 ? `kini.${kini}` : besok >= 0 && besok !== i ? `besok.${besok}` : bocor ? `bocor.${bocor.join('.')}` : o.ke !== 'rumah' && o.tiba && s.hari % 3 ? `di.${o.ke}` : tingkatHati(s, i) >= 3 && s.hari % 4 === i ? 'akrab' : s.hari % 2 ? `musim.${Musim.kini(s)}` : 'biasa';
  }
  return o.ucap;
}

/* Titipan. */
/** Titipan yang bisa diserahkan ke tetangga i sekarang, atau null. */
export const cukup = (s, t) => (t.resep ? s.masakan.some((p) => p.resep === t.resep) : t.barang ? (s.tas[t.barang] || 0) >= t.banyak : true), penerimanya = (t) => t.ke ?? t.siapa;
export const siapSerah = (s, i) => (i < 0 || s.jemuran[i]?.marah ? null : s.tetangga.titip.find((t) => penerimanya(t) === i && cukup(s, t)) || null);
/** Tawaran titipan dari tetangga i, atau null. Ceritanya didahulukan, jadi titipannya ditawarkan di hari dia tidak bercerita. */
export const tawaran = (s, i) => { const t = s.tetangga?.tawar[0]; return t && t.siapa === i && s.obrolan.hari[i] !== s.hari && !s.jemuran[i]?.marah ? t : null; };
/** Menjawab tawaran. mau: titipannya diterima. */
export function jawabTawaran(s, mau) { const T = s.tetangga, [t] = T.tawar; if (!t) return false; T.tawar = []; T.jeda = s.hari; if (mau) T.titip.push({ ...t, hari: s.hari }); return true; }
/** Menyerahkan titipan ke tetangga i. Mengembalikan titipannya, atau null. */
export function serahkan(s, i, beri) {
  const T = s.tetangga, t = siapSerah(s, i); if (!t) return null; let piring = null; if (t.resep) { piring = s.masakan.find((p) => p.resep === t.resep); s.masakan.splice(s.masakan.indexOf(piring), 1); } else if (t.barang) s.tas[t.barang] -= t.banyak;
  T.titip.splice(T.titip.indexOf(t), 1); T.hitung[t.ke === undefined ? 'titip' : 'antar']++; s.uang += t.upah; if (t.ke === undefined) s.suka[i] += TITIPAN.hati; else { s.suka[t.ke]++; s.suka[t.siapa]++; } beri('titipSelesai', { ...t, i, ...(piring && { piring }) }); return t;
}
const nilaiBarang = (j) => { const h = TANAMAN[j]?.jual ?? BAHAN[j]?.jual ?? HARGA[j] ?? 1000; return Array.isArray(h) ? h.reduce((a, b) => a + b) / h.length : h; }, ribu = (n) => max(1, round(n / 1000)) * 1000;
/** Yang masuk akal diminta hari ini: tanaman yang masih sempat ditanam, hasil alam dari tempat yang sudah ditemukan, ikan yang pernah didapat, dan masakan yang pernah dibuat. */
export function mungkin(s) {
  const L = [], sisa = Musim.sisa(s), musim = Musim.kini(s), batas = musim === 'hujan' ? min(sisa, TITIPAN.batas) : TITIPAN.batas, b = (barang, banyak) => L.push({ barang, banyak });
  if (s.catatan.kebun > 0) for (const [j, t] of Object.entries(TANAMAN)) if (j !== 'padi' && ((t.musim === musim && t.hari < batas) || (s.tas[j] || 0) >= 2)) b(j, j === 'semangka' || j === 'kol' ? 1 : 2);
  for (const j in HASIL) if (s.jelajah.banyak[j] && BAHAN[j].jual && !(musim === 'salju' && HASIL[j].tanaman) && TITIK.some((t) => t.j === j)) b(j, j === 'madu' ? 1 : 2);
  for (const j in s.ikan) if (HARGA[j] && s.ikan[j].kali > 0) b(j, 1); if (s.ternak.hewan.some((h) => h.j === 'ayam' && Ternak.dewasa(h) && h.k === 'b')) b('telur', 3); if (s.catatan.tebang > 0) b('kayu', 6); if (s.resep.sambal) b('sambal', 1); if (s.bulan.kali > 0) b('tembaga', 2);
  for (const resep in MASAKAN) if (s.resep[resep] && (resep !== 'jagungBakar' || musim === 'kemarau' || s.tas.jagung > 0)) L.push({ resep }); return L;
}
const upahnya = (t) => (t.resep ? ribu(hargaPiring(t.resep === 'ikanBakar' ? { resep: 'ikanBakar', bintang: 2, ikan: 'mujair' } : MASAKAN[t.resep].barang ? contoh(`${t.resep}Ayam`) : { resep: t.resep, bintang: 2 }) * 1.2) : t.ke !== undefined ? TITIPAN.antar : ribu(nilaiBarang(t.barang) * t.banyak * TITIPAN.kali + TITIPAN.tambah));
function buat(s) {
  const T = s.tetangga, kenalan = ORANG.filter((i) => (s.obrolan.hari[i] || s.suka[i]) && !T.titip.some((t) => t.siapa === i)), siapa = kenalan.filter((i) => !ceritaBaru(s, i)); if (!kenalan.length) return null; const i = pilih(T, siapa.length ? siapa : kenalan);
  // Titipan pertama selalu mengantar bungkusan, karena tidak butuh apa-apa dan memperkenalkan ke mana saja tetangganya pergi.
  const L = mungkin(s).filter((t) => (t.barang || t.resep) !== T.lalu), antar = !T.titip.some((t) => t.ke !== undefined) && (!T.hitung.antar || !L.length || undi(T) < 0.35); if (antar) { const ke = pilih(T, ORANG.filter((x) => x !== i && ulangTahun(s.hari) !== x)); return { siapa: i, ke, upah: TITIPAN.antar, hari: s.hari }; } if (!L.length) return null;
  const suka = L.filter((t) => t.barang && selera(i, t.barang) >= 2), t = pilih(T, suka.length && undi(T) < 0.5 ? suka : L); T.lalu = t.barang || t.resep; return { siapa: i, ...t, upah: upahnya(t), hari: s.hari };
}
/** Pagi hari: semuanya di rumah, titipan yang lewat batas dicari sendiri oleh orangnya, dan mungkin ada tawaran baru. */
export function pagi(s, beri) {
  const T = s.tetangga; tempatkan(s); for (const t of T.titip.filter((t) => t.ke === undefined && s.hari > t.hari + TITIPAN.batas)) { T.titip.splice(T.titip.indexOf(t), 1); beri('titipLewat', { ...t }); }
  const lama = T.tawar[0]; if (lama && (s.hari - lama.hari > 3 || T.titip.some((t) => t.siapa === lama.siapa))) { T.tawar = []; T.jeda = s.hari; } if (!T.tawar.length && s.hari >= WARGA.mulai.titip && T.titip.length < TITIPAN.aktif && s.hari - T.jeda > TITIPAN.jeda) T.tawar = [buat(s)].filter(Boolean);
}
/** Sisa hari sampai titipannya dicari sendiri. */
export const sisaTitip = (s, t) => max(0, t.hari + TITIPAN.batas - s.hari);

/* Petunjuk. */
/** Memilih tetangga yang mau dicari. -1 berarti batal. */
export function cariWarga(s, i) { if (!(i >= -1 && i < ORANG.length)) return false; s.tetangga.tuju = i; if (i >= 0) s.jelajah.tuju = ''; return true; }
export const tujuWarga = (s) => (s.tetangga?.tuju >= 0 ? { apa: 'temui', i: s.tetangga.tuju, n: di(s, s.tetangga.tuju) } : null);
/** Titipan yang barangnya sudah lengkap, yang tujuannya paling dekat dulu. */
export function ajakSerah(s) { let b = null, d = 1e9; for (const t of s.tetangga.titip) { const i = penerimanya(t), e = jarak(di(s, i), s.orang.n); if (cukup(s, t) && !s.jemuran[i]?.marah && e < d) { d = e; b = { apa: 'serah', i, antar: t.ke !== undefined, n: di(s, i) }; } } return b; }
/** Ulang tahun yang belum dirayakan, kalau ada yang bisa diberikan. */
export function ajakUltah(s) { const i = belumPesta(s); return i >= 0 && !s.jemuran[i]?.marah && (s.masakan.length || (bisaHadiah(s, i) && isiKado(s).length) || Musim.mauKembang(s, i)) ? { apa: 'ultah', i, n: di(s, i) } : null; }
/** Tawaran titipan ditunjukkan sesudah pekerjaan lain beres, dan menyapa dicontohkan sekali. */
export function ajakan(s) { const T = s.tetangga, [t] = T.tawar; if (t && tawaran(s, t.siapa)) return { apa: 'tawaran', i: t.siapa, n: di(s, t.siapa) }; if (s.hari >= WARGA.mulai.sapa && !T.hitung.sapa) { const i = ORANG.reduce((a, b) => (jarak(di(s, b), s.orang.n) < jarak(di(s, a), s.orang.n) ? b : a)); return { apa: 'sapa', i, n: di(s, i) }; } return null; }

/** Simpanan yang dibaca dari HP dibersihkan. */
export function rapikan(T) {
  const angka = Number.isFinite, orang = (i) => Number.isInteger(i) && i >= 0 && i < ORANG.length, utuh = (t) => t && orang(t.siapa) && angka(t.upah) && t.upah >= 0 && angka(t.hari) && (orang(t.ke) ? t.ke !== t.siapa : t.resep ? Object.hasOwn(MASAKAN, t.resep) : typeof t.barang === 'string' && (KADO.includes(t.barang) || t.barang === 'kayu') && t.banyak > 0);
  T.titip = (Array.isArray(T.titip) ? T.titip : []).filter(utuh).slice(0, TITIPAN.aktif); T.tawar = (Array.isArray(T.tawar) ? T.tawar : []).filter(utuh).slice(0, 1); if (!orang(T.tuju)) T.tuju = -1; T.kenal = T.kenal.map((k) => Object.fromEntries(Object.keys(k).filter((j) => KADO.includes(j)).map((j) => [j, 1]))); if (!(T.acak >= 1)) T.acak = 7;
  T.orang.forEach((o, i) => { if (Math.abs(U.panjang(o.n) - 1) > 1e-6) o.n = [...TETANGGA[i]]; if (Math.abs(U.panjang(o.hadap) - 1) > 1e-6 || Math.abs(U.titik(o.hadap, o.n)) > 1e-6) { const h = rebahkan(o.hadap, o.n); o.hadap = U.panjang(h) > 1e-3 ? satukan(h) : rangka(o.n).bawah; } if (o.ke !== 'rumah' && !SINGGAH[o.ke]) o.ke = 'rumah'; if (typeof o.ucap !== 'string') o.ucap = ''; if (o.ke === 'rumah' && o.tiba && jarak(o.n, TETANGGA[i]) > 1e-4) o.n = [...TETANGGA[i]]; }); return T;
}
/** Dijalankan tes: jadwal yang tidak punya tempat berdiri, dan tempat berdiri yang tertutup bangunan. */
export function periksa() { const salah = []; JADWAL.forEach((H, i) => H.forEach((h, k) => h.forEach((ke) => { if (ke !== 'rumah' && !SINGGAH[ke]?.di[i]) salah.push(`${i} hari ${k + 1}: ${ke}`); }))); for (const [k, v] of Object.entries(SINGGAH)) v.di.forEach((n, i) => { if (n && !(i === UJANG && k === 'ronda') && HALANGAN.some((h) => jarak(h.n, n) < h.r + WARGA.badan)) salah.push(`${k} ${i} tertutup`); }); return salah; }
