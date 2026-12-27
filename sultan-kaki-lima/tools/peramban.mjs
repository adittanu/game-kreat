// Membuka game di browser tes. Mesin tanpa GPU lambat menggambar 3D, jadi di antara potret hanya satu dari tiap 25 bingkai yang digambar. Alur gamenya tetap jalan penuh.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from '../../situs/tools/alat.mjs';
export const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
export async function buka({ folder, w = 390, h = 844, benih = 7, dpr = 1, cepat = 10 }) {
  fs.mkdirSync(folder, { recursive: true }); const srv = await sajikan(), { browser, page, errors } = await open({ width: +w, height: +h, deviceScaleFactor: +dpr, hasTouch: true, isMobile: Math.min(w, h) < 600 }, `${srv.url}/sultan-kaki-lima/index.html?cepat=${cepat}&benih=${benih}`), sudah = [];
  await page.waitForFunction(() => window.siap, { timeout: 60000 }); await page.evaluate(() => { const r = sultan.panggung.renderer, asli = r.render.bind(r); let n = 0; window.gambarPenuh = false; r.render = (s, k) => { if (window.gambarPenuh || n++ % 25 === 0) { asli(s, k); window.bingkaiTergambar = (window.bingkaiTergambar || 0) + 1; } }; });
  const foto = async (nama) => { if (sudah.includes(nama)) return; sudah.push(nama); await page.evaluate(() => new Promise((ok) => { window.gambarPenuh = true; const dari = window.bingkaiTergambar || 0, cek = () => (window.bingkaiTergambar >= dari + 2 ? ok() : requestAnimationFrame(cek)); cek(); })); await page.screenshot({ path: path.join(folder, `${w}x${h}-${nama}.png`) }); await page.evaluate(() => { window.gambarPenuh = false; }); };
  return { page, errors, foto, sudah, async tutup() { if (errors.length) { console.log([...new Set(errors)].slice(0, 6)); process.exitCode = 1; } await browser.close(); srv.tutup(); } };
}
