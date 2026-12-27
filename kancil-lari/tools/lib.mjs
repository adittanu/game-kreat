// Server statis kecil dan browser untuk tes.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os';
import puppeteer from 'puppeteer-core';
const ROOT = path.resolve(import.meta.dirname, '..');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript' };
// ketat: tiru halaman publikasi, yaitu bingkai tertutup dengan aturan keamanan (CSP) dan tanpa penyimpanan.
const CSP = "default-src 'none'; script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net/npm/; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src data: blob:; connect-src 'self'";
export async function serve(port = 0, ketat = false) {
  const s = http.createServer((q, r) => {
    if (q.url === '/bingkai') { r.writeHead(200, { 'content-type': 'text/html' }).end('<!DOCTYPE html><style>html,body,iframe{margin:0;border:0;width:100%;height:100%;display:block}</style><iframe sandbox="allow-scripts" src="/"></iframe>'); return; }
    const f = path.join(ROOT, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
    if (!f.startsWith(ROOT + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404).end(); return; }
    r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream', ...(ketat && { 'content-security-policy': CSP, 'access-control-allow-origin': '*' }) }); fs.createReadStream(f).pipe(r);
  });
  await new Promise((ok) => s.listen(port, '127.0.0.1', ok));
  return { url: `http://127.0.0.1:${s.address().port}/`, close: () => s.close() };
}
export async function open(viewport, url, before, extra = []) {
  const dir = path.join(os.homedir(), '.cache/puppeteer/chrome-headless-shell');
  const v = fs.readdirSync(dir).sort().at(-1);
  const browser = await puppeteer.launch({ executablePath: path.join(dir, v, 'chrome-headless-shell-linux64/chrome-headless-shell'), headless: 'shell',
    args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=user-gesture-required', ...extra] });
  const page = await browser.newPage(); const errors = [];
  page.on('console', (m) => { if (['error', 'warn', 'warning'].includes(m.type()) && !/GPU stall|software WebGL/i.test(m.text())) errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push(String(e.stack || e))); page.on('requestfailed', (r) => errors.push('gagal muat ' + r.url()));
  page.on('response', (r) => { if (r.status() >= 400 && !r.url().endsWith('favicon.ico')) errors.push(r.status() + ' ' + r.url()); });
  await page.setViewport(viewport); await before?.(page);
  await page.goto(url, { waitUntil: 'load', timeout: 30000 });
  return { browser, page, errors };
}
// Tanpa GPU, satu bingkai butuh sekitar setengah detik. Tes yang tidak memeriksa gambar mematikan pewarnaannya dengan ini.
export const tanpaGambar = (p) => p.evaluate(() => { const r = kancil.gambar.renderer; r.asli ??= r.render; r.render = () => {}; });
export const denganGambar = (p) => p.evaluate(() => { const r = kancil.gambar.renderer; r.render = r.asli ?? r.render; });
