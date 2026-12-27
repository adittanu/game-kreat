// Memeriksa halaman depan di banyak ukuran layar dan jumlah game: node tools/tes-depan.mjs [hp|lebar], beberapa detik per bagian.
// Awali dengan ALAMAT=https://game.kreat.id/ untuk memeriksa yang tayang.
// Dua bagiannya berdiri sendiri, jadi boleh dijalankan bersamaan. Hanya tata letaknya yang dihitung, tanpa menggambar. Untuk melihat hasilnya: tools/foto-depan.mjs. Yang dicari: tulisan keluar panel, terpotong, saling menutupi, atau terlalu kecil, tombol yang salah sasaran, dan gambar yang bolong di pinggir panel.
import { GAME } from '../daftar-game.mjs'; import { bagiBaris } from '../depan.mjs'; import { open, sajikan } from './alat.mjs';
const [bagian = 'hp'] = process.argv.slice(2), UKURAN = { hp: [[320, 568], [360, 640], [375, 553], [390, 664], [390, 844], [412, 915], [430, 932], [540, 960]], lebar: [[640, 360], [844, 390], [932, 430], [768, 1024], [1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1440]] }[bagian], TAYANG = process.env.ALAMAT, ISI = TAYANG ? [''] : ['', '?banyak=3', '?banyak=4', '?banyak=7', '?banyak=12'];
const s = await sajikan(), DEPAN = TAYANG || s.url + '/situs/', { browser, page, errors } = await open({ width: 390, height: 844 }, DEPAN), salah = [], em = {};
for (const isi of ISI) {
  await page.goto(DEPAN + isi, { waitUntil: 'load' }); await page.addStyleTag({ content: '*{animation:none!important;transition:none!important}img{visibility:hidden}' }); await page.evaluate(() => document.fonts.ready);
  for (const [w, h] of UKURAN) {
    await page.setViewport({ width: w, height: h });
    const hasil = await page.evaluate(() => {
      const keluh = [], kotak = (e) => e.getBoundingClientRect(), ada = (e) => e && kotak(e).width > 0 && kotak(e).height > 0, tindih = (a, b) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1;
      const tulis = (e) => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect(); };
      if (document.documentElement.scrollWidth > innerWidth) keluh.push(`halaman melebar ${document.documentElement.scrollWidth}`);
      const kepala = [...document.querySelectorAll('header>*')].map(tulis); if (tindih(...kepala)) keluh.push('tulisan kepala bertumpuk'); const em = {};
      document.querySelectorAll('.panel').forEach((p, i) => {
        const nama = `${p.classList[1]}#${i + 1}`, P = kotak(p), logo = p.querySelector('.logo svg, .logo>span'), L = kotak(logo), isi = [...p.querySelectorAll('.teks>*')].filter(ada), batas = getComputedStyle(p.querySelector('.latar')).clipPath;
        // Batas miringnya dibaca dari clip-path, lalu tiap sudut tulisan harus ada di dalamnya.
        const titik = batas.match(/polygon\((.*)\)/)[1].split(/,(?![^(]*\))/).map((t) => { const [x, y] = t.trim().match(/calc\([^)]*\)|\S+/g).map((v, k) => { const n = k ? P.height : P.width; return v.replace(/calc\(|\)/g, '').replace(/([+-]) /g, '$1').split(' ').reduce((a, u) => a + (u.endsWith('%') ? (parseFloat(u) * n) / 100 : parseFloat(u)), 0); }); return [x + P.left, y + P.top]; });
        const dalam = (x, y) => { let c = false; for (let a = 0, b = 3; a < 4; b = a++) if (titik[a][1] > y !== titik[b][1] > y && x < ((titik[b][0] - titik[a][0]) * (y - titik[a][1])) / (titik[b][1] - titik[a][1]) + titik[a][0]) c = !c; return c; };
        for (const [n, r] of [['judul', L], ...isi.map((e) => [e.className || 'kalimat', e.classList.contains('main') ? kotak(e) : tulis(e)])]) if (![[r.left, r.top], [r.right, r.top], [r.left, r.bottom], [r.right, r.bottom]].every(([x, y]) => dalam(x, y))) keluh.push(`${nama}: ${n} keluar panel`);
        const susun = [L, ...isi.map((e) => (e.classList.contains('main') ? kotak(e) : tulis(e)))]; for (let a = 0; a < susun.length; a++) for (let b = a + 1; b < susun.length; b++) if (tindih(susun[a], susun[b])) keluh.push(`${nama}: tulisan ${a} dan ${b} bertumpuk`);
        if (!i) kepala.forEach((k) => { if (tindih(k, L)) keluh.push(`${nama}: judul menabrak kepala halaman`); });
        for (const e of isi) if (parseFloat(getComputedStyle(e).fontSize) < 13) keluh.push(`${nama}: huruf ${getComputedStyle(e).fontSize}`);
        if (!p.querySelector('.logo svg')) { const f = parseFloat(getComputedStyle(logo).fontSize); if (f < 21) keluh.push(`${nama}: judul cuma ${f.toFixed(1)}px`); em[p.classList[1]] = +(logo.scrollWidth / f).toFixed(2); }
        const D = kotak(p.querySelector('.dunia')); if (D.left > P.left + 1 || D.right < P.right - 1) keluh.push(`${nama}: latar bolong ${Math.round(D.left - P.left)} / ${Math.round(P.right - D.right)}`);
        const T = kotak(p.querySelector('.tokoh .kotak')); if (T.right > P.right + T.width * 0.08) keluh.push(`${nama}: tokoh terpotong di kanan`);
        // Ketukan di tengah dan di tiap sudut miringnya harus membuka game itu sendiri. Kotak panel yang berdekatan saling menindih, jadi sudutnya paling rawan.
        const tx = (P.left + P.right) / 2, ty = (P.top + P.bottom) / 2; for (const [x, y] of [[tx, ty], ...titik.map(([x, y]) => [x + Math.sign(tx - x) * 14, y + Math.sign(ty - y) * 12])]) { scrollTo(0, Math.max(0, y - innerHeight / 2)); const kena = document.elementFromPoint(x, y - scrollY); if (kena !== p.querySelector('.buka')) keluh.push(`${nama}: ketukan di ${Math.round(x)},${Math.round(y)} kena ${kena?.className || kena?.tagName}`); } scrollTo(0, 0);
      });
      return { keluh, em, n: document.querySelectorAll('.panel').length, tinggi: document.documentElement.scrollHeight };
    });
    Object.assign(em, hasil.em); for (const k of hasil.keluh) salah.push(`${isi || 'tayang'} ${w}x${h} ${k}`);
    if (!isi) console.log(`${w}x${h}: ${hasil.n} game dalam ${(hasil.tinggi / h).toFixed(2)} layar`);
  }
}
for (const g of GAME) if (g.judul && em[g.id] && em[g.id] > g.em) salah.push(`${g.id}: em seharusnya ${em[g.id]}, tertulis ${g.em}`);
for (let n = 1; n < 40; n++) { const b = bagiBaris(n); if (b.reduce((a, c) => a + c, 0) !== n || (n > 1 && b.some((c) => c < 2 || c > 3))) salah.push(`pembagian ${n} game: ${b}`); }
await browser.close(); s.tutup(); if (errors.length) salah.push(...errors.slice(0, 5)); console.log('em', JSON.stringify(em)); console.log(salah.length ? `${salah.length} masalah:\n` + salah.slice(0, 40).join('\n') : `Bagian ${bagian}: semua beres`); process.exitCode = salah.length ? 1 : 0;
