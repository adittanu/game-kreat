// Memotret para hantu untuk gambar kartu dan layar hasil: node tools/potret.mjs [nama ...]
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from '../../situs/tools/alat.mjs';
const s = await sajikan(), { browser, page, errors } = await open({ width: 500, height: 500 }, s.url + '/tongkrongan-gaib/tools/potret.html'); await page.waitForFunction(() => window.potret, { timeout: 30000 });
for (const n of process.argv[2] ? process.argv.slice(2) : await page.evaluate(() => window.daftar)) { const g = Buffer.from((await page.evaluate((x) => window.potret(x), n)).split(',')[1], 'base64'); fs.writeFileSync(path.resolve(import.meta.dirname, '../gambar', `potret-${n}.webp`), g); console.log(n, Math.round(g.length / 1024) + ' KB'); }
if (errors.length) { console.log(errors.slice(0, 5)); process.exitCode = 1; } await browser.close(); s.tutup();
