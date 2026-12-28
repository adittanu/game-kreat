// Gambar danaunya dari dekat, dan cara jari menggerakkan alat pancingnya. Hanya membaca keadaan dari mancing/aturan.js, tidak pernah mengubahnya.
import * as THREE from 'three'; import { V } from '../bentuk.js'; import { JENIS } from '../musim/bahan.js'; import * as I from './isi.js'; import { AIR, LEMPAR, UMPAN, jatuhDi } from './aturan.js';
import { lajuJari, putaran } from '../dekat/jari.js'; import { ayunkan } from '../ruang.js';
const { sin, cos, PI, min, max, hypot, abs, atan2, exp } = Math, P2 = PI / 2, TAU = PI * 2, C = (w) => new THREE.Color(w), campur = (a, b, k) => a + (b - a) * k, jepit = (x, a, b) => max(a, min(b, x));
/** Panjang ikan di gambar. Yang kecil dibesarkan sedikit supaya tetap kelihatan di HP. */
export const panjang = (cm) => 0.3 + cm * 0.0085;
const GANTUNG = V(0, 0.98, -0.12), LETAK_UMPAN = UMPAN.map((_, i) => V(-0.82 + i * 0.82, I.DEK, 1.3)), JORAN = 1.9;

export function buatDanau(P) {
  const { S } = P, siang = P.terang, W = (a, b) => C(b).lerp(C(a), siang), benda = (fn, o) => P.benda(fn, o), langit = W('#a9e0f3', '#2c2c6c');
  /* Bidikan kamera tiap langkah. Yang mengikuti pelampung diisi waktu langkahnya dimulai. */
  const BIDIK = {
    umpan: { ke: [0, 0.35, 0.12], l: 3.0, t: 4.0, miring: 0.86, datar: { ke: [0, 0.5, 0.2], l: 4.6, t: 3.0 } }, lempar: { ke: [0, 0, -2.15], l: 3.95, t: 5.9, miring: 0.84, datar: { ke: [0, 0, -1.9], l: 6, t: 4.5 } }, tunggu: { ke: [0, 0, -2], l: 3.0, t: 4.0, miring: 0.84, datar: { l: 4.6, t: 3.3 } },
    tarik: { ke: [0, 0, -1.75], l: 3.75, t: 5.6, miring: 0.84, datar: { ke: [0, 0, -1.5], l: 6, t: 4.7 } }, serok: { ke: [0, 0.05, -0.85], l: 2.8, t: 3.2, miring: 0.95, datar: { ke: [0, 0.05, -0.7], l: 4, t: 2.4 } },
    dapat: { ke: [0, 1.0, 0.5], l: 2.55, t: 1.9, miring: 0.2 }, lepas: { ke: [-0.55, 0.3, 0.1], l: 2.6, t: 2.4, miring: 0.62 },
  };
  /* Langit, air, dan tepinya */
  S.background = langit; S.fog = new THREE.Fog(langit, 15, 38); const dalamAir = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: W('#bfe6ee', '#7f8fd0') }); benda(I.dasar, { bahan: dalamAir, bayang: false });
  const G = new THREE.PlaneGeometry(17, 15.5, 26, 24).rotateX(-P2).translate(0, 0, -4.6), titikAir = G.attributes.position, asal = Float32Array.from(titikAir.array), air = new THREE.Mesh(G, new THREE.MeshPhongMaterial({ color: W('#46bcdc', '#2a4aa0'), specular: W('#5f7f88', '#2c3560'), shininess: 160, transparent: true, opacity: campur(0.4, 0.3, siang), flatShading: true, depthWrite: false })); air.receiveShadow = true; air.renderOrder = 1; air.frustumCulled = false; S.add(air);
  benda(I.seberang, { bayang: false, musim: JENIS.jalan }); benda(I.tepi, { bayang: false, musim: JENIS.jalan }); P.cuaca([-7, 0, -13], [7, 6, 0.4]); benda(I.dermaga); for (const [x, z, s] of [[-2.55, -1.2, 1], [2.6, -2.2, 1.1], [-2.7, -4.4, 1.2], [2.75, -0.2, 0.9], [2.9, -5.2, 1.2]]) { const o = benda((m) => I.gelagah(m), { benih: 3 + x }); o.position.set(x, 0, z); o.scale.setScalar(s); } const lampu = benda(I.lampuMinyak); lampu.position.set(1.3, 0.64, 0.12); lampu.scale.setScalar(1.1); const ember = benda(I.ember); ember.position.set(1.02, I.DEK, 0.62); ember.scale.setScalar(0.8);
  /* Kilau matahari di air, atau kunang-kunang waktu malam */
  const kilau = new THREE.InstancedMesh(new THREE.OctahedronGeometry(1, 0), new THREE.MeshBasicMaterial({ color: siang > 0.5 ? '#ffffff' : '#ffe680', transparent: true, opacity: 0.85, depthWrite: false }), 22); kilau.frustumCulled = false; kilau.renderOrder = 3; S.add(kilau); const Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = V(), B = V(), KY = V(0, 1, 0);
  /* Riak: lingkaran yang melebar */
  const cincin = Array.from({ length: 12 }, () => { const o = new THREE.Mesh(new THREE.RingGeometry(0.84, 1, 26).rotateX(-P2), new THREE.MeshBasicMaterial({ color: W('#ffffff', '#b8c4ff'), transparent: true, opacity: 0, depthWrite: false })); o.renderOrder = 2; o.visible = false; S.add(o); return { o, t: 9, lama: 1, besar: 1, kuat: 0.6, x: 0, z: 0 }; }); let keCincin = 0;
  const riak = (x, z, { besar = 0.5, lama = 1.1, kuat = 0.6, tunda = 0 } = {}) => { const c = cincin[keCincin++ % 12]; Object.assign(c, { t: -tunda, lama, besar, kuat, x, z }); }, ciprat = (x, z, k = 1) => { P.percik.tabur([x, 0.03, z], { n: Math.round(5 + 9 * k), warna: ['#ffffff', '#c8effa', '#8fd8ee'], kuat: 0.9 * k + 0.3, naik: 1.5 + 1.7 * k, besar: 0.045, lama: 0.7, lantai: -0.2 }); riak(x, z, { besar: 0.35 + 0.5 * k }); riak(x, z, { besar: 0.2 + 0.32 * k, tunda: 0.16 }); };

  /* Batang joran dan senar: deretan ruas pendek yang mengikuti satu lengkungan */
  const deret = (n, bahan, sisi, warna) => { const o = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, sisi, 1), bahan, n); o.frustumCulled = false; if (warna) for (let i = 0; i < n; i++) o.setColorAt(i, C(warna[i % warna.length])); S.add(o); const a = V(), b = V(), d = V(); return { o, isi(fn, r) { for (let i = 0; i < n; i++) { fn(i / n, a); fn((i + 1) / n, b); d.subVectors(b, a); const l = d.length() || 1e-5; Q.setFromUnitVectors(KY, d.multiplyScalar(1 / l)); const k = r((i + 0.5) / n); o.setMatrixAt(i, Mx.compose(A.addVectors(a, b).multiplyScalar(0.5), Q, B.set(k, l * 1.04, k))); } o.instanceMatrix.needsUpdate = true; } }; };
  const batang = deret(12, new THREE.MeshLambertMaterial({ color: '#ffffff' }), 7, ['#e0b95a', '#d2a748', '#e0b95a', '#b98a34']), bahanSenar = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.9 }), senar = deret(18, bahanSenar, 4); batang.o.castShadow = true; senar.o.renderOrder = 4;
  const gul = P.grup(), piring = P.grup(gul); benda(I.rangkaGulungan, { induk: gul }); benda(I.piringGulungan, { induk: piring });
  const pel = P.grup(); benda(I.pelampung, { induk: pel }); const kail = P.grup(); benda(I.kail, { induk: kail }); const diKail = I.BENTUK_UMPAN.map((fn) => { const o = benda((m) => fn(m, 1), { induk: kail }); o.position.set(0.06, -0.05, 0.02); o.visible = false; return o; });
  /* Umpan di atas dermaga */
  const wadah = I.WADAH.map((fn, i) => { const o = benda(fn); o.position.copy(LETAK_UMPAN[i]); return o; }), seret = I.BENTUK_UMPAN.map((fn, i) => { const g = P.grup(); benda((m) => fn(m, 1.45), { induk: g }); g.visible = false; return { g, t: -1, dari: V() }; });
  /* Tujuan lemparan: lingkaran di air dan titik-titik lengkungannya */
  const sasaran = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.21, 26).rotateX(-P2), new THREE.MeshBasicMaterial({ color: '#ffd048', transparent: true, opacity: 0.95, depthTest: false })); sasaran.renderOrder = 5; sasaran.visible = false; S.add(sasaran); const tk = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#fff6dc' }), 11); tk.frustumCulled = false; tk.visible = false; tk.renderOrder = 5; S.add(tk);
  /* Panah ke arah mana jorannya harus dimiringkan */
  const panah = P.grup(), bahanPanah = new THREE.MeshBasicMaterial({ color: '#ffd048', transparent: true, depthTest: false, side: THREE.DoubleSide }), mata3 = [0, 1, 2].map((i) => { const o = benda((m) => { const y = 0; m.bidang([[0, y, -0.17], [0.09, y, -0.17], [0.23, y, 0], [0.14, y, 0]], '#ffffff', 0); m.bidang([[0.14, y, 0], [0.23, y, 0], [0.09, y, 0.17], [0, y, 0.17]], '#ffffff', 0); }, { induk: panah, bahan: bahanPanah.clone(), bayang: false }); o.renderOrder = 6; o.position.x = i * 0.2; return o; }); panah.visible = false;
  /* Ikan. Yang masih di dalam air warnanya kebiruan. */
  const basah = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide, color: W('#eef8fa', '#c2ccf6'), emissive: W('#1a3a40', '#1c2450') }), kering = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), ikan = [];
  const buatIkan = (q) => { const g = P.grup(), badan = P.grup(g), ekor = P.grup(badan), a = benda((m) => I.ikanDepan(m, q.j), { induk: badan, bahan: basah }); let b = null; if (q.j !== 'sandal') { b = benda((m) => I.ikanEkor(m, q.j), { induk: ekor, bahan: basah }); ekor.position.z = I.SAMBUNG(q.j); } g.scale.setScalar(panjang(q.cm)); return { g, badan, ekor, a, b, y: -0.24, lompat: 9, t: 0 }; };
  const daun = []; const buatDaun = (t, i) => { const o = benda((m) => I.teratai(m, t.r, i % 2 === 0), { benih: 4 + i }); o.position.set(t.x, 0.02, t.z); o.rotation.y = i * 2.1; daun.push(o); };
  const serok = P.grup(); benda(I.serokan, { induk: serok }); serok.visible = false;
  /* Kucing kampung yang menunggu bagiannya */
  const kucing = P.grup(); benda(I.kucingBadan, { induk: kucing }); const kepala = P.grup(kucing), buntut = P.grup(kucing); benda(I.kucingKepala, { induk: kepala }); benda(I.kucingEkor, { induk: buntut }); kepala.position.set(0, 0.46, 0.07); buntut.position.set(0.02, 0.07, -0.17); kucing.position.set(-0.98, I.DEK, 0.5); const KC = { y: 0, v: 0, toleh: 0, tunduk: 0 };

  /* Jari */
  const jari = new Map(), layar = () => min(P.ukuran.L, P.ukuran.T), tegak = () => P.ukuran.T > P.ukuran.L; let waktu = 0, pasang = -1, lemparNanti = false, sentak = 0, gulung = 0, pegangJoran = 0, sudut = P2, sudutTuju = null;
  const pusatGulungan = () => ({ x: P.ukuran.L / 2, y: P.ukuran.T - (tegak() ? 186 : 92), r: tegak() ? min(84, P.ukuran.L * 0.21) : 66 }), hadapGul = V();
  /** Tarikan jari waktu melempar: ke bawah makin jauh, ke samping membelok. Jarak tariknya dipendekkan kalau jarinya mulai di dekat tepi bawah. */
  const tarikan = (j) => ({ kuat: jepit((j.y - j.y0) / max(80, min(layar() * 0.44, P.ukuran.T - j.y0 - 26)), 0, 1), miring: jepit((j.x - j.x0) / (layar() * 0.3), -1, 1) });
  const J = {
    turun(id, x, y, sentuh, k) {
      const l = k.langkah, j = { x, y, x0: x, y0: y, t0: waktu, naik: sentuh ? 30 : 0, laju: lajuJari(), pindah: 0, apa: null }; j.laju.tambah(waktu, x, y);
      if (l === 'umpan' && !k.beres) { const i = UMPAN.findIndex((_, i) => P.yangKena(x, y, [[1, V(LETAK_UMPAN[i].x, 0.5, LETAK_UMPAN[i].z), 62]])); if (i >= 0) { j.apa = 'umpan'; j.i = i; } } else if (l === 'lempar' && k.terbang < 0) j.apa = 'lempar'; else if (l === 'tunggu') j.apa = 'joran';
      else if (l === 'tarik') { const g = pusatGulungan(); if (hypot(x - g.x, y - g.y) < g.r * 1.9 && !J.pegang('gulung')) { j.apa = 'gulung'; j.putar = putaran(g.x, g.y, 9); j.putar(x, y); } else j.apa = 'miring'; } else if (l === 'serok' && !k.beres) j.apa = 'serok';
      if (!j.apa) return null; jari.set(id, j); return j.apa;
    },
    geser(id, x, y) {
      const j = jari.get(id); if (!j) return; j.pindah += hypot(x - j.x, y - j.y); j.x = x; j.y = y; j.laju.tambah(waktu, x, y);
      if (j.apa === 'gulung') { const g = pusatGulungan(), d = j.putar(x, y); if (hypot(x - g.x, y - g.y) < g.r * 2.1) { gulung += abs(d); sudutTuju = P2 - atan2(y - g.y, x - g.x); } }
      if (j.apa === 'joran') { const v = j.laju.laju(waktu); if (v.y < -layar() * 0.85 && j.y0 - y > layar() * 0.05 && !j.sudah) { sentak = min(1.4, -v.y / layar() / 2); j.sudah = true; } else if (v.y > -layar() * 0.2) { j.sudah = false; j.y0 = max(j.y0, y); if (y > j.y0 - 4) j.y0 = y; } }
    },
    naik(id, k, batal) {
      const j = jari.get(id); jari.delete(id); if (!j || batal) return; const cepat = waktu - j.t0 < 0.3 && j.pindah < 14;
      if (j.apa === 'umpan') { const s = seret[j.i], p = P.kePiksel(kail.position); if (cepat || hypot(p.x - j.x, p.y - j.y + j.naik) < 95 || j.y < p.y + 60) { s.t = 0; s.dari.copy(s.g.visible ? s.g.position : LETAK_UMPAN[j.i]); s.g.visible = true; } }
      // Waktu pelampungnya tenggelam, ketukan biasa juga dianggap menyentak.
      if (j.apa === 'lempar') lemparNanti = true; if (j.apa === 'joran' && cepat && k.sambar >= 0) sentak = 0.7;
    },
    lepas() { jari.clear(); gulung = sentak = 0; lemparNanti = false; sudutTuju = null; }, get ada() { return jari.size > 0; }, pegang: (nama) => [...jari.values()].some((j) => j.apa === nama),
  };
  /** Mengubah yang dipegang jari jadi masukan aturan. */
  function masukan(k) {
    const m = {}, l = k.langkah; if (pasang >= 0) { m.pasang = pasang; pasang = -1; } if (l === 'lempar') { for (const j of jari.values()) if (j.apa === 'lempar') m.bidik = tarikan(j); if (lemparNanti) { m.lempar = true; lemparNanti = false; } }
    if (l === 'tunggu') { if (sentak) { m.sentak = sentak; sentak = 0; } for (const j of jari.values()) if (j.apa === 'joran') { const v = abs(j.laju.laju(waktu).x) / layar(); if (v > 0.12) m.goyang = min(1, v * 1.1); } }
    if (l === 'tarik') {
      // Di HP yang lambat, putaran yang menumpuk dibagi ke beberapa langkah supaya tidak ada yang hilang.
      const g = min(gulung, 0.3); gulung = min(gulung - g, 0.9); m.gulung = g; let mau = 0; for (const j of jari.values()) mau = jepit((j.x - (j.apa === 'gulung' ? pusatGulungan().x : j.x0)) / (layar() * (j.apa === 'gulung' ? 0.3 : 0.16)), -1, 1) || mau; pegangJoran += (mau - pegangJoran) * 0.13; m.joran = abs(pegangJoran) < 0.28 ? 0 : jepit(pegangJoran * 1.25, -1, 1);
    }
    if (l === 'serok') for (const j of jari.values()) if (j.apa === 'serok') { const p = P.diBidang(j.x, j.y - j.naik, 0); if (p) m.serok = { x: p.x, z: p.z }; } return m;
  }

  /* Satu gambar */
  const D = { naik: 0.6, belok: 0, vn: 0, vb: 0, ujung: V(0, 1.4, -0.6), vu: V(), pangkal: V(), besar: 0.4, pelY: 0, pelV: 0, ayun: 0, vAyun: 0, lemparT: 9, jejak: 0, gelembung: 0, t: 0, putusT: -1, tunjuk: 0, pinggir: 0, serokP: V(0.9, 0.4, 0.4), jadiT: 0, gulLama: 0 }, bahu = [V(), V()], bawahLayar = (x) => { const a = V(x, -1.25, 0.5).unproject(P.kam).sub(P.kam.position).normalize(); return a.multiplyScalar(P.kam.position.length() * 0.62).add(P.kam.position); }, arah = V(), t1 = V(), t2 = V(), t3 = V(), tengah = V();
  function gambar(dt, k, layarnya) {
    waktu += dt; D.t += dt; const l = k.langkah, main = layarnya === 'main', q = k.ikan[k.kail], hasil = !main; while (ikan.length < k.ikan.length) ikan.push(buatIkan(k.ikan[ikan.length])); if (!daun.length) k.teratai.forEach(buatDaun);
    /* Air */
    for (let i = 0; i < titikAir.count; i++) { const x = asal[i * 3], z = asal[i * 3 + 2]; let y = 0.022 * sin(x * 1.9 + D.t * 1.3) + 0.02 * sin(z * 2.3 - D.t * 1.05 + x * 0.7) + 0.012 * sin((x + z) * 3.7 + D.t * 2); for (const c of cincin) if (c.t > 0 && c.t < c.lama) { const d = hypot(x - c.x, z - c.z), r = (c.t / c.lama) * c.besar * 1.5; if (abs(d - r) < 0.6) y += 0.07 * c.kuat * cos((d - r) * 5) * (1 - c.t / c.lama); } titikAir.array[i * 3 + 1] = y; } titikAir.needsUpdate = true;
    for (const c of cincin) { c.t += dt; const u = c.t / c.lama; c.o.visible = u > 0 && u < 1; if (c.o.visible) { const s = c.besar * (0.15 + 0.85 * (1 - (1 - u) ** 2)); c.o.position.set(c.x, 0.05, c.z); c.o.scale.set(s, 1, s); c.o.material.opacity = c.kuat * (1 - u) ** 1.3; } } daun.forEach((o, i) => { o.position.y = 0.025 + 0.014 * sin(D.t * 1.4 + i * 2); o.rotation.z = 0.03 * sin(D.t * 1.1 + i); });
    for (let i = 0; i < 22; i++) { const u = D.t * (0.5 + (i % 5) * 0.09) + i * 1.7, n = Math.floor(u / PI), x = ((((i * 37 + n * 53) % 97) / 97) - 0.5) * 7, z = 0.2 - (((i * 61 + n * 29) % 89) / 89) * 7, s = max(0, sin(u)) ** 3 * (siang > 0.5 ? 0.035 : 0.028); Q.setFromAxisAngle(KY, i); kilau.setMatrixAt(i, Mx.compose(A.set(x + (siang > 0.5 ? 0 : sin(D.t * 0.9 + i) * 0.4), siang > 0.5 ? 0.05 : 0.55 + 0.35 * sin(u * 1.7 + i), z), Q, B.set(s * 1.6, s * 0.5 + (siang > 0.5 ? 0 : s * 0.5), s))); } kilau.instanceMatrix.needsUpdate = true;

    /* Ikan */
    k.ikan.forEach((q, i) => {
      const o = ikan[i], kena = i === k.kail, serong = sin(q.ayun); if (hasil && layarnya === 'dapat' && kena) return; o.lompat += dt; if (hasil && kena) { o.t += dt; q.z -= dt * 2.4; q.arah = PI; q.ayun += dt * 24; }
      let y = -0.15 - (i % 3) * 0.04 + 0.02 * sin(D.t + i), miring = 0; if (i === k.calon) y = -0.12; if (q.j === 'sandal') y = kena ? -0.02 : -0.13 + 0.02 * sin(D.t * 1.3); if (kena && !hasil) y = q.j === 'sandal' ? 0.02 : l === 'serok' ? -0.05 : -0.03; if (hasil && kena) y = -0.1 - o.t * 0.4;
      o.y += (y - o.y) * min(1, dt * 6); const u = o.lompat / 0.72, Y = u < 1 && kena ? o.y + sin(u * PI) * 0.62 : o.y; if (u < 1 && kena) miring = -cos(u * PI) * 1.0; if (kena && u >= 1 && o.lompat - dt < 0.72 && main) { ciprat(q.x, q.z, 1); P.guncang(0.12); }
      if (l === 'serok' && kena && k.beres) { const e = min(1, k.beres / 0.7); o.g.position.set(campur(q.x, D.serokP.x, min(1, e * 3)), D.serokP.y - 0.06, campur(q.z, D.serokP.z, min(1, e * 3))); o.g.rotation.set(0, q.arah + e * 2, sin(D.t * 30) * 0.25); } else { o.g.position.set(q.x, Y, q.z); o.g.rotation.set(miring, q.arah, 0); }
      o.badan.rotation.y = -serong * 0.09; o.ekor.rotation.y = serong * (0.3 + q.laju * 0.25); if (q.j === 'sandal') { o.badan.rotation.y = D.t * 0.2; o.badan.rotation.z = 0.12 * sin(D.t * 1.2); } const b = kena && !hasil ? kering : basah; o.a.material = b; if (o.b) o.b.material = b;
    });
    if (main && l === 'tarik' && q && (D.jejak -= dt) < 0) { D.jejak = k.fase === 'lari' ? 0.09 : 0.24; const lari = k.fase === 'lari'; if (ikan[k.kail].lompat > 0.7) { const p = panjang(q.cm) * 0.45, ex = q.x - sin(q.arah) * p, ez = q.z - cos(q.arah) * p; riak(ex, ez, { besar: lari ? 0.4 : 0.28, lama: 0.7, kuat: lari ? 0.5 : 0.3 }); if (lari) P.percik.tabur([ex, 0.03, ez], { n: 3, warna: ['#ffffff', '#c8effa'], kuat: 0.7, naik: 1.5, besar: 0.035, lama: 0.5, lantai: -0.2, arah: [-k.arah * 0.8, 0, 0] }); } }
    if (main && l === 'serok' && (D.jejak -= dt) < 0) { D.jejak = 0.3; riak(q.x, q.z, { besar: 0.42, lama: 0.7, kuat: 0.35 }); }

    /* Joran: pangkalnya di bawah layar, ujungnya melengkung ke arah ikan. */
    const alat = main && l !== 'umpan' && l !== 'serok'; batang.o.visible = alat; gul.visible = alat; const g = pusatGulungan(), tarikNya = l === 'tarik'; D.besar += ((tarikNya ? 1 : 0.42) - D.besar) * min(1, dt * 7); tengah.copy(P.diBidang(campur(P.ukuran.L * (tegak() ? 0.74 : 0.62), g.x, (D.besar - 0.42) / 0.58), campur(P.ukuran.T - (tegak() ? 92 : 46), g.y, (D.besar - 0.42) / 0.58), 1.05) || tengah); const pixel = hypot(P.kePiksel(t1.set(tengah.x + 1, tengah.y, tengah.z)).x - P.kePiksel(tengah).x, 0) || 100; gul.position.copy(tengah); gul.scale.setScalar(((g.r * 0.93) / pixel) * D.besar); gul.rotation.x = P2 - 0.84;
    if (sudutTuju !== null && J.pegang('gulung')) { let e = sudutTuju - sudut; e = atan2(sin(e), cos(e)); sudut += e * min(1, dt * 30); } else sudut -= (k.gulungan - D.gulLama) * 1; if (tarikNya && k.fase === 'lari' && !J.pegang('gulung')) sudut += dt * 9; D.gulLama = k.gulungan; piring.rotation.y = sudut;
    let naik = 0.52, belok = 0; if (l === 'lempar') { const b = k.bidik; belok = -0.12; if (b) { naik = 0.52 + b.kuat * 1.45; belok += b.miring * 0.35; } if (k.terbang >= 0) { naik = campur(0.05, 0.42, k.terbang); belok = -0.2 + (k.tuju?.x || 0) * 0.18; } } if (l === 'tunggu') { naik = 0.4 + k.goyang * 0.07 * sin(D.t * 14) + (k.beres ? 0.5 : 0); belok = -0.18 + k.goyang * 0.05 * sin(D.t * 13); } if (tarikNya) { naik = 0.72 + 0.1 * k.tegang; belok = 0.17 + k.joran * 0.66 + k.x * 0.06; } if (D.lemparT < 0.35) naik += 0.75 * (1 - D.lemparT / 0.35); D.lemparT += dt;
    ayunkan(dt, (h) => { D.vn += ((naik - D.naik) * 190 - D.vn * 19) * h; D.naik += D.vn * h; D.vb += ((belok - D.belok) * 150 - D.vb * 18) * h; D.belok += D.vb * h; }); D.pangkal.copy(tengah); arah.set(sin(D.belok) * cos(D.naik), sin(D.naik), -cos(D.belok) * cos(D.naik));

    /* Pelampung, kail, dan umpannya */
    const gantung = l === 'umpan' || (l === 'lempar' && k.terbang < 0); ayunkan(dt, (h) => { D.pelV += ((0 - D.pelY) * 130 - D.pelV * 9) * h; D.pelY += D.pelV * h; }); let ps = 0.95; pel.rotation.set(0, 0, 0);
    if (l === 'umpan') { const o = sin(D.t * 1.5) * 0.05; kail.position.copy(GANTUNG); kail.position.x += o; kail.position.y += D.pelY; pel.position.set(GANTUNG.x + o * 0.6, GANTUNG.y + 0.72 + D.pelY, GANTUNG.z); kail.scale.setScalar(1.05); ps = 1.25; }
    else if (gantung) { t1.copy(D.ujung); pel.position.set(t1.x + sin(D.t * 2.2) * 0.04 - D.vb * 0.03, t1.y - 0.42, t1.z); kail.position.set(pel.position.x - D.vb * 0.03, pel.position.y - 0.38, pel.position.z); kail.scale.setScalar(0.62); }
    else if (l === 'lempar') { const e = k.terbang; pel.position.set(campur(D.awal.x, k.tuju.x, e), campur(D.awal.y, 0.05, e) + sin(e * PI) * 1.25, campur(D.awal.z, k.tuju.z, e)); pel.rotation.set(-e * 7, 0, e * 4); kail.position.copy(pel.position).add(t1.set(0, -0.2 - 0.12 * e, 0.16)); kail.scale.setScalar(0.62); }
    else if (l === 'tunggu') { const tenggelam = k.sambar >= 0 ? min(1, k.sambar * 9) : 0; pel.position.set(k.apung.x + k.goyang * 0.05 * sin(D.t * 13) + tenggelam * 0.05 * sin(D.t * 21), 0.03 + 0.016 * sin(D.t * 2.1) + D.pelY - tenggelam * 0.2, k.apung.z); pel.rotation.set(D.pelY * 2 - tenggelam * 0.5, 0, k.goyang * 0.4 * sin(D.t * 13) + tenggelam * 0.4 * sin(D.t * 17)); kail.position.set(k.apung.x, -0.42, k.apung.z); kail.scale.setScalar(0.5); }
    else if (q) { const p = panjang(q.cm) * 0.5; t1.set(q.x + sin(q.arah) * p, ikan[k.kail].g.position.y + 0.03, q.z + cos(q.arah) * p); kail.position.copy(t1).add(t2.set(0, -0.1, 0)); kail.scale.setScalar(0.42); const e = V().copy(D.ujung).sub(t1); pel.position.copy(t1).addScaledVector(e, min(0.5, 0.34 / (e.length() || 1))); pel.rotation.set(0.6, 0, k.joran * 0.8); ps = 0.75; } pel.scale.setScalar(ps); pel.visible = main || layarnya === 'lepas'; if (layarnya === 'lepas') { pel.position.set(0.25, 0.02 + 0.02 * sin(D.t * 2), -0.75); pel.rotation.set(0, 0, 1.2); } kail.visible = main && !(q && l !== 'umpan'); diKail.forEach((o, i) => { o.visible = k.umpan === i && !k.selesai && !(l === 'tunggu' && k.beres); });

    /* Ujung joran melentur menurut tegangnya senar. */
    { const tegang = tarikNya ? min(1.2, k.tegang) : l === 'lempar' && k.bidik ? 0.1 : 0.12; t1.copy(D.pangkal).addScaledVector(arah, JORAN); t2.copy(pel.position).sub(t1); const j = t2.length() || 1; t1.addScaledVector(t2, (tegang * 0.62) / j + (tarikNya ? 0.05 * sin(D.t * 38) * max(0, k.tegang - 0.75) : 0) / j); D.ujung.lerp(t1, min(1, dt * 26)); t3.copy(D.pangkal).addScaledVector(arah, JORAN * 0.62); const a = D.pangkal, b = t3, c = D.ujung; batang.isi((u, v) => v.set((1 - u) ** 2 * a.x + 2 * u * (1 - u) * b.x + u * u * c.x, (1 - u) ** 2 * a.y + 2 * u * (1 - u) * b.y + u * u * c.y, (1 - u) ** 2 * a.z + 2 * u * (1 - u) * b.z + u * u * c.z), (u) => campur(0.052, 0.014, u)); }
    /* Senar: kendur melorot, tegang lurus dan memerah. */
    { senar.o.visible = main; const dari = l === 'umpan' || l === 'serok' ? t3.set(l === 'serok' ? q.x * 0.4 + 0.3 : 0.35, 3.8, l === 'serok' ? 0.9 : 0.35) : D.ujung, u0 = pel.position, melorot = l === 'tunggu' ? 0.34 : tarikNya ? max(0, 0.55 - k.tegang) * 0.9 : l === 'lempar' && k.terbang >= 0 ? 0.25 : 0, bawah = main && !q && l !== 'tunggu' ? kail.position : null, ke2 = q && !hasil ? t1.copy(kail.position).setY(kail.position.y + 0.1) : bawah ? t1.copy(bawah).setY(bawah.y + 0.38 * kail.scale.y) : null, gt = tarikNya ? 0.012 * max(0, k.tegang - 0.5) * sin(D.t * 70) : 0, n = ke2 ? 0.8 : 1;
      senar.isi((u, v) => { if (u <= n) { const e = u / n; v.lerpVectors(dari, u0, e); v.y -= melorot * 4 * e * (1 - e) * 0.7; v.x += gt * sin(e * PI); } else v.lerpVectors(u0, ke2, (u - n) / (1 - n)); }, () => 0.0085); bahanSenar.color.set('#ffffff').lerp(C('#ff3a2a'), tarikNya ? min(1, k.aus * 1.3 + max(0, k.tegang - 0.88) * 1.6) : 0); }

    /* Umpan yang diseret atau melompat ke kail */
    D.pinggir += ((l === 'umpan' ? 0 : 1) - D.pinggir) * min(1, dt * 7); seret.forEach((s, i) => { const o = wadah[i]; o.visible = D.pinggir < 0.97; o.position.z = LETAK_UMPAN[i].z + D.pinggir * 2.8; o.position.y = LETAK_UMPAN[i].y + (l === 'umpan' && !k.beres ? max(0, sin(D.t * 2.6 - i * 0.8)) ** 6 * 0.06 : 0); let dipegang = null; for (const j of jari.values()) if (j.apa === 'umpan' && j.i === i) dipegang = j; if (dipegang && dipegang.pindah > 8) { const p = P.diBidang(dipegang.x, dipegang.y - dipegang.naik, 0.75); if (p) { if (!s.g.visible) s.g.position.copy(LETAK_UMPAN[i]); s.g.visible = true; s.g.position.lerp(p, min(1, dt * 26)); s.g.rotation.z = sin(D.t * 18) * 0.12; } } else if (s.t >= 0) { s.t = min(1, s.t + dt * 3.6); s.g.position.lerpVectors(s.dari, t1.copy(kail.position).add(t2.set(0.05, 0, 0.02)), s.t); s.g.position.y += sin(s.t * PI) * 0.35; if (s.t >= 1) { s.t = -1; s.g.visible = false; pasang = i; } } else s.g.visible = false; });

    /* Tujuan lemparan */
    const b = main && l === 'lempar' && k.bidik && k.bidik.kuat > LEMPAR.min ? k.bidik : null, tj = b ? jatuhDi(b) : k.terbang >= 0 ? k.tuju : null; sasaran.visible = !!tj && main; tk.visible = !!b; if (tj) { const kena = k.teratai.some((t) => hypot(t.x - tj.x, t.z - tj.z) < t.r + 0.03), s = 1 + 0.12 * sin(D.t * 9); sasaran.position.set(tj.x, 0.07, tj.z); sasaran.scale.set(s, 1, s); sasaran.material.color.set(kena ? '#ff5a4a' : '#ffd048'); if (b) { for (let i = 0; i < 11; i++) { const e = ((i + (D.t * 1.6) % 1) / 11); tk.setMatrixAt(i, Mx.compose(A.set(campur(D.ujung.x, tj.x, e), campur(D.ujung.y, 0.05, e) + sin(e * PI) * 1.1, campur(D.ujung.z, tj.z, e)), Q.identity(), B.setScalar(0.034 * (1 - 0.35 * e)))); } tk.instanceMatrix.needsUpdate = true; } }
    /* Panah penunjuk miring */
    const perlu = main && tarikNya && q?.j !== 'sandal' && (k.fase === 'lari' || k.fase === 'ancang'); D.tunjuk += ((perlu ? 1 : 0) - D.tunjuk) * min(1, dt * 12); panah.visible = D.tunjuk > 0.03; if (panah.visible) { const s = -k.arah, tahan = k.joran * k.arah < -0.3; panah.position.set(q.x + s * 0.5, 0.3, q.z + 0.05); panah.scale.set(s * 1.25 * D.tunjuk, 1, 1.25 * D.tunjuk); mata3.forEach((o, i) => { o.material.opacity = 0.35 + 0.65 * max(0, sin(D.t * 11 - i * 1.1)); o.material.color.set(tahan ? '#7fee8a' : '#ffd048'); }); }

    /* Serokan */
    serok.visible = main && l === 'serok'; if (serok.visible) { const s = k.serok, e = k.beres ? min(1, k.beres / 0.7) : 0; if (k.beres) t1.set(campur(k.x, 0, e), campur(-0.08, 1.0, e * e), campur(-k.d, 0.3, e)); else if (s) t1.set(s.x, -0.04, s.z); else t1.set(0.72, 0.3 + 0.03 * sin(D.t * 2.4), -0.25); D.serokP.lerp(t1, min(1, dt * (k.beres ? 14 : 20))); serok.position.copy(D.serokP); serok.rotation.set(-0.12, 0.2, 0); serok.scale.setScalar(1.08); } else D.serokP.set(0.9, 0.6, 0.6);

    /* Hasil: ikannya diangkat ke depan kamera. */
    const pamer = layarnya === 'dapat' && q; if (pamer) { D.jadiT += dt; const o = ikan[k.kail], e = min(1, D.jadiT * 2.6), p = q.j === 'sandal' ? 0.95 : 0.85 + q.cm * 0.0085, kejut = exp(-D.jadiT * 0.55) * (sin(D.jadiT * 5) > 0.2 ? 1 : 0.15); o.a.material = kering; if (o.b) o.b.material = kering; o.g.scale.setScalar(p * (0.6 + 0.4 * e)); o.g.position.set(q.j === 'sandal' ? 0 : -0.04, 1.14 + (1 - e) * 0.5 + 0.015 * sin(D.t * 2), 0.6); o.g.rotation.set(0, 0, 0); o.badan.rotation.set(q.j === 'sandal' ? 1.15 : 0, q.j === 'sandal' ? 0.15 * sin(D.t * 1.6) : P2 + 0.16 * sin(D.t * 1.3), 0); if (q.j === 'sandal') o.badan.rotation.z = 0.5; else { o.ekor.rotation.y = sin(D.jadiT * 21) * 0.5 * kejut; o.g.rotation.z = sin(D.jadiT * 21 + 1) * 0.05 * kejut + 0.08; } }

    /* Kedua tangan */
    const kanan = { ada: false, p: V(), g: V(0, 1, 0) }, kiri = { ada: false, p: V(), g: V(0, 1, 0) }; if (alat) { if (!tarikNya) { kanan.ada = true; kanan.p.copy(D.pangkal).addScaledVector(arah, 0.3); kanan.g.copy(arah); } if (tarikNya) { kanan.ada = true; kanan.p.set(0, 0.86, 0.72).applyAxisAngle(KY, sudut); kanan.p.applyEuler(gul.rotation).multiplyScalar(gul.scale.x).add(gul.position); } } if (serok.visible) { kanan.ada = true; kanan.p.set(0, 0.34, 1.5).applyEuler(serok.rotation).multiplyScalar(1.08).add(serok.position); kanan.g.set(0, 0.25, 1); }
    if (pamer) { const p = (q.j === 'sandal' ? 0.95 : 0.85 + q.cm * 0.0085) * 0.5; kiri.ada = true; kiri.p.set(-p * (p > 0.52 ? 0.5 : 0.18), 0.93, 0.6); kiri.g.set(1, 0, 0.1); if (p > 0.52) { kanan.ada = true; kanan.p.set(p * 0.42, 0.93, 0.6); kanan.g.set(1, 0, -0.1); } }
    P.tangan[0].gambar(dt, kiri.ada, kiri.p, pamer ? bahu[0].copy(bawahLayar(tegak() ? -0.55 : -0.42)) : bahu[0].copy(P.bahu(-1)), kiri.g, 34); P.tangan[1].gambar(dt, kanan.ada, kanan.p, pamer ? bahu[1].copy(bawahLayar(tegak() ? 0.45 : 0.02)) : bahu[1].copy(P.bahu(1)), kanan.g, 34);

    /* Kucing: menoleh ke yang menarik, melompat waktu ada ikan, dan menunduk kalau lepas. */
    ayunkan(dt, (h) => { KC.v -= 9 * h; KC.y += KC.v * h; if (KC.y < 0) { KC.y = 0; KC.v = 0; } }); const lihat = pamer ? t1.set(0, 1.1, 0.6) : hasil ? t1.set(0.2, 0.3, 2) : q ? t1.set(q.x, 0, q.z) : l === 'umpan' ? t1.set(0.3, 0.4, 1.4) : l === 'lempar' ? pel.position : k.calon >= 0 ? t1.set(k.ikan[k.calon].x, 0, k.ikan[k.calon].z) : t1.set(k.apung.x, 0, k.apung.z), menoleh = atan2(lihat.x - kucing.position.x, lihat.z - kucing.position.z), hadap = pamer ? 0.9 : hasil ? 0.35 : l === 'umpan' ? 0.5 : 2.55; let e = hadap - kucing.rotation.y; kucing.rotation.y += e * min(1, dt * 5); e = menoleh - kucing.rotation.y; e = atan2(sin(e), cos(e)); KC.toleh += (jepit(e, -1.1, 1.1) - KC.toleh) * min(1, dt * 7); KC.tunduk += ((pamer ? -0.42 : layarnya === 'lepas' ? 0.34 : 0.08) - KC.tunduk) * min(1, dt * 5); kepala.rotation.set(KC.tunduk + 0.03 * sin(D.t * 2.1), KC.toleh, 0.05 * sin(D.t * 0.9)); buntut.rotation.set(0, 0, sin(D.t * (pamer ? 7 : 1.8)) * 0.35); kucing.position.y = I.DEK + KC.y; kucing.scale.set(1 + KC.y * 0.05, 1 + KC.y * 0.25, 1);
  }

  /* Kejadian dari aturan jadi gerak dan percikan */
  function kejadian(e, k) {
    const j = e.jenis, a = k.apung, lompatKucing = (v) => { if (KC.y < 0.02) KC.v = v; }; if (j === 'pasangUmpan') { D.pelV = 2.2; const w = [['#e0776e', '#f7a8a0'], ['#62b548', '#8fd884'], ['#8a5a2c', '#c98f4a']][e.i]; P.percik.tabur(kail.position, { n: 7, warna: w, besar: 0.03, lantai: I.DEK }); }
    if (j === 'lemparKail') { D.awal = pel.position.clone(); lompatKucing(1.2); } if (j === 'plung') { ciprat(e.x, e.z, 0.75); D.pelY = -0.16; D.pelV = 1.6; } if (j === 'nyangkut') { P.percik.tabur([e.x, 0.05, e.z], { n: 8, warna: ['#54b85a', '#8fd884', '#ff9fc4'], naik: 1.6, lantai: 0 }); riak(e.x, e.z); }
    if (j === 'cium') { D.pelV = -1.5; riak(e.x, e.z, { besar: 0.28, lama: 0.9, kuat: 0.55 }); } if (j === 'sambar') { ciprat(a.x, a.z, 0.5); lompatKucing(1.6); } if (j === 'umpanHabis') { D.pelV = 1.8; riak(a.x, a.z); } if (j === 'kecepatan' || j === 'sentakKosong') { D.lemparT = 0; D.pelV = 1.5; ciprat(a.x, a.z, 0.3); }
    if (j === 'kena') { D.lemparT = 0; ciprat(a.x, a.z, 1); lompatKucing(2.6); } if (j === 'lari' && e.lompat && k.ikan[k.kail]) { ikan[k.kail].lompat = 0; const q = k.ikan[k.kail]; ciprat(q.x, q.z, 0.9); } if (j === 'celup') { const s = k.serok; ciprat(s.x, s.z, 0.35); } if (j === 'luput') riak(D.serokP.x, D.serokP.z);
    if (j === 'terserok') { const q = k.ikan[k.kail]; ciprat(q.x, q.z, 1.2); lompatKucing(3); } if (j === 'kabur') { const q = k.ikan[k.kail]; ciprat(q.x, q.z, 1); } if (j === 'senarPutus' || j === 'ikanLepas') { const q = k.ikan[k.kail]; ciprat(q.x, q.z, 1); } if (j === 'selesai') tk.visible = sasaran.visible = false;
    // Kameranya mengikuti pelampung supaya ikannya kelihatan dari dekat.
    if (j === 'langkah' && e.langkah === 'tunggu') { const x = a.x * 0.62, z = a.z * 0.75 - 0.35; BIDIK.tunggu.ke = [x, 0, z]; BIDIK.tunggu.datar.ke = [x * 0.6, 0, z + 0.1]; }
  }
  /** Gerakan yang ditirukan jari hantu. */
  function petunjuk(nama, k) {
    const { L, T } = P.ukuran, g = pusatGulungan(), di = (x, y, t = 0) => P.diBidang(x, y, t); if (nama === 'pasang') return { jenis: 'seret', di: V(LETAK_UMPAN[1].x, 0.5, LETAK_UMPAN[1].z), ke: V(0, 0.85, -0.12) }; if (nama === 'lempar') return { jenis: 'seret', di: di(L / 2, T * (tegak() ? 0.62 : 0.5)), ke: di(L / 2, T * (tegak() ? 0.62 : 0.5) + min(layar() * 0.34, T * 0.3)) };
    if (nama === 'sentak') return { jenis: 'sentil', di: di(L / 2, T * 0.72) }; if (nama === 'pancing') return { jenis: 'seret', di: di(L * 0.42, T * 0.74), ke: di(L * 0.62, T * 0.74) }; if (nama === 'gulung') return { jenis: 'putar', di: tengah, r: gul.scale.x * 0.72 };
    if (nama === 'lawanKiri' || nama === 'lawanKanan') return { jenis: 'seret', di: tengah, ke: di(g.x + (nama === 'lawanKiri' ? -1 : 1) * layar() * 0.34, g.y, tengah.y) }; if (nama === 'serok') return { jenis: 'seret', di: V(0.72, 0.1, 0.1), ke: V(k.x, 0, -k.d) }; return null;
  }
  return { gambar, kejadian, jari: J, masukan, BIDIK, petunjuk, D, AIR };
}
