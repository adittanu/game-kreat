// Bentuk semua benda untuk membuat sambal dari dekat: cabai yang tangkainya bisa dicabut, potongan di cobek, dan ketiga mangkuk bumbunya.
import { V, nada, putar } from '../bentuk.js'; import * as M from '../masak/isi.js'; export { cobek, dasarCobek, sambal, talenan, ulekan } from '../masak/isi.js';
const { sin, cos, PI, hypot } = Math, TAU = PI * 2, P2 = PI / 2;

/* Cabai untuk dipetik: ujungnya ke -z, tangkainya ke +z, dan titik nolnya di sambungannya. */
export const PANJANG_TANGKAI = 0.36;
export function cabai(m, i = 0) { const w = ['#ee3524', '#e02a1c', '#f0452e'][i % 3], g = i % 2 ? 1 : -1; let p = [0, 0.085, -0.04]; for (let n = 1; n <= 6; n++) { const a = n / 6, r = (v) => 0.1 * (1 - v ** 2.2 * 0.86), q = [g * 0.09 * sin(a * 2.6), 0.085 - 0.02 * a, -0.04 - a * 0.74]; m.ruas(p, q, r((n - 1) / 6), r(a), w, 8, 0.025); p = q; } m.batu(0.102, w, [0, 0.085, -0.03], { rinci: 1 }); m.kotak(0.03, 0.012, 0.34, '#ff8a6e', [g * 0.02 - 0.03, 0.172, -0.24, 0.06, g * -0.12, 0], { beda: 0.02 }); }
export function tangkai(m) { m.tabung(0.05, 0.105, 0.06, 8, '#4f9a3c', [0, 0.085, 0.03, P2, 0, 0]); m.ruas([0, 0.085, 0.05], [0.02, 0.11, 0.2], 0.032, 0.026, '#5fae45', 6); m.ruas([0.02, 0.11, 0.2], [0.05, 0.16, PANJANG_TANGKAI], 0.026, 0.032, '#5fae45', 6); }

/* Isi cobek. Bentuk utuhnya dipakai sebelum lumat, dan sisa kecilnya sesudah terbelah. */
export const BENTUK = {
  cabai: (m) => { let p = [-0.24, 0.05, 0.05]; for (let i = 1; i <= 5; i++) { const a = i / 5, q = [-0.24 + a * 0.48, 0.05, 0.05 - 0.13 * sin(a * 3.1)]; m.ruas(p, q, 0.068 - i * 0.002, i === 5 ? 0.012 : 0.066 - i * 0.007, '#ee3524', 7, 0.05); p = q; } m.batu(0.066, '#ee3524', [-0.24, 0.05, 0.05], { rinci: 1 }); m.tabung(0.036, 0.036, 0.02, 7, '#ffd98a', [-0.296, 0.055, 0.06, 0, 0, P2]); }, terasi: M.terasi, bawang: M.bawangMerah,
  tomat: (m) => { m.batu(0.17, (t, n) => (t.x > 0.02 ? '#ff7a5e' : nada('#e23a2a', 0.88 + n.y * 0.2)), [0, 0.12, 0, 0, 0.4, 0, [0.7, 0.92, 1.05]], { rinci: 2 }); for (const [y, z] of [[0.15, 0.05], [0.09, -0.05], [0.16, -0.06]]) m.batu(0.022, '#ffd98a', [0.1, y, z], { rinci: 0, beda: 0 }); }, kacang: (m) => { m.batu(0.075, '#d9974e', [0, 0.06, 0, 0, 0.4, 0, [1.45, 0.85, 0.9]], { rinci: 1 }); m.kotak(0.012, 0.09, 0.02, '#f0c88a', [0.1, 0.06, 0.02]); },
};
export const REMAH = { cabai: ['#ee3524', '#ff6a4a', '#ffe08a'], terasi: ['#7d4636', '#9c5c46', '#5f3428'], tomat: ['#e23a2a', '#ff7a5e', '#ffd98a'], bawang: ['#b8447a', '#e79ab8', '#f6dbe6'], kacang: ['#d9974e', '#f0c88a', '#b8772e'] };

/* Tiga mangkuk bumbu: garam, gula merah, dan jeruk limau. */
export function limau(m, r = 0.15) { m.batu(r, (t, n) => nada('#8fc63d', 0.86 + n.y * 0.2), [0, r * 0.95, 0, 0, 0, 0, [1, 0.96, 1]], { rinci: 2, beda: 0.04 }); m.kotak(0.02, 0.04, 0.02, '#5f8a30', [0, r * 1.95, 0]); }
/** Setengah limau, irisannya menghadap ke bawah. Dipegang untuk diperas. */
export function belahLimau(m, r = 0.2) { m.batu(r, (t, n) => (t.y < -0.01 ? null : nada('#8fc63d', 0.86 + n.y * 0.2)), [0, 0, 0], { rinci: 2, beda: 0.04 }); m.tabung(r * 0.98, r * 0.98, 0.02, 14, '#eef6c0', [0, -0.005, 0]); m.tabung(r * 0.84, r * 0.84, 0.03, 14, '#d3e86a', [0, -0.008, 0]); for (let i = 0; i < 6; i++) m.kotak(r * 0.8, 0.034, 0.014, '#eef6c0', [cos(i * TAU / 6) * r * 0.42, -0.008, sin(i * TAU / 6) * r * 0.42, 0, -i * TAU / 6, 0], { beda: 0.02 }); }
const WADAH = { asin: ['#ffffff', '#2f6fd0'], manis: ['#fff6e4', '#c98a3c'], asam: ['#fff6e4', '#5aa53c'] };
export function mangkukBumbu(m, rasa) {
  M.mangkuk(m, ...WADAH[rasa]); if (rasa === 'asin') { m.batu(0.36, (t) => (t.y < -0.02 ? null : '#ffffff'), [0, 0.26, 0, 0, 0, 0, [1, 0.5, 1]], { rinci: 2, kocok: 0.1, beda: 0.04 }); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.05 + (i % 6) * 0.05; m.kotak(0.045, 0.036, 0.045, i % 3 ? '#ffffff' : '#dcebf7', [cos(a) * r, 0.45 - r * r * 0.9, sin(a) * r, a, a, 0]); } }
  if (rasa === 'manis') { m.batu(0.36, (t) => (t.y < -0.02 ? null : '#a5562a'), [0, 0.24, 0, 0, 0, 0, [1, 0.42, 1]], { rinci: 2, kocok: 0.18, beda: 0.1 }); for (const [x, y, z, a] of [[-0.12, 0.42, 0.02, 0.3], [0.14, 0.42, 0.08, 1.1], [0.02, 0.45, -0.14, 0.7]]) m.kotak(0.19, 0.13, 0.17, '#b8652f', [x, y, z, 0.1, a, 0.1], { atas: 0.84 }); }
  if (rasa === 'asam') { for (const [x, z] of [[-0.14, -0.1], [0.15, -0.08]]) m.di([x, 0.2, z], () => limau(m, 0.16)); m.di([0.0, 0.42, 0.13, -2.5, 0, 0.1], () => belahLimau(m, 0.17)); }
}
export const TABURAN = { asin: ['#ffffff', '#e6f1fa'], manis: ['#a5562a', '#c98148', '#8a4522'], asam: ['#d3e86a', '#eef6c0'] };
/** Sendok kecil untuk mencicip. Titik nolnya di cekungannya. */
export const PEGANG_SENDOK = V(0, 0.62, 0.62);
export function sendokCicip(m) { putar(m, [[0.001, -0.05], [0.09, -0.02], [0.13, 0.04], [0.115, 0.04], [0.08, 0], [0.001, -0.025]], 12, '#cfd8df', [0, 0, 0], { beda: 0.03 }); m.ruas([0, 0.03, 0.12], [0, 0.72, 0.74], 0.026, 0.036, '#c3ccd4', 6); }
export function sambalSendok(m) { m.batu(0.1, '#d8432a', [0, 0.025, 0, 0, 0, 0, [1, 0.5, 1]], { rinci: 1, kocok: 0.2 }); for (const [x, z] of [[0.03, 0.02], [-0.04, 0.01], [0, -0.04]]) m.kotak(0.018, 0.014, 0.018, '#ffd98a', [x, 0.075, z]); }

/** Cabai dan limau di atas sambal yang sudah jadi. */
export function hiasan(m) { m.di([-0.34, 0.36, 0.22, 0, 0.7, 0, 1.15], () => BENTUK.cabai(m)); m.di([0.42, 0.33, -0.16], () => limau(m, 0.17)); m.di([0.2, 0.36, 0.42, -2.3, 0.5, 0], () => belahLimau(m, 0.19)); }
/** Sambal yang sudah jadi, masih di cobeknya. */
export function sambalJadi(m, { tambah = [] } = {}) {
  M.cobek(m); m.di([0, 0.2, 0, 0, 0, 0, [1.36, 1.7, 1.36]], () => M.sambal(m)); hiasan(m); if (tambah.includes('tomat')) m.di([-0.38, 0.3, -0.3, 0, 0.6, 0, 1.2], () => BENTUK.tomat(m));
  m.di([0.52, 0.28, 0.34, 0.5, 0, -0.75, 0.95], () => M.ulekan(m)); if (tambah.includes('kacang')) for (const [x, z, a] of [[0.1, -0.42, 0.4], [-0.08, -0.48, 1.4]]) m.di([x, 0.3, z, 0, a, 0], () => BENTUK.kacang(m)); if (tambah.includes('bawang')) m.di([-0.05, 0.33, -0.2, 0, 0.6, 0, 0.9], () => M.bawangMerah(m));
}
