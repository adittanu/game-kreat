// Rekaman Planet Warisan: AKAR=<salinan game> node trailer/rekam/planet.mjs <bagian>
import { buka } from './alat.mjs';
const [bagian] = process.argv.slice(2), POLOS = '#kabar,#papan,#jeda,#arah,#petunjuk,#tuas,#tali,#aksi,#tombolTas,#tombolAlat,#sabuk,#cerita,#musimBaru,#surat,#judul>*{opacity:0!important}';
const siap = async ({ suara = 'efek', gaya = POLOS, tanya = '' } = {}) => {
  const h = await buka('/planet-warisan/?benih=7' + tanya, { suara, benih: 7, panjangSuara: bagian === 'masak' ? 130 : 45, tambal: [['src/adegan.js', 'devicePixelRatio || 1, TINGKAT[', '3, 1.5 * TINGKAT['], ...(bagian === 'judul' ? [['src/adegan.js', '11.4 / sin(w)', '15.4 / sin(w)']] : [])] }); await h.muat(() => !!window.siap); await h.sentuh();
  await h.ev(async (gaya) => { document.getElementById('memuat')?.remove(); const e = document.createElement('style'); e.textContent = gaya; document.head.append(e); window.U = await import('/planet-warisan/src/ruang.js'); window.P = await import('/planet-warisan/src/peta.js'); window.Musim = await import('/planet-warisan/src/musim/aturan.js'); window.Petak = await import('/planet-warisan/src/petak.js');
    window.taruh = (h, x, z, h2, x2, z2, isi, giring = true) => { planet.mulaiBaru(); planet.k = 1; const s = planet.s, n = U.letak(P.HALAMAN[h], x, z); Object.assign(s.orang, { n, hadap: U.kali(U.rangka(n).bawah, -1), v: [0, 0, 0] }); s.kam = U.kali(U.rangka(n).bawah, -1); s.awan.n = U.letak(P.HALAMAN[h2], x2, z2); s.awan.isi = isi; s.awan.v = [0, 0, 0]; s.giring = giring; s.petak.forEach((p, i) => { if (i % 4 < 2 && i > 3) p.basah = 1; }); s.t = 40; planet.s = s; return s; };
    // Ladang kolom x baris petak di sekitar n, isinya bergantian dari daftar [tanaman, umur].
    window.ladang = (n, kolom, baris, isi, o = {}) => { const p0 = Petak.petakBaru(n), a = []; for (let z = 0; z < baris; z++) for (let x = 0; x < kolom; x++) { const p = Petak.geserPetak(p0, (x - (kolom - 1) / 2) * Petak.SISI, (z - (baris - 1) / 2) * Petak.SISI), [j, umur] = isi[(o.baris ? z : x) % isi.length]; a.push({ ...p, j, umur, basah: 1, layu: false, banjir: 0, gulma: 0, ulat: 0, kali: 0, rawat: true, gembur: 1 }); } return a; };
    window.berdiri = (n, arah = 0) => { const s = planet.s; s.orang.n = n; s.orang.v = [0, 0, 0]; s.kam = U.putar(U.kali(U.rangka(n).bawah, -1), n, arah); s.orang.hadap = s.kam; };
    // gerak(t): isi tuas menurut detik. Tombolnya ditekan sekali di awal tiap tahanan.
    window.jalan = (f) => { const t0 = window.__jam.kini; let dulu = false; planet.otomatis = () => { const m = { x: 0, y: 0, tahan: false, tali: false, ...f((window.__jam.kini - t0) / 1000) }; m.tekan = m.tahan && !dulu; dulu = m.tahan; return m; }; };
  }, gaya); return h;
};
// Tiap adegan: [lama, persiapan, gerak(detik), pemanasan]
const D = {
  // Kameranya dimundurkan sedikit, supaya planetnya kelihatan bulat di layar tegak.
  judul: [4.6, () => { planet.mulaiBaru(); Musim.pindahKe(planet.s, 'kembang', 42); planet.s = planet.s; planet.keJudul(); planet.A.sudutJudul = 0.05; }, null, 2.5],
  tarik: [3, () => { taruh('sawah', -0.6, 2.2, 'sawah', -1.4, 0.4, 5); }, (t) => ({ x: 0.35, y: 0.85 }), 0.4],
  hujan: [2.5, () => { taruh('sawah', -1.3, 1.3, 'sawah', 0.2, 0.4, 7.5); }, (t) => ({ tahan: t > 0.5 }), 0.3],
  // Ladang sayur campur yang sudah matang, dipanen dengan melewatinya.
  petik: [3, () => { taruh('padang', 0, 2.4, 'padang', 3, 1, 3, false); const s = planet.s, n = U.arah(125, 20); s.t = 108; s.petak = ladang(n, 5, 4, [['tomat', 9], ['jagung', 9], ['cabai', 9], ['kol', 9], ['terong', 9]]); berdiri(Petak.titikDi(s.petak[15], -0.6, 0.1)); planet.s = s; }, (t) => ({ x: t < 1.9 ? 0.95 : t < 2.2 ? 0 : -0.95, y: t > 1.9 && t < 2.2 ? 0.95 : 0.03 }), 0.3],
  // Membuat petak baru di rumput, di sebelah petak yang sudah ditanami.
  cangkul: [3, () => { taruh('padang', 0, 2.4, 'padang', 3, 1, 3, false); const s = planet.s, n = U.arah(125, 20); s.t = 108; s.petak = ladang(n, 5, 2, [['jagung', 3], ['tomat', 2]], { baris: true }); berdiri(Petak.titikDi(s.petak[6], -0.2, 1.0)); s.alat.pegang = 'cangkul'; planet.s = s; }, (t) => ({ tahan: true, x: 0.8, y: 0 }), 0.2],
  kurir: [4.5, () => { taruh('kebun', 0.4, 2.6, 'sawah', -2, 1, 3, false); const s = planet.s; s.kebun.peti = { bawang: 4, tomat: 3 }; s.kurir = { tahap: 'datang', t: 0, nilai: 17000 }; s.kebun.hari = s.hari; berdiri(U.geser(P.PETI, U.menuju(P.PETI, P.LADANG), 0.6)); planet.s = s; }, () => ({}), 0.2],
  tebang: [4.5, () => { taruh('padang', 0, 2.4, 'kolam', 0, 0, 3, false); const s = planet.s, c = P.HALAMAN.padang, q = P.POHON.filter((p) => p.h === 'padang' && p.r > 0).sort((a, b) => U.jarak(a.n, c) - U.jarak(b.n, c))[0]; const n = U.geser(q.n, U.satukan(U.tambah(U.kali(U.rangka(q.n).kanan, -1), U.rangka(q.n).bawah, 0.45)), q.r + 0.35); berdiri(n); s.orang.hadap = U.menuju(n, q.n); s.alat.pegang = 'kapak'; planet.s = s; }, (t) => ({ tahan: true }), 0.1],
  // Empat musim dari tempat dan gerak yang sama, supaya potongannya pas.
  ...Object.fromEntries(['kembang', 'kemarau', 'hujan', 'salju'].map((m) => ['musim-' + m, [1.5, new Function(`taruh('sawah', 0, 3.3, 'sawah', 1.5, 1.6, 5, false); Musim.pindahKe(planet.s, '${m}'); planet.s = planet.s;`), () => ({ x: 0.25, y: 0.5 }), 1.2]])),
  marah: [3.4, () => { taruh('sawah', 0.4, -2.3, 'sawah', 1.8, -3.0, 6); }, (t) => ({ tahan: t < 2.5 }), 0.2],
  musik: [30, () => { taruh('sawah', -0.6, 2.2, 'sawah', -1.4, 0.4, 5); }, null, 0],
};
if (D[bagian]) { const [lama, atur, gerak, panas] = D[bagian], h = await siap({ suara: bagian === 'musik' ? 'musik' : 'efek' }); await h.ev((a, g) => { (0, eval)(`(${a})`)(); if (g) jalan((0, eval)(`(${g})`)); }, atur.toString(), gerak ? gerak.toString() : ''); if (panas) await h.maju(panas); if (bagian === 'musik') { await h.maju(lama); await h.suara('planet/musik-mentah'); } else { await h.rekam('planet/' + bagian, lama); await h.suara(); } await h.tutup(); }
// Memasak satu piring penuh dengan koki tiruan dari tools/koki.js. Tiap langkahnya jadi satu klip: [nama, syarat mulai, detik tambahan, lama].
const LANGKAH = [
  ['ulek', (k) => k.langkah === 'ulek', 0.9, 1.5], ['telur', (k) => k.langkah === 'isi', 0.5, 2.4], ['kecap', (k) => k.langkah === 'kecap', 0.6, 1.5],
  ['goyang', (k) => k.langkah === 'aduk' && k.lama > 1.5, 0, 2.7],
];
if (bagian === 'masak') {
  const h = await siap({ tanya: '&masak=jagung,tomat,wortel', gaya: '#berhenti,#titik,#perintah,#pengukur,#bintangKini,#hantu{opacity:0!important}' }); await h.sampai(() => planet.bingkai.aktif && planet.bingkai.A.D && !document.getElementById('iris').classList.contains('tutup'), 20); await h.ev(async () => { const { koki, SIFAT } = await import('/planet-warisan/tools/koki.js'); planet.bingkai.A.otomatis = koki({ ...SIFAT.rapi, goyang: 1.3 }, 3); });
  for (const [nama, syarat, tambah, lama] of LANGKAH) { await h.ev((f) => { window.syarat = (0, eval)(`(${f})`); }, syarat.toString()); for (let i = 0; i < 120 && !(await h.ev(() => window.syarat(planet.bingkai.A.k))); i++) await h.maju(0.5); if (tambah) await h.maju(tambah); await h.rekam('planet/masak-' + nama, lama); } await h.suara(); await h.tutup();
}
