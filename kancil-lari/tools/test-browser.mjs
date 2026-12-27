// Tes di browser: node tools/test-browser.mjs <sentuh|pilih|menang|papan|bingkai|gagal|gambar|ukuran>
import assert from 'node:assert/strict';
import { denganGambar, open, serve, tanpaGambar } from './lib.mjs';

const [which, ...sisa] = process.argv.slice(2);
const srv = await serve(), sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const HP = { width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true };
const TETIKUS = ['--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4'];
const ok = (n) => console.log('ok', which, '-', n);

const siap = async (p) => { await p.waitForFunction(() => document.body.classList.contains('siap'), { timeout: 25000 }); await tanpaGambar(p); };
const muatUlang = async (p) => { await p.reload({ waitUntil: 'load' }); await siap(p); };
const mode = (p, m) => p.waitForFunction((m) => kancil.mode === m, { timeout: 15000, polling: 50 }, m);
const teks = (p, sel) => p.$eval(sel, (e) => e.textContent);
const lihat = (p) => p.evaluate(() => { const r = kancil.run; return { stage: r.stage.id, lane: r.lane, vy: r.vy, y: r.y, duck: r.duck, duckNext: r.duckNext, d: r.d, koin: r.koin, sandung: r.sandung, mode: kancil.mode }; });
const kosong = (p) => p.evaluate(() => { kancil.run.rows.length = 0; kancil.run.coins.length = 0; });
const simpanan = (p) => p.evaluate(() => Object.fromEntries(Object.entries(localStorage).map(([k, v]) => [k.replace('kancil-', ''), v])));
const isiSimpanan = (p, isi) => p.evaluate((isi) => { localStorage.clear(); for (const k in isi) localStorage.setItem('kancil-' + k, isi[k]); }, isi);
// Tunggu animasi panel selesai, supaya ketukan mengenai tombolnya. Animasi tanpa akhir tidak ditunggu.
const diam = (p) => p.evaluate(() => Promise.all(document.getAnimations().filter((a) => a.effect.getComputedTiming().iterations !== Infinity).map((a) => a.finished.catch(() => 0))).then(() => 0));
const ketuk = async (p, sel) => { await diam(p); await p.tap(sel); };
// Pemain otomatis dengan waktu reaksi 0,35 detik. Tanpa jeda itu ia pindah jalur sebelum koin terakhir di barisnya terambil.
const siapkanBot = (p) => p.evaluate(async () => { const { bot } = await import('/tools/bot.js'); window.bot = (r) => bot(r, 0.35); });
// Lari otomatis sampai stage selesai. sandung: sengaja menabrak sekali. koin: kumpulkan koin atau tidak.
const lariSampaiFinis = async (p, { sandung = false, koin = true } = {}) => {
  await p.evaluate((sandung, koin) => {
    if (!koin) kancil.run.coins.length = 0;
    if (sandung) { const r = kancil.run; r.rows[0].o.fill('jerami'); while (!r.sandung && kancil.mode === 'main') kancil.maju(0.05); }
    for (let i = 0; i < 300 && kancil.mode === 'main'; i++) kancil.maju(1, bot);
  }, sandung, koin);
};
// Taruh rintangan yang memenuhi jalan, tepat di depan pemain.
const hadang = (p, jenis) => p.evaluate((k) => { kancil.run.rows = [{ s: kancil.run.d + 5, o: [k, k, k], safe: 0 }]; }, jenis);

const T = {
  async sentuh() {
    const { browser, page, errors } = await open(HP, srv.url);
    try {
      await siap(page); await ketuk(page, '#mulai'); await mode(page, 'main'); await kosong(page);
      assert.equal(await page.evaluate(() => kancil.suara), 'running'); ok('ketuk Mulai lari, suara aktif');

      const geser = async (dx, dy, n = 1) => { await page.touchscreen.touchStart(195, 560); for (let i = 1; i <= n; i++) await page.touchscreen.touchMove(195 + dx * i / n, 560 + dy * i / n); const s = await lihat(page); await page.touchscreen.touchEnd(); return s; };
      assert.equal((await geser(60, 8)).lane, 1); assert.equal((await geser(-60, 5)).lane, 0); assert.equal((await geser(-50, -9)).lane, -1); assert.equal((await geser(-50, 0)).lane, -1); ok('geser kiri dan kanan');
      assert.equal((await geser(180, 10, 9)).lane, 0); ok('usapan panjang tetap pindah satu jalur');
      const s0 = await lihat(page), s1 = await geser(9, -10); assert.deepEqual([s1.lane, s1.vy], [s0.lane, 0]); ok('sentuhan kecil diabaikan');
      const a = await geser(5, -60); assert.ok(a.y > 0); const b = await geser(3, 60); assert.ok(b.duckNext || b.duck > 0); await page.waitForFunction(() => kancil.run.y === 0 && kancil.run.duck > 0, { timeout: 5000, polling: 20 }); ok('lompat, lalu merunduk di udara');

      await ketuk(page, '#jedakan'); await mode(page, 'jeda'); const d0 = (await lihat(page)).d; await sleep(400); assert.equal((await lihat(page)).d, d0);
      await ketuk(page, '#lanjut'); await mode(page, 'main'); await sleep(500); assert.ok((await lihat(page)).d > d0); ok('jeda dan lanjut');
      await page.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); delete document.hidden; }); await mode(page, 'jeda'); ok('otomatis jeda saat pindah aplikasi');
      await ketuk(page, '#lanjut'); await mode(page, 'main');

      // Tersandung sekali: Pak Tani merapat, lari berlanjut. Sekali lagi: tertangkap.
      await kosong(page); await page.evaluate(() => { kancil.run.koin = 7; }); await hadang(page, 'karung');
      await page.waitForFunction(() => kancil.run.sandung === 1, { timeout: 8000, polling: 30 });
      const p1 = await page.evaluate(() => ({ mode: kancil.mode, awas: document.body.classList.contains('awas'), petunjuk: !document.getElementById('petunjuk').hidden && document.getElementById('arahan').textContent, balon: document.getElementById('seru').textContent }));
      assert.deepEqual(p1, { mode: 'main', awas: true, petunjuk: 'Pak Tani mendekat! Jangan menabrak lagi.', balon: 'Sedikit lagi!' }); ok('tersandung sekali: ada peringatan, lari berlanjut');
      await page.waitForFunction(() => kancil.run.kebal === 0, { timeout: 8000, polling: 30 }); await hadang(page, 'orangan'); await mode(page, 'tamat'); await mode(page, 'kalah');
      const p2 = await page.evaluate(() => ({ saran: saran.textContent, capaian: capaian.textContent, dapat: dapatKalah.textContent, persen: Math.floor(kancil.run.d / 5), awas: document.body.classList.contains('awas'), balon: seru.hidden, hud: hud.hidden }));
      assert.deepEqual(p2, { saran: 'Orang-orangan sawah terlalu tinggi untuk dilompati. Pindah ke jalur lain.', capaian: `Kamu sudah menempuh ${p2.persen}% jalan.`, dapat: '7 koin tetap jadi milikmu', persen: p2.persen, awas: false, balon: true, hud: true }); ok('tersandung lagi saat ia dekat: tertangkap, ' + p2.capaian);

      await ketuk(page, '#lagi'); await mode(page, 'main'); const l = await lihat(page); assert.ok(l.d < 12 && !l.sandung && !l.koin); assert.equal(await teks(page, '#koin'), '0'); ok('coba lagi mulai dari nol');
      await kosong(page); await page.evaluate(() => { kancil.run.koin = 5; }); await ketuk(page, '#jedakan'); await mode(page, 'jeda'); await ketuk(page, '#jeda .menu'); await mode(page, 'judul'); assert.equal(await teks(page, '#infoTokoh'), 'Kamu punya 12 koin'); ok('koin tetap disimpan saat keluar ke menu');
      await muatUlang(page); assert.equal(await teks(page, '#infoTokoh'), 'Kamu punya 12 koin'); ok('koin masih ada setelah halaman dimuat ulang');
      assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); }
  },

  async pilih() {
    const { browser, page, errors } = await open(HP, srv.url);
    const judul = () => page.evaluate(() => ({ nama: namaTokoh.textContent, info: infoTokoh.textContent, tombol: mulai.textContent, mati: mulai.disabled, gembok: !gembok.hasAttribute('hidden') }));
    try {
      await siap(page); assert.deepEqual(await judul(), { nama: 'Kancil', info: 'Kamu punya 0 koin', tombol: 'Mulai lari', mati: false, gembok: false });
      await ketuk(page, '#tokohMaju'); assert.equal((await judul()).nama, 'Oyen'); assert.equal((await judul()).tombol, 'Mulai lari');
      await page.touchscreen.touchStart(250, 200); await page.touchscreen.touchMove(150, 205); await page.touchscreen.touchEnd();
      assert.deepEqual(await judul(), { nama: 'Jago', info: 'Harga 80, kamu punya 0', tombol: 'Butuh 80 koin lagi', mati: true, gembok: true }); ok('ganti karakter dengan tombol dan usapan, yang terkunci menyebut harganya');
      await ketuk(page, '#mulai'); await sleep(100); assert.equal((await lihat(page)).mode, 'judul'); ok('karakter terkunci tidak bisa dipakai lari');
      await muatUlang(page); assert.equal((await judul()).nama, 'Oyen'); ok('setelah dimuat ulang kembali ke karakter terakhir yang dimiliki');
      await ketuk(page, '#tokohMundur'); await ketuk(page, '#tokohMundur'); assert.deepEqual([(await judul()).nama, (await judul()).tombol], ['Komo', 'Butuh 200 koin lagi']); ok('daftar karakter berputar');

      await isiSimpanan(page, { koin: 100, tokoh: 'oyen' }); await muatUlang(page); await ketuk(page, '#tokohMaju'); assert.equal((await judul()).tombol, 'Buka Jago, 80 koin');
      await ketuk(page, '#mulai'); assert.deepEqual(await judul(), { nama: 'Jago', info: 'Kamu punya 20 koin', tombol: 'Mulai lari', mati: false, gembok: false }); assert.equal((await lihat(page)).mode, 'judul');
      const s = await simpanan(page); assert.equal(s.koin, '20'); assert.equal(s.tokoh, 'jago'); assert.ok(s.punya.split(',').includes('jago')); ok('membuka Jago memotong 80 koin');
      await muatUlang(page); assert.deepEqual([(await judul()).nama, (await judul()).info], ['Jago', 'Kamu punya 20 koin']); ok('Jago tetap terbuka setelah dimuat ulang');

      for (const [i, id] of ['kebun', 'hutan', 'pantai', 'kawah'].entries()) {
        await ketuk(page, `#daftarStage button:nth-child(${i + 1})`); assert.equal((await lihat(page)).stage, id);
        assert.deepEqual(await page.$$eval('#daftarStage button', (b) => b.map((e) => e.getAttribute('aria-pressed'))), [0, 1, 2, 3].map((k) => String(k === i)));
      }
      await ketuk(page, '#daftarStage button:nth-child(3)'); await muatUlang(page); assert.equal((await lihat(page)).stage, 'pantai'); await ketuk(page, '#mulai'); await mode(page, 'main'); assert.equal((await lihat(page)).stage, 'pantai'); ok('semua stage bisa dipilih, dan pilihannya diingat');

      await isiSimpanan(page, { koin: 'abc', punya: 'naga,,jago;', tokoh: 'naga', stage: 'zzz', 'bintang-kebun': '-3', 'bintang-hutan': '2.9', bisu: '?' }); await muatUlang(page);
      assert.deepEqual([await judul(), (await lihat(page)).stage], [{ nama: 'Kancil', info: 'Kamu punya 0 koin', tombol: 'Mulai lari', mati: false, gembok: false }, 'kebun']); ok('data simpanan yang rusak tidak membuat game macet');
      assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); }
  },

  async menang() {
    const { browser, page, errors } = await open(HP, srv.url);
    const hasil = () => page.evaluate(() => ({ judul: menangJudul.textContent, bintang: bintangBesar.querySelectorAll('.ada').length, syarat: [...syarat.children].map((e) => [e.className, e.querySelector('span').textContent, e.querySelector('b').textContent]), tombol: berikut.textContent, awas: document.body.classList.contains('awas') }));
    const bintang = () => page.$$eval('#daftarStage .bintang', (b) => b.map((e) => e.getAttribute('aria-label')[0]).join(''));
    try {
      await siap(page); await siapkanBot(page); await ketuk(page, '#mulai'); await mode(page, 'main'); await lariSampaiFinis(page); await mode(page, 'menang');
      assert.deepEqual(await hasil(), { judul: 'Kebun selesai!', bintang: 3, syarat: [['ada', 'Sampai di garis finis', ''], ['ada', 'Kumpulkan 68 dari 97 koin', '97'], ['ada', 'Lari tanpa tersandung', '']], tombol: 'Lanjut ke Hutan', awas: false }); ok('Kebun sampai finis: 3 bintang');
      await ketuk(page, '#berikut'); await mode(page, 'main'); assert.equal((await lihat(page)).stage, 'hutan'); await lariSampaiFinis(page, { sandung: true, koin: false }); await mode(page, 'menang');
      let h = await hasil(); assert.deepEqual([h.bintang, h.syarat], [1, [['ada', 'Sampai di garis finis', ''], ['', 'Kumpulkan 100 dari 142 koin', '0'], ['', 'Lari tanpa tersandung', '1 kali']]]); ok('tersandung dan tanpa koin: tetap menang, 1 bintang');
      await ketuk(page, '#ulangMenang'); await mode(page, 'main'); assert.equal((await lihat(page)).stage, 'hutan'); await lariSampaiFinis(page, { sandung: true }); await mode(page, 'menang'); assert.equal((await hasil()).bintang, 2);
      await ketuk(page, '#ulangMenang'); await mode(page, 'main'); await lariSampaiFinis(page, { koin: false }); await mode(page, 'menang'); h = await hasil(); assert.deepEqual([h.bintang, h.syarat.map((s) => s[0])], [2, ['ada', '', 'ada']]);
      await ketuk(page, '#menang .menu'); await mode(page, 'judul'); assert.equal(await bintang(), '3300'); ok('bintang dari beberapa lari digabung, dan tampil di layar judul');

      await ketuk(page, '#daftarStage button:nth-child(4)'); await ketuk(page, '#mulai'); await mode(page, 'main'); await lariSampaiFinis(page); await mode(page, 'menang');
      h = await hasil(); assert.deepEqual([h.judul, h.bintang, h.tombol], ['Kamu lolos dari Pak Tani!', 3, 'Main dari awal']); await ketuk(page, '#berikut'); await mode(page, 'main'); assert.equal((await lihat(page)).stage, 'kebun'); ok('stage terakhir punya penutup, lalu bisa main dari awal');
      const s = await simpanan(page); assert.deepEqual([s['bintang-kebun'], s['bintang-hutan'], s['bintang-kawah'], s['bintang-pantai']], ['7', '7', '7', undefined]);
      await muatUlang(page); assert.equal(await bintang(), '3303'); assert.equal(await teks(page, '#infoTokoh'), `Kamu punya ${Number(s.koin).toLocaleString('id-ID')} koin`); ok('bintang dan koin tersimpan, total ' + s.koin + ' koin');

      // Garis finis tetap menang walaupun Pak Tani sedang menempel.
      await ketuk(page, '#mulai'); await mode(page, 'main'); await kosong(page); await page.evaluate(() => { const r = kancil.run; r.d = r.stage.panjang - 3; r.awas = 5; r.tani = 2.6; r.sandung = 1; }); await mode(page, 'menang'); ok('sampai finis saat dikejar rapat tetap menang');
      assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); }
  },

  async papan() {
    const { browser, page, errors } = await open({ width: 800, height: 460 }, srv.url, null, TETIKUS);
    const tekan = async (k) => { await page.keyboard.press(k); return lihat(page); };
    try {
      await siap(page); await tekan('ArrowRight'); assert.equal(await teks(page, '#namaTokoh'), 'Oyen'); assert.equal((await tekan('2')).stage, 'hutan'); await tekan('ArrowLeft'); assert.equal((await tekan('1')).stage, 'kebun'); assert.equal(await teks(page, '#namaTokoh'), 'Kancil'); ok('panah mengganti karakter, angka mengganti stage');
      assert.equal((await tekan('Enter')).mode, 'main'); await page.waitForFunction(() => !document.getElementById('petunjuk').hidden, { timeout: 15000, polling: 50 }); assert.equal(await teks(page, '#arahan'), 'Tekan panah kiri atau kanan untuk menghindar'); ok('Enter memulai, petunjuk menyebut tombol panah');
      await kosong(page); assert.equal((await tekan('ArrowRight')).lane, 1); assert.equal((await tekan('KeyA')).lane, 0); assert.ok((await tekan('Space')).y > 0); await page.waitForFunction(() => kancil.run.y === 0, { polling: 20 }); assert.ok((await tekan('ArrowDown')).duck > 0);
      await page.keyboard.down('ArrowLeft'); await page.keyboard.down('ArrowLeft'); await page.keyboard.up('ArrowLeft'); assert.equal((await lihat(page)).lane, -1); await tekan('KeyD'); await page.keyboard.down('KeyD'); await page.keyboard.down('KeyD'); await page.keyboard.up('KeyD'); assert.equal((await lihat(page)).lane, 1); ok('panah, WASD, dan spasi');
      assert.equal((await tekan('KeyP')).mode, 'jeda'); assert.equal((await tekan('KeyP')).mode, 'main'); assert.equal((await tekan('Escape')).mode, 'jeda'); assert.equal((await tekan('Enter')).mode, 'main'); await tekan('KeyM'); assert.equal(await page.$eval('#suara', (e) => e.getAttribute('aria-label')), 'Nyalakan suara'); ok('P dan Esc untuk jeda, M untuk suara');
      await page.evaluate(() => { kancil.run.awas = 5; }); await hadang(page, 'batu'); await mode(page, 'kalah'); assert.equal(await page.evaluate(() => document.activeElement.id), 'lagi'); const s1 = await tekan('Enter'); assert.ok(s1.mode === 'main' && s1.d < 2);
      await kosong(page); await page.evaluate(() => { kancil.run.d = kancil.run.stage.panjang - 2; }); await mode(page, 'menang'); const s2 = await tekan('Enter'); assert.deepEqual([s2.mode, s2.stage], ['main', 'hutan']); ok('Enter mengulang setelah kalah dan lanjut setelah menang');

      // Halaman diperbarui saat pemain sedang lari.
      const lanjutkan = async (data) => { const { identifier } = await page.evaluateOnNewDocument((data) => { window.claude = { hot: { snapshot(f) { window.__f = f; }, ready(f) { f(data); } } }; }, data); await muatUlang(page); await page.removeScriptToEvaluateOnNewDocument(identifier); };
      await lanjutkan({ stage: 'pantai', d: 410, koin: 61, sandung: 1 }); let l = await lihat(page); assert.deepEqual([l.mode, l.stage, l.d, l.koin, l.sandung], ['jeda', 'pantai', 410, 61, 1]); assert.equal(await teks(page, '#koin'), '61'); assert.equal(await page.$eval('#rel', (e) => e.getAttribute('aria-valuenow')), '50');
      assert.deepEqual(await page.evaluate(() => __f()), { stage: 'pantai', d: 410, koin: 61, sandung: 1 }); assert.ok(await page.evaluate(() => kancil.run.rows[0].s >= 430)); assert.equal((await tekan('Enter')).mode, 'main');
      const laju = await page.evaluate(() => { kancil.berhenti(); const g = () => { const a = kancil.run.d; kancil.tik(0.05); return kancil.run.d - a; }; const a = g(); for (let i = 0; i < 20; i++) kancil.tik(0.05); return [a, g()]; }); assert.ok(laju[1] > laju[0] * 2 || laju[0] > 0.4, laju.join()); ok('lari yang terputus dilanjutkan dari titik yang sama, mulai pelan');
      for (const data of [{ d: 500, timun: 12 }, { stage: 'zzz', d: 5 }, { stage: 'kebun', d: 9999 }, {}, undefined]) { await lanjutkan(data); assert.equal((await lihat(page)).mode, 'judul'); } assert.deepEqual(await page.evaluate(() => __f()), {}); ok('data lari dari versi lama atau yang rusak kembali ke layar judul');
      assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); }
  },

  // Seperti di halaman artifact: bingkai tertutup, aturan keamanan ketat, dan tanpa penyimpanan.
  async bingkai() {
    const s = await serve(0, true), { browser, page, errors } = await open(HP, s.url + 'bingkai');
    try {
      const f = await page.waitForFrame((f) => f !== page.mainFrame() && f.url().startsWith(s.url), { timeout: 10000 });
      await f.waitForFunction(() => document.body.classList.contains('siap'), { timeout: 25000 }); ok('termuat di bingkai ketat');
      assert.equal(await f.evaluate(() => { try { return typeof localStorage; } catch { return 'ditolak'; } }), 'ditolak');
      await diam(f); await f.tap('#mulai'); await f.waitForFunction(() => kancil.mode === 'main' && kancil.run.d > 2, { timeout: 15000 });
      await page.touchscreen.touchStart(195, 560); await page.touchscreen.touchMove(250, 565); assert.equal(await f.evaluate(() => kancil.run.lane), 1); await page.touchscreen.touchEnd(); ok('bisa dimainkan tanpa penyimpanan');
      await tanpaGambar(f); await siapkanBot(f); await f.evaluate(() => kancil.maju(120, bot)); await f.waitForFunction(() => kancil.mode === 'menang', { timeout: 15000 }); await diam(f); await f.tap('#menang .menu'); await f.waitForFunction(() => kancil.mode === 'judul');
      assert.equal(await f.$eval('#infoTokoh', (e) => e.textContent), `Kamu punya ${await f.evaluate(() => kancil.dompet)} koin`); assert.ok(await f.evaluate(() => kancil.dompet) >= 80); await f.tap('#tokohMaju'); await f.tap('#tokohMaju'); await f.tap('#mulai'); assert.equal(await f.$eval('#mulai', (e) => e.textContent), 'Mulai lari'); ok('koin dan karakter tetap berlaku selama halaman terbuka');
      assert.equal(await f.evaluate(() => document.fonts.check('20px "Lilita One"')), true); assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); s.close(); }
  },

  async gagal() {
    for (const [nama, sebelum, pesan] of [
      ['tanpa koneksi', async (p) => { await p.setRequestInterception(true); p.on('request', (r) => (r.url().includes('jsdelivr') ? r.abort() : r.continue())); }, /Periksa koneksi internet/],
      ['tanpa WebGL', (p) => p.evaluateOnNewDocument(() => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...a) { return /webgl/.test(t) ? null : g.call(this, t, ...a); }; }), /belum bisa menampilkan gambar 3D/]]) {
      const { browser, page, errors } = await open(HP, srv.url, sebelum);
      try {
        await page.waitForFunction(() => document.getElementById('mulai').textContent === 'Muat ulang', { timeout: 20000 }); assert.match(await teks(page, '#kabar'), pesan);
        // Tombol lain di layar judul tetap aman ditekan.
        await ketuk(page, '#tokohMaju'); await ketuk(page, '#daftarStage button:nth-child(2)'); assert.equal(await teks(page, '#mulai'), 'Muat ulang'); assert.equal(await page.$eval('#mulai', (e) => e.disabled), false);
        assert.ok(!errors.some((e) => /Unhandled|Uncaught|TypeError: Cannot/.test(e)), errors.join('\n')); ok(nama + ' memberi pesan yang jelas');
      } finally { await browser.close(); }
    }
  },

  // Menggambar sungguhan, dalam ukuran kecil supaya cepat.
  async gambar() {
    const { browser, page, errors } = await open({ width: 240, height: 160 }, srv.url);
    try {
      await siap(page); await siapkanBot(page); await page.evaluate(() => kancil.berhenti());
      // Pak Tani menerobos rintangan: tiap rintangan terpental tepat satu kali, di semua jalur.
      const terpental = await page.evaluate(() => [-1, 0, 1].map((l) => {
        kancil.mulai(); const r = kancil.run; r.coins.length = 0; r.susul.length = 0; r.lane = l; r.x = l * 2.3; r.awal = 99; r.tani = 3.1; const o = [null, null, null]; o[Math.max(0, l)] = 'jerami'; r.rows = [{ s: r.d + 1.5, o, safe: l }]; r.kebal = 99;
        let puncak = 0, muncul = 0, lalu = 0; for (let i = 0; i < 110; i++) { kancil.tik(0.02); const n = kancil.gambar.terbang; puncak = Math.max(puncak, n); if (n > lalu) muncul += n - lalu; lalu = n; } return [puncak, muncul, lalu];
      }));
      assert.deepEqual(terpental, [[1, 1, 0], [1, 1, 0], [1, 1, 0]]); ok('rintangan yang diterobos Pak Tani terpental satu kali di semua jalur');

      await denganGambar(page); const memori = [];
      for (let putaran = 0; putaran < 2; putaran++) {
        for (let i = 0; i < 4; i++) {
          await page.evaluate((i) => { kancil.pilihTokoh(i); kancil.pilihStage(i); kancil.tik(0.05); kancil.mulai(); kancil.maju(12, bot); kancil.tik(0.05); kancil.maju(200, bot); for (let k = 0; k < 30; k++) { const r = kancil.gambar.renderer, f = r.render; if (k % 10) r.render = () => {}; kancil.tik(0.1); r.render = f; } }, i);
          assert.equal((await lihat(page)).mode, 'menang');
        }
        memori.push(await page.evaluate(() => { const m = kancil.gambar.renderer.info; return [m.memory.geometries, m.memory.textures, m.programs.length]; }));
      }
      assert.deepEqual(memori[1], memori[0]); ok(`4 stage dengan 4 karakter tergambar, memori tetap di putaran kedua (${memori[0].join(', ')})`);

      await tanpaGambar(page); const tajam = await page.evaluate(() => { kancil.mulai(); kancil.run.rows.length = 0; const a = [kancil.gambar.ratio]; for (let i = 0; i < 700; i++) { kancil.run.d = 50; kancil.tik(0.05, true); if (i % 50 === 49) a.push(kancil.gambar.ratio); } return a; });
      assert.ok(tajam.at(-1) >= 0.8 && tajam.at(-1) < tajam[0], tajam.join()); ok(`gambar dibuat lebih ringan di HP yang kewalahan (${tajam[0]} ke ${tajam.at(-1)})`);
      assert.deepEqual(errors, []); await browser.close();

      // Pengaturan "kurangi gerakan" di HP.
      const t = await open({ width: 240, height: 420 }, srv.url, (p) => p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]));
      try {
        await siap(t.page); await siapkanBot(t.page); await t.page.evaluate(() => { kancil.berhenti(); kancil.mulai(); kancil.maju(9, bot); while (kancil.mode === 'main') kancil.maju(0.1); for (let i = 0; i < 25; i++) kancil.tik(0.1); }); assert.equal((await lihat(t.page)).mode, 'kalah');
        await t.page.evaluate(() => { kancil.mulai(); kancil.maju(200, bot); for (let i = 0; i < 30; i++) kancil.tik(0.1); }); await denganGambar(t.page); await t.page.evaluate(() => kancil.tik(0.1)); assert.equal((await lihat(t.page)).mode, 'menang'); assert.deepEqual(t.errors, []); ok('berjalan dengan pengaturan kurangi gerakan');
      } finally { await t.browser.close(); }
    } finally { await browser.close(); }
  },

  // node tools/test-browser.mjs ukuran [folder gambar] [ukuran,ukuran]
  async ukuran() {
    const [out, pilihan] = sisa, U = [[320, 568], [360, 640], [412, 915], [700, 800], [768, 1024], [568, 320], [667, 375], [844, 390], [932, 430], [360, 800], [1024, 600], [1440, 900]].filter(([w]) => !pilihan || pilihan.split(',').includes(String(w)));
    const { browser, page, errors } = await open({ width: 360, height: 640 }, srv.url, (p) => p.evaluateOnNewDocument(() => { if (localStorage.length) return; localStorage.setItem('kancil-koin', '1234'); for (const s of ['kebun', 'hutan', 'pantai', 'kawah']) localStorage.setItem('kancil-bintang-' + s, '7'); }));
    const bad = [], kecil = [];
    const periksa = () => page.evaluate(() => {
      const o = [], W = innerWidth, H = innerHeight, L = [...document.querySelectorAll('.layar')].find((e) => !e.hidden), nama = (e) => e.id || e.className?.baseVal || e.className || e.tagName, kotak = (e) => e.getBoundingClientRect();
      const tampak = (e) => { const r = kotak(e); return r.width > 0 && r.height > 0; }, timpa = (a, b) => { const p = kotak(a), q = kotak(b); return Math.min(p.right, q.right) - Math.max(p.left, q.left) > 1 && Math.min(p.bottom, q.bottom) - Math.max(p.top, q.top) > 1; };
      for (const akar of [L, document.getElementById('hud'), document.getElementById('petunjuk')]) for (const e of akar?.querySelectorAll('h1,h2,p,button,li,span,b,div') ?? []) {
        if (!tampak(e)) continue; const r = kotak(e);
        if (r.left < -.5 || r.right > W + .5 || r.top < -.5 || r.bottom > H + .5) o.push(nama(e) + ' keluar layar');
        if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).display !== 'inline' && !e.matches('.maju, #rel')) o.push(nama(e) + ' terpotong');
        if (e.tagName === 'BUTTON' && Math.min(r.width, r.height) < 44) o.push(nama(e) + ' kekecilan');
        // Tulisan yang seharusnya sebaris tidak boleh patah.
        if ((e.tagName === 'BUTTON' && !e.querySelector('svg')) || e.id === 'infoTokoh') { const g = document.createRange(); g.selectNodeContents(e); if (new Set([...g.getClientRects()].filter((r) => r.width > 1).map((r) => Math.round(r.top / 6))).size > 1) o.push(`"${e.textContent}" jadi dua baris`); }
      }
      const j = document.querySelector('h1'), p = document.querySelector('#judul .panel'), petunjuk = document.querySelector('#petunjuk div');
      if (tampak(j) && kotak(j).bottom > kotak(p).top + 1) o.push('judul menimpa panel');
      if (tampak(petunjuk)) for (const e of document.querySelectorAll('#rel, #hud .isi, #hud .tombol')) if (tampak(e) && timpa(petunjuk, e)) o.push('petunjuk menimpa ' + nama(e));
      for (const e of document.querySelectorAll('#rel svg, #rel b')) if (tampak(e)) { const r = kotak(e); if (r.left < 0 || r.top < 0) o.push(nama(e) + ' keluar layar'); if (timpa(e, document.querySelector('#hud .tombol'))) o.push(nama(e) + ' menimpa tombol'); }
      if (document.documentElement.scrollWidth > W || document.documentElement.scrollHeight > H) o.push('halaman bisa digeser');
      if (L && L.scrollHeight > L.clientHeight + 1) o.push(`${L.id} harus digulir (${L.scrollHeight} dari ${L.clientHeight})`);
      // Sisa layar untuk melihat karakternya.
      const bebas = L && W < H ? (kotak(L.querySelector('.panel')).top - (tampak(j) ? kotak(j).bottom : 0)) / H : 1;
      return { o, bebas, id: kancil.mode };
    });
    const semua = async (n) => {
      for (const [w, h] of U) {
        await page.setViewport({ width: w, height: h, deviceScaleFactor: 1 }); await sleep(40); await diam(page);
        const { o, bebas } = await periksa(); bad.push(...o.map((b) => `${n} ${w}x${h}: ${b}`)); if (bebas < 0.25) kecil.push(`${n} ${w}x${h} ${Math.round(bebas * 100)}%`);
        if (out) { await page.evaluate(() => { for (let i = 0; i < 3; i++) kancil.tik(kancil.mode === 'main' ? 0 : 0.35); }); await denganGambar(page); await page.evaluate(() => kancil.tik(0)); await page.screenshot({ path: `${out}/${w}-${n}.png` }); await tanpaGambar(page); }
      }
    };
    try {
      await siap(page); await siapkanBot(page); await page.evaluate(() => kancil.berhenti());
      await semua('1judul'); await page.evaluate(() => { kancil.pilihTokoh(3); }); await semua('2buka');
      await page.evaluate(() => { localStorage.setItem('kancil-koin', '45'); }); await muatUlang(page); await siapkanBot(page); await page.evaluate(() => { kancil.berhenti(); kancil.pilihTokoh(3); }); await semua('3kunci');
      // Saran untuk semua rintangan berupa kalimat utuh. Yang terpanjang dipakai untuk memeriksa layar kalah.
      const saran = await page.evaluate(async () => { const { KINDS } = await import('/src/game.js'), hasil = {}; for (const k in KINDS) { kancil.mulai(); const r = kancil.run; r.awas = 5; r.rows = [{ s: r.d + 3, o: [k, k, k], safe: 0 }]; kancil.maju(2); for (let i = 0; i < 25; i++) kancil.tik(0.1); hasil[k] = document.getElementById('saran').textContent; } return hasil; });
      for (const [k, s] of Object.entries(saran)) assert.match(s, /^[A-Z][a-z -]+ (dilompati\. Pindah ke jalur lain|di bawah [a-z ]+|di [a-z -]+)\.$/, k); assert.equal(Object.keys(saran).length, 19); ok('19 rintangan punya saran yang jelas');
      const panjang = Object.entries(saran).sort((a, b) => b[1].length - a[1].length)[0][0];
      await page.evaluate(() => { kancil.pilihStage(3); kancil.pilihTokoh(0); kancil.mulai(); kancil.maju(3, bot); const r = kancil.run; r.koin = 232; r.kebal = 0; r.rows = [{ s: r.d + 3, o: ['bongkah', 'bongkah', 'bongkah'], safe: 0 }]; kancil.maju(0.6); for (let i = 0; i < 12; i++) kancil.tik(0.05); }); assert.equal(await page.evaluate(() => petunjuk.hidden), false); await semua('4lari');
      await page.click('#jedakan'); await semua('5jeda'); await page.click('#lanjut');
      await page.evaluate((k) => { const r = kancil.run; r.d = r.stage.panjang - 230; r.awas = 5; r.kebal = 0; r.rows = [{ s: r.d + 2, o: [k, k, k], safe: 0 }]; kancil.maju(2); for (let i = 0; i < 25; i++) kancil.tik(0.1); }, panjang); assert.equal((await lihat(page)).mode, 'kalah'); assert.match(await teks(page, '#capaian'), /^Hampir sampai/); await semua('6kalah');
      await page.evaluate(() => { kancil.mulai(); const r = kancil.run; r.rows.length = 0; r.d = r.stage.panjang - 2; r.koin = 120; r.sandung = 2; kancil.maju(2); for (let i = 0; i < 30; i++) kancil.tik(0.1); }); assert.equal((await lihat(page)).mode, 'menang'); await semua('7menang');
      if (kecil.length) console.log('sisa layar sempit:', kecil.join('; '));
      for (const b of bad) console.log('  ', b);
      assert.equal(bad.length, 0, 'ada tampilan yang tidak muat'); ok(`${U.length} ukuran layar x 7 keadaan muat semua`); assert.deepEqual(errors, []); ok('tanpa error');
    } finally { await browser.close(); }
  },
};
try { await T[which](); } catch (e) { console.log('GAGAL', which, '-', e.message.slice(0, 1500), e.stack.match(/test-browser\.mjs:\d+/g)?.join(' ')); process.exitCode = 1; } finally { srv.close(); }
