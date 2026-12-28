// Warna tanah dan tumbuhan yang berubah dari kering ke hijau, mengikuti s.hijau dari aturan. Hijaunya ditulis ke satu gambar kecil yang melingkari planet, lalu dibaca kartu grafis per titik, jadi ribuan rumput bisa berganti warna tanpa dihitung ulang.
import * as THREE from 'three'; import { BAHAN } from './bentuk.js'; import { TITIK } from './hijau.js'; import { jarak } from './ruang.js';
const { sin, cos, sqrt, min, max, abs, floor, PI } = Math, L = 128, T = 64, SERAP = 4;

/** Warna kering tiap muka, dan gilirannya menghijau. hidup dan bunga: potongan [dari, sampai] di m.p yang ikut kering. Rumah dan air tidak ikut. */
export function warnaKering(m, hidup, bunga) {
  const n = m.p.length / 9, k = new Uint8Array(n * 4), c = new THREE.Color(), h = {}, jenis = new Uint8Array(n), tandai = (daftar, v) => { for (const [a, b] of daftar) jenis.fill(v, a / 9, b / 9); }; tandai(hidup, 1); tandai(bunga, 2);
  for (let i = 0; i < n; i++) {
    const j = i * 9; c.setRGB(m.c[j], m.c[j + 1], m.c[j + 2]); const acak = sin(m.p[j] * 12.9 + m.p[j + 1] * 78.2 + m.p[j + 2] * 37.7) * 43758.5, giliran = acak - floor(acak);
    if (jenis[i] === 2) c.set('#b58a52').multiplyScalar(0.85 + giliran * 0.3); if (jenis[i] === 1) { c.getHSL(h); if (h.h > 0.17 && h.h < 0.42 && h.s > 0.16) c.setHSL(0.083 + 0.012 * sin(m.p[j + 2] * 3), h.s * 0.72, h.l * 1.06); }
    k.set([sqrt(min(1, c.r)) * 255, sqrt(min(1, c.g)) * 255, sqrt(min(1, c.b)) * 255, giliran * 255], i * 4);
  } return k;
}
/** Bahan planet beserta pengatur hijaunya. */
export function buatTanah() {
  const isi = new Uint8Array(L * T).fill(255), peta = new THREE.DataTexture(isi, L, T, THREE.RedFormat); peta.magFilter = peta.minFilter = THREE.LinearFilter; peta.wrapS = THREE.RepeatWrapping; peta.needsUpdate = true;
  // Tiap titik gambar mengambil empat titik tanah terdekat. Dihitung sekali saja.
  const siapa = new Uint16Array(L * T * SERAP), berat = new Float32Array(L * T * SERAP); let siap = false;
  const siapkan = () => { siap = true; for (let j = 0; j < T; j++) for (let i = 0; i < L; i++) { const a = ((i + 0.5) / L - 0.5) * 2 * PI, b = ((j + 0.5) / T) * PI, n = [sin(b) * cos(a), cos(b), sin(b) * sin(a)], dekat = []; TITIK.forEach((q, k) => { const t = q[0] * n[0] + q[1] * n[1] + q[2] * n[2]; if (t > 0.93) dekat.push([k, max(0.001, 1 - jarak(q, n) / 3.9) ** 2.5]); }); dekat.sort((x, y) => y[1] - x[1]).length = min(SERAP, dekat.length); const semua = dekat.reduce((x, y) => x + y[1], 0), o = (j * L + i) * SERAP; dekat.forEach(([k, w], z) => { siapa[o + z] = k; berat[o + z] = w / semua; }); } };
  const bahan = BAHAN.clone(); bahan.onBeforeCompile = (s) => { s.uniforms.petaHijau = { value: peta }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 kering;uniform sampler2D petaHijau;').replace('#include <color_vertex>', `#include <color_vertex>
  { vec3 a = normalize(position); float h = texture2D(petaHijau, vec2(atan(a.z, a.x) / 6.2831853 + .5, acos(clamp(a.y, -1., 1.)) / 3.1415927)).r, g = kering.a * .72; vColor.rgb = mix(kering.rgb * kering.rgb, vColor.rgb, smoothstep(g, g + .28, h)); }`); };
  const kini = new Float32Array(TITIK.length).fill(1), tulis = () => { if (!siap) siapkan(); for (let o = 0; o < L * T; o++) { let v = 0; for (let z = 0; z < SERAP; z++) v += kini[siapa[o * SERAP + z]] * berat[o * SERAP + z]; isi[o] = v * 255; } peta.needsUpdate = true; }; let jeda = 0;
  return { bahan,
    /** Langsung memakai daftar ini, atau hijau semua kalau kosong. */
    pakai(daftar) { for (let i = 0; i < kini.length; i++) kini[i] = daftar ? daftar[i] : 1; tulis(); },
    /** Dipanggil tiap gambar: hijaunya menyusul pelan-pelan, supaya kelihatan tumbuh. */
    gambar(dt, daftar) { if ((jeda -= dt) > 0) return; let beda = 0; const q = min(1, 0.07 * 2.6); for (let i = 0; i < kini.length; i++) { const d = daftar[i] - kini[i]; if (abs(d) > 0.002) { kini[i] += abs(d) < 0.01 ? d : d * q; beda++; } } jeda = 0.07; if (beda) tulis(); } };
}
