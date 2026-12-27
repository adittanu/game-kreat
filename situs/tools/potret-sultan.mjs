// Memotret Sultan Kaki Lima untuk halaman depan: node tools/potret-sultan.mjs [folder hasil]
// Hasilnya masuk ke gambar/: senja.webp (latar) dan sultan.webp (tokohnya), dua lapisan yang saling pas.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const situs = await sajikan(), { browser, page, errors } = await open({ width: 900, height: 900 }, situs.url + '/situs/tools/potret-sultan.html');
await page.waitForFunction(() => window.siap, { timeout: 40000 }); const g = await page.evaluate(() => window.potret());
const tuju = path.resolve(process.argv[2] || path.join(import.meta.dirname, '../gambar')); for (const n in g) fs.writeFileSync(path.join(tuju, n + '.webp'), Buffer.from(g[n].split(',')[1], 'base64'));
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); situs.tutup();
