// Perakit bentuk low poly. Banyak bentuk kecil digabung jadi satu jaring dengan warna di tiap sudutnya, jadi HP cukup menggambar sekali.
import * as THREE from 'three';
export const BAHAN = { biasa: new THREE.MeshLambertMaterial({ vertexColors: true }), nyala: new THREE.MeshBasicMaterial({ vertexColors: true, toneMapped: false }) };
const simpan = {}, datar = (g) => (g.index ? g.toNonIndexed() : g), ambil = (k, f) => (simpan[k] ||= datar(f()));
export const balok = (w = 1, h = 1, d = 1) => ({ g: ambil('balok', () => new THREE.BoxGeometry(1, 1, 1).translate(0, 0.5, 0)), s: [w, h, d] });
// Tabung berdiri di atas y = 0. a: jari-jari atas, b: jari-jari bawah, n: banyak sisi.
export const tabung = (a, b, h, n = 7) => ({ g: ambil(`t${(a / (b || 1)).toFixed(3)},${b ? 1 : 0},${n}`, () => new THREE.CylinderGeometry(b ? a / b : 1, b ? 1 : 0, 1, n).translate(0, 0.5, 0)), s: [b || a, h, b || a] });
export const kerucut = (r, h, n = 7) => ({ g: ambil('k' + n, () => new THREE.ConeGeometry(1, 1, n).translate(0, 0.5, 0)), s: [r, h, r] });
export const bola = (r, y = r, d = r, halus = 1) => ({ g: ambil('b' + halus, () => new THREE.IcosahedronGeometry(1, halus)), s: [r, y, d] });
export const cincin = (r, tebal, n = 12, busur = Math.PI * 2, m = 5) => ({ g: ambil(`c${(tebal / r).toFixed(3)},${n},${busur.toFixed(2)},${m}`, () => new THREE.TorusGeometry(1, tebal / r, m, n, busur)), s: [r, r, r] });
// Prisma dari garis tepi datar, untuk bentuk seperti ikan atau potongan martabak. Tebalnya ke arah z.
export const irisan = (titik, tebal) => ({ g: datar(new THREE.ExtrudeGeometry(new THREE.Shape(titik.map(([x, y]) => new THREE.Vector2(x, y))), { depth: tebal, bevelEnabled: false }).translate(0, 0, -tebal / 2)), s: [1, 1, 1] });
export const kain = (titik) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(titik.flat(), 3)); return { g, s: [1, 1, 1] }; };

let benih = 7; export const acak = () => { benih = (benih * 48271) % 2147483647; return benih / 2147483647; };
const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), N = new THREE.Vector3(), W = new THREE.Color();
export class Rakit {
  constructor() { this.isi = { biasa: [[], [], []], nyala: [[], [], []] }; this.m = new THREE.Matrix4(); }
  // letak: { x, y, z, rx, ry, rz, s }. nyala: warna tidak terpengaruh cahaya. belang: beda terang antarsisi.
  tambah({ g, s }, warna, letak = {}, { nyala = false, belang = 0.05 } = {}) {
    const m = this.m.clone().multiply(matriks(letak)).scale(new THREE.Vector3(...s)), p = g.attributes.position, [P, Q, R] = this.isi[nyala ? 'nyala' : 'biasa'], balik = m.determinant() < 0;
    for (let i = 0; i < p.count; i += 3) {
      A.fromBufferAttribute(p, i).applyMatrix4(m); B.fromBufferAttribute(p, i + (balik ? 2 : 1)).applyMatrix4(m); C.fromBufferAttribute(p, i + (balik ? 1 : 2)).applyMatrix4(m);
      N.copy(B).sub(A).cross(W3.copy(C).sub(A)).normalize(); W.set(typeof warna === 'function' ? warna(i / 3, A, B, C) : warna); if (!nyala && belang) W.multiplyScalar(1 + (acak() - 0.5) * 2 * belang);
      for (const v of [A, B, C]) { P.push(v.x, v.y, v.z); Q.push(N.x, N.y, N.z); R.push(W.r, W.g, W.b); }
    } return this;
  }
  di(letak, f) { const lama = this.m; this.m = lama.clone().multiply(matriks(letak)); f(this); this.m = lama; return this; }
  jadi({ bayangan = true } = {}) {
    const G = new THREE.Group(); for (const [k, [p, n, c]] of Object.entries(this.isi)) { if (!p.length) continue; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); const o = new THREE.Mesh(g, BAHAN[k]); o.castShadow = o.receiveShadow = bayangan && k === 'biasa'; G.add(o); } return G;
  }
}
const W3 = new THREE.Vector3(), E = new THREE.Euler(), K = new THREE.Quaternion();
const matriks = ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1 }) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), K.setFromEuler(E.set(rx, ry, rz)), Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s));
