// Suara cerita pembuka, dibuat dari kode. Susunannya sama dengan masak/suara.js. Sandal yang dilempar dan gumam tetangga memakai suara planetnya.
const { random } = Math;
/** Satu letupan mesin bajaj. */
const letup = ({ nada, desis }, t, f, kuat = 1) => { nada(f, t, 0.05, { jenis: 'triangle', kuat: 0.2 * kuat, ke: f * 0.6 }); nada(f * 6.2, t, 0.045, { jenis: 'square', kuat: 0.12 * kuat, ke: f * 4.2 }); desis(t, 0.045, { f: 1100 + random() * 300, ke: 650, q: 0.8, kuat: 0.7 * kuat }); };
export const efek = (A) => { const { nada, desis, kalimba, angklung, naik } = A, L = (...a) => letup(A, ...a); return {
  terbuka: (t) => { for (const [w, f] of [[0, 190], [0.07, 240], [0.16, 210], [0.23, 280]]) { nada(f, t + w, 0.09, { jenis: 'triangle', kuat: 0.5, ke: f * 0.5 }); desis(t + w, 0.08, { f: 850, ke: 480, q: 0.8, kuat: 0.8 }); } desis(t + 0.1, 0.5, { f: 3600, ke: 5200, q: 0.7, kuat: 0.2, serang: 0.05 }); [0, 2, 4, 7].forEach((n, i) => kalimba(naik(n, 1), t + 0.2 + i * 0.08, 0.24)); },
  suratNaik: (t) => { desis(t, 0.6, { f: 900, ke: 3600, q: 0.9, kuat: 0.5, serang: 0.16 }); for (let i = 0; i < 5; i++) desis(t + 0.35 + i * 0.07, 0.035, { f: 3400 + random() * 1800, q: 1.4, kuat: 0.4 }); },
  ambil: (t) => { for (const [w, f] of [[0, 2350], [0.05, 3140], [0.1, 2640], [0.19, 3520], [0.27, 2350], [0.38, 2960]]) nada(f, t + w, 0.12, { jenis: 'triangle', kuat: 0.2 }); [3, 5, 8].forEach((n, i) => kalimba(naik(n, 1), t + 0.12 + i * 0.09, 0.26)); },
  sobek: (t) => { for (let i = 0; i < 14; i++) desis(t + i * 0.042, 0.05, { f: 1500 + i * 190 + random() * 700, ke: 2600 + i * 160, q: 1.1, kuat: 0.75 }); desis(t + 0.55, 0.3, { f: 1100, ke: 600, q: 0.7, kuat: 0.5 }); },
  klik: (t) => { nada(1900, t, 0.03, { jenis: 'triangle', kuat: 0.4 }); nada(980, t + 0.03, 0.05, { jenis: 'triangle', kuat: 0.4, ke: 700 }); },
  batuk: (t, ke = 1) => { const n = ke === 1 ? 5 : 9; for (let i = 0; i < n; i++) L(t + i * 0.085 + (i > 4 ? 0.12 : 0), 118 - (i % 5) * 9, 1 - (i % 5) * 0.12); desis(t + n * 0.085 + 0.12, 0.35, { f: 1500, ke: 500, q: 0.7, kuat: 0.45, serang: 0.04 }); },
  nyala: (t) => { let w = 0; for (let i = 0; i < 15; i++) { L(t + w, 96 + i * 6, 1); w += 0.095 - i * 0.0042; } [2, 4, 7, 9].forEach((n, i) => kalimba(naik(n, 1), t + 0.35 + i * 0.08, 0.26)); },
  putt: (t, k = 1) => L(t, 92 + random() * 8, k),
  lepasLandas: (t) => { nada(170, t, 1.5, { jenis: 'triangle', kuat: 0.4, ke: 900, serang: 0.1 }); desis(t, 1.7, { f: 320, ke: 2100, q: 0.7, kuat: 1, serang: 0.5 }); for (let i = 0; i < 10; i++) nada(900 + random() * 700, t + 0.1 + i * 0.06, 0.03, { jenis: 'triangle', kuat: 0.12 }); },
  bintang: (t, n = 0) => { kalimba(naik(n, 1), t, 0.3); nada(naik(n, 2), t + 0.05, 0.16, { kuat: 0.14 }); },
  tumpah: (t) => { desis(t, 0.32, { f: 2600, ke: 700, q: 0.6, kuat: 1, serang: 0.01 }); for (let i = 0; i < 7; i++) { const f = 420 + random() * 500; nada(f, t + 0.1 + i * 0.06, 0.06, { kuat: 0.26, ke: f * 1.8 }); } nada(700, t, 0.1, { jenis: 'triangle', kuat: 0.4, ke: 420 }); },
  lambai: (t) => { nada(660, t, 0.2, { jenis: 'triangle', kuat: 0.3, ke: 990, serang: 0.03 }); nada(990, t + 0.22, 0.36, { jenis: 'triangle', kuat: 0.3, ke: 780, serang: 0.03 }); [5, 7, 9, 7].forEach((n, i) => kalimba(naik(n, 1), t + 0.5 + i * 0.12, 0.18)); },
  jatuh: (t) => { nada(210, t, 0.35, { jenis: 'triangle', kuat: 0.9, ke: 60 }); desis(t, 0.5, { f: 1000, ke: 320, q: 0.5, kuat: 1.4 }); for (const [w, f] of [[0.06, 720], [0.13, 1180], [0.21, 860], [0.32, 1420], [0.47, 980], [0.66, 1240]]) nada(f, t + w, 0.09, { jenis: 'triangle', kuat: 0.3 * (1 - w * 0.8), ke: f * 0.86 }); desis(t + 0.4, 0.9, { f: 2600, ke: 1200, q: 0.6, kuat: 0.35, serang: 0.1 }); },
  jepret: (t) => { desis(t, 0.03, { f: 3600, q: 1, kuat: 0.9 }); nada(1500, t, 0.03, { jenis: 'triangle', kuat: 0.35 }); desis(t + 0.09, 0.04, { f: 2400, q: 1, kuat: 0.8 }); nada(980, t + 0.09, 0.04, { jenis: 'triangle', kuat: 0.35 }); },
  tempel: (t) => { nada(260, t, 0.08, { jenis: 'triangle', kuat: 0.5, ke: 140 }); desis(t, 0.06, { f: 1300, ke: 700, q: 0.8, kuat: 0.7 }); desis(t + 0.14, 0.16, { f: 2800, ke: 4600, q: 1.2, kuat: 0.45, serang: 0.03 }); [4, 7].forEach((n, i) => kalimba(naik(n, 1), t + 0.2 + i * 0.09, 0.2)); },
  bukaHari: (t) => { [0, 2, 4, 5, 7].forEach((n, i) => angklung(naik(n, 1), t + i * 0.09, 0.18, undefined, 4)); },
}; };
export const SASARAN = { terbuka: -19, suratNaik: -26, ambil: -21, sobek: -20, klik: -25, batuk: -20, nyala: -18, putt: -33, lepasLandas: -20, bintang: -22, tumpah: -20, lambai: -21, jatuh: -17, jepret: -22, tempel: -23, bukaHari: -19 };
export const KERAS = { jatuh: 1.55, nyala: 0.81, bukaHari: 1.52, terbuka: 0.75, lepasLandas: 0.64, tumpah: 1.15, sobek: 1.21, ambil: 0.59, lambai: 0.79, batuk: 1.87, jepret: 1.58, bintang: 0.86, tempel: 0.69, klik: 1.89, suratNaik: 0.73, putt: 2.16 };
/** hujan: di balik jendela. lakban: selotip yang sedang ditarik. angin: waktu terbang. */
export const TERUS = { hujan: { f: 2300, q: 0.5, jenis: 'bandpass', keras: 0.14 }, lakban: { f: 3100, q: 1.1, jenis: 'bandpass', keras: 0.4 }, angin: { f: 780, q: 0.6, jenis: 'bandpass', keras: 0.16 } };
export const SASARAN_TERUS = { hujan: -29, lakban: -23, angin: -31 };
