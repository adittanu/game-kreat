// Server berkas sementara (hanya bisa dibuka dari mesin ini) dan browser untuk memotret serta memeriksa halaman.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
export const RUMAH = path.resolve(import.meta.dirname, '../..');
export const { open } = await import(path.join(RUMAH, 'kancil-lari/tools/lib.mjs'));
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
export async function sajikan(akar = RUMAH, port = 0) {
  const s = http.createServer((q, r) => { const f = path.join(akar, decodeURIComponent(new URL(q.url, 'http://x').pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(path.resolve(akar) + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => s.listen(port, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}`, tutup: () => s.close() };
}
