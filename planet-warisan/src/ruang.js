// Hitungan di permukaan bola, tanpa pustaka. Letak ditulis sebagai arah dari pusat planet [x, y, z] sepanjang 1. Laju ditulis dalam satuan planet per detik dan selalu menyusuri permukaan.
export const R = 13;
const { sqrt, sin, cos, acos, max, min, abs, PI } = Math;
export const titik = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const silang = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const kali = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
export const tambah = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const panjang = (a) => sqrt(titik(a, a));
export const satukan = (a) => { const l = panjang(a); return l > 1e-12 ? kali(a, 1 / l) : [0, 0, 0]; };
export const jepit = (x, a, b) => max(a, min(b, x));
/** Jarak menyusuri permukaan, dalam satuan planet. */
export const jarak = (a, b) => R * acos(jepit(titik(a, b), -1, 1));
/** Buang bagian yang menjauhi permukaan. */
export const rebahkan = (v, n) => tambah(v, n, -titik(v, n));
/** Arah menyusuri permukaan dari a menuju b, sepanjang 1. */
export const menuju = (a, b) => satukan(rebahkan(b, a));
/** Arah dari pusat planet. t: derajat dari puncak, p: derajat memutar, 0 menghadap kamera dan 90 ke kanan. */
export const arah = (t, p) => { const T = (t * PI) / 180, P = (p * PI) / 180; return [sin(T) * sin(P), cos(T), sin(T) * cos(P)]; };
/** Putaran terpendek yang membawa a ke b, dipakaikan ke v. */
export function bawa(v, a, b) { const w = silang(a, b), k = 1 + titik(a, b); if (k < 1e-6) return v; const wv = silang(w, v); return tambah(tambah(v, wv), silang(w, wv), 1 / k); }
const Y = [0, 1, 0];
/** Rangka baku di satu titik: kanan, dan bawah (mendekati kamera). Semua bangunan menghadap ke bawah. */
export const rangka = (n) => ({ kanan: bawa([1, 0, 0], Y, n), bawah: bawa([0, 0, 1], Y, n) });
/** Letak di sekitar satu titik: x ke kanan, z mendekati kamera. */
export const letak = (tengah, x = 0, z = 0) => satukan(bawa(satukan([x, R, z]), Y, tengah));
/** Kebalikan letak(): x dan z satu titik, dihitung dari tengahnya. */
export const lokal = (tengah, n) => { const v = bawa(n, tengah, Y); return [(v[0] / v[1]) * R, (v[2] / v[1]) * R]; };
/** Geser n dengan laju v selama dt. */
export function geser(n, v, dt) { const l = panjang(v); if (Math.abs(l * dt) < 1e-9) return n; const a = (l * dt) / R; return satukan(tambah(kali(n, cos(a)), v, sin(a) / l)); }
/** Putar v mengelilingi n. */
export const putar = (v, n, a) => tambah(tambah(kali(v, cos(a)), silang(n, v), sin(a)), n, titik(n, v) * (1 - cos(a)));
/** Sudut dari a ke b dilihat dari luar planet, antara -PI dan PI. */
export const sudut = (a, b, n) => Math.atan2(titik(silang(a, b), n), titik(a, b));
export const dekat = (a, b, laju, dt) => a + jepit(b - a, -laju * dt, laju * dt);
export { abs, max, min };
/** Pegas dan sejenisnya dihitung sedikit demi sedikit, supaya tidak meledak waktu gambarnya tersendat. fn(h): satu langkah kecil. */
export function ayunkan(dt, fn) { const n = Math.max(1, Math.ceil(dt * 90)); for (let i = 0; i < n; i++) fn(dt / n); }
/* Garis lengkung yang melewati semua titik, sama dengan CatmullRomCurve3 bawaan three.js (centripetal). Ditulis sendiri supaya aturan tahu letak jalan setapaknya tanpa pustaka gambar. */
function ruasLengkung(p0, p1, p2, p3) {
  const d = (a, b) => panjang(tambah(a, b, -1)) ** 0.5; let a = d(p0, p1), b = d(p1, p2), c = d(p2, p3); if (b < 1e-4) b = 1; if (a < 1e-4) a = b; if (c < 1e-4) c = b;
  const K = [0, 1, 2].map((i) => { const [x0, x1, x2, x3] = [p0[i], p1[i], p2[i], p3[i]], t1 = ((x1 - x0) / a - (x2 - x0) / (a + b) + (x2 - x1) / b) * b, t2 = ((x2 - x1) / b - (x3 - x1) / (b + c) + (x3 - x2) / c) * b; return [x1, t1, -3 * x1 + 3 * x2 - 2 * t1 - t2, 2 * x1 - 2 * x2 + t1 + t2]; });
  return (t) => K.map(([q, w, e, r]) => q + t * (w + t * (e + t * r)));
}
/** Titik-titik di sepanjang garis lengkung yang melewati daftar letak, kira-kira tiap langkah satuan. */
export function lengkung(daftar, langkah = 0.3) {
  const P = daftar.map((n) => kali(n, R)), awal = tambah(kali(P[0], 2), P[1], -1), akhir = tambah(kali(P.at(-1), 2), P.at(-2), -1), Q = [awal, ...P, akhir], hasil = [];
  for (let i = 0; i < P.length - 1; i++) { const f = ruasLengkung(Q[i], Q[i + 1], Q[i + 2], Q[i + 3]), n = Math.max(1, Math.ceil(jarak(daftar[i], daftar[i + 1]) / langkah)); for (let k = 0; k < n; k++) hasil.push(satukan(f(k / n))); } hasil.push(satukan(P.at(-1))); return hasil;
}
