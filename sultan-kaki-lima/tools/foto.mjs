// Memotret halaman contoh: node tools/foto.mjs <alamat dari folder ini> <berkas png> [lebar] [tinggi] [kerapatan]
import path from 'node:path'; import { open, sajikan } from '../../situs/tools/alat.mjs';
const [alamat, berkas, w = 390, h = 844, dpr = 2] = process.argv.slice(2), s = await sajikan(), { browser, page, errors } = await open({ width: +w, height: +h, deviceScaleFactor: +dpr }, `${s.url}/sultan-kaki-lima/${alamat}`);
try { await page.waitForFunction(() => window.siap, { timeout: 60000 }); await page.screenshot({ path: path.resolve(berkas) }); console.log(berkas, await page.evaluate(() => JSON.stringify(window.siap))); } finally { if (errors.length) { console.log(errors.slice(0, 5)); process.exitCode = 1; } await browser.close(); s.tutup(); }
