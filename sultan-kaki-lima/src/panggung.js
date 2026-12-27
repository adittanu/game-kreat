// Menggambar permainan: kamera, lapak, pemain, truk, koin, dan cuaca. Tidak tahu aturan main; semua perintahnya datang dari main.js.
import * as THREE from 'three';
import { gerak, jatuh, luncur, lurus, mental, rem, tunggu } from './gerak.js'; import { buatDunia, guncangan, kejar, lintasan, pegas, serpihan } from './pegas.js';
import { balok, irisan, kerucut, tabung } from './bentuk.js'; import { MAKANAN } from './makanan.js'; import { PEMAIN, gajah, orang, semut } from './tokoh.js';
import { JX, JZ, buatAlas, buatLapak, buatLatar, pasangCahaya, rakitan, samping, sinar, sirene, tempat, truk } from './pasar.js'; import { PAPAN } from './papan.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), PI = Math.PI, SUDUT_PANDANG = 28, campur = (a, b, k) => a + (b - a) * k;
const TENANG = matchMedia('(prefers-reduced-motion: reduce)').matches;

export function buatPanggung(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.NeutralToneMapping; r.toneMappingExposure = 1.12;
  const S = new THREE.Scene(), cam = new THREE.PerspectiveCamera(SUDUT_PANDANG, 1, 0.5, 80), cahaya = pasangCahaya(S), latar = buatLatar(), alas = buatAlas(); S.add(latar.grup, alas.jaring); S.fog = new THREE.Fog('#14424a', 27, 37);
  { const k = document.createElement('canvas'); k.width = 4; k.height = 256; const c = k.getContext('2d'), g = c.createLinearGradient(0, 0, 0, 256); for (const [a, w] of [[0, '#0f2f3d'], [0.3, '#1f4f63'], [0.5, '#8a5a78'], [0.66, '#ff9a68'], [0.8, '#ffc98a']]) g.addColorStop(a, w); c.fillStyle = g; c.fillRect(0, 0, 4, 256); S.background = new THREE.CanvasTexture(k); S.background.colorSpace = THREE.SRGBColorSpace; }

  // Semua yang bergoyang dan jatuh. goyang: geseran kamera waktu terguncang, dalam piksel.
  const dunia = buatDunia(), goncang = guncangan(), dekat = dunia.tambah(pegas({ kaku: 90, redam: 0.7, batas: 0.06 })); let goyang = [0, 0, 0], tergeser = false;

  // ---------- Potret untuk tampilan, dibuat sekali saat halaman dibuka ----------
  function potret(o, tinggi, y, warna = null, u = 156) {
    r.setPixelRatio(1); r.setSize(u, u, false); const s = new THREE.Scene(), l = new THREE.DirectionalLight('#fff0d8', 2.2), c = new THREE.OrthographicCamera(-tinggi / 2, tinggi / 2, tinggi / 2, -tinggi / 2, 0.1, 20); s.background = warna && new THREE.Color(warna); r.setClearColor(0, 0); l.position.set(-2, 4, 4); s.add(o, new THREE.HemisphereLight('#ffffff', '#b98a8a', 2.3), l); c.position.set(0, y, 8); r.render(s, c); return r.domElement.toDataURL();
  }
  const miring = (f, a, opsi) => { const o = rakitan(f, {}, opsi); o.rotation.x = a; return o; };
  const gambar = {
    muka: PEMAIN.map((p, i) => potret(miring(p.buat, 0.12), 0.9, [0.95, 0.88, 0.84, 0.92][i], p.warna)),
    makanan: Object.fromEntries(Object.entries(MAKANAN).map(([n, f]) => [n, potret(miring(f, 0.5, { bayangan: false }), 1.35, 0.38)])),
    suit: { gajah: potret(miring(gajah, 0.3), 1.55, 0.5), orang: potret(miring(orang, 0.25), 1.25, 0.5), semut: potret(miring(semut, 0.35), 1.5, 0.45) },
  };

  // ---------- Ukuran layar dan kamera ----------
  let W = 0, H = 0, tajam = Math.min(devicePixelRatio || 1, 2), sela = { atas: 0, bawah: 0, kiri: 0, kanan: 0 }, sudut = 'judul';
  // titik: yang harus muat di layar. tunduk: kemiringan kamera, bisa dua angka supaya layar pendek memakai sudut yang lebih landai.
  const LIHAT = {
    judul: { titik: [V(-1.02, -0.05, 5.4), V(1.02, -0.05, 5.4), V(0, 2.35, 5.4)], tunduk: [0.13], kabut: ['#75557a', 13, 34] },
    hasil: { titik: [V(-1.2, -0.05, 5.2), V(1.2, -0.05, 5.2), V(0, 2.2, 5.4)], tunduk: [0.13], kabut: ['#75557a', 13, 34] },
    papan: { titik: [V(-2.8, 0, 4.36), V(2.8, 0, 4.36), V(-2.85, 1.25, 3.2), V(2.85, 1.25, 3.2), V(-2.6, 1.75, -3.7), V(2.6, 1.75, -3.7)], tunduk: [0.9, 0.7], kabut: ['#14424a', 27, 39] },
    razia: { titik: [V(-3.42, 0, 4.9), V(3.42, 0, 4.9), V(-3.42, 1.1, -4.4), V(3.42, 1.1, -4.4)], tunduk: [0.9, 0.72], kabut: ['#132f4a', 29, 44] },
  };
  const TOKOH_BESAR = ['judul', 'hasil'], kini = { pos: V(0, 2, 12), arah: new THREE.Quaternion(), ox: 0, oy: 0, dekat: 9, jauh: 27, warna: new THREE.Color('#75557a') }; let tujuan = null, pindahan = 0;
  function hitung(nama) {
    const { titik, tunduk, kabut } = LIHAT[nama], lebar = W - sela.kiri - sela.kanan, tinggi = H - sela.atas - sela.bawah, f = H / 2 / Math.tan((SUDUT_PANDANG * PI) / 360), pusat = titik.reduce((a, b) => a.add(b), V()).multiplyScalar(1 / titik.length); let baik = null;
    for (const a of tunduk) {
      const d = V(0, Math.sin(a), Math.cos(a)), atas = V(0, Math.cos(a), -Math.sin(a)); let dekat = 2, jauh = 70, kotak;
      const ukur = (D) => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const p of titik) { const v = p.clone().sub(pusat), z = D - v.dot(d); if (z < 0.6) return null; const x = (v.x / z) * f, y = (-v.dot(atas) / z) * f; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; };
      for (let i = 0; i < 26; i++) { const D = (dekat + jauh) / 2; kotak = ukur(D); if (!kotak || kotak[1] - kotak[0] > lebar || kotak[3] - kotak[2] > tinggi) dekat = D; else jauh = D; } kotak = ukur(jauh);
      const isi = kotak[1] - kotak[0]; if (!baik || isi > baik.isi * 1.06) baik = { isi, pos: pusat.clone().addScaledVector(d, jauh), ox: (kotak[0] + kotak[1]) / 2 - (sela.kiri + lebar / 2 - W / 2), oy: (kotak[2] + kotak[3]) / 2 - (sela.atas + tinggi / 2 - H / 2), pusat, D: jauh };
    }
    const m = new THREE.Matrix4().lookAt(baik.pos, baik.pusat, V(0, 1, 0)); return { pos: baik.pos, arah: new THREE.Quaternion().setFromRotationMatrix(m), ox: baik.ox, oy: baik.oy, dekat: kabut[1] * Math.max(1, TOKOH_BESAR.includes(nama) ? 1 : baik.D / 24), jauh: kabut[2] * Math.max(1, TOKOH_BESAR.includes(nama) ? 1 : baik.D / 24), warna: new THREE.Color(kabut[0]) };
  }
  function pakai(k) { cam.position.copy(k.pos); cam.quaternion.copy(k.arah); if (goyang[2]) cam.rotateZ(goyang[2]); cam.zoom = 1 + dekat.tampil; cam.setViewOffset(W, H, k.ox + goyang[0], k.oy + goyang[1], W, H); cam.updateMatrixWorld(); S.fog.color.copy(k.warna); S.fog.near = k.dekat; S.fog.far = k.jauh; }
  // Guncangan ditambahkan di atas letak kamera yang sebenarnya (kini), jadi kameranya selalu kembali tepat ke tempatnya.
  function guncangKamera(detik) { goncang.maju(detik); const ada = goncang.isi > 0 || dekat.tampil !== 0; if (!ada && !tergeser) return; const [x, y, z] = goncang.geser, k = Math.min(W, H) * 0.024; goyang = [x * k, y * k, z * 0.012]; tergeser = ada; pakai(kini); }
  function lihat(nama, lama = 0.8) {
    sudut = nama; tujuan = hitung(nama); if (!lama || TENANG) { Object.assign(kini, tujuan); pakai(kini); return Promise.resolve(); }
    const a = { ...kini, pos: kini.pos.clone(), arah: kini.arah.clone(), warna: kini.warna.clone() }, b = tujuan, ini = ++pindahan;
    return gerak(lama, (k) => { if (ini !== pindahan) return; kini.pos = a.pos.clone().lerp(b.pos, k); kini.arah = a.arah.clone().slerp(b.arah, k); kini.warna = a.warna.clone().lerp(b.warna, k); for (const x of ['ox', 'oy', 'dekat', 'jauh']) kini[x] = campur(a[x], b[x], k); pakai(kini); });
  }
  function ukur(baru) { if (baru) sela = baru; W = innerWidth; H = innerHeight; cam.aspect = W / H; r.setPixelRatio(tajam); r.setSize(W, H, false); pindahan++; lihat(sudut, 0); }
  const kerja = V(), layar = (v) => { kerja.copy(v).project(cam); return [(kerja.x * 0.5 + 0.5) * W + goyang[0], (0.5 - kerja.y * 0.5) * H + goyang[1]]; };
  // Kotak yang paling dekat dengan sentuhan, atau -1 kalau sentuhannya jauh dari papan.
  function kotakDi(px, py) { let baik = -1, jarak = Infinity; const [a] = layar(V(0, 0, 0)), [b] = layar(V(JX, 0, 0)); PAPAN.forEach((p, n) => { const [x, z] = tempat(n), [X, Y] = layar(V(x, 0.45, z)), d = Math.hypot(X - px, Y - py); if (d < jarak) { jarak = d; baik = n; } }); return jarak < (b - a) * 0.75 ? baik : -1; }

  // ---------- Lapak ----------
  // goyang: miring ke kiri dan kanan. tekan: gepeng atau melar. sibuk: letaknya sedang diatur animasi lain, jadi pegasnya tidak ikut campur.
  const buang = (o) => { if (!o) return; S.remove(o); o.traverse((x) => x.geometry?.dispose()); }, kotak = PAPAN.map(() => ({ o: null, sinar: null, kunci: '', tingkat: 0, sibuk: false, goyang: dunia.tambah(pegas({ kaku: 230, redam: 0.15, batas: 0.24 })), tekan: dunia.tambah(pegas({ kaku: 430, redam: 0.27, batas: 0.66 })) }));
  const TANAH = ['#e8c49a', '#fff1d6', '#d9b083'], debu = (x, z, n = 6, kuat = 0.55) => serpih(V(x, 0.14, z), TANAH, n, kuat);
  function tegakkan(n) { const k = kotak[n], [x, z] = tempat(n); k.goyang.taruh(); k.tekan.taruh(); k.sibuk = false; if (k.o) { k.o.position.set(x, 0.08, z); k.o.rotation.set(0, 0, 0); k.o.scale.setScalar(1); } }
  const sentil = (n, kuat = 1, arah = 1) => { kotak[n].goyang.dorong(1.5 * kuat * arah); }, tekan = (n, kuat = 1) => { kotak[n].tekan.dorong(-5 * kuat); };
  // tiba(): dipanggil waktu lapaknya menyentuh tanah atau selesai berganti kelas.
  function lapak(n, tingkat, warna, { muncul = false, tiba } = {}) {
    const k = kotak[n], kunci = `${tingkat}${tingkat ? warna : ''}`; if (k.kunci === kunci && k.o) { k.o.visible = true; return Promise.resolve(); } const naik = k.tingkat > 0 && tingkat > k.tingkat; buang(k.o); k.kunci = kunci; k.tingkat = tingkat; const o = k.o = buatLapak(n, tingkat, warna); tegakkan(n); S.add(o); bayang = true;
    const [x, z] = tempat(n); if (tingkat && !k.sinar) S.add((k.sinar = sinar(x, z + 0.2, 0.9, '#ffb14a', 0.42))); if (k.sinar) { k.sinar.visible = !!tingkat; k.sinar.scale.setScalar(0.8 + tingkat * 0.14); }
    if (!muncul) return Promise.resolve(); const meriah = [warna, '#fff1d6', '#ffd23c'];
    // Naik kelas: lapak yang baru mengembang dari yang lama. Lapak pertama: gerobaknya dijatuhkan dari atas, dan tetangganya ikut bergoyang.
    if (naik) { k.tekan.taruh(-0.6); serpih(V(x, 0.5, z), meriah, tingkat > 2 ? 26 : 14, tingkat > 2 ? 1.25 : 1); tiba?.(); return tunggu(0.42); }
    const L = lintasan({ turun: 1.7, lama: 0.3, pantul: 0.2, kali: 1 }); o.position.y = 1.78;
    return luncur(L, (t) => { o.position.y = 1.78 + L.tinggi(t); }, (ke) => { if (ke) return; if (k.o === o) tekan(n, 1.5); for (const j of [1, 19]) sentil((n + j) % 20, 0.45, j === 1 ? 1 : -1); debu(x, z, 7, 0.7); serpih(V(x, 0.4, z), meriah, 6); tiba?.(); });
  }
  // Pemiliknya kabur: gerobaknya didorong ke tengah lapangan sampai hilang, lalu kembali di ronde berikutnya.
  async function kabur(n) { const k = kotak[n], o = k.o, [x, z] = tempat(n), t = V(-Math.sign(x) * 1.5, 0, -Math.sign(z) * 1.2); if (!o) return; tegakkan(n); k.sibuk = true; for (let i = 0; i < 2; i++) debu(x, z, 5, 0.9); await gerak(0.62, (a) => { o.position.set(x + t.x * a, 0.08 + Math.abs(Math.sin(a * PI * 4)) * 0.1, z + t.z * a); o.rotation.z = Math.sin(a * PI * 6) * 0.1; o.scale.setScalar(1 - 0.95 * a); }, jatuh); o.visible = false; if (k.sinar) k.sinar.visible = false; }
  function balik(n) { const k = kotak[n], o = k.o; if (!o || o.visible) return Promise.resolve(); tegakkan(n); k.sibuk = true; o.visible = true; if (k.sinar) k.sinar.visible = true; return gerak(0.35, (a) => o.scale.setScalar(a), mental).then(() => { if (k.o === o) tegakkan(n); }); }
  // Lapak yang sedang bersembunyi, untuk pemain yang baru masuk di tengah permainan.
  function sembunyikan(n) { const k = kotak[n]; if (k.o) k.o.visible = false; if (k.sinar) k.sinar.visible = false; }
  // Dilempar ke bak truk. Baknya ikut turun waktu ketiban.
  async function angkut(n, tiba) {
    const k = kotak[n], o = k.o; if (!o) return; tegakkan(n); k.sibuk = true; const a = o.position.clone(), b = mobil.g.position.clone().setY(0.8), L = lintasan({ naik: 1.7, turun: a.y - b.y, lama: 0.62, kali: 0 }); debu(a.x, a.z, 8, 0.9);
    await luncur(L, (t) => { const m = t / L.lama; o.position.set(campur(a.x, b.x, m), a.y + L.tinggi(t), campur(a.z, b.z, m)); o.scale.setScalar(1 - 0.7 * m); o.rotation.set(m * 1.6, m * 5, m * 1.1); }, () => { mobil.per.dorong(-2.6); serpih(b, TANAH, 12, 0.9); tiba?.(); }); lapak(n, 0);
  }
  // Mengembalikan semuanya ke tempatnya, untuk permainan yang ditinggal di tengah animasi.
  function rapikan() { PAPAN.forEach((_, n) => tegakkan(n)); panah.visible = false; goncang.kosong(); dekat.taruh(); }

  // ---------- Pemain ----------
  let pion = [];
  const berdiri = (n, u) => { const [x, z] = tempat(n), s = samping(n), [a, b] = s ? [[-s * 0.42, 0.3], [-s * 0.42, -0.16], [-s * 0.02, 0.44], [-s * 0.82, 0.1]][u] : [[-0.23, 0.32], [0.24, 0.32], [-0.23, -0.08], [0.24, -0.08]][u]; return V(x + a, 0.085, z + b); };
  const susun = () => { const isi = {}; return pion.map((p) => berdiri(p.di, (isi[p.di] = (isi[p.di] ?? -1) + 1))); };
  function pasangPemain(tokoh, di = []) {
    for (const p of pion) { buang(p.g); buang(p.sinar); dunia.buang(p.tekan); }
    pion = tokoh.map((t, i) => { const g = new THREE.Group(), badan = rakitan(PEMAIN[t].buat); badan.rotation.x = -0.42; badan.scale.setScalar(0.76); g.add(badan); const s = sinar(0, 0, 0.5, PEMAIN[t].warna, 0.6, 0.1); S.add(g, s); return { g, badan, sinar: s, di: di[i] ?? 0, sibuk: false, fase: Math.random() * 6, arah: 0, putar: 0, regang: 0, tekan: dunia.tambah(pegas({ kaku: 400, redam: 0.3, batas: 0.4 })) }; }); susun().forEach((v, i) => pion[i].g.position.copy(v)); bayang = true;
  }
  // hentak: seberapa gepeng badannya waktu mendarat.
  async function loncat(p, ke, lama, tinggi, hentak = 1.6) { const a = p.g.position.clone(); p.arah = Math.max(-0.7, Math.min(0.7, (ke.x - a.x) * 1.2)); await gerak(lama, (k) => { p.g.position.lerpVectors(a, ke, k); p.g.position.y += 4 * k * (1 - k) * tinggi; p.regang = 0.48 * k * (1 - k); }, lurus); p.regang = 0; p.tekan.dorong(-hentak); }
  // daftar: [{ siapa, dari, ke, terbang }]. injak(siapa, kotak, terakhir) dipanggil di tiap kotak yang dilewati.
  async function jalan(daftar, injak) {
    for (const d of daftar) pion[d.siapa].di = d.ke; const akhir = susun();
    await Promise.all(daftar.map(async (d) => { const p = pion[d.siapa]; p.sibuk = true; await tunggu(0.001 + d.siapa * 0.05); const mendarat = (n) => debu(akhir[d.siapa].x, akhir[d.siapa].z, n, 0.4); if (d.terbang) { await loncat(p, akhir[d.siapa], 0.9, 2.4, 5); mendarat(9); injak?.(d.siapa, d.ke, true); } else for (let n = d.dari; n !== d.ke; ) { n = (n + 1) % 20; const terakhir = n === d.ke; await loncat(p, terakhir ? akhir[d.siapa] : berdiri(n, 0), terakhir ? 0.23 : 0.19, terakhir ? 0.44 : 0.3, terakhir ? 3.4 : 1.6); if (terakhir) mendarat(4); injak?.(d.siapa, n, terakhir); } p.sibuk = false; })); await geser(akhir);
  }
  const geser = (akhir) => Promise.all(pion.map((p, i) => (p.g.position.distanceTo(akhir[i]) > 0.02 ? loncat(p, akhir[i], 0.18, 0.1) : null)));
  async function gembira(i) { const p = pion[i]; for (let n = 0; n < 2; n++) await loncat(p, p.g.position.clone(), 0.24, 0.32); }

  // ---------- Koin, serpihan, dan hujan ----------
  const uang = new THREE.InstancedMesh(tabung(1, 1, 1, 9).g.clone(), new THREE.MeshLambertMaterial({ color: '#ffd23c', emissive: '#8a5a00' }), 60), kosong = new THREE.Matrix4().makeScale(0, 0, 0), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); let giliranKoin = 0; uang.frustumCulled = false; for (let i = 0; i < 60; i++) uang.setMatrixAt(i, kosong); S.add(uang);
  // tiba(i): dipanggil tiap satu koin sampai.
  function koin(dari, ke, n = 4, lama = 0.5, tiba) { return Promise.all(Array.from({ length: Math.min(n, 12) }, async (_, i) => { const id = giliranKoin++ % 60, a = dari.clone().add(V((Math.random() - 0.5) * 0.3, 0, (Math.random() - 0.5) * 0.3)); await tunggu(0.001 + i * 0.045); await gerak(lama, (k) => { const p = a.clone().lerp(ke, k); p.y += 3 * k * (1 - k); M.compose(p, Q.setFromEuler(E.set(PI / 2 + k * 2, k * 9 + i, 0)), V(0.11, 0.035, 0.11)); uang.setMatrixAt(id, M); uang.instanceMatrix.needsUpdate = true; }); uang.setMatrixAt(id, kosong); uang.instanceMatrix.needsUpdate = true; tiba?.(i); })); }
  const JS = 110, keping = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(1), new THREE.MeshLambertMaterial({ emissive: '#444444' }), JS), butir = dunia.tambah(serpihan({ banyak: JS })); let berserakan = false; keping.frustumCulled = false; for (let i = 0; i < JS; i++) { keping.setMatrixAt(i, kosong); keping.setColorAt(i, new THREE.Color('#fff')); } S.add(keping);
  function serpih(p, warna, n = 12, kuat = 1) { for (let i = 0; i < n; i++) { const a = Math.random() * PI * 2, k = (0.6 + Math.random()) * kuat, id = butir.lempar([p.x, p.y, p.z], [Math.cos(a) * k, (1.6 + Math.random() * 2) * Math.min(1.2, 0.4 + kuat * 0.6), Math.sin(a) * k], 0.7 + Math.random() * 0.5, 0.035 + Math.random() * 0.04, Math.random() * 6); keping.setColorAt(id, new THREE.Color(warna[i % warna.length])); } keping.instanceColor.needsUpdate = true; }
  const TETES = 150, titikHujan = new Float32Array(TETES * 6), dataHujan = Array.from({ length: TETES }, () => [(Math.random() - 0.5) * 9, Math.random() * 6, (Math.random() - 0.5) * 12]), gHujan = new THREE.BufferGeometry(); gHujan.setAttribute('position', new THREE.BufferAttribute(titikHujan, 3)); const hujan = new THREE.LineSegments(gHujan, new THREE.LineBasicMaterial({ color: '#cfe8ff', transparent: true, opacity: 0.55 })); hujan.frustumCulled = false; hujan.visible = false; S.add(hujan);

  // ---------- Truk razia ----------
  const LX = 3.02, LZ = 4.78, mobil = { g: new THREE.Group(), lampu: sirene.map((f) => rakitan(f)), pancar: [sinar(0, 0, 1.8, '#ff2b4a', 0.75, 0.11), sinar(0, 0, 1.8, '#2b6bff', 0.8, 0.11)], jarak: 0, badan: new THREE.Group(), per: dunia.tambah(pegas({ kaku: 260, redam: 0.24, batas: 0.16 })), angguk: dunia.tambah(pegas({ kaku: 120, redam: 0.26, batas: 0.13 })), dari: V(), tempuh: 0 }; mobil.badan.add(rakitan(truk), ...mobil.lampu); mobil.g.add(mobil.badan); mobil.g.scale.setScalar(1); mobil.g.visible = false; S.add(mobil.g, ...mobil.pancar); for (const p of mobil.pancar) p.visible = false;
  // Jalan truk mengelilingi papan. s = 0 di tengah sisi depan, lalu berputar ke kanan, belakang, dan kiri.
  const KELILING = 4 * (LX + LZ), HENTI = [0, LX + LZ, 2 * (LX + LZ), 3 * (LX + LZ)];
  function diJalan(s) { s = ((s % KELILING) + KELILING) % KELILING; if (s < LX) return [s, LZ, 0]; s -= LX; if (s < 2 * LZ) return [LX, LZ - s, PI / 2]; s -= 2 * LZ; if (s < 2 * LX) return [LX - s, -LZ, PI]; s -= 2 * LX; if (s < 2 * LZ) return [-LX, -LZ + s, PI * 1.5]; return [-LX + s - 2 * LZ, LZ, PI * 2]; }
  function taruhTruk(s) { mobil.jarak = s; const [x0, z0] = diJalan(s - 0.55), [x1, z1] = diJalan(s + 0.55), x = (x0 + x1) / 2, z = (z0 + z1) / 2; mobil.g.position.set(x, 0.02, z); mobil.g.rotation.y = Math.atan2(-(z1 - z0), x1 - x0); }
  // Waktu direm, moncongnya menukik dulu.
  const direm = () => { mobil.angguk.dorong(-1.15); mobil.per.dorong(-0.7); debu(mobil.g.position.x, mobil.g.position.z, 9, 0.9); };
  async function trukDatang(sisi) { mobil.g.visible = true; for (const p of mobil.pancar) p.visible = true; const a = 0; if (sisi === 0) await gerak(1, (k) => { taruhTruk(0); mobil.g.position.x = -9 + 9 * k; mobil.g.rotation.y = 0; }, rem); else await gerak(0.8 + sisi * 0.35, (k) => { const s = -7 + (HENTI[sisi] + 7) * k; taruhTruk(Math.max(s, a)); if (s < 0) { mobil.g.position.set(s, 0.02, LZ); mobil.g.rotation.y = 0; } }, rem); mobil.sisi = sisi; direm(); }
  async function trukPindah(sisi) { const a = mobil.jarak, b = HENTI[sisi] + (HENTI[sisi] < a ? KELILING : 0); await gerak(0.35 + (b - a) * 0.055, (k) => taruhTruk(campur(a, b, k)), rem); direm(); }
  async function trukPergi() { const p = mobil.g.position.clone(), [x, z] = [p.x, p.z], ke = V(Math.abs(x) > 2 ? Math.sign(x) * 9 : x + 9, 0.02, Math.abs(x) > 2 ? z : z), arah = Math.atan2(-(ke.z - z), ke.x - x), dari = mobil.g.rotation.y; let beda = ((arah - dari + PI * 3) % (PI * 2)) - PI; await gerak(0.7, (k) => { mobil.g.position.lerpVectors(p, ke, k); mobil.g.rotation.y = dari + beda * Math.min(1, k * 4); }, jatuh); mobil.g.visible = false; for (const q of mobil.pancar) q.visible = false; }

  function trukHilang() { mobil.g.visible = false; for (const q of mobil.pancar) q.visible = false; }

  // ---------- Penanda dan suasana ----------
  let tanda = []; const bingkai = (warna) => rakitan((k) => { for (const [a, b, w, d] of [[0, -1, 1, 0], [0, 1, 1, 0], [-1, 0, 0, 1], [1, 0, 0, 1]]) k.tambah(balok(w ? JX + 0.02 : 0.08, 0.07, d ? JZ + 0.02 : 0.08), warna, { x: (a * JX) / 2, z: (b * JZ) / 2 }, { nyala: true }); });
  function tandai(daftar) { tanda.forEach(buang); tanda = []; for (const [n, warna] of daftar) { const [x, z] = tempat(n), o = bingkai(warna), s = sinar(x, z, 0.9, warna, 0.2, 0.1); o.position.set(x, 0.11, z); S.add(o, s); tanda.push(o, s); } }
  // Panah kecil di atas kepala pemilik layar, supaya orangnya cepat ketemu waktu dia harus memilih.
  const panah = rakitan((k) => k.tambah(kerucut(0.13, 0.2, 5), '#fff1d6', { rx: PI, y: 0.2 }, { nyala: true, belang: 0 }).tambah(kerucut(0.175, 0.25, 5), '#3a1d2e', { rx: PI, y: 0.225, z: -0.06 }, { nyala: true, belang: 0 }), {}, { bayangan: false }); panah.visible = false; S.add(panah);
  const bintang = rakitan((k) => { const t = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * PI * 2 + PI / 2, j = i % 2 ? 0.14 : 0.32; t.push([Math.cos(a) * j, Math.sin(a) * j]); } k.tambah(irisan(t, 0.1), '#ffd23c', {}, { nyala: true }); }), kilau = sinar(0, 0, 1, '#ffd23c', 0.6, 0.12); bintang.visible = kilau.visible = false; S.add(bintang, kilau);
  function viral(n) { bintang.visible = kilau.visible = n !== null; if (n === null) return; const [x, z] = tempat(n); bintang.position.set(x + samping(n) * 0.12, 2.25, z - 0.2); kilau.position.set(x, 0.12, z + 0.1); }
  const SUASANA = { biasa: [2, 2.5, '#c3c6ff', '#ffc18a'], hujan: [1.75, 1.3, '#a9c4f0', '#b9cdf5'], razia: [1.6, 2, '#8f9cff', '#ffb48a'], ramai: [2.15, 2.8, '#e3b8ff', '#ffb06a'], sorot: [2.5, 2.5, '#e4e2ff', '#ffe6c8'] };
  function suasana(nama) { const [a, b, c, d] = SUASANA[nama], { langit: l, matahari: m } = cahaya, a0 = l.intensity, b0 = m.intensity, c0 = l.color.clone(), d0 = m.color.clone(), c1 = new THREE.Color(c), d1 = new THREE.Color(d); hujan.visible = nama === 'hujan'; gerak(0.6, (k) => { l.intensity = campur(a0, a, k); m.intensity = campur(b0, b, k); l.color.lerpColors(c0, c1, k); m.color.lerpColors(d0, d1, k); }); }

  // ---------- Tokoh besar di layar judul dan layar hasil ----------
  let pajangan = [], pesta = false;
  function pajang(daftar) { pajangan.forEach((p) => buang(p.o)); pajangan = daftar.map((t, i) => { const o = rakitan(PEMAIN[t].buat, {}, { bayangan: true }), [x, z, s] = (daftar.length === 2 ? [[0.52, 5.3, 0.98], [-0.52, 5.3, 0.98]] : daftar.length > 1 ? [[0, 5.4, 1.12], [-0.86, 5.1, 0.82], [0.86, 5.1, 0.82], [0.5, 4.5, 0.76]] : [[0, 5.4, 1.12]])[i]; o.position.set(x, 0, z); o.scale.setScalar(s); S.add(o); return { o, s }; }); bayang = true; }

  // ---------- Satu bingkai gambar ----------
  let t = 0, bayang = true, hitungan = 0, lambat = 0;
  // dt: waktu sungguhan, berhenti saat dijeda. d: waktu permainan, ikut dipercepat dan ditahan. asli: untuk guncangan, yang harus selalu mereda.
  function gambarkan(dt, d, sibuk, asli = dt) {
    t += dt; latar.hidup(TENANG ? 0 : t); dunia.maju(d); guncangKamera(asli); let gerakan = false;
    for (const k of kotak) { if (!k.o || k.sibuk || (k.diam && k.goyang.tidur && k.tekan.tidur)) continue; const e = k.tekan.tampil; k.o.rotation.z = k.goyang.tampil; k.o.scale.set(1 - e * 0.4, 1 + e, 1 - e * 0.4); k.diam = k.goyang.tidur && k.tekan.tidur; gerakan = true; }
    for (const p of pion) { p.sinar.position.set(p.g.position.x, 0.1, p.g.position.z); const e = 1 + p.regang + p.tekan.tampil + (p.sibuk ? 0 : Math.sin(t * 3.2 + p.fase) * 0.018), l = 0.76 / Math.sqrt(e); p.badan.scale.set(l, 0.76 * e, l); p.badan.rotation.y = p.putar = kejar(p.putar, p.sibuk ? p.arah : 0, p.sibuk ? 20 : 6, d); gerakan ||= !p.tekan.tidur; }
    pajangan.forEach((p, i) => { const e = Math.sin(t * 3 + i); p.o.scale.set(p.s, p.s * (1 + e * 0.015), p.s); if (pesta && !i) { p.o.position.y = Math.abs(Math.sin(t * 5)) * 0.22; p.o.rotation.y = Math.sin(t * 2.5) * 0.35; } else p.o.rotation.y = Math.sin(t * 0.9 + i) * 0.12; });
    if (pesta && Math.random() < dt * 9) serpih(V((Math.random() - 0.5) * 2.4, 2.2, 5 + Math.random()), ['#ff5d6c', '#ffd23c', '#4fe0d0', '#8a6bff'], 3, 0.6);
    if (!butir.tidur || berserakan) { berserakan = !butir.tidur; for (let i = 0; i < JS; i++) { const [x, y, z, a, u] = butir.di(i); keping.setMatrixAt(i, u ? M.compose(V(x, y, z), Q.setFromEuler(E.set(a, a * 0.7, 0)), V(u, u, u)) : kosong); } keping.instanceMatrix.needsUpdate = true; }
    if (hujan.visible) { dataHujan.forEach((d, i) => { d[1] -= dt * 9; if (d[1] < 0) { d[1] = 6; d[0] = (Math.random() - 0.5) * 9; } titikHujan.set([d[0], d[1], d[2], d[0] + 0.05, d[1] + 0.32, d[2]], i * 6); }); gHujan.attributes.position.needsUpdate = true; }
    if (mobil.g.visible) { const p = mobil.g.position, l = p.distanceTo(mobil.dari); mobil.dari.copy(p); mobil.tempuh += l < 2 ? l : 0; if (mobil.tempuh > 0.85) { mobil.tempuh = 0; mobil.per.dorong(0.55); debu(p.x, p.z, 2, 0.5); } mobil.badan.position.y = mobil.per.tampil; mobil.badan.rotation.z = mobil.angguk.tampil; gerakan = true; } else if (!mobil.per.tidur || !mobil.angguk.tidur) { mobil.per.taruh(); mobil.angguk.taruh(); }
    if (mobil.g.visible) { const kedip = Math.floor(t * 5) % 2; mobil.lampu.forEach((l, i) => { l.visible = i === kedip; }); mobil.pancar.forEach((p, i) => { p.position.set(mobil.g.position.x, 0.11, mobil.g.position.z); p.material.opacity = i === kedip ? 0.8 : 0.15; }); }
    if (panah.visible && pion[0]) { const p = pion[0].g.position; panah.position.set(p.x, p.y + 1.12 + Math.abs(Math.sin(t * 4)) * 0.1, p.z - 0.42); }
    if (bintang.visible) { bintang.rotation.y = t * 2; bintang.position.y = 2.25 + Math.sin(t * 3) * 0.08; } tanda.forEach((o, i) => { if (i % 2 === 0) { const e = 1 + Math.sin(t * 6) * 0.025; o.scale.set(e, 1, e); } });
    if (sibuk || bayang || pesta || gerakan) { r.shadowMap.needsUpdate = true; bayang = false; } r.render(S, cam);
    // Kalau HP kewalahan, turunkan ketajaman dulu, lalu matikan bayangan.
    hitungan++; lambat += dt; if (hitungan >= 50) { if (lambat / hitungan > 0.024) { if (tajam > 1) { tajam = Math.max(1, tajam * 0.8); ukur(); } else if (cahaya.matahari.castShadow) cahaya.matahari.castShadow = false; else if (tajam > 0.7) { tajam = 0.7; ukur(); } } hitungan = lambat = 0; }
  }
  return {
    gambar, potret, lihat, ukur, layar, kotakDi, lapak, kabur, balik, sembunyikan, angkut, sentil, tekan, debu, rapikan, pasangPemain, jalan, gembira, koin, serpih, trukDatang, trukPindah, trukPergi, trukHilang, tandai, viral, suasana, pajang, gambarkan, tulis: alas.tulis, renderer: r,
    kamera: { guncang: (n) => goncang.tambah(n), dorong: (n) => dekat.dorong(0.85 * n) }, goncang, dunia, tenang: TENANG, dataLapak: (n) => kotak[n], tunjuk(ya) { panah.visible = ya; },
    pesta(ya) { pesta = ya; }, kepala: (i) => pion[i].g.position.clone().add(V(0, 0.85, -0.3)), atasLapak: (n) => { const [x, z] = tempat(n); return V(x + samping(n) * 0.12, 1.2, z - 0.2); }, atasTruk: () => mobil.g.position.clone().setY(1.1), titik: V, get tajam() { return tajam; }, get pion() { return pion; }, get sudut() { return sudut; },
    tampilkanPapan(ya) { for (const p of pion) p.g.visible = p.sinar.visible = ya; },
  };
}
