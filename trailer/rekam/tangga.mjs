// Rekaman Tertimpa Tangga: node trailer/rekam/tangga.mjs cari <benih> | <bagian>
import { buka } from './alat.mjs';
const [bagian, a, b] = process.argv.slice(2);
const siap = async (benih, { suara = 'efek', tokoh = 'galon', bersih = true, bawah = 0.86, panjang = 700 } = {}) => {
  const h = await buka(`/tertimpa-tangga/?benih=${benih}`, { suara, benih, panjangSuara: panjang, simpanan: { 'tertimpa-tangga': JSON.stringify({ orang: [tokoh], main: 9 }) }, tambal: [['src/adegan.js', 'devicePixelRatio || 1, 2)', 'devicePixelRatio || 1, 3)']] }); await h.muat(() => !!window.siap);
  await h.ev((bersih, bawah) => {
    if (bersih) { const s = document.createElement('style'); s.textContent = `#panel{opacity:0!important;transform:translateY(calc(${bawah * 100}vh - 100vh + 100%))!important}#atas,#cepat,#judul>*{opacity:0!important}#tirai{}`; document.head.append(s); dispatchEvent(new Event('resize')); }
    window.catatan = []; for (const [k, f] of Object.entries(tertimpa.putar)) tertimpa.putar[k] = (e, ...x) => { window.catatan.push([+(window.__jam.kini / 1000).toFixed(2), k, JSON.stringify(e).replace(/"t":"\w+",?/, '')]); return f(e, ...x); };
    const ketuk = (e, t = 'pointerdown', o = {}) => e.dispatchEvent(new PointerEvent(t, { bubbles: true, cancelable: true, ...o })); let tahan = 0, ke = 0;
    window.__sebelum = () => {
      const t = tertimpa, kini = window.__jam.kini; if (kini < tahan) return; const L = t.lomba; if (t.layar === 'lomba' && L) { const y = innerHeight - 60; if (L.menungguSiap) { window.catatan.push([+(kini / 1000).toFixed(2), 'LOMBA', L.L.jenis]); ketuk(document.getElementById('lomba'), 'pointerdown', { clientX: 40, clientY: y }); tahan = kini + 900; } else if (L.jalan && L.L.juara === null) { if (L.L.jenis !== 'bantal' || L.L.asli) ketuk(document.getElementById('lomba'), 'pointerdown', { clientX: ++ke % 2 ? 40 : innerWidth - 40, clientY: y }); tahan = kini + (L.L.jenis === 'tarik' ? 90 : 170); } return; }
      if (!t.menunggu) return; const j = document.querySelector('.jarum b'); if (j) { const k = document.querySelector('.jarum i'), u = document.querySelector('#isi .utama'); if (u && Math.abs(new DOMMatrix(getComputedStyle(j).transform).e) < k.offsetWidth * 0.3) { ketuk(u); tahan = kini + 500; } return; }
      const p = [...document.querySelectorAll('#isi .pilih, #isi .utama')]; if (p.length) { if (!window.__sejak) { window.__sejak = kini; return; } if (kini - window.__sejak < 900) return; window.__sejak = 0; p[ke++ % p.length].click(); tahan = kini + 300; }
    };
  }, bersih, bawah); return h;
};
if (bagian === 'cari') { const h = await siap(+a, { suara: 'musik' }); await h.sentuh(); await h.ev(() => document.getElementById('mulai').click()); const mulai = Date.now(); let habis = false; while (Date.now() - mulai < (+b || 50) * 1000 && !habis) { await h.maju(10); habis = await h.ev(() => tertimpa.layar === 'hasil'); } console.log((await h.ev(() => window.catatan)).filter(([, k]) => !['giliran', 'lempar', 'jalan', 'diam'].includes(k)).map((x) => x.join(' ')).join('\n')); await h.tutup(); }
// Tiap klip: [nama, benih, detik mulai, lama, pilihan]. Waktunya dari "cari", karena benih yang sama selalu memutar permainan yang sama.
const KLIP = {
  gubrak: [7, 10.2, 5.2], serbu: [7, 41, 2.8], ular: [7, 54, 3.8], ular2: [7, 63.6, 3.4], gubrak2: [7, 72.9, 3.4], sandal: [7, 156.4, 5], tiang: [7, 239.2, 5.4],
  bantal: [7, 122.2, 2.8, { lomba: true }], tarik: [7, 143.4, 3.2, { lomba: true }], kerupuk: [3, 19.4, 3.7, { lomba: true }], main: [7, 31.7, 2.8, { bersih: false }],
};
if (KLIP[bagian]) { const [benih, t, lama, o = {}] = KLIP[bagian], h = await siap(benih, { bersih: o.bersih ?? !o.lomba, panjang: Math.ceil(t + lama + 8), ...o }); await h.sentuh(); await h.ev(() => document.getElementById('mulai').click()); await h.maju(t); await h.rekam('tangga/' + bagian, lama); await h.suara(); await h.tutup(); }
if (bagian === 'judul') { const h = await siap(7, { bersih: true, bawah: 0.98 }); await h.ev(() => { const s = document.createElement('style'); s.textContent = '#judul>*{opacity:0!important}'; document.head.append(s); }); await h.maju(1); await h.rekam('tangga/judul', 3); await h.tutup(); }
