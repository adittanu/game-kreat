// Mengukur tempo papan dengan bot: node tools/tes-tempo.mjs [jumlah permainan]
// Yang dijaga: hal baru datang satu per satu, puncak ceritanya di akhir, dan tidak ada permainan yang berlarut-larut. Batasnya sedikit longgar dari hasil ukur 27 Desember 2026.
import { ANGKA, BARIS, TOKOH, buatKeadaan, pengacak, permainan } from '../src/aturan.js'; import { jawabBot } from '../src/bot.js';
const N = +process.argv[2] || 3000, URUT = [], acakan = (sisa, jadi = []) => (sisa.length ? sisa.forEach((x, i) => acakan(sisa.toSpliced(i, 1), [...jadi, x])) : URUT.push(jadi)); acakan(TOKOH);
const di = (d, q) => [...d].sort((a, b) => a - b)[Math.floor(d.length * q)], rata = (d) => d.reduce((a, b) => a + b, 0) / d.length;
// Seberapa tegang satu kejadian, 0 sampai 1. Satu giliran dinilai dari kejadiannya yang paling tegang.
const TEGANG = { hasilLomba: 0.7, gelinding: 0.6, seret: 0.8, tertimpa: 1, kejutan: 0.4, senjata: 0.6, kambing: 0.7, senggol: 0.3, lapor: 0.5, naik: 0.35, terpeleset: 0.8, lolos: 0.6, merosot: 0.9, panjat: 0.7, puncak: 0.8, menang: 1, tempurung: 0.4, gula: 0.5 }, HAL = { hasilLomba: 'lomba', seret: 'ular', lolos: 'ular', naik: 'tangga', terpeleset: 'tangga', kejutan: 'kejutan' };
const babak = [[], [], []], pertama = { kejutan: [], lomba: [], tangga: [], ular: [] }, baru = [], lama = [], sepi = [], pimpin = []; let macet = 0;
for (let b = 1; b <= N; b++) {
  const s = buatKeadaan({ pemain: URUT[b % 24].map((tokoh) => ({ tokoh })), benih: b * 13 + 1 }), acak = pengacak(b * 977 + 5), g = permainan(s), t = [], ke = {}; let r = g.next(), depan = null, ganti = 0;
  while (!r.done && s.giliranKe < 600) { const k = r.value, nama = k.t || k.perlu; if (k.t === 'giliran') { t.push(0); const [x, y] = [...s.pemain].sort((x, y) => y.n - x.n); if (x.n > y.n && x.i !== depan) { ganti += depan !== null; depan = x.i; } } if (nama in TEGANG) t[t.length - 1] = Math.max(t.at(-1), TEGANG[nama]); if (HAL[nama]) ke[HAL[nama]] ??= s.giliranKe / 4; r = g.next(k.perlu ? jawabBot(s, k, acak, 0.9) : undefined); }
  if (s.menang === null) macet++; lama.push(s.giliranKe / 4); pimpin.push(ganti); t.forEach((v, i) => babak[Math.min(2, Math.floor((i / t.length) * 3))].push(v)); for (const h in pertama) pertama[h].push(ke[h] ?? 99); baru.push(Object.values(ke).filter((x) => x <= 1).length); let c = 0, x = 0; for (const v of t) x = Math.max(x, (c = v < 0.35 ? c + 1 : 0)); sepi.push(x);
}
const [awal, tengah, akhir] = babak.map(rata), median = Object.fromEntries(Object.entries(pertama).map(([h, d]) => [h, di(d, 0.5)])), gagal = [], jaga = (ya, teks) => { if (!ya) gagal.push(teks); };
console.log(`Lama: setengahnya selesai dalam ${di(lama, 0.5)} ronde, 9 dari 10 dalam ${di(lama, 0.9)}, 99 dari 100 dalam ${di(lama, 0.99)}, paling lama ${Math.max(...lama)}`);
console.log(`Ketegangan awal ${awal.toFixed(2)}, tengah ${tengah.toFixed(2)}, akhir ${akhir.toFixed(2)}. Giliran sepi beruntun paling banyak ${di(sepi, 0.5)}, di permainan yang sepi ${di(sepi, 0.9)}`);
console.log(`Pertama muncul di ronde: ${Object.entries(median).map(([h, x]) => `${h} ${x}`).join(', ')}. Hal baru di ronde pertama: ${rata(baru).toFixed(2)}. Pemimpin berganti ${rata(pimpin).toFixed(1)} kali`);
jaga(!macet, `${macet} permainan tidak selesai`); jaga(di(lama, 0.5) >= 9 && di(lama, 0.5) <= 14, 'lama permainan di luar 9 sampai 14 ronde'); jaga(di(lama, 0.99) <= 25, 'ada terlalu banyak permainan yang berlarut-larut'); jaga(akhir > awal && akhir > tengah, 'puncak ketegangannya bukan di akhir'); jaga(tengah > awal - 0.06, 'bagian tengahnya terlalu kendur');
jaga(rata(baru) <= 2.1, 'terlalu banyak hal baru di ronde pertama'); jaga(median.kejutan <= median.lomba && median.lomba < median.tangga, 'urutannya harus kejutan, lomba, lalu tangga'); jaga(median.ular >= 1.5 && median.ular <= 3.5, 'ularnya datang terlalu cepat atau terlalu lambat'); jaga(di(sepi, 0.5) <= 7, 'terlalu lama tidak terjadi apa-apa');
// Papannya selalu lengkap, seperti apa pun acakannya.
for (let b = 1; b <= 20000; b++) { const isi = Object.entries(buatKeadaan({ pemain: [{ tokoh: 'galon' }], benih: b }).isi), t = isi.filter(([, x]) => x.t === 'tangga').length, k = isi.length - t; if (t !== ANGKA.tangga || k !== BARIS) { gagal.push(`benih ${b}: ${t} tangga dan ${k} kejutan`); break; } }
console.log(gagal.length ? gagal.map((x) => `GAGAL ${x}`).join('\n') : 'Temponya dalam batas.'); process.exitCode = gagal.length ? 1 : 0;
