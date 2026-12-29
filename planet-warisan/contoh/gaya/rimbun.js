// Daun-daun kecil yang ditempel di semak dan tajuk pohon, supaya tepinya bergerigi seperti digambar. Daunnya memakai arah permukaan semaknya, jadi terang dan gelapnya ikut semaknya.
import * as THREE from 'three'; import { acak } from '../../src/bentuk.js';
const { hypot, max, min, sin, cos, sqrt, PI } = Math;
/** g: hasil haluskan() yang sudah punya arahGaris. s: skalanya di planet. rapat: banyaknya daun di satu satuan luas. */
export function rimbun(g, s = 1, { rapat = 30, benih = 11 } = {}) {
  const A = g.attributes, m = A.musim, p = A.position, n = A.normal, w = A.color; if (!m) return g; const r = acak(benih), tanah = A.tanah, B = [], V3 = (a, i) => [a.getX(i), a.getY(i), a.getZ(i)], jarak = (a, b) => hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  for (let i = 0; i < p.count; i += 3) {
    const j = Math.round(m.getX(i) * 6.375); if ((j !== 1 && j !== 4 && j !== 5) || tanah?.getX(i)) continue; const P = [0, 1, 2].map((k) => V3(p, i + k)), N = [0, 1, 2].map((k) => V3(n, i + k)), e = [jarak(P[0], P[1]), jarak(P[1], P[2]), jarak(P[2], P[0])], l = max(...e), t = (e[0] + e[1] + e[2]) / 2, luas = sqrt(max(0, t * (t - e[0]) * (t - e[1]) * (t - e[2])));
    if (luas / (l * l) < 0.27 || luas * s * s < 0.0025 || l * s > 0.55) continue; const d = min(dot(N[0], N[1]), dot(N[1], N[2]), dot(N[2], N[0])); if (d > 0.997 || d < 0.6) continue; // Hanya tajuk yang membulat, bukan bilah daun yang datar.
    let banyak = luas * s * s * rapat; banyak = Math.floor(banyak) + (r() < banyak % 1 ? 1 : 0); for (let q = 0; q < banyak; q++) {
      let u = r(), v = r(); if (u + v > 1) { u = 1 - u; v = 1 - v; } const c = [1 - u - v, u, v], di = [0, 1, 2].map((k) => P[0][k] * c[0] + P[1][k] * c[1] + P[2][k] * c[2]); let h = [0, 1, 2].map((k) => N[0][k] * c[0] + N[1][k] * c[1] + N[2][k] * c[2]); const lh = hypot(...h); h = h.map((x) => x / lh);
      const a = r() * 2 * PI, x = Math.abs(h[1]) < 0.9 ? [h[2], 0, -h[0]] : [0, -h[2], h[1]], lx = hypot(...x), X = x.map((v) => v / lx), Y = [h[1] * X[2] - h[2] * X[1], h[2] * X[0] - h[0] * X[2], h[0] * X[1] - h[1] * X[0]], T = [0, 1, 2].map((k) => X[k] * cos(a) + Y[k] * sin(a)), b = [0, 1, 2].map((k) => Y[k] * cos(a) - X[k] * sin(a)), L = ((0.13 + r() * 0.08) / s), D = T.map((v, k) => v * 0.86 + h[k] * (0.3 + r() * 0.3)), titik = (f, g, naik = 0) => di.map((v, k) => v + D[k] * L * f + b[k] * L * g + h[k] * L * naik);
      const k = [0.84, 0.98, 1.12, 1.24][Math.floor(r() * 4)]; const t = [titik(-0.12, 0), titik(0.38, 0.27), titik(0.95, 0, -0.1), titik(0.38, -0.27)], u1 = t[1].map((v, k) => v - t[0][k]), v1 = t[2].map((v, k) => v - t[0][k]); if (h[0] * (u1[1] * v1[2] - u1[2] * v1[1]) + h[1] * (u1[2] * v1[0] - u1[0] * v1[2]) + h[2] * (u1[0] * v1[1] - u1[1] * v1[0]) < 0) [t[1], t[3]] = [t[3], t[1]]; // Permukaan yang terbalik jadi gelap.
      B.push({ i, h, k, t });
    }
  }
  if (!B.length) return g; const N0 = p.count, N1 = B.length * 6, h = new THREE.BufferGeometry(), baru = {}; for (const k in A) { const a = A[k], T = a.array.constructor, d = new T((N0 + N1) * a.itemSize); d.set(a.array); baru[k] = d; h.setAttribute(k, new THREE.BufferAttribute(d, a.itemSize, a.normalized)); }
  B.forEach((q, x) => [[0, 1, 2], [0, 2, 3]].forEach((U, y) => U.forEach((u, z) => { const o = N0 + x * 6 + y * 3 + z; baru.position.set(q.t[u], o * 3); baru.normal.set(q.h, o * 3); baru.color.set([w.getX(q.i), w.getY(q.i), w.getZ(q.i)].map((v) => v * q.k), o * 3); baru.musim.set(m.array.subarray(q.i * 4, q.i * 4 + 4), o * 4);
    baru.tepi.set(y ? [z ? 1 : 0, -1, z === 1 ? 0 : 1] : [z ? 1 : 0, -1, z < 2 ? 1 : 0], o * 3); })));
  h.userData = { ...g.userData, daun: B.length }; return h;
}
