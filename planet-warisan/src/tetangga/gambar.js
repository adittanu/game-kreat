// Gambar keempat tetangga beserta jemuran, tumpeng, dan benderanya. Hanya membaca keadaan: letak dan kesibukannya dari aturan.js, dan yang diputuskan di sini cuma geraknya.
import * as THREE from 'three'; import { V } from '../bentuk.js'; import * as B from '../benda.js'; import * as T from '../tokoh.js'; import * as U from '../ruang.js'; import { AWAN, JEMURAN } from '../angka.js'; import { HALAMAN, JEMURAN3 } from '../peta.js'; import { syalTetangga } from '../musim/isi.js'; import { taruh } from '../planet.js'; import * as Aturan from './aturan.js'; import * as I from './isi.js';
const { sin, cos, PI, min, max, abs, exp } = Math, R = U.R, campur = (a, b, k) => a + (b - a) * k, halus = (k) => k * k * (3 - 2 * k), UJANG = 3;
/** Warna kerudung dan kain Bu Tuti, Bu Nining, dan Bu Ratmi. */
export const BAJU = [{}, { kerudung: '#57b8a8', batik: ['#8a3f5c', '#a34d6d', '#73324b', '#f0c868'] }, { kerudung: '#f0b23e', batik: ['#2f6f5c', '#3b8a72', '#275c4c', '#f6e0a8'] }];
/** Tempat duduk Pak Ujang di posnya, dan tinggi lantainya. */
const DUDUK = U.letak(HALAMAN.ronda, -0.16, -0.02), LANTAI = 0.44;
/** Bentuk satu tetangga sebagai satu benda, misalnya untuk ikon. */
export const wajah = (m, i, raut) => (i === UJANG ? T.peronda(m, { raut: { mata: 'bulat', mulut: 'senyum', kumis: '#33272a', ...raut } }) : T.ibu(m, { ...BAJU[i], raut: { mulut: 'senyum', alis: null, ...raut } }));

/** S: tempat semuanya digambar. Selebihnya fungsi dari adegan.js. */
export function buatWarga(S, { rakit, rakitDua, diam, berdiri }) {
  const orang = [0, 1, 2, UJANG].map((i) => {
    const fn = i === UJANG ? T.peronda : T.ibu, dasar = i === UJANG ? { raut: { mata: 'bulat', mulut: 'senyum', kumis: '#33272a' } } : { ...BAJU[i], raut: { mulut: 'senyum', alis: null } }, lain = i === UJANG ? { raut: { mata: 'merem', mulut: 'senyum', kumis: '#33272a' } } : { ...BAJU[i], raut: { mulut: 'mangap', alis: '#5a2a1c' } };
    // Kepalanya dua: yang biasa, dan yang marah. Untuk Pak Ujang, yang kedua sedang ketiduran.
    const g = new THREE.Group(), b = T.rakitOrang(fn, dasar, 5, 0.72, 0.62), kepala2 = rakitDua((m) => fn(m, { ...lain, langkah: 0, bagian: 'kepala', tangan: [] }), 5); kepala2.position.copy(b.bagian.kepala.position); b.add(kepala2); const syal = rakit((m) => syalTetangga(m, i)); b.bagian.badan.add(syal); g.add(b); g.scale.setScalar(i === UJANG ? 0.46 : 0.48); S.add(g);
    const j = JEMURAN3[i], kain = j && rakit((m) => B.jemuran(m), 5, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); if (kain) { diam(kain, taruh(HALAMAN[j.h], j.x, j.z, { putar: j.putar, tinggi: -0.02 })); S.add(kain); }
    const sandal = j && rakit((m) => { m.kotak(0.17, 0.05, 0.36, '#2f7fd0', [0, 0, 0], { atas: 0.92 }); m.kotak(0.14, 0.02, 0.32, '#fff6e4', [0, 0.03, 0]); m.kotak(0.15, 0.04, 0.05, '#e2452f', [0, 0.07, 0.05]); }); if (sandal) { sandal.visible = false; S.add(sandal); }
    return { i, g, b, kepala2, syal, kain, sandal, bawaan: {}, n: null, hadap: null, tinggi: 0, f: i * 1.3, k: 0, lari: 0, senang: 0, lompat: 0, basah: 0, payung: 0, ucap: 0, duduk: null, dari: null, pindah: 1, t: 0 };
  });
  /* Barang bawaannya baru dibentuk waktu pertama dipakai, supaya gamenya tidak lebih lama dibuka. */
  const BAWAAN = { payung: (q) => rakit((m) => I.payungDaun(m, q.i === UJANG ? 0.42 : 0.08)), joran: () => rakit((m) => I.joranJaga(m)), padang: () => rakit((m) => I.bakul(m, 'padang')), teh: () => rakit((m) => I.bakul(m, 'teh')), topi: (q) => rakit((m) => I.topiPesta(m, I.WARNA_TOPI[q.i], q.i === UJANG ? 1 : 0)) };
  const bawa = (q, nama, ya, di = q.b) => { if (!ya) { if (q.bawaan[nama]) q.bawaan[nama].visible = false; return null; } const x = q.bawaan[nama] ??= di.add(BAWAAN[nama](q)).children.at(-1); x.visible = true; return x; };
  /* Tumpeng dan benderanya. Bendera Pak Ujang digantung di atap posnya. */
  const pesta = { g: null, pos: null, bendera: null, kunci: '' };
  function gambarPesta(s, saring) {
    const m = Aturan.meja(s), diPos = m?.i === UJANG; if (!m) { if (pesta.g) pesta.g.visible = false; if (pesta.pos) pesta.pos.visible = false; pesta.kunci = ''; return; }
    if (!pesta.g) { pesta.g = new THREE.Group(); pesta.g.add(rakit(I.tumpeng)); S.add(pesta.g); } if (diPos && !pesta.pos) { pesta.pos = rakit(I.benderaPos); diam(pesta.pos, taruh(HALAMAN.ronda, 0, 0, { putar: -0.1 })); S.add(pesta.pos); } if (!diPos && !pesta.bendera) { pesta.bendera = rakit(I.bendera); pesta.bendera.position.z = -0.62; pesta.g.add(pesta.bendera); }
    const k = m.n.join(); if (pesta.kunci !== k) { pesta.kunci = k; berdiri(pesta.g, m.n, m.hadap, 0.01); } pesta.g.visible = !saring || saring(m.n); if (pesta.pos) pesta.pos.visible = diPos && pesta.g.visible; if (pesta.bendera) pesta.bendera.visible = !diPos;
  }
  const arahKe = (a, b) => (U.jarak(a, b) > 0.05 ? U.menuju(a, b) : U.rangka(a).bawah);

  function satu(q, dt, s, L) {
    const { i } = q, o = s.tetangga.orang[i], bagian = q.b.bagian, jemur = s.jemuran[i], duduk = Aturan.diPos(s, i), tuju = duduk ? DUDUK : o.n, jauh = q.n ? U.jarak(q.n, tuju) : 99; q.t += dt;
    /* Letaknya mengejar aturan dengan halus. Kalau terlalu jauh, misalnya sesudah tidur, dia langsung ada di sana. */
    if (jauh > 2.2) { q.n = [...tuju]; q.tinggi = duduk ? LANTAI : 0.02; q.duduk = duduk; q.pindah = 1; q.hadap = [...o.hadap]; } else if (q.duduk !== duduk) { q.duduk = duduk; q.dari = { n: q.n, y: q.tinggi }; q.pindah = 0; }
    if (q.pindah < 1) { q.pindah = min(1, q.pindah + dt / 0.6); const e = halus(q.pindah); q.n = U.satukan(U.tambah(U.kali(q.dari.n, 1 - e), tuju, e)); q.tinggi = campur(q.dari.y, duduk ? LANTAI : 0.02, e) + 0.3 * sin(PI * e); } else q.n = U.satukan(U.tambah(q.n, U.tambah(tuju, q.n, -1), 1 - exp(-dt * 18)));
    const jalan = !o.tiba && o.laju > 0.2, lari = jalan && o.buru > 0; q.k += ((jalan ? 1 : 0) - q.k) * min(1, dt * 9); q.lari += ((lari ? 1 : 0) - q.lari) * min(1, dt * 8); q.f += dt * (jalan ? o.laju * 5.2 : 0); q.senang = max(0, q.senang - dt); q.ucap = max(0, q.ucap - dt);
    /* Yang dipandang: lawan bicaranya, awan yang terlalu dekat jemurannya, atau yang ditulis aturan. */
    const marah = jemur?.marah > 0, bicara = i === L.bicara, awas = jemur && !marah && !bicara && !jalan && U.jarak(L.a, q.n) < 2.6, liat = bicara && L.arah ? (duduk ? o.hadap : U.satukan(U.rebahkan(U.tambah(arahKe(q.n, L.o), L.arah, 0.75), q.n))) : jalan ? o.hadap : (marah || q.senang) && !duduk ? arahKe(q.n, L.o) : awas ? arahKe(q.n, L.a) : o.hadap; q.hadap = U.satukan(U.rebahkan(q.hadap, q.n)); q.hadap = U.putar(q.hadap, q.n, U.sudut(q.hadap, liat, q.n) * min(1, dt * (jalan ? 12 : 7)));
    if (jemur) { const w = q.kain.material.color; q.basah += ((jemur.basah > 0.05 ? min(1, jemur.basah + 0.3) : 0) - q.basah) * min(1, dt * 4); w.setRGB(1 - 0.38 * q.basah, 1 - 0.3 * q.basah, 1 - 0.12 * q.basah); const sd = q.sandal; sd.visible = jemur.sandal > 0; if (sd.visible) { const e = 1 - jemur.sandal / JEMURAN.terbang, asal = U.jarak(q.n, L.a) > 4 ? U.geser(L.a, U.menuju(L.a, q.n), 4) : q.n, n = V(...asal); sd.position.copy(n).multiplyScalar(R + 1.2).lerp(L.awan, e).addScaledVector(n, sin(e * PI) * 0.7); sd.rotation.set(L.t * 17, L.t * 9, 0); } }
    q.g.visible = !L.ikut?.includes(i) && (!L.saring || L.saring(q.n)); if (!q.g.visible) return;

    const girang = min(1, q.senang * 2), t = L.t + i * 1.7, ayun = sin(q.f), hentak = marah ? abs(sin(L.t * 9)) * 0.16 * min(1, jemur.marah - 6 > 0 ? 1 : 0.35) * (1 - q.k) : 0; berdiri(q.g, q.n, q.hadap, q.tinggi + abs(sin(L.t * 7.5)) * 0.13 * girang + abs(ayun) * (0.05 + 0.03 * q.lari) * q.k + hentak);
    q.b.rotation.set((0.05 + 0.13 * q.lari) * q.k, 0, ayun * 0.075 * q.k); q.b.scale.y = 1 + sin(t * 1.8) * 0.013; const lelap = i === UJANG && duduk && !bicara && !q.ucap && !girang && L.ultah !== UJANG && !L.tamuPos && U.jarak(L.o, HALAMAN.ronda) > 2.3, dua = marah || lelap; q.kepala2.visible = dua; bagian.kepala.visible = !dua; q.syal.visible = L.salju > 0.45;
    const di = o.tiba ? o.ke : '', gaya = jalan ? '' : Aturan.gaya(s, i), hujan = !duduk && !marah && !lari && (L.deras > 0.06 || (s.hujan && U.jarak(L.a, q.n) < AWAN.jejak + 0.5)); q.payung += ((hujan ? 1 : 0) - q.payung) * min(1, dt * 9);
    const payung = bawa(q, 'payung', q.payung > 0.03); if (payung) payung.scale.setScalar(q.payung); const memancing = !!bawa(q, 'joran', i === UJANG && di === 'danau' && !hujan), petik = gaya === 'petik'; for (const n of ['padang', 'teh']) if (n === o.ke || q.bawaan[n]) bawa(q, n, n === o.ke); const ultah = L.ultah; bawa(q, 'topi', ultah === i || (ultah >= 0 && o.ke === Aturan.RUMAHNYA[ultah]), bagian.kepala);
    /* Lengan dan kepalanya. */
    const angkat = marah && jemur.marah > 5 && !jalan ? 1 : 0; q.lompat += (angkat - q.lompat) * min(1, dt * 14); const kata = q.ucap > 0 || bicara ? 1 : gaya === 'ngobrol' ? max(0, min(1, (sin(t * 0.8) - 0.35) * 5)) : 0, isyarat = kata * (0.75 + 0.3 * sin(t * 6.5));
    let kiri = -ayun * 0.6 * q.k, kanan = ayun * 0.6 * q.k, zk = -(0.3 * q.lompat + 0.1 * sin(t * 1.7)), zn = 0.3 * q.lompat + 0.1 * sin(t * 1.7), tunduk = 0; const atas = -2.4 * q.lompat - (awas ? 0.6 : 0) - 1.9 * girang; kiri += atas; kanan += atas - isyarat * (1 - girang);
    if (q.lari > 0.02) { kiri = campur(kiri, -2.3, q.lari); kanan = campur(kanan, -2.3, q.lari); zk -= 0.35 * q.lari * sin(L.t * 17); zn += 0.35 * q.lari * sin(L.t * 17 + 1); } if (o.ke === 'padang' || o.ke === 'teh') { kiri = campur(kiri, -0.25, 1 - girang); zk = 0; } if (petik && !girang) { const p = max(0, sin(t * 2.1)); tunduk = 0.3 + 0.1 * p; kanan = -0.5 - 0.55 * p; zn = -0.35 * p; } if (memancing) { kiri = -0.62; kanan = -0.42; zk = 0.3; zn = -0.1; }
    if (q.payung > 0.03) { kanan = campur(kanan, -2.4, q.payung); zn = campur(zn, 0.06 * sin(t * 1.3), q.payung); } bagian.tangan0.rotation.set(kiri, 0, zk); bagian.tangan1.rotation.set(kanan, 0, zn); bagian.badan.rotation.x = tunduk; const angguk = kata * 0.07 * sin(t * 5.2) + (lelap ? 0.2 + 0.05 * sin(t * 0.9) : 0); bagian.kepala.rotation.set(tunduk * 0.7 + angguk, 0, -ayun * 0.05 * q.k + (gaya === 'ngobrol' ? 0.06 * sin(t * 0.6) : 0)); bagian.kepala.position.z = tunduk * 1.05; q.kepala2.rotation.set(angguk, 0, marah ? sin(L.t * 21) * 0.05 : 0);
  }
  return {
    orang,
    /** L: { o letak pemain, a letak awan, awan titiknya di ruang, bicara tetangga yang diajak ngobrol, arah kameranya, ikut yang sedang difoto, salju, deras, t, saring }. */
    gambar(dt, s, L) { L.ultah = Aturan.ulangTahun(s.hari); L.tamuPos = s.tetangga.orang.some((o, i) => i !== UJANG && o.ke === 'ronda' && o.tiba); for (const q of orang) satu(q, dt, s, L); gambarPesta(s, L.saring); },
    /** Melompat kegirangan selama beberapa detik. */
    girangkan(i, lama) { orang[i].senang = lama; }, /** Menggerakkan tangan seperti orang yang sedang bicara. */
    ucapkan(i, lama) { orang[i].ucap = lama; }, diamkan(i) { orang[i].lompat = 0; },
    /** Letak yang sedang digambar, dan tinggi kepalanya. */
    letak: (i) => orang[i].n || DUDUK, tinggi: (i) => orang[i].tinggi + (i === UJANG ? 1.24 : 1.12),
    /** Dipakai waktu planetnya diganti: semuanya langsung ada di tempatnya. */
    ulang() { for (const q of orang) { q.n = null; q.senang = q.ucap = q.payung = q.k = q.lari = 0; } pesta.kunci = ''; },
  };
}
