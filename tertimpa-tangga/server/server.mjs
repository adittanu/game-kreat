// Server meja online Tertimpa Tangga, tanpa pustaka tambahan. Jalankan: node server/server.mjs (atur lewat PORT dan STATE_DIRECTORY).
// HP mendengar lewat satu aliran (server-sent events) dan mengirim lewat POST biasa. Semua meja ada di memori, lalu disalin ke berkas supaya permainan tetap lanjut setelah server dimulai ulang.
//   GET  cek                              server hidup
//   GET  lihat?meja=KODE                  siapa saja yang sudah duduk
//   POST buat { nama, tokoh }             membuat meja
//   POST ikut { meja, nama, tokoh }       duduk di kursi kosong atau menggantikan bot
//   GET  dengar?meja=KODE&t=TOKEN         aliran kabar untuk satu pemain
//   POST kirim { meja, t, apa, ... }      lihat aksi() di meja.js
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { randomBytes, randomInt } from 'node:crypto';
import { WAKTU, aksi, bermain, buatMeja, duduk, habis, hadirkan, jalan, kabar, kursiDari, potret, proses } from './meja.js'; import { rapikanNama } from '../src/kursi.js'; import { versi } from './versi.mjs';

const HURUF = 'BCDFGHJKMNPQRSTVWXYZ23456789', MEJA_TERBANYAK = 400, BUAT_PER_ALAMAT = 60, RENTANG = 600000, ISI_TERPANJANG = 2048, DETAK = 15000;

export function buatServer({ berkas = null, W = WAKTU, awalan = '/', acakBenih = () => randomInt(2 ** 31), jam = 500 } = {}) {
  const semua = new Map(), aliran = new Map(), pembuat = new Map(), lamaKabar = new Map(); let berubah = false, tutup = false;
  // Permainan yang tersimpan disusun ulang dari jawabannya. Kalau aturannya sudah berganti, mejanya tetap ada tapi permainannya mulai lagi dari ruang tunggu.
  if (berkas && fs.existsSync(berkas)) { try { const kini = Date.now(), d = JSON.parse(fs.readFileSync(berkas, 'utf8')); for (const m of d.meja) { m.kursi.forEach((k) => { if (k) { k.ada = false; k.sejak = kini; } }); m.sepi = kini; try { if (d.versi !== versi) m.p = null; else if (bermain(m)) { m.p.siap = false; m.p.tenggat = kini + W.tampil; const t = m.p.tanding; if (t) { t.tenggat = kini + W.tampil; t.gerak = [kini, kini]; } jalan(m); } } catch (e) { console.error(m.kode, 'tidak bisa dilanjutkan:', e.message); m.p = null; } semua.set(m.kode, m); } } catch (e) { console.error('Simpanan meja tidak terbaca, jadi mulai dari kosong:', e.message); } }
  const simpan = () => { if (!berkas || !berubah) return; berubah = false; fs.writeFileSync(berkas + '.baru', JSON.stringify({ versi, meja: [...semua.values()] })); fs.renameSync(berkas + '.baru', berkas); };

  const tulis = (r, pesan) => { if (r.writableEnded) return; if (r.writableLength > 1e6) r.destroy(); else r.write(`data: ${JSON.stringify(pesan)}\n\n`); };
  const keSemua = (m, buat, kecuali = -1) => { for (let i = 0; i < 4; i++) { const r = i !== kecuali && m.kursi[i] && aliran.get(m.kursi[i].token); if (r) tulis(r, typeof buat === 'function' ? buat(i) : buat); } };
  const hapus = (m) => { keSemua(m, { j: 'bubar' }); for (const k of m.kursi) if (k) aliran.get(k.token)?.end(); semua.delete(m.kode); lamaKabar.delete(m.kode); berubah = true; };
  // Dipanggil setelah tiap kiriman dan tiap detak. lengkap: semua orang perlu menerima keadaan dari awal.
  function segarkan(m, lengkap = false) {
    const kini = Date.now(); if (habis(m, kini, W)) return hapus(m); if (lengkap) keSemua(m, (i) => potret(m, i, kini, W, versi));
    for (const p of proses(m, kini, { W })) { berubah = true; if (p.j === 'putus') aliran.get(m.kursi[p.i]?.token)?.end(); else keSemua(m, p); }
    const k = kabar(m, kini, W), teks = JSON.stringify(k); if (teks !== lamaKabar.get(m.kode)) { lamaKabar.set(m.kode, teks); berubah = true; keSemua(m, k); }
  }
  const detak = setInterval(() => { for (const m of [...semua.values()]) segarkan(m); }, jam), hidup = setInterval(() => { for (const r of aliran.values()) tulis(r, { j: 'detak' }); }, DETAK), salin = setInterval(simpan, 10000), sapu = setInterval(() => { const batas = Date.now() - RENTANG; for (const [ip, d] of pembuat) if (d.at(-1) < batas) pembuat.delete(ip); }, RENTANG); for (const t of [detak, hidup, salin, sapu]) t.unref();

  const jawab = (r, kode, isi) => { if (!r.headersSent) r.writeHead(kode, { 'content-type': 'application/json; charset=utf-8' }).end(JSON.stringify(isi)); }, galat = (r, sebab) => jawab(r, { 'tidak-ada': 404, 'bukan-tuan': 403, sibuk: 503, sering: 429 }[sebab] || 400, { galat: sebab });
  const terima = (q) => new Promise((ok) => { let isi = ''; q.setEncoding('utf8'); q.on('data', (d) => { isi += d; if (isi.length > ISI_TERPANJANG) { ok(null); q.destroy(); } }); q.on('end', () => { try { const o = JSON.parse(isi); ok(o && typeof o === 'object' ? o : null); } catch { ok(null); } }); q.on('error', () => ok(null)); });
  const token = () => randomBytes(18).toString('base64url'), kodeBaru = () => { for (;;) { const k = Array.from({ length: 6 }, () => HURUF[randomInt(HURUF.length)]).join(''); if (!semua.has(k)) return k; } };
  const cari = (kode) => semua.get(String(kode ?? '').toUpperCase());

  const jalur = {
    'GET cek': (q, r) => jawab(r, 200, { siap: true, versi }),
    'GET lihat': (q, r, u) => { const m = cari(u.get('meja')); if (!m) return galat(r, 'tidak-ada'); jawab(r, 200, { kode: m.kode, jalan: bermain(m), kursi: m.kursi.map((k) => k && { nama: k.nama }), tuan: m.kursi[m.tuan]?.nama ?? null }); },
    'GET dengar': (q, r, u) => {
      r.writeHead(200, { 'content-type': 'text/event-stream; charset=utf-8', 'x-accel-buffering': 'no' }); const m = cari(u.get('meja')), t = u.get('t'), i = m ? kursiDari(m, t) : -1; if (i < 0) { tulis(r, { j: 'bubar' }); return r.end(); }
      // Satu pemain satu aliran. Yang lama diberi tahu supaya tidak saling merebut.
      const lama = aliran.get(t); if (lama) { aliran.delete(t); tulis(lama, { j: 'pindah' }); lama.end(); hadirkan(m, i, false, Date.now(), W); } q.socket.setNoDelay(true); r.write('retry: 1500\n\n');
      // Permainannya dimajukan dulu, baru keadaannya dikirim. Kalau tidak, orang pertama yang kembali ke meja kosong menerima keadaan yang sudah basi.
      hadirkan(m, i, true, Date.now(), W); segarkan(m); aliran.set(t, r); tulis(r, potret(m, i, Date.now(), W, versi));
      q.on('close', () => { if (aliran.get(t) !== r) return; aliran.delete(t); if (tutup || !semua.has(m.kode)) return; const x = kursiDari(m, t); if (x >= 0) { hadirkan(m, x, false, Date.now(), W); segarkan(m); } });
    },
    'POST buat': async (q, r) => {
      const o = await terima(q), nama = rapikanNama(o?.nama); if (!nama) return galat(r, 'nama'); const ip = q.headers['x-real-ip'] || q.socket.remoteAddress, batas = Date.now() - RENTANG, d = (pembuat.get(ip) || []).filter((x) => x > batas);
      if (d.length >= BUAT_PER_ALAMAT) return galat(r, 'sering'); if (semua.size >= MEJA_TERBANYAK) return galat(r, 'sibuk'); const m = buatMeja(kodeBaru(), Date.now()), t = token(), salah = duduk(m, o.tokoh, nama, t, Date.now()); if (salah) return galat(r, salah); d.push(Date.now()); pembuat.set(ip, d); semua.set(m.kode, m); berubah = true; jawab(r, 200, { kode: m.kode, t });
    },
    'POST ikut': async (q, r) => { const o = await terima(q), m = cari(o?.meja); if (!m) return galat(r, 'tidak-ada'); const nama = rapikanNama(o.nama); if (!nama) return galat(r, 'nama'); const t = token(), selesai = !!m.p && !bermain(m), salah = duduk(m, o.tokoh, nama, t, Date.now()); if (salah) return galat(r, salah); jawab(r, 200, { kode: m.kode, t }); segarkan(m, selesai); },
    'POST kirim': async (q, r) => {
      const o = await terima(q), m = cari(o?.meja), i = m ? kursiDari(m, o.t) : -1; if (i < 0) return galat(r, 'tidak-ada'); if (aliran.has(o.t) && !['jauh', 'keluar'].includes(o.apa)) hadirkan(m, i, true, Date.now(), W);
      const punya = m.p, pesan = [], hasil = aksi(m, i, o, Date.now(), { benih: acakBenih(), W, pesan }); if (typeof hasil === 'string') return galat(r, hasil); jawab(r, 200, hasil); for (const p of pesan) keSemua(m, p, i);
      if (o.apa === 'keluar') { aliran.get(o.t)?.end(); aliran.delete(o.t); } segarkan(m, punya !== m.p || o.apa === 'tokoh');
    },
  };
  async function layani(q, r) {
    const u = new URL(q.url, 'http://x'), f = u.pathname.startsWith(awalan) && jalur[`${q.method} ${u.pathname.slice(awalan.length)}`]; r.setHeader('cache-control', 'no-store'); if (!f) return galat(r, 'tidak-ada');
    try { await f(q, r, u.searchParams); } catch (e) { console.error(q.method, u.pathname, e); if (r.headersSent) r.end(); else jawab(r, 500, { galat: 'server' }); }
  }
  return { layani, semua, berhenti() { tutup = true; for (const t of [detak, hidup, salin, sapu]) clearInterval(t); berubah = true; simpan(); for (const r of aliran.values()) r.end(); aliran.clear(); } };
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === import.meta.filename) {
  const folder = process.env.STATE_DIRECTORY, port = +process.env.PORT || 4332, isi = buatServer({ berkas: folder ? path.join(folder, 'meja.json') : null }), s = http.createServer(isi.layani); s.requestTimeout = 20000;
  s.listen(port, '127.0.0.1', () => console.log(`Meja online Tertimpa Tangga siap di 127.0.0.1:${port}, versi ${versi}, ${isi.semua.size} meja dilanjutkan`));
  for (const x of ['SIGTERM', 'SIGINT']) process.on(x, () => { isi.berhenti(); s.close(() => process.exit(0)); setTimeout(() => process.exit(0), 3000).unref(); });
}
