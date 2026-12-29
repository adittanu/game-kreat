// Tokoh yang dibentuk di Blender (blender/buat.py), dimuat sebagai GLB. Rinciannya sudah dibakar ke gambar, jadi di game tinggal dipasangi cahaya.
import * as THREE from 'three'; import { GLTFLoader } from '../../../situs/pustaka/three-0.187.0/addons/loaders/GLTFLoader.js';
import { surya, langitGradasi, sekitar, tanahHalus, tanahKomik, bahanKomik, garisTinta, SURYA } from './gaya.js'; import { SENDI } from './tokoh.js';
async function muat() {
  const { scene } = await new GLTFLoader().loadAsync(new URL('./blender/tokoh.glb', import.meta.url).href), orang = new THREE.Group(); orang.bagian = {}; orang.segitiga = 0;
  for (const nama in SENDI) { const o = scene.getObjectByName(nama); o.traverse((x) => { if (x.isMesh) { x.castShadow = x.receiveShadow = true; orang.segitiga += x.geometry.index.count / 3; for (const k of ['map', 'normalMap', 'roughnessMap']) if (x.material[k]) x.material[k].anisotropy = 8; } }); orang.bagian[nama] = o; } for (const nama in SENDI) orang.add(orang.bagian[nama]);
  return orang;
}
export async function blender(r) {
  const S = new THREE.Scene(); S.background = langitGradasi('#62b3ee', '#d8f1ff'); S.environment = sekitar(r); S.environmentIntensity = 0.82; surya(S, '#ffe6bf', 3.0, 2048, 6, [-2.9, 6.2, 6.2]); const tepi = new THREE.DirectionalLight('#a9d4ff', 1.5); tepi.position.set(3.6, 3.4, -4.2); S.add(tepi);
  const orang = await muat();
  S.add(orang); tanahHalus(S); return { S, orang, sendi: SENDI, nada: [THREE.NeutralToneMapping, 1.14], segitiga: orang.segitiga };
}
/** Bentuk dari Blender dengan bahan komik: gabungan yang dipakai banyak game bergaya komik. Arah permukaan dan kasarnya tidak dipakai, hanya gambar warnanya. */
export async function blenderKomik() {
  const S = new THREE.Scene(); S.background = langitGradasi('#6fc3ee', '#ffe9cf'); surya(S, '#ffffff', Math.PI, 2048, 1, SURYA); const orang = await muat(), garis = garisTinta(); let bahan = null;
  orang.traverse((x) => { if (x.isMesh && x.material !== garis) { bahan ??= bahanKomik({ map: x.material.map, bayang: '#b887ad', sapuan: 0.55, ambang: 0.22 }); x.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(x.geometry.attributes.position.count * 3).fill(1), 3)); x.material = bahan; x.userData.garis = true; } }); const daftar = []; orang.traverse((x) => { if (x.userData.garis) daftar.push(x); }); for (const x of daftar) { const y = new THREE.Mesh(x.geometry, garis); y.renderOrder = -1; x.add(y); }
  S.add(orang); tanahKomik(S); return { S, orang, sendi: SENDI, nada: [THREE.NoToneMapping, 1], segitiga: orang.segitiga };
}
