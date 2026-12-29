// Panggung kegiatan dari dekat: adegan sendiri dengan kamera yang selalu memuat bidikannya, di layar tegak maupun miring. Dipakai semua kegiatan, dari memasak sampai mancing.
import * as THREE from 'three'; import { BAHAN, Model, V } from '../bentuk.js'; import { BAHAN_MUSIM, KINI, ikutMusim, tandai } from '../musim/bahan.js'; import { buatPercik, buatUap } from './efek.js'; import { buatTangan } from './tangan.js';
const { sin, cos, tan, PI, min, max } = Math, halus = (k) => k * k * (3 - 2 * k), campur = (a, b, k) => a + (b - a) * k;

export function buatPanggung(r, { terang = 1, tenang = false, latar = '#8a5f3c' } = {}) {
  const S = new THREE.Scene(), kam = new THREE.PerspectiveCamera(32, 1, 0.1, 60); S.background = new THREE.Color(latar); S.userData.gaya = { terang, rinci: 2.4 };
  /* Cahaya siang dari jendela. Malamnya redup dan kebiruan, dengan lampu minyak yang hangat. */
  const surya = new THREE.DirectionalLight('#fff1d2', campur(1.1, 3.1, terang)), sekitar = new THREE.HemisphereLight(terang > 0.5 ? '#dfe9ff' : '#8f98ff', '#c98f5c', campur(1.35, 1.75, terang)), lampu = new THREE.PointLight('#ffb35a', campur(26, 0, terang), 14, 1.5), arah = { surya: V(-3.8, 8, 2.6), lampu: V(1.7, 3.2, -0.6) };
  surya.castShadow = true; surya.shadow.mapSize.set(1024, 1024); Object.assign(surya.shadow.camera, { left: -3.4, right: 3.4, top: 3.4, bottom: -3.4, near: 1, far: 20 }); surya.shadow.normalBias = 0.02; surya.shadow.bias = -0.0008; S.add(surya, surya.target, sekitar, lampu);
  const percik = buatPercik(S), uap = buatUap(S), tangan = [buatTangan(S, -1), buatTangan(S, 1)];

  let L = 1, T = 1, trauma = 0, t = 0, dari = null, tuju = null, k = 1, lama = 0.6, boleh = true, tepi = { atas: 0, bawah: 0, kiri: 0, kanan: 0 }, geserX = 0, geserY = 0; const kini = { ke: V(), D: 6, miring: 0.9, putar: 0, fov: 32 };
  /** Bidikan: { ke: [x, y, z] tengahnya, l dan t: lebar dan tinggi yang harus muat, miring: sudut dari datar, putar, fov }. datar: penggantinya di layar miring. */
  const hitung = (b0) => { const b = L > T && b0.datar ? { ...b0, ...b0.datar } : b0, fov = b.fov ?? 32, h = tan((fov * PI) / 360), lu = max(80, L - tepi.kiri - tepi.kanan), tu = max(80, T - tepi.atas - tepi.bawah); return { ke: V(...b.ke), D: max(b.t / 2 / (h * (tu / T)), b.l / 2 / (h * (lu / T))), miring: b.miring ?? 0.9, putar: b.putar ?? 0, fov, asal: b0 }; };
  const bidik = (b, detik = 0.65) => { tuju = hitung(b); dari = { ...kini, ke: kini.ke.clone() }; lama = tenang ? 0.01 : detik; k = detik ? 0 : 1; if (!detik) Object.assign(kini, tuju, { ke: tuju.ke.clone() }); };
  const ukur = (tepiBaru = tepi) => { tepi = { atas: 0, bawah: 0, kiri: 0, kanan: 0, ...tepiBaru }; L = r.domElement.clientWidth || innerWidth; T = r.domElement.clientHeight || innerHeight; kam.aspect = L / T; if (tuju) { const b = hitung(tuju.asal); tuju = b; if (k >= 1) { dari = { ...kini, ke: kini.ke.clone() }; k = 0; lama = tenang ? 0.01 : 0.45; } } kam.updateProjectionMatrix(); };

  const sinar = new THREE.Raycaster(), P2 = new THREE.Vector2(), bidang = new THREE.Plane(V(0, 1, 0), 0), X = V();
  /** Titik di bidang datar setinggi y yang ada tepat di bawah jari. */
  const diBidang = (x, y, tinggi = 0) => { P2.set((x / L) * 2 - 1, 1 - (y / T) * 2); sinar.setFromCamera(P2, kam); bidang.constant = -tinggi; return sinar.ray.intersectPlane(bidang, V()); };
  const kePiksel = (p) => { X.set(p.x ?? p[0], p.y ?? p[1], p.z ?? p[2]).project(kam); return { x: (X.x * 0.5 + 0.5) * L, y: (0.5 - X.y * 0.5) * T }; };
  /** Benda terdekat dari jari, menurut jaraknya di layar. daftar: [[nama, titik, jari-jari piksel]]. */
  const yangKena = (x, y, daftar) => { let b = null, d = 1; for (const [nama, p, luas = 60] of daftar) { const q = kePiksel(p), e = Math.hypot(q.x - x, q.y - y) / luas; if (e < d) { d = e; b = nama; } } return b; };
  /* Tangan masuk dari sudut bawah layar, supaya tidak menutupi yang ada di tengah. */
  const bahu = (s) => { X.set(s * (L > T ? 0.66 : 1.5), L > T ? -1.5 : -1.02, 0.5).unproject(kam); const a = X.sub(kam.position).normalize(); return kam.position.clone().addScaledVector(a, kini.D * 0.72); };

  /** Salju atau kelopak bunga yang jatuh di luar ruangan, menurut musimnya. dari dan sampai: sudut ruangnya. */
  let udara = null; const Mu = new THREE.Matrix4(), Eu = new THREE.Euler(), Qu = new THREE.Quaternion(), Su = V(1, 1, 1);
  function cuaca(dari, sampai) { const salju = KINI.value.w > 0.5; if (!salju && KINI.value.x < 0.5) return; const n = salju ? 90 : 16, o = new THREE.InstancedMesh(salju ? new THREE.IcosahedronGeometry(0.035, 0) : new THREE.CircleGeometry(0.06, 4).scale(1, 0.6, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, emissive: salju ? '#bccdf0' : '#ff9fc0', emissiveIntensity: salju ? 0.4 : 0.2 }), n); o.frustumCulled = false; S.add(o); if (!salju) for (let i = 0; i < n; i++) o.setColorAt(i, new THREE.Color(['#ffb3cd', '#ffffff', '#ff9fc0'][i % 3])); udara = { o, dari, sampai, laju: salju ? 0.75 : 0.5, B: Array.from({ length: n }, () => [Math.random(), Math.random(), Math.random(), Math.random() * 6.28]) }; }
  function gambarUdara(dt) { const { o, dari, sampai, laju, B } = udara; B.forEach((q, i) => { q[1] -= (laju * (0.7 + 0.6 * (q[3] / 6.28)) * dt) / (sampai[1] - dari[1]); if (q[1] < 0) { q[1] += 1; q[0] = Math.random(); q[2] = Math.random(); } Eu.set(t * 1.7 + q[3], q[3], t * 1.1); o.setMatrixAt(i, Mu.compose(X.set(campur(dari[0], sampai[0], q[0]) + 0.25 * sin(t * 1.1 + q[3]), campur(dari[1], sampai[1], q[1]), campur(dari[2], sampai[2], q[2])), Qu.setFromEuler(Eu), Su)); }); o.instanceMatrix.needsUpdate = true; }

  function gambar(dt) {
    t += dt; if (udara) gambarUdara(dt); percik.gambar(dt); uap.gambar(dt); if (k < 1) { k = min(1, k + dt / lama); const e = halus(k); kini.ke.lerpVectors(dari.ke, tuju.ke, e); for (const n of ['D', 'miring', 'putar', 'fov']) kini[n] = campur(dari[n], tuju[n], e); }
    trauma = max(0, trauma - dt * 1.7); const { ke, D, miring, putar } = kini; kam.fov = kini.fov; kam.position.set(ke.x + sin(putar) * cos(miring) * D, ke.y + sin(miring) * D, ke.z + cos(putar) * cos(miring) * D); kam.lookAt(ke); geserX += ((tepi.kiri - tepi.kanan) / 2 - geserX) * (k ? 1 : min(1, dt * 8)); geserY += ((tepi.atas - tepi.bawah) / 2 - geserY) * (k ? min(1, dt * 9) : 1); kam.setViewOffset(L, T, -geserX, -geserY, L, T);
    if (trauma > 0) { const g = trauma * trauma * 0.3, x = t * 31; kam.translateX(sin(x * 1.7) * g * 0.5); kam.translateY(sin(x * 2.3) * g * 0.4); kam.rotateZ(sin(x * 1.1) * g * 0.06); } kam.updateMatrixWorld();
    surya.target.position.copy(ke); surya.position.copy(ke).add(arah.surya); lampu.position.copy(ke).add(arah.lampu);
  }
  return { S, kam, terang, cuaca, percik, uap, tangan, bidik, ukur, gambar, diBidang, kePiksel, yangKena, bahu, surya, lampu, sekitar, arah,
    render() { r.shadowMap.needsUpdate = true; r.render(S, kam); }, guncang(v) { if (boleh && !tenang) trauma = min(1, trauma + v); }, set bolehGuncang(v) { boleh = v; if (!v) trauma = 0; }, get trauma() { return trauma; }, get ukuran() { return { L, T }; }, get sampai() { return k >= 1; },
    /** Bentuk dari Model, langsung masuk adegan. musim: jenis mukanya dari musim/bahan.js, untuk yang di luar ruangan. */
    benda(fn, { benih = 5, musim, bahan = musim === undefined ? BAHAN : BAHAN_MUSIM, induk = S, bayang = true } = {}) { const m = new Model(benih); fn(m); const o = m.jadi(bahan); if (musim !== undefined) { o.geometry.setAttribute('musim', new THREE.BufferAttribute(tandai(m, musim), 4, true)); if (bahan !== BAHAN_MUSIM) ikutMusim(bahan); } o.castShadow = bayang; induk.add(o); return o; }, grup(induk = S) { const g = new THREE.Group(); induk.add(g); return g; },
    bersih() { S.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== BAHAN && o.material !== BAHAN_MUSIM) { o.material.map?.dispose(); o.material.dispose(); } o.dispose?.(); }); surya.shadow.map?.dispose(); } };
}
