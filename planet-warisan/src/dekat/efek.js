// Efek untuk adegan dari dekat, dengan tanah datar: percikan, uap dan asap, nyala api, dan aliran cairan. Tiap jenis digambar sekali jalan.
import * as THREE from 'three'; import { Model, V } from '../bentuk.js';
const { sin, cos, PI, min, max, random, sqrt } = Math, NOL = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), A = V(), B = V(), E = new THREE.Euler();
const banyak = (geo, bahan, n, S) => { const o = new THREE.InstancedMesh(geo, bahan, n); o.frustumCulled = false; o.instanceMatrix.setUsage(THREE.DynamicDrawUsage); for (let i = 0; i < n; i++) o.setMatrixAt(i, NOL); S.add(o); return o; };

/** Percikan kecil yang jatuh dan memantul sekali di lantai. */
export function buatPercik(S, N = 140) {
  const o = banyak(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.1 }), N, S), P = Array.from({ length: N }, () => ({ t: 1, lama: 0, p: V(), v: V() })), w = new THREE.Color(); let ke = 0; for (let i = 0; i < N; i++) o.setColorAt(i, w.set('#fff')); o.castShadow = true;
  return {
    /** p: titik asalnya. arah: dorongan tambahan [x, y, z]. lantai: tinggi tempat jatuhnya. */
    tabur(p, { n = 8, warna = ['#ffffff'], kuat = 1.4, naik = 2.4, besar = 0.05, lama = 0.6, berat = 11, lebar = 0.08, lantai = 0, arah = [0, 0, 0] } = {}) { for (let i = 0; i < n; i++) { const q = P[ke], a = (i / n) * 2 * PI + random(), k = kuat * (0.4 + random() * 0.8); Object.assign(q, { t: 0, lama: lama * (0.7 + random() * 0.6), besar: besar * (0.6 + random() * 0.7), berat, lantai }); q.p.set(p[0] ?? p.x, p[1] ?? p.y, p[2] ?? p.z); q.p.x += cos(a) * lebar; q.p.z += sin(a) * lebar; q.v.set(cos(a) * k + arah[0], naik * (0.6 + random() * 0.6) + arah[1], sin(a) * k + arah[2]); o.setColorAt(ke, w.set(warna[i % warna.length])); ke = (ke + 1) % N; } o.instanceColor.needsUpdate = true; },
    gambar(dt) { let ada = false; P.forEach((q, i) => { if (q.t >= q.lama) return; ada = true; q.t += dt; if (q.t >= q.lama) { o.setMatrixAt(i, NOL); return; } q.v.y -= q.berat * dt; q.p.addScaledVector(q.v, dt); if (q.p.y < q.lantai + q.besar * 0.5) { q.p.y = q.lantai + q.besar * 0.5; q.v.y *= -0.3; q.v.x *= 0.6; q.v.z *= 0.6; } const k = q.t / q.lama; o.setMatrixAt(i, M.compose(q.p, Q.setFromEuler(E.set(q.t * 9 + i, i, 0)), B.setScalar(q.besar * (k > 0.6 ? (1 - k) / 0.4 : 1)))); }); if (ada) o.instanceMatrix.needsUpdate = true; },
  };
}

/** Gumpalan uap yang naik dan mengecil. Warnanya bisa berubah dari uap putih ke asap gelap. */
export function buatUap(S, N = 44) {
  const o = banyak(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.35, transparent: true, opacity: 0.5, depthWrite: false }), N, S), P = Array.from({ length: N }, () => ({ t: 1, lama: 0, p: V(), v: V() })), w = new THREE.Color(); let ke = 0, sisa = 0; for (let i = 0; i < N; i++) o.setColorAt(i, w.set('#fff')); o.renderOrder = 5;
  const lepas = (p, { warna = '#ffffff', besar = 0.16, naik = 0.9, lama = 1.3, lebar = 0.3, kuat = 0.12 } = {}) => { const q = P[ke], a = random() * 2 * PI, r = sqrt(random()) * lebar; Object.assign(q, { t: 0, lama: lama * (0.7 + random() * 0.6), besar: besar * (0.6 + random() * 0.8), f: random() * 6 }); q.p.set((p[0] ?? p.x) + cos(a) * r, p[1] ?? p.y, (p[2] ?? p.z) + sin(a) * r); q.v.set(cos(a) * kuat, naik * (0.7 + random() * 0.6), sin(a) * kuat); o.setColorAt(ke, w.set(warna)); o.instanceColor.needsUpdate = true; ke = (ke + 1) % N; };
  return { lepas,
    /** Uap yang terus keluar. banyaknya: gumpalan per detik. */
    alir(dt, p, banyaknya, o2) { sisa += banyaknya * dt; while (sisa >= 1) { sisa--; lepas(p, o2); } },
    gambar(dt) { P.forEach((q, i) => { if (q.t >= q.lama) return; q.t += dt; if (q.t >= q.lama) { o.setMatrixAt(i, NOL); return; } const k = q.t / q.lama; q.p.addScaledVector(q.v, dt); q.p.x += sin(q.t * 3 + q.f) * 0.12 * dt; q.v.y *= 1 - 0.4 * dt; o.setMatrixAt(i, M.compose(q.p, Q.setFromEuler(E.set(q.f, q.t + q.f, 0)), B.setScalar(q.besar * sin(min(1, k * 1.35 + 0.12) * PI) * (0.7 + k)))); }); o.instanceMatrix.needsUpdate = true; } };
}

/** Lingkaran api kompor. kuat: 0 sampai 1. rebah: miringnya ke luar, supaya apinya menjilat bagian bawah wajan dan tidak menembusnya. */
export function buatApi(induk, { r = 0.48, n = 16, tinggi = 0.36 } = {}) {
  const bahan = new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), lidah = (w1, w2, k) => { const m = new Model(3, 0); m.tabung(0, 0.055 * k, 1, 5, (t) => (t.y > 0 ? w2 : w1), [0, 0.5, 0], { buka: true }); m.tabung(0.055 * k, 0.03 * k, 0.12, 5, w1, [0, -0.03, 0], { buka: true }); return m.jadi(bahan).geometry; };
  const luar = banyak(lidah('#3f8dff', '#a6e4ff', 1.5), bahan, n, induk), dalam = banyak(lidah('#e6f8ff', '#ffc25a', 0.85), bahan, n, induk); let t = 0, kini = 0; luar.castShadow = dalam.castShadow = false;
  return { gambar(dt, kuat, rebah = 1.2) { t += dt; kini += (kuat - kini) * min(1, dt * 12); luar.visible = dalam.visible = kini > 0.02; if (!luar.visible) return; for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI, g = 0.82 + 0.2 * sin(t * 23 + i * 2.1) + 0.12 * sin(t * 41 + i * 5.3), h = tinggi * (0.25 + kini * 1.1) * g, c = 0.35 + kini * 0.75; Q.setFromAxisAngle(A.set(sin(a), 0, -cos(a)), rebah); A.set(cos(a) * r, 0, sin(a) * r); luar.setMatrixAt(i, M.compose(A, Q, B.set(c, h, c))); A.y = 0.005; dalam.setMatrixAt(i, M.compose(A, Q, B.set(c, h * 0.62, c))); } luar.instanceMatrix.needsUpdate = dalam.instanceMatrix.needsUpdate = true; } };
}

/** Aliran cairan dari mulut botol ke satu titik. */
export function buatAliran(S, warna, tebal = 0.03) {
  const o = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.7, 1, 6, 1), new THREE.MeshLambertMaterial({ color: warna, emissive: warna, emissiveIntensity: 0.25 })); o.visible = false; S.add(o); let t = 0;
  return { gambar(dt, ada, dari, ke) { t += dt; o.visible = ada; if (!ada) return; A.copy(dari).add(ke).multiplyScalar(0.5); o.position.copy(A); B.copy(dari).sub(ke); const l = B.length(); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.normalize()); const g = tebal * (1 + 0.15 * sin(t * 40)); o.scale.set(g, l, g); } };
}
