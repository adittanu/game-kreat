// Bentuk semua benda untuk membakar sate dari dekat: tusuk dan dagingnya yang bisa matang, mangkuk kecap, palang tungku, piring daun, dan bumbunya.
// Satenya rebah: ujung tusuknya ke +x, dan gagangnya ke -x. Letak dagingnya sama dengan aturan.
import * as THREE from 'three'; import { Model, V, putar } from '../bentuk.js'; import { TUSUK, letakDaging } from './aturan.js'; import { botolKecap, cabai, timun } from '../masak/isi.js'; import { daunAlas, jeruk } from '../bakar/isi.js'; export { botolKecap };
const { sin, cos, PI, min, max, abs, floor, sqrt } = Math, TAU = PI * 2, P2 = PI / 2, SISI = [-1, 1], jepit = (x, a = 0, b = 1) => max(a, min(b, x)), halus = (a, b, x) => { const k = jepit((x - a) / (b - a)); return k * k * (3 - 2 * k); }, C = (w) => new THREE.Color(w), P = '#ffffff';
/** Letak ujung dan pangkal tusuknya. gagang: tengah bagian yang dipegang. */
export const UJUNG = 1.0, PANGKAL = -1.62, GAGANG = -1.2, TEBAL = 0.135;

/* Daging: ayam digulung dua-dua, kambing berselang lemak, dan sapi potongan pipih. Warnanya putih karena dihitung dari matangnya. */
const LEMAK = (daging, j) => daging === 'dagingKambing' && j === 2;
const BENTUK = {
  dagingAyam: (m, j) => { m.batu(0.165, P, [-0.05, 0.005, 0.02, 0.2, j * 1.3, 0, [0.95, 0.8, 1.08]], { rinci: 1, kocok: 0.16 }); m.batu(0.15, P, [0.075, -0.005, -0.02, 0, j * 0.9, 0.2, [0.95, 0.86, 1.1]], { rinci: 1, kocok: 0.16 }); },
  dagingKambing: (m, j) => { if (LEMAK('dagingKambing', j)) m.batu(0.15, P, [0, 0, 0, 0, 0.4, 0, [0.95, 0.85, 1]], { rinci: 1, kocok: 0.18 }); else m.kotak(0.29, 0.25, 0.28, P, [0, 0, 0, 0.12 * j, 0.1 * (j - 1), 0.08], { atas: 0.84, per: 1 }); if (!LEMAK('dagingKambing', j)) m.batu(0.15, P, [0, 0.01, 0, 0, j, 0, [1.05, 0.9, 1.02]], { rinci: 1, kocok: 0.12 }); },
  dagingSapi: (m, j) => { for (const s of SISI) m.batu(0.165, P, [s * 0.07, 0, s * 0.015, 0, j * 1.1 + s, 0, [0.72, 0.84, 1.12]], { rinci: 1, kocok: 0.14 }); },
};
const MENTAH = { dagingAyam: C('#f0b08e'), dagingKambing: C('#c25146'), dagingSapi: C('#b03c38') }, MATANG = { dagingAyam: C('#d58c42'), dagingKambing: C('#a4602f'), dagingSapi: C('#8e4d2b') }, PUTIH = C('#fbe6cf'), COKELAT = C('#8a4a20'), CELUP = C('#6a2c14'), KILAP = C('#7e3212'), HITAM = C('#1b1413');
/** Warna satu titik daging. m, l, g: matang, kilap, dan gosongnya. o: sudah dicelup kecap. acak: -0,5 sampai 0,5. */
export function warnaSate(w, daging, { m = 0, l = 0, g = 0, o = 0, acak = 0, lemak = false }) { w.copy(lemak ? PUTIH : MENTAH[daging]); return w.lerp(MATANG[daging], halus(0.12, 0.8, m + acak * 0.22) * (lemak ? 0.6 : 0.94)).lerp(COKELAT, halus(0.8, 1.45, m + acak * 0.45) * 0.7).lerp(CELUP, o * (1 - l) * 0.62).lerp(KILAP, l * (0.6 + acak * 0.35)).lerp(HITAM, jepit(g * 1.6 + acak * 0.5 * min(1, g * 4) + halus(0.42, 0.5, acak) * halus(0.75, 1.1, m) * 0.55) * 0.94).multiplyScalar(1 + acak * 0.16); }
/* Muka-muka daging satu tusuk, beserta sisinya. mana: potongan yang mana saja. */
const muka = (daging, mana) => { const m = new Model(6, 0), isi = []; for (const j of mana) { const dari = m.p.length; m.di([letakDaging(j), 0, 0], () => BENTUK[daging](m, j)); for (let i = dari; i < m.p.length; i += 9) isi.push({ atas: jepit(0.5 + (m.p[i + 1] + m.p[i + 4] + m.p[i + 7]) / 0.42), acak: ((i / 9) * 0.618034) % 1 - 0.5, lemak: LEMAK(daging, j) }); } return { m, isi }; };
const SEMUA = Array.from({ length: TUSUK.isi }, (_, j) => j);
/** Tusuk bambunya saja. */
export function tusuk(m) { m.ruas([PANGKAL, 0, 0], [UJUNG - 0.2, 0, 0], 0.034, 0.03, '#e3bd72', 5); m.ruas([UJUNG - 0.2, 0, 0], [UJUNG, 0, 0], 0.03, 0.003, '#f0d090', 5); m.ruas([PANGKAL - 0.005, 0, 0], [PANGKAL + 0.03, 0, 0], 0.037, 0.037, '#b98a3c', 5); }

/** Satu tusuk yang warnanya mengikuti aturan. Sisi 0 menghadap ke bawah waktu putarannya nol. */
export function buatSate(P, daging, induk) {
  const g = P.grup(induk), { m, isi } = muka(daging, SEMUA), bahan = new THREE.MeshPhongMaterial({ vertexColors: true, specular: '#000000', shininess: 42 }), o = m.jadi(bahan), a = o.geometry.attributes.color, w = C('#fff'); o.geometry.userData.kaku = true; g.add(o); P.benda(tusuk, { induk: g }); let lalu = '';
  return { g, daging: o, gambar(q) { const [s0, s1] = q.sisi, kunci = [q.oles, s0.matang, s1.matang, s0.kilap, s1.kilap, s0.gosong, s1.gosong].map((v) => floor(v * 40)).join(); if (kunci === lalu) return; lalu = kunci; isi.forEach((f, n) => { const h = f.atas, c = (x) => s1[x] * h + s0[x] * (1 - h); warnaSate(w, daging, { m: c('matang'), l: c('kilap'), g: c('gosong'), o: q.oles, acak: f.acak, lemak: f.lemak }); for (let j = 0; j < 3; j++) w.toArray(a.array, n * 9 + j * 3); }); a.needsUpdate = true; bahan.specular.setScalar(0.03 + 0.1 * q.oles + 0.24 * max(s0.kilap, s1.kilap)); } };
}
/** Satu potong daging mentah yang belum ditusuk, titik nolnya di tengah potongannya. */
export function potongMentah(m, daging, j) { cetak(m, daging, [j], {}, -letakDaging(j)); }
function cetak(m, daging, mana, warna, geser = 0) { const { m: q, isi } = muka(daging, mana), w = C('#fff'); isi.forEach((f, n) => { warnaSate(w, daging, { ...warna, acak: f.acak, lemak: f.lemak }); m.bidang([0, 1, 2].map((j) => [q.p[n * 9 + j * 3] + geser, q.p[n * 9 + j * 3 + 1], q.p[n * 9 + j * 3 + 2]]), '#' + w.getHexString(), 0); }); }
/** Satu tusuk yang sudah matang, sekali cetak. */
export function sateMatang(m, daging) { cetak(m, daging, SEMUA, { m: 1.05, l: 0.8, o: 1 }); tusuk(m); }

/** Baskom enamel berisi daging yang menunggu ditusuk. */
export function baskom(m) { putar(m, [[0.001, 0.03], [0.4, 0.04], [0.56, 0.2], [0.62, 0.26], [0.65, 0.24], [0.5, 0.02], [0.001, 0]], 24, (t) => (sqrt(t.x * t.x + t.z * t.z) > 0.6 ? '#2f6fd0' : '#f4efe2'), [0, 0, 0], { beda: 0.02 }); }
/** Dua palang besi yang menahan ujung dan pangkal tusuknya di atas bara. */
export const PALANG = { y: 0.86, z: [-0.74, 0.7] };
export function palang(m) { for (const z of PALANG.z) { m.ruas([-1.42, PALANG.y, z], [1.42, PALANG.y, z], 0.036, 0.036, '#8f99a6', 7); for (const s of SISI) { m.ruas([s * 1.42, PALANG.y, z], [s * 1.5, PALANG.y - 0.03, z], 0.045, 0.045, '#6f7884', 7); if (z > 0) m.ruas([s * 1.3, 0.1, z], [s * 1.3, PALANG.y, z], 0.04, 0.036, '#6f7884', 6); } } }
/** Mangkuk lonjong berisi kecap, bawang merah, dan cabai. */
export function mangkukKecap(m) { m.di([0, 0, 0, 0, 0, 0, [1.12, 1, 0.92]], () => putar(m, [[0.001, 0.04], [0.36, 0.05], [0.5, 0.18], [0.55, 0.32], [0.5, 0.33], [0.46, 0.25], [0.001, 0.25]], 22, (t) => (t.y > 0.243 && t.x * t.x + t.z * t.z < 0.23 ? '#431c10' : t.y > 0.29 ? '#e8dcc0' : '#4f8f86'), [0, 0, 0], { beda: 0.04 })); for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.08 + (i % 4) * 0.085; m.di([cos(a) * r, 0.262, sin(a) * r, 0, a, 0], () => { m.tabung(0.05, 0.05, 0.014, 8, i % 3 ? '#d987ae' : '#e2452f', [0, 0, 0]); m.tabung(0.028, 0.028, 0.018, 7, i % 3 ? '#f6dbe6' : '#ffd070', [0, 0, 0]); }); } }

/* Penyajian. Setengah lebar tempat yang disiram sama dengan SIRAM di aturan. */
const lontong = (m) => { m.tabung(0.17, 0.17, 0.09, 12, (t, n) => (abs(n.y) > 0.5 ? '#fbf7ea' : '#cfe3a0'), [0, 0, 0], { beda: 0.02 }); }, irisBawang = (m) => { m.tabung(0.075, 0.075, 0.02, 9, '#c45a8e', [0, 0, 0]); m.tabung(0.055, 0.055, 0.024, 8, '#f6dbe6', [0, 0, 0]); m.tabung(0.025, 0.025, 0.028, 7, '#d987ae', [0, 0, 0]); };
export function sajian(m) {
  m.kotak(3.5, 0.02, 2.3, '#c9803a', [0, 0.012, 0.02], { beda: 0.02 }); putar(m, [[0.001, 0.04], [1.5, 0.05], [1.64, 0.14], [1.68, 0.13], [1.58, 0.02], [0.001, 0.01]], 34, (t, n, r) => (r() > 0.5 ? '#d9ae5c' : '#c99a48'), [0, 0, 0, 0, 0, 0, [1, 1, 0.68]], { beda: 0.07 }); m.tambah(new THREE.TorusGeometry(1.65, 0.045, 5, 38), '#a9743c', [0, 0.14, 0, P2, 0, 0, [1, 0.68, 1]]); m.di([0, 0.06, 0, 0, 0.04, 0], () => daunAlas(m, 1.44, 1.72));
  for (const [x, z, y, a] of [[-0.92, -0.74, 0.12, 0.1], [-0.66, -0.8, 0.14, 0.35], [-0.4, -0.78, 0.13, 0.2], [-0.78, -0.66, 0.23, 0.4]]) m.di([x, y, z, 0.25, a, 0.12], () => lontong(m)); for (const [x, z, a] of [[0.5, -0.76, 0.4], [0.66, -0.7, 1.4], [0.58, -0.84, 2.2], [0.78, -0.8, 0.8]]) m.di([x, 0.12, z, 0.2, a, 0.1], () => irisBawang(m)); for (const [x, z, a] of [[0.98, -0.62, 0.5], [1.08, -0.5, 1]]) m.di([x, 0.1, z, 0, a, 0, 0.42], () => cabai(m));
}
const saus = (m, kacang, l, d, y) => { const b = kacang ? 1 : 0.62, w = kacang ? ['#b9743a', '#c98748', '#a8652e'] : ['#3a180e', '#4a2212', '#2c120a']; for (let i = 0; i < 34; i++) { const a = i * 2.4, r = sqrt((i + 0.5) / 34), x = cos(a) * r * l, z = sin(a) * r * d; m.batu(0.12, w[i % 3], [x, y(z) + 0.015, z, 0, a, 0, [1.25 * b, 0.34 * b, 0.95 * b]], { rinci: 0 }); if (kacang && i % 2) m.batu(0.024, i % 4 > 1 ? '#f2cf96' : '#7a4522', [x + 0.03, y(z) + 0.06, z + 0.02], { rinci: 0 }); } };
/** Sepiring sate, untuk tombol, warung, dan yang dibawa pemain di planet. */
export function sateJadi(m, { daging = 'dagingAyam', kacang = false } = {}) {
  putar(m, [[0.001, 0.03], [0.96, 0.04], [1.1, 0.14], [1.13, 0.12], [1, 0], [0.001, 0]], 24, (t, n, r) => (r() > 0.5 ? '#d9ae5c' : '#c08a3e'), [0, 0, 0], { beda: 0.06 }); m.di([0, 0.05, 0, 0, 0.3, 0], () => daunAlas(m, 1.02, 1.35));
  m.di([0.05, 0.06, 0.06, 0, 0.3, 0, 0.86], () => { for (let i = 0; i < 4; i++) m.di([-0.02, 0.17 + (i % 2) * 0.03, -0.42 + i * 0.27, 0, (i - 1.5) * 0.05, 0], () => sateMatang(m, daging)); m.di([0.02, 0, 0], () => saus(m, kacang, 0.52, 0.42, () => 0.31)); }); for (const [x, z, a] of [[0.5, -0.62, 0.3], [0.24, -0.74, 0.1], [0.72, -0.44, 0.5]]) m.di([x, 0.16, z, 0.3, a, 0.1, 0.95], () => lontong(m)); m.di([-0.4, 0.09, 0.74, 0, 0.4, 0, 0.8], () => timun(m)); for (const [x, z, a] of [[0.34, 0.78, 0.4], [0.5, 0.7, 1.4]]) m.di([x, 0.12, z, 0.2, a, 0.1], () => irisBawang(m));
}
/** Centong berisi bumbu kacang. Titik nolnya di bibir yang menuang. */
export function centong(m) { m.di([0.2, 0.1, 0, 0, 0, 0.55], () => { putar(m, [[0.001, -0.12], [0.13, -0.09], [0.2, 0], [0.22, 0.02], [0.18, 0.0], [0.001, 0.0]], 14, (t) => (t.y > -0.004 && t.x * t.x + t.z * t.z < 0.036 ? '#b9743a' : '#8a5a34'), [0, 0, 0], { beda: 0.05 }); m.ruas([0.18, 0.02, 0.05], [0.72, 0.5, 0.42], 0.035, 0.045, '#a9683a', 7); }); }
export const GAGANG_CENTONG = V(0.52, 0.72, 0.3), ARAH_CENTONG = V(0.3, 0.6, 0.35).normalize();
export { jeruk };
