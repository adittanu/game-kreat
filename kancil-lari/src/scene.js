// Menggambar keadaan dari game.js dengan Three.js. Pemain diam di z = 0, dunianya yang bergerak.
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELS } from './models.js';
import { createActors, sisiKamera } from './actors.js';
import { createWorld } from './world.js';
import { calm, ease, jepit, lerp, susul } from './util.js';

const AHEAD = 116;

export async function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(60, 1, 0.3, 260);

  // Dunia melengkung: titik yang jauh turun dan berbelok, jadi tepi dunia tidak kelihatan.
  const bend = { value: new THREE.Vector2(0, -0.0016) };
  const curved = (m) => {
    m.onBeforeCompile = (s) => {
      s.uniforms.bend = bend;
      s.vertexShader = 'uniform vec2 bend;\n' + s.vertexShader.replace('#include <project_vertex>',
        '#include <project_vertex>\nmvPosition.xy += bend * mvPosition.z * mvPosition.z;\ngl_Position = projectionMatrix * mvPosition;');
    };
    return m;
  };
  const bahan = {
    biasa: curved(new THREE.MeshLambertMaterial({ vertexColors: true })),
    nyala: curved(new THREE.MeshBasicMaterial({ vertexColors: true })),
    teduh: curved(new THREE.MeshBasicMaterial({ color: '#2b1410', transparent: true, opacity: 0.32, depthWrite: false })),
    serpih: curved(new THREE.MeshLambertMaterial({ emissive: '#555', emissiveIntensity: 0.5 })),
  };

  const bin = Uint8Array.from(atob(MODELS), (c) => c.charCodeAt(0));
  const gltf = await new GLTFLoader().parseAsync(bin.buffer, '');
  const M = {};
  gltf.scene.traverse((o) => { if (o.isMesh) { o.geometry.computeVertexNormals(); M[o.name] = o; } });
  const dunia = createWorld(scene, M, bahan), aktor = createActors(scene, M, bahan.biasa);

  const flat = { x: 0, shake: 0, dekat: 0 };
  let W = 0, H = 0, ratio = Math.min(devicePixelRatio || 1, 2), slow = 0, frames = 0;
  const size = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    if (w === W && h === H) return;
    W = w; H = h; renderer.setPixelRatio(ratio); renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  };
  // Kalau HP kewalahan, turunkan ketajaman gambar supaya tetap lancar.
  function adapt(dt) {
    frames++; slow += dt;
    if (frames < 50) return;
    if (slow / frames > 0.023 && ratio > 0.8) { ratio = Math.max(0.8, ratio * 0.8); W = 0; }
    frames = 0; slow = 0;
  }

  const from = new THREE.Vector3(), to = new THREE.Vector3(), eye = new THREE.Vector3(), aim = new THREE.Vector3(), kepala = new THREE.Vector3();
  let kepalaAda = false;

  return {
    renderer,
    get ratio() { return ratio; },
    get terbang() { return dunia.terbang; },
    pilihStage: dunia.pilih, pilihTokoh: aktor.pilih,
    burst: dunia.burst, pesta: dunia.pesta, pental: dunia.pental,
    shake(k = 1) { if (!calm) flat.shake = k; },
    // Letak kepala Pak Tani di layar (piksel), atau null kalau ia tidak terlihat.
    kepalaTani() {
      if (!kepalaAda) return null;
      const x = (kepala.x * 0.5 + 0.5) * W, y = (0.5 - kepala.y * 0.5) * H;
      return kepala.z < 1 && x > -40 && x < W + 40 && y > 0 && y < H + 60 ? { x, y } : null;
    },
    // view: 0 = layar judul, 1 = sedang main
    draw(run, { base, view, dt, t, inset, speed, measure }) {
      size();
      if (measure) adapt(dt);
      const v = calm ? Math.round(view) : ease(view), tall = W < H;
      const a = aktor.pose(run, dt, t, speed, view === 0, tall);

      // Setelah tertangkap atau sampai finis, kamera memutar ke depan pemain.
      const j = a.akhir ? ease(jepit((a.akhir - (run.kalah ? 0.15 : 0.5)) / 0.9)) : 0, jj = calm ? Math.round(j) : j;
      const D = base + run.d, belok = Math.sin(D * 0.0075);
      dunia.gambar(run, { base, t, dt, belakang: v < 1 || jj > 0 ? AHEAD : 14, depan: v > 0 && jj < 1 ? AHEAD : 20, speed, aktor: a, geser: flat.x * 0.5 - belok * 9 * v * (1 - jj) });

      flat.x = susul(flat.x, run.x, 9, dt);
      flat.dekat = susul(flat.dekat, a.taniAda && !run.menang ? jepit((7 - run.tani) / 4) : 0, 4, dt);
      const sway = calm ? 0 : Math.sin(t * 0.5) * 0.25, n = flat.dekat;
      from.set((tall ? 2 : 1.75) + sway, 1.3, tall ? -4.8 : -4.1);
      to.set(flat.x * 0.78 - n * 0.25, (tall ? 4.5 : 3.9) + n * 0.5, (tall ? 7.4 : 6.6) + n * (tall ? 1.5 : 1.9));
      eye.lerpVectors(from, to, v);
      // Dari depan ke belakang, kamera memutar lewat samping supaya tidak menembus pemain.
      eye.x += Math.sin(v * Math.PI) * 3;
      aim.set(lerp(0, flat.x * 0.86 - n * 0.25, v), lerp(tall ? 1.28 : 0.95, 1.15, v), lerp(0, -5.5, v));
      if (jj > 0) {
        const sisi = sisiKamera(run);
        if (run.kalah) { from.set(run.x + 2.3 * sisi, 2.2, tall ? -5.4 : -4.6); to.set(run.x - 0.2, 1.05, 1.1); }
        else { from.set(run.x * 0.8 + 1.5 * sisi, 1.6, tall ? -5.8 : -5); to.set(run.x * 0.8, 1.35, 1); }
        eye.lerp(from, jj); aim.lerp(to, jj);
        eye.x += Math.sin(jj * Math.PI) * 3.4 * sisi;
      }
      if (inset.jauh > 1) eye.lerpVectors(aim, eye, inset.jauh);
      if (flat.shake > 0) {
        flat.shake = Math.max(0, flat.shake - dt * 2.6);
        eye.x += Math.sin(t * 71) * 0.22 * flat.shake; eye.y += Math.sin(t * 83) * 0.2 * flat.shake;
      }
      camera.position.copy(eye); camera.lookAt(aim);
      camera.fov = lerp(tall ? lerp(50, 64, v) : lerp(38, 50, v), tall ? 56 : 44, jj);
      if (Math.abs(inset.x) + Math.abs(inset.y) > 0.5) camera.setViewOffset(W, H, inset.x, inset.y, W, H); else camera.clearViewOffset();
      camera.updateProjectionMatrix(); camera.updateMatrixWorld();
      bend.value.x = belok * 0.0011 * v * (1 - jj);
      kepalaAda = a.taniAda; if (kepalaAda) kepala.set(a.tani.x, a.tani.y + 2.75, a.tani.z).project(camera);
      renderer.render(scene, camera);
    },
  };
}
