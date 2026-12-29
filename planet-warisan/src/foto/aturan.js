// Aturan foto: isi yang terlihat di dalam bingkai, titipan Kakek, dan kartu pos balasannya. Tanpa gambar, supaya bisa dites tanpa browser.
// Kakek menitip satu foto sekali waktu. Foto yang cocok dikirim ke Kakek, lalu paginya datang kartu pos berisi hadiah dan titipan berikutnya. Setelah dua belas titipan, sisanya diacak dan tidak ada habisnya.
import * as U from '../ruang.js'; import { FOTO } from '../angka.js'; import { AIR, GUNUNG, HALAMAN as H, KERBAU } from '../peta.js';

/** Ukuran foto: [lebar, tinggi] dalam piksel. */
export const UKURAN = { cerita: [1080, 1920], pos: [1080, 1350], kotak: [1080, 1080], lebar: [1600, 900] };
export const GAYA = ['santai', 'lambai', 'dua', 'lompat', 'pinggang', 'tunjuk', 'joget', 'silat', 'super', 'hormat', 'duduk', 'rebahan', 'jauh', 'masakan', 'ikan'], MUKA = ['ceria', 'senyum', 'ketawa', 'kedip', 'tenang', 'kaget', 'melet', 'manyun', 'galak'], CAHAYA = ['kini', 'pagi', 'siang', 'senja', 'malam'], TEMAN = [0, 1, 2, 3, 'oyen'];
/** Yang bisa ikut terfoto. y: tinggi tengahnya, r: separuh lebarnya. alam: tempat di alam liar, yang baru dititip Kakek kalau pemainnya sudah pernah ke sana. */
export const TEMPAT = { rumah: { n: H.rumah, y: 0.9, r: 1.2 }, sawah: { n: H.sawah, y: 0.2, r: 1.9 }, kerbau: { n: U.letak(H.sawah, ...KERBAU), y: 0.45, r: 0.6 }, warung: { n: H.warung, y: 0.8, r: 0.9 }, ronda: { n: H.ronda, y: 0.9, r: 0.9 }, danau: { n: AIR.danau.n, y: 0, r: 2 }, gunung: { n: GUNUNG.n, y: 1.7, r: 1.7 },
  curug: { n: H.curug, y: 1.3, r: 1.7, alam: true }, candi: { n: U.letak(H.candi, 0, -0.7), y: 1.2, r: 1.3, alam: true }, beringin: { n: H.beringin, y: 1.7, r: 1.5, alam: true }, laguna: { n: U.letak(H.laguna, 2.4, -3.9), y: 1.4, r: 0.7, alam: true } };

/* Bingkai dan stiker. dari: titipan yang membukanya, dan yang tanpa dari sudah ada sejak awal. */
export const BINGKAI = { polaroid: {}, polos: {}, truk: {}, kalender: {}, karpos: { dari: 'bebas' }, warga: { dari: 'tuti' }, batik: { dari: 'sawah' }, koran: { dari: 'warung' }, perangko: { dari: 'danau' }, film: { dari: 'ikan' }, emas: { dari: 'semua' } };
export const STIKER = { hati: {}, bintang: {}, awan: {}, oyen: {}, sandal: {}, padi: {}, nasgor: {}, gurame: {}, caping: {}, mantap: {}, gas: {}, kerbau: { dari: 'kerbau' }, bulan: { dari: 'ronda' }, planetKopi: { dari: 'oyen' }, planetRempah: { dari: 'masakan' }, planetGaram: { dari: 'gunung' } };

const bareng = (...i) => (f) => f.orang && i.every((x) => f.teman.includes(x)), di = (n) => (f) => f.tempat.includes(n), hati = (i) => (s) => bolehAjak(s, i);
/** Titipan Kakek sesuai urutannya. cocok(f): foto itu memenuhi. bisa(s): pemain sudah bisa mengerjakannya, dan yang belum bisa dilewati dulu. */
export const TITIPAN = [
  { id: 'bebas', cocok: (f) => f.jauh || f.orang }, { id: 'tuti', cocok: bareng(0), bisa: hati(0) }, { id: 'kerbau', cocok: di('kerbau') }, { id: 'sawah', cocok: (f) => f.padi >= FOTO.padi }, { id: 'warung', cocok: di('warung') }, { id: 'ronda', cocok: (f) => di('ronda')(f) && f.cahaya === 'malam' }, { id: 'danau', cocok: (f) => f.orang && di('danau')(f) },
  { id: 'oyen', cocok: bareng('oyen'), bisa: (s) => bolehAjak(s, 'oyen') }, { id: 'ikan', cocok: (f) => f.orang && f.gaya === 'ikan', bisa: (s) => bisaGaya(s, 'ikan') }, { id: 'masakan', cocok: (f) => f.orang && f.gaya === 'masakan', bisa: (s) => bisaGaya(s, 'masakan') }, { id: 'gunung', cocok: (f) => di('gunung')(f) && f.cahaya === 'senja' }, { id: 'semua', cocok: bareng(0, 1, 2, 3), bisa: (s) => [0, 1, 2, 3].every((i) => bolehAjak(s, i)) },
];
const cari = Object.fromEntries(TITIPAN.map((t) => [t.id, t])), GAYA_ACAK = GAYA.slice(1, 12), TEMPAT_ACAK = Object.keys(TEMPAT);
/** Banyaknya tempat asal kartu pos. Gambarnya di kartu.js. */
export const ASAL = ['kopi', 'garam', 'rempah', 'bulan', 'terminal', 'nyasar'];

/** kini: titipan yang sedang ditunggu. kirim: hari fotonya dikirim, 0 kalau belum. sudah: titipan yang beres. surat: kartu pos yang pernah datang, yang belum dibaca bertanda baru. n: banyaknya jepretan. */
export const awal = () => ({ n: 0, kini: 'bebas', acak: { tempat: '', gaya: '', cahaya: '' }, kirim: 0, sudah: [], surat: [] });
/** Simpanan yang isinya tidak dikenal dirapikan, supaya titipannya tidak macet. */
export function rapikan(f) { const teks = (v) => typeof v === 'string', sah = (id) => id === 'acak' || !!cari[id], acakSah = (a) => a && TEMPAT[a.tempat] && GAYA_ACAK.includes(a.gaya); f.n = max(0, f.n); f.sudah = [...new Set(f.sudah.filter((id) => cari[id]))]; f.surat = f.surat.filter((q) => q && Number.isFinite(q.ke) && Number.isFinite(q.hari) && sah(q.id) && sah(q.minta) && ASAL.includes(q.asal) && q.acak && teks(q.acak.gaya) && (q.minta !== 'acak' || acakSah(q.acak))); if (!sah(f.kini) || (f.kini === 'acak' && !acakSah(f.acak)) || f.sudah.includes(f.kini)) { const t = TITIPAN.find((q) => !f.sudah.includes(q.id)); f.kini = t ? t.id : 'acak'; f.acak = t ? { tempat: '', gaya: '', cahaya: '' } : { tempat: 'sawah', gaya: 'lompat', cahaya: '' }; f.kirim = 0; } }
/** Tetangga mau diajak berfoto kalau sudah kenal sedikit, dan Oyen kalau sudah tinggal di rumah. */
export const bolehAjak = (s, i) => (i === 'oyen' ? !!s.rumah.kucing : (s.suka[i] || 0) >= FOTO.hati);
/** Pose pamer butuh barangnya: pernah masak, atau pernah dapat ikan. */
export const bisaGaya = (s, g) => (g === 'masakan' ? s.masakan.length > 0 || Object.keys(s.resep).length > 0 : g === 'ikan' ? !!ikanTerbaik(s) : true);
/** Ikan terpanjang yang pernah didapat: { jenis, cm }, atau null. */
export const ikanTerbaik = (s) => Object.entries(s.ikan).filter(([j]) => j !== 'sandal').map(([jenis, r]) => ({ jenis, cm: r.cm })).sort((a, b) => b.cm - a.cm)[0] || null;
/** Masakan yang dipamerkan: yang sedang dibawa, atau yang terakhir dimasak. */
export const piringnya = (s) => s.masakan[0]?.resep || Object.entries(s.resep).sort((a, b) => b[1].hari - a[1].hari)[0]?.[0] || 'nasgor';
export const terbuka = (s, daftar, j) => !daftar[j].dari || s.foto.sudah.includes(daftar[j].dari);

/* Isi foto. kamera: { p: letaknya, lihat(v): { x, y, d } } dengan x dan y 0 sampai 1 di dalam bingkai, dan besar(d): tinggi satu satuan di jarak itu dibanding tinggi bingkai. */
/** Garis dari kamera ke satu titik tidak boleh menembus planetnya. */
export function terhalang(p, q) { const d = U.tambah(q, p, -1), l = U.titik(d, d), k = -U.titik(p, d) / l; if (k <= 0 || k >= 1) return false; const x = U.tambah(p, d, k); return U.titik(x, x) < (U.R - 0.06) ** 2; }
export function kelihatan({ n, y, r }, kamera, kecil = FOTO.kecil) { const q = U.kali(n, U.R + max(0.1, y)), v = kamera.lihat(q); return v.d > 0 && v.x > 0.06 && v.x < 0.94 && v.y > 0.04 && v.y < 0.96 && r * kamera.besar(v.d) >= kecil && !terhalang(kamera.p, q); }
const { max, floor } = Math;
/** Semua tempat yang kelihatan, dan banyaknya rumpun padi yang sudah tumbuh. */
export function isi(s, kamera) { return { tempat: TEMPAT_ACAK.filter((j) => kelihatan(TEMPAT[j], kamera)), padi: s.petak.filter((p) => p.j === 'padi' && p.umur >= 1 && kelihatan({ n: p.n, y: 0.3, r: 0.4 }, kamera, FOTO.kecil * 0.4)).length }; }

/* Titipan */
export const cocok = (s, f) => { const t = s.foto; if (t.kirim) return false; if (t.kini !== 'acak') return !!cari[t.kini]?.cocok(f); const a = t.acak; return f.orang && f.tempat.includes(a.tempat) && f.gaya === a.gaya && (!a.cahaya || f.cahaya === a.cahaya); };
/** Mengirim foto ke Kakek. Balasannya datang paginya. */
export function kirim(s, f) { if (!cocok(s, f)) return false; s.foto.kirim = s.hari; s.kabar.push({ jenis: 'kirimFoto' }); return true; }
const undi = (s, k) => { const x = Math.sin((s.benih || 1) * 12.9 + s.foto.surat.length * 78.2 + s.hari * 3.7 + k * 37.7) * 43758.5; return x - floor(x); }, pilih = (s, daftar, k) => daftar[floor(undi(s, k) * daftar.length)];
/** Titipan berikutnya. Yang belum bisa dikerjakan dilewati, dan dicoba lagi sesudah yang ini beres. */
function berikut(s) { const f = s.foto, t = TITIPAN.find((q) => !f.sudah.includes(q.id) && (!q.bisa || q.bisa(s))); if (t) return { id: t.id, acak: { tempat: '', gaya: '', cahaya: '' } }; const T = TEMPAT_ACAK.filter((j) => !TEMPAT[j].alam || s.jelajah.ketemu[j]); let gaya = pilih(s, GAYA_ACAK, 1), tempat = pilih(s, T, 2); if (tempat === f.acak.tempat) tempat = T[(T.indexOf(tempat) + 1) % T.length]; if (gaya === f.acak.gaya) gaya = GAYA_ACAK[(GAYA_ACAK.indexOf(gaya) + 1) % GAYA_ACAK.length]; return { id: 'acak', acak: { tempat, gaya, cahaya: undi(s, 3) < 0.5 ? pilih(s, CAHAYA.slice(1), 4) : '' } }; }
/** Dipanggil tiap pagi: kartu posnya datang kalau kemarin ada foto yang dikirim. Titipan acak dibayar uang jajan. */
export function pagi(s) {
  const f = s.foto; if (!f.kirim || s.hari <= f.kirim) return null; const id = f.kini, upah = id === 'acak' ? FOTO.upah : 0; if (id !== 'acak' && !f.sudah.includes(id)) f.sudah.push(id); s.uang += upah; const b = berikut(s), ke = f.surat.length ? f.surat.at(-1).ke + 1 : 0;
  // asal: kartu pos dari tempat yang bergantian. minta: titipan yang ditulis di kartunya.
  const surat = { ke, id, asal: ASAL[ke % ASAL.length], hari: s.hari, upah, minta: b.id, acak: b.acak, baru: true }; f.surat.push(surat); if (f.surat.length > FOTO.surat) f.surat.splice(max(0, f.surat.findIndex((q) => q.id === 'acak')), 1); f.kini = b.id; f.acak = { ...b.acak }; f.kirim = 0; s.kabar.push({ jenis: 'kartuPos', surat }); return surat;
}
export const belumDibaca = (s) => s.foto.surat.filter((q) => q.baru);
/** Yang terbuka oleh satu titipan: { bingkai: [...], stiker: [...] }. */
export const hadiah = (id) => ({ bingkai: Object.keys(BINGKAI).filter((j) => BINGKAI[j].dari === id), stiker: Object.keys(STIKER).filter((j) => STIKER[j].dari === id) });
/** Dibaca atau tidaknya disimpan di suratnya sendiri. */
export const baca = (surat) => { surat.baru = false; };
