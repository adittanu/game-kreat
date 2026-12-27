// Potret model: node tools/lihat.mjs <berkas.png> <lebar> <tinggi> "<query>", misalnya "m=koin,gapura&dari=depan&kolom=2"
import { open, serve } from './lib.mjs';
const [out, w, h, q = ''] = process.argv.slice(2), srv = await serve();
const { browser, page, errors } = await open({ width: +w, height: +h }, srv.url + 'tools/lihat.html?' + q);
try { await page.waitForSelector('body.siap', { timeout: 25000 }); await page.screenshot({ path: out }); console.log(out, errors); } finally { await browser.close(); srv.close(); }
