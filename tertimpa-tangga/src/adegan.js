// Menggambar kampung dan semua kejadian di papan. Tidak tahu aturan main; semua perintahnya datang dari main.js.
import * as THREE from 'three';
import { cepat, gerak, halus, jatuh, luncur, lurus, mental, pantul, tunggu } from './gerak.js'; import { V } from './bentuk.js'; import { buatDunia, guncangan, lintasan, pegas, rantai, tumbang } from './pegas.js';
import { ORANG, boneka, rakit } from './boneka.js'; import * as G from './tokoh.js'; import * as P from './kampung.js'; import * as B from './benda.js';
const { H, D, PUNCAK, JALAN, POHON, letak } = P, { W } = G, { sin, cos, abs, min, max, PI } = Math, FOV = 24, SKALA = 0.42, SUDUT = 0.7, TERAS = H * cos(SUDUT) + D * sin(SUDUT);
const campur = (a, b, k) => a + (b - a) * k, jepit = (v, a, b) => max(a, min(b, v)), kosong = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
export const TENANG = matchMedia('(prefers-reduced-motion: reduce)').matches;
const buang = (o) => { o?.removeFromParent(); o?.traverse((x) => x.geometry?.dispose()); };

export function pasangCahaya(S, pusat, jangkau, peta = 2048) {
  S.add(new THREE.HemisphereLight('#f0f7ff', '#dca070', 1.85)); const d = new THREE.DirectionalLight('#fff0d0', 2.25); d.position.copy(pusat).add(V(-7, 12, 8.5)); d.target.position.copy(pusat); d.castShadow = true; d.shadow.mapSize.set(peta, peta);
  Object.assign(d.shadow.camera, { left: -jangkau, right: jangkau, top: jangkau, bottom: -jangkau, near: 1, far: 32 }); d.shadow.bias = -0.0008; d.shadow.normalBias = 0.022; S.add(d, d.target); return d;
}
/* Serpihan: debu, bintang, dan kertas warna-warni. Satu kali gambar untuk semuanya. */
export function buatSerpih(S, N = 130) {
  const o = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshLambertMaterial({ flatShading: true }), N), butir = Array.from({ length: N }, () => ({ sisa: 0 })), c = new THREE.Color(); let giliran = 0; o.frustumCulled = false; o.castShadow = false; for (let i = 0; i < N; i++) { o.setMatrixAt(i, kosong); o.setColorAt(i, c.set('#fff')); } S.add(o);
  return {
    sebar(p, warna, n = 10, { kuat = 1, naik = 1, besar = 1, berat = 6, lama = 0.7, pipih = 1, lantai = -99 } = {}) { for (let i = 0; i < n; i++) { const id = giliran++ % N, a = Math.random() * PI * 2, k = (0.35 + Math.random() * 0.8) * kuat; butir[id] = { sisa: lama * (0.6 + Math.random() * 0.7), lama, p: V(p.x, p.y, p.z), v: V(cos(a) * k, (0.7 + Math.random()) * naik, sin(a) * k), s: (0.035 + Math.random() * 0.04) * besar, a: Math.random() * 6, berat, pipih, lantai }; o.setColorAt(id, c.set(warna[i % warna.length])); } o.instanceColor.needsUpdate = true; },
    maju(dt) { let ada = false; butir.forEach((b, i) => { if (b.sisa <= 0) return; ada = true; b.sisa -= dt; b.p.addScaledVector(b.v, dt); b.p.y -= 0.5 * b.berat * dt * dt; b.v.y -= b.berat * dt; if (b.p.y < b.lantai) { b.p.y = b.lantai; b.v.set(b.v.x * 0.55, abs(b.v.y) * 0.35, b.v.z * 0.55); } b.a += dt * 8; const s = b.s * min(1, (b.sisa / b.lama) * 2.4); o.setMatrixAt(i, b.sisa > 0 ? M.compose(b.p, Q.setFromEuler(E.set(b.a, b.a * 0.7, 0)), V(s, s * b.pipih, s)) : kosong); }); if (ada) o.instanceMatrix.needsUpdate = true; },
  };
}
const DEBU = ['#fff3d8', '#f1dcb4', '#ffffff'], PESTA = ['#e02d20', '#fff6e4', '#ffc62e', '#2fb4e8', '#7d3fc0', '#3fae48'];

export function buatAdegan(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' }); r.setClearColor(0, 0); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false;
  const S = new THREE.Scene(), kam = new THREE.PerspectiveCamera(FOV, 1, 1, 130), matahari = pasangCahaya(S, V(0, 2.3, -3.6), 7.7), serpih = buatSerpih(S); S.add(P.buatTanah());
  const awan = rakit((m) => { for (const [x, y, z, a] of [[-2.2, 6.0, -11.6, 0.62], [3.3, 5.7, -12, 0.5], [-6.4, 6.5, -12.4, 0.7], [7.2, 6.4, -12.6, 0.6]]) m.di([x, y, z, 0, 0, 0, a], () => { for (const [u, v, w, j] of [[0, 0, 0, 0.55], [0.6, -0.08, 0, 0.42], [-0.6, -0.1, 0, 0.4], [0.2, 0.25, -0.1, 0.4]]) m.batu(j, '#ffffff', [u, v, w, 0, 0, 0, [1.15, 0.7, 0.8]], { kocok: 0.1, beda: 0.03, terang: 1.1 }); }); }); awan.castShadow = false; S.add(awan);
  const kipas = P.buatKipas(); kipas.scale.setScalar(1.02); S.add(kipas); const gudang = Object.fromEntries(Object.keys(ORANG).map((k) => { const b = boneka(k); b.skala = SKALA; return [k, b]; }));

  // Benda yang hanya sebentar ada: sandal terbang, lubang, gula, awan debu. Dikumpulkan supaya hilang semua kalau pemain keluar di tengah kejadian.
  const sementara = new THREE.Group(); S.add(sementara);

  // ---------- Kamera: titik yang dibidik, kemiringan, dan berapa piksel untuk satu satuan ----------
  let L = 1, T = 1, tajam = min(devicePixelRatio || 1, 2), sela = { atas: 0, bawah: 0, kiri: 0, kanan: 0 }, bidik = null, lihatGeser = 0, pion = [];
  // goncang: guncangan kamera. zum: kamera mendekat sekejap waktu kejadian besar. Keduanya dipakai juga oleh gelanggang lomba.
  const dunia = buatDunia(), goncang = guncangan(), zum = dunia.tambah(pegas({ kaku: 170, redam: 0.42, batas: 0.12 })), PINGGIR = [11, 8, 0.016];
  const kini = { p: V(0, 1, 0), tunduk: SUDUT, belok: 0, px: 50 }, lebar = () => L - sela.kiri - sela.kanan, tinggi = () => T - sela.atas - sela.bawah, terasDi = (v) => jepit(-(v.z + 0.1) / D, -0.6, 8.6);
  const BIDIK = {
    semua: () => ({ p: V(0, 2.62, -4.05), tunduk: SUDUT, belok: 0, px: min(lebar() / 5.7, tinggi() / 13.1) }),
    ikuti(f) { const px = min(lebar() / 5.45, tinggi() / 4.7), n = tinggi() / px / TERAS, bawah = n / 2 - 1.75, atas = 11.2 - n / 2, c = bawah > atas ? (bawah + atas) / 2 : jepit(f + 0.55 + lihatGeser, bawah, atas); return { p: V(0, c * H, -c * D), tunduk: SUDUT, belok: 0, px }; },
    dekat: (v, k = 1) => ({ p: V(jepit(v.x, -1.5, 1.5), v.y + 0.62, v.z), tunduk: 0.46, belok: 0, px: min(lebar() / 3.3, tinggi() / 3.5) * k }),
    // Kalau tempatnya tinggi, yang bertambah kelihatan bukitnya, bukan tembok di bawah jalan.
    judul() { const px = min(lebar() / 4.75, tinggi() / 4.2); return { p: V(0, 1.3 + (tinggi() / px - 4.2) / 2, JALAN.z), tunduk: 0.3, belok: 0, px }; },
    puncak: () => ({ p: V(POHON.x - 0.5, PUNCAK + 1.75, POHON.z), tunduk: 0.2, belok: 0.12, px: min(lebar() / 4.3, tinggi() / 4.9) }),
  };
  function pasangKamera() {
    const jarak = T / (2 * kini.px * (1 + zum.tampil) * Math.tan((FOV * PI) / 360)), [gx, gy, gz] = goncang.geser, p = kini.p, a = kini.tunduk, y = kini.belok; kam.aspect = L / T; kam.position.set(p.x + sin(y) * cos(a) * jarak, p.y + sin(a) * jarak, p.z + cos(y) * cos(a) * jarak); kam.lookAt(p); if (gz) kam.rotateZ(gz * PINGGIR[2]);
    kam.near = max(0.5, jarak - 16); kam.far = jarak + 26; kam.setViewOffset(L, T, L / 2 - (sela.kiri + lebar() / 2) + gx * PINGGIR[0], T / 2 - (sela.atas + tinggi() / 2) + gy * PINGGIR[1], L, T); kam.updateMatrixWorld();
  }
  function gerakKamera(dt, langsung) { const s = bidik(), k = langsung || TENANG ? 1 : 1 - Math.exp(-dt * 4.6); kini.p.lerp(s.p, k); for (const x of ['tunduk', 'belok', 'px']) kini[x] = campur(kini[x], s[x], k); goncang.maju(dt); pasangKamera(); }
  bidik = BIDIK.judul;
  const kamera = {
    semua() { bidik = BIDIK.semua; }, judul() { bidik = BIDIK.judul; }, puncak() { bidik = BIDIK.puncak; }, langsung() { gerakKamera(0, true); },
    ikuti(i) { lihatGeser = 0; bidik = () => BIDIK.ikuti(terasDi(pion[i].b.akar.position)); }, teras(f) { lihatGeser = 0; bidik = () => BIDIK.ikuti(f); }, dekat(v, k) { const t = v.clone(); bidik = () => BIDIK.dekat(t, k); }, dekatPemain(i, k) { bidik = () => BIDIK.dekat(pion[i].b.akar.position, k); },
    ular() { lihatGeser = 0; bidik = () => BIDIK.ikuti(terasDi(titikUlar(ular.s))); }, geser(dy) { lihatGeser = jepit(lihatGeser + dy / (kini.px * TERAS), -9, 9); }, guncang: (k) => goncang.tambah(k), dorong: (k) => zum.dorong(k * 1.5),
    // Apakah kotak ini sedang kelihatan di layar?
    lihat(n) { const [, y] = layar(diKotak(n)); return y > sela.atas + 20 && y < T - sela.bawah - 10; },
  };
  const kerja = V(), layar = (v) => { kerja.copy(v).project(kam); return [(kerja.x * 0.5 + 0.5) * L, (0.5 - kerja.y * 0.5) * T]; };
  function ukur(baru) { if (baru) sela = { ...sela, ...baru }; L = max(1, innerWidth); T = max(1, innerHeight); r.setPixelRatio(tajam); r.setSize(L, T, false); }

  // ---------- Potret kecil untuk tampilan ----------
  function potret(isi, { u = 150, t = 2.3, y = 1.2, x = 0, warna = null, miring = 0.12, belok = 0 } = {}) {
    const s = new THREE.Scene(), c = new THREE.OrthographicCamera(-t / 2, t / 2, t / 2, -t / 2, 0.1, 40), d = new THREE.DirectionalLight('#fff0d0', 2.3); s.background = warna && new THREE.Color(warna); s.add(isi, new THREE.HemisphereLight('#ffffff', '#dca070', 1.9), d); d.position.set(-3, 6, 7); c.position.set(x + sin(belok) * 9, y + sin(miring) * 9, cos(miring) * cos(belok) * 9); c.lookAt(x, y, 0);
    r.setPixelRatio(1); r.setSize(u, u, false); r.shadowMap.needsUpdate = false; r.render(s, c); const f = r.domElement.toDataURL(); isi.removeFromParent(); return f;
  }
  const gambar = (() => {
    const muka = {}, sandal = {}; for (const [k, b] of Object.entries(gudang)) { b.akar.position.set(0, 0, 0); for (const [n, m] of [['biasa', 'biasa'], ['senang', 'senang'], ['pusing', 'pusing']]) { b.pose('diam'); b.muka(m); for (let i = 0; i < 30; i++) b.maju(0.04); b.hadap(0, true); (muka[k] ??= {})[n] = potret(b.akar, { t: 0.86, y: 0.7, warna: b.orang.warna, u: n === 'biasa' ? 176 : 132 }); } b.muka('biasa'); }
    const badan = Object.fromEntries(Object.entries(gudang).map(([k, b]) => { b.muka('senang'); b.pose('senang'); for (let i = 0; i < 24; i++) b.maju(0.04); b.hadap(0.18, true); const g = potret(b.akar, { t: 1.18, y: 0.55, u: 190 }); b.muka('biasa'); b.pose('diam'); return [k, g]; }));
    for (const w of new Set(B.WARNA_SANDAL)) for (const [n, a] of [['atas', 0], ['bawah', PI]]) { const o = rakit((m) => m.di([0, 0, 0, a, 0, 0], () => B.sandal(m, w))); o.rotation.x = PI / 2; const g = new THREE.Group(); g.add(o); if (a) o.rotation.y = PI; (sandal[w] ??= {})[n] = potret(g, { t: 1.1, y: 0, miring: 0, u: 132 }); }
    const benda = (fn, o) => potret(rakit(fn), { u: 190, miring: 0.35, belok: 0.3, ...o });
    return { muka, badan, sandal, ular: benda((m) => G.kepalaUlar(m, { langkah: 0, kepala: [0, 0, 0] }), { t: 1.75, y: 1.12, belok: 0.5, miring: 0.2, u: 120 }), kejutan: {
      kambing: benda((m) => G.kambing(m), { t: 2.1, y: 0.98, belok: 0.75 }), senjata: benda((m) => m.di([0, 0.5, 0, 0.9, 0.5, 0.5], () => B.sandal(m, '#e8392c')), { t: 1.15, y: 0.5 }), gula: benda((m) => { B.gulaBatu(m); m.di([0.42, 0, 0.36, 0, -0.9, 0, 0.9], () => B.semut(m)); m.di([-0.4, 0, 0.4, 0, 1.2, 0, 0.8], () => B.semut(m)); }, { t: 1.25, y: 0.27 }),
      tanya: benda((m) => { m.kotak(0.09, 1.1, 0.09, W.kayu, [0, 0.55, 0]); m.kotak(0.8, 0.26, 0.05, '#ffc62e', [0.16, 0.98, 0.05, 0, 0, 0.09]); m.kotak(0.8, 0.26, 0.05, '#2fb4e8', [-0.16, 0.66, 0.05, 0, 0, -0.1]); m.batu(0.2, '#8f7a62', [0.1, 0.05, 0.08], { rinci: 0 }); }, { t: 1.5, y: 0.6, belok: 0.15 }),
      lubang: benda((m) => { m.tabung(0.6, 0.66, 0.1, 12, '#a9713c', [0, 0.03, 0]); m.tabung(0.46, 0.46, 0.03, 12, '#3a2114', [0, 0.085, 0], { beda: 0 }); m.di([0.42, 0.1, -0.1, 0, -0.3, -0.35], () => { m.ruas([0, 0.2, 0], [0, 0.95, 0], 0.035, 0.035, W.kayu, 6); m.kotak(0.24, 0.3, 0.05, '#8a97a6', [0, 0.1, 0], { atas: 0.9 }); m.kotak(0.2, 0.05, 0.05, W.kayu, [0, 0.96, 0]); }); for (const [x, z] of [[-0.55, 0.3], [-0.4, 0.45], [-0.62, 0.05]]) m.batu(0.13, '#9a6237', [x, 0.08, z], { rinci: 0 }); }, { t: 1.6, y: 0.42, miring: 0.5 }), tempurung: benda((m) => B.tempurung(m), { t: 2.3, y: 0.42 }),
    } };
  })();

  // ---------- Kotak dan tangga ----------
  let papan = null, kejutanDi = []; const tangga = new Map(), diKotak = (n) => { if (n <= 0) return V(-2 - (1 - max(n, 0)) * 0.6, JALAN.y, JALAN.z); const p = letak(min(n, 45)); return V(p.x, p.y, p.z); };
  function pasangPapan(isi) {
    buang(papan); for (const t of tangga.values()) buang(t); tangga.clear(); kejutanDi = Object.keys(isi).filter((n) => isi[n].t === 'kejutan').map(Number); papan = P.buatKotak(kejutanDi); S.add(papan); kembalikanKipas();
    for (const n of Object.keys(isi)) if (isi[n].t === 'tangga') taruhTangga(+n, isi[n].tinggi);
  }
  function taruhTangga(n, tinggi) { const g = P.buatTangga(n, tinggi); g.userData.tinggi = tinggi; g.userData.n = n; tangga.set(n, g); S.add(g); return g; }
  const kembalikanKipas = () => { kipas.position.set(POHON.x, POHON.y + P.TIANG, POHON.z); kipas.rotation.set(-0.12, 0, 0); };
  let bingkai = []; const buatBingkai = (w, k = 1) => { const o = rakit((m) => { for (const [x, z, l, d] of [[0, D / 2 - 0.05, 0.99, 0.085], [0, -D / 2 + 0.05, 0.99, 0.085], [-0.455, 0, 0.085, D - 0.05], [0.455, 0, 0.085, D - 0.05]]) m.kotak(l, 0.07, d, w, [x * k, 0.03, z * k, 0, 0, 0, k], { beda: 0, terang: 1.12 }); }); o.castShadow = false; return o; };
  function tandai(daftar) { bingkai.forEach(buang); bingkai = daftar.map(([n, w, k]) => { const o = buatBingkai(w, k); o.position.copy(diKotak(n)); if (n <= 0) o.visible = false; S.add(o); return o; }); }

  // ---------- Barisan bocah ular ----------
  const bocah = [], pipa = rakit((m) => { for (let i = 0; i < 6; i++) m.tabung(0.165, 0.165, 1 / 6, 8, i % 2 ? W.ular : W.ularTua, [0, 0, (i + 0.5) / 6 - 0.5, PI / 2, 0, 0], { buka: true }); }), ekor = rakit((m) => { const e = [[0, 0], [0.34, -0.07], [0.56, -0.03], [0.7, 0.13], [0.72, 0.31]].map(([x, y]) => [0, y, -x]); for (let i = 0; i < 4; i++) m.ruas(e[i], e[i + 1], [0.16, 0.12, 0.08, 0.045][i], [0.12, 0.08, 0.045, 0.004][i], i % 2 ? W.ular : W.ularTua, 7); }); S.add(ekor);
  const rupa = [0, 1, 2, 3, 4].map((i) => [0.5, -0.5].map((langkah) => rakit((m) => G.bocah(m, i, { langkah, kepala: [-0.2, 0, (i % 2 ? 1 : -1) * 0.08] })))), palaUlar = [0.5, -0.5].map((langkah) => rakit((m) => G.kepalaUlar(m, { langkah, kepala: [-0.12, 0, 0] })));
  const ular = { s: 8, l: 5, jalan: false, caplok: 0, t: 0, derap: 0 }, barisan = dunia.tambah(rantai()); // barisan: anak-anaknya berpegangan, jadi sentakan kepalanya merambat ke belakang
  function anakKe(i) { while (bocah.length <= i) { const j = bocah.length, g = new THREE.Group(), f = (j ? rupa[j % 5] : palaUlar).map((x) => x.clone()), p = pipa.clone(); g.add(...f); p.visible = false; S.add(g, p); bocah.push({ g, f, p, muncul: 1 }); } return bocah[i]; }
  // Letak di jalur ular untuk angka pecahan. Di bawah 1 barisannya masih di jalan raya, di atas 45 sudah masuk ke balik puncak.
  function titikUlar(s) {
    const satu = (n) => { if (n < 1) return V(-2 - (1 - n) * 0.98, JALAN.y, JALAN.z - 0.3); if (n > 45) return V(2 + (n - 45) * 0.95, PUNCAK, -8 * D - 0.45 - (n - 45) * 0.2); const p = letak(n); return V(p.x, p.y, p.z - 0.2); }, a = Math.floor(s), k = s - a, A = satu(a), Z = satu(a + 1), v = A.clone().lerp(Z, k); if (abs(A.y - Z.y) > 0.1) { v.y = campur(A.y, Z.y, jepit(k * 2.2 - 0.3, 0, 1)) + sin(k * PI) * 0.12; } return v;
  }
  const arahUlar = (s) => { const a = titikUlar(s - 0.12), b = titikUlar(s + 0.12); return Math.atan2(jepit(b.x - a.x, -0.2, 0.2) * 4, 1); };
  function gambarUlar(dt) {
    ular.t += dt; ular.derap += ((ular.jalan ? 1 : 0) - ular.derap) * (1 - Math.exp(-dt * 14)); const n = ular.l, A = V(), Z = V(); for (let i = 0; i < max(n, bocah.length); i++) {
      const b = anakKe(i), s = ular.s - i + barisan.di(i), ada = i < n && s > -4.5 && s < 47.4; b.g.visible = ada; b.p.visible = false; if (!ada) continue; const v = titikUlar(s), goyang = abs(sin((ular.s + i * 0.5) * PI)) * 0.07 * ular.derap + max(0, sin(ular.t * 2.4 + i * 1.3)) * 0.025 * (1 - ular.derap), u = (i ? 0.36 : 0.43) * b.muncul * jepit((47.4 - s) * 0.8, 0.01, 1);
      b.g.position.set(v.x, v.y + goyang, v.z); b.g.scale.setScalar(u); b.g.rotation.set(i ? 0 : -0.35 * sin(ular.caplok * PI), arahUlar(s) * 0.82, 0); if (!i) { b.g.position.z += 0.05 + ular.caplok * 0.1; } const lihat = ular.jalan ? Math.floor(ular.s * 2 + i) % 2 : i % 2; b.f[0].visible = !lihat; b.f[1].visible = !!lihat;
      if (i && bocah[i - 1].g.visible) { A.copy(b.g.position).y += 0.27; Z.copy(bocah[i - 1].g.position).y += 0.27; const j = A.distanceTo(Z); if (j < 1.9 && j > 0.05) { b.p.visible = true; b.p.position.copy(A).add(Z).multiplyScalar(0.5); b.p.lookAt(Z); b.p.scale.set(1, 1, j); } }
      if (i === n - 1) { const y = arahUlar(s); ekor.position.copy(b.g.position); ekor.position.y += 0.27; ekor.rotation.set(0, Math.sign(y || 1) * 1.5, 0); }
    } const e = bocah[n - 1]; ekor.visible = !!e?.g.visible; ekor.scale.setScalar(e?.muncul || 1);
  }
  // Gerakannya selalu antre, jadi ular yang berjalan di luar pandangan kamera tidak pernah bertabrakan dengan gerakan berikutnya.
  let ularSelesai = Promise.resolve(); const jalanUlar = (...a) => (ularSelesai = ularSelesai.then(() => jalankanUlar(...a)));
  async function jalankanUlar(ke, balik, derap, tempo = 1) {
    ular.jalan = true; if (abs(ke - ular.s) > 0.01) barisan.dorong(-2.2); const maju = async (z, per) => { const a = ular.s, n = abs(z - a); let akhir = Math.floor(a); if (n < 0.01) return; await gerak(max(0.12, n * per * tempo), (k) => { ular.s = campur(a, z, k); if (Math.floor(ular.s) !== akhir) { akhir = Math.floor(ular.s); derap?.(); } }, lurus); };
    if (balik) { await maju(45 + min(ular.l, 5) + 2.4, 0.07); ular.s = -3.2; await maju(ke, 0.12); } else await maju(ke, 0.17); ular.s = ke; ular.jalan = false; barisan.dorong(2.8);
  }
  const caplok = (kena) => { let sudah = false; barisan.dorong(3.4); return gerak(0.32, (k) => { ular.caplok = k; if (!sudah && k >= 0.5) { sudah = true; kena?.(); } }, lurus).then(() => (ular.caplok = 0)); };
  async function tambahEkor(l) { await ularSelesai; ular.l = l; const b = anakKe(l - 1); b.muncul = 0.01; if (b.g.visible || ular.s - l + 1 > -4) serpih.sebar(titikUlar(ular.s - l + 1).setY(titikUlar(ular.s - l + 1).y + 0.4), ['#3fae48', '#d6e85c', '#fff6e4'], 9); await gerak(0.35, (k) => (b.muncul = max(0.01, k)), mental); }
  function pasangUlar(h, l) { ularSelesai = Promise.resolve(); ular.s = h; ular.l = l; ular.jalan = false; ular.caplok = ular.derap = 0; barisan.taruh(); for (const b of bocah) b.muncul = 1; }

  // ---------- Pemain ----------
  // ayun: tangga yang sedang dipegang bergoyang di atas pegas, jadi berhentinya pelan-pelan. diAyun: tangganya yang mana.
  let diAyun = null, gula = null; const ayun = dunia.tambah(pegas({ kaku: 150, redam: 0.15, batas: 0.17 })), ayunkan = (g, v) => { if (g !== diAyun) { if (diAyun?.parent) diAyun.rotation.z = 0; ayun.tujuan = 0; ayun.taruh(0); } diAyun = g; if (v) ayun.dorong(v); };
  const GESER_PUNCAK = [[0, 0.06], [0.42, -0.4], [-0.45, -0.46], [0.52, 0.22]];
  function letakPion(p, n = p.n) {
    const teman = pion.filter((q) => q === p || q.n === n), j = teman.indexOf(p); if (n <= 0) return V(-1.65 + p.i * 1.1, JALAN.y, JALAN.z - 0.16); const q = letak(n);
    if (n === 45) return V(q.x + GESER_PUNCAK[j][0], q.y, q.z + GESER_PUNCAK[j][1]); if (teman.length > 1) return V(q.x + [-0.25, 0.25, 0.02, 0][j], q.y, q.z + [0.2, 0.2, -0.12, 0.36][j]); return V(q.x + (tangga.has(n) ? -0.2 : 0), q.y, q.z + 0.17);
  }
  function pasangPemain(tokoh) {
    for (const o of [...sementara.children]) buang(o); gula = null; diAyun = null; dunia.tenangkan(); goncang.kosong(); tandai([]);
    for (const b of Object.values(gudang)) { b.akar.removeFromParent(); b.tutup(false); b.muka('biasa'); b.pose('diam'); b.tanganKosong(false); b.guling.rotation.set(0, 0, 0); b.akar.rotation.set(0, 0, 0); b.akar.scale.setScalar(1); b.akar.visible = true; } for (const p of pion) buang(p.kambing);
    pion = tokoh.map((k, i) => ({ i, b: gudang[k], n: 0, nempel: null, kambing: null, sibuk: false, rebah: false })); for (const p of pion) { p.b.akar.position.copy(letakPion(p)); p.b.hadap(0, true); S.add(p.b.akar); }
  }
  /* Menggambar keadaan apa pun sekaligus, tanpa animasi. Dipakai di awal permainan dan waktu menyusul yang sudah jalan.
     naik: { siapa, kaki, teras } kalau ada yang sedang berpegangan di tengah tangga. */
  function pasangKeadaan(s, naik = null) {
    pasangPapan(s.isi); pasangUlar(s.ular.h, s.ular.l); pasangPemain(s.pemain.map((q) => q.tokoh)); s.pemain.forEach((q, i) => (pion[i].n = q.n)); const gantung = (p) => { p.sibuk = true; p.b.hadap(PI, true); p.b.pose('gantung'); p.b.muka('ngotot'); };
    s.pemain.forEach((q, i) => { const p = pion[i]; p.b.akar.position.copy(letakPion(p)); if (q.tiang) { p.diTiang = true; gantung(p); p.b.akar.position.copy(diTiang(PIJAKAN[q.tiang])); } if (q.diam) { p.pusingLama = true; if (!q.tiang) duduk(i); } if (q.buta) p.b.tutup(true); if (q.kambing) { p.kambing = kambingBaru(); p.kambing.position.copy(disamping(p)); S.add(p.kambing); } });
    if (naik) { const p = pion[naik.siapa], g = tangga.get(naik.kaki), u = g.userData; gantung(p); ayunkan(g); p.nempel = { g, y: (u.panjang * naik.teras) / u.tinggi - 0.18 }; }
  }
  const hadapKe = (p, dx, dz) => p.b.hadap(abs(dx) < 0.1 && dz < -0.3 ? PI * 0.82 : jepit(dx * 2.4, -1.15, 1.15));
  async function loncat(p, ke, lama = 0.2, tinggiLoncat = 0.28, gepeng = 0.8) {
    const a = p.b.akar.position.clone(); hadapKe(p, ke.x - a.x, ke.z - a.z); p.b.pose('lompat'); await gerak(lama, (k) => { p.b.akar.position.lerpVectors(a, ke, k); p.b.akar.position.y += sin(k * PI) * tinggiLoncat; }, lurus); p.b.gepeng(gepeng);
  }
  async function jalan(i, ke, injak, per = 0.2) {
    const p = pion[i]; p.sibuk = true; let n = p.n; const arah = Math.sign(ke - n); while (n !== ke) { n += arah; const akhir = n === ke; if (akhir) p.n = n; const t = akhir ? letakPion(p) : diKotak(n).add(V(0, 0, 0.17)), naik = abs(t.y - p.b.akar.position.y) > 0.2; await loncat(p, t, naik ? per * 1.35 : per, naik ? 0.5 : 0.26, akhir ? 0.68 : 0.82); serpih.sebar(t, DEBU, akhir ? 7 : 3, { kuat: akhir ? 0.8 : 0.5, naik: 0.35, lama: 0.35, lantai: t.y }); injak?.(n, akhir); }
    p.b.pose('diam'); p.b.hadap(0); p.sibuk = false;
  }
  // Rapikan letak kalau ada yang datang ke atau pergi dari kotak yang sama.
  const rapikan = () => Promise.all(pion.map((p) => { const t = letakPion(p), a = p.b.akar.position.clone(); if (p.sibuk || p.nempel || p.diTiang || a.distanceTo(t) < 0.03) return null; return gerak(0.16, (k) => { p.b.akar.position.lerpVectors(a, t, k); p.b.akar.position.y += sin(k * PI) * 0.08; }); }));
  // Jatuh ke t menurut gravitasi, lalu terpental sedikit.
  async function dijatuhkan(p, t, naik, lama, mendarat, gepeng = 0.52) { const a = p.b.akar.position.clone(), J = lintasan({ naik, turun: a.y - t.y, lama, pantul: 0.28 }); await luncur(J, (w) => { const k = J.maju(w, 0.1); p.b.akar.position.set(campur(a.x, t.x, k), a.y + J.tinggi(w), campur(a.z, t.z, k)); }, (x) => { if (!x) mendarat?.(); p.b.gepeng([gepeng, 0.8, 0.94][x]); serpih.sebar(t, DEBU, [10, 4, 1][x], { kuat: 1.1 - x * 0.3, naik: 0.9 - x * 0.3, lantai: t.y }); }); p.b.akar.position.copy(t); }
  const terbang = (p, ke, lama, tinggiLoncat, tiap, mulus = lurus) => { const a = p.b.akar.position.clone(); return gerak(lama, (k) => { p.b.akar.position.lerpVectors(a, ke, k); p.b.akar.position.y += sin(k * PI) * tinggiLoncat; tiap?.(k); }, mulus); };
  function bangun(i) { const p = pion[i]; p.rebah = false; p.b.pose('diam'); p.b.muka('biasa'); }
  function duduk(i) { const p = pion[i]; p.rebah = true; p.b.hadap(0); p.b.pose('pusing'); p.b.muka('pusing'); }

  // Terdorong galon: semua yang kena mundur bersamaan. daftar: [[siapa, ke], ...]
  async function terdorong(daftar) {
    for (const [i, ke] of daftar) { pion[i].dari = pion[i].n; pion[i].n = ke; }
    await Promise.all(daftar.map(async ([i, ke]) => { const p = pion[i]; p.sibuk = true; p.b.muka('kaget'); p.b.pose('dorong'); serpih.sebar(p.b.akar.position, ['#8fd3f7', '#ffffff'], 8, { kuat: 0.9, naik: 1.2 }); for (let n = p.dari; n > ke; ) { n--; const t = n === ke ? letakPion(p) : diKotak(n).add(V(0, 0, 0.17)); await terbang(p, t, 0.13, abs(t.y - p.b.akar.position.y) > 0.2 ? 0.12 : 0.04); } p.b.gepeng(0.8); if (p.rebah) duduk(i); else { p.b.pose('diam'); p.b.muka('biasa'); } p.sibuk = false; }));
  }
  // Menggelinding ke teras bawah sambil jungkir balik.
  async function gelinding(i, ke, mendarat) {
    const p = pion[i], g = p.b.guling; p.sibuk = true; p.nempel = null; p.diTiang = false; p.n = ke; const t = letakPion(p), a = p.b.akar.position.clone(); p.b.hadap(0); p.b.muka('kaget'); p.b.pose('jatuh'); await gerak(0.16, (k) => { g.rotation.z = k * 0.2; g.rotation.x = -k * 0.2; });
    const J = lintasan({ naik: 0.4, turun: max(0, a.y - t.y), lama: 0.5, pantul: 0.36 }); await luncur(J, (w) => { const k = J.maju(w, 0.16); p.b.akar.position.set(campur(a.x, t.x, k), a.y + J.tinggi(w), campur(a.z, t.z, k)); g.rotation.x = campur(-0.2, PI * 2, k); g.rotation.z = campur(0.2, 0, k); }, (x) => { if (!x) mendarat?.(); p.b.gepeng([0.5, 0.74, 0.9][x]); serpih.sebar(t, DEBU, [12, 5, 2][x], { kuat: 1.3 - x * 0.4, naik: 0.7 - x * 0.2, lantai: t.y }); });
    p.b.akar.position.copy(t); g.rotation.set(0, 0, 0); duduk(i); await tunggu(0.2); p.sibuk = false; if (!p.pusingLama) bangun(i);
  }
  // Diseret ular: digotong di atas kepala bocah-bocahnya sampai ke belakang ekor.
  async function seret(i, ke, lewat, mendarat, tergigit) {
    await ularSelesai; const p = pion[i], l = ular.l, h = ular.s; p.sibuk = true; p.b.muka('kaget'); await caplok(tergigit); p.b.pose('baring'); p.b.hadap(PI / 2); const atas = (s) => titikUlar(s).add(V(0, 0.98, 0.05)); await terbang(p, atas(h), 0.26, 0.35);
    let akhir = 0; await gerak(0.13 * l + 0.15, (k) => { const s = h - k * (l - 0.2); p.b.akar.position.copy(atas(s)); p.b.akar.position.y += abs(sin(k * l * PI)) * 0.17; p.b.akar.rotation.y = PI / 2 + sin(k * l * 2) * 0.5; if (Math.floor(k * l) !== akhir) { akhir = Math.floor(k * l); lewat?.(akhir); } }, lurus);
    p.n = ke; const t = letakPion(p); p.b.pose('jatuh'); p.b.hadap(0); await dijatuhkan(p, t, 0.22, 0.34, mendarat); duduk(i); await tunggu(0.25); p.sibuk = false; if (!p.pusingLama) bangun(i);
  }

  // ---------- Di tangga ----------
  const naikKe = (g, y) => g.localToWorld(V(0, y, 0.17));
  async function pegangTangga(i, n) { const p = pion[i], g = tangga.get(n); p.sibuk = true; p.b.hadap(PI); p.b.pose('panjat'); p.b.muka('ngotot'); await terbang(p, naikKe(g, 0.12), 0.24, 0.16); p.nempel = { g, y: 0.12 }; ayunkan(g, 0.7); p.b.pose('gantung'); }
  async function naikTeras(i, teras, tiap) { const p = pion[i], { g } = p.nempel, u = g.userData, a = p.nempel.y, z = (u.panjang * teras) / u.tinggi - 0.18; p.b.pose('panjat'); let akhir = 0; await gerak(0.62, (k) => { p.nempel.y = campur(a, z, k); if (Math.floor(k * 4) !== akhir) { akhir = Math.floor(k * 4); ayun.dorong(akhir % 2 ? 0.3 : -0.3); tiap?.(); } }, lurus); p.b.pose('gantung'); }
  async function turunDiTeras(i, n) { const p = pion[i]; p.nempel = null; p.n = n; p.b.akar.rotation.x = 0; p.b.akar.rotation.z = 0; p.b.pose('lompat'); p.b.muka('biasa'); await terbang(p, letakPion(p), 0.26, 0.3); p.b.gepeng(0.8); p.b.pose('diam'); p.b.hadap(0); p.sibuk = false; }
  async function terpeleset(i, n, tiap, mendarat) {
    const p = pion[i], { g } = p.nempel, a = p.nempel.y; p.b.muka('kaget'); p.b.pose('jatuh'); ayun.tuju(0); ayun.dorong(1.5); await tunggu(0.32); p.b.hadap(0); let akhir = 0; await gerak(0.26 + a * 0.12, (k) => { p.nempel.y = campur(a, 0.1, k); p.nempel.jauh = abs(sin(k * PI * 4)) * 0.1; if (Math.floor(k * 5) !== akhir) { akhir = Math.floor(k * 5); tiap?.(); } }, jatuh);
    p.nempel = null; p.n = n; p.b.akar.rotation.x = p.b.akar.rotation.z = 0; ayun.dorong(-1.1); await dijatuhkan(p, letakPion(p), 0.08, 0.16, mendarat); duduk(i); p.sibuk = false;
  }
  const miringBiasa = (g) => new THREE.Quaternion().setFromEuler(new THREE.Euler(g.userData.miring, 0, 0));
  // Tangganya roboh dan jadi kalung di leher yang di bawahnya.
  async function tertimpa(i, n, kena) {
    const g = tangga.get(n); ayunkan(null); const p = pion[i], a = g.position.clone(), t = p.b.akar.position, q0 = g.quaternion.clone(), tegak = new THREE.Quaternion(), rebah = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, -1.42)).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, PI / 2, 0))), z = V(t.x - g.userData.panjang * 0.49, t.y + 0.27, t.z);
    await gerak(0.34, (k) => { g.quaternion.slerpQuaternions(q0, tegak, k); g.position.y = a.y + sin(k * PI) * 0.06; }); p.b.muka('kaget'); kamera.dekatPemain(i, 0.82); await gerak(0.24, (k) => { g.rotation.z = sin(k * PI * 3) * 0.07; }, lurus); const q1 = g.quaternion.clone(), J = tumbang({ lama: 0.56, pantul: 0.3 }), taruh = (m) => { g.quaternion.slerpQuaternions(q1, rebah, m); g.position.lerpVectors(a, z, m); g.position.y += sin(m * PI) * 0.55; };
    await luncur(J, (w) => taruh(J.miring(w)), (x) => { if (x) return p.b.gepeng([0, 0.82, 0.93][x]); taruh(1); kena?.(); p.b.muka('pusing'); p.b.gepeng(0.4); serpih.sebar(t.clone().add(V(0, 0.6, 0.1)), ['#ffc62e', '#fff6e4', '#e8b84c'], 20, { kuat: 1.5, naik: 1.6, besar: 1.2, lantai: t.y }); serpih.sebar(t, DEBU, 14, { kuat: 1.6, naik: 0.5, lantai: t.y }); }); taruh(1);
  }
  async function pindahTangga(dari, ke, tinggi) {
    const g = tangga.get(dari); ayunkan(null); tangga.delete(dari); if (!ke) { await gerak(0.4, (k) => g.scale.setScalar(max(0.01, 1 - k))); buang(g); return; }
    const u = P.ukurTangga(ke, tinggi), a = g.position.clone(), q0 = g.quaternion.clone(), q1 = new THREE.Quaternion().setFromEuler(new THREE.Euler(u.miring, 0, 0)), s = u.panjang / g.userData.panjang; await gerak(0.72, (k) => { g.position.lerpVectors(a, u.kaki, k); g.position.y += sin(k * PI) * 1.5; g.quaternion.slerpQuaternions(q0, q1, k); g.scale.set(1, campur(1, s, k), 1); }); buang(g); const b = taruhTangga(ke, tinggi); serpih.sebar(u.kaki, DEBU, 10, { lantai: u.kaki.y }); ayunkan(b, 1.3); await tunggu(0.3); await rapikan();
  }

  // ---------- Kejutan ----------
  const kambingBaru = () => { const o = rakit((m) => { G.kambing(m); m.tabung(0.3, 0.33, 0.1, 8, W.merah, [0, 1.24, 0.5, 0.45, 0, 0]); m.batu(0.08, W.emas, [0, 1.12, 0.78], { rinci: 0 }); }); o.scale.setScalar(0.27); return o; };
  const disamping = (p) => p.b.akar.position.clone().add(V(p.b.akar.position.x > 1.4 ? -0.4 : 0.4, 0, -0.06));
  async function kambing(i, ada) { const p = pion[i]; if (!ada) { if (p.kambing) { serpih.sebar(p.kambing.position.clone().setY(p.kambing.position.y + 0.3), ['#33292b', '#fff6e4'], 9); buang(p.kambing); p.kambing = null; } return; } if (p.kambing) return; p.kambing = kambingBaru(); const t = disamping(p); S.add(p.kambing); serpih.sebar(t, ['#ffc62e', '#fff6e4'], 10, { naik: 1.4 }); await gerak(0.42, (k) => { p.kambing.position.copy(t); p.kambing.position.y += (1 - k) * 1.6; }, pantul); }
  // Kambing hitam lari menyeruduk korbannya.
  async function seruduk(i, k, kena) { const p = pion[i], o = p.kambing || kambingBaru(), a = (p.kambing ? o.position : disamping(p)).clone(); p.kambing = null; sementara.add(o); const t = pion[k].b.akar.position.clone().add(V(0.05, 0.1, 0.05)), n = max(0.45, min(0.95, a.distanceTo(t) * 0.16)); o.rotation.y = Math.atan2(t.x - a.x, t.z - a.z); await gerak(n, (x) => { o.position.lerpVectors(a, t, x); o.position.y += sin(x * PI) * (0.5 + a.distanceTo(t) * 0.12); o.rotation.x = 0.5 * sin(x * PI * 2); }, lurus); kena?.(); serpih.sebar(t.setY(t.y + 0.4), ['#ffc62e', '#33292b', '#fff6e4'], 12, { kuat: 1.4 }); buang(o); }
  async function lemparSandal(i, k, balik, kena) {
    const p = pion[i], o = rakit((m) => B.sandal(m, '#e8392c')); o.scale.setScalar(0.36); sementara.add(o); p.b.pose('lempar'); p.b.muka('ngotot'); const a = p.b.akar.position.clone().add(V(0, 0.75, 0.1)), z = pion[k].b.akar.position.clone().add(V(0, 0.7, 0.1)), n = jepit(a.distanceTo(z) * 0.09, 0.42, 0.9); hadapKe(p, z.x - a.x, -0.1);
    const lintas = (A, Z, lama, t) => gerak(lama, (x) => { o.position.lerpVectors(A, Z, x); o.position.y += sin(x * PI) * t; o.rotation.set(x * 19, x * 11, 0); }, lurus); if (balik) { const lewat = z.clone().add(V(0.5, 0.75, 0.3)); await lintas(a, lewat, n, 0.9); p.b.muka('kaget'); p.b.pose('diam'); await lintas(lewat, a, n * 0.9, 1.5); } else await lintas(a, z, n, 1.1); kena?.(); serpih.sebar(o.position, ['#e8392c', '#fff6e4', '#ffc62e'], 12, { kuat: 1.3 }); buang(o); if (!p.rebah) { p.b.pose('diam'); p.b.muka('biasa'); p.b.hadap(0); }
  }
  async function jatuhkanGula(n) { gula = rakit((m) => B.gulaBatu(m)); gula.scale.setScalar(0.62); const t = diKotak(n).add(V(0.3, 0, -0.18)); sementara.add(gula); await gerak(0.42, (k) => { gula.position.copy(t); gula.position.y += (1 - k) * 1.8; }, pantul); serpih.sebar(t, ['#ffffff'], 8, { kuat: 0.7 }); }
  const buangGula = () => { buang(gula); gula = null; };
  const lubangDi = (n) => { const o = rakit((m) => { m.tabung(0.36, 0.38, 0.035, 12, '#a9713c', [0, 0.012, 0]); m.tabung(0.29, 0.29, 0.012, 12, '#2c1a10', [0, 0.034, 0], { beda: 0 }); }); o.castShadow = false; o.position.copy(diKotak(n)).z += 0.17; sementara.add(o); return o; };
  // Masuk lubang di sini, keluar di sana. Kamera ikut pindah di tengah jalan.
  async function lewatLubang(i, ke, bunyi) { const p = pion[i], a = p.b.akar.position.clone(), L1 = lubangDi(p.n); p.sibuk = true; L1.position.x = a.x; L1.position.z = a.z; if (p.n <= 0) L1.position.y = JALAN.y; bunyi?.(); await gerak(0.2, (k) => L1.scale.setScalar(max(0.01, k)), mental); p.b.pose('jatuh'); p.b.muka('kaget'); await gerak(0.34, (k) => { p.b.akar.position.y = a.y + sin(k * PI) * 0.25 - k * k * 1.35; }, lurus); p.n = ke; const t = letakPion(p), L2 = lubangDi(ke); L2.position.copy(t); p.b.akar.position.copy(t).y -= 1.3; await gerak(0.36, (k) => { L2.scale.setScalar(max(0.01, k)); L1.scale.setScalar(max(0.01, 1 - k)); }); buang(L1); bunyi?.(); await gerak(0.4, (k) => { p.b.akar.position.y = t.y - 1.3 * (1 - k) + sin(k * PI) * 0.55; }, cepat); p.b.gepeng(0.75); serpih.sebar(t, ['#9a6237', '#c98f55'], 10); p.b.pose('diam'); p.b.muka('biasa'); await gerak(0.2, (k) => L2.scale.setScalar(max(0.01, 1 - k))); buang(L2); p.sibuk = false; }
  async function tutupBatok(i, ya) { const p = pion[i]; p.b.tutup(ya); serpih.sebar(p.b.akar.position.clone().add(V(0, 0.8, 0)), ['#7a4a28', '#58c04a'], 9); p.b.gepeng(ya ? 0.62 : 1.2); await tunggu(0.25); }
  function tepuk(i, warna = ['#ffc62e', '#fff6e4']) { serpih.sebar(pion[i].b.akar.position.clone().add(V(0, 0.9, 0)), warna, 12, { kuat: 0.9, naik: 1.5 }); }

  // Lomba antarbot cukup diperlihatkan sebagai awan debu yang ribut.
  async function ribut(i, k, tiap) {
    const a = pion[i].b.akar.position, b = pion[k].b.akar.position, c = a.clone().add(b).multiplyScalar(0.5).add(V(0, 0.45, 0.12)), o = rakit((m) => B.awan(m)); o.castShadow = false; sementara.add(o); o.position.copy(c); let akhir = -1;
    await gerak(1.05, (x) => { const s = 0.62 * min(1, x * 6) * (x > 0.86 ? 1 + (x - 0.86) * 2 : 1); o.scale.set(s * (1 + sin(x * 40) * 0.1), s * (1 + cos(x * 46) * 0.12), s); o.rotation.set(sin(x * 21) * 0.4, x * 9, cos(x * 17) * 0.4); o.position.set(c.x + sin(x * 47) * 0.05, c.y + cos(x * 39) * 0.05, c.z); const n = Math.floor(x * 7); if (n !== akhir) { akhir = n; tiap?.(n); serpih.sebar(c, ['#ffc62e', '#e8584a', '#fff6e4', '#2fb4e8'], 5, { kuat: 1.6, naik: 1.5 }); } }, lurus); buang(o); serpih.sebar(c, DEBU, 14, { kuat: 1.5 });
  }

  // ---------- Puncak ----------
  const PIJAKAN = [0.06, 0.42, 0.8, 1.16], diTiang = (y) => V(POHON.x, POHON.y + y, POHON.z + 0.2);
  async function pegangTiang(i) { const p = pion[i]; if (p.diTiang) return; p.sibuk = true; p.b.hadap(PI); p.b.pose('panjat'); p.b.muka('ngotot'); await terbang(p, diTiang(PIJAKAN[0]), 0.3, 0.3); p.diTiang = true; p.b.pose('gantung'); }
  async function panjat(i, tingkat, tiap) { const p = pion[i], a = p.b.akar.position.y, z = POHON.y + PIJAKAN[tingkat]; p.b.pose('panjat'); let akhir = 0; await gerak(0.6, (k) => { p.b.akar.position.set(POHON.x, campur(a, z, k), POHON.z + 0.2); if (Math.floor(k * 4) !== akhir) { akhir = Math.floor(k * 4); tiap?.(); } }, lurus); p.b.pose('gantung'); }
  async function merosot(i, mendarat) { const p = pion[i], a = p.b.akar.position.y; p.b.muka('kaget'); await gerak(0.55, (k) => { p.b.akar.position.y = campur(a, POHON.y, k); p.b.hadap(PI + k * 9); }, jatuh); p.diTiang = false; p.b.pose('jatuh'); await dijatuhkan(p, letakPion(p), 0.2, 0.28, mendarat); duduk(i); p.sibuk = false; }
  // Belum sampai atas tapi gilirannya habis: tetap bergantung di tiang.
  let pesta = false; async function juara(i) { const p = pion[i], t = V(POHON.x, POHON.y + P.TIANG, POHON.z), a = kipas.position.clone(); p.b.pose('panjat'); await terbang(p, t, 0.45, 0.25); p.b.hadap(0); p.b.muka('senang'); p.b.pose('senang'); p.b.tanganKosong(true); await gerak(0.4, (k) => { kipas.position.set(a.x, campur(a.y, t.y + 1.02, k), a.z); }, mental); pesta = true; p.juara = true; }

  // ---------- Titik untuk menempelkan balon ----------
  const kepala = (i, t = 1.08) => { const v = pion[i].b.akar.position.clone(); v.y += t; return v; }, kepalaUlar = () => titikUlar(ular.s).add(V(0, 0.75, 0));

  // ---------- Satu bingkai ----------
  let t = 0, bingkaiKe = 0, hitungan = 0, lambat = 0; const J = V();
  /** dtAsli: detik sungguhan sejak bingkai sebelumnya, untuk kamera. dt: detik permainan, yang bisa dipercepat atau ditahan sekejap. */
  function gambarkan(dtAsli, dt, sibuk) {
    dunia.maju(dt); if (diAyun) { diAyun.rotation.z = ayun.tampil; if (ayun.tidur && !pion.some((p) => p.nempel)) diAyun = null; } t += dt; awan.position.x = TENANG ? 0 : sin(t * 0.04) * 1.6; kipas.userData.baling.rotation.z -= dt * (pesta ? 16 : 3);
    for (const p of pion) {
      p.b.maju(dt); if (p.nempel) { const { g, y, jauh = 0 } = p.nempel; g.updateMatrixWorld(); p.b.akar.position.copy(g.localToWorld(J.set(0, y, 0.17 + jauh))); p.b.akar.rotation.x = g.userData.miring; p.b.akar.rotation.z = g.rotation.z; }
      if (p.kambing) { const z = disamping(p), o = p.kambing, u = o.userData; o.position.y -= u.loncat || 0; const d = o.position.distanceTo(z); if (d > 0.02) o.position.lerp(z, 1 - Math.exp(-dt * 7)); u.loncat = d > 0.15 ? abs(sin(t * 14)) * 0.05 : 0; o.position.y += u.loncat; o.rotation.y = campur(o.rotation.y, p.b.akar.rotation.y * 0.6 + (z.x < p.b.akar.position.x ? 0.5 : -0.5), 1 - Math.exp(-dt * 6)); }
      if (p.juara) { p.b.akar.position.y = POHON.y + P.TIANG; kipas.position.y = POHON.y + P.TIANG + 1.02 + abs(sin(t * 7)) * 0.1; kipas.rotation.z = sin(t * 7) * 0.08; }
    }
    if (pesta && Math.random() < dt * 14) serpih.sebar(V(POHON.x + (Math.random() - 0.5) * 3.4 - 0.4, POHON.y + 4, POHON.z + Math.random()), [PESTA[Math.floor(Math.random() * 6)]], 2, { kuat: 0.5, naik: 0.2, berat: 1.6, lama: 2.4, besar: 1.5, pipih: 0.25 });
    gambarUlar(dt); serpih.maju(dt); bingkai.forEach((o) => { const k = 1 + sin(t * 7) * 0.03; o.scale.set(k, 1 + sin(t * 7) * 0.4, k); }); gerakKamera(dtAsli > 0.05 ? 0.05 : dtAsli); if (bingkaiKe++ % (sibuk ? 1 : 2) === 0) r.shadowMap.needsUpdate = true; r.render(S, kam);
    hitungan++; lambat += dtAsli; if (hitungan >= 60) { periksa(lambat / hitungan); hitungan = lambat = 0; }
  }
  // Kalau HP kewalahan, turunkan ketajaman dulu, lalu matikan bayangan. Kalau tidak menolong, misalnya karena HP-nya memang membatasi 30 gambar per detik, kembalikan dan berhenti mencoba.
  let percobaan = null, menyerah = false, pemanasan = 2;
  function periksa(rata) {
    if (menyerah || pemanasan-- > 0) return; if (percobaan && rata > percobaan.rata * 0.92) { [tajam, matahari.castShadow] = percobaan.semula; menyerah = true; ukur(); return; }
    if (rata <= 0.026) { percobaan = null; return; } percobaan = { rata, semula: [tajam, matahari.castShadow] }; turunkan();
  }
  function turunkan() { if (tajam > 1.05) { tajam = max(1, tajam * 0.8); ukur(); } else if (matahari.castShadow) matahari.castShadow = false; else if (tajam > 0.75) { tajam = 0.75; ukur(); } else menyerah = true; }
  return {
    renderer: r, gambar, gudang, kamera, layar, ukur, gambarkan, turunkan, kepala, kepalaUlar, diKotak, tanggaDi: () => tangga.keys(), tandai, pasangPapan, pasangUlar, pasangPemain, pasangKeadaan, jalan, rapikan, bangun, duduk, terdorong, gelinding, seret, caplok, jalanUlar, tambahEkor, pegangTangga, naikTeras, turunDiTeras, terpeleset, tertimpa, pindahTangga, kambing, seruduk, lemparSandal, jatuhkanGula, buangGula, lewatLubang, tutupBatok, tepuk, ribut, pegangTiang, panjat, merosot, juara, potret,
    layarUkuran: () => ({ l: L, t: T, sela }), goyangkan(v) { ayun.tuju(v); }, lepasGoyang() { ayun.tuju(0); }, goncang, PINGGIR, get zum() { return zum.tampil; }, majuGerak: (dt) => dunia.maju(dt), pesta(ya) { pesta = ya; for (const p of pion) p.juara = p.juara && ya; if (!ya) kembalikanKipas(); }, get pion() { return pion; }, get ular() { return ular; }, ularTenang: () => ularSelesai, get tajam() { return tajam; }, get kam() { return kam; }, adegan: S, titikUlar, kipas,
  };
}
