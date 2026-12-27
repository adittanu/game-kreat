// Server berkas sementara (hanya bisa dibuka dari mesin ini) dan browser untuk memotret serta memeriksa halaman.
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { GAME } from '../daftar-game.mjs'; import { susunDepan } from '../depan.mjs';
export const RUMAH = path.resolve(import.meta.dirname, '../..');
export const { open } = await import(path.join(RUMAH, 'kancil-lari/tools/lib.mjs'));
const JENIS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.json': 'application/json' };
// Halaman depan disusun di tempat, karena index.html baru cetakannya. ?semua ikut menampilkan game yang belum diizinkan tampil, ?hanya=gaib menampilkan satu, dan ?banyak=12 mengulang daftarnya sampai dua belas.
function depan(u) { const p = u.searchParams, dasar = GAME.filter((g) => g.tampil || p.has('semua') || p.has('banyak') || p.get('hanya') === g.id), pilih = p.get('hanya') ? dasar.filter((g) => p.get('hanya') === g.id) : dasar; return susunDepan(p.get('banyak') ? Array.from({ length: +p.get('banyak') }, (_, i) => pilih[i % pilih.length]) : pilih); }
// layani(q, r): dipanggil lebih dulu, dan mengembalikan true kalau permintaannya sudah ditangani. Dipakai game yang punya server sendiri.
export async function sajikan(akar = RUMAH, port = 0, layani = null) {
  const s = http.createServer((q, r) => { if (layani?.(q, r)) return; const u = new URL(q.url, 'http://x'); if (path.resolve(akar) === RUMAH && /^\/situs\/(index\.html)?$/.test(u.pathname)) return r.writeHead(200, { 'content-type': JENIS['.html'], 'cache-control': 'no-store' }).end(depan(u)); const f = path.join(akar, decodeURIComponent(u.pathname).replace(/\/$/, '/index.html')); if (!f.startsWith(path.resolve(akar) + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end(); r.writeHead(200, { 'content-type': JENIS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store' }); fs.createReadStream(f).pipe(r); });
  await new Promise((ok) => s.listen(port, '127.0.0.1', ok)); return { url: `http://127.0.0.1:${s.address().port}`, tutup: () => { s.close(); s.closeAllConnections(); } };
}
