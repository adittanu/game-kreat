// Tampilan di atas gambar 3D: papan nama, panel bawah, sandal yang dilempar, balon kata, dan kartu kejutan.
import { gerak, laju, luncur, tunggu } from './gerak.js'; import { WARNA_SANDAL } from './benda.js'; import { jarumUntuk, letakJarum } from './lomba.js'; import { lintasan } from './pegas.js'; import { bunyi } from './suara.js';
export const $ = (id) => document.getElementById(id);
export const buat = (tag, kelas, isi) => { const e = document.createElement(tag); if (kelas) e.className = kelas; if (isi !== undefined) e.textContent = isi; if (tag === 'button') e.type = 'button'; return e; };
const campur = (a, b, k) => a + (b - a) * k; export const gambar = (src) => { const e = new Image(); e.src = src; e.alt = ''; e.draggable = false; return e; };

const TENGAH = 0.36; // bagian hijau muda di tengah jarum, tempat ketukan yang pas

export function buatHud(A, rasa) {
  const isi = $('isi'), awang = $('awang'), lapisSandal = $('sandal'), G = A.gambar; let kotakNama = [];
  // ---------- Papan nama ----------
  function pasangNama(pemain, nama) {
    $('atas').replaceChildren(...pemain.map((q, i) => { const e = buat('div', 'org'), b = buat('b', '', '0'), t = buat('div', 'tempel'); const tulisan = buat('span', '', nama(i)); e.append(gambar(G.muka[q.tokoh].biasa), tulisan, b, t); kotakNama[i] = { e, b, t, tulisan, foto: e.firstChild, kunci: '' }; return e; }));
    const j = buat('button'); j.id = 'jeda'; j.setAttribute('aria-label', 'Jeda'); j.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>'; $('atas').append(j);
  }
  const giliran = (i) => kotakNama.forEach((k, j) => k.e.classList.toggle('main', i === j));
  // hilang: orangnya sedang digantikan bot.
  const gantiNama = (i, teks, hilang) => { const k = kotakNama[i]; if (!k) return; k.tulisan.textContent = teks; k.e.classList.toggle('hilang', !!hilang); };
  function angka(i, n) { const b = kotakNama[i].b, t = String(n); if (b.textContent === t) return; b.textContent = t; b.classList.remove('ubah'); void b.offsetWidth; b.classList.add('ubah'); }
  function status(s) { s.pemain.forEach((q, i) => { const k = kotakNama[i], kunci = [q.kambing, q.buta, q.diam > 0, q.utang.length].join(); if (k.kunci === kunci) return; k.kunci = kunci; k.foto.src = G.muka[q.tokoh][q.diam ? 'pusing' : 'biasa']; const d = []; if (q.kambing) d.push(gambar(G.kejutan.kambing)); if (q.buta) d.push(gambar(G.kejutan.tempurung)); if (q.utang.length) d.push(gambar(G.kejutan.lubang)); k.t.replaceChildren(...d.slice(0, 2).map((x) => { const e = buat('i'); e.append(x); return e; })); }); }

  // ---------- Panel ----------
  // nanti: menunggu orang di HP lain, jadi judulnya diikuti titik yang berjalan.
  function kabar(judul, ket = '', nanti = false) { $('judulPanel').textContent = judul; $('judulPanel').classList.toggle('nanti', nanti); $('ketPanel').textContent = ket; $('ketPanel').hidden = !ket; }
  let nomorIsi = 0; function kosongkan(sandalJuga = true) { nomorIsi++; usaiSentil?.(); $('panel').dataset.padat = ''; cancelAnimationFrame(jalanJarum); isi.replaceChildren(); isi.classList.remove('masuk', 'terkirim'); if (sandalJuga) lapisSandal.replaceChildren(); }
  const tombol = (teks, kelas, fn) => { const b = buat('button', kelas, teks); b.addEventListener('click', () => { bunyi('ketuk'); fn(); }); return b; };

  // Batas waktu menjawab di meja online. Promise-nya selesai waktu garisnya habis, dan tidak pernah selesai kalau dihentikan lebih dulu.
  let jamWaktu = 0; function berhentiWaktu() { clearTimeout(jamWaktu); $('waktu').hidden = true; }
  const waktu = (detik) => new Promise((ok) => { berhentiWaktu(); const g = $('waktu'); g.style.setProperty('--lama', `${detik}s`); g.replaceChildren(buat('i')); g.hidden = false; jamWaktu = setTimeout(ok, detik * 1000); });
  // Pertanyaannya ditutup tanpa dijawab, karena waktunya habis atau server sudah punya jawabannya.
  function batal() { berhentiWaktu(); tandai([]); kosongkan(false); tata = null; }

  // ---------- Lempar sandal ----------
  let sandal = [], kini = null, terang = null, tata = null, tenaga = 1, usaiSentil = null; // tata() menaruh ulang sandal kalau ukuran layar berubah
  const pasang = (o) => { o.e.style.transform = `translate(${o.x}px,${o.y}px) rotate(${o.z}deg) rotateX(${o.balik}deg) scale(${o.s})`; };
  // Pudarnya di gambar, bukan di pembungkusnya. Opacity di pembungkus meratakan putaran 3D, dan sandal yang tengkurap jadi tergambar tengadah.
  const pudar = (o, v, halus) => { for (const g of o.e.children) { g.style.transition = halus ? 'opacity .2s' : ''; g.style.opacity = v; } };
  const ukuranPanel = () => { const a = lapisSandal.getBoundingClientRect(), b = isi.getBoundingClientRect(); return { x: b.left - a.left, l: b.width, y: b.top - a.top, bt: b.height, a }; };
  function siapkanSandal() {
    lapisSandal.replaceChildren(); sandal = WARNA_SANDAL.map((c, i) => { const e = buat('div', 'sdl'); e.append(gambar(G.sandal[c].atas), gambar(G.sandal[c].bawah)); lapisSandal.append(e); return { e, z: (i % 2 ? 1 : -1) * 6, balik: 0, s: 1 }; });
    tata = () => { const u = ukuranPanel(), w = Math.min(u.l, 420) / 7, x0 = u.x + (u.l - w * 7) / 2, y = u.y + Math.max(20, (u.bt - 72) / 2); sandal.forEach((o, i) => { o.x = o.rx = x0 + w * (i + 0.5); o.y = o.ry = y; pasang(o); }); }; tata();
  }
  /** hasil: tujuh boolean, true kalau tengadah. gelap: sandalnya hilang sebelum mendarat, buat yang kepalanya tertutup tempurung. */
  async function lemparSandal(hasil, gelap, tempo = 1, aku = false) {
    tata = null; bunyi('lempar'); const kuat = tenaga; tenaga = 1; let terasa = false; for (const o of sandal) { o.e.style.zIndex = ''; pudar(o, 1); } const tinggi = Math.min(innerHeight * 0.42, 340) * kuat; await Promise.all(sandal.map(async (o, i) => {
      const x = o.x, y = o.y, z = o.z, b = o.balik, xx = o.rx + (Math.random() - 0.5) * 22, yy = o.ry + (Math.random() - 0.5) * 14, zz = (Math.random() - 0.5) * 80, putar = Math.floor(b / 360) * 360 + 360 * (2 + Math.floor(Math.random() * 2)) + (hasil[i] ? 0 : 180), puncak = Math.max(50, tinggi * (0.75 + Math.random() * 0.45)), lama = (0.6 + Math.random() * 0.32) * tempo * (0.8 + kuat * 0.2), J = lintasan({ naik: puncak, turun: yy - y, lama, pantul: 0.26 });
      await tunggu(0.02 + Math.random() * 0.1); // Sesudah menyentuh lantai, sandalnya terpental kecil sambil bergoyang sampai rata.
      await luncur(J, (w) => { const k = Math.min(1, w / lama), t = Math.max(0, w - lama), h = J.tinggi(w); o.x = campur(x, xx, J.maju(w, 0.05)) + Math.sin(k * Math.PI) * (xx - innerWidth / 2) * 0.12; o.y = y - h; o.z = campur(z, zz + (putar > 1000 ? 360 : -360), k); o.balik = campur(b, putar, k) + (t ? 24 * Math.sin(t * 40) * Math.exp(-t * 10) : 0); o.s = 1 + Math.max(0, (h + yy - y) / puncak) * 0.5; if (gelap) pudar(o, Math.min(1, Math.max(0, 2.6 - k * 4))); pasang(o); }, (ke) => { if (ke) return; bunyi('plak', 0.5 + Math.random() * 0.4); if (!terasa) { terasa = true; rasa('sandal', { aku }); } }); Object.assign(o, { x: xx, y: yy, z: zz, balik: putar, s: 1 }); pasang(o);
    }));
  }
  // Kumpulkan yang tengadah di kiri dan yang tengkurap di kanan. tempat: dua titik tengah tumpukan di dalam panel.
  async function kelompokkan(hasil, tempat, ukuran = 1, lama = 0.3) { const n = [hasil.filter(Boolean).length, hasil.filter((x) => !x).length], ke = [0, 0]; await Promise.all(sandal.map((o, i) => { const g = hasil[i] ? 0 : 1, j = ke[g]++, p = tempat[g], jarak = Math.min(17, p.lebar / Math.max(1, n[g])) * ukuran, a = { ...o }, x = p.x + (j - (n[g] - 1) / 2) * jarak, z = (j - (n[g] - 1) / 2) * 5; o.e.style.zIndex = j; return gerak(lama, (k) => { o.x = campur(a.x, x, k); o.y = campur(a.y, p.y, k); o.z = campur(a.z, z, k); o.s = campur(a.s, ukuran, k); pasang(o); }); })); }
  const redupkan = (hasil, g) => { terang = g; sandal.forEach((o, i) => pudar(o, (hasil[i] ? 0 : 1) === g ? 1 : 0.28, true)); [...($('pil')?.children || [])].forEach((e, x) => (e.style.opacity = x === g ? 1 : 0.4)); };
  // Tombolnya diketuk, atau sandalnya disentil ke atas. Makin cepat sentilannya, makin tinggi lemparannya. Hasilnya tetap dari aturan.
  function tungguLempar(judul, ket) {
    return new Promise((ok) => {
      kabar(judul, ket); kosongkan(); const P = $('panel'), lempar = (kuat) => { if (!usaiSentil) return; usaiSentil(); tenaga = kuat; b.remove(); ok(true); }, b = tombol('Lempar sandal', 'utama', () => lempar(1)); isi.append(b); siapkanSandal(); b.focus({ preventScroll: true });
      let j = null; const angkat = (dy) => sandal.forEach((o, i) => { o.y = o.ry + dy * (0.76 + ((i * 3) % 7) * 0.05); pasang(o); }), balik = () => { const dari = j?.dy || 0; j = null; if (dari) gerak(0.16, (k) => { if (usaiSentil && !j) angkat(dari * (1 - k)); }); };
      const gerakan = { pointerdown(e) { if (!j && e.isPrimary) j = { id: e.pointerId, y: e.clientY, dy: 0, jejak: [[e.timeStamp, e.clientY]] }; }, pointermove(e) { if (j?.id !== e.pointerId) return; j.jejak.push([e.timeStamp, e.clientY]); j.dy = Math.max(-120, Math.min(12, e.clientY - j.y)); if (Math.abs(j.dy) > 6) P.setPointerCapture?.(j.id); angkat(j.dy); }, pointerup(e) { if (j?.id !== e.pointerId) return; const awal = j.jejak.find(([t]) => e.timeStamp - t < 90) || j.jejak.at(-1), cepat = (awal[1] - e.clientY) / Math.max(8, e.timeStamp - awal[0]); if (j.y - e.clientY > 28 && cepat > 0.25) lempar(Math.min(1.35, 0.85 + cepat * 0.25)); else balik(); }, pointercancel: balik, touchmove: (e) => e.preventDefault() /* tanpa ini, Chrome mengira layarnya digulir dan menelan ketukan berikutnya */ };
      P.classList.add('sentil'); for (const [n, f] of Object.entries(gerakan)) P.addEventListener(n, f); usaiSentil = () => { usaiSentil = null; P.classList.remove('sentil'); for (const [n, f] of Object.entries(gerakan)) P.removeEventListener(n, f); };
    });
  }

  /* Dua kartu pilihan. lihat(o) mengembalikan { judul, ke, ular, buruk, baik } untuk satu pilihan. k.buta: sandalnya diganti gambar tempurung. */
  function pilih(k, lihat, papan) {
    return new Promise((ok) => {
      const [a, b] = [k.pilihan[0].jalan, k.pilihan.find((o) => !o.geser && o !== k.pilihan[0]).jalan]; let gas = false; const cari = (n) => k.pilihan.find((o) => o.jalan - o.geser === n && !!o.geser === gas) || k.pilihan.find((o) => o.jalan === n && !o.geser), usai = (j) => { papan([]); ok(j); };
      const kartu = [a, b].map((n) => { const e = buat('button', 'pilih'), atas = buat('div', 'atasnya'), t = buat('div', 'tumpuk'), j = buat('strong'), ke = buat('span'), ul = buat('span'); atas.append(t, j); e.append(atas, ke, ul); e.addEventListener('click', () => { bunyi('ketuk'); usai(k.pilihan.indexOf(cari(n))); }); return { e, n, t, j, ke, ul }; });
      const segar = () => { const L = kartu.map((c) => { const o = cari(c.n), v = lihat(o); c.j.textContent = v.judul; c.ke.textContent = v.ke; c.ul.textContent = v.ular; c.ul.className = v.buruk ? 'buruk' : v.baik ? 'baik' : ''; return o; }); papan(L, (o) => usai(k.pilihan.indexOf(o))); if (dua.isConnected) muat(); }, dua = buat('div', 'dua');
      // Keterangannya kadang tiga atau empat baris. Kalau tidak muat, gambar sandalnya mengecil dulu, baru keterangan di atasnya disembunyikan.
      const muat = () => { for (const x of ['', 'rapat', 'sesak']) { $('panel').dataset.padat = x; if (kartu.every((c) => { const r = c.e.getBoundingClientRect(); return c.t.parentNode.getBoundingClientRect().top >= r.top + 3 && c.ul.getBoundingClientRect().bottom <= r.bottom - 4; })) break; } }; dua.append(...kartu.map((c) => c.e));
      kosongkan(false); isi.classList.add('masuk'); isi.append(dua); const bawah = buat('div', 'sejajar'); if (k.bolehUlang) bawah.append(tombol('Lempar ulang', 'kedua', () => usai('ulang'))); if (k.pilihan.some((o) => o.geser)) { const g = tombol(k.teksGas, 'kedua', () => { gas = !gas; g.setAttribute('aria-pressed', gas); segar(); }); g.setAttribute('aria-pressed', 'false'); bawah.append(g); } if (bawah.children.length) isi.append(bawah); segar(); kartu[0].e.focus({ preventScroll: true });
      if (k.buta) { for (const c of kartu) c.t.append(gambar(G.kejutan.tempurung)); return; }
      tata = (lama = 0.01) => { muat(); const u = ukuranPanel(); return kelompokkan(k.sandal, kartu.map((c) => { const r = c.t.getBoundingClientRect(); return { x: r.left - u.a.left + r.width / 2, y: r.top - u.a.top + r.height / 2, lebar: r.width - 16 }; }), Math.min(1, kartu[0].t.clientHeight / 56), lama); }; tata(0.3);
    });
  }
  const duaTumpuk = (hasil, lama) => { kosongkan(false); for (const o of sandal) pudar(o, 1); tata = (l = 0.01) => { const u = ukuranPanel(); return kelompokkan(hasil, [0.27, 0.73].map((x) => ({ x: u.x + u.l * x, y: u.y + Math.max(24, u.bt * 0.32), lebar: 90 })), 1, l); }; return tata(lama); }, pil = (...e) => { const p = buat('div'); p.id = 'pil'; p.append(...e); isi.append(p); };
  // Pilihan yang sudah diambil: dua kelompok sandal dengan keterangan di bawahnya.
  async function terpilih(hasil, jalanDulu, jalan, ular, lama = 0.3) {
    kini = [hasil, jalanDulu, jalan, ular]; const g = jalanDulu ? 0 : 1, jadi = duaTumpuk(hasil, lama), ini = nomorIsi; await jadi; if (ini !== nomorIsi) return; // panelnya sudah dipakai yang lain
    const a = buat('span', '', jalan ? `Jalan ${jalan}` : 'Diam'), b = buat('span', 'ular', ular ? `Ular ${ular}` : 'Ular diam'); pil(...(g ? [b, a] : [a, b])); if (terang !== null) redupkan(hasil, terang); await tunggu(0.3);
  }
  // Orang di HP lain sedang memilih: dua tumpuk sandal dengan jumlahnya, tanpa tombol.
  async function menimbang(hasil) { const jadi = duaTumpuk(hasil, 0.3), ini = nomorIsi; await jadi; if (ini !== nomorIsi) return; const n = hasil.filter(Boolean).length; pil(buat('span', '', String(n)), buat('span', '', String(hasil.length - n))); }
  // Sandal yang sudah dilempar, langsung di tempatnya. Dipakai waktu menyusul di tengah giliran.
  function taruhSandal(hasil) { siapkanSandal(); sandal.forEach((o, i) => { o.balik = hasil[i] ? 0 : 180; pasang(o); }); }
  // Tampilkan lagi pilihan itu setelah panelnya dipakai jarum atau pertanyaan.
  function pulihkan() { kosongkan(); if (!kini) return; const g = terang; taruhSandal(kini[0]); terpilih(...kini, 0.01); redupkan(kini[0], g); }
  function giliranBaru() { kini = terang = null; kosongkan(); }
  const tanyaDua = (daftar) => new Promise((ok) => { kosongkan(); isi.classList.add('masuk'); const d = buat('div', 'dua longgar'); d.append(...daftar.map(([judul, ket, nilai]) => { const e = buat('button', 'pilih teks'); e.append(buat('strong', '', judul), buat('span', '', ket)); e.addEventListener('click', () => { bunyi('ketuk'); ok(nilai); }); return e; })); isi.append(d); d.firstChild.focus({ preventScroll: true }); });

  // Garis dengan jarum yang bergoyang. goyang(x) dipanggil tiap bingkai supaya tangganya ikut miring.
  let jalanJarum = 0; function garisJarum(k, goyang) {
    const { lebar, lama } = jarumUntuk(k), bar = buat('div', 'jarum'), hijau = buat('i'), j = buat('b'), mulai = performance.now() + Math.random() * 400; hijau.style.width = `${lebar * 92}%`; bar.append(hijau, j); const G = { bar, x: 0, henti: false };
    G.taruh = (x) => { G.x = x; j.style.transform = `translateX(${(x * 0.46 * bar.clientWidth).toFixed(1)}px)`; goyang(x); }; const putar = () => { if (G.henti) return; G.taruh(letakJarum(Math.max(0, performance.now() - mulai) / 1000, lama)); jalanJarum = requestAnimationFrame(putar); }; G.mulai = () => { isi.prepend(bar); putar(); };
    G.berhenti = () => { G.henti = true; cancelAnimationFrame(jalanJarum); const x = Math.abs(G.x), kena = x <= lebar; G.pas = x <= lebar * TENGAH; bar.classList.add(kena ? 'kena' : 'luput'); if (G.pas) bar.classList.add('pas'); bunyi(G.pas ? 'pas' : kena ? 'senang' : 'goyang'); return kena; }; return G;
  }
  /* Jarum keseimbangan. Mengembalikan { naik, selamat, x }, dan x adalah letak jarumnya waktu diketuk. */
  function jarum(k, teks, goyang, saatPas) {
    return new Promise((ok) => {
      kosongkan(); const G = garisJarum(k, goyang), usai = async (naik) => { if (G.henti) return; if (!naik) { G.henti = true; cancelAnimationFrame(jalanJarum); return ok({ naik: false }); } const kena = G.berhenti(); if (G.pas) saatPas(); b.disabled = true; await tunggu(0.22); ok({ naik: true, selamat: kena, x: G.x }); };
      const b = buat('button', 'utama', teks.naik); b.addEventListener('pointerdown', (e) => { e.preventDefault(); usai(true); }); b.addEventListener('click', () => usai(true)); if (k.bolehBerhenti) { const d = buat('div', 'sejajar imbang'); d.append(tombol(teks.henti, 'kedua', () => usai(false)), b); isi.append(d); } else isi.append(b); G.mulai(); b.focus({ preventScroll: true });
    });
  }
  // Jarum milik orang di HP lain. henti(x) menaruhnya di tempat dia mengetuk.
  function tontonJarum(k, goyang) { kosongkan(); const G = garisJarum(k, goyang); G.mulai(); return { async henti(x) { G.taruh(x); G.berhenti(); await tunggu(0.45); } }; }

  // ---------- Yang melayang di atas papan ----------
  let layang = []; const tempel = (e, di, geser = 0) => { const o = { e, di, geser, luar: buat('div', 'titik') }; o.luar.append(e); layang.push(o); awang.append(o.luar); letakkan(o); return o; }, lepas = (o) => { layang = layang.filter((x) => x !== o); o.luar.remove(); };
  function letakkan(o) { let [x, y] = A.layar(o.di()), X = x; if (o.geser) { const w = o.e.offsetWidth / 2 + o.geser, { kanan, atas, bawah } = A.layarUkuran().sela; X = Math.max(w, Math.min(innerWidth - kanan - w, x)); y = Math.max(Math.min(y, innerHeight - bawah - 4), atas + o.e.offsetHeight + 16); o.e.style.setProperty('--e', `${Math.max(-w + 24, Math.min(w - 24, x - X))}px`); } o.luar.style.transform = `translate(${X.toFixed(1)}px,${y.toFixed(1)}px)`; }
  const ikuti = () => layang.forEach(letakkan);
  // Kata seru dan balon bergantian. Balon menunggu kata serunya habis, dan kata seru langsung menutup balon.
  let kata = null; const tutupBalon = () => { for (const o of layang.filter((o) => o.milik !== undefined)) lepas(o); };
  function balon(i, teks, lama = 1.5) { if (!teks) return; if (kata) { kata.then(() => balon(i, teks, lama)); return; } tutupBalon(); const o = tempel(buat('div', 'balon', teks), typeof i === 'number' ? () => A.kepala(i, 1.12) : i, 8); o.milik = i; tunggu(lama * Math.max(1, laju.v * 0.6)).then(() => { o.e.classList.add('pergi'); setTimeout(() => lepas(o), 200); }); }
  function jeroan(teks, di, lama = 0.85) { tutupBalon(); const e = buat('div', 'jeroan', teks); e.style.setProperty('--n', teks.length); const o = tempel(e, di, 26), k = (kata = tunggu(lama).then(() => { if (kata === k) kata = null; o.e.classList.add('pergi'); setTimeout(() => lepas(o), 200); })); }
  // ular: tempat kepala ularnya berhenti untuk tiap pilihan, [kotak, jumlah langkah]. Hanya keterangan, jadi tidak bisa diketuk. Letaknya di samping, supaya tidak menutupi tanda kuning di kotak bawahnya.
  function tandai(daftar, pilih, ular = []) { for (const o of layang.filter((o) => o.tanda)) lepas(o); for (const [n, teks] of ular) { const e = buat('div', `tanda ular ${A.layar(A.diKotak(n))[0] < innerWidth / 2 ? 'kanan' : 'kiri'}`, teks); e.prepend(gambar(G.ular)); tempel(e, () => A.diKotak(n)).tanda = true; } for (const [n, teks, nilai] of daftar) { const b = buat('button', 'tanda', teks); b.tabIndex = -1; b.addEventListener('click', () => pilih(nilai)); tempel(b, () => A.diKotak(n)).tanda = true; } }
  const bersihkan = () => { berhentiWaktu(); cancelAnimationFrame(jalanJarum); kini = terang = null; sandal = []; for (const o of layang) o.luar.remove(); layang = []; kata = null; tutupKartu(); kosongkan(); tata = null; };

  // ---------- Kartu kejutan ----------
  function kartu(foto, judul, teks) { const k = $('kartu'); k.replaceChildren(gambar(foto), buat('h3', '', judul), buat('p', '', teks)); k.hidden = true; void k.offsetWidth; k.hidden = false; }
  const tutupKartu = () => { $('kartu').hidden = true; };
  return { pasangNama, gantiNama, giliran, angka, waktu, berhentiWaktu, batal, menimbang, taruhSandal, tontonJarum, status, kabar, kosongkan, siapkanSandal, lemparSandal, redupkan, tungguLempar, pilih, terpilih, pulihkan, giliranBaru, tanyaDua, jarum, ikuti, tataUlang: () => tata?.(), balon, jeroan, tandai, bersihkan, kartu, tutupKartu };
}
