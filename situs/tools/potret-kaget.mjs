// Memotret Mbak Kunti yang melongok di halaman 404: node tools/potret-kaget.mjs [folder hasil]. Hasilnya kaget.webp.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const situs = await sajikan(), { browser, page, errors } = await open({ width: 900, height: 900 }, situs.url + '/situs/tools/potret-kaget.html');
await page.waitForFunction(() => window.siap, { timeout: 40000 }); const g = await page.evaluate(() => window.potret()); fs.writeFileSync(path.join(path.resolve(process.argv[2] || path.join(import.meta.dirname, '../gambar')), 'kaget.webp'), Buffer.from(g.split(',')[1], 'base64'));
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); situs.tutup();
