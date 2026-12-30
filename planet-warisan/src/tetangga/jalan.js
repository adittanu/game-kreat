// Mencari jalan untuk tetangga yang bepergian. Mereka lebih suka jalan setapak, menghindari lahan, pohon, dan bangunan, dan tidak lewat tepat di tempat pemain bekerja.
// Hasilnya daftar letak yang dilewati. Dihitung sekali tiap berangkat, dan tidak disimpan: kalau gamenya dibuka lagi, jalannya dicari ulang dari tempat dia berdiri.
import * as U from '../ruang.js'; import { BAKARAN, CERMIN, DAPUR, DERMAGA, HALAMAN, HALANGAN, JAGA, JALUR, KERBAU, PINTU } from '../peta.js'; import * as Hias from '../hias/aturan.js'; import * as Alam from '../alam/aturan.js'; import { kena as kenaPetak } from '../petak.js'; import { JALAN } from '../angka.js';
const { R, jarak, titik, tambah, kali, menuju, geser } = U, { cos, sin, sqrt, max, min, ceil } = Math;
const cakup = (n, r) => ({ n, k: cos(r / R) }), kena = (L, p) => { for (const h of L) if (titik(h.n, p) > h.k) return true; return false; };
/* Yang tetap: bangunan dan air, jalan setapak, dan tempat pemain bekerja. */
const PADAT = [...HALANGAN, { n: U.letak(HALAMAN.sawah, ...KERBAU), r: 0.5 }, { n: U.letak(HALAMAN.warung, -2.15, 0.1), r: 0.62 }, { n: U.letak(HALAMAN.warung, -1.42, 0.86), r: 0.34 }].map((h) => cakup(h.n, h.r + JALAN.badan + 0.04)), SETAPAK = JALUR.flatMap((j) => U.lengkung(j.titik, 0.3).map((n) => cakup(n, j.lebar / 2 + 0.16))).filter((h) => h.n[1] > 0.1), KERJA = [PINTU, DAPUR, CERMIN.n, JAGA, BAKARAN, DERMAGA.n].map((n) => cakup(n, 0.8));
/* Jaring titik yang merata di belahan atas planet. Belahan bawah tidak pernah mereka datangi. */
const RATA = 2700, TITIK = []; for (let i = 0; i < RATA; i++) { const y = 1 - (2 * (i + 0.5)) / RATA; if (y < 0.1) break; const a = i * 2.399963, r = sqrt(1 - y * y); TITIK.push([cos(a) * r, y, sin(a) * r]); }
let JARING = null; const tetap = (p) => (kena(PADAT, p) ? 1e6 : (kena(SETAPAK, p) ? 0.55 : 1) * (kena(KERJA, p) ? 2.6 : 1));
/** Dibuat waktu pertama kali dibutuhkan, sekitar 50 milidetik di komputer. Tiap isiannya: letak, biaya melewatinya, dan titik di sebelahnya beserta jaraknya. */
const jaring = () => (JARING ??= TITIK.map((n, i) => { const L = [], k = cos(1.36 / R); for (let j = 0; j < TITIK.length; j++) if (j !== i && titik(n, TITIK[j]) > k) { const d = jarak(n, TITIK[j]), v = menuju(n, TITIK[j]); if (!kena(PADAT, geser(n, v, d / 3)) && !kena(PADAT, geser(n, v, (2 * d) / 3))) L.push([j, d]); } return { n, b: tetap(n), L }; }));
/** Dipanggil waktu gamenya dibuka, supaya gambarnya tidak tersendat waktu tetangga pertama berangkat. */
export const siapkan = () => jaring().length;
/** Yang bisa berubah: pohon, batu, hiasan, kandang, dan lahan. */
function keadaan(s) {
  const keras = [...Alam.pohon(s), ...s.alam.batu.filter((b) => b.r > 0.25)].map((h) => cakup(h.n, h.r + JALAN.badan)), taruh = s.hias.taruh.filter((t) => t.n[1] > 0.05).flatMap((t) => Hias.lingkaran(t.j, t.n, t.a, 'halang')).map((h) => cakup(h.n, h.r + JALAN.badan)), lahan = s.petak.map((p) => ({ p, k: cos(0.95 / R) }));
  return (p) => { if (kena(keras, p) || kena(taruh, p)) return 40; for (const q of lahan) if (titik(q.p.n, p) > q.k && kenaPetak(q.p, p, 0.1)) return 7; return 1; };
}
/** Daftar letak yang dilewati dari a sampai b, termasuk b. */
export function cari(s, a, b) {
  const J = jaring(), ubah = keadaan(s), biaya = (p) => tetap(p) * ubah(p), ruas = (p, q) => { const d = jarak(p, q), n = max(1, ceil(d / 0.3)), v = menuju(p, q); let c = 0; for (let i = 0; i < n; i++) c += biaya(geser(p, v, (d * (i + 0.5)) / n)) * (d / n); return c; };
  const lurus = ruas(a, b), jauh = jarak(a, b); if (lurus < jauh * 1.05) return [b];
  // Yang dicoba lebih dulu titik yang paling mungkin mendekat ke b, dan biaya tiap titik baru dihitung waktu disentuh.
  const D = new Float64Array(J.length).fill(1e12), dari = new Int32Array(J.length).fill(-1), W = new Float64Array(J.length).fill(-1), berat = (i) => (W[i] < 0 ? (W[i] = J[i].b * ubah(J[i].n)) : W[i]), T = []; // T: tumpukan biner berisi [perkiraan sampai b, jarak, titik]
  const naik = (d, i) => { const x = [d + 0.54 * jarak(J[i].n, b), d, i]; let k = T.length; T.push(x); while (k) { const p = (k - 1) >> 1; if (T[p][0] <= x[0]) break; T[k] = T[p]; k = p; } T[k] = x; }, ambil = () => { const x = T[0], y = T.pop(); if (T.length) { let k = 0; for (;;) { let c = 2 * k + 1; if (c >= T.length) break; if (c + 1 < T.length && T[c + 1][0] < T[c][0]) c++; if (T[c][0] >= y[0]) break; T[k] = T[c]; k = c; } T[k] = y; } return x; };
  const dekatA = cos(1.7 / R); for (let i = 0; i < J.length; i++) if (titik(J[i].n, a) > dekatA && berat(i) < 1e5) { D[i] = ruas(a, J[i].n); naik(D[i], i); } let akhir = -1, terbaik = lurus;
  while (T.length) { const [f, d, i] = ambil(); if (d > D[i]) continue; if (f >= terbaik) break; if (titik(J[i].n, b) > dekatA) { const e = d + ruas(J[i].n, b); if (e < terbaik) { terbaik = e; akhir = i; } } for (const [j, l] of J[i].L) { const e = d + (l * (berat(i) + berat(j))) / 2; if (e < D[j]) { D[j] = e; dari[j] = i; naik(e, j); } } }
  const jalur = [b]; for (let i = akhir; i >= 0; i = dari[i]) jalur.push(J[i].n); jalur.push(a); jalur.reverse();
  // Titik yang bisa dilewati lurus tanpa lebih berat dibuang, supaya jalannya tidak zigzag.
  const h = []; for (let i = 0; i < jalur.length - 1;) { let j = i + 1, c = ruas(jalur[i], jalur[j]), lalu = c; for (let k = i + 2; k < min(jalur.length, i + 9); k++) { lalu += ruas(jalur[k - 1], jalur[k]); const langsung = ruas(jalur[i], jalur[k]); if (langsung <= lalu * 1.06 && langsung < 1e4) { j = k; c = langsung; } } h.push(jalur[j]); i = j; } return h;
}
/** Tempat berdiri yang kosong, paling dekat dengan n. Dipakai kalau tempat biasanya sudah dibangun atau dicangkul pemain. */
export function kosong(s, n) { const ubah = keadaan(s), bebas = (p) => tetap(p) * ubah(p) < 3 && !kena(KERJA, p); if (ubah(n) === 1) return n; const { kanan, bawah } = U.rangka(n); for (let d = 0.4; d < 4; d += 0.4) for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * Math.PI, q = geser(n, tambah(kali(bawah, cos(a)), kanan, sin(a)), d); if (bebas(q)) return q; } return n; }
