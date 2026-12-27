// Bentuk dan gerak ketiga monster, kaleng, dan barang curiannya. Muka semua model menghadap +Z.
import * as THREE from 'three';
import { Model, sendi, V, BAHAN, MATA } from './bentuk.js';
const jepit = (v, a, b) => Math.min(b, Math.max(a, v)), mirip = (a, b, k) => a + (b - a) * k, ikut = (a, b, dt, k) => mirip(a, b, 1 - Math.exp(-dt * k));
const HITAM = '#1b1626', PUTIH = '#fffdf6';

/** Mata bulat dengan biji yang bisa melirik dan kelopak yang bisa menutup. */
class Mata {
  constructor(r, kelopak) {
    this.r = r; this.putih = new Model(3, 0.02).bola(r, PUTIH, [0, 0, 0, 0, 0, 0, [1, 1, 0.62]], { rinci: 2 }).jadi(MATA);
    this.biji = new Model(4, 0).tabung(r * 0.52, r * 0.52, r * 0.1, 9, HITAM, [0, 0, 0, Math.PI / 2]).tabung(r * 0.16, r * 0.16, r * 0.06, 6, '#ffffff', [r * 0.18, r * 0.2, r * 0.06, Math.PI / 2]).jadi(MATA); this.biji.position.z = r * 0.62;
    const g = new THREE.SphereGeometry(r * 1.13, 9, 4, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 1, 0.76); this.tutup = sendi(0, 0, 0, new Model(5, 0.04).tambah(g, kelopak).jadi()); this.g = sendi(0, 0, 0, this.putih, this.biji, this.tutup); this.buka = 0.75; this.lirik = V();
  }
  atur(x, y, buka) { const r = this.r; this.biji.position.set(x * r * 0.36, y * r * 0.36, r * 0.6 - (x * x + y * y) * r * 0.07); this.tutup.rotation.x = mirip(1.45, -0.62, jepit(buka, 0, 1)); }
}
const kedip = (t, benih) => { const u = (t * 0.31 + benih) % 1; return u > 0.965 ? 0 : 1; };

/* ---------- Barang yang dicuri ---------- */
const TAPAK = [[0, 0], [0.13, 0.015], [0.2, 0.08], [0.215, 0.24], [0.205, 0.42], [0.235, 0.58], [0.275, 0.75], [0.262, 0.89], [0.18, 0.98], [0.05, 1.005], [-0.09, 0.985], [-0.2, 0.91], [-0.245, 0.77], [-0.225, 0.58], [-0.2, 0.42], [-0.21, 0.24], [-0.2, 0.08], [-0.13, 0.015]];
function sandal(m, muka, sisi, tali, lentur = 1) {
  m.lempeng(TAPAK, 0.045, sisi, [0, 0, -0.045]).lempeng(TAPAK.map(([x, y]) => [x * 0.985, 0.5 + (y - 0.5) * 0.985]), 0.042, (c, n) => (n.z > 0.5 ? muka : sisi), [0, 0, 0]);
  for (const s of [-1, 1]) { const q = [[0, 0.73, 0.03], [s * 0.05, 0.7, 0.12 * lentur], [s * 0.15, 0.58, 0.17 * lentur], [s * 0.215, 0.45, 0.13 * lentur], [s * 0.235, 0.35, 0.02]]; for (let i = 0; i < 4; i++) m.ruas(q[i], q[i + 1], 0.03 + i * 0.005, 0.034 + i * 0.005, tali, 6); }
  return m.bola(0.045, tali, [0, 0.735, 0.06], { rinci: 0 });
}
export const BARANG = {
  sandal: () => sandal(new Model(11), '#fff4dc', '#2fa865', '#2fa865').jadi(),
  korek: () => { const m = new Model(12, 0.05); m.kotak(0.3, 0.72, 0.16, (c) => (c.y > 0.1 ? '#8ff0d8' : '#23c2a0'), [0, 0.36, 0], { per: 2 }).kotak(0.26, 0.3, 0.17, '#17967b', [0, 0.17, 0]).kotak(0.31, 0.16, 0.17, '#d7dde6', [0, 0.8, 0]).kotak(0.13, 0.07, 0.2, '#ff5a4d', [-0.06, 0.9, 0]).tabung(0.055, 0.055, 0.19, 8, '#5c6472', [0.08, 0.93, 0, Math.PI / 2]).tabung(0, 0.05, 0.2, 5, '#ffb02e', [-0.02, 1.08, 0]); return m.jadi(); },
  kaus: () => { const s = new Selang(13, 8, WARNA_KAUS2); s.bentuk((u) => jalurKaus(u, 0), jariKaus); s.o.position.set(0, 0, -0.2); return sendi(0, 0, 0, s.o); },
};

/* ---------- Sandalung ---------- */
class Sandalung {
  constructor() {
    const oranye = '#ff8b3d', biru = '#2c7be5'; const badan = sandal(new Model(21), '#fff6e2', biru, biru);
    badan.lempeng([[-0.12, 0], [0.12, 0], [0.1, -0.09], [0.04, -0.14], [-0.04, -0.14], [-0.1, -0.09]], 0.02, '#6b1630', [0, 0.45, 0.042], { beda: 0 }).lempeng([[-0.105, 0], [0.105, 0], [0.1, -0.035], [-0.1, -0.035]], 0.028, PUTIH, [0, 0.45, 0.042], { beda: 0 }).lempeng([[-0.05, -0.1], [0.05, -0.1], [0.03, -0.132], [-0.03, -0.132]], 0.026, '#ff7d8e', [0, 0.45, 0.042], { beda: 0 }).kotak(0.034, 0.05, 0.03, '#6b1630', [0.035, 0.433, 0.062]);
    this.mata = [-1, 1].map((s) => { const m = new Mata(0.125, biru); m.g.position.set(s * 0.12, 0.88, 0.09); m.g.rotation.z = -s * 0.08; return m; });
    this.alis = [-1, 1].map((s) => sendi(s * 0.13, 1.04, 0.13, new Model(22).kotak(0.17, 0.045, 0.05, '#1d4fa3').jadi()));
    const kaki = () => new Model(23).ruas([0, 0, 0], [0, -0.17, 0], 0.036, 0.032, oranye).kotak(0.12, 0.06, 0.2, oranye, [0, -0.19, 0.045], { atas: 0.8 }).jadi(); this.kaki = [-1, 1].map((s) => sendi(s * 0.1, 0.02, -0.01, kaki()));
    const lengan = () => new Model(24).ruas([0, 0, 0], [0, 0.27, 0.02], 0.034, 0.028, oranye).ruas([0, 0.27, 0.02], [0, 0.5, 0], 0.028, 0.03, oranye).bola(0.062, oranye, [0, 0.54, 0], { rinci: 0 }).jadi(); this.lengan = [-1, 1].map((s) => sendi(s * 0.23, 0.56, 0, lengan()));
    this.curian = BARANG.sandal(); this.curian.scale.setScalar(0.72); this.angkut = sendi(0, 1.16, 0, this.curian); this.curian.rotation.set(-Math.PI / 2 + 0.25, 0, Math.PI / 2); this.curian.position.set(0.36, 0, 0);
    this.badan = sendi(0, 0.24, 0, badan.jadi(), ...this.mata.map((m) => m.g), ...this.alis, ...this.lengan, this.angkut); this.g = sendi(0, 0, 0, this.badan, ...this.kaki.map((k) => { k.position.y = 0.25; return k; })); this.fase = 0; this.isiBarang = this.angkut; this.condong = 0; this.loncat = 0;
  }
  // m: { laju, tenang (0 takut, 1 santai), senang, lirik [x, y], udara, capek }
  gerak(dt, t, m) {
    this.fase += dt * (3 + m.laju * 13); const f = this.fase, lari = jepit(m.laju / 0.5, 0, 1), a = Math.sin(f), n = 1 - lari; this.kaki.forEach((k, i) => { const s = i ? 1 : -1; k.rotation.x = m.udara ? s * 0.9 : a * s * 1.05 * lari; k.position.y = 0.25 + Math.max(0, -Math.cos(f) * s) * 0.06 * lari; });
    this.condong = ikut(this.condong, lari * 0.22 + (m.capek ? 0.32 : 0), dt, 8); const napas = Math.sin(t * (m.capek ? 13 : 2.4)) * (m.capek ? 0.05 : 0.02), lompat = m.senang ? Math.abs(Math.sin(t * 6.5)) * 0.16 : 0;
    this.badan.position.y = 0.24 + Math.abs(Math.cos(f)) * 0.05 * lari + lompat + (m.capek ? -0.03 : 0); this.g.children[0].rotation.set(this.condong, 0, a * 0.1 * lari + (m.senang ? Math.sin(t * 6.5) * 0.09 : 0)); this.badan.scale.set(1 - napas * 0.6, 1 + napas, 1); if (m.senang) this.kaki.forEach((k) => { k.position.y = 0.25 + lompat; });
    const turun = m.capek ? 1 : 0; this.turun = ikut(this.turun ?? 0, turun, dt, 7); this.lengan.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.set(mirip(0, 0.35, this.turun), 0, mirip(s * -0.42 + a * 0.06 * lari, -s * 2.75, this.turun)); }); this.angkut.position.set(0, mirip(1.17, 0.02, this.turun) + Math.sin(f + 0.6) * 0.03 * lari, mirip(0, 0.34, this.turun)); this.angkut.rotation.z = a * 0.08 * lari;
    const k = kedip(t, 0.1); this.mata.forEach((x) => x.atur(m.lirik[0], m.lirik[1], (m.capek ? 0.42 : 0.86) * k)); this.alis.forEach((x, i) => { const s = i ? 1 : -1; x.rotation.z = s * (m.capek ? -0.34 : m.senang ? -0.16 : 0.3) + (m.capek ? 0 : 0); x.position.y = 1.04 + (m.senang ? 0.04 : 0) - (m.capek ? 0.02 : 0); }); void n;
  }
}

/* ---------- Korekor ---------- */
class Korekor {
  constructor() {
    const kuning = '#ffc93a', merah = '#e23d2e', kayu = '#f0cf98', pentol = '#d9352a', kardus = '#fff1d2';
    const luar = new Model(31); luar.kotak(0.62, 0.6, 0.36, (c, n) => (Math.abs(n.x) > 0.5 ? '#6a3a2c' : Math.abs(n.y) > 0.5 ? null : kuning), [0, 0.3, 0]).lempeng([[-0.27, -0.26], [0.27, -0.26], [0.27, 0.26], [-0.27, 0.26]], 0.012, merah, [0, 0.3, 0.18], { beda: 0.02 }).lempeng([[-0.22, -0.14], [-0.15, -0.21], [0.15, -0.21], [0.22, -0.14], [0.22, 0.14], [0.15, 0.21], [-0.15, 0.21], [-0.22, 0.14]], 0.012, kardus, [0, 0.3, 0.19], { beda: 0.02 });
    this.mulut = sendi(0, 0.27, 0.206, new Model(32, 0).lempeng([[-0.07, 0.03], [0.07, 0.03], [0.05, -0.04], [0, -0.06], [-0.05, -0.04]], 0.01, '#6b1630').lempeng([[-0.03, 0.03], [0.03, 0.03], [0.03, 0.002], [-0.03, 0.002]], 0.016, PUTIH).jadi());
    const pipi = new Model(33, 0); for (const s of [-1, 1]) pipi.tabung(0.036, 0.036, 0.01, 7, '#ff9a8a', [s * 0.13, 0.28, 0.206, Math.PI / 2]);
    const dalam = new Model(34); dalam.kotak(0.53, 0.62, 0.27, kardus, [0, 0.31, 0]); for (let i = 0; i < 7; i++) { const x = -0.2 + i * 0.066, y = 0.62 + [0.1, 0.17, 0.12, 0, 0.14, 0.19, 0.09][i]; if (i === 3) continue; dalam.ruas([x, 0.5, (i % 2) * 0.09 - 0.04], [x * 1.12, y, (i % 2) * 0.09 - 0.05], 0.016, 0.016, kayu, 4).bola(0.042, pentol, [x * 1.12, y + 0.01, (i % 2) * 0.09 - 0.05, 0, i, 0, [1, 1.3, 1]], { rinci: 0 }); }
    dalam.ruas([0, 0.5, 0], [0, 0.86, 0], 0.022, 0.022, kayu, 5).bola(0.062, pentol, [0, 0.88, 0, 0, 0.4, 0, [1, 1.35, 1]], { rinci: 1 });
    this.api = sendi(0, 0.9, 0, new Model(35, 0.03).tabung(0, 0.1, 0.32, 6, '#ff8a1f', [0, 0.16, 0]).bola(0.1, '#ff8a1f', [0, 0.03, 0], { rinci: 0 }).tabung(0, 0.06, 0.2, 5, '#ffe66b', [0, 0.12, 0.06]).jadi(MATA)); this.api.scale.setScalar(0.001);
    this.mata = [-1, 1].map((s) => { const m = new Mata(0.12, '#e8b98a'); m.g.position.set(s * 0.125, 0.45, 0.085); return m; }); this.laci = sendi(0, 0.1, 0, dalam.jadi(), this.api, ...this.mata.map((m) => m.g));
    const batang = (p) => new Model(36).ruas([0, 0, 0], [0, -p, 0], 0.024, 0.024, kayu, 4).bola(0.056, pentol, [0, -p, 0, 0, 0, 0, [1, 1.15, 1]], { rinci: 0 }).jadi(); this.kaki = [-1, 1].map((s) => sendi(s * 0.15, 0.24, 0, batang(0.2))); this.lengan = [-1, 1].map((s) => sendi(s * 0.31, 0.5, 0.1, batang(0.26)));
    this.badan = sendi(0, 0.22, 0, luar.jadi(), this.mulut, pipi.jadi(), this.laci, ...this.lengan); this.g = sendi(0, 0, 0, this.badan, ...this.kaki); this.fase = 0; this.keluar = 0.2; this.nyala = 0; this.curian = BARANG.korek(); this.curian.scale.setScalar(0.34); this.isiBarang = sendi(0.42, 0.34, 0.16, this.curian); this.badan.add(this.isiBarang);
  }
  // takut 0 sampai 1: laci dan matanya makin masuk ke dalam kotak. api 0 sampai 1.
  gerak(dt, t, m) {
    const takut = m.takut || 0; this.fase += dt * (m.laju > 0 ? 7 + m.laju * 5 : 0); const a = Math.sin(this.fase), jalan = jepit(m.laju * 4, 0, 1), lompat = m.senang ? Math.abs(Math.sin(t * 6)) * 0.14 : 0; this.keluar = ikut(this.keluar, m.senang ? 0.36 : mirip(0.33, -0.08, takut), dt, takut > 0.9 ? 26 : 7);
    this.laci.position.y = this.keluar; this.nyala = ikut(this.nyala, m.api || 0, dt, 14); const k = this.nyala * (1 + Math.sin(t * 31) * 0.1 + Math.sin(t * 47) * 0.07); this.api.scale.set(Math.max(0.001, k), Math.max(0.001, k * (1 + Math.sin(t * 23) * 0.14)), Math.max(0.001, k)); this.api.visible = this.nyala > 0.02;
    this.badan.position.y = 0.22 + Math.abs(a) * 0.04 * jalan + lompat; this.badan.rotation.set(jalan * 0.07 + (m.capek ? 0.2 : 0), 0, a * 0.07 * jalan + (takut > 0.45 ? Math.sin(t * 46) * 0.022 * takut : 0) + (m.senang ? Math.sin(t * 6) * 0.1 : 0)); this.kaki.forEach((x, i) => { x.rotation.x = a * (i ? 1 : -1) * 0.6 * jalan; x.position.y = 0.24 + lompat; });
    // Tangannya berpegangan di bibir kotak seperti orang mengintip.
    this.lengan.forEach((l, i) => { const s = i ? 1 : -1; l.rotation.set(m.senang ? -2.6 : -0.45 - a * s * 0.2 * jalan, 0, s * (m.senang ? 0.35 : 0.42)); }); const q = kedip(t, 0.45); this.mata.forEach((x) => x.atur(m.lirik[0], m.lirik[1], (takut > 0.6 ? 1 : 0.9) * q)); this.mulut.scale.set(takut > 0.3 ? 0.55 : 1, m.senang ? 1.5 : takut > 0.3 ? 0.9 : 1, 1);
  }
}

/* ---------- Kaoskuki: badannya selang yang bisa melar ---------- */
const WARNA_KAUS = (u) => (u > 0.86 ? '#16a394' : u > 0.5 && u < 0.62 ? '#16a394' : u < 0.13 ? '#fff1da' : Math.floor(u * 19) % 2 ? '#ef4b83' : '#fff1da'), WARNA_KAUS2 = (u) => (u > 0.86 || (u > 0.5 && u < 0.62) ? '#3a3560' : u < 0.13 ? '#fff1da' : Math.floor(u * 19) % 2 ? '#7a6cf0' : '#fff1da');
export class Selang {
  constructor(n, sisi, warna) {
    this.n = n; this.sisi = sisi; const jml = n * sisi * 6 + sisi * 3, g = new THREE.BufferGeometry(); this.pos = new Float32Array(jml * 3); this.nor = new Float32Array(jml * 3); const w = new Float32Array(jml * 3), c = new THREE.Color(); let i = 0;
    for (let a = 0; a < n; a++) for (let b = 0; b < sisi; b++) { c.set(warna((a + 0.5) / n)).multiplyScalar(1 + (((a * 7 + b * 13) % 5) / 5 - 0.4) * 0.09); for (let j = 0; j < 6; j++) c.toArray(w, i++ * 3); } for (let b = 0; b < sisi * 3; b++) c.set(warna(1)).toArray(w, i++ * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(w, 3)); this.o = new THREE.Mesh(g, BAHAN); this.o.frustumCulled = false; this.cincin = Array.from({ length: n + 1 }, () => Array.from({ length: sisi }, () => V())); this.poros = Array.from({ length: n + 1 }, () => V());
  }
  bentuk(jalur, jari, atas = V(0, 0, 1)) {
    const { n, sisi, poros, cincin, pos, nor } = this, T = V(), A = V(), B = V(), a = V(), b = V(), N = V(); for (let i = 0; i <= n; i++) poros[i].copy(jalur(i / n)); A.copy(atas);
    for (let i = 0; i <= n; i++) { T.subVectors(poros[Math.min(n, i + 1)], poros[Math.max(0, i - 1)]).normalize(); A.addScaledVector(T, -A.dot(T)); if (A.lengthSq() < 1e-6) A.set(1, 0, 0).addScaledVector(T, -T.x); A.normalize(); B.crossVectors(T, A); const r = jari(i / n); for (let j = 0; j < sisi; j++) { const s = (j / sisi) * Math.PI * 2; cincin[i][j].copy(poros[i]).addScaledVector(A, Math.cos(s) * r).addScaledVector(B, Math.sin(s) * r); } }
    this.ujung = { p: poros[n], arah: T.clone(), atas: A.clone() }; let k = 0; const tiga = (x, y, z) => { N.crossVectors(a.subVectors(y, x), b.subVectors(z, x)).normalize(); for (const p of [x, y, z]) { p.toArray(pos, k * 3); N.toArray(nor, k++ * 3); } };
    for (let i = 0; i < n; i++) for (let j = 0; j < sisi; j++) { const q = (j + 1) % sisi; tiga(cincin[i][j], cincin[i][q], cincin[i + 1][q]); tiga(cincin[i][j], cincin[i + 1][q], cincin[i + 1][j]); } const pucuk = V().copy(poros[n]).addScaledVector(T, jari(1) * 0.55); for (let j = 0; j < sisi; j++) tiga(cincin[n][j], cincin[n][(j + 1) % sisi], pucuk);
    const g = this.o.geometry; g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; if (!g.boundingSphere) g.computeBoundingSphere();
  }
}
// Kaus kaki berdiri: karetnya di lantai, tumitnya di belukan, dan ujung jarinya jadi muka.
const jalurKaus = (u, goyang = 0, tekuk = 0) => { const a = jepit(u / 0.56, 0, 1), b = jepit((u - 0.56) / 0.44, 0, 1); return V(Math.sin(u * 3 + goyang) * 0.03 * u + goyang * 0.12 * u, a * 0.62 + Math.sin(b * Math.PI * 0.5) * 0.1 - tekuk * u * u * 0.35, -0.03 - Math.sin(a * Math.PI) * 0.07 + b * b * 0.1 + b * 0.36); };
const jariKaus = (u) => (u < 0.13 ? 0.185 : u < 0.46 ? 0.155 : u < 0.66 ? 0.155 + Math.sin(((u - 0.46) / 0.2) * Math.PI) * 0.045 : u < 0.9 ? 0.165 : mirip(0.165, 0.1, (u - 0.9) / 0.1));
class Kaoskuki {
  constructor() {
    this.selang = new Selang(19, 9, WARNA_KAUS); this.mata = [-1, 1].map((s) => { const m = new Mata(0.12, '#0f7d72'); m.g.position.set(s * 0.1, 0.16, -0.13); m.g.rotation.x = -0.12; return m; }); const muka = new Model(41, 0); muka.lempeng([[-0.09, 0.03], [0.09, 0.03], [0.075, -0.03], [0, -0.065], [-0.075, -0.03]], 0.02, '#6b1630', [0, -0.02, 0.05]).lempeng([[-0.05, -0.025], [0.05, -0.025], [0, -0.06]], 0.028, '#ff7d8e', [0, -0.02, 0.05]).kotak(0.035, 0.03, 0.03, PUTIH, [-0.04, 0, 0.066]);
    muka.lempeng([[-0.05, -0.05], [0.05, -0.045], [0.045, 0.05], [-0.05, 0.045]], 0.016, '#ffc93a', [0.13, 0.02, -0.12, 0, 1.25, 0]); this.muka = sendi(0, 0, 0, muka.jadi(), ...this.mata.map((m) => m.g)); this.g = sendi(0, 0, 0, this.selang.o, this.muka); this.fase = 0; this.curian = BARANG.kaus(); this.curian.scale.setScalar(0.5); this.isiBarang = sendi(0.34, 0.1, 0.1, this.curian); this.g.add(this.isiBarang); this.gepeng = 0;
  }
  #pasangMuka() { const { p, arah, atas } = this.selang.ujung, z = arah.clone(), y = atas.clone(), x = V().crossVectors(y, z); this.muka.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z)); this.muka.position.copy(p); }
  gerak(dt, t, m) {
    this.fase += dt * (m.laju > 0 ? 9 : 0); const lompat = m.laju > 0 ? Math.abs(Math.sin(this.fase)) : 0, girang = m.senang ? Math.abs(Math.sin(t * 6)) : 0, goyang = Math.sin(t * (m.capek ? 5 : 1.8)) * (m.capek ? 0.5 : 0.16) + (m.senang ? Math.sin(t * 6) * 0.25 : 0), tekuk = m.capek ? 0.45 : 0.04 + lompat * 0.12, y = lompat * 0.13 + girang * 0.13;
    this.selang.bentuk((u) => { const p = jalurKaus(u, goyang, tekuk); p.y = p.y * (1 + (lompat + girang) * 0.1) + y; return p; }, jariKaus, V(0, 0, 1)); this.selang.ujung.atas.set(0, 1, 0).addScaledVector(this.selang.ujung.arah, -this.selang.ujung.arah.y).normalize(); this.#pasangMuka(); const k = kedip(t, 0.77); this.mata.forEach((x) => x.atur(m.lirik[0], m.lirik[1], (m.capek ? 0.5 : 0.88) * k)); this.isiBarang.position.y = 0.05 + y * 0.6;
  }
  /** Ditarik dari tempat gelap: karetnya di B dekat pemain, kepalanya masih di A. */
  melar(A, B, t, tegang, panjang) { const kendur = (1 - tegang) * 0.16, n = V().subVectors(A, B); this.selang.bentuk((u) => V().copy(B).addScaledVector(n, u).add(V(Math.sin(u * 9 + t * 3) * 0.012 * (1 - tegang), -Math.sin(u * Math.PI) * kendur + Math.sin(u * 26 - t * 40) * 0.008 * tegang, 0)), (u) => jariKaus(u) * mirip(0.42, 0.27, panjang) * (1 - tegang * 0.18) * (u > 0.93 ? 0.5 : 1), V(0, 1, 0)); }
}
export const MONSTER = { sandal: () => new Sandalung(), korek: () => new Korekor(), kaus: () => new Kaoskuki() };

/* ---------- Kaleng biskuit bekas isi rengginang ---------- */
const rengginang = (b) => { const m = new Model(b, 0.12); for (let i = 0; i < 15; i++) { const a = i * 2.4, r = Math.sqrt(i / 15) * 0.05; m.bola(0.015, i % 4 ? '#f1c988' : '#dca45c', [Math.cos(a) * r, (i % 3) * 0.004, Math.sin(a) * r, i, i * 2, 0, [1.2, 0.7, 1]], { rinci: 0 }); } for (let i = 0; i < 4; i++) m.bola(0.012, '#8a4a22', [Math.cos(i * 1.7) * 0.022, 0.012, Math.sin(i * 1.7) * 0.026, 0, 0, 0, [1.5, 0.5, 1]], { rinci: 0 }); return m.jadi(); };
export class Kaleng {
  constructor() {
    const R = 0.128, T = 0.105, biru = '#1f3a93', emas = '#ffcf4a', m = new Model(51, 0.05); m.tabung(R, R * 0.97, T, 18, (c) => biru, [0, T / 2, 0], { buka: true }).tabung(R * 0.94, R * 0.94, T * 0.98, 18, '#2a2233', [0, T / 2, 0], { buka: true }).tabung(R * 0.94, R * 0.94, 0.004, 18, '#3a3046', [0, 0.006, 0]);
    for (let i = 0; i < 18; i++) { const a = (i / 18) * Math.PI * 2, x = Math.sin(a), z = Math.cos(a); m.ruas([x * R * 1.0, T, z * R * 1.0], [Math.sin(a + 0.35) * R * 1.0, T, Math.cos(a + 0.35) * R * 1.0], 0.006, 0.006, emas, 4); if (i % 2) m.lempeng([[-0.017, 0], [0.017, 0], [0.012, 0.026], [0, 0.036], [-0.012, 0.026]], 0.004, i % 4 === 1 ? '#ff8b3d' : '#fff1da', [x * R * 0.985, T * 0.3, z * R * 0.985, 0, a, 0], { beda: 0.02 }); }
    const l = new Model(52, 0.04); l.tabung(R * 1.045, R * 1.045, 0.028, 18, '#27479f', [0, 0, 0], { buka: true }).tabung(R * 0.99, R * 1.045, 0.009, 18, emas, [0, 0.018, 0]).tabung(R * 0.8, R * 0.8, 0.006, 18, '#ff8b3d', [0, 0.024, 0]).tabung(R * 0.56, R * 0.56, 0.006, 12, '#fff1da', [0, 0.028, 0]).tabung(R * 0.2, R * 0.2, 0.006, 6, '#ff8b3d', [0, 0.033, 0]);
    this.R = R; this.T = T; this.tutup = l.jadi(); this.isi = [1, 2, 3].map((i) => { const r = rengginang(60 + i); r.position.set(Math.cos(i * 2.1) * 0.045, 0.02 + i * 0.012, Math.sin(i * 2.1) * 0.04); r.rotation.set(0.2 * (i - 2), i, 0.12); return r; }); this.g = sendi(0, 0, 0, m.jadi(), this.tutup, ...this.isi); this.rapat = 0; this.goyang = 0; this.benjol = 0; this.fase = 0;
  }
  gedor() { this.goyang = 1; }
  // rapat: 0 tutupnya terbuka di samping, 1 menutup.
  gerak(dt, rapat, sisa) { this.rapat = ikut(this.rapat, rapat, dt, rapat > this.rapat ? 34 : 9); this.goyang = Math.max(0, this.goyang - dt * 5); this.fase += dt * 60; const k = this.rapat, g = this.goyang; this.tutup.position.set(mirip(0.115, 0, k), mirip(0.17, this.T + 0.002, k) + g * k * 0.022, mirip(-0.05, 0, k)); this.tutup.rotation.set(mirip(-0.5, 0, k) + Math.sin(this.fase) * g * k * 0.12, 0, mirip(-1.0, 0, k) + Math.cos(this.fase * 0.8) * g * k * 0.14); this.isi.forEach((r, i) => { r.visible = i < sisa; }); this.g.rotation.z = Math.sin(this.fase * 0.7) * g * 0.1; }
}
