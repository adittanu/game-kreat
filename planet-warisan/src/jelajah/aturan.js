// Aturan alam liar: menemukan tempatnya, memungut hasil alam, dan berendam di air hangat. Tanpa gambar, supaya bisa dites tanpa browser.
// Keadaannya di s.jelajah. ketemu: hari tiap tempat pertama kali didatangi. ambil: hari terakhir tiap titik dipungut, yang belum pernah dipungut tidak ditulis. banyak: jumlah yang pernah didapat. ajak: hari terakhir pemain menemukan tempat baru. tuju: tempat yang dipilih di lembar peta, sampai pemainnya tiba. geser: banyaknya barang yang dipindahkan karena ada alam baru, sampai pemainnya diberi tahu. rendam: hari terakhir berendam, dan basuh: lamanya di air sekarang.
import { HARI, HASIL, JALAN, JELAJAH } from '../angka.js'; import { ALUR, DERMAGA, HALAMAN, JAGA, PANAS, PINTU, TITIK } from '../peta.js'; import { R, jarak, titik } from '../ruang.js'; import { diHari } from '../musim/aturan.js';
const { cos, max, min } = Math;
export { TITIK };
/** Tempat yang bisa ditemukan, dari yang paling dekat dengan rumah. */
export const TEMPAT = ['padang', 'teh', 'telaga', 'curug', 'hutan', 'kopi', 'beringin', 'lembah', 'candi', 'matahari', 'panas', 'savana', 'pinus', 'bambu', 'kawah', 'laguna'], JENIS = Object.keys(HASIL);
export const awal = () => ({ ketemu: {}, ambil: {}, banyak: {}, ajak: 0, rendam: 0, basuh: 0, tuju: '', geser: 0 });
/** Yang sudah dikenal sejak awal, dan tempat berdirinya. */
export const KENAL = { rumah: PINTU, warung: JAGA, danau: DERMAGA.n };
export const letaknya = (k) => KENAL[k] || HALAMAN[k], diPeta = (s) => [...Object.keys(KENAL), ...TEMPAT.filter((k) => s.jelajah.ketemu[k])];

/** Sudah bisa dipungut lagi. Tanaman tidak tumbuh selama musim salju, jadi hari-hari itu tidak dihitung. */
export function matang(s, t) {
  const a = s.jelajah.ambil[t.id], H = HASIL[t.j]; if (!a) return true; if (!H.tanaman) return s.hari - a >= H.hari;
  let k = 0; for (let h = a; h < s.hari && k < H.hari; h++) if (diHari(h) !== 'salju') k++; return k >= H.hari;
}
/** Banyaknya yang didapat dari satu titik hari ini. Di musim yang cocok hasilnya dua kali lipat. */
export const hasilnya = (s, j) => HASIL[j].banyak * (HASIL[j].musim === diHari(s.hari) ? 2 : 1);
const DEKAT = TITIK.map((t) => cos((JALAN.badan + t.r + JELAJAH.raih) / R));
/** Tempat di sekitar n, atau kosong. */
export const tempatDi = (n) => TEMPAT.find((k) => jarak(HALAMAN[k], n) < (JELAJAH.luas[k] || JELAJAH.dekat)) || '';
export const banyakKetemu = (s) => TEMPAT.filter((k) => s.jelajah.ketemu[k]).length;
export const berendam = (n) => titik(n, PANAS.n) > cos((PANAS.r - 0.12) / R);
/** Badannya segar sampai harinya berganti, jadi jalannya lebih cepat. */
export const segar = (s) => (s.jelajah.rendam === s.hari ? JELAJAH.segar : 1);

/** Satu langkah. beri(jenis, isi) mengabarkan kejadiannya. */
export function maju(s, dt, beri) {
  const J = s.jelajah, n = s.orang.n;
  for (let i = 0; i < TITIK.length; i++) { const t = TITIK[i]; if (titik(n, t.n) < DEKAT[i] || !matang(s, t)) continue; const banyak = hasilnya(s, t.j); J.ambil[t.id] = s.hari; s.tas[t.j] = (s.tas[t.j] || 0) + banyak; const baru = !J.banyak[t.j]; J.banyak[t.j] = (J.banyak[t.j] || 0) + banyak; beri('pungut', { j: t.j, n: t.n, id: t.id, banyak, baru }); }
  const k = tempatDi(n); if (k && !J.ketemu[k]) { J.ketemu[k] = s.hari; J.ajak = s.hari; s.uang += JELAJAH.hadiah; const jumlah = banyakKetemu(s), semua = jumlah === TEMPAT.length; if (semua) s.uang += JELAJAH.lengkap; beri('tempatBaru', { k, n: HALAMAN[k], jumlah, dari: TEMPAT.length, uang: JELAJAH.hadiah + (semua ? JELAJAH.lengkap : 0), semua }); }
  if (J.tuju && jarak(letaknya(J.tuju), n) < (KENAL[J.tuju] ? JELAJAH.tiba : JELAJAH.luas[J.tuju] || JELAJAH.dekat - 0.4)) { const tiba = J.tuju; J.tuju = ''; beri('sampai', { k: tiba }); }
  if (berendam(n)) { if (!J.basuh) beri('cebur', { n }); J.basuh = min(99, J.basuh + dt); if (J.basuh >= JELAJAH.rendam && J.rendam !== s.hari) { J.rendam = s.hari; beri('segar', {}); } } else J.basuh = 0;
}
/** Memilih tujuan di peta. Kosong berarti batal. */
export function tujukan(s, k) { if (k && !diPeta(s).includes(k)) return false; s.jelajah.tuju = k; return true; }
export const tujuan = (s) => (s.jelajah.tuju ? { apa: 'tuju', k: s.jelajah.tuju, n: letaknya(s.jelajah.tuju) } : null);
/** Banyaknya hasil alam yang bisa dipungut di satu tempat hari ini. */
export const siapDi = (s, k) => TITIK.filter((t) => t.h === k && matang(s, t)).length;
/** Seberapa dekat suara airnya, 0 sampai 1: air terjun, sungai, dan ombak laguna. */
export function suaraAir(n) { let d = 99; for (const q of ALUR) d = min(d, jarak(q.n, n) - q.w); const dekat = (d, jauh, k) => max(0, 1 - max(0, d) / jauh) ** k; return { jatuh: dekat(jarak(HALAMAN.curug, n) - 1.4, 5, 1.6), sungai: dekat(d, 2.4, 1.5), ombak: dekat(jarak(HALAMAN.laguna, n) - 3.1, 3.5, 1.4) }; }
/** Tempat terdekat yang belum ditemukan, kalau hari ini belum menemukan apa-apa. Diajak paling banyak sekali sehari, sesudah pekerjaan lain beres dan selama masih sempat sebelum harinya berganti. */
export function ajakan(s) {
  if (s.hari < JELAJAH.mulai || s.jelajah.ajak === s.hari || s.hari * HARI - s.t < JELAJAH.sisa) return null; let b = null, d = 1e9; for (const k of TEMPAT) if (!s.jelajah.ketemu[k]) { const e = jarak(HALAMAN[k], s.orang.n); if (e < d) { d = e; b = k; } } return b && { apa: 'jelajah', k: b, n: HALAMAN[b] };
}
/** Simpanan yang rusak atau lama: isinya disamakan dengan peta sekarang. */
export function rapikan(s) { const J = s.jelajah, ada = new Set(TITIK.map((t) => t.id)); for (const id in J.ambil) if (!ada.has(id)) delete J.ambil[id]; for (const k in J.ketemu) if (!TEMPAT.includes(k)) delete J.ketemu[k]; if (J.tuju && !diPeta(s).includes(J.tuju)) J.tuju = ''; }

