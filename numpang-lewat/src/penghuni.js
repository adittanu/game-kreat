// Penghuni kampung: orang-orang tanpa muka yang berdiri di gelap dan menoleh mengikuti pemain. Mereka dulu juga hanya numpang lewat.
// Ini hanya gambar. Mereka tidak menyentuh siapa pun, tidak dikenal aturan.js, dan jangkrik tetap berbunyi di dekat mereka.
import * as THREE from 'three'; import { Model, acak, gelapkan, nada } from './bentuk.js'; import { ruang } from './aturan.js'; import { TEPI } from './peta.js'; import { terlihat } from './ruang.js';
const { sin, cos, PI, min, max, hypot, atan2, exp } = Math, KULIT = '#8f978c', susul = (a, b, v, dt) => a + (b - a) * (1 - exp(-v * dt)), BANYAK = 11, RAMAI = [1, 2, 3, 5, 8]; // makin banyak petromak menyala, makin banyak yang keluar
const RUPA = [{ baju: '#4a4f52', sarung: '#3a3030' }, { baju: '#574a45', sarung: '#2f3a3c' }, { baju: '#3f4a44', sarung: '#453a2c' }, { baju: '#5b5650', sarung: '#33303c' }];

function warga(i) {
  const R = RUPA[i % 4], bahan = gelapkan(new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, transparent: true, opacity: 0, emissive: '#2c3d48', emissiveIntensity: 0.55 })), akar = new THREE.Group(), buat = (fn) => { const m = new Model(i * 7 + 3, 0.08); fn(m); const o = m.jadi(bahan); o.receiveShadow = false; return o; }, sendi = (x, y, z, o) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(o); akar.add(g); return g; };
  akar.add(buat((m) => {
    m.tabung(0.165, 0.235, 0.86, 8, R.sarung, [0, 0.45, 0, 0, 0, 0, [1, 1, 0.82]]); for (const y of [0.2, 0.42]) m.tabung(0.232 - y * 0.08, 0.238 - y * 0.08, 0.035, 8, nada(R.sarung, 1.5), [0, y, 0, 0, 0, 0, [1, 1, 0.83]]); m.tabung(0.205, 0.165, 0.5, 8, R.baju, [0, 1.1, 0.01, 0.1, 0, 0, [1, 1, 0.64]]); m.tabung(0.07, 0.2, 0.09, 8, nada(R.baju, 0.85), [0, 1.38, 0.035, 0.1, 0, 0, [1, 1, 0.64]]); m.tabung(0.042, 0.05, 0.2, 6, KULIT, [0, 1.47, 0.05, 0.16, 0, 0]);
    for (const s of [-1, 1]) m.kotak(0.09, 0.05, 0.2, nada(KULIT, 0.8), [s * 0.09, 0.03, 0.09]);
  }));
  // Mukanya rata: tanpa mata, hidung, dan mulut.
  const kepala = sendi(0, 1.55, 0.06, buat((m) => {
    m.batu(0.138, KULIT, [0, 0.12, 0, 0, 0.3, 0, [0.84, 1.24, 0.92]], { beda: 0.04 }); if (i % 4 === 2) { m.tabung(0.012, 0.36, 0.17, 10, '#8a7a55', [0, 0.27, 0], { beda: 0.16 }); return; }
    m.batu(0.148, '#1b1a1d', [0, 0.165, -0.042, 0, 0, 0, [0.9, 1.02, 0.88]], { beda: 0.3 }); if (i % 4 === 1) m.batu(0.08, '#1b1a1d', [0, 0.15, -0.18], { rinci: 0, beda: 0.3 }); if (i % 4 === 3) { for (const s of [-1, 1]) m.kotak(0.06, 0.5, 0.07, '#1b1a1d', [s * 0.115, -0.06, 0.02, 0, 0, s * 0.05], { atas: 0.85, beda: 0.3 }); }
  }));
  // Tangannya sedikit terlalu panjang.
  const lengan = [-1, 1].map((s) => sendi(s * 0.215, 1.3, 0.02, buat((m) => { m.ruas([0, 0, 0], [0, -0.4, 0], 0.062, 0.055, R.baju, 6); m.ruas([0, -0.38, 0], [0, -0.78, 0.02], 0.033, 0.024, KULIT, 5); for (let j = 0; j < 4; j++) m.ruas([(j - 1.5) * 0.014, -0.77, 0.02], [(j - 1.5) * 0.026, -0.95, 0.045], 0.01, 0.005, KULIT, 4); })));
  akar.visible = false; return { akar, kepala, lengan, bahan, v: 0, mode: 'tiada', tunggu: 2 + i * 1.7, terang: 0, angkat: 0, miring: (i % 2 ? 1 : -1) * (0.12 + (i % 3) * 0.09), cepat: 3 };
}

export function buatPenghuni(S) {
  const W = Array.from({ length: BANYAK }, (_, i) => warga(i)); for (const w of W) S.add(w.akar); let r = acak(7), dekatPompa = 0;
  const taruh = (w, x, z) => { w.akar.position.set(x, 0, z); w.mode = 'ada'; w.terang = w.umur = 0; w.cepat = 3; w.tetap = 0; };
  const bubar = (w, lama = 6 + r() * 8, cepat = 3.4) => { if (w.mode === 'ada') { w.mode = 'hilang'; w.cepat = cepat; } w.tunggu = lama; };
  const lega = (s, x, z) => { const R = ruang(s), P = R.peta; return Math.abs(x) < TEPI - 0.6 && Math.abs(z) < TEPI - 0.6 && R.dasarOrang.bebas(x, z) && ![...P.petromak, ...P.sembunyi, ...P.kentongan].some((q) => hypot(q.x - x, q.z - z) < 1.5) && !W.some((w) => w.mode === 'ada' && hypot(w.akar.position.x - x, w.akar.position.z - z) < 1.3); };
  // Tempat yang belum kelihatan di layar, jadi pemain tidak pernah melihat mereka datang.
  const cariTempat = (s, p, diLayar) => { for (let n = 0; n < 22; n++) { const a = r() < 0.8 ? p.hadap + (r() - 0.5) * 2.6 : r() * PI * 2, d = 5 + r() * 6.5, x = p.x + sin(a) * d, z = p.z + cos(a) * d; if (lega(s, x, z) && !diLayar(x, z)) return [x, z]; } return null; };
  const rupa = (w, dt, ke, tunjuk, t) => {
    w.v = w.mode === 'ada' ? susul(w.v, 1, w.cepat, dt) : max(0, w.v - dt * w.cepat); if (w.mode === 'hilang' && w.v <= 0) w.mode = 'tiada'; w.akar.visible = w.v > 0.02; if (!w.akar.visible) return; w.bahan.opacity = w.v; w.bahan.depthWrite = w.v > 0.7;
    // Badannya hampir tidak bergerak. Kepalanya yang mengikuti.
    const a = atan2(ke.x - w.akar.position.x, ke.z - w.akar.position.z); let d = ((a - w.akar.rotation.y + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; if (Math.abs(d) > 1.15) w.akar.rotation.y += d * (1 - exp(-dt * 1.4)); w.kepala.rotation.y = susul(w.kepala.rotation.y, max(-1.3, min(1.3, d)), 2.2, dt); w.kepala.rotation.z = w.miring + sin(t * 0.5 + w.miring * 30) * 0.03; w.angkat = susul(w.angkat, tunjuk, 3, dt); w.lengan[1].rotation.set(-1.5 * w.angkat, d * w.angkat, 0); w.lengan[0].rotation.x = -1.5 * max(0, w.angkat - 1);
  };
  return {
    mulai(s) { r = acak(s.benih * 13 + 5); dekatPompa = 0; W.forEach((w, i) => { w.mode = 'tiada'; w.v = 0; w.akar.visible = false; w.tunggu = 16 + i * 3; w.angkat = 0; }); },
    kejadian(k) { if (k.j === 'cek') dekatPompa++; },
    /** halus: tanpa kejutan, untuk yang mematikan muka hantu di pengaturan. */
    gambar(dt, s, p, { t, kejar, jauhHantu, senter, diLayar, halus, tuju = null }) { // tuju: siapa yang mereka tatap, kalau bukan yang di tengah layar
      const ke = tuju || p, l = p.lagi, j = l?.j, nyala = s.lampu.filter((q) => q.nyala).length;
      if (j === 'gaib') { // di alam gaib mereka mengepung, dan mundur waktu pemain meronta
        const R = 4.4 - min(1, l.t / 40) * 2.9 + l.p * 2; W.forEach((w, i) => { if (i > 8) { bubar(w); rupa(w, dt, p, 0, t); return; } const a = (i / 9) * PI * 2 + t * 0.1; w.mode = 'ada'; w.cepat = 2; w.akar.position.set(p.x + sin(a) * R, 0, p.z + cos(a) * R); w.akar.rotation.y = a + PI; w.bahan.emissiveIntensity = 2.6; rupa(w, dt, p, 2, t); }); W.gaib = true; return;
      }
      if (W.gaib) { for (const w of W) { bubar(w, 5 + r() * 12, 6); w.bahan.emissiveIntensity = 0.55; } W.gaib = false; } const banyak = min(9, RAMAI[min(4, nyala)] + (p.luka ? 1 : 0)), R = ruang(s), jeda = () => 17 - nyala * 3 + r() * 9;
      W.forEach((w, i) => {
        const x = w.akar.position.x, z = w.akar.position.z, d = hypot(x - p.x, z - p.z);
        if (i === 9) { // satu berdiri di belakang orang yang sibuk memompa, dan maju tiap kali cincinnya muncul
          if (j === 'pompa' && !kejar && jauhHantu > 8 && !halus && l.t > 2.5) { const n = max(1.55, 3.7 - dekatPompa * 0.7), a = p.hadap + PI + 0.35 * (s.benih % 2 ? 1 : -1), q = { x: p.x + sin(a) * n, z: p.z + cos(a) * n }; if (w.mode !== 'ada' && dekatPompa > 0 && terlihat(p, q, R.tinggi) && R.dasarOrang.bebas(q.x, q.z)) { taruh(w, q.x, q.z); w.akar.rotation.y = a + PI; } else if (w.mode === 'ada' && l.cek && R.dasarOrang.bebas(q.x, q.z)) w.akar.position.set(q.x, 0, q.z); } else { bubar(w, 0, 7); dekatPompa = 0; }
          rupa(w, dt, p, 0, t); return;
        }
        if (i === 10) { // satu muncul pelan-pelan di depan celah waktu pemain sembunyi, lalu hilang kalau hantunya datang
          if (j === 'sembunyi' && l.t > 3.5 && jauhHantu > 7.5 && !halus) { if (w.mode === 'tiada') { const q = R.peta.sembunyi[l.i]; for (const n of [3.5, 2.8, 4.4]) { const c = { x: q.x + sin(q.hadap) * n, z: q.z + cos(q.hadap) * n }; if (R.dasarOrang.bebas(c.x, c.z)) { taruh(w, c.x, c.z); w.cepat = 0.5; w.akar.rotation.y = q.hadap + PI; break; } } } } else bubar(w, 0, jauhHantu < 7.5 ? 1.2 : 6); rupa(w, dt, p, 0, t); return;
        }
        if (w.mode === 'ada') { w.tetap = max(0, w.tetap - dt); if (d < 9) w.umur += dt; if (w.umur > 8) bubar(w, jeda(), 0.8); const c = ((x - p.x) * sin(p.hadap) + (z - p.z) * cos(p.hadap)) / (d || 1); if (senter && d < 7 && c > 0.87 && terlihat(p, { x, z }, R.tinggi)) w.terang += dt; if (!w.tetap && (w.terang > 0.28 || d < 2.4)) bubar(w, jeda()); else if (d > 15 || i >= banyak) bubar(w, jeda() * 0.4); }
        else if (w.mode === 'tiada' && i < banyak && j !== 'sembunyi' && (w.tunggu -= dt) <= 0) { const q = cariTempat(s, p, diLayar); if (q) { taruh(w, ...q); w.akar.rotation.y = atan2(p.x - q[0], p.z - q[1]); w.v = 1; } else w.tunggu = 1; }
        rupa(w, dt, ke, kejar ? 1 : 0, t); // waktu pemain dikejar, mereka menunjuk ke arahnya
      });
    },
    /** Waktu senternya menyala lagi, tiga orang sudah berdiri di depan. Mengembalikan false kalau tempatnya sempit. */
    hadang(s, p) { const R = ruang(s), isi = []; for (const [b, n] of [[0, 3.7], [-0.32, 4.5], [0.33, 4.3], [0.1, 5.6]]) { const a = p.hadap + b, q = { x: p.x + sin(a) * n, z: p.z + cos(a) * n }; if (R.dasarOrang.bebas(q.x, q.z) && terlihat(p, q, R.tinggi)) isi.push([q, a]); } if (isi.length < 2) return false; isi.forEach(([q, a], i) => { const w = W[i]; taruh(w, q.x, q.z); w.tetap = 0.75; w.v = 1; w.akar.rotation.y = a + PI; w.kepala.rotation.y = 0; }); return true; },
    /** Untuk layar hasil: letak tiap orang ditentukan dari luar. */
    pajang(dt, t, letak, ke, v = 1) { W.forEach((w, i) => { const q = letak[i]; if (!q) { w.mode = 'tiada'; w.v = 0; w.akar.visible = false; return; } if (w.mode !== 'ada') w.akar.rotation.y = q[2] || 0; w.mode = 'ada'; w.cepat = 3; w.akar.position.set(q[0], 0, q[1]); rupa(w, dt, ke, 0, t); w.v = min(w.v, v); w.bahan.opacity = w.v; w.akar.visible = w.v > 0.02; }); },
    /** Berapa yang sedang kelihatan di layar. */
    terlihat: (diLayar) => W.filter((w) => w.v > 0.3 && diLayar(w.akar.position.x, w.akar.position.z)).length,
    get banyak() { return W.filter((w) => w.v > 0.3).length; },
  };
}
