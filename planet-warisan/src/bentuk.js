// Alat bantu low poly untuk three.js: muka datar, warna per muka, tanpa tekstur. Satu Model jadi satu kali gambar.
import * as THREE from 'three';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
export const acak = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const BAHAN = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
/** Terang atau gelapkan warna. k di bawah 1 berarti lebih gelap. */
export const nada = (w, k) => '#' + new THREE.Color(w).multiplyScalar(k).getHexString();

export const susun = ([x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1] = []) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), Array.isArray(s) ? V(...s) : V(s, s, s));

export class Model {
  constructor(benih = 7, beda = 0.07) { this.r = acak(benih); this.beda = beda; this.p = []; this.n = []; this.c = []; this.q = []; this.m = new THREE.Matrix4(); }
  /** Rupa semua muka yang ditambahkan di dalam fn, lihat RUPA di gaya/halus.js. */
  rupa(jenis, fn) { const dari = this.p.length / 9; fn(this); for (let i = dari; i < this.p.length / 9; i++) this.q[i] ??= jenis; return this; }
  antara(a, b) { return a + (b - a) * this.r(); }
  pilih(daftar) { return daftar[Math.floor(this.r() * daftar.length)]; }
  // Semua yang ditambahkan di dalam fn ikut letak T = [x, y, z, putar x, putar y, putar z, skala].
  di(T, fn) { const lama = this.m; this.m = lama.clone().multiply(susun(T)); fn(this); this.m = lama; return this; }
  // Sama seperti di(), tapi letaknya sudah berupa matriks. Dipakai untuk menaruh benda di permukaan planet.
  pada(M, fn) { const lama = this.m; this.m = lama.clone().multiply(M); fn(this); this.m = lama; return this; }
  muka(A, B, C, w) {
    const n = V().subVectors(B, A).cross(V().subVectors(C, A)); if (n.lengthSq() < 1e-14) return; n.normalize();
    for (const P of [A, B, C]) { this.p.push(P.x, P.y, P.z); this.n.push(n.x, n.y, n.z); this.c.push(w.r, w.g, w.b); }
  }
  // warna: kode warna, atau fungsi (tengah muka, arah muka, pengacak). Hasil kosong berarti muka itu dilewati.
  tambah(geo, warna, T, { per = 1, beda = this.beda, terang = 1 } = {}) {
    const q = geo.index ? geo.toNonIndexed() : geo, a = q.attributes.position, m = this.m.clone().multiply(susun(T)), c = new THREE.Color();
    for (let i = 0; i < a.count; i += 3 * per) {
      const n = Math.min(3 * per, a.count - i), t = Array.from({ length: n }, (_, j) => V().fromBufferAttribute(a, i + j)), tengah = V();
      for (const p of t) tengah.addScaledVector(p, 1 / n);
      const arah = V().subVectors(t[1], t[0]).cross(V().subVectors(t[2], t[0])).normalize(), w = typeof warna === 'function' ? warna(tengah, arah, this.r) : warna;
      if (!w) continue; c.set(w).multiplyScalar(terang * (1 + (this.r() * 2 - 1) * beda)); for (const p of t) p.applyMatrix4(m);
      for (let j = 0; j < n; j += 3) this.muka(t[j], t[j + 1], t[j + 2], c);
    }
    return this;
  }
  kotak(l, t, d, warna, T, { atas = 1, beda, per = 2, terang } = {}) {
    const g = new THREE.BoxGeometry(l, t, d), p = g.attributes.position;
    if (atas !== 1) for (let i = 0; i < p.count; i++) if (p.getY(i) > 0) { p.setX(i, p.getX(i) * atas); p.setZ(i, p.getZ(i) * atas); }
    return this.tambah(g, warna, T, { per, beda, terang });
  }
  tabung(r1, r0, t, n, warna, T, { buka = false, dari = 0, lebar = Math.PI * 2, beda, terang } = {}) { return this.tambah(new THREE.CylinderGeometry(r1, r0, t, n, 1, buka, dari, lebar), warna, T, { per: r1 && r0 ? 2 : 1, beda, terang }); }
  batu(r, warna, T, { rinci = 1, kocok = 0, beda, terang } = {}) {
    const g = new THREE.IcosahedronGeometry(r, rinci), p = g.attributes.position;
    if (kocok) for (let i = 0; i < p.count; i++) { const k = Math.sin(Math.round(p.getX(i) * 97) * 12.9 + Math.round(p.getY(i) * 97) * 78.2 + Math.round(p.getZ(i) * 97) * 37.7) * 43758.5, f = 1 + (k - Math.floor(k) - 0.5) * kocok; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, p.getZ(i) * f); }
    return this.tambah(g, warna, T, { beda, terang });
  }
  ruas(a, b, r0, r1, warna, n = 5, beda) {
    const A = V(...a), B = V(...b), g = new THREE.CylinderGeometry(r1, r0, A.distanceTo(B), n, 1);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize())); A.add(B).multiplyScalar(0.5);
    return this.tambah(g, warna, [A.x, A.y, A.z], { per: 2, beda });
  }
  bidang(titik, warna, beda = this.beda, terang = 1) {
    const q = titik.map((p) => V(...p).applyMatrix4(this.m)), c = new THREE.Color(warna).multiplyScalar(terang * (1 + (this.r() * 2 - 1) * beda));
    for (let i = 1; i < q.length - 1; i++) this.muka(q[0], q[i], q[i + 1], c); return this;
  }
  jadi(bahan = BAHAN) {
    const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', this.p], ['normal', this.n], ['color', this.c]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3));
    if (this.q.length) g.userData.rupa = Uint8Array.from({ length: this.p.length / 9 }, (_, i) => this.q[i] || 0);
    const o = new THREE.Mesh(g, bahan); o.castShadow = o.receiveShadow = true; return o;
  }
}
/** Benda putar dari garis tepinya: [[jari-jari, tinggi], ...]. Arah garisnya dirapikan sendiri, karena permukaan yang terbalik jadi gelap. dalam: yang terlihat sisi dalamnya. */
export const putar = (m, garis, n, warna, T, { dalam = false, ...o } = {}) => { const luas = garis.reduce((a, [x, y], i) => { const [p, q] = garis[(i + 1) % garis.length]; return a + x * q - p * y; }, 0), g = luas > 0 !== dalam ? garis : [...garis].reverse(); m.tambah(new THREE.LatheGeometry(g.map(([x, y]) => new THREE.Vector2(x, y)), n), warna, T, { per: 2, ...o }); };
