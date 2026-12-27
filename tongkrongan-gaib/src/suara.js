// Semua suara dirakit langsung di browser dengan WebAudio, jadi tidak ada berkas suara yang perlu diunduh.
// Musiknya berlaras pelog, dipukul seperti saron dan bonang. Ketawa Mbak Kunti dibuat dari dengung pita suara yang disaring jadi bunyi "hi".
const SEN = { 1: 0, 2: 120, 3: 270, 4: 540, 5: 670, 6: 785, 7: 950 };
const pelog = (n, oktaf = 0) => 293.7 * 2 ** (oktaf + SEN[n] / 1200);
// Satu langkah per tanda, dipisah spasi. Koma sesudah angka berarti satu oktaf lebih rendah, petik satu oktaf lebih tinggi, titik berarti diam.
const LAGU = {
  ronda: { tempo: 0.27, saring: 7000, kuat: 0.5, saron: '3 . 5 6 . 5 3 . 2 . 3 5 . 3 2 . 1 . 2 3 . 5 3 . 2 3 2 1 . 6, . .', bonang: ". 3' . 5' . 6 . 5' . 2' . 3' . 5' . 3' . 1' . 2' . 3' . 5' . 3' . 2' . 1' . 6", kendang: 'd . t . . d t . d . t . d . t t d . t . . d t . d d t . d t t .' },
  kebun: { tempo: 0.4, saring: 4200, kuat: 0.42, saron: '6, . . 1 . . 2 . . . 3 . . 2 . 1 . . 7, . . . 2 . . 1 . . 6, . . .', bonang: ". . 6 . . . . . 5 . . . . . . . . . 7 . . . . . . . 3' . . . . .", suling: "3' . . . . . 2' . 1' . . . . . . . . . . . 7 . . . 6 . . . . . . .", kendang: 'd . . . . . t . . . d . . . . . d . . . . . t . . . d . . t . .' },
  rumah: { tempo: 0.36, saring: 3400, kuat: 0.42, saron: "3' . 2' . 1' . 7 . 1' . . . 6 . . . 5 . 6 . 4 . 3 . . . . . . . . .", bonang: '. . . . . . . . . . 3 . . . 4 . . . . . . . . . 7, . . 1 . . 2 .', suling: '. . . . . . . . . . . . . . . . . . . . . . . . 4 . . . 3 . . .', kendang: 'd . . . . . . . . . . . . . . . d . . . . . . . . . . . t . . .', dengung: 73 },
};
for (const l of Object.values(LAGU)) for (const p of ['saron', 'bonang', 'suling', 'kendang']) l[p] = l[p] ? l[p].split(' ') : [];
const urai = (s) => (/^\d/.test(s) ? pelog(s[0], s.endsWith(',') ? -1 : s.endsWith("'") ? 1 : 0) : 0);

export function buatSuara({ konteks, uji = false } = {}) {
  let c = null, keluar, efek, musik, kerasMusik, saring, gema, derauB, nyala = true, dijeda = false, lagu = null, langkah = 0, berikut = 0, berikutSerangga = 0, detik = null, dengung = null, serangga = 0.6;
  const acak = Math.random, sela = (a, b) => a + acak() * (b - a);

  function bangun() {
    const K = konteks ? null : window.AudioContext || window.webkitAudioContext; if (!konteks && !K) return false; c = konteks ? konteks() : new K({ latencyHint: 'interactive' });
    const kempa = c.createDynamicsCompressor(); kempa.threshold.value = -16; kempa.knee.value = 18; kempa.ratio.value = 5; kempa.attack.value = 0.004; kempa.release.value = 0.18; keluar = c.createGain(); keluar.gain.value = 0.42; const batas = c.createWaveShaper(), lengkung = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); lengkung[i] = a <= 0.7 ? x : Math.sign(x) * (0.7 + 0.28 * Math.tanh((a - 0.7) / 0.28)); } batas.curve = lengkung; kempa.connect(keluar).connect(batas).connect(c.destination);   // seramai apa pun, suaranya tidak pecah
    const jalur = (v, ke) => { const g = c.createGain(); g.gain.value = v; g.connect(ke); return g; };
    // Gema ruangan: derau yang meluruh selama dua detik.
    const n = c.sampleRate * 2, b = c.createBuffer(2, n, c.sampleRate); for (let s = 0; s < 2; s++) { const d = b.getChannelData(s); let r = 0; for (let i = 0; i < n; i++) { const t = i / n; r += ((acak() * 2 - 1) - r) * (0.5 - 0.4 * t); d[i] = r * (1 - t) ** 3.2; } }
    const ruang = c.createConvolver(); ruang.buffer = b; ruang.connect(jalur(0.9, kempa)); gema = jalur(1, ruang); efek = jalur(0.9, kempa); saring = c.createBiquadFilter(); saring.type = 'lowpass'; saring.frequency.value = 6000; saring.Q.value = 0.4; kerasMusik = jalur(0.5, kempa); saring.connect(kerasMusik); saring.connect(jalur(0.3, gema)); musik = jalur(1, saring);
    const m = c.sampleRate, d = (derauB = c.createBuffer(1, m, m)).getChannelData(0); for (let i = 0; i < m; i++) d[i] = acak() * 2 - 1; return true;
  }
  const siap = () => nyala && c && (uji || (c.state === 'running' && !dijeda));

  // ---------- Bahan dasar ----------
  const bentuk = (p, t, puncak, naik, turun) => { p.setValueAtTime(0.0001, t); p.linearRampToValueAtTime(puncak, t + naik); p.exponentialRampToValueAtTime(0.0001, t + naik + turun); };
  // sisi: -1 kiri sampai 1 kanan. basah: seberapa banyak masuk ke gema.
  function salur(simpul, t, puncak, naik, turun, { ke = efek, sisi = 0, basah = 0 } = {}) { const g = c.createGain(); bentuk(g.gain, t, puncak, naik, turun); let ujung = simpul.connect(g); if (sisi && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = sisi; ujung = ujung.connect(p); } ujung.connect(ke); if (basah) { const b = c.createGain(); b.gain.value = basah; ujung.connect(b).connect(gema); } return g; }
  function nada(t, f, ke, lama, kuat, { jenis = 'sine', naik = 0.004, ...lain } = {}) { const o = c.createOscillator(); o.type = jenis; o.frequency.setValueAtTime(f, t); if (ke !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, ke), t + naik + lama); salur(o, t, kuat, naik, lama, lain); o.start(t); o.stop(t + naik + lama + 0.05); return o; }
  function desir(t, f, ke, lama, kuat, { jenis = 'bandpass', q = 1.2, naik = 0.01, ...lain } = {}) { const s = c.createBufferSource(), b = c.createBiquadFilter(); s.buffer = derauB; s.loop = true; b.type = jenis; b.Q.value = q; b.frequency.setValueAtTime(f, t); if (ke !== f) b.frequency.exponentialRampToValueAtTime(ke, t + naik + lama); s.connect(b); salur(b, t, kuat, naik, lama, lain); s.start(t, acak() * 0.8); s.stop(t + naik + lama + 0.05); }
  const logam = (t, f, kuat, lama, ke = musik, sisi = 0) => { for (const [p, k, l] of [[1, 1, 1], [2.71, 0.32, 0.45], [5.15, 0.1, 0.18]]) nada(t, f * p, f * p, lama * l, kuat * k, { ke, sisi, naik: 0.002 }); };
  const kayu = (t, f, kuat, lama = 0.07, lain = {}) => { nada(t, f, f * 0.86, lama, kuat, { naik: 0.001, ...lain }); nada(t, f * 2.63, f * 2.4, lama * 0.45, kuat * 0.42, { naik: 0.001, ...lain }); desir(t, f * 2.2, f * 2, 0.018, kuat * 0.5, { q: 2, naik: 0.001, ...lain }); };
  const gong = (t, kuat, ke = musik) => { for (const [f, k, l] of [[62, 1, 3.4], [62.9, 0.7, 3], [93.4, 0.34, 1.8], [147, 0.16, 0.9], [221, 0.07, 0.4]]) nada(t, f, f, l, kuat * k, { ke, naik: 0.012 }); };
  const dug = (t, kuat, f = 140, lain = {}) => nada(t, f, f * 0.42, 0.2, kuat, { naik: 0.002, ...lain });
  // Satu suku kata bersuara: dengung kasar disaring di tiga ruang mulut. bisik memakai derau saja, tanpa pita suara.
  function vokal(t, f, ke, lama, kuat, ruang, { bisik = 0, sisi = 0, basah = 0, kawat = 'sawtooth', desah = 0.5 } = {}) {
    const m = c.createGain(); m.gain.value = 1; if (bisik < 1) { const o = c.createOscillator(), g = c.createGain(), v = c.createOscillator(), vg = c.createGain(); o.type = kawat; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(ke, t + lama); v.frequency.value = 7; vg.gain.value = f * 0.022; v.connect(vg).connect(o.frequency); g.gain.value = 1 - bisik; o.connect(g).connect(m); for (const x of [o, v]) { x.start(t); x.stop(t + lama + 0.08); } }
    const s = c.createBufferSource(), sg = c.createGain(); s.buffer = derauB; s.loop = true; sg.gain.setValueAtTime(desah + bisik * 1.2, t); sg.gain.linearRampToValueAtTime(0.06 + bisik * 1.2, t + Math.min(0.07, lama * 0.5)); s.connect(sg).connect(m); s.start(t, acak() * 0.8); s.stop(t + lama + 0.08);
    for (const [r, k, q] of ruang) { const b = c.createBiquadFilter(); b.type = 'bandpass'; b.frequency.value = r; b.Q.value = q; m.connect(b); salur(b, t, kuat * k, 0.018, lama, { sisi, basah }); }
  }
  const HI = [[380, 1.1, 2.4], [2450, 1.5, 9], [3300, 0.9, 10]], AH = [[760, 1.2, 4], [1250, 0.9, 6], [2700, 0.35, 9]], UH = [[330, 1.3, 3], [820, 0.8, 5], [2300, 0.2, 9]];
  // Musik mengecil sebentar supaya kejadian penting terdengar jelas.
  const redam = (lama = 1.2, ke = 0.18) => { const p = kerasMusik.gain, t = c.currentTime, v = lagu ? LAGU[lagu].kuat : 0.5; p.cancelScheduledValues(t); p.setTargetAtTime(v * ke, t, 0.05); p.setTargetAtTime(v, t + lama, 0.4); };

  // ---------- Bunyi permainan. t selalu waktu mulai. ----------
  const BUNYI = {
    tombol(t) { kayu(t, 760, 0.2, 0.06); }, geser(t) { kayu(t, 1500, 0.05, 0.025); },
    kartu(t, sisi = 0) { desir(t, 900, 3600, 0.16, 0.38, { sisi, naik: 0.05 }); }, taruh(t) { desir(t, 2300, 700, 0.05, 0.75, { q: 0.8, naik: 0.001 }); dug(t, 0.3, 210); }, ambil(t, sisi = 0) { desir(t, 3200, 1100, 0.13, 0.36, { sisi, naik: 0.03 }); kayu(t + 0.12, 420, 0.1, 0.03, { sisi }); },
    kocok(t) { for (let i = 0; i < 9; i++) desir(t + i * 0.045 + acak() * 0.012, 2600, 1500, 0.03, 0.55, { q: 1, naik: 0.002, sisi: sela(-0.3, 0.3) }); }, salah(t) { for (const [d, f] of [[0, 330], [0.12, 247]]) { nada(t + d, f, f * 0.7, 0.16, 0.22, { jenis: 'triangle' }); nada(t + d, f * 2, f * 1.5, 0.09, 0.13, { jenis: 'triangle' }); } },
    giliran(t) { kayu(t, 520, 0.42, 0.13, { basah: 0.25 }); kayu(t + 0.15, 660, 0.36, 0.14, { basah: 0.25 }); },
    warna(t) { [1, 3, 5].forEach((n, i) => logam(t + i * 0.06, pelog(n, 1), 0.12, 0.5, efek)); },
    kliwon(t, siapa = 'pemain') { redam(1.4); gong(t, 0.36, efek); const f = { pemain: 640, kunti: 700, wowo: 210, poci: 470, tuyul: 860 }[siapa]; kayu(t, f, 0.4, 0.12, { basah: 0.3 }); kayu(t + 0.13, f * 1.34, 0.44, 0.16, { basah: 0.3 }); vokal(t, f * 0.62, f * 0.6, 0.12, 0.42, HI, { basah: 0.2 }); vokal(t + 0.14, f * 0.84, f * 0.7, 0.3, 0.5, AH, { basah: 0.25 }); },
    pergoki(t) { redam(0.9); for (const [d, n] of [[0, 6], [0.09, 5], [0.18, 6]]) logam(t + d, pelog(n, 1), 0.17, 0.35, efek); dug(t + 0.28, 0.5, 170); },
    lompat(t, sisi = 0) { nada(t, 170, 520, 0.2, 0.32, { sisi }); nada(t + 0.2, 480, 150, 0.17, 0.24, { sisi }); dug(t + 0.4, 0.45, 120, { sisi }); }, balik(t) { nada(t, 320, 860, 0.24, 0.17, { jenis: 'triangle', basah: 0.2 }); nada(t + 0.22, 860, 300, 0.3, 0.17, { jenis: 'triangle', basah: 0.2 }); },
    // Geraman Om Wowo makin rendah dan panjang kalau utangnya makin banyak.
    utang(t, n = 2) { const l = 0.35 + Math.min(0.7, n * 0.05), f = Math.max(46, 92 - n * 4); redam(l + 0.3, 0.4); const o = c.createOscillator(), a = c.createGain(), v = c.createOscillator(), vg = c.createGain(), b = c.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 1.2, t); o.frequency.exponentialRampToValueAtTime(f * 0.8, t + l); v.frequency.value = 27; vg.gain.value = 0.45; a.gain.value = 0.55; v.connect(vg).connect(a.gain); b.type = 'lowpass'; b.frequency.value = 1000; b.Q.value = 1.4; o.connect(a).connect(b); salur(b, t, 0.62, 0.05, l, { basah: 0.12 }); for (const x of [o, v]) { x.start(t); x.stop(t + l + 0.15); } for (let i = 0; i < Math.min(6, Math.ceil(n / 2)); i++) kayu(t + i * 0.07, 240 + i * 60, 0.24, 0.06); },
    gebrak(t) { redam(1); dug(t, 0.95, 120); desir(t, 420, 160, 0.2, 0.6, { jenis: 'lowpass', q: 0.7, naik: 0.001 }); desir(t, 1500, 500, 0.09, 1.1, { q: 0.7, naik: 0.001 }); kayu(t, 380, 0.5, 0.07); for (let i = 0; i < 7; i++) logam(t + 0.05 + i * 0.05 + acak() * 0.02, sela(1400, 2600), 0.08 * (1 - i / 8), 0.12, efek, sela(-0.6, 0.6)); },
    // tingkat 4: jauh, keras, dan bergema. tingkat 1: berbisik pelan di telinga.
    hihi(t, tingkat = 4, sisi = 0) {
      if (tingkat <= 1) { for (let i = 0; i < 3; i++) vokal(t + i * 0.3, 300, 280, 0.17, 0.26, HI, { bisik: 1, sisi: 0.7 }); return; }
      const n = [0, 0, 4, 6, 8][tingkat], kuat = [0, 0, 0.85, 0.76, 0.95][tingkat], basah = [0, 0, 0.1, 0.3, 0.55][tingkat]; redam(n * 0.13 + 0.3, 0.3); let q = t; for (let i = 0; i < n; i++) { const a = i / n, f = 820 * (1 - 0.42 * a) * sela(0.97, 1.03), l = i ? 0.085 : 0.26; vokal(q, f * 1.06, f * 0.88, l, kuat * (1 - 0.35 * a), HI, { sisi: sisi || (tingkat === 2 ? 0.45 : 0), basah, bisik: tingkat === 2 ? 0.35 : 0.05 }); q += l + 0.045 + a * 0.03; }
    },
    kaget(t) { redam(2.2, 0.05); for (const f of [523, 554, 740, 784, 1047]) nada(t, f * 1.5, f, 0.75, 0.075, { jenis: 'sawtooth', naik: 0.006, basah: 0.3 }); desir(t, 5200, 900, 0.4, 0.3, { q: 0.6, naik: 0.003, basah: 0.2 }); dug(t, 0.95, 95); BUNYI.hihi(t + 0.35, 4); },
    padam(t) { redam(4, 0.06); kayu(t, 300, 0.5, 0.05); desir(t, 1800, 500, 0.03, 0.4, { naik: 0.001 }); nada(t + 0.02, 120, 38, 0.6, 0.3, { jenis: 'triangle' }); }, nyala(t) { kayu(t, 460, 0.5, 0.05); [1, 3, 5].forEach((n, i) => logam(t + 0.05 + i * 0.05, pelog(n, 1), 0.08, 0.5, efek)); },
    bisik(t) { const sisi = acak() < 0.5 ? -0.85 : 0.85, n = 3 + Math.floor(acak() * 4); for (let i = 0; i < n; i++) vokal(t + i * sela(0.12, 0.17), 200, 200, sela(0.07, 0.13), 0.24, [HI, AH, UH][Math.floor(acak() * 3)], { bisik: 1, sisi }); }, detak(t) { for (const [d, k] of [[0, 1], [0.17, 0.62]]) { dug(t + d, 0.5 * k, 74); nada(t + d, 420, 170, 0.05, 0.34 * k, { jenis: 'triangle', naik: 0.002 }); desir(t + d, 700, 400, 0.03, 0.3 * k, { q: 0.9, naik: 0.002 }); } },
    ngintip(t) { redam(0.8, 0.1); nada(t, 700, 1500, 0.1, 0.2, { jenis: 'square', basah: 0.2 }); BUNYI.hihi(t + 0.1, 3); },
    rasuk(t) { redam(1.4, 0.2); for (const s of [-1, 1]) nada(t, 240 * (1 + s * 0.02), 940, 0.9, 0.12, { jenis: 'triangle', sisi: s * 0.7, naik: 0.2, basah: 0.4 }); for (let i = 0; i < 5; i++) vokal(t + i * 0.12, 170 + i * 45, 210 + i * 45, 0.11, 0.09, UH, { sisi: i % 2 ? 0.6 : -0.6, basah: 0.4 }); }, sadar(t) { nada(t, 900, 210, 0.32, 0.16, { jenis: 'triangle', basah: 0.2 }); kayu(t + 0.3, 540, 0.24, 0.06); },
    jelangkung(t) { redam(1.8, 0.25); let q = t; for (let i = 0; i < 15; i++) { kayu(q, sela(300, 720), 0.26, 0.05, { sisi: sela(-0.5, 0.5), basah: 0.15 }); q += 0.035 + i * 0.006; } [6, 4, 3].forEach((n, i) => logam(t + 0.15 + i * 0.14, pelog(n), 0.12, 0.9, efek)); },
    nyolong(t) { redam(1); for (let i = 0; i < 4; i++) kayu(t + i * 0.09, 300 + i * 40, 0.24, 0.04, { sisi: -0.5 + i * 0.33 }); nada(t + 0.36, 420, 1250, 0.16, 0.2, { jenis: 'triangle' }); [6, 5, 6].forEach((n, i) => logam(t + 0.52 + i * 0.07, pelog(n, 2), 0.13, 0.35, efek, 0.3)); },
    sedekah(t) { [1, 3, 5, 6].forEach((n, i) => logam(t + i * 0.07, pelog(n, 1), 0.12, 0.6, efek)); }, senter(t) { kayu(t, 1200, 0.3, 0.03); nada(t + 0.02, 500, 1100, 0.18, 0.08, { basah: 0.2 }); },
    menang(t) { redam(3.4, 0); gong(t, 0.42, efek); [1, 2, 3, 5, 6, 5, 6, 1].forEach((n, i) => { const q = t + i * 0.13; logam(q, pelog(n, i === 7 ? 2 : 1), 0.2, i === 7 ? 1.8 : 0.5, efek); logam(q, pelog(n, i === 7 ? 1 : 0), 0.15, 0.6, efek); }); gong(t + 0.91, 0.5, efek); },
    kalah(t) { redam(3, 0); [6, 5, 3, 2, 1].forEach((n, i) => logam(t + i * 0.22, pelog(n), 0.2, 0.9, efek)); gong(t + 1.15, 0.42, efek); nada(t + 1.2, 200, 88, 0.7, 0.12, { jenis: 'triangle' }); },
    // Gumaman pendek saat balon kata muncul, sesuai watak masing-masing.
    bicara(t, siapa, sisi = 0) { const [f, ruang, l, keras] = { kunti: [560, HI, 0.075, 0.34], wowo: [96, UH, 0.12, 0.62], poci: [300, UH, 0.07, 0.34], tuyul: [720, AH, 0.055, 0.32] }[siapa], n = 3 + Math.floor(acak() * 3); let q = t; for (let i = 0; i < n; i++) { const g = f * sela(0.86, 1.2); vokal(q, g, g * sela(0.9, 1.1), l * sela(0.8, 1.3), keras, acak() < 0.6 ? ruang : AH, { sisi, basah: 0.06, desah: 0.25 }); q += l + sela(0.02, 0.05); } },
  };

  // ---------- Musik dan suara malam ----------
  function mainkan(L, i, t) {
    const a = urai(L.saron[i]), b = urai(L.bonang[i] || '.'), s = urai(L.suling[i] || '.'), k = L.kendang[i]; if (a) logam(t, a, 0.2, 0.9, musik, -0.2); if (b) logam(t, b, 0.07, 0.4, musik, 0.35); if (!i) gong(t, 0.3); else if (i === 16) gong(t, 0.13);
    if (s) { const o = nada(t, s, s, L.tempo * 4.4, 0.07, { naik: 0.12, ke: undefined }); const v = c.createOscillator(), g = c.createGain(); v.frequency.value = 5.2; g.gain.value = s * 0.012; v.connect(g).connect(o.frequency); v.start(t); v.stop(t + L.tempo * 4.4 + 0.2); desir(t, s * 2, s * 2, L.tempo * 4, 0.02, { q: 6, naik: 0.12 }); }
    if (k === 'd') nada(t, 150, 72, 0.17, 0.2, { ke: musik }); if (k === 't') { nada(t, 330, 290, 0.05, 0.09, { ke: musik }); desir(t, 1900, 1500, 0.03, 0.08, { ke: musik, naik: 0.001 }); }
  }
  function jangkrik(t) { const f = sela(4100, 4700), sisi = sela(-0.8, 0.8), kali = 2 + Math.floor(acak() * 3); for (let j = 0; j < kali; j++) for (let i = 0; i < 3; i++) nada(t + j * 0.2 + i * 0.034, f, f * 0.985, 0.018, 0.014 * serangga, { naik: 0.006, sisi }); }
  function jadwal() {
    if (!siap() || !lagu) return; const L = LAGU[lagu], t = c.currentTime; if (berikut < t) berikut = t + 0.06; while (berikut < t + 0.4) { mainkan(L, langkah, berikut); berikut += L.tempo * (suasana.tegang ? 0.88 : 1) * (langkah % 2 ? 0.95 : 1.05); langkah = (langkah + 1) % L.saron.length; }
    if (berikutSerangga < t) { jangkrik(t + 0.05); berikutSerangga = t + sela(0.7, 2.2); }
  }
  function dengungkan(f) { if (dengung) { const d = dengung; d.g.gain.setTargetAtTime(0.0001, c.currentTime, 0.4); d.o.forEach((o) => o.stop(c.currentTime + 2)); dengung = null; } if (!f) return; const g = c.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(0.05, c.currentTime, 1.2); g.connect(saring); dengung = { g, o: [f, f * 1.007, f * 1.5].map((x) => { const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = x; o.connect(g); o.start(); return o; }) }; }
  let suasana = { gelap: 0, dekat: 0, tegang: 0 };
  const aturSaring = () => { if (c && lagu) saring.frequency.setTargetAtTime(suasana.gelap ? 520 : suasana.dekat ? 1500 : LAGU[lagu].saring, c.currentTime, 0.25); };

  return {
    // Panggil dari ketukan pemain, karena browser baru mengizinkan suara sesudah itu.
    hidupkan() { if (!nyala || dijeda) return; if (!c && !bangun()) return; if (c.state !== 'running' && !uji) c.resume?.().catch(() => {}); detik ??= setInterval(jadwal, 110); },
    get nyala() { return nyala; }, atur(ya) { nyala = ya; if (!ya) c?.suspend?.().catch(() => {}); else this.hidupkan(); },
    jeda(ya) { dijeda = ya; if (!c || uji) return; if (ya) c.suspend().catch(() => {}); else if (nyala) c.resume().catch(() => {}); },
    bunyi(nama, ...isi) { if (!siap()) return; try { BUNYI[nama](c.currentTime + 0.004, ...isi); } catch { /* suara yang gagal tidak boleh menghentikan permainan */ } },
    musik(nama) { if (lagu === nama) return; lagu = nama; langkah = 0; if (!c) return; berikut = 0; if (nama) { kerasMusik.gain.setTargetAtTime(LAGU[nama].kuat, c.currentTime, 0.4); aturSaring(); } dengungkan(nama && LAGU[nama].dengung); },
    suasana(ubah) { if (Object.keys(ubah).every((n) => suasana[n] === ubah[n])) return; suasana = { ...suasana, ...ubah }; aturSaring(); }, daftar: Object.keys(BUNYI), lagu: LAGU,
    uji: { BUNYI, mainkan: (nama, lama) => { const L = LAGU[nama]; for (let i = 0, t = 0.05; t < lama; i = (i + 1) % L.saron.length, t += L.tempo) mainkan(L, i, t); }, jangkrik, bangun },
  };
}
