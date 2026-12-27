// Tempat bermain. Bagian jauh dilukis di canvas (murah untuk HP), bagian dekat berupa model.
import * as THREE from 'three';
import { acak, bahan, bola, campur, cat, gabung, haluskan, putar, tabung, taruh, ujung } from './bentuk.js';
import { kanvas } from './muka.js';
import { HURUF, WARNA, gambarPunggung, kunciKartu, rupaKartu } from './kartu.js';
import { tekstur } from './hantu.js';

export const V = (x, y, z) => new THREE.Vector3(x, y, z), el = (c, x, y, rx, ry = rx, a = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, a, 0, 7); };
export const MEJA = { y: 0.62, r: 1.0 };
export const mesh = (daftar, opsi, tepi) => { const m = new THREE.Mesh(gabung(daftar), bahan(opsi, tepi)); m.castShadow = m.receiveShadow = true; return m; };
export const papanGambar = (map, l, t, letak, color = '#fff') => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map, color, transparent: true, depthWrite: false, fog: false })); m.position.set(...letak); return m; };
export const layar = (k, l, t, opsi = {}) => new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map: tekstur(k), transparent: true, depthWrite: false, fog: false, ...opsi }));

function lukisLangit(c, L, T, r) {
  let g = c.createLinearGradient(0, 0, 0, T); for (const [t, w] of [[0, '#0d0a2c'], [0.3, '#1d1650'], [0.55, '#43308a'], [0.72, '#7a55b4'], [0.82, '#a274bd'], [1, '#4a3a86']]) g.addColorStop(t, w); c.fillStyle = g; c.fillRect(0, 0, L, T);
  for (let i = 0; i < 300; i++) { const y = r() * T * 0.55; el(c, r() * L, y, 0.8 + r() * 1.9); c.fillStyle = `rgba(255,240,215,${(0.25 + r() * 0.75) * (1 - y / (T * 0.62))})`; c.fill(); }
  // Bulan purnama.
  const [bx, by, br] = [L / 2 + 225, T * 0.37, 118]; g = c.createRadialGradient(bx, by, br * 0.7, bx, by, br * 3.6); g.addColorStop(0, 'rgba(255,226,170,.75)'); g.addColorStop(0.3, 'rgba(230,170,220,.32)'); g.addColorStop(1, 'rgba(160,120,230,0)'); c.fillStyle = g; c.fillRect(0, 0, L, T);
  g = c.createRadialGradient(bx - 36, by - 40, 10, bx, by, br); g.addColorStop(0, '#fffef2'); g.addColorStop(0.75, '#ffefbf'); g.addColorStop(1, '#ffd98c'); el(c, bx, by, br); c.fillStyle = g; c.fill();
  c.fillStyle = 'rgba(226,176,104,.3)'; for (const [a, b, k] of [[-0.45, -0.2, 0.2], [0.35, 0.35, 0.24], [0.3, -0.5, 0.12], [-0.25, 0.55, 0.14], [0.68, -0.08, 0.1]]) { el(c, bx + a * br, by + b * br, k * br); c.fill(); }
  c.fillStyle = 'rgba(66,44,128,.62)'; for (const [x, y, l, t] of [[123, 0.415, 190, 13], [287, 0.435, 230, 10], [410, 0.35, 120, 9], [-307, 0.3, 200, 10], [-143, 0.33, 130, 7], [-820, 0.4, 210, 11], [800, 0.31, 180, 9]]) { el(c, L / 2 + x, y * T, l, t); c.fill(); }
  // Bukit dan rumah kampung di kejauhan.
  const bukit = (dasar, tinggi, f, w) => { c.beginPath(); c.moveTo(0, T); for (let x = 0; x <= L; x += 8) c.lineTo(x, dasar - tinggi * (0.5 + 0.5 * Math.sin(x * 0.0062 + f) * Math.cos(x * 0.0023 + f * 2))); c.lineTo(L, T); c.closePath(); c.fillStyle = w; c.fill(); };
  bukit(T * 0.74, 130, 0.4, '#5d4397'); bukit(T * 0.78, 90, 2.2, '#432f7c');
  const rumah = (x, y, s) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = '#251a55'; c.beginPath(); c.moveTo(-120, 0); c.lineTo(-52, -44); c.lineTo(-32, -92); c.lineTo(32, -92); c.lineTo(52, -44); c.lineTo(120, 0); c.closePath(); c.fill(); c.fillRect(-88, -2, 176, 80); c.shadowColor = '#ffb040'; c.shadowBlur = 26; c.fillStyle = '#ffcb6b'; c.fillRect(-58, 18, 26, 30); c.fillRect(34, 18, 26, 30); c.restore(); };
  for (const [x, y, s] of [[-338, 0.735, 0.95], [369, 0.75, 0.75], [-51, 0.745, 0.6], [-760, 0.75, 0.8], [830, 0.735, 0.9]]) rumah(L / 2 + x, T * y, s); bukit(T * 0.83, 34, 4.4, '#2c2060');
}
// Daun pisang: tulang melengkung, tepinya sobek-sobek.
export function daunPisang(c, x, y, arah, panjang, lebar, layu, warna, r) {
  const n = 34, K = [], dx = Math.cos(arah), dy = Math.sin(arah); for (let i = 0; i <= n; i++) { const t = i / n; K.push([x + dx * panjang * t, y + dy * panjang * t + layu * t * t * panjang]); }
  const sisi = (s) => K.map(([a, b], i) => { const t = i / n, q = K[Math.min(n, i + 1)], p = K[Math.max(0, i - 1)], h = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, w = lebar * Math.pow(Math.sin(Math.PI * Math.pow(t, 0.72)), 0.75) * (i % 5 === 3 && t > 0.15 && t < 0.92 ? 0.36 + r() * 0.3 : 1); return [a - ((q[1] - p[1]) / h) * w * s + (w * 0.25 * (q[0] - p[0])) / h, b + ((q[0] - p[0]) / h) * w * s + (w * 0.25 * (q[1] - p[1])) / h]; });
  const a = sisi(1), b = sisi(-1); c.lineJoin = 'round';
  for (const [tepi, w] of [[a, warna[0]], [b, warna[1]]]) { c.beginPath(); c.moveTo(...K[0]); for (const q of tepi) c.lineTo(...q); c.lineTo(...K[n]); for (let i = n; i >= 0; i--) c.lineTo(...K[i]); c.closePath(); c.fillStyle = w; c.fill(); }
  c.beginPath(); c.moveTo(...K[0]); for (const q of K) c.lineTo(...q); c.strokeStyle = warna[2]; c.lineWidth = 7; c.lineCap = 'round'; c.stroke();
}
export const pohonPisang = (balik, benih, { batang = ['#152c4c', '#35627a', '#5c8f9c'], tua = ['#143350', '#1c4a63', '#4f8c98'], muda = ['#1d5266', '#2c7480', '#86c4b8'] } = {}) => kanvas(1024, 1024, (c) => {
  const r = acak(benih); if (balik) { c.translate(1024, 0); c.scale(-1, 1); }
  const g = c.createLinearGradient(300, 0, 470, 0); g.addColorStop(0, batang[0]); g.addColorStop(0.7, batang[1]); g.addColorStop(1, batang[2]); c.fillStyle = g; c.beginPath(); c.moveTo(318, 1024); c.bezierCurveTo(345, 800, 372, 640, 384, 430); c.lineTo(448, 430); c.bezierCurveTo(446, 640, 470, 820, 486, 1024); c.fill();
  for (const [a, p, l, y, w] of [[-2.75, 400, 74, 0.62, tua], [-0.35, 470, 80, 0.5, tua], [-2.2, 440, 82, 0.4, tua], [-0.95, 480, 84, 0.42, muda], [-1.75, 420, 72, 0.12, muda], [-2.95, 330, 66, 1.0, muda], [-0.12, 390, 72, 0.95, muda]]) daunPisang(c, 416, 446, a, p, l, y, w, r);
});
const BATIK = { isi: ['#1b8f8b', '#0f6970', '#0a454f'], corak: '8,60,70', garis: '244,205,120', tepi: ['#f0c766', '#c5453f'], tumpal: ['#e9b84f', '#c5453f'] };
function lukisBatik(c, n, W) {
  const m = n / 2; let g = c.createRadialGradient(m, m, 20, m, m, m); g.addColorStop(0, W.isi[0]); g.addColorStop(0.6, W.isi[1]); g.addColorStop(1, W.isi[2]); c.fillStyle = g; c.fillRect(0, 0, n, n);
  c.save(); el(c, m, m, m * 0.74); c.clip(); const j = 74; for (let y = -j; y < n + j; y += j) for (let x = -j; x < n + j; x += j) for (const a of [0.785, 2.356]) { el(c, x, y, j * 0.6, j * 0.21, a); c.fillStyle = `rgba(${W.corak},.55)`; c.fill(); c.strokeStyle = `rgba(${W.garis},.34)`; c.lineWidth = 2.5; c.stroke(); el(c, x + j / 2, y + j / 2, 5); c.fillStyle = `rgba(${W.garis},.5)`; c.fill(); } c.restore();
  for (const [q, t, w] of [[0.745, 7, W.tepi[0]], [0.775, 3, W.tepi[0]], [0.955, 5, W.tepi[0]], [0.985, 14, W.tepi[1]]]) { el(c, m, m, m * q); c.strokeStyle = w; c.lineWidth = t; c.stroke(); }
  // Tumpal: deretan segitiga di pinggir.
  for (let i = 0; i < 44; i++) { c.save(); c.translate(m, m); c.rotate((i / 44) * Math.PI * 2); c.beginPath(); c.moveTo(-m * 0.052, -m * 0.945); c.lineTo(m * 0.052, -m * 0.945); c.lineTo(0, -m * 0.8); c.closePath(); c.fillStyle = W.tumpal[i % 2 ? 0 : 1]; c.fill(); el(c, 0, -m * 0.905, 6); c.fillStyle = W.isi[2]; c.fill(); c.restore(); }
}
export const kabutT = (w = '190,178,255', w2 = '160,146,240') => kanvas(256, 128, (c) => { const g = c.createRadialGradient(128, 64, 2, 128, 64, 64); g.addColorStop(0, `rgba(${w},.75)`); g.addColorStop(0.5, `rgba(${w2},.28)`); g.addColorStop(1, `rgba(${w2},0)`); c.translate(128, 64); c.scale(2, 1); c.translate(-128, -64); c.fillStyle = g; c.fillRect(0, 0, 256, 128); });
export const cahayaT = (w) => kanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, `rgba(${w},1)`); g.addColorStop(0.25, `rgba(${w},.45)`); g.addColorStop(1, `rgba(${w},0)`); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });

export const halaman = (warna) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, 12).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tekstur(kanvas(256, 128, (c) => { const q = c.createLinearGradient(0, 0, 0, 128); q.addColorStop(0, '#fff'); q.addColorStop(0.55, '#8d8d8d'); q.addColorStop(1, '#4a4a4a'); c.fillStyle = q; c.fillRect(0, 0, 256, 128); })), color: warna, fog: false, toneMapped: false })); m.position.set(0, -0.06, -1.6); return m; };
// kain: warna rok meja, garis bawahnya, dan pitanya.
export function buatMeja(batik = BATIK, kainBawah = ['#c5453f', '#0c5560', '#f0c766']) {
  const g = new THREE.Group(), kain = new THREE.Mesh(new THREE.CircleGeometry(MEJA.r, 80).rotateX(-Math.PI / 2), bahan({ vertexColors: false, map: tekstur(kanvas(1024, 1024, (c) => lukisBatik(c, 1024, batik))), roughness: 0.82 }, 0.35)); kain.position.y = MEJA.y; kain.receiveShadow = true;
  const bawah = mesh([cat(putar([[1.0, 0], [1.022, -0.02], [1.035, -0.08], [1.05, -0.24], [1.09, -0.42]], { ruas: 120, langkah: 26, geser: (a, y, q) => q * (1 + 0.032 * haluskan(-0.02, -0.4, y) * Math.sin(a * 17)) }), kainBawah[0], (c, x, y) => { campur(c, kainBawah[1], haluskan(-0.035, -0.045, y)); campur(c, kainBawah[2], haluskan(-0.33, -0.335, y) * haluskan(-0.375, -0.37, y)); })], { roughness: 0.85, side: THREE.DoubleSide }, 0.7); bawah.position.y = MEJA.y;
  g.add(kain, bawah); return g;
}
// Tumpukan ambil, tumpukan buang, dan cincin yang menunjukkan warna aktif serta arah giliran.
export const LETAK = { ambil: [-0.36, 0.16], buang: [0.24, -0.1], lebar: 0.4 };
const geoRebah = new THREE.PlaneGeometry(1, 1.4).rotateX(-Math.PI / 2), teksturKartu = new Map(); let bahanBalik;
export const muka3D = (k) => { const n = kunciKartu(k); let b = teksturKartu.get(n); if (!b) teksturKartu.set(n, (b = new THREE.MeshBasicMaterial({ map: tekstur(rupaKartu(k)), alphaTest: 0.5, toneMapped: false, color: '#f3ecf5' }))); return b; };
export const balik3D = () => (bahanBalik ||= new THREE.MeshLambertMaterial({ map: tekstur(gambarPunggung(1.2)), alphaTest: 0.5 }));
// Selembar kartu dua muka, rebah menghadap ke atas.
export function kartu3D() { const g = new THREE.Group(), depan = new THREE.Mesh(geoRebah, balik3D()), belakang = new THREE.Mesh(geoRebah, balik3D()); belakang.rotation.z = Math.PI; belakang.position.y = -0.002; depan.castShadow = true; g.add(depan, belakang); g.userData.muka = (k) => { depan.material = k ? muka3D(k) : balik3D(); }; return g; }
export function buatTumpukan() {
  const g = new THREE.Group(), r = acak(5), [ax, aa] = LETAK.ambil, [bx, ba] = LETAK.buang, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0);
  const ambil = new THREE.InstancedMesh(geoRebah, balik3D(), 16), a92 = LETAK.lebar * 0.92; for (let i = 0; i < 16; i++) ambil.setMatrixAt(i, M.compose(V(ax + (r() - 0.5) * 0.012, MEJA.y + 0.012 + i * 0.008, 0.02 + (r() - 0.5) * 0.012), Q.setFromAxisAngle(Y, aa + (r() - 0.5) * 0.05), V(a92, a92, a92))); ambil.castShadow = ambil.receiveShadow = true; ambil.frustumCulled = false; g.add(ambil);
  // Lima lembar buangan terakhir tetap kelihatan; yang paling lama dipakai ulang untuk kartu baru.
  const buang = Array.from({ length: 5 }, () => { const m = new THREE.Mesh(geoRebah, balik3D()); m.visible = false; m.scale.setScalar(LETAK.lebar); m.receiveShadow = true; m.userData = { x: bx, z: 0.02, r: ba }; g.add(m); return m; });
  const putih = kanvas(512, 512, (c) => { c.translate(256, 256); c.shadowColor = c.fillStyle = c.strokeStyle = '#fff'; const q = c.createRadialGradient(0, 0, 90, 0, 0, 250); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.globalAlpha = 0.34; c.fillStyle = q; c.fillRect(-256, -256, 512, 512); c.globalAlpha = 1; c.fillStyle = '#fff'; c.shadowBlur = 24; c.lineWidth = 22; c.lineCap = 'round'; for (const a of [0.35, 0.35 + Math.PI]) { c.beginPath(); c.arc(0, 0, 205, a, a + 2.3); c.stroke(); c.save(); c.rotate(a + 2.42); c.translate(205, 0); c.beginPath(); c.moveTo(-28, -8); c.lineTo(0, 28); c.lineTo(28, -8); c.closePath(); c.fill(); c.restore(); } });
  const cincin = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 1.1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: tekstur(putih), transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); cincin.position.set(bx, MEJA.y + 0.006, 0.02); g.add(cincin);
  g.userData = {
    cincin, ambil, sisa(n) { ambil.count = Math.max(n > 0 ? 1 : 0, Math.min(16, Math.ceil(n / 5))); }, tinggiAmbil: () => MEJA.y + 0.016 + ambil.count * 0.008,
    // sudut: kemiringan kartu di meja, supaya tumpukannya tampak dilempar.
    taruh(k, sudut = ba + (Math.random() - 0.5) * 0.5) { const m = buang.shift(); buang.push(m); m.material = muka3D(k); m.visible = true; Object.assign(m.userData, { x: bx + (Math.random() - 0.5) * 0.05, z: 0.02 + (Math.random() - 0.5) * 0.05, r: sudut }); buang.forEach((q, i) => { q.castShadow = i === 4; }); this.letakkan(); return m; },
    // naik: kartunya terlonjak waktu mejanya digebrak. x, z, r: geseran kartu paling atas yang baru mendarat.
    letakkan({ naik = 0, x = 0, z = 0, r = 0 } = {}) { ambil.position.y = naik * 0.5; buang.forEach((q, i) => { const u = q.userData, atas = i === 4 ? 1 : 0; if (q.visible) q.position.set(u.x + x * atas, MEJA.y + 0.01 + i * 0.006 + naik * (0.5 + i * 0.16), u.z + z * atas); q.rotation.y = u.r + r * atas; }); },
    kosong() { for (const m of buang) m.visible = false; }, warna(w) { cincin.material.color.set(WARNA[w].muda); }, atas: () => buang[4],
  };
  return g;
}
export function sajian(isi = 'goreng') {
  const g = new THREE.Group(), r = acak(9);
  // Cangkir blirik berisi kopi hitam.
  const cangkir = [cat(putar([[0, 0], [0.085, 0], [0.095, 0.012], [0.097, 0.09], [0.1, 0.185], [0.106, 0.19], [0.1, 0.194], [0.09, 0.185], [0.088, 0.16], [0, 0.16]], { ruas: 110, langkah: 110 }), '#f3f1e2', (c, x, y, z) => { const a = Math.atan2(x, z), b = Math.sin(a * 13 + y * 60 + Math.sin(a * 5 + y * 90) * 1.7) + Math.sin(y * 150 + a * 9 + Math.sin(a * 11) * 1.4); if (Math.hypot(x, z) > 0.093) campur(c, '#2f8f6a', haluskan(0.25, 0.6, b) * 0.95); campur(c, '#22304a', haluskan(0.183, 0.189, y)); if (y > 0.14 && Math.hypot(x, z) < 0.089) c.set('#2a130b'); }), cat(tabung([[0.09, 0.15, 0], [0.155, 0.145, 0], [0.16, 0.085, 0], [0.093, 0.045, 0]], 0.0135, { ruas: 8, langkah: 20 }), '#22304a')];
  const m = mesh(cangkir, { roughness: 0.28 }); m.position.set(0.7, MEJA.y, 0.46); m.rotation.y = -0.6; m.name = 'cangkir'; g.add(m);
  // Pisang goreng di piring kaleng.
  const piring = [cat(putar([[0, 0.012], [0.13, 0.012], [0.185, 0.03], [0.2, 0.036], [0.19, 0.026], [0.13, 0], [0, 0]], { ruas: 44, langkah: 26 }), '#f3f1e2', (c, x, y, z) => campur(c, '#c5453f', haluskan(0.186, 0.192, Math.hypot(x, z))))], goreng = [];
  if (isi === 'goreng') for (const [x, y, z, a] of [[-0.05, 0.045, 0.03, 0.4], [0.06, 0.045, 0.02, -0.5], [0, 0.05, -0.06, 1.3], [0.01, 0.098, 0.0, 0.1]]) goreng.push(taruh(cat(tabung([[-0.1, 0, 0.02], [-0.03, 0.01, -0.012], [0.05, 0.006, -0.012], [0.105, 0, 0.022]], ujung(0.042, 0.036, 0.3, 0.3), { ruas: 12, langkah: 16 }), '#e39a35', (c, q, w, e) => campur(c, '#9c4f14', haluskan(0.1, 0.9, Math.sin(q * 90) * Math.sin(e * 140 + w * 90)) * 0.6)), x, y, z, 0, a, 0));
  // Sesisir pisang kuning, atau kue apem.
  if (isi === 'pisang') for (let i = 0; i < 3; i++) goreng.push(taruh(cat(tabung([[0, 0.05, -0.13], [0.012, 0.012, -0.06], [0.012, 0.008, 0.04], [0, 0.06, 0.125]], ujung(0.02, 0.026, 0.16, 0.22), { ruas: 10, langkah: 18 }), '#ffd23a', (c, q, y, z) => { campur(c, '#8fae35', haluskan(-0.06, -0.12, z)); campur(c, '#4a2f16', haluskan(0.112, 0.122, z) + haluskan(-0.122, -0.13, z)); }), (i - 1) * 0.062, 0.028, 0.012 * Math.abs(i - 1), 0, (1 - i) * -0.34, 0));
  if (isi === 'apem') for (const [x, z, w] of [[-0.06, 0.05, '#fff1d6'], [0.07, 0.04, '#f7b7c8'], [0, -0.07, '#cfe8a8']]) goreng.push(taruh(cat(putar([[0, 0], [0.05, 0], [0.066, 0.02], [0.05, 0.05], [0, 0.058]], { ruas: 22, langkah: 12 }), w, (c, q, y) => campur(c, '#ffffff', haluskan(0.03, 0.055, y) * 0.5)), x, 0.03, z));
  const p = mesh([...piring, ...goreng], { roughness: 0.5 }); p.position.set(-0.66, MEJA.y, 0.36); p.name = 'piring'; g.add(p); return g;
}
export function lampu() {
  const g = new THREE.Group(), logam = [cat(putar([[0, 0.34], [0.05, 0.34], [0.06, 0.29], [0.1, 0.265], [0.33, 0.17], [0.335, 0.155], [0.1, 0.235], [0, 0.24]], { ruas: 48, langkah: 36 }), '#2f7a5c', (c, x, y) => campur(c, '#f7efcf', haluskan(0.2, 0.17, y) * (Math.hypot(x, 0) > 2 ? 1 : 0))), cat(putar([[0, -0.2], [0.09, -0.2], [0.125, -0.165], [0.12, -0.11], [0.07, -0.075], [0.055, -0.05], [0, -0.05]], { ruas: 36, langkah: 26 }), '#c9973f'), cat(tabung([[0, 0.33, 0], [0, 0.6, 0], [0, 1.3, 0]], 0.009, { ruas: 6, langkah: 6 }), '#1c1420')];
  for (const s of [-1, 1]) logam.push(cat(tabung([[s * 0.1, -0.12, 0], [s * 0.135, 0.04, 0], [s * 0.1, 0.24, 0]], 0.008, { ruas: 6, langkah: 12 }), '#c9973f'));
  g.add(mesh(logam, { roughness: 0.32, metalness: 0.25 })); g.children[0].castShadow = false;
  const api = new THREE.Mesh(putar([[0, -0.05], [0.055, -0.04], [0.085, 0.05], [0.07, 0.16], [0.045, 0.24], [0, 0.24]], { ruas: 24, langkah: 18 }), new THREE.MeshBasicMaterial({ color: '#ffe7a3', fog: false, toneMapped: false })); g.add(api);
  const lidah = layar(kanvas(64, 128, (c) => { const q = c.createRadialGradient(32, 84, 4, 32, 74, 60); q.addColorStop(0, '#ffffff'); q.addColorStop(0.45, '#fff2b0'); q.addColorStop(0.8, '#ff9d2e'); q.addColorStop(1, '#ff7a1c'); c.fillStyle = q; c.beginPath(); c.moveTo(32, 6); c.bezierCurveTo(40, 40, 58, 62, 54, 92); c.bezierCurveTo(50, 122, 14, 122, 10, 92); c.bezierCurveTo(6, 62, 24, 40, 32, 6); c.fill(); }), 0.085, 0.17, { toneMapped: false }); lidah.position.set(0, 0.06, 0.1); g.add(lidah);
  const sinar = new THREE.Sprite(new THREE.SpriteMaterial({ map: tekstur(cahayaT('255,190,100')), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0.72, fog: false, toneMapped: false })); sinar.scale.setScalar(2); sinar.position.y = 0.06; g.add(sinar);
  // nyala(0 sampai 1) mengecilkan apinya. Ayunannya dihitung di adegan.js.
  g.userData = { nyala(v) { sinar.material.opacity = 0.72 * v; api.material.color.setRGB(1, 0.8 * v + 0.05, 0.38 * v + 0.05).multiplyScalar(0.12 + 0.88 * v); lidah.visible = v > 0.05; } }; return g;
}

// Cahaya untuk semua tempat: lampu hangat di atas meja, isi dari depan, langit, bulan dari belakang, dan senter kecil di dekat muka pemain.
export function buatCahaya() {
  const g = new THREE.Group(), sorot = new THREE.SpotLight('#ffc27a', 26, 9, 1.15, 0.75, 1.35); sorot.position.set(0, 3.0, 0.3); sorot.target.position.set(0, 0.5, -0.35); sorot.castShadow = true; sorot.shadow.mapSize.set(1024, 1024); sorot.shadow.bias = -0.0006; sorot.shadow.normalBias = 0.025; sorot.shadow.radius = 1.4; sorot.shadow.camera.near = 0.3; sorot.shadow.camera.far = 7;
  const isi = new THREE.DirectionalLight('#ffd3b0', 0.85), bulan = new THREE.DirectionalLight('#8b9dff', 1.5), langit = new THREE.HemisphereLight('#7f7bff', '#4a2440', 0.85), senter = new THREE.PointLight('#ffd9b8', 0, 4, 1.5); isi.position.set(0.4, 2.2, 5); bulan.position.set(2.4, 4.5, -5);
  g.add(sorot, sorot.target, isi, bulan, langit, senter); g.userData = { sorot, isi, bulan, langit, senter }; return g;
}

export const bambu = (x, z, t, q) => cat(taruh(putar(Array.from({ length: Math.round(t / 0.14) + 1 }, (_, i) => [q * (i % 4 === 0 ? 1.16 : i % 4 === 2 ? 0.97 : 1), i * 0.14]), { ruas: 20, langkah: 150 }), x, 0, z), '#c79a52', (c, a, y) => { campur(c, '#7d5a2c', Math.exp(-((((y + 0.02) % 0.56) / 0.035) ** 2)) * 0.8); campur(c, '#8d9a4e', 0.18); });
export const palang = (y, z, q, l = 3.4) => cat(taruh(putar(Array.from({ length: Math.round(l / 0.14) + 1 }, (_, i) => [q * (i % 4 === 0 ? 1.15 : 1), i * 0.14]), { ruas: 18, langkah: 150 }), l / 2, y, z, 0, 0, Math.PI / 2), '#b98c48', (c, x) => campur(c, '#7d5a2c', Math.exp(-(((Math.abs(x + 9) % 0.56) / 0.035) ** 2)) * 0.8));
// Papan kayu bergantung dengan dua baris tulisan.
export function papanNama(satu, dua, letak, miring) {
  const papan = new THREE.Group(), kayu = mesh([cat(new THREE.BoxGeometry(0.86, 0.36, 0.045, 24, 6, 1), '#8a5330', (c, x, y) => campur(c, '#5f3520', haluskan(0.2, 1, Math.sin(y * 70 + Math.sin(x * 7) * 1.6)) * 0.6)), ...[-1, 1].map((s) => cat(tabung([[s * 0.32, 0.17, 0], [s * 0.31, 0.34, 0], [s * 0.3, 0.5, -0.02]], 0.01, { ruas: 6, langkah: 6 }), '#d8c08a'))]); const tulis = layar(kanvas(512, 214, (c) => { c.textAlign = 'center'; c.fillStyle = '#ffe9b8'; let u = 92; do c.font = `${u--}px ${HURUF}`; while (c.measureText(satu).width > 450); c.fillText(satu, 256, 104); u = 66; do c.font = `${u--}px ${HURUF}`; while (c.measureText(dua).width > 450); c.fillStyle = '#ffb35c'; c.fillText(dua, 256, 180); }), 0.82, 0.343, { depthWrite: false }); tulis.position.z = 0.026; papan.add(kayu, tulis); papan.position.set(...letak); papan.rotation.z = miring; return papan;
}
export function kunangKunang(r, n = 26, warna = '214,255,120') { const pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) pos.set([(r() - 0.5) * 5.4, 0.7 + r() * 2.1, -1.7 - r() * 2.6], i * 3); const kg = new THREE.BufferGeometry(); kg.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const kunang = new THREE.Points(kg, new THREE.PointsMaterial({ map: tekstur(cahayaT(warna)), size: 0.13, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); return kunang; }
export function tikarPandan(x, y) { const tikar = tekstur(kanvas(256, 256, (c) => { c.fillStyle = '#8a5f38'; c.fillRect(0, 0, 256, 256); for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { const h = (x + y) % 2; c.fillStyle = h ? '#a87a48' : '#7a5130'; c.fillRect(x * 32 + 1, y * 32 + 1, 30, 30); c.fillStyle = 'rgba(50,24,20,.35)'; for (let i = 1; i < 4; i++) h ? c.fillRect(x * 32, y * 32 + i * 8, 32, 1.5) : c.fillRect(x * 32 + i * 8, y * 32, 1.5, 32); } c.fillStyle = 'rgba(190,50,60,.5)'; c.fillRect(0, 96, 256, 32); })); tikar.wrapS = tikar.wrapT = THREE.RepeatWrapping; tikar.repeat.set(x, y); return tikar; }
// Sepasang mata yang mengintip dari semak: [x, y, z, lebar].
export function mataIntip(daftar) { const intip = tekstur(kanvas(256, 96, (c) => { for (const x of [70, 186]) { c.shadowColor = '#ffcf4a'; c.shadowBlur = 22; el(c, x, 48, 30, 21, x < 100 ? 0.22 : -0.22); c.fillStyle = '#ffdf6b'; c.fill(); c.shadowBlur = 0; el(c, x + 6, 50, 7, 15); c.fillStyle = '#2a1030'; c.fill(); } })); return daftar.map(([x, y, z, l]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, l * 0.375), new THREE.MeshBasicMaterial({ map: intip, transparent: true, depthWrite: false, fog: false, toneMapped: false })); m.position.set(x, y, z); return m; }); }
// Lapisan kabut: [x, y, z, lebar, tinggi, tebal].
export function lapisKabut(gambar, daftar) { const kt = tekstur(gambar); return daftar.map(([x, y, z, l, t, a]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(l, t), new THREE.MeshBasicMaterial({ map: kt, transparent: true, depthWrite: false, opacity: a, fog: false })); m.position.set(x, y, z); return m; }); }

export function buatRonda() {
  const g = new THREE.Group(), r = acak(31), langit = layar(kanvas(2048, 1280, (c) => lukisLangit(c, 2048, 1280, r)), 26, 16.25, { transparent: false }); langit.position.set(0, 2.1, -9); g.add(langit);
  const pisang = [tekstur(pohonPisang(false, 3)), tekstur(pohonPisang(true, 8))]; for (const [x, y, z, s, n] of [[-8.2, 1.9, -6.4, 5.2, 1], [7.6, 1.8, -6.2, 5, 0], [-5.4, 1.5, -5.6, 4.4, 0], [5.6, 1.6, -5.4, 4.6, 1], [-2.35, 1.75, -5.2, 4.6, 0], [2.5, 1.55, -4.6, 4.2, 1]]) g.add(papanGambar(pisang[n], s, s, [x, y, z], '#9f97d6'));
  g.add(...mataIntip([[-1.78, 2.42, -4.9, 0.36], [1.62, 1.78, -4.3, 0.3]]));
  const kabut = lapisKabut(kabutT(), [[0, 0.9, -5.6, 11, 2.6, 0.7], [-1.6, 0.75, -4.1, 7, 1.7, 0.55], [1.9, 0.6, -3.4, 6.5, 1.5, 0.5], [0, 0.35, -2.7, 7, 1.1, 0.55], [-6, 0.7, -4.6, 8, 2.2, 0.6], [6, 0.7, -4.4, 8, 2.2, 0.6]]); g.add(...kabut);
  // Halaman gelap di sekeliling, lalu lantai tikar pandan.
  g.add(halaman('#4a3a92'));
  const lantai = new THREE.Mesh(new THREE.PlaneGeometry(7, 5).rotateX(-Math.PI / 2), bahan({ vertexColors: false, map: tikarPandan(9, 6), roughness: 0.95 }, 0)); lantai.position.set(0, 0, 0.1); lantai.receiveShadow = true; g.add(lantai);
  // Tiang bambu, balok, dan ujung atap ijuk.
  g.add(mesh([bambu(-1.62, -1.35, 3.6, 0.085), bambu(1.62, -1.35, 3.6, 0.085), palang(3.12, -1.35, 0.075), palang(3.02, -1.22, 0.05)], { roughness: 0.55 }, 1.1));
  // Atap ijuk: dilukis berlapis dari atas ke bawah, melebar ke pinggir, dengan ujung yang tidak rata.
  const ijuk = layar(kanvas(1024, 512, (c) => { for (let i = 0; i < 4200; i++) { const u = i / 4200, y = u * 400, x = 512 + (r() - 0.5) * (760 + 264 * u), l = 60 + r() * 70, w = r(), a = ((x - 512) / 512) * 16; c.strokeStyle = w < 0.45 ? '#2a1a2e' : w < 0.85 ? '#4a2f34' : u > 0.7 ? '#7d5236' : '#5d3d38'; c.lineWidth = 2 + r() * 4; c.beginPath(); c.moveTo(x, y - 8); c.quadraticCurveTo(x + a * 0.5, y + l * 0.6, x + a + (r() - 0.5) * 16, y + l); c.stroke(); } }), 5.4, 2.7); ijuk.position.set(0, 4.18, -1.12); g.add(ijuk);
  // Kentongan dan papan nama, digantung di balok.
  const ken = mesh([cat(putar([[0, 0], [0.07, 0.005], [0.105, 0.05], [0.11, 0.3], [0.1, 0.52], [0.07, 0.57], [0, 0.58]], { ruas: 28, langkah: 30 }), '#9a5a2c', (c, x, y, z) => { if (z > 0.06 && Math.abs(x) < 0.026 && y > 0.1 && y < 0.47) c.set('#24121a'); campur(c, '#5d3018', haluskan(0.4, 1, Math.sin(x * 60 + Math.sin(y * 9) * 2)) * 0.5); }), cat(tabung([[0, 0.56, 0], [0, 0.72, 0.01], [0, 0.86, 0]], 0.012, { ruas: 6, langkah: 8 }), '#d8c08a')]); ken.position.set(-1.34, 2.16, -1.22); ken.rotation.z = 0.05; g.add(ken);
  g.add(papanNama('Pos ronda', 'RT 13', [0.85, 2.6, -1.2], -0.045));
  const lam = lampu(); lam.position.set(0, 2.8, -0.35); g.add(lam);
  // Kunang-kunang.
  const kunang = kunangKunang(r); g.add(kunang);
  g.add(buatMeja(), sajian());
  // Warna cahaya tempat ini: [warna, kuat].
  g.userData = { lampu: lam, kabut, kunang, suasana: { sorot: ['#ffc27a', 26], isi: ['#ffd3b0', 0.85], bulan: ['#8b9dff', 1.5], langit: ['#7f7bff', '#4a2440', 0.85], tepi: '#7f8dff', kabut: '#2b2160', latar: '#140f2e' } }; return g;
}
