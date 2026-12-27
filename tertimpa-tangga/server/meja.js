// Aturan satu meja online: siapa duduk di mana, siapa yang ditunggu, dan kapan bot menggantikan. Tidak menyentuh jaringan, dan waktunya diberikan dari luar supaya bisa dites.
// Meja (m) berupa objek biasa yang bisa disimpan sebagai JSON. Nomor kursi sama dengan nomor tokoh. Kursi kosong (null) dimainkan bot.
// Alurnya: aksi() mencatat kiriman satu pemain, lalu proses() memajukan permainan dan mengembalikan pesan untuk semua orang di meja.
import { jawabBot } from '../src/bot.js'; import { pandu } from '../src/langkah.js'; import { jarumUntuk } from '../src/lomba.js'; import { TIK, buatWasit } from '../src/tanding.js';

const DETIK = 1000, MENIT = 60 * DETIK;
export const WAKTU = {
  lempar: 15 * DETIK, pilih: 25 * DETIK, tangga: 15 * DETIK, tiang: 15 * DETIK, tanya: 20 * DETIK, lomba: 12 * DETIK, // waktu menjawab, dihitung di HP sejak pilihannya tampil
  tampil: 40 * DETIK, kejadian: 2.5 * DETIK, // paling lama menunggu satu HP memutar animasi, ditambah sekian untuk tiap kejadian
  sinyal: 4 * DETIK,    // tambahan untuk sinyal lambat
  macet: 5 * DETIK,     // HP yang diam selama ini di tengah lomba dianggap menghilang
  pergi: 12 * DETIK,    // setelah ini, yang hilang digantikan bot sampai kembali
  tuan: MENIT,          // setelah ini, orang lain boleh memulai
  lepas: 10 * MENIT,    // kursi orang yang hilang sebelum permainan mulai dikosongkan
  bubar: 30 * MENIT,    // meja tanpa siapa pun dihapus
  cepat: 1,             // hanya untuk tes: lombanya diputar sekian kali lebih cepat
};
const LALAI = 2, DUA = [0, 1]; // LALAI: waktu habis sebanyak ini berturut-turut berarti orangnya tidak di depan layar

export const buatMeja = (kode, kini) => ({ kode, kursi: [null, null, null, null], tuan: null, sepi: kini, main: 0, p: null });
export const orang = (m) => m.kursi.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
export const kursiDari = (m, token) => m.kursi.findIndex((k) => k && k.token === token);
// Bagian yang tidak ikut disimpan: aturan yang sedang berjalan dan wasit lombanya. Keduanya bisa disusun lagi dari catatan jawaban dan ketukan.
const hidup = new WeakMap(); export function jalan(m) { if (!m.p) return null; let h = hidup.get(m.p); if (!h) hidup.set(m.p, (h = { P: pandu(m.p), W: null })); if (m.p.tanding && !h.W) h.W = buatWasit(m.p.tanding); return h; }
export const bermain = (m) => !!m.p && !jalan(m).P.usai;
const hadir = (k) => !!k && k.ada && !k.bengong, digantikan = (k, kini, W) => !k || k.bengong || (!k.ada && kini - k.sejak >= W.pergi);

export function duduk(m, i, nama, token, kini) {
  if (!Number.isInteger(i) || i < 0 || i > 3) return 'salah'; if (m.kursi[i]) return orang(m).length === 4 ? 'penuh' : 'terisi';
  m.kursi[i] = { token, nama, ada: false, sejak: kini, telat: 0, bengong: false }; m.tuan ??= i; if (m.p && !bermain(m)) m.p = null; return null;
}
// Yang baru kembali mendapat waktu penuh lagi, karena layarnya perlu menyusul dulu.
const longgarkan = (m, i, kini, W) => { if (!bermain(m)) return; const { k } = jalan(m).P, t = m.p.tanding; if (k.siapa === i && !t) { m.p.siap = false; m.p.tenggat = Math.max(m.p.tenggat, kini + W.tampil); } if (t && !t.jalan && t.siapa.includes(i)) t.tenggat = Math.max(t.tenggat, kini + W.tampil); };
export function hadirkan(m, i, ada, kini, W = WAKTU) { const k = m.kursi[i]; if (k.ada === ada) return; k.ada = ada; k.sejak = kini; if (ada) { m.sepi = null; longgarkan(m, i, kini, W); } }
// Pembuat meja yang memulai permainan. Kalau dia lama tidak kembali, orang pertama yang ada boleh menggantikan.
export function tuanKini(m, kini, W = WAKTU) { const k = m.kursi[m.tuan]; if (k && (k.ada || kini - k.sejak < W.tuan)) return m.tuan; return orang(m).find((i) => m.kursi[i].ada) ?? m.tuan; }

// Jawaban yang sah untuk permintaan k, atau undefined. Selamat tidaknya di tangga dihitung di sini dari letak jarumnya.
function rapikanJawaban(k, p) {
  if (k.perlu === 'lempar') return true; if (k.perlu === 'tanya') return p === 'tanya' || p === 'soktahu' ? p : undefined; if (k.perlu === 'pilih') return p === 'ulang' ? (k.bolehUlang ? p : undefined) : Number.isInteger(p) && p >= 0 && p < k.pilihan.length ? p : undefined;
  if (k.perlu === 'tangga' || k.perlu === 'tiang') { if (p?.naik === false) return k.bolehBerhenti ? { naik: false } : undefined; const x = p?.x; return p?.naik === true && typeof x === 'number' && Math.abs(x) <= 1 ? { naik: true, x: Math.round(x * 1000) / 1000, selamat: Math.abs(x) <= jarumUntuk(k).lebar } : undefined; }
}
const sebelahMana = (t, i) => t.siapa.indexOf(i), ikutLomba = (t, x) => x >= 0 && !t.bot[x] && !t.mati[x];

// Mengembalikan balasan untuk pengirimnya, atau nama masalahnya. Kiriman yang terlambat atau berulang diabaikan saja. pesan: tempat kabar yang langsung diteruskan ke pemain lain.
export function aksi(m, i, k, kini, { benih = 1, W = WAKTU, pesan = [] } = {}) {
  const aku = m.kursi[i], p = m.p, main = bermain(m) && k.main === m.main, n = main && jalan(m).P.langkah.length, t = main && p.tanding && k.n === n ? p.tanding : null;
  switch (k.apa) {
    case 'jauh': hadirkan(m, i, false, kini, W); return {};
    case 'dekat': hadirkan(m, i, true, kini, W); return {};
    case 'kembali': aku.bengong = false; aku.telat = 0; longgarkan(m, i, kini, W); return {};
    case 'siap': {
      if (!main || k.n !== n) return {}; if (!t) { if (jalan(m).P.k.siapa === i && !p.siap) { p.siap = true; p.tenggat = kini + W[jalan(m).P.k.perlu] + W.sinyal; } return {}; }
      const x = sebelahMana(t, i); if (!t.jalan && ikutLomba(t, x) && !t.siap[x]) { t.siap[x] = true; lalai(aku, k.otomatis); } return {};
    }
    case 'pilih': { if (!main || k.n !== n || t || p.jawab !== null || jalan(m).P.k.siapa !== i) return {}; const j = rapikanJawaban(jalan(m).P.k, k.p); if (j === undefined) return 'salah'; p.jawab = j; lalai(aku, k.otomatis); return {}; }
    case 'ketuk': {
      const x = t && t.jalan ? sebelahMana(t, i) : -1; if (x < 0) return {}; if (!ikutLomba(t, x)) return { ada: t.k[x].length }; const lama = t.s[x], baru = jalan(m).W.catat(x, k, Math.ceil(((kini - t.mulai) / DETIK) * W.cepat * TIK) + TIK); if (!baru) return 'salah'; if (t.s[x] > lama) t.gerak[x] = kini;
      if (baru.length || t.s[x] > lama) pesan.push({ j: 'tanding', main: m.main, n, x, dari: t.k[x].length - baru.length, k: baru, s: t.s[x] }); return { ada: t.k[x].length };
    }
    case 'mulai': { if (m.p) return {}; if (tuanKini(m, kini, W) !== i) return 'bukan-tuan'; const o = orang(m); if (o.length < 2) return 'kurang'; m.main++; m.p = { benih, mulai: o[benih % o.length], jawaban: [], jawab: null, siap: false, tenggat: kini + W.tampil, tanding: null }; return {}; }
    case 'ulang': if (m.p && !bermain(m)) m.p = null; return {};
    case 'tokoh': if (m.p || k.tokoh === i) return {}; if (!Number.isInteger(k.tokoh) || k.tokoh < 0 || k.tokoh > 3) return 'salah'; if (m.kursi[k.tokoh]) return 'terisi'; m.kursi[k.tokoh] = aku; m.kursi[i] = null; if (m.tuan === i) m.tuan = k.tokoh; return {};
    case 'keluar': { const T = p?.tanding, x = T ? sebelahMana(T, i) : -1; if (x >= 0 && T.jalan && ikutLomba(T, x)) hilang(m, x, pesan); m.kursi[i] = null; if (m.tuan === i) m.tuan = orang(m).find((y) => m.kursi[y].ada) ?? orang(m)[0] ?? null; return {}; }
    default: return 'salah';
  }
}
function lalai(aku, otomatis) { aku.telat = otomatis ? aku.telat + 1 : 0; if (aku.telat >= LALAI) aku.bengong = true; }
// Sisi lomba yang HP-nya menghilang: tidak ada ketukan lagi dari sana, jadi lawannya tidak perlu menunggu.
function hilang(m, x, pesan) { const t = m.p.tanding; t.mati[x] = true; pesan.push({ j: 'tanding', main: m.main, n: jalan(m).P.langkah.length, x, dari: t.k[x].length, k: [], s: null }); }
// HP yang tidak menjawab sampai tenggatnya dianggap hilang, dan sambungannya dibuka ulang.
const putuskan = (m, i, kini, W, pesan) => { const q = m.kursi[i]; q.ada = false; q.sejak = kini - W.pergi; pesan.push({ j: 'putus', i }); };

// Mengurus satu lomba. Mengembalikan juaranya, atau undefined kalau masih berjalan.
function wasiti(m, kini, W, pesan, acak) {
  const h = jalan(m), t = m.p.tanding, tamu = t.siapa.map((i) => m.kursi[i]), n = h.P.langkah.length;
  if (!t.jalan) {
    for (const x of DUA) { if (t.bot[x] || t.siap[x]) continue; if (hadir(tamu[x]) && kini >= t.tenggat) putuskan(m, t.siapa[x], kini, W, pesan); if (digantikan(tamu[x], kini, W)) t.bot[x] = true; }
    if (t.bot[0] && t.bot[1]) return jawabBot(h.P.s, h.P.k, acak); if (!DUA.every((x) => t.bot[x] || t.siap[x])) return undefined;
    t.jalan = true; t.mulai = kini; t.gerak = [kini, kini]; h.W = buatWasit(t); pesan.push({ j: 'mulai', main: m.main, n, bot: t.bot });
  }
  let j = h.W.putuskan(); while (j === null) { const x = h.W.ditunggu(); if (x < 0 || kini - t.gerak[x] < W.macet) return undefined; hilang(m, x, pesan); t.gerak[1 - x] = kini; j = h.W.putuskan(); } // lawannya mendapat waktu baru, karena layarnya mungkin sedang menunggu kepastian
  return t.siapa[j];
}
const potretTanding = (m) => { const t = m.p?.tanding; return t && { n: jalan(m).P.langkah.length, siapa: t.siapa, jenis: t.jenis, benih: t.benih, bot: t.bot, siap: t.siap, jalan: t.jalan, k: t.k, s: t.s.map((s, x) => (t.mati[x] ? null : s)), mati: t.mati }; };

// Memajukan permainan sejauh mungkin. Pesan 'putus' berarti HP itu tidak menjawab, jadi sambungannya perlu dibuka ulang.
export function proses(m, kini, { acak = Math.random, W = WAKTU } = {}) {
  const pesan = []; if (m.kursi.some((k) => k?.ada)) m.sepi = null; else m.sepi ??= kini;
  if (!m.p) orang(m).forEach((i) => { const k = m.kursi[i]; if (!k.ada && kini - k.sejak >= W.lepas && orang(m).length > 1) aksi(m, i, { apa: 'keluar' }, kini); });
  if (!bermain(m)) return pesan; const h = jalan(m), dari = h.P.langkah.length; let kejadian = 0, lombaBaru = false;
  // Kalau tidak ada yang menonton, permainannya diam di tempat sampai ada yang kembali.
  while (!h.P.usai && m.kursi.some(hadir)) {
    const { k } = h.P, q = m.kursi[k.siapa], p = m.p; let j, o = false;
    if (k.perlu === 'lomba') {
      const siapa = [k.siapa, k.lawan]; if (!p.tanding) { lombaBaru = true; p.tanding = { siapa, jenis: k.jenis, benih: Math.floor(acak() * 2 ** 31), bot: siapa.map((i) => digantikan(m.kursi[i], kini, W)), siap: [false, false], jalan: false, mulai: 0, gerak: [kini, kini], k: [[], []], s: [0, 0], mati: [false, false], tenggat: kini + W.tampil + W.lomba + W.kejadian * kejadian }; }
      j = wasiti(m, kini, W, pesan, acak); if (j === undefined) break; o = !(p.tanding.bot[0] && p.tanding.bot[1]);
    } else if (p.jawab !== null) { j = p.jawab; o = true; } else { if (hadir(q) && kini >= p.tenggat) putuskan(m, k.siapa, kini, W, pesan); if (!digantikan(q, kini, W)) break; j = jawabBot(h.P.s, k, acak); }
    kejadian += h.P.jawab(j, o); p.jawaban.push(o ? [j, 1] : [j]); p.jawab = null; p.siap = false; p.tanding = null; h.W = null; p.tenggat = kini + W.tampil + W.kejadian * kejadian;
  }
  if (h.P.langkah.length > dari || (lombaBaru && m.p.tanding)) pesan.push({ j: 'langkah', main: m.main, dari, d: h.P.langkah.slice(dari), tanding: potretTanding(m) }); return pesan;
}

export const habis = (m, kini, W = WAKTU) => orang(m).length === 0 || (m.sepi !== null && kini - m.sepi >= W.bubar);
// Keadaan kursi untuk semua orang. Kode rahasia tiap pemain tidak ikut.
export const kabar = (m, kini, W = WAKTU) => { const t = bermain(m) ? m.p.tanding : null; return { j: 'kabar', main: m.main, tuan: tuanKini(m, kini, W), kursi: m.kursi.map((k) => k && { nama: k.nama, ada: k.ada, diganti: digantikan(k, kini, W), bengong: k.bengong }), siap: t && !t.jalan ? DUA.map((x) => t.bot[x] || t.siap[x]) : null }; };
// Keadaan lengkap untuk satu pemain, dikirim setiap kali dia tersambung.
export const potret = (m, i, kini, W = WAKTU, versi = '') => ({ ...kabar(m, kini, W), j: 'meja', kode: m.kode, aku: i, versi, detik: Object.fromEntries(['lempar', 'pilih', 'tangga', 'tiang', 'tanya', 'lomba'].map((x) => [x, W[x] / DETIK])), p: m.p && { awal: jalan(m).P.awal, mulai: m.p.mulai, langkah: jalan(m).P.langkah, tanding: potretTanding(m) } });
