// Memotret panel halaman depan dari model 3D gamenya: node tools/potret-panel.mjs [sultan|gaib|tangga|numpang|planet ...]. Tanpa pilihan, semuanya dipotret.
// Hasilnya masuk ke gambar/: <game>-latar.webp dan <game>-tokoh.webp. Kancil Lari dipotret potret-kancil.mjs, karena tokohnya bergerak.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const mau = process.argv.slice(2), situs = await sajikan();
for (const n of mau.length ? mau : ['sultan', 'gaib', 'tangga', 'numpang', 'planet']) {
  const { browser, page, errors } = await open({ width: 900, height: 900 }, `${situs.url}/situs/tools/potret-panel.html?game=${n}`);
  try { await page.waitForFunction(() => window.siap, { timeout: 60000 }); const g = await page.evaluate(() => window.potret()); for (const l in g) { const isi = Buffer.from(g[l].split(',')[1], 'base64'); fs.writeFileSync(path.join(import.meta.dirname, '../gambar', `${n}-${l}.webp`), isi); console.log(`${n}-${l}.webp`, Math.round(isi.length / 1024) + ' KB'); } }
  catch (e) { console.log(n, String(e)); process.exitCode = 1; } if (errors.length) console.log(errors.slice(0, 5)); await browser.close();
}
situs.tutup();
