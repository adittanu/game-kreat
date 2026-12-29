// Aturan membuat sambal ulek, terpisah dari gambar. maju() dipanggil 60 kali sedetik.
// Urutannya: petik tangkai cabainya, ulek, lalu bumbui sambil dicicip. Letak di cobek dihitung dari tengahnya, dan tepinya berjarak 1.
import { LANGKAH, antara, bintangnya, dasar, detak, jepit, kabar, ke, lanjut, rata } from '../dekat/dasar.js'; export { LANGKAH };
const { min, max, hypot, abs, cos, sin } = Math;
export const URUT = [['petik'], ['ulek'], ['bumbui']];

/* Semua angka membuat sambal. Setelah mengubahnya: node tools/tes-resep.mjs sambal */
export const TAMBAHAN = ['tomat', 'bawang', 'limau', 'kacang'], CABAI = 5;
/** Banyaknya potongan tiap bahan di cobek, dan besarnya. Limau tidak ikut diulek, hanya menambah rasa asam. */
export const ISI = { cabai: { n: 1, besar: 1 }, terasi: { n: 1, besar: 0.8 }, tomat: { n: 2, besar: 1.25 }, bawang: { n: 2, besar: 0.85 }, kacang: { n: 4, besar: 0.6 } };
/** pecah: halusnya saat potongannya terbelah dua. muncrat: laju ulekan yang membuat sambalnya muncrat, kalau secepat itu terus selama ngebut detik. */
export const ULEK = { raih: 0.38, kuat: 0.66, pecah: 0.4, muncrat: 5.6, ngebut: 0.35, cepat: 7 };
/** pas: rasa yang enak untuk ketiganya. laju: taburan per detik selama mangkuknya ditahan. saling: tiap taburan menutupi rasa lain, lebih banyak kalau rasa itu sudah kuat. penuh: rasa yang sudah kuat naiknya lebih pelan. */
export const RASA = ['asin', 'manis', 'asam'], CICIP = { pas: [0.4, 0.64], tengah: 0.52, laju: 0.3, saling: 0.12, tutup: 0.85, penuh: 0.6, tunggu: 0.5, lama: 1.25, sampai: 0.62 };

export function mulai(benih = 7, { tambah = [] } = {}) {
  const k = { ...dasar(benih, 'petik'), tambah: tambah.filter((j) => TAMBAHAN.includes(j)).slice(0, 3), cabai: Array.from({ length: CABAI }, (_, i) => ({ tarik: 0, copot: false, i })), isi: [], ulekan: { x: 0.45, z: 0.35, tekan: false, laju: 0 }, halus: 0, pedih: 0, rasa: {}, tabur: '', baru: 0, cicip: { t: 0, ke: 0, hasil: null, tunggu: 0 }, catatan: { lama: 0, muncrat: 0, lewat: 0, cicip: 0 } };
  k.rasa = { asin: antara(k, 0.08, 0.24), manis: antara(k, 0.1, 0.26) + (k.tambah.includes('tomat') ? 0.06 : 0) + (k.tambah.includes('kacang') ? 0.05 : 0), asam: antara(k, 0.06, 0.2) + (k.tambah.includes('limau') ? 0.3 : 0) + (k.tambah.includes('tomat') ? 0.06 : 0) }; return k;
}
/** Rasa yang paling jauh dari enak: { apa, kurang, jauh }, atau null kalau semuanya sudah pas. */
export function terasa(k) { let b = null; for (const r of RASA) { const v = k.rasa[r], [a, c] = CICIP.pas, jauh = v < a ? a - v : v > c ? v - c : 0; if (jauh > (b?.jauh || 0)) b = { apa: r, kurang: v < a, jauh }; } return b; }
/** Yang ditambahkan supaya rasanya mendekati pas. Rasa yang kelebihan ditutupi rasa lain yang paling sedikit. */
export function obatnya(k, h = k.cicip.hasil) { if (!h) return ''; if (h.kurang) return h.apa; return RASA.filter((r) => r !== h.apa).sort((a, b) => k.rasa[a] - k.rasa[b])[0]; }
export function hasil(k) {
  const b = terasa(k), nilai = 1 - 0.17 * k.catatan.lewat - 0.05 * max(0, k.catatan.cicip - 7) - 0.1 * max(0, k.catatan.muncrat - 1) - (b ? 0.18 + b.jauh * 1.6 : 0), bintang = bintangnya(nilai, [0.6, 0.84]), kata = []; if (b) kata.push(`${b.kurang ? 'kurang' : 'terlalu'}_${b.apa}`); if (k.catatan.lewat > 1) kata.push('lewat'); if (k.catatan.muncrat > 2) kata.push('muncrat'); if (!kata.length) kata.push('pas'); return { bintang, nilai, kata, tambah: k.tambah };
}
export function saran(k) {
  const l = k.langkah; if (l === 'petik') return k.cabai.every((c) => c.copot) ? 'tunggu' : 'petik'; if (l === 'ulek') return k.beres ? 'tunggu' : k.pedih > 0 ? 'pelan' : 'ulek'; if (k.beres) return 'tunggu'; if (k.tabur) return `tabur_${k.tabur}`; const h = k.cicip.hasil; if (!h || k.cicip.t || k.cicip.tunggu) return 'cicip'; return `${h.kurang ? 'kurang' : 'terlalu'}_${h.apa}`;
}
/* m: tarik { i, nilai }: tangkai cabai ke-i ditarik, 1 berarti copot. ulek { x, z } di cobek selama ditekan. tabur: 'asin', 'manis', atau 'asam' selama mangkuknya ditahan. cukup: tombol selesai. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (!detak(k, dt)) return; k.catatan.lama += dt; const l = k.langkah;
  if (l === 'petik') {
    k.cabai.forEach((c, i) => { if (c.copot) return; const v = m.tarik?.i === i ? jepit(m.tarik.nilai, 0, 1.2) : 0; c.tarik += (v - c.tarik) * min(1, dt * (v ? 26 : 10)); if (c.tarik >= 0.94) { c.copot = true; c.tarik = 1; const n = k.cabai.filter((q) => q.copot).length; kabar(k, 'copot', { i, n }); } });
    if (k.cabai.every((c) => c.copot)) { if (!k.beres) isikan(k); lanjut(k, dt, 1.0, 'ulek'); }
  }
  if (l === 'ulek') ulek(k, m, dt); if (l === 'bumbui') bumbui(k, m, dt);
}
function isikan(k) { const masuk = [...Array(CABAI).fill('cabai'), 'terasi', ...k.tambah.filter((j) => ISI[j]).flatMap((j) => Array(ISI[j].n).fill(j))]; masuk.forEach((j, i) => { const a = i * 2.39996, r = 0.18 + 0.34 * ((i * 0.37) % 1); k.isi.push({ j, x: cos(a) * r, z: sin(a) * r, halus: 0, besar: ISI[j].besar, putar: a, belah: false }); }); }
/* Potongan di bawah ulekan jadi halus, lalu terbelah dan kabur ke pinggir. Dinding cobeknya mengembalikannya ke tengah. */
function ulek(k, m, dt) {
  const u = k.ulekan; u.tekan = !!m.ulek && !k.beres; let jalan = 0; if (u.tekan && k.lama > 0.2) { const r = hypot(m.ulek.x, m.ulek.z), f = r > 0.68 ? 0.68 / r : 1, dx = m.ulek.x * f - u.x, dz = m.ulek.z * f - u.z, d = hypot(dx, dz), g = min(1, (ULEK.cepat * dt) / max(d, 1e-6)); u.x += dx * g; u.z += dz * g; jalan = d * g; } u.laju += (jalan / dt - u.laju) * min(1, dt * 9);
  k.pedih = max(0, k.pedih - dt); u.ngebut = u.laju > ULEK.muncrat ? (u.ngebut || 0) + dt : 0; if (u.ngebut > ULEK.ngebut && !k.pedih && !k.beres) { u.ngebut = 0; k.pedih = 1.1; k.catatan.muncrat++; kabar(k, 'muncrat', { x: u.x, z: u.z }); } const baru = [];
  for (const q of k.isi) {
    const dx = q.x - u.x, dz = q.z - u.z, d = hypot(dx, dz); if (u.tekan && d < ULEK.raih) { const lama = q.halus; q.halus = min(1, q.halus + jalan * ULEK.kuat * (1.25 - d / ULEK.raih)); q.putar += jalan * 3; if (!q.belah && q.halus >= ULEK.pecah) { q.belah = true; q.besar *= 0.72; baru.push({ ...q, x: q.x + dz * 0.5 + 0.05, z: q.z - dx * 0.5 + 0.05, putar: q.putar + 2 }); kabar(k, 'pecah', { j: q.j, x: q.x, z: q.z }); } if (lama < 1 && q.halus >= 1) kabar(k, 'lumat', { j: q.j, x: q.x, z: q.z }); const e = max(d, 0.03), f = (ULEK.raih - d) * 6 * dt * min(1.2, u.laju) * (1 - q.halus * 0.6); q.x += (dx / e) * f; q.z += (dz / e) * f; }
    const r = hypot(q.x, q.z); if (r > 0.1) { const f = 1 - min(1, (r > 0.6 ? 4.5 : 0.45) * dt); q.x *= f; q.z *= f; }
  } k.isi.push(...baru); k.halus = rata(k.isi.map((q) => q.halus)); if (k.beres) lanjut(k, dt, 0.8, 'bumbui'); else if (k.halus >= 0.95 && k.isi.every((q) => q.halus > 0.7)) { k.beres = 1e-6; kabar(k, 'lembut'); }
}
/* Yang ditahan ditaburkan sedikit demi sedikit. Begitu dilepas, sambalnya dicicip sendiri dan rasanya dikatakan. */
function bumbui(k, m, dt) {
  const C = k.cicip; if (k.beres) { if ((k.beres += dt) > 1.0) selesaikan(k); return; } if (m.cukup && k.catatan.cicip) { k.beres = 1e-6; return; }
  if (C.t) { C.t += dt / CICIP.lama; if (!C.sudah && C.t >= CICIP.sampai) { C.sudah = true; C.hasil = terasa(k); k.catatan.cicip++; if (C.hasil && !C.hasil.kurang && k.baru) k.catatan.lewat++; k.baru = 0; kabar(k, 'cicip', C.hasil ? { ...C.hasil } : { apa: 'pas' }); } if (C.t >= 1) { C.t = 0; C.sudah = false; if (!C.hasil) { k.beres = 1e-6; kabar(k, 'mantap'); } } return; }
  const j = RASA.includes(m.tabur) && k.lama > 0.4 ? m.tabur : ''; if (j && !k.tabur) kabar(k, 'menabur', { apa: j }); k.tabur = j; if (j) { const d = CICIP.laju * dt; k.baru += d; k.rasa[j] = min(1.2, k.rasa[j] + d * (k.rasa[j] > CICIP.tengah ? CICIP.penuh : 1)); for (const r of RASA) if (r !== j) k.rasa[r] = max(0.02, k.rasa[r] - d * (k.rasa[r] > CICIP.tengah ? CICIP.tutup : k.rasa[r] > CICIP.pas[0] + 0.03 ? CICIP.saling : 0)); C.tunggu = 1e-6; return; }
  if (C.tunggu || !k.catatan.cicip) { C.tunggu += dt; if (C.tunggu > CICIP.tunggu + (k.catatan.cicip ? 0 : 0.35)) { C.tunggu = 0; C.t = 1e-6; C.ke++; kabar(k, 'menyendok'); } }
}
function selesaikan(k) { k.selesai = true; kabar(k, 'selesai', { bintang: hasil(k).bintang }); }
