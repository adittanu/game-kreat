// Bingkai semua kegiatan dari dekat: membuka dan menutup layarnya, membaca jari, menjalankan aturan 60 langkah sedetik, petunjuk, jeda, dan hasil.
// Kegiatan baru cukup membuat satu berkas dengan susunan seperti masak/masak.js. Bingkai ini tidak perlu diubah. TOMBOL.lagi di kata.js menambah tombol untuk langsung mengulang, dan ikonUkur (atau ikon di isi pengukur) mengganti gambar kecil di sampingnya. Isi SERU di kata.js boleh berupa fungsi (kejadian, keadaan).
// Pilihan lain, dipakai cerita pembuka: tirai[langkah] menutup layar sebentar sebelum pindah tempat, tampil() mengisi tulisan sendiri, tepi() mengatur ruang untuk tulisan, redup() memelankan musiknya, bantu() menggantikan jari selama Spasi ditahan, dan langsung menutup kegiatannya tanpa layar hasil. Dipakai warung: titik(k) mengembalikan [ke berapa, dari berapa] kalau banyaknya langkah tidak tetap, petunjuk(saran, k) mengganti kalimat perintahnya, dan berhenti(k) mengembalikan hasil sebagian waktu ditutup di tengah jalan. tanda(k, G) menempelkan nama kecil di bendanya.
import { buatPanggung } from './panggung.js'; import { buatRasa } from '../rasa.js';
const $ = (id) => document.getElementById(id), { min, max, sin, cos, PI } = Math, tunggu = (ms) => new Promise((ok) => setTimeout(ok, ms)), titik = (p) => [p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]];

const IKON_API = $('ukurIkon').innerHTML;

/** renderer: dipakai bersama planetnya. lembar: { buka, tutup, buat, tombol } dari main.js. boleh(): guncangan diizinkan. tahu: petunjuk yang sudah pernah dilihat. */
export function buatBingkai({ renderer, suara, lembar, boleh, tenang, tahu, simpan }) {
  let A = null, jeda = false, laju = 1; const wadah = $('dekat'), iris = $('iris'), hantu = $('hantu');
  const tutupIris = async (ya) => { iris.classList.toggle('tutup', ya); await tunggu(tenang ? 20 : 430); };

  /** Membuka satu kegiatan. Mengembalikan hasilnya, atau null kalau pemain berhenti di tengah jalan. siap() dipanggil begitu layarnya gelap. */
  function buka(modul, { benih = 1, terang = 1, bekal, siap, alat } = {}) {
    return new Promise((selesai) => { (async () => {
      await tutupIris(true); siap?.(); const P = buatPanggung(renderer, { terang, tenang, latar: modul.latar }), G = modul.buat(P, alat), k = modul.aturan.mulai(benih, { terang, ...bekal }); P.bolehGuncang = boleh();
      A = { modul, P, G, k, selesai, layar: 'main', sisa: 0, tahan: 0, diam: 0, hantuT: 0, saran: '', lamaSaran: 0, ingat: {}, D: {}, menutup: false, rasa: buatRasa({ guncang: P.guncang, tahan: (ms) => { A.tahan = max(A.tahan, ms / 1000); }, boleh, tenang, daftar: modul.rasa }) };
      suara.tambahEfek(modul.suara); suara.iringan(!modul.tirai); wadah.hidden = false; jeda = false; wadah.className = modul.kelas || ''; $('titik').replaceChildren(...Array.from({ length: modul.titik ? modul.titik(k)[1] : modul.aturan.URUT.length }, () => document.createElement('i'))); $('cukup').classList.add('tidakAda'); $('seru').textContent = ''; $('tanda').replaceChildren();
      ukur(); P.bidik(G.BIDIK[k.langkah], 0); hud(0); G.gambar(0.016, k, A.layar); P.gambar(0.016); P.render(); await tutupIris(false); (modul.bantu ? wadah : $('berhenti')).focus({ preventScroll: true });
    })(); });
  }
  async function tutup(hasil) { if (!A || A.menutup) return; A.menutup = true; const { selesai, P } = A; suara.terusBerhenti(); await tutupIris(true); wadah.hidden = true; A.G.bersih?.(); P.bersih(); A = null; suara.iringan(false); suara.lepasEfek(); selesai(hasil); await tunggu(60); tutupIris(false); }

  const TEPI = () => { const datar = innerWidth > innerHeight; if (A.modul.tepi) return A.modul.tepi(A.k, datar); return datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: 26 }; };
  function ukur() { if (!A) return; if (A.layar === 'main') A.P.ukur(TEPI()); else { const k = $('kotak').getBoundingClientRect(), datar = innerWidth > innerHeight; A.P.ukur(datar ? { kanan: innerWidth - k.left, atas: 10, bawah: 10 } : { bawah: innerHeight - k.top, atas: 24 }); } }

  /* Satu langkah aturan, dan yang ditimbulkannya */
  function langkah() {
    const { modul, k, G, P } = A; modul.aturan.maju(k, A.otomatis ? A.otomatis(k) : G.masukan(k)); modul.bunyi?.(k, suara.bunyi, A.D); const daftar = k.kabar; k.kabar = [];
    for (const e of daftar) { const b = modul.bunyiKejadian(e); if (b) suara.bunyi(...b); A.rasa(e.jenis); G.kejadian(e, k); const seru = modul.kata.SERU[e.jenis], teks = typeof seru === 'function' ? seru(e, k) : seru; if (teks) serukan(teks); if (e.jenis === 'langkah') { G.jari.lepas(); A.diam = 9; if (modul.tirai?.[e.langkah]) { pindahTempat(e.langkah); return; } if (modul.tepi) ukur(); P.bidik(G.BIDIK[e.langkah]); } if (e.jenis === 'selesai') akhiri(); }
  }
  /** Menutup layar sebentar, menyiapkan tempat berikutnya, lalu membukanya lagi. Aturannya ikut menunggu. */
  async function pindahTempat(langkah) { const a = A; a.pindah = true; suara.terusBerhenti(); await tutupIris(true); if (A !== a || a.menutup) return; a.G.pindah(langkah); ukur(); a.P.bidik(a.G.BIDIK[langkah], 0); a.pindah = false; a.sisa = 0; hud(0); a.G.gambar(0.016, a.k, a.layar); a.P.gambar(0.016); a.P.render(); await tutupIris(false); }
  function serukan(teks) { const el = $('seru'); el.textContent = teks; el.classList.remove('muncul'); void el.offsetWidth; el.classList.add('muncul'); }

  async function akhiri() {
    if (A.modul.langsung) { tutup(A.modul.hasil(A.k)); return; } const a = A, h = a.modul.hasil(a.k); a.layar = h.bidik; suara.terusBerhenti(); G0().jari.lepas(); wadah.classList.add('hasil'); a.P.bidik(a.G.BIDIK[h.bidik], 0.9); if (!h.bintang) suara.bunyi(a.modul.gagal || 'petok'); await tunggu(tenang ? 50 : 700); if (A !== a) return;
    const bin = lembar.bintang(h.bintang), B = a.modul.kata.TOMBOL || {}; if (h.bintang) suara.bunyi('selesai'); for (let i = 0; i < h.bintang; i++) setTimeout(() => suara.bunyi('bintang', i), 500 + i * 280);
    lembar.buka([lembar.buat('h2', h.judul), bin, ...(h.besar ? [lembar.buat('strong', h.besar, { className: 'besar' })] : []), lembar.buat('p', h.kata), ...(B.lagi ? [lembar.tombol(B.lagi, () => { lembar.tutup(); tutup({ ...h, lagi: true }); }, 'utama')] : []), lembar.tombol(h.bintang ? B.bawa || 'Bawa' : B.kembali || 'Kembali', () => { lembar.tutup(); tutup(h); }, B.lagi ? 'kedua' : 'utama')], () => { lembar.tutup(); tutup(h); }, 'bawah'); ukur();
  }
  const G0 = () => A.G;
  function jedakan() { if (!A || jeda || A.layar !== 'main' || A.menutup || !A.modul) return; jeda = true; A.G.jari.lepas(); suara.terusBerhenti(); suara.redupkan(true); const B = A.modul.kata.BERHENTI, lanjut = () => { lembar.tutup(); jeda = false; suara.redupkan(!!A?.modul.redup?.(A.k)); }; lembar.buka([lembar.buat('h2', B.judul), lembar.buat('p', B.isi), lembar.tombol('Lanjut', lanjut, 'utama'), ...lembar.saklar(() => { if (A) A.P.bolehGuncang = boleh(); }), lembar.tombol(B.tombol || 'Berhenti', () => { lanjut(); tutup(A?.modul.berhenti?.(A.k) ?? null); })], lanjut); }

  /* Tulisan dan pengukur. Hanya diubah kalau isinya berganti. */
  const ubah = (nama, isi, fn) => { if (A.ingat[nama] !== isi) { A.ingat[nama] = isi; fn(isi); } };
  function hud(dt) {
    const { modul, k, G, P } = A, n = modul.aturan.saran(k), main = A.layar === 'main'; if (n !== A.saran) { if (A.saran && A.lamaSaran > 1) { tahu[A.saran] = (tahu[A.saran] || 0) + 1; simpan(); } A.saran = n; A.lamaSaran = 0; A.hantuT = 0; } A.lamaSaran += dt;
    ubah('kata', main ? modul.petunjuk?.(n, k) || modul.kata.PETUNJUK[n] : '', (v) => { $('perintah').textContent = v; $('perintah').classList.toggle('pudar', !v); $('perintah').classList.remove('baru'); void $('perintah').offsetWidth; $('perintah').classList.add('baru'); }); ubah('titik', modul.titik ? modul.titik(k)[0] : modul.aturan.URUT.findIndex((g) => g.includes(k.langkah)), (v) => [...$('titik').children].forEach((el, i) => { el.className = i < v ? 'sudah' : i === v ? 'kini' : ''; }));
    modul.tampil?.(k, P, G); if (modul.tanda) tandai(main ? modul.tanda(k, G) : [], P); if (modul.redup && !jeda) ubah('redup', modul.redup(k), suara.redupkan); const u = main ? modul.pengukur?.(k) : null; ubah('ukurAda', !!u, (v) => $('pengukur').classList.toggle('tidakAda', !v)); if (u) { ubah('jarum', Math.round(u.nilai * 200), (v) => { $('jarum').style.left = `${v / 2}%`; }); ubah('zona', `${u.dari} ${u.ke}`, () => { $('zona').style.left = `${u.dari * 100}%`; $('zona').style.width = `${(u.ke - u.dari) * 100}%`; $('batang').style.background = `linear-gradient(90deg,#8fa3c8 ${u.dari * 100}%,#f0503a ${u.ke * 100}%)`; }); ubah('ukurIkon', u.ikon || modul.ikonUkur || IKON_API, (v) => { $('ukurIkon').innerHTML = v; }); ubah('ukurKata', u.kata, (v) => { $('ukurKata').textContent = v; $('pengukur').dataset.isi = u.nilai < u.dari ? 'kurang' : u.nilai > u.ke + 0.06 ? 'lebih' : 'pas'; }); ubah('bintangKini', u.bintang, (v) => { $('bintangKini').hidden = v === null; [...$('bintangKini').children].forEach((el, i) => { el.className.baseVal = i < v ? 'ada' : ''; }); }); }
    ubah('cukup', !!(main && modul.bolehCukup?.(k)), (v) => $('cukup').classList.toggle('tidakAda', !v)); if (main) gambarHantu(dt, G.petunjuk(n, k), P, n);
  }
  /* Nama kecil yang menempel di bendanya, misalnya mangkuk bumbu. daftar: [[teks, titik, sedang dipakai]]. */
  function tandai(daftar, P) { const w = $('tanda'); while (w.children.length > daftar.length) w.lastChild.remove(); daftar.forEach(([teks, titik, pakai], i) => { const el = w.children[i] || w.appendChild(document.createElement('b')), q = P.kePiksel(titik); if (el.textContent !== teks) el.textContent = teks; el.className = pakai ? 'pakai' : ''; el.style.transform = `translate(${q.x.toFixed(1)}px,${q.y.toFixed(1)}px) translate(-50%,0)`; }); }
  /* Jari hantu menirukan gerakan yang diminta. Muncul waktu pemain belum pernah melakukannya, atau lama diam. */
  function gambarHantu(dt, g, P, n) {
    A.diam = A.G.jari.ada ? 0 : A.diam + dt; const perlu = g && !jeda && A.diam > ((tahu[n] || 0) < 2 ? 0.55 : 3.2) && A.lamaSaran > 0.55; hantu.classList.toggle('pudar', !perlu); if (!perlu) { A.hantuT = 0; return; } A.hantuT += dt; const t = A.hantuT, [x, y, z] = titik(g.di); let p = [x, y, z], tekan = 1, isi = 0;
    if (g.jenis === 'ketuk') { const q = t % 1.1; tekan = q > 0.35 && q < 0.6 ? 1 : 0; } if (g.jenis === 'tahan') { const q = t % 2; tekan = q > 0.25 && q < 1.75 ? 1 : 0; isi = max(0, min(1, (q - 0.25) / 1.4)); } if (g.jenis === 'putar') p = [x + cos(t * 4.6) * g.r, y, z + sin(t * 4.6) * g.r]; if (g.jenis === 'ular') p = [x + sin(t * 4) * g.r, y, z + cos(t * 1.7) * g.r * 0.7];
    if (g.jenis === 'busur') { const q = min(1, (t % 1.7) / 1.15), e = q * q * (3 - 2 * q), a = (g.dari + (g.ke - g.dari) * e - 0.5) * g.putar; p = titik(g.di).map((v, i) => v + (g.kanan[i] * sin(a) + g.atas[i] * cos(a)) * g.r); } if (g.jenis === 'seret') { const q = t % 1.9, e = max(0, min(1, (q - 0.3) / 0.9)), s = e * e * (3 - 2 * e), b = titik(g.ke); p = p.map((v, i) => v + (b[i] - v) * s); tekan = q > 0.2 && q < 1.35 ? 1 : 0; }
    const s = P.kePiksel(p); if (g.jenis === 'sentil' || g.jenis === 'angkat') { const q = t % (g.jenis === 'sentil' ? 1.15 : 1.7), e = max(0, min(1, (q - 0.3) / (g.jenis === 'sentil' ? 0.2 : 0.75))); s.y -= e * min(innerWidth, innerHeight) * (g.jenis === 'sentil' ? 0.26 : 0.34); tekan = q > 0.15 && q < (g.jenis === 'sentil' ? 0.55 : 1.2) ? 1 : 0; }
    hantu.style.transform = `translate(${s.x.toFixed(1)}px,${s.y.toFixed(1)}px)`; hantu.classList.toggle('tekan', !!tekan); hantu.style.setProperty('--isi', isi.toFixed(2));
  }

  function tampil(dt) {
    if (!A || wadah.hidden) return; const { P, G, k, modul } = A, jalan = !jeda && !A.menutup && !A.pindah;
    if (jalan) { if (A.layar === 'main') { if (A.tahan > 0) A.tahan -= dt; else { A.sisa += dt * laju; let n = 0; while (A.sisa >= 1 / 60 && n++ < 6 * max(1, laju) && A.layar === 'main' && !A.pindah && !A.menutup) { A.sisa -= 1 / 60; langkah(); } if (A.sisa > 0.2) A.sisa = 0; } if (A.layar === 'main') suara.terus(modul.terus(k)); } G.gambar(dt, k, A.layar); }
    P.gambar(jeda ? 0 : dt); hud(jeda ? 0 : dt); P.render();
  }

  /* Jari. Beberapa jari boleh sekaligus: satu mengaduk, satu memutar kenop. */
  const bisa = () => A && A.layar === 'main' && !jeda && !A.menutup && !A.pindah && !iris.classList.contains('tutup');
  wadah.addEventListener('pointerdown', (e) => { if (e.target.closest('button')) return; e.preventDefault(); suara.siapkan(); if (!bisa()) return; try { wadah.setPointerCapture(e.pointerId); } catch { /* jarinya sudah diangkat */ } A.G.jari.turun(e.pointerId, e.clientX, e.clientY, e.pointerType === 'touch', A.k); });
  wadah.addEventListener('pointermove', (e) => { if (bisa()) for (const q of e.getCoalescedEvents?.() || [e]) A.G.jari.geser(e.pointerId, q.clientX, q.clientY); }); for (const n of ['pointerup', 'pointercancel']) wadah.addEventListener(n, (e) => { if (A) A.G.jari.naik(e.pointerId, A.k, n === 'pointercancel' || !bisa()); });
  $('berhenti').addEventListener('click', jedakan); $('cukup').addEventListener('click', () => { if (!bisa()) return; suara.bunyi('ketuk'); A.modul.aturan.maju(A.k, { cukup: true }); langkahKosong(); });
  // Tombol selesai memajukan aturan sekali di luar giliran, jadi kejadiannya harus langsung didengar.
  const langkahKosong = () => { const lama = A.otomatis; A.otomatis = () => ({}); langkah(); if (A) A.otomatis = lama; };
  addEventListener('resize', ukur);
  // Spasi atau Enter yang ditahan menggantikan jari, kalau kegiatannya mendukung.
  const spasi = (e) => (e.code === 'Space' || e.code === 'Enter') && A?.modul.bantu && !(document.activeElement?.tagName === 'BUTTON' && e.type === 'keydown'); addEventListener('keydown', (e) => { if (!spasi(e) || !bisa()) return; e.preventDefault(); suara.siapkan(); A.otomatis = A.modul.bantu; }); addEventListener('keyup', (e) => { if (spasi(e)) A.otomatis = null; });
  return { buka, tutup, tampil, jedakan, get aktif() { return !!A; }, get A() { return A; }, get jeda() { return jeda; }, set laju(v) { laju = v; } };
}
