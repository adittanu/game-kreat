// Suara di bulan dan bajajnya, dibuat dari kode. Susunannya sama dengan suara kegiatan dari dekat, dan dipasang selama pemain terbang atau ada di bulan.
import { meong } from '../mancing/suara.js'; const { random, max, min } = Math;
/** Knalpot bajaj: letupan yang makin rapat dan tinggi waktu naik, dan sebaliknya waktu turun. */
const knalpot = (nada, desis, t, lama, naik) => { let w = 0, i = 0; while (w < lama) { const q = naik ? w / lama : 1 - w / lama, k = 0.35 + 0.65 * (naik ? min(1, q * 2.4) * (1 - max(0, q - 0.55) * 1.7) : min(1, q * 1.6 + 0.2)), f = 92 + 175 * q * q + (i % 3 ? 0 : 18); nada(f * 2.4, t + w, 0.05, { jenis: 'square', kuat: 0.15 * k, ke: f * 1.1 }); if (i % 2) desis(t + w, 0.035, { f: 1100 + 900 * q, q: 0.8, kuat: 0.34 * k }); w += 0.082 - 0.044 * q + random() * 0.006; i++; } };
const dentang = (nada, desis, t, f, kuat = 1) => { for (const [k, v, l] of [[1, 0.3, 0.34], [2.76, 0.2, 0.2], [5.4, 0.1, 0.1]]) nada(f * k, t, l, { jenis: 'triangle', kuat: v * kuat }); desis(t, 0.03, { f: 4200, q: 0.8, kuat: 0.6 * kuat }); };
export const efek = ({ nada, desis, kalimba, angklung, naik }) => ({
  bajajNaik: (t) => { for (let i = 0; i < 3; i++) { nada(210, t + i * 0.1, 0.07, { jenis: 'square', kuat: 0.12, ke: 150 }); desis(t + i * 0.1, 0.05, { f: 700, q: 0.8, kuat: 0.4 }); } knalpot(nada, desis, t + 0.32, 1.5, true); desis(t + 0.6, 1.3, { f: 500, ke: 3800, q: 0.7, kuat: 0.5, serang: 0.7 }); },
  bajajTurun: (t) => { knalpot(nada, desis, t, 1.35, false); desis(t, 1.2, { f: 2600, ke: 420, q: 0.7, kuat: 0.4, serang: 0.15 }); },
  mendarat: (t) => { nada(170, t, 0.2, { jenis: 'triangle', kuat: 0.7, ke: 62 }); desis(t, 0.5, { f: 900, ke: 300, q: 0.6, kuat: 0.8, serang: 0.02 }); [0, 2, 4, 7].forEach((k, i) => kalimba(naik(k, 1), t + 0.2 + i * 0.11, 0.18)); },
  langkah: (t) => { desis(t, 0.09, { f: 460 + random() * 180, q: 0.8, kuat: 0.6, serang: 0.012 }); },
  /** Beliung yang memantul dari batu yang terlalu keras. */
  keras: (t) => { dentang(nada, desis, t, 1180, 1); nada(240, t, 0.1, { jenis: 'triangle', kuat: 0.4, ke: 130 }); nada(1500, t + 0.09, 0.3, { jenis: 'triangle', kuat: 0.08, ke: 1720 }); },
  /** Bijih yang jatuh ke tas. n: 0 tembaga, 1 perak, 2 kristal. */
  bijih: (t, n = 0) => { [[0, 2], [2, 4], [4, 6, 8]][n].forEach((k, i) => { kalimba(naik(k, 1) * (n === 2 ? 1.5 : 1), t + i * 0.08, 0.26); nada(naik(k, 1) * 3, t + i * 0.08, 0.14 + n * 0.1, { kuat: 0.08 }); }); },
  /** Palu Ucup di paronnya, sambil lalu. */
  ketok: (t) => dentang(nada, desis, t, 880 + random() * 60, 0.7),
  tempa: (t) => { [0, 0.24, 0.48].forEach((w, i) => { dentang(nada, desis, t + w, 820 + i * 90, 0.9); nada(200, t + w, 0.12, { jenis: 'triangle', kuat: 0.5, ke: 84 }); }); desis(t + 0.74, 0.5, { f: 5200, ke: 2400, q: 0.6, kuat: 0.4, serang: 0.02 }); [0, 2, 4, 5, 7].forEach((k, i) => angklung(naik(k, 1), t + 0.84 + i * 0.09, 0.18, undefined, i === 4 ? 8 : 3)); },
  meteor: (t) => { nada(2300, t, 1.45, { kuat: 0.16, ke: 520, serang: 0.25 }); nada(2330, t, 1.45, { jenis: 'triangle', kuat: 0.08, ke: 500, serang: 0.25 }); desis(t, 1.45, { f: 3600, ke: 900, q: 0.9, kuat: 0.4, serang: 0.8 }); },
  meteorJatuh: (t) => { nada(210, t, 0.6, { jenis: 'triangle', kuat: 0.9, ke: 40 }); desis(t, 0.8, { f: 1400, ke: 220, q: 0.5, kuat: 1.2 }); for (let i = 0; i < 9; i++) desis(t + 0.16 + random() * 0.55, 0.03, { f: 1500 + random() * 1500, q: 1.2, kuat: 0.5 }); },
  kucing: (t) => { meong(nada, t, 640, 960, 720, 0.42, 0.18); [3, 5, 7].forEach((k, i) => kalimba(naik(k, 1), t + 0.36 + i * 0.08, 0.18)); },
  namaBulan: (t) => { [0, 1, 4, 6].forEach((k, i) => kalimba(naik(k, 1), t + i * 0.16, 0.22)); nada(naik(6, 1), t + 0.6, 0.9, { kuat: 0.1, serang: 0.2 }); },
});
export const SASARAN = { bajajNaik: -20, bajajTurun: -22, mendarat: -20, langkah: -35, keras: -20, bijih: -21, ketok: -27, tempa: -18, meteor: -23, meteorJatuh: -18, kucing: -20, namaBulan: -20 };
export const KERAS = { tempa: 1.2, meteorJatuh: 1.19, bajajNaik: 1, kucing: 0.98, namaBulan: 0.85, mendarat: 0.99, keras: 1.83, bijih: 0.7, bajajTurun: 0.84, meteor: 0.86, ketok: 1.06, langkah: 2.06 };
export const TERUS = {}, SASARAN_TERUS = {}, SASARAN_LAGU = -31;
/* Musik bulan: petikan kacapi yang jarang di tangga nada degung, dan suling yang sesekali menyahut. Karangan sendiri, enam belas birama lalu berulang. Angkanya setengah nada dari E. */
const D = { a: 0, b: 1, c: 3, d: 7, e: 8, A: 12, B: 13, C: 15, D: 19, E: 20 }, KACAPI = ['a...d...', 'c.d.e...', 'A...e.d.', 'c.......', 'a...c...', 'd.e.A...', 'C...B.A.', 'e.......', 'd...A...', 'B.A.e...', 'd...c.d.', 'a.......', 'c...d...', 'e.d.c...', 'b.c.a...', '........'], BAS = [0, 0, -4, -5, 0, -4, 3, -4, -5, 1, -5, 0, -9, -4, 1, 0], SULING = { 3: [[2, 'A', 5], [6, 'B', 4]], 7: [[2, 'D', 6]], 11: [[2, 'C', 3], [4, 'B', 3], [6, 'A', 5]], 15: [[0, 'E', 4], [3, 'D', 7]] };
/** alat: lihat gantiLagu() di ../suara.js. */
export const LAGU = ({ nada, tujuan }) => {
  const f = (s, o = 0) => 329.63 * 2 ** (s / 12 + o), petik = (s, t, kuat) => { nada(s, t, 0.95, { jenis: 'triangle', kuat, tujuan }); nada(s * 2.01, t, 0.4, { kuat: kuat * 0.4, tujuan }); nada(s * 3, t, 0.12, { kuat: kuat * 0.22, tujuan }); }, tiup = (s, t, lama) => { let w = 0; while (w < lama) { const k = min(1, w / 0.2) * min(1, (lama - w) / 0.3); nada(s * (1 + 0.006 * Math.sin(w * 32)), t + w, 0.13, { kuat: 0.06 * k + 0.0005, serang: 0.06, tujuan }); w += 0.09; } };
  return (t, i) => { const b = Math.floor(i / 8) % 16, k = i % 8, h = KACAPI[b][k]; if (h !== '.') { petik(f(D[h]), t, 0.2); petik(f(D[h]), t + 0.31, 0.055); } if (k === 0) petik(f(BAS[b], -1), t, 0.17); if (k === 4 && b % 2 === 0) petik(f(BAS[b] + 7, -1), t, 0.09); for (const [di, n, lama] of SULING[b] || []) if (di === k) tiup(f(D[n]), t, lama * 0.3125); };
};
