// Rekaman Sultan Kaki Lima: node trailer/rekam/sultan.mjs cari <benih> [detik nyata] | <bagian>
import { buka } from './alat.mjs';
const [bagian, a, b] = process.argv.slice(2);
export const siap = async (benih, { suara = 'efek', gaya = '', panjang = 700 } = {}) => {
  const h = await buka(`/sultan-kaki-lima/?benih=${benih}`, { suara, benih, panjangSuara: panjang, tambal: [['src/panggung.js', 'devicePixelRatio || 1, 2)', 'devicePixelRatio || 1, 3)']] }); await h.muat(() => !!window.siap);
  await h.ev((gaya) => {
    if (gaya) { const s = document.createElement('style'); s.textContent = gaya; document.head.append(s); dispatchEvent(new Event('resize')); }
    window.catatan = []; const catat = (...x) => window.catatan.push([+(window.__jam.kini / 1000).toFixed(2), ...x]); let layarDulu = '', judulDulu = '', ke = 0, sejak = 0; const P = sultan.panggung;
    for (const k of ['lapak', 'trukDatang', 'trukPindah', 'angkut', 'kabur', 'koin']) { const f = P[k]; if (k !== 'koin') P[k] = (...x) => { catat(k, JSON.stringify(x.slice(0, 2))); return f(...x); }; }
    const m = sultan.suara.main; if (m) sultan.suara.main = (...x) => { if (['kejutan', 'menang', 'kena', 'sita', 'suit', 'hujan'].includes(x[0])) catat('bunyi', x[0]); return m(...x); };
    window.__sebelum = () => { const j = document.getElementById('perintah').textContent, kini = window.__jam.kini; if (sultan.layar !== layarDulu) { layarDulu = sultan.layar; catat('LAYAR', layarDulu); } if (j !== judulDulu) { judulDulu = j; catat('PANEL', j, 'ronde ' + (sultan.s?.ronde ?? '')); sejak = kini; }
      const t = [...document.querySelectorAll('#isi .pilihan:not(.kocok) button, #isi .tiga button, #bebas button')]; if (t.length) { if (!sejak) sejak = kini; if (kini - sejak > 1500) { sejak = kini; t[ke++ % t.length].click(); } } };
  }, gaya); return h;
};
if (bagian === 'cari') { const h = await siap(+a, { suara: 'musik' }); await h.sentuh(); await h.ev(() => document.getElementById('mulai').click()); const mulai = Date.now(); let habis = false; while (Date.now() - mulai < (+b || 50) * 1000 && !habis) { await h.maju(5); habis = await h.ev(() => sultan.layar === 'hasil'); } console.log((await h.ev(() => window.catatan)).map((x) => x.join(' ')).join('\n')); await h.tutup(); }
// Tiap klip: [nama, benih, detik mulai, lama]. Waktunya dari "cari", karena benih yang sama selalu memutar permainan yang sama.

const KLIP = {
  buka: [7, 3.75, 2.2], pilih: [7, 14.9, 2.2], suit: [7, 18.4, 3.6], razia: [7, 29.7, 2.2], razia2: [7, 68.9, 3.7], ramai: [7, 86.3, 5], hasil: [7, 94.6, 4],
};
if (KLIP[bagian]) { const [benih, t, lama] = KLIP[bagian], h = await siap(benih, { panjang: Math.ceil(t + lama + 8) }); await h.sentuh(); await h.ev(() => document.getElementById('mulai').click()); await h.maju(t); await h.rekam('sultan/' + bagian, lama); await h.suara(); await h.tutup(); }
