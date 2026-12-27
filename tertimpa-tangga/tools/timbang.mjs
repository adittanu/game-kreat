// Menimbang angka permainan dengan bot: node tools/timbang.mjs [jumlah permainan] ['{"bensin":3}' untuk mencoba angka lain]
import { ANGKA, TOKOH, buatKeadaan, pengacak, permainan } from '../src/aturan.js'; import { jawabBot } from '../src/bot.js';
const N = +process.argv[2] || 1500; Object.assign(ANGKA, JSON.parse(process.argv[3] || '{}'));
const URUT = [], acakan = (sisa, jadi = []) => (sisa.length ? sisa.forEach((x, i) => acakan(sisa.toSpliced(i, 1), [...jadi, x])) : URUT.push(jadi)); acakan(TOKOH);
const persen = (a, b) => `${((a / b) * 100).toFixed(1)}%`, menang = {}, kursi = [0, 0, 0, 0], lama = [], hitung = {}; let macet = 0;
for (let b = 1; b <= N; b++) {
  const s = buatKeadaan({ pemain: URUT[b % 24].map((tokoh) => ({ tokoh })), benih: b * 13 + 1 }), acak = pengacak(b * 977 + 5), g = permainan(s); let r = g.next();
  while (!r.done && s.giliranKe < 600) { const k = r.value; hitung[k.t || k.perlu] = (hitung[k.t || k.perlu] || 0) + 1; r = g.next(k.perlu ? jawabBot(s, k, acak, 0.9) : undefined); }
  if (s.menang === null) { macet++; continue; } const t = s.pemain[s.menang].tokoh; menang[t] = (menang[t] || 0) + 1; kursi[s.menang]++; lama.push(s.giliranKe / 4);
}
lama.sort((a, b) => a - b); const J = lama.length;
console.log(`Menang per tokoh: ${TOKOH.map((t) => `${t} ${persen(menang[t] || 0, J)}`).join(', ')}`); console.log(`Menang per urutan main: ${kursi.map((k) => persen(k, J)).join(', ')}`);
console.log(`Giliran per orang: ${lama[J >> 1]} (biasanya ${lama[Math.floor(J * 0.1)]} sampai ${lama[Math.floor(J * 0.9)]}), tidak selesai: ${macet}`);
console.log(`Per permainan: ${Object.entries({ hasilLomba: 'lomba', gelinding: 'menggelinding', seret: 'diseret ular', terpeleset: 'terpeleset', kejutan: 'kejutan', senggol: 'terdorong galon', lapor: 'wajib lapor', diam: 'diam', merosot: 'merosot dari tiang' }).map(([k, n]) => `${n} ${((hitung[k] || 0) / N).toFixed(1)}`).join(', ')}`);
