// Memotret cerita pembuka: node planet-warisan/tools/potret-pembuka.mjs <awalan berkas> [lebar] [tinggi] [saring]
// Jarinya digantikan bantu() dari aturannya. DAFTAR=ya menampilkan nama keadaannya, dan POLOS=ya menyembunyikan jari hantu serta tulisan serunya.
import { open, sajikan } from './buka.mjs'; const [awalan = '/tmp/pembuka-', lebar = 390, tinggi = 844, saring = ''] = process.argv.slice(2);
// Tiap keadaan: [nama, syarat(k), detik tambahan]. Urutannya harus sama dengan jalan ceritanya.
export const KEADAAN = [
  ['paket', (k) => k.langkah === 'paket', 0.5, true], ['lakban', (k) => k.kupas > 0.55, 0], ['terbuka', (k) => k.terbuka, 0.5], ['suratNaik', (k) => k.langkah === 'surat', 0.5], ['surat', (k) => k.langkah === 'surat' && k.t > 1.9, 1, true], ['ambil', (k) => k.diambil, 0.4],
  ['bungkus', (k) => k.langkah === 'kunci', 0.3], ['sobek', (k) => k.langkah === 'kunci' && k.t > 0.85, 0], ['kunci', (k) => k.langkah === 'kunci' && k.kunci > 0.5, 0], ['batuk', (k) => k.coba === 1, 0.2], ['nyala', (k) => k.mesin, 0.8], ['tuas', (k) => k.langkah === 'tuas' && k.tuas > 0.3, 0], ['lepas', (k) => k.lepas, 0.7], ['naik', (k) => k.lepas, 1.0],
  ['terbang', (k) => k.langkah === 'terbang' && k.t > 1.7, 0], ['cangkir', (k) => k.langkah === 'terbang' && k.t > 3.3, 0], ['kopi', (k) => k.langkah === 'terbang' && k.t > 4.2, 0], ['bulan', (k) => k.langkah === 'terbang' && k.t > 7.6, 0.3], ['rempah', (k) => k.langkah === 'terbang' && k.t > 10.2, 0], ['tiba', (k) => k.langkah === 'terbang' && k.t > 12.2, 0],
  ['menukik', (k) => k.langkah === 'mendarat' && k.t > 0.55, 0], ['jatuh', (k) => k.jatuh, 0.12], ['lempar', (k) => k.langkah === 'mendarat' && k.t > 1.75, 0], ['bicara0', (k) => k.baris === 0, 0.4], ['bicara1', (k) => k.baris === 1, 0.4], ['bicara2', (k) => k.baris === 2, 0.4], ['bicara3', (k) => k.baris === 3, 0.4], ['fotonya', (k) => k.langkah === 'buku' && k.t > 0.75, 0], ['buku', (k) => k.langkah === 'buku' && k.t > 1.9, 0],
];
if (process.env.DAFTAR) { console.log(KEADAAN.map((x) => x[0]).join(' ')); process.exit(); }
const srv = await sajikan(), { browser, page, errors } = await open({ width: +lebar, height: +tinggi, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: true, isMobile: true }, `${srv.url}/planet-warisan/?benih=${process.env.BENIH || 7}&diam=1&pembuka`); setTimeout(() => { console.log('Lewat batas waktu', errors.slice(0, 4)); browser.process()?.kill('SIGKILL'); process.exit(2); }, 85000).unref();
const macet = () => new Promise((_, gagal) => { const j = setInterval(() => { if (errors.length) { clearInterval(j); gagal(new Error('halamannya error')); } }, 300); j.unref(); });
try {
  await Promise.race([macet(), page.waitForFunction(() => window.siap && planet.bingkai.aktif && planet.bingkai.A.D && !document.getElementById('iris').classList.contains('tutup'), { timeout: 40000 })]);
  await page.evaluate(async () => {
    const { bantu } = await import('./src/pembuka/aturan.js'), r = planet.A.renderer, asli = r.render, tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms)); document.getElementById('memuat')?.remove(); let diamkan = false; planet.bingkai.A.otomatis = (k) => (diamkan ? {} : bantu(k));
    // Waktu pindah tempat, gambarnya harus benar-benar dibuat, karena foto di buku catatan dipotret saat itu.
    window.lari = async (syarat, detik, diam) => { const A = planet.bingkai.A, f = eval(`(${syarat})`); let n = 0; const langkah = async () => { r.render = A.pindah ? asli : () => {}; if (A.pindah) { while (A.pindah || document.getElementById('iris').classList.contains('tutup')) await tunggu(30); return; } planet.tampil(1 / 60); }; diamkan = false; while (!f(A.k) && !A.k.selesai && n++ < 60 * 60) await langkah(); diamkan = diam; for (let i = 0; i < detik * 60; i++) await langkah(); r.render = asli; planet.tampil(1 / 60); return [A.k.langkah, A.k.t.toFixed(1), r.info.render.triangles, r.info.render.calls, f(A.k) ? '' : 'SUDAH LEWAT']; };
  });
  if (process.env.POLOS) await page.addStyleTag({ content: '#hantu,#seru{display:none}' });
  for (const [nama, fn, detik, diam] of saring ? KEADAAN.filter(([n]) => new RegExp(`^(${saring})$`).test(n)) : KEADAAN) { const isi = await page.evaluate((f, d, q) => window.lari(f, d, q), fn.toString(), detik, !!diam); await new Promise((ok) => setTimeout(ok, 420)); await page.screenshot({ path: `${awalan}${nama}.png` }); console.log(nama, isi.join(' ')); }
} catch (e) { console.log(String(e.stack).slice(0, 900)); process.exitCode = 1; } if (errors.length) { console.log(errors.slice(0, 6).join('\n')); process.exitCode = 1; } await browser.close(); srv.tutup();
