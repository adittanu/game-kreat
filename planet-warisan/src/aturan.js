// Aturan Planet Warisan, terpisah dari tampilan. Permainannya tidak ada akhirnya, dan keadaannya bisa disimpan sebagai JSON. maju() dipanggil 60 kali sedetik.
import * as U from './ruang.js'; import { HARI, JALAN, AWAN, PADI, KOLAM, JEMURAN, ANGIN, TIDUR, MASAK, KASIH } from './angka.js'; import { AIR, DAPUR, GUNUNG, HALAMAN, HALANGAN, JEMURAN3, LETAK_PETAK, MULAI, PINTU, TETANGGA } from './peta.js';
const { jarak, menuju, rebahkan, satukan, panjang, tambah, kali, titik, geser, bawa, rangka, sudut, putar, jepit } = U, { min, max, exp, PI, sin, cos } = Math;
export const LANGKAH = 1 / 60, VERSI = 2;
const acak = (s) => { s.benih = (s.benih * 16807) % 2147483647; return (s.benih - 1) / 2147483646; }, antara = (s, [a, b]) => a + (b - a) * acak(s);
const kabar = (s, jenis, isi = {}) => { s.kabar.push({ jenis, ...isi }); };

export function mulai(benih = 7) {
  // Baris belakang siap dipanen, berikutnya tinggal sehari, lalu yang masih kecil, dan baris depan kosong.
  const umur = [4, 3, 1, -1], n = MULAI.orang;
  return { versi: VERSI, benih: (benih * 7919) % 2147483646 + 1, t: 0, hari: 1, giring: false, hujan: false, kabar: [], tahanTidur: 0, jedaTanam: 0, menanam: false,
    orang: { n, v: [0, 0, 0], hadap: rangka(n).bawah, jalan: 0 }, kam: kali(rangka(n).bawah, -1),
    awan: { n: MULAI.awan, v: [0, 0, 0], isi: 3, minum: false, netes: false, kenyang: false, bentur: 0 },
    petak: LETAK_PETAK.map((_, k) => ({ umur: umur[Math.floor(k / 4)], basah: 0, layu: false })), kolam: KOLAM.jatah,
    jemuran: JEMURAN3.map(() => ({ basah: 0, marah: 0, sandal: 0 })), angin: { t: 0, tunggu: 20, arah: 0 },
    catatan: { petik: 0, tanam: 0, tumbuh: 0, layu: 0, siram: 0, buang: 0, kenaJemuran: 0, tetes: 0, jarak: 0, minum: 0 },
    /* Bagian yang dipakai bersama semua kegiatan. tas: bahan menurut namanya. masakan: piring yang sedang dibawa. resep: catatan tiap masakan. suka dan makan: hati tiap tetangga, dan hari terakhir dia dikasih. */
    tas: { padi: 0 }, masakan: [], resep: {}, suka: TETANGGA.map(() => 0), makan: TETANGGA.map(() => 0) };
}
/** Simpanan lama diberi bagian yang belum ada waktu itu, jadi menambah fitur tidak pernah menghapus planet pemain. Simpanan yang rusak ditolak. */
export function lengkapi(s) {
  if (!s || s.versi !== VERSI || !Array.isArray(s.petak) || !s.orang?.n) return null; const isi = (lama, dasar) => { for (const k in dasar) { if (lama[k] === undefined || lama[k] === null) lama[k] = dasar[k]; else if (Array.isArray(dasar[k])) for (let i = lama[k].length; i < dasar[k].length && k !== 'masakan'; i++) lama[k].push(dasar[k][i]); else if (typeof dasar[k] === 'object') isi(lama[k], dasar[k]); } return lama; };
  return isi(s, mulai(s.benih % 9999 || 1));
}
/** Ambil atau tambah isi tas. Mengembalikan false kalau bahannya kurang, dan tasnya tidak berubah. */
export function ambil(s, bahan) { for (const k in bahan) if ((s.tas[k] || 0) < bahan[k]) return false; for (const k in bahan) s.tas[k] -= bahan[k]; return true; }
export const tambahTas = (s, bahan) => { for (const k in bahan) s.tas[k] = (s.tas[k] || 0) + bahan[k]; };
/** Arah matahari. Terbit di kiri sawah waktu harinya mulai, tepat di atasnya di seperempat hari, lalu berputar ke sisi seberang. */
const ATAS = satukan([0, 0.9, 0.44]);
export const matahari = (t) => { const a = ((t % HARI) / HARI) * PI * 2; return tambah([-cos(a), 0, 0], ATAS, sin(a)); };
/** Terang di satu tempat: 1 tepat di bawah matahari, 0 di garis senja, negatif di sisi malam. */
export const terang = (s, n) => titik(matahari(s.t), n);
/** Pagi, Siang, Sore, atau Malam di satu tempat. */
export function waktu(s, n) { const k = terang(s, n), naik = titik(matahari(s.t + 1), n) > k; return k < -0.08 ? 'Malam' : k > 0.55 ? 'Siang' : naik ? 'Pagi' : 'Sore'; }
export const siapPanen = (p) => p.umur >= PADI.matang;
const terdekat = (daftar, n, boleh) => { let i = -1, d = 1e9; daftar.forEach((q, k) => { if (!boleh(k)) return; const e = jarak(q, n); if (e < d) { d = e; i = k; } }); return [i, d]; };
export const petakKosong = (s) => { const [i, d] = terdekat(LETAK_PETAK, s.orang.n, (k) => s.petak[k].umur < 0); return d < PADI.tanam ? i : -1; };
/** Tetangga yang cukup dekat untuk dikasih masakan, atau -1. */
export const penerima = (s) => { const [i, d] = terdekat(TETANGGA, s.orang.n, () => true); return d < (i === TETANGGA.length - 1 ? KASIH.ronda : KASIH.raih) ? i : -1; };
export const jarakAwan = (s) => jarak(s.orang.n, s.awan.n);
export const dekatPintu = (s, r = TIDUR.raih) => s.t % HARI > TIDUR.mulai && jarak(s.orang.n, PINTU) < r;
/** Isi tombol besar saat ini. Tampilan dan aturan memakai fungsi yang sama, jadi tulisannya tidak pernah bohong. */
export function aksi(s) {
  if (s.giring) return s.awan.isi > 0.01 ? 'hujan' : 'kosong';
  if (petakKosong(s) >= 0) return 'tanam'; if (s.masakan.length && penerima(s) >= 0) return 'kasih'; if (jarak(s.orang.n, DAPUR) < MASAK.raih) return 'masak'; if (dekatPintu(s, TIDUR.depan)) return 'tidur'; if (jarakAwan(s) < AWAN.raih) return 'giring'; if (dekatPintu(s)) return 'tidur'; return null;
}
/** Air yang sedang ada di bawah awan: kolam, danau, atau tidak ada. */
export const airDiBawah = (s) => (jarak(s.awan.n, AIR.danau.n) < KOLAM.danau ? 'danau' : jarak(s.awan.n, AIR.kolam.n) < KOLAM.raih && s.kolam > 0.01 ? 'kolam' : null);

/* Satu langkah. m: { x, y } tuas (y ke atas layar), tekan dan tahan tombol besar, tali: tombol tali ditekan. */
export function maju(s, m, dt = LANGKAH) {
  s.t += dt; const o = s.orang, a = s.awan, lama = o.n, tekan = !!m.tekan, A = aksi(s);

  /* Orang */
  const kuat = min(1, Math.hypot(m.x || 0, m.y || 0)), kanan = U.silang(s.kam, o.n), berat = s.giring && jarak(o.n, a.n) > AWAN.tali * 0.9 ? 1 - AWAN.seret * (a.isi / AWAN.muat) : 1, laju = JALAN.laju * berat;
  const mau = kuat > 0.08 ? kali(satukan(tambah(kali(kanan, m.x), s.kam, m.y)), laju * min(1, kuat * 1.15)) : [0, 0, 0]; o.v = tambah(mau, tambah(o.v, mau, -1), exp(-JALAN.gesit * dt)); if (panjang(o.v) < 0.01) o.v = [0, 0, 0];
  let n = geser(o.n, o.v, dt); for (let ulang = 0; ulang < 2; ulang++) for (const h of HALANGAN) { const d = jarak(n, h.n), r = h.r + JALAN.badan; if (d < r && d > 1e-6) n = geser(h.n, kali(menuju(h.n, n), r), 1); }
  const l = panjang(o.v); if (l > 0.25) { const mauHadap = kali(o.v, 1 / l), k = sudut(o.hadap, mauHadap, o.n); o.hadap = putar(o.hadap, o.n, k * (1 - exp(-13 * dt))); }
  for (const k of ['v', 'hadap']) o[k] = rebahkan(bawa(o[k], lama, n), n); o.hadap = satukan(o.hadap); o.n = n; const pindah = jarak(lama, n); o.jalan = pindah / dt; s.catatan.jarak += pindah;
  // Arah kamera ikut lengkung planet, lalu pelan-pelan kembali ke arah baku supaya rumah-rumah tetap menghadap layar. Di dekat kutub bawah arah bakunya berputar cepat, jadi tarikannya dilemahkan.
  s.kam = satukan(rebahkan(bawa(s.kam, lama, n), n)); const baku = kali(rangka(n).bawah, -1), k = sudut(s.kam, baku, n), yakin = jepit((n[1] + 0.94) * 4, 0, 1); s.kam = putar(s.kam, n, jepit(k * 2.2 * dt, -0.9 * dt, 0.9 * dt) * yakin);

  /* Tali */
  if (m.tali) { if (s.giring) { s.giring = false; kabar(s, 'lepas'); } else if (jarakAwan(s) < AWAN.raih) ikat(s); } else if (tekan && A === 'giring') ikat(s);

  /* Angin: sesekali bertiup beberapa detik, mulai hari kedua. */
  const g = s.angin; if (g.t > 0) g.t = max(0, g.t - dt); else if (s.hari >= ANGIN.mulai && (g.tunggu -= dt) <= 0) { g.t = ANGIN.lama; g.tunggu = antara(s, ANGIN.jeda); g.arah = acak(s) * PI * 2; kabar(s, 'angin'); }

  /* Awan */
  const massa = 1 + AWAN.berat * (a.isi / AWAN.muat), d = jarak(a.n, o.n), ke = d > 1e-4 ? menuju(a.n, o.n) : [0, 0, 0]; let F = [0, 0, 0];
  if (s.giring) { const lebih = d - AWAN.tali; if (lebih > 0) { F = tambah(F, ke, AWAN.kaku * lebih); if (lebih > AWAN.melar) F = tambah(F, ke, 45 * (lebih - AWAN.melar)); } else if (o.jalan < 0.3 && d > 0.25) F = tambah(F, ke, AWAN.lembut); }
  else { const r = rangka(a.n), h = s.t * 0.09; F = tambah(F, tambah(kali(r.kanan, cos(h)), r.bawah, sin(h * 1.7)), AWAN.hanyut * AWAN.redam); }
  if (!s.hujan && a.isi < AWAN.muat - 0.05) for (const [nama, w] of [['danau', AIR.danau], ['kolam', AIR.kolam]]) { const e = jarak(a.n, w.n), dalam = KOLAM[nama === 'danau' ? 'danau' : 'raih']; if (e < dalam + AWAN.cium && e > 0.1 && (nama === 'danau' || s.kolam > 0.3)) F = tambah(F, menuju(a.n, w.n), AWAN.haus * (1 - 0.6 * (a.isi / AWAN.muat)) * min(1, e)); }
  if (g.t > 0) { const r = rangka(a.n); F = tambah(F, tambah(kali(r.kanan, cos(g.arah)), r.bawah, sin(g.arah)), ANGIN.kuat * sin((g.t / ANGIN.lama) * PI) * (s.giring ? 1 : 0.5)); }
  a.v = kali(tambah(a.v, F, dt / massa), exp((-AWAN.redam * (s.hujan ? AWAN.rem : 1) * dt) / Math.sqrt(massa))); const an = a.n; a.n = geser(a.n, a.v, dt); a.v = rebahkan(bawa(a.v, an, a.n), a.n);
  a.bentur = max(0, a.bentur - dt); const dg = jarak(a.n, GUNUNG.n), rg = GUNUNG.r + AWAN.badan; if (dg < rg) { const luar = menuju(GUNUNG.n, a.n); a.n = geser(GUNUNG.n, kali(luar, rg), 1); const keluar = kali(menuju(a.n, GUNUNG.n), -1), masuk = titik(a.v, keluar); if (masuk < 0) a.v = tambah(a.v, keluar, -1.45 * masuk); if (masuk < -0.9 && !a.bentur) { a.bentur = 1.2; kabar(s, 'bentur', { kuat: -masuk }); } }

  /* Minum, hujan, dan tetesan */
  const air = airDiBawah(s), mauHujan = s.giring && m.tahan && a.isi > 0; const minum = !mauHujan && air && a.isi < AWAN.muat;
  if (minum) { const b = min(AWAN.minum * dt, AWAN.muat - a.isi, air === 'kolam' ? s.kolam : 9); a.isi += b; s.catatan.minum += b; if (air === 'kolam') { s.kolam = max(0, s.kolam - b); if (s.kolam < 0.05) { s.kolam = 0; kabar(s, 'kolamSurut'); } } if (AWAN.muat - a.isi < 0.05) { a.isi = AWAN.muat; if (!a.kenyang) kabar(s, 'penuh'); a.kenyang = true; } } if (a.isi < AWAN.muat * 0.8) a.kenyang = false;
  if (minum && !a.minum) kabar(s, 'minum', { air }); a.minum = !!minum;
  if (mauHujan && !s.hujan) kabar(s, 'hujan'); s.hujan = !!mauHujan;
  if (s.hujan) { const b = min(a.isi, AWAN.curah * dt); a.isi -= b; basahi(s, AWAN.jejak, (b / AWAN.curah) * PADI.siram, b); if (a.isi < 0.01) { a.isi = 0; s.hujan = false; kabar(s, 'habis'); } }
  const v = panjang(a.v); a.netes = s.giring && !s.hujan && !minum && a.isi > AWAN.bocor && v > 0.45;
  if (a.netes) { const b = min(a.isi - AWAN.bocor, AWAN.tetes * dt); a.isi -= b; s.catatan.tetes += b; basahi(s, AWAN.jejakTetes, (b / AWAN.curah) * PADI.siram, b * 2.2); }

  /* Jemuran: kalau basah, pemiliknya melempar sandal ke awan. */
  s.jemuran.forEach((j, i) => { j.marah = max(0, j.marah - dt); if (j.basah > 0 && !j.marah) j.basah = max(0, j.basah - dt / JEMURAN.kering); if (j.sandal > 0) { j.sandal -= dt; if (j.sandal <= 0) { j.sandal = 0; const b = min(a.isi, JEMURAN.buang); a.isi -= b; s.catatan.buang += b; a.v = tambah(a.v, menuju(JEMURAN3[i].orang, a.n), 1.8); a.v = rebahkan(a.v, a.n); kabar(s, 'kenaSandal', { i, buang: b }); } } });

  /* Memetik cukup dengan melewatinya. Menanam dengan menahan tombol sambil jalan. */
  const [i, dp] = terdekat(LETAK_PETAK, o.n, (k) => siapPanen(s.petak[k])); if (dp < PADI.petik) { s.petak[i] = { umur: -1, basah: s.petak[i].basah, layu: false }; s.tas.padi++; s.catatan.petik++; kabar(s, 'petik', { i }); }
  s.jedaTanam = max(0, s.jedaTanam - dt); if (m.tahan && !s.giring && !s.jedaTanam) { const k = petakKosong(s); if (k >= 0) { s.petak[k].umur = 0; s.jedaTanam = PADI.jedaTanam; s.menanam = true; s.catatan.tanam++; kabar(s, 'tanam', { i: k }); } } if (!m.tahan) s.menanam = false;

  /* Dapur hanya membuka kegiatannya. Memasaknya terjadi di masak/aturan.js, dan hasilnya kembali lewat terimaMasakan(). */
  if (tekan && A === 'masak') { if ((s.tas.padi || 0) < MASAK.padi) kabar(s, 'kurangPadi', { kurang: MASAK.padi - (s.tas.padi || 0) }); else if (s.masakan.length >= MASAK.bawa) kabar(s, 'tanganPenuh'); else kabar(s, 'bukaMasak', { resep: 'nasgor' }); }
  if (tekan && A === 'kasih') { const i = penerima(s), p = s.masakan.shift(), j = s.jemuran[i], reda = !!j?.marah; s.suka[i] += p.bintang; s.makan[i] = s.hari; if (j) { j.marah = 0; j.basah = 0; } kabar(s, 'dikasih', { i, ...p, reda }); }

  /* Tidur sampai pagi, lalu pergantian hari */
  if (A === 'tidur' && m.tahan && !s.menanam) { s.tahanTidur += dt; if (s.tahanTidur >= TIDUR.tahan) { s.tahanTidur = 0; s.t = s.hari * HARI; kabar(s, 'tidur'); } } else s.tahanTidur = 0;
  if (s.t >= s.hari * HARI - 1e-9) gantiHari(s);
}
function ikat(s) { s.giring = true; kabar(s, 'ikat'); }
function basahi(s, r, banyak, deras) {
  const n = s.awan.n; LETAK_PETAK.forEach((q, i) => { const p = s.petak[i], d = jarak(q, n); if (d > r + 0.3 || p.basah >= 1) return; const k = jepit((r + 0.3 - d) / 0.45, 0, 1), b = min(1 - p.basah, banyak * k); p.basah += b; if (p.basah > 0.999) { p.basah = 1; s.catatan.siram++; const segar = p.umur >= 0 && !siapPanen(p); if (segar) p.layu = false; kabar(s, 'subur', { i, segar }); } });
  JEMURAN3.forEach((q, i) => { const j = s.jemuran[i]; if (j.marah || jarak(q.n, n) > r * 0.6 + JEMURAN.raih * 0.75) return; j.basah = min(1, j.basah + deras * 0.9); if (j.basah >= JEMURAN.sabar) { j.basah = 1; j.marah = JEMURAN.marah; j.sandal = JEMURAN.terbang; s.catatan.kenaJemuran++; kabar(s, 'jemuranBasah', { i }); } });
}
/** Padi yang cukup air bertambah umur sehari. Yang kurang air layu dan menunggu, tidak pernah mati. */
function gantiHari(s) {
  let tumbuh = 0, layu = 0, matang = 0; s.petak.forEach((p) => { if (p.umur >= 0 && !siapPanen(p)) { if (p.basah >= 1) { p.umur++; p.layu = false; tumbuh++; if (siapPanen(p)) matang++; } else { p.layu = true; layu++; } } p.basah = 0; });
  s.catatan.tumbuh += tumbuh; s.catatan.layu += layu; s.kolam = KOLAM.jatah; s.hari++; kabar(s, 'pagi', { hari: s.hari, tumbuh, layu, matang });
}
/** Hasil memasak masuk ke planet. bintang 0 berarti hangus dan dimakan ayam. */
export function terimaMasakan(s, { resep, bintang }) {
  if (!ambil(s, { padi: MASAK.padi })) return false; const r = (s.resep[resep] ||= { kali: 0, terbaik: 0, hari: 0 }); r.kali++; r.terbaik = max(r.terbaik, bintang); r.hari = s.hari; if (bintang > 0) s.masakan.push({ resep, bintang }); kabar(s, 'masakanJadi', { resep, bintang }); return true;
}
/** Yang paling perlu dikerjakan sekarang. Dipakai untuk petunjuk dan tanda arah. */
export function saran(s) {
  const o = s.orang.n, perlu = s.petak.filter((p) => p.umur >= 0 && !siapPanen(p) && p.basah < 1).length, cari = (boleh) => { const [i] = terdekat(LETAK_PETAK, o, boleh); return i; };
  if (s.giring) {
    if (perlu && s.awan.isi >= (s.awan.minum ? AWAN.muat * 0.75 : 0.6)) { let i = -1, b = 9e9; LETAK_PETAK.forEach((q, k) => { const p = s.petak[k]; if (p.umur < 0 || siapPanen(p) || p.basah >= 1) return; const d = jarak(q, s.awan.n); if (d < b) { b = d; i = k; } }); return { apa: 'siram', n: LETAK_PETAK[i], sisa: perlu }; }
    if (perlu) return s.kolam > 1 ? { apa: 'isi', air: 'kolam', n: AIR.kolam.n } : { apa: 'isi', air: 'danau', n: AIR.danau.n }; return { apa: 'lepas', n: null };
  }
  const p = cari((k) => siapPanen(s.petak[k])); if (p >= 0) return { apa: 'petik', n: LETAK_PETAK[p] }; const cukup = s.tas.padi >= MASAK.padi && s.masakan.length < MASAK.bawa, masak = { apa: 'masak', n: DAPUR };
  // Masakan pertama didahulukan, supaya dapurnya cepat ditemukan. Sesudah itu, memasak dan membagi masakan menunggu sawahnya beres.
  if (s.masakan.length && !s.suka.some(Boolean)) return kasih(s); if (cukup && !s.resep.nasgor) return masak; const k = cari((q) => s.petak[q].umur < 0); if (k >= 0) return { apa: 'tanam', n: LETAK_PETAK[k] };
  if (perlu) return { apa: 'awan', n: s.awan.n, sisa: perlu }; if (s.masakan.length) return kasih(s); if (cukup && s.resep.nasgor.hari !== s.hari) return masak; return { apa: 'tidur', n: PINTU };
}
// Didahulukan yang paling lama tidak dikasih, lalu yang paling dekat, supaya semua kebagian.
const kasih = (s) => { const lama = (k) => s.makan[k] || 0, awal = min(...TETANGGA.map((_, k) => lama(k))), i = terdekat(TETANGGA, s.orang.n, (k) => lama(k) === awal)[0]; return { apa: 'kasih', n: TETANGGA[i] }; };
export { HALAMAN };
