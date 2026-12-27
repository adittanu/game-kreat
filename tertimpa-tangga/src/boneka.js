// Boneka: tokoh yang sendinya bisa bergerak. Pose dihitung tiap bingkai, lalu semua sendi menyusul dengan halus.
import * as THREE from 'three'; import { Model } from './bentuk.js'; import * as G from './tokoh.js'; import * as B from './benda.js'; import { buatDunia, pegas } from './pegas.js';
const { sin, cos, abs, PI } = Math, R0 = [0, 0, 0];
export const rakit = (fn, benih = 5) => { const m = new Model(benih); fn(m); return m.jadi(); };
// kaku: tangan yang sedang memegang barang, jadi tidak ikut berayun waktu jalan.
export const ORANG = {
  galon: { nama: 'Mas Galon', warna: '#8fdcf2', tua: '#12707f', buat: G.galon, kaku: [0, 1], tangan: {} },
  ojol: { nama: 'Bang Ojol', warna: '#d9b8f5', tua: '#6a32a8', buat: G.ojol, kaku: [0, 1], tangan: { tangan: [null, [[0.72, 0.8, 0.16], [0.6, 0.98, 0.5]]] } },
  rt: { nama: 'Pak RT', warna: '#f6c25a', tua: '#8a4a1c', buat: G.pakRT, kaku: [1, 0], tangan: { tangan: [[[-0.72, 0.84, 0.16], [-0.34, 1.0, 0.66]], null] }, muka: { warnaAlis: '#cfc8ba' } },
  bocil: { nama: 'Bocil', warna: '#a5e39a', tua: '#1f7d3c', buat: G.bocil, kaku: [0, 0], tangan: { tangan: [] } },
};
const MUKA = { biasa: null, senang: { mata: 'ketawa', alis: 0.16, mulut: 'mangap' }, kaget: { mata: 'bulat', besar: 1.25, lirik: [0, 0], alis: 0.3, mulut: 'o' }, pusing: { mata: 'pusing', alis: 0.3, mulut: 'o' }, ngotot: { mata: 'bulat', lirik: [0, 0], alis: -0.42, mulut: 'datar' } };

/* Sasaran tiap sendi: kaki (k), tangan (t), kepala (kp), badan (b: tinggi, miring x, y, z), pipih (s). q: kaku, t: waktu. */
const POSE = {
  diam: (t) => ({ t: [[sin(t * 1.7) * 0.06, 0, -0.04], [-sin(t * 1.7) * 0.06, 0, 0.04]], kp: [sin(t * 1.3) * 0.03, sin(t * 0.7) * 0.16, 0], s: 1 + sin(t * 3.1) * 0.014 }),
  jalan: (t, q) => { const a = sin(t * 17); return { k: [[a * 0.75, 0, 0], [-a * 0.75, 0, 0]], t: [[q[0] ? 0.1 : -a * 0.8, 0, -0.12], [q[1] ? -0.1 : a * 0.8, 0, 0.12]], kp: [-0.05, 0, a * 0.05], b: [0, 0.1, 0, a * 0.04] }; },
  lompat: () => ({ k: [[-0.6, 0, -0.15], [0.35, 0, 0.15]], t: [[0, 0, -1.7], [0, 0, 1.7]], kp: [-0.15, 0, 0] }),
  senang: (t, q) => ({ k: [[0, 0, -0.06], [0, 0, 0.06]], t: [[0, 0, q[0] ? -0.3 + sin(t * 11) * 0.1 : -1.95 - sin(t * 11) * 0.3], [0, 0, q[1] ? 0.35 + cos(t * 11) * 0.1 : 1.95 + cos(t * 11) * 0.3]], kp: [-0.16, 0, sin(t * 7) * 0.12], b: [abs(sin(t * 7)) * 0.26, 0, 0, 0], s: 1 + sin(t * 14) * 0.03 }),
  jatuh: (t) => ({ k: [[-0.7 + sin(t * 19) * 0.4, 0, -0.5], [0.5 - sin(t * 19) * 0.4, 0, 0.5]], t: [[sin(t * 23) * 0.4, 0, -1.8 + sin(t * 17) * 0.3], [cos(t * 21) * 0.4, 0, 1.8 + cos(t * 19) * 0.3]], kp: [-0.25, 0, sin(t * 15) * 0.2] }),
  pusing: (t) => ({ k: [[-1.38, 0, -0.32], [-1.46, 0, 0.32]], t: [[0.25, 0, -0.42], [0.25, 0, 0.42]], kp: [sin(t * 3.4) * 0.13 - 0.05, 0, cos(t * 3.4) * 0.15], b: [-0.34, sin(t * 3.4 + 1) * 0.04, 0, cos(t * 3.4 + 1) * 0.05] }),
  panjat: (t) => { const a = sin(t * 11); return { k: [[-0.7 - a * 0.5, 0, -0.1], [-0.7 + a * 0.5, 0, 0.1]], t: [[-2.45 + a * 0.4, 0, 0.12], [-2.45 - a * 0.4, 0, -0.12]], kp: [-0.3, a * 0.12, 0], b: [0, 0, 0, a * 0.05] }; },
  gantung: (t) => ({ k: [[-0.5, 0, -0.12], [-0.62, 0, 0.12]], t: [[-2.4, 0, 0.12], [-2.4, 0, -0.12]], kp: [-0.12, sin(t * 2.2) * 0.35, 0], b: [0, 0, 0, sin(t * 2.6) * 0.03] }),
  dorong: (t) => ({ k: [[-0.55, 0, -0.1], [-0.3, 0, 0.1]], t: [[-0.5, 0, -1.3 + sin(t * 26) * 0.2], [-0.5, 0, 1.3 - sin(t * 26) * 0.2]], kp: [0.2, 0, 0], b: [0, -0.34, 0, 0] }),
  baring: (t) => ({ k: [[-0.15 + sin(t * 12) * 0.35, 0, -0.1], [-0.15 - sin(t * 12) * 0.35, 0, 0.1]], t: [[0, 0, -1.9 + sin(t * 13) * 0.3], [0, 0, 1.9 - sin(t * 13) * 0.3]], kp: [-0.1, 0, sin(t * 9) * 0.15], b: [0.35, -1.5, 0, 0] }),
  lempar: () => ({ k: [[-0.3, 0, -0.05], [0.3, 0, 0.05]], t: [[-2.6, 0, 0], [0.4, 0, 0.3]], kp: [-0.1, 0, 0], b: [0, -0.12, 0.25, 0] }),
  // Tiga pose lomba. Boneka di kiri layar menghadap ke kanan, dan sebaliknya; miringnya ke belakang.
  tarik: (t, q, k) => ({ k: [[-0.75, 0, -0.08], [-0.25, 0, 0.08]], t: [[-0.62, 0, 0.3], [-0.62, 0, -0.3]], kp: [0.24, 0, sin(t * 9) * 0.05], b: [-0.06, -0.34 - 0.22 * k, 0, 0], s: 1 - 0.03 * k }),
  kerupuk: (t, q, k) => ({ k: [[0, 0, -0.06], [0, 0, 0.06]], t: [[0.75, 0, 0.3], [0.75, 0, -0.3]], kp: [-0.34 - 0.22 * k, 0, sin(t * 3) * 0.05], b: [0.14 * k, -0.04, 0, 0], s: 1 + 0.06 * k }),
  duduk: (t, q, k) => ({ k: [[-0.9, 0, -0.5], [-0.9, 0, 0.5]], t: [[-0.9 - 1.9 * k, 0, 0.1], [-0.9 - 1.9 * k, 0, -0.1]], kp: [0, 0, sin(t * 2.4) * 0.06], b: [0, 0.12 * k, 0, sin(t * 2.1) * 0.05] }),
};
const JOINT = ['kaki0', 'kaki1', 'tangan0', 'tangan1', 'kepala'];

export function boneka(kunci) {
  const o = ORANG[kunci], akar = new THREE.Group(), tubuh = new THREE.Group(), sendi = {}, kepala = {}, kini = Object.fromEntries(JOINT.map((j) => [j, [0, 0, 0]])), badan = [0, 0, 0, 0], dunia = buatDunia(), pipih = dunia.tambah(pegas({ kaku: 420, redam: 0.3, diam: 1, batas: 1.35 })); let pose = 'diam', kuat = 0, t = Math.random() * 9, hadap = 0, muka = 'biasa';
  // guling berporos di perut, dipakai waktu menggelinding.
  const guling = new THREE.Group(); guling.add(tubuh); akar.add(guling); tubuh.rotation.order = 'YXZ';
  for (const j of ['torso', 'kaki0', 'kaki1']) { const g = rakit((m) => o.buat(m, { bagian: j })); g.position.set(...G.SENDI[j]); tubuh.add(g); sendi[j] = g; }
  // Tangan dibuat dua macam: sedang membawa barangnya sendiri, dan kosong untuk lomba.
  const bawa = [], kosong = []; for (const j of ['tangan0', 'tangan1']) { const g = (sendi[j] = new THREE.Group()), a = rakit((m) => o.buat(m, { ...o.tangan, bagian: j })), b = rakit((m) => o.buat(m, { tangan: [], tanpaBarang: true, bagian: j })); b.visible = false; bawa.push(a); kosong.push(b); g.add(a, b); g.position.set(...G.SENDI[j]); tubuh.add(g); }
  sendi.kepala = new THREE.Group(); sendi.kepala.position.set(...G.SENDI.kepala); tubuh.add(sendi.kepala);
  for (const [n, w] of Object.entries(MUKA)) { const g = rakit((m) => o.buat(m, { ...o.tangan, ...(w && { muka: { ...o.muka, ...w } }), bagian: 'kepala' })); g.visible = n === 'biasa'; sendi.kepala.add(g); kepala[n] = g; }
  const pusing = new THREE.Group(), satu = rakit((m) => B.bintang(m)); for (let i = 0; i < 5; i++) { const b = satu.clone(), a = (i / 5) * PI * 2; b.position.set(cos(a) * 0.82, 0, sin(a) * 0.82); b.scale.setScalar(0.17); b.castShadow = false; pusing.add(b); } pusing.position.y = 1.42; pusing.visible = false; sendi.kepala.add(pusing);
  let kaku = o.kaku; const isi = { akar, tubuh, guling, sendi, orang: o, kunci, skala: 1,
    tanganKosong(ya) { kaku = ya ? [0, 0] : o.kaku; bawa.forEach((g) => (g.visible = !ya)); kosong.forEach((g) => (g.visible = ya)); },
    pose(nama, k = 0) { pose = nama; kuat = k; }, get posenya() { return pose; },
    muka(nama) { if (nama === muka) return; kepala[muka].visible = false; kepala[(muka = nama)].visible = true; pusing.visible = nama === 'pusing'; },
    // Badannya gepeng waktu mendarat, lalu melar sedikit sebelum kembali.
    gepeng(v) { pipih.taruh(v); },
    hadap(y, langsung) { hadap = y; if (langsung) akar.rotation.y = y; },
    tutup(ya) { if (ya && !isi.batok) { isi.batok = rakit((m) => B.tempurung(m)); isi.batok.position.y = 0.52; sendi.kepala.add(isi.batok); } if (isi.batok) isi.batok.visible = ya; },
    maju(dt) {
      t += dt; const p = POSE[pose](t, kaku, kuat), n = 1 - Math.exp(-dt * 17), k = p.k || [R0, R0], a = p.t || [R0, R0], b = p.b || [0, 0, 0, 0];
      [k[0], k[1], a[0], a[1], p.kp || R0].forEach((s, i) => { const c = kini[JOINT[i]]; for (let x = 0; x < 3; x++) c[x] += (s[x] - c[x]) * n; sendi[JOINT[i]].rotation.set(...c); });
      for (let x = 0; x < 4; x++) badan[x] += (b[x] - badan[x]) * n; pipih.tuju(p.s || 1); dunia.maju(dt); const s = Math.max(0.3, pipih.tampil), l = isi.skala; guling.position.y = l * 0.95; tubuh.position.y = (badan[0] - 0.95) * l; tubuh.rotation.set(badan[1], badan[2], badan[3]); tubuh.scale.set(l / Math.sqrt(s), l * s, l / Math.sqrt(s));
      let d = ((hadap - akar.rotation.y + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; akar.rotation.y += d * (1 - Math.exp(-dt * 12)); if (pusing.visible) pusing.rotation.y = t * 3.2;
    },
  }; return isi;
}
