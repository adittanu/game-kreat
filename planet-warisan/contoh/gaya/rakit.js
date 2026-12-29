// Perakit bentuk untuk percobaan gaya. Beda dengan src/bentuk.js: lengkungannya bisa halus, punya letak gambar (uv), dan tiap bahan dipisah.
import * as THREE from 'three'; import { mergeGeometries, mergeVertices } from '../../../situs/pustaka/three-0.187.0/addons/utils/BufferGeometryUtils.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), halus = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, campur = (a, b, k) => a + (b - a) * k;
const { PI, sin, cos, max, round } = Math, TAU = PI * 2;
const letak = ([x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1] = []) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));

/** Membulatkan sudut garis tepi benda putar, supaya tepinya menangkap cahaya. */
export function bulatkan(garis, r = 0.02, n = 3) {
  const hasil = [garis[0]]; for (let i = 1; i < garis.length - 1; i++) { const [a, b, c] = [garis[i - 1], garis[i], garis[i + 1]].map((p) => new THREE.Vector2(...p)), u = a.clone().sub(b), v = c.clone().sub(b), k = Math.min(r, u.length() * 0.45, v.length() * 0.45); u.setLength(k).add(b); v.setLength(k).add(b); for (let j = 0; j <= n; j++) { const t = j / n; hasil.push([campur(campur(u.x, b.x, t), campur(b.x, v.x, t), t), campur(campur(u.y, b.y, t), campur(b.y, v.y, t), t)]); } } hasil.push(garis.at(-1)); return hasil;
}
export class Rakit {
  constructor({ rinci = 1, datar = false } = {}) { this.rinci = rinci; this.datar = datar; this.m = new THREE.Matrix4(); this.isi = {}; this.b = 'badan'; }
  ruas(n) { return max(5, round(n * this.rinci)); }
  di(T, fn) { const lama = this.m; this.m = lama.clone().multiply(T.isMatrix4 ? T : letak(T)); fn(this); this.m = lama; }
  bagian(nama, fn) { this.b = nama; fn(this); }
  /** warna: kode warna, atau fungsi (titik, arah) dalam ukuran benda itu sendiri. perMuka: satu warna untuk tiap muka, supaya batas motifnya tajam. */
  tambah(g, bahan, warna = '#ffffff', { T, perMuka = this.datar } = {}) {
    if (!g.index) g = mergeVertices(g); if (!g.userData.jadi) g.computeVertexNormals(); g = g.toNonIndexed(); const p = g.attributes.position, n = g.attributes.normal, c = new Float32Array(p.count * 3), w = new THREE.Color(), P = V(), N = V(), Q = V();
    for (let i = 0; i < p.count; i += 3) for (let j = 0; j < 3; j++) { if (typeof warna !== 'function') w.set(warna); else if (perMuka) { if (!j) { P.set(0, 0, 0); N.set(0, 0, 0); for (let k = 0; k < 3; k++) { P.addScaledVector(Q.fromBufferAttribute(p, i + k), 1 / 3); N.add(Q.fromBufferAttribute(n, i + k)); } w.set(warna(P, N.normalize(), i / 3)); } } else w.set(warna(P.fromBufferAttribute(p, i + j), N.fromBufferAttribute(n, i + j), i / 3)); w.toArray(c, (i + j) * 3); }
    g.setAttribute('color', new THREE.BufferAttribute(c, 3)); if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(p.count * 2), 2)); for (const k in g.attributes) if (!['position', 'normal', 'uv', 'color'].includes(k)) g.deleteAttribute(k);
    const M = T ? this.m.clone().multiply(letak(T)) : this.m; g.applyMatrix4(M); if (M.determinant() < 0) { for (const k of ['position', 'normal', 'uv', 'color']) { const a = g.attributes[k], s = a.itemSize; for (let i = 0; i < a.count; i += 3) for (let q = 0; q < s; q++) { const t = a.array[(i + 1) * s + q]; a.array[(i + 1) * s + q] = a.array[(i + 2) * s + q]; a.array[(i + 2) * s + q] = t; } } }
    ((this.isi[this.b] ??= {})[bahan] ??= []).push(g); return this;
  }
  bola(r, bahan, warna, T, { n = 20, bentuk, dari = [0, TAU], ...o } = {}) { const g = this.datar ? new THREE.IcosahedronGeometry(r, max(1, round(n / 7))) : new THREE.SphereGeometry(r, this.ruas(n), this.ruas(n * 0.7), dari[0], dari[1]); if (bentuk) { const p = g.attributes.position, v = V(); for (let i = 0; i < p.count; i++) { bentuk(v.fromBufferAttribute(p, i)); p.setXYZ(i, v.x, v.y, v.z); } } return this.tambah(sambung(g), bahan, warna, { T, ...o }); }
  putar(garis, bahan, warna, T, { n = 28, dari = 0, lebar = TAU, ...o } = {}) { return this.tambah(sambung(new THREE.LatheGeometry(garis.map(([x, y]) => new THREE.Vector2(max(x, 0.0001), y)), this.ruas(n), dari, lebar)), bahan, warna, { T, ...o }); }
  cincin(R, r, bahan, warna, T, { n = 28, k = 8, ...o } = {}) { return this.tambah(sambung(new THREE.TorusGeometry(R, r, this.ruas(k), this.ruas(n))), bahan, warna, { T, ...o }); }
  /** Pipa lewat titik-titik dengan tebal yang berubah. pipih: tebal ke arah `arah`, sebagai bagian dari lebarnya. tutup: ujung depan dan belakangnya membulat. */
  pipa(titik, tebal, bahan, warna, { n = 10, m = 12, pipih = 1, arah = [0, 0, 1], tutup = [true, true], tertutup = false, T, ...o } = {}) {
    const K = new THREE.CatmullRomCurve3(titik.map((t) => V(...t)), tertutup, 'centripetal'), N = this.ruas(n), M = this.datar ? max(titik.length - 1, round(m * 0.6)) : this.ruas(m), r = (t) => { const x = t * (tebal.length - 1), i = Math.min(tebal.length - 2, Math.floor(x)); return tebal.length < 2 ? tebal[0] : campur(tebal[i], tebal[i + 1], x - i); }, cincin = [], X = typeof arah === 'function' ? arah : () => arah;
    const lingkar = (P, t3, a, r) => { const A = V(...a).addScaledVector(t3, -V(...a).dot(t3)).normalize(), B = V().crossVectors(t3, A); return Array.from({ length: N + 1 }, (_, i) => { const s = (i / N) * TAU; return P.clone().addScaledVector(B, cos(s) * r).addScaledVector(A, sin(s) * r * pipih); }); };
    const C = this.datar ? 2 : 4; if (tutup[0] && !tertutup) for (let i = 0; i < C; i++) { const s = (i / C) * PI / 2, t3 = K.getTangentAt(0), R = r(0); cincin.push([lingkar(K.getPointAt(0).addScaledVector(t3, -cos(s) * R * Math.min(1, pipih + 0.35)), t3, X(0), max(0.0004, sin(s) * R)), 0]); }
    for (let i = 0; i <= M; i++) { const t = i / M; cincin.push([lingkar(K.getPointAt(t), K.getTangentAt(t), X(t), max(0.0004, r(t))), t]); }
    if (tutup[1] && !tertutup) for (let i = C - 1; i >= 0; i--) { const s = (i / C) * PI / 2, t3 = K.getTangentAt(1), R = r(1); cincin.push([lingkar(K.getPointAt(1).addScaledVector(t3, cos(s) * R * Math.min(1, pipih + 0.35)), t3, X(1), max(0.0004, sin(s) * R)), 1]); }
    const p = [], uv = [], idx = []; cincin.forEach(([L, t]) => L.forEach((v, i) => { p.push(v.x, v.y, v.z); uv.push(i / N, t); })); for (let j = 0; j < cincin.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i, b = a + 1, c = a + N + 1, d = c + 1; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return this.tambah(sambung(g), bahan, warna, { T, ...o });
  }
  /** Lembaran dari garis tepi di bidang xy, tebalnya ke arah z, tepinya membulat. */
  pelat(garis, tebal, bahan, warna, T, { tepi = 0.012, n = 14, ...o } = {}) { const s = garis instanceof THREE.Shape ? garis : new THREE.Shape(garis.map((t) => new THREE.Vector2(...t))), g = new THREE.ExtrudeGeometry(s, { depth: tebal, bevelEnabled: tepi > 0, bevelSize: tepi, bevelThickness: tepi, bevelSegments: this.datar ? 1 : 3, curveSegments: this.ruas(n) }); return this.tambah(sambung(g), bahan, warna, { T, ...o }); }
  /** Jala dari fungsi (u, v) ke titik. */
  jala(fn, nu, nv, bahan, warna, o = {}) { const p = [], uv = [], idx = [], U = this.ruas(nu), W = this.ruas(nv); for (let j = 0; j <= W; j++) for (let i = 0; i <= U; i++) { p.push(...fn(i / U, j / W)); uv.push(i / U, j / W); } for (let j = 0; j < W; j++) for (let i = 0; i < U; i++) { const a = j * (U + 1) + i, b = a + 1, c = a + U + 1, d = c + 1; idx.push(a, c, b, b, c, d); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return this.tambah(sambung(g), bahan, warna, o); }
  /** Kelompok berisi bagian-bagiannya. sendi: titik putar tiap bagian. bahan: nama bahan ke Material. garis: bahan garis tepi, kalau ada. */
  jadi(sendi, bahan, { garis, tanpaGaris = [], olah } = {}) {
    const g = new THREE.Group(); g.bagian = {}; g.segitiga = 0; for (const b in this.isi) { const k = new THREE.Group(), P = sendi[b] || [0, 0, 0]; k.position.set(...P); for (const s in this.isi[b]) { const q = mergeGeometries(this.isi[b][s]); olah?.(q, b, s); q.translate(-P[0], -P[1], -P[2]); g.segitiga += q.attributes.position.count / 3; const x = new THREE.Mesh(q, bahan[s] || bahan.lain); x.castShadow = x.receiveShadow = true; k.add(x); if (garis && !tanpaGaris.includes(s)) { const y = new THREE.Mesh(q, garis); y.renderOrder = -1; k.add(y); } } g.add(k); g.bagian[b] = k; } return g;
  }
}
/** Arah permukaan disambung di jahitan uv, supaya tidak ada garis patah di belakang benda bulat. */
function sambung(g) {
  g.deleteAttribute('normal'); if (!g.index) { const n = g.attributes.position.count; g.setIndex(Array.from({ length: n }, (_, i) => i)); } const p = g.attributes.position, idx = g.index, S = new Map(), A = V(), B = V(), C = V(), kunci = (i) => `${round(p.getX(i) * 4e3)},${round(p.getY(i) * 4e3)},${round(p.getZ(i) * 4e3)}`;
  for (let i = 0; i < idx.count; i += 3) { const [a, b, c] = [0, 1, 2].map((j) => idx.getX(i + j)); A.fromBufferAttribute(p, a); B.fromBufferAttribute(p, b).sub(A); C.fromBufferAttribute(p, c).sub(A); B.cross(C); for (const j of [a, b, c]) { const k = kunci(j); (S.get(k) || S.set(k, V()).get(k)).add(B); } }
  const n = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) V().copy(S.get(kunci(i)) || V(0, 1, 0)).normalize().toArray(n, i * 3); g.setAttribute('normal', new THREE.BufferAttribute(n, 3)); g.userData.jadi = true; return g;
}
export { sambung };
