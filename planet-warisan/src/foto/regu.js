// Orang-orang yang berfoto: pemain, tetangga yang diajak, dan Oyen. Terpisah dari yang di planet, karena posenya dan raut mukanya lain. Yang asli disembunyikan adegan.js selama ikut berfoto.
import * as THREE from 'three'; import { BAHAN, Model, V } from '../bentuk.js'; import * as U from '../ruang.js'; import * as T from '../tokoh.js'; import { orangBaju } from '../baju/isi.js'; import { pasangKaca } from '../baju/kaca.js'; import { PEMBELI } from '../warung/isi.js'; import { ikanUtuh, kucingBadan, kucingEkor, kucingKepala } from '../mancing/isi.js'; import { sajikan } from '../masakan/isi.js'; import * as Hias from '../hias/aturan.js'; import * as Alam from '../alam/aturan.js'; import { AIR, ALIRAN, BASAH, CERMIN, DERMAGA, HALAMAN, HALANGAN, KERBAU, PANAS, diDermaga, diJembatan, tinggiJembatan } from '../peta.js'; import { petakDi } from '../petak.js'; import { GERAK, POSE, RAUT } from './gaya.js'; import { KOMIK } from '../gaya/mutu.js';
const { sin, cos, abs, min, max, PI, hypot } = Math, JARAK = 0.68, BESAR = 0.5, jadi = (fn, benih = 5) => { const m = new Model(benih); fn(m); return m.jadi(); };
/** Teman tidak ikut memamerkan barang atau rebahan, supaya pemainnya tetap jadi pusatnya. */
const TEMANI = { masakan: 'lambai', ikan: 'lambai', rebahan: 'dua', super: 'lompat' };

/** Satu orang dengan pose dan raut tertentu. i: 'aku', atau urutan tetangga 0 sampai 3. alat: { P: pakaian pemain, piring: { resep, ... }, ikan: { jenis, cm } }. */
export function rakit(i, gaya, muka, { P, piring = { resep: 'nasgor' }, ikan } = {}) {
  const pose = POSE[gaya], tunjuk = pose.telunjuk ? 'telunjuk' : pose.jari ? 'dua' : '', tangan = KOMIK && tunjuk ? [pose.tangan[0], [...pose.tangan[1], { jari: tunjuk }]] : pose.tangan, R = i === 'aku' ? null : PEMBELI[i], raut = RAUT[muka], tegas = ['kaget', 'manyun', 'galak'].includes(muka) ? { alis: '#5a2a1c' } : null, g = R ? T.rakitOrang(R.fn, { ...R.o, tangan, raut: { ...R.raut, ...raut, ...(R.raut.alis === null ? tegas : null) } }, 5, 1) : T.rakitOrang((m, o) => orangBaju(m, { P, ...o }), { tangan, raut }, 9), kulit = R ? (i === 3 ? T.W.sawo : T.W.langsat) : P.kulit;
  if (!R) pasangKaca(g.bagian.kepala, P);
  // Jari ikut di ujung tangan kanannya. Di gaya komik jarinya sudah digambar bersama tangannya.
  if (tunjuk && !KOMIK) { const [siku, ujung] = pose.tangan[1], b = T.SENDI.tangan1, d = V(...ujung).sub(V(...siku)).normalize(), p = V(...ujung).sub(V(...b)); g.bagian.tangan1.add(jadi((m) => { if (pose.telunjuk) m.ruas(p.toArray(), p.clone().addScaledVector(d, 0.27).toArray(), 0.05, 0.042, kulit, 6); else for (const s of [-1, 1]) m.ruas([p.x + s * 0.035, p.y + 0.05, p.z + 0.02], [p.x + s * 0.11, p.y + 0.31, p.z + 0.06], 0.046, 0.04, kulit, 6); })); }
  if (pose.piring && i === 'aku') { const o = jadi((m) => sajikan(m, piring)); o.scale.setScalar(0.42); o.position.set(0, 0.82, 0.74); g.add(o); } if (pose.ikan && i === 'aku') { const { jenis, cm } = ikan || { jenis: 'gurame', cm: 36 }, o = jadi((m) => ikanUtuh(m, jenis)); o.scale.setScalar(max(0.62, min(1.5, cm / 38))); o.rotation.set(0, -PI / 2, 0); o.position.set(0, 0.84, 0.74); g.add(o); }
  return g;
}
/** Memasang gerakannya di detik ke-t. */
export function gerakkan(g, gaya, t) { const b = g.bagian, k = GERAK(gaya, t, !b.kaki0); for (const n of ['badan', 'kepala', 'tangan0', 'tangan1', 'kaki0', 'kaki1']) b[n]?.rotation.set(...k[n]); return k; }
export function oyen() { const g = new THREE.Group(), kepala = new THREE.Group(), ekor = new THREE.Group(); g.add(jadi(kucingBadan), kepala, ekor); kepala.add(jadi(kucingKepala)); ekor.add(jadi(kucingEkor)); kepala.position.set(0, 0.46, 0.07); ekor.position.set(0.02, 0.07, -0.17); return Object.assign(g, { kepala, ekor }); }
/** Yang bisa menutupi orangnya waktu difoto. Kerbau dan daun pintu lemari tidak menghalangi jalan, tapi menghalangi pandangan. */
const TETAP = [...HALANGAN.filter((h) => !h.air), { n: U.letak(HALAMAN.sawah, ...KERBAU), r: 0.72 }, { n: CERMIN.lemari, r: 0.82 }];
export const penutup = (s) => [...TETAP, ...Alam.dekatnya(s, s.orang.n), ...Hias.dekatnya(s, s.orang.n)];
/** Tanaman yang sudah tinggi. Orangnya boleh berdiri di dalamnya, tapi kameranya perlu sedikit naik. */
export const rimbun = (s) => s.petak.filter((p) => p.j && p.umur >= 2).map((p) => ({ n: p.n, r: 0.4 }));
/** Seberapa lega pandangan dari kamera ke orangnya. d: arah menuju kamera, setengah: separuh lebar barisannya, benda: yang diperiksa, jauh: jarak kameranya. Di bawah 0 berarti ada yang menutupi. */
export function lega(s, d, setengah = 0.5, benda = penutup(s), jauh = 4.2) { const n = s.orang.n, kanan = U.silang(n, d); let sisa = 9; for (const h of benda) { if (U.titik(h.n, n) < 0.8) continue; const v = U.kali(U.tambah(h.n, n, -1), U.R), maju = U.titik(v, d); if (maju < 0.2 || maju > jauh + h.r) continue; sisa = min(sisa, abs(U.titik(v, kanan)) - h.r - setengah * max(0, 1 - maju / jauh)); } return sisa; }
const buang = (g) => { g.removeFromParent(); g.traverse((o) => { o.geometry?.dispose(); if (o.material && o.material !== BAHAN) o.material.dispose(); }); };

/** Regu yang berdiri di planet. S: adegannya. */
export function buatRegu(S) {
  const regu = new Map(); let t = 0, hadap0 = null, kunci = '', slot = { kunci: '', x: new Map(), dari: 0, ke: 0 }, penutupKini = TETAP, petakKini = [];
  const tinggiTanah = (n) => (petakDi(petakKini, n) >= 0 ? 0.11 : diDermaga(n) ? DERMAGA.tinggi + 0.01 : titian(n) ?? (U.jarak(PANAS.n, n) < PANAS.r - 0.12 ? -PANAS.dalam : [...Object.values(AIR), ...ALIRAN].some((a) => U.jarak(a.n, n) < a.r - 0.05) ? -0.2 : 0.03)), titian = (n) => { const j = diJembatan(n); return j ? tinggiJembatan(j.j, j.u) + 0.02 : null; }, kosong = (n) => BASAH.every((a) => U.jarak(a.n, n) > a.r) && penutupKini.every((h) => U.jarak(h.n, n) > h.r + 0.2);
  const letakSlot = (n, kanan, d, x) => U.geser(U.geser(n, kanan, x), d, -abs(x) * 0.1);
  /** Teman berdiri di kiri dan kanan pemain. Tempat yang tertutup benda atau air dilewati, jadi barisannya boleh berat sebelah. Pemainnya sendiri tidak pernah bergeser. */
  function aturSlot(n, kanan, d, tetangga) { const k = `${tetangga.join()}|${n.map((v) => v.toFixed(3))}|${d.map((v) => v.toFixed(1))}`; if (slot.kunci === k) return; slot = { kunci: k, x: new Map(), dari: 0, ke: 0 }; const ada = [1, -1, 2, -2, 3, -3, 4, -4].map((q) => q * JARAK), urut = [...ada.filter((x) => kosong(letakSlot(n, kanan, d, x))), ...ada.filter((x) => !kosong(letakSlot(n, kanan, d, x)))]; tetangga.forEach((i, q) => { const x = urut[q]; slot.x.set(i, x); slot.dari = min(slot.dari, x); slot.ke = max(slot.ke, x); }); }
  return {
    regu, get t() { return t; }, get lebar() { return max(1.5, 1.46 + slot.ke - slot.dari); }, /** Tengah barisannya, tempat kameranya mengarah. */ tengah: (n) => (hadap0 ? U.geser(n, U.silang(n, U.satukan(U.rebahkan(hadap0, n))), (slot.dari + slot.ke) / 2) : n),
    /** Menyesuaikan siapa yang ikut, posenya, dan rautnya. n: tempat pemain, d: arah menuju kamera. */
    atur({ teman, gaya, muka, n, d, alat }) {
      const mau = ['aku', ...teman]; for (const [i, q] of regu) if (!mau.includes(i)) { buang(q.g); regu.delete(i); } const baru = JSON.stringify([gaya, muka, alat]), ganti = baru !== kunci; kunci = baru; if (ganti) t = 0;
      for (const i of mau) { let q = regu.get(i); if (q && !ganti) continue; const g = i === 'oyen' ? q?.g || oyen() : rakit(i, i === 'aku' ? gaya : TEMANI[gaya] || gaya, muka, alat); if (q) { if (i !== 'oyen') { buang(q.g); q.g = g; S.add(g); } q.v += 3.4; } else { q = { g, n, h: d, v: 5, pantul: 0, lari: 0, mulai: true }; regu.set(i, q); S.add(g); } q.gaya = i === 'aku' || i === 'oyen' ? gaya : TEMANI[gaya] || gaya; }
    },
    /** Orang-orangnya menghadap kamera di tempat berdirinya, dan baru pindah kalau kameranya sudah jauh ke samping. */
    gambar(dt, { n, d }) {
      t += dt; if (!hadap0 || abs(U.sudut(U.satukan(U.rebahkan(hadap0, n)), d, n)) > 0.95) hadap0 = d; const maju = U.satukan(U.rebahkan(hadap0, n)), kanan = U.silang(n, maju), orang = [...regu.keys()].filter((i) => i !== 'oyen'), tetangga = orang.filter((i) => i !== 'aku'); let ke = 0; aturSlot(n, kanan, maju, tetangga);
      for (const [i, q] of regu) {
        const rebah = q.gaya === 'rebahan' && i === 'aku', tuju = i === 'oyen' ? U.geser(U.geser(n, kanan, slot.x.size ? 0.34 : 0.5), maju, 0.6) : rebah ? U.geser(U.geser(n, kanan, 0.5), maju, tetangga.length ? 0.7 : 0) : i === 'aku' ? n : letakSlot(n, kanan, maju, slot.x.get(i));
        const jauh = U.jarak(q.n, tuju); if (q.mulai || jauh > 4) { q.n = tuju; q.mulai = false; } else if (jauh > 0.005) q.n = U.satukan(U.tambah(q.n, U.tambah(tuju, q.n, -1), min(1, dt * 7))); q.lari += (min(1, jauh * 1.6) - q.lari) * min(1, dt * 12);
        const mau = i !== 'oyen' && POSE[q.gaya].balik ? U.kali(d, -1) : d, depan = U.satukan(U.rebahkan(q.h, q.n)); q.h = U.putar(depan, q.n, U.sudut(depan, U.rebahkan(mau, q.n), q.n) * min(1, dt * 9)); U.ayunkan(dt, (h) => { q.v += (-q.pantul * 300 - q.v * 15) * h; q.pantul += q.v * h; });
        const g = q.g, tk = t + ke * 0.11 * (q.gaya === 'joget' ? 1 : 0.4), y = V(...q.n), zz = V(...q.h), xx = V().crossVectors(y, zz), hop = abs(sin(t * 13 + ke)) * 0.12 * q.lari; g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(xx, y, zz)); let naik = 0, s = BESAR;
        if (i === 'oyen') { s = 0.56 * 0.98; const l = q.gaya === 'lompat' ? GERAK('lompat', t).y : 0; naik = max(0, l) * 0.8; g.kepala.rotation.set(-0.1, sin(t * 0.7) * 0.2, sin(t * 1.7) * 0.08); g.ekor.rotation.set(0, 0, sin(t * 2.3) * 0.35); } else { const e = gerakkan(g, q.gaya, tk); naik = e.y * BESAR; g.rotateX(e.putar[0]); g.rotateY(e.putar[1]); g.rotateZ(e.putar[2]); }
        g.scale.set(s * (1 - q.pantul * 0.5), s * (1 + q.pantul), s * (1 - q.pantul * 0.5)); g.position.copy(y).multiplyScalar(U.R + tinggiTanah(q.n) + naik + hop); ke++;
      }
    },
    /** Titik di kepala tiap orang, untuk memeriksa siapa yang masuk bingkai. */
    kepala: () => [...regu].map(([i, q]) => ({ i, p: q.gaya === 'rebahan' && i === 'aku' ? U.tambah(U.kali(q.n, U.R + 0.4), U.silang(q.n, q.h), -0.5) : U.kali(q.n, U.R + (i === 'oyen' ? 0.35 : 0.72)) })),
    /** Mencatat hiasan di sekitar pemain, supaya temannya tidak berdiri di dalamnya. */ sekitar(s) { penutupKini = penutup(s); petakKini = s.petak; }, bersih() { for (const q of regu.values()) buang(q.g); regu.clear(); hadap0 = null; kunci = slot.kunci = ''; slot.dari = slot.ke = 0; } };
}
