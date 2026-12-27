// Menyambungkan aturan main, gambar, suara, tampilan, dan sentuhan pemain.
import { act, bintang, createRun, CUKUP, gerak, JAUH, DEKAT, LANE, step } from './game.js';
import { STAGES, TOKOH } from './stages.js';
import { createAudio } from './audio.js';

const $ = (id) => document.getElementById(id);
const angka = (n) => Math.round(n).toLocaleString('id-ID');
const jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const simpanan = {
  get(k) { try { return localStorage.getItem('kancil-' + k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem('kancil-' + k, v); } catch { /* mode privat: data hanya berlaku sampai halaman ditutup */ } },
};

// ---------- Tulisan ----------
const papanKetik = matchMedia('(hover: hover) and (pointer: fine)').matches;
const ARAHAN = {
  geser: [papanKetik ? 'Tekan panah kiri atau kanan untuk menghindar' : 'Geser ke samping untuk menghindar', 'M5 20h30M12 12l-8 8 8 8M28 12l8 8-8 8'],
  lompat: [papanKetik ? 'Tekan panah atas untuk melompat' : 'Geser ke atas untuk melompat', 'M20 35V5M10 15 20 5l10 10'],
  runduk: [papanKetik ? 'Tekan panah bawah untuk merunduk' : 'Geser ke bawah untuk merunduk', 'M20 5v30M10 25l10 10 10-10'],
  gawat: ['Pak Tani mendekat! Jangan menabrak lagi.', ''],
};
const NAMA = {
  karung: 'karung', jemuran: 'jemuran', jerami: 'tumpukan jerami', orangan: 'orang-orangan sawah', gerobak: 'gerobak',
  batang: 'batang kayu', buaya: 'buaya', gerbang: 'pagar bambu', batu: 'batu', tunggul: 'tunggul',
  kepiting: 'kepiting', tong: 'tong', jaring: 'jaring ikan', selancar: 'papan selancar', peti: 'tumpukan peti',
  retak: 'lubang lava', lengkung: 'lengkung batu', bongkah: 'bongkahan batu', guling: 'batu yang menggelinding',
};
const TINGGI = new Set(['jerami', 'orangan', 'gerobak', 'batu', 'tunggul', 'selancar', 'peti', 'bongkah', 'guling']);
const RENDAH = new Set(['jemuran', 'gerbang', 'jaring', 'lengkung']);
function saran(jenis) {
  const n = NAMA[jenis];
  if (TINGGI.has(jenis)) return `${n[0].toUpperCase() + n.slice(1)} terlalu tinggi untuk dilompati. Pindah ke jalur lain.`;
  return RENDAH.has(jenis) ? `Merunduk supaya lolos di bawah ${n}.` : `Lompat sebelum sampai di ${n}.`;
}
const WARNA_STAGE = { kebun: '#7cb83a', hutan: '#23865c', pantai: '#f07f62', kawah: '#d8432b' };
const DEBU = { kebun: ['#bf8450', '#e0b080'], hutan: ['#d2744a', '#e9a27c'], pantai: ['#c29878', '#fbe3b0'], kawah: ['#7c6573', '#a88a9a'] };

// ---------- Data pemain ----------
const bacaAngka = (k) => { const n = Number(simpanan.get(k)); return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0; };
let dompet = bacaAngka('koin'), punya = new Set(TOKOH.filter((t) => !t.harga).map((t) => t.id)), nilai = {};
for (const id of (simpanan.get('punya') || '').split(',')) if (TOKOH.some((t) => t.id === id)) punya.add(id);
for (const st of STAGES) nilai[st.id] = bacaAngka('bintang-' + st.id) & 7;       // tiap bit satu bintang
let iTokoh = Math.max(0, TOKOH.findIndex((t) => t.id === simpanan.get('tokoh') && punya.has(t.id)));
let iStage = Math.max(0, STAGES.findIndex((s) => s.id === simpanan.get('stage')));
let paham = simpanan.get('paham') === '1', bisu = simpanan.get('bisu') === '1';

// Lari hiasan di layar judul: tanpa rintangan, Pak Tani mengejar di belakang.
const pajangan = () => ({ ...createRun(STAGES[iStage]), rows: [], coins: [], tani: 3.7, pajangan: true });

let gambar, run = pajangan(), base = 0, mode = 'muat', view = 0, t = 0, last = 0, raf = 0, sejak = 0, laju = 0, rem = 0, pulih = 0, gawat = 0, kotor = true;
const inset = { x: 0, y: 0, jauh: 1 }, tuju = { x: 0, y: 0, jauh: 1 };
const suara = createAudio(bisu);

function tampil(m) {
  mode = m; kotor = true;
  for (const id of ['judul', 'jeda', 'kalah', 'menang']) $(id).hidden = id !== m;
  $('hud').hidden = m !== 'main' && m !== 'jeda';
  $('jedakan').hidden = m === 'jeda'; $('hud').classList.toggle('diam', m === 'jeda');
  if (m !== 'main') { $('petunjuk').hidden = true; arah = null; }
  ukur();
}
// Geser gambar supaya pemain tidak tertutup panel. Kalau sisa layarnya sempit, kamera mundur supaya adegannya tetap utuh.
function ukur() {
  kotor = true;
  const el = ['judul', 'jeda', 'kalah', 'menang'].includes(mode) ? $(mode) : null;
  const lebar = innerWidth >= innerHeight;
  tuju.x = el && lebar ? -el.offsetWidth / 2 : 0;
  const panel = el && !lebar ? el.querySelector('.panel').offsetHeight : 0, judul = panel && mode === 'judul' ? el.querySelector('h1').offsetHeight : 0;
  tuju.y = (panel - judul) / 2;
  tuju.jauh = panel && mode !== 'jeda' ? jepit((0.5 * innerHeight) / Math.max(1, innerHeight - panel - judul), 1, 1.8) : 1;
  if (mode === 'jeda') Object.assign(inset, tuju);
}

// ---------- Layar judul: karakter dan stage ----------
const bintangSvg = (ada) => `<svg class="${ada ? 'ada' : ''}" aria-hidden="true"><use href="#g-bintang"/></svg>`;
const hitung = (id) => [1, 2, 4].filter((b) => nilai[id] & b).length;
function buatDaftarStage() {
  STAGES.forEach((st, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--w', WARNA_STAGE[st.id]);
    b.innerHTML = `<span class="angka">${i + 1}</span>${st.nama}<span class="bintang" role="img"></span>`;
    b.addEventListener('click', () => { b.blur(); suara.init(); suara.play('pilih'); pilihStage(i); });
    $('daftarStage').append(b);
  });
}
function perbarui() {
  const tk = TOKOH[iTokoh], buka = punya.has(tk.id);
  $('namaTokoh').textContent = tk.nama; $('gembok').toggleAttribute('hidden', buka);
  $('infoTokoh').textContent = buka ? `Kamu punya ${angka(dompet)} koin` : `Harga ${angka(tk.harga)}, kamu punya ${angka(dompet)}`;
  [...$('daftarStage').children].forEach((b, i) => {
    const n = hitung(STAGES[i].id), s = b.querySelector('.bintang');
    b.setAttribute('aria-pressed', i === iStage); s.innerHTML = [0, 1, 2].map((k) => bintangSvg(k < n)).join(''); s.setAttribute('aria-label', `${n} dari 3 bintang`);
  });
  if (mode === 'muat') return;
  const kurang = tk.harga - dompet, b = $('mulai');
  b.disabled = !buka && kurang > 0;
  b.textContent = buka ? 'Mulai lari' : kurang > 0 ? `Butuh ${angka(kurang)} koin lagi` : `Buka ${tk.nama}, ${angka(tk.harga)} koin`;
}
function pilihTokoh(i) {
  iTokoh = (i + TOKOH.length) % TOKOH.length;
  const { id } = TOKOH[iTokoh];
  if (punya.has(id)) simpanan.set('tokoh', id);
  gambar?.pilihTokoh(id); perbarui();
}
function pilihStage(i) {
  iStage = i; simpanan.set('stage', STAGES[i].id);
  base += run.d; run = pajangan();
  gambar?.pilihStage(STAGES[i].id); perbarui();
}
function gantiTokoh(arah) { suara.init(); suara.play('pilih'); pilihTokoh(iTokoh + arah); }
// Tombol utama di layar judul: mulai lari, atau membuka karakter yang masih terkunci.
function utama() {
  if ($('mulai').disabled || mode !== 'judul') return;
  const tk = TOKOH[iTokoh];
  if (punya.has(tk.id)) return mulai();
  dompet -= tk.harga; punya.add(tk.id);
  simpanan.set('koin', dompet); simpanan.set('punya', [...punya].join(','));
  suara.init(); suara.play('buka'); gambar.burst(40, 0, 1.2, 0, ['#ffd23e', '#fff8d2', '#ff4f7b', '#2fc0c9'], 6, 0.7);
  pilihTokoh(iTokoh);
}

// ---------- Alur permainan ----------
function simpanKoin() { if (run.pajangan || run.tersimpan) return; run.tersimpan = true; dompet += run.koin; simpanan.set('koin', dompet); }
function mulai() {
  if (mode === 'muat') return;
  simpanKoin();
  suara.init();
  base += run.d;
  run = createRun(STAGES[iStage]);
  gambar.pilihStage(run.stage.id); suara.stage(run.stage.id);
  pulih = 0; awas(false);
  tampil('main'); hud(); suara.music(true); seru('Hei, jangan lari!', 1.7);
}
function keMenu() { simpanKoin(); base += run.d; run = pajangan(); awas(false); seru(''); suara.music(false); perbarui(); tampil('judul'); Object.assign(inset, tuju); $('mulai').focus({ preventScroll: true }); }
function jeda() { if (mode !== 'main') return; tampil('jeda'); suara.music(false); $('lanjut').focus({ preventScroll: true }); }
// Setelah jeda, lari mulai pelan lalu kembali ke laju semula dalam hampir satu detik.
function lanjut() { if (mode !== 'jeda') return; pulih = 1; suara.init(); tampil('main'); suara.music(true); }
function awas(on) { document.body.classList.toggle('awas', on); suara.bahaya(on); if (!on) gawat = 0; }

function tamat() {
  mode = 'tamat'; sejak = 0; laju = run.v; $('petunjuk').hidden = true; arah = null;
  // Jarak meluncur sampai berhenti. Dari lubang lava lebih jauh, supaya pemain berhenti di tanah.
  rem = laju ** 2 / (2 * (run.menang ? 7.5 : run.hit === 'retak' ? 4 : 1.8));
  simpanKoin(); suara.music(false);
  awas(false);
  if (run.menang) { gambar?.pesta(); seru('Awas kalau\nbalik lagi!', 0); }
  else { gambar?.shake(); seru('Kena kamu!', 0); }
}
// Adegan penutup: pemain melambat, lalu merayakan atau terjaring.
function penutup(dt) {
  sejak += dt;
  laju = Math.max(0, laju - dt * rem);
  run.d += laju * dt;
  gerak(run, dt); run.events.length = 0;
  if (run.menang) run.tani += jepit(run.d - run.stage.panjang + 1.6 - run.tani, -11 * dt, 30 * dt);
  if (mode === 'tamat' && sejak > (run.menang ? 2.3 : 1.7)) laporkan();
}
function laporkan() {
  seru('');
  if (run.kalah) {
    const persen = Math.min(99, Math.floor((run.d / run.stage.panjang) * 100)), sisa = Math.max(1, Math.ceil(run.stage.panjang - run.d));
    $('saran').textContent = saran(run.hit);
    $('isiCapai').style.width = persen + '%';
    $('capaian').textContent = persen >= 75 ? `Hampir sampai, tinggal ${angka(sisa)} meter lagi.` : `Kamu sudah menempuh ${persen}% jalan.`;
    $('dapatKalah').textContent = run.koin ? `${angka(run.koin)} koin tetap jadi milikmu` : 'Belum ada koin dari lari ini';
    tampil('kalah'); $('lagi').focus({ preventScroll: true });
    return;
  }
  const dapat = bintang(run), target = Math.ceil(run.total * CUKUP), { id, nama } = run.stage, akhir = iStage === STAGES.length - 1;
  nilai[id] |= dapat.reduce((a, b, i) => a | (b << i), 0); simpanan.set('bintang-' + id, nilai[id]);
  const n = dapat.filter(Boolean).length;
  $('bintangBesar').innerHTML = [0, 1, 2].map((k) => bintangSvg(k < n)).join(''); $('bintangBesar').setAttribute('aria-label', `${n} dari 3 bintang`);
  $('menangJudul').textContent = akhir ? 'Kamu lolos dari Pak Tani!' : `${nama} selesai!`;
  $('syarat').innerHTML = [
    ['Sampai di garis finis', ''],
    [`Kumpulkan ${angka(target)} dari ${angka(run.total)} koin`, angka(run.koin)],
    ['Lari tanpa tersandung', run.sandung ? `${run.sandung} kali` : ''],
  ].map(([teks, angka], i) => `<li class="${dapat[i] ? 'ada' : ''}">${bintangSvg(dapat[i])}<span>${teks}</span><b>${angka}</b></li>`).join('');
  $('berikut').textContent = akhir ? 'Main dari awal' : `Lanjut ke ${STAGES[iStage + 1].nama}`;
  for (let i = 0; i < n; i++) setTimeout(() => suara.play('bintang'), 150 + i * 220);
  tampil('menang'); $('berikut').focus({ preventScroll: true });
}
function berikutnya() { pilihStage((iStage + 1) % STAGES.length); mulai(); }

// ---------- Tampilan saat lari ----------
let tulisKoin = '', tulisP = '', arah = null, sisaSeru = 0;
function hud() {
  const n = angka(run.koin), p = (Math.min(1, run.d / run.stage.panjang) * 100).toFixed(1);
  if (n !== tulisKoin) $('koin').textContent = tulisKoin = n;
  const jauh = jepit((run.tani - DEKAT) / (JAUH - DEKAT), 0, 1), q = Math.max(-3, p - 10 - jauh * 14).toFixed(1);
  if (p + q !== tulisP) { tulisP = p + q; $('rel').style.setProperty('--p', p); $('rel').style.setProperty('--q', q); $('rel').setAttribute('aria-valuenow', Math.floor(p)); }
  let h = null;
  if (mode === 'main') {
    if (!paham) {
      const w = run.rows.find((w) => w.s > run.d - 1);
      if (w?.hint && w.s - run.d < 28) h = w.hint;
      if (run.d > 40 && run.rows.every((w) => !w.hint || w.s < run.d - 1)) { paham = true; simpanan.set('paham', '1'); }
    }
    if (gawat > 0) h = 'gawat';
  }
  if (h !== arah) {
    arah = h; $('petunjuk').hidden = !h; $('petunjuk').classList.toggle('gawat', h === 'gawat');
    if (h) { $('arahan').textContent = ARAHAN[h][0]; $('panah').setAttribute('d', ARAHAN[h][1]); }
  }
}
// Balon ucapan Pak Tani. detik 0 berarti tampil sampai diganti.
function seru(teks, detik) { $('seru').hidden = !teks; if (teks) $('seru').textContent = teks; sisaSeru = teks ? detik || 99 : 0; }
function letakSeru(dt) {
  if (sisaSeru <= 0) return;
  sisaSeru -= dt;
  const el = $('seru'), p = sisaSeru > 0 ? gambar?.kepalaTani() : null;
  el.hidden = !p;
  if (!p) return;
  const w = el.offsetWidth / 2 + 10, x = jepit(p.x, w, innerWidth - w);
  el.style.setProperty('--ekor', jepit(p.x - x, 24 - w, w - 24) + 'px');
  el.style.transform = `translate(${x}px, ${Math.max(110, Math.min(innerHeight - 60, p.y) - 12)}px) translate(-50%, -100%)`;
}

function simulasi(dt) {
  const n = Math.max(1, Math.ceil(dt * 120));
  for (let i = 0; i < n && !run.kalah && !run.menang; i++) step(run, dt / n);
  if (gawat > 0) gawat -= dt;
  const ev = run.events.splice(0);
  for (const e of ev) {
    suara.play(e);
    if (e === 'koin') gambar?.burst(6, run.last.l * LANE, run.last.y, -0.4, ['#ffd23e', '#fff3b0', '#ffb52e'], 3);
    if (e === 'mendarat') gambar?.burst(5, run.x, 0.1, 0.2, DEBU[run.stage.id], 2);
    if (e === 'sandung' || e === 'tertangkap') gambar?.pental(run.hit, run.kena.l * LANE, run.d - run.kena.w.s);
    if (e === 'sandung') { gawat = 1.9; awas(true); gambar?.shake(0.7); seru('Sedikit lagi!', 1.5); }
    if (e === 'lolos') awas(false);
    if (e === 'susul') seru('Aku masih di sini!', 1.7);
    if (e === 'tertangkap' || e === 'sampai') tamat();
  }
  hud();
}

function tik(dt, ukurLaju) {
  const nyata = dt;
  if (mode === 'main' && pulih > 0) { pulih = Math.max(0, pulih - dt / 0.9); dt *= 1 - 0.85 * pulih; }
  t += dt;
  const judul = mode === 'judul' || mode === 'muat';
  if (judul) run.d += 6 * dt;
  if (run.kalah || run.menang) penutup(dt); else if (mode === 'main') simulasi(dt);
  view = judul ? 0 : Math.min(1, view + dt / 1.1);
  const k = 1 - Math.exp(-nyata * 7);
  for (const n in inset) inset[n] += (tuju[n] - inset[n]) * k;
  gambar?.draw(run, { base, view, dt, t, inset, speed: run.kalah || run.menang ? laju : judul ? 8 : run.v, measure: ukurLaju && mode === 'main' });
  letakSeru(dt);
}
function bingkai(now) {
  raf = requestAnimationFrame(bingkai);
  const dt = Math.min(0.1, Math.max(0, (now - last) / 1000)); last = now;
  if (mode === 'jeda') { if (kotor) { kotor = false; tik(0); } return; }
  tik(dt, true);
}

// ---------- Kendali ----------
const jari = new Map();
const AMBANG = 22;
const kanvas = $('kanvas');
kanvas.addEventListener('pointerdown', (e) => { jari.set(e.pointerId, [e.clientX, e.clientY]); window.focus(); });
addEventListener('pointermove', (e) => {
  const a = jari.get(e.pointerId);
  if (!a || (mode !== 'main' && mode !== 'judul')) return;
  const dx = e.clientX - a[0], dy = e.clientY - a[1], datar = Math.abs(dx) > Math.abs(dy);
  if (Math.max(Math.abs(dx), Math.abs(dy)) < (mode === 'main' ? AMBANG : AMBANG * 1.6)) return;
  jari.delete(e.pointerId);   // satu usapan, satu gerakan
  if (mode === 'judul') { if (datar) gantiTokoh(dx < 0 ? 1 : -1); return; }
  act(run, datar ? (dx < 0 ? 'kiri' : 'kanan') : dy < 0 ? 'lompat' : 'runduk');
});
for (const e of ['pointerup', 'pointercancel']) addEventListener(e, (e) => jari.delete(e.pointerId));
document.addEventListener('touchmove', (e) => { if (mode === 'main' || mode === 'tamat' || e.target === kanvas) e.preventDefault(); }, { passive: false });
for (const e of ['gesturestart', 'dblclick', 'contextmenu']) document.addEventListener(e, (e) => e.preventDefault());

const TOMBOL = { ArrowLeft: 'kiri', KeyA: 'kiri', ArrowRight: 'kanan', KeyD: 'kanan', ArrowUp: 'lompat', KeyW: 'lompat', Space: 'lompat', ArrowDown: 'runduk', KeyS: 'runduk' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const a = TOMBOL[e.code], diTombol = document.activeElement?.tagName === 'BUTTON';
  if (e.code === 'KeyM') return gantiSuara();
  if (mode === 'main') {
    if (a) { e.preventDefault(); if (!e.repeat) act(run, a); }
    else if (e.code === 'Escape' || e.code === 'KeyP') jeda();
  } else if (e.repeat) return;
  else if (mode === 'jeda' && (e.code === 'Escape' || e.code === 'KeyP')) lanjut();
  else if (mode === 'judul' && (a === 'kiri' || a === 'kanan')) gantiTokoh(a === 'kiri' ? -1 : 1);
  else if (mode === 'judul' && STAGES[e.key - 1]) { suara.play('pilih'); pilihStage(e.key - 1); }
  else if ((e.code === 'Enter' || e.code === 'Space') && !diTombol) { e.preventDefault(); ({ judul: utama, kalah: mulai, menang: berikutnya, jeda: lanjut })[mode]?.(); }
});

function gantiSuara() { bisu = !bisu; simpanan.set('bisu', bisu ? '1' : '0'); suara.mute(bisu); labelSuara(); }
function labelSuara() { document.body.classList.toggle('bisu', bisu); $('suara').setAttribute('aria-label', bisu ? 'Nyalakan suara' : 'Matikan suara'); }
const klik = (el, fn) => el.addEventListener('click', () => { el.blur(); fn(); });
for (const [id, fn] of Object.entries({ mulai: utama, lagi: mulai, ulang: mulai, ulangMenang: mulai, berikut: berikutnya, lanjut, jedakan: jeda, suara: gantiSuara, tokohMundur: () => gantiTokoh(-1), tokohMaju: () => gantiTokoh(1) })) klik($(id), fn);
for (const el of document.querySelectorAll('.menu')) klik(el, keMenu);
document.addEventListener('visibilitychange', () => { if (document.hidden) jeda(); });
new ResizeObserver(ukur).observe(document.body);

// ---------- Mulai ----------
async function siapkan(simpan) {
  labelSuara(); buatDaftarStage(); perbarui(); ukur();
  let bagian = 'muat';
  try {
    const { createScene } = await import('./scene.js');
    bagian = 'gambar';
    gambar = await createScene(kanvas);
  } catch (err) {
    console.error(err);
    $('kabar').textContent = bagian === 'muat' ? 'Game belum termuat. Periksa koneksi internet, lalu coba lagi.' : 'Browser ini belum bisa menampilkan gambar 3D. Coba buka di Chrome atau Safari versi terbaru.';
    const b = $('mulai'); b.textContent = 'Muat ulang'; b.disabled = false;
    b.addEventListener('click', () => location.reload());
    return;
  }
  // Lari yang terputus karena halaman diperbarui dilanjutkan dari titik yang sama.
  const i = STAGES.findIndex((s) => s.id === simpan?.stage), terputus = i >= 0 && simpan.d > 0 && simpan.d < STAGES[i].panjang;
  if (terputus) iStage = i;
  gambar.pilihTokoh(TOKOH[iTokoh].id); gambar.pilihStage(STAGES[iStage].id); suara.stage(STAGES[iStage].id);
  if (terputus) { run = createRun(STAGES[i], simpan); view = 1; tampil('jeda'); hud(); } else { run = pajangan(); tampil('judul'); }
  perbarui();
  Object.assign(inset, tuju);
  tik(0); document.body.classList.add('siap');
  last = performance.now(); raf = requestAnimationFrame(bingkai);
}
const hot = window.claude?.hot;
hot?.snapshot?.(() => (mode === 'main' || mode === 'jeda' ? { stage: run.stage.id, d: run.d, koin: run.koin, sandung: run.sandung } : {}));
if (hot?.ready) hot.ready(siapkan); else siapkan(hot?.data ?? {});

// Pegangan untuk tes otomatis (tools/test-browser.mjs).
window.kancil = {
  get run() { return run; }, get mode() { return mode; }, get gambar() { return gambar; }, get suara() { return suara.state; }, get dompet() { return dompet; },
  berhenti() { cancelAnimationFrame(raf); }, tik, pilihStage, pilihTokoh, mulai,
  maju(detik, fn) { for (let i = 0; i < detik * 60 && mode === 'main'; i++) { fn?.(run); simulasi(1 / 60); } },
};
