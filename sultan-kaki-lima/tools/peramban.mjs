// Membuka game di browser tes. Mesin tanpa GPU lambat menggambar 3D, jadi di antara potret hanya satu dari tiap 25 bingkai yang digambar. Alur gamenya tetap jalan penuh.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from '../../situs/tools/alat.mjs'; import { buatServer } from '../server/server.mjs';
// Situs dan server meja online di satu alamat, seperti di nginx.
const AWALAN = '/sultan-kaki-lima/online/';
export async function sajikanOnline(opsi = {}, port = 0) { const meja = buatServer({ awalan: AWALAN, jam: 60, ...opsi }), s = await sajikan(undefined, port, (q, r) => { if (!q.url.startsWith(AWALAN)) return false; void meja.layani(q, r); return true; }); return { ...s, meja, tutup() { meja.berhenti(); s.tutup(); } }; }
export const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
// Bingkai berikutnya dijalankan sekian milidetik lagi, tanpa menunggu layar. window.bekukan(true) menghentikan semuanya, supaya halamannya diam waktu dipotret.
export const kilat = (jeda = 4) => {
  const antre = []; let beku = false; window.requestAnimationFrame = (f) => (beku ? antre.push(f) : setTimeout(() => (beku ? antre.push(f) : f(performance.now())), jeda)); window.cancelAnimationFrame = clearTimeout;
  window.bekukan = (ya) => { beku = ya; for (const a of document.getAnimations()) if (ya && a instanceof CSSTransition) a.finish(); else if (ya) { if (a.playState === 'running') { a.pause(); a.tadi = true; } } else if (a.tadi) { a.tadi = false; a.play(); } if (!ya) antre.splice(0).forEach((f) => requestAnimationFrame(f)); };
};
// Mesin tanpa GPU butuh sekitar satu detik untuk satu gambar 3D, jadi gambarnya hanya dibuat selama window.gambarPenuh.
export const gambarSeperlunya = () => { const r = sultan.panggung.renderer, asli = r.render.bind(r); window.gambarPenuh = false; window.bingkaiTergambar = 0; r.render = (s, k) => { if (window.gambarPenuh) { asli(s, k); window.bingkaiTergambar++; } }; };
// Dua gambar, karena bayangan baru ikut di gambar kedua. Waktu permainan ditahan selama dipotret supaya kejadiannya tidak keburu lewat.
export const potret = async (page, berkas) => {
  const t = Date.now(); await page.evaluate(() => new Promise((ok) => { window.lajuLama = sultan.laju.v; sultan.laju.v = 0.0001; window.gambarPenuh = true; const dari = window.bingkaiTergambar, cek = () => { if (window.bingkaiTergambar < dari + 2) return requestAnimationFrame(cek); window.gambarPenuh = false; bekukan(true); ok(); }; cek(); })); const u = Date.now();
  await page.screenshot({ path: berkas, ...(berkas.endsWith('.jpg') && { quality: 88 }) }); await page.evaluate(() => { sultan.laju.v = window.lajuLama; bekukan(false); }); if (process.env.RINCI) console.log(path.basename(berkas), `menggambar ${u - t} ms, memotret ${Date.now() - u} ms`);
};
export async function buka({ folder, w = 390, h = 844, benih = 7, dpr = 1, cepat = 10, sebelum = null }) {
  if (folder) fs.mkdirSync(folder, { recursive: true }); const srv = await sajikanOnline(), { browser, page, errors } = await open({ width: +w, height: +h, deviceScaleFactor: +dpr, hasTouch: true, isMobile: Math.min(w, h) < 600 }, `${srv.url}/sultan-kaki-lima/index.html?cepat=${cepat}&benih=${benih}`, async (p) => { await p.evaluateOnNewDocument(kilat); await sebelum?.(p); }), sudah = [];
  await page.waitForFunction(() => window.siap, { timeout: 60000 }); await page.evaluate(gambarSeperlunya);
  const foto = async (nama) => { if (sudah.includes(nama)) return; sudah.push(nama); if (process.env.FOTO !== 'tidak') await potret(page, path.join(folder, `${w}x${h}-${nama}.png`)); };
  return { page, errors, foto, sudah, alamat: srv.url, async tutup() { if (errors.length) { console.log([...new Set(errors)].slice(0, 6)); process.exitCode = 1; } await browser.close(); srv.tutup(); } };
}
