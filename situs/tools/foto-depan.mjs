// Memotret halaman depan: node tools/foto-depan.mjs <folder hasil> <lebar>x<tinggi>[?semua|?banyak=12|?hanya=gaib][,layar] ...
// Tanpa tanda tanya, yang dipotret persis yang tayang. Halamannya dipotret utuh, kecuali diakhiri ",layar". Contoh: node tools/foto-depan.mjs /tmp/foto 390x844?semua 1440x900
import path from 'node:path'; import { open, sajikan } from './alat.mjs';
const [tuju, ...daftar] = process.argv.slice(2); if (!daftar.length) { console.error('Sebutkan folder hasil dan ukuran layarnya.'); process.exit(1); }
const s = await sajikan(), { browser, page, errors } = await open({ width: 390, height: 844 }, 'about:blank');
for (const d of daftar) {
  const [, w, h, isi = '', layar] = d.match(/^(\d+)x(\d+)(\?[^,]*)?(,layar)?$/), nama = `${isi.replace(/\W/g, '') || 'tayang'}-${w}x${h}.png`; await page.setViewport({ width: +w, height: +h }); await page.goto(s.url + '/situs/' + isi, { waitUntil: 'load' });
  // Animasinya dihentikan dan semua gambar dimuat dulu, supaya cepat dan tidak ada panel yang masih kosong.
  await page.addStyleTag({ content: '*{animation-play-state:paused!important;transition:none!important}' }); await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((g) => { g.loading = 'eager'; return g.decode().catch(() => {}); })])); await page.screenshot({ path: path.join(tuju, nama), fullPage: !layar }); console.log(path.join(tuju, nama));
}
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); s.tutup();
