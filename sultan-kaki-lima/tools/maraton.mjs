// Memainkan banyak permainan cepat tanpa menggambar 3D: node tools/maraton.mjs [detik] [benih awal]
// Gamenya sendiri memberi peringatan kalau uang di layar tidak sama dengan aturan, dan peringatan itu dihitung sebagai galat di sini.
import os from 'node:os'; import path from 'node:path'; import { buka, tidur } from './peramban.mjs';
const [detik = 45, awal = 100] = process.argv.slice(2).map(Number), { page, errors, tutup } = await buka({ folder: path.join(os.tmpdir(), 'sultan-maraton'), w: 390, h: 844, cepat: 80, benih: '' }), t0 = Date.now(), kabar = {}; let selesai = 0;
try {
  await page.evaluate(() => { sultan.panggung.renderer.render = () => {}; window.catatan = {}; let lama = ''; new MutationObserver(() => { for (const el of document.querySelectorAll('#kabar span')) { const t = el.textContent.replace(/^(Kamu|Bagyo|Udin|Pak Kos|Lis) /, '').split(' ').slice(0, 2).join(' '); if (t && t !== lama) { catatan[t] = (catatan[t] || 0) + 1; lama = t; } } }).observe(document.getElementById('isi'), { subtree: true, childList: true, characterData: true }); });
  for (let n = 0; Date.now() - t0 < detik * 1000; n++) {
    await page.evaluate(() => sultan.mulaiMain()); const t = Date.now(); let habis = false;
    while (!(await page.evaluate(() => { if (sultan.layar === 'hasil') return true; const b = [...document.querySelectorAll('#isi .pilihan:not(.kocok) button, #isi .tiga button, #bebas button')]; if (Math.random() < 0.9) b[Math.floor(Math.random() * b.length)]?.click(); return false; }))) { if (Date.now() - t > 30000) { errors.push(`permainan ke-${n + 1} macet: ${await page.evaluate(() => `ronde ${sultan.s.ronde}, tahap ${sultan.s.tahap}, laju ${sultan.laju.v}`)}`); habis = true; break; } await tidur(25); }
    if (habis) break; selesai++; const r = await page.evaluate(() => [sultan.s.ronde, document.querySelectorAll('#peringkat li').length]); if (r[0] !== 12 || r[1] !== 4) errors.push(`layar hasil aneh: ronde ${r[0]}, ${r[1]} pemain`);
  }
  Object.assign(kabar, await page.evaluate(() => catatan)); console.log(`${selesai} permainan selesai dalam ${Math.round((Date.now() - t0) / 1000)} detik\n${Object.entries(kabar).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(', ')}`);
} finally { await tutup(); }
