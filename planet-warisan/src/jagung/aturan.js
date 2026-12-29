// Aturan jagung bakar, terpisah dari gambar. maju() dipanggil 60 kali sedetik.
// Urutannya: kupas kelobotnya, gosok rambutnya, bakar sambil diputar, lalu pilih bumbunya dan oleskan. Jagungnya rebah: pangkalnya di x = -0,5 dan ujungnya di x = 0,5.
import { LANGKAH, acak, antara, bintangnya, dasar, detak, jepit, kabar, ke, lanjut, rata } from '../dekat/dasar.js'; export { LANGKAH };
const { min, max, abs, cos, exp, floor, PI } = Math, TAU = PI * 2;
export const URUT = [['kupas', 'rambut'], ['bakar'], ['pilih', 'oles']];

/* Semua angka jagung bakar. Setelah mengubahnya: node tools/tes-resep.mjs jagung */
export const RASA = ['mentega', 'pedas', 'keju'], KULIT = 4, RAMBUT = { u: 8, r: 0.12, kuat: 3.2 }, KUPAS = 0.8;
/** S: banyaknya sisi yang matang sendiri-sendiri. gesek: seberapa cepat putarannya berhenti kalau dilepas. angin: bara yang tiba-tiba membesar. hangus: banyaknya sisi yang jadi arang. */
export const S = 12, BAKAR = { matang: 0.42, cukup: 0.85, lewat: 1.42, gosong: 0.15, bara: 0.72, naik: 0.42, gesek: 2.2, cepat: 9, tarik: 0.7, hangus: 4, boleh: 0.6 }, ANGIN = { pertama: [4, 5.5], jeda: [5, 7.5], lama: 2.6 };
export const RUAS = 6, OLES = { r: 0.15, kuat: 5.5, putar: 1.25, cukup: 0.9 }, ruasX = (j) => -0.4 + (j / (RUAS - 1)) * 0.8;

export function mulai(benih = 7) {
  const k = { ...dasar(benih, 'kupas'), kulit: Array(KULIT).fill(0), rambut: Array(RAMBUT.u).fill(1), gosok: { x: 0, tekan: false, laju: 0 }, sudut: 0, laju: 0, sisi: Array.from({ length: S }, () => ({ m: 0, g: 0 })), bara: BAKAR.bara, angin: 0, anginLagi: 0, tarik: 0, siap: false, siapT: 0, bintang: 0, hangus: false, rasa: '', oles: Array(S * RUAS).fill(0), kuas: { x: 0, tekan: false, laju: 0 }, catatan: { lama: 0, letus: 0, angin: 0, putar: 0 } }; k.anginLagi = antara(k, ...ANGIN.pertama); return k;
}
/** Seberapa menghadap bara satu sisi: 1 tepat di bawah, 0 di samping dan di atas. */
export const hadap = (k, i) => max(0, cos((i / S) * TAU + k.sudut)) ** 1.5;
export function ukur(k) { const M = k.sisi.map((s) => min(1, s.m / BAKAR.cukup)); return { matang: rata(M), kurang: min(...M), gosong: rata(k.sisi.map((s) => s.g)), oles: k.oles.filter((v) => v >= 0.5).length / k.oles.length }; }
export function hasil(k) {
  const u = ukur(k), nilai = 0.5 * u.matang ** 1.4 + 0.2 * u.kurang + 0.3 * min(1, u.oles / 0.85) - 1.3 * u.gosong, bintang = k.hangus ? 0 : bintangnya(nilai, [0.6, 0.9]), kata = []; if (!bintang) kata.push('hangus'); else { if (u.gosong > 0.07) kata.push('gosong'); if (u.matang < 0.84) kata.push('mentah'); else if (u.kurang < 0.62) kata.push('belang'); if (u.oles < 0.6) kata.push('polos'); if (!kata.length) kata.push('pas'); } return { bintang, nilai, kata, rasa: k.rasa || RASA[0], ...u };
}
export function saran(k) {
  const l = k.langkah; if (l === 'kupas') return k.kulit.every((v) => v >= 1) ? 'diam' : 'kupas'; if (l === 'rambut') return k.beres ? 'diam' : 'rambut'; if (l === 'pilih') return k.rasa ? 'diam' : 'pilih'; if (l === 'oles') return k.beres ? 'diam' : 'oles'; if (k.beres) return 'diam'; if (k.siap) return 'tarik'; return k.angin > 0.15 ? 'angin' : 'putar';
}
/* m: kupas { i, nilai }: kelobot ke-i ditarik sejauh 0 sampai 1. gosok { x }: jari di atas jagung. putar: putaran jagungnya sejak langkah lalu, dalam radian. tarik: 0 sampai 1, gagangnya ditarik. pilih: urutan bumbunya. kuas { x }. cukup: tombol selesai. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (!detak(k, dt)) return; k.catatan.lama += dt; const l = k.langkah;
  if (l === 'kupas') { k.kulit.forEach((v, i) => { if (v >= 1) return; const mau = m.kupas?.i === i ? jepit(m.kupas.nilai) : 0; if (v >= KUPAS) { k.kulit[i] = min(1, v + dt * 4); if (k.kulit[i] >= 1) kabar(k, 'terkupas', { i, n: k.kulit.filter((q) => q >= 1).length }); } else { k.kulit[i] += (mau - v) * min(1, dt * (mau > v ? 20 : 7)); if (floor(v * 5) < floor(k.kulit[i] * 5)) kabar(k, 'sobek', { i }); } }); if (k.kulit.every((v) => v >= 1)) lanjut(k, dt, 0.45, 'rambut'); }
  if (l === 'rambut') { const u = k.gosok, ada = m.gosok && !k.beres && k.lama > 0.2; let jalan = 0; if (ada) { const x = jepit(m.gosok.x, -0.55, 0.55); jalan = u.tekan ? min(abs(x - u.x), 0.2) : 0; const a = u.tekan ? u.x : x; for (let i = 0; i < RAMBUT.u; i++) { const c = -0.42 + (i / (RAMBUT.u - 1)) * 0.84, d = max(0, min(a, x) - c, c - max(a, x)); if (k.rambut[i] > 0 && d < RAMBUT.r) { k.rambut[i] -= min(jalan, 0.2) * RAMBUT.kuat; if (k.rambut[i] <= 0) { k.rambut[i] = 0; kabar(k, 'rambutLepas', { i }); } } } u.x = x; } u.tekan = !!ada; u.laju += (jalan / dt - u.laju) * min(1, dt * 10); if (k.rambut.every((v) => v <= 0)) lanjut(k, dt, 0.75, 'bakar', k.beres ? '' : 'mulus'); }
  if (l === 'bakar') bakar(k, m, dt);
  if (l === 'pilih') { if (k.rasa) lanjut(k, dt, 0.5, 'oles'); else if (RASA[m.pilih] && k.lama > 0.5) { k.rasa = RASA[m.pilih]; kabar(k, 'pilihRasa', { i: m.pilih, rasa: k.rasa }); } }
  if (l === 'oles') oles(k, m, dt);
}
function bakar(k, m, dt) {
  if (k.beres) { lanjut(k, dt, 0.9, 'pilih'); return; } if (m.putar !== undefined) { const v = jepit(m.putar / dt, -BAKAR.cepat, BAKAR.cepat); k.laju += (v - k.laju) * min(1, dt * 26); } else k.laju *= exp(-BAKAR.gesek * dt); const d = k.laju * dt; k.sudut = (k.sudut + d) % TAU; const sektor = (TAU / S), lalu = floor(k.catatan.putar / sektor); k.catatan.putar += abs(d); if (floor(k.catatan.putar / sektor) > lalu) kabar(k, 'gelinding');
  // Angin danau membesarkan baranya sebentar. Yang terus diputar tetap aman.
  if (k.angin) { k.angin += dt / ANGIN.lama; if (k.angin >= 1) { k.angin = 0; k.anginLagi = antara(k, ...ANGIN.jeda); } } else if (k.lama > 0.5 && (k.anginLagi -= dt) <= 0) { k.angin = 1e-6; k.catatan.angin++; kabar(k, 'angin'); } k.bara = BAKAR.bara + BAKAR.naik * Math.sin(min(1, k.angin * 1.05) * PI) ** 0.7;
  if (k.lama > 0.5) k.sisi.forEach((s, i) => { const h = hadap(k, i) * k.bara; s.m = min(2.2, s.m + BAKAR.matang * h * dt); if (s.m > BAKAR.lewat && h > 0.05) s.g = min(1, s.g + BAKAR.gosong * h * dt * 2.4); if (h > 0.6 && s.m > 0.8 && s.g < 0.4 && acak(k) < dt * 0.5) { k.catatan.letus++; kabar(k, 'letus', { i, x: antara(k, -0.36, 0.36) }); } });
  const u = ukur(k), siap = u.matang > 0.93 && u.kurang > 0.72; if (siap && !k.siap) { k.siap = true; k.siapT = k.t; kabar(k, 'siap'); } k.bintang = u.matang > 0.7 ? bintangnya(0.5 * u.matang ** 1.4 + 0.2 * u.kurang + 0.3 - 1.3 * u.gosong, [0.6, 0.85]) : 0; if (k.sisi.filter((s) => s.g > 0.8).length >= BAKAR.hangus) { k.hangus = true; kabar(k, 'hangus'); selesaikan(k); return; }
  k.tarik += ((m.tarik || 0) - k.tarik) * min(1, dt * 18); if (k.tarik < 0.2) k.tolak = false; if (k.tarik > BAKAR.tarik && !k.tolak) { if (u.matang < BAKAR.boleh) { k.tolak = true; kabar(k, 'belumMatang'); } else { k.beres = 1e-6; k.angin = 0; k.bara = BAKAR.bara; kabar(k, 'angkatJagung'); } }
}
/* Jagungnya berputar sendiri pelan-pelan, jadi pemain cukup menyapu kuasnya ke kiri dan kanan. */
function oles(k, m, dt) {
  if (k.beres) { if ((k.beres += dt) > 1.15) selesaikan(k); return; } const u = k.kuas, ada = m.kuas && k.lama > 0.35; let jalan = 0; k.sudut = (k.sudut + OLES.putar * dt * (ada ? 1 : 0.35)) % TAU; if (ada) { const x = jepit(m.kuas.x, -0.5, 0.5), a = u.tekan ? u.x : x; jalan = abs(x - a); k.oles.forEach((v, i) => { const h = -cos((floor(i / RUAS) / S) * TAU + k.sudut), c = ruasX(i % RUAS), d = max(0, min(a, x) - c, c - max(a, x)); if (h > 0.55 && d < OLES.r) k.oles[i] = min(1, v + OLES.kuat * (1.15 - d / OLES.r) * dt); }); u.x = x; if (floor(k.t * 6) !== floor((k.t - dt) * 6) && jalan > 0.004) kabar(k, 'oles'); } u.tekan = !!ada; u.laju += (jalan / dt - u.laju) * min(1, dt * 10);
  if (m.cukup || ukur(k).oles >= OLES.cukup) { k.beres = 1e-6; kabar(k, 'tersaji', { rasa: k.rasa }); }
}
function selesaikan(k) { k.selesai = true; kabar(k, 'selesai', { bintang: hasil(k).bintang }); }
