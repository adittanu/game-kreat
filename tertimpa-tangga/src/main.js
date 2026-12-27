// Menyambungkan aturan, bot, gambar, suara, dan tombol. Alurnya: ambil satu kejadian dari aturan, putar gambarnya sampai selesai, lalu ambil yang berikutnya.
import { TENANG, buatAdegan } from './adegan.js'; import { buatArena } from './arena.js'; import { AKHIR, ANGKA, TOKOH, bawahnya, buatKeadaan, letak, nilai, pengacak, permainan, urutan } from './aturan.js'; import { ORANG } from './boneka.js'; import { jawabBot } from './bot.js';
import { cepat, detik, gerak, halus, hentikan, laju, majukan, tahan, tunggu } from './gerak.js'; import { $, buat, buatHud, gambar } from './hud.js'; import { CARA, CARA_BARENG, JEROAN, JURUS, KABAR, KEJUTAN_INFO, celetuk, daftarNama } from './kata.js'; import { ikuti } from './langkah.js'; import { LOMBA_INFO } from './lomba.js'; import { buatOnline } from './online.js'; import { buatRasa } from './rasa.js'; import * as suara from './suara.js';

const url = new URLSearchParams(location.search), DASAR = +url.get('cepat') || 1, { bunyi } = suara, besar = (t) => t[0].toUpperCase() + t.slice(1);
const simpanan = (() => { try { return JSON.parse(localStorage.getItem('tertimpa-tangga')) || {}; } catch { return {}; } })();
const simpan = (x) => { Object.assign(simpanan, x); try { localStorage.setItem('tertimpa-tangga', JSON.stringify(simpanan)); } catch { /* mode privat: berlaku sampai halaman ditutup */ } };

let A, hud, arena, online, rasa, s = null, layar = 'muat', aktif = 0, jeda = false, menunggu = false, ngebut = false, terakhir = [], langkahDulu = true, tinggiTangga = 0, alasan = [], giliranOrang = 0, acakBot = Math.random, tempo = 1; const kenal = {}, TEMPO = [1.4, 2, 4];
// G: antrean langkah dari server kalau permainannya di meja online, atau null kalau semuanya di HP ini.
let G = null;
// orang: dimainkan manusia, di HP mana pun. disini: ditanya lewat HP ini. aku: satu-satunya orang di HP ini, jadi disapa "kamu".
const orang = (i) => (G ? !!G.kursi[i] && !G.kursi[i].diganti : !!s.pemain[i].orang), disini = (i) => (G ? i === G.aku && !G.kursi[i]?.bengong : orang(i)), aku = (i) => (G ? i === G.aku : orang(i) && s.pemain.filter((q) => q.orang).length === 1);
// N dipakai di awal kalimat, n di tengah kalimat.
const nama = (i) => G?.kursi[i]?.nama ?? ORANG[s.pemain[i].tokoh].nama, N = (i) => (aku(i) ? 'Kamu' : nama(i)), n = (i) => (aku(i) ? 'kamu' : nama(i));
// Kalau orang di HP lain sudah menjawab lebih jauh daripada yang tampil di sini, animasinya dipercepat sampai menyusul.
const kejar = () => { const k = G ? G.langkah.slice(G.ke).filter((l) => l.o).length : 0; return k < 2 ? 1 : k < 5 ? 1.5 : 2.4; };
// Yang mengenai orang diputar biasa. Giliran bot yang tidak menyentuh siapa-siapa diputar lebih cepat, dan makin cepat sampai ronde keempat, karena saat itu pemainnya sudah hafal.
const libat = (k) => orang(aktif) || ['siapa', 'korban', 'semut', 'sasaran', 'menang', 'kalah', 'rt', 'lawan'].some((x) => typeof k[x] === 'number' && orang(k[x])) || (k.t === 'ular' && k.ke < AKHIR && s.pemain.some((q) => A.pion[q.i].n === k.ke && orang(q.i)));
const aturTempo = (k) => { const [awal, akhir, ronde] = TEMPO; tempo = libat(k) ? 1 : awal + (akhir - awal) * Math.min(1, Math.max(0, s.giliranKe / s.pemain.length - 1) / (ronde - 1)); aturLaju(); };
const aturLaju = () => { laju.v = layar === 'lomba' ? DASAR : DASAR * (layar === 'main' ? tempo : 1) * (layar === 'main' && simpanan.cepat ? 2 : 1) * (ngebut ? 2.6 : layar === 'main' ? kejar() : 1); };
// Waktu untuk membaca: tidak ikut dipersingkat waktu bot yang jalan, tapi tetap ikut tombol Percepat.
const baca = (lama) => tunggu(lama * tempo);
const kabar = (x) => hud.kabar(...x), ucap = (i, soal, peluang = 1) => { if (Math.random() < peluang) hud.balon(i, celetuk(s.pemain[i].tokoh, soal)); };
const kena = (nama, i) => rasa(nama, { aku: disini(i) });
const diSini = (i, t = 1.15) => { const v = A.kepala(i, t); return () => v; };

// ---------- Layar ----------
function ukur() {
  const samping = matchMedia('(min-aspect-ratio:1/1)').matches && layar !== 'lomba', bawah = { judul: $('judul').querySelector('.kaki'), main: $('panel'), hasil: $('hasil').querySelector('.kaki'), meja: $('meja').querySelector('.kaki'), lomba: $('ketukan') }[layar]?.getBoundingClientRect(), atas = { judul: $('logo'), meja: $('judulMeja'), main: $('atas'), lomba: $('lomba').firstElementChild }[layar]?.getBoundingClientRect().bottom ?? 0;
  if (!bawah) return A.ukur(); const l = document.documentElement.clientWidth, t = innerHeight; A.ukur({ atas: layar === 'hasil' ? 8 : atas, bawah: samping ? 0 : t - bawah.top + (layar === 'judul' ? 44 : layar === 'meja' ? 14 : 0), kiri: 0, kanan: samping ? l - bawah.left : 0 });
}
function tampil(nama) { layar = nama; for (const id of ['judul', 'main', 'lomba', 'hasil', 'meja']) $(id).hidden = id !== nama; ukur(); aturLaju(); }
// Tirai merah putih menutup layar sebentar waktu pindah ke lapangan lomba dan sebaliknya.
async function tirai(tukar) { const t = $('tirai'); t.hidden = false; await gerak(0.24, (k) => (t.style.transform = `translateX(${(k - 1) * 101}%)`), cepat); tukar(); await tunggu(0.06); await gerak(0.26, (k) => (t.style.transform = `translateX(${k * 101}%)`), halus); t.hidden = true; }

// ---------- Judul: memilih siapa yang main ----------
let dipilih = new Set((simpanan.orang || []).filter((t) => TOKOH.includes(t))), bareng = !!simpanan.bareng && dipilih.size > 1; if (!dipilih.size) dipilih.add('galon'); if (!bareng) dipilih = new Set([[...dipilih][0]]);
const gembira = (daftar) => A.pion.forEach(({ b }, i) => { const ya = daftar.includes(i); b.pose(ya ? 'senang' : 'diam'); b.muka(ya ? 'senang' : 'biasa'); });
function gayaJudul(baru) {
  const banyak = dipilih.size; [...$('tokoh').children].forEach((b, i) => { const ya = dipilih.has(TOKOH[i]); b.setAttribute('aria-pressed', ya); b.lastChild.textContent = ya ? (bareng ? 'Orang' : 'Kamu') : 'Bot'; }); gembira(TOKOH.map((t, i) => i).filter((i) => dipilih.has(TOKOH[i]))); $('bareng').setAttribute('aria-pressed', bareng);
  $('jurus').textContent = bareng && !baru ? 'Ketuk tokoh yang dimainkan orang. Mainnya bergantian di HP ini, dan sisanya bot.' : JURUS[baru || [...dipilih][0]]; $('mulai').textContent = ['', 'Main', 'Main berdua', 'Main bertiga', 'Main berempat'][banyak]; simpan({ orang: [...dipilih], bareng });
}
function pilihTokoh(t) { bunyi('senang'); if (!bareng) dipilih = new Set([t]); else if (!dipilih.has(t)) dipilih.add(t); else if (dipilih.size > 1) dipilih.delete(t); gayaJudul(t); const i = TOKOH.indexOf(t); if (dipilih.has(t)) { A.pion[i].b.gepeng(0.7); A.tepuk(i); } }
// Keempat tokoh berbaris di depan kampung. Dipakai di layar judul dan di layar meja online.
let berbaris = false; function barisan() {
  if (berbaris) return; berbaris = true; G = null; hentikan(); arena.batal(); jeda = false; ngebut = false; $('tirai').hidden = true; hud.bersihkan(); s = buatKeadaan({ pemain: TOKOH.map((tokoh) => ({ tokoh })), benih: 1 + Math.floor(Math.random() * 9999) }); A.pesta(false); A.pasangPapan(s.isi); A.pasangUlar(3, ANGKA.ular.panjang); A.pasangPemain(TOKOH); suara.redupkan(false); A.kamera.judul();
}
function keJudul() { barisan(); tampil('judul'); gayaJudul(); A.kamera.langsung(); }
function aturBareng(ya) { bareng = ya; if (!bareng) dipilih = new Set([[...dipilih][0]]); else if (dipilih.size < 2) dipilih.add(TOKOH.find((t) => !dipilih.has(t))); gayaJudul(); }
// Main bareng bisa lewat HP masing-masing, atau satu HP dioper bergantian.
function pilihCara() {
  const kartu = (judul, ket, fn) => { const b = buat('button', 'pilih teks'); b.append(buat('strong', '', judul), buat('span', '', ket)); b.onclick = () => { tutupLembar(); fn(); }; return b; }, t = buat('div', 'tumpukan'); t.append(online.punyaKursi ? kartu('Balik ke mejamu', 'Kursimu di meja yang tadi masih ada.', () => online.mulai()) : kartu('HP masing-masing', 'Kirim tautannya lewat WhatsApp. Temanmu tinggal buka dan isi nama.', () => online.mulai()), kartu('Satu HP bergantian', 'HP-nya dioper tiap ganti giliran, sampai empat orang.', () => aturBareng(true)), tombol('Tutup', 'kedua', tutupLembar)); lembar([buat('h2', '', 'Main bareng'), t], tutupLembar);
}

// ---------- Jendela: jeda dan cara main ----------
let kembaliKe = null;
function lembar(isi, tutup, kelas = '') { const w = $('lembar'), k = buat('section', kelas); kembaliKe ??= document.activeElement; k.append(...isi); w.replaceChildren(k); w.hidden = false; w.onclick = (e) => { if (e.target === w) tutup(); }; for (const id of ['main', 'judul', 'hasil', 'meja']) $(id).inert = true; k.querySelector('button')?.focus({ preventScroll: true }); }
function tutupLembar() { $('lembar').hidden = true; jeda = false; suara.redupkan(false); for (const id of ['main', 'judul', 'hasil', 'meja']) $(id).inert = false; kembaliKe?.focus?.({ preventScroll: true }); kembaliKe = null; bunyi('ketuk'); }
const tombol = (teks, kelas, fn) => { const b = buat('button', kelas, teks); b.onclick = () => { bunyi('ketuk'); fn(); }; return b; };
function caraMain(tutup = tutupLembar) { const d = buat('dl'); for (const [a, b] of online.ada ? [...CARA, CARA_BARENG] : CARA) { const x = buat('div'); x.append(buat('dt', '', a), buat('dd', '', b)); d.append(x); } lembar([buat('h2', '', 'Cara main'), d, tombol('Mengerti', 'utama', tutup)], tutup, 'lebar'); }
function bukaJeda() {
  if (layar !== 'main') return; const saklar = (teks, nyala, ganti) => { const e = buat('button', 'saklar', teks), segar = () => e.setAttribute('aria-checked', nyala()); e.append(buat('i')); e.setAttribute('role', 'switch'); segar(); e.onclick = () => { ganti(); segar(); }; return e; };
  const b = [saklar('Suara', () => !simpanan.bisu, () => gantiSuara()), saklar('Guncangan dan getar', () => !simpanan.tenang, () => { simpan({ tenang: !simpanan.tenang }); bunyi('ketuk'); kena('sandal', G ? G.aku : aktif); })];
  if (G) { const t = buat('div', 'tumpukan'); t.append(tombol('Lanjut main', 'utama', tutupLembar), ...b, tombol('Cara main', 'kedua', () => caraMain(bukaJeda)), tombol('Keluar, biar bot yang lanjut', 'kedua', () => { tutupLembar(); online.keluar(); })); return lembar([buat('h2', '', 'Menu'), buat('p', 'ketMeja', 'Permainannya tetap jalan selama menu ini terbuka.'), t], tutupLembar); }
  jeda = true; suara.redupkan(true);
  const t = buat('div', 'tumpukan'); t.append(tombol('Lanjut main', 'utama', tutupLembar), ...b, tombol('Cara main', 'kedua', () => caraMain(bukaJeda)), tombol('Keluar dari permainan', 'kedua', () => { tutupLembar(); keJudul(); })); lembar([buat('h2', '', 'Jeda'), t], tutupLembar);
}
const IKON = { nyala: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>', mati: '<path d="M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 9.5l5 5M21 9.5l-5 5"/>' };
function gantiSuara(ubah = true) { if (ubah) { simpan({ bisu: !simpanan.bisu }); suara.siapkan(); suara.bisu(simpanan.bisu); bunyi('ketuk'); } $('suara').innerHTML = `<svg class="ikon" viewBox="0 0 24 24" aria-hidden="true">${simpanan.bisu ? IKON.mati : IKON.nyala}</svg>`; $('suara').setAttribute('aria-pressed', !simpanan.bisu); }

// ---------- Menunggu jawaban pemain ----------
const tunjuk = (ya) => { menunggu = ya; $('cepat').hidden = ya; };
// Jawaban yang dipilihkan kalau waktunya habis.
const pilihkan = (k) => { const j = jawabBot(s, k.perlu === 'pilih' ? { ...k, bolehUlang: false } : k, Math.random); return j?.naik ? { naik: true, x: j.selamat ? 0 : 1 } : j; };
/* Bertanya ke orang di depan layar ini. Di meja online jawabannya dikirim ke server, ada batas waktunya, dan pertanyaannya ditutup kalau server sudah punya jawabannya. */
async function tanyaPemain(k, fn) {
  await A.ularTenang(); ngebut = false; aturLaju(); if (!G) { tunjuk(true); const j = await fn(); tunjuk(false); return j; }
  const g = G, ke = g.ke, masih = () => G === g && !g.langkah[ke]; if (!masih()) return g.langkah[ke].j; void online.kirim('siap', { n: ke }, masih); tunjuk(true); let otomatis = false;
  // Yang baru kembali dari aplikasi lain mendapat waktu penuh lagi.
  const habis = async () => { for (;;) { await hud.waktu(online.meja.detik[k.perlu]); if (!document.hidden) { otomatis = true; return pilihkan(k); } await new Promise((ok) => document.addEventListener('visibilitychange', ok, { once: true })); void online.kirim('siap', { n: ke }, masih); } }, j = await Promise.race([fn(), g.datang(ke).then(() => null), habis()]); tunjuk(false);
  if (j === null || otomatis) { hud.batal(); A.tandai([]); } else { hud.berhentiWaktu(); $('isi').classList.add('terkirim'); } if (masih() && j !== null) void online.kirim('pilih', { n: ke, p: j?.naik ? { naik: true, x: j.x } : j, otomatis }, masih);
  const lambat = setTimeout(() => { if (masih()) hud.kabar('Sebentar', 'Sinyalnya agak lambat.', true); }, 1600); await g.datang(ke); clearTimeout(lambat); return g.langkah[ke].j;
}
// Jawaban bot, atau jawaban orang di HP lain. menanti() dipanggil kalau orangnya belum menjawab.
async function dariLain(k, jeda, menanti) { if (!G) { await tunggu(jeda); return jawabBot(s, k, acakBot); } const g = G, ke = g.ke; if (g.langkah[ke]) await tunggu(jeda); else { menanti(); await g.datang(ke); } return g.langkah[ke].j; }
function ketLempar(q) {
  if (giliranOrang === 1) return 'Tujuh sandal dibagi dua: satu tumpuk buat jalan, sisanya buat ular.'; if (q.buta) return 'Kepalamu tertutup tempurung, jadi hasilnya tidak kelihatan.'; const belakang = q.n - s.ular.h;
  if (giliranOrang === 2) return 'Sandalnya juga bisa disentil ke atas.'; if (s.pemain.every((o) => o === q || nilai(o) > nilai(q))) return 'Kamu paling belakang, jadi boleh melempar ulang sekali.'; if (belakang > 0 && belakang <= 7) return `Kepala ular ${belakang} kotak di belakangmu.`; return `Tinggal ${AKHIR - q.n} kotak lagi ke puncak.`;
}
// Keterangan satu pilihan: sampai di mana, ketemu apa, dan ularnya kena siapa.
function ringkas(o, q) {
  if (q.buta) return { judul: '?', ke: 'Jalan sekian', ular: 'Ular sekian' }; const lewat = q.tokoh === 'galon' ? s.pemain.filter((x) => x !== q && x.n > q.n && x.n < o.tujuan) : [], isi = o.isi === 'tangga' ? 'ada tangga' : o.temu !== null ? `lawan ${n(o.temu)}` : o.isi === 'kejutan' ? 'kejutan' : lewat.length ? `dorong ${lewat.length > 1 ? `${lewat.length} orang` : n(lewat[0].i)}` : '';
  const aku = o.kena.includes(q.i), lain = o.kena.filter((i) => i !== q.i), dekat = o.tujuan - o.kepala; return { judul: o.jalan ? `Jalan ${o.jalan}` : 'Diam', ke: o.tujuan === q.n ? 'Tetap di sini' : o.tujuan === AKHIR ? 'Sampai puncak' : `Kotak ${o.tujuan}${isi ? `, ${isi}` : ''}`, ular: !o.ular ? 'Ularnya diam' : `Ular maju ${o.ular}${aku ? ', kena kamu' : lain.length ? `, kena ${n(lain[0])}` : dekat > 0 && dekat <= 7 ? `, ${dekat} kotak di belakangmu` : ''}`, buruk: aku && !q.lolos, baik: !aku && lain.length > 0 };
}
// Di papan ditandai dua hal: kotak yang bisa didatangi, dan kotak tempat kepala ularnya berhenti.
const tandaiPapan = (q) => (daftar, klik) => { const d = q.buta ? [] : daftar.filter((o, i) => o.tujuan !== q.n && daftar.findIndex((x) => x.tujuan === o.tujuan) === i); const u = q.buta ? [] : daftar.filter((o, i) => o.ular && o.kepala < AKHIR && daftar.findIndex((x) => x.kepala === o.kepala) === i); A.tandai([...d.map((o) => [o.tujuan, '#ffd23e']), ...u.map((o) => [o.kepala, '#57b84a', 0.8])]); hud.tandai(d.map((o) => [o.tujuan, String(o.jalan), o]), klik, u.map((o) => [o.kepala, String(o.ular)])); };
// Setelah memilih: sandalnya dibagi dua tumpuk, lalu tumpukan yang sedang dipakai diterangkan.
async function umumkan(o, i) {
  langkahDulu = o.jalan - o.geser === terakhir.filter(Boolean).length; hud.kabar(o.jalan ? `${N(i)} jalan ${o.jalan}` : `${N(i)} diam di tempat`, o.ular ? `Habis itu ularnya maju ${o.ular}.` : 'Ularnya diam.'); if (o.geser) ucap(i, 'gas');
  const siap = Promise.all([hud.terpilih(terakhir, langkahDulu, o.jalan, o.ular), s.pemain[i].buta && A.tutupBatok(i, false)]); await (tempo > 1 && !s.pemain[i].buta ? Promise.race([siap, tunggu(0.36)]) : siap); hud.redupkan(terakhir, langkahDulu ? 0 : 1);
}
async function jarum(jenis, k, i) {
  const awal = !k.bolehBerhenti, tangga = jenis === 'tangga', siapa = aku(i) ? '' : `${N(i)}, `, judul = awal ? (tangga ? 'ada tangga' : 'panjat tiangnya') : 'lanjut naik?'; hud.kabar(besar(siapa + judul), awal ? (k.kesat ? 'Minyaknya makin tipis, jadi hijaunya lebih lebar.' : 'Ketuk waktu jarumnya di hijau.') : tangga ? 'Kalau terpeleset, kamu tertimpa tangga.' : 'Kalau merosot, kamu diam satu giliran.');
  const j = await tanyaPemain(k, () => hud.jarum(k, { naik: awal ? 'Panjat' : 'Naik lagi', henti: 'Berhenti di sini' }, (x) => A.goyangkan(tangga ? x * 0.06 : 0), () => { kena('pas', i); A.tepuk(i, ['#8be06f', '#fff6e4']); })); A.lepasGoyang(); hud.pulihkan(); return j;
}
// Orang di HP lain sedang berpegangan: jarumnya ikut terlihat, lalu berhenti di tempat dia mengetuk.
async function jarumLain(jenis, k, i, jeda) {
  const tangga = jenis === 'tangga'; let w = null; const j = await dariLain(k, jeda, () => { hud.kabar(k.bolehBerhenti ? `${N(i)} pikir-pikir dulu` : `${N(i)} ambil ancang-ancang`, k.bolehBerhenti ? 'Lanjut naik, atau berhenti di sini?' : 'Jarumnya harus berhenti di hijau.', true); w = hud.tontonJarum(k, (x) => A.goyangkan(tangga ? x * 0.06 : 0)); });
  if (w) { if (j.naik && j.x !== undefined) await w.henti(j.x); A.lepasGoyang(); hud.pulihkan(); } return j;
}

async function jawab(k) {
  if (k.perlu === 'lomba') return lombakan(k); const i = k.siapa, q = s.pemain[i], o = disini(i) && !G?.langkah[G.ke];
  if (k.perlu === 'lempar') {
    A.kamera.ikuti(i); if (o) { giliranOrang++; bunyi('giliran'); kena('giliran', i); await tanyaPemain(k, () => hud.tungguLempar(aku(i) ? 'Giliranmu' : `Giliran ${N(i)}`, ketLempar(q))); hud.kabar('Lempar', ''); return true; }
    hud.kosongkan(); hud.siapkanSandal(); if (G) await dariLain(k, 0, () => hud.kabar(`Giliran ${N(i)}`, 'Sandalnya belum dilempar.', true)); hud.kabar(`${N(i)} melempar sandal`, ''); await tunggu(0.12); return true;
  }
  if (k.perlu === 'pilih') {
    let j; if (o) { hud.kabar(q.buta ? 'Pilih tanpa melihat' : 'Mau jalan berapa?', q.buta ? 'Yang satu buat jalan, sisanya buat ular.' : giliranOrang < 4 ? 'Sisa sandalnya menggerakkan ular.' : ''); j = await tanyaPemain(k, () => hud.pilih({ ...k, sandal: terakhir, teksGas: `Gas 1 langkah, sisa ${q.bensin} liter` }, (x) => ringkas(x, q), tandaiPapan(q))); }
    else j = await dariLain(k, 0.2, () => { hud.kabar(`${N(i)} sedang memilih`, q.buta ? 'Kepalanya tertutup tempurung, jadi asal pilih.' : 'Satu tumpuk buat jalan, sisanya buat ular.', true); if (!q.buta) hud.menimbang(terakhir); });
    if (j === 'ulang') { if (!o) { hud.kabar(`${N(i)} melempar ulang`, 'Yang paling belakang boleh mengulang sekali.'); await tunggu(0.6); } else hud.kabar('Lempar ulang', ''); hud.kosongkan(false); return j; }
    await umumkan(k.pilihan[j], i); return j;
  }
  if (k.perlu === 'tangga') {
    tinggiTangga = k.tinggi; if (!k.teras) { hud.kabar(`${N(i)} ketemu tangga`, `Tingginya ${k.tinggi} teras.`); await A.pegangTangga(i, q.n); if (!o) ucap(i, 'naik', 0.6); }
    const j = o ? await jarum('tangga', k, i) : await jarumLain('tangga', k, i, 0.45); if (!j.naik) { hud.kabar(`${N(i)} berhenti di sini`, 'Cari aman dulu.'); await A.turunDiTeras(i, q.n); await A.rapikan(); } return j;
  }
  if (k.perlu === 'tiang') {
    A.kamera.puncak(); if (!A.pion[i].diTiang) { hud.kosongkan(); hud.kabar(`${N(i)} memanjat tiang`, 'Tiga pijakan lagi dapat kipas angin.'); await A.pegangTiang(i); } const j = o ? await jarum('tiang', k, i) : await jarumLain('tiang', k, i, 0.5);
    if (!j.naik) { hud.kabar(`${N(i)} istirahat dulu`, `Pegangan di pijakan ${k.tingkat}.`); await tunggu(0.6); } return j;
  }
  if (k.perlu === 'tanya') {
    if (!o) { hud.balon(i, 'Lewat mana, ya?'); return dariLain(k, 0.7, () => hud.kabar(`${N(i)} bingung`, 'Tanya jalan dulu, atau sok tahu?', true)); }
    hud.kabar(aku(i) ? 'Mau tanya jalan?' : `${N(i)}, mau tanya jalan?`, ''); const j = await tanyaPemain(k, () => hud.tanyaDua([['Tanya dulu', `Pasti maju ${ANGKA.maju} kotak, tapi diajak mengobrol. Diam satu giliran.`, 'tanya'], ['Sok tahu', `Bisa maju sampai ${Math.max(...ANGKA.sesat)} kotak, bisa juga mundur ${-Math.min(...ANGKA.sesat)}.`, 'soktahu']])); hud.pulihkan(); return j;
  }
  return true;
}

// ---------- Memutar kejadian ----------
const diam = (i, sebab) => { alasan[i] = sebab; A.pion[i].pusingLama = true; };
const putar = {
  async giliran({ siapa }) { aktif = siapa; aturLaju(); hud.giliran(siapa); hud.giliranBaru(); hud.kabar(aku(siapa) ? 'Giliranmu' : `Giliran ${N(siapa)}`, ''); A.kamera.ikuti(siapa); if (!orang(siapa) && !A.pion[siapa].rebah) ucap(siapa, 'giliran', 0.3); await tunggu(orang(siapa) ? 0.3 : 0.12); },
  async diam({ siapa }) { kabar(KABAR.diam(N(siapa), alasan[siapa] || 'pusing')); await baca(orang(siapa) ? 1.4 : 0.8); if (!s.pemain[siapa].diam) { A.pion[siapa].pusingLama = false; A.bangun(siapa); } },
  async lempar({ siapa, sandal }) { terakhir = sandal; await hud.lemparSandal(sandal, s.pemain[siapa].buta, orang(siapa) ? 1 : 0.75, disini(siapa)); },
  async jalan({ siapa, ke }, dorongan) {
    A.kamera.ikuti(siapa); let c = 0, dorong = null; const terdorong = new Map(); for (const d of dorongan) terdorong.set(d.siapa, d.ke); const mulaiDorong = () => { bunyi('air'); ucap(siapa, 'dorong'); kabar(KABAR.dorong(N(siapa), besar(daftarNama([...terdorong.keys()].map(n))))); for (const [i, k] of terdorong) hud.angka(i, k); rasa('dorong', { aku: [...terdorong.keys()].some(disini) }); dorong = A.terdorong([...terdorong]); }, awal = terdorong.size ? Math.min(...[...terdorong.keys()].map((i) => A.pion[i].n)) : Infinity;
    await A.jalan(siapa, ke, (kotak) => { bunyi('lompat', c++); hud.angka(siapa, kotak); if (!dorong && terdorong.size && kotak >= awal) mulaiDorong(); }, orang(siapa) ? 0.19 : 0.16); if (terdorong.size && !dorong) mulaiDorong(); await dorong; await A.rapikan(); await tunggu(0.12);
  },
  async senggol({ siapa, ke }) { hud.angka(siapa, ke); await A.terdorong([[siapa, ke]]); },
  async kejutan({ siapa, jenis }) {
    const k = KEJUTAN_INFO[jenis]; bunyi('kejutan'); A.kamera.dekatPemain(siapa, 0.85); hud.kabar(`${N(siapa)} dapat kejutan`, ''); await tunggu(0.25); hud.kartu(A.gambar.kejutan[jenis], k.judul, aku(siapa) ? k.isi : `${N(siapa)} ${k.lain}`); const lihat = (kenal[jenis] = (kenal[jenis] || 0) + 1); await baca(lihat < 3 ? 2.6 : 1.4); hud.tutupKartu(); A.kamera.ikuti(siapa);
  },
  async dapatKambing({ siapa }) { bunyi('kambing'); await A.kambing(siapa, true); await tunggu(0.3); },
  async tempurung({ siapa }) { bunyi('kung'); await A.tutupBatok(siapa, true); hud.balon(siapa, 'Kung kong.', 1); await tunggu(0.6); },
  async pindah({ siapa, dari, ke, sebab }) {
    A.kamera.ikuti(siapa); if (sebab === 'utang') { kabar(KABAR.utang(N(siapa), ANGKA.utang.mundur)); await tunggu(0.8); } if (sebab === 'tanya') { diam(siapa, 'tanya'); kabar(KABAR.tanya(N(siapa))); } if (sebab === 'sesat') { kabar(KABAR.sesat(N(siapa), ke - dari)); await tunggu(0.4); } if (sebab === 'lubang') hud.kabar(`${N(siapa)} gali lubang`, `Keluar ${ke - dari} kotak di depan.`); if (dari === ke) return tunggu(0.5);
    if (sebab === 'utang' || sebab === 'lubang') { if (A.pion[siapa].rebah) A.bangun(siapa); await A.lewatLubang(siapa, ke, () => bunyi('tanah')); if (A.pion[siapa].pusingLama) A.duduk(siapa); } else { let c = 0; await A.jalan(siapa, ke, (kotak) => { bunyi('lompat', ke > dari ? c++ : 7 - c++); hud.angka(siapa, kotak); }, 0.14); }
    hud.angka(siapa, ke); await A.rapikan(); if (sebab === 'tanya' && ke < AKHIR) { A.duduk(siapa); A.pion[siapa].b.muka('biasa'); await tunggu(0.5); }
  },
  async gula({ siapa, semut, ke }) {
    bunyi('tanah'); await A.jatuhkanGula(A.pion[siapa].n); kabar(KABAR.gula(semut === null ? null : N(semut))); if (semut === null) await tunggu(0.9); else { A.kamera.ikuti(semut); await tunggu(0.4); if (A.pion[semut].rebah) A.bangun(semut); let c = 0; await A.jalan(semut, ke, (kotak) => { bunyi('lompat', c++); hud.angka(semut, kotak); }, 0.13); if (A.pion[semut].pusingLama) A.duduk(semut); await A.rapikan(); } A.buangGula(); A.kamera.ikuti(siapa);
  },
  async senjata({ siapa, sasaran, balik }) { kabar(KABAR.senjata(n(sasaran), false)); bunyi('lempar'); const korban = balik ? siapa : sasaran, dekat = Math.abs(letak(A.pion[sasaran].n || 1).b - letak(A.pion[siapa].n).b) < 3; if (!dekat) A.kamera.semua(); await tunggu(dekat ? 0.1 : 0.4); await A.lemparSandal(siapa, sasaran, balik, () => { bunyi('plak', 1.5); kena('plak', korban); hud.jeroan(JEROAN.sandal, diSini(korban), 0.6); if (balik) kabar(KABAR.senjata(n(siapa), true)); }); A.kamera.ikuti(korban); await tunggu(0.35); },
  async kambing({ siapa, korban }) { if (s.pemain[siapa].diam) A.duduk(siapa); else if (A.pion[siapa].rebah) { A.pion[siapa].pusingLama = false; A.bangun(siapa); } kabar(KABAR.kambing(n(korban))); bunyi('kambing'); await tunggu(0.5); A.kamera.ikuti(korban); await A.seruduk(siapa, korban, () => { bunyi('buk'); kena('seruduk', korban); hud.jeroan(JEROAN.seruduk, diSini(korban), 0.6); }); },
  async gelinding({ siapa, dari, ke, sebab }) {
    A.kamera.ikuti(siapa); kabar(KABAR.gelinding(N(siapa), sebab)); if (dari === ke) { A.pion[siapa].b.gepeng(0.5); return tunggu(0.6); } bunyi('guling'); if (sebab === 'lomba') hud.jeroan(JEROAN.gelinding, diSini(siapa), 0.7);
    await A.gelinding(siapa, ke, () => { bunyi('buk'); kena('gelinding', siapa); hud.angka(siapa, ke); }); ucap(siapa, 'jatuh', sebab === 'timpa' ? 0.4 : 0.7); await A.rapikan(); await tunggu(0.2);
  },
  async lolos({ siapa, sisa }) { kabar(KABAR.lolos(N(siapa), sisa)); bunyi('senang'); A.kamera.ikuti(siapa); hud.balon(siapa, celetuk('ular', 'teman')); A.tepuk(siapa); await tunggu(1.1); },
  async seret({ siapa, dari, ke }) {
    A.kamera.ikuti(siapa); kabar(KABAR.seret(N(siapa), dari - ke)); hud.balon(A.kepalaUlar, celetuk('ular'), 1.1); await A.seret(siapa, ke, (c) => bunyi('anak', c), () => { bunyi('buk'); kena('turun', siapa); hud.angka(siapa, ke); }, () => { bunyi('caplok'); kena('caplok', siapa); }); await A.rapikan(); ucap(siapa, 'jatuh', 0.5); await tunggu(0.25);
  },
  async tambahEkor({ panjang }) { A.kamera.ular(); bunyi('senang'); await A.tambahEkor(panjang); await tunggu(0.2); },
  async hasilLomba({ jenis, menang, kalah }) { kabar(KABAR.menang(N(menang), LOMBA_INFO[jenis].nama)); A.pion[menang].b.pose('senang'); A.pion[menang].b.muka('senang'); if (Math.random() < 0.6) ucap(menang, 'menang'); else ucap(kalah, 'kalah'); await tunggu(0.75); if (A.pion[menang].pusingLama) A.duduk(menang); else A.bangun(menang); },
  async naik({ siapa, ke, teras }) { let c = teras * 2; await A.naikTeras(siapa, teras, () => { bunyi('anak', c++); kena('pijakan', siapa); }); hud.angka(siapa, ke); bunyi('senang'); if (teras === tinggiTangga) { hud.kabar(`${N(siapa)} sampai atas`, 'Turun dari tangga dengan selamat.'); await A.turunDiTeras(siapa, ke); await A.rapikan(); } },
  async terpeleset({ siapa, ke }) { kabar(KABAR.terpeleset(N(siapa))); bunyi('selip'); hud.jeroan(JEROAN.terpeleset, diSini(siapa), 0.6); await A.terpeleset(siapa, ke, () => bunyi('goyang'), () => { bunyi('buk'); kena('selip', siapa); hud.angka(siapa, ke); }); },
  async tertimpa({ siapa }) { diam(siapa, 'pusing'); hud.status(s); await A.tertimpa(siapa, s.pemain[siapa].n, () => { bunyi('gubrak'); kena('tertimpa', siapa); hud.jeroan(JEROAN.tertimpa, diSini(siapa), 0.95); kabar(KABAR.tertimpa(N(siapa))); }); await tunggu(0.7); ucap(siapa, 'jatuh', 0.6); },
  async tanggaPindah({ dari, ke, tinggi }) { kabar(KABAR.tanggaPindah(ke)); if (ke && !A.kamera.lihat(ke)) A.kamera.semua(); bunyi('lempar'); await A.pindahTangga(dari, ke, tinggi); if (ke) bunyi('tanah'); await tunggu(0.35); A.kamera.ikuti(aktif); },
  async lapor({ siapa, rt }) { diam(siapa, 'lapor'); kabar(KABAR.lapor(N(siapa))); bunyi('toa'); hud.balon(rt, celetuk('rt', 'lapor')); await tunggu(0.7); A.duduk(siapa); A.pion[siapa].b.muka('biasa'); await tunggu(0.8); },
  async ular({ dari, ke, balik }) {
    const korban = ke < AKHIR ? s.pemain.filter((q) => A.pion[q.i].n === ke).map((q) => n(q.i)) : [], dilihat = korban.length || A.kamera.lihat(dari) || A.kamera.lihat(ke); hud.redupkan(terakhir, langkahDulu ? 1 : 0); if (dilihat) { kabar(KABAR.ular(balik ? ke + AKHIR - dari : ke - dari, korban.length && daftarNama(korban))); A.kamera.ular(); await tunggu(0.2); const jalan = A.jalanUlar(ke, balik, () => bunyi('derap')); /* Kalau tidak kena siapa-siapa, giliran bot berikutnya boleh mulai sambil ularnya masih berjalan. */ if (korban.length || orang(aktif)) { await jalan; await tunggu(korban.length ? 0.1 : 0.25); } else await Promise.race([jalan, tunggu(0.7)]); } else { A.jalanUlar(ke, balik, null, 0.4); await tunggu(0.3); }
  },
  async puncak({ siapa }) { kabar(KABAR.puncak(N(siapa))); bunyi('juara'); A.kamera.puncak(); A.tepuk(siapa); A.pion[siapa].b.pose('senang'); await tunggu(1.4); A.pion[siapa].b.pose('diam'); await A.rapikan(); if (A.pion[siapa].pusingLama) { A.duduk(siapa); A.pion[siapa].b.muka('biasa'); } },
  async panjat({ siapa, tingkat }) { hud.kabar(`${N(siapa)} naik lagi`, tingkat < ANGKA.tiang.length ? `Sekarang di pijakan ${tingkat} dari ${ANGKA.tiang.length}.` : 'Kipasnya sudah di depan mata.'); await A.panjat(siapa, tingkat, () => { bunyi('anak', tingkat); kena('pijakan', siapa); }); bunyi('senang'); },
  async merosot({ siapa }) { kabar(KABAR.merosot(N(siapa))); bunyi('selip'); hud.jeroan(JEROAN.merosot, diSini(siapa), 0.7); await A.merosot(siapa, () => { bunyi('buk'); kena('merosot', siapa); }); await tunggu(0.5); },
  async pusing({ siapa }) { diam(siapa, 'pusing'); A.duduk(siapa); ucap(siapa, 'jatuh'); await tunggu(0.6); },
  async menang({ siapa }) { hud.kosongkan(); hud.kabar(`${N(siapa)} dapat kipas angin`, celetuk(s.pemain[siapa].tokoh, 'juara')); A.kamera.puncak(); await A.juara(siapa); bunyi('juara'); bunyi('sorak'); hud.balon(siapa, celetuk(s.pemain[siapa].tokoh, 'juara'), 2.4); await tunggu(2.6); hasil(); },
};

// ---------- Lomba ----------
let peserta = [], tengah = null; const sorotLomba = () => A.kamera.dekat(tengah, 0.9);
const keArena = () => { if (!$('lembar').hidden && peserta.some(disini)) tutupLembar(); tampil('lomba'); }, kePapan = () => { tampil('main'); sorotLomba(); A.kamera.langsung(); for (const i of peserta) if (A.pion[i].pusingLama) A.duduk(i); };
async function lombakan(k) {
  const { jenis, siapa: a, lawan: b } = k, info = LOMBA_INFO[jenis], g = G, ke = g?.ke, ramai = async () => { await tunggu(0.6); await A.ribut(a, b, (c) => c % 2 && bunyi('buk')); A.kamera.ikuti(a); }; peserta = [a, b]; tengah = A.pion[a].b.akar.position.clone().lerp(A.pion[b].b.akar.position, 0.5); hud.kabar(`${N(a)} lawan ${n(b)}`, `Ketemu di kotak yang sama. ${info.nama}, mulai.`); sorotLomba(); bunyi('peluit');
  // Di meja online, lomba yang hasilnya sudah ada cukup diperlihatkan sebagai awan debu.
  if (g) { const belum = () => !g.langkah[ke] && g.tanding?.n === ke; while (!g.langkah[ke] && !belum()) await tunggu(0.1); if (belum()) await tunggu(1.1); if (belum()) await arena.jauh(g, g.aku, { detik: online.meja.detik.lomba, kirim: online.kirim }); else await ramai(); await g.datang(ke); return g.langkah[ke].j; }
  if (!orang(a) && !orang(b)) { await ramai(); return jawabBot(s, k, acakBot); }
  await tunggu(1.1); const siapa = !orang(a) && orang(b) ? [b, a] : [a, b]; return arena.disini({ jenis, siapa, bot: siapa.map((i) => !orang(i)), benih: Math.floor(acakBot() * 2 ** 31) });
}

// ---------- Hasil ----------
function cerita(q) { const c = q.catat, d = [[c.seret * 1.5, `digotong ular ${c.seret} kali`], [c.jatuh, `jatuh ${c.jatuh} kali`], [c.menangLomba * 1.3, `menang lomba ${c.menangLomba} kali`], [c.tertimpa * 1.8, `ketiban ${c.tertimpa} kali`]].filter(([v]) => v).sort((a, b) => b[0] - a[0]).map(([, t]) => t), dua = d.slice(0, 2).join(', '); return d.length ? [besar(dua), besar(d[0])] : ['Jalannya mulus', 'Jalannya mulus']; }
function hasil() {
  hud.bersihkan(); $('gelar').textContent = `${N(s.menang)} dapat kipas anginnya`; $('peringkat').replaceChildren(...urutan(s).sort((a, b) => (b.i === s.menang) - (a.i === s.menang)).map((q) => { const li = buat('li', q.i === s.menang ? 'juara' : ''), t = buat('div', '', N(q.i)); t.append(Object.assign(buat('small', '', cerita(q)[0]), { singkat: cerita(q)[1] })); li.append(gambar(A.gambar.muka[q.tokoh][q.i === s.menang ? 'senang' : 'biasa']), t, buat('b', '', q.i === s.menang ? 'Juara' : q.n === AKHIR ? 'Puncak' : `Kotak ${q.n}`)); return li; }));
  simpan({ main: (simpanan.main || 0) + 1 }); $('lagi').textContent = G ? 'Main lagi bareng' : 'Main lagi'; $('ganti').textContent = G ? 'Keluar dari meja' : 'Ganti tokoh'; tampil('hasil'); /* Kalau tidak muat sebaris, cukup satu kejadian. */ for (const e of $('peringkat').querySelectorAll('small')) if (e.scrollWidth > e.clientWidth) e.textContent = e.singkat; A.kamera.puncak(); $('lagi').focus({ preventScroll: true });
}

// ---------- Satu permainan ----------
// Kejadian yang dilewati waktu menyusul: tidak digambar, tapi sebagian perlu diingat.
function lewati(k) { if (k.t === 'giliran') aktif = k.siapa; if (k.t === 'lempar') terakhir = k.sandal; if (k.t === 'lapor') alasan[k.siapa] = 'lapor'; if (k.t === 'tertimpa' || k.t === 'pusing') alasan[k.siapa] = 'pusing'; if (k.t === 'pindah' && k.sebab === 'tanya') alasan[k.siapa] = 'tanya'; }
let nomorMain = 0; async function main() {
  const ini = ++nomorMain; hentikan(); arena.batal(); $('tirai').hidden = true; berbaris = false; alasan = []; giliranOrang = 0; aktif = 0; tempo = 1; ngebut = false; terakhir = []; hud.bersihkan(); A.pesta(false); let g, R = null, naik = null; G = online.meja?.g ?? null;
  if (G) { R = ikuti(G); s = R.s; g = R.g; } else { const pemain = [...TOKOH.filter((t) => dipilih.has(t)), ...TOKOH.filter((t) => !dipilih.has(t))], benih = +url.get('benih') || 1 + Math.floor(Math.random() * 2 ** 31); s = buatKeadaan({ pemain: pemain.map((tokoh, i) => ({ tokoh, orang: i < dipilih.size })), benih }); acakBot = pengacak(benih + 77); g = permainan(s); }
  const lanjutkan = (j) => g.next(G ? R.pakai(G.langkah[G.ke++]) : j); let r = g.next();
  // Menyusul permainan yang sudah jalan: semua langkah yang sudah terjadi dijalankan tanpa gambar.
  const sampai = G?.langkah.length ?? 0, k0 = () => r.value; if (sampai) while (!r.done && (!k0().perlu || G.ke < sampai)) { if (k0().perlu) r = lanjutkan(); else { lewati(k0()); r = g.next(); } }
  if (!r.done && k0().perlu === 'tangga' && k0().teras) { const { siapa, teras, tinggi } = k0(); let kaki = s.pemain[siapa].n; for (let x = 0; x < teras; x++) kaki = bawahnya(kaki); naik = { siapa, kaki, teras }; tinggiTangga = tinggi; }
  A.pasangKeadaan(s, naik); hud.pasangNama(s.pemain, N); s.pemain.forEach((q, i) => { hud.angka(i, q.n); if (G) hud.gantiNama(i, N(i), G.kursi[i]?.diganti); }); hud.status(s); $('jeda').onclick = bukaJeda; $('jeda').setAttribute('aria-label', G ? 'Menu' : 'Jeda'); tunjuk(false); if (r.done) return hasil(); tampil('main');
  if (sampai) { hud.giliran(aktif); if (k0().perlu === 'pilih') { hud.taruhSandal(terakhir); } A.kamera.ikuti(aktif); A.kamera.langsung(); } else { hud.giliran(-1); hud.kabar('Rebutan kipas angin', 'Yang pertama sampai puncak dan memanjat tiang pinang menang.'); A.kamera.semua(); await tunggu(2.4); }
  while (!r.done) {
    const k = r.value; if (k.perlu) { aturTempo(k); const j = await jawab(k); if (ini !== nomorMain) return; r = lanjutkan(j); continue; } ngebut = false; aturTempo(k); const dorongan = []; r = g.next();
    // Dorongan galon ikut diputar waktu dia lewat, jadi diambil sekalian bersama langkahnya.
    if (k.t === 'jalan') while (!r.done && r.value.t === 'senggol') { dorongan.push(r.value); r = g.next(); }
    await putar[k.t](k, dorongan); hud.status(s);
  }
}
// Menggambar ulang dari langkah terakhir, tanpa memutar yang terlewat.
function susul() { const m = online.meja; if (!m?.g || m.g !== G) return; m.g = G.salin(); void main(); }
// Ada yang datang, pergi, atau digantikan bot. lama: isi kursinya sebelum ini.
function kursiBerubah(lama) {
  if (!G || online.meja?.g !== G || !['main', 'lomba'].includes(layar)) return; G.kursi.forEach((k, i) => {
    hud.gantiNama(i, N(i), k?.diganti); const a = lama[i]; if (i === G.aku || layar !== 'main') return; const teks = a && !k ? 'Aku pulang dulu. Bot, gantikan aku.' : !a && k ? `Halo, aku ${k.nama}.` : !a?.diganti && k?.diganti ? 'Aku pergi sebentar. Bot, gantikan dulu.' : a?.diganti && !k?.diganti ? 'Aku balik lagi.' : ''; if (teks) hud.balon(i, teks, 2.6);
  }); if (lama[G.aku]?.bengong && !G.kursi[G.aku]?.bengong) susul();
}

// ---------- Mulai ----------
try { A = buatAdegan($('adegan')); } catch (e) { $('muat').textContent = 'Browser ini belum bisa menampilkan gambar 3D. Coba buka lewat Chrome atau Safari versi terbaru.'; throw e; }
// Waktu menyusul permainan online, pukulannya tidak ikut menahan gambar. Browser juga melarang HP bergetar sebelum layarnya pernah disentuh.
rasa = buatRasa({ kamera: A.kamera, tahan: (lama) => { if (kejar() === 1) tahan(lama); }, boleh: () => !simpanan.tenang, tenang: TENANG, getarkan: (pola) => { if (!document.hidden && navigator.userActivation?.hasBeenActive !== false) navigator.vibrate?.(pola); } });
hud = buatHud(A, (...a) => rasa(...a)); arena = buatArena({ A, N, n, tokoh: (i) => s.pemain[i].tokoh, tirai, keArena, kePapan, rasa: (...a) => rasa(...a) });
online = buatOnline({ simpanan, simpan, foto: A.gambar.badan, tampil, layar: () => layar, ukur, mainkan: () => void main(), susul, berubah: kursiBerubah, pulang: keJudul, panggung(daftar) { barisan(); gembira(daftar); A.kamera.langsung(); } }); suara.bisu(!!simpanan.bisu); gantiSuara(false);
$('tokoh').replaceChildren(...TOKOH.map((t) => { const b = buat('button'); b.append(gambar(A.gambar.badan[t]), buat('span', '', ORANG[t].nama), buat('small')); b.onclick = () => pilihTokoh(t); return b; }));
$('bareng').onclick = () => { bunyi('ketuk'); if (bareng || !online.ada) aturBareng(!bareng); else pilihCara(); }; $('mulai').onclick = () => { bunyi('peluit'); online.batal(); main(); }; $('lagi').onclick = () => { bunyi('peluit'); if (online.meja) online.lagi(); else main(); }; $('ganti').onclick = () => { bunyi('ketuk'); if (online.meja) online.keluar(); else keJudul(); }; $('cara').onclick = () => { bunyi('ketuk'); caraMain(); }; $('suara').onclick = () => gantiSuara();
$('cepat').setAttribute('aria-pressed', !!simpanan.cepat); $('cepat').onclick = () => { simpan({ cepat: !simpanan.cepat }); $('cepat').setAttribute('aria-pressed', simpanan.cepat); bunyi('ketuk'); aturLaju(); };
// Browser baru mengizinkan suara setelah sentuhan pertama.
let musikJalan = false; const bangunkanSuara = () => { suara.siapkan(); if (!musikJalan) { musikJalan = true; suara.mainkanMusik(true); } }; for (const e of ['pointerup', 'keydown']) addEventListener(e, bangunkanSuara); document.addEventListener('visibilitychange', () => suara.tidur(document.hidden));
// Geser papan untuk melihat-lihat. Ketuk papan untuk mempercepat animasi yang sedang diputar.
let tarikan = null; const kanvas = $('adegan'); kanvas.addEventListener('pointerdown', (e) => { tarikan = { y: e.clientY, geser: 0 }; kanvas.setPointerCapture?.(e.pointerId); }); kanvas.addEventListener('pointermove', (e) => { if (!tarikan || layar !== 'main') return; const d = e.clientY - tarikan.y; tarikan.y = e.clientY; tarikan.geser += Math.abs(d); if (tarikan.geser > 5) A.kamera.geser(d); }); kanvas.addEventListener('pointerup', () => { if (tarikan && tarikan.geser <= 5 && layar === 'main' && !menunggu) { ngebut = true; aturLaju(); } tarikan = null; }); kanvas.addEventListener('pointercancel', () => (tarikan = null)); kanvas.addEventListener('wheel', (e) => { if (layar === 'main') A.kamera.geser(-e.deltaY * 0.5); }, { passive: true });
$('lomba').addEventListener('pointerdown', (e) => { e.preventDefault(); arena.ketuk(e.clientX > innerWidth / 2 ? 1 : 0); }); addEventListener('keydown', (e) => { if (e.repeat) return; if (e.key === 'Escape') { if (!$('lembar').hidden) tutupLembar(); else bukaJeda(); } if (layar !== 'lomba') return; if (arena.kini?.tombol.length > 1) { if (e.code === 'KeyF') arena.ketuk(0); if (e.code === 'KeyJ') arena.ketuk(1); } else if (['Space', 'Enter', 'KeyF', 'KeyJ'].includes(e.code)) { e.preventDefault(); arena.ketuk(0); } });
let ubah = 0; addEventListener('resize', () => { cancelAnimationFrame(ubah); ubah = requestAnimationFrame(() => { ukur(); hud.tataUlang(); if (jeda) A.gambarkan(0, 0, true); }); });
keJudul(); document.fonts?.ready.then(ukur); let dulu = performance.now(); requestAnimationFrame(function bingkai(kini) { requestAnimationFrame(bingkai); const dt = Math.min(0.1, Math.max(0, kini - dulu) / 1000); dulu = kini; if (jeda) return; const d = detik(dt), sibuk = majukan(d); if (layar === 'lomba') arena.maju(dt, DASAR, d); else A.gambarkan(dt, d, sibuk > 0); hud.ikuti(); });
$('muat').remove(); setTimeout(() => arena.siapkan(), 900); void online.siapkan();
window.tertimpa = { A, hud, get s() { return s; }, get layar() { return layar; }, get gl() { return arena.gl; }, get lomba() { const K = arena.kini; return K && { L: K.T?.L ?? K.contoh, T: K.T, jalan: K.jalan, dua: K.tombol.length > 1, menungguSiap: !K.jalan && !!K.ketukSiap && !K.siap.every(Boolean) }; }, online, arena, get G() { return G; }, get aktif() { return aktif; }, get menunggu() { return menunggu; }, get tempo() { return tempo; }, laju, putar, jawab, tahan }; window.siap = true;
