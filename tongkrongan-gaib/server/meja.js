// Satu meja online: siapa duduk di mana, siapa yang ditunggu, dan kapan bot menggantikan. Tidak menyentuh jaringan, dan waktunya diberikan dari luar supaya bisa dites.
// Meja (m) berupa objek biasa yang bisa disimpan sebagai JSON. Nomor kursi sama dengan urutan hantu di src/kursi.js. Kursi kosong (null) dimainkan bot.
// Alurnya: aksi() menerima kiriman satu orang, lalu proses() memajukan permainan. Keduanya menaruh kabar ke daftar pesan; tiap pesan berisi empat bagian, satu untuk tiap kursi.
import { WARNA, bolehKliwon, lakukan, mulai, pandangan } from '../src/aturan.js'; import { pikirkan, reaksiNengok } from '../src/bot.js'; import { MEJA, REAKSI } from '../src/malam.js'; import { JURUS_HANTU, KURSI, keMeja, saring, saringKejadian } from '../src/kursi.js';

const DETIK = 1000, MENIT = 60 * DETIK;
export const WAKTU = {
  giliran: 25 * DETIK,   // waktu memilih, dihitung sejak gilirannya tampil di HP orang itu
  sinyal: 4 * DETIK,     // tambahan untuk sinyal lambat
  tampil: 15 * DETIK,    // paling lama menunggu satu HP selesai memperagakan kejadian
  merem: 22 * DETIK,     // paling lama menunggu hasil jangan nengok
  adu: 450,              // teriakan yang nyaris bersamaan dikumpulkan dulu, lalu dibandingkan menurut jam HP masing-masing
  pikir: [500, 1200], simpan: 420, buru: 2350, jeli: [1300, 2300],   // jeda bot: memilih kartu, membuang kartu yang baru diambil, memberi waktu saat ada yang lupa Kliwon, dan memergoki
  pergi: 12 * DETIK,     // setelah ini, yang hilang digantikan bot sampai kembali
  rebut: MENIT,          // setelah ini, kursinya boleh diduduki orang lain
  tuan: MENIT,           // setelah ini, orang lain yang boleh memulai
  lepas: 10 * MENIT,     // kursi orang yang hilang sebelum permainan mulai dikosongkan
  bubar: 30 * MENIT,     // meja tanpa siapa pun dihapus
};
const LALAI = 2;         // waktu habis sebanyak ini berturut-turut berarti orangnya tidak di depan layar
const PENGGANTI = { pintar: 0.7, malas: 0, ingat: 0.9, jeli: 0 }, jepit = (x, a, b) => Math.min(b, Math.max(a, x)), antara = ([a, b], acak) => a + acak() * (b - a);

export const buatMeja = (kode, kini) => ({ kode, kursi: [null, null, null, null], tuan: null, tempat: MEJA[0].id, menang: [0, 0, 0, 0], ronde: 0, s: null, n: 0, sejak: kini, siap: [0, 0, 0, 0], lega: null, nanti: null, tenggat: null, adu: null, tahan: null, curi: null, merem: null, sepi: kini });
export const orang = (m) => m.kursi.flatMap((k, i) => (k ? [i] : [])), kursiDari = (m, token) => m.kursi.findIndex((k) => k && k.token === token), bermain = (m) => !!m.s && m.s.tahap !== 'selesai';
const hadir = (k) => !!k && k.ada && !k.bengong, digantikan = (k, kini, W) => !k || k.bengong || (!k.ada && kini - k.sejak >= W.pergi), pelaku = (s) => s.dalang ?? s.giliran;
export const bisaDuduk = (k, kini, W = WAKTU) => !k || (!k.ada && kini - k.sejak >= W.rebut);

export function duduk(m, i, nama, token, kini, W = WAKTU) {
  if (!Number.isInteger(i) || i < 0 || i > 3) return 'salah'; if (!bisaDuduk(m.kursi[i], kini, W)) return m.kursi.some((k) => bisaDuduk(k, kini, W)) ? 'terisi' : 'penuh';
  const lama = m.tuan === i && m.kursi[i]; m.kursi[i] = { token, nama, ada: false, sejak: kini, telat: 0, bengong: false }; m.menang[i] = 0; m.siap[i] = 0; if (lama) m.tuan = orang(m).find((x) => m.kursi[x].ada) ?? i; m.tuan ??= i; if (bermain(m) && pelaku(m.s) === i) m.tenggat = null; return null;
}
// Yang baru kembali mendapat waktu penuh lagi, karena layarnya perlu menyusul dulu.
export function hadirkan(m, i, ada, kini) { const k = m.kursi[i]; if (k.ada === ada) return; k.ada = ada; k.sejak = kini; m.siap[i] = 0; if (ada && bermain(m) && pelaku(m.s) === i) m.tenggat = null; }
// Pembuat meja yang memulai permainan. Kalau dia lama tidak kembali, orang pertama yang ada boleh menggantikan.
export function tuanKini(m, kini, W = WAKTU) { const k = m.kursi[m.tuan]; if (k && (k.ada || kini - k.sejak < W.tuan)) return m.tuan; return orang(m).find((i) => m.kursi[i].ada) ?? m.tuan; }

// ---------- Menjalankan aturan, lalu menyiapkan kabarnya ----------
// langkah: [[siapa, aksi], ...]. Semuanya diperagakan sebagai satu rangkaian di HP.
function jalankan(m, langkah, kini, acak, pesan, W) {
  const s = m.s, gelap = s.gelap > 0, ev = []; for (const [siapa, a] of langkah) ev.push(...lakukan(s, siapa, a)); const ada = (n) => ev.find((e) => e.e === n);
  // Lamanya gelap ditentukan di sini, supaya lampu di semua HP padam dan menyala bersamaan.
  const hasil = ada('nengokHasil'), padam = ada('nengok'); if (hasil) { hasil.hasil = langkah[0][1].hasil; m.merem = null; } if (padam) { m.merem = { tunda: Math.round(antara([1500, 3200], acak)), lama: Math.round(antara([2300, 4000], acak)), hasil: [null, null, null, null] }; Object.assign(padam, { tunda: m.merem.tunda, lama: m.merem.lama }); }
  m.n++; m.sejak = kini; m.lega = m.nanti = m.tenggat = null; if (s.rawan === null) m.adu = m.curi = null;
  // Bot yang jeli memergoki yang lupa teriak Kliwon, kalau keduluan orang ya sudah.
  if (ada('rawan') && s.rawan !== null) { const bot = [0, 1, 2, 3].filter((i) => i !== s.rawan && digantikan(m.kursi[i], kini, W)); if (bot.length && acak() < tempatnya(m).sifat.jeli) m.curi = { i: bot[Math.floor(acak() * bot.length)], tunda: antara(W.jeli, acak) }; }
  if (s.tahap === 'selesai') m.menang[s.pemenang]++; pesan.push(m.kursi.map((k, i) => k && { j: 'langkah', n: m.n, ev: saringKejadian(ev, i, gelap), s: saring(s, i) }));
}
const tempatnya = (m) => MEJA.find((x) => x.id === m.tempat);
function mulaiRonde(m, kini, benih, acak, pesan, W) {
  const t = tempatnya(m), s = mulai({ pemain: KURSI.map((id) => ({ id, jurus: JURUS_HANTU[id] })), isi: t.isi, kartuAwal: t.kartuAwal, batas: t.batas, jelangkung: t.jelangkung || null, benih, awal: ((m.tuan ?? 0) + m.ronde) % 4 });
  // Nomor kartu dari buatDek() berurutan menurut jenisnya. Di sini diacak, supaya nomornya tidak membocorkan isi kartu yang sedang samar.
  const semua = [...s.tumpukan, ...s.buang, ...s.pemain.flatMap((p) => p.kartu)], nomor = semua.map((k) => k.id); for (let i = nomor.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [nomor[i], nomor[j]] = [nomor[j], nomor[i]]; } semua.forEach((k, i) => { k.id = nomor[i]; });
  Object.assign(m, { s, n: 1, sejak: kini, siap: [0, 0, 0, 0], lega: null, nanti: null, tenggat: null, adu: null, tahan: null, curi: null, merem: null }); m.ronde++; pesan.push(m.kursi.map((k, i) => k && potret(m, i, kini, W)));
}

// ---------- Kiriman dari HP ----------
const bulat = (x) => (Number.isInteger(x) ? x : undefined);
function rapikanAksi(a, i) {
  if (a?.jenis === 'ambil' || a?.jenis === 'lewat') return { jenis: a.jenis }; const sasaran = keMeja(bulat(a?.sasaran), i);
  return a?.jenis === 'buang' ? { jenis: 'buang', kartu: bulat(a.kartu), warna: WARNA.includes(a.warna) ? a.warna : undefined, sasaran } : a?.jenis === 'jurus' ? { jenis: 'jurus', sasaran } : null;
}
// Mengembalikan null kalau diterima, atau nama masalahnya. Kiriman yang terlambat atau berulang diabaikan saja.
export function aksi(m, i, k, kini, { benih = 1, acak = Math.random, W = WAKTU, pesan = [] } = {}) {
  const aku = m.kursi[i], s = m.s, jalan = bermain(m), sadar = () => { aku.telat = 0; aku.bengong = false; };
  // Teriakan yang diadu: yang lupa menyelamatkan diri, yang lain memergoki.
  const teriak = () => { sadar(); m.adu ??= { tutup: kini + (m.kursi.filter(hadir).length > 1 ? W.adu : 0), calon: [] }; if (!m.adu.calon.some((c) => c.i === i)) m.adu.calon.push({ i, waktu: jepit(Number(k.waktu) || 0, 120, MENIT) }); return null; };
  switch (k.apa) {
    case 'jauh': hadirkan(m, i, false, kini); return null;
    case 'dekat': hadirkan(m, i, true, kini); return null;
    case 'kembali': sadar(); return null;
    case 'siap': if (jalan && k.n === m.n) { m.siap[i] = m.n; if (pelaku(s) === i) m.tenggat ??= kini + W.giliran + W.sinyal; } return null;
    case 'main': {
      if (!jalan || k.ke !== s.giliranKe || (k.tahap && k.tahap !== s.tahap) || pelaku(s) !== i || s.tahap === 'nengok') return null; const a = rapikanAksi(k.aksi, i); if (!a) return 'salah'; sadar(); if (m.adu) { m.tahan = { i, ke: k.ke, a }; return null; }
      try { jalankan(m, [[i, a]], kini, acak, pesan, W); return null; } catch (e) { if (!/^Aksi tidak sah/.test(e.message)) throw e; return 'salah'; }
    }
    case 'habis': if (jalan && k.ke === s.giliranKe && pelaku(s) === i && s.tahap !== 'nengok') m.tenggat = kini; return null;
    case 'kliwon': if (!jalan) return null; if (s.rawan === i) return teriak(); if (bolehKliwon(s, i)) { sadar(); jalankan(m, [[i, { jenis: 'kliwon' }]], kini, acak, pesan, W); } return null;
    case 'pergoki': return jalan && s.rawan !== null && s.rawan !== i && s.rawan === keMeja(bulat(k.sasaran), i) ? teriak() : null;
    case 'merem': if (jalan && s.tahap === 'nengok' && k.ke === s.giliranKe && m.merem && !m.merem.hasil[i]) { sadar(); m.merem.hasil[i] = { waktu: Math.round(jepit(Number(k.waktu) || 2600, 90, 2600)), ngintip: k.ngintip === true }; } return null;
    case 'mulai': if (jalan) return null; if (tuanKini(m, kini, W) !== i) return 'bukan-tuan'; mulaiRonde(m, kini, benih, acak, pesan, W); return null;
    case 'tempat': if (jalan) return null; if (tuanKini(m, kini, W) !== i) return 'bukan-tuan'; if (!MEJA.some((x) => x.id === k.tempat)) return 'salah'; m.tempat = k.tempat; return null;
    case 'hantu': { const ke = k.ke; if (jalan || ke === i) return null; if (!Number.isInteger(ke) || ke < 0 || ke > 3) return 'salah'; if (!bisaDuduk(m.kursi[ke], kini, W)) return 'terisi'; m.kursi[ke] = aku; m.kursi[i] = null; m.menang[ke] = m.menang[i]; m.menang[i] = 0; if (m.tuan === i) m.tuan = ke; return null; }
    case 'keluar': m.kursi[i] = null; m.menang[i] = 0; if (m.tuan === i) m.tuan = orang(m).find((x) => m.kursi[x].ada) ?? orang(m)[0] ?? null; return null;
    default: return 'salah';
  }
}

// ---------- Memajukan permainan ----------
function langkahBot(s, i, sifat, acak) { const v = pandangan(s, i), a = pikirkan(v, sifat, acak); return v.bisaKliwon && a.jenis === 'buang' && acak() < sifat.ingat ? [[i, { jenis: 'kliwon' }], [i, a]] : [[i, a]]; }
// Mengerjakan satu langkah kalau waktunya sudah tiba. Mengembalikan false kalau masih harus menunggu.
function maju(m, kini, acak, pesan, W) {
  const s = m.s, jalan = (langkah) => { jalankan(m, langkah, kini, acak, pesan, W); return true; };
  if (m.adu) { if (kini < m.adu.tutup) return false; const { i } = m.adu.calon.reduce((b, c) => (c.waktu < b.waktu ? c : b)); m.adu = null; return jalan([[i, i === s.rawan ? { jenis: 'kliwon' } : { jenis: 'pergoki', sasaran: s.rawan }]]); }
  if (m.tahan) { const { i, ke, a } = m.tahan; m.tahan = null; if (ke === s.giliranKe && pelaku(s) === i && s.tahap !== 'nengok') try { return jalan([[i, a]]); } catch (e) { if (!/^Aksi tidak sah/.test(e.message)) throw e; } }
  if (s.tahap === 'nengok') {
    // Yang sedang hilang tidak ditunggu, dan matanya ditutup bot.
    if (m.kursi.some((k, i) => hadir(k) && !m.merem.hasil[i]) && kini - m.sejak < W.merem) return false; return jalan([[-1, { jenis: 'nengok', hasil: m.merem.hasil.map((h, i) => h || reaksiNengok(REAKSI[KURSI[i]], acak)) }]]);
  }
  // Bot menunggu semua HP selesai memperagakan kejadian terakhir. HP yang tidak kunjung selesai disambungkan ulang, supaya layarnya menyusul.
  // Waktunya dihitung sejak kejadian itu dikirim, atau sejak orangnya kembali.
  const i = pelaku(s), k = m.kursi[i], sejak = (q) => Math.max(m.sejak, m.kursi[q].sejak); let menunggu = false;
  for (const q of orang(m)) if (q !== i && hadir(m.kursi[q]) && m.siap[q] !== m.n) { if (kini - sejak(q) < W.tampil) { menunggu = true; continue; } m.kursi[q].ada = false; m.kursi[q].sejak = kini - W.pergi; pesan.push([0, 1, 2, 3].map((x) => (x === q ? { j: 'putus' } : null))); }
  if (!m.kursi.some(hadir)) return false; if (!menunggu) m.lega ??= kini;
  if (m.curi && m.lega !== null && kini >= m.lega + m.curi.tunda) { const c = m.curi.i; m.curi = null; if (digantikan(m.kursi[c], kini, W)) return jalan([[c, { jenis: 'pergoki', sasaran: s.rawan }]]); }
  if (!digantikan(k, kini, W)) { if (!k.ada || kini < (m.tenggat ?? sejak(i) + W.tampil + W.giliran)) return false; if (++k.telat >= LALAI) k.bengong = true; return jalan(langkahBot(s, i, PENGGANTI, acak)); }
  if (m.lega === null) return false; m.nanti ??= m.lega + (s.rawan !== null ? W.buru : s.tahap === 'simpan' ? W.simpan : antara(W.pikir, acak)); return kini >= m.nanti && jalan(langkahBot(s, i, k ? PENGGANTI : { ...tempatnya(m).sifat, malas: 0, jurus: 0.5 }, acak));
}
export function proses(m, kini, { acak = Math.random, W = WAKTU, pesan = [] } = {}) {
  if (m.kursi.some((k) => k?.ada)) m.sepi = null; else m.sepi ??= kini;
  if (!bermain(m)) orang(m).forEach((i) => { const k = m.kursi[i]; if (!k.ada && kini - k.sejak >= W.lepas && orang(m).length > 1) aksi(m, i, { apa: 'keluar' }, kini); });
  // Kalau tidak ada yang menonton, permainannya diam di tempat sampai ada yang kembali.
  for (let n = 0; n < 40 && bermain(m) && m.kursi.some(hadir) && maju(m, kini, acak, pesan, W); n++); return pesan;
}

export const habis = (m, kini, W = WAKTU) => orang(m).length === 0 || (m.sepi !== null && kini - m.sepi >= W.bubar);
// Keadaan kursi untuk semua orang. Kode rahasia tiap orang tidak ikut.
export const kabar = (m, kini, W = WAKTU) => ({ j: 'kabar', tuan: tuanKini(m, kini, W), tempat: m.tempat, menang: [...m.menang], main: bermain(m), kursi: m.kursi.map((k) => k && { nama: k.nama, ada: k.ada, diganti: digantikan(k, kini, W), bengong: k.bengong }) });
// Keadaan lengkap untuk satu orang, dikirim setiap kali dia tersambung dan setiap ronde dimulai.
export const potret = (m, i, kini, W = WAKTU) => ({ ...kabar(m, kini, W), j: 'meja', kode: m.kode, aku: i, n: m.n, ronde: m.ronde, s: bermain(m) ? saring(m.s, i) : null, merem: bermain(m) && m.merem ? { tunda: m.merem.tunda, lama: m.merem.lama } : null, detik: Math.round(W.giliran / DETIK) });
