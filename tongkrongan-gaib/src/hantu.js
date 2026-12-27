// Para hantu, dibentuk seperti boneka vinil: membulat, kepala besar, sedikit bagian. y = 0 adalah lantai tempat mereka duduk.
// Setiap hantu berupa Group dengan userData: kepala, badan, kartu (kipas; jumlahnya diganti dengan kartu.userData.atur(n)), dan ekspresi(nama).
// Nama ekspresi yang dimengerti semuanya: biasa, lirik, senang, sebal, kaget, merem, pusing. Mbak Kunti punya satu lagi: melotot.
import * as THREE from 'three';
import { acak, bahan, bola, campur, cat, gabung, haluskan, helai, profil, putar, tabung, taruh, tempelan, ujung } from './bentuk.js';
import { kanvas, mataWowo, mukaJelangkung, mukaKunti, mukaPoci, mukaTuyul } from './muka.js';
import { HURUF, gambarPunggung } from './kartu.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), derajat = Math.PI / 180;
export const tekstur = (k) => { const t = new THREE.CanvasTexture(k); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const mesh = (daftar, opsi, tepi) => { const m = new THREE.Mesh(gabung(daftar), bahan(opsi, tepi)); m.castShadow = m.receiveShadow = true; return m; };
// Muka: gambar 2D yang menempel di kepala. Sedikit menyala sendiri supaya matanya tetap terbaca di tempat gelap.
// Tiap ekspresi baru digambar saat pertama kali dipakai.
function rupa(daftar, ukuran) { const t = {}; return (n) => { const f = daftar[n] || daftar.biasa; return (t[daftar[n] ? n : 'biasa'] ||= tekstur(kanvas(ukuran, ukuran, (c) => { c.scale(ukuran / 512, ukuran / 512); f(c); }))); }; }
function muka(geo, daftar, ukuran = 512, opsi = {}) {
  const ambil = rupa(daftar, ukuran), m = new THREE.Mesh(geo, bahan({ vertexColors: false, map: ambil('biasa'), emissive: '#ffffff', emissiveMap: ambil('biasa'), emissiveIntensity: 0.22, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, roughness: 0.45, ...opsi }, 0.5)); m.receiveShadow = true;
  return { mesh: m, ganti: (n) => { m.material.map = m.material.emissiveMap = ambil(n); } };
}

// Kipas kartu tertutup, menghadap ke +z. Banyaknya bisa diubah kapan saja; yang digambar paling banyak 12.
let geoKartu, bahanKartu; const TERBANYAK = 12;
export function kipas(n, { lebar = 0.27, bentang = 15, ruang = 0.055 } = {}) {
  geoKartu ||= new THREE.PlaneGeometry(1, 1.4); bahanKartu ||= new THREE.MeshLambertMaterial({ map: tekstur(gambarPunggung()), alphaTest: 0.5, side: THREE.DoubleSide });
  const g = new THREE.Group(), m = new THREE.InstancedMesh(geoKartu, bahanKartu, TERBANYAK), M = new THREE.Matrix4(), q = new THREE.Quaternion(), Z = V(0, 0, 1); m.castShadow = true; m.frustumCulled = false; g.add(m);
  g.userData.atur = (jumlah) => {
    const k = Math.min(TERBANYAK, jumlah), tengah = (k - 1) / 2, b = Math.min(bentang, k > 1 ? 78 / (k - 1) : bentang), s = b / bentang; m.count = k;
    for (let i = 0; i < k; i++) { const a = (tengah - i) * b * derajat; M.compose(V(-Math.sin(a) * lebar * 1.1 + (i - tengah) * ruang * 0.4 * s, Math.cos(a) * lebar * 1.1 - lebar * 0.4, i * 0.006), q.setFromAxisAngle(Z, a), V(lebar, lebar, lebar)); m.setMatrixAt(i, M); }
    m.instanceMatrix.needsUpdate = true;
  };
  g.userData.atur(n); return g;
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
  const wajah = muka(tempelan(z, 0.43, 0.005), { biasa: (c) => mukaKunti(c, { lirik: 0.35 }), lirik: (c) => mukaKunti(c, { lirik: -0.5 }), senang: (c) => mukaKunti(c, { mata: 'ketawa' }), sebal: (c) => mukaKunti(c, { mata: 'sebal', mulut: 'manyun' }), kaget: (c) => mukaKunti(c, { mata: 'kaget', mulut: 'bulat' }), merem: (c) => mukaKunti(c, { mata: 'merem', mulut: 'manyun' }), pusing: (c) => mukaKunti(c, { mata: 'pusing', mulut: 'lidah' }), melotot: (c) => mukaKunti(c, { mata: 'melotot', lirik: -0.25 }) }); kepala.add(wajah.mesh);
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
  kepala.add(mesh(kain, { roughness: 0.78 })); const wajah = muka(tempelan(z, 0.425, 0.4, 34), { biasa: (c) => mukaPoci(c), lirik: (c) => mukaPoci(c, { lirik: 1 }), senang: (c) => mukaPoci(c, { mata: 'senang', mulut: 'senyum' }), sebal: (c) => mukaPoci(c, { lirik: 0 }), kaget: (c) => mukaPoci(c, { mata: 'kaget', mulut: 'bulat' }), merem: (c) => mukaPoci(c, { mata: 'merem' }), pusing: (c) => mukaPoci(c, { mata: 'pusing', mulut: 'lidah' }) }, 384); kepala.add(wajah.mesh); kepala.position.y = 1.1; badan.add(kepala);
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
  const bulu = (induk, tempat) => { const m = new THREE.InstancedMesh(jumbai, bahan({ roughness: 0.9 }, 0.55), tempat.length), M = new THREE.Matrix4(), c = new THREE.Color(); tempat.forEach(([P, N, arah, s], i) => { const Y = arah.clone().normalize(), Z = N.clone().addScaledVector(Y, -N.dot(Y)).normalize(), X = Y.clone().cross(Z); M.makeBasis(X.multiplyScalar(s), Y.multiplyScalar(s), Z.multiplyScalar(s)).setPosition(P); m.setMatrixAt(i, M); m.setColorAt(i, c.set(BULU).lerp(new THREE.Color(r() < 0.5 ? '#6b4470' : '#38203c'), r() * 0.7)); }); m.receiveShadow = true; induk.add(m); return m; };
  const sebar = (garis, n, buang, arahkan, ukuran) => { const hasil = [], y0 = garis[0][1], y1 = garis.at(-1)[1]; for (let i = 0; i < n * 4 && hasil.length < n; i++) { const k = Math.floor(r() * (garis.length - 3)) + 1, [q, y] = garis[k]; if (r() > q / 1.0) continue; const a = (r() - 0.5) * 4.6, [q2, y2] = garis[k + 1], N = V(Math.sin(a) * (y2 - y), -(q2 - q), Math.cos(a) * (y2 - y)).normalize(), P = V(Math.sin(a) * q, y, Math.cos(a) * q); if (buang(P, a, y)) continue; hasil.push([P.addScaledVector(N, -0.02), N, arahkan(N, P, (y - y0) / (y1 - y0)), ukuran * (0.8 + r() * 0.5)]); } return hasil; };
  bulu(badan, sebar(rb, 900, (P) => P.y < 0.35, (N) => N.clone().multiplyScalar(0.34).add(V((r() - 0.5) * 0.45, -0.9, (r() - 0.5) * 0.45)), 0.21));
  const wajahKah = (P) => P.z > 0.18 && Math.abs(P.x) < 0.43 && P.y > 0.04 && P.y < 0.72; bulu(kepala, sebar(rk, 420, wajahKah, (N, P, t) => N.clone().multiplyScalar(0.7).add(V(P.x * 0.9 + (r() - 0.5) * 0.3, t > 0.55 ? 0.75 : -0.6, (r() - 0.5) * 0.3)), 0.23));
  // Muka berupa model: kulit, hidung pesek, rahang maju, dua taring.
  const kulit = [cat(taruh(bola(0.46, 0.35, 0.3, 36, 26), 0, 0.4, 0.4), KULIT, (c, x, y) => campur(c, '#8a4f5c', haluskan(0.5, 0.75, y) * 0.8)), cat(taruh(bola(0.37, 0.17, 0.24, 32, 22), 0, 0.17, 0.52), '#c78a7e', (c, x, y) => campur(c, '#8f5860', haluskan(0.16, 0, y) * 0.7)), cat(taruh(bola(0.15, 0.1, 0.12, 24, 18), 0, 0.42, 0.72), '#9c5a5c'), ...[-1, 1].map((s) => cat(taruh(bola(0.075, 0.065, 0.08, 16, 12), s * 0.105, 0.4, 0.72), '#9c5a5c'))];
  for (const s of [-1, 1]) kulit.push(cat(taruh(bola(0.026, 0.02, 0.02, 10, 8), s * 0.09, 0.375, 0.797), '#3a1720'), cat(taruh(bola(0.13, 0.17, 0.055, 20, 16), s * 0.63, 0.5, 0.02, 0, s * 0.35, s * -0.5), KULIT, (c, x, y, zz) => campur(c, '#6b3a4e', haluskan(0.02, 0.07, zz) * 0.6)));
  const gigi = [], gelapMulut = [cat(tabung([[-0.29, 0.3, 0.62], [-0.15, 0.262, 0.745], [0, 0.25, 0.775], [0.15, 0.262, 0.745], [0.29, 0.3, 0.62]], ujung(0.028, 0.028, 0.1, 0.1), { ruas: 8, langkah: 22 }), '#3a1020')]; for (const s of [-1, 1]) gigi.push(cat(tabung([[s * 0.19, 0.225, 0.745], [s * 0.2, 0.32, 0.77], [s * 0.185, 0.425, 0.745]], (t) => 0.05 * Math.pow(1 - t, 0.55) + 0.002, { ruas: 12, langkah: 12 }), '#fff6df', (c, x, y) => campur(c, '#e8c98a', haluskan(0.3, 0.22, y))));
  // Mata menyala, kelopak berat, dan alis tebal yang menyatu.
  const mataT = rupa(Object.fromEntries(['biasa', 'lirik', 'sebal', 'senang', 'kaget', 'merem', 'pusing'].map((n) => [n, (c) => mataWowo(c, { mata: n })])), 256), geoMata = tempelan((x, y) => 0.125 * Math.sqrt(Math.max(0, 1 - (x / 0.125) ** 2 - (y / 0.125) ** 2)), 0.118, 0, 16, 0.002), mata = new THREE.MeshStandardMaterial({ map: mataT('biasa'), emissive: '#ffffff', emissiveMap: mataT('biasa'), emissiveIntensity: 0.75, transparent: true, roughness: 0.2 });
  for (const s of [-1, 1]) { const m = new THREE.Mesh(geoMata, mata); m.position.set(s * 0.185, 0.565, 0.585); m.rotation.set(-0.06, s * 0.16, 0); kepala.add(m); kulit.push(cat(taruh(bola(0.122, 0.122, 0.118, 20, 14), s * 0.185, 0.565, 0.583), '#5a1f1a'), cat(taruh(new THREE.SphereGeometry(0.142, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.42), s * 0.185, 0.56, 0.582, 0.42, s * 0.12, s * 0.2), '#a5686a')); }
  const alis = [cat(tabung([[-0.4, 0.735, 0.5], [-0.24, 0.752, 0.66], [0, 0.682, 0.725], [0.24, 0.752, 0.66], [0.4, 0.735, 0.5]], ujung(0.062, 0.062, 0.16, 0.16), { ruas: 10, langkah: 26 }), '#2b1730')];
  for (let i = 0; i < 15; i++) { const t = i / 14 - 0.5, x = t * 0.78, s = Math.sign(t) || 1; alis.push(cat(tabung([[x, 0.72 - Math.abs(Math.abs(t) - 0.28) * 0.12, 0.68 - Math.abs(t) * 0.34], [x + s * 0.03, 0.77, 0.75 - Math.abs(t) * 0.36], [x + s * 0.085, 0.8 + Math.abs(t) * 0.04, 0.74 - Math.abs(t) * 0.4]], helai(0.04, 0.8), { ruas: 6, langkah: 7 }), '#2b1730')); }
  const alisM = mesh(alis, { roughness: 0.85 }); kepala.add(mesh([...kulit, ...gigi, ...gelapMulut], { roughness: 0.46 }), alisM); kepala.position.set(0, 1.36, 0.1); badan.add(kepala);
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
  g.add(badan); // Alisnya ikut turun saat sebal dan naik saat kaget.
  const ekspresi = (n) => { mata.map = mata.emissiveMap = mataT(n); mata.emissiveIntensity = n === 'senang' || n === 'merem' ? 0.12 : 0.75; const [y, m] = { sebal: [-0.075, 0.05], kaget: [0.09, 0], senang: [0.055, 0], pusing: [0.05, 0], lirik: [0.02, 0] }[n] || [0, 0]; alisM.position.set(0, y, m); };
  g.userData = { nama: 'Om Wowo', kepala, badan, kartu: kip, ekspresi }; return g;
}

// ---------- Dek Tuyul: bocah plontos berkuncung, kausnya belang, duduk di peti sambil menjaga hasil curiannya ----------
export function buatTuyul({ kartu = 5 } = {}) {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), r = acak(59), KULIT = '#a9d8b4', GELAP = '#5f9a86', KAYU = '#a8743c';
  // Kepala; y = 0 di leher.
  const pk = [[0, -0.05], [0.22, -0.03], [0.41, 0.09], [0.5, 0.28], [0.51, 0.46], [0.46, 0.66], [0.33, 0.83], [0.15, 0.92], [0, 0.94]], garisK = profil(pk, 400), jari = (y) => garisK.reduce((b, p) => (Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b))[0], z = (x, y) => 0.95 * Math.sqrt(Math.max(0.01, jari(y) ** 2 - x * x));
  const kulit = [cat(putar(pk, { ruas: 56, langkah: 40 }).scale(1, 1, 0.95), KULIT, (c, x, y) => campur(c, GELAP, haluskan(0.2, -0.05, y) * 0.55))];
  // Kuping caplang yang ujungnya lancip: bola pipih yang bagian atasnya ditarik.
  const kuping = (x, y, z) => { const b = bola(x, y, z, 26, 22), p = b.attributes.position; for (let i = 0; i < p.count; i++) { const k = haluskan(-0.1, 1, p.getY(i) / y); p.setXYZ(i, p.getX(i) * (1 - k * 0.5), p.getY(i) + k * k * y * 0.8, p.getZ(i)); } b.computeVertexNormals(); return b; };
  for (const s of [-1, 1]) kulit.push(cat(taruh(kuping(0.15, 0.19, 0.06), s * 0.58, 0.42, -0.02, 0, s * -0.5, s * -0.62), KULIT, (c, x) => campur(c, GELAP, haluskan(0.68, 0.9, Math.abs(x)) * 0.35)), cat(taruh(kuping(0.095, 0.13, 0.045), s * 0.592, 0.425, 0.012, 0, s * -0.5, s * -0.62), '#e58f86'));
  // Kuncung di atas dahi, diikat karet merah.
  const rambut = []; for (let i = 0; i < 13; i++) { const a = (i / 13) * Math.PI * 2, q = 0.05 + r() * 0.05, t = 0.2 + r() * 0.09; rambut.push(cat(tabung([[0.0, 0.88, 0.15], [Math.sin(a) * 0.03, 0.97, 0.18], [Math.sin(a) * q, 1.05 + r() * 0.03, 0.22 + Math.cos(a) * q * 0.7], [Math.sin(a) * q * 2.2, 0.98 + t * 0.4 * (0.4 + 0.6 * Math.cos(a) ** 2), 0.3 + Math.cos(a) * q * 1.6 + 0.05]], helai(0.042, 0.7), { ruas: 7, langkah: 12, pipih: 0.8 }), '#2a1a20', (c, x, y) => campur(c, '#7a4a3c', haluskan(1.0, 1.12, y) * 0.5))); }
  const lingkar = []; for (let i = 0; i < 20; i++) { const a = (i / 20) * Math.PI * 2; lingkar.push(V(Math.sin(a) * 0.05, 0.945, 0.172 + Math.cos(a) * 0.05)); } rambut.push(cat(tabung(lingkar, 0.02, { ruas: 8, langkah: 40, lingkar: true }), '#e8483f'));
  const wajah = muka(tempelan(z, 0.405, 0.42, 30), { biasa: (c) => mukaTuyul(c), lirik: (c) => mukaTuyul(c, { lirik: 1 }), senang: (c) => mukaTuyul(c, { mata: 'senang', mulut: 'ngakak' }), sebal: (c) => mukaTuyul(c, { mata: 'sebal', mulut: 'manyun' }), kaget: (c) => mukaTuyul(c, { mata: 'kaget', mulut: 'bulat' }), merem: (c) => mukaTuyul(c, { mata: 'merem', mulut: 'manyun' }), pusing: (c) => mukaTuyul(c, { mata: 'pusing', mulut: 'lidah' }) }, 384);
  kepala.add(mesh(kulit, { roughness: 0.42 }), mesh(rambut, { roughness: 0.5 }), wajah.mesh); kepala.position.set(0, 1.0, 0.02); badan.add(kepala);
  // Kaus belang dan celana pendek.
  const belang = (c, x, y) => campur(c, '#fff3dc', haluskan(-0.25, 0.25, Math.sin(y * 52))), kain = [cat(putar([[0, 0.44], [0.28, 0.44], [0.345, 0.54], [0.34, 0.7], [0.28, 0.85], [0.18, 0.97], [0.12, 1.02], [0, 1.03]], { ruas: 44, langkah: 60 }), '#e8483f', belang), cat(putar([[0, 0.34], [0.3, 0.35], [0.36, 0.43], [0.33, 0.52], [0, 0.53]], { ruas: 36, langkah: 20 }), '#3a5ba6')], tangan = [];
  for (const s of [-1, 1]) {
    kain.push(cat(tabung([[s * 0.2, 0.89, 0.02], [s * 0.29, 0.83, 0.06], [s * 0.345, 0.76, 0.11]], ujung(0.115, 0.115, 0.15, 0.05), { ruas: 16, langkah: 12 }), '#e8483f', (c, x, y) => campur(c, '#fff3dc', haluskan(0.32, 0.335, Math.abs(x)))));
    tangan.push(cat(tabung([[s * 0.3, 0.82, 0.07], [s * 0.42, 0.66, 0.2], [s * 0.36, 0.6, 0.38], [s * 0.22, 0.62, 0.5]], ujung(0.072, 0.062, 0.1, 0.1), { ruas: 12, langkah: 18 }), KULIT), cat(taruh(bola(0.08, 0.07, 0.078, 16, 12), s * 0.2, 0.62, 0.52), KULIT));
    for (let i = 0; i < 4; i++) { const x = s * (0.2 - i * 0.034), y = 0.615 + i * 0.01; tangan.push(cat(tabung([[x, y, 0.545], [x - s * 0.02, y + 0.03, 0.61], [x - s * 0.05, y + 0.075, 0.61]], ujung(0.024, 0.018, 0.2, 0.3), { ruas: 7, langkah: 9 }), KULIT)); }
    tangan.push(cat(tabung([[s * 0.15, 0.42, 0.12], [s * 0.18, 0.41, 0.4], [s * 0.19, 0.2, 0.46], [s * 0.19, 0.1, 0.46]], ujung(0.085, 0.066, 0.1, 0.1), { ruas: 12, langkah: 16 }), KULIT), cat(taruh(bola(0.085, 0.055, 0.13, 16, 12), s * 0.19, 0.06, 0.52), KULIT)); kain.push(cat(tabung([[s * 0.14, 0.42, 0.1], [s * 0.18, 0.415, 0.36]], ujung(0.115, 0.112, 0.1, 0.02), { ruas: 14, langkah: 8 }), '#3a5ba6'));
  }
  // Peti tempat dia duduk, dan kantong receh di sebelahnya.
  const peti = [cat(new THREE.BoxGeometry(0.86, 0.36, 0.5).translate(0, 0.18, -0.06), '#6d4522')]; for (const y of [0.065, 0.18, 0.295]) peti.push(cat(new THREE.BoxGeometry(0.9, 0.1, 0.54).translate(0, y, -0.06), KAYU, (c, x) => campur(c, '#7d5228', haluskan(0.2, 1, Math.sin(x * 40 + y * 90)) * 0.4))); for (const s of [-1, 1]) peti.push(cat(new THREE.BoxGeometry(0.07, 0.38, 0.58).translate(s * 0.4, 0.19, -0.06), '#8a5a2c'));
  peti.push(cat(putar([[0, 0], [0.13, 0.0], [0.185, 0.08], [0.16, 0.2], [0.06, 0.28], [0.05, 0.31], [0.1, 0.38], [0.06, 0.39], [0, 0.36]], { ruas: 26, langkah: 26, geser: (a, y, q) => q * (1 + 0.08 * Math.sin(a * 8)) }).translate(0.5, 0.36, 0.02), '#b7904f', (c, x, y) => campur(c, '#d8483f', Math.exp(-(((y - 0.655) / 0.022) ** 2)))));
  const koin = [[0.34, 0.375, 0.16, 0.2], [0.56, 0.376, 0.23, -0.1], [0.42, 0.39, 0.2, 0.5]].map(([x, y, zz, a]) => cat(taruh(new THREE.CylinderGeometry(0.05, 0.05, 0.016, 16), x, y, zz, a, 0, a * 0.4), '#ffcf4d'));
  badan.add(mesh(kain, { roughness: 0.75 }), mesh(tangan, { roughness: 0.42 })); g.add(mesh(peti, { roughness: 0.8 }), mesh(koin, { roughness: 0.3, metalness: 0.35 })); const kip = kipas(kartu, { lebar: 0.26, bentang: 14 }); kip.position.set(0, 0.66, 0.6); kip.rotation.x = -0.2; badan.add(kip);
  g.add(badan); g.userData = { nama: 'Dek Tuyul', kepala, badan, kartu: kip, ekspresi: wajah.ganti }; return g;
}

// ---------- Jelangkung: boneka batok kelapa berbaju lurik, datang sendiri membawa kejutan di papan tulisnya ----------
export function buatJelangkung() {
  const g = new THREE.Group(), badan = new THREE.Group(), kepala = new THREE.Group(), r = acak(41), KAYU = '#c79a52';
  const profilBatok = [[0, -0.34], [0.17, -0.31], [0.31, -0.17], [0.35, 0.02], [0.31, 0.2], [0.18, 0.32], [0, 0.36]], garisB = profil(profilBatok, 300), jari = (y) => garisB.reduce((b, p) => (Math.abs(p[1] - y) < Math.abs(b[1] - y) ? p : b))[0];
  const batok = [cat(putar(profilBatok, { ruas: 60, langkah: 34, geser: (a, y, q) => q * (1 + 0.012 * Math.sin(a * 21 + y * 8)) }), '#4d3a30', (c, x, y, z) => { campur(c, '#8a7460', haluskan(0.55, 1, Math.sin(Math.atan2(x, z) * 23 + Math.sin(y * 14) * 1.8)) * 0.5); campur(c, '#241a18', haluskan(0.5, 1, Math.sin(Math.atan2(x, z) * 17 + 2 + Math.sin(y * 9) * 1.2)) * 0.5); })];
  // Rambut sabut kelapa.
  for (let i = 0; i < 26; i++) { const a = (i / 26) * Math.PI * 2 + r() * 0.3, s = 0.8 + r() * 0.35, h = r() * 0.1; batok.push(cat(tabung([[0, 0.36, -0.02], [Math.sin(a) * 0.2 * s, 0.4 + h, Math.cos(a) * 0.2 * s], [Math.sin(a) * 0.37 * s, 0.24 + h * 1.6, Math.cos(a) * 0.37 * s], [Math.sin(a) * 0.45 * s, 0.1 + h * 2, Math.cos(a) * 0.45 * s]], helai(0.036, 0.7), { ruas: 6, langkah: 9, pipih: 0.6 }), r() < 0.5 ? '#8f7350' : '#6e5538', (c, x, y) => campur(c, '#c4a676', haluskan(0.3, 0.05, y) * 0.5))); }
  kepala.add(mesh(batok, { roughness: 0.6 }));
  const wajah = muka(tempelan((x, y) => Math.sqrt(Math.max(0.004, jari(y) ** 2 - x * x)), 0.31, 0, 30), { biasa: (c) => mukaJelangkung(c), pusing: (c) => mukaJelangkung(c, { mata: 'pusing' }) }, 384, { emissiveIntensity: 0.85 }); kepala.add(wajah.mesh); kepala.position.y = 0.34; badan.add(kepala);
  // Kemeja lurik di atas dua tongkat bersilang.
  const lurik = (c, x, y, z) => { const a = Math.abs(x) > 0.2 && y > -0.31 ? x * 30 : Math.atan2(x, z) * 9; campur(c, '#f2d28a', haluskan(0.55, 0.8, Math.sin(a * 2.2))); campur(c, '#c5453f', haluskan(0.86, 0.95, Math.sin(a * 2.2 + 2.1))); };
  const baju = [cat(putar([[0.1, 0.03], [0.17, -0.02], [0.25, -0.1], [0.27, -0.26], [0.29, -0.5], [0.35, -0.74], [0.33, -0.75], [0.27, -0.52]], { ruas: 72, langkah: 34, geser: (a, y, q) => q * (1 + 0.05 * haluskan(-0.3, -0.74, y) * Math.sin(a * 8)) }), '#274a7c', lurik)], kayu = [cat(tabung([[0, 0.1, 0], [0, -0.5, 0], [0, -1.25, 0]], 0.034, { ruas: 8, langkah: 8 }), KAYU), cat(tabung([[-0.8, -0.155, 0], [0, -0.15, 0], [0.8, -0.155, 0]], 0.03, { ruas: 8, langkah: 10 }), KAYU), cat(tabung([[-0.09, 0.02, 0.09], [0, 0.0, 0.13], [0.09, 0.02, 0.09]], 0.018, { ruas: 6, langkah: 8 }), '#d8c08a')];
  for (const s of [-1, 1]) { baju.push(cat(tabung([[s * 0.16, -0.11, 0], [s * 0.36, -0.16, 0], [s * 0.58, -0.17, 0]], (t) => 0.115 + 0.045 * t, { ruas: 18, langkah: 14 }), '#274a7c', lurik)); for (let i = 0; i < 7; i++) { const a = (i / 7) * Math.PI * 2; kayu.push(cat(tabung([[s * 0.7, -0.155, 0], [s * 0.8, -0.155 + Math.sin(a) * 0.04, Math.cos(a) * 0.04], [s * 0.93, -0.165 + Math.sin(a) * 0.11, Math.cos(a) * 0.11]], helai(0.02, 0.8), { ruas: 5, langkah: 6 }), '#e3c07a')); } }
  kayu.push(cat(tabung([[0.84, -0.06, 0.07], [0.88, 0.05, 0.1]], 0.024, { ruas: 8, langkah: 3 }), '#fffdf5')); badan.add(mesh(baju, { roughness: 0.85, side: THREE.DoubleSide }), mesh(kayu, { roughness: 0.6 }));
  // Papan tulis tempat kejutannya ditulis.
  const papan = new THREE.Group(), K = kanvas(512, 288, () => {}), tp = tekstur(K); papan.add(mesh([cat(new THREE.BoxGeometry(0.98, 0.58, 0.035), '#8a5330'), ...[-1, 1].map((s) => cat(tabung([[s * 0.4, 0.28, 0], [s * 0.24, 0.42, -0.08], [s * 0.1, 0.55, -0.16]], 0.009, { ruas: 5, langkah: 6 }), '#d8c08a'))], { roughness: 0.7 }));
  const tulisan = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.506), new THREE.MeshBasicMaterial({ map: tp, toneMapped: false })); tulisan.position.z = 0.019; papan.add(tulisan); papan.position.set(0, -0.5, 0.38); papan.rotation.set(-0.12, 0, -0.03); badan.add(papan);
  const tulis = (...baris) => { const c = K.getContext('2d'); c.fillStyle = '#1d3a34'; c.fillRect(0, 0, 512, 288); c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 26; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(-20, 40 + i * 52); c.lineTo(530, 10 + i * 52); c.stroke(); } c.fillStyle = '#fff8e6'; c.textAlign = 'center'; c.textBaseline = 'middle'; const u = baris.length > 1 ? 96 : 112; c.font = `${u}px ${HURUF}`; const l = Math.max(...baris.map((b) => c.measureText(b).width)); c.font = `${Math.min(u, (u * 462) / l)}px ${HURUF}`; baris.forEach((b, i) => c.fillText(b, 256, 148 + (i - (baris.length - 1) / 2) * 104)); tp.needsUpdate = true; }; tulis('…');
  badan.position.y = 1.25; g.add(badan); g.userData = { nama: 'Jelangkung', kepala, badan, papan, ekspresi: wajah.ganti, tulis }; return g;
}
