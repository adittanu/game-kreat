// Isi dunia: jalan, pemandangan tiap stage, rintangan, koin, garis finis, dan langit.
import * as THREE from 'three';
import { KINDS, LANE } from './game.js';
import { calm, hash } from './util.js';

const AHEAD = 116;
const SLOT = 3.4;                       // jarak antarbenda di tepi jalan

// langit: warna atas, tengah, cakrawala. kabut: warna dan jarak mulai serta penuhnya.
// lampu: langit, pantulan tanah, matahari (warna, kuat, arah), lampu depan (warna, kuat, arah).
export const TEMA = {
  kebun: {
    langit: ['#3a9be0', '#a4dcf0', '#ecf4cf'], kabut: [48, 110], jauh: '#ffffff',
    lampu: [['#effaff', '#9c7a45', 2.1], ['#fff3d6', 2.4, [-5, 9, 6]], ['#ffeccb', 1.0, [4, 4, -8]]],
    latar: [['gunung', -34, -24, 1.55, 172], ['gunung', 56, -30, 1.3, 190]],
    tepi(put, k, sisi, h, z, z0) {
      const petak = Math.floor(k / 8), jenis = hash(petak * 2 + (sisi + 1) / 2, 40);
      put('pagar', sisi * 4.3, 0.06, z0);
      if (h(11) < 0.6) put('rumput', sisi * (4.9 + h(12) * 0.5), 0.06, z, h(5) * 6, 0.8 + h(3) * 0.5);
      if (k % 8 === 0) {
        // Pematang antarpetak: pohon, gubuk, atau kerbau.
        put(h(1) < 0.6 ? 'kelapa' : 'pisang', sisi * (6 + h(2) * 2), 0.1, z0, h(5) * 6.28, 0.85 + h(3) * 0.3);
        if (h(4) < 0.4) put('gubuk', sisi * 11, 0.1, z0, sisi * 0.5, 1.15);
        else if (h(4) < 0.75) put('kerbau', sisi * 9.6, 0.15, z0, sisi * 1.9 + h(5), 1);
      } else {
        const tanam = jenis < 0.42 ? 'timunan' : jenis < 0.72 ? 'kol' : 'jagung';
        for (let b = 0; b < (z0 < -60 ? 2 : 4); b++) put(tanam, sisi * (6.3 + b * 2.1), 0.2, z0);
      }
      if (h(6) < 0.34) put('pohon', sisi * (17 + h(7) * 6), 0, z, h(5) * 6.28, 1 + h(8) * 0.4);
    },
  },
  hutan: {
    langit: ['#1f8c86', '#8fcfa0', '#dcebaa'], kabut: [36, 106], jauh: '#d9efcf',
    lampu: [['#e6fbe6', '#6d6a38', 2.05], ['#fff0c0', 2.35, [-5, 9, 6]], ['#e6f2b4', 1.0, [4, 4, -8]]],
    latar: [['gunung', -30, -24, 1.55, 170], ['gunung', 52, -30, 1.25, 190]],
    tepi(put, k, sisi, h, z) {
      const a = h(2), big = 0.8 + h(3) * 0.45, x = sisi * (6.6 + h(4) * 3.2), rot = h(5) * 6.28;
      if (a < 0.4) put('pohon', sisi * (7.4 + h(4) * 3), 0, z, rot, big);
      else if (a < 0.6) put('kelapa', x, 0, z, rot, big);
      else if (a < 0.82) put('pisang', x, 0.1, z, rot, big * 1.1);
      if (h(6) < 0.8) put('pohon', sisi * (13 + h(7) * 6), 0, z + 1, rot * 2, big * 1.3);
      if (h(8) < 0.42) put('semak', sisi * (5.1 + h(9) * 1.2), 0.08, z + 1.2, rot, 0.7 + h(10) * 0.5);
      else if (h(8) < 0.62) put('jamur', sisi * (5 + h(9) * 1.4), 0.08, z + 1, rot, 0.75 + h(10) * 0.7);
      else put('pakis', sisi * (4.8 + h(9) * 1.6), 0.1, z + 0.8, rot, 0.8 + h(10) * 0.6);
      put('rumput', sisi * (3.9 + h(11) * 0.8), 0.02, z - 0.6, rot, 0.8 + h(12) * 0.7);
      if (h(13) < 0.5) put('rumput', sisi * (4.3 + h(14) * 2), 0.06, z + 0.5, rot, 1 + h(12) * 0.6);
    },
  },
  pantai: {
    langit: ['#5b57b0', '#f58a92', '#ffd09a'], kabut: [50, 112], jauh: '#ffb9a8', matahari: ['#fff2c4', 19, 40, 13],
    lampu: [['#ffeadf', '#a87f78', 2.15], ['#ffdcb0', 2.2, [-4, 8, 7]], ['#ff9a78', 1.5, [5, 3, -9]]],
    latar: [['gunung', -62, -26, 1.5, 175], ['gunung', 128, -20, 0.7, 185]],
    tanah(put, z, t) {
      put('laut', Math.sin(t * 0.7) * 0.3, -0.24 + Math.sin(t * 0.9) * 0.05, z);
      put('buih', -3.05 + Math.sin(t * 0.7) * 0.4, -0.17, z);
      put('buih', -0.6 + Math.sin(t * 0.7 + 1.4) * 0.6, -0.15, z + 5);
    },
    tepi(put, k, sisi, h, z, z0, t) {
      const rot = h(5) * 6.28, big = 0.85 + h(3) * 0.4;
      if (sisi < 0) {
        if (k % 15 === 4) put('gubuk', -8, 0.1, z, 0.5, 1.2);
        else if (h(2) < 0.5) put('kelapa', -(6.6 + h(4) * 3.4), 0, z, rot, big);
        else if (h(2) < 0.68) put('payung', -(5.6 + h(4)), -0.08, z, 0.4);
        if (h(8) < 0.5) put('semak', -(8.8 + h(7) * 3), 0.25, z + 1, rot, 0.8 + h(10) * 0.5);
        if (h(6) < 0.6) put('kelapa', -(12.5 + h(7) * 7), 0.5, z + 1, rot * 2, big * 1.15);
        if (h(11) < 0.5) put('pakis', -(5 + h(12) * 2), -0.06, z - 0.8, rot, 0.8);
      } else {
        if (h(2) < 0.09) put('kelapa', 4.6, -0.1, z, h(5) - 0.5, big);
        if (k % 5 === 2) put('perahu', 9 + h(4) * 26, -0.15 + Math.sin(t * 1.3 + k) * 0.1, z, rot, 1.35, 0, Math.sin(t * 1.1 + k) * 0.06);
      }
    },
  },
  kawah: {
    langit: ['#1b1230', '#6a2546', '#e2603a'], kabut: [38, 108], jauh: '#ffffff', asap: '#6d3d52', bara: true,
    lampu: [['#ffd9cc', '#7a3a34', 1.9], ['#ffe0c4', 2.1, [-4, 8, 7]], ['#ff6a2a', 2.2, [2, 1, -7]]],
    latar: [['berapi', -26, -20, 1.35, 178], ['berapi', 88, -26, 0.8, 190]],
    tanah(put, z, t) { put('lava', 0, -0.2, z + ((t * 1.1) % 12) - 6); },
    tepi(put, k, sisi, h, z) {
      const rot = h(5) * 6.28;
      if (h(2) < 0.5) put('tiang', sisi * (9.9 + h(4) * 3), 0, z, rot, 0.7 + h(3) * 0.6);
      else if (h(2) < 0.82) put('pohon_mati', sisi * (9.2 + h(4) * 3), 0.2, z, rot, 0.9 + h(3) * 0.5);
      if (h(6) < 0.6) put('tiang', sisi * (15.5 + h(7) * 6), 0.6, z + 1, rot * 2, 1.2 + h(3) * 0.8);
      if (h(8) < 0.4) { const s = 0.4 + h(10) * 0.4, x = sisi * (8.9 + h(9) * 2); put('bongkah', x, 0, z + 1.4, rot, s); put('bongkah_api', x, 0, z + 1.4, rot, s); }
    },
  },
};

// Lebar dan panjang bayangan tiap rintangan, serta warna serpihannya.
const BAYANG = { buaya: [1.12, 1.7], jemuran: [1.15, 0.3], gerbang: [1.15, 0.3], jaring: [1.15, 0.3], lengkung: [1.4, 0.7], orangan: [0.8, 0.6], tong: [1, 0.55], selancar: [1.05, 0.45], jerami: [1.15, 1.1] };
const SERPIH = {
  karung: ['#ead6ab', '#d8433a'], jemuran: ['#8b2f6b', '#f3c64e', '#ffffff', '#2f78cc'], jerami: ['#eec25a', '#f9e29a'], orangan: ['#c8372f', '#f0c95e', '#f2e6cf'], gerobak: ['#a8703d', '#f08a2c', '#8fd05a'],
  batang: ['#8a5a34', '#f0c98a', '#6fae3a'], buaya: ['#4f8f4a', '#e6dd9a'], gerbang: ['#d8b95a', '#7cc142'], batu: ['#8b8f94', '#b9b6a8'], tunggul: ['#946339', '#f0c98a', '#ef5a3c'],
  kepiting: ['#ff5a36', '#ffe0bd'], tong: ['#b5713c', '#4c5260'], jaring: ['#1f8f9c', '#ff7a35'], selancar: ['#ff4f7b', '#ffd23e', '#2fc0c9'], peti: ['#c98d52', '#8fd0dc'],
  retak: ['#ff5a1c', '#ffc23a', '#4d3d4b'], lengkung: ['#4d3d4b', '#8a6f7f', '#ff8a24'], bongkah: ['#4d3d4b', '#8a6f7f', '#ffc23a'], guling: ['#4d3d4b', '#ff8a24', '#ffc23a'],
};

function langit([atas, tengah, bawah]) {
  const c = document.createElement('canvas'); c.width = 2; c.height = 256;
  const g = c.getContext('2d'), l = g.createLinearGradient(0, 0, 0, 256);
  l.addColorStop(0, atas); l.addColorStop(0.32, tengah); l.addColorStop(0.52, bawah); l.addColorStop(1, bawah);
  g.fillStyle = l; g.fillRect(0, 0, 2, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createWorld(scene, M, bahan) {
  // ---------- Kumpulan benda yang digambar sekaligus ----------
  const sets = new Map(), o = new THREE.Object3D(), warna = new THREE.Color();
  const bentuk = { teduh: new THREE.CircleGeometry(1, 12).rotateX(-Math.PI / 2), serpih: new THREE.TetrahedronGeometry(0.12) };
  function kumpulan(nama, max) {
    const lama = sets.get(nama), geo = bentuk[nama] || M[nama].geometry;
    const m = nama === 'teduh' ? bahan.teduh : nama === 'serpih' ? bahan.serpih : /_api$|^lava$|^buih$/.test(nama) ? bahan.nyala : bahan.biasa;
    const i = new THREE.InstancedMesh(geo, m, max);
    i.frustumCulled = false; i.count = 0; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if (nama === 'serpih') i.setColorAt(0, warna);
    if (nama === 'teduh') i.renderOrder = -1;
    if (lama) { i.instanceMatrix.array.set(lama.instanceMatrix.array); i.count = lama.count; if (lama.instanceColor) i.instanceColor.array.set(lama.instanceColor.array); scene.remove(lama); lama.dispose(); }
    scene.add(i); sets.set(nama, i);
    return i;
  }
  function put(nama, x, y, z, ry = 0, s = 1, rx = 0, rz = 0, sz = s) {
    let i = sets.get(nama) || kumpulan(nama, 32);
    if (i.count >= i.instanceMatrix.count) i = kumpulan(nama, i.count * 2);
    o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.scale.set(s, s, sz); o.updateMatrix();
    i.setMatrixAt(i.count++, o.matrix);
    return i;
  }

  // ---------- Suasana ----------
  const lampu = [new THREE.HemisphereLight(), new THREE.DirectionalLight(), new THREE.DirectionalLight()];
  scene.add(...lampu); scene.fog = new THREE.Fog('#fff', 40, 110);
  const latar = {};
  let tema = null, awan = [], id = '';
  function siapkanLatar(T) {
    const g = new THREE.Group(), jauh = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: T.jauh });
    const gelap = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, color: T.asap || T.jauh });
    const add = (n, x, y, z, s, m) => { const o = new THREE.Mesh(M[n].geometry, m); o.position.set(x, y, z); o.scale.setScalar(s); o.rotation.y = x; g.add(o); return o; };
    // Latar dipasang di depan dan di belakang, karena layar judul melihat ke belakang.
    for (const d of [-1, 1]) for (const [n, x, y, s, z] of T.latar) add(n, x * -d, y, z * d, s, jauh);
    if (T.matahari) for (const d of [-1, 1]) {
      const [w, r, x, y] = T.matahari, o = new THREE.Mesh(new THREE.CircleGeometry(r, 40), new THREE.MeshBasicMaterial({ color: w, fog: false, side: THREE.DoubleSide }));
      o.position.set(d < 0 ? x : -12, y, 215 * d); g.add(o);
    }
    const awan = [[-48, 40, -170, 1.6], [26, 48, -185, 2], [70, 34, -180, 1.4], [-34, 36, 160, 1.7], [30, 46, 175, 2]].map(([x, y, z, s]) => add('awan', x, y, z, s, gelap));
    return { g, awan, langit: langit(T.langit) };
  }
  function pilih(baru) {
    if (baru === id) return;
    id = baru; tema = TEMA[id];
    for (const k in latar) latar[k].g.visible = false;
    if (!latar[id]) { latar[id] = siapkanLatar(tema); scene.add(latar[id].g); }
    latar[id].g.visible = true; awan = latar[id].awan; scene.background = latar[id].langit;
    scene.fog.color.set(tema.langit[2]); [scene.fog.near, scene.fog.far] = tema.kabut;
    const [h, a, b] = tema.lampu;
    lampu[0].color.set(h[0]); lampu[0].groundColor.set(h[1]); lampu[0].intensity = h[2];
    [a, b].forEach(([w, kuat, arah], i) => { lampu[i + 1].color.set(w); lampu[i + 1].intensity = kuat; lampu[i + 1].position.set(...arah); });
    terbang.length = 0; parts.length = 0;
  }

  // ---------- Serpihan dan rintangan yang terpental ----------
  const parts = [], terbang = [], hilang = new WeakMap();
  function burst(n, x, y, z, colors, pow = 4, umur = 0.45) {
    for (let i = 0; i < n && parts.length < 160; i++) {
      const a = Math.random() * 6.28, r = Math.random() * pow;
      parts.push({ x, y, z, vx: Math.cos(a) * r, vy: 2 + Math.random() * pow, vz: Math.sin(a) * r, t: umur + Math.random() * 0.3, c: colors[i % colors.length], r: a, g: 18 });
    }
  }
  function pesta() {
    for (let i = 0; i < 110; i++) parts.push({ x: (Math.random() - 0.5) * 8, y: 3 + Math.random() * 3, z: -1 + Math.random() * 4, vx: (Math.random() - 0.5) * 5, vy: 3 + Math.random() * 5, vz: -4 - Math.random() * 6, t: 1.6 + Math.random() * 1.4, c: ['#ffd23e', '#ff4f7b', '#2fc0c9', '#ffffff', '#8fd05a'][i % 5], r: i, g: 6 });
  }
  function pental(jenis, x, z, kuat = 1) {
    burst(12, x, 0.9, z, SERPIH[jenis], 5);
    if (KINDS[jenis].tetap) return;
    terbang.push({ jenis, x, y: 0, z, vx: (Math.random() < 0.5 ? -1 : 1) * (5 + Math.random() * 3) * kuat, vy: 9 + Math.random() * 3, vz: -6 - Math.random() * 4, r: 0, t: 0 });
  }

  function rintangan(jenis, x, y, z, w, l, t, rx = 0, rz = 0) {
    const g = KINDS[jenis].guling, goyang = hash(w.s, l);
    if (g) { const r = jenis === 'tong' ? 0.46 : 1; put(jenis, x, y + r, z, 0, 1, ((z / (1 + g)) * g) / r + rx, rz); if (jenis === 'guling') put('guling_api', x, y + r, z, 0, 1, (z / (1 + g)) * g + rx, rz); return; }
    if (jenis === 'kepiting') { x += Math.sin(t * 2.6 + goyang * 9) * 0.22; rz += Math.sin(t * 9 + goyang * 9) * 0.06; }
    const ry = ['batu', 'tunggul', 'jerami', 'bongkah'].includes(jenis) ? (goyang - 0.5) * 0.9 : jenis === 'orangan' ? Math.sin(t * 2 + goyang * 9) * 0.14 : jenis === 'gerobak' ? (goyang - 0.5) * 0.5 : 0;
    put(jenis, x, y, z, ry, 1, rx, rz);
    if (M[jenis + '_api']) put(jenis + '_api', x, y, z, ry, 1, rx, rz);
    if (jenis === 'buaya') put('buaya_rahang', x, y + 0.34, z + 0.45, 0, 1, -0.22 - Math.max(0, Math.sin(t * 7 + w.s)) * 0.5 + rx, rz);
  }

  return {
    pilih, burst, pesta, pental,
    get terbang() { return terbang.length; },
    // Benda di satu bingkai. aktor: letak pemain dan Pak Tani.
    gambar(run, { base, t, dt, belakang, depan, speed, aktor, geser }) {
      const D = base + run.d;
      for (const s of sets.values()) s.count = 0;
      for (let k = Math.floor((D - belakang) / 12); k * 12 < D + depan; k++) { put('jalan_' + id, 0, 0, D - k * 12); tema.tanah?.(put, D - k * 12, t); }
      for (let k = Math.floor((D - belakang) / SLOT); k * SLOT < D + depan; k++) for (const sisi of [-1, 1]) {
        const h = (n) => hash(k * 2 + (sisi + 1) / 2, n), z0 = D - k * SLOT;
        tema.tepi(put, k, sisi, h, z0 - h(1) * 0.7 * SLOT, z0, t);
      }

      const { tani } = aktor;
      for (const w of run.rows) for (let l = -1; l <= 1; l++) {
        const n = w.o[l + 1], k = KINDS[n], z = (run.d - w.s) * (1 + (k?.guling || 0)), x = l * LANE;
        const tanda = hilang.get(w) || 0, bit = 1 << (l + 1);
        if (!n || z < -AHEAD || tanda & bit) continue;
        // Pak Tani menerobos rintangan yang menghalangi jalannya. Saat ia menangkap, sekitarnya dikosongkan supaya adegannya terlihat.
        const terobos = run.kalah ? z > -11 && z < 6.5 : aktor.taniAda && !run.menang && z > 1 && Math.abs(z - tani.z) < 0.9 && Math.abs(x - tani.x) < 1.35;
        if (terobos && !k.tetap) { hilang.set(w, tanda | bit); pental(n, x, z, 0.8); continue; }
        rintangan(n, x, 0, z, w, l, t);
        if (!k.tetap) { const [a, b] = BAYANG[n] || [1.12, 0.75]; put('teduh', x + 0.12, 0.03, z, 0, a, 0, 0, b); }
      }
      for (let i = terbang.length - 1; i >= 0; i--) {
        const f = terbang[i]; f.t += dt; f.vy -= 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += (f.vz + speed) * dt; f.r += dt * 7;
        if (f.t > 1.3 || f.y < -4) { terbang.splice(i, 1); continue; }
        rintangan(f.jenis, f.x, Math.max(-3, f.y), f.z, { s: 1 }, 0, t, -f.r, f.r * 0.6 * Math.sign(f.vx));
      }
      for (const c of run.coins) {
        const z = run.d - c.s;
        if (c.got || z < -AHEAD || (run.kalah && z > -11 && z < 7)) continue;
        // Koin yang terlewat mengecil, supaya tidak menutupi pandangan saat melewati kamera.
        const s = z > 1.2 ? 1 - (z - 1.2) / 2.6 : 1;
        if (s <= 0) continue;
        put('koin', c.l * LANE, c.y + Math.sin(t * 5 + c.s) * 0.06, z, t * 3.2 + c.s * 0.35, s);
        if (z > -45) put('teduh', c.l * LANE, 0.025, z, 0, 0.3 * s, 0, 0, 0.2 * s);
      }

      // Garis finis dan umbul-umbul di lurusan terakhir.
      const zf = run.d - run.stage.panjang;
      if (!run.pajangan) {
        if (zf > -AHEAD - 8 && zf < belakang + 4) put('gapura', 0, 0, zf);
        for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = zf + 5 + i * 6; if (z > -AHEAD && z < belakang) put('umbul', s * 4.1, 0, z, Math.sin(t * 2.5 + i) * 0.25 + (s < 0 ? Math.PI : 0)); }
      }

      put('teduh', aktor.x, 0.04, 0, 0, Math.max(0.18, 0.42 - aktor.y * 0.09), 0, 0, Math.max(0.26, 0.64 - aktor.y * 0.13));
      if (aktor.taniAda) put('teduh', tani.x, 0.035, tani.z, 0, 0.5, 0, 0, 0.5);

      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.t -= dt;
        if (p.t <= 0) { parts.splice(i, 1); continue; }
        p.vy -= p.g * dt; p.x += p.vx * dt; p.y = Math.max(0.05, p.y + p.vy * dt); p.z += (p.vz + speed * 0.5) * dt; p.r += dt * 9;
        const s = put('serpih', p.x, p.y, p.z, p.r, Math.min(1, p.t * 4), p.r); s.setColorAt(s.count - 1, warna.set(p.c));
      }
      // Bara yang melayang naik di kawah.
      if (tema.bara) for (let i = 0; i < 34; i++) {
        const z = 8 - ((hash(i, 1) * 60 + 60 - (D % 60)) % 60), y = ((hash(i, 2) + t * (0.05 + hash(i, 3) * 0.06)) % 1) * 9;
        const s = put('serpih', (hash(i, 4) - 0.5) * 22 + (calm ? 0 : Math.sin(t + i) * 0.6), y, -Math.abs(z), t * 3 + i, 0.55, t * 2 + i); s.setColorAt(s.count - 1, warna.set(i % 3 ? '#ff8a24' : '#ffd23e'));
      }
      const c = sets.get('serpih'); if (c?.instanceColor) c.instanceColor.needsUpdate = true;
      for (const s of sets.values()) { s.visible = s.count > 0; s.instanceMatrix.needsUpdate = true; }

      latar[id].g.position.x = geser;
      if (!calm) awan.forEach((c, i) => { c.position.x += dt * (0.25 + i * 0.05); if (c.position.x > 95) c.position.x = -95; });
    },
  };
}
