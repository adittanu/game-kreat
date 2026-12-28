// Gambar depan kartu pos dari Kakek: dia berdiri di tempat yang sedang dikunjunginya. Bentuknya dari planet dan cerita pembuka, dan latarnya kanvas 2D.
import * as THREE from 'three'; import { Model } from '../bentuk.js'; import { bajaj, planetGaram, planetKopi, planetRempah } from '../benda.js'; import { bulan, kakek, rumahAnteh } from '../pembuka/isi.js'; import { kanvas } from './cetak.js'; import { ASAL } from './kata.js';
const { sin, cos, PI, min } = Math, SISI = [-1, 1], jadi = (fn, benih = 5) => { const m = new Model(benih); fn(m); return m.jadi(); };
/* Pose Kakek: [[siku, telapak], [siku, telapak]] untuk sisi kiri dan kanan, seperti di gaya.js. */
const DADAH = [[[-0.55, 0.74, 0.08], [-0.56, 0.54, 0.26]], [[0.72, 1.12, 0.12], [0.98, 1.6, 0.2]]], GAGAH = [[[-0.78, 0.8, -0.1], [-0.42, 0.62, 0.2]], [[0.78, 0.8, -0.1], [0.42, 0.62, 0.2]]], SORAK = [[[-0.72, 1.16, 0.08], [-1.02, 1.56, 0.12]], [[0.72, 1.16, 0.08], [1.02, 1.56, 0.12]]];
const terminal = (m) => {
  m.batu(1, (t) => (t.y > 0.86 ? '#8d8aa0' : sin(t.x * 5) + cos(t.z * 4 + t.y * 3) > 0.4 ? '#6f6b88' : '#7f7b96'), [0, 0, 0], { rinci: 3, beda: 0.05 });
  m.di([0.2, 0.9, -0.2, 0, -0.1, -0.12], () => { for (const x of SISI) m.ruas([x * 0.4, -0.2, 0], [x * 0.4, 0.72, 0], 0.03, 0.03, '#f0e2c0', 6); m.kotak(1.06, 0.3, 0.07, '#2f7fd0', [0, 0.72, 0.02]); m.kotak(0.98, 0.04, 0.08, '#ffd048', [0, 0.63, 0.025]); for (let i = 0; i < 6; i++) m.kotak(0.1, 0.11, 0.03, '#fff6e4', [-0.37 + i * 0.148, 0.76, 0.06]); }); m.di([0.6, 0.76, 0.34, 0.3, -0.7, -0.5, 0.36], () => bajaj(m)); m.di([-1.32, 1.42, -0.8, 0, 1.0, -0.2, 0.26], () => bajaj(m));
};
const nyasar = (m) => {
  m.batu(1, (t) => (sin(t.x * 4.2 + 2) + sin(t.y * 5 + t.z * 3) > 0.7 ? '#8a7fb0' : '#a297c6'), [0, 0, 0], { rinci: 3, beda: 0.06 }); for (const [x, y, z, r] of [[-0.55, 0.78, 0.3, 0.12], [0.68, 0.66, 0.34, 0.1], [-0.2, 0.9, 0.42, 0.06]]) m.batu(r, '#8f84b4', [x, y, z], { rinci: 0 });
  // Kursi plastiknya, satu-satunya benda di situ.
  m.di([-0.36, 0.93, 0.06, 0.05, 0.42, 0.34, 0.62], () => { const w = '#e2452f'; m.kotak(0.46, 0.06, 0.44, w, [0, 0.42, 0]); m.kotak(0.46, 0.46, 0.05, w, [0, 0.7, -0.2, -0.12, 0, 0], { atas: 0.92 }); for (const x of SISI) for (const z of SISI) m.ruas([x * 0.19, 0.4, z * 0.18], [x * 0.23, 0, z * 0.22], 0.035, 0.03, '#c93a26', 5); for (const x of SISI) { m.kotak(0.06, 0.05, 0.4, w, [x * 0.24, 0.62, -0.02]); m.ruas([x * 0.24, 0.42, 0.16], [x * 0.24, 0.62, 0.16], 0.026, 0.026, w, 4); } });
};
/** Tiap tempat: bentuk planetnya, putarannya, letak Kakek (condong ke kanan sekian, maju sekian), posenya, dan warna langitnya. */
const TEMPAT = {
  kopi: { fn: planetKopi, putar: [0.18, 0.1, 0.42], kakek: [0.46, 0.3], tangan: DADAH, langit: ['#5a3560', '#e08a5a', '#ffd99a'] }, garam: { fn: planetGaram, putar: [0.16, 0, 0.44], kakek: [0.44, 0.3], tangan: SORAK, langit: ['#2f6fc4', '#7fcdea', '#fdf3d2'] }, rempah: { fn: planetRempah, putar: [0.2, -2.6, 0.4], kakek: [0.48, 0.3], tangan: GAGAH, langit: ['#2f8f9a', '#f0b04a', '#ffe9ad'] },
  bulan: { fn: (m) => { bulan(m); m.di([-0.34, 0.88, 0.16, 0, 0.5, 0.36, 0.62], () => rumahAnteh(m)); }, putar: [0, 0, 0], kakek: [0.42, 0.32], tangan: SORAK, naik: 0.1, langit: ['#141238', '#2f2f78', '#6f5fb0'] }, terminal: { fn: terminal, putar: [0, 0, 0], kakek: [-0.42, 0.34], tangan: DADAH, langit: ['#1f2a6a', '#5f5fc0', '#f2a0a8'] }, nyasar: { fn: nyasar, putar: [0, 0, 0], kakek: [0.4, 0.3], tangan: GAGAH, langit: ['#171436', '#3a2f6a', '#7a5a96'] },
};
/** Kartu yang sudah pernah digambar disimpan, karena hanya ada enam. */
const jadinya = {};
export function depan(A, asal, L = 1080, T = 720) {
  if (jadinya[asal]) return jadinya[asal]; const q = TEMPAT[asal], g = new THREE.Group(), p = new THREE.Group(), o = new THREE.Group(); p.add(jadi(q.fn, 11)); p.rotation.set(...q.putar); p.scale.setScalar(1.18); g.add(p); const [condong, maju] = q.kakek, k = jadi((m) => kakek(m, { gaya: 'jalan', tangan: q.tangan }), 7); k.scale.setScalar(0.46); k.position.y = 1.15 + (q.naik || 0); o.add(k); o.rotation.set(maju, 0, -condong); k.rotation.y = -condong * 0.3; g.add(o);
  const benda = A.gambarBenda(g, { l: L, t: T, dari: [0, 2.1, 6.4], ke: [0, 0.98, 0], sudut: 25.5, surya: ['#fff3da', 2.9, [-3, 5, 5]], sekitar: ['#cfd3ff', 1.9] }); g.traverse((x) => x.geometry?.dispose());
  const c = kanvas(L, T), x = c.getContext('2d'), w = x.createLinearGradient(0, 0, 0, T); q.langit.forEach((v, i) => w.addColorStop(i / 2, v)); x.fillStyle = w; x.fillRect(0, 0, L, T);
  // Sinar dari belakang planetnya, lalu bintang.
  x.save(); x.translate(L * 0.5, T * 0.86); x.fillStyle = '#ffffff16'; for (let i = 0; i < 15; i++) { const a = -PI + (i / 14.5) * PI; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, L, a, a + 0.11); x.fill(); } x.restore(); for (let i = 0; i < 46; i++) { const a = (i * 0.618) % 1, b = ((i * i * 0.137) % 1) * 0.62; x.globalAlpha = 0.35 + ((i * 7) % 10) * 0.055; x.fillStyle = '#fffbe6'; x.beginPath(); x.arc(a * L, b * T, 1.6 + (i % 4) * 0.8, 0, PI * 2); x.fill(); } x.globalAlpha = 1; x.drawImage(benda, 0, 0);
  // Tulisannya di badan planet, supaya tidak menutupi Kakek dan bendanya.
  const tulis = (teks, Y, n, isi, garis, tebal) => { x.font = `900 ${n}px Grand, system-ui, sans-serif`; while (x.measureText(teks).width > L * 0.82 && n > 30) { n *= 0.95; x.font = `900 ${n}px Grand, system-ui, sans-serif`; } x.lineJoin = 'round'; x.lineWidth = tebal; x.strokeStyle = garis; x.strokeText(teks, 0, Y); x.fillStyle = isi; x.fillText(teks, 0, Y); }; x.save(); x.translate(L / 2, T); x.rotate(-0.035); x.textAlign = 'center'; x.textBaseline = 'alphabetic'; tulis('Salam dari', -178, 58, '#fff6dc', '#2a2450', 15); tulis(ASAL[asal], -62, 128, '#ffd048', '#2a2450', 26); x.restore();
  const m = min(L, T) * 0.03; x.lineWidth = m * 2; x.strokeStyle = '#fffaf0'; x.strokeRect(0, 0, L, T); return (jadinya[asal] = c);
}
