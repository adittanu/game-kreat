// Percobaan: komik ringan di seluruh planet. Dipasang dari luar sesudah game-nya jalan, jadi kode game-nya tidak berubah. Pakainya: (await import('.../planet-komik.js')).pasang(planet.A).
// Bentuk semua benda tetap. Yang berubah hanya cara menerima cahaya (dua tingkat dengan batas tegas, bayangannya ungu) dan garis tinta di tepi benda.
import * as THREE from 'three';
const TINTA = { tebal: { value: 2.6 }, layar: { value: new THREE.Vector2(780, 1688) }, warna: { value: new THREE.Color('#2a1838') } };
/* Goresan kuasnya dihitung sekali jadi gambar kecil yang bisa disambung ke segala arah. Merah bercak besar, hijau goresan halus. Membacanya jauh lebih murah daripada menghitungnya di tiap piksel. */
function gambarKuas(n = 256) {
  const acak = (x, y, b) => { const v = Math.sin((x % b) * 127.1 + (y % b) * 311.7 + b * 74.7) * 43758.5453; return v - Math.floor(v); }, halus = (t) => t * t * (3 - 2 * t);
  const bising = (x, y, b) => { x = ((x % b) + b) % b; y = ((y % b) + b) % b; const i = Math.floor(x), j = Math.floor(y), u = halus(x - i), v = halus(y - j), a = acak(i, j, b), c = acak(i + 1, j, b), d = acak(i, j + 1, b), e = acak(i + 1, j + 1, b); return (a + (c - a) * u) * (1 - v) + (d + (e - d) * u) * v; };
  const isi = new Uint8Array(n * n * 2); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = bising((x / n) * 11, (y / n) * 11, 11), b = bising((x / n) * 88 + a * 3, (y / n) * 88 + a * 3, 88), i = (y * n + x) * 2; isi[i] = a * 255; isi[i + 1] = b * 255; }
  const t = new THREE.DataTexture(isi, n, n, THREE.RGFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
const KUAS = { value: gambarKuas() };
/* Cahaya lampu dipisahkan dari cahaya matahari di tengah hitungan three.js sendiri, jadi tidak ada lampu yang dihitung dua kali. */
const LAMPU = THREE.ShaderChunk.lights_fragment_begin.replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', 'vec3 dariLampu = reflectedLight.directDiffuse; reflectedLight.directDiffuse = vec3(0.);\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )');
/* Siang dan malamnya dihitung dari letak di planet dengan peralihan halus. Batas tegas hanya untuk bentuk bendanya, supaya tidak ada garis gelap yang memotong tanah waktu senja. */
const CAHAYA = `
  { vec3 dasar = diffuseColor.rgb, pusat = (viewMatrix * vec4(0., 0., 0., 1.)).xyz, naik = normalize(-vViewPosition - pusat); DirectionalLight surya = directionalLights[0];
    // Tanah: bercak terang gelap dan goresan kuas, sebagai ganti mosaik segitiganya. Benda lain cukup satu goresan halus.
    float kuas; if (vTanah > .5) { vec3 q = vAsal * .125, w = abs(normalize(vAsal)); w *= w; w *= w; w *= w; vec2 b = (texture2D(uKuas, q.yz).rg * w.x + texture2D(uKuas, q.zx).rg * w.y + texture2D(uKuas, q.xy).rg * w.z) / (w.x + w.y + w.z); kuas = b.g; dasar *= mix(.9, 1.04, smoothstep(.47, .5, b.r + (kuas - .5) * .12)) * (1. - .1 * smoothstep(.7, .73, kuas) * step(vTanah, 1.5)); } else kuas = texture2D(uKuas, (vAsal.xy + vAsal.z * vec2(.7, .4)) * .4545).r;
    #ifdef PENUH
      // Komik penuh: semua benda berbercak kuas, dan daunnya berupa sapuan-sapuan. Kembang musimnya jadi bintik bulat, bukan segitiga.
      if (vTanah < .5) { vec3 w = abs(normalize(vHadap)); w *= w; w *= w; w /= w.x + w.y + w.z; vec2 s1 = texture2D(uKuas, vAsal.yz * .3).rg * w.x + texture2D(uKuas, vAsal.zx * .3).rg * w.y + texture2D(uKuas, vAsal.xy * .3).rg * w.z, s2 = s1.gr; dasar *= 1. + (s1.r - .5) * .22 + (s2.g - .5) * .08;
        if (vDaun.x > .5) { float helai = s1.g, bunga = smoothstep(.55, .58, s1.g * .62 + s1.r * .4) * vDaun.y; dasar *= mix(vec3(.80, .90, .92), vec3(1.10, 1.08, .92), smoothstep(.45, .5, helai)); dasar = mix(dasar, vDaun.x > 1.5 ? vec3(1., .13, .05) : mix(vec3(1., .33, .52), vec3(1., .66, .78), step(.6, s1.g)), bunga); } }
    #endif
    float siang = smoothstep(-.12, .5, dot(naik, surya.direction)), penuh = max(dot(surya.color, vec3(.3333)), .001);
    // Lampu warung, rumah, dan obor: cahayanya bertingkat, jadi lingkaran terang di sekelilingnya terlihat seperti digambar.
    float terangDasar = max(dot(diffuseColor.rgb, vec3(1.)), .001), kuatLampu = dot(dariLampu, vec3(1.)) / terangDasar, tingkat = smoothstep(.07, .10, kuatLampu + (kuas - .5) * .05) * .28 + smoothstep(.28, .32, kuatLampu + (kuas - .5) * .1) * .34 + smoothstep(.8, .86, kuatLampu) * .4; vec3 ganti = dasar / max(diffuseColor.rgb, vec3(.02)), lampu = dariLampu * ganti / max(kuatLampu, .001) * tingkat;
    float kena = dot(reflectedLight.directDiffuse, vec3(1.)) / terangDasar * 3.14159 / penuh, batas = .3 + (kuas - .5) * .07;
    float k = mix(smoothstep(0., .22, kena), smoothstep(batas - .02, batas + .02, kena), smoothstep(.25, .6, siang)), k2 = smoothstep(.8, .84, kena + (kuas - .5) * .1), kuat = min(1., penuh / 2.6); vec3 rona = surya.color / max(surya.color.r, .001), redup = reflectedLight.indirectDiffuse * ganti;
    vec3 teduh = mix(redup * vec3(1.3, 1.22, 1.35), dasar * vec3(.47, .33, .60) * mix(.75, 1., kuat), siang), terang = mix(redup * 1.2 + dasar * rona * .2 * kuat, dasar * mix(vec3(1.), rona, .55) * mix(.78, 1.04, kuat), siang) * (1. + k2 * .09);
    float pinggir = smoothstep(batas - .14, batas, kena) * (1. - k); teduh *= mix(vec3(1.), vec3(1.25, .9, .95), pinggir * siang); // Tepi bayangannya sedikit hangat.
    #ifdef PENUH
      { float sisi = 1. - abs(dot(normal, normalize(vViewPosition))); teduh += dasar * smoothstep(.68, .74, sisi) * vec3(.20, .26, .50) * siang * step(vTanah, .5); // Tepi yang teduh memantulkan langit.
        float a = abs(fract((vAsal.x + vAsal.y * 1.35 + vAsal.z * .8) * uArsir * exp2(floor(log2(11. * gl_FragCoord.w) + .5))) - .5) * 2., t = smoothstep(batas - .34, batas - .04, kena) * (1. - k) * siang * step(vTanah, .5) * smoothstep(.0008, .003, fwidth(kena)); teduh = mix(teduh, terang * .86, smoothstep(1. - t * .5, 1. - t * .5 + .14, a) * step(.02, t) * .7); } // Arsiran di batas bayangan.
    #endif
    outgoingLight = mix(teduh, terang, k) * (1. + (kuas - .5) * .12) + lampu + totalEmissiveRadiance;
    #ifdef PENUH
      // Garis tinta di lipatan yang tajam. Tebalnya dihitung dalam piksel dan tidak pernah lebih dari seperempat mukanya.
      { vec3 fw = max(fwidth(vTepi), vec3(1e-5)), jauh = (1. - vTepi) / fw; float l = uTebal * .42 * clamp(10. * gl_FragCoord.w, .3, 1.2) * (.45 + 1.1 * kuas); vec3 b = min(vec3(l), .24 / fw), g = 1. - smoothstep(b - .55, b + .55, jauh); float tinta = max(g.x, max(g.y, g.z)) * smoothstep(.5, 1.1, l), sisi = 1. - abs(dot(normal, normalize(vViewPosition))), helaian = step(vTepi.y, -.5); tinta *= mix(1., smoothstep(.5, .82, sisi), helaian); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.62, .70, .72), max(g.x, g.z) * helaian * .75); outgoingLight = mix(outgoingLight, mix(dasar * .1, uTinta, .75) * mix(.35, 1., siang), tinta * .9); }
    #endif
  }`;
export const PENUH = { ya: false }; const asli = new Map(), garisnya = new Map(), kunci = (m) => (m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? m.onBeforeCompile.toString() : m.customProgramCacheKey());
export function komikkan(m, penuh = PENUH.ya, arsir = 12) {
  if (asli.has(m)) return; const lama = m.onBeforeCompile, k = `komik${penuh ? 'penuh' : ''}|${kunci(m)}`; asli.set(m, { lama, kunci: m.customProgramCacheKey });
  m.onBeforeCompile = (s, r) => { lama.call(m, s, r); s.uniforms.uKuas = KUAS; const bermusim = /attribute vec4 musim/.test(s.vertexShader); if (penuh) { s.uniforms.uTebal = TINTA.tebal; s.uniforms.uTinta = TINTA.warna; s.uniforms.uArsir = { value: arsir }; }
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float tanah; varying vec3 vAsal; varying float vTanah;${penuh ? ' attribute vec3 tepi; varying vec3 vTepi; varying vec2 vDaun; varying vec3 vHadap;' : ''}`).replace('#include <project_vertex>', `vAsal = position; vTanah = tanah;${penuh ? ` vTepi = tepi; vHadap = normal; vDaun = vec2(0.);${bermusim ? ' { float j = floor(musim.x * 6.375 + .5); vDaun = j > .5 && j < 1.5 ? vec2(1., 0.) : j > 3.5 && j < 4.5 ? vec2(1., smoothstep(.2, .7, musimKini.x)) : j > 4.5 && j < 5.5 ? vec2(2., 1. - musimKini.w) : vec2(0.); vDaun.x *= 1. - step(.5, musimKini.w) * musim.w * step(.4, musim.z); }' : ''}` : ''}\n#include <project_vertex>`); s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAsal; varying float vTanah; uniform sampler2D uKuas;${penuh ? '\n#define PENUH\nvarying vec3 vTepi; varying vec2 vDaun; varying vec3 vHadap; uniform float uTebal; uniform float uArsir; uniform vec3 uTinta;' : ''}`).replace('#include <lights_fragment_begin>', LAMPU).replace('#include <opaque_fragment>', `${CAHAYA}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => k; m.needsUpdate = true;
}
/* Garis tinta memakai bahan yang sama, hanya dibalik dan digelembungkan sedikit. Jadi musim, angin, dan gerakan ternak ikut dengan sendirinya. */
export function garis(m) {
  if (garisnya.has(m)) return garisnya.get(m); const g = m.clone(), { lama } = asli.get(m), k = `garis|${kunci({ onBeforeCompile: lama, customProgramCacheKey: asli.get(m).kunci })}`; g.side = THREE.BackSide; g.transparent = false; g.map = null;
  g.onBeforeCompile = (s, r) => { lama.call(m, s, r); s.uniforms.uTebal = TINTA.tebal; s.uniforms.uLayar = TINTA.layar; s.uniforms.uTinta = TINTA.warna;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 arahGaris; uniform float uTebal; uniform vec2 uLayar;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec3 a = arahGaris;
        #ifdef USE_INSTANCING
          a = mat3(instanceMatrix) * a;
        #endif
        vec2 d = (projectionMatrix * vec4(normalMatrix * a, 0.)).xy; float t = uTebal * clamp(10. / gl_Position.w, .42, 1.2); gl_Position.xy += d / max(length(d), .0001) * t / uLayar * 2. * gl_Position.w * step(.0001, dot(arahGaris, arahGaris)); gl_Position.z += .00016 * gl_Position.w; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTinta;').replace('#include <opaque_fragment>', 'outgoingLight = mix(diffuseColor.rgb * .1, uTinta, .75) * (.35 + .65 * smoothstep(0., .3, dot(reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)), vec3(.3333))));\n#include <opaque_fragment>'); };
  g.customProgramCacheKey = () => k; garisnya.set(m, g); return g;
}
/* Muka low poly terpisah-pisah. Arah garisnya disambung lagi menurut letak titiknya, supaya garisnya tidak putus di tiap sudut. */
export const siap = new WeakSet(); export function sambung(g) {
  if (siap.has(g)) return g; siap.add(g); const p = g.attributes.position, n = g.attributes.normal; if (!p || !n) return g; const M = new Map(), N = p.count, K = new Array(N);
  for (let i = 0; i < N; i++) { const k = K[i] = `${Math.round(p.getX(i) * 500)},${Math.round(p.getY(i) * 500)},${Math.round(p.getZ(i) * 500)}`; let a = M.get(k); if (!a) M.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); }
  const b = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const a = M.get(K[i]), l = Math.hypot(...a) || 1; b[i * 3] = a[0] / l; b[i * 3 + 1] = a[1] / l; b[i * 3 + 2] = a[2] / l; } g.setAttribute('arahGaris', new THREE.BufferAttribute(b, 3)); return g;
}
/* Tanah planetnya bola yang tiap segitiganya berwarna sendiri. Warnanya diratakan di titik yang sama, rumput dengan rumput dan jalan dengan jalan. */
function ratakanTanah(planet) {
  const T = [], M = new Map(); planet.traverse((o) => { const m = o.geometry?.attributes.musim; if (!m || o.userData.garis) return; const p = o.geometry.attributes.position, n = o.geometry.attributes.normal, c = o.geometry.attributes.color, t = new Float32Array(p.count); let ada = false;
    for (let i = 0; i < p.count; i += 3) { const j = Math.round((m.array[i * 4] ?? 0) / 40); if (j !== 1 && j !== 3) continue; let rata = true; for (let k = i; k < i + 3; k++) { const x = p.getX(k), y = p.getY(k), z = p.getZ(k), l = Math.hypot(x, y, z); if (l < 12.7 || l > 13.14 || Math.abs(x * n.getX(k) + y * n.getY(k) + z * n.getZ(k)) / l < 0.985) { rata = false; break; } } if (!rata) continue; ada = true; const jalan = c.getX(i) > c.getY(i);
      for (let k = i; k < i + 3; k++) { t[k] = jalan ? 2 : 1; const q = `${jalan}${Math.round(p.getX(k) * 200)},${Math.round(p.getY(k) * 200)},${Math.round(p.getZ(k) * 200)}`; let a = M.get(q); if (!a) M.set(q, a = [0, 0, 0, 0]); a[0] += c.getX(k); a[1] += c.getY(k); a[2] += c.getZ(k); a[3]++; T.push([c, k, a]); } }
    if (ada) { o.geometry.setAttribute('tanah', new THREE.BufferAttribute(t, 1)); c.needsUpdate = true; } });
  for (const [c, k, a] of T) c.setXYZ(k, a[0] / a[3], a[1] / a[3], a[2] / a[3]); return T.length / 3;
}
/** sebelum: dipanggil sesudah tanahnya diratakan dan sebelum bahannya diganti, dipakai planet-penuh.js untuk mengganti bentuknya. */
export function pasang(A, { pakaiGaris = true, tebal = 4.4, sebelum } = {}) {
  const r = A.renderer, daftar = []; r.getDrawingBufferSize(TINTA.layar.value); TINTA.tebal.value = tebal * (TINTA.layar.value.y / 1688) ** 0.5;
  const tanah = ratakanTanah(A.planet); sebelum?.();
  A.adegan.traverse((o) => { if (o.isMesh && o.material?.isMeshLambertMaterial && !o.userData.garis && !o.userData.sudahKomik && !/vAlir/.test(o.material.onBeforeCompile)) { // Air yang mengalir sudah punya gambarnya sendiri.
    komikkan(o.material); if (pakaiGaris && !o.material.transparent && !o.material.map && !(o.geometry.attributes.position?.count <= 6) && !(o.isInstancedMesh && !o.castShadow && !o.geometry.attributes.color)) daftar.push(o); } });
  for (const o of daftar) {
    const b = garis(o.material), x = o.isInstancedMesh ? new THREE.InstancedMesh(sambung(o.geometry), b, 1) : new THREE.Mesh(sambung(o.geometry), b); x.userData.garis = true; x.frustumCulled = o.frustumCulled; x.castShadow = x.receiveShadow = false;
    Object.defineProperty(x, 'geometry', { get: () => sambung(o.geometry), set() {} }); if (o.isInstancedMesh) { x.instanceMatrix = o.instanceMatrix; x.instanceColor = o.instanceColor; Object.defineProperty(x, 'count', { get: () => o.count, set() {} }); } o.add(x);
  }
  return { benda: daftar.length, bahan: asli.size, tanah };
}
