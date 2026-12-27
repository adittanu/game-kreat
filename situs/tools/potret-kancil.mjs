// Memotret tokoh Kancil Lari dari gamenya sendiri: node tools/potret-kancil.mjs
// Hasil di gambar/: siang.webp (latar), kancil.webp dan tani.webp (8 bingkai lari berjajar), serta letaknya di kancil.json.
import fs from 'node:fs'; import path from 'node:path';
const sini = import.meta.dirname, { open, serve } = await import(path.resolve(sini, '../../kancil-lari/tools/lib.mjs')), situs = await serve();
const { browser, page, errors } = await open({ width: 900, height: 900 }, situs.url, (p) => p.evaluateOnNewDocument(() => {
  // Kanvas gamenya padat; di sini dibuat tembus pandang supaya tokohnya bisa ditumpuk di halaman.
  const asli = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, o) { return asli.call(this, t, t.startsWith('webgl') ? { ...o, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true } : o); };
}));
await page.waitForFunction(() => window.kancil?.mode === 'judul', { timeout: 40000 });
const hasil = await page.evaluate(async () => {
  const N = 8, LAJU = 11, SISI = 860, dari = [-1.7, 0.7, -3.1], ke = [-0.4, 1.22, 1], FOV = 53, FOV_LATAR = 92;
  kancil.berhenti(); const g = kancil.gambar, r = g.renderer, gambar = r.render.bind(r); let S, C, t = 0; r.render = (s, c) => { S = s; C = c; };
  kancil.pilihStage(0); kancil.pilihTokoh(0); const run = kancil.run; Object.assign(run, { x: 0, lane: 0 });
  const maju = (dt) => { t += dt; run.awas = 9; run.tani = 2.5; g.draw(run, { base: 0, view: 0.0001, dt, t, inset: { x: 0, y: 0, jauh: 1 }, speed: LAJU, measure: false }); };
  for (let i = 0; i < 60; i++) maju(1 / 60);
  // Tokoh dikenali dari susunannya: satu grup tubuh berisi banyak bagian. Urutannya kancil, oyen, jago, komo, tani (actors.js).
  const tokoh = S.children.filter((o) => o.isGroup && o.children.length === 1 && o.children[0].children.length > 3), siapa = { kancil: tokoh[0], tani: tokoh[4] };
  const foto = (lihat, fov, sisi) => {
    const c = C.clone(); c.clearViewOffset(); c.position.set(...dari); c.lookAt(...ke); c.fov = fov; c.aspect = 1; c.updateProjectionMatrix(); c.updateMatrixWorld();
    const semula = S.children.map((o) => o.visible), latar = S.background; if (lihat === 'dunia') siapa.kancil.visible = siapa.tani.visible = false; else { S.background = null; for (const o of S.children) if (!o.isLight) o.visible = o === siapa[lihat]; }
    r.setClearColor(0, 0); r.setPixelRatio(1); r.setSize(sisi, sisi, false); gambar(S, c); const k = document.createElement('canvas'); k.width = k.height = sisi; k.getContext('2d').drawImage(r.domElement, 0, 0); S.children.forEach((o, i) => { o.visible = semula[i]; }); S.background = latar; return k;
  };
  const batas = (daftar) => { let a = SISI, b = SISI, c = 0, d = 0; for (const k of daftar) { const p = k.getContext('2d').getImageData(0, 0, SISI, SISI).data; for (let y = 0; y < SISI; y += 2) for (let x = 0; x < SISI; x += 2) if (p[(y * SISI + x) * 4 + 3] > 8) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } } return [a - 4, b - 4, c - a + 10, d - b + 10]; };
  const keluar = { letak: { bingkai: N, latar: Math.tan((FOV_LATAR * Math.PI) / 360) / Math.tan((FOV * Math.PI) / 360) } };
  keluar.siang = foto('dunia', FOV_LATAR, 1500).toDataURL('image/webp', 0.82);
  // Langkah tiap tokoh berbeda, jadi masing-masing dipotret tepat satu putaran langkahnya sendiri (angka dari actors.js).
  for (const [nama, langkah] of [['kancil', 1.05], ['tani', 0.95]]) {
    const daftar = []; for (let i = 0; i < N; i++) { maju((Math.PI * 2) / N / (LAJU * langkah)); daftar.push(foto(nama, FOV, SISI)); }
    const [x, y, w, h] = batas(daftar), k = document.createElement('canvas'); k.width = w * N; k.height = h; daftar.forEach((b, i) => k.getContext('2d').drawImage(b, x, y, w, h, i * w, 0, w, h));
    keluar[nama] = k.toDataURL('image/webp', 0.8); keluar.letak[nama] = { kiri: x / SISI, atas: y / SISI, lebar: w / SISI, tinggi: h / SISI, putaran: +((Math.PI * 2) / (LAJU * langkah)).toFixed(3) };
  }
  return keluar;
});
const tuju = path.resolve(sini, '../gambar'); for (const n of ['siang', 'kancil', 'tani']) fs.writeFileSync(path.join(tuju, n + '.webp'), Buffer.from(hasil[n].split(',')[1], 'base64'));
fs.writeFileSync(path.join(tuju, 'kancil.json'), JSON.stringify(hasil.letak, null, 1)); console.log(JSON.stringify(hasil.letak));
if (errors.length) console.log(errors.slice(0, 5)); await browser.close(); situs.close();
