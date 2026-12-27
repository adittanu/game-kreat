// Bot: menjawab setiap { perlu: ... } dari aturan.js. Ia hanya melihat yang juga dilihat pemain.
import { AKHIR, ANGKA, diKotak, nilai, terdepan } from './aturan.js';

const HEMAT = 2.2; // bensin Bang Ojol terbatas, jadi hanya dipakai kalau untungnya jelas
const KEJUTAN = 1.3; // isi kotaknya tidak kelihatan, jadi yang dipakai nilai rata-ratanya
// Seberapa bagus sebuah pilihan buat q: maju, naik tangga, menghindari ular, dan menjahili yang di depan.
export function timbang(s, q, o) {
  let v = o.tujuan - q.n; const n = o.tujuan, l = s.ular.l; if (n >= AKHIR) return v + 12;
  const x = o.tujuan === q.n ? null : s.isi[n]; if (x?.t === 'tangga') v += 3.4 * x.tinggi; else if (x) v += KEJUTAN;
  if (o.temu !== null) v += n > 20 ? 0.6 : 0.1;
  if (o.kepala < AKHIR) {
    if (o.kepala === n) v -= q.lolos ? 0 : q.kambing ? -3 : l + 1; else { const jarak = n - o.kepala; if (jarak > 0 && jarak <= 5) v -= l * [0, 0.2, 0.34, 0.42, 0.42, 0.34][jarak] * (q.lolos ? 0.3 : 1); }
    for (const i of o.kena) if (i !== q.i) v += s.pemain[i].kambing ? -2 : l * 0.45 + (nilai(s.pemain[i]) >= nilai(q) ? 1.5 : 0);
  }
  return v;
}
/** p: permintaan dari aturan.js. mahir: 0 sampai 1, makin kecil makin sering asal pilih. */
export function jawabBot(s, p, acak, mahir = 0.85) {
  const q = s.pemain[p.siapa], asal = acak() > mahir;
  if (p.perlu === 'pilih') {
    if (p.buta || asal) return Math.floor(acak() * p.pilihan.length);
    const v = p.pilihan.map((o) => timbang(s, q, o) - (o.geser ? HEMAT : 0)), t = Math.max(...v); return p.bolehUlang && t < 4 ? 'ulang' : v.indexOf(t);
  }
  if (p.perlu === 'tangga') {
    // Naik lagi kalau untungnya sepadan: satu teras sekitar lima kotak, jatuh berarti kembali ke bawah dan diam.
    const lagi = !p.bolehBerhenti || (asal ? acak() < 0.5 : p.peluang * (p.teras + 1) * 5 - (1 - p.peluang) * (q.kambing ? 0 : 4) > p.teras * 5); return { naik: lagi, selamat: lagi && acak() < p.peluang };
  }
  if (p.perlu === 'tiang') { const desak = s.pemain.some((o) => o !== q && nilai(o) >= AKHIR), lagi = !p.bolehBerhenti || desak || p.tingkat === 2 || p.peluang > 0.62; return { naik: lagi, selamat: lagi && acak() < p.peluang }; }
  if (p.perlu === 'tanya') return asal || q.n + ANGKA.maju === s.ular.h || diKotak(s, q.n + ANGKA.maju, q) ? 'soktahu' : nilai(q) < nilai(terdepan(s, q)) - 8 ? 'soktahu' : 'tanya';
  if (p.perlu === 'lomba') return acak() < 0.5 ? p.siapa : p.lawan;
  return true;
}
