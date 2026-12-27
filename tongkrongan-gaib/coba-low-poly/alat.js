// Perakit low poly untuk percobaan Tongkrongan Gaib. Dasarnya sama dengan Tertimpa Tangga, ditambah badan bersegi, helai runcing, dan potongan datar untuk muka.
import * as THREE from 'three';
import { BAHAN, Model, V, acak, nada } from '../../tertimpa-tangga/src/bentuk.js';
export { BAHAN, V, acak, nada };
// Tidak terkena cahaya: mata, api, langit, dan latar jauh.
export const NYALA = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide, fog: false });
export const campur = (a, b, t) => '#' + new THREE.Color(a).lerp(new THREE.Color(b), Math.min(1, Math.max(0, t))).getHexString();
/** Garis tepi setangkup. kanan: titik [x, y] sisi kanan dari atas ke bawah, mulai dan berakhir di x = 0. Hasilnya berlawanan arah jarum jam. */
export const setangkup = (kanan) => [kanan[0], ...kanan.slice(1, -1).map(([x, y]) => [-x, y]), kanan.at(-1), ...kanan.slice(1, -1).reverse()];
/** Segi banyak: n titik di elips. */
export const segiN = (x, y, rx, ry, n = 8, putar = Math.PI / n) => Array.from({ length: n }, (_, i) => { const a = putar + (i / n) * Math.PI * 2; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; });

export class Rakit extends Model {
  constructor(benih = 7, beda = 0.05) { super(benih, beda); }
  segitiga(titik, warna, T, opsi) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(titik.flatMap((p) => [p.x, p.y, p.z]), 3)); return this.tambah(g, warna, T, opsi); }
  // Menyambung cincin titik jadi kulit bersegi. selang: tiap cincin bergeser setengah langkah, jadi mukanya segitiga berselang-seling.
  sambung(cincin, warna, T, { selang = false, tutup = [true, true], per = 1, beda } = {}) {
    const n = cincin[0].length, t = [];
    for (let i = 0; i < cincin.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, [A, B] = [cincin[i], cincin[i + 1]]; if (selang && i % 2 === 0) t.push(A[j], A[k], B[j], A[k], B[k], B[j]); else t.push(A[j], A[k], B[k], A[j], B[k], B[j]); }
    this.segitiga(t, warna, T, { per, beda });
    const kipas = (c) => { const h = []; for (let j = 1; j < n - 1; j++) h.push(c[0], c[j], c[j + 1]); return h; };
    if (tutup[0]) this.segitiga(kipas([...cincin[0]].reverse()), warna, T, { per: n - 2, beda }); if (tutup[1]) this.segitiga(kipas(cincin.at(-1)), warna, T, { per: n - 2, beda }); return this;
  }
  // Benda putar bersegi n. lapis: [tinggi, jari-jari]. rata: bagian depan dipotong rata di z itu. gerigi: naik turun titik di cincin terakhir.
  segi(lapis, n, warna, T, { kocok = 0, rata = 9, pipih = 1, putar = 0, selang = true, tutup, per, beda, gerigi = [0, 0] } = {}) {
    const c = lapis.map(([y, q], i) => Array.from({ length: n }, (_, j) => { const a = ((j + (selang && i % 2 ? 0.5 : 0)) / n) * Math.PI * 2 + putar, s = i === lapis.length - 1 && j % 2 ? 1 : 0, r = q * (1 + (this.r() - 0.5) * kocok) + s * gerigi[1]; return V(Math.sin(a) * r, y + (this.r() - 0.5) * kocok * 0.25 + s * gerigi[0], Math.min(rata, Math.cos(a) * r * pipih)); }));
    return this.sambung(c, warna, T, { selang, tutup, per, beda });
  }
  // Batu asahan: garis tepi yang sama ditumpuk dari belakang ke depan. lapis: [z, skala x, skala y, geser y].
  permata(garis, lapis, warna, T, opsi) { return this.sambung(lapis.map(([z, sx, sy = sx, dy = 0]) => garis.map(([x, y]) => V(x * sx, y * sy + dy, z))), warna, T, opsi); }
  // Helai runcing berpenampang wajik mengikuti titik-titiknya.
  helai(titik, lebar, warna, { pipih = 0.42, luar = (P) => V(P.x, 0, P.z), T, beda, per = 1 } = {}) {
    const P = titik.map((p) => (p.isVector3 ? p : V(...p))), n = P.length, irisan = P.map((p, i) => {
      const t = V().subVectors(P[Math.min(n - 1, i + 1)], P[Math.max(0, i - 1)]).normalize(), N = luar(p).clone(); N.addScaledVector(t, -N.dot(t)).normalize(); const B = t.clone().cross(N), l = Array.isArray(lebar) ? lebar[i] : i === n - 1 ? 0 : lebar * [0.62, 1, 0.88, 0.7][Math.min(i, 3)];
      return [[B, -l], [N, l * pipih], [B, l], [N, -l * pipih]].map(([d, q]) => p.clone().addScaledVector(d, q));
    });
    return this.sambung(irisan, warna, T, { tutup: [false, false], beda, per });
  }
  // Potongan datar di bidang z.
  rata(titik, z, warna, beda = 0) { return this.bidang(titik.map(([x, y]) => [x, y, z]), warna, beda); }
  // Garis patah setebal t.
  coret(titik, t, z, warna) {
    const P = titik.map(([x, y]) => new THREE.Vector2(x, y)), sisi = P.map((p, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(P.length - 1, i + 1)], d = b.clone().sub(a).normalize(); return [-d.y * t * 0.5, d.x * t * 0.5]; });
    for (let i = 0; i < P.length - 1; i++) this.rata([[P[i].x - sisi[i][0], P[i].y - sisi[i][1]], [P[i + 1].x - sisi[i + 1][0], P[i + 1].y - sisi[i + 1][1]], [P[i + 1].x + sisi[i + 1][0], P[i + 1].y + sisi[i + 1][1]], [P[i].x + sisi[i][0], P[i].y + sisi[i][1]]], z, warna); return this;
  }
  jadi(bahan) { const o = super.jadi(); if (bahan) { o.material = bahan; o.castShadow = o.receiveShadow = false; } return o; }
}
