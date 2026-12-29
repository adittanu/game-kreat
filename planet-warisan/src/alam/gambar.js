// Menggambar pohon, tunggul, dan batu di planet. Tiap jenis digambar sekali jalan. Pohon yang dipukul bergoyang, dan yang ditebang roboh menjauhi orangnya. Semuanya menempel ke planet, jadi ikut terbawa ke cerita pembuka.
import * as THREE from 'three'; import { V } from '../bentuk.js'; import * as B from '../benda.js'; import { taruh } from '../planet.js'; import { BAHAN_MUSIM, JENIS, rakitMusim } from '../musim/bahan.js'; import { ayunkan, R, titik } from '../ruang.js'; import { besarnya as besarHias } from '../hias/aturan.js'; import { batuTanah, jenisTunggul, tunggul } from '../alat/isi.js'; import * as Alam from './aturan.js'; import { kamboja, pinus } from '../jelajah/isi.js';
const { sin, min, max, abs, PI } = Math, BENTUK = { pisang: B.pisang, bambu: B.bambu, kelapa: (m) => B.kelapa(m, 2.3, 1), mangga: B.mangga, flamboyan: B.flamboyan, pinus, kamboja }, WARNA = { mangga: JENIS.pohon, flamboyan: JENIS.flamboyan }, KECIL = 0.34, KEBUN = { bambu: 0.8, mangga: 0.9 };
/** Lamanya pohon roboh sampai menyentuh tanah, dan lamanya tergeletak. Bunyi robohnya di suara.js memakai angka yang sama. */
export const ROBOH = { jatuh: 0.78, diam: 0.55, hilang: 0.3 };
const T1 = new THREE.Matrix4(), T2 = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = V(), D = V(), N = V(), X = V();

export function buatAlam(planet, { jatuh = () => {} } = {}) {
  const wadah = new THREE.Group(), kumpul = {}, catat = new Map(), roboh = []; planet.add(wadah); let mulai = true;
  const ambil = (k, fn, j) => kumpul[k] ??= { geo: rakitMusim(fn, 11, j).geometry, muat: 0, o: null, isi: [], teduh: [] };
  for (const j in BENTUK) ambil(j, BENTUK[j], WARNA[j] ?? JENIS.hijau); for (const j of ['pisang', 'bambu', 'lain']) ambil(`t-${j}`, (m) => tunggul(m, j), JENIS.lain); ambil('batu', batuTanah, JENIS.lain);
  /* Goyangan tiap benda: sudut miringnya, ke arah pukulan terakhir, dan besarnya sekarang. */
  const lihat = (kunci, n, putar, tinggi) => { let c = catat.get(kunci); if (!c) catat.set(kunci, c = { x: 0, v: 0, arah: V(1, 0, 0), besar: -1, M: taruh(n, 0, 0, { putar, tinggi }), n }); c.ada = true; return c; };
  /** Memiringkan M sejauh a di sekitar kakinya, ke arah dunia d. */
  const miringkan = (M, n, d, a) => { N.set(...n); X.crossVectors(N, d).normalize(); P.setFromMatrixPosition(M); return M.premultiply(T2.makeTranslation(-P.x, -P.y, -P.z)).premultiply(T2.makeRotationAxis(X, a)).premultiply(T2.makeTranslation(P.x, P.y, P.z)); };
  let tampak = null; const taruhkan = (k, c, besar, dt, gepeng = 0) => {
    if (abs(c.x) > 0.0005 || abs(c.v) > 0.005) ayunkan(dt, (h) => { c.v += (-c.x * 210 - c.v * 7) * h; c.x += c.v * h; }); else c.x = c.v = 0; if (c.besar < 0) c.besar = mulai ? besar : besar * 0.5; c.besar += (besar - c.besar) * min(1, dt * 4); const kelihatan = tampak ? tampak(c.n) : 2; if (!kelihatan) return;
    T1.copy(c.M); if (gepeng) { const g = c.x * gepeng; T1.scale(P.set(c.besar * (1 + abs(g)), c.besar * (1 - abs(g) * 1.4), c.besar * (1 + abs(g)))); } else T1.scale(P.setScalar(c.besar)); if (c.x) miringkan(T1, c.n, c.arah, c.x); kumpul[k][kelihatan > 1 ? 'isi' : 'teduh'].push(T1.clone());
  };
  const arahDari = (dari, n) => { D.set(n[0] - dari[0], n[1] - dari[1], n[2] - dari[2]); N.set(...n); D.addScaledVector(N, -D.dot(N)); return (D.lengthSq() < 1e-9 ? D.set(n[1], n[2], -n[0]).cross(N) : D).normalize(); };
  const api = {
    /** mata: tempat yang dilihat kamera, atau null kalau seluruh planetnya kelihatan. diLayar(n): 2 kalau benda di n masuk layar, 1 kalau hanya bayangannya yang bisa masuk, 0 kalau tidak perlu digambar. null kalau semuanya digambar. */
    gambar(dt, s, mata = null, diLayar = null) {
      tampak = diLayar;
      for (const k in kumpul) kumpul[k].isi.length = kumpul[k].teduh.length = 0; for (const c of catat.values()) c.ada = false; const lewat = (n) => mata && titik(n, mata) < 0.1;
      for (const p of Alam.pohon(s)) { if (lewat(p.n)) continue; const b = Alam.besarnya(s, p); if (b > 0) taruhkan(p.j, lihat(p.id, p.n, p.putar, -0.02), p.skala * (b < 1 ? KECIL + (0.92 - KECIL) * b : 1), dt); else taruhkan(`t-${jenisTunggul(p.j)}`, lihat(`t${p.id}`, p.n, p.putar, -0.02), p.j === 'kelapa' ? 0.85 : 1, dt); }
      for (const t of s.hias.taruh) if (t.tebang && !besarHias(s, t) && !lewat(t.n)) taruhkan(`t-${jenisTunggul(t.j)}`, lihat(`t${t.n.join()}`, t.n, t.a, -0.02), 0.9, dt);
      for (const b of s.alam.batu) if (!lewat(b.n)) { const c = lihat(b.n.join(), b.n, (b.n[0] * 57 + b.n[2] * 31) % (2 * PI), -0.03); taruhkan('batu', c, b.r, dt, 1.2); }
      for (const [k, c] of catat) if (!c.ada) catat.delete(k); mulai = false;
      for (const k in kumpul) { const J = kumpul[k], diLayar = J.isi.length, n = J.isi.push(...J.teduh); if (n > J.muat) { if (J.o) { wadah.remove(J.o); J.o.dispose(); } J.muat = n + 6; J.o = new THREE.InstancedMesh(J.geo, BAHAN_MUSIM, J.muat); J.o.frustumCulled = false; J.o.castShadow = J.o.receiveShadow = true; wadah.add(J.o); } if (!J.o) continue; J.isi.forEach((M, i) => J.o.setMatrixAt(i, M)); J.o.count = n; J.o.userData.tampak = diLayar; J.o.instanceMatrix.needsUpdate = true; }
      for (let i = roboh.length - 1; i >= 0; i--) { const q = roboh[i], { jatuh: a, diam: b, hilang: h } = ROBOH, dulu = q.t; q.t += dt; const k = min(1, q.t / a), lebih = q.t - a, sudut = 1.5 * k ** 2.6 - (lebih > 0 ? 0.09 * abs(sin(min(1, lebih / 0.3) * PI)) : 0); if (dulu < a && q.t >= a) jatuh(q); const kecil = 1 - min(1, max(0, (lebih - b) / h)); if (kecil <= 0) { wadah.remove(q.o); roboh.splice(i, 1); continue; } miringkan(q.o.matrix.copy(q.M), q.n, q.arah, sudut).scale(P.setScalar(max(0.01, kecil))); q.o.matrixWorldNeedsUpdate = true; }
    },
    /** Satu pukulan. kunci: id pohonnya, atau letak bendanya. dari: letak orangnya. */
    goyang(kunci, dari, kuat = 1) { const c = catat.get(kunci); if (!c) return false; c.arah.copy(arahDari(dari, c.n)); c.v += 1.5 * kuat; return true; },
    /** Pohon n baru saja ditebang. Batangnya roboh sebagai benda terpisah, dan tunggulnya sudah digambar dari keadaan planet. */
    tumbang({ n, j, dari, skala = 1, putar = 0, milik }) { const o = new THREE.Mesh(kumpul[j].geo, BAHAN_MUSIM), M = taruh(n, 0, 0, { putar, tinggi: 0.12, skala: skala * (milik ? KEBUN[j] || 1 : 1) }); o.castShadow = true; o.matrixAutoUpdate = false; o.frustumCulled = false; o.matrix.copy(M); wadah.add(o); roboh.push({ o, M, n, j, t: 0, arah: arahDari(dari, n).clone(), panjang: (j === 'pisang' ? 0.9 : j === 'kelapa' ? 2 : 1.3) * skala }); },
    get roboh() { return roboh.length; }, wadah,
    /** Semuanya digambar seperti waktu Kakek pergi, untuk cerita pembuka. */
    kosong() { mulai = true; catat.clear(); while (roboh.length) wadah.remove(roboh.pop().o); }, awal() { api.kosong(); api.gambar(0.016, { hari: 1, alam: Alam.awal(), hias: { taruh: [] } }); },
  }; return api;
}
