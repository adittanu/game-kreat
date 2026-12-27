// Memeriksa susunan tiap meja sebagai satu level, tanpa browser: node tools/tes-tempo.mjs [jumlah ronde]
// Yang diukur dari ronde tiruan: apakah tamu barunya sempat muncul, apakah ramainya naik sampai akhir, seberapa panjang bagian yang sepi, dan apakah pemain tidak pernah buntu di antara meja.
import { mainkan } from './timbang.mjs'; import { HANTU, KALAH_LEWAT, MEJA, terbuka } from '../src/malam.js';
const N = +(process.argv[2] || 1500), urut = (d) => [...d].sort((a, b) => a - b), persentil = (d, q) => urut(d)[Math.floor(d.length * q)], rata = (d) => d.reduce((a, b) => a + b, 0) / d.length, gagal = [];
const cek = (syarat, teks) => { console.log(`  ${syarat ? 'ok   ' : 'GAGAL'} ${teks}`); if (!syarat) gagal.push(teks); };
// Seberapa tegang satu giliran, 0 sampai 1. Kartu angka biasa bernilai 0.
const TEGANG = { warna: 0.1, balik: 0.3, lompat: 0.45, kunti: 0.5, hihi: 0.15, kaget: 1, nengok: 0.9, rasuk: 0.8, jelangkung: 0.7, kliwon: 0.5, rawan: 0.3, pergoki: 0.7 }, SEPI = 0.3, TINGGI = 0.7;
// Batasnya dibuat sedikit lebih longgar dari hasil sekarang. sepi dan ramai: giliran beruntun. menang: peluang pemain tiruan, dalam persen.
const BATAS = {
  ronda: { utama: ['poci', 'wowo'], sepi: 13, ramai: 2, menang: [34, 45] }, kebun: { utama: ['kunti', 'nengok'], sepi: 12, ramai: 2, menang: [30, 41] }, rumah: { utama: ['kesurupan', 'jelangkung'], sepi: 9, ramai: 3, menang: [25, 37] },
};

function ukur(m) {
  const muncul = Object.fromEntries(m.baru.map((j) => [j, []])), sepi = [], ramai = [], bagian = [[], [], []], buka = []; let menang = 0, habis = 0;
  for (let b = 1; b <= N; b++) {
    const ke = {}, t = [0], s = mainkan(m, b, null, (ev) => { for (const e of ev) {
      const j = e.e === 'buang' ? e.kartu.jenis : e.e; ke[j] ??= t.length; if (e.e === 'habis') habis++;
      t[t.length - 1] = Math.max(t.at(-1), e.e === 'utang' ? Math.min(1, 0.4 + e.jumlah * 0.07) : TEGANG[e.e] ?? 0); if (e.e === 'giliran') t.push(0);
    } });
    if (s.pemenang === 0) menang++; for (const j of m.baru) muncul[j].push(ke[j] ?? Infinity); buka.push(m.baru.filter((j) => (ke[j] ?? Infinity) <= 2).length);
    let a = 0, c = 0, x = 0, y = 0; for (const v of t) { x = Math.max(x, (a = v < SEPI ? a + 1 : 0)); y = Math.max(y, (c = v >= TINGGI ? c + 1 : 0)); } sepi.push(x); ramai.push(y);
    t.slice(0, -3).forEach((v, i, d) => bagian[Math.floor((i / d.length) * 3)].push(v));   // tiga giliran terakhir selalu tegang karena kartunya hampir habis, jadi tidak ikut dihitung
  }
  return { muncul, sepi: persentil(sepi, 0.5), ramai: persentil(ramai, 0.9), bagian: bagian.map(rata), buka: rata(buka), menang: (menang / N) * 100, habis: (habis / N) * 100 };
}
const hasil = MEJA.map((m) => {
  const h = ukur(m), B = BATAS[m.id], [awal, tengah, akhir] = h.bagian; console.log(`${m.jam} ${m.nama}: ketegangan ${h.bagian.map((x) => x.toFixed(2)).join(' lalu ')}, menang ${h.menang.toFixed(0)}%, kehabisan waktu ${h.habis.toFixed(0)}%`);
  for (const j of B.utama) { const ada = h.muncul[j].filter(Number.isFinite).length / N; cek(ada >= 0.94, `${j} muncul di ${(ada * 100).toFixed(0)}% ronde, biasanya di giliran ${persentil(h.muncul[j], 0.5)}`); }
  cek(akhir > awal * 1.12 && tengah > awal, 'makin malam makin ramai'); cek(h.buka < 0.35, `hal baru tidak bertumpuk di dua giliran pertama (rata-rata ${h.buka.toFixed(2)})`);
  cek(h.sepi <= B.sepi, `bagian sepi terpanjang biasanya ${h.sepi} giliran`); cek(h.ramai <= B.ramai, `kejadian besar beruntun paling banyak ${h.ramai} giliran di 9 dari 10 ronde`); cek(h.menang >= B.menang[0] && h.menang <= B.menang[1], `pemain tiruan menang ${h.menang.toFixed(0)}%`); return h;
});
console.log('Semalam penuh'); cek(hasil.every((h, i) => !i || h.menang < hasil[i - 1].menang + 1), 'tiap meja lebih sulit dari meja sebelumnya'); cek(hasil.every((h, i) => !i || h.bagian[2] > hasil[i - 1].bagian[2]), 'puncak tiap meja lebih tegang dari meja sebelumnya');
cek(MEJA.every((m) => !m.bawaan || m.bawaan.every(([i, j]) => i >= 1 && i <= HANTU.length && (m.isi[j] ?? 0) > 0)), 'kartu bawaan selalu ada di deknya');
// Dari catatan mana pun yang bisa dicapai, meja terakhir harus tetap bisa dicapai, baik dengan menang maupun hanya dengan kalah terus.
const jelajah = (langkah) => { const awal = { selesai: [], lewat: [], kalah: {} }, antre = [awal], kunci = (c) => JSON.stringify(c), semua = new Map([[kunci(awal), awal]]); while (antre.length) { const c = antre.pop(); for (const d of langkah(c)) if (!semua.has(kunci(d))) { semua.set(kunci(d), d); antre.push(d); } } return [...semua.values()]; };
const main = (c, menangJuga) => MEJA.flatMap((m, n) => { if (!terbuka(n, c)) return []; const k = Math.min(KALAH_LEWAT, (c.kalah[m.id] || 0) + 1), urutkan = (d) => MEJA.map((x) => x.id).filter((id) => d.includes(id)), d = [{ ...c, kalah: { ...c.kalah, [m.id]: k } }]; if (k >= KALAH_LEWAT && !terbuka(n + 1, c)) d.push({ ...c, lewat: urutkan([...c.lewat, m.id]) }); if (menangJuga) d.push({ ...c, selesai: urutkan([...c.selesai, m.id]) }); return d.map((x) => ({ ...x, kalah: Object.fromEntries(Object.entries(x.kalah).sort()) })); });
const ujung = MEJA.length - 1, bisa = (c) => jelajahDari(c).some((x) => terbuka(ujung, x)), jelajahDari = (c) => { const dilihat = new Set(), antre = [c], d = []; while (antre.length) { const x = antre.pop(), k = JSON.stringify(x); if (dilihat.has(k)) continue; dilihat.add(k); d.push(x); if (terbuka(ujung, x)) break; antre.push(...main(x, false)); } return d; };
const tercapai = jelajah((c) => main(c, true)); cek(tercapai.every(bisa), `tidak ada jalan buntu dari ${tercapai.length} kemungkinan catatan pemain, walaupun kalah terus`); cek(!terbuka(1, { selesai: [], lewat: [] }), 'meja kedua terkunci waktu baru mulai');
console.log(gagal.length ? `${gagal.length} gagal` : 'tempo lolos'); process.exit(gagal.length ? 1 : 0);
