// Denah kandang di permukaan planet: di mana pagarnya, lantainya, pintunya, dan tempat tidurnya. Dipakai aturan dan gambar, jadi hewan selalu berjalan di tempat yang terlihat.
// Kandang adalah barang hiasan biasa di s.hias.taruh, ditambah { bangun: ketukan palu yang sudah masuk, kosong kalau sudah jadi, telur: yang menunggu dipungut }. Letak setempat ditulis [kanan, depan] dari tengah halamannya.
import * as U from '../ruang.js'; import { BARANG, DENAH } from '../angka.js';
const { jarak, letak, lokal } = U, { min, max, sin, cos, hypot, abs, floor } = Math;
/** Letak kandang yang sama. Letak barang dibulatkan waktu disimpan, dan jarak() terlalu kasar untuk selisih sekecil itu. */
export const sama = (a, b) => abs(a[0] - b[0]) + abs(a[1] - b[1]) + abs(a[2] - b[2]) < 1e-3;
/** Barang kandang untuk tiap jenis hewan, dan sebaliknya. */
export const BARANGNYA = { ayam: 'kandangAyam', kambing: 'kandangKambing', sapi: 'kandangSapi' }, jenisnya = (t) => BARANG[t.j].ternak || '', denah = (t) => DENAH[jenisnya(t)];
export const jadi = (t) => t.bangun === undefined, semua = (s, j = '') => s.hias.taruh.filter((t) => (j ? jenisnya(t) === j : jenisnya(t))), siap = (s, j = '') => semua(s, j).filter(jadi);
/** Tahap yang digambar: 0 baru dipatok sampai 4 tinggal pagarnya, dan 5 sudah jadi. */
export const tahap = (t) => (jadi(t) ? 5 : min(4, floor((t.bangun / BARANG[t.j].pukul) * 5)));
/** Letak setempat jadi letak di planet, dan sebaliknya. */
export const titik = (t, [x, z]) => letak(t.n, x * cos(t.a) + z * sin(t.a), z * cos(t.a) - x * sin(t.a)), setempat = (t, n) => { const [x, z] = lokal(t.n, n); return [x * cos(t.a) - z * sin(t.a), x * sin(t.a) + z * cos(t.a)]; };
const jepit = (x, a, b) => max(a, min(b, x)), LUAR = 0.24;
/** Tempat berdiri di depan pintunya, tengah halaman yang lapang, dan titik lain dari denahnya. */
export const depan = (t) => titik(t, [denah(t).buka[0], denah(t).d + LUAR]), halaman = (t) => { const D = denah(t); return titik(t, [D.w * 0.25, D.d * 0.42]); }, tempat = (t, apa) => titik(t, denah(t)[apa]);
/** Di dalam pagarnya. sela: menyusut ke dalam sejauh itu. */
export const didalam = (t, n, sela = 0) => { if (jarak(t.n, n) > 4) return false; const D = denah(t), [x, z] = setempat(t, n); return abs(x) < D.w - sela && abs(z) < D.d - sela; };
/** Titik terdekat yang masih di dalam pagar. */
export const kurung = (t, n, sela = 0.2) => { const D = denah(t), [x, z] = setempat(t, n); return titik(t, [jepit(x, sela - D.w, D.w - sela), jepit(z, sela - D.d, D.d - sela)]); };
/** Jarak ke bangunannya, dihitung dari pinggir lantainya, dan titik lantai yang paling dekat. */
export function bangunan(t, n) { const [x0, x1, z0, z1] = denah(t).rumah, [x, z] = setempat(t, n), p = [jepit(x, x0, x1), jepit(z, z0, z1)]; return { d: hypot(x - p[0], z - p[1]), n: titik(t, p) }; }
/** Seberapa dekat dengan garis pagarnya: 1 tepat di garisnya, 0 kalau jauh atau di pintunya. ke: letak terdekat yang sudah lepas dari pagarnya, di sisi yang sama. */
export function pagar(t, n, lebar = 0.36) {
  const D = denah(t), [x, z] = setempat(t, n), dx = abs(x) - D.w, dz = abs(z) - D.d, d = max(dx, dz); if (abs(d) >= lebar || max(dx, dz) > lebar) return null; if (z > 0 && dz > dx - 0.3 && abs(x - D.buka[0]) < D.buka[1] - 0.02) return null;
  const e = d >= 0 ? lebar : -lebar, q = dx > dz ? [Math.sign(x) * (D.w + e), z] : [x, Math.sign(z) * (D.d + e)]; return { k: 1 - abs(d) / lebar, ke: titik(t, q) };
}
const LAJUR = 0.17;
/** 'rumah' di lantai atau tangganya, 'halaman' di dalam pagar, atau 'luar'. */
export function zona(t, n) { const D = denah(t), [x, z] = setempat(t, n), [x0, x1, z0, z1] = D.rumah; if (x > x0 && x < x1 && z > z0 && z <= z1) return 'rumah'; if (abs(x - D.kaki[0]) < LAJUR && z > z1 && z < D.kaki[1] - 0.03) return 'rumah'; return abs(x) < D.w && abs(z) < D.d ? 'halaman' : 'luar'; }
/** Tinggi pijakan di atas tanah: lantainya, atau tangganya yang landai. */
export function tinggi(t, n) { const D = denah(t), [x, z] = setempat(t, n), [x0, x1, z0, z1] = D.rumah; if (x > x0 - 0.05 && x < x1 + 0.05 && z > z0 && z <= z1) return D.lantai; return abs(x - D.kaki[0]) < LAJUR + 0.06 && z > z1 && z < D.kaki[1] ? (D.lantai * (D.kaki[1] - z)) / (D.kaki[1] - z1) : 0; }
/* Memutari pagarnya dari luar. Kalau garis lurusnya memotong halaman, lewat sudut yang paling dekat dulu. */
const memotong = ({ w, d }, [ax, az], [bx, bz]) => { let a = 0, b = 1; for (const [p, v, r] of [[ax, bx - ax, w + 0.08], [az, bz - az, d + 0.08]]) { if (abs(v) < 1e-9) { if (abs(p) >= r) return false; continue; } const x = (-r - p) / v, y = (r - p) / v; a = max(a, min(x, y)); b = min(b, max(x, y)); } return a < b - 1e-6; };
function putari(D, a, b) { if (!memotong(D, a, b)) return b; let hasil = b, nilai = 99; for (const x of [-1, 1]) for (const z of [-1, 1]) { const c = [x * (D.w + 0.34), z * (D.d + 0.34)], sudah = hypot(c[0] - a[0], c[1] - a[1]); if (sudah < 0.05 || memotong(D, a, c)) continue; const k = sudah + hypot(c[0] - b[0], c[1] - b[1]) + (memotong(D, c, b) ? 3 : 0); if (k < nilai) { nilai = k; hasil = c; } } return hasil; }
/** Titik berikutnya dalam perjalanan dari n ke tujuan, supaya lewat tangga dan pintunya, tidak menembus dinding atau pagar. */
export function lewat(t, n, tujuan) {
  const D = denah(t), a = zona(t, n), b = zona(t, tujuan), p = setempat(t, n), [kx, kz] = D.kaki, [bx] = D.buka, z1 = D.rumah[3], ambang = [kx, z1 - 0.06];
  if (a === 'rumah') { if (p[1] > z1) return b === 'rumah' ? titik(t, ambang) : titik(t, D.kaki); return b === 'rumah' ? tujuan : titik(t, abs(p[0] - kx) < 0.07 ? D.kaki : ambang); }
  if (a === 'halaman') { if (b === 'halaman') return tujuan; if (b === 'rumah') return titik(t, hypot(p[0] - kx, p[1] - kz) < 0.07 ? ambang : D.kaki); return titik(t, [bx, abs(p[0] - bx) < 0.14 ? D.d + 0.3 : D.d - 0.28]); }
  // Yang terlalu dekat dengan garis pagarnya menjauh dulu, supaya badannya tidak menembus tiangnya.
  const dx = abs(p[0]) - D.w, dz = abs(p[1]) - D.d; if (b === 'luar' && max(dx, dz) < 0.1) return titik(t, dz > dx ? [p[0], Math.sign(p[1]) * (D.d + 0.3)] : [Math.sign(p[0]) * (D.w + 0.3), p[1]]);
  if (b === 'luar') { const q = setempat(t, tujuan), c = putari(D, p, q); return c === q ? tujuan : titik(t, c); } const c = [bx, D.d + 0.3]; return titik(t, abs(p[0] - bx) < 0.14 && p[1] > 0 && p[1] < D.d + 0.36 ? [bx, D.d - 0.28] : putari(D, p, c));
}
/** Boleh dipilih jadi tujuan berjalan di halamannya: bukan di bawah atap, di tangga, atau di atas tempat minumnya. */
export function lapang(t, [x, z], sela) { const D = denah(t), [x0, x1, , z1] = D.rumah; if (x > x0 - sela && x < x1 + sela && z < z1 + sela) return false; if (abs(x - D.kaki[0]) < LAJUR + sela && z < D.kaki[1] + sela * 0.5) return false; return !(D.isi || []).some(([a, b, r]) => hypot(x - a, z - b) < r + sela); }
