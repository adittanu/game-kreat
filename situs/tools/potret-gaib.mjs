// Memotret Tongkrongan Gaib untuk halaman depan: node tools/potret-gaib.mjs [folder hasil]
// Hasilnya masuk ke gambar/: malam.webp (latar), lalu wowo, kunti, poci, dan meja, yaitu lapisan yang saling pas, dan kaget.webp untuk halaman 404.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const situs = await sajikan(), { browser, page, errors } = await open({ width: 900, height: 900 }, situs.url + '/situs/tools/potret-gaib.html');
await page.waitForFunction(() => window.siap, { timeout: 40000 }); const g = await page.evaluate(() => window.potret()); g.kaget = await page.evaluate(() => window.kaget());
const tuju = path.resolve(process.argv[2] || path.join(import.meta.dirname, '../gambar')); for (const n in g) fs.writeFileSync(path.join(tuju, n + '.webp'), Buffer.from(g[n].split(',')[1], 'base64'));
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); situs.tutup();
