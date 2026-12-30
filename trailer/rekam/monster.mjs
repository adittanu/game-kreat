// Rekaman Monster Kolong tanpa kamera: AKAR=<salinan game> node trailer/rekam/monster.mjs cari [detik nyata] | <bagian>
import { buka } from './alat.mjs';
const [bagian, a] = process.argv.slice(2);
const siap = async ({ suara = 'efek', gaya = '' } = {}) => {
  const h = await buka('/monster-kolong/?benih=7', { suara, benih: 7, panjangSuara: bagian === 'judul' ? 30 : 90, tambal: [['src/adegan.js', 'devicePixelRatio || 1, 2)', 'devicePixelRatio || 1, 3)']] }); await h.muat(() => !!window.siap); await h.sentuh();
  await h.ev((gaya) => {
    const e = document.createElement('style'); e.textContent = gaya; document.head.append(e); window.catatan = []; let dulu = ''; const L = document.getElementById('layar'), jari = (t, y) => L.dispatchEvent(new PointerEvent(t, { pointerId: 5, clientX: innerWidth / 2, clientY: y, bubbles: true })), o = (window.oleh = { az: 0, naik: -0.15, y: 300 }); let i = 0;
    // Pemain tiruan dari tools/coba.mjs, dijalankan satu langkah tiap bingkai.
    window.__sebelum = () => { const s = kolong.s, ket = `${kolong.layar} ${s?.jenis ?? ''} ${s?.tahap ?? ''} ${s?.mode ?? ''}`; if (ket !== dulu) { dulu = ket; window.catatan.push(`${(window.__jam.kini / 1000).toFixed(2)} ${ket}`); } if (!s || kolong.layar !== 'main' && kolong.layar !== 'buru' && !s.tahap) return; i++; let az = o.az, naik = o.naik; if (['cari', 'kejar', 'kaget'].includes(s.tahap) && s.jenis !== 'kaus') { az = Math.atan2(s.p[0], -s.p[2]); naik = Math.atan2(s.p[1] + 0.24 - 1.3, Math.hypot(s.p[0], s.p[2])); } if (s.jenis === 'kaus' && s.mode) { naik = -0.36; az = 0; }
      o.az += Math.max(-0.05, Math.min(0.05, az - o.az)) * 0.35; o.naik += Math.max(-0.05, Math.min(0.05, naik - o.naik)) * 0.35; kolong.I.az = o.az; kolong.I.naik = o.naik;
      if (s.jenis === 'kaus' && s.mode === 'tarik') { if (i % 24 === 0) jari('pointerdown', (o.y = 250)); else if (i % 24 < 14) jari('pointermove', (o.y += 20)); else if (i % 24 === 14) jari('pointerup', o.y); o.usap = true; } else if (o.usap) { jari('pointerup', o.y); o.usap = false; } else if (s.tahap === 'kaleng' && s.mode === 'dalam' && s.bagian > 0.3 && !o.tahan) { jari('pointerdown', 400); o.tahan = true; } else if (o.tahan && s.tahap !== 'tutup' && (s.tahap !== 'kaleng' || s.mode !== 'dalam')) { jari('pointerup', 400); o.tahan = false; } };
    window.klik = (q) => { const e = document.querySelector(q); if (!e) return false; e.click(); return true; };
  }, gaya); return h;
};
if (bagian === 'cari') { const h = await siap(), t0 = Date.now(); await h.maju(1); await h.foto(`${process.env.FOTO}/mk-000.jpg`); await h.ev(() => klik('#tanpa')); for (let d = 1; d < 90 && Date.now() - t0 < (+a || 45) * 1000; d++) { await h.maju(0.95); await h.langkah(); await h.foto(`${process.env.FOTO}/mk-${String(d).padStart(3, '0')}.jpg`); if (d % 3 === 0) await h.ev(() => klik('[data-aksi=cari]') || klik('[data-aksi=lanjut]')); } console.log((await h.ev(() => window.catatan)).join('\n')); await h.tutup(); }
// Tiga buruan berturut-turut. Tiap klip: [nama, syarat mulai(s, layar), detik tambahan, lama]. Urutannya harus sama dengan jalannya permainan.
const LANGKAH = [
  ['hilang', (s, l) => l === 'selebaran', 0.05, 1.5], ['kejar', (s) => s.tahap === 'kejar' && s.jenis === 'sandal' && s.isi > 0.12, 0, 3.2], ['kaleng', (s) => s.tahap === 'kaleng' && s.mode === 'dekat', 0.1, 4.3], ['ketemu', (s, l) => l === 'hasil', 0, 1.3],
  ['dor', (s) => s.jenis === 'korek' && s.tahap === 'kejar' && s.r < 2.5, 0, 2.2], ['endus', (s) => s.jenis === 'korek' && s.tahap === 'endus', 0, 2.3], ['intip', (s) => s.jenis === 'kaus' && s.mode === 'intip', 0.2, 1.5], ['tarik', (s) => s.jenis === 'kaus' && s.mode === 'tarik' && s.isi > 0.3, 0, 3],
];
if (bagian === 'buru') {
  const h = await siap({ gaya: '#jeda{opacity:0!important}' }); await h.maju(1); await h.ev(() => klik('#tanpa')); await h.ev(() => { const dulu = window.__sebelum; let layar = '', sejak = 0; window.__sebelum = () => { dulu(); const kini = window.__jam.kini; if (kolong.layar !== layar) { layar = kolong.layar; sejak = kini; } if (kini - sejak > 1900 && (klik('[data-aksi=cari]') || klik('[data-aksi=lanjut]'))) sejak = kini; }; });
  for (const [nama, syarat, tambah, lama] of LANGKAH) { await h.ev((f) => { window.syarat = (0, eval)(`(${f})`); }, syarat.toString()); let ada = false; for (let i = 0; i < 400 && !ada; i++) { ada = await h.ev(() => !!window.syarat(kolong.s || {}, kolong.layar)); if (!ada) await h.maju(0.1); } if (!ada) { console.log('TIDAK SAMPAI', nama, await h.ev(() => window.catatan.slice(-4).join(' | '))); break; } if (tambah) await h.maju(tambah); if (!a || a.split(',').includes(nama)) await h.rekam('monster/' + nama, lama); } await h.suara(); console.log((await h.ev(() => window.catatan)).join('\n')); await h.tutup();
}
if (bagian === 'judul') { const h = await siap({ gaya: '#judul>*:not(h1):not(.logo){opacity:0!important}' }); await h.maju(5.5); await h.rekam('monster/judul', 4); await h.tutup(); }
