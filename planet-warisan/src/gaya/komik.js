// Gaya komik: cahaya dua tingkat dengan batas tegas, bayangan ungu, goresan kuas, arsiran, dan garis tinta. Semua yang digambar lewat renderer yang sama ikut dengan sendirinya, jadi benda baru tidak perlu diurus satu per satu.
// Tiap kali satu adegan akan digambar, benda yang belum pernah kelihatan diberi bahan komik, bentuknya dihaluskan (halus.js), lalu garis tepinya ikut digambar. Garis tepi memakai bentuk yang sama, dibalik dan digelembungkan sedikit.
// Adegan boleh menulis S.userData.gaya: { planet: siang dan malamnya menurut letak di planet, terang: 0 malam sampai 1 siang untuk ruangan, rinci: seberapa dekat kameranya, latar: bentuk besar boleh dihaluskan sambil jalan, kali: seberapa sering lengkungannya boleh dibelah, surya: cahaya yang membuat bayangan, dasar: jari-jari bola yang pasti ada di bawah semua tanah }.
// userData.hampar pada benda: bagian dari permukaan planet, jadi digambar per kotak kecil. Isinya true, atau potongannya kalau urutannya sudah dibuat waktu merakit. Lihat bagi() di halus.js.
// geometry.userData.kaku: titiknya diubah terus oleh gamenya, jadi bentuknya tidak dibelah. Isi 'lentur' kalau arah permukaannya juga dihitung ulang. geometry.userData.rupa: rupa tiap muka, lihat RUPA di halus.js. userData.polos pada benda: tanpa garis tepi.
import * as THREE from 'three'; import { BARIS, olah, tabelSel } from './halus.js'; import { KOMIK, MUTU } from './mutu.js';
const { hypot, round, min, max, sqrt, acos, asin } = Math, U = { kuas: { value: null }, tebal: { value: 2.6 }, layar: { value: new THREE.Vector2(780, 1688) }, tinta: { value: new THREE.Color('#2a1838') }, ruang: { value: new THREE.Vector4(1, 1, 1, 0) } }; // ruang: x di planet, y terangnya ruangan, z goresan kuas dan arsiran
/* Goresan kuasnya dihitung sekali jadi gambar kecil yang bisa disambung ke segala arah. Merah bercak besar, hijau goresan halus. Membacanya jauh lebih murah daripada menghitungnya di tiap piksel. */
function gambarKuas(n = 256) {
  const acak = (x, y, b) => { const v = Math.sin((x % b) * 127.1 + (y % b) * 311.7 + b * 74.7) * 43758.5453; return v - Math.floor(v); }, halus = (t) => t * t * (3 - 2 * t);
  const bising = (x, y, b) => { x = ((x % b) + b) % b; y = ((y % b) + b) % b; const i = Math.floor(x), j = Math.floor(y), u = halus(x - i), v = halus(y - j), a = acak(i, j, b), c = acak(i + 1, j, b), d = acak(i, j + 1, b), e = acak(i + 1, j + 1, b); return (a + (c - a) * u) * (1 - v) + (d + (e - d) * u) * v; };
  const isi = new Uint8Array(n * n * 2); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const a = bising((x / n) * 11, (y / n) * 11, 11), b = bising((x / n) * 88 + a * 3, (y / n) * 88 + a * 3, 88), i = (y * n + x) * 2; isi[i] = a * 255; isi[i + 1] = b * 255; }
  const t = new THREE.DataTexture(isi, n, n, THREE.RGFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapNearestFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}
/* Cahaya lampu dipisahkan dari cahaya matahari di tengah hitungan three.js sendiri, jadi tidak ada lampu yang dihitung dua kali. */
const POTONG = THREE.ShaderChunk.lights_fragment_begin, SEBAR = 'getPointLightInfo( pointLight, geometryPosition, directLight );', KENA = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
/* Lampu yang mati atau terlalu jauh langsung dilewati, misalnya sepanjang siang di planet. */
const LAMPU = POTONG.replace(SEBAR, `directLight.visible = pointLight.color != vec3(0.) && (pointLight.distance <= 0. || distance(pointLight.position, geometryPosition) < pointLight.distance); if (directLight.visible) ${SEBAR}`).replace(KENA, `if (directLight.visible) ${KENA}`).replace('#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )', 'vec3 dariLampu = reflectedLight.directDiffuse; reflectedLight.directDiffuse = vec3(0.);\n#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )');
/* Garis tinta hanya butuh cahaya sekelilingnya. Matahari, bayangan, dan lampunya tidak perlu dihitung. */
const REDUP = `vec3 geometryPosition = -vViewPosition, geometryNormal = normal, geometryViewDir = isOrthographic ? vec3(0., 0., 1.) : normalize(vViewPosition), geometryClearcoatNormal = vec3(0.);\n${POTONG.slice(POTONG.indexOf('#if defined( RE_IndirectDiffuse )'))}`;
/* Goresan kuas dari tiga arah, dicampur menurut arah permukaannya. */
const KUAS = 'vec2 kuasTiga(vec3 q, vec3 w) { return (texture2D(uKuas, q.yz).rg * w.x + texture2D(uKuas, q.zx).rg * w.y + texture2D(uKuas, q.xy).rg * w.z) / (w.x + w.y + w.z); }';
/* Di planet, siang dan malamnya dihitung dari letaknya dengan peralihan halus. Batas tegas hanya untuk bentuk bendanya, supaya tidak ada garis gelap yang memotong tanah waktu senja. Di ruangan selalu seperti siang, lalu digelapkan menurut uRuang.y. */
const CAHAYA = `
  #if NUM_DIR_LIGHTS > 0
  { vec3 dasar = diffuseColor.rgb; DirectionalLight surya = directionalLights[0]; float tanah = step(.5, vTanah), kuas = .5;
    // Tanah: bercak terang gelap dan goresan kuas, sebagai ganti mosaik segitiganya. Benda lain berbercak kuas, dan daunnya berupa sapuan-sapuan. Kembang musimnya jadi bintik bulat, bukan segitiga.
    if (uRuang.z > .5 && vTanah > -.5) { if (tanah > .5) { vec3 w = abs(normalize(vHadap)); w *= w; w *= w; w *= w; vec2 b = kuasTiga(vAsal * .125, w); kuas = b.g; dasar *= mix(.9, 1.04, smoothstep(.47, .5, b.r + (kuas - .5) * .12)) * (1. - .1 * smoothstep(.7, .73, kuas) * step(vTanah, 1.5)); }
      else { kuas = texture2D(uKuas, (vAsal.xy + vAsal.z * vec2(.7, .4)) * .4545).r; vec3 w = abs(normalize(vHadap)); w *= w; w *= w; vec2 s1 = kuasTiga(vAsal * .3, w); dasar *= 1. + (s1.r - .5) * .22 + (s1.r - .5) * .08;
        if (vDaun.x > .5) { float bunga = smoothstep(.55, .58, s1.g * .62 + s1.r * .4) * vDaun.y; dasar *= mix(vec3(.80, .90, .92), vec3(1.10, 1.08, .92), smoothstep(.45, .5, s1.g)); dasar = mix(dasar, vDaun.x > 1.5 ? vec3(1., .13, .05) : mix(vec3(1., .33, .52), vec3(1., .66, .78), step(.6, s1.g)), bunga); } } }
    else if (vDaun.y > 0.) dasar = mix(dasar, vDaun.x > 1.5 ? vec3(1., .13, .05) : vec3(1., .5, .65), vDaun.y * .4);
    float siang = 1.; if (uRuang.x > .5) { vec3 pusat = (viewMatrix * vec4(0., 0., 0., 1.)).xyz; siang = smoothstep(-.12, .5, dot(normalize(-vViewPosition - pusat), surya.direction)); } float penuh = max(dot(surya.color, vec3(.3333)), .001), sisi = 1. - abs(dot(normal, normalize(vViewPosition)));
    // Lampu warung, rumah, dan obor: cahayanya bertingkat, jadi lingkaran terang di sekelilingnya terlihat seperti digambar.
    float terangDasar = max(dot(diffuseColor.rgb, vec3(1.)), .001), kuatLampu = dot(dariLampu, vec3(1.)) / terangDasar; vec3 ganti = dasar / max(diffuseColor.rgb, vec3(.02)), lampu = vec3(0.); if (kuatLampu > .04) lampu = dariLampu * ganti / kuatLampu * (smoothstep(.07, .10, kuatLampu + (kuas - .5) * .05) * .28 + smoothstep(.28, .32, kuatLampu + (kuas - .5) * .1) * .34 + smoothstep(.8, .86, kuatLampu) * .4);
    float kena = dot(reflectedLight.directDiffuse, vec3(1.)) / terangDasar * 3.14159 / penuh, lengkung = max(tanah, smoothstep(.0005, .003, fwidth(kena))), batas = .3 + (kuas - .5) * .07 * lengkung; // Bidang datar terang atau teduh seluruhnya, tanpa bercak.
    float k = mix(smoothstep(0., .22, kena), smoothstep(batas - .02, batas + .02, kena), smoothstep(.25, .6, siang)), k2 = smoothstep(.8, .84, kena + (kuas - .5) * .1 * lengkung), kuat = min(1., penuh / 2.6); vec3 rona = surya.color / max(surya.color.r, .001), redup = reflectedLight.indirectDiffuse * ganti;
    vec3 teduh = mix(redup * vec3(1.3, 1.22, 1.35), dasar * vec3(.47, .33, .60) * mix(.75, 1., kuat), siang), terang = mix(redup * 1.2 + dasar * rona * .2 * kuat, dasar * mix(vec3(1.), rona, .55) * mix(.78, 1.04, kuat), siang) * (1. + k2 * .09);
    if (uRuang.x < .5) { vec3 gelap = mix(vec3(.50, .47, .80), vec3(1.), uRuang.y); teduh = teduh * gelap + redup * vec3(.12, .10, .12); terang *= gelap; }
    teduh *= mix(vec3(1.), vec3(1.25, .9, .95), smoothstep(batas - .14, batas, kena) * (1. - k) * siang); // Tepi bayangannya sedikit hangat.
    teduh += dasar * smoothstep(.68, .74, sisi) * vec3(.20, .26, .50) * siang * (1. - tanah); // Tepi yang teduh memantulkan langit.
    if (uRuang.z > .5 && abs(vTanah) < .5) { float a = abs(fract((vAsal.x + vAsal.y * 1.35 + vAsal.z * .8) * 12. * exp2(floor(log2(11. * gl_FragCoord.w) + .5))) - .5) * 2., t = smoothstep(batas - .34, batas - .04, kena) * (1. - k) * siang * smoothstep(.0008, .003, fwidth(kena)); teduh = mix(teduh, terang * .86, smoothstep(1. - t * .5, 1. - t * .5 + .14, a) * step(.02, t) * .7); } // Arsiran di batas bayangan.
    outgoingLight = mix(teduh, terang, k) * (1. + (kuas - .5) * .12) + lampu + totalEmissiveRadiance;
    #ifdef KILAP
      { float c = dot(reflectedLight.directSpecular, vec3(.3333)); outgoingLight += (smoothstep(.10, .13, c) * .22 + smoothstep(.45, .5, c) * .5) * mix(.6, 1., uRuang.y); } // Kilap minyak dan kecap: bercak terang yang tepinya tegas.
    #endif
    // Garis tinta di lipatan yang tajam. Tebalnya dihitung dalam piksel dan tidak pernah lebih dari seperempat mukanya. Di daun kecil, garisnya hanya di tepi tajuknya.
    { vec3 fw = max(fwidth(vTepi), vec3(1e-5)), jauh = (1. - vTepi) / fw; float l = uTebal * .42 * clamp(10. * gl_FragCoord.w, .3, 1.2) * (.45 + 1.1 * kuas); vec3 b = min(vec3(l), .24 / fw), g = 1. - smoothstep(b - .55, b + .55, jauh); float tinta = max(g.x, max(g.y, g.z)) * smoothstep(.5, 1.1, l), helaian = step(vTepi.y, -.5); tinta *= mix(1., smoothstep(.5, .82, sisi), helaian); outgoingLight = mix(outgoingLight, outgoingLight * vec3(.62, .70, .72), max(g.x, g.z) * helaian * .75); outgoingLight = mix(outgoingLight, mix(dasar * .1, uTinta, .75) * mix(.35, 1., siang), tinta * .9); }
  }
  #endif`;
const asli = new WeakMap(), kunci = (m) => (m.customProgramCacheKey === THREE.Material.prototype.customProgramCacheKey ? m.onBeforeCompile.toString() : m.customProgramCacheKey());
const cocok = (m) => (m.isMeshLambertMaterial || m.isMeshPhongMaterial) && !/vAlir/.test(m.onBeforeCompile); // Air yang mengalir sudah punya gambarnya sendiri.
function komikkan(m) {
  if (asli.has(m)) return; const lama = m.onBeforeCompile, kilap = m.isMeshPhongMaterial, k = `komik${kilap ? 'kilap' : ''}|${kunci(m)}`; asli.set(m, { lama, kunci: kunci(m) }); U.kuas.value ??= gambarKuas();
  m.onBeforeCompile = (s, r) => { lama.call(m, s, r); const musim = /attribute vec4 musim/.test(s.vertexShader); Object.assign(s.uniforms, { uKuas: U.kuas, uTebal: U.tebal, uTinta: U.tinta, uRuang: U.ruang });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 garis; attribute vec3 tepi; varying vec3 vAsal; varying float vTanah; varying vec3 vTepi; varying vec2 vDaun; varying vec3 vHadap;').replace('#include <project_vertex>', `vAsal = position; { float j = floor(garis.w * 12.7 + .5); vTanah = j > 6. ? 0. : j > 4. ? -1. : j; } vTepi = tepi; vHadap = normal; vDaun = vec2(0.);${musim ? ' { float j = floor(musim.x * 6.375 + .5); vDaun = j > .5 && j < 1.5 ? vec2(1., 0.) : j > 3.5 && j < 4.5 ? vec2(1., smoothstep(.2, .7, musimKini.x)) : j > 4.5 && j < 5.5 ? vec2(2., 1. - musimKini.w) : vec2(0.); vDaun.x *= 1. - step(.5, musimKini.w) * musim.w * step(.4, musim.z); }' : ''}\n#include <project_vertex>`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${kilap ? '#define KILAP\n' : ''}varying vec3 vAsal; varying float vTanah; varying vec3 vTepi; varying vec2 vDaun; varying vec3 vHadap; uniform sampler2D uKuas; uniform float uTebal; uniform vec3 uTinta; uniform vec4 uRuang;\n${KUAS}`).replace('#include <lights_fragment_begin>', LAMPU).replace('#include <opaque_fragment>', `${CAHAYA}\n#include <opaque_fragment>`); };
  m.customProgramCacheKey = () => k; m.needsUpdate = true;
}
/* Garis tepi memakai bahan yang sama, jadi musim, angin, dan gerakan ternak ikut dengan sendirinya. */
function bahanGaris(m) {
  const a = asli.get(m); if (a.garis) return a.garis; const g = a.garis = m.clone(), k = `garis|${a.kunci}`; g.side = THREE.BackSide; g.transparent = false; g.map = null; m.addEventListener('dispose', () => { g.dispose(); a.garis = null; });
  g.onBeforeCompile = (s, r) => { a.lama.call(m, s, r); Object.assign(s.uniforms, { uTebal: U.tebal, uLayar: U.layar, uTinta: U.tinta, uRuang: U.ruang });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 garis; uniform float uTebal; uniform vec2 uLayar;').replace('#include <project_vertex>', `#include <project_vertex>
      { vec3 a = garis.xyz;
        #ifdef USE_INSTANCING
          a = mat3(instanceMatrix) * a;
        #endif
        vec2 d = (projectionMatrix * vec4(normalMatrix * a, 0.)).xy; float t = uTebal * clamp(10. / gl_Position.w, .42, 1.2); gl_Position.xy += d / max(length(d), .0001) * t / uLayar * 2. * gl_Position.w * step(.0001, dot(garis.xyz, garis.xyz)); gl_Position.z += .00016 * gl_Position.w; }`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uTinta; uniform vec4 uRuang;').replace('#include <lights_fragment_begin>', REDUP).replace('#include <opaque_fragment>', 'outgoingLight = mix(diffuseColor.rgb * .1, uTinta, .75) * (uRuang.x < .5 ? mix(.55, 1., uRuang.y) : .35 + .65 * smoothstep(0., .3, dot(reflectedLight.indirectDiffuse / max(diffuseColor.rgb, vec3(.02)), vec3(.3333))));\n#include <opaque_fragment>'); };
  g.customProgramCacheKey = () => k; return g;
}

/* ===== Bentuk ===== */
const I8 = (a, n = 4) => new THREE.BufferAttribute(a, n, true), siap = (g) => { g.userData.gaya = 'siap'; };
/** Mengganti isi geometry-nya di tempat, jadi yang memakainya bersama-sama ikut berubah dan tidak ada yang perlu disambung ulang. */
function terapkan(g, h, kaku) {
  g.dispose(); if (!kaku) { g.setAttribute('position', new THREE.BufferAttribute(h.position, 3)); g.setAttribute('color', new THREE.BufferAttribute(h.color, 3)); if (h.uv) g.setAttribute('uv', new THREE.BufferAttribute(h.uv, 2)); if (h.musim) g.setAttribute('musim', I8(h.musim)); if (h.sendi) g.setAttribute('sendi', new THREE.BufferAttribute(h.sendi, 4)); }
  if (kaku !== 'lentur') g.setAttribute('normal', I8(h.normal)); g.setAttribute('tepi', I8(h.tepi)); g.setAttribute('garis', I8(h.garis)); if (!kaku) { g.userData.utama = h.utama; g.userData.badan = h.jumlah - h.daun * 6; g.userData.sel = h.sel; g.drawRange.count = MUTU.tingkat > 1 ? Infinity : g.userData.badan; } siap(g);
}
/* Bentuk dari three.js sendiri, misalnya bola dan bidang, sudah halus. Yang kurang hanya arah garis tepinya. */
function garisSaja(g) {
  const p = g.attributes.position, n = g.attributes.normal; siap(g); if (!p || !n || p.count < 7) return; const M = new Map(), K = []; for (let i = 0; i < p.count; i++) { const k = `${round(p.getX(i) * 800)},${round(p.getY(i) * 800)},${round(p.getZ(i) * 800)}`; let a = M.get(k); if (!a) M.set(k, a = [0, 0, 0]); a[0] += n.getX(i); a[1] += n.getY(i); a[2] += n.getZ(i); K.push(a); }
  const b = new Int8Array(p.count * 4); K.forEach((a, i) => { const l = hypot(...a) || 1; for (let k = 0; k < 3; k++) b[i * 4 + k] = (a[k] / l) * 127; }); g.setAttribute('garis', I8(b));
}
let pekerja, nomor = 0; const antre = new Map(), selesai = []; // antre: bentuk yang sedang dihaluskan di latar belakang
function kePekerja(g, d, o) {
  if (pekerja === undefined) try { pekerja = new Worker(new URL('./pekerja.js', import.meta.url), { type: 'module' }); pekerja.onmessage = ({ data: { no, h, galat } }) => { const a = antre.get(no); if (!a) return; antre.delete(no); selesai.push([a.g, h || null, a.d, a.o]); if (galat) console.warn('gaya:', galat); }; pekerja.onerror = () => { pekerja = null; for (const a of antre.values()) selesai.push([a.g, null, a.d, a.o]); antre.clear(); }; } catch { pekerja = null; }
  if (!pekerja) return false; g.userData.gaya = 'antre'; antre.set(++nomor, { g, d, o }); pekerja.postMessage({ no: nomor, d, o }); return true;
}
/** Banyaknya bentuk yang masih dihaluskan di latar belakang. */
export const sisa = () => antre.size + selesai.length;
/** true selama pekerjanya belum selesai, jadi menggambar lagi belum ada gunanya. */
export const sibuk = () => antre.size > 0;
const LEBAR = { maks: 26000, maksDaun: 6000 }; // Pemandangan di kegiatan dari dekat, misalnya tepi danau dan seberangnya.
const LATAR = 9000, JATAH = 7; let jatah = 0; // Bentuk yang titiknya lebih banyak dari LATAR dikerjakan di latar belakang. JATAH: lamanya boleh mengolah dalam satu gambar, dalam milidetik. Gambar pertama satu adegan boleh lebih lama, karena saat itu layarnya sedang memuat.
function bentukkan(o, g, gaya) {
  const A = g.attributes, kaku = g.userData.kaku || g.drawRange.count !== Infinity; if (!A.position || !A.color || !A.normal || g.index || A.color.itemSize !== 3 || (o.isInstancedMesh && A.position.count < 7)) return garisSaja(g);
  const s = (o.matrixWorld.getMaxScaleOnAxis() || 1) * (gaya.rinci || 1), lepas = !A.musim || gaya.rinci > 1, d = { position: A.position.array, color: A.color.array, normal: A.normal.array, musim: A.musim?.array, uv: A.uv?.array, sendi: A.sendi?.array, rupa: g.userData.rupa };
  const opsi = kaku ? { sudut: lepas ? 62 : 48, kali: 0, tinta: 0.07 / s } : { sudut: lepas ? 64 : 48, halus: 0.008 / s, kali: gaya.kali ?? 2, tinta: (lepas ? 0.11 : 0.09) / s, daun: MUTU.tingkat > 1 && A.musim ? 30 : 0, skala: s, sel: !!(gaya.planet && o.userData.hampar), ...(gaya.planet ? {} : LEBAR) };
  if (gaya.latar && !kaku && A.position.count > LATAR && kePekerja(g, d, opsi)) return; if (jatah <= 0 && gaya.latar) return; const t = performance.now(); terapkan(g, olah(d, opsi), kaku); jatah -= performance.now() - t;
}

/* ===== Membuang yang tidak kelihatan ===== */
/* Di permukaan planet, kamera hanya melihat sebagian kecil isinya. Selebihnya di luar layar atau di balik lengkung planet. mata dan ufuk: letak kamera dan sejauh apa dia bisa melihat. surya: arah bayangan jatuh. */
const LIHAT = { ada: false, bidang: new Float64Array(24), mata: [0, 0, 0], di: [0, 0, 0], skala: 1, ufuk: 9, dasar: 1, surya: null, pusat: [0, 0, 0], lebar: 0, bayang: false }, PV = new THREE.Matrix4(), PANDANG = 1, BAYANG = 2, sudutnya = (x) => acos(max(-1, min(1, x)));
function siapkanLihat(kam, gaya, r) {
  LIHAT.ada = !!gaya.planet && !!gaya.dasar && !kam.reversedDepth; if (!LIHAT.ada) return; if (kam.parent === null && kam.matrixWorldAutoUpdate) kam.updateMatrixWorld(); const e = PV.multiplyMatrices(kam.projectionMatrix, kam.matrixWorldInverse).elements, B = LIHAT.bidang, m = kam.matrixWorld.elements, d = hypot(m[12], m[13], m[14]);
  for (let i = 0; i < 6; i++) { const t = i % 2 ? 1 : -1, k = i >> 1; let l = 0; for (let j = 0; j < 4; j++) B[i * 4 + j] = e[j * 4 + 3] - t * e[j * 4 + k]; l = hypot(B[i * 4], B[i * 4 + 1], B[i * 4 + 2]) || 1; for (let j = 0; j < 4; j++) B[i * 4 + j] /= l; }
  LIHAT.dasar = gaya.dasar; for (let k = 0; k < 3; k++) { LIHAT.di[k] = m[12 + k]; LIHAT.mata[k] = m[12 + k] / d; } LIHAT.skala = kam.projectionMatrix.elements[5] * port.w; LIHAT.ufuk = d > gaya.dasar ? acos(gaya.dasar / d) : 9; const c = gaya.surya; LIHAT.bayang = r.shadowMap.needsUpdate; LIHAT.surya = null; if (c) { const a = c.position, b = c.target.position, l = hypot(a.x - b.x, a.y - b.y, a.z - b.z) || 1; LIHAT.surya = [(a.x - b.x) / l, (a.y - b.y) / l, (a.z - b.z) / l]; LIHAT.pusat = [b.x, b.y, b.z]; LIHAT.lebar = c.shadow.camera.right * 1.42; }
}
/** Apakah satu bagian planet perlu digambar. n: arahnya dari pusat planet, lebar: jari-jari sudutnya, puncak: titik tertingginya, c dan jari: bola yang membungkusnya. Hasilnya PANDANG kalau kelihatan, BAYANG kalau bayangannya bisa jatuh ke tempat yang kelihatan. */
function perlu(nx, ny, nz, lebar, puncak, cx, cy, cz, jari) {
  const { bidang: B, mata: M, dasar, surya: s, pusat: q } = LIHAT, jauh = sudutnya(nx * M[0] + ny * M[1] + nz * M[2]) - lebar - LIHAT.ufuk - acos(dasar / max(puncak, dasar)); let hasil = 0, lihat = jauh <= 0, bayang = LIHAT.bayang, L = 0; if (bayang && !s) { hasil = BAYANG; bayang = false; }
  if (bayang) { const dx = cx - q[0], dy = cy - q[1], dz = cz - q[2], p = dx * s[0] + dy * s[1] + dz * s[2]; bayang = sqrt(max(0, dx * dx + dy * dy + dz * dz - p * p)) < LIHAT.lebar + jari; if (bayang) { const t = cx * s[0] + cy * s[1] + cz * s[2], e = t * t - (puncak * puncak - dasar * dasar); L = (t <= 0 ? 0 : e < 0 ? 2 * t : t - sqrt(e)) + jari + 1; bayang = jauh <= L / dasar; } } // L: sejauh apa bayangan puncaknya memanjang sebelum masuk ke tanah.
  for (let i = 0; i < 24 && (lihat || bayang); i += 4) { const d = B[i] * cx + B[i + 1] * cy + B[i + 2] * cz + B[i + 3] + jari; if (d < 0) { lihat = false; if (bayang && d - min(0, B[i] * s[0] + B[i + 1] * s[1] + B[i + 2] * s[2]) * L < 0) bayang = false; } }
  if (lihat) hasil |= PANDANG; if (bayang) hasil |= BAYANG; return hasil;
}
const bola = new THREE.Sphere(), perluBenda = (o, g) => { if (!g.boundingSphere) g.computeBoundingSphere(); bola.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); const { x, y, z } = bola.center, l = hypot(x, y, z), j = bola.radius + 0.1; if (!(l > j) || !Number.isFinite(l)) return PANDANG | BAYANG; return perlu(x / l, y / l, z / l, asin(min(1, j / l)), l + j, x, y, z, j); };
/** Menilai semua kotak satu hamparan, dari yang paling dekat dengan kamera supaya yang tertutup tidak diwarnai dua kali. */
function nilaiHampar(q, T) {
  const n = T.length / BARIS, M = LIHAT.mata; if (!q.urut || q.urut.length !== n) { q.urut = Array.from({ length: n }, (_, i) => i); q.nilai = new Uint8Array(n); q.dekat = new Float32Array(n); q.awal = new Int32Array(n); q.banyak = new Int32Array(n); } let semua = 0; if (!LIHAT.ada) { q.nilai.fill(PANDANG | BAYANG); return PANDANG | BAYANG; }
  for (let i = 0; i < n; i++) { const t = i * BARIS; semua |= q.nilai[i] = perlu(T[t + 4], T[t + 5], T[t + 6], T[t + 7], T[t + 8], T[t + 9], T[t + 10], T[t + 11], T[t + 12]); q.dekat[i] = T[t + 4] * M[0] + T[t + 5] * M[1] + T[t + 6] * M[2]; } q.urut.sort((a, b) => q.dekat[b] - q.dekat[a]); return semua;
}
let GL = null, BANYAK = null; // BANYAK: menggambar banyak potongan sekaligus, kalau HP-nya bisa
/** Memilih potongan yang akan digambar. isi: 1 yang bergaris tepi saja, 2 tanpa daun kecil, 3 semuanya. Potongan pertama digambar three.js, dan sisanya menyusul lewat lanjut(). */
function mulaiHampar(q, g, bit, isi) { const T = g.userData.sel; let n = 0; for (const i of q.urut) if (q.nilai[i] & bit) { const c = T[i * BARIS + isi]; if (c) { q.awal[n] = T[i * BARIS]; q.banyak[n++] = c; } } q.n = n; g.drawRange.start = n ? q.awal[0] : 0; g.drawRange.count = n ? q.banyak[0] : 0; }
function lanjutHampar(r, q, g) { const n = q.n; if (n > 1) { if (BANYAK) BANYAK.multiDrawArraysWEBGL(GL.TRIANGLES, q.awal, 1, q.banyak, 1, n - 1); else for (let i = 1; i < n; i++) GL.drawArrays(GL.TRIANGLES, q.awal[i], q.banyak[i]); let c = 0; for (let i = 1; i < n; i++) c += q.banyak[i]; r.info.update(c, GL.TRIANGLES, 1); } g.drawRange.start = 0; g.drawRange.count = Infinity; }

/* ===== Memasang ke renderer ===== */
const dataBenda = new WeakMap(), wadah = new WeakMap(), sembunyi = []; // sembunyi: benda yang tidak digambar kali ini, dan keadaannya semula
const sempit = (g, o, bit) => { if (g.userData.sel) mulaiHampar(dataBenda.get(o), g, bit, 1); else if (g.userData.utama !== undefined) g.drawRange.count = g.userData.utama; }, lapang = (r, g, o) => { if (g.userData.sel) lanjutHampar(r, dataBenda.get(o), g); else if (g.userData.utama !== undefined) g.drawRange.count = MUTU.tingkat > 1 ? Infinity : g.userData.badan; };
const bayangSempit = (r, o, k, c, g) => sempit(g, o, BAYANG), bayangLapang = (r, o, k, c, g) => lapang(r, g, o), garisSempit = function (r, S, k, g) { sempit(g, this.userData.milik, PANDANG); }, garisLapang = function (r, S, k, g) { lapang(r, g, this.userData.milik); };
const isiMulai = function (r, S, k, g) { if (g.userData.sel) mulaiHampar(dataBenda.get(this), g, PANDANG, MUTU.tingkat > 1 ? 3 : 2); }, isiSelesai = function (r, S, k, g) { if (g.userData.sel) lapang(r, g, this); };
/* Orang punya dua bentuk, lihat duaRinci() di rakit.js. DEKAT: garis tengahnya di layar, dalam piksel, sebelum yang utuh dipakai. */
const DEKAT = 230; function pilihBentuk(o, gaya) {
  const u = o.userData, g = u.ringkas ??= o.geometry; let besar = true; if (LIHAT.ada) { if (!g.boundingSphere) g.computeBoundingSphere(); bola.copy(g.boundingSphere).applyMatrix4(o.matrixWorld); const d = hypot(bola.center.x - LIHAT.di[0], bola.center.y - LIHAT.di[1], bola.center.z - LIHAT.di[2]); besar = (bola.radius * LIHAT.skala) / max(d, 0.1) > DEKAT * (o.geometry === g ? 1 : 0.85) * (MUTU.tingkat > 1 ? 1 : 1.6); }
  if (!besar) { o.geometry = g; return; } const p = u.penuh ??= u.utuh(); if (!p.userData.gaya) bentukkan(o, p, gaya); if (p.userData.gaya === 'siap') o.geometry = p; // Selama masih dihaluskan, yang tampil tetap bentuk ringkasnya.
}
/* Pohon yang di luar layar ditaruh di urutan belakang, dan yang digambar hanya bayangannya. userData.tampak: banyaknya yang di layar. */
const banyakMulai = function () { if (this.userData.tampak >= 0) { this.userData.semua = this.count; this.count = min(this.count, this.userData.tampak); } }, banyakSelesai = function () { if (this.userData.tampak >= 0) this.count = this.userData.semua; };
function urus(o, gaya, G) {
  const m = o.material; if (Array.isArray(m) || !cocok(m)) return; if (o.userData.utuh) pilihBentuk(o, gaya); const g = o.geometry; let q = dataBenda.get(o); if (!q) { dataBenda.set(o, q = {}); if (o.castShadow || !o.isInstancedMesh) { o.onBeforeShadow = bayangSempit; o.onAfterShadow = bayangLapang; } if (o.userData.hampar) { o.onBeforeRender = isiMulai; o.onAfterRender = isiSelesai; } else if (o.isInstancedMesh && o.userData.tampak >= 0) { o.onBeforeRender = banyakMulai; o.onAfterRender = banyakSelesai; } } if (!asli.has(m)) komikkan(m);
  if (!g.userData.gaya) bentukkan(o, g, gaya);
  let lihat = g.userData.sel ? nilaiHampar(q, g.userData.sel) : PANDANG | BAYANG; if (LIHAT.ada && !o.isInstancedMesh) { if (!g.userData.sel && o.frustumCulled) lihat = perluBenda(o, g); if (!(lihat & BAYANG) && o.castShadow ) { sembunyi.push(o, 1, 0); o.castShadow = false; } if (!lihat) { sembunyi.push(o, 0, o.layers.mask); o.layers.mask = 0; } }
  if (!(lihat & PANDANG) || g.userData.gaya !== 'siap' || !g.attributes.garis || g.userData.utama === 0 || !MUTU.tingkat || m.transparent || m.map && !g.userData.utama || o.userData.polos || (o.isInstancedMesh && (!o.count || o.userData.tampak === 0 || (!o.castShadow && !g.attributes.color)))) return;
  let x = q.garis; if (!x) { x = q.garis = o.isInstancedMesh ? new THREE.InstancedMesh(g, m, 1) : new THREE.Mesh(g, m); x.matrixAutoUpdate = x.matrixWorldAutoUpdate = false; x.matrixWorld = o.matrixWorld; x.onBeforeRender = garisSempit; x.onAfterRender = garisLapang; x.userData.milik = o; x.castShadow = x.receiveShadow = false; }
  x.geometry = g; x.material = bahanGaris(m); x.material.color.copy(m.color); x.frustumCulled = o.frustumCulled; x.renderOrder = o.renderOrder; if (o.isInstancedMesh) { x.instanceMatrix = o.instanceMatrix; x.instanceColor = o.instanceColor; x.count = min(o.count, o.userData.tampak ?? o.count); x.boundingSphere = o.boundingSphere; } G.children.push(x);
}
function jelajah(o, gaya, G) { if (!o.visible) return; if (o.isMesh) urus(o, gaya, G); for (const x of o.children) if (x !== G) jelajah(x, gaya, G); }
const POLOS = {}, pernah = new WeakSet(), port = new THREE.Vector4();
/** Dipanggil sekali untuk satu renderer. Sesudah itu semua adegan yang digambar lewatnya bergaya komik. */
export function pasangGaya(r) {
  if (!KOMIK) return; const gambar = r.render; GL = r.getContext(); BANYAK = GL.getExtension('WEBGL_multi_draw');
  r.render = function (S, kam) {
    const gaya = S.userData.gaya || POLOS; let G = wadah.get(S); if (!G) { wadah.set(S, G = new THREE.Group()); G.updateMatrixWorld = () => {}; } if (G.parent !== S) { S.children.push(G); G.parent = S; }
    jatah = pernah.has(S) ? JATAH : (pernah.add(S), 900); while (selesai.length) { const [g, h, d, o] = selesai.shift(); terapkan(g, h || olah(d, o)); } G.children.length = 0; const letak = S.matrixWorldAutoUpdate; if (letak) S.updateMatrixWorld(); S.matrixWorldAutoUpdate = false; r.getCurrentViewport(port); siapkanLihat(kam, gaya, r); jelajah(S, gaya, G);
    U.layar.value.set(port.z, port.w); U.tebal.value = 4.4 * Math.sqrt(port.w / 1688); U.ruang.value.set(gaya.planet ? 1 : 0, gaya.terang ?? 1, MUTU.tingkat > 2 ? 1 : 0, 0);
    try { gambar.call(r, S, kam); } finally { for (let i = 0; i < sembunyi.length; i += 3) { if (sembunyi[i + 1]) sembunyi[i].castShadow = true; else sembunyi[i].layers.mask = sembunyi[i + 2]; } sembunyi.length = 0; S.matrixWorldAutoUpdate = letak; G.children.length = 0; const i = S.children.indexOf(G); if (i >= 0) S.children.splice(i, 1); G.parent = null; }
  };
}
