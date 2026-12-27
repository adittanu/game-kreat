// Perkakas bentuk: benda putar, tabung meruncing, dan bola, semuanya halus dan diwarnai per titik supaya hemat tekstur.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z), C = new THREE.Color();
// Kerincian model: 1 untuk memotret, lebih kecil untuk dimainkan di HP. Diatur sebelum modelnya dibuat.
export const RINCI = { v: 1 };
const irit = (n, paling) => Math.max(Math.min(n, paling), Math.round(n * RINCI.v));
export const acak = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
export const haluskan = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };

function jadikan(pos, idx, uv) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.computeVertexNormals(); return g;
}
// Warna rata, atau warna yang diatur fn(warna, x, y, z).
export function cat(g, warna, fn) {
  const p = g.attributes.position, a = new Float32Array(p.count * 3), c = new THREE.Color();
  for (let i = 0; i < p.count; i++) { c.set(warna); if (fn) fn(c, p.getX(i), p.getY(i), p.getZ(i)); a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
export const campur = (c, lain, t) => c.lerp(C.set(lain), t);
export const taruh = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) => g.applyMatrix4(new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(sx, sy, sz)));
export const bola = (rx, ry = rx, rz = rx, r = 28, t = 20) => new THREE.SphereGeometry(1, irit(r, 10), irit(t, 8)).scale(rx, ry, rz);

// Profil halus [r, y] diputar mengelilingi sumbu y. geser(sudut, y, r) mengembalikan r baru, untuk lipatan kain. Tanpa sambungan.
export function profil(titik, n = 60) { return new THREE.CatmullRomCurve3(titik.map(([r, y]) => V(r, y, 0)), false, 'centripetal').getPoints(n).map((p) => [Math.max(0, p.x), p.y]); }
export function putar(titik, { ruas = 48, langkah = 48, geser, naik } = {}) {
  ruas = irit(ruas, 14); langkah = irit(langkah, 12); const p = profil(titik, langkah), pos = [], idx = [];
  p.forEach(([r, y]) => { for (let j = 0; j < ruas; j++) { const a = (j / ruas) * Math.PI * 2, q = geser ? geser(a, y, r) : r; pos.push(Math.sin(a) * q, y + (naik ? naik(a, y) : 0), Math.cos(a) * q); } });
  for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < ruas; j++) { const a = i * ruas + j, b = i * ruas + ((j + 1) % ruas), c = a + ruas, d = b + ruas; idx.push(a, b, d, a, d, c); }
  const g = jadikan(pos, idx), n = g.attributes.normal;
  // Kutub: semua titiknya menumpuk, jadi arahnya disamakan.
  for (const i of [0, p.length - 1]) if (p[i][0] < 0.004) { const m = V(0, 0, 0); for (let j = 0; j < ruas; j++) m.add(V(n.getX(i * ruas + j), n.getY(i * ruas + j), n.getZ(i * ruas + j))); m.normalize(); for (let j = 0; j < ruas; j++) n.setXYZ(i * ruas + j, m.x, m.y, m.z); }
  return g;
}

// Tabung sepanjang kurva. jari(t) menentukan tebal, pipih menggepengkan ke arah luar(titik), lingkar menyambung ujungnya.
export function tabung(titik, jari, { ruas = 10, langkah = 18, pipih = 1, luar, lingkar = false, uv = false } = {}) {
  if (!lingkar) { ruas = irit(ruas, 4); langkah = irit(langkah, 3); }
  const k = new THREE.CatmullRomCurve3(titik.map((p) => (p.isVector3 ? p : V(...p))), lingkar, 'centripetal'), pos = [], idx = [], tuv = [], m = uv ? ruas + 1 : ruas, n = lingkar ? langkah : langkah + 1; let N = null;
  for (let i = 0; i < n + (lingkar && uv ? 1 : 0); i++) {
    const t = lingkar ? (i % langkah) / langkah : 0.5 - 0.5 * Math.cos((Math.PI * i) / langkah), P = k.getPointAt(t), T = k.getTangentAt(t), r = typeof jari === 'function' ? jari(t) : jari;
    if (luar) N = luar(P).clone(); else if (!N) N = Math.abs(T.y) < 0.9 ? V(0, 1, 0) : V(1, 0, 0);
    N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N);
    for (let j = 0; j < m; j++) { const a = (j / ruas) * Math.PI * 2, q = P.clone().addScaledVector(N, Math.cos(a) * r * pipih).addScaledVector(B, Math.sin(a) * r); pos.push(q.x, q.y, q.z); tuv.push(lingkar ? i / langkah : t, j / ruas); }
  }
  const baris = lingkar && uv ? n + 1 : n;
  for (let i = 0; i < (lingkar && !uv ? n : baris - 1); i++) for (let j = 0; j < ruas; j++) { const i2 = (i + 1) % baris, j2 = uv ? j + 1 : (j + 1) % ruas, a = i * m + j, b = i * m + j2, c = i2 * m + j, d = i2 * m + j2; idx.push(a, b, d, a, d, c); }
  return jadikan(pos, idx, uv ? tuv : null);
}
// Tebal tabung dengan ujung membulat; a dan b adalah porsi yang membulat di pangkal dan ujung.
export const ujung = (r0, r1, a = 0.12, b = 0.12) => (t) => (r0 + (r1 - r0) * t) * (t < a ? Math.sqrt(1 - ((a - t) / a) ** 2) : t > 1 - b ? Math.sqrt(Math.max(0, 1 - ((t - 1 + b) / b) ** 2)) : 1);
// Helai: gemuk di tengah, runcing di ujung.
export const helai = (r, pangkal = 0.45) => (t) => r * (t < 0.3 ? pangkal + (1 - pangkal) * haluskan(0, 0.3, t) : Math.pow(Math.max(0, 1 - (t - 0.3) / 0.7), 0.62));

// Bidang tipis yang menempel di permukaan z(x, y); dipakai untuk muka supaya gambarnya tidak melar dilihat dari depan.
export function tempelan(z, setengah, tengahY = 0, n = 26, angkat = 0.006) {
  const pos = [], uv = [], idx = [];
  for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { const u = j / n, v = i / n, x = (u - 0.5) * 2 * setengah, y = (v - 0.5) * 2 * setengah; pos.push(x, y + tengahY, z(x, y + tengahY) + angkat); uv.push(u, v); }
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const a = i * (n + 1) + j; idx.push(a, a + 1, a + n + 2, a, a + n + 2, a + n + 1); }
  return jadikan(pos, idx, uv);
}

export function gabung(daftar) {
  let n = 0, m = 0; for (const g of daftar) { n += g.attributes.position.count; m += g.index.count; }
  const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), war = new Float32Array(n * 3).fill(1), idx = new Uint32Array(m); let o = 0, q = 0;
  for (const g of daftar) { pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3); if (g.attributes.color) war.set(g.attributes.color.array, o * 3); for (let i = 0; i < g.index.count; i++) idx[q + i] = g.index.getX(i) + o; o += g.attributes.position.count; q += g.index.count; g.dispose(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(war, 3)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g;
}

// Cahaya tepi dingin dari bulan, dipasang di semua bahan supaya hantunya lepas dari latar gelap.
export const TEPI = { warna: { value: new THREE.Color('#7f8dff') }, kuat: { value: 1 } };
export function bahan(opsi = {}, tepi = 1) {
  const b = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.52, metalness: 0, ...opsi });
  b.onBeforeCompile = (s) => {
    s.uniforms.uTepi = TEPI.warna; s.uniforms.uKuat = TEPI.kuat; s.uniforms.uTepiku = { value: tepi };
    s.fragmentShader = 'uniform vec3 uTepi; uniform float uKuat; uniform float uTepiku;\n' + s.fragmentShader.replace('#include <opaque_fragment>', 'float tepi = pow(1.0 - saturate(dot(normal, normalize(vViewPosition))), 2.6) * smoothstep(-0.55, 0.65, normal.y + abs(normal.x) * 0.55);\noutgoingLight += uTepi * tepi * uKuat * uTepiku;\n#include <opaque_fragment>');
  };
  b.customProgramCacheKey = () => 'tepi'; return b;
}
