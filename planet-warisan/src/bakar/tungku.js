// Gambar tempat bakar ikannya dari dekat, dan cara jari menggerakkan alatnya. Hanya membaca keadaan dari bakar/aturan.js, tidak pernah mengubahnya.
import * as THREE from 'three'; import { V } from '../bentuk.js'; import * as I from './isi.js'; import * as D0 from '../mancing/isi.js'; import { KERAT, garisKerat } from './aturan.js'; import { ayunkan } from '../ruang.js'; import { taruhDi, tepiDanau } from './tepi.js'; import { buatKucing } from '../dekat/kucing.js';
const { sin, PI, min, max, abs, floor, random } = Math, campur = (a, b, k) => a + (b - a) * k, jepit = (x, a = 0, b = 1) => max(a, min(b, x)), halus = (k) => { k = jepit(k); return k * k * (3 - 2 * k); };
/* Empat tempat kerja, berjajar dari kiri ke kanan */
const TAMPAH = -7.6, TALENAN = -4.4, DAUN = 4.4, ALAS = 0.165, TEMPAT = { pilih: TAMPAH, sisik: TALENAN, kerat: TALENAN, kipas: 0, panggang: 0, peras: DAUN };

export function buatTungku(P) {
  const { S } = P, benda = (fn, o) => P.benda(fn, o), taruh = taruhDi(P), tegak = () => P.ukuran.T > P.ukuran.L, layar = () => min(P.ukuran.L, P.ukuran.T);
  const BIDIK = {
    pilih: { ke: [TAMPAH, 0.1, 0.05], l: 3.35, t: 3.3, miring: 1.0, datar: { l: 5, t: 3.2 } }, sisik: { ke: [TALENAN, 0.2, 0.05], l: 2.75, t: 2.6, miring: 1.05, datar: { l: 4, t: 2.15 } }, kerat: { ke: [TALENAN, 0.2, 0.05], l: 2.6, t: 2.4, miring: 1.12, datar: { l: 4, t: 2.0 } },
    kipas: { ke: [0, 0.45, 0.24], l: 3.05, t: 3.5, miring: 0.86, datar: { ke: [0, 0.45, 0.35], l: 4.4, t: 3.1 } }, panggang: { ke: [0, 0.78, 0.24], l: 2.75, t: 3.3, miring: 0.92, datar: { ke: [0, 0.78, 0.3], l: 4.5, t: 2.95 } }, peras: { ke: [DAUN, 0.2, 0.05], l: 2.95, t: 2.7, miring: 0.86, datar: { l: 4.4, t: 2.4 } },
    jadi: { ke: [DAUN, 0.25, 0.08], l: 2.95, t: 2.1, miring: 0.62 }, hangus: { ke: [0.3, 0.75, 0.1], l: 3.5, t: 2.9, miring: 0.72 },
  };
  /* Danau, bale, tungku, dan baranya sama untuk semua yang dibakar */
  const TD = tepiDanau(P), Mx = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), A = V(), B = V();
  /* Benda yang diam */
  taruh((m) => I.tampah(m, 1.52), TAMPAH, 0, 0); taruh((m) => I.daunAlas(m, 1.12, 1.9), TAMPAH, 0.06, 0, { ry: 0.12 }); taruh(I.talenan, TALENAN, 0, 0); taruh(I.sajian, DAUN, 0, 0); taruh(D0.ember, -6.0, 0, -0.95, { s: 1.15 });

  /* Alat */
  const jepit2 = P.grup(), kipas = P.grup(), kuas = P.grup(), pisau = P.grup(), jeruk = P.grup(); benda((m) => I.jepitan(m, true), { induk: jepit2 }); benda((m) => I.jepitan(m, false), { induk: jepit2 }); benda(I.kipas, { induk: kipas }); benda(I.kuas, { induk: kuas }); benda(I.pisau, { induk: pisau }); benda(I.jeruk, { induk: jeruk }); jepit2.visible = false; const mangkuk = taruh(I.mangkukBumbu, -1.0, 0, 1.4);
  /* Garis putus-putus yang harus disayat */
  const garis = KERAT.x.map(() => P.grup()), bahanGaris = new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, transparent: true, side: THREE.DoubleSide }), buatGaris = (q) => garis.forEach((g, i) => { for (let n = 0; n < 6; n++) { const a = -0.165 + n * 0.057, b = a + 0.034, T = (z, s, l) => [garisKerat(i, z) + s * l, q.K(garisKerat(i, z), z * q.ukur.z) + 0.012, z * q.ukur.z], pita = (m, l, p, w) => m.bidang([T(a - p, -1, l), T(b + p, -1, l), T(b + p, 1, l), T(a - p, 1, l)], w, 0); benda((m) => { pita(m, 0.019, 0.007, '#2a2450'); pita(m, 0.011, 0, '#ffe04a'); }, { induk: g, bahan: bahanGaris, bayang: false }).renderOrder = 6; } q.g.add(g); });
  /* Ikan di tampah */
  const pilihan = []; let ikan = null; const buatPilihan = (daftar) => { const n = daftar.length, dua = n > 3, baris = dua ? Math.ceil(n / 2) : n; daftar.forEach((j, i) => { const g = P.grup(), s = I.UKUR[j].s * (dua ? 0.62 : n > 2 ? 0.8 : 0.95), b = dua ? floor(i / 2) : i, x = dua ? (i % 2 ? 0.67 : -0.67) * (i === n - 1 && n % 2 ? 0 : 1) : 0, jarak = dua ? 0.78 : n > 2 ? 0.82 : 1.05; benda((m) => I.ikanMentah(m, j), { induk: g }); g.scale.setScalar(s); g.position.set(TAMPAH + x, 0.24, (b - (baris - 1) / 2) * jarak + 0.02); g.rotation.y = 0.1 * sin(i * 2.3 + 1); pilihan.push(g); }); };
  /* Kucing kampung yang ikut pindah ke tempat kerja berikutnya */
  const TEMPAT_KUCING = { pilih: [TAMPAH + 1.1, -1.32], sisik: [TALENAN + 0.75, -1.22], kerat: [TALENAN + 0.75, -1.22], kipas: [1.42, -1.28], panggang: [0.95, -1.28], peras: [DAUN + 0.85, -1.18], jadi: [DAUN + 0.8, -1.05], hangus: [1.5, 0.3] }, kucing = buatKucing(P, TEMPAT_KUCING, [TAMPAH + 1.25, -1.25]);

  /* Jari */
  const jari = new Map(); let waktu = 0, ketuk = -1; const gagang = () => jepit2.localToWorld(V(0, 0, I.GAGANG.z)), letakKipas = () => (tegak() ? V(0.98, 0.5, 1.42) : V(1.82, 0.5, 0.95)), letakMangkuk = () => (tegak() ? V(-0.98, 0, 1.42) : V(-1.8, 0, 0.9)), tinggiIkan = () => (ikan ? ikan.g.position.y + ikan.K(0, 0) * ikan.ukur.s * 0.8 : 0.4), diIkan = (x, y) => { const p = P.diBidang(x, y, tinggiIkan()); return p && ikan ? ikan.keAturan(p) : null; };
  const J = {
    turun(id, x, y, sentuh, k) {
      const l = k.langkah, j = { x, y, x0: x, y0: y, naik: 0, apa: null }; if (l === 'pilih' && !k.ikan) { const i = P.yangKena(x, y, pilihan.map((g, i) => [String(i), g.position, pilihan.length > 3 ? 78 : 105])); if (i !== null) ketuk = +i; return null; }
      if (l === 'sisik' || l === 'kerat') j.apa = 'pisau'; if (l === 'kipas') j.apa = 'kipas'; if (l === 'peras') { j.apa = 'peras'; j.naik = sentuh ? 46 : 0; }
      if (l === 'panggang') { const q = diIkan(x, y), g = P.kePiksel(gagang()), kena = q && abs(q.x) < 0.56 && abs(q.z) < 0.3; j.apa = kena && k.angkat < 0.1 ? 'kuas' : abs(x - g.x) < max(46, layar() * 0.13) && y > P.kePiksel(jepit2.position).y ? 'gagang' : x > P.ukuran.L / 2 ? 'kipas' : 'kuas'; if (j.apa === 'kuas') j.naik = sentuh ? 16 : 0; if (j.apa === 'gagang' && J.pegang('gagang')) j.apa = null; }
      if (!j.apa) return null; jari.set(id, j); return j.apa;
    },
    geser(id, x, y) { const j = jari.get(id); if (j) { j.x = x; j.y = y; } }, naik(id) { jari.delete(id); }, lepas() { jari.clear(); ketuk = -1; }, get ada() { return jari.size > 0; }, pegang: (nama) => [...jari.values()].some((j) => j.apa === nama),
  };
  /** Mengubah yang dipegang jari jadi masukan aturan. */
  function masukan(k) {
    const m = {}; if (ketuk >= 0) { m.ketuk = ketuk; ketuk = -1; }
    for (const j of jari.values()) {
      if (j.apa === 'pisau' || j.apa === 'kuas' || j.apa === 'peras') { const q = diIkan(j.x, j.y - j.naik); if (q) m[j.apa] = j.apa === 'peras' ? { x: jepit(q.x, -0.4, 0.4), z: jepit(q.z, -0.14, 0.14) } : q; if (j.apa === 'kuas') D.ujungKuas = P.diBidang(j.x, j.y - j.naik, tinggiIkan()); }
      if (j.apa === 'kipas') m.kipas = (j.x - P.ukuran.L * (k.langkah === 'kipas' ? 0.5 : 0.76)) / (layar() * (k.langkah === 'kipas' ? 0.42 : 0.3)); if (j.apa === 'gagang') { const d = j.y0 - j.y; m.angkat = jepit(d / (layar() * 0.32)); m.tarik = jepit(-d / max(46, min(layar() * 0.2, P.ukuran.T - j.y0 - 14))); }
    } return m;
  }

  /* Satu gambar */
  const D = { t: 0, jatuh: 1, jatuhV: 0, kuasP: V(-1, 0.4, 1.4), kuasG: V(0, 1, 0), pisauP: V(TALENAN + 1.1, 0.5, 0.6), yaw: 0, kipasX: 0, miring: 0, jerukP: V(DAUN + 1, 0.8, 0.5), ujungKuas: null, terbang: 0, dariP: V(), mekar: [0, 0, 0], pudar: 0, asap: 0, kilat: 0, tekanJ: 0, spin: 0, tunjuk: 0, pantul: 0, vPantul: 0 }, t1 = V(), t2 = V(), t3 = V(), arah = V(), bahu = [V(), V()], KX = V(1, 0, 0), KZ = V(0, 0, 1), Q2 = new THREE.Quaternion(), SUMBU = V(0, 1, 0);
  function gambar(dt, k, layarnya) {
    waktu += dt; D.t += dt; const l = k.langkah, main = layarnya === 'main', hangus = layarnya === 'hangus'; if (!pilihan.length) buatPilihan(k.pilihan); if (k.ikan && !ikan) { ikan = I.buatIkan(P, k.ikan, S); buatGaris(ikan); ikan.tebal = max(ikan.K(-0.1, 0), ikan.K(-0.2, 0)) * ikan.ukur.s; const g = pilihan[k.pilihan.indexOf(k.ikan)]; g.visible = false; ikan.g.position.copy(g.position); ikan.g.scale.copy(g.scale); D.dariP.copy(g.position); D.dariS = g.scale.x; }
    TD.gambarAir(dt, D.t); pilihan.forEach((g, i) => { g.position.y = 0.24 + (k.ikan ? 0 : max(0, sin(D.t * 2.6 - i * 0.9)) ** 8 * 0.07); });


    /* Ikan dan jepitannya */
    const atas = 1 - k.bawah; if (ikan) {
      const o = ikan.g, s = ikan.ukur.s; if (l === 'pilih') { D.terbang = min(1, D.terbang + dt / 0.62); const e = halus(D.terbang); o.position.set(campur(D.dariP.x, TALENAN, e), campur(D.dariP.y, ALAS + ikan.tebal, e) + sin(e * PI) * 0.9, campur(D.dariP.z, 0, e)); o.scale.setScalar(campur(D.dariS, s, e)); o.rotation.set(sin(e * PI) * 0.4, 0, sin(e * PI) * 0.25); }
      if (l === 'sisik' || l === 'kerat' || l === 'kipas') { const g = k.pisau.tekan ? min(1, k.pisau.laju * 0.4) : 0; o.scale.setScalar(s); o.rotation.set(0, sin(D.t * 31) * 0.012 * g, 0); o.position.set(TALENAN + sin(D.t * 37) * 0.012 * g, ALAS + ikan.tebal, 0); }
      if (l === 'panggang') {
        // Jepitannya jatuh ke atas bata, miring waktu diintip, dan berputar di gagangnya waktu dibalik.
        ayunkan(dt, (h) => { D.jatuhV -= 13 * h; D.jatuh += D.jatuhV * h; if (D.jatuh < 0) { if (D.jatuhV < -1.6) { P.guncang(0.1); P.percik.tabur([0, 0.5, 0.1], { n: 8, warna: ['#ffb84a', '#ff7a2a'], kuat: 0.6, naik: 2.2, besar: 0.025, berat: 5 }); } D.jatuh = 0; D.jatuhV *= -0.28; } D.vPantul += (-D.pantul * 260 - D.vPantul * 16) * h; D.pantul += D.vPantul * h; });
        const e = k.balik >= 0 ? halus(k.balik) : 0, miring = 1.3 * halus(k.angkat / 0.6) * (1 - halus(e * 1.6)); // Yang hangus dibalik sendiri, supaya bagian gosongnya yang kelihatan.
        if (hangus && k.sisi[k.bawah].gosong[3] >= k.sisi[1 - k.bawah].gosong[3]) D.tunjuk = min(1, D.tunjuk + dt / 0.8); const u = halus(D.tunjuk); D.spin = (k.catatan.balik + e + u) * PI; Q.setFromAxisAngle(KX, -miring); jepit2.quaternion.copy(Q).multiply(Q2.setFromAxisAngle(KZ, D.spin)); jepit2.position.set(0, I.TUNGKU.rak + D.jatuh + D.pantul + sin(e * PI) * 0.95 + sin(u * PI) * 0.6 + 0.12 * k.angkat, -0.6).add(t1.set(0, 0, 0.6).applyQuaternion(Q)); jepit2.position.z += k.tarik * 0.22 + D.jatuh * 0.1; jepit2.visible = true; jepit2.scale.y = (ikan.tebal + 0.012) / 0.2; o.position.copy(jepit2.position); o.quaternion.copy(jepit2.quaternion); o.scale.setScalar(s); D.terbang = 0; D.dariP.copy(o.position);
      }
      if (l === 'peras') { D.terbang = min(1, D.terbang + dt / 0.7); const e = halus(D.terbang); o.position.set(campur(D.dariP.x, DAUN, e), campur(D.dariP.y, 0.1 + ikan.tebal, e) + sin(e * PI) * 0.8, campur(D.dariP.z, -0.12, e)); o.rotation.set(0, 0, (k.catatan.balik % 2) * PI); if (e >= 1 && !D.sampai) { D.sampai = true; P.guncang(0.12); D.vPantul = 0; } jepit2.position.set(0, I.TUNGKU.rak, 0); jepit2.quaternion.identity(); }
      ikan.gambar(k, D.t, atas); garis.forEach((g, i) => { g.visible = main && l === 'kerat' && k.kerat[i] === null; }); bahanGaris.opacity = 0.65 + 0.35 * sin(D.t * 7);
    }

    /* Bara, cahayanya, dan percik apinya */
    const nyala = l === 'kipas' || l === 'panggang' || l === 'peras', b = nyala ? k.bara : 0.1; const a = k.api, hidup = l === 'panggang' && !hangus;
    TD.gambarBara(dt, D.t, { b, laju: k.kipas.laju, nyala: nyala && main, api: hidup ? a.t : 0, x0: a.x * (ikan ? ikan.ukur.s : 1.9) * (k.catatan.balik % 2 ? -1 : 1), kecil: hidup || l === 'kipas' ? max(0, b - 0.78) * 1.6 : 0 });
    /* Uap dan asapnya */
    if (l === 'panggang' && ikan) { const g = max(...k.sisi.map((s) => s.gosong.reduce((x, y) => x + y, 0) / 8)), kena = k.balik < 0 && k.angkat < 0.3 ? 1 : 0.2; P.uap.alir(dt, [ikan.g.position.x, ikan.g.position.y + 0.12, ikan.g.position.z - 0.2], hangus ? 11 : kena * (2 + b * 5 + g * 8), { warna: g > 0.3 || hangus ? '#5b5058' : k.api.t > 0 ? '#c9bfc0' : '#ffffff', besar: 0.13 + g * 0.14, naik: 0.95, lebar: 0.62, lama: 1.3 }); } if (l === 'kipas') P.uap.alir(dt, [0, 0.55, -0.1], max(0, 0.75 - b) * 4 + k.kipas.laju * 0.6, { warna: '#d8d2d6', besar: 0.13, naik: 0.9, lebar: 0.6 }); if (l === 'peras') P.uap.alir(dt, [DAUN, 0.5, -0.15], D.terbang >= 1 ? 2.2 : 0, { besar: 0.11, naik: 0.7, lebar: 0.55, lama: 1.5 });

    /* Pisau */
    const kanan = { ada: false, p: t2.set(0, 0, 0), g: arah.set(0, 1, 0) }, kiri = { ada: false, p: t3.set(0, 0, 0), g: V(0, 1, 0) }, X = V(); D.yaw += ((l === 'kerat' ? -0.72 : 0) - D.yaw) * min(1, dt * 9); pisau.visible = l === 'sisik' || l === 'kerat' || (l === 'pilih' && !!ikan); if (pisau.visible) { const tekan = k.pisau.tekan && ikan; if (tekan) { X.copy(ikan.keAdegan(k.pisau.x, k.pisau.z)); X.y = max(X.y, ALAS + 0.02) + 0.012; } else X.set(TALENAN + (tegak() ? 0.62 : 1.5), 0.58 + 0.025 * sin(D.t * 2.2), 0.62); D.pisauP.lerp(X, min(1, dt * (tekan ? 34 : 9))); pisau.position.copy(D.pisauP); pisau.rotation.set(l === 'sisik' ? 0.5 : 0.1, D.yaw, 0); if (main) { kanan.ada = l !== 'pilih'; kanan.p.copy(I.GAGANG_PISAU).applyEuler(pisau.rotation).add(D.pisauP); kanan.g.copy(I.ARAH_PISAU).applyEuler(pisau.rotation); } }
    /* Kipas: di tengah waktu menyalakan bara, di pinggir waktu memanggang. */
    const tengah = l === 'kipas', dipakai = tengah || J.pegang('kipas') || k.kipas.laju > 0.25; kipas.visible = l === 'kipas' || l === 'panggang'; if (kipas.visible) { const p = letakKipas(), x = tengah ? jepit(k.kipas.x, -1.1, 1.1) * 1.15 : p.x + jepit(k.kipas.x, -0.9, 0.9) * (dipakai ? 0.36 : 0), lama = kipas.position.x; if (tengah) p.set(0, 0.92, 1.28); kipas.position.set(campur(lama, x, min(1, dt * 30)), campur(kipas.position.y, p.y + (dipakai ? 0.12 : 0), min(1, dt * 8)), campur(kipas.position.z, p.z, min(1, dt * 8))); const v = jepit((kipas.position.x - lama) / max(dt, 0.004), -6, 6); D.miring += (v * -0.085 - D.miring) * min(1, dt * 16); kipas.rotation.set(-0.62, v * 0.04, D.miring + (dipakai ? 0 : -0.35)); kipas.scale.setScalar(tengah ? 1 : 0.82); if (main && dipakai) { kanan.ada = true; kanan.p.set(0, -0.88, 0.03).applyEuler(kipas.rotation).multiplyScalar(kipas.scale.x).add(kipas.position); kanan.g.set(0, 1, 0).applyEuler(kipas.rotation); } }
    /* Mangkuk bumbu dan kuas serainya */
    { const p = letakMangkuk(), olesi = l === 'panggang' && (k.kuas.tekan || J.pegang('kuas')); mangkuk.position.set(p.x, 0, p.z); mangkuk.visible = kuas.visible = l === 'panggang' || l === 'kipas'; if (k.kuas.tekan && ikan) { X.copy(ikan.keAdegan(jepit(k.kuas.x, -0.5, 0.5), jepit(k.kuas.z, -0.2, 0.2), atas ? 1 : -1)); X.y = max(X.y, jepit2.position.y) + 0.03; } else if (olesi && D.ujungKuas) X.copy(D.ujungKuas).setY(tinggiIkan() + 0.05); else X.set(p.x, 0.27, p.z); D.kuasP.lerp(X, min(1, dt * (olesi ? 30 : 10))); kuas.position.copy(D.kuasP); t1.set(olesi ? -0.42 : -0.2, 0.86, olesi ? 0.5 : -0.22).normalize(); t1.x += sin(D.t * 24) * min(0.12, k.kuas.laju * 0.03) * (olesi ? 1 : 0); D.kuasG.lerp(t1, min(1, dt * 12)); kuas.quaternion.setFromUnitVectors(SUMBU, t1.copy(D.kuasG).normalize()); if (main && olesi) { kiri.ada = true; kiri.p.copy(D.kuasG).normalize(); kiri.g.copy(kiri.p); kiri.p.multiplyScalar(0.86).add(D.kuasP); } }
    /* Tangan yang memegang gagang jepitan. Waktu ikannya diangkat, tangannya disembunyikan supaya tidak menutupi bagian bawah yang mau dilihat. */
    if (main && l === 'panggang' && k.balik < 0 && k.angkat < 0.2 && (J.pegang('gagang') || k.angkat > 0.02 || k.tarik > 0.05)) { const T = kanan.ada ? kiri : kanan; T.ada = true; T.p.copy(gagang()); T.g.set(0, 0, 1).applyQuaternion(jepit2.quaternion); T.p.addScaledVector(T.g, 0.06); }
    /* Jeruk limau */
    jeruk.visible = l === 'peras' && main && !(k.beres > 0.35); if (l === 'peras') { const p = k.jerukDi; if (p && ikan) { X.copy(ikan.keAdegan(p.x, p.z, atas ? 1 : -1)); X.y = tinggiIkan() + 0.52; X.x += 0.02 * sin(D.t * 33); } else X.set(DAUN + (tegak() ? 0.75 : 1.1), 0.95 + 0.03 * sin(D.t * 2.3), 0.45); D.jerukP.lerp(X, min(1, dt * (p ? 22 : 9))); jeruk.position.copy(D.jerukP); D.tekanJ += ((p ? 1 : 0) - D.tekanJ) * min(1, dt * 12); const kempis = 1 - 0.28 * k.jeruk - 0.16 * D.tekanJ; jeruk.scale.set(kempis * 1.6, 1.6 * (1.05 + 0.1 * D.tekanJ), 1.6); if (jeruk.visible) { kanan.ada = true; kanan.p.copy(D.jerukP).add(t1.set(0.3, 0.06, 0.13)); kanan.g.set(0.15, 0.3, -0.95); } }
    P.tangan[0].gambar(dt, kiri.ada && main, kiri.p, bahu[0].copy(P.bahu(-1)), kiri.g, 36); P.tangan[1].gambar(dt, kanan.ada && main, kanan.p, bahu[1].copy(P.bahu(1)), kanan.g, 36);

    /* Kucing: berjalan ke tempat kerja berikutnya, menatap ikannya, dan menjilat waktu ikannya jadi atau hangus. */
    kucing.gambar(dt, main ? (TEMPAT_KUCING[l] ? l : 'panggang') : layarnya, ikan && l !== 'kipas' ? ikan.g.position : t1.set(l === 'kipas' ? 0 : TAMPAH, 0.4, 0.2), !main);
  }

  /* Kejadian dari aturan jadi gerak dan percikan */
  function kejadian(e, k) {
    const j = e.jenis, lompat = kucing.lompat; if (j === 'pilihIkan') lompat(2);
    if (j === 'sisikLepas' && ikan) { const n = ikan.titik.length / k.sisik.length, q = ikan.titik[floor(e.i * n)], p = ikan.g.localToWorld(t1.copy(q.p)); P.percik.tabur(p, k.ikan === 'lele' ? { n: 3, warna: ['#dff5e4', '#bfe6cc'], kuat: 0.7, naik: 1.3, besar: 0.035, lantai: ALAS } : { n: 3, warna: ['#ffffff', '#e6eef4', '#cfdbe6'], kuat: 0.9, naik: 1.9, besar: 0.036, lama: 0.7, lantai: ALAS }); }
    if (j === 'bersih') { lompat(1.6); for (let i = 0; i < 5; i++) P.percik.tabur(ikan.keAdegan(-0.35 + i * 0.17, 0), { n: 3, warna: ['#ffffff', '#fff3b0'], kuat: 0.35, naik: 1.5, besar: 0.03, berat: 4 }); } if (j === 'sayat') P.percik.tabur(ikan.keAdegan(KERAT.x[e.i], 0), { n: 6, warna: e.rapi ? ['#fff3b0', '#ffffff'] : ['#ffd9cc', '#ffffff'], kuat: 0.5, naik: 1.3, besar: 0.028, lantai: ALAS });
    if (j === 'kepak') { P.percik.tabur([(random() - 0.5) * 1.2, 0.42, 0], { n: 3 + floor(e.kuat * 4), warna: ['#ffc25a', '#ff8a34', '#ffe49a'], kuat: 0.7, naik: 2.3, besar: 0.022, lama: 1, berat: 2.4, arah: [k.kipas.arah * 0.5, 0, -0.5] }); if (k.langkah === 'kipas') P.uap.lepas([(random() - 0.5) * 0.9, 0.5, -0.2], { warna: '#d8d2d6', besar: 0.17, naik: 1.1 }); }
    if (j === 'membara') { P.percik.tabur([0, 0.4, 0], { n: 26, warna: ['#ffc25a', '#ff8a34', '#ffe49a'], kuat: 1.3, naik: 3.2, besar: 0.03, lama: 1.1, berat: 4, lebar: 0.6 }); lompat(2); } if (j === 'langkah' && e.langkah === 'panggang') { D.jatuh = 1.25; D.jatuhV = 0; } if (j === 'langkah' && e.langkah === 'peras') { D.terbang = 0; }
    if (j === 'balik') lompat(2.2); if (j === 'mendarat') { D.vPantul = -1.6; P.percik.tabur([0, 0.42, 0.1], { n: 14, warna: ['#ffc25a', '#ff8a34'], kuat: 1.1, naik: 2.4, besar: 0.025, lebar: 0.5, berat: 6 }); } if (j === 'apiBesar') { lompat(2.6); P.percik.tabur([e.x * ikan.ukur.s, 0.5, 0.1], { n: 12, warna: ['#ffe49a', '#ff8a34'], kuat: 0.8, naik: 2.8, besar: 0.03, berat: 5 }); } if (j === 'apiPadam') for (let i = 0; i < 4; i++) P.uap.lepas([k.api.x * ikan.ukur.s, 0.6, 0], { warna: '#cfc6ca', besar: 0.2, naik: 1.2, lebar: 0.2 });
    if (j === 'oles') P.percik.tabur(D.kuasP, { n: 4, warna: ['#e0702e', '#b8431a'], kuat: 0.5, naik: 0.9, besar: 0.024, lantai: 0.4 }); if (j === 'merata' || j === 'bintangNaik' || j === 'siap') for (let i = 0; i < 4; i++) P.percik.tabur(ikan.keAdegan(-0.3 + i * 0.2, 0, 1), { n: 4, warna: ['#fff3b0', '#ffd048', '#ffffff'], kuat: 0.45, naik: 1.7, besar: 0.03, berat: 4, lantai: 0.4 }); if (j === 'hangus') { P.guncang(0.3); for (let i = 0; i < 10; i++) P.uap.lepas([0, 1.1, 0], { warna: '#4a4048', besar: 0.32, naik: 1.3, lebar: 0.8, lama: 1.8 }); }
    if (j === 'belumMatang') D.vPantul = -0.9; if (j === 'angkatIkan') lompat(2.4); if (j === 'tetes') { const p = V().copy(D.jerukP); p.y -= 0.08; P.percik.tabur(p, { n: 4, warna: ['#e6f78a', '#c8ec5a', '#ffffff'], kuat: 0.16, naik: 0.2, besar: 0.034, lama: 0.6, lantai: tinggiIkan() - 0.04, lebar: 0.05 }); } if (j === 'segar') { lompat(2.4); for (let i = 0; i < 6; i++) P.percik.tabur(ikan.keAdegan(-0.38 + i * 0.15, 0, k.bawah ? -1 : 1), { n: 4, warna: ['#fff3b0', '#e6f78a', '#ffffff'], kuat: 0.5, naik: 1.9, besar: 0.032, berat: 4 }); }
  }
  /** Gerakan yang ditirukan jari hantu. */
  function petunjuk(nama, k) {
    const { L, T } = P.ukuran, di = (x, y, t = 0) => P.diBidang(x, y, t), g = gagang(), gp = P.kePiksel(g); if (nama === 'pilih') return pilihan.length && !k.ikan ? { jenis: 'ketuk', di: pilihan[0].position } : null; if (!ikan) return null; const tengah = V(ikan.g.position.x, tinggiIkan(), ikan.g.position.z);
    if (nama === 'sisik' || nama === 'lendir') return { jenis: 'ular', di: tengah.add(V(0.12, 0, 0)), r: 0.52 }; if (nama === 'kerat') { const i = k.kerat.indexOf(null); if (i < 0) return null; const p = (z) => { const v = ikan.keAdegan(garisKerat(i, z), 0); v.z = ikan.g.position.z + z * ikan.ukur.z * ikan.ukur.s; return v; }; return { jenis: 'seret', di: p(-0.2), ke: p(0.2) }; }
    if (nama === 'kipas') return { jenis: 'ular', di: di(L / 2, T * (tegak() ? 0.66 : 0.7), 0.6), r: 0.85 }; if (nama === 'kipasLagi') { const p = letakKipas(); return { jenis: 'ular', di: p, r: 0.34 }; } if (nama === 'balik') return { jenis: 'angkat', di: g }; if (nama === 'api') return { jenis: 'seret', di: g, ke: di(gp.x, gp.y - layar() * 0.17, g.y) }; if (nama === 'tarik') return { jenis: 'seret', di: g, ke: di(gp.x, min(T - 12, gp.y + layar() * 0.2), g.y) };
    if (nama === 'oles') { const p = letakMangkuk(); return { jenis: 'seret', di: V(p.x, 0.4, p.z), ke: tengah.add(V(0.3, 0, 0)) }; } if (nama === 'peras') return { jenis: 'tahan', di: tengah }; return null;
  }
  return { gambar, kejadian, jari: J, masukan, BIDIK, petunjuk, D, pilihan, get ikan() { return ikan; }, TEMPAT };
}
