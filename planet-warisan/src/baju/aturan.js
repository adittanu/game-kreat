// Aturan ganti baju, terpisah dari tampilan: yang dimiliki, yang dipakai, membeli, hadiah, dan komentar tetangga.
// s.baju = { pakai: { tempat: pakaian, '' kalau kosong }, warna: { pakaian: pilihan warnanya, juga kulit dan rambut }, punya: yang dibeli atau dihadiahkan, baru: hadiah yang belum dilihat, puji: pakaian yang sudah dikomentari tiap tetangga, hariPuji }.
import { BAJU, KULIT, PAKAIAN, WARNA_RAMBUT } from '../angka.js'; import { TETANGGA } from '../peta.js'; import { jarak } from '../ruang.js'; import { di } from '../tetangga/letak.js'; import { tingkatHati } from '../obrolan/aturan.js';
const { min, max, floor } = Math, angka = Number.isFinite;
export const JENIS = Object.keys(PAKAIAN), TEMPAT = ['rambut', 'kepala', 'atas', 'bawah', 'kaki', 'muka', 'badan', 'bawa'];
/** Pembagian lacinya. Kulit ikut di laci badan, dan yang ditempelkan ke badan jadi satu di laci tambahan. */
export const LACI = { badan: ['rambut'], kepala: ['kepala'], atas: ['atas'], bawah: ['bawah'], kaki: ['kaki'], tambah: ['muka', 'badan', 'bawa'] }, isiLaci = (l) => JENIS.filter((j) => LACI[l].includes(PAKAIAN[j].di)), laciNya = (j) => Object.keys(LACI).find((l) => LACI[l].includes(PAKAIAN[j].di));
export const AWAL = { rambut: 'pendek', kepala: 'caping', atas: 'garis', bawah: 'kolor', kaki: 'jepit', muka: '', badan: 'selempang', bawa: '' };
/** Yang tidak boleh kosong. Tempat lainnya bisa dilepas, dan kaki yang kosong berarti nyeker. */
export const WAJIB = ['rambut', 'atas', 'bawah'];
export const awal = () => ({ pakai: { ...AWAL }, warna: { kulit: 2, rambut: 0 }, punya: {}, baru: [], puji: TETANGGA.map(() => []), hariPuji: TETANGGA.map(() => 0) });
const bawaan = (j) => !PAKAIAN[j].harga && !PAKAIAN[j].hadiah;
export const punya = (s, j) => bawaan(j) || !!s.baju.punya[j];
/** Simpanan yang dibaca dari HP dibersihkan: pakaian yang tidak dikenal, salah tempat, atau belum dimiliki diganti yang awal. */
export function rapikan(b) {
  b.punya = Object.fromEntries(Object.keys(b.punya).filter((j) => PAKAIAN[j] && !bawaan(j) && b.punya[j]).map((j) => [j, true])); for (const t of TEMPAT) { const j = b.pakai[t]; if (j === '' && !WAJIB.includes(t)) continue; if (PAKAIAN[j]?.di !== t || !(bawaan(j) || b.punya[j])) b.pakai[t] = AWAL[t]; } b.pakai = Object.fromEntries(TEMPAT.map((t) => [t, b.pakai[t]]));
  b.warna = Object.fromEntries(Object.entries(b.warna).filter(([j, n]) => angka(n) && pilihan(j).length > 1).map(([j, n]) => [j, max(0, min(pilihan(j).length - 1, floor(n)))])); b.warna = { kulit: 2, rambut: 0, ...b.warna }; b.baru = (Array.isArray(b.baru) ? b.baru : []).filter((j) => b.punya[j]); b.puji = TETANGGA.map((_, i) => (Array.isArray(b.puji[i]) ? [...new Set(b.puji[i].filter((j) => PAKAIAN[j]))] : [])); return b;
}

/* Warna. Semua gaya rambut berbagi satu warna, jadi pilihannya disimpan dengan nama 'rambut'. */
export const kunciWarna = (j) => (PAKAIAN[j]?.di === 'rambut' ? 'rambut' : j);
export const pilihan = (j) => (j === 'kulit' ? KULIT.map((w) => [w]) : j === 'gundul' ? [] : kunciWarna(j) === 'rambut' || j === 'rambut' ? WARNA_RAMBUT.map((w) => [w]) : PAKAIAN[j]?.warna || []);
export const warnaKe = (s, j) => min(s.baju.warna[kunciWarna(j)] || 0, max(0, pilihan(j).length - 1));
export function warnai(s, j, ke) { if (!pilihan(j)[ke]) return false; s.baju.warna[kunciWarna(j)] = ke; return true; }
/** Yang terlihat sekarang, siap digambar: { kulit, rambut: [gaya, warna], kepala: [pakaian, [warna]] atau null, ... }. coba: pakaian yang sedang dicoba tanpa dibeli, menurut tempatnya. */
export function tampilan(s, coba = {}) { const h = { kulit: KULIT[warnaKe(s, 'kulit')] }; for (const t of TEMPAT) { const j = coba[t] ?? s.baju.pakai[t]; h[t] = j ? [j, t === 'rambut' ? WARNA_RAMBUT[warnaKe(s, 'rambut')] : pilihan(j)[warnaKe(s, j)]] : null; } return h; }
/** Pakaian waktu pertama datang ke planet ini, dipakai cerita pembuka. */
export const tampilanAwal = () => tampilan({ baju: awal() });

/* Memakai dan membeli */
export function pakai(s, j) { if (!PAKAIAN[j] || !punya(s, j)) return false; s.baju.pakai[PAKAIAN[j].di] = j; return true; }
export function lepas(s, tempat) { if (WAJIB.includes(tempat) || !s.baju.pakai[tempat]) return false; s.baju.pakai[tempat] = ''; return true; }
/** Membeli lalu langsung memakainya. */
export function beli(s, j) { const h = PAKAIAN[j]?.harga; if (!h || punya(s, j) || s.uang < h) return false; s.uang -= h; s.baju.punya[j] = true; return pakai(s, j); }
/** Pakaian acak dari yang sudah dimiliki. r: pengacak 0 sampai 1. Kulit dan rambut tidak ikut, karena itu bagian dari orangnya. */
export function acak(s, r = Math.random) { const pilih = (d) => d[floor(r() * d.length)]; for (const t of TEMPAT) { if (t === 'rambut') continue; const ada = JENIS.filter((j) => PAKAIAN[j].di === t && punya(s, j)); if (!WAJIB.includes(t) && t !== 'kaki') ada.push('', ...(t === 'kepala' ? [] : [''])); const j = pilih(ada) ?? ''; s.baju.pakai[t] = j; if (j) warnai(s, j, floor(r() * pilihan(j).length)); } }

/* Hadiah */
/** Sudah sejauh mana satu hadiah: [sekarang, yang dibutuhkan]. */
export function kemajuan(s, j) {
  const h = PAKAIAN[j].hadiah; if (h.hati) return [tingkatHati(s, h.hati[0]), h.hati[1]]; if (h.ikan) return [Object.keys(s.ikan).filter((i) => i !== 'sandal').length, h.ikan]; if (h.sandal) return [s.ikan.sandal?.kali || 0, h.sandal]; if (h.masak) return [s.resep[h.masak]?.terbaik || 0, 3]; if (h.bulan) return [s.bulan.kali, h.bulan]; return [s.musim.hitung[h.musim[0]], h.musim[1]];
}
/** Hadiah yang syaratnya baru terpenuhi langsung masuk lemari. Mengembalikan daftarnya. */
export function terimaHadiah(s) { const h = JENIS.filter((j) => { if (!PAKAIAN[j].hadiah || s.baju.punya[j]) return false; const [kini, perlu] = kemajuan(s, j); return kini >= perlu; }); for (const j of h) { s.baju.punya[j] = true; s.baju.baru.push(j); } return h; }
export function sudahDilihat(s, j) { const i = s.baju.baru.indexOf(j); if (i < 0) return false; s.baju.baru.splice(i, 1); return true; }

/* Komentar tetangga. Yang dikomentari pakaian yang belum pernah dia lihat, dan hadiah darinya sendiri didahulukan. */
const MENCOLOK = ['atas', 'kepala', 'bawa', 'bawah', 'muka', 'badan', 'kaki'];
export function pujian(s) {
  const b = s.baju; for (let i = 0; i < TETANGGA.length; i++) { if (b.hariPuji[i] === s.hari || jarak(s.orang.n, di(s, i)) > BAJU.lihat) continue; const baru = MENCOLOK.map((t) => b.pakai[t]).filter((j) => j && !Object.values(AWAL).includes(j) && !b.puji[i].includes(j)), j = baru.find((x) => PAKAIAN[x].hadiah?.hati?.[0] === i) || baru[0]; if (j) return { i, j }; } return null;
}
/** Mencatat komentarnya. Mengembalikan true kalau hatinya ikut bertambah. */
export function terimaPuji(s, { i, j }) { const b = s.baju; b.puji[i].push(j); b.hariPuji[i] = s.hari; if (b.puji[i].length > BAJU.puji) return false; s.suka[i]++; return true; }
