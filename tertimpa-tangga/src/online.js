// Sisi HP untuk meja online: sambungan ke server, antrean langkah yang harus diputar, serta layar untuk membuat meja dan menunggu teman.
// Jalannya permainan tetap di main.js, yang dipanggil lewat fungsi-fungsi yang diberikan ke buatOnline().
import { TOKOH } from './aturan.js'; import { ORANG } from './boneka.js'; import { $, buat, gambar } from './hud.js'; import { daftarNama } from './kata.js'; import { PANJANG_NAMA, rapikanNama } from './kursi.js'; import { tamat } from './langkah.js'; import { buatSambungan } from './sambungan.js'; import { bunyi } from './suara.js';

const GALAT = { nama: 'Isi namamu dulu, ya.', terisi: 'Tokoh itu baru saja diambil. Pilih yang lain.', penuh: 'Mejanya sudah penuh.', 'tidak-ada': 'Meja ini sudah bubar.', sibuk: 'Semua meja sedang terpakai. Coba lagi nanti.', sering: 'Kamu baru saja membuat banyak meja. Coba lagi nanti.', sinyal: 'Belum tersambung. Periksa internetmu, lalu coba lagi.' }, sebab = (g) => GALAT[g] || 'Belum berhasil. Coba sebentar lagi.';
const VERSI = document.querySelector('meta[name=versi]')?.content, namaTokoh = (i) => ORANG[TOKOH[i]].nama;

/* Langkah satu permainan. ke: langkah berikutnya yang akan diputar. datang(n): selesai begitu langkah ke-n sampai dari server.
   tanding: lomba yang sedang berjalan menurut server. saatKetuk: diisi oleh layar lomba selama lombanya tampil. kursi dan aku: siapa yang bermain, dan nomor pemilik HP ini. */
function buatAntrean({ main, awal, mulai, langkah, tanding, kursi, aku }) {
  let nanti = []; const g = { main, awal, mulai, langkah: [...langkah], tanding, kursi, aku, ke: 0, saatKetuk: null };
  g.datang = (n) => (g.langkah[n] ? Promise.resolve() : new Promise((ok) => nanti.push([n, ok])));
  g.catat = (x, dari, k, s) => { const t = g.tanding, ada = t.k[x].length; if (dari <= ada) t.k[x].push(...k.slice(ada - dari)); if (s === null) { t.mati[x] = true; t.s[x] = null; } else if (t.s[x] !== null) t.s[x] = Math.max(t.s[x], s); g.saatKetuk?.(x, dari, k, s); };
  // Lomba yang sama tetap memakai objek yang sama, karena layar lombanya memegang objek itu.
  g.tambah = (dari, baru, t) => { g.langkah.push(...baru.slice(g.langkah.length - dari)); if (t && g.tanding?.n === t.n) { Object.assign(g.tanding, { bot: t.bot, siap: t.siap, jalan: t.jalan }); for (const x of [0, 1]) g.catat(x, 0, t.k[x], t.s[x]); } else g.tanding = t; const tiba = nanti.filter(([n]) => g.langkah[n]); nanti = nanti.filter(([n]) => !g.langkah[n]); for (const [, ok] of tiba) ok(); };
  // Salinan untuk menyusul. Alur lama yang sedang menunggu ditinggalkan bersama antrean lamanya.
  g.salin = () => buatAntrean(g); return g;
}

/** tampil(nama): mengganti layar. panggung(daftar): tokoh mana yang berdiri senang di layar meja. mainkan(): memutar permainan di meja.g. susul(): menggambar ulang dari langkah terakhir.
 *  berubah(lama): isi kursinya berganti. pulang(): kembali ke layar judul. */
export function buatOnline({ simpanan, simpan, foto, tampil, layar, panggung, mainkan, susul, berubah, pulang, ukur }) {
  let M = null, ada = false, putus = false, pergi = 0, kunciLayar = null, ketikan = null; // M: meja yang sedang diduduki. ketikan: nama yang terakhir diketik di formulir
  const sambungan = buatSambungan({ terima, sinyal(ya) { putus = !ya; spanduk(); } }), { minta } = sambungan;
  const kirim = (apa, isi = {}, masih, batas) => sambungan.kirim(apa, { ...isi, main: M?.g?.main }, masih, batas);
  const tautan = (kode) => `${location.origin}${location.pathname}?meja=${kode}`, aturAlamat = (kode) => { const u = new URL(location.href); if (kode) u.searchParams.set('meja', kode); else u.searchParams.delete('meja'); history.replaceState(null, '', u); };
  const tombol = (teks, kelas, fn) => { const b = buat('button', kelas, teks); b.onclick = () => { bunyi('ketuk'); fn(b); }; return b; }, baris = (...e) => { const d = buat('div', 'sejajar'); d.append(...e); return d; };
  // Pita kecil di atas layar: sinyal putus, atau bot sedang memainkan giliran pemilik HP.
  function spanduk() { const teks = !M && !sambungan.kursi ? '' : putus ? 'Sinyalnya putus. Lagi disambung ulang.' : M?.g && M.kursi[M.aku]?.bengong ? 'Bot sedang menggantikanmu. Ketuk layar untuk main lagi.' : ''; $('sinyal').hidden = !teks; if (teks) $('sinyal').textContent = teks; }
  // Layar HP tidak ikut mati selagi menunggu giliran teman.
  async function jagaLayar(ya) { try { if (ya && !kunciLayar && !document.hidden) { kunciLayar = await navigator.wakeLock?.request('screen'); kunciLayar?.addEventListener('release', () => (kunciLayar = null)); } else if (!ya) await kunciLayar?.release(); } catch { /* tidak didukung atau ditolak: permainannya tetap jalan */ } }

  // ---------- Layar meja ----------
  function layarMeja(judul, isi, siapa) { tampil('meja'); $('judulMeja').textContent = judul; $('isiMeja').replaceChildren(...isi); ukur(); panggung(siapa); }
  // Empat tokoh berjajar. tulis(i): { nama, ket, mati, dipilih } untuk tokoh ke-i.
  function petakTokoh(tulis, klik) { const d = buat('div', 'tokoh'); d.setAttribute('role', 'group'); d.setAttribute('aria-label', 'Tokoh'); d.append(...TOKOH.map((t, i) => { const b = buat('button'), v = tulis(i); b.append(gambar(foto[t]), buat('span', '', v.nama), buat('small', '', v.ket)); b.disabled = !!v.mati; b.setAttribute('aria-pressed', !!v.dipilih); b.onclick = () => klik(i); return b; })); return d; }
  // lepas: kursinya memang sudah tidak ada. Kalau hanya pindah tab, kursinya masih dipakai di sana.
  function kabarMeja(judul, teks, { lepas = true, utama = ['Buat meja baru', () => { aturAlamat(null); formMeja(null); }] } = {}) { M = null; sambungan.tutup(); if (lepas) simpan({ kursi: null }); jagaLayar(false); spanduk(); layarMeja(judul, [buat('p', 'ketMeja', teks), tombol(utama[0], 'utama', utama[1]), baris(tombol('Kembali', 'kedua', () => { aturAlamat(null); pulang(); }))], []); }
  /* Mengisi nama dan memilih tokoh. info: keadaan meja dari tautan teman, atau null kalau membuat meja sendiri. */
  function formMeja(info) {
    const kosong = [0, 1, 2, 3].filter((i) => !info?.kursi[i]); if (!kosong.length) return kabarMeja('Mejanya penuh', 'Sudah ada empat orang di meja ini. Kamu bisa membuat meja sendiri.'); const dulu = TOKOH.indexOf(simpanan.orang?.[0]); let t = kosong.includes(dulu) ? dulu : kosong[0];
    const isian = $('nama')?.value ?? ketikan ?? simpanan.nama ?? '', f = buat('form'), nama = buat('input'), label = buat('label', '', 'Namamu'), salah = buat('p', 'salah'), masuk = buat('button', 'utama', info ? 'Ikut main' : 'Buat meja'); f.autocomplete = 'off'; salah.setAttribute('role', 'alert'); label.htmlFor = nama.id = 'nama'; masuk.type = 'submit'; Object.assign(nama, { type: 'text', maxLength: PANJANG_NAMA, value: isian, placeholder: 'Misalnya Rani', enterKeyHint: 'go', spellcheck: false }); nama.setAttribute('autocapitalize', 'words'); nama.setAttribute('autocorrect', 'off'); nama.onblur = () => scrollTo(0, 0);
    const petak = () => petakTokoh((i) => { const k = info?.kursi[i]; return { nama: namaTokoh(i), ket: k ? rapikanNama(k.nama) : i === t ? 'Kamu' : 'Bot', mati: k, dipilih: i === t }; }, (i) => { bunyi('senang'); t = i; f.firstChild.replaceWith(petak()); panggung([t]); });
    f.append(petak(), buat('p', 'ketMeja', !info ? 'Buat meja, lalu kirim tautannya. Kursi yang kosong diisi bot.' : info.jalan ? 'Permainannya sudah jalan. Pilih bot yang mau kamu gantikan.' : 'Pilih tokohmu dan isi nama. Tidak perlu daftar.'), label, nama, salah, masuk, baris(tombol('Kembali', 'kedua', keluar)));
    f.onsubmit = async (e) => {
      e.preventDefault(); bunyi('ketuk'); ketikan = nama.value; const isi = rapikanNama(nama.value); if (!isi) { salah.textContent = GALAT.nama; ukur(); return nama.focus(); } masuk.disabled = true; salah.textContent = ''; const r = await minta(info ? 'ikut' : 'buat', { nama: isi, tokoh: t, meja: info?.kode }); if (!masuk.isConnected) return;
      if (r.galat) { masuk.disabled = false; if (info && ['terisi', 'penuh', 'tidak-ada'].includes(r.galat)) { await bukaTautan(info.kode); $('isiMeja').querySelector('.salah')?.append(sebab(r.galat)); } else salah.textContent = sebab(r.galat); return ukur(); } nama.blur(); simpan({ nama: isi, orang: [TOKOH[t]], bareng: false, kursi: { meja: r.kode, t: r.t } }); aturAlamat(r.kode); sambungan.dengar(simpanan.kursi);
    };
    layarMeja(!info ? 'Main bareng' : info.jalan ? 'Gantikan bot, yuk' : `${rapikanNama(info.tuan) || 'Temanmu'} mengajakmu main`, [f], [t]);
  }
  // Selagi menunggu jawaban server, layar judul dibiarkan sebentar. Dari layar lain langsung diganti, karena permainannya sudah tidak ada.
  async function bukaTautan(kode) { const nanti = setTimeout(() => layarMeja('Sebentar', [buat('p', 'ketMeja', 'Mejanya dicari dulu.')], []), layar() === 'judul' ? 500 : 0), r = await minta(`lihat?meja=${encodeURIComponent(kode)}`); clearTimeout(nanti); if (!r.galat) return formMeja(r); if (r.galat === 'tidak-ada') return kabarMeja('Mejanya sudah bubar', 'Tautan ini sudah tidak berlaku. Buat meja baru, lalu ajak lagi temanmu.'); kabarMeja('Belum tersambung', sebab(r.galat), { lepas: false, utama: ['Coba lagi', () => bukaTautan(kode)] }); }
  /* Menunggu teman. Digambar ulang tiap kali isi kursinya berubah. */
  function ruang() {
    const orang = [0, 1, 2, 3].filter((i) => M.kursi[i]), tuan = M.tuan === M.aku, siap = orang.length > 1, wa = (kelas, teks) => { const a = buat('a', kelas, teks); a.href = `https://wa.me/?text=${encodeURIComponent(`Ayo main Tertimpa Tangga bareng aku. Buka tautannya, isi nama, langsung main:\n${tautan(M.kode)}`)}`; a.target = '_blank'; a.rel = 'noopener'; a.onclick = () => bunyi('ketuk'); return a; }; M.ruang = true; M.lagi = false; $('nama')?.blur();
    const petak = petakTokoh((i) => { const k = M.kursi[i]; return { nama: k ? (i === M.aku ? 'Kamu' : k.nama) : namaTokoh(i), ket: !k ? 'Bot' : !k.ada && i !== M.aku ? 'Lagi pergi' : i === M.tuan ? 'Tuan rumah' : 'Siap', dipilih: i === M.aku, mati: k && i !== M.aku, orang: !!k }; }, (i) => { if (i === M.aku) return; bunyi('senang'); void kirim('tokoh', { tokoh: i }).then((r) => { if (!r.galat) simpan({ orang: [TOKOH[i]] }); }); }); [...petak.children].forEach((b, i) => b.classList.toggle('teman', !!M.kursi[i] && i !== M.aku));
    const salin = tombol('Salin tautan', 'kedua', async (b) => { try { await navigator.clipboard.writeText(tautan(M.kode)); b.textContent = 'Tersalin'; } catch { prompt('Salin tautan ini:', tautan(M.kode)); } }), ket = !siap ? 'Kirim tautannya ke teman. Kursi yang kosong diisi bot.' : tuan ? (orang.length < 4 ? 'Bisa mulai sekarang, atau tunggu teman lain.' : 'Semua sudah kumpul.') : `Tunggu ${M.kursi[M.tuan]?.nama ?? 'temanmu'} memulai, ya.`;
    const mulai = tombol('Mulai main', 'utama', async (b) => { b.disabled = true; const r = await kirim('mulai'); if (r.galat) b.disabled = false; }); mulai.id = 'mulaiBareng'; const isi = [petak, buat('p', 'ketMeja', ket)]; if (!siap) isi.push(wa('utama', 'Ajak lewat WhatsApp')); else if (tuan) isi.push(mulai); isi.push(baris(...(siap && orang.length < 4 ? [wa('kedua', 'Ajak lagi')] : []), salin, tombol('Keluar', 'kedua', keluar)));
    layarMeja(siap ? `Sudah ${['', '', 'berdua', 'bertiga', 'berempat'][orang.length]}` : 'Mejamu sudah siap', isi, orang); spanduk();
  }
  function keluar() { if (M) void sambungan.kirim('keluar'); M = null; sambungan.tutup(); simpan({ kursi: null }); aturAlamat(null); jagaLayar(false); spanduk(); pulang(); }

  // ---------- Kabar dari server ----------
  const kursiBersih = (d) => d.map((k) => k && { ...k, nama: rapikanNama(k.nama) || 'Teman' });
  function terima(o) {
    if (o.j === 'pindah') return kabarMeja('Dibuka di tempat lain', 'Mejamu sedang terbuka di tab lain. Lanjutkan di sana, ya.', { lepas: false, utama: ['Pakai di sini', () => { sambungan.dengar(simpanan.kursi); }] });
    if (o.j === 'bubar') { const kode = new URL(location.href).searchParams.get('meja'); M = null; simpan({ kursi: null }); spanduk(); return kode ? void bukaTautan(kode) : formMeja(null); }
    if (o.j === 'meja') return terimaMeja(o); if (!M) return;
    if (o.j === 'kabar') { const lama = M.kursi; M.kursi = kursiBersih(o.kursi); M.tuan = o.tuan; if (M.g) M.g.kursi = M.kursi; if (o.siap && M.g?.tanding && !M.g.tanding.jalan) M.g.tanding.siap = o.siap; spanduk(); if (M.ruang && layar() === 'meja') return ruang(); return berubah(lama); }
    const g = M.g; if (!g || o.main !== g.main) return; if (o.j === 'langkah') { if (o.dari > g.langkah.length) return sambungan.buka(); return g.tambah(o.dari, o.d, o.tanding); }
    if (g.tanding?.n !== o.n) return; if (o.j === 'mulai') Object.assign(g.tanding, { bot: o.bot, jalan: true }); if (o.j === 'tanding') g.catat(o.x, o.dari, o.k, o.s);
  }
  function terimaMeja(o) {
    // Halaman yang dibuka sebelum gamenya diperbarui harus dimuat ulang, karena aturannya bisa berbeda dari server.
    if (VERSI && o.versi && VERSI !== o.versi) { if (sessionStorage.getItem('versi') === o.versi) return kabarMeja('Gamenya baru diperbarui', 'Tutup halaman ini, lalu buka lagi tautannya.', { lepas: false, utama: ['Muat ulang', () => location.reload()] }); sessionStorage.setItem('versi', o.versi); location.reload(); return; }
    const lama = M, g = lama?.g, tadi = g ?? lama?.tadi, sama = g && o.p && g.main === o.main && lama.aku === o.aku; M = { kode: o.kode, aku: o.aku, detik: o.detik, kursi: kursiBersih(o.kursi), tuan: o.tuan, g: null, tadi, lagi: !!lama?.lagi, ruang: !o.p }; aturAlamat(o.kode); jagaLayar(true); spanduk();
    // Layar hasil tidak ditutup paksa waktu temannya sudah kembali ke ruang tunggu. Animasi terakhir pun dibiarkan selesai, asal langkahnya sudah lengkap di HP ini.
    if (!o.p) return !M.lagi && (layar() === 'hasil' || (['main', 'lomba'].includes(layar()) && tadi && tamat(tadi))) ? undefined : ruang();
    if (!sama) { M.g = buatAntrean({ ...o.p, main: o.main, kursi: M.kursi, aku: M.aku }); return mainkan(); }
    // Sambungannya hanya putus sebentar: teruskan dari yang sedang tampil, atau menyusul kalau sudah ketinggalan jauh.
    M.g = g; g.kursi = M.kursi; const kurang = o.p.langkah.length - g.langkah.length; g.tambah(0, o.p.langkah, o.p.tanding); berubah(lama.kursi); if (kurang > 12) susul();
  }
  function lagi() { if (!M) return; if (M.ruang) return ruang(); M.lagi = true; void kirim('ulang', {}, () => !!M?.lagi && !M.ruang); }

  // ---------- Halaman ditinggal dan dibuka lagi ----------
  function tinggal() { pergi = Date.now(); sambungan.pamit(); }
  function kembali() { if (!sambungan.kursi) return; jagaLayar(!!M); const lama = Date.now() - pergi; if (lama > 5000) sambungan.buka(); else void kirim('dekat'); if (M?.g && lama > 15000 && M.g.langkah.length - M.g.ke > 4) susul(); }
  document.addEventListener('visibilitychange', () => (document.hidden ? tinggal() : kembali())); addEventListener('pagehide', () => sambungan.pamit());
  addEventListener('pointerdown', () => { if (M?.g && M.kursi[M.aku]?.bengong) void kirim('kembali'); }, true);

  return {
    get meja() { return M; }, get ada() { return ada; }, sambungan, kirim, keluar, lagi, ruang,
    /** Dipanggil sekali waktu halaman dibuka. Tombolnya hanya ditawarkan kalau servernya hidup. */
    async siapkan() { const kode = new URL(location.href).searchParams.get('meja'); if (kode) { if (simpanan.kursi?.meja === kode.toUpperCase()) sambungan.dengar(simpanan.kursi); else await bukaTautan(kode); } for (const jeda of [0, 4, 15, 40]) { await new Promise((ok) => setTimeout(ok, jeda * 1000)); ada = !!(await minta('cek')).siap; if (ada) break; } },
    // Main sendirian dari layar judul selagi mejanya belum tersambung.
    batal() { if (!M) sambungan.tutup(); }, get punyaKursi() { return !!simpanan.kursi; },
    // Kalau masih punya kursi di sebuah meja, langsung kembali ke sana.
    mulai() { if (simpanan.kursi) sambungan.dengar(simpanan.kursi); else formMeja(null); },
  };
}
