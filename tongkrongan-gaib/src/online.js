// Layar buat main bareng teman: isi nama dan pilih hantu, ruang tunggu, lalu hasil bersama.
// Permainannya sendiri ada di main.js, sambungannya di sambungan.js, dan aturan mejanya di server/meja.js.
import { JURUS_HANTU, KURSI, PANJANG_NAMA, rapikanNama } from './kursi.js';
import { buatSambungan } from './sambungan.js';
import { MEJA } from './malam.js';
import { JURUS, NAMA } from './kata.js';

const $ = (s) => document.querySelector(s), KUNCI = 'tongkrongan-gaib-meja';
const GALAT = { nama: 'Isi namamu dulu, ya.', terisi: 'Hantu itu baru saja diambil. Pilih yang lain.', penuh: 'Mejanya sudah penuh.', 'tidak-ada': 'Meja ini sudah bubar.', sibuk: 'Semua meja sedang terpakai. Coba lagi nanti.', sering: 'Kamu baru saja membuat banyak meja. Coba lagi nanti.', sinyal: 'Belum tersambung. Cek sinyalmu, lalu coba lagi.' };
const ISI_TEMPAT = { ronda: 'Kartunya yang dasar saja. Enak buat yang baru pertama main.', kebun: 'Ada Mbak Kunti yang suka nempel, dan kartu jangan nengok.', rumah: 'Ada kesurupan, dan Jelangkung datang sesukanya.' };
// Semua tulisan dari pemain lain dipasang sebagai teks, bukan HTML.
const buat = (jenis, kelas = '', teks = '') => { const e = document.createElement(jenis); if (kelas) e.className = kelas; if (teks) e.textContent = teks; if (jenis === 'button') e.type = 'button'; return e; };

// p: yang disediakan main.js. mode() dan aturMode(), hentikan(), depan(), layar(id), masuk(M), langkah(q), kabar(M), pajang(M | null, aku), potret(nama), catatan, simpan(), suara, lapor.
export function buatOnline(p) {
  let M = null, usai = null, ada = null, pilihan = 0, info = null, urutan = Promise.resolve(), rantai = Promise.resolve(), waktuPergi = 0;
  const kursiKu = { get() { try { const k = JSON.parse(localStorage.getItem(KUNCI)); return typeof k?.meja === 'string' && typeof k.t === 'string' ? k : null; } catch { return null; } }, set(k) { try { if (k) localStorage.setItem(KUNCI, JSON.stringify(k)); else localStorage.removeItem(KUNCI); } catch { /* penyimpanan diblokir: kursinya hilang kalau halamannya dimuat ulang */ } } };
  const sambungan = buatSambungan({ terima: (q) => { urutan = urutan.then(() => tangani(q)).catch(p.lapor); }, sinyal: (ya) => { $('#sinyal').hidden = ya; } });
  const alamat = (kode) => new URL('?meja=' + kode, location.href.split(/[?#]/)[0]).href, ajakan = (kode) => `Main kartu bareng hantu, yuk! Buka tautan ini, isi nama, langsung main: ${alamat(kode)}`;
  const kodeAlamat = () => (new URLSearchParams(location.search).get('meja') || '').toUpperCase();
  function aturAlamat() { const kode = sambungan.kursi?.meja || ''; if (kode === kodeAlamat()) return; try { history.replaceState(history.state, '', location.pathname + (kode ? '?meja=' + kode : '')); } catch { /* alamatnya saja yang tidak berubah */ } }
  const ketuk = (f) => () => { p.suara.bunyi('tombol'); f(); }, aku = () => M?.aku ?? 0, tuanku = () => M?.tuan === aku(), namaTuan = () => M?.kursi[M.tuan]?.nama || 'temanmu', orangnya = () => (M ? M.kursi.filter(Boolean).length : 0);

  // ---------- Kabar dari server, dikerjakan satu per satu ----------
  async function tangani(q) {
    if (q.j === 'langkah') return p.langkah(q);
    if (q.j === 'meja') { M = q; if (q.s) { usai = null; await p.masuk(q); } else if (p.mode() === 'hasil' && usai?.kode === q.kode && usai.ronde === q.ronde) gambarHasil(); else await ruang(); return gambarGanti(); }
    if (q.j === 'kabar') { if (!M) return; Object.assign(M, q, { j: 'meja' }); if (p.mode() === 'main') p.kabar(M); else if (p.mode() === 'hasil') gambarHasil(); else if (!$('#ruang').hidden) gambarRuang(); return gambarGanti(); }
    const tadi = M; M = usai = null; gambarGanti();
    if (q.j === 'pindah') return pesan('Mejanya dibuka di tempat lain', 'Permainanmu lanjut di sana. Kalau mau main di sini, ambil lagi kursinya.', 'Main di sini', () => bukaLagi());
    const kode = kodeAlamat(); kursiKu.set(null); aturAlamat(); if (tadi) return pesan('Mejanya sudah bubar', 'Buat meja baru, lalu ajak lagi temanmu.', 'Buat meja baru', () => formulir()); return kode ? tautan(kode) : formulir();   // kursinya sudah tidak ada, tapi mejanya mungkin masih
  }
  const bukaLagi = () => { const k = kursiKu.get(); if (k) { sambungan.dengar(k); aturAlamat(); } else formulir(); };
  // Layar lembar dipakai bergantian. Permainan yang sedang tampil dihentikan dulu.
  async function lembar(id) { if (p.mode() !== 'ruang') { await p.hentikan(); p.aturMode('ruang'); } p.layar(id); $(`#${id} .isi`).scrollTop = 0; }
  async function pesan(judul, isi, teks, aksi) { await lembar('bareng'); $('#bareng .isi').replaceChildren(buat('h2', '', judul), buat('p', 'jarak', isi)); aturMasuk(teks, aksi); }
  function aturMasuk(teks, aksi) { const b = $('#masuk'); b.textContent = teks; b.disabled = false; b.onclick = ketuk(aksi); }

  // ---------- Isi nama dan pilih hantu ----------
  async function formulir(dari = null) {
    await lembar('bareng'); info = dari; const kosong = KURSI.map((_, i) => i).filter((i) => !info?.kursi[i]), isi = $('#bareng .isi'); p.pajang(null, 0, info?.tempat); if (!kosong.length) return pesan('Mejanya sudah penuh', 'Empat kursinya terisi semua. Kamu bisa buat meja sendiri.', 'Buat meja baru', () => formulir());
    const maunya = KURSI.indexOf(p.catatan.hantu); pilihan = kosong.includes(maunya) ? maunya : kosong[0]; const label = buat('label', '', 'Namamu'), nama = buat('input'), salah = buat('p', 'salah'), kotak = buat('div', 'teman hantu'), guna = buat('p'); label.htmlFor = nama.id = 'namaku'; Object.assign(nama, { type: 'text', maxLength: PANJANG_NAMA, autocomplete: 'nickname', spellcheck: false, enterKeyHint: 'done', value: p.catatan.nama }); salah.id = 'salahBareng'; salah.setAttribute('role', 'alert'); guna.id = 'gunaHantu';
    const tandai = () => { for (const b of kotak.children) b.setAttribute('aria-pressed', +b.dataset.i === pilihan); const j = JURUS[JURUS_HANTU[KURSI[pilihan]]]; guna.textContent = `Jurus ${j.nama.toLowerCase()}: ${j.guna} Sekali tiap main.`; };
    KURSI.forEach((h, i) => { const b = buat('button'), g = buat('i'), n = info?.kursi[i]?.nama; b.dataset.i = i; g.style.backgroundImage = `url(${p.potret(h)})`; b.append(g, NAMA[h]); if (n) { b.disabled = true; b.append(buat('small', '', n)); } b.onclick = ketuk(() => { pilihan = i; salah.textContent = ''; tandai(); }); kotak.append(b); }); tandai();
    isi.replaceChildren(buat('h2', '', info ? `${info.tuan || 'Temanmu'} ngajak main` : 'Main bareng teman'), buat('p', 'jarak', info ? (info.main ? 'Mereka sudah mulai. Kamu langsung meneruskan kartu bot.' : 'Isi nama dan pilih hantumu, lalu duduk.') : 'Buat meja, lalu kirim tautannya. Temanmu langsung main di browser, tanpa login.'), label, nama, buat('h3', '', 'Mau jadi siapa?'), kotak, guna, salah);
    nama.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); nama.blur(); $('#masuk').click(); } }; nama.oninput = () => { salah.textContent = ''; }; aturMasuk(info ? 'Duduk' : 'Buat meja', () => masuk(nama, salah));
  }
  async function masuk(elNama, salah) {
    const nama = rapikanNama(elNama.value), b = $('#masuk'); if (!nama) { salah.textContent = GALAT.nama; elNama.focus(); return; } p.catatan.nama = nama; p.catatan.hantu = KURSI[pilihan]; p.simpan(); b.disabled = true;
    const r = await sambungan.minta(info ? 'ikut' : 'buat', { nama, hantu: pilihan, meja: info?.kode }); if (!b.isConnected || $('#bareng').hidden) return; if (!r.galat) { duduki({ meja: r.kode, t: r.t }); return; } b.disabled = false;
    if (['terisi', 'penuh'].includes(r.galat) && info) { const baru = await sambungan.minta(`lihat?meja=${encodeURIComponent(info.kode)}`); if (!baru.galat) await formulir(baru); } const e = $('#salahBareng'); if (e) e.textContent = GALAT[r.galat] || 'Belum berhasil. Coba lagi sebentar lagi.';
  }
  function duduki(k) { kursiKu.set(k); sambungan.dengar(k); aturAlamat(); }
  async function tautan(kode) {
    const r = await sambungan.minta(`lihat?meja=${encodeURIComponent(kode)}`); if (!r.galat) return formulir(r); if (r.galat === 'tidak-ada') { aturAlamat(); return pesan('Mejanya sudah bubar', 'Tautan ini sudah tidak berlaku. Buat meja baru, lalu ajak lagi temanmu.', 'Buat meja baru', () => formulir()); } return pesan('Belum tersambung', 'Cek sinyalmu dulu. Mejanya masih ada, kok.', 'Coba lagi', () => tautan(kode));
  }

  // ---------- Ruang tunggu ----------
  async function ruang() {
    await lembar('ruang'); const isi = $('#ruang .isi'), kirim = buat('a', 'lain pokok', 'Kirim lewat WhatsApp'), salin = buat('button', 'lain', 'Salin tautan'), baris = buat('div', 'ajakan'), kursi = buat('ul', 'kursi'), tempat = buat('div', 'tempat'); baris.append(kirim, salin); kirim.target = '_blank'; kirim.rel = 'noopener'; kirim.onclick = () => p.suara.bunyi('tombol'); salin.onclick = ketuk(() => salinTautan(salin));
    MEJA.forEach((m) => { const b = buat('button'), j = buat('i', '', m.jam); b.dataset.id = m.id; b.append(j, m.nama); b.onclick = ketuk(() => { if (tuanku()) void kirimSaja('tempat', { tempat: m.id }); }); tempat.append(b); });
    isi.replaceChildren(buat('h2'), buat('p', 'jarak'), baris, kursi, buat('p', 'kecil', 'Kursi yang kosong dimainkan bot. Teman yang telat tetap bisa masuk.'), buat('h3', '', 'Mainnya di mana?'), tempat, buat('p', 'kecil guna')); $('#gas').onclick = ketuk(mulai); $('#ruang [data-keluar]').onclick = ketuk(keluar); gambarRuang();
  }
  function gambarRuang() {
    const e = $('#ruang'), tuan = tuanku(), n = orangnya(), [judul] = e.querySelectorAll('h2'), [ket] = e.querySelectorAll('.isi>p'); e.querySelector('.ajakan a').href = 'https://wa.me/?text=' + encodeURIComponent(ajakan(M.kode));
    judul.textContent = n > 1 ? 'Siap main?' : 'Ajak temanmu'; ket.textContent = n > 1 ? `Sudah ada ${n} orang di meja ini.` : 'Kirim tautannya. Temanmu tinggal buka dan isi nama.';
    const daftar = e.querySelector('.kursi'), fokus = daftar.contains(document.activeElement) && document.activeElement.dataset.i; daftar.replaceChildren(...KURSI.map((h, i) => {
      const k = M.kursi[i], li = buat('li', k ? (i === aku() ? 'aku' : k.ada ? '' : 'pergi') : 'kosong'), b = buat(k ? 'div' : 'button', 'orang'), g = buat('i'), t = buat('span', '', !k ? NAMA[h] : i === aku() ? 'Kamu' : k.nama); g.style.backgroundImage = `url(${p.potret(h)})`; t.append(buat('small', '', !k ? 'Bot. Ketuk buat pindah.' : `${NAMA[h]}${k.ada || i === aku() ? '' : ', lagi pergi'}`)); if (k && M.menang[i]) t.append(buat('small', 'menang', `${M.menang[i]} kali menang`)); b.append(g, t); b.dataset.i = i; if (!k) { b.setAttribute('aria-label', `Pindah jadi ${NAMA[h]}`); b.onclick = ketuk(() => pindah(i)); } li.append(b); return li;
    })); if (fokus) daftar.querySelector(`button[data-i="${fokus}"]`)?.focus();
    for (const b of e.querySelectorAll('.tempat button')) { b.setAttribute('aria-pressed', b.dataset.id === M.tempat); b.disabled = !tuan; } e.querySelector('.guna').textContent = ISI_TEMPAT[M.tempat]; const g = $('#gas'); g.hidden = !tuan; g.textContent = n > 1 ? 'Mulai main' : 'Mulai dulu'; g.disabled = false; const t = $('#tungguTuan'); t.hidden = tuan; t.textContent = `Tunggu ${namaTuan()} mulai.`; p.pajang(M, aku(), M.tempat);
  }
  async function salinTautan(b) {
    const teks = alamat(M.kode), lama = b.textContent; let ok = false; try { await navigator.clipboard.writeText(teks); ok = true; } catch { const i = buat('input'); i.value = teks; i.readOnly = true; b.after(i); i.select(); try { ok = document.execCommand('copy'); } catch { /* ditangani di bawah */ } i.remove(); }
    b.textContent = ok ? 'Tersalin' : 'Belum tersalin'; setTimeout(() => { b.textContent = lama; }, 1600);
  }
  async function pindah(ke) { const r = await kirimSaja('hantu', { ke }); if (!r.galat) { p.catatan.hantu = KURSI[ke]; p.simpan(); } }
  async function mulai(e) { const b = $('#gas'); b.disabled = true; const r = await kirimSaja('mulai'); if (r.galat) b.disabled = false; }

  // ---------- Hasil bersama ----------
  async function hasil(pemenang) { usai = { kode: M?.kode, ronde: M?.ronde, juara: (pemenang + aku()) % 4, nama: M?.kursi[(pemenang + aku()) % 4]?.nama || NAMA[KURSI[(pemenang + aku()) % 4]] }; p.layar('hasil'); gambarHasil(); $('#hasil .utama')?.focus({ preventScroll: true }); }
  function gambarHasil() {
    if (!usai || !M) return; const e = $('#hasil'), isi = e.querySelector('.isi'), tuan = tuanku(), skor = buat('ol', 'skor'), tombol = (teks, kelas, aksi) => { const b = buat('button', kelas, teks); b.onclick = ketuk(() => aksi(b)); return b; }, judul = usai.juara === aku() ? 'Kamu menang!' : `${usai.nama} menang`; e.querySelector('h2').textContent = judul;
    for (const i of [0, 1, 2, 3].sort((a, b) => M.menang[b] - M.menang[a] || a - b)) { const k = M.kursi[i], li = buat('li', i === usai.juara ? 'juara' : ''), g = buat('i'); g.style.backgroundImage = `url(${p.potret(KURSI[i] + (i === usai.juara ? '-senang' : ''))})`; li.append(g, buat('b', '', i === aku() ? 'Kamu' : k ? k.nama : NAMA[KURSI[i]]), buat('small', '', M.menang[i] ? `${M.menang[i]} kali menang` : 'belum menang')); skor.append(li); }
    isi.replaceChildren(skor, ...(tuan ? [tombol('Main lagi', 'utama', async (b) => { b.disabled = true; const r = await kirimSaja('mulai'); if (r.galat) b.disabled = false; })] : [buat('p', '', `Tunggu ${namaTuan()} mulai lagi.`)]), tombol(tuan ? 'Ganti tempat atau hantu' : 'Ganti hantu', 'teks', () => { usai = null; void ruang(); }), tombol('Keluar dari meja', 'teks', keluar));
  }

  // Yang lama tidak memilih digantikan bot, sampai dia mengetuk layarnya lagi.
  function gambarGanti() { $('#ganti').hidden = !(M?.main && p.mode() === 'main' && M.kursi[aku()]?.bengong); }

  // ---------- Kirim, pergi, dan kembali ----------
  const kirimSaja = (apa, isi, masih) => sambungan.kirim(apa, isi, masih), kirim = (apa, isi, masih, lepas = false) => (lepas ? kirimSaja(apa, isi, masih) : (rantai = rantai.then(() => kirimSaja(apa, isi, masih))));   // berurutan, supaya teriakan Kliwon sampai sebelum kartunya
  function tutup() { sambungan.tutup(); M = usai = null; gambarGanti(); aturAlamat(); }
  function keluar() { void kirimSaja('keluar'); kursiKu.set(null); tutup(); void p.depan(); }
  return {
    sambungan, get aktif() { return !!sambungan.kursi; }, get kode() { return M?.kode || ''; }, get meja() { return M; }, get ada() { return !!ada; }, kirim, keluar, hasil, aturAlamat, salinTautan,
    // Pulang ke layar judul tanpa melepas kursinya. Bot menggantikan sampai dia kembali.
    pulang() { if (sambungan.kursi) { sambungan.pamit(); tutup(); } if (ada) this.tombol(); else if (ada === false) void this.cek(); }, async cek() { ada = !!(await sambungan.minta('cek')).siap; this.tombol(); }, tombol() { const b = $('#bukaBareng'); b.hidden = !ada; b.textContent = kursiKu.get() ? 'Balik ke meja' : 'Bareng teman'; },
    buka: () => (kursiKu.get() ? bukaLagi() : formulir()), segar: () => sambungan.buka(), kembali: () => kirimSaja('kembali'),
    pergi() { waktuPergi = Date.now(); sambungan.pamit(); }, balik(tertinggal) { if (tertinggal || Date.now() - waktuPergi > 5000) sambungan.buka(); else void kirimSaja('dekat'); },
    // Dipanggil sekali waktu halaman dibuka. Yang datang lewat tautan langsung ke mejanya.
    async siapkan() { const kode = kodeAlamat(), k = kursiKu.get(); if (kode) { if (k?.meja === kode) sambungan.dengar(k); else await tautan(kode); } await this.cek(); },
  };
}
