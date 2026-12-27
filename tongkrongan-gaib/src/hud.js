// Semua tulisan dan tombol di atas adegan. Modul ini tidak tahu aturan main: main.js yang memberi kata-katanya dan menerima jawaban pemain.
import * as THREE from 'three';
import { LEBAR, TINGGI, WARNA, gambarPunggung, gambarSimbol, rupaKartu } from './kartu.js';
import { BISIKAN, KARTU, NAMA, sebut } from './kata.js';
import { jepit, matriks, salinRupa } from './tangan.js';
import { antara, haluskan } from './gerak.js';

const $ = (s) => document.querySelector(s), aman = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const koma = (x, n = 2) => x.toFixed(n).replace('.', ',');

export function buatHud({ adegan, jam, suara, tangan, siapa }) {
  const nama = [null, ...document.querySelectorAll('.nama')], elPesan = $('#pesan'), elBalon = $('#balon'), elUtang = $('#utang'), elWarna = $('#warna'), elAmbil = $('#ambil'), elInfo = $('#info'), elSeru = $('#seru'), elHihi = $('#hihi'), kliwon = $('#kliwon'), jurus = $('#jurus'), papan = $('#papan');
  const pengukur = document.createElement('div'); pengukur.style.cssText = 'position:fixed;visibility:hidden;pointer-events:none;inset:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'; document.body.append(pengukur);
  let W = 390, H = 844, tepi = { a: 0, n: 0, b: 0, k: 0 }, balonKe = 0, isiPesan = '';

  // ---------- Tata letak ----------
  function ukur() { W = innerWidth; H = innerHeight; const r = pengukur.getBoundingClientRect(); tepi = { a: r.top, n: W - r.right, b: H - r.bottom, k: r.left }; return { W, H, tepi }; }
  // Bagian layar yang boleh diisi adegan saat main, dan ukuran kartu di tangan.
  function tataMain() {
    ukur(); const kk = Math.round(jepit(Math.min(W * 0.262, H * 0.142), 72, 128)), S = kk / 102, naik = Math.round(tepi.b * 0.55), tinggi = kk * (TINGGI / LEBAR) + 34 * S, dasar = Math.round(naik + tinggi + 14), gepeng = W > H;
    const akar = document.documentElement.style; akar.setProperty('--kk', kk + 'px'); akar.setProperty('--tt', Math.round(tinggi + 6) + 'px'); $('#tangan').style.bottom = naik + 'px'; $('#tuntun').style.bottom = dasar + 'px';
    tangan.ukur(W, H - naik, kk, gepeng ? Math.max(W * 0.12, tepi.k + 10) : 8 + Math.max(tepi.k, tepi.n)); return { x0: tepi.k, x1: W - tepi.n, y0: gepeng ? tepi.a + 8 : tepi.a + 44, y1: H - dasar - (gepeng ? -8 : 12) };
  }
  // Dipanggil sesudah kamera diatur, karena letaknya mengikuti benda di adegan.
  function pasangLetak() {
    for (const i of [1, 2, 3]) { const [x, y] = adegan.titikNama(i), l = nama[i].offsetWidth / 2 + (nama[i].classList.contains('sasaran') ? 13 : 7); nama[i].style.left = jepit(x, tepi.k + l, W - tepi.n - l) + 'px'; nama[i].style.top = Math.max(tepi.a + 74, y) + 'px'; }
    const kotak = (q) => { const x = q.map((p) => p[0]), y = q.map((p) => p[1]); return [Math.min(...x), Math.min(...y), Math.max(...x), Math.max(...y)]; }, a = kotak(adegan.sudutKartu('ambil')), b = kotak(adegan.sudutKartu('buang')), lebih = Math.max(9, (58 - (a[3] - a[1])) / 2);
    Object.assign(elAmbil.style, { left: a[0] - 9 + 'px', top: a[1] - lebih + 'px', width: a[2] - a[0] + 18 + 'px', height: a[3] - a[1] + lebih * 2 + 'px' }); Object.assign(elUtang.style, { left: b[2] + (W > H ? 24 : 6) + 'px', top: b[1] + (W > H ? 14 : -4) + 'px' }); Object.assign(elWarna.style, { left: (b[0] + b[2]) / 2 + 20 + 'px', top: b[3] + 13 + 'px' });
  }

  // ---------- Papan nama, balon kata, dan petunjuk ----------
  function orang(i, { jumlah, jalan, kliwon: sudah }) { const e = nama[i], n = NAMA[siapa[i]]; e.innerHTML = `${n}<b>${jumlah}</b>`; e.setAttribute('aria-label', `${n}, ${jumlah} kartu${sudah ? ', sudah teriak Kliwon' : ''}`); e.classList.toggle('gawat', jumlah <= 2); e.classList.toggle('jalan', !!jalan); }
  function bicara(i, teks) {
    if (!teks || papan.hidden) return; const n = ++balonKe; elBalon.hidden = false; elBalon.className = 'k' + i; elBalon.textContent = teks; elBalon.style.animation = 'none'; void elBalon.offsetWidth; elBalon.style.animation = '';
    const r = nama[i].getBoundingClientRect(), t = elBalon.offsetHeight, l = elBalon.offsetWidth, gepeng = W > H; let x, y; if (i === 2) { const [a, b] = adegan.keLayar(new THREE.Vector3(0, 2.62, -1.9)); x = jepit(a, l / 2 + 8, W - l / 2 - 8); y = Math.max(tepi.a + (gepeng ? 6 : 58), b - t + 10); } else if (gepeng) { x = i === 1 ? Math.max(tepi.k + 8, r.left - l - 13) : Math.min(W - tepi.n - 8 - l, r.right + 13); y = r.top - 3; elBalon.classList.add('samping'); } else { x = i === 1 ? Math.max(tepi.k + 8, r.left - 4) : Math.min(W - tepi.n - 8, r.right + 4) - l; y = r.top - t - 11; if (y < tepi.a + 48) { y = r.bottom + 11; elBalon.classList.add('turun'); } }
    Object.assign(elBalon.style, { left: x + 'px', top: y + 'px' }); suara.bunyi('bicara', i); jam.tunggu(1300 + teks.length * 42).then(() => { if (n === balonKe) elBalon.hidden = true; });
  }
  // tombol: [{ teks, aksi, pokok }]
  function pesan(judul, isi = '', tombol = []) {
    const kunci = judul + '|' + isi + '|' + tombol.map((b) => b.teks); papan.classList.toggle('ada-tombol', tombol.length > 0); const p = elPesan.querySelector('.pilihan'); if (kunci !== isiPesan) { isiPesan = kunci; elPesan.querySelector('h2').textContent = judul; const q = elPesan.querySelector('p'); q.textContent = isi; q.hidden = !isi; p.hidden = !tombol.length; p.replaceChildren(...tombol.map((b) => { const e = document.createElement('button'); e.type = 'button'; e.className = 'lain' + (b.pokok ? ' pokok' : ''); e.textContent = b.teks; return e; })); }
    [...p.children].forEach((e, i) => { e.onclick = () => { suara.bunyi('tombol'); tombol[i].aksi(); }; });
  }
  const siar = (teks) => { $('#siar').textContent = teks; };
  // keadaan: mati, bisa, buru (sudah telat dan bisa dipergoki), sudah, pergoki
  function aturKliwon(keadaan) { kliwon.dataset.keadaan = keadaan; kliwon.disabled = keadaan === 'mati' || keadaan === 'sudah'; kliwon.textContent = keadaan === 'pergoki' ? 'Pergoki!' : 'Kliwon!'; kliwon.className = 'besar' + (keadaan === 'bisa' || keadaan === 'buru' ? ' bisa' : keadaan === 'pergoki' ? ' bisa pergoki' : keadaan === 'sudah' ? ' sudah' : ''); }
  function aturJurus({ nama: n, gambar, bisa, terpakai }) { jurus.disabled = !bisa; jurus.classList.toggle('siap', bisa); jurus.querySelector('span').innerHTML = terpakai ? `${aman(n)}<br>sudah dipakai` : aman(n); const i = jurus.querySelector('i'); if (i.dataset.g !== gambar) { i.dataset.g = gambar; i.innerHTML = ''; i.style.backgroundImage = ''; if (gambar.startsWith('<')) i.innerHTML = gambar; else i.style.backgroundImage = `url(${gambar})`; } }

  function utang(n) { elUtang.hidden = !n; if (n) { elUtang.textContent = '+' + n; elUtang.style.animation = 'none'; void elUtang.offsetWidth; elUtang.style.animation = ''; } }
  // Label warna hanya perlu kalau kartu paling atas tidak menunjukkan warnanya sendiri.
  function warna(w) { elWarna.hidden = !w; if (!w) return; elWarna.replaceChildren(simbol(w), w); elWarna.style.background = WARNA[w].isi; }
  const simbol = (w) => { const c = gambarSimbol(w); c.className = 'simbol'; c.setAttribute('aria-hidden', 'true'); return c; };

  function info(k, alasan, x, y) {
    elInfo.hidden = !k; if (!k) return; const q = KARTU[k.jenis]; elInfo.innerHTML = k.samar ? `<b>Kartu ${k.warna}</b>Angkanya nggak kelihatan.` : `<b>${aman(k.jenis === 'angka' ? sebut(k) : q.nama)}</b>${aman(alasan || q.guna)}`;
    const l = elInfo.offsetWidth / 2; elInfo.style.left = jepit(x, l + 8, W - l - 8) + 'px'; elInfo.style.top = y - 12 + 'px';
  }

  // Tulisan besar di tengah layar.
  let seruKe = 0;
  async function seru(teks, kecil = '', lama = 850, rendah = false) { const n = ++seruKe, d = document.createElement('div'); elSeru.classList.toggle('rendah', rendah); d.textContent = teks; if (kecil) { const s = document.createElement('small'); s.textContent = kecil; d.append(s); } elSeru.replaceChildren(d); siar(kecil ? `${teks} ${kecil}` : teks); jam.tunggu(lama).then(() => { if (n !== seruKe) return; d.className = 'pergi'; jam.tunggu(220).then(() => { if (n === seruKe) elSeru.replaceChildren(); }); }); await jam.tunggu(Math.min(lama, 700)); }
  // Ketawa Mbak Kunti. Makin dekat, makin kecil tulisannya.
  function hihi(tingkat, di) {
    const [ukuran, kata] = { 5: [58, 'HIHIHIHI'], 4: [44, 'hihihihi'], 3: [33, 'hihihi'], 2: [23, 'hihi'], 1: [17, 'hi…'] }[tingkat], r = di ? nama[di].getBoundingClientRect() : null, papanKunti = nama[1].getBoundingClientRect(), y1 = W > H ? tepi.a + 104 : papanKunti.bottom + 8, daftar = di === 0 ? [[24, tepi.a + (H > 700 ? 84 : 58), -9, 1], [58, y1, 8, 0.72], [96, y1 + (H > 700 ? 54 : 36), -6, 0.5]] : [[0, 0, -8, 0.7], [30, 34, 7, 0.5]];
    daftar.slice(0, tingkat <= 1 ? 1 : 3).forEach(([x, y, a, k], n) => { const e = document.createElement('i'); e.textContent = kata.slice(0, Math.max(2, Math.round(kata.length * (n ? 0.66 : 1)))); const kiri = r ? jepit(r.left + x - 10, 6, W - 110) : x + tepi.k, atas = r ? r.top - 58 + y : y; e.style.cssText = `left:${kiri}px;top:${atas}px;font-size:${ukuran * k * (r ? 0.8 : 1)}px;rotate:${a}deg;animation-delay:${n * 0.16}s`; elHihi.append(e); jam.tunggu(2300).then(() => e.remove()); });
  }
  const kilat = (kuat = 0.5) => jam.gerak(260, (u) => { $('#kilat').style.opacity = kuat * (1 - u); });

  // ---------- Kartu yang terbang antara tangan dan meja ----------
  let punggung = null;
  async function terbangkan(kartu, dari, ke, { lama = 400, balik = false, tunda = 0, tinggi = 40 } = {}) {
    const depan = salinRupa(kartu); depan.className = 'terbang'; depan.style.visibility = 'hidden'; document.body.append(depan); let belakang = null; if (balik) { punggung ||= gambarPunggung(1); belakang = document.createElement('canvas'); belakang.width = punggung.width; belakang.height = punggung.height; belakang.getContext('2d').drawImage(punggung, 0, 0); belakang.className = 'terbang'; belakang.style.visibility = 'hidden'; document.body.append(belakang); }
    await jam.gerak(lama, (u, v) => {
      if (!v) return; const q = dari.map(([x, y], i) => [antara(x, ke[i][0], u), antara(y, ke[i][1], u) - Math.sin(Math.PI * u) * tinggi]); let e = depan;
      if (balik) { const c = Math.cos(Math.PI * u); e = c > 0 ? belakang : depan; for (const [a, b] of [[0, 1], [3, 2]]) { const mx = (q[a][0] + q[b][0]) / 2, my = (q[a][1] + q[b][1]) / 2, k = Math.max(0.03, Math.abs(c)); for (const j of [a, b]) q[j] = [mx + (q[j][0] - mx) * k, my + (q[j][1] - my) * k]; } }
      depan.style.visibility = e === depan ? 'visible' : 'hidden'; if (belakang) belakang.style.visibility = e === belakang ? 'visible' : 'hidden'; e.style.transform = matriks(LEBAR, TINGGI, q);
    }, haluskan, tunda); depan.remove(); belakang?.remove();
  }

  // ---------- Pertanyaan ke pemain. Semuanya selesai dengan null kalau dibatalkan atau rondenya berhenti. ----------
  // buka(selesai) menyiapkan tampilannya dan mengembalikan fungsi untuk membereskannya.
  const tanya = (tanda, buka) => new Promise((ok) => { let beres; const selesai = (x) => { tanda.removeEventListener('abort', batal); beres(); ok(x); }, batal = () => selesai(null); if (tanda.aborted) { ok(null); return; } beres = buka(selesai); tanda.addEventListener('abort', batal); });
  const pilihWarna = (tanda) => tanya(tanda, (selesai) => { const e = $('#pilihWarna'); e.querySelector('.empat').replaceChildren(...Object.keys(WARNA).map((w) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.warna = w; b.style.background = WARNA[w].isi; b.append(simbol(w), w); b.onclick = () => selesai(w); return b; })); e.querySelector('.lain').onclick = () => selesai(null); e.hidden = false; e.querySelector('button').focus({ preventScroll: true }); return () => { e.hidden = true; }; });
  const pilihSasaran = (boleh, judul, tanda) => tanya(tanda, (selesai) => {
    for (const i of [1, 2, 3]) if (boleh.includes(i)) { nama[i].disabled = false; nama[i].classList.add('sasaran'); nama[i].onclick = (e) => { e.stopPropagation(); selesai(i); }; } pasangLetak();
    // Hantunya sendiri juga boleh diketuk, bukan cuma papan namanya.
    const kanvas = $('#adegan'), ketuk = (e) => { const [i, j] = boleh.map((q) => { const [x, y] = adegan.keLayar(adegan.kepalaDunia(q)); return [q, Math.hypot(x - e.clientX, y - e.clientY)]; }).sort((a, b) => a[1] - b[1])[0]; if (j < 150) selesai(i); }; kanvas.addEventListener('click', ketuk);
    pesan(judul, 'Ketuk orangnya.', [{ teks: 'Batal', aksi: () => selesai(null) }]); return () => { kanvas.removeEventListener('click', ketuk); for (const i of [1, 2, 3]) { nama[i].disabled = true; nama[i].classList.remove('sasaran'); nama[i].onclick = null; } pasangLetak(); };
  });
  const senter = (judul, kartu, tanda) => tanya(tanda, (selesai) => { const e = $('#senter'); e.querySelector('h2').textContent = judul; e.querySelector('.intip').replaceChildren(...kartu.map((k) => { const c = salinRupa(k); c.setAttribute('role', 'img'); c.setAttribute('aria-label', sebut(k)); return c; })); e.querySelector('.lain').onclick = () => selesai(true); e.hidden = false; e.querySelector('button').focus({ preventScroll: true }); return () => { e.hidden = true; }; });

  // ---------- Jangan nengok: tahan layar begitu lampunya padam ----------
  const merem = $('#merem'), tulisMerem = (h, p) => { merem.querySelector('.kata').innerHTML = `<h2 class="besar">${aman(h)}</h2><p>${aman(p)}</p>`; siar(`${h} ${p}`); };
  async function jangan(tanda, { acak = Math.random, padam = () => {}, nyala = () => {} } = {}) {
    let fase = 'siap', ditekan = false, jawab = null, ngintip = false; const awal = ['Jangan nengok!', 'Begitu lampunya padam, tahan layar buat tutup mata.']; merem.className = ''; merem.hidden = false; document.body.classList.add('merem'); tulisMerem(...awal);
    const turun = (e) => { if (e.type === 'keydown' && ![' ', 'Enter'].includes(e.key)) return; e.preventDefault(); if (ditekan || e.repeat) return; ditekan = true; if (fase === 'siap') tulisMerem('Belum padam', 'Lepas dulu, tunggu lampunya padam.'); else if (fase === 'padam') jawab?.(true); };
    const naik = (e) => { if (e.type === 'keyup' && ![' ', 'Enter'].includes(e.key)) return; if (!ditekan) return; ditekan = false; if (fase === 'siap') tulisMerem(...awal); else if (fase === 'tutup') { ngintip = true; jawab?.(false); } }, tolak = (e) => e.preventDefault();
    merem.addEventListener('pointerdown', turun); addEventListener('pointerup', naik); addEventListener('keydown', turun, true); addEventListener('keyup', naik, true); for (const n of ['contextmenu', 'touchstart']) merem.addEventListener(n, tolak, { passive: false });
    try {
      await jam.tunggu(1500 + acak() * 1700); if (tanda.aborted) return null;
      fase = 'padam'; padam(); merem.classList.add('padam'); suara.bunyi('padam'); tulisMerem('Tahan layar!', ditekan ? 'Lepas dulu, lalu tahan lagi.' : 'Tutup matamu sekarang.'); const mulai = jam.t, TELAT = 2600;
      const sempat = await Promise.race([new Promise((ok) => { jawab = ok; }), jam.tunggu(TELAT).then(() => false)]), waktu = sempat ? Math.max(90, jam.t - mulai) : TELAT; if (tanda.aborted) return null;
      if (sempat) {
        fase = 'tutup'; merem.classList.add('tutup'); tulisMerem('Tahan…', 'Jangan dilepas sampai terang.'); const lama = 2300 + acak() * 1700, daftar = [...BISIKAN].sort(() => acak() - 0.5); let jalan = true;
        (async () => { for (let i = 0; jalan && !tanda.aborted; i++) { suara.bunyi('detak'); if (i % 2 === 0) { const b = document.createElement('span'); b.className = 'bisik'; b.textContent = daftar[(i / 2) % daftar.length]; b.style.top = [22, 64, 74][(i / 2) % 3] + '%'; b.style.left = [10, 30, 16][(i / 2) % 3] + '%'; merem.append(b); suara.bunyi('bisik'); jam.tunggu(1500).then(() => b.remove()); } await jam.tunggu(640); } })();
        await Promise.race([new Promise((ok) => { jawab = ok; }), jam.tunggu(lama)]); jalan = false; if (tanda.aborted) return null;
      }
      fase = 'habis'; for (const b of merem.querySelectorAll('.bisik')) b.remove(); nyala();
      if (ngintip) { merem.className = 'padam'; tulisMerem('Hayo, ngintip!', 'Lampunya belum nyala.'); suara.bunyi('ngintip'); await jam.tunggu(1000); } else if (sempat) { merem.classList.add('terang'); tulisMerem('Sudah terang', 'Boleh buka mata.'); suara.bunyi('nyala'); await jam.tunggu(520); } else { tulisMerem('Telat!', 'Matamu keburu lihat.'); suara.bunyi('nyala'); await jam.tunggu(700); }
      merem.classList.remove('tutup', 'padam', 'terang'); return { waktu, ngintip };
    } finally { merem.removeEventListener('pointerdown', turun); removeEventListener('pointerup', naik); removeEventListener('keydown', turun, true); removeEventListener('keyup', naik, true); for (const n of ['contextmenu', 'touchstart']) merem.removeEventListener(n, tolak); if (tanda.aborted) merem.hidden = true; }
  }
  // Catatan waktu semua pemain. baris: [{ nama, waktu, ngintip, kena }]
  async function catatanMerem(judul, isi, baris, lama = 2600) { merem.className = 'padam'; siar(`${judul}. ${isi}`); merem.querySelector('.kata').innerHTML = `<h2 class="besar">${aman(judul)}</h2><p>${aman(isi)}</p><table>${baris.map((b) => `<tr class="${b.kena ? 'kena' : ''}"><td>${aman(b.nama)}</td><td>${b.ngintip ? 'ngintip' : b.waktu >= 2600 ? 'nggak merem' : koma(b.waktu / 1000) + ' detik'}</td></tr>`).join('')}</table>`; merem.hidden = false; document.body.classList.add('merem'); await jam.tunggu(lama); merem.hidden = true; document.body.classList.remove('merem'); }

  function bersihkan() { document.body.classList.remove('merem'); balonKe++; seruKe++; isiPesan = ''; for (const e of [elBalon, elUtang, elWarna, elInfo, $('#pilihWarna'), $('#senter'), merem]) e.hidden = true; elSeru.replaceChildren(); elHihi.replaceChildren(); $('#kilat').style.opacity = 0; for (const e of document.querySelectorAll('.terbang')) e.remove(); for (const i of [1, 2, 3]) { nama[i].disabled = true; nama[i].classList.remove('sasaran', 'jalan', 'gawat'); } pesan(''); }
  return { ukur, tataMain, pasangLetak, orang, bicara, pesan, siar, aturKliwon, aturJurus, utang, warna, simbol, info, seru, hihi, kilat, terbangkan, pilihWarna, pilihSasaran, senter, jangan, catatanMerem, bersihkan, ambil(bisa, ajak) { elAmbil.disabled = !bisa; elAmbil.classList.toggle('ajak', !!ajak); }, diam() { balonKe++; elBalon.hidden = true; }, get W() { return W; }, get H() { return H; } };
}
