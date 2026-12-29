// Bahan yang warnanya ikut musim: tanah, pohon, atap, hiasan, dan padi. Tiap muka diberi tanda waktu dibuat, lalu kartu grafis yang mewarnainya, jadi seluruh planet berganti musim tanpa dihitung ulang.
import * as THREE from 'three'; import { BAHAN, Model } from '../bentuk.js';
const { sin, floor, abs, max, round } = Math;
/** Jenis muka. Yang tidak punya tanda tidak pernah berubah, misalnya orang dan air. pohon: daun yang ikut berbunga merah muda di musim kembang, flamboyan: yang berbunga merah. mekar: kembang kecil yang hanya ada di musim kembang. */
export const JENIS = { lain: 0, hijau: 1, bunga: 2, jalan: 3, pohon: 4, flamboyan: 5, mekar: 6 };
const SALJU = '#c6d1e4', vek = (w) => { const c = new THREE.Color(w); return `vec3(${[c.r, c.g, c.b].map((x) => x.toFixed(4)).join(',')})`; };
/** Seberapa kuat tiap musim sekarang: kembang, kemarau, hujan, salju. Satu untuk seluruh game. */
export const KINI = { value: new THREE.Vector4(1, 0, 0, 0) }, aturMusim = (h) => KINI.value.set(h.kembang, h.kemarau, h.hujan, h.salju);
/* musim.x jenisnya, y giliran berubahnya, z seberapa menghadap ke atas, w terbuka ke langit atau tertutup atap. */
const warnai = (s) => {
  s.uniforms.musimKini = KINI; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 musim;uniform vec4 musimKini;').replace('#include <color_vertex>', `#include <color_vertex>
  { float j = floor(musim.x * 6.375 + .5), g = musim.y, hijau = step(.5, j) * (1. - step(1.5, j)), daun = step(3.5, j) * (1. - step(5.5, j)), jalan = step(2.5, j) * (1. - step(3.5, j)); vec4 k = musimKini; vec3 w = vColor.rgb; hijau = max(hijau, daun);
    w = mix(w, w * vec3(1.07, 1.06, .92), hijau * k.x); w = mix(w, w * vec3(1.26, 1.05, .62), hijau * k.y * .75); w = mix(w, w * vec3(.7, .9, .84), (hijau + jalan * .55) * k.z);
    w = mix(w, mix(j > 4.5 ? ${vek('#ff5a34')} : ${vek('#ff9fc0')}, vec3(1.), fract(g * 13.) * (j > 4.5 ? .12 : .42)), daun * step(j > 4.5 ? .3 : .48, g) * smoothstep(g * .7, g * .7 + .3, k.x + (j > 4.5 ? .42 * (1. - k.w) : 0.)));
    float tutup = jalan > .5 ? .5 : musim.w * smoothstep(.22, .55, musim.z); w = mix(w, ${vek(SALJU)} * (.93 + .12 * g), tutup * smoothstep(g * .62, g * .62 + .38, k.w)); vColor.rgb = w; }`)
    // Kembang kecil di tanah masuk lagi ke tanah kalau bukan musimnya.
    .replace('#include <begin_vertex>', `#include <begin_vertex>
  { float j = floor(musim.x * 6.375 + .5), ada = j > 5.5 ? musimKini.x : j > 1.5 && j < 2.5 ? 1. - musimKini.w : 1.; transformed -= normalize(position) * .3 * (1. - smoothstep(musim.y * .6, musim.y * .6 + .4, ada)) * step(1.5, j) * (1. - step(2.5, j) * (1. - step(5.5, j))); }`);
};
/** Membuat bahan apa pun yang memakai warna titik ikut musim. */
export const ikutMusim = (bahan) => { bahan.onBeforeCompile = warnai; return bahan; };
export const BAHAN_MUSIM = ikutMusim(BAHAN.clone());
/** Untuk benda besar yang bisa menutupi pemain, misalnya tebing dan beringin. Bagian yang menghalangi kamera dilubangi di sekitar orangnya. INTIP: letak orangnya dilihat dari kamera, lalu jari-jari lubangnya. Nol berarti utuh. */
export const INTIP = { value: new THREE.Vector4(0, 0, 0, 0) }, BAHAN_BESAR = BAHAN.clone();
BAHAN_BESAR.onBeforeCompile = (s) => { warnai(s); s.uniforms.intip = INTIP; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec4 intip;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
  { vec3 f = -vViewPosition; if (intip.w > 0. && f.z > intip.z + .55) { float d = length((f.xy * (intip.z / f.z) - intip.xy) * vec2(1., .84)); if (d < intip.w && (d < intip.w * .74 || mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.) > .5)) discard; } }`); }; BAHAN_BESAR.customProgramCacheKey = () => 'besar';

/** Giliran tiap muka dihitung dari letaknya, jadi selalu sama. */
const giliran = (p, j) => { const x = sin((p[j] + p[j + 3]) * 12.9 + p[j + 1] * 78.2 + (p[j + 2] + p[j + 8]) * 37.7) * 43758.5; return x - floor(x); };
const c = new THREE.Color(), h = {}, hijaukah = (w, j) => { c.setRGB(w[j], w[j + 1], w[j + 2]).getHSL(h); return h.h > 0.17 && h.h < 0.42 && h.s > 0.16; };
/** Muka mana saja yang terbuka ke langit. Yang di bawah atap atau di bawah daun tidak kejatuhan salju. letak(titik ke-j) memberi [x, tinggi, z] di tempat bendanya berdiri. */
export function terbuka(dari, sampai, letak, sel = 0.17, tebal = 0.2) {
  const atas = new Map(), kunci = (x, z) => `${round(x / sel)} ${round(z / sel)}`, hasil = [], T = []; for (let i = dari; i < sampai; i += 9) { const t = [letak(i), letak(i + 3), letak(i + 6)], s = [0, 1, 2].map((k) => (t[0][k] + t[1][k] + t[2][k]) / 3); T.push(s); for (const q of [s, ...t, ...[[0, 1], [1, 2], [2, 0]].map(([a, b]) => [0, 1, 2].map((k) => (t[a][k] + t[b][k]) / 2))]) { const k = kunci(q[0], q[2]); atas.set(k, max(atas.get(k) ?? -9, q[1])); } }
  for (const [x, y, z] of T) hasil.push(atas.get(kunci(x, z)) - y > tebal ? 0 : 1); return hasil;
}
/** Tanda satu muka: jenis, giliran, menghadap ke atas, terbuka. */
export const tanda = (p, w, i, jenis, atas, buka) => { const hijau = [JENIS.hijau, JENIS.pohon, JENIS.flamboyan].includes(jenis) && !hijaukah(w, i); return [(hijau ? 0 : jenis) * 40, giliran(p, i) * 255, abs(atas) * 255, buka * 255]; };
/** Menandai satu Model yang berdiri tegak di titik nolnya. jenis: hijau untuk tanaman, lain untuk bangunan dan barang, jalan untuk tanah yang ada jalan setapaknya. */
export function tandai(m, jenis = JENIS.lain) { const { p, n, c: w } = m, a = new Uint8Array((p.length / 3) * 4), buka = terbuka(0, p.length, (j) => [p[j], p[j + 1], p[j + 2]]); for (let i = 0; i < p.length; i += 9) { const t = tanda(p, w, i, jenis === JENIS.jalan && hijaukah(w, i) ? JENIS.hijau : jenis, n[i + 1], buka[i / 9]); for (let j = 0; j < 3; j++) a.set(t, ((i / 9) * 3 + j) * 4); } return a; }
/** Seperti rakit() di adegan.js, tapi ikut musim. */
export function rakitMusim(fn, benih = 5, jenis) { const m = new Model(benih); fn(m); const o = m.jadi(BAHAN_MUSIM); o.geometry.setAttribute('musim', new THREE.BufferAttribute(tandai(m, jenis), 4, true)); return o; }
