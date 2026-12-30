// Perekam bersama. Dipakai rekam/<game>.mjs: buka gamenya, jalankan perintah, lalu simpan bingkai dan suaranya.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, spawnSync } from 'node:child_process'; import { createRequire } from 'node:module';
const SINI = import.meta.dirname, REPO = path.resolve(SINI, '../..'); const { default: puppeteer } = await import(createRequire(path.join(REPO, 'kancil-lari/package.json')).resolve('puppeteer-core'));
export const FPS = 30, TUJUAN = path.resolve(SINI, '..');
const berkas = (nama, akhir) => { const [g, ...k] = nama.split('/'); return path.join(TUJUAN, g, 'assets', k.join('/') + akhir); };
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json', '.wasm': 'application/wasm' };
export const AKAR = process.env.AKAR || REPO;
// Jam gamenya maju 60 kali sedetik, dan tiap dua langkah dipotret sekali. Beberapa game menurunkan ketajaman gambarnya kalau mengira HP-nya lambat.
const SUB = 2;
// tambal: [[akhiran nama berkas, cari, ganti]], mengubah isi berkas waktu disajikan tanpa menyentuh berkas aslinya. Yang tidak ada di akar dicari di repo.
async function sajikan(akar, tambal) { const s = http.createServer((q, r) => { const u = new URL(q.url, 'http://x'), n = decodeURIComponent(u.pathname).replace(/\/$/, '/index.html'), f = [akar, REPO].map((a) => path.join(a, n)).find((f) => (f.startsWith(akar + path.sep) || f.startsWith(REPO + path.sep)) && fs.existsSync(f) && fs.statSync(f).isFile()); if (!f) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); const t = tambal.filter(([a]) => n.endsWith(a)); if (!t.length) return fs.createReadStream(f).pipe(r); let isi = fs.readFileSync(f, 'utf8'); for (const [a, c, g] of t) { if (!isi.includes(c)) console.log('TAMBALAN TIDAK COCOK', a, c); isi = isi.replaceAll(c, g); } r.end(isi); }); await new Promise((ok) => s.listen(0, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}`, tutup: () => { s.close(); s.closeAllConnections(); } }; }
// lebar x tinggi dalam ukuran layar HP; hasilnya selalu 1080 x 1920.
export async function buka(alamat, { lebar = 432, suara = 'efek', benih = 7, panjangSuara = 90, sebelum = null, simpanan = {}, akar = AKAR, args = [], tambal = [] } = {}) {
  const srv = await sajikan(path.resolve(akar), tambal), dir = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell'), v = fs.readdirSync(dir).sort().at(-1);
  const browser = await puppeteer.launch({ executablePath: path.join(dir, v, 'chrome-headless-shell-linux64/chrome-headless-shell'), headless: 'shell', protocolTimeout: 600000, args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--force-color-profile=srgb', '--hide-scrollbars', ...args] });
  const page = await browser.newPage(), galat = []; page.on('pageerror', (e) => galat.push(String(e.stack || e).slice(0, 600))); page.on('console', (m) => { if (m.type() === 'error') galat.push(m.text().slice(0, 400)); });
  await page.setViewport({ width: lebar, height: Math.round((lebar * 16) / 9), deviceScaleFactor: process.env.FOTO ? 1 : 1080 / lebar, isMobile: true, hasTouch: true });
  await page.evaluateOnNewDocument((o, s) => { window.__opsi = o; try { for (const k in s) localStorage.setItem(k, s[k]); } catch { /* tanpa simpanan */ } }, { suara, benih, panjangSuara }, simpanan);
  await page.evaluateOnNewDocument(fs.readFileSync(path.join(SINI, 'jam.js'), 'utf8')); await sebelum?.(page);
  await page.goto(srv.url + alamat, { waitUntil: 'load', timeout: 60000 }); const cdp = await page.createCDPSession();
  const h = {
    page, galat, url: srv.url, klip: [],
    ev: (f, ...a) => page.evaluate(f, ...a),
    langkah: (dt = 1000 / FPS) => page.evaluate((dt, n) => window.__jam.maju(n, dt / n, true), dt, SUB),
    // Maju tanpa merekam. detik bisa panjang; gambarnya tetap digambar kalau gamenya menggambar tiap bingkai.
    async maju(detik, dt = 1000 / FPS / SUB) { const n = Math.round((detik * 1000) / dt); for (let i = 0; i < n; i += 30) await page.evaluate((n, dt, kosong) => { window.__jam.kosong = kosong; return window.__jam.maju(n, dt, false); }, Math.min(30, n - i), dt, n - i > 60); await page.evaluate(() => { window.__jam.kosong = false; }); },
    // Tunggu sampai syaratnya terpenuhi sambil memajukan jam.
    async sampai(f, batas = 60, ...a) { for (let i = 0; i < batas * FPS; i++) { if (await page.evaluate(f, ...a)) return true; await h.langkah(); await new Promise((r) => setImmediate(r)); } throw new Error('Syarat tidak terpenuhi: ' + String(f).slice(0, 120)); },
    async muat(f, ...a) { for (let i = 0; i < 600; i++) { if (await page.evaluate(f, ...a)) return; await h.langkah(16); await new Promise((r) => setTimeout(r, 50)); } throw new Error('Tidak selesai dimuat'); },
    // Sentuhan pertama yang menyalakan suara gamenya.
    sentuh: () => page.evaluate(() => { for (const n of ['pointerdown', 'pointerup']) document.body.dispatchEvent(new PointerEvent(n, { bubbles: true, clientX: 2, clientY: 2 })); }),
    foto: async (nama) => { const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 88 }); fs.mkdirSync(path.dirname(nama), { recursive: true }); fs.writeFileSync(nama, Buffer.from(data, 'base64')); },
    // Rekam detik sekian ke trailer/<game>/assets/<nama>.mp4. nama ditulis 'game/klip'. tiap(i): dipanggil sebelum tiap bingkai. laju: 1 biasa, 0.5 gerak lambat.
    // FOTO=<folder>: bukan video, tapi beberapa potret per detik untuk memilih adegan dengan cepat. JARAK: detik antarpotret.
    async rekam(nama, detik, { tiap = null, laju = 1, sampai = null } = {}) {
      if (process.env.FOTO) { const j = Math.round((+process.env.JARAK || 0.5) * FPS); for (let i = 0; i < detik * FPS; i++) { await tiap?.(i, i / FPS); if (i % j) { await page.evaluate((dt, n) => window.__jam.maju(n, dt / n, false), (1000 / FPS) * laju, SUB); continue; } await h.langkah((1000 / FPS) * laju); await h.foto(path.join(process.env.FOTO, `${nama.replace('/', '-')}-${(i / FPS).toFixed(1).padStart(4, '0')}.jpg`)); } return; }
      // SUARA=ya: videonya sudah ada, jadi hanya suaranya yang dibuat ulang.
      if (process.env.SUARA) { const dari = await page.evaluate(() => window.__jam.kini), n = Math.round(detik * FPS); for (let i = 0; i < n; i++) { await tiap?.(i, i / FPS); await page.evaluate((dt, n) => window.__jam.maju(n, dt / n, false), (1000 / FPS) * laju, SUB); } h.klip.push({ nama, dari: dari / 1000, sampai: (await page.evaluate(() => window.__jam.kini)) / 1000, laju, bingkai: n }); return n; }
      const f = berkas(nama, '.mp4'); fs.mkdirSync(path.dirname(f), { recursive: true }); const dari = await page.evaluate(() => window.__jam.kini);
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(FPS), '-i', '-', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '13', '-pix_fmt', 'yuv420p', '-vf', 'scale=1080:1920:in_range=full:out_range=tv:out_color_matrix=bt709', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-g', '10', '-movflags', '+faststart', f], { stdio: ['pipe', 'inherit', 'inherit'] });
      const n = Math.round(detik * FPS); let i = 0, t0 = Date.now(); for (; i < n; i++) { await tiap?.(i, i / FPS); await h.langkah((1000 / FPS) * laju); const { data } = await cdp.send('Page.captureScreenshot', { format: 'jpeg', quality: 95, optimizeForSpeed: true }); if (!ff.stdin.write(Buffer.from(data, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); if (sampai && await page.evaluate(sampai)) { i++; break; } }
      ff.stdin.end(); await new Promise((r) => ff.on('close', r)); const ke = await page.evaluate(() => window.__jam.kini); h.klip.push({ nama, dari: dari / 1000, sampai: ke / 1000, laju, bingkai: i }); console.log(`${nama}: ${i} bingkai, ${((Date.now() - t0) / i).toFixed(0)} ms per bingkai`); return i;
    },
    // Suara seluruh sesi, lalu dipotong dan digabungkan ke tiap klipnya. simpan: nama berkas untuk menyimpan semuanya utuh.
    async suara(simpan = null) { if (process.env.FOTO && !simpan) return; const n = await page.evaluate(() => window.__jam.suara()); if (!n) return console.log('tanpa suara'); const b = []; for (let i = 0; i < n; i++) b.push(Buffer.from(await page.evaluate((i) => window.__pcm[i], i), 'base64')); const pcm = Buffer.concat(b), tulis = (f, d) => { fs.mkdirSync(path.dirname(f), { recursive: true }); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', '48000', '-ac', '2', '-i', '-', '-c:a', 'pcm_s16le', f], { input: d, maxBuffer: 1 << 28 }); if (r.status) throw new Error(String(r.stderr)); };
      if (simpan) tulis(berkas(simpan, '.wav'), pcm); const ekor = 48000 * 8 * 0.05; for (const k of h.klip) { const w = berkas(k.nama, '.wav'), v = berkas(k.nama, '.mp4'), t = berkas(k.nama, '.gabung.mp4'); tulis(w, pcm.subarray(Math.round(k.dari * 48000) * 8, Math.min(pcm.length, Math.round(k.sampai * 48000) * 8 + ekor))); const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', v, '-i', w, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-t', String(k.bingkai / FPS), '-movflags', '+faststart', t]); if (r.status) throw new Error(String(r.stderr)); fs.renameSync(t, v); fs.unlinkSync(w); } },
    async tutup() { if (galat.length) console.log('galat:', [...new Set(galat)].slice(0, 6)); await browser.close(); srv.tutup(); },
  }; return h;
}
