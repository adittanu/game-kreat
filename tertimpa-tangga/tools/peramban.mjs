// Dipakai bersama oleh tes di browser. Isinya fungsi yang dijalankan di dalam halaman, jadi tidak boleh memakai apa pun dari luar.
import { sajikan } from '../../situs/tools/alat.mjs'; import { buatServer } from '../server/server.mjs';
export const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));
/** Situs beserta server meja online-nya, sementara dan hanya bisa dibuka dari mesin ini. */
export async function sajikanOnline(pilihan = {}) { const isi = buatServer({ awalan: '/tertimpa-tangga/online/', jam: 60, ...pilihan }), srv = await sajikan(undefined, 0, (q, r) => q.url.startsWith('/tertimpa-tangga/online/') && (void isi.layani(q, r), true)); return { ...srv, meja: isi.semua, tutup() { isi.berhenti(); srv.tutup(); } }; }

// Bingkai berikutnya dijalankan sekian milidetik lagi, tanpa menunggu layar. Halaman yang tidak di depan tidak mendapat bingkai dari browser, jadi tes dua HP selalu butuh ini.
export const kilat = (jeda = 4) => { window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), jeda); window.cancelAnimationFrame = clearTimeout; };
// Mesin tanpa GPU butuh sekitar satu detik untuk satu gambar 3D, jadi gambarnya hanya dibuat selama window.penuh.
export const gambarSeperlunya = () => { const r = tertimpa.A.renderer, asli = r.render.bind(r); window.penuh = false; window.tergambar = 0; r.render = (s, k) => { if (window.penuh) { asli(s, k); window.tergambar++; } }; };
export const potret = async (page, berkas) => { await page.evaluate(() => new Promise((ok) => { window.penuh = true; const dari = window.tergambar, cek = () => { if (window.tergambar < dari + 2) return requestAnimationFrame(cek); window.penuh = false; requestAnimationFrame(ok); }; cek(); })); await page.screenshot({ path: berkas, ...(berkas.endsWith('.jpg') && { quality: 88 }) }); };

// Yang terlihat harus sama dengan aturan: letak pemain, angka di atas, ular, tangga, kambing, dan tempurung.
export const periksaPapan = () => {
  const { A, s } = tertimpa, b = [], nama = s.pemain.map((q) => q.tokoh), angka = [...document.querySelectorAll('.org b')].map((e) => +e.textContent);
  s.pemain.forEach((q, i) => { const p = A.pion[i], z = p.b.akar.position, t = A.diKotak(q.n); if (!p.nempel && p.n !== q.n) b.push(`${nama[i]} digambar di ${p.n}, seharusnya ${q.n}`); if (angka[i] !== q.n) b.push(`angka ${nama[i]} ${angka[i]}, seharusnya ${q.n}`); if (!p.nempel && !p.diTiang && q.n > 0 && Math.hypot(z.x - t.x, z.z - t.z) > 0.75) b.push(`${nama[i]} tidak berdiri di kotak ${q.n}`); if (Math.abs(z.y - t.y) > 0.1 && !p.nempel && !p.diTiang) b.push(`${nama[i]} melayang ${(z.y - t.y).toFixed(2)}`); if (!!p.kambing !== q.kambing) b.push(`kambing ${nama[i]} tidak cocok`); if (!!p.b.batok?.visible !== q.buta) b.push(`tempurung ${nama[i]} tidak cocok`); if (p.rebah !== q.diam > 0) b.push(`duduknya ${nama[i]} tidak cocok, diam ${q.diam}`); if (p.b.skala !== 0.42 || !p.b.akar.parent) b.push(`ukuran ${nama[i]} salah`); });
  if (Math.abs(A.ular.s - s.ular.h) > 0.01 || A.ular.l !== s.ular.l) b.push(`ular digambar di ${A.ular.s} panjang ${A.ular.l}, seharusnya ${s.ular.h} panjang ${s.ular.l}`); const t = Object.keys(s.isi).filter((n) => s.isi[n].t === 'tangga').sort().join(); if ([...A.tanggaDi()].sort().join() !== t) b.push(`tangga di ${[...A.tanggaDi()]}, seharusnya ${t}`); return b;
};

/* Pemain tiruan di dalam halaman. Dia menjawab setiap kali layarnya bertanya, dan mencatat papannya tiap kali permainannya berhenti menunggu seseorang.
   robot.jalan = false menghentikannya. catatan berisi [permainan, langkah, isi papan], untuk dicocokkan dengan server. Butuh window.periksaPapan. */
export const robot = () => {
  const R = (window.robot = { jalan: true, catatan: [], salah: [], hitung: {} }), $ = (x) => document.getElementById(x), kini = () => performance.now(); let dicatat = '', sejak = 0, n = 0, jarumTepat; const hitung = (k) => (R.hitung[k] = (R.hitung[k] || 0) + 1), ketuk = (e) => e.dispatchEvent(new PointerEvent('pointerdown', { clientX: 40, clientY: innerHeight - 60, bubbles: true, cancelable: true }));
  // Penonton tidak menunggu ular yang berjalan di luar layar, jadi papannya diberi waktu sebentar untuk tenang.
  function catat() { const { G, s, menunggu } = tertimpa, menonton = $('judulPanel').classList.contains('nanti'); if (!G || !s || !(menunggu || menonton) || G.langkah[G.ke]) { sejak = 0; return; } const kunci = `${G.main}.${G.ke}`; if (kunci === dicatat) return; const b = periksaPapan(); if (b.length && kini() - (sejak ||= kini()) < 800) return; dicatat = kunci; sejak = 0; R.catatan.push([G.main, G.ke, JSON.stringify(s)]); R.salah.push(...b.map((x) => `langkah ${G.ke}: ${x}`)); hitung(menunggu ? 'ditanya' : 'menonton'); }
  setInterval(() => {
    if (!window.siap) return; const { layar, menunggu, lomba } = tertimpa; if (layar === 'main') catat(); if (!R.jalan) return; const isi = $('isi');
    if (layar === 'lomba' && lomba) { if (lomba.menungguSiap) { hitung(`lomba ${lomba.L.jenis}`); ketuk($('lomba')); } else if (lomba.jalan && lomba.L.juara === null && (lomba.L.jenis !== 'bantal' || lomba.L.asli) && Math.random() < 0.5) ketuk($('lomba')); return; }
    if (layar !== 'main' || !menunggu || isi.classList.contains('terkirim')) return; const jarum = isi.querySelector('.jarum b');
    if (jarum) { jarumTepat ??= n++ % 4 !== 2; const x = Math.abs(new DOMMatrix(getComputedStyle(jarum).transform).e), l = isi.querySelector('.jarum i').offsetWidth / 2, b = isi.querySelector('.utama:not(:disabled)'); if (b && (jarumTepat ? x < l * 0.6 : x > l * 1.4)) { jarumTepat = undefined; hitung('jarum'); ketuk(b); } return; }
    const b = [...isi.querySelectorAll('.pilih, .utama')]; if (!b.length) return; hitung(b[0].classList.contains('teks') ? 'tanya' : b.length > 1 ? 'pilih' : 'lempar'); b[n++ % b.length].click();
  }, 12);
};
