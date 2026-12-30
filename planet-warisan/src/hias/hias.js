// Mode menghias: laci barang di bawah, dan planetnya dipegang langsung dengan jari. Aturannya di aturan.js, bentuknya di isi.js, dan gambarnya di gambar.js.
// Menggeser barang yang dipegang memindahkannya, menggeser tanah memutar planet, dan dua jari menggeser sekaligus memperbesar. Barang deret seperti pagar dipasang dengan menggores tanah.
import * as U from '../ruang.js'; import * as H from './aturan.js'; import * as Kata from './kata.js'; import { resep } from '../alat/kata.js'; import { BARANG, rupiah } from '../angka.js'; import { IKON } from './isi.js';
const $ = (id) => document.getElementById(id), { min, max, hypot, PI, abs } = Math, ZOOM = [0.72, 1.7], LAJU = 3.2, TEPI = 54, ARAH = { KeyW: [0, 1], ArrowUp: [0, 1], KeyS: [0, -1], ArrowDown: [0, -1], KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0] };

/** s(): keadaan planet. bunyi, rasa, ingat (sudah berapa kali petunjuknya dilihat), simpan, dan selesai(jauh) dari main.js. */
export function buatHias({ A, ikon, ikonBahan, s, bunyi, rasa, tahu, simpan, selesai, tenang }) {
  let buka = false, K = null, kel = 'tanaman', pegangan = null, gores = null, mode = null, luncur = null, tKata = 0, sebab = null, terbang = false, langsung = ''; const jari = new Map(), tombol = new Set();
  const el = $('hias'), kata = (teks, detik = 0) => { if ($('hiasKata').textContent !== teks) $('hiasKata').textContent = teks; $('hiasKata').classList.toggle('pudar', !teks); tKata = detik; };
  const diLayar = (n, y = 0) => A.kePiksel(n, y), uang = () => { $('hiasUang').textContent = rupiah(s().uang); };
  /** Bagian layar yang tidak tertutup laci: { kiri, atas, kanan, bawah }. Kamera memusatkan planetnya di sini. */
  const miring = () => innerWidth > innerHeight && innerHeight <= 520, lapang = () => { const l = $('laci').getBoundingClientRect(); return miring() ? { kiri: 0, atas: 0, kanan: innerWidth - (pegangan || gores ? 0 : l.width), bawah: innerHeight - (pegangan || gores ? 70 : 0) } : { kiri: 0, atas: 0, kanan: innerWidth, bawah: innerHeight - (pegangan || gores ? 96 : l.height) }; };
  const pusatkan = (dt) => { const l = lapang(), x = (innerWidth - l.kanan) / 2, y = (innerHeight - l.bawah) / 2 - (miring() ? 0 : 22), k = dt ? min(1, dt * 7) : 1; K.geser[0] += (x - K.geser[0]) * k; K.geser[1] += (y - K.geser[1]) * k; };

  /* Laci */
  // Yang dipakai duluan isi tas, lalu kayu dan batu, baru uang.
  const bayarnya = (j) => { const cara = H.pakai(s(), j); return cara === 'bahan' || !BARANG[j].harga ? resep(BARANG[j].bahan) : rupiah(BARANG[j].harga); }, harga = (j) => { const n = H.punya(s(), j); return n ? Kata.punya(n) : bayarnya(j); };
  function laci() {
    $('laciTab').replaceChildren(...H.KELOMPOK.map((k) => { const b = document.createElement('button'); b.textContent = Kata.KELOMPOK[k]; b.dataset.kel = k; b.setAttribute('aria-pressed', k === kel); b.addEventListener('click', () => { if (kel === k) return; kel = k; bunyi('ketuk'); laci(); $('laciIsi').scrollTo(0, 0); $('laciTab').querySelector('[aria-pressed=true]').focus({ preventScroll: true }); }); return b; }));
    $('laciIsi').replaceChildren(...diLaci().map((j) => { const b = document.createElement('button'), g = new Image(), n = document.createElement('span'), h = document.createElement('b'); g.src = ikon(j); g.alt = ''; g.draggable = false; n.textContent = Kata.NAMA[j]; b.append(g, n, h); b.dataset.j = j; b.className = 'barang'; b.addEventListener('click', () => { if (b.lewat) { b.lewat = false; return; } ambil(j); }); return b; })); perbarui();
  }
  // Kenang-kenangan tetangga tidak dijual, jadi baru ada di laci kalau sedang ada di tas.
  const diLaci = () => H.isiKelompok(kel).filter((j) => H.punya(s(), j) > 0 || H.dijual(s(), j));
  function perbarui() { if (diLaci().join() !== [...$('laciIsi').children].map((b) => b.dataset.j).join()) { laci(); return; } uang(); for (const b of $('laciIsi').children) { const j = b.dataset.j, n = H.punya(s(), j); const bahan = !n && H.pakai(s(), j) === 'bahan'; b.lastChild.replaceChildren(...(bahan ? Object.entries(BARANG[j].bahan).flatMap(([m, k]) => [Object.assign(new Image(), { src: ikonBahan(m), alt: m }), String(k)]) : [harga(j)])); b.classList.toggle('ada', n > 0); b.classList.toggle('bahan', bahan); b.classList.toggle('kurang', !H.bisaBayar(s(), j)); } }
  // Barang bisa ditarik langsung dari laci ke planet. Geseran yang searah lacinya tetap menggulung laci.
  let tarik = null; $('laciIsi').addEventListener('pointerdown', (e) => { const b = e.target.closest('.barang'); tarik = b && { id: e.pointerId, x: e.clientX, y: e.clientY, b }; });
  $('laciIsi').addEventListener('pointermove', (e) => { if (!tarik || tarik.id !== e.pointerId) return; const dx = e.clientX - tarik.x, dy = e.clientY - tarik.y, keluar = miring() ? -dx : -dy, sejajar = miring() ? abs(dy) : abs(dx); if (keluar < 14 || keluar < sejajar) return; const j = tarik.b.dataset.j; tarik.b.lewat = true; setTimeout(((b) => () => { b.lewat = false; })(tarik.b), 400); tarik = null; if (!ambil(j, A.keTanah(e.clientX, e.clientY - 40).n) || !pegangan) return; try { el.setPointerCapture(e.pointerId); } catch { /* jarinya sudah diangkat */ } jari.set(e.pointerId, titik(e)); mode = { apa: 'geser', id: e.pointerId, dx: 0, dy: -46 }; });
  for (const n of ['pointerup', 'pointercancel']) $('laciIsi').addEventListener(n, () => { tarik = null; });

  /** Mengambil barang dari laci. Barang deret tidak dipegang, tapi digoreskan. */
  function ambil(j, di = null) {
    const p = s(); if (H.penuh(p)) { bunyi('salah'); kata(Kata.penuh, 4); return false; } if (!H.bisaBayar(p, j)) { bunyi('salah'); kata(!BARANG[j].harga ? Kata.kurangBahan(resep(BARANG[j].bahan)) : Kata.kurang(rupiah(BARANG[j].harga - p.uang), BARANG[j].bahan && resep(BARANG[j].bahan)), 5); return false; } bunyi('angkat'); rasa('angkat'); luncur = null;
    if (BARANG[j].jeda) { gores = { j, coretan: [], titik: null }; aksi(); kata(Kata.gores(Kata.NAMA[j])); return true; }
    const a0 = (n) => H.hadapkan(n, U.kali(K.kam, -1)), n = di || H.cariTempat(p, j, K.n, a0(K.n)); pegangan = { j, n, a: a0(n), t: null }; sebab = null; aksi(); nilai(); if (!sebab) kata(Kata.pegang(Kata.NAMA[j])); if (!di) terbang = true; return true;
  }
  /** Mengangkat barang yang sudah terpasang. */
  function angkat(t) { bunyi('angkat'); rasa('angkat'); gores = null; luncur = null; pegangan = { j: t.j, n: t.n, a: t.a, t }; K.angkat = t; sebab = null; aksi(); nilai(); if (!sebab) kata(Kata.pegang(Kata.NAMA[t.j])); }
  function nilai() { const q = pegangan, dulu = sebab; sebab = H.halangan(s(), q.j, q.n, q.a, q.t); A.hiasan.pegang({ ...q, sah: !sebab, besar: q.t ? 0.4 + 0.6 * H.besarnya(s(), q.t) : BARANG[q.j].tumbuh ? 0.62 : 1 }); $('hiasOk').disabled = !!sebab; if (sebab !== dulu) kata(sebab ? Kata.TOLAK[sebab] : Kata.pegang(Kata.NAMA[q.j])); }
  /** Tombol di bawah berganti menurut yang sedang dikerjakan. */
  function aksi() {
    const kerja = pegangan || gores; el.classList.toggle('kerja', !!kerja); $('laci').inert = !!kerja; $('hiasAksi').inert = !kerja; if (!kerja) { perbarui(); return; } const j = kerja.j; $('hiasKiri').textContent = gores ? Kata.TOMBOL.kembali : pegangan.t ? Kata.TOMBOL.simpan : Kata.TOMBOL.batal; $('hiasPutar').hidden = !!gores; $('hiasOk').hidden = false; $('hiasOk').classList.toggle('urung', !!gores);
    $('hiasOk').replaceChildren(gores ? Kata.TOMBOL.urung : Kata.TOMBOL.pasang, ...(gores || pegangan.t ? [] : [Object.assign(document.createElement('small'), { textContent: H.punya(s(), j) ? Kata.gudang : bayarnya(j) })])); if (gores) $('hiasOk').disabled = !gores.coretan.length;
  }
  function taruhkan() { pegangan = null; terbang = false; K.angkat = null; A.hiasan.pegang(null); aksi(); kata(''); }
  function pasang() {
    if (!pegangan) return false; const { j, n, a, t } = pegangan, p = s(); if (sebab) { bunyi('salah'); return false; } let jadi = t; if (t) H.pindah(p, t, n, a); else { const x = H.pasang(p, j, n, a); if (!x) { bunyi('salah'); return false; } jadi = x.t; } taruhkan(); A.kejadian({ jenis: 'pasang', t: jadi }, p); bunyi(BARANG[j].tumbuh ? 'tanamBarang' : 'pasang'); rasa('pasang'); if (!t) tahu.hias = (tahu.hias || 0) + 1; simpan(); if (jadi.bangun !== undefined && !t) { if (langsung === j) setTimeout(() => { if (buka && !pegangan) tutup(); }, 650); else kata(Kata.bangun, 7); return true; }
    kata(BARANG[j].tumbuh && !tahu.tanaman ? Kata.TANAMAN : tahu.hias === 1 ? Kata.lama : '', 5); if (BARANG[j].tumbuh) tahu.tanaman = 1; return true;
  }
  $('hiasOk').addEventListener('click', () => { if (gores) urungkan(); else pasang(); });
  $('hiasPutar').addEventListener('click', () => putarBarang());
  const putarBarang = () => { if (!pegangan) return; pegangan.a = (pegangan.a + PI / 4) % (2 * PI); bunyi('putar'); rasa('putar'); nilai(); };
  $('hiasKiri').addEventListener('click', () => kiri());
  function kiri() { if (gores) { bunyi('ketuk'); gores = null; aksi(); kata(''); simpan(); return; } if (!pegangan) return; const { t, j } = pegangan; if (t && H.berisi(s(), t)) { bunyi('salah'); kata(Kata.berisi, 5); return; } taruhkan(); if (t) { H.masukGudang(s(), t); bunyi('simpan'); rasa('angkat'); perbarui(); kata(Kata.tersimpan(Kata.NAMA[j]), 4); simpan(); } else bunyi('ketuk'); }
  function urungkan() { const c = gores.coretan.pop(); if (!c) return; for (const x of c.reverse()) H.urung(s(), x); bunyi('simpan'); aksi(); uang(); simpan(); }
  /** Menyambung goresan sampai ke bawah jari. */
  function sambungkan(ke, paling = 3) { const r = H.sambung(s(), gores.j, mode.titik, ke, paling); mode.titik = r.titik; for (const x of r.jadi) { if (!mode.coret) gores.coretan.push(mode.coret = []); mode.coret.push(x); A.kejadian({ jenis: 'pasang', t: x.t, kecil: true }, s()); bunyi('potong', mode.coret.length - 1); rasa('potong'); } if (r.jadi.length) { uang(); aksi(); } if (r.berhenti && !mode.habis) { mode.habis = true; bunyi('salah'); kata(r.berhenti === 'uang' ? Kata.habis : Kata.penuh, 4); } }
  /** Satu ketukan di tanah memasang satu potong. */
  function satuPotong(n) { const j = gores.j, a = H.hadapkan(n, U.kali(K.kam, -1)), h = H.halangan(s(), j, n, a), x = h ? null : H.pasang(s(), j, n, a); if (!x) { bunyi('salah'); kata(h ? Kata.TOLAK[h] : H.penuh(s()) ? Kata.penuh : Kata.habis, 3); return; } gores.coretan.push([x]); A.kejadian({ jenis: 'pasang', t: x.t, kecil: true }, s()); bunyi('potong', 0); rasa('potong'); uang(); aksi(); }

  /* Jari */
  const titik = (e) => ({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: performance.now(), jauh: 0 }), tengah = () => { const [a, b] = [...jari.values()]; return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: max(30, hypot(a.x - b.x, a.y - b.y)) }; };
  /** Barang terpasang yang paling dekat dengan jari, dihitung di layar dari kaki sampai pucuknya. */
  function dekatJari(x, y) { let b = null, nilai = 1; for (const t of s().hias.taruh) { if (U.titik(t.n, K.n) < 0.4) continue; const p = diLayar(t.n, 0.05), q = diLayar(t.n, IKON[t.j][0] * 1.7 * (0.4 + 0.6 * H.besarnya(s(), t))); if (!p.tampak) continue; const vx = q.x - p.x, vy = q.y - p.y, l = vx * vx + vy * vy || 1, k = max(0, min(1, ((x - p.x) * vx + (y - p.y) * vy) / l)), d = hypot(x - p.x - vx * k, y - p.y - vy * k), r = max(24, (H.lebar(t.j) / 6.2) * min(innerWidth, 620)); if (d / r < nilai) { nilai = d / r; b = t; } } return b; }
  const diPegangan = (x, y) => { const p = diLayar(pegangan.n, 0), q = diLayar(pegangan.n, IKON[pegangan.j][0]), d = min(hypot(x - p.x, y - p.y), hypot(x - q.x, y - q.y)); return d < max(58, (H.lebar(pegangan.j) / 6.2) * min(innerWidth, 620) + 14); };
  el.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button,#laci')) return; e.preventDefault(); document.activeElement?.blur?.(); try { el.setPointerCapture(e.pointerId); } catch { /* jarinya sudah diangkat */ } jari.set(e.pointerId, titik(e)); luncur = null; terbang = false; const { clientX: x, clientY: y } = e;
    if (jari.size === 2) { const m = tengah(); mode = { apa: 'cubit', n0: A.keTanah(m.x, m.y).n, d0: m.d, z0: K.zoom }; for (const q of jari.values()) q.jauh = 99; return; } if (jari.size > 2) return;
    if (pegangan && diPegangan(x, y)) { const p = diLayar(pegangan.n, 0); mode = { apa: 'geser', id: e.pointerId, dx: p.x - x, dy: p.y - y }; } else if (gores) { const g = A.keTanah(x, y); mode = { apa: 'gores', id: e.pointerId, titik: g.n }; } else mode = { apa: 'putar', id: e.pointerId, n0: A.keTanah(x, y).n };
  });
  // Tanpa ini, browser menganggap geseran cepat sebagai gulungan, lalu menelan ketukan pertama sesudahnya.
  for (const n of ['touchstart', 'touchmove']) el.addEventListener(n, (e) => { if (e.cancelable && !e.target.closest(n === 'touchstart' ? 'button,#laci' : 'button:not(.barang)') && (n === 'touchstart' || jari.size)) e.preventDefault(); }, { passive: false });
  el.addEventListener('pointermove', (e) => { const q = jari.get(e.pointerId); if (!q) return; q.x = e.clientX; q.y = e.clientY; q.jauh = max(q.jauh, hypot(q.x - q.x0, q.y - q.y0)); });
  for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, (e) => {
    const q = jari.get(e.pointerId); if (!q) return; jari.delete(e.pointerId); const m = mode; if (m?.apa === 'cubit') { const sisa = [...jari.keys()][0]; mode = sisa === undefined ? null : { apa: 'putar', id: sisa, n0: A.keTanah(jari.get(sisa).x, jari.get(sisa).y).n }; return; } if (m?.id !== e.pointerId) return; if (m.apa === 'gores' && q.jauh > 10 && n === 'pointerup') { const g = A.keTanah(q.x, q.y); if (g.kena) sambungkan(g.n, 12); } mode = null; if (n === 'pointercancel') return;
    if (q.jauh < 10 && performance.now() - q.t0 < 450) ketuk(q.x, q.y, m); else if (m.apa === 'putar' && m.v && !tenang) luncur = m.v; else if (m.apa === 'gores') { if (m.coret) { tahu.gores = (tahu.gores || 0) + 1; if (tKata <= 0) { if (tahu.gores === 1) kata(Kata.duaJari, 6); else kata(''); } } simpan(); } else if (m.apa === 'geser') bunyi('letak');
  });
  function ketuk(x, y, m) { if (m.apa === 'geser') return; const t = dekatJari(x, y), g = A.keTanah(x, y); if (pegangan) { if (g.kena) { pegangan.n = g.n; bunyi('letak'); nilai(); } } else if (t && !(gores && t.j === gores.j && BARANG[t.j].datar)) angkat(t); else if (gores && g.kena) satuPotong(g.n); }
  el.addEventListener('wheel', (e) => { e.preventDefault(); if (!e.target.closest('#laci')) K.zoom = max(ZOOM[0], min(ZOOM[1], K.zoom * Math.exp(e.deltaY * 0.0011))); else $('laciIsi').scrollBy(e.deltaY, 0); }, { passive: false });
  addEventListener('keydown', (e) => { if (!buka || e.ctrlKey || e.metaKey || e.altKey) return; const tekan = document.activeElement?.tagName === 'BUTTON'; if (ARAH[e.code] && !(tekan && e.code.startsWith('Arrow') && !pegangan)) { e.preventDefault(); tombol.add(e.code); } if (e.repeat) return; if (e.code === 'KeyR') putarBarang(); if (e.code === 'Enter' && !tekan && pegangan) pasang(); if ((e.code === 'Delete' || e.code === 'Backspace') && pegangan) kiri(); });
  addEventListener('keyup', (e) => tombol.delete(e.code)); addEventListener('blur', () => tombol.clear());

  /* Memutar planet: titik tanah yang dipegang selalu ada di bawah jarinya. */
  function pindahkan(fn) { K.n = U.satukan(fn(K.n)); K.kam = U.satukan(U.rebahkan(fn(K.kam), K.n)); }
  function putarKe(kini, tuju) { const d = U.jarak(kini, tuju) / U.R; if (d < 1e-5) return; const ke = d > 0.12 ? U.geser(kini, U.kali(U.menuju(kini, tuju), 0.12 * U.R), 1) : tuju; pindahkan((v) => U.bawa(v, kini, ke)); }
  /** Berjalan di permukaan dengan kecepatan v selama dt. */
  const jalan = (v, dt) => { const n = U.geser(K.n, v, dt); pindahkan((x) => U.bawa(x, K.n, n)); };
  // Arah atas layarnya pelan-pelan kembali ke arah baku, supaya rumah-rumahnya tetap tegak. Hanya sambil planetnya digeser, karena layar yang berputar sendiri bikin pusing.
  const tegakkan = (dt) => { const baku = U.kali(U.rangka(K.n).bawah, -1), yakin = U.jepit((K.n[1] + 0.9) * 2.5, 0, 1); K.kam = U.putar(K.kam, K.n, U.jepit(U.sudut(K.kam, baku, K.n) * 1.6 * dt, -0.2 * dt, 0.2 * dt) * yakin); };
  /** Seberapa dekat satu titik layar dengan tepi yang lapang, sebagai arah [kanan, atas]. */
  const diTepi = (x, y) => { const l = lapang(), t = (d) => max(0, min(1, (TEPI - d) / TEPI)), atas = l.atas + (miring() ? 0 : 84); return [t(l.kanan - x) - t(x - l.kiri), t(y - atas) - t(l.bawah - y)]; };
  const keArah = (x, y, laju) => U.tambah(U.kali(U.silang(K.kam, K.n), x * laju), K.kam, y * laju);
  function maju(dt) {
    if (!buka) return; pusatkan(dt); if (tKata > 0 && (tKata -= dt) <= 0) kata(pegangan ? (sebab ? Kata.TOLAK[sebab] : Kata.pegang(Kata.NAMA[pegangan.j])) : gores && !gores.coretan.length ? Kata.gores(Kata.NAMA[gores.j]) : ''); let geser = false; const q = mode && jari.get(mode.id);
    if (mode?.apa === 'cubit' && jari.size >= 2) { const m = tengah(); K.zoom = max(ZOOM[0], min(ZOOM[1], (mode.z0 * mode.d0) / m.d)); putarKe(A.keTanah(m.x, m.y).n, mode.n0); geser = true; }
    if (mode?.apa === 'putar' && q && q.jauh > 6) { const lama = K.n; putarKe(A.keTanah(q.x, q.y).n, mode.n0); const v = U.kali(U.menuju(lama, K.n), U.jarak(lama, K.n) / dt); mode.v = mode.v ? U.tambah(U.kali(mode.v, 0.6), v, 0.4) : v; geser = true; }
    if (mode?.apa === 'geser' && q && pegangan) { const x = q.x + mode.dx, y = q.y + mode.dy, [tx, ty] = diTepi(q.x, y); if (tx || ty) { jalan(keArah(tx, ty, LAJU), dt); geser = true; } if (q.jauh > 3 || mode.dy === -46) { pegangan.n = A.keTanah(x, y).n; nilai(); } }
    if (mode?.apa === 'gores' && q && q.jauh > 10) { const [tx, ty] = diTepi(q.x, q.y); if (tx || ty) { jalan(keArah(tx, ty, LAJU * 0.8), dt); geser = true; } const g = A.keTanah(q.x, q.y); if (g.kena) sambungkan(g.n); }
    if (luncur) { const l = U.panjang(luncur); if (l < 0.15) luncur = null; else { const n = K.n; jalan(U.kali(luncur, min(1, 9 / l)), dt); luncur = U.kali(U.rebahkan(U.bawa(luncur, n, K.n), K.n), Math.exp(-5.5 * dt)); geser = true; } }
    // Barang yang baru diambil bisa jatuh di pinggir layar, karena dicarikan tempat yang kosong. Kameranya menyusul sampai barangnya di tengah.
    if (terbang) { const d = pegangan ? U.jarak(K.n, pegangan.n) : 0; if (d < 0.9) terbang = false; else { jalan(U.kali(U.menuju(K.n, pegangan.n), min(LAJU * 1.5, d * 4)), dt); geser = true; } }
    if (tombol.size) { terbang = false; let x = 0, y = 0; for (const t of tombol) { x += ARAH[t][0]; y += ARAH[t][1]; } if (pegangan && (x || y)) { pegangan.n = U.geser(pegangan.n, keArah(x, y, 2.2), dt); const p = diLayar(pegangan.n), [tx, ty] = diTepi(p.x, p.y); if (tx || ty) jalan(keArah(tx, ty, LAJU), dt); nilai(); } else if (x || y) jalan(keArah(x, y, LAJU), dt); geser = true; } if (geser) tegakkan(dt);
  }

  return { maju, get buka() { return buka; }, get kamera() { return K; }, get pegangan() { return pegangan; }, get gores() { return gores; }, get sebab() { return sebab; }, get mode() { return mode; }, ambil, pasang, angkat, dekatJari,
    /** pilih: barang di tas yang langsung dipegang. */
    mulai(pilih = '') { const p = s(); langsung = pilih; if (pilih) kel = BARANG[pilih].kel; buka = true; jari.clear(); tombol.clear(); mode = luncur = pegangan = gores = null; K = { n: p.orang.n, kam: p.kam, zoom: 1, geser: [0, 0], angkat: null }; $('hias').hidden = false; laci(); aksi(); pusatkan(0); K.geser[1] *= 0.4; A.menghias(K); kata((tahu.hias || 0) < 3 ? Kata.awal : '', 9); $('hiasSelesai').focus({ preventScroll: true }); if (pilih) ambil(pilih); },
    /** Tombol kembali: membatalkan yang sedang dipegang dulu, baru menutup modenya. */
    mundur() { if (pegangan) { taruhkan(); bunyi('ketuk'); } else if (gores) kiri(); else tutup(); }, tutup };
  function tutup() { if (!buka) return; if (pegangan) { if (!sebab && pegangan.t) pasang(); else taruhkan(); } gores = null; aksi(); buka = false; jari.clear(); tombol.clear(); mode = luncur = null; const jauh = U.jarak(K.n, s().orang.n) > 5; $('hias').hidden = true; simpan(); selesai(jauh); }
}
