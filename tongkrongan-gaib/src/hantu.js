// Para hantu, dibentuk seperti boneka vinil: membulat, kepala besar, sedikit bagian. y = 0 adalah lantai tempat mereka duduk.
// Setiap hantu berupa Group dengan userData: kepala, badan, kartu, dan ekspresi(nama) untuk mengganti muka.
import * as THREE from 'three';
import { acak, bahan, bola, campur, cat, gabung, haluskan, helai, profil, putar, tabung, taruh, tempelan, ujung } from './bentuk.js';
import { kanvas, mataWowo, mukaKunti, mukaPoci } from './muka.js';
import { gambarPunggung } from './kartu.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), derajat = Math.PI / 180;
export const tekstur = (k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mesh = (daftar, opsi, tepi) => { const m = new THREE.Mesh(gabung(daftar), bahan(opsi, tepi)); m.castShadow = m.receiveShadow = true; return m; };
// Muka: gambar 2D yang menempel di kepala. Sedikit menyala sendiri supaya matanya tetap terbaca di tempat gelap.
function muka(geo, daftar) {
  const t = Object.fromEntries(Object.entries(daftar).map(([n, f]) => [n, tekstur(kanvas(512, 512, f))])), awal = Object.values(t)[0];
  const m = new THREE.Mesh(geo, bahan({ vertexColors: false, map: awal, emissive: '#ffffff', emissiveMap: awal, emissiveIntensity: 0.22, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.45 }, 0.5)); m.receiveShadow = true;
  return { mesh: m, ganti: (n) => { m.material.map = m.material.emissiveMap = t[n] || awal; } };
}

// Kipas kartu tertutup, menghadap ke +z.
let geoKartu, bahanKartu;
export function kipas(n, { lebar = 0.27, bentang = 15, ruang = 0.055 } = {}) {
  geoKartu ||= new THREE.PlaneGeometry(1, 1.4); bahanKartu ||= new THREE.MeshLambertMaterial({ map: tekstur(gambarPunggung()), alphaTest: 0.5, side: THREE.DoubleSide });
  const g = new THREE.Group(), tengah = (n - 1) / 2;
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(geoKartu, bahanKartu), a = (tengah - i) * bentang * derajat; m.scale.setScalar(lebar); m.position.set(-Math.sin(a) * lebar * 1.1 + (i - tengah) * ruang * 0.4, Math.cos(a) * lebar * 1.1 - lebar * 0.4, i * 0.006); m.rotation.z = a; m.castShadow = true; g.add(m); }
  return g;
}

// ---------- Mbak Kunti: melayang, usil, rambutnya berantakan ----------
export function buatKunti({ kartu = 5 } = {}) {
  const g = new THREE.Group(), kepala = new THREE.Group(), badan = new THREE.Group(), r = acak(23), KULIT = '#dcc8ee', RAMBUT = '#1d1434', KAIN = '#fdfaff';
  const [ax, ay, az] = [0.46, 0.44, 0.42], z = (x, y) => az * Math.sqrt(Math.max(0.03, 1 - (x / ax) ** 2 - (y / ay) ** 2));
  const kulit = [cat(bola(ax, ay, az, 44, 32), KULIT, (c, x, y) => campur(c, '#b592d2', haluskan(0.05, -0.44, y) * 0.55))];
  // Rambut: helai gemuk dari ubun-ubun, jadi permukaannya jelas berupa rambut.
  const luar = (P) => V(P.x, P.y * 0.55, P.z + 0.03), warna = (c, x, y, zz) => { campur(c, '#6a55b4', Math.exp(-(((y - 0.3) / 0.075) ** 2)) * 0.5); campur(c, '#3a2a63', haluskan(-0.5, -1.3, y) * 0.7); };
  const rambut = [cat(taruh(bola(0.47, 0.455, 0.45, 36, 26), 0, 0.045, -0.06), RAMBUT)], ubun = V(0.07, 0.5, -0.02), d = (f, q, y, dx = 0) => V(Math.sin(f) * q + dx, y, Math.cos(f) * q * 0.97 - 0.02);
  const tambah = (titik, tebal, opsi = {}) => rambut.push(cat(tabung(titik, helai(tebal, opsi.pangkal), { ruas: 9, langkah: opsi.langkah || 18, pipih: opsi.pipih || 0.5, luar }), RAMBUT, warna));
  for (let i = 0; i < 19; i++) {
    const f = (62 + (i / 18) * 236) * derajat, l = 0.95 + r() * 0.4, k = 0.05 + r() * 0.05, s = r() * 6;
    tambah([ubun, d(f, 0.29, 0.45), d(f, 0.47, 0.2), d(f, 0.52, -0.12), d(f + Math.sin(s) * 0.05, 0.52, -0.45), d(f + Math.sin(s + 1) * 0.09, 0.48 + k, -0.75), d(f + Math.sin(s + 2) * 0.12, 0.44, -l)], 0.115 + r() * 0.03, { langkah: 24 });
  }
  // Poni belah pinggir dengan ujung tidak rata.
  for (const [f0, f1, y1, t] of [[-58, -66, -0.12, 0.085], [-42, -50, 0.1, 0.085], [-24, -33, 0.17, 0.08], [-7, -15, 0.2, 0.075], [9, 5, 0.23, 0.065], [22, 30, 0.19, 0.07], [38, 47, 0.12, 0.08], [56, 65, -0.08, 0.085]]) tambah([ubun, d(f0 * derajat, 0.27, 0.46), d(((f0 * 2 + f1) / 3) * derajat, 0.44, 0.31), d(f1 * derajat, 0.485, y1)], t, { langkah: 14 });
  // Dua helai nyasar di depan muka, dan jambul kecil.
  tambah([ubun, d(20 * derajat, 0.3, 0.46), d(27 * derajat, 0.46, 0.24), d(36 * derajat, 0.5, 0), d(31 * derajat, 0.475, -0.26)], 0.026, { pipih: 0.8, langkah: 20 }); tambah([ubun, d(-16 * derajat, 0.29, 0.46), d(-12 * derajat, 0.47, 0.2), d(-9 * derajat, 0.475, 0.06)], 0.022, { pipih: 0.8 });
  tambah([V(0.03, 0.5, 0), V(-0.04, 0.6, 0.02), V(-0.15, 0.64, 0.05), V(-0.21, 0.6, 0.07)], 0.028, { pipih: 0.8 }); tambah([V(0.09, 0.5, 0), V(0.16, 0.59, 0), V(0.25, 0.6, 0.03)], 0.024, { pipih: 0.8 });
  // Bunga kamboja di dekat telinga.
  const bunga = []; for (let i = 0; i < 5; i++) { const a = (i / 5) * Math.PI * 2; bunga.push(taruh(cat(taruh(bola(0.062, 0.018, 0.043, 14, 10), 0.062), '#fffdf5', (c, x) => campur(c, '#ffc93a', haluskan(0.075, 0.0, x))), 0, 0, 0, 0.35, a, 0)); }
  kepala.add(mesh(kulit), mesh(rambut, { roughness: 0.38 }, 1.25)); const mb = mesh(bunga, { roughness: 0.6 }); mb.position.set(0.4, 0.235, 0.27); mb.rotation.set(1.12, 0.1, -0.75); mb.scale.setScalar(1.12); kepala.add(mb);
  const wajah = muka(tempelan(z, 0.43, 0.005), { senyum: (c) => mukaKunti(c, { lirik: 0.35 }), ketawa: (c) => mukaKunti(c, { ketawa: true }), melotot: (c) => mukaKunti(c, { melotot: true, lirik: -0.25 }) }); kepala.add(wajah.mesh);
  // Daster putih: kerah berenda, lengan lebar, dan bawah yang melambai.
  const kain = [
    cat(putar([[0, 0.07], [0.1, 0.05], [0.2, -0.05], [0.27, -0.17], [0.255, -0.34], [0.25, -0.48], [0.34, -0.72], [0.46, -0.98], [0.53, -1.24], [0.4, -1.3], [0, -1.12]], { ruas: 90, langkah: 60, geser: (a, y, q) => q * (1 + 0.075 * haluskan(-0.42, -1.1, y) * Math.sin(a * 9 + 0.6)), naik: (a, y) => -0.07 * haluskan(-0.9, -1.25, y) * Math.sin(a * 5 + 1) }), KAIN, (c, x, y) => campur(c, '#a99be0', haluskan(-0.7, -1.3, y) * 0.6)),
    cat(putar([[0.11, 0.09], [0.2, 0.045], [0.31, -0.02], [0.33, -0.055], [0.27, -0.05], [0.12, 0]], { ruas: 96, langkah: 20, geser: (a, y, q) => q * (1 + 0.075 * haluskan(0.16, 0.32, q) * Math.sin(a * 14)) }), KAIN),
  ], tangan = [];
  for (const s of [-1, 1]) {
    kain.push(cat(tabung([[s * 0.17, -0.09, 0], [s * 0.36, -0.22, 0.05], [s * 0.45, -0.42, 0.2], [s * 0.3, -0.45, 0.43]], (t) => ujung(0.095, 0.15, 0.14, 0.03)(t) * (1 + 0.25 * haluskan(0.7, 1, t)), { ruas: 18, langkah: 26 }), KAIN, (c, x, y, zz) => { const q = Math.hypot(x - s * 0.3, y + 0.45, zz - 0.43); campur(c, '#4b3a82', haluskan(0.168, 0.15, q) * 0.95); }));
    tangan.push(cat(taruh(bola(0.072, 0.062, 0.075, 18, 14), s * 0.2, -0.425, 0.535), KULIT));
    for (let i = 0; i < 4; i++) { const x = s * (0.205 - i * 0.032), y = -0.425 + i * 0.012; tangan.push(cat(tabung([[x, y, 0.56], [x - s * 0.02, y + 0.03, 0.625], [x - s * 0.055, y + 0.075, 0.625]], ujung(0.021, 0.013, 0.2, 0.3), { ruas: 7, langkah: 9 }), KULIT, (c, xx, yy) => campur(c, '#b3203f', haluskan(y + 0.05, y + 0.06, yy)))); }
  }
  badan.add(mesh(kain, { roughness: 0.7 }), mesh(tangan)); const kip = kipas(kartu); kip.position.set(0, -0.4, 0.585); kip.rotation.x = -0.2; badan.add(kip);
  kepala.position.y = 0.43; kepala.rotation.set(-0.05, 0, 0.07); badan.position.y = 1.42; badan.add(kepala); g.add(badan); g.userData = { nama: 'Mbak Kunti', kepala, badan, kartu: kip, ekspresi: wajah.ganti, melayang: true }; return g;
}

// ---------- Mas Poci: terbungkus kafan, cemas, kartunya melayang sendiri ----------
export function buatPoci({ kartu = 5 } = {}) {
  const g = new THREE.Group(), kepala = new THREE.Group(), badan = new THREE.Group(), KAIN = '#fbf3e2', TALI = '#c99a4e';
  const lipat = (a, y, dekat, lebar) => Math.exp(-(((y - dekat) / lebar) ** 2)) * Math.sin(a * 11 + Math.sin(a * 3) * 0.9);
  // Badan sampai leher.
  const pb = [[0, 0], [0.24, 0.0], [0.3, 0.07], [0.22, 0.17], [0.3, 0.3], [0.42, 0.52], [0.465, 0.78], [0.43, 0.98], [0.335, 1.1], [0.3, 1.16], [0, 1.2]];
  const tubuh = [cat(putar(pb, { ruas: 96, langkah: 60, geser: (a, y, q) => q * (1 + 0.05 * lipat(a, y, 1.1, 0.12) + 0.06 * lipat(a, y, 0.17, 0.13) + 0.012 * lipat(a + 1, y, 0.66, 0.16)) }), KAIN, (c, x, y) => { campur(c, '#c8b0a0', haluskan(0.5, 0, y) * 0.45); campur(c, '#bda58e', Math.exp(-(((y - 1.1) / 0.06) ** 2)) * 0.4); })];
  const tali = (y, q, tebal, simpul) => {
    const n = 40, t = []; for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; t.push(V(Math.sin(a) * q, y + Math.sin(a * 2) * 0.008, Math.cos(a) * q)); }
    const hasil = [cat(tabung(t, tebal, { ruas: 10, langkah: 110, lingkar: true }), TALI, (c, x, yy, zz) => campur(c, '#8d6428', haluskan(0.1, 0.7, Math.sin(Math.atan2(x, zz) * 26 + (yy - y) * 90)) * 0.8))];
    if (simpul) { hasil.push(cat(taruh(bola(tebal * 1.5, tebal * 1.25, tebal * 1.2, 14, 10), 0, y, q + tebal * 0.4), TALI)); for (const s of [-1, 1]) hasil.push(cat(tabung([[0, y, q + 0.03], [s * 0.07, y - 0.05, q + 0.06], [s * 0.1, y - 0.16, q + 0.035]], ujung(tebal * 0.72, tebal * 0.85, 0.1, 0.12), { ruas: 8, langkah: 12 }), TALI)); }
    return hasil;
  };
  badan.add(mesh([...tubuh, ...tali(0.7, 0.468, 0.03, true), ...tali(0.17, 0.225, 0.03)], { roughness: 0.78 }));
  // Kepala dengan kuncir; y = 0 di leher.
  const pk = [[0, -0.06], [0.26, -0.03], [0.4, 0.09], [0.495, 0.3], [0.5, 0.48], [0.43, 0.68], [0.28, 0.85], [0.12, 0.96], [0.1, 1.0], [0.17, 1.08], [0.27, 1.2], [0.2, 1.235], [0.05, 1.12], [0, 1.1]], garisR = profil(pk, 400), jariDi = (y) => { let b = garisR[0]; for (const p of garisR) { if (p[1] > 0.95) break; if (Math.abs(p[1] - y) < Math.abs(b[1] - y)) b = p; } return b[0]; };
  const z = (x, y) => Math.sqrt(Math.max(0.01, jariDi(y) ** 2 - x * x));
  const kain = [cat(putar(pk, { ruas: 132, langkah: 90, geser: (a, y, q) => q * (1 + 0.13 * lipat(a, y, 0.98, 0.15) + 0.2 * haluskan(1.05, 1.2, y) * Math.sin(a * 7)), naik: (a, y) => 0.05 * haluskan(1.1, 1.22, y) * Math.sin(a * 7 + 0.8) }), KAIN, (c, x, y) => { campur(c, '#b89c86', Math.exp(-(((y - 0.97) / 0.06) ** 2)) * 0.6); campur(c, '#c8b0a0', haluskan(0.12, -0.05, y) * 0.5); }), ...tali(0.985, 0.118, 0.034)];
  const tepi = []; for (let i = 0; i < 40; i++) { const a = (i / 40) * Math.PI * 2, x = Math.cos(a) * 0.315, y = 0.41 + Math.sin(a) * 0.33; tepi.push(V(x, y, z(x, y) + 0.004)); } kain.push(cat(tabung(tepi, 0.036, { ruas: 10, langkah: 90, lingkar: true }), '#fff8ea'));
  kepala.add(mesh(kain, { roughness: 0.78 })); const wajah = muka(tempelan(z, 0.425, 0.4, 34), { cemas: (c) => mukaPoci(c, { lirik: -1 }), lirik: (c) => mukaPoci(c, { lirik: 1 }) }); kepala.add(wajah.mesh); kepala.position.y = 1.1; badan.add(kepala);
  // Kartu melayang dengan cahaya dingin di belakangnya.
  const kip = kipas(kartu, { bentang: 13 }); kip.position.set(0, 0.84, 0.68); kip.rotation.x = -0.2; const sinar = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.95), new THREE.MeshBasicMaterial({ map: tekstur(kanvas(128, 128, (c) => { const q = c.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, 'rgba(110,235,255,.85)'); q.addColorStop(0.45, 'rgba(60,170,255,.32)'); q.addColorStop(1, 'rgba(40,90,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 128, 128); })), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sinar.position.set(0, 0.17, -0.05); kip.add(sinar);
  badan.add(kip); g.add(badan); g.userData = { nama: 'Mas Poci', kepala, badan, kartu: kip, ekspresi: wajah.ganti, melompat: true }; return g;
}

// ---------- Om Wowo: genderuwo besar berbulu, sarungan, gampang ngambek ----------
export function buatWowo({ kartu = 5 } = {}) {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), r = acak(77), BULU = '#4a2f4e', KULIT = '#b77a72';
  const pb = [[0, 0], [0.66, 0.02], [0.96, 0.24], [1.02, 0.6], [0.88, 1.02], [0.68, 1.34], [0.3, 1.5], [0, 1.52]], pk = [[0, -0.12], [0.36, -0.08], [0.6, 0.12], [0.66, 0.38], [0.58, 0.68], [0.36, 0.9], [0, 1]];
  const rb = profil(pb, 200), rk = profil(pk, 200), gelap = (c, x, y) => campur(c, '#2a1830', haluskan(0.9, 0, y) * 0.55);
  badan.add(mesh([cat(putar(pb, { ruas: 44, langkah: 30 }), BULU, gelap)], { roughness: 0.9 })); kepala.add(mesh([cat(putar(pk, { ruas: 40, langkah: 26 }), BULU)], { roughness: 0.9 }));
  // Bulu: ratusan jumbai kecil yang digambar sekaligus.
  const jumbai = cat(tabung([[0, -0.12, -0.04], [0, 0.4, 0.05], [0, 0.78, 0.16], [0, 1, 0.34]], helai(0.2, 0.75), { ruas: 5, langkah: 4, pipih: 0.62 }), '#ffffff', (c, x, y) => c.multiplyScalar(0.62 + 0.5 * haluskan(0, 0.9, y)));
  const bulu = (induk, tempat) => { const m = new THREE.InstancedMesh(jumbai, bahan({ roughness: 0.9 }, 0.55), tempat.length), M = new THREE.Matrix4(), c = new THREE.Color(); tempat.forEach(([P, N, arah, s], i) => { const Y = arah.clone().normalize(), Z = N.clone().addScaledVector(Y, -N.dot(Y)).normalize(), X = Y.clone().cross(Z); M.makeBasis(X.multiplyScalar(s), Y.multiplyScalar(s), Z.multiplyScalar(s)).setPosition(P); m.setMatrixAt(i, M); m.setColorAt(i, c.set(BULU).lerp(new THREE.Color(r() < 0.5 ? '#6b4470' : '#38203c'), r() * 0.7)); }); m.castShadow = m.receiveShadow = true; induk.add(m); return m; };
  const sebar = (garis, n, buang, arahkan, ukuran) => { const hasil = [], y0 = garis[0][1], y1 = garis.at(-1)[1]; for (let i = 0; i < n * 4 && hasil.length < n; i++) { const k = Math.floor(r() * (garis.length - 3)) + 1, [q, y] = garis[k]; if (r() > q / 1.0) continue; const a = (r() - 0.5) * 4.6, [q2, y2] = garis[k + 1], N = V(Math.sin(a) * (y2 - y), -(q2 - q), Math.cos(a) * (y2 - y)).normalize(), P = V(Math.sin(a) * q, y, Math.cos(a) * q); if (buang(P, a, y)) continue; hasil.push([P.addScaledVector(N, -0.02), N, arahkan(N, P, (y - y0) / (y1 - y0)), ukuran * (0.8 + r() * 0.5)]); } return hasil; };
  bulu(badan, sebar(rb, 900, (P) => P.y < 0.35, (N) => N.clone().multiplyScalar(0.34).add(V((r() - 0.5) * 0.45, -0.9, (r() - 0.5) * 0.45)), 0.21));
  const wajahKah = (P) => P.z > 0.18 && Math.abs(P.x) < 0.43 && P.y > 0.04 && P.y < 0.72; bulu(kepala, sebar(rk, 420, wajahKah, (N, P, t) => N.clone().multiplyScalar(0.7).add(V(P.x * 0.9 + (r() - 0.5) * 0.3, t > 0.55 ? 0.75 : -0.6, (r() - 0.5) * 0.3)), 0.23));
  // Muka berupa model: kulit, hidung pesek, rahang maju, dua taring.
  const kulit = [cat(taruh(bola(0.46, 0.35, 0.3, 36, 26), 0, 0.4, 0.4), KULIT, (c, x, y) => campur(c, '#8a4f5c', haluskan(0.5, 0.75, y) * 0.8)), cat(taruh(bola(0.37, 0.17, 0.24, 32, 22), 0, 0.17, 0.52), '#c78a7e', (c, x, y) => campur(c, '#8f5860', haluskan(0.16, 0, y) * 0.7)), cat(taruh(bola(0.15, 0.1, 0.12, 24, 18), 0, 0.42, 0.72), '#9c5a5c'), ...[-1, 1].map((s) => cat(taruh(bola(0.075, 0.065, 0.08, 16, 12), s * 0.105, 0.4, 0.72), '#9c5a5c'))];
  for (const s of [-1, 1]) kulit.push(cat(taruh(bola(0.026, 0.02, 0.02, 10, 8), s * 0.09, 0.375, 0.797), '#3a1720'), cat(taruh(bola(0.13, 0.17, 0.055, 20, 16), s * 0.63, 0.5, 0.02, 0, s * 0.35, s * -0.5), KULIT, (c, x, y, zz) => campur(c, '#6b3a4e', haluskan(0.02, 0.07, zz) * 0.6)));
  const gigi = [], gelapMulut = [cat(tabung([[-0.29, 0.3, 0.62], [-0.15, 0.262, 0.745], [0, 0.25, 0.775], [0.15, 0.262, 0.745], [0.29, 0.3, 0.62]], ujung(0.028, 0.028, 0.1, 0.1), { ruas: 8, langkah: 22 }), '#3a1020')]; for (const s of [-1, 1]) gigi.push(cat(tabung([[s * 0.19, 0.225, 0.745], [s * 0.2, 0.32, 0.77], [s * 0.185, 0.425, 0.745]], (t) => 0.05 * Math.pow(1 - t, 0.55) + 0.002, { ruas: 12, langkah: 12 }), '#fff6df', (c, x, y) => campur(c, '#e8c98a', haluskan(0.3, 0.22, y))));
  // Mata menyala, kelopak berat, dan alis tebal yang menyatu.
  const mataT = tekstur(kanvas(512, 512, mataWowo)), geoMata = tempelan((x, y) => 0.125 * Math.sqrt(Math.max(0, 1 - (x / 0.125) ** 2 - (y / 0.125) ** 2)), 0.118, 0, 16, 0.002), mata = new THREE.MeshStandardMaterial({ map: mataT, emissive: '#ffffff', emissiveMap: mataT, emissiveIntensity: 0.75, transparent: true, roughness: 0.2 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(geoMata, mata); m.position.set(s * 0.185, 0.565, 0.585); m.rotation.set(-0.06, s * 0.16, 0); kepala.add(m); kulit.push(cat(taruh(bola(0.122, 0.122, 0.118, 20, 14), s * 0.185, 0.565, 0.583), '#5a1f1a'), cat(taruh(new THREE.SphereGeometry(0.142, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), s * 0.185, 0.56, 0.582, 0.42, s * 0.12, s * 0.2), '#a5686a')); }
  const alis = [cat(tabung([[-0.4, 0.735, 0.5], [-0.24, 0.752, 0.66], [0, 0.682, 0.725], [0.24, 0.752, 0.66], [0.4, 0.735, 0.5]], ujung(0.062, 0.062, 0.16, 0.16), { ruas: 10, langkah: 26 }), '#2b1730')];
  for (let i = 0; i < 15; i++) { const t = i / 14 - 0.5, x = t * 0.78, s = Math.sign(t) || 1; alis.push(cat(tabung([[x, 0.72 - Math.abs(Math.abs(t) - 0.28) * 0.12, 0.68 - Math.abs(t) * 0.34], [x + s * 0.03, 0.77, 0.75 - Math.abs(t) * 0.36], [x + s * 0.085, 0.8 + Math.abs(t) * 0.04, 0.74 - Math.abs(t) * 0.4]], helai(0.04, 0.8), { ruas: 6, langkah: 7 }), '#2b1730')); }
  kepala.add(mesh([...kulit, ...gigi, ...gelapMulut], { roughness: 0.46 }), mesh(alis, { roughness: 0.85 })); kepala.position.set(0, 1.36, 0.1); badan.add(kepala);
  // Sarung diselempangkan seperti peronda.
  const kotak = tekstur(kanvas(256, 256, (c) => { c.fillStyle = '#b3243c'; c.fillRect(0, 0, 256, 256); c.fillStyle = 'rgba(28,14,52,.62)'; c.fillRect(0, 0, 92, 256); c.fillRect(0, 0, 256, 92); c.fillStyle = 'rgba(255,232,170,.9)'; for (const q of [118, 236]) { c.fillRect(q, 0, 9, 256); c.fillRect(0, q, 256, 9); } c.fillStyle = 'rgba(70,200,170,.75)'; c.fillRect(40, 0, 7, 256); c.fillRect(0, 40, 256, 7); })); kotak.wrapS = kotak.wrapT = THREE.RepeatWrapping; kotak.repeat.set(13, 2);
  const jr = (y) => rb.reduce((b, p) => (Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b))[0], sel = []; for (let i = 0; i < 28; i++) { const a = (i / 28) * Math.PI * 2, y = 0.86 - 0.42 * Math.cos(a), q = jr(y) + 0.06; sel.push(V(Math.cos(a) * q * (Math.cos(a) < 0 ? 1.0 : 1.02), y, Math.sin(a) * q)); }
  const sarung = new THREE.Mesh(tabung(sel, (t) => 0.2 + 0.022 * Math.sin(t * 44), { ruas: 16, langkah: 120, pipih: 0.34, lingkar: true, uv: true, luar: (P) => V(P.x, 0.15, P.z) }), bahan({ vertexColors: false, map: kotak, roughness: 0.85 })); sarung.castShadow = sarung.receiveShadow = true; badan.add(sarung);
  // Lengan besar dengan tangan yang memegang kartu mungil.
  const tangan = [], bl = []; for (const s of [-1, 1]) {
    const t = [[s * 0.66, 1.14, 0.12], [s * 1.02, 0.84, 0.42], [s * 0.88, 0.7, 0.86], [s * 0.5, 0.86, 1.08]], k = new THREE.CatmullRomCurve3(t.map((p) => V(...p)), false, 'centripetal'); tangan.push(cat(tabung(t, ujung(0.25, 0.17, 0.12, 0.05), { ruas: 14, langkah: 22 }), BULU));
    for (let i = 0; i < 260; i++) { const u = 0.02 + r() * 0.9, P = k.getPointAt(u), T = k.getTangentAt(u), a = r() * Math.PI * 2, N = V(Math.cos(a), Math.sin(a), Math.sin(a * 2 + 1) * 0.6); N.addScaledVector(T, -N.dot(T)).normalize(); bl.push([P.clone().addScaledVector(N, 0.25 + (0.17 - 0.25) * u - 0.02), N, N.clone().multiplyScalar(0.3).addScaledVector(T, 0.75).add(V((r() - 0.5) * 0.3, -0.55, (r() - 0.5) * 0.3)), 0.17 * (0.8 + r() * 0.5)]); }
    tangan.push(cat(taruh(bola(0.165, 0.135, 0.15, 22, 16), s * 0.4, 0.88, 1.14), KULIT)); for (let i = 0; i < 4; i++) { const x = s * (0.36 - i * 0.072), y = 0.82 + i * 0.012; tangan.push(cat(tabung([[x + s * 0.06, y + 0.02, 1.2], [x, y + 0.05, 1.3], [x - s * 0.045, y + 0.16, 1.29]], ujung(0.05, 0.042, 0.2, 0.3), { ruas: 10, langkah: 12 }), KULIT, (c, xx, yy) => campur(c, '#3b1a28', haluskan(y + 0.135, y + 0.15, yy)))); }
  }
  badan.add(mesh(tangan, { roughness: 0.6 })); bulu(badan, bl); const kip = kipas(kartu, { lebar: 0.22, bentang: 13 }); kip.position.set(0, 0.9, 1.22); kip.rotation.x = -0.25; badan.add(kip);
  g.add(badan); g.userData = { nama: 'Om Wowo', kepala, badan, kartu: kip, ekspresi() {} }; return g;
}
