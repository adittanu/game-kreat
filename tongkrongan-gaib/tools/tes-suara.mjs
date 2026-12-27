// Mengukur semua suara tanpa pengeras suara: tidak ada yang pecah, bisu, atau tersangkut, dan semuanya masih terdengar dari speaker HP yang kecil.
// Jalankan: node tools/tes-suara.mjs
import { open, sajikan } from '../../situs/tools/alat.mjs';
const server = await sajikan(), { browser, page, errors } = await open({ width: 300, height: 300 }, 'about:blank'); let gagal = 0;
await page.goto(server.url + '/situs/pustaka/', { waitUntil: 'domcontentloaded' }).catch(() => {}); errors.length = 0; await page.setContent(`<base href="${server.url}/tongkrongan-gaib/">`);
const hasil = await page.evaluate(async (alamat) => {
  const { buatSuara } = await import(alamat), SR = 44100;
  // Mengembalikan puncak, kerasnya bagian paling ramai (desibel), kerasnya sesudah nada rendah dibuang seperti di speaker HP, lama bunyi, dan sisa di ujung.
  async function ukur(detik, isi) {
    const c = new OfflineAudioContext(2, SR * detik, SR), s = buatSuara({ konteks: () => c, uji: true }); s.uji.bangun(); isi(s); const b = await c.startRendering(); let puncak = 0, rusak = 0, akhir = 0; const x = [b.getChannelData(0), b.getChannelData(1)], n = b.length, ramai = (d) => { let m = 0; const w = SR * 0.05; for (let i = 0; i + w <= n; i += w) { let e = 0; for (let j = 0; j < w; j++) e += d[0][i + j] ** 2 + d[1][i + j] ** 2; m = Math.max(m, e / w / 2); } return 10 * Math.log10(m + 1e-12); };
    for (const d of x) for (let i = 0; i < n; i++) { const v = d[i]; if (!Number.isFinite(v)) rusak++; const a = Math.abs(v); if (a > puncak) puncak = a; if (a > 0.004) akhir = Math.max(akhir, i / SR); }
    const kecil = x.map((d) => { const o = new Float32Array(n), a = Math.exp((-2 * Math.PI * 450) / SR); for (let k = 0; k < 2; k++) { let y = 0, l = 0; const dari = k ? o.slice() : d; for (let i = 0; i < n; i++) { y = a * (y + dari[i] - l); l = dari[i]; o[i] = y; } } return o; });
    let ekor = 0; for (let i = n - SR * 0.2; i < n; i++) ekor = Math.max(ekor, Math.abs(x[0][i | 0]), Math.abs(x[1][i | 0])); return { puncak: +puncak.toFixed(3), keras: +ramai(x).toFixed(1), hp: +ramai(kecil).toFixed(1), lama: +akhir.toFixed(2), ekor: +ekor.toFixed(4), rusak };
  }
  const o = {}, BENTUK = { utang: [[2], [8], [20]], hihi: [[4], [3], [2], [1]], bicara: [['kunti'], ['wowo'], ['poci'], ['tuyul']], kliwon: [['pemain'], ['kunti'], ['wowo'], ['poci'], ['tuyul']] }, contoh = buatSuara({ konteks: () => new OfflineAudioContext(2, SR, SR), uji: true });
  for (const n of contoh.daftar) for (const a of BENTUK[n] || [[]]) o[n + (a.length ? ' ' + a : '')] = await ukur(8, (s) => s.uji.BUNYI[n](0.05, ...a));
  for (const l of Object.keys(contoh.lagu)) o['musik ' + l] = await ukur(14, (s) => { s.uji.mainkan(l, 13); });
  // Yang paling ramai: musik, kejutan Mbak Kunti, gebrak meja, dan Kliwon berbarengan.
  o['semua sekaligus'] = await ukur(9, (s) => { s.uji.mainkan('ronda', 5); for (const n of ['kaget', 'gebrak', 'kliwon', 'menang', 'pergoki', 'kartu', 'taruh', 'nyolong']) s.uji.BUNYI[n](1); }); return o;
}, server.url + '/tongkrongan-gaib/src/suara.js').catch((e) => { console.log('GAGAL', e.message); process.exitCode = 1; return {}; });
console.log('bunyi                puncak   keras   di HP    lama    ekor');
for (const [n, h] of Object.entries(hasil)) {
  const musik = n.startsWith('musik'), salah = [h.rusak && 'ada angka rusak', h.puncak > 0.99 && 'pecah', h.hp < (musik ? -40 : n === 'geser' ? -52 : -37) && 'hampir tak terdengar di HP', !musik && h.ekor > 0.01 && 'tidak selesai'].filter(Boolean); gagal += salah.length;
  console.log(n.padEnd(20), String(h.puncak).padStart(6), String(h.keras).padStart(7), String(h.hp).padStart(7), String(h.lama).padStart(7), String(h.ekor).padStart(7), salah.length ? ' <- ' + salah.join(', ') : '');
}
if (errors.length) console.log(errors); console.log(gagal || !Object.keys(hasil).length ? `${gagal} masalah` : 'suara lolos'); browser.process()?.kill('SIGKILL'); server.tutup(); process.exit(gagal || process.exitCode ? 1 : 0);
