// Menimbang tingkat kesulitan tanpa browser: node tools/timbang.mjs [jumlah ronde] [nomor meja]
// Pemain ditiru oleh bot yang bermain wajar, lalu dihitung peluang menang, panjang ronde, dan seberapa sering tiap gimmick muncul.
import { lakukan, mulai, pandangan } from '../src/aturan.js'; import { pikirkan, reaksiNengok } from '../src/bot.js'; import { HANTU, MEJA, REAKSI } from '../src/malam.js';
const N = +(process.argv[2] || 4000), hanya = process.argv[3];
// Tiruan pemain: cukup pintar, kadang lupa teriak Kliwon, dan butuh waktu untuk menyentuh layar.
const ORANG = { pintar: 0.8, malas: 0, ingat: 0.9, jeli: 0.5, jurus: 0.8, reaksi: [620, 260], ngintip: 0.08 };

export function mainkan(meja, benih, jurus = null, catat = null) {
  const s = mulai({ batas: meja.batas || 0, pemain: [{ id: 'kamu', jurus }, ...HANTU.map((id) => ({ id, jurus: { poci: 'lompat', kunti: 'nempel', wowo: 'gebrak' }[id] }))], isi: meja.isi, kartuAwal: meja.kartuAwal, benih, jelangkung: meja.jelangkung || null, bawaan: meja.bawaan, ombak: meja.ombak });
  let b = benih * 7919 + 13; const acak = () => { b = (b * 48271) % 2147483647; return b / 2147483647; }, sifat = (i) => (i ? { ...meja.sifat, ...REAKSI[s.pemain[i].id] } : ORANG), jalan = (i, a) => { const ev = lakukan(s, i, a); catat?.(ev, s); };
  while (s.tahap !== 'selesai' && s.giliranKe < 900) {
    if (s.tahap === 'nengok') { jalan(-1, { jenis: 'nengok', hasil: s.pemain.map((_, i) => reaksiNengok(sifat(i), acak)) }); continue; }
    const i = s.dalang ?? s.giliran, v = pandangan(s, i), a = pikirkan(v, sifat(i), acak);
    if (v.bisaKliwon && a.jenis === 'buang' && acak() < sifat(i).ingat) jalan(i, { jenis: 'kliwon' });
    jalan(i, a);
    if (s.rawan !== null && s.tahap !== 'selesai') for (let j = 0; j < s.pemain.length; j++) if (j !== s.rawan && s.rawan !== null && acak() < sifat(j).jeli * (j ? 0.55 : 1)) { jalan(j, { jenis: 'pergoki', sasaran: s.rawan }); break; }
  }
  return s;
}

if (process.argv[1] === import.meta.filename) for (const m of MEJA) {
  if (hanya && m !== MEJA[hanya - 1]) continue;
  for (const jurus of [null, 'senter', 'lompat', 'nempel', 'gebrak']) {
    const menang = [0, 0, 0, 0], panjang = [], hitung = {}; let sampah = 0;
    for (let n = 0; n < N; n++) { const s = mainkan(m, n + 1, jurus, (ev) => { for (const e of ev) { const k = e.e === 'buang' ? 'kartu ' + e.kartu.jenis : e.e === 'jelangkung' ? 'jelangkung' : e.e; hitung[k] = (hitung[k] || 0) + 1; if (e.e === 'ambil' && e.siapa === 0) sampah += e.kartu.length; } }); if (s.pemenang === null) panjang.push(999); else { menang[s.pemenang]++; panjang.push(s.giliranKe); } }
    panjang.sort((a, b) => a - b); const p = (q) => panjang[Math.floor(panjang.length * q)];
    console.log(`${m.nama} (${jurus || 'tanpa jurus'}): kamu ${(menang[0] / N * 100).toFixed(1)}% | kunti ${(menang[1] / N * 100).toFixed(1)}% wowo ${(menang[2] / N * 100).toFixed(1)}% poci ${(menang[3] / N * 100).toFixed(1)}% | giliran p10 ${p(0.1)} tengah ${p(0.5)} p90 ${p(0.9)} maks ${panjang.at(-1)}`);
    if (!jurus) console.log('   per ronde:', ['kartu poci', 'kartu kesasar', 'kartu tambah2', 'kartu wowo', 'kartu kembang', 'kartu kunti', 'kunti', 'kaget', 'nengok', 'rasuk', 'jelangkung', 'rawan', 'pergoki', 'kocok'].filter((k) => hitung[k]).map((k) => `${k.replace('kartu ', '')} ${(hitung[k] / N).toFixed(1)}`).join(', '), `| kamu mengambil ${(sampah / N).toFixed(1)} kartu`);
  }
}
