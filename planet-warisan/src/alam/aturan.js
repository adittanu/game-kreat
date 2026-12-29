// Aturan pohon dan batu yang sudah ada di planet, terpisah dari tampilan. Pohon yang ditebang tumbuh lagi dari tunggulnya, dan batu baru muncul tiap pagi di padang dan lembah.
// s.alam = { benih, pohon: { id: hari ditebang, atau 0 kalau tunggulnya sudah dibongkar }, batu: [{ n: letak, r: besarnya }], ubah: naik tiap ada yang berubah }. Pohon yang tidak tercatat berarti utuh.
import * as U from '../ruang.js'; import { ALAM } from '../angka.js'; import { BATU, HALAMAN, POHON } from '../peta.js';
const { jarak, titik, letak, panjang, satukan } = U, { min, max, floor, sin, cos, sqrt, PI, abs, round } = Math, angka = Number.isFinite;
export const awal = () => ({ benih: 23, pohon: {}, batu: BATU.map(({ n, r }) => ({ n, r })), ubah: 0 });
const ID = new Map(POHON.map((p) => [p.id, p])), JENIS = ALAM.pohon;
/** Simpanan yang dibaca dari HP dibersihkan. */
export function rapikan(h) {
  h.benih = max(1, min(2147483646, floor(h.benih))); h.pohon = Object.fromEntries(Object.entries(h.pohon).filter(([id, hari]) => ID.has(id) && angka(hari) && hari >= 0).map(([id, hari]) => [id, floor(hari)]));
  h.batu = h.batu.filter((b) => b && Array.isArray(b.n) && b.n.length === 3 && b.n.every(angka) && panjang(b.n) > 0.5 && angka(b.r) && b.r > 0.05 && b.r < 1).slice(0, ALAM.batas).map((b) => ({ n: abs(panjang(b.n) - 1) < 1e-3 ? b.n : satukan(b.n), r: b.r })); return h;
}
/** Planet dari sebelum ada hutan atau alam liarnya: pohon dan batu yang menimpa buatan pemain disingkirkan. kena(n, r): tempat itu sudah dipakai. daftar: halaman pohonnya. */
export function singkirkan(s, kena, daftar = ['hutan']) { const h = s.alam; for (const p of POHON) if (daftar.includes(p.h) && kena(p.n, p.r)) h.pohon[p.id] = 0; h.batu = h.batu.filter((b) => !kena(b.n, b.r)); h.ubah++; }
const acak = (h) => { h.benih = (h.benih * 16807) % 2147483647; return (h.benih - 1) / 2147483646; };

/* Membaca keadaan */
/** Tunggulnya sudah dibongkar, jadi pohonnya tidak kembali. */
export const hilang = (s, p) => s.alam.pohon[p.id] === 0;
/** Besarnya pohon: 1 utuh, 0 tinggal tunggul, di antaranya sedang tumbuh lagi. */
export const besarnya = (s, p) => { const h = s.alam.pohon[p.id]; return h === undefined ? 1 : h === 0 ? 0 : min(1, max(0, s.hari - h) / JENIS[p.j].hari); };
export const sisaHari = (s, p) => max(0, JENIS[p.j].hari - (s.hari - (s.alam.pohon[p.id] ?? -99)));
/** Yang masih ada di planet, termasuk tunggulnya. */
export const pohon = (s) => POHON.filter((p) => !hilang(s, p));
/** Banyaknya pukulan dan hasil satu batu. */
export const isiBatu = (b) => { const [, pukul, batu] = ALAM.batu.find(([r]) => b.r <= r); return { pukul, batu }; };
const DEKAT = 0.985;
/** Pohon dan batu di sekitar n yang tidak bisa dilewati, sebagai daftar { n, r }. */
export function dekatnya(s, n) { const h = []; for (const p of POHON) if (titik(p.n, n) > DEKAT && !hilang(s, p)) h.push(p); for (const b of s.alam.batu) if (b.r >= ALAM.halang && titik(b.n, n) > DEKAT) h.push({ n: b.n, r: b.r * 0.9 }); return h; }
/* Tempat yang sudah terpakai, untuk hiasan dan lahan. Dihitung lagi hanya kalau ada yang berubah. */
const INGAT = new WeakMap();
export function tempati(s) { const a = s.alam; let c = INGAT.get(a); if (!c || c.ubah !== a.ubah) { c = { ubah: a.ubah, isi: [...pohon(s).map((p) => ({ n: p.n, r: max(p.r, 0.12), longgar: 0.06 })), ...a.batu.map((b) => ({ n: b.n, r: b.r, longgar: 0 }))] }; INGAT.set(a, c); } return c.isi; }

/* Mengubah */
/** Menebang satu pohon. Mengembalikan isi yang didapat. */
export function tebang(s, p) { s.alam.pohon[p.id] = s.hari; s.alam.ubah++; return { kayu: JENIS[p.j].kayu }; }
/** Membongkar tunggulnya, jadi tempatnya kosong selamanya. */
export function cabut(s, p) { if (besarnya(s, p) > 0 || hilang(s, p)) return null; s.alam.pohon[p.id] = 0; s.alam.ubah++; return { kayu: 1 }; }
export function pecah(s, b) { const i = s.alam.batu.indexOf(b); if (i < 0) return null; s.alam.batu.splice(i, 1); s.alam.ubah++; const dapat = { batu: isiBatu(b).batu }; if (acak(s.alam) < ALAM.akik) dapat.akik = 1; return dapat; }
/** Pagi: pohon yang sudah besar lagi dianggap utuh, dan beberapa batu baru muncul di tempat kosong. boleh(n): tempat itu belum dipakai apa-apa. */
export function pagi(s, boleh = () => true) {
  const h = s.alam; for (const [id, hari] of Object.entries(h.pohon)) if (hari && s.hari - hari >= JENIS[ID.get(id).j].hari) delete h.pohon[id]; h.ubah++;
  for (let i = 0, coba = 0; i < ALAM.sehari && coba < 40 && h.batu.length < ALAM.batas; coba++) { const tengah = HALAMAN[acak(h) < 0.7 ? 'lembah' : 'padang'], a = acak(h) * 2 * PI, d = 3.4 * sqrt(acak(h)), n = letak(tengah, cos(a) * d, sin(a) * d), r = ALAM.besar[0] + (ALAM.besar[1] - ALAM.besar[0]) * acak(h); if (jarak(n, s.orang.n) < 1.4 || h.batu.some((b) => jarak(b.n, n) < b.r + r + 0.45) || !boleh(n)) continue; h.batu.push({ n: n.map((x) => round(x * 1e5) / 1e5), r: round(r * 100) / 100 }); h.ubah++; i++; }
}
/** Pohon hutan atau batu yang paling dekat, untuk petunjuk. */
const dekat = (L, n) => L.reduce((a, b) => (!a || jarak(b.n, n) < jarak(a.n, n) ? b : a), null);
export const tujuPohon = (s) => dekat(POHON.filter((p) => p.h === 'hutan' && besarnya(s, p) >= 1), s.orang.n), tujuBatu = (s) => dekat(s.alam.batu, s.orang.n);
