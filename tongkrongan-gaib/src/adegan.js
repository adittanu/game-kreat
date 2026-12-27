// Adegan 3D yang hidup: para hantu, tumpukan kartu, kartu yang beterbangan, kamera, dan suasana lampu.
// Modul ini tidak tahu aturan main. main.js menyuruhnya memperagakan kejadian satu per satu.
import * as THREE from 'three';
import { RINCI, TEPI, acak } from './bentuk.js';
import { buatJelangkung, buatKunti, buatPoci, buatWowo, tekstur } from './hantu.js';
import { LETAK, MEJA, buatCahaya, buatTumpukan, kartu3D } from './panggung.js';
import { TEMPAT } from './tempat.js';
import { kanvas } from './muka.js';
import { antara, haluskan, keluar, masuk, membal } from './gerak.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), jepit = (x, a, b) => Math.min(b, Math.max(a, x));
// Kursi 1 Mbak Kunti di kiri, 2 Om Wowo di belakang, 3 Mas Poci di kanan. letak: [di layar HP tegak, di layar lebar]. nama: tinggi dan maju papan namanya.
const KURSI = {
  1: { skala: 0.8, putar: [0.4, 0.55], letak: [[-0.98, 0.16, -0.78], [-1.42, 0.16, -0.62]], nama: [2.25, 0], tinggiKepala: 1.85 },
  2: { skala: 1.1, putar: [0, 0], letak: [[0, 0, -2.05], [0, 0, -1.95]], nama: [0.75, 1.33], tinggiKepala: 1.76 },
  3: { skala: 0.82, putar: [-0.4, -0.5], letak: [[0.98, 0, -0.78], [1.42, 0, -0.62]], nama: [2.07, 0], tinggiKepala: 1.5 },
};
// Mbak Kunti di depan muka pemain, dari yang jauh (4) sampai yang menempel (1), lalu saat mengagetkan (0). [x, y, z, skala, miring]
const DI_MUKA = { 4: [0.62, 0.36, -2.2, 0.56, 0.3], 3: [0.5, 0.34, -1.85, 0.6, 0.3], 2: [0.35, 0.3, -1.62, 0.64, 0.3], 1: [0.2, 0.26, -1.42, 0.66, 0.28], 0: [0.0, 0.05, -1.02, 0.7, 0.06] };
// Mbak Kunti di samping hantu lain. [x, y, z] kepalanya, skala, putar, miring.
const DI_KURSI = { 2: [-0.86, 2.34, -1.5, 0.62, 0.25, -0.34], 3: [0.66, 2.36, -1.3, 0.64, 0.15, -0.3] };

export function buatAdegan(el, jam, { rinci = 0.7, halus = true } = {}) {
  const r = new THREE.WebGLRenderer({ canvas: el, antialias: true, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.autoUpdate = false; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.2;
  const s = new THREE.Scene(), cam = new THREE.PerspectiveCamera(54, 0.5, 0.1, 40), cahaya = buatCahaya(), tumpukan = buatTumpukan(), T = tumpukan.userData, C = cahaya.userData; s.background = new THREE.Color('#140f2e'); s.fog = new THREE.Fog('#2b2160', 6, 13); s.add(cam, cahaya, tumpukan); cam.add(C.senter); C.senter.position.set(-0.45, -0.3, -0.7);
  // Mbak Kunti dibuat lebih halus, karena mukanya bisa memenuhi layar.
  RINCI.v = 1; const mbak = buatKunti({ kartu: 0 }); RINCI.v = rinci;
  const hantu = { 1: mbak, 2: buatWowo({ kartu: 0 }), 3: buatPoci({ kartu: 0 }) }, jel = buatJelangkung(), U = (i) => hantu[i].userData; jel.visible = false; jel.scale.setScalar(0.82); s.add(jel);
  // Pose tiap hantu: digerakkan oleh animasi, lalu ditambahkan ke gerak diamnya.
  const pose = {}, dasar = {}; for (const i of [1, 2, 3]) { const h = hantu[i]; s.add(h); pose[i] = { y: 0, condong: 0, putar: 0, miring: 0, besar: 1, gepeng: 0, tengok: 0, tunduk: 0, melayang: 0, pusing: 0 }; dasar[i] = { kepala: U(i).kepala.rotation.clone(), badanY: U(i).badan.position.y, kartuY: U(i).kartu.position.y, tengok: 0 }; }
  let tempat = null, lebar = 0, W = 1, H = 1, aktif = -1, guncangan = 0, bayangan = 0, W0 = null, muncul = 0;
  const suasana = { nempel: 0, gelap: 0, padam: 0, merah: 0 };

  // ---------- Benda kecil: sinar di belakang yang sedang giliran, aura kesurupan, asap, kelopak kembang ----------
  const bulat = (w0, w1) => tekstur(kanvas(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, w0); g.addColorStop(0.5, w1); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }));
  const sprite = (map, opsi) => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0, ...opsi })); q.visible = false; s.add(q); return q; };
  const sinar = sprite(bulat('rgba(255,214,140,.95)', 'rgba(255,170,90,.36)'), { blending: THREE.AdditiveBlending }), aura = sprite(bulat('rgba(190,255,120,.95)', 'rgba(150,60,230,.6)'), { blending: THREE.AdditiveBlending });
  const gumpal = bulat('rgba(236,228,255,.95)', 'rgba(196,182,240,.42)'), asap = Array.from({ length: 10 }, () => sprite(gumpal)); let asapKe = 0;
  const kelopak = new THREE.InstancedMesh(new THREE.CircleGeometry(0.05, 7).scale(1, 0.62, 1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), 70), acakK = acak(3); kelopak.visible = false; kelopak.frustumCulled = false; s.add(kelopak);
  { const w = ['#e0344a', '#ffcf4d', '#66d17e', '#79b4ff', '#fff4d4', '#ff8fc0']; for (let i = 0; i < 70; i++) kelopak.setColorAt(i, new THREE.Color(w[i % 6])); } const benihK = Array.from({ length: 70 }, () => [acakK(), acakK(), acakK(), acakK()]);
  const kolam = Array.from({ length: 12 }, () => { const k = kartu3D(); k.visible = false; k.scale.setScalar(0.3); s.add(k); return k; }); const pinjam = () => { const k = kolam.find((q) => !q.visible) || kolam[0]; k.visible = true; return k; };

  // ---------- Mbak Kunti bisa pindah tempat. Letaknya dihitung dari kepalanya. ----------
  const kunti = { di: 1, tingkat: 0, u: 1, dari: null, sembunyi: 0 }, TK = KURSI[1].tinggiKepala, E = new THREE.Euler();
  function letakKunti(di, tingkat, ke) {
    if (di === 0) { const [x, y, z, k, m] = DI_MUKA[tingkat], tegak = 1 - lebar; ke.p.set(antara(x, x * 0.9 + (tingkat ? 0.45 : 0), lebar), y * antara(1, 0.3, lebar), z * antara(1, 1.18, lebar)); ke.q.setFromEuler(E.set(0.1, -0.22, m * (0.55 + 0.45 * tegak))); ke.k = k; ke.p.applyMatrix4(cam.matrixWorld); ke.q.premultiply(cam.quaternion); return ke; }
    if (di === 1) { const K = KURSI[1], [a, b] = K.letak; ke.p.set(antara(a[0], b[0], lebar), a[1] + TK * K.skala, antara(a[2], b[2], lebar)); ke.q.setFromEuler(E.set(0, antara(...K.putar, lebar), 0)); ke.k = K.skala; return ke; }
    const [x, y, z, k, p, m] = DI_KURSI[di]; ke.p.set(di === 3 ? antara(x, x + 0.5, lebar) : x, y, z); ke.q.setFromEuler(E.set(0, p, m)); ke.k = k; return ke;
  }
  const kosongT = () => ({ p: V(0, 0, 0), q: new THREE.Quaternion(), k: 1 }), A = kosongT(), B = kosongT();
  // Menghilang dari tempat lama, lalu muncul di tempat baru.
  async function pindahKunti(di, tingkat = 0) {
    if (kunti.di === di) { if (kunti.tingkat === tingkat) return; const lama = kunti.tingkat; kunti.dari = [di, lama]; kunti.tingkat = tingkat; kunti.u = 0; await jam.gerak(tingkat === 0 && di === 0 ? 170 : 520, (u) => { kunti.u = u; }, tingkat === 0 ? keluar : haluskan); kunti.dari = null; return; }
    await jam.gerak(260, (u) => { kunti.sembunyi = u; suasana.nempel = kunti.di === 0 ? 1 - u : suasana.nempel; }, masuk); kunti.di = di; kunti.tingkat = tingkat; U(1).kartu.visible = di !== 0; U(1).ekspresi(di === 0 ? 'melotot' : di > 1 ? 'senang' : 'biasa');
    await jam.gerak(420, (u, v) => { kunti.sembunyi = 1 - u; if (di === 0) suasana.nempel = v; }, membal);
  }

  // ---------- Ukuran layar dan kamera ----------
  // aman: { x0, y0, x1, y1 } bagian layar yang tidak tertutup kartu pemain dan tombol. Meja dan para hantu dipaskan ke situ.
  function atur(w, h, dpr, aman) {
    W = w; H = h; lebar = jepit((w / h - 0.62) / 0.7, 0, 1); r.setPixelRatio(dpr); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = antara(54, 40, lebar); cam.clearViewOffset(); cam.updateProjectionMatrix();
    for (const i of [1, 2, 3]) dasar[i].p = letakKursi(i);
    const titik = [[-1.06, 0.62, 0], [1.06, 0.62, 0], [0, antara(0.22, 0.42, lebar), 1.02], [0, antara(3, 2.3, lebar), -1.9], [antara(-1.06, -1.85, lebar), 1.5, -0.6], [antara(1.06, 1.85, lebar), 1.5, -0.6]].map((p) => V(...p)), arah = V(0, antara(2.23, 2.5, lebar), 5.15).normalize(), pusat = V(0, 0.72, -0.6), v = V(0, 0, 0);
    const kotak = (d) => { cam.position.copy(pusat).addScaledVector(arah, d); cam.lookAt(pusat); cam.updateMatrixWorld(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const t of titik) { v.copy(t).project(cam); x0 = Math.min(x0, v.x); x1 = Math.max(x1, v.x); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); } return [x0, x1, y0, y1]; };
    let dekat = 2.6, jauh = 16; for (let n = 0; n < 22; n++) { const d = (dekat + jauh) / 2, [x0, x1, y0, y1] = kotak(d); if (((x1 - x0) / 2) * W > aman.x1 - aman.x0 || ((y1 - y0) / 2) * H > aman.y1 - aman.y0) dekat = d; else jauh = d; }
    const [x0, x1, y0, y1] = kotak(jauh), tx = ((x0 + x1) / 4 + 0.5) * W, ty = (0.5 - (y0 + y1) / 4) * H; cam.setViewOffset(W, H, tx - (aman.x0 + aman.x1) / 2, ty - (aman.y0 + aman.y1) / 2, W, H); cam.updateMatrixWorld(); W0 = cam.position.clone(); terapkan(0); s.updateMatrixWorld(true); r.shadowMap.needsUpdate = true;
  }
  const keLayar = (v) => { const p = v.clone().project(cam); return [(p.x * 0.5 + 0.5) * W, (0.5 - p.y * 0.5) * H]; };
  // Titik di layar untuk papan nama hantu i. Tetap di kursinya, walaupun orangnya sedang pergi atau membesar.
  const letakKursi = (i) => { const [a, b] = KURSI[i].letak; return V(antara(a[0], b[0], lebar), antara(a[1], b[1], lebar), antara(a[2], b[2], lebar)); };
  function titikNama(i) { const p = letakKursi(i), [y, z] = KURSI[i].nama; return keLayar(V(p.x, y, p.z + z)); }
  // Keempat sudut kartu paling atas di satu tumpukan: kiri atas, kanan atas, kanan bawah, kiri bawah.
  function sudutKartu(nama, putar) {
    const ambil = nama === 'ambil', [x, a0] = LETAK[nama], a = putar ?? a0, k = ambil ? LETAK.lebar * 0.92 : LETAK.lebar, y = ambil ? T.tinggiAmbil() : MEJA.y + 0.036;
    return [[-0.5, -0.7], [0.5, -0.7], [0.5, 0.7], [-0.5, 0.7]].map(([p, q]) => keLayar(V(x + (p * Math.cos(a) + q * Math.sin(a)) * k, y, 0.02 + (-p * Math.sin(a) + q * Math.cos(a)) * k)));
  }

  // ---------- Gerak tiap bingkai ----------
  const arahTengok = (i) => { if (aktif < 0 || aktif === i) return 0; const dari = i === 1 ? A.p : dasar[i].p, ke = aktif === 0 ? V(0, 1, 3) : aktif === 1 ? B.p : dasar[aktif].p; return jepit((Math.atan2(ke.x - dari.x, ke.z - dari.z) - (i === 2 ? 0 : antara(...KURSI[i].putar, lebar))) * 0.45, -0.5, 0.5); };
  function terapkan(dt) {
    const t = jam.t / 1000, lembut = 1 - Math.exp(-dt * 0.005), g = halus ? 1 : 0.25;
    letakKunti(1, 0, B); letakKunti(kunti.di, kunti.tingkat, A); if (kunti.dari && kunti.u < 1) { const D = letakKunti(kunti.dari[0], kunti.dari[1], kosongT()), u = kunti.u; A.p.lerpVectors(D.p, A.p.clone(), u); A.q.copy(D.q.slerp(A.q, u)); A.k = antara(D.k, A.k, u); }
    for (const i of [1, 2, 3]) {
      const h = hantu[i], o = pose[i], d = dasar[i], u = U(i); d.tengok += (arahTengok(i) - d.tengok) * lembut; const goyang = o.pusing * Math.sin(t * 5);
      if (i === 1) { const naik = o.y + o.melayang * 0.25, hilang = kunti.sembunyi; h.scale.setScalar(A.k * o.besar * Math.max(0.001, 1 - hilang * 0.55)); h.quaternion.copy(A.q); h.position.copy(A.p).add(V(0, naik + (kunti.di === 0 ? -hilang * 1.3 : hilang * 1.9), 0)).sub(V(0, TK * h.scale.y, 0).applyQuaternion(A.q)); h.visible = hilang < 0.985; }
      else { h.position.copy(d.p); h.position.y += o.y + o.melayang * (0.22 + 0.05 * Math.sin(t * 3)); h.rotation.set(0, antara(...KURSI[i].putar, lebar) + o.putar, 0); h.scale.setScalar(KURSI[i].skala * o.besar); h.scale.y *= 1 - o.gepeng; if (i === 2) { h.position.z -= (o.besar - 1) * 0.9; h.position.y -= (o.besar - 1) * 1.15; } }
      u.badan.rotation.set(o.condong, i === 1 ? o.putar : 0, o.miring + goyang * 0.12 + (i === 1 ? 0.03 * Math.sin(t * 0.9) * g : 0)); u.kepala.rotation.set(d.kepala.x + o.tunduk + o.pusing * 0.25 * Math.cos(t * 5), d.kepala.y + d.tengok + o.tengok, d.kepala.z + goyang * 0.3 + (i === 1 ? 0.045 * Math.sin(t * 0.7) : 0) * g);
      if (i === 1) u.badan.position.y = d.badanY + 0.05 * Math.sin(t * 1.3) * g; if (i === 2) u.badan.scale.set(1 + 0.006 * Math.sin(t * 1.7) * g, 1 + 0.013 * Math.sin(t * 1.7) * g, 1 + 0.01 * Math.sin(t * 1.7) * g); if (i === 3) { u.kartu.position.y = d.kartuY + 0.03 * Math.sin(t * 1.6) * g; u.badan.scale.y = 1 + 0.01 * Math.sin(t * 2.1) * g; }
    }
    if (tempat) {
      const u = tempat.userData, S = u.suasana, kedip = 1 + (0.035 * Math.sin(t * 11.3) + 0.025 * Math.sin(t * 17.9)) * g, nyala = (1 - suasana.padam) * (1 - suasana.gelap * 0.93); C.sorot.intensity = S.sorot[1] * kedip * antara(1, 0.42, suasana.nempel) * nyala; C.isi.intensity = S.isi[1] * antara(1, 0.3, suasana.nempel) * antara(1, 0.28, suasana.gelap) * (1 - suasana.padam); C.langit.intensity = S.langit[2] * antara(1, 0.75, suasana.nempel) * (1 - suasana.padam * 0.9) * antara(1, 0.8, suasana.gelap); C.bulan.intensity = S.bulan[1] * (1 - suasana.padam * 0.9) * antara(1, 1.35, suasana.gelap); C.senter.intensity = 2.1 * suasana.nempel;
      u.lampu.userData.nyala(nyala * kedip); u.lampu.rotation.z = 0.02 * Math.sin(t * 0.8) * g + u.lampu.userData.ayun; u.perbarui?.(t, g); u.kunang.position.set(0.12 * Math.sin(t * 0.31) * g, 0.1 * Math.sin(t * 0.47) * g, 0); u.kunang.material.opacity = 0.75 + 0.25 * Math.sin(t * 1.9) * g; u.kabut.forEach((k, i) => { k.position.x = k.userData.x + Math.sin(t * 0.13 + i * 2) * 0.35 * g; });
    }
    T.cincin.scale.x += (arahCincin - T.cincin.scale.x) * (dt ? lembut : 1); T.cincin.rotation.y -= dt * 0.00022 * Math.sign(T.cincin.scale.x || 1) * g;
    const st = aktif > 0 ? aktif : 0; if (st) { const p = st === 1 ? B.p : V(dasar[st].p.x, KURSI[st].tinggiKepala * KURSI[st].skala, dasar[st].p.z); sinar.position.set(p.x, p.y, p.z - 0.45); } sinar.material.opacity += ((st ? 0.62 : 0) * (1 - suasana.gelap * 0.5) - sinar.material.opacity) * (dt ? lembut : 1); sinar.visible = sinar.material.opacity > 0.01; sinar.scale.setScalar(st === 2 ? 3.6 : 2.7);
    if (jel.visible) { jel.position.set(-0.05, 0.36 - 1.5 * (1 - muncul) + 0.04 * Math.sin(t * 6), -0.34); jel.rotation.set(0, 0.12 * Math.sin(t * 1.9), 0.05 * Math.sin(t * 3.1) + 0.3 * Math.sin(muncul * 9) * (1 - muncul)); }
    if (W0) { const a = guncangan * g; cam.position.set(W0.x + (Math.sin(t * 61) + Math.sin(t * 43)) * a, W0.y + (Math.cos(t * 57) + Math.sin(t * 71)) * a, W0.z); }
  }
  let arahCincin = 1;
  function gambar(dt) { terapkan(dt); bayangan -= dt; if (bayangan <= 0) { r.shadowMap.needsUpdate = true; bayangan = jam.sibuk ? 60 : 140; } r.render(s, cam); }

  // ---------- Peragaan ----------
  const kepalaDunia = (i) => (i === 1 ? A.p.clone() : U(i).kepala.getWorldPosition(V(0, 0, 0)).add(V(0, 0.3, 0)));
  async function kepul(p, besar = 0.8) { const q = asap[asapKe++ % asap.length], a = Math.random() * 6; q.visible = true; q.position.copy(p); q.material.rotation = a; await jam.gerak(620, (u, v) => { q.scale.setScalar(besar * (0.35 + u)); q.material.opacity = 0.75 * (1 - v); q.material.rotation = a + v * 0.6; }, keluar); q.visible = false; }
  const TEGAK = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), Y = V(0, 1, 0), q1 = new THREE.Quaternion();
  async function terbang(k, dari, qDari, ke, qKe, skala, lama, tinggi, tunda = 0) { const p = V(0, 0, 0); k.visible = false; await jam.gerak(lama, (u, v) => { k.visible = true; p.lerpVectors(dari, ke, u); p.y += Math.sin(Math.PI * u) * tinggi; k.position.copy(p); k.quaternion.slerpQuaternions(qDari, qKe, Math.min(1, u * 1.15)); k.scale.setScalar(antara(skala[0], skala[1], u)); if (v >= 1) k.visible = false; }, haluskan, tunda); k.visible = false; }
  const tanganDunia = (i) => (i === 1 && kunti.di === 0 ? letakKunti(1, 0, kosongT()).p.add(V(0, -0.5, 0.4)) : U(i).kartu.getWorldPosition(V(0, 0, 0)));
  // Kartu dari tangan hantu i ke tumpukan buang.
  async function lempar(i, kartu) {
    const k = pinjam(), sudut = LETAK.buang[1] + (Math.random() - 0.5) * 0.6; k.userData.muka(kartu); const qi = U(i).kartu.getWorldQuaternion(new THREE.Quaternion()).multiply(TEGAK), ke = V(LETAK.buang[0], MEJA.y + 0.05, 0.02); jam.gerak(420, (u, v) => { pose[i].condong = 0.16 * Math.sin(Math.PI * v); });
    await terbang(k, tanganDunia(i), qi, ke, new THREE.Quaternion().setFromAxisAngle(Y, sudut), [0.27, LETAK.lebar], 400, 0.42); T.taruh(kartu, sudut); denyut();
  }
  // n kartu tertutup dari tumpukan ambil ke tangan hantu i. tiba() dipanggil tiap selembar sampai.
  async function beri(i, n, tiba) {
    const banyak = Math.min(n, 6), semua = []; for (let j = 0; j < banyak; j++) { const k = pinjam(); k.userData.muka(null); semua.push(terbang(k, V(LETAK.ambil[0], T.tinggiAmbil(), 0.02), q1.setFromAxisAngle(Y, LETAK.ambil[1]).clone(), tanganDunia(i), new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0)), [LETAK.lebar * 0.92, 0.27], 380, 0.35, j * 95).then(() => tiba?.(j === banyak - 1 ? n - banyak + 1 : 1))); } await Promise.all(semua);
  }
  const denyut = () => jam.gerak(260, (u, v) => { const k = 1 + 0.12 * Math.sin(Math.PI * v); T.cincin.scale.y = k; T.cincin.scale.z = k; });
  async function guncang(kuat = 0.03, lama = 380) { await jam.gerak(lama, (u, v) => { guncangan = kuat * (1 - v); }); guncangan = 0; }
  async function lompat(i, tinggi = 0.42, kali = 1) { for (let n = 0; n < kali; n++) { await jam.gerak(90, (u) => { pose[i].gepeng = 0.12 * u; }); await jam.gerak(360, (u, v) => { pose[i].y = tinggi * Math.sin(Math.PI * v); pose[i].gepeng = antara(0.12, -0.06, Math.min(1, v * 3)); }, (u) => u); await jam.gerak(150, (u, v) => { pose[i].gepeng = 0.13 * Math.sin(Math.PI * v); }); pose[i].gepeng = 0; } }
  const mukaSekarang = {}; let mukaKe = 0;
  // Ganti ekspresi, lalu kembali seperti semula sesudah sekian milidetik.
  function muka(i, nama, lama = 0) { const n = ++mukaKe; mukaSekarang[i] = n; U(i).ekspresi(nama); if (lama) jam.tunggu(lama).then(() => { if (mukaSekarang[i] === n) U(i).ekspresi(i === 1 && kunti.di === 0 ? 'melotot' : 'biasa'); }); }
  const ubah = (o, n, ke, lama = 360, ease = haluskan) => { const awal = o[n]; return jam.gerak(lama, (u) => { o[n] = antara(awal, ke, u); }, ease); };

  return {
    renderer: r, kamera: cam, adegan: s, hantu, pose, suasana, tumpukan: T, atur, gambar, titikNama, sudutKartu, lempar, beri, guncang, lompat, muka, kepul, kepalaDunia, keLayar,
    get jenisLayar() { return lebar; }, get kuntiDi() { return kunti.di; },
    // Mengganti tempat main. Benda tempat lama dibuang dari memori kartu grafis.
    tempat(nama) {
      if (tempat?.userData.nama === nama) return; if (tempat) { s.remove(tempat); tempat.traverse((o) => { o.geometry?.dispose(); for (const m of [].concat(o.material || [])) { m.map?.dispose(); m.dispose(); } }); }
      tempat = TEMPAT[nama](); const u = tempat.userData, S = u.suasana; u.nama = nama; u.kabut.forEach((k) => { k.userData.x = k.position.x; }); s.add(tempat); C.sorot.color.set(S.sorot[0]); C.isi.color.set(S.isi[0]); C.bulan.color.set(S.bulan[0]); C.langit.color.set(S.langit[0]); C.langit.groundColor.set(S.langit[1]); TEPI.warna.value.set(S.tepi); s.fog.color.set(S.kabut); s.background.set(S.latar); r.shadowMap.needsUpdate = true;
    },
    jumlah(i, n) { U(i).kartu.userData.atur(n); }, sisa: (n) => T.sisa(n), taruh: (k, sudut) => { T.taruh(k, sudut); denyut(); }, warna: (w) => T.warna(w), arah(a) { arahCincin = a; }, giliran(i) { aktif = i; },
    // Semuanya kembali seperti awal ronde.
    pulihkan() { for (const i of [1, 2, 3]) { Object.assign(pose[i], { y: 0, condong: 0, putar: 0, miring: 0, besar: 1, gepeng: 0, tengok: 0, tunduk: 0, melayang: 0, pusing: 0 }); U(i).ekspresi('biasa'); } Object.assign(kunti, { di: 1, tingkat: 0, u: 1, dari: null, sembunyi: 0 }); U(1).kartu.visible = true; Object.assign(suasana, { nempel: 0, gelap: 0, padam: 0, merah: 0 }); jel.visible = aura.visible = kelopak.visible = false; for (const q of [...asap, ...kolam]) q.visible = false; guncangan = muncul = 0; aktif = -1; T.kosong(); if (tempat) tempat.userData.lampu.userData.ayun = 0; },
    pindahKunti, kuntiMelompat: () => jam.gerak(420, (u, v) => { pose[1].besar = 1 + 0.25 * Math.sin(Math.PI * v); }),
    // Om Wowo membesar mengikuti utang kartu.
    besarkan(utang) { return ubah(pose[2], 'besar', utang ? Math.min(1.5, 1.04 + utang * 0.045) : 1, 480, membal); },
    async hentak(i = 2) { await jam.gerak(150, (u) => { pose[i].condong = -0.14 * u; pose[i].y = 0.1 * u; }); await jam.gerak(110, (u) => { pose[i].condong = antara(-0.14, 0.2, u); pose[i].y = 0.1 * (1 - u); }, masuk); if (tempat) jam.gerak(1500, (u, v) => { tempat.userData.lampu.userData.ayun = 0.16 * Math.sin(v * 22) * (1 - v); }, (u) => u); guncang(0.05, 460); await ubah(pose[i], 'condong', 0, 300); },
    ngambek: (i, ya) => { muka(i, ya ? 'sebal' : 'biasa'); return ubah(pose[i], 'putar', ya ? (i === 3 ? -0.85 : 0.85) : 0, 520); },
    async rasuki(i, ya) { if (ya) { muka(i, 'pusing'); aura.visible = true; kepul(kepalaDunia(i), 1.2); jam.gerak(500, (u) => { pose[i].melayang = pose[i].pusing = u; aura.material.opacity = 0.75 * u; }); aura.scale.setScalar(i === 2 ? 4 : 2.9); const p = kepalaDunia(i); aura.position.set(p.x, p.y - 0.2, p.z - 0.5); await jam.tunggu(420); } else { muka(i, 'kaget', 900); await jam.gerak(320, (u) => { pose[i].melayang = pose[i].pusing = 1 - u; aura.material.opacity = 0.75 * (1 - u); }); aura.visible = false; } },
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
