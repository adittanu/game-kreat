// Jam tiruan, disuntikkan sebelum gamenya dimuat. Waktu hanya maju kalau perekam memintanya, jadi rekamannya mulus di mesin selambat apa pun.
// Suara ikut jam yang sama: semua nada dijadwalkan ke satu OfflineAudioContext, lalu dirender sekaligus di akhir.
(() => {
  const o = window.__opsi || {}, asliDate = Date, MULAI = asliDate.now(), LAJU = 48000, PANJANG = o.panjangSuara || 120;
  let kini = 0, id = 1, dariJeda = false, benih = (o.benih || 7) >>> 0; const jadwal = new Map(), bingkai = new Map(), animasi = new Map();
  Math.random = () => { benih = (benih + 0x6d2b79f5) >>> 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  performance.now = () => kini;
  window.Date = class extends asliDate { constructor(...a) { a.length ? super(...a) : super(MULAI + kini); } static now() { return MULAI + kini; } };
  window.requestAnimationFrame = (f) => { bingkai.set(id, f); return id++; }; window.cancelAnimationFrame = (n) => bingkai.delete(n);
  window.setTimeout = (f, ms = 0, ...a) => { jadwal.set(id, { t: kini + Math.max(0, +ms || 0), f, a }); return id++; };
  window.setInterval = (f, ms = 0, ...a) => { const j = Math.max(4, +ms || 0); jadwal.set(id, { t: kini + j, f, a, j }); return id++; };
  window.clearTimeout = window.clearInterval = (n) => jadwal.delete(n);

  // ---------- Suara ----------
  // Semua gamenya menjadwalkan musik dan suasana lewat setInterval, sedangkan efeknya langsung. Itu dipakai untuk memisahkan keduanya: o.suara = 'efek', 'musik', atau 'semua'.
  const konteks = []; const Asli = window.OfflineAudioContext, waktu = (c) => (c.__mulai === undefined ? 0 : (kini - c.__mulai) / 1000);
  window.AudioContext = window.webkitAudioContext = function () { const c = new Asli(2, LAJU * PANJANG, LAJU); c.__mulai = kini; Object.defineProperty(c, 'currentTime', { get: () => waktu(c) }); Object.defineProperty(c, 'state', { get: () => 'running' }); c.resume = c.suspend = c.close = async () => {}; konteks.push(c); return c; };
  const P = AudioParam.prototype, nilai = Object.getOwnPropertyDescriptor(P, 'value'), pemilik = new WeakMap();
  for (const n of Object.getOwnPropertyNames(BaseAudioContext.prototype).filter((n) => n.startsWith('create'))) { const f = BaseAudioContext.prototype[n]; BaseAudioContext.prototype[n] = function (...a) { const s = f.apply(this, a); if (s instanceof AudioNode) for (const k in s) { try { if (s[k] instanceof AudioParam) pemilik.set(s[k], this); } catch { /* bukan parameter */ } } return s; }; }
  Object.defineProperty(P, 'value', { get() { return nilai.get.call(this); }, set(v) { const c = pemilik.get(this), t = c ? waktu(c) : 0; if (t > 0 && c.__mulai !== undefined) { try { this.setValueAtTime(v, t); return; } catch { /* sedang ada lengkungan */ } } nilai.set.call(this, v); } });
  for (const K of [AudioScheduledSourceNode, AudioBufferSourceNode]) for (const n of ['start', 'stop']) { if (!Object.hasOwn(K.prototype, n)) continue; const f = K.prototype[n]; K.prototype[n] = function (t = 0, ...a) { if (n === 'start') { const m = o.suara || 'efek'; if ((m === 'efek' && dariJeda) || (m === 'musik' && !dariJeda && !this.loop) || (m !== 'musik' && window.__jam?.kosong && !this.loop)) { this.__bisu = true; return; } } if (this.__bisu) return; f.call(this, Math.max(t, waktu(this.context)), ...a); }; }

  // ---------- Animasi CSS ----------
  const majukan = (dt) => { for (const a of document.getAnimations()) { try { let t = animasi.get(a); if (t === undefined) { a.pause(); t = 0; animasi.set(a, 0); a.currentTime = 0; continue; } if (a.playState === 'finished') continue; t += dt * (a.__laju ?? 1); animasi.set(a, t); const habis = a.effect?.getComputedTiming().endTime ?? Infinity; if (t >= habis) { a.finish(); } else a.currentTime = t; } catch { /* animasi yang sudah dibuang */ } } };

  // Langkah yang tidak dipotret tidak perlu digambar ke layar. Tanpa GPU, itulah yang paling lama. Bayangan tetap digambar, karena ada game yang hanya memperbaruinya sesekali.
  for (const K of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) if (K) { const ikat = K.prototype.bindFramebuffer; K.prototype.bindFramebuffer = function (t, f) { this.__layar = !f; return ikat.call(this, t, f); }; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements']) { const f = K.prototype[n]; if (f) K.prototype[n] = function (...a) { if (!window.__jam.lewati || (this.__layar === false && !window.__jam.kosong)) f.apply(this, a); }; } }

  // Janji (promise) yang menunggu dijalankan sampai habis di antara dua langkah, seperti di browser biasa.
  const pipa = new MessageChannel(), tunggu = []; pipa.port1.onmessage = () => tunggu.shift()?.(); const lega = () => new Promise((r) => { tunggu.push(r); pipa.port2.postMessage(0); });
  window.__jam = {
    lewati: false, kosong: false,   // kosong: bayangannya pun tidak digambar, untuk melompat jauh ke depan
    // Maju n langkah. gambar: langkah terakhirnya digambar.
    async maju(n, dt, gambar) { for (let i = 0; i < n; i++) { this.lewati = !(gambar && i === n - 1); this.langkah(dt); await lega(); } this.lewati = false; },
    get kini() { return kini; },
    // Maju dt milidetik. Pewaktu dijalankan menurut urutannya, lalu satu bingkai gambar.
    langkah(dt) {
      window.__sebelum?.(dt); const akhir = kini + dt;
      for (let jaga = 0; jaga < 5000; jaga++) { let n = null, m = akhir; for (const [k, v] of jadwal) if (v.t <= m && (n === null || v.t < m)) { n = k; m = v.t; } if (n === null) break; const v = jadwal.get(n); kini = Math.max(kini, v.t); if (v.j) v.t += v.j; else jadwal.delete(n); dariJeda = !!v.j; try { typeof v.f === 'function' ? v.f(...v.a) : 0; } catch (e) { console.error('pewaktu', e); } dariJeda = false; }
      kini = akhir; const antre = [...bingkai.values()]; bingkai.clear(); for (const f of antre) { try { f(kini); } catch (e) { console.error('bingkai', e); } } majukan(dt);
    },
    async suara() { const h = []; for (const c of konteks) { const b = await c.startRendering(); h.push({ mulai: c.__mulai, b }); } if (!h.length) return null;
      const n = LAJU * PANJANG, x = new Float32Array(n * 2); for (const { mulai, b } of h) { const g = Math.round((mulai / 1000) * LAJU), L = b.getChannelData(0), R = b.getChannelData(1); for (let i = 0; i + g < n && i < b.length; i++) { x[(i + g) * 2] += L[i]; x[(i + g) * 2 + 1] += R[i]; } }
      const sampai = Math.min(n, Math.ceil((kini / 1000) * LAJU)), y = new Uint8Array(x.buffer, 0, sampai * 8); let s = ''; const bagian = []; for (let i = 0; i < y.length; i += 0x6000) { s = ''; for (let k = i; k < Math.min(y.length, i + 0x6000); k++) s += String.fromCharCode(y[k]); bagian.push(btoa(s)); } window.__pcm = bagian; return bagian.length; },
  };
})();
