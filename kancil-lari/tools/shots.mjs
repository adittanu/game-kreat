// Ambil gambar layar: node tools/shots.mjs <lebar> <tinggi> <folder> <nama> <stage> <tokoh> <sentuh|papan> [adegan,adegan]
// Adegan: judul, mulai, lari, dekat, jaring, kalah, finis, pesta, menang.
import { open, serve } from './lib.mjs';
const [w, h, out, name, stage = 0, tokoh = 0, alat = 'sentuh', adegan = ''] = process.argv.slice(2), srv = await serve(), hp = alat === 'sentuh';
const { browser, page, errors } = await open({ width: +w, height: +h, deviceScaleFactor: 1, isMobile: hp, hasTouch: hp }, srv.url,
  (p) => p.evaluateOnNewDocument(() => { localStorage.setItem('kancil-punya', 'jago,komo'); localStorage.setItem('kancil-koin', '45'); }), hp ? [] : ['--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4']);
const semua = ['judul', 'mulai', 'lari', 'dekat', 'jaring', 'kalah', 'finis', 'pesta', 'menang'], mau = adegan ? adegan.split(',') : semua;
const snap = (n) => (mau.includes(n) ? page.screenshot({ path: `${out}/${name}-${semua.indexOf(n) + 1}${n}.png` }) : 0);
const tik = (n, dt) => page.evaluate((n, dt) => { for (let i = 0; i < n; i++) kancil.tik(dt); }, n, dt);
const jeda = (ms) => new Promise((r) => setTimeout(r, ms));
// Maju tanpa menggambar, lalu gambar beberapa bingkai supaya serpihan lama habis.
const maju = (jarak) => page.evaluate((jarak) => { const st = kancil.run.stage; for (let i = 0; i < 20000 && kancil.mode === 'main' && kancil.run.d < (jarak < 0 ? st.panjang + jarak : jarak); i++) kancil.maju(1 / 60, bot); for (let i = 0; i < 12; i++) { bot(kancil.run); kancil.tik(0.04); } }, jarak);
const info = () => page.evaluate(() => { const i = kancil.gambar.renderer.info.render; return `${Math.round(kancil.run.d)} m: ${i.calls} panggilan, ${i.triangles} segitiga`; });
try {
  await page.waitForFunction(() => document.body.classList.contains('siap') || document.getElementById('mulai').textContent === 'Muat ulang', { timeout: 25000 });
  await page.evaluate(async (s, t) => { window.bot = (await import('/tools/bot.js')).bot; kancil.berhenti(); kancil.pilihStage(s); kancil.pilihTokoh(t); }, +stage, +tokoh);
  if (mau.includes('judul')) { await tik(5, 0.1); await jeda(450); await snap('judul'); }
  await page.evaluate(() => kancil.mulai()); let st;
  if (mau.some((a) => ['mulai', 'lari', 'dekat', 'jaring', 'kalah'].includes(a))) {
    await tik(14, 0.1); await snap('mulai');
    await maju(140); st = await info(); await snap('lari');
    await page.evaluate(() => { while (kancil.mode === 'main' && kancil.run.sandung < 1) kancil.maju(0.05); for (let i = 0; i < 12; i++) kancil.tik(0.1); }); await snap('dekat');
    await page.evaluate(() => { while (kancil.mode === 'main') kancil.maju(0.05); }); await tik(9, 0.1); await snap('jaring'); await tik(12, 0.1); await jeda(400); await tik(4, 0.2); await snap('kalah');
    await page.evaluate(() => kancil.mulai());
  }
  if (mau.some((a) => ['finis', 'pesta', 'menang'].includes(a))) {
    await maju(-34); await snap('finis'); st ??= await info();
    await page.evaluate(() => { while (kancil.mode === 'main') kancil.maju(0.05, bot); }); await tik(14, 0.1); await snap('pesta'); await tik(10, 0.1); await jeda(900); await tik(4, 0.2); await snap('menang');
  }
  console.log(name, st, errors);
} catch (e) { console.log(name, 'GAGAL', e.message, errors); process.exitCode = 1; } finally { await browser.close(); srv.close(); }
