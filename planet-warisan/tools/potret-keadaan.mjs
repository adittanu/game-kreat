// Memotret keadaan yang jarang muncul: node planet-warisan/tools/potret-keadaan.mjs <awalan berkas> [lebar] [tinggi] [saring]
// DAFTAR=ya hanya menampilkan namanya. DPR=2 untuk gambar yang lebih tajam.
import { open, sajikan } from '../../situs/tools/alat.mjs'; const [awalan = '/tmp/p-', lebar = 390, tinggi = 844, saring = ''] = process.argv.slice(2);
// Tiap keadaan: [nama, siapkan(p, U, P)]. p = window.planet, U = ruang.js, P = peta.js. Mengembalikan berapa detik permainan yang diputar sebelum dipotret.
export const KEADAAN = {
  judul: () => { planet.A.sudutJudul = 0.05; }, 'judul-lain': () => { planet.A.sudutJudul = 2.6; },
  'judul-hijau': () => { planet.A.sudutJudul = 0.05; planet.A.pamerHijau(true); }, 'judul-kering': () => { planet.A.sudutJudul = 0.05; planet.A.pamerHijau(false); }, 'judul-setengah': () => { planet.A.pamerHijau(false); planet.A.sudutJudul = 0.05; planet.s.hijau = planet.s.hijau.map((v, i) => Math.max(v, Math.sin(i * 0.013) * 0.9)); },
  mulai: () => { planet.masuk(); planet.k = 1; return 0.9; },
  menghijau: (U, P, taruh) => { taruh('warung', -1.0, 3.4, 'warung', 0.4, 2.9, 8); planet.M.x = 0.35; planet.M.y = -0.2; planet.M.tahan = planet.M.tekan = true; return 4.6; },
  menarik: (U, P, taruh) => { taruh('sawah', -0.6, 2.2, 'sawah', -1.4, 0.4, 5); planet.M.x = 0.5; planet.M.y = 0.7; return 0.7; },
  hujan: (U, P, taruh) => { taruh('sawah', -1.3, 1.3, 'sawah', 0.2, 0.4, 5.5); planet.M.tahan = planet.M.tekan = true; return 1.1; },
  minum: (U, P, taruh) => { taruh('kolam', -1.5, -0.6, 'kolam', 0.1, 0.1, 2); return 0.7; },
  danau: (U, P, taruh) => { taruh('danau', -1.2, 2.5, 'danau', 0, 1.2, 3); planet.s.kolam = 0; return 0.8; },
  dermaga: (U, P, taruh) => { taruh('danau', 0.1, 2.6, 'danau', 2.6, 2.6, 3, false); planet.s.petak.forEach((p) => { if (p.umur < 0) p.umur = 0; p.basah = 1; }); planet.s.tas = { padi: 2, lele: 2, mas: 1 }; planet.s.ikan = { lele: { kali: 2, cm: 30 }, mas: { kali: 1, cm: 40 } }; planet.M.y = 0.7; return 1.1; },
  penuh: (U, P, taruh) => { taruh('kebun', -2.1, 0.3, 'kebun', -0.9, -0.8, 8); planet.M.x = -0.9; return 0.8; },
  tanam: (U, P, taruh) => { taruh('sawah', -1.4, 1.5, 'sawah', -3.2, 0.9, 3, false); planet.M.tahan = planet.M.tekan = true; planet.M.x = 0.8; planet.M.y = 0.05; return 0.75; },
  petik: (U, P, taruh) => { taruh('sawah', -2.1, -1.4, 'sawah', -3.2, 0.9, 3, false); planet.M.x = 0.9; return 0.8; },
  marah: (U, P, taruh) => { taruh('sawah', 0.4, -2.3, 'sawah', 1.8, -3.0, 6); planet.M.tahan = planet.M.tekan = true; return 1.05; },
  awas: (U, P, taruh) => { taruh('bukit', -0.4, 2.0, 'bukit', 0.9, 1.4, 6); return 0.5; },
  malam: (U, P, taruh) => { taruh('ronda', -0.6, 1.9, 'ronda', 1.4, 1.2, 5); planet.s.t = 158; return 0.6; },
  senja: (U, P, taruh) => { taruh('warung', -0.4, 1.9, 'warung', 0.9, 0.9, 5); planet.s.t = 122; return 0.5; },
  angin: (U, P, taruh) => { taruh('sawah', 0, 3.3, 'sawah', 1, 2.0, 5); planet.s.hari = 2; planet.s.t = 215; Object.assign(planet.s.angin, { t: 2.2, arah: 0.4 }); return 0.6; },
  layu: (U, P, taruh) => { taruh('sawah', 0.2, 3.0, 'sawah', -1.0, 1.6, 3); planet.s.hari = 3; planet.s.petak.forEach((p, i) => { p.umur = [3, 2, 1, 0][i % 4]; p.layu = i % 3 === 0; p.basah = i % 5 === 0 ? 1 : 0; }); return 0.5; },
  gersang: (U, P, taruh) => { taruh('gersang', 0, 0, 'gersang', 0.9, 0.9, 3); planet.s.t = 100; return 0.5; }, pantai: (U, P, taruh) => { taruh('pantai', 0.2, 2.0, 'pantai', 1.4, 1.6, 3); planet.s.t = 140; return 0.5; }, gunung: (U, P, taruh) => { taruh('gunung', 0.8, 3.0, 'gunung', 0, 2.6, 3); return 0.5; },
  tidur: (U, P, taruh) => { taruh('rumah', 0.7, 1.5, 'sawah', -2, 1, 3, false); planet.s.t = 130; planet.s.petak.forEach((p) => { if (p.umur < 0) p.umur = 0; p.basah = 1; }); planet.M.tahan = planet.M.tekan = true; return 0.5; },
  pagi: (U, P, taruh) => { KEADAAN.tidur(U, P, taruh); return 1.6; },
  jeda: (U, P, taruh) => { taruh('sawah', -1.3, 1.3, 'sawah', 0.2, 0.4, 5.5); planet.jedakan(); },
  masak: (U, P, taruh) => { taruh('sawah', 0, 2, 'sawah', -2, 1, 3, false); const s = planet.s; s.orang.n = P.DAPUR; s.kam = U.kali(U.rangka(P.DAPUR).bawah, -1); s.tas.padi = 7; planet.s = s; return 1.2; },
  // Warung dari luar dan lembarnya. BERES: semua sudah dibenahi.
  ...Object.fromEntries([['warung', 40, '', 2], ['warung-beres', 40, 'cat,bangku,kerupuk,lampu,papan', 2], ['warung-malam', 158, 'cat,bangku,kerupuk,lampu,papan', 2], ['warung-sepi', 40, 'cat', 1], ['lembar-warung', 40, '', 2, 'buka'], ['lembar-warung-uang', 40, 'cat', 2, 'uang'], ['lembar-warung-kosong', 40, 'cat,bangku,kerupuk,lampu,papan', 2, 'kosong']].map(([nama, t, punya, hari, lembar = '']) => [nama, new Function('U', 'P', 'taruh', `taruh('warung', -0.1, 1.5, 'sawah', -2, 1, 3, false); const s = planet.s; s.hari = ${hari}; s.t = ${hari - 1} * 180 + ${t}; for (const b of '${punya}'.split(',')) if (b) s.warung.punya[b] = true; s.tas.padi = 5; planet.s = s; if ('${lembar}') { planet.hud(0); planet.tampil(0.016); if ('${lembar}' === 'kosong') s.tas.padi = 0; if ('${lembar}' === 'uang') s.uang = 74000; planet.bukaWarung('${lembar}' === 'uang' ? [{ siapa: 1, jumlah: 13000 }] : []); return 0; } return 0.8;`)])),
  antar: (U, P, taruh) => { taruh('sawah', 0.9, 2.4, 'sawah', -1.4, 0.4, 3, false); planet.s.masakan = [{ resep: 'nasgor', bintang: 3 }, { resep: 'nasgor', bintang: 2 }]; planet.M.y = 0.8; return 0.8; },
  kasih: (U, P, taruh) => { taruh('sawah', 0, 2, 'sawah', -2, 1, 3, false); const s = planet.s, n = U.satukan(U.tambah(P.TETANGGA[0], U.rangka(P.TETANGGA[0]).bawah, 0.12)); s.orang.n = n; s.kam = U.kali(U.rangka(n).bawah, -1); s.masakan = [{ resep: 'nasgor', bintang: 3 }]; planet.s = s; planet.M.tekan = planet.M.tahan = true; return 0.75; },
  ...Object.fromEntries(['tuti', 'nining', 'ratmi', 'ujang'].flatMap((nama, i) => [['', 0], ['-atas', Math.PI], ['-kiri', Math.PI / 2], ['-kanan', -Math.PI / 2]].map(([sisi, a]) => [`obrol-${nama}${sisi}`, new Function('U', 'P', 'taruh', `taruh('sawah', 0, 2, 'gersang', 0, 0, 3, false); const s = planet.s, t = P.TETANGGA[${i}], n = U.geser(t, U.putar(U.kali(U.rangka(t).bawah, ${i === 3 ? 1.35 : 0.8}), t, ${a}), 1); s.orang.n = n; s.orang.hadap = U.menuju(n, t); s.kam = U.kali(U.rangka(n).bawah, -1); planet.s = s; planet.hud(0); planet.tampil(0.016); planet.bukaObrol({ i: ${i} }); return 1.2;`)]))),
};
if (process.env.DAFTAR) { console.log(Object.keys(KEADAAN).join(' ')); process.exit(); }
const srv = await sajikan(), { browser, page, errors } = await open({ width: +lebar, height: +tinggi, deviceScaleFactor: +(process.env.DPR || 1), hasTouch: true, isMobile: true }, `${srv.url}/planet-warisan/?benih=7&diam=1`); setTimeout(() => { console.log('Lewat batas waktu', errors.slice(0, 4)); browser.process()?.kill('SIGKILL'); process.exit(2); }, 110000).unref();
try {
  await page.waitForFunction(() => window.siap, { timeout: 60000 }); await page.evaluate(() => { document.getElementById('memuat')?.remove(); });
  for (const [nama, fn] of Object.entries(KEADAAN).filter(([n]) => !saring || new RegExp(`^(${saring})$`).test(n))) {
    const isi = await page.evaluate(async (teks, tidur) => {
      const U = await import('./src/ruang.js'), P = await import('./src/peta.js'), KEADAAN = { tidur: eval(`(${tidur})`) }; window.KEADAAN = KEADAAN; if (planet.obrol) planet.tutupObrol(false); document.querySelectorAll('.kata,#kabar p').forEach((e) => e.remove()); Object.assign(planet.M, { x: 0, y: 0, tekan: false, tahan: false, tali: false }); planet.otomatis = null;
      const taruh = (h, x, z, h2, x2, z2, isi, giring = true) => { planet.mulaiBaru(); planet.k = 1; const s = planet.s, n = U.letak(P.HALAMAN[h], x, z); Object.assign(s.orang, { n, hadap: U.kali(U.rangka(n).bawah, -1), v: [0, 0, 0] }); s.kam = U.kali(U.rangka(n).bawah, -1); s.awan.n = U.letak(P.HALAMAN[h2], x2, z2); s.awan.isi = isi; s.awan.v = [0, 0, 0]; s.giring = giring; s.petak.forEach((p, i) => { if (i % 4 < 2 && i > 3) p.basah = 1; }); s.t = 40; planet.s = s; };
      const m0 = planet.M, simpan = { ...m0 }; const detik = (await eval(`(${teks})`)(U, P, taruh)) || 0; const tahanM = { ...planet.M }; planet.otomatis = () => ({ ...tahanM, tekan: false }); if (tahanM.tekan) { planet.M.tekan = true; } const r = planet.A.renderer, asli = r.render; r.render = () => {}; const n = Math.round(detik * 60); let pertama = true; planet.otomatis = () => { const x = { ...tahanM, tekan: tahanM.tekan && pertama }; pertama = false; return x; }; for (let i = 0; i < n; i++) planet.tampil(1 / 60); r.render = asli; r.shadowMap.needsUpdate = true; planet.tampil(1 / 60); planet.tampil(1 / 60); void simpan; return [r.info.render.triangles, r.info.render.calls, planet.layar];
    }, fn.toString(), KEADAAN.tidur.toString());
    await new Promise((ok) => setTimeout(ok, 380)); await page.screenshot({ path: `${awalan}${nama}.png` }); console.log(nama, isi.join(' ')); if (nama === 'jeda' || nama.startsWith('lembar')) await page.evaluate(() => { [...document.querySelectorAll('#kotak button')].at(-1).click(); });
  }
} catch (e) { console.log(String(e.stack).slice(0, 500)); process.exitCode = 1; } if (errors.length) { console.log(errors.slice(0, 6).join('\n')); process.exitCode = 1; } await browser.close(); srv.tutup();
