// Potret ketiga hantu low poly dengan latar tembus pandang, dari sudut yang sama dengan ../tools/potret.html. Dipakai di kartu dan di gambar banding.
import * as THREE from 'three';
import { buatKunti, buatPoci, buatWowo } from './hantu.js';
export function buatPotret(r, N = 480) {
  const s = new THREE.Scene(), l = new THREE.SpotLight('#ffe6c4', 38, 12, 0.9, 0.8, 1.4), isi = new THREE.DirectionalLight('#fff0e0', 1.35), hasil = {}; r.setPixelRatio(1); r.setSize(N, N, false); r.toneMappingExposure = 1.3; r.setClearColor('#000', 0);
  l.position.set(-1, 4, 3); l.target.position.set(0, 1.6, 0); l.castShadow = true; l.shadow.mapSize.set(1024, 1024); l.shadow.bias = -0.0012; l.shadow.normalBias = 0.04; isi.position.set(0.5, 1.5, 4); s.add(l, l.target, isi, new THREE.HemisphereLight('#b3b0ff', '#6a3a5a', 1.6));
  for (const [n, buat, y, z, t] of [['kunti', buatKunti, 1.72, 3.9, 0.2], ['poci', buatPoci, 1.72, 4.5, -0.22], ['wowo', buatWowo, 1.74, 6, 0.16]]) { const h = buat({ kartu: 0 }); h.rotation.y = t; h.userData.kartu.visible = false; s.add(h); const k = new THREE.PerspectiveCamera(22, 1, 0.1, 30); k.position.set(0, y + 0.15, z); k.lookAt(0, y, 0); r.render(s, k); s.remove(h); hasil[n] = r.domElement.toDataURL('image/png'); }
  return hasil;
}
