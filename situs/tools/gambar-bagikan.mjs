// Membuat gambar pratinjau tautan (WhatsApp dan sejenisnya) serta ikon HP: node tools/gambar-bagikan.mjs [depan|kancil|sultan|gaib|tangga|numpang|planet|ikon ...]. Tanpa pilihan, semuanya dibuat.
import fs from 'node:fs'; import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const akar = path.resolve(import.meta.dirname, '..'), s = await sajikan(), { browser, page, errors } = await open({ width: 1200, height: 630 }, s.url + '/situs/');
const mau = (n) => process.argv.length < 3 || process.argv.includes(n), jepret = async (nama, gaya) => { const t = await page.addStyleTag({ content: gaya + '*{animation-play-state:paused!important;transition:none!important}' }); await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: path.join(akar, 'gambar', nama), type: 'jpeg', quality: 84 }); await t.evaluate((e) => e.remove()); };
// Semua gambar dimuat dulu, karena panel yang di luar layar biasanya baru dimuat waktu digulir.
const buka = async (isi = '') => { await page.goto(s.url + '/situs/' + isi); await page.evaluate(() => Promise.all([...document.images].map((g) => { g.loading = 'eager'; return g.decode(); }))); };
if (mau('depan')) { await buka(); await jepret('bagikan-depan.jpg', 'header,.teks{display:none!important}.baris:first-of-type .isi{padding-top:5%!important}main[data-baris="1"] .panel{--dasar:calc(var(--ph)*.07)!important;--th:calc(var(--ph)*.24)!important;--s:min(var(--pw)*.98,var(--ph)*.72)!important}.latar::after{opacity:.35}'); }
// Satu panel saja: tokohnya di kanan, judulnya di kiri.
for (const n of ['kancil', 'sultan', 'numpang', 'planet']) if (mau(n)) { await buka(`?hanya=${n}`); await jepret(`bagikan-${n}.jpg`, 'header,.teks{display:none!important}main[data-baris="1"] .panel{--s:610px!important;--kn:26px!important;--dasar:26px!important;--tw:540px!important;--th:330px!important}.isi{padding:0 0 0 54px!important;justify-content:center!important}.latar::after{opacity:.4}'); }
// Adegan judulnya digambar sekali saja, karena mesin tanpa kartu grafis butuh beberapa detik per gambar.
if (mau('gaib')) {
  await page.goto(s.url + '/tongkrongan-gaib/'); await page.waitForFunction('window.gaib?.siap', { timeout: 60000 }); await page.evaluate(() => { window.requestAnimationFrame = () => 0; gaib.adegan.gambar(200); document.querySelector('#judul h1').innerHTML = 'Tongkrongan<br><span>Gaib</span>'; });
  await jepret('bagikan-gaib.jpg', '#judul>*:not(h1),#muat{display:none!important}#judul h1{position:fixed!important;left:52px!important;top:150px!important;width:max-content!important;max-width:none!important;font-size:93px!important;line-height:1!important;text-align:left!important;margin:0!important}#judul h1 span{font-size:214px;line-height:.86}');
}
// Layar judul Tertimpa Tangga tanpa tombolnya: tokohnya di kanan, judulnya di kiri.
if (mau('tangga')) {
  await page.goto(s.url + '/tertimpa-tangga/'); await page.waitForFunction('window.siap', { timeout: 60000 }); await page.evaluate(async () => { const { A } = tertimpa; await new Promise((ok) => setTimeout(ok, 1500)); window.requestAnimationFrame = () => 0; A.ukur({ atas: 40, bawah: 0, kiri: 560, kanan: 0 }); A.kamera.langsung(); for (let i = 0; i < 3; i++) A.gambarkan(0.016, true); });
  await jepret('bagikan-tangga.jpg', '#judul>*:not(#logo){display:none!important}#logo{position:fixed!important;left:44px!important;top:150px!important;margin:0!important;width:560px!important}#logo .tangga{animation:none!important}');
}
if (mau('ikon')) { await page.setViewport({ width: 180, height: 180 }); await page.goto(s.url + '/situs/ikon.svg'); const svg = fs.readFileSync(path.join(akar, 'ikon.svg'), 'utf8').replace('rx="14"', 'rx="0"'); await page.goto('about:blank'); await page.setContent(`<style>body{margin:0}svg{display:block;width:180px;height:180px}</style>${svg}`); await page.screenshot({ path: path.join(akar, 'ikon-180.png') }); }
if (errors.length) console.log(errors); await browser.close(); s.tutup();
