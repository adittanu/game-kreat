// Adegan 3D yang hidup: para hantu, tumpukan kartu, kartu yang beterbangan, kamera, dan suasana lampu.
// Modul ini tidak tahu aturan main. main.js menyuruhnya memperagakan kejadian satu per satu.
import * as THREE from 'three';
import { RINCI, TEPI, acak } from './bentuk.js';
import { buatJelangkung, buatKunti, buatPoci, buatTuyul, buatWowo, tekstur } from './hantu.js';
import { LETAK, MEJA, buatCahaya, buatTumpukan, kartu3D } from './panggung.js';
import { TEMPAT } from './tempat.js';
import { kanvas } from './muka.js';
import { antara, haluskan, keluar, masuk, melempar, membal, membanting } from './gerak.js';
import { bandul, buatDunia, guncangan, lonjak, pegas } from './pegas.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), jepit = (x, a, b) => Math.min(b, Math.max(a, x));
// Tiga kursi yang kelihatan: 1 di kiri, 2 di belakang, 3 di kanan. letak [x, z]: [di layar HP tegak, di layar lebar].
const KURSI = { 1: { putar: [0.4, 0.55], letak: [[-0.98, -0.78], [-1.42, -0.62]] }, 2: { putar: [0, 0], letak: [[0, -2.05], [0, -1.95]] }, 3: { putar: [-0.4, -0.5], letak: [[0.98, -0.78], [1.42, -0.62]] } };
// Siapa pun bisa duduk di mana pun, jadi tiap hantu punya dua ukuran: di kursi samping dan di kursi belakang. kepala: tinggi pusat kepalanya. nama: tinggi papan namanya di kursi samping. geser: menjauh dari tengah meja [ke luar, ke belakang].
const TUBUH = {
  kunti: { kepala: 1.85, samping: { skala: 0.8, y: 0.16, nama: 2.25 }, belakang: { skala: 0.98, y: 0.1 } },
  wowo: { kepala: 1.76, samping: { skala: 0.7, y: 0.06, nama: 2.02, geser: [0.14, -0.36] }, belakang: { skala: 1.1, y: 0 } },
  poci: { kepala: 1.5, samping: { skala: 0.82, y: 0, nama: 2.07 }, belakang: { skala: 1.1, y: 0 } },
  tuyul: { kepala: 1.44, samping: { skala: 0.84, y: 0, nama: 2.1 }, belakang: { skala: 1.2, y: 0 } },
};
const DUDUK = ['kunti', 'wowo', 'poci'];   // susunan waktu lawan bot
// Mbak Kunti di depan muka pemain, dari yang jauh (4) sampai yang menempel (1), lalu saat mengagetkan (0). [x, y, z, skala, miring]
const DI_MUKA = { 4: [0.62, 0.36, -2.2, 0.56, 0.3], 3: [0.5, 0.34, -1.85, 0.6, 0.3], 2: [0.35, 0.3, -1.62, 0.64, 0.3], 1: [0.2, 0.26, -1.42, 0.66, 0.28], 0: [0.0, 0.05, -1.02, 0.7, 0.06] };
// Mbak Kunti di samping hantu lain. Letak kepalanya dihitung dari kepala yang ditempeli [x, y, z], lalu skala, putar, miring.
const DI_KURSI = { 1: [0.32, 1.13, -0.52, 0.64, -0.15, 0.3], 2: [-0.86, 0.4, 0.55, 0.62, 0.25, -0.34], 3: [-0.32, 1.13, -0.52, 0.64, 0.15, -0.3] }, RUMAH = -1;   // RUMAH: di kursinya sendiri
const POSE = { y: 0, condong: 0, putar: 0, miring: 0, besar: 1, gepeng: 0, tengok: 0, tunduk: 0, melayang: 0, pusing: 0 };

export function buatAdegan(el, jam, { rinci = 0.7, halus = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 0.5, 0.1, 40), cahaya = buatCahaya(), tumpukan = buatTumpukan(), T = tumpukan.userData, C = cahaya.userData; s.background = new THREE.Color('#140f2e'); s.fog = new THREE.Fog('#2b2160', 6, 13); s.add(cam, cahaya, tumpukan); cam.add(C.senter); C.senter.position.set(-0.45, -0.3, -0.7);
  const jel = buatJelangkung(); jel.visible = false; jel.scale.setScalar(0.82); s.add(jel);
  // orang: semua hantu yang sudah dibuat. Pose tiap hantu digerakkan oleh animasi, lalu ditambahkan ke gerak diamnya. duduk: nomor kursinya, atau 0 kalau tidak ikut (misalnya karena itu pemiliknya HP ini).
  // dunia: benda yang bergoyang menurut fisika, dihitung terpisah dari animasi. geser: kartu yang baru mendarat meluncur sedikit sebelum berhenti. kenyal: badan hantu yang gepeng lalu kembali.
  const dunia = buatDunia(), ayun = dunia.tambah(bandul()), cangkir = dunia.tambah(lonjak()), piring = dunia.tambah(lonjak({ pantul: 0.28 })), kartuNaik = dunia.tambah(lonjak({ pantul: 0.2 })), geser = Object.fromEntries(['x', 'z', 'r'].map((n) => [n, dunia.tambah(pegas({ kaku: 420, redam: 0.55, batas: 0.4 }))])), maju = dunia.tambah(pegas({ kaku: 150, redam: 0.5, batas: 0.4 })), G = guncangan();
  const orang = {}, kursi = { 1: '', 2: '', 3: '' }, O = (i) => orang[kursi[i]], U = (i) => O(i).u, pose = (i) => O(i).o;
  function panggil(id) {
    RINCI.v = id === 'kunti' ? 1 : rinci; const h = { kunti: buatKunti, wowo: buatWowo, poci: buatPoci, tuyul: buatTuyul }[id]({ kartu: 0 }), u = h.userData; s.add(h);   // Mbak Kunti dibuat lebih halus, karena mukanya bisa memenuhi layar
    return { id, h, u, o: { ...POSE }, kenyal: dunia.tambah(pegas({ kaku: 260, redam: 0.34, batas: 0.2 })), d: { kepala: u.kepala.rotation.clone(), badanY: u.badan.position.y, kartuY: u.kartu.position.y, tengok: 0, p: V(0, 0, 0) }, tubuh: TUBUH[id], duduk: 0 };
  }
  const ukuran = (q) => q.tubuh[q.duduk === 2 ? 'belakang' : 'samping'], putarnya = (i) => antara(...KURSI[i].putar, lebar);
  function susun(daftar) {
    for (const id of new Set(['kunti', ...daftar])) orang[id] ||= panggil(id); for (const q of Object.values(orang)) { q.duduk = daftar.indexOf(q.id) + 1; q.h.visible = q.duduk > 0; if (q.duduk) kursi[q.duduk] = q.id; }
    for (const i of [1, 2, 3]) O(i).d.p = letakKursi(i); kunti.sembunyi = kunti.di === RUMAH && !orang.kunti.duduk ? 1 : 0;
  }
  let tempat = null, lebar = 0, W = 1, H = 1, aktif = -1, bayangan = 0, W0 = null, muncul = 0, jamLalu = 0, barang = {}; const Q0 = new THREE.Quaternion(), arahKamera = V(0, 0, -1), qMiring = new THREE.Quaternion(), SUMBU = V(0, 0, 1), camDiam = new THREE.PerspectiveCamera();
  const suasana = { nempel: 0, gelap: 0, padam: 0, merah: 0 };

  // ---------- Benda kecil: sinar di belakang yang sedang giliran, aura kesurupan, asap, kelopak kembang ----------
  const bulat = (w0, w1) => tekstur(kanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, w0); g.addColorStop(0.5, w1); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const sprite = (map, opsi) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0, ...opsi })); q.visible = false; s.add(q); return q; };
  const sinar = sprite(bulat('rgba(255,214,140,.95)', 'rgba(255,170,90,.36)'), { blending: THREE.AdditiveBlending }), aura = sprite(bulat('rgba(190,255,120,.95)', 'rgba(150,60,230,.6)'), { blending: THREE.AdditiveBlending });
  const gumpal = bulat('rgba(236,228,255,.95)', 'rgba(196,182,240,.42)'), asap = Array.from({ length: 10 }, () => sprite(gumpal)); let asapKe = 0;
  const kelopak = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 7).scale(1, 0.62, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 70), acakK = acak(3); kelopak.visible = false; kelopak.frustumCulled = false; s.add(kelopak);
  { const w = ['#e0344a', '#ffcf4d', '#66d17e', '#79b4ff', '#fff4d4', '#ff8fc0']; for (let i = 0; i < 70; i++) kelopak.setColorAt(i, new THREE.Color(w[i % 6])); } const benihK = Array.from({ length: 70 }, () => [acakK(), acakK(), acakK(), acakK()]);
  // Percikan waktu kartu bergambar mendarat. Letaknya dihitung dari umurnya, jadi tidak tergantung laju gambar.
  const BANYAK = 48, percikan = new THREE.InstancedMesh(new THREE.CircleGeometry(0.021, 6), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, fog: false, toneMapped: false }), BANYAK), butir = Array.from({ length: BANYAK }, () => ({ mulai: -1e9, lama: 1, besar: 1, p: V(0, 0, 0), v: V(0, 0, 0) })); let butirKe = 0, percikHabis = 0; percikan.visible = false; percikan.frustumCulled = false; s.add(percikan); { const putih = new THREE.Color('#fff'); for (let i = 0; i < BANYAK; i++) percikan.setColorAt(i, putih); }
  const Mp = new THREE.Matrix4(), Qp = new THREE.Quaternion(), Pp = V(0, 0, 0), Sp = V(1, 1, 1), warnaP = new THREE.Color(), PUTIH = new THREE.Color('#fff4d4');
  function percik(p, warna, n = 10) { for (let i = 0; i < n; i++) { const b = butir[butirKe], a = (i / n) * Math.PI * 2 + Math.random() * 0.7, laju = 0.55 + Math.random() * 0.75; b.mulai = jam.t; b.lama = 380 + Math.random() * 300; b.besar = 0.55 + Math.random() * 0.6; b.p.copy(p).add(V(Math.cos(a) * 0.14, 0.02, Math.sin(a) * 0.14)); b.v.set(Math.cos(a) * laju, 1 + Math.random() * 1.1, Math.sin(a) * laju * 0.8); percikan.setColorAt(butirKe, warnaP.set(warna).lerp(PUTIH, Math.random() * 0.35)); butirKe = (butirKe + 1) % BANYAK; percikHabis = Math.max(percikHabis, b.mulai + b.lama); } percikan.instanceColor.needsUpdate = true; percikan.visible = true; }
  function gerakPercik() { if (!percikan.visible) return; Qp.copy(cam.quaternion); for (let i = 0; i < BANYAK; i++) { const b = butir[i], u = (jam.t - b.mulai) / b.lama, d = (jam.t - b.mulai) / 1000; if (u >= 1 || u < 0) Sp.setScalar(0); else { Sp.setScalar(b.besar * (1 - u) * (1.25 - 0.4 * u)); Pp.copy(b.p).addScaledVector(b.v, d); Pp.y -= 2.6 * d * d; } percikan.setMatrixAt(i, Mp.compose(Pp, Qp, Sp)); } percikan.instanceMatrix.needsUpdate = true; if (jam.t > percikHabis) percikan.visible = false; }
  const kolam = Array.from({ length: 12 }, () => { const k = kartu3D(); k.visible = false; k.scale.setScalar(0.3); s.add(k); return k; }); const pinjam = () => { const k = kolam.find((q) => !q.visible) || kolam[0]; k.visible = true; return k; };

  // ---------- Mbak Kunti bisa pindah tempat. Letaknya dihitung dari kepalanya. ----------
  // Kalau dia pemilik HP ini, dia tidak punya kursi, dan baru kelihatan waktu menempel ke orang lain.
  const kunti = { di: RUMAH, tingkat: 0, u: 1, dari: null, sembunyi: 0 }, TK = TUBUH.kunti.kepala, E = new THREE.Euler();
  function letakKunti(di, tingkat, ke) {
    if (di === 0) { const [x, y, z, k, m] = DI_MUKA[tingkat], tegak = 1 - lebar; ke.p.set(antara(x, x * 0.9 + (tingkat ? 0.45 : 0), lebar), y * antara(1, 0.3, lebar), z * antara(1, 1.18, lebar)); ke.q.setFromEuler(E.set(0.1, -0.22, m * (0.55 + 0.45 * tegak))); ke.k = k; ke.p.applyMatrix4(cam.matrixWorld); ke.q.premultiply(cam.quaternion); return ke; }
    if (di === RUMAH) { const q = orang.kunti, u = ukuran(q); ke.p.copy(q.duduk ? q.d.p : V(0, 0, -2.6)); ke.p.y += TK * u.skala; ke.q.setFromEuler(E.set(0, q.duduk ? putarnya(q.duduk) : 0, 0)); ke.k = u.skala; return ke; }
    const [x, y, z, k, p, m] = DI_KURSI[di], q = O(di), u = ukuran(q), [gx, gz] = u.geser || [0, 0]; ke.p.set(q.d.p.x - Math.sign(q.d.p.x) * gx + x, Math.min(2.42, u.y + q.tubuh.kepala * u.skala + y), q.d.p.z - gz + z); ke.q.setFromEuler(E.set(0, p, m)); ke.k = k; return ke;
  }
  const kosongT = () => ({ p: V(0, 0, 0), q: new THREE.Quaternion(), k: 1 }), A = kosongT(), B = kosongT();
  const mukaKunti = (di) => { orang.kunti.u.kartu.visible = di !== 0; orang.kunti.u.ekspresi(di === 0 ? 'melotot' : di > 0 ? 'senang' : 'biasa'); };
  // Menghilang dari tempat lama, lalu muncul di tempat baru.
  async function pindahKunti(di, tingkat = 0) {
    if (kunti.di === di) { if (kunti.tingkat === tingkat) return; const lama = kunti.tingkat; kunti.dari = [di, lama]; kunti.tingkat = tingkat; kunti.u = 0; await jam.gerak(tingkat === 0 && di === 0 ? 170 : 520, (u) => { kunti.u = u; }, tingkat === 0 ? keluar : haluskan); kunti.dari = null; return; }
    const ada = kunti.sembunyi < 1; await jam.gerak(ada ? 260 : 1, (u) => { kunti.sembunyi = ada ? u : 1; suasana.nempel = kunti.di === 0 ? 1 - u : suasana.nempel; }, masuk); kunti.di = di; kunti.tingkat = tingkat; mukaKunti(di); if (di === RUMAH && !orang.kunti.duduk) { kunti.sembunyi = 1; return; }
    await jam.gerak(420, (u, v) => { kunti.sembunyi = 1 - u; if (di === 0) suasana.nempel = v; }, membal);
  }

  // ---------- Ukuran layar dan kamera ----------
  // aman: { x0, y0, x1, y1 } bagian layar yang tidak tertutup kartu pemain dan tombol. Meja dan para hantu dipaskan ke situ.
  function atur(w, h, dpr, aman) {
    W = w; H = h; lebar = jepit((w / h - 0.62) / 0.7, 0, 1); r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = antara(54, 40, lebar); cam.clearViewOffset(); cam.updateProjectionMatrix();
    for (const i of [1, 2, 3]) O(i).d.p = letakKursi(i);
    const titik = [[-1.06, 0.62, 0], [1.06, 0.62, 0], [0, antara(0.22, 0.42, lebar), 1.02], [0, antara(3, 2.3, lebar), -1.9], [antara(-1.06, -1.85, lebar), 1.5, -0.6], [antara(1.06, 1.85, lebar), 1.5, -0.6]].map((p) => V(...p)), arah = V(0, antara(2.23, 2.5, lebar), 5.15).normalize(), pusat = V(0, 0.72, -0.6), v = V(0, 0, 0);
    const kotak = (d) => { cam.position.copy(pusat).addScaledVector(arah, d); cam.lookAt(pusat); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const t of titik) { v.copy(t).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1]; };
    let dekat = 2.6, jauh = 16; for (let n = 0; n < 22; n++) { const d = (dekat + jauh) / 2, [x0, x1, y0, y1] = kotak(d); if (((x1 - x0) / 2) * W > aman.x1 - aman.x0 || ((y1 - y0) / 2) * H > aman.y1 - aman.y0) dekat = d; else jauh = d; }
    const [x0, x1, y0, y1] = kotak(jauh), tx = ((x0 + x1) / 4 + 0.5) * W, ty = (0.5 - (y0 + y1) / 4) * H; cam.setViewOffset(W, H, tx - (aman.x0 + aman.x1) / 2, ty - (aman.y0 + aman.y1) / 2, W, H); cam.updateMatrixWorld(); W0 = cam.position.clone(); Q0.copy(cam.quaternion); cam.getWorldDirection(arahKamera); camDiam.copy(cam, false); camDiam.updateMatrixWorld(); terapkan(0); s.updateMatrixWorld(true); r.shadowMap.needsUpdate = true;
  }
  // Memakai kamera yang tidak ikut terguncang, supaya papan nama dan kartu selalu mendarat di tempat yang sama.
  const keLayar = (v) => { const p = v.clone().project(camDiam); return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]; };
  // Titik di layar untuk papan nama hantu i. Tetap di kursinya, walaupun orangnya sedang pergi atau membesar.
  function letakKursi(i) { const [a, b] = KURSI[i].letak; const { y, geser: [x, z] = [0, 0] } = ukuran(O(i)); return V(antara(a[0], b[0], lebar) + Math.sign(a[0]) * x, y, antara(a[1], b[1], lebar) + z); }
  // Papan nama kursi belakang menempel di dada, tepat di atas tumpukan kartu. Yang di samping melayang di atas kepala.
  function titikNama(i) { const p = letakKursi(i); return keLayar(i === 2 ? V(p.x, 0.75, p.z + 1.33) : V(p.x, ukuran(O(i)).nama, p.z)); }
  // Keempat sudut kartu paling atas di satu tumpukan: kiri atas, kanan atas, kanan bawah, kiri bawah.
  function sudutKartu(nama, putar) {
    const ambil = nama === 'ambil', [x, a0] = LETAK[nama], a = putar ?? a0, k = ambil ? LETAK.lebar * 0.92 : LETAK.lebar, y = ambil ? T.tinggiAmbil() : MEJA.y + 0.036;
    return [[-0.5, -0.7], [0.5, -0.7], [0.5, 0.7], [-0.5, 0.7]].map(([p, q]) => keLayar(V(x + (p * Math.cos(a) + q * Math.sin(a)) * k, y, 0.02 + (-p * Math.sin(a) + q * Math.cos(a)) * k)));
  }

  // ---------- Gerak tiap bingkai ----------
  function arahTengok(q) { if (aktif < 0 || aktif === q.duduk) return 0; const dari = q.id === 'kunti' ? A.p : q.d.p, ke = aktif === 0 ? V(0, 1, 3) : kursi[aktif] === 'kunti' ? B.p : O(aktif).d.p; return jepit((Math.atan2(ke.x - dari.x, ke.z - dari.z) - (q.duduk === 2 || !q.duduk ? 0 : putarnya(q.duduk))) * 0.45, -0.5, 0.5); }
  function terapkan(dt) {
    const langkah = jam.t - jamLalu; jamLalu = jam.t; if (langkah > 0) dunia.maju(langkah / 1000); if (dt) G.maju(dt / 1000);
    const t = jam.t / 1000, lembut = 1 - Math.exp(-dt * 0.005), g = halus ? 1 : 0.25;
    letakKunti(RUMAH, 0, B); letakKunti(kunti.di, kunti.tingkat, A); if (kunti.dari && kunti.u < 1) { const D = letakKunti(kunti.dari[0], kunti.dari[1], kosongT()), u = kunti.u; A.p.lerpVectors(D.p, A.p.clone(), u); A.q.copy(D.q.slerp(A.q, u)); A.k = antara(D.k, A.k, u); }
    for (const q of Object.values(orang)) {
      const { id, h, o, d, u } = q, mbak = id === 'kunti'; if (!q.duduk && !mbak) continue; d.tengok += (arahTengok(q) - d.tengok) * lembut; const goyang = o.pusing * Math.sin(t * 5);
      if (mbak) { const naik = o.y + o.melayang * 0.25, hilang = kunti.sembunyi; h.scale.setScalar(A.k * o.besar * Math.max(0.001, 1 - hilang * 0.55)); h.quaternion.copy(A.q); h.position.copy(A.p).add(V(0, naik + (kunti.di === 0 ? -hilang * 1.3 : hilang * 1.9), 0)).sub(V(0, TK * h.scale.y, 0).applyQuaternion(A.q)); h.visible = hilang < 0.985; }
      else {
        h.position.copy(d.p); h.position.y += o.y + o.melayang * (0.22 + 0.05 * Math.sin(t * 3)); h.rotation.set(0, putarnya(q.duduk) + o.putar, 0); h.scale.setScalar(ukuran(q).skala * o.besar); h.scale.y *= 1 - o.gepeng;
        if (id === 'wowo') { const k = o.besar - 1, samping = q.duduk !== 2; h.position.z -= k * (samping ? 0.5 : 0.9); h.position.y -= k * (samping ? 0.6 : 1.15); if (samping) h.position.x += Math.sign(d.p.x) * k * 0.5; }   // yang membesar mundur sedikit, supaya mejanya tidak tertutup
      }
      const kenyal = q.kenyal.tampil * g; if (kenyal) { h.scale.y *= 1 - kenyal; h.scale.x *= 1 + kenyal * 0.5; h.scale.z *= 1 + kenyal * 0.5; }   // yang gepeng melebar, jadi isinya tetap sama
      u.badan.rotation.set(o.condong, mbak ? o.putar : 0, o.miring + goyang * 0.12 + (mbak ? 0.03 * Math.sin(t * 0.9) * g : 0)); u.kepala.rotation.set(d.kepala.x + o.tunduk + o.pusing * 0.25 * Math.cos(t * 5), d.kepala.y + d.tengok + o.tengok, d.kepala.z + goyang * 0.3 + (mbak ? 0.045 * Math.sin(t * 0.7) : id === 'tuyul' ? 0.05 * Math.sin(t * 1.1) : 0) * g);
      if (mbak) u.badan.position.y = d.badanY + 0.05 * Math.sin(t * 1.3) * g; if (id === 'wowo') u.badan.scale.set(1 + 0.006 * Math.sin(t * 1.7) * g, 1 + 0.013 * Math.sin(t * 1.7) * g, 1 + 0.01 * Math.sin(t * 1.7) * g); if (id === 'poci') { u.kartu.position.y = d.kartuY + 0.03 * Math.sin(t * 1.6) * g; u.badan.scale.y = 1 + 0.01 * Math.sin(t * 2.1) * g; } if (id === 'tuyul') u.badan.scale.y = 1 + 0.012 * Math.sin(t * 2.4) * g;
    }
    if (tempat) {
      const u = tempat.userData, S = u.suasana, kedip = 1 + (0.035 * Math.sin(t * 11.3) + 0.025 * Math.sin(t * 17.9)) * g, nyala = (1 - suasana.padam) * (1 - suasana.gelap * 0.93); C.sorot.intensity = S.sorot[1] * kedip * antara(1, 0.42, suasana.nempel) * nyala; C.isi.intensity = S.isi[1] * antara(1, 0.3, suasana.nempel) * antara(1, 0.28, suasana.gelap) * (1 - suasana.padam); C.langit.intensity = S.langit[2] * antara(1, 0.75, suasana.nempel) * (1 - suasana.padam * 0.9) * antara(1, 0.8, suasana.gelap); C.bulan.intensity = S.bulan[1] * (1 - suasana.padam * 0.9) * antara(1, 1.35, suasana.gelap); C.senter.intensity = 2.1 * suasana.nempel;
      u.lampu.userData.nyala(nyala * kedip); const sudut = 0.02 * Math.sin(t * 0.8) * g + ayun.tampil * g; u.lampu.rotation.z = sudut; u.lampu.position.set(barang.lampu.x + Math.sin(sudut) * 1.3, barang.lampu.y + (1 - Math.cos(sudut)) * 1.3, barang.lampu.z); if (barang.cangkir) { barang.cangkir.position.y = MEJA.y + cangkir.tampil; barang.cangkir.rotation.z = Math.min(0.22, cangkir.tampil * 2.4); } if (barang.piring) { barang.piring.position.y = MEJA.y + piring.tampil; barang.piring.rotation.x = Math.min(0.12, piring.tampil * 1.4); } u.perbarui?.(t, g); u.kunang.position.set(0.12 * Math.sin(t * 0.31) * g, 0.1 * Math.sin(t * 0.47) * g, 0); u.kunang.material.opacity = 0.75 + 0.25 * Math.sin(t * 1.9) * g; u.kabut.forEach((k, i) => { k.position.x = k.userData.x + Math.sin(t * 0.13 + i * 2) * 0.35 * g; });
    }
    T.letakkan({ naik: kartuNaik.tampil, x: geser.x.tampil, z: geser.z.tampil, r: geser.r.tampil }); gerakPercik();
    T.cincin.scale.x += (arahCincin - T.cincin.scale.x) * (dt ? lembut : 1); T.cincin.rotation.y -= dt * 0.00022 * Math.sign(T.cincin.scale.x || 1) * g;
    const st = aktif > 0 ? aktif : 0; if (st) { const q = O(st), p = q.d.p; sinar.position.set(p.x, q.id === 'kunti' ? B.p.y : q.tubuh.kepala * ukuran(q).skala, p.z - 0.45); } sinar.material.opacity += ((st ? 0.62 : 0) * (1 - suasana.gelap * 0.5) - sinar.material.opacity) * (dt ? lembut : 1); sinar.visible = sinar.material.opacity > 0.01; sinar.scale.setScalar(st === 2 ? 3.6 : 2.7);
    if (jel.visible) { jel.position.set(-0.05, 0.36 - 1.5 * (1 - muncul) + 0.04 * Math.sin(t * 6), -0.34); jel.rotation.set(0, 0.12 * Math.sin(t * 1.9), 0.05 * Math.sin(t * 3.1) + 0.3 * Math.sin(muncul * 9) * (1 - muncul)); }
    if (W0) { const [x, y, z] = G.geser, a = 0.1 * g; cam.position.set(W0.x + x * a, W0.y + y * a, W0.z).addScaledVector(arahKamera, maju.tampil * g); cam.quaternion.copy(Q0).multiply(qMiring.setFromAxisAngle(SUMBU, z * 0.022 * g)); }
  }
  let arahCincin = 1;
  // Bayangannya ikut berayun bersama lampunya.
  function gambar(dt) { terapkan(dt); bayangan -= dt; if (bayangan <= 0) { r.shadowMap.needsUpdate = true; bayangan = jam.sibuk || Math.abs(ayun.x) > 0.02 ? 60 : 140; if (tempat) C.sorot.position.x = tempat.userData.lampu.position.x - barang.lampu.x; } r.render(s, cam); }

  // ---------- Peragaan ----------
  const kepalaDunia = (i) => (kursi[i] === 'kunti' ? A.p.clone() : U(i).kepala.getWorldPosition(V(0, 0, 0)).add(V(0, 0.3, 0)));
  async function kepul(p, besar = 0.8) { const q = asap[asapKe++ % asap.length], a = Math.random() * 6; q.visible = true; q.position.copy(p); q.material.rotation = a; await jam.gerak(620, (u, v) => { q.scale.setScalar(besar * (0.35 + u)); q.material.opacity = 0.75 * (1 - v); q.material.rotation = a + v * 0.6; }, keluar); q.visible = false; }
  const TEGAK = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), Y = V(0, 1, 0), q1 = new THREE.Quaternion();
  async function terbang(k, dari, qDari, ke, qKe, skala, lama, tinggi, tunda = 0, ease = haluskan) { const p = V(0, 0, 0); k.visible = false; await jam.gerak(lama, (u, v) => { k.visible = true; p.lerpVectors(dari, ke, u); p.y += Math.sin(Math.PI * u) * tinggi; k.position.copy(p); k.quaternion.slerpQuaternions(qDari, qKe, Math.min(1, u * 1.15)); k.scale.setScalar(antara(skala[0], skala[1], u)); if (v >= 1) k.visible = false; }, ease, tunda); k.visible = false; }
  const tanganDunia = (i) => (kursi[i] === 'kunti' && kunti.di === 0 ? letakKunti(RUMAH, 0, kosongT()).p.add(V(0, -0.5, 0.4)) : U(i).kartu.getWorldPosition(V(0, 0, 0)));
  // Kartunya mendarat di ke dengan arah laju (lx, lz), lalu meluncur sedikit dan berhenti di tempatnya di tumpukan.
  function mendarat(kartu, sudut, ke, lx, lz) { const m = T.taruh(kartu, sudut), p = Math.hypot(lx, lz) || 1; geser.x.taruh(ke.x - m.userData.x); geser.z.taruh(ke.z - m.userData.z); geser.r.taruh(0); geser.x.dorong((lx / p) * 0.75); geser.z.dorong((lz / p) * 0.75); geser.r.dorong((Math.random() - 0.5) * 3.2); T.letakkan({ x: geser.x.x, z: geser.z.x }); denyut(kartu.jenis === 'angka' ? 0.12 : 0.26); }
  // Kartu dari tangan hantu i ke tumpukan buang. Kartu yang berat dibanting: naik lebih tinggi, lalu jatuh makin cepat.
  async function lempar(i, kartu) {
    const k = pinjam(), berat = ['wowo', 'kesurupan'].includes(kartu.jenis), sudut = LETAK.buang[1] + (Math.random() - 0.5) * 0.6; k.userData.muka(kartu); const qi = U(i).kartu.getWorldQuaternion(new THREE.Quaternion()).multiply(TEGAK), dari = tanganDunia(i), ke = V(LETAK.buang[0], MEJA.y + 0.05, 0.02); const o = pose(i); jam.gerak(berat ? 520 : 400, (u, v) => { o.condong = (berat ? 0.26 : 0.16) * Math.sin(Math.PI * v); });
    await terbang(k, dari, qi, ke, new THREE.Quaternion().setFromAxisAngle(Y, sudut), [0.27, LETAK.lebar], berat ? 460 : 340, berat ? 0.62 : 0.36, 0, berat ? membanting : melempar); mendarat(kartu, sudut, ke, ke.x - dari.x, ke.z - dari.z);
  }
  // n kartu tertutup dari tumpukan ambil ke tangan hantu i. tiba() dipanggil tiap selembar sampai. Makin banyak kartunya, makin terhuyung yang menerima.
  async function beri(i, n, tiba) {
    const banyak = Math.min(n, 6), semua = []; for (let j = 0; j < banyak; j++) { const k = pinjam(); k.userData.muka(null); semua.push(terbang(k, V(LETAK.ambil[0], T.tinggiAmbil(), 0.02), q1.setFromAxisAngle(Y, LETAK.ambil[1]).clone(), tanganDunia(i), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), [LETAK.lebar * 0.92, 0.27], 380, 0.35, j * 95).then(() => { if (n > 1) O(i).kenyal.dorong(0.5); tiba?.(j === banyak - 1 ? n - banyak + 1 : 1); })); } await Promise.all(semua);
  }
  async function tukar(i, j) { await Promise.all([[i, j], [j, i]].map(([a, b], n) => { const k = pinjam(); k.userData.muka(null); const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)); return terbang(k, tanganDunia(a), q, tanganDunia(b), q, [0.27, 0.27], 620, n ? 0.28 : 0.62, n * 160); })); }
  function sudutTangan(i) { const p = tanganDunia(i), [x, y] = keLayar(p), l = Math.max(9, Math.abs(keLayar(p.add(V(0.135, 0, 0)))[0] - x)); return [[-l, -1.4 * l], [l, -1.4 * l], [l, 1.4 * l], [-l, 1.4 * l]].map(([a, b]) => [x + a, y + b]); }
  const denyut = (besar = 0.12) => jam.gerak(260, (u, v) => { const k = 1 + besar * Math.sin(Math.PI * v); T.cincin.scale.y = k; T.cincin.scale.z = k; });
  // Mejanya kena pukul: benda di atasnya terlonjak, lampunya berayun, dan yang duduk ikut tersentak. kuat: 0 sampai 1.
  function pukulMeja(kuat) { if (kuat >= 0.2) { const v = 0.35 + kuat * 0.95; cangkir.dorong(v); piring.dorong(v * 0.7); kartuNaik.dorong(v * 0.55); } ayun.dorong((ayun.v || Math.random() - 0.5) >= 0 ? kuat * 0.5 : -kuat * 0.5); if (kuat >= 0.6) for (const i of [1, 2, 3]) O(i).kenyal.dorong(kuat * (0.9 + 0.2 * i)); }
  async function lompat(i, tinggi = 0.42, kali = 1, mendaratkan = null) { if (!i) return; const o = pose(i); for (let n = 0; n < kali; n++) { await jam.gerak(90, (u) => { o.gepeng = 0.12 * u; }); await jam.gerak(360, (u, v) => { o.y = tinggi * Math.sin(Math.PI * v); o.gepeng = antara(0.12, -0.06, Math.min(1, v * 3)); }, (u) => u); o.gepeng = o.y = 0; O(i).kenyal.dorong(1.6 + tinggi * 2.4); mendaratkan?.(n); await jam.tunggu(150); } }
  const mukaSekarang = {}; let mukaKe = 0;
  // Ganti ekspresi, lalu kembali seperti semula sesudah sekian milidetik.
  function muka(i, nama, lama = 0) { if (!i) return; const n = ++mukaKe, id = kursi[i]; mukaSekarang[id] = n; orang[id].u.ekspresi(nama); if (lama) jam.tunggu(lama).then(() => { if (mukaSekarang[id] === n) orang[id].u.ekspresi(id === 'kunti' && kunti.di === 0 ? 'melotot' : 'biasa'); }); }
  const sebesar = (utang) => (utang ? Math.min(orang.wowo.duduk === 2 ? 1.5 : 1.26, 1.04 + utang * (orang.wowo.duduk === 2 ? 0.045 : 0.024)) : 1), pasangAura = (i) => { const p = kepalaDunia(i); aura.visible = true; aura.scale.setScalar(i === 2 ? 4 : 2.9); aura.position.set(p.x, p.y - 0.2, p.z - 0.5); };
  const ubah = (o, n, ke, lama = 360, ease = haluskan) => { const awal = o[n]; return jam.gerak(lama, (u) => { o[n] = antara(awal, ke, u); }, ease); };

  susun(DUDUK);
  return {
    renderer: r, kamera: cam, adegan: s, suasana, RUMAH, susun(daftar = DUDUK) { susun(daftar); if (W0) terapkan(0); }, tumpukan: T, atur, gambar, titikNama, sudutKartu, sudutTangan, lempar, beri, tukar, lompat, muka, percik, pukulMeja, guncang: (n) => G.tambah(n), dorongKamera: (n) => maju.dorong(n * 2.6), kepul, kepalaDunia, keLayar,
    get jenisLayar() { return lebar; }, get bergerak() { return !!G.isi || percikan.visible || [cangkir, piring, kartuNaik, maju, ...Object.values(geser), ...Object.values(orang).map((q) => q.kenyal)].some((b) => !b.tidur); }, get goyang() { return { guncang: G.isi, ayun: ayun.x, cangkir: cangkir.x, maju: maju.x, percik: percikan.visible, diam: dunia.diam }; }, get kuntiDi() { return kunti.di; },
    // Mengganti tempat main. Benda tempat lama dibuang dari memori kartu grafis.
    tempat(nama) {
      if (tempat?.userData.nama === nama) return; if (tempat) { s.remove(tempat); tempat.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); }
      tempat = TEMPAT[nama](); const u = tempat.userData, S = u.suasana; u.nama = nama; barang = { lampu: u.lampu.position.clone(), cangkir: tempat.getObjectByName('cangkir'), piring: tempat.getObjectByName('piring') }; u.kabut.forEach((k) => { k.userData.x = k.position.x; }); s.add(tempat); C.sorot.color.set(S.sorot[0]); C.isi.color.set(S.isi[0]); C.bulan.color.set(S.bulan[0]); C.langit.color.set(S.langit[0]); C.langit.groundColor.set(S.langit[1]); TEPI.warna.value.set(S.tepi); s.fog.color.set(S.kabut); s.background.set(S.latar); r.shadowMap.needsUpdate = true;
    },
    jumlah(i, n) { U(i).kartu.userData.atur(n); }, sisa: (n) => T.sisa(n), taruh: (k, sudut) => { T.taruh(k, sudut); for (const b of Object.values(geser)) b.taruh(); denyut(); },
    // Kartu dari tangan pemain tiba di meja. laju: seberapa keras dilemparnya, 0 kalau hanya diketuk.
    tiba: (k, sudut, laju = 0) => { mendarat(k, sudut, V(LETAK.buang[0], 0, 0.02), 0, -1); if (laju) geser.z.dorong(-laju * 0.35); }, titikBuang: () => V(LETAK.buang[0], MEJA.y + 0.05, 0.02), titikKaki: (i) => { const p = O(i).d.p; return V(p.x * 0.86, MEJA.y + 0.02, p.z + 0.42); }, warna: (w) => T.warna(w), arah(a) { arahCincin = a; }, giliran(i) { aktif = i; },
    // Semuanya kembali seperti awal ronde.
    pulihkan() { for (const q of Object.values(orang)) { Object.assign(q.o, POSE); q.u.ekspresi('biasa'); } Object.assign(kunti, { di: RUMAH, tingkat: 0, u: 1, dari: null, sembunyi: orang.kunti.duduk ? 0 : 1 }); mukaKunti(RUMAH); Object.assign(suasana, { nempel: 0, gelap: 0, padam: 0, merah: 0 }); jel.visible = aura.visible = kelopak.visible = false; for (const q of [...asap, ...kolam]) q.visible = false; muncul = 0; aktif = -1; T.kosong(); G.kosong(); dunia.tenangkan(); percikan.visible = false; },
    pindahKunti, kuntiMelompat: () => jam.gerak(420, (u, v) => { orang.kunti.o.besar = 1 + 0.25 * Math.sin(Math.PI * v); }),
    // Langsung ke keadaan tertentu tanpa animasi, dipakai waktu HP-nya baru tersambung lagi. di: letak Mbak Kunti. rasuk: kursi yang sedang kesurupan.
    langsung({ di = RUMAH, tingkat = 0, gelap = false, utang = 0, rasuk = 0 }) { Object.assign(kunti, { di, tingkat, u: 1, dari: null, sembunyi: di === RUMAH && !orang.kunti.duduk ? 1 : 0 }); mukaKunti(di); suasana.nempel = di === 0 ? 1 : 0; suasana.gelap = gelap ? 1 : 0; if (orang.wowo?.duduk) orang.wowo.o.besar = sebesar(utang); if (rasuk > 0) { pose(rasuk).melayang = pose(rasuk).pusing = 1; U(rasuk).ekspresi('pusing'); terapkan(0); pasangAura(rasuk); aura.material.opacity = 0.75; } },
    // Om Wowo membesar mengikuti utang kartu.
    besarkan: (utang) => (orang.wowo?.duduk ? ubah(orang.wowo.o, 'besar', sebesar(utang), 480, membal) : jam.tunggu(1)),
    // Menggebrak meja. Kalau yang menggebrak pemilik HP ini (0), yang kelihatan cuma guncangannya.
    async hentak(i, kena) { const o = i ? pose(i) : { ...POSE }; await jam.gerak(170, (u) => { o.condong = -0.18 * u; o.y = 0.13 * u; }, keluar); await jam.gerak(90, (u) => { o.condong = antara(-0.18, 0.24, u); o.y = 0.13 * (1 - u); }, masuk); kena?.(); for (let n = 0; n < 6; n++) { const a = (n / 6) * Math.PI * 2 + 0.4; kepul(V(Math.cos(a) * 0.98, MEJA.y, Math.sin(a) * 0.86), 0.55); } await ubah(o, 'condong', 0, 320); },
    ngambek: (i, ya) => { muka(i, ya ? 'sebal' : 'biasa'); return ubah(pose(i), 'putar', ya ? (i === 3 ? -0.85 : 0.85) : 0, 520); },
    async rasuki(i, ya) { const o = pose(i); if (ya) { muka(i, 'pusing'); kepul(kepalaDunia(i), 1.2); jam.gerak(500, (u) => { o.melayang = o.pusing = u; aura.material.opacity = 0.75 * u; }); pasangAura(i); await jam.tunggu(420); } else { muka(i, 'kaget', 900); await jam.gerak(320, (u) => { o.melayang = o.pusing = 1 - u; aura.material.opacity = 0.75 * (1 - u); }); aura.visible = false; } },
    // Jelangkung muncul dari tengah meja membawa papan tulis.
    async munculJelangkung(...baris) { jel.userData.tulis(...baris); jel.visible = true; for (let i = 0; i < 4; i++) kepul(V((i - 1.6) * 0.24, MEJA.y + 0.2, -0.14), 1); await jam.gerak(480, (u) => { muncul = u; }, membal); },
    async pergiJelangkung() { for (let i = 0; i < 3; i++) kepul(V((i - 1) * 0.3, MEJA.y + 0.35, -0.1), 1.1); await jam.gerak(300, (u) => { muncul = 1 - u; }, masuk); jel.visible = false; },
    padamkan: (ya, lama = 90) => ubah(suasana, 'padam', ya ? 1 : 0, lama), gelapkan: (ya, lama = 500) => ubah(suasana, 'gelap', ya ? 1 : 0, lama),
    // Kelopak kembang berjatuhan saat pemain menang.
    async hujanKembang(lama = 5200) { kelopak.visible = true; const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), e = new THREE.Euler(), satu = V(1, 1, 1); await jam.gerak(lama, (u, v) => { for (let i = 0; i < 70; i++) { const [a, b, c, d] = benihK[i], jatuh = v * lama / 1000 * (0.55 + d * 0.4) - b * 2.2; M.compose(V((a - 0.5) * antara(3.2, 6, lebar) + Math.sin(jatuh * 3 + c * 6) * 0.14, jatuh < 0 ? -9 : 3.9 - jatuh * 1.35, 1.6 - c * 2.6), Q.setFromEuler(e.set(jatuh * 4 + a * 6, jatuh * 3 + b * 6, c * 6)), satu); kelopak.setMatrixAt(i, M); } kelopak.instanceMatrix.needsUpdate = true; }, (u) => u); kelopak.visible = false; },
    // Menyusun shader dan tekstur lebih dulu, supaya tidak tersendat di tengah permainan.
    siapkan() { jel.visible = true; for (const q of kolam) q.visible = true; r.compile(s, cam); jel.visible = false; for (const q of kolam) q.visible = false; },
  };
}
