// Aturan membakar sate, terpisah dari gambar. maju() dipanggil 60 kali sedetik.
// Urutannya: tusuk dagingnya, bakar sambil digulirkan, celup ke kecap, lalu siram bumbunya. Tusuk sate bergerak dari kiri ke kanan, dan z dihitung dari garis tengah barisnya.
import { BARA, LANGKAH, antara, bintangnya, dasar, detak, jepit, kabar, ke, kipasBaru, lanjut, membara, rata } from '../dekat/dasar.js'; export { BARA, LANGKAH };
const { min, max, abs, hypot, floor } = Math;
export const URUT = [['tusuk'], ['bakar'], ['siram']];

/* Semua angka membakar sate. Setelah mengubahnya: node tools/tes-resep.mjs sate */
export const JENIS = { dagingAyam: { matang: 1 }, dagingKambing: { matang: 0.88 }, dagingSapi: { matang: 0.92 } };
export const TUSUK = { n: 4, isi: 4, awal: -1.12, ujung: 1.06, dekat: 0.115, laju: 3.6, seret: 0.07 }, letakDaging = (j) => -0.56 + j * 0.42;
/** matang: laju di bara yang pas. celup: sekali saja, dan kecapnya mengilap waktu sisi itu menghadap bara. */
export const BAKAR = { awal: 0.74, dingin: 0.05, matang: 0.17, atas: 0.028, cukup: 0.82, lewat: 1.42, gosong: 0.17, panas: 0.12, redup: 0.25, kilap: 0.3, balik: 0.32, bolehCelup: 0.42, lamaCelup: 1.5, tarik: 0.7, hangus: 0.8 };
export const SIRAM = { x: 10, z: 4, l: 1.0, d: 0.52, r: 0.17, laju: 6.5, cukup: 0.88, saus: 9 }, petakSiram = (i) => ({ x: -SIRAM.l + ((i % SIRAM.x) + 0.5) * ((2 * SIRAM.l) / SIRAM.x), z: -SIRAM.d + (floor(i / SIRAM.x) + 0.5) * ((2 * SIRAM.d) / SIRAM.z) });

/** bekal: { daging, kacang: true kalau bumbunya kacang, bukan kecap }. */
export function mulai(benih = 7, { daging = 'dagingAyam', kacang = false } = {}) {
  const k = { ...dasar(benih, 'tusuk'), daging: JENIS[daging] ? daging : 'dagingAyam', kacang: !!kacang, tusuk: [], bara: BAKAR.awal, kipas: kipasBaru(), sate: [], celup: 0, sudahCelup: false, tarik: 0, siap: false, siapT: 0, bintang: 0, hangus: false, saus: Array(SIRAM.x * SIRAM.z).fill(0), sisa: 1, tuang: null, catatan: { lama: 0, meleset: 0, gulir: 0 } };
  for (let i = 0; i < TUSUK.n; i++) { k.tusuk.push({ x: TUSUK.awal, z: 0, kena: 0, seret: 0, jadi: false, mental: 0, daging: Array.from({ length: TUSUK.isi }, (_, j) => antara(k, 0.05, 0.17) * (((i + j) % 2) * 2 - 1)) }); k.sate.push({ bawah: 0, balik: -1, oles: 0, panas: [0.9, 1.1, 1.05, 0.88][i] * antara(k, 0.95, 1.05), sisi: [0, 1].map(() => ({ matang: 0, kilap: 0, gosong: 0 })) }); } return k;
}
export const kini = (k) => k.tusuk.findIndex((q) => !q.jadi);
export function ukur(k) { const S = k.sate.flatMap((q) => q.sisi); return { matang: rata(S.map((s) => min(1, s.matang / BAKAR.cukup))), kurang: min(...S.map((s) => s.matang / BAKAR.cukup)), kilap: rata(S.map((s) => s.kilap)), gosong: rata(S.map((s) => s.gosong)), saus: k.saus.filter((v) => v >= 0.5).length / k.saus.length }; }
export function hasil(k) {
  const u = ukur(k), nilai = 0.42 * u.matang ** 1.5 + 0.28 * min(1, u.kilap / 0.7) + 0.22 * min(1, u.saus / 0.8) + 0.08 * (1 - min(1, k.catatan.meleset / 5)) - 1.3 * u.gosong, bintang = k.hangus ? 0 : bintangnya(nilai, [0.6, 0.88]), kata = [];
  if (!bintang) kata.push('hangus'); else { if (u.gosong > 0.07) kata.push('gosong'); if (u.matang < 0.86) kata.push('mentah'); if (u.kilap < 0.4) kata.push('polos'); if (u.saus < 0.55) kata.push('siram'); if (!kata.length) kata.push('pas'); } return { bintang, nilai, kata, daging: k.daging, kacang: k.kacang, ...u };
}
export function saran(k) {
  const l = k.langkah; if (l === 'tusuk') return kini(k) < 0 ? 'diam' : 'tusuk'; if (l === 'siram') return k.beres ? 'diam' : 'siram'; if (k.beres || k.celup) return 'diam'; const u = ukur(k), S = k.sate;
  if (k.bara < 0.4) return 'kipas'; if (k.siap) return 'tarik'; if (!k.sudahCelup && S.every((q) => q.balik < 0 && q.sisi.every((s) => s.matang > BAKAR.bolehCelup))) return 'celup'; if (S.some((q) => perluBalik(k, q))) return 'gulir'; return k.bara > 0.98 ? 'kepanasan' : 'tunggu';
}
/** Sisi bawahnya sudah cukup, sedangkan sisi atasnya belum. */
export const perluBalik = (k, q) => { if (q.balik >= 0) return false; const b = q.sisi[q.bawah], a = q.sisi[1 - q.bawah], cukup = k.sudahCelup ? BAKAR.cukup : BAKAR.bolehCelup + 0.12; if (k.sudahCelup && b.kilap > 0.66 && b.matang > cukup && a.kilap < 0.55) return true; return b.matang > cukup && a.matang < b.matang - 0.12 && (a.matang < cukup || a.matang < BAKAR.cukup); };
/* m: tusuk { x, z }: ujung jari di baris yang sedang ditusuk. gulir: urutan tusuk yang gagangnya disapu jari, boleh beberapa. celup: mangkuk kecapnya diketuk. kipas: letak kipas dari kiri ke kanan. tarik: 0 sampai 1, semua gagang ditarik ke bawah. siram { x, z } di piring. cukup: tombol selesai. */
export function maju(k, m = {}, dt = LANGKAH) { if (!detak(k, dt)) return; k.catatan.lama += dt; const l = k.langkah; if (l === 'tusuk') tusuk(k, m, dt); if (l === 'bakar') bakar(k, m, dt); if (l === 'siram') siram(k, m, dt); }
/* Ujung tusuknya mengejar jari. Daging yang tidak segaris tidak tertembus, jadi jarinya harus berkelok sedikit. */
function tusuk(k, m, dt) {
  const q = k.tusuk[kini(k)]; if (!q) { lanjut(k, dt, 0.9, 'bakar'); return; } q.mental = max(0, q.mental - dt); q.seret = max(0, q.seret - dt); if (!m.tusuk || k.lama < 0.3) { if (!q.kena) { q.x += (TUSUK.awal - q.x) * min(1, dt * 7); q.z *= 1 - min(1, dt * 6); } return; }
  q.z += (jepit(m.tusuk.z, -0.3, 0.3) - q.z) * min(1, dt * 24); if (q.seret) return; const dasar = q.kena ? letakDaging(q.kena - 1) : TUSUK.awal, mau = jepit(m.tusuk.x, dasar, TUSUK.ujung); let x = q.x + jepit(mau - q.x, -TUSUK.laju * dt, TUSUK.laju * dt);
  if (q.kena < TUSUK.isi) { const p = letakDaging(q.kena) - 0.13; if (x >= p) { if (abs(q.z - q.daging[q.kena]) < TUSUK.dekat) { q.seret = TUSUK.seret; kabar(k, 'jleb', { i: kini(k), j: q.kena }); q.kena++; } else { x = p - 0.01; if (!q.mental) { q.mental = 0.55; k.catatan.meleset++; kabar(k, 'meleset', { i: kini(k), j: q.kena }); } } } }
  q.x = x; if (q.kena === TUSUK.isi && q.x >= letakDaging(TUSUK.isi - 1) + 0.3) { q.jadi = true; const n = k.tusuk.filter((t) => t.jadi).length; kabar(k, 'setusuk', { n }); if (n === TUSUK.n) kabar(k, 'semuaTusuk'); }
}
function bakar(k, m, dt) {
  membara(k, m.kipas, dt, BAKAR); if (k.beres) { lanjut(k, dt, 0.9, 'siram'); return; } const J = JENIS[k.daging], api = k.lama > 0.5 && !k.celup;
  if (k.celup) { const lalu = k.celup; k.celup += dt / BAKAR.lamaCelup; if (lalu < 0.5 && k.celup >= 0.5) for (const q of k.sate) q.oles = 1; if (k.celup >= 1) { k.celup = 0; kabar(k, 'mendarat'); } } else if (m.celup && !k.sudahCelup && k.lama > 0.6) { k.celup = 1e-6; k.sudahCelup = true; kabar(k, 'dicelup'); }
  for (const i of m.gulir || []) { const q = k.sate[i]; if (q && q.balik < 0 && !k.celup && k.lama > 0.4) { q.balik = 0; k.catatan.gulir++; kabar(k, 'gulir', { i }); } }
  for (const q of k.sate) { if (q.balik >= 0) { q.balik += dt / BAKAR.balik; if (q.balik >= 1) { q.balik = -1; q.bawah = 1 - q.bawah; } continue; } if (!api || k.bara < BAKAR.redup) continue; const p = k.bara * q.panas, b = q.sisi[q.bawah], a = q.sisi[1 - q.bawah]; b.matang = min(2.2, b.matang + BAKAR.matang * J.matang * p * 1.3 * dt); a.matang = min(2.2, a.matang + BAKAR.atas * p * dt); if (q.oles) b.kilap = min(1, b.kilap + BAKAR.kilap * p * dt); if (b.matang > BAKAR.lewat) b.gosong = min(1, b.gosong + BAKAR.gosong * p * dt); if (k.bara > 0.96) b.gosong = min(1, b.gosong + BAKAR.panas * (k.bara - 0.9) * 4 * dt * (b.matang > 0.5 ? 1 : 0.3)); }
  const u = ukur(k), siap = u.matang > 0.96 && (k.sudahCelup ? u.kilap > 0.5 : false); if (siap && !k.siap) { k.siap = true; k.siapT = k.t; kabar(k, 'siap'); } k.bintang = siap ? bintangnya(0.42 * u.matang ** 1.5 + 0.28 * min(1, u.kilap / 0.7) + 0.3 - 1.3 * u.gosong, [0.6, 0.85]) : 0; if (rata(k.sate.map((q) => max(q.sisi[0].gosong, q.sisi[1].gosong))) > BAKAR.hangus) { k.hangus = true; kabar(k, 'hangus'); selesaikan(k); return; }
  k.tarik += ((m.tarik || 0) - k.tarik) * min(1, dt * 18); if (k.tarik < 0.2) k.tolak = false; if (k.tarik > BAKAR.tarik && !k.tolak && !k.celup) { if (u.matang < 0.62) { k.tolak = true; kabar(k, 'belumMatang'); } else { k.beres = 1e-6; k.sate.forEach((q) => { if (q.balik >= 0) { q.balik = -1; q.bawah = 1 - q.bawah; } }); kabar(k, 'angkatSate'); } }
}
function siram(k, m, dt) {
  if (k.beres) { if ((k.beres += dt) > 0.9) selesaikan(k); return; } const p = k.sisa > 0 && k.lama > 0.55 ? m.siram : null; if (p) { if (!k.tuang) { k.tuang = { x: p.x, z: p.z }; kabar(k, 'menuang'); } const dx = p.x - k.tuang.x, dz = p.z - k.tuang.z, n = max(1, Math.ceil(hypot(dx, dz) / 0.08)); for (let s = 1; s <= n; s++) { const x = k.tuang.x + (dx * s) / n, z = k.tuang.z + (dz * s) / n; k.saus.forEach((v, i) => { const c = petakSiram(i), d = hypot(c.x - x, c.z - z); if (d < SIRAM.r) k.saus[i] = min(1, v + (1.2 - d / SIRAM.r) * ((SIRAM.laju * dt) / n + (hypot(dx, dz) / n) * 3.2)); }); } k.tuang = { x: p.x, z: p.z }; k.sisa = max(0, k.sisa - dt / SIRAM.saus); } else k.tuang = null;
  if (m.cukup || ukur(k).saus >= SIRAM.cukup || k.sisa <= 0) { k.tuang = null; k.beres = 1e-6; kabar(k, 'tersiram', { rata: ukur(k).saus >= 0.8 }); }
}
function selesaikan(k) { k.selesai = true; kabar(k, 'selesai', { bintang: hasil(k).bintang }); }
