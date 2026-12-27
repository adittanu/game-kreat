// Semua suara dibuat langsung di browser: musik tiap stage dengan kendang, plus efek suara.
// nada: tangga nada dalam setengah nada. dasar: nada terendah (Hz). ketuk: lama satu ketukan (detik).
const _ = null, SLENDRO = [0, 2.4, 4.8, 7.2, 9.6];
const MUSIK = {
  kebun: { nada: SLENDRO, dasar: 262, ketuk: 0.155, kendang: 'D..tD.t.D..tD.tt',
    lagu: [0, _, 2, 3, _, 2, 4, _, 5, _, 4, 2, 3, _, 1, _, 0, _, 3, 4, _, 5, 7, _, 5, 4, _, 3, 2, 1, _, _] },
  hutan: { nada: SLENDRO, dasar: 220, ketuk: 0.146, kendang: 'D.tD..t.D.tDt.t.',
    lagu: [0, _, 0, 3, _, 2, _, 1, 2, _, 2, 5, _, 4, 3, _, 0, _, 0, 3, _, 4, 5, _, 7, 5, _, 4, 3, _, 1, _] },
  pantai: { nada: [0, 2, 4, 7, 9], dasar: 294, ketuk: 0.158, kendang: 'D..tt.D.D..t.tt.',
    lagu: [4, _, _, 3, _, 2, 3, _, 4, _, 5, _, 7, _, _, _, 5, _, _, 4, _, 3, 4, _, 2, _, 3, _, 0, _, _, _] },
  kawah: { nada: [0, 1, 3, 7, 8], dasar: 196, ketuk: 0.128, kendang: 'DtD.DttDDtD.Dttt',
    lagu: [0, 0, _, 1, 0, _, 3, _, 0, 0, _, 4, 3, _, 1, _, 5, 5, _, 6, 5, _, 4, _, 3, 4, 3, _, 1, _, 0, _] },
};

const KERAS = 1.4;   // volume keseluruhan. Bagian paling ramai memuncak di sekitar 0,8 dari batas 1.

export function createAudio(muted) {
  let ctx, master, music, noise, timer, beat = 0, next = 0, run = 0, last = 0, m = MUSIK.kebun, bahaya = false;
  const hz = (n, k = m) => k.dasar * 2 ** ((k.nada[((n % 5) + 5) % 5] + 12 * Math.floor(n / 5)) / 12);

  function init() {
    if (ctx) { ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = muted ? 0 : KERAS; master.connect(ctx.destination);
    music = ctx.createGain(); music.gain.value = 0; music.connect(master);
    noise = ctx.createBuffer(1, ctx.sampleRate / 2, ctx.sampleRate);
    const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    ctx.resume?.();
  }
  function tone(f, t, len, vol, { type = 'sine', to = f, out = master } = {}) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + len);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function hiss(t, len, vol, f, to = f, out = master) {
    const s = ctx.createBufferSource(), b = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = noise; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + len);
  }
  // Kentongan bambu: tanda Pak Tani mendekat.
  function tok(t, f = 640, vol = 0.3, out = master) { tone(f, t, 0.09, vol, { type: 'triangle', to: f * 0.86, out }); hiss(t, 0.025, vol * 0.5, 1800, 1800, out); }

  function schedule() {
    if (next < ctx.currentTime) next = ctx.currentTime + 0.05;
    while (next < ctx.currentTime + 0.25) {
      const n = m.lagu[beat % m.lagu.length], k = m.kendang[beat % m.kendang.length];
      if (n !== null) { tone(hz(n), next, 0.5, 0.16, { out: music }); tone(hz(n) * 2.76, next, 0.16, 0.035, { out: music }); }
      if (beat % 8 === 0) tone(hz(n ?? 0) / 4, next, 0.7, 0.2, { type: 'triangle', out: music });
      if (k === 'D') tone(150, next, 0.17, 0.4, { to: 58, out: music });
      if (k === 't') { tone(330, next, 0.07, 0.13, { to: 210, out: music }); hiss(next, 0.03, 0.07, 2400, 2400, music); }
      if (bahaya && beat % 4 !== 3) tok(next, beat % 4 ? 560 : 700, 0.22, music);
      beat++; next += m.ketuk * (bahaya ? 0.88 : 1);
    }
  }
  const tangga = (daftar, t, jeda, len, vol) => daftar.forEach((n, i) => tone(hz(n), t + i * jeda, len, vol, { type: 'triangle' }));
  const fx = {
    geser: (t) => hiss(t, 0.11, 0.2, 700, 1700),
    lompat: (t) => tone(310, t, 0.2, 0.2, { type: 'triangle', to: 720 }),
    runduk: (t) => hiss(t, 0.22, 0.28, 1500, 350),
    mendarat: (t) => tone(120, t, 0.08, 0.22, { to: 60 }),
    // Koin beruntun terdengar makin tinggi.
    koin: (t) => { run = t - last < 0.5 ? Math.min(run + 1, 9) : 0; last = t; const f = 988 * 2 ** (SLENDRO[run % 5] / 12 + Math.floor(run / 5)); tone(f, t, 0.07, 0.1, { type: 'square' }); tone(f * 1.335, t + 0.055, 0.2, 0.09, { type: 'square' }); },
    sandung: (t) => { hiss(t, 0.2, 0.6, 700, 140); tone(210, t, 0.22, 0.42, { to: 60 }); for (let i = 0; i < 5; i++) tok(t + 0.16 + i * 0.1, i % 2 ? 560 : 700); },
    susul: (t) => [0, 0.11, 0.22].forEach((d, i) => tok(t + d, i % 2 ? 560 : 700, 0.2)),
    lolos: (t) => tangga([5, 7], t, 0.09, 0.2, 0.12),
    tertangkap: (t) => { hiss(t + 0.12, 0.3, 0.45, 2600, 300); hiss(t + 0.42, 0.2, 0.7, 500, 110); tone(170, t + 0.42, 0.3, 0.5, { to: 45 }); [4, 3, 1, 0].forEach((n, i) => tone(hz(n) / 2, t + 0.75 + i * 0.17, 0.3, 0.17, { type: 'triangle' })); },
    sampai: (t) => { tangga([0, 2, 4, 5, 7, 9, 10], t, 0.085, 0.4, 0.18); hiss(t + 0.5, 0.45, 0.18, 6000, 3000); [150, 150, 150].forEach((f, i) => tone(f, t + 0.6 + i * 0.13, 0.17, 0.4, { to: 58 })); },
    bintang: (t) => { tone(1318, t, 0.12, 0.14, { type: 'triangle' }); tone(1976, t + 0.07, 0.3, 0.12, { type: 'triangle' }); },
    buka: (t) => { tangga([5, 7, 9, 10, 12], t, 0.07, 0.35, 0.16); hiss(t, 0.35, 0.12, 3000, 7000); },
    pilih: (t) => tone(520, t, 0.07, 0.12, { type: 'triangle', to: 700 }),
  };
  return {
    init,
    play(n) { if (ctx && ctx.state === 'running') fx[n]?.(ctx.currentTime); },
    stage(id) { m = MUSIK[id]; beat = 0; },
    bahaya(on) { bahaya = on; },
    music(on) {
      if (!ctx) return;
      clearInterval(timer);
      music.gain.setTargetAtTime(on ? 0.55 : 0, ctx.currentTime, 0.08);
      if (on) { next = 0; timer = setInterval(schedule, 60); schedule(); }
    },
    mute(m) { muted = m; if (ctx) master.gain.setTargetAtTime(m ? 0 : KERAS, ctx.currentTime, 0.02); },
    get state() { return ctx?.state; },
  };
}
