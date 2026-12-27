// Memotret Tongkrongan Gaib: node tools/potret-gaib.mjs
// Hasil di gambar/: malam.webp (latar), wowo, kunti, poci, meja (lapisan yang saling pas), dan kaget.webp.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const situs = await sajikan(), { browser, page, errors } = await open({ width: 900, height: 900 }, situs.url + '/situs/tools/potret-gaib.html');
await page.waitForFunction(() => window.siap, { timeout: 40000 }); const g = await page.evaluate(() => window.potret()); g.kaget = await page.evaluate(() => window.kaget());
const tuju = path.resolve(import.meta.dirname, '../gambar'); for (const n in g) fs.writeFileSync(path.join(tuju, n + '.webp'), Buffer.from(g[n].split(',')[1], 'base64'));
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); situs.tutup();
