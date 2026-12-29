// Percobaan: komik penuh di planet. Seperti planet-komik.js, ditambah bentuk yang dibulatkan, daun di semak, garis tinta di lipatan, arsiran, dan orang yang dibentuk ulang. Kode game-nya tidak berubah.
import * as THREE from 'three'; import { PENUH, pasang as pasangRingan, sambung, siap } from './planet-komik.js'; import { haluskan } from './haluskan.js'; import { rimbun } from './rimbun.js'; import { ganti } from './warga.js';
export function pasang(A, { warga = true, daun = true, ...o } = {}) {
  PENUH.ya = true; const jadi = new Map(), hitung = { sebelum: 0, sesudah: 0, daun: 0, ms: 0, orang: [] }; let orang = null;
  const isi = pasangRingan(A, { ...o, sebelum() {
    const t = performance.now(), S = new THREE.Vector3(); A.adegan.updateMatrixWorld(true); if (warga) hitung.orang = [...(orang = ganti(A.adegan))];
    A.adegan.traverse((o) => {
      if (!o.isMesh || !o.material?.isMeshLambertMaterial || o.userData.sudahKomik || /vAlir/.test(o.material.onBeforeCompile) || !(o.geometry.attributes.position?.count > 6) || !o.geometry.attributes.color) return; const g = o.geometry; if (g.userData.sudahHalus) return;
      if (!jadi.has(g)) { const s = o.getWorldScale(S).x || 1, m = g.attributes.musim; if (m) for (let i = 0; i < m.count; i++) { const j = Math.round(m.getX(i) * 6.375); if (j === 4 || j === 5) m.setY(i, m.getY(i) * 0.28); } hitung.sebelum += g.attributes.position.count / 3; const lepas = s < 0.75 && !m; let h = sambung(haluskan(g, { sudut: lepas ? 66 : 48, halus: 0.008 / s, tinta: (lepas ? 0.16 : 0.09) / s })); if (daun && m) { h = rimbun(h, s); siap.add(h); hitung.daun += h.userData.daun || 0; } jadi.set(g, h); hitung.sesudah += h.attributes.position.count / 3; }
      o.geometry = jadi.get(g);
    }); hitung.ms = Math.round(performance.now() - t);
  } }); if (o.pakaiGaris !== false) for (const [x, y] of orang?.garis || []) { sambung(x.geometry); x.add(y); }
  return { ...isi, ...hitung };
}
