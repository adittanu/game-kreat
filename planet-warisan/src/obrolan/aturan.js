// Obrolan dengan tetangga, terpisah dari tampilan. Isinya di kata.js: tiap cerita punya beberapa simpul, dan tiap simpul berakhir, lanjut ke simpul lain, atau memberi pilihan.
// Akibatnya baru masuk ke planet setelah obrolannya selesai, jadi yang ditutup di tengah jalan bisa diulang tanpa dapat dobel.
import { CERITA } from './kata.js';
/** Hati yang dibutuhkan untuk naik tingkat. Sepiring nasi goreng memberi satu sampai tiga. */
export const TINGKAT_HATI = [2, 7, 15, 28, 45];
export const tingkatHati = (s, i) => TINGKAT_HATI.filter((n) => s.suka[i] >= n).length;
/** Yang pernah dikerjakan pemain, dipakai syarat `pernah`. */
const PERNAH = { masak: (s) => !!s.resep.nasgor, mancing: (s) => s.catatan.mancing > 0, basah: (s) => s.catatan.kenaJemuran > 0 };
export const SYARAT = ['hari', 'hati', 'setelah', 'ingat', 'tas', 'pernah'];
/** Benar kalau semua syaratnya terpenuhi. */
export function cukup(s, i, y = {}) {
  const o = s.obrolan; return !(s.hari < (y.hari || 0) || tingkatHati(s, i) < (y.hati || 0) || (y.setelah && !o.selesai[y.setelah]) || (y.pernah && !PERNAH[y.pernah](s))) && Object.entries(y.ingat || {}).every(([k, v]) => o.ingat[k] === v) && Object.entries(y.tas || {}).every(([k, v]) => (s.tas[k] || 0) >= v);
}
/** Cerita yang belum pernah didengar dari satu tetangga, atau null. Satu tetangga paling banyak satu cerita sehari, supaya selalu ada yang ditunggu besok. */
export const ceritaBaru = (s, i) => (s.obrolan.hari[i] === s.hari || s.jemuran[i]?.marah ? null : CERITA.find((c) => c.siapa === i && !s.obrolan.selesai[c.id] && cukup(s, i, c.syarat)) || null);
/** Tetangga yang sebaiknya didatangi hari ini, atau -1. Hanya yang menyimpan cerita berisi bahan masakan (`bekal`), atau yang belum kenalan sebelum itu. Paling banyak satu sehari. */
export function ajakan(s) { if (s.hari < 3 || s.obrolan.hari.includes(s.hari)) return -1; for (const b of CERITA) if (b.bekal && !s.obrolan.selesai[b.id]) { const c = ceritaBaru(s, b.siapa); if (c && (c === b || c.id === b.syarat.setelah)) return b.siapa; } return -1; }
export function mulai(s, cerita) { const awal = cerita.awal.find(([, y]) => cukup(s, cerita.siapa, y))[0]; return { cerita, kini: awal, akibat: cerita.simpul[awal].akibat ? [cerita.simpul[awal].akibat] : [] }; }
export const simpul = (k) => k.cerita.simpul[k.kini];
/** Memilih jawaban ke-n, atau lanjut kalau tidak ada pilihannya. Mengembalikan false kalau obrolannya sudah habis. */
export function jawab(k, n = 0) { const q = simpul(k), p = q.pilih ? q.pilih[n] : { ke: q.ke }; if (!p?.ke) return false; if (p.akibat) k.akibat.push(p.akibat); k.kini = p.ke; const a = simpul(k).akibat; if (a) k.akibat.push(a); return true; }
export const tamat = (k) => { const q = simpul(k); return !q.pilih && !q.ke; };
/** Dijalankan tes: tujuan yang tidak ada, simpul yang tidak pernah didatangi, obrolan yang tidak bisa selesai, dan syarat yang salah tulis. */
export function periksa(semua = CERITA) {
  const salah = [], id = new Set(semua.map((c) => c.id)), ingat = {}; for (const c of semua) for (const q of Object.values(c.simpul)) for (const a of [q.akibat, ...(q.pilih || []).map((p) => p.akibat)]) for (const [k, v] of Object.entries(a?.ingat || {})) (ingat[k] ||= []).push(v);
  if (id.size !== semua.length) salah.push('ada id cerita yang kembar'); const syarat = (c, y = {}) => { for (const k in y) if (!SYARAT.includes(k)) salah.push(`${c.id}: syarat ${k} tidak dikenal`); if (y.setelah && !id.has(y.setelah)) salah.push(`${c.id}: menunggu ${y.setelah} yang tidak ada`); if (y.pernah && !PERNAH[y.pernah]) salah.push(`${c.id}: pernah ${y.pernah} tidak dikenal`); for (const [k, v] of Object.entries(y.ingat || {})) if (!ingat[k]?.includes(v)) salah.push(`${c.id}: ${k} tidak pernah jadi ${v}`); };
  for (const c of semua) {
    syarat(c, c.syarat); for (const [n, y] of c.awal) { syarat(c, y); if (!c.simpul[n]) salah.push(`${c.id}: awal ${n} tidak ada`); } if (c.awal.at(-1)[1]) salah.push(`${c.id}: awal terakhir harus tanpa syarat`); const ke = (n) => { const q = c.simpul[n]; return q?.pilih ? q.pilih.map((p) => p.ke) : q?.ke ? [q.ke] : []; };
    for (const n in c.simpul) { for (const t of ke(n)) if (!c.simpul[t]) salah.push(`${c.id}.${n}: tujuan ${t} tidak ada`); if (c.simpul[n].pilih && c.simpul[n].ke) salah.push(`${c.id}.${n}: punya pilihan dan tujuan sekaligus`); } const sampai = new Set(), jelajah = (n) => { if (!c.simpul[n] || sampai.has(n)) return; sampai.add(n); ke(n).forEach(jelajah); }; c.awal.forEach(([n]) => jelajah(n)); for (const n in c.simpul) if (!sampai.has(n)) salah.push(`${c.id}.${n}: tidak pernah didatangi`);
    const bisa = new Set(Object.keys(c.simpul).filter((n) => !ke(n).length)); for (let ulang = true; ulang;) { ulang = false; for (const n in c.simpul) if (!bisa.has(n) && ke(n).some((t) => bisa.has(t))) { bisa.add(n); ulang = true; } } for (const n in c.simpul) if (!bisa.has(n)) salah.push(`${c.id}.${n}: tidak bisa selesai`);
  } return salah;
}
