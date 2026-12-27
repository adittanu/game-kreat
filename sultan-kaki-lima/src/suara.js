// Semua suara dirakit di browser, jadi tidak ada berkas yang diunduh. Musiknya koplo: kendang, bas, organ, dan suling dengan lagu buatan sendiri.
const nada = (n) => 440 * 2 ** ((n - 69) / 12);          // nomor nada seperti di papan kunci: 69 = La
const TEMPO = 0.112;                                      // lama satu ketukan kecil dalam detik
// Satu tanda untuk satu ketukan kecil. d: dung, t: tak, k: ketipung tinggi, titik: diam. Angka pada lagu adalah nomor nada.
const KENDANG = 'd . t k . t d . d . t k d d t k'.split(' '), KENDANG2 = 'd . t k . t d d t k t . d k t t'.split(' '), RAZIA = 'd t d d t d t t d t d d t k k k'.split(' ');
const AKOR = [[45, 57, 60, 64], [45, 57, 60, 64], [50, 57, 62, 65], [45, 57, 60, 64], [43, 55, 59, 62], [48, 55, 60, 64], [41, 57, 60, 65], [40, 56, 59, 64]];
const LAGU = `69 . 72 . 76 . 74 72 71 . 72 . 69 . . . | . . 64 67 69 . 72 . 71 69 67 . 64 . . . | 74 . 77 . 76 . 74 . 72 74 76 . 74 . . . | 72 . 71 . 69 . 67 69 . . 64 . 69 . . .
| 74 . 74 71 . 67 . 71 74 . 76 . 74 . . . | 76 . 76 72 . 67 . 72 76 . 77 . 76 . . . | 77 . 76 . 74 . 72 . 74 72 71 . 72 . . . | 71 . 72 71 68 . 64 . 68 . 71 . 76 . . .`.split('|').map((b) => b.trim().split(/\s+/).map((x) => (x === '.' ? 0 : +x)));

export function buatSuara({ konteks, bisu = false } = {}) {
  let c = null, utama, musik, efek, desis, waktu = 0, ketuk = 0, jam = 0, main = false, gaya = 'biasa', sirene = null;
  function siap() {
    if (c) { if (c.state === 'suspended') c.resume().catch(() => {}); return true; } const K = konteks || window.AudioContext || window.webkitAudioContext; if (!K) return false; c = typeof K === 'function' ? new K() : K;
    const tekan = c.createDynamicsCompressor(); tekan.threshold.value = -14; tekan.ratio.value = 4; tekan.connect(c.destination); utama = c.createGain(); utama.gain.value = bisu ? 0 : 0.85; utama.connect(tekan); musik = c.createGain(); musik.gain.value = 0.36; musik.connect(utama); efek = c.createGain(); efek.gain.value = 1.9; efek.connect(utama);
    desis = c.createBuffer(1, c.sampleRate, c.sampleRate); const d = desis.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; if (c.state === 'suspended') c.resume().catch(() => {}); return true;
  }
  function bunyi(f, t, lama, kuat, { jenis = 'sine', ke = f, keluar = efek, serang = 0.005, saring = 0, getar = 0 } = {}) {
    const o = c.createOscillator(), g = c.createGain(); o.type = jenis; o.frequency.setValueAtTime(f, t); if (ke !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, ke), t + lama); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(kuat, t + serang); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); let a = o;
    if (getar) { const l = c.createOscillator(), q = c.createGain(); l.frequency.value = 5.6; q.gain.value = f * getar; l.connect(q).connect(o.frequency); l.start(t); l.stop(t + lama); } if (saring) { const s = c.createBiquadFilter(); s.type = 'lowpass'; s.frequency.value = saring; a = o.connect(s); } a.connect(g).connect(keluar); o.start(t); o.stop(t + lama + 0.02);
  }
  function hembus(t, lama, kuat, f, { ke = f, q = 1.2, keluar = efek } = {}) { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = desis; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(ke, t + lama); g.gain.setValueAtTime(kuat, t); g.gain.exponentialRampToValueAtTime(0.0001, t + lama); s.connect(b).connect(g).connect(keluar); s.start(t, Math.random() * 0.5); s.stop(t + lama); }
  const pukul = { d: (t, v = 1) => { bunyi(118, t, 0.24, 0.62 * v, { ke: 62, keluar: musik }); bunyi(210, t, 0.05, 0.2 * v, { ke: 120, keluar: musik }); }, t: (t, v = 1) => { bunyi(340, t, 0.07, 0.24 * v, { ke: 250, jenis: 'triangle', keluar: musik }); hembus(t, 0.045, 0.26 * v, 2100, { keluar: musik }); }, k: (t, v = 1) => { bunyi(560, t, 0.06, 0.2 * v, { ke: 700, keluar: musik }); hembus(t, 0.02, 0.1 * v, 3400, { keluar: musik }); } };
  function jadwalkan() {
    if (waktu < c.currentTime) waktu = c.currentTime + 0.06;
    while (waktu < c.currentTime + 0.3) {
      const i = ketuk % 16, bar = Math.floor(ketuk / 16) % 8, putaran = Math.floor(ketuk / 128), t = waktu, [bas, ...akor] = AKOR[bar];
      if (gaya === 'razia') { pukul[RAZIA[i]]?.(t, 1.05); if (i % 8 === 0) bunyi(nada(i ? 40 : 45), t, 0.3, 0.4, { jenis: 'triangle', keluar: musik }); }
      else {
        const k = (bar % 4 === 3 ? KENDANG2 : KENDANG)[i]; pukul[k]?.(t, i === 0 ? 1.15 : 0.95); if (i % 4 === 2) hembus(t, 0.05, 0.1, 7800, { keluar: musik, q: 0.8 });
        if ([0, 6, 8, 14].includes(i)) bunyi(nada(bas + (i === 6 ? 7 : i === 14 ? 12 : 0)), t, 0.26, 0.42, { jenis: 'triangle', keluar: musik });
        if (i % 8 === 4 || i % 8 === 6) for (const n of akor) bunyi(nada(n), t, 0.1, 0.05, { jenis: 'square', saring: 2200, keluar: musik });
        const n = LAGU[bar][i]; if (n && gaya !== 'tenang' && putaran % 3 !== 2) { let l = 1; while (l < 7 && i + l < 16 && !LAGU[bar][i + l]) l++; bunyi(nada(n), t, TEMPO * l * 0.95, 0.15, { jenis: putaran % 2 ? 'sawtooth' : 'triangle', saring: putaran % 2 ? 2400 : 5000, getar: l > 2 ? 0.011 : 0, serang: 0.02, keluar: musik }); }
      }
      ketuk++; waktu += TEMPO * (gaya === 'ramai' ? 0.9 : gaya === 'razia' ? 0.88 : 1);
    }
  }
  const urut = (d, t, jeda, lama, kuat, jenis = 'triangle') => d.forEach((n, i) => bunyi(nada(n), t + i * jeda, lama, kuat, { jenis })); let koinKe = 0, koinLama = 0;
  const FX = {
    ketuk: (t) => bunyi(620, t, 0.07, 0.34, { jenis: 'triangle', ke: 820 }),
    dadu: (t) => { for (let i = 0; i < 6; i++) { hembus(t + i * 0.055 + Math.random() * 0.02, 0.03, 0.4 - i * 0.04, 1700 + Math.random() * 1500, { q: 3 }); bunyi(300 + Math.random() * 180, t + i * 0.055, 0.03, 0.12, { jenis: 'triangle' }); } },
    langkah: (t) => { bunyi(240, t, 0.06, 0.24, { ke: 150 }); hembus(t, 0.03, 0.16, 900); },
    // Koin yang datang beruntun terdengar makin tinggi.
    koin: (t) => { koinKe = t - koinLama < 0.4 ? Math.min(koinKe + 1, 9) : 0; koinLama = t; const n = 83 + [0, 2, 4, 7, 9][koinKe % 5] + 12 * Math.floor(koinKe / 5); bunyi(nada(n), t, 0.07, 0.11, { jenis: 'square', saring: 6000 }); bunyi(nada(n + 5), t + 0.05, 0.18, 0.1, { jenis: 'square', saring: 6000 }); },
    bayar: (t) => { urut([76, 71, 67], t, 0.07, 0.16, 0.16); hembus(t, 0.12, 0.12, 5200, { ke: 2500 }); },
    // Gerobaknya menyentuh tanah, lalu disambut nada naik.
    lapak: (t) => { bunyi(150, t, 0.16, 0.42, { ke: 58 }); hembus(t, 0.07, 0.42, 700, { q: 1.4 }); hembus(t + 0.07, 0.05, 0.3, 1100, { q: 2 }); urut([72, 76, 79], t + 0.1, 0.07, 0.25, 0.16); },
    naik: (t) => { urut([69, 72, 76, 81, 84], t, 0.065, 0.3, 0.17); hembus(t + 0.2, 0.35, 0.12, 5000, { ke: 8500 }); },
    peluit: (t) => { for (const [a, l] of [[0, 0.12], [0.16, 0.34]]) { bunyi(2350, t + a, l, 0.13, { getar: 0.03, serang: 0.01 }); bunyi(2440, t + a, l, 0.09, { getar: 0.03, serang: 0.01 }); } },
    kejutan: (t) => { urut([64, 68, 71, 76], t, 0.06, 0.2, 0.15); bunyi(nada(83), t + 0.28, 0.5, 0.14, { jenis: 'triangle', getar: 0.012 }); },
    suit: (t) => [0, 0.2, 0.4].forEach((d, i) => { bunyi(i < 2 ? 330 : 495, t + d, 0.12, 0.22, { jenis: 'triangle' }); hembus(t + d, 0.04, 0.2, 1600); }),
    menang: (t) => { urut([69, 72, 76, 81, 80, 81, 84, 88], t, 0.12, 0.5, 0.15); [0, 0.24, 0.48, 0.72, 0.84, 0.96].forEach((d) => bunyi(118, t + d, 0.24, 0.26, { ke: 60 })); hembus(t + 0.96, 0.9, 0.12, 7000, { ke: 4000 }); },
    kalah: (t) => urut([76, 74, 72, 69, 68, 69], t, 0.15, 0.4, 0.17),
    kabur: (t) => { hembus(t, 0.4, 0.9, 700, { ke: 2600 }); for (let i = 0; i < 6; i++) { hembus(t + i * 0.07, 0.03, 0.6, 1100, { q: 4 }); bunyi(i % 2 ? 260 : 210, t + i * 0.07, 0.05, 0.2, { ke: 140 }); } },
    kena: (t) => { bunyi(200, t, 0.35, 0.35, { ke: 70 }); hembus(t, 0.25, 0.4, 600, { ke: 200 }); urut([64, 60, 57], t + 0.12, 0.1, 0.25, 0.14); },
    // Dadu mengenai kartu. Pantulan berikutnya makin pelan.
    tok: (t, k = 1) => { bunyi(520, t, 0.045, 0.3 * k, { jenis: 'triangle', ke: 300 }); hembus(t, 0.03, 0.42 * k, 2300, { q: 2.2 }); },
    truk: (t) => { hembus(t, 0.32, 0.2, 2600, { ke: 1500, q: 7 }); bunyi(96, t + 0.05, 0.26, 0.4, { ke: 46 }); },
    sita: (t) => { bunyi(130, t, 0.34, 0.55, { ke: 42 }); hembus(t, 0.16, 0.5, 520, { ke: 240 }); for (let i = 0; i < 4; i++) hembus(t + 0.05 + i * 0.06, 0.04, 0.34 - i * 0.06, 1500 + (i % 2) * 900, { q: 4 }); },
    genderang: (t) => { for (let i = 0; i < 10; i++) bunyi(170 + (i % 2) * 24, t + i * 0.05, 0.05, 0.05 + i * 0.013, { jenis: 'triangle' }); },
    waktu: (t) => bunyi(980, t, 0.08, 0.26, { jenis: 'triangle' }),
    hujan: (t) => hembus(t, 1.6, 0.22, 3000, { ke: 5200, q: 0.4 }),
    terbang: (t) => { bunyi(330, t, 0.8, 0.13, { jenis: 'triangle', ke: 990, getar: 0.02 }); },
  };
  return {
    siap, get konteks() { return c; }, get bisu() { return bisu; },
    main(nama, tunda = 0, kuat) { if (c && c.state !== 'closed') FX[nama]?.(c.currentTime + 0.005 + tunda, kuat); },
    bisukan(ya) { bisu = ya; if (c) utama.gain.setTargetAtTime(ya ? 0 : 0.85, c.currentTime, 0.03); },
    gaya(nama) { gaya = nama; },
    musik(ya) { if (!c || main === ya) return; main = ya; clearInterval(jam); musik.gain.setTargetAtTime(ya ? 0.36 : 0, c.currentTime, 0.12); if (ya) { waktu = 0; jam = setInterval(jadwalkan, 70); jadwalkan(); } },
    sirene(ya) {
      if (!c) return; if (!ya) { if (sirene) { sirene.g.gain.setTargetAtTime(0, c.currentTime, 0.15); sirene.o.stop(c.currentTime + 0.8); sirene.l.stop(c.currentTime + 0.8); sirene = null; } return; } if (sirene) return;
      const o = c.createOscillator(), l = c.createOscillator(), q = c.createGain(), g = c.createGain(), s = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = 760; l.frequency.value = 0.85; q.gain.value = 230; s.type = 'lowpass'; s.frequency.value = 1500; g.gain.value = 0; g.gain.setTargetAtTime(0.045, c.currentTime, 0.25); l.connect(q).connect(o.frequency); o.connect(s).connect(g).connect(efek); o.start(); l.start(); sirene = { o, l, g };
    },
    // Untuk memeriksa musik tanpa menunggu: menulis semua ketukan sampai detik yang diminta.
    tulisMusik(sampai, g = 'biasa') { gaya = g; ketuk = 0; waktu = 0.01; const asli = c; while (waktu < sampai) { const w = waktu; c = new Proxy(asli, { get: (o, k) => (k === 'currentTime' ? w - 0.05 : typeof o[k] === 'function' ? o[k].bind(o) : o[k]) }); jadwalkan(); } c = asli; },
  };
}
