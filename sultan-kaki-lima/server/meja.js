// Aturan satu meja online: siapa duduk di mana, siapa yang ditunggu, dan kapan bot menggantikan. Tidak menyentuh jaringan, dan waktunya diberikan dari luar supaya bisa dites.
// Meja (m) berupa objek biasa yang bisa disimpan sebagai JSON. Nomor kursi sama dengan nomor tokoh. Kursi kosong (null) dimainkan bot.
// Alurnya: aksi() mencatat kiriman satu pemain, lalu proses() memajukan permainan dan mengembalikan pesan untuk semua orang di meja.
import { SUIT, lakukan, mulai, pandangan, perlu } from '../src/aturan.js'; import { SIFAT, pikirkan } from '../src/bot.js';

const DETIK = 1000, MENIT = 60 * DETIK;
export const WAKTU = {
  pilih: 20 * DETIK, bebas: 25 * DETIK, suit: 12 * DETIK, razia: 20 * DETIK,  // waktu memilih, dihitung di HP masing-masing sejak pilihannya tampil
  tampil: 45 * DETIK,   // paling lama menunggu satu HP selesai memutar animasi
  sinyal: 4 * DETIK,    // tambahan untuk sinyal lambat
  pergi: 12 * DETIK,    // setelah ini, yang hilang digantikan bot sampai kembali
  tuan: MENIT,          // setelah ini, orang lain boleh memulai
  lepas: 10 * MENIT,    // kursi orang yang hilang sebelum permainan mulai dikosongkan
  bubar: 30 * MENIT,    // meja tanpa siapa pun dihapus
};
const LALAI = 2;        // waktu habis sebanyak ini berturut-turut berarti orangnya tidak di depan layar
const PENGGANTI = { jeli: 0.85, nekat: 0 }, BOT = Object.values(SIFAT);

export const buatMeja = (kode, kini) => ({ kode, kursi: [null, null, null, null], tuan: null, n: 0, s: null, pilihan: [], siap: [], tenggat: [], sepi: kini });
export const orang = (m) => m.kursi.map((k, i) => (k ? i : -1)).filter((i) => i >= 0);
export const kursiDari = (m, token) => m.kursi.findIndex((k) => k && k.token === token);
const hadir = (k) => !!k && k.ada && !k.bengong, bermain = (m) => !!m.s && m.s.tahap !== 'selesai';
const digantikan = (k, kini, W) => !k || k.bengong || (!k.ada && kini - k.sejak >= W.pergi);

export function duduk(m, i, nama, token, kini) {
  if (!Number.isInteger(i) || i < 0 || i > 3) return 'salah'; if (m.kursi[i]) return orang(m).length === 4 ? 'penuh' : 'terisi';
  m.kursi[i] = { token, nama, ada: false, sejak: kini, telat: 0, bengong: false }; m.tuan ??= i; if (m.s && !bermain(m)) m.s = null; return null;
}
// Yang baru kembali mendapat waktu penuh lagi, karena layarnya perlu menyusul dulu.
export function hadirkan(m, i, ada, kini, W = WAKTU) { const k = m.kursi[i]; if (k.ada === ada) return; k.ada = ada; k.sejak = kini; if (ada && bermain(m)) { m.siap[i] = false; m.tenggat[i] = kini + W.tampil; } }
// Pembuat meja yang memulai permainan. Kalau dia lama tidak kembali, orang pertama yang ada boleh menggantikan.
export function tuanKini(m, kini, W = WAKTU) { const k = m.kursi[m.tuan]; if (k && (k.ada || kini - k.sejak < W.tuan)) return m.tuan; return orang(m).find((i) => m.kursi[i].ada) ?? m.tuan; }

const sah = (s, i, p) => (s.tahap === 'suit' ? SUIT.includes(p) : s.tahap === 'razia' ? p === 'kabur' || p === 'nekat' : s.pemain[i].bebas ? Number.isInteger(p?.ke) && p.ke >= 0 && p.ke < 20 : p?.dadu === 0 || p?.dadu === 1);
const lamaPilih = (s, i, W) => (s.tahap === 'pilih' ? (s.pemain[i].bebas ? W.bebas : W.pilih) : W[s.tahap]);
function langkahBaru(m, kini, W) { m.n++; m.pilihan = [null, null, null, null]; m.siap = [false, false, false, false]; m.tenggat = m.kursi.map(() => kini + W.tampil); }

// Mengembalikan null kalau diterima, atau nama masalahnya. Kiriman yang terlambat atau berulang diabaikan saja.
export function aksi(m, i, k, kini, { benih = 1, W = WAKTU } = {}) {
  const aku = m.kursi[i];
  switch (k.apa) {
    case 'jauh': hadirkan(m, i, false, kini, W); return null;
    case 'dekat': hadirkan(m, i, true, kini, W); return null;
    case 'kembali': aku.bengong = false; aku.telat = 0; if (bermain(m)) { m.siap[i] = false; m.tenggat[i] = kini + W.tampil; } return null;
    case 'siap': if (bermain(m) && k.n === m.n && !m.siap[i]) { m.siap[i] = true; m.tenggat[i] = kini + lamaPilih(m.s, i, W) + W.sinyal; } return null;
    case 'pilih': {
      if (!bermain(m) || k.n !== m.n || m.pilihan[i] !== null || !perlu(m.s, i)) return null; if (!sah(m.s, i, k.p)) return 'salah';
      m.pilihan[i] = m.s.tahap === 'pilih' ? (m.s.pemain[i].bebas ? { ke: k.p.ke } : { dadu: k.p.dadu }) : k.p; aku.telat = k.otomatis ? aku.telat + 1 : 0; if (aku.telat >= LALAI) aku.bengong = true; return null;
    }
    case 'mulai': if (m.s) return null; if (tuanKini(m, kini, W) !== i) return 'bukan-tuan'; if (orang(m).length < 2) return 'kurang'; m.s = mulai({ benih }); langkahBaru(m, kini, W); return null;
    case 'ulang': if (m.s && !bermain(m)) m.s = null; return null;
    case 'tokoh': if (m.s || k.tokoh === i) return null; if (!Number.isInteger(k.tokoh) || k.tokoh < 0 || k.tokoh > 3) return 'salah'; if (m.kursi[k.tokoh]) return 'terisi'; m.kursi[k.tokoh] = aku; m.kursi[i] = null; if (m.tuan === i) m.tuan = k.tokoh; return null;
    case 'keluar': m.kursi[i] = null; if (m.tuan === i) m.tuan = orang(m).find((x) => m.kursi[x].ada) ?? orang(m)[0] ?? null; return null;
    default: return 'salah';
  }
}

// Memajukan permainan sejauh mungkin. Pesan 'putus' berarti HP itu tidak menjawab, jadi sambungannya perlu dibuka ulang.
export function proses(m, kini, { acak = Math.random, W = WAKTU } = {}) {
  const pesan = []; if (m.kursi.some((k) => k?.ada)) m.sepi = null; else m.sepi ??= kini;
  if (!m.s) orang(m).forEach((i) => { const k = m.kursi[i]; if (!k.ada && kini - k.sejak >= W.lepas && orang(m).length > 1) aksi(m, i, { apa: 'keluar' }, kini); });
  // Kalau tidak ada yang menonton, permainannya diam di tempat sampai ada yang kembali.
  while (bermain(m) && m.kursi.some(hadir)) {
    const v = pandangan(m.s); let kurang = false;
    for (let i = 0; i < 4; i++) {
      if (!perlu(m.s, i) || m.pilihan[i] !== null) continue; const k = m.kursi[i];
      if (k?.ada && !k.bengong && kini >= m.tenggat[i]) { k.ada = false; k.sejak = kini - W.pergi; pesan.push({ j: 'putus', i }); }
      if (digantikan(k, kini, W)) m.pilihan[i] = pikirkan(v, i, k ? PENGGANTI : BOT[i], acak); else kurang = true;
    }
    if (kurang) break; const ev = lakukan(m.s, m.pilihan.map((p) => p ?? 'nekat')); langkahBaru(m, kini, W); pesan.push({ j: 'langkah', n: m.n, ev, s: structuredClone(pandangan(m.s)) });
  }
  return pesan;
}

export const habis = (m, kini, W = WAKTU) => orang(m).length === 0 || (m.sepi !== null && kini - m.sepi >= W.bubar);
// Keadaan kursi untuk semua orang. Kode rahasia tiap pemain tidak ikut.
export const kabar = (m, kini, W = WAKTU) => ({ j: 'kabar', n: m.n, tuan: tuanKini(m, kini, W), kursi: m.kursi.map((k) => k && { nama: k.nama, ada: k.ada, diganti: digantikan(k, kini, W), bengong: k.bengong }), sudah: m.s ? m.kursi.map((_, i) => !perlu(m.s, i) || m.pilihan[i] !== null) : [] });
// Keadaan lengkap untuk satu pemain, dikirim setiap kali dia tersambung.
export const potret = (m, i, kini, W = WAKTU) => ({ ...kabar(m, kini, W), j: 'meja', kode: m.kode, aku: i, s: m.s && pandangan(m.s), detik: { pilih: W.pilih / DETIK, bebas: W.bebas / DETIK, suit: W.suit / DETIK, razia: W.razia / DETIK } });
