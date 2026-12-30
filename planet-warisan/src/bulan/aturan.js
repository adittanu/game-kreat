// Aturan di bulan, terpisah dari tampilan. Berjalan, mengayun, dan tombolnya memakai aturan planet, jadi di sini hanya isinya: batu, kucing Nini Anteh, meteor, dan petunjuknya. Selama di bulan, waktu di planet berhenti.
// s.bulan = { di: sedang di bulan, bajaj: bajajnya sudah dibetulkan, kali: berapa kali ke sana, hari: hari terakhir batunya diisi lagi, batu: [{ n, r, j, kucing: tempat duduk kucingnya, meteor }], ubah: naik tiap batunya berubah, t: detik sejak mendarat, meteor: '' belum, 'jatuh', atau 'sudah', kucing: 'batu' atau 'rumah', temu: berapa kali kucingnya ketemu, cari: Nini sudah minta tolong, nini: berapa kali disapa, ketemu: kawasan yang namanya sudah ditampilkan, hasil: yang didapat selama kunjungan ini }.
import * as U from '../ruang.js'; import { ALAT, BATU_BULAN, BULAN, JALAN } from '../angka.js'; import { BAJAJ, HALANGAN, NINI, TEMPAT, UCUP } from './peta.js'; import * as Tingkat from '../alat/tingkat.js';
const { jarak, letak, geser, menuju, putar, titik, panjang, satukan } = U, { min, max, floor, round, sqrt, sin, cos, PI } = Math, angka = Number.isFinite;
export const awal = () => ({ di: false, bajaj: false, kali: 0, benih: 31, hari: 0, batu: [], ubah: 0, t: 0, meteor: '', jatuh: '', kucing: 'rumah', temu: 0, cari: false, nini: 0, ketemu: {}, hasil: {} });
/** Simpanan yang dibaca dari HP dibersihkan. Yang menutup gamenya di bulan sudah pulang waktu dibuka lagi, dan hasilnya tetap di tas. */
export function rapikan(h) {
  h.di = false; h.t = 0; h.jatuh = ''; h.hasil = {}; h.meteor = h.meteor === 'sudah' ? 'sudah' : ''; h.kucing = h.kucing === 'batu' ? 'batu' : 'rumah'; h.benih = max(1, min(2147483646, floor(h.benih))); for (const k of ['kali', 'hari', 'temu', 'nini']) h[k] = max(0, floor(h[k]));
  h.batu = h.batu.filter((b) => b && BATU_BULAN[b.j] && Array.isArray(b.n) && b.n.length === 3 && b.n.every(angka) && panjang(b.n) > 0.5 && angka(b.r) && b.r > 0.1 && b.r < 1).slice(0, 24).map((b) => ({ n: Math.abs(panjang(b.n) - 1) > 1e-6 ? satukan(b.n) : b.n, r: b.r, j: b.j, ...(b.kucing ? { kucing: true } : {}), ...(b.lebih ? { lebih: true } : {}) })); if (!h.batu.some((b) => b.kucing)) h.kucing = 'rumah'; return h;
}
const acak = (h) => { h.benih = (h.benih * 16807) % 2147483647; return (h.benih - 1) / 2147483646; };

/* Batunya */
/** Isi satu batu: pukulan yang dibutuhkan, dan tingkat beliung yang harus dipunyai. */
export const isiBatu = (s, b) => { const B = BATU_BULAN[b.j]; return { pukul: Tingkat.pukulan(s, 'beliung', B.pukul), butuh: B.butuh, keras: Tingkat.tingkat(s, 'beliung') < B.butuh }; };
const LETAK = { tembaga: ['lembah', 0.6, 3.7], perak: ['kawah', 0, 3.4], kristal: ['gelap', 0, 3.7], batu: ['darat', 2.4, 5.2] };
/** Tempat itu kosong, dan orangnya masih bisa lewat di antaranya. */
const kosong = (h, n, r) => HALANGAN.every((q) => jarak(q.n, n) > q.r + r + 0.5) && h.batu.every((q) => jarak(q.n, n) > q.r + r + 0.5) && [BAJAJ.turun, BAJAJ.raih].every((q) => jarak(q, n) > r + 1) && [UCUP, NINI].every((q) => jarak(q.n, n) > r + 1.4);
/** Tiap hari baru batunya terisi lagi, dan kucing Nini Anteh duduk di salah satunya. */
export function siapkan(s) {
  const h = s.bulan; if (h.hari === s.hari) return; h.hari = s.hari; h.batu = []; h.ubah++; h.meteor = ''; h.cari = false;
  for (const [j, banyak] of Object.entries(BULAN.isi)) { const [tempat, dari, sampai] = LETAK[j]; for (let i = 0, coba = 0; i < banyak && coba < 300; coba++) { const a = acak(h) * 2 * PI, d = sqrt(dari * dari + (sampai * sampai - dari * dari) * acak(h)), r = round((BULAN.besar[0] + (BULAN.besar[1] - BULAN.besar[0]) * acak(h)) * 100) / 100, n = letak(TEMPAT[tempat], cos(a) * d, sin(a) * d); if (!kosong(h, n, r)) continue; h.batu.push({ n, r, j }); i++; } }
  const L = h.batu.filter((b) => b.j === 'batu'), b = L[floor(acak(h) * L.length)]; if (b) b.kucing = true; h.kucing = b ? 'batu' : 'rumah';
}
/** Memecah satu batu. Yang diduduki kucing selalu menyimpan satu kristal, jadi kristal pertama bisa didapat tanpa beliung perak. */
export function pecah(s, b) {
  const h = s.bulan, i = h.batu.indexOf(b); if (i < 0) return null; h.batu.splice(i, 1); h.ubah++; const dapat = { [BATU_BULAN[b.j].dapat]: (b.r > 0.32 ? 2 : 1) + Tingkat.lebih(s, 'beliung') }; if (b.kucing || b.lebih) dapat.kristal = (dapat.kristal || 0) + 1; for (const k in dapat) h.hasil[k] = (h.hasil[k] || 0) + dapat[k]; return dapat;
}
/** Yang tidak bisa dilewati di sekitar n. */
export const dekatnya = (s, n) => [...HALANGAN, ...s.bulan.batu.map((b) => ({ n: b.n, r: b.r * 0.9 }))].filter((q) => titik(q.n, n) > 0.985);
/** Batu yang bisa dijangkau dari tempatnya berdiri, untuk memunculkan tombolnya walau beliungnya sedang di tas. */
export const batuDekat = (s) => s.bulan.batu.some((b) => jarak(b.n, s.orang.n) - b.r * 0.9 - JALAN.badan <= ALAT.raih);

/** Tempat berdiri di depan satu kawasan. */
export const depan = (k) => { const q = k === 'bengkel' ? UCUP : k === 'anteh' ? NINI : null, n = q ? q.n : TEMPAT[k]; return n && geser(n, U.rangka(n).bawah, q ? 0.8 : 2.4); };

/* Pergi dan pulang */
export const kurangBajaj = (s) => Object.fromEntries(Object.entries(BULAN.bajaj).map(([k, n]) => [k, n - (s.tas[k] || 0)]).filter(([, n]) => n > 0)), bisaBajaj = (s) => !s.bulan.bajaj && !Object.keys(kurangBajaj(s)).length;
export function berangkat(s) { const h = s.bulan; if (!h.bajaj || h.di) return false; Object.assign(h, { di: true, t: 0, hasil: {}, jatuh: '', kali: h.kali + 1 }); if (h.meteor === 'jatuh') h.meteor = ''; siapkan(s); return true; }

/** Meninggalkan bulan. Mengembalikan yang didapat selama kunjungan ini. */
export function tinggalkan(s) { const h = s.bulan, { hasil } = h; Object.assign(h, { di: false, t: 0, jatuh: '', hasil: {}, meteor: h.meteor === 'sudah' ? 'sudah' : '' }); return hasil; }

/** Isi tombol besarnya di bulan. ayun: beliungnya sedang diayunkan. */
export function aksi(s, ayun) { const n = s.orang.n; if (ayun || batuDekat(s)) return 'pecah'; const [k, d] = [['bengkel', UCUP.n], ['nini', NINI.n], ['pulang', BAJAJ.raih]].map(([k, q]) => [k, jarak(q, n)]).sort((a, b) => a[1] - b[1])[0]; return d < BULAN.raih ? k : null; }

/** Satu langkah untuk yang bukan orangnya. */
export function maju(s, m, A, dt, kabar) {
  const h = s.bulan, o = s.orang.n; h.t += dt;
  if (m.tekan) { if (A === 'pulang') kabar('pulangBulan'); if (A === 'bengkel') kabar('bukaBengkel'); if (A === 'nini') { const kata = !h.nini ? 'kenal' : h.kucing === 'batu' ? 'cari' : 'biasa'; h.nini++; h.cari = h.kucing === 'batu'; kabar('nini', { kata, i: h.nini, n: NINI.n }); } }
  for (const k in TEMPAT) if (!h.ketemu[k] && k !== 'darat' && jarak(TEMPAT[k], o) < 3.4) { h.ketemu[k] = true; kabar('tempatBulan', { k }); }
  // Kucingnya turun kalau didekati, lalu lari pulang ke Nini.
  if (h.kucing === 'batu') { const b = h.batu.find((q) => q.kucing); if (!b) h.kucing = 'rumah'; else if (jarak(b.n, o) - b.r < BULAN.kabur) { delete b.kucing; b.lebih = true; h.kucing = 'rumah'; h.cari = false; h.temu++; kabar('kucingLari', { n: b.n, r: b.r, kali: h.temu }); } }
  // Satu meteor sehari, jatuh di depan mata tapi tidak pernah di dekat kaki.
  if (!h.meteor && h.t > BULAN.meteor) { for (let i = 0; i < 24; i++) { const a = (acak(h) - 0.5) * (1.2 + i * 0.25), n = geser(o, putar(s.kam, o, a), 3.4 + acak(h) * 1.4); if (kosong(h, n, 0.36)) { h.meteor = 'jatuh'; h.jatuh = { n, t: 0 }; kabar('meteor', { n }); break; } } if (!h.meteor) h.t = BULAN.meteor - 3; }
  if (h.jatuh && (h.jatuh.t += dt) >= BULAN.jatuh) { const { n } = h.jatuh; h.jatuh = ''; h.meteor = 'sudah'; h.batu.push({ n, r: 0.36, j: 'meteor' }); h.ubah++; if (jarak(n, o) < 0.36 + JALAN.badan) s.orang.n = geser(n, menuju(n, o), 0.36 + JALAN.badan + 0.02); kabar('meteorJatuh', { n }); }
}
const dekat = (L, n) => L.reduce((a, b) => (!a || jarak(b.n, n) < jarak(a.n, n) ? b : a), null);
/** Yang paling pantas dikerjakan di bulan sekarang. */
export function saran(s) {
  const h = s.bulan, o = s.orang.n, bisa = h.batu.filter((b) => !isiBatu(s, b).keras), bijih = bisa.filter((b) => b.j !== 'batu'), T = !s.catatan.tambang && dekat(bijih, o); if (T) return { apa: 'tambang', n: T.n, j: T.j };
  if (Tingkat.usul(s)) return { apa: 'bengkel', n: UCUP.n }; if (h.cari) { const b = h.batu.find((q) => q.kucing); if (b) return { apa: 'kucing', n: b.n }; } const M = h.batu.find((b) => b.j === 'meteor'); if (M) return { apa: 'meteor', n: M.n };
  if (!h.nini && Object.keys(h.hasil).length) return { apa: 'nini', n: NINI.n }; const b = dekat(bijih, o); return b ? { apa: 'tambang', n: b.n, j: b.j } : { apa: 'pulangBulan', n: BAJAJ.raih };
}
/** Mengajak ke bulan dari planet: membetulkan bajajnya dulu, lalu dua hari sekali selama masih ada alat yang bisa dinaikkan. apa: bajaj, kayuBajaj, batuBajaj, atau terbang. */
export function ajakan(s) {
  const h = s.bulan; if (s.hari < BULAN.mulai || (s.hari - BULAN.mulai) % BULAN.jeda || h.hari === s.hari) return null; if (h.bajaj) return Tingkat.BISA.some((j) => Tingkat.biaya(s, j)) ? 'terbang' : null; const k = kurangBajaj(s); return k.kayu ? 'kayuBajaj' : k.batu ? 'batuBajaj' : 'bajaj';
}
