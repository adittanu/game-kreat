// Orang tiruan yang bermain sebagai hantu, untuk menimbang angka dan mengetes. Gamenya sendiri tidak memuat berkas ini.
// Dia hanya memakai yang kelihatan dan terdengar oleh pemain: orang di depan matanya, tanda bunyi, firasat, dan tapak kaki yang baru lewat.
import { jurusHantu, kelihatan, kebunArah, leluasa, tawaranHantu } from './kendali.js'; import { ANGKA, cahayaDekat, ruang } from './aturan.js'; import { jarak } from './ruang.js'; import { acak } from './peta.js';
const { hypot, sin, cos, PI, atan2, min, abs } = Math;
export const MAHIR = { pemula: { reaksi: 0.5, jurus: 0.3, periksa: 0.2, lacak: 0.35, meleset: 0.3 }, biasa: { reaksi: 0.32, jurus: 0.6, periksa: 0.4, lacak: 0.65, meleset: 0.15 }, jago: { reaksi: 0.18, jurus: 0.9, periksa: 0.6, lacak: 0.9, meleset: 0.05 } };
export function buatPilot(sifat = 'biasa', benih = 1) {
  const S = MAHIR[sifat], r = acak(benih * 97 + 5); let jalur = null, tj = 0, buru = null, siap = 0, tuju = null, tl = 0, cek = [], jeda = 0, jj = 0, macet = 0, lama = null, tapak = [], tunggu = 0, dulu = '';
  const ikuti = (s, h, ke) => {
    const k = h.jenis === 'wowo' && h.mode !== 'samar' ? ruang(s).hantu : ruang(s).sopan; tj -= 0.05; if (k.lurus(h, ke)) jalur = null; else if (!jalur || tj <= 0 || hypot(jalur.ke.x - ke.x, jalur.ke.z - ke.z) > 1) { const c = k.cari(h, ke); jalur = c && { ...c, ke: { x: ke.x, z: ke.z } }; tj = 0.4; }
    if (jalur) while (jalur.titik.length > 1 && hypot(h.x - jalur.titik[0].x, h.z - jalur.titik[0].z) < 0.5) jalur.titik.shift(); const q = jalur ? jalur.titik[0] : ke, d = hypot(q.x - h.x, q.z - h.z); return d < 0.15 ? { x: 0, z: 0 } : { x: (q.x - h.x) / d, z: (q.z - h.z) / d };
  };
  return function pikir(s, dt) {
    const h = s.hantu, b = ruang(s), P = b.peta, A = ANGKA.manusia; jeda -= dt; jj -= dt; tl -= dt; tunggu -= dt; tapak = tapak.filter((q) => s.t - q.t < 6);
    for (const k of s.kejadian) { if (k.j === 'langkah' && k.lari && hypot(k.x - h.x, k.z - h.z) < 13) tapak.push({ x: k.x, z: k.z, t: s.t, o: k.o }); if (!buru && (k.j === 'terdengar' || k.j === 'napas' || k.j === 'firasat')) { tuju = { x: k.x, z: k.z, j: k.j }; tl = 12; if (k.j === 'napas') { const i = P.sembunyi.findIndex((o) => hypot(o.x - k.x, o.z - k.z) < 0.5); if (i >= 0) cek = [i]; } } if (k.j === 'hampa') cek.shift(); if (k.j === 'pergi') { buru = null; tuju = null; cek = []; } }
    if (h.mode !== dulu) { dulu = h.mode; jeda = S.reaksi * (0.6 + r() * 0.8); } const t = tawaranHantu(s), J = jurusHantu(s), lihat = kelihatan(s).filter((q) => abs(q.x - h.x) < 5.2 && abs(q.z - h.z) < 9); // selebar layar HP yang tegak
    if (h.mode === 'pisang') { // menunggu di dekat petromak. Kalau tidak ada yang datang, pindah kebun atau bangkit.
      if (t.ada && jeda <= 0) { jeda = 0.6; return { x: 0, z: 0, tekan: true }; } const jauh = lihat[0] && jarak(lihat[0], h); if (!lihat.length && tunggu <= 0) { const q = tuju || P.petromak[0], a = atan2(q.x - h.x, q.z - h.z), i = kebunArah(s, a); if (jarak(h, q) > 12 && i >= 0 && jarak(P.kebun[i], q) < jarak(h, q) - 5) return { x: sin(a), z: cos(a) }; return { x: 0, z: 0, jurus: true }; } if (jauh > 6.5 && tunggu <= 0) return { x: 0, z: 0, jurus: true }; return { x: 0, z: 0 };
    }
    if (h.mode === 'terbang' || h.mode === 'ancang') { const q = lihat[0] || buru || tuju; if (!q) return { x: 0, z: 0 }; const d = hypot(q.x - h.x, q.z - h.z); return { x: (q.x - h.x) / d, z: (q.z - h.z) / d, jurus: h.mode === 'terbang' && d < 2.2 && jeda <= 0 }; }
    if (h.mode === 'terjang' || h.mode === 'ancangTerjang') { const q = lihat[0]; if (!q) return { x: 0, z: 0 }; const d = jarak(h, q) || 1; return { x: (q.x + q.vx * 0.3 - h.x) / d, z: (q.z + q.vz * 0.3 - h.z) / d }; }
    if (!leluasa(h) && h.mode !== 'samar') return { x: 0, z: 0 };
    macet = lama && hypot(lama.x - h.x, lama.z - h.z) < dt * 0.5 ? macet + dt : 0; lama = { x: h.x, z: h.z }; if (macet > 0.9 && !t?.ada) { if (macet > 1.4) macet = 0; const a = r() * PI * 2; return { x: sin(a), z: cos(a) }; }
    if (lihat.length) { // sedang melihat orang
      const q = lihat.find((o) => o.no === buru?.no && o.kebal <= 0) || lihat.find((o) => o.kebal <= 0) || lihat[0]; siap = buru ? siap + dt : 0; buru = { no: q.no, x: q.x, z: q.z, vx: q.vx, vz: q.vz, t: s.t }; const d = jarak(h, q); cek = [];
      if (h.mode === 'samar') { if (t.ada && d < 2 && jeda <= 0) { jeda = 1; return { x: 0, z: 0, tekan: true }; } return ikuti(s, h, q); }
      const m = ikuti(s, h, { x: q.x + q.vx * 0.25, z: q.z + q.vz * 0.25 }), raih = h.jenis === 'pocong' ? 3 : h.jenis === 'wowo' ? 2 : 1.45; if (s.t < A.kunci) return d < 5 ? { x: 0, z: 0 } : m; if (t?.ada && t.i === q.no && d < raih * (1 - S.meleset * r()) && jeda <= 0 && q.kebal <= 0) { jeda = S.reaksi + 0.2; return { ...m, tekan: true }; }
      if (jj <= 0) { jj = 0.6; if (J?.siap && r() < S.jurus) { if (J.j === 'terjang' && d > 2.6 && d < 7.5 && q.lagi?.j !== 'sembunyi') return { x: (q.x - h.x) / d, z: (q.z - h.z) / d, jurus: true }; if (J.j === 'terbang' && d > 3 && (jalur ? jalur.panjang > d * 1.4 + 1.5 : d > 6) && !cahayaDekat(s, q.x, q.z, 4)) return { x: (q.x - h.x) / d, z: (q.z - h.z) / d, jurus: true }; } } return m;
    }
    if (buru) { // hilang dari pandangan: ikuti tapaknya, lalu periksa tempat sembunyi di dekat situ
      const baru = tapak.filter((q) => q.o === buru.no).at(-1); if (baru && r() < S.lacak) { buru.x = baru.x; buru.z = baru.z; if (s.t - baru.t < 1) buru.t = s.t; } if (s.t - buru.t < 3.5 && hypot(h.x - buru.x, h.z - buru.z) > 0.8) return ikuti(s, h, buru); cek = P.sembunyi.map((o, i) => [jarak(o, buru), i]).filter(([d, i]) => d < 5.5 && s.t - (h.diperiksa[i] ?? -99) > 15).sort((a, c) => a[0] - c[0]).slice(0, 2).map(([, i]) => i).filter(() => r() < S.periksa); buru = null; tuju = null; tl = 0;
    }
    if (cek.length) { const q = P.sembunyi[cek[0]]; if (t?.j === 'periksa' && t.i === cek[0] && jeda <= 0) { jeda = 0.4; return { x: 0, z: 0, tekan: true }; } if (jarak(h, q) < 1.7 && t?.j !== 'periksa') cek.shift(); return ikuti(s, h, { x: q.x + sin(q.hadap) * 0.95, z: q.z + cos(q.hadap) * 0.95 }); }
    if (jj <= 0) { jj = 1.5; if (J?.siap && r() < S.jurus * 0.6) { if (h.jenis === 'pocong' && tuju && (jarak(h, tuju) > 13 || P.petromak.some((l, i) => !s.lampu[i].nyala && jarak(l, h) < 4))) { tunggu = 9; return { x: 0, z: 0, jurus: true }; } if (J.j === 'nyamar' && h.jenis === 'wowo') return { x: 0, z: 0, jurus: true }; } }
    if (!tuju || tl <= 0 || hypot(h.x - tuju.x, h.z - tuju.z) < 1.8) { // berkeliling dari petromak ke petromak, atau menjaga kentongan
      const C = (s.siap ? P.kentongan : P.petromak.filter((l, i) => !s.lampu[i].nyala)).map((q) => ({ x: q.x, z: q.z, w: hypot(q.x - h.x, q.z - h.z) < 5 ? 0.1 : 1 + 8 / (4 + jarak(q, h)) })); let n = r() * C.reduce((a, c) => a + c.w, 0); tuju = C[0] || { x: 0, z: 0 }; for (const c of C) if ((n -= c.w) <= 0) { tuju = c; break; } tuju = { x: tuju.x + (r() - 0.5) * 2, z: tuju.z + 1 }; tl = 14;
    }
    return ikuti(s, h, tuju);
  };
}
/** Pasangan buatRegu untuk hantunya. Berpikir 20 kali sedetik, lalu menulis niatnya. */
export function pasangPilot(s, sifat = 'biasa', benih = s.benih) { const pikir = buatPilot(sifat, benih); let sela = 0; return (dt) => { if ((sela += dt) < 0.05 - 1e-6) return; const n = min(0.1, sela), h = s.hantu, d = h.niat, m = pikir(s, n); sela = 0; h.niat = { x: m.x || 0, z: m.z || 0, tekan: !!(m.tekan || d?.tekan), jurus: !!(m.jurus || d?.jurus) }; }; }
