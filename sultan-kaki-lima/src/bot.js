// Bot. Hanya membaca pandangan(s) dari aturan.js, jadi yang dia tahu sama dengan yang diketahui pemain.
import { SUIT, biayaNaik, dilewati, hargaJajan, hargaLewat, jamRamai, milik, nilaiLapak, tujuan } from './aturan.js';
import { PAPAN, sisi } from './papan.js';

// Perkiraan uang yang masuk dari satu tingkat tambahan sampai pasar tutup.
function hasilNaik(v, n) {
  const A = v.A, k = v.kotak[n], tambah = PAPAN[n].harga * (A.jajan[k.tingkat + 1] - A.jajan[k.tingkat]); let j = 0;
  for (let r = v.ronde; r <= A.ronde; r++) j += (r > A.ronde - A.ramai ? 2 : 1) * tambah * (A.omzet + (r > v.ronde ? 0.13 : 0)); return j;
}
function nilaiKotak(v, i, n) {
  const p = v.pemain[i], k = v.kotak[n], j = PAPAN[n].jenis;
  if (j === 'lapak') {
    if (k.milik !== null && k.milik !== i) return p.permen >= v.A.permen ? -3 : -hargaJajan(v, n);
    const b = biayaNaik(v, n); return p.uang < b ? 0 : hasilNaik(v, n) + 0.15 * b - (p.uang - b < 15 ? 4 : 0);
  }
  return { gapura: 0, parkir: -v.A.parkir, arisan: 0, bianglala: v.ronde < v.A.ronde ? 14 : 0, kejutan: 4 }[j];
}
// sifat: { jeli: 0..1 seberapa sering memilih yang terbaik, nekat: tambahan keberanian saat razia, dalam ribuan rupiah }
export const SIFAT = { lis: { jeli: 0.75, nekat: -8 }, bagyo: { jeli: 0.85, nekat: 0 }, udin: { jeli: 0.6, nekat: 18 }, kos: { jeli: 0.8, nekat: 6 } };
export function pikirkan(v, i, sifat, acak) {
  if (v.tahap === 'suit') return SUIT[Math.floor(acak() * 3)];
  if (v.tahap === 'razia') {
    if (sifat.razia) return sifat.razia; let nekat = 0, kabur = 0;
    for (const n of milik(v, i)) { const k = v.kotak[n], p = sisi(n) === v.razia.terlihat ? 1 : 1 / 3, h = hargaJajan(v, n), rugi = nilaiLapak(v, n) * v.A.tebus, tutup = h * (v.A.omzet + 0.13) * (jamRamai({ ...v, ronde: v.ronde + 1 }) && !jamRamai(v) ? 2 : 1);
      nekat += (1 - p) * (v.A.hadiahNekat === 'dobel' ? tutup : h * v.A.borong) - p * rugi; kabur -= k.tingkat === 3 ? p * rugi : tutup + (k.tingkat === 2 ? v.A.bongkar : 0); }
    return nekat + (sifat.nekat || 0) + (acak() - 0.5) * 8 > kabur ? 'nekat' : 'kabur';
  }
  const pilihan = v.pemain[i].bebas ? PAPAN.map((_, ke) => ({ ke })) : [{ dadu: 0 }, { dadu: 1 }]; if (acak() > sifat.jeli) return pilihan[Math.floor(acak() * pilihan.length)];
  let baik = null, atas = -Infinity; for (const p of pilihan) { const ke = tujuan(v, i, p), n = nilaiKotak(v, i, ke) - (v.pemain[i].bebas ? 0 : dilewati(v.pemain[i].di, ke).reduce((j, x) => j + hargaLewat(v, i, x), 0)) + (!v.pemain[i].bebas && ke < v.pemain[i].di ? 25 : 0) + acak(); if (n > atas) { atas = n; baik = p; } } return baik;
}
