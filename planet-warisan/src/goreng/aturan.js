// Aturan menggoreng ayam, kambing, dan empal, terpisah dari gambar. maju() dipanggil 60 kali sedetik, sama seperti aturan planetnya.
// Ukurannya satuan wajan, sama dengan masak/aturan.js: jari-jari bibir wajan 1. Dagingnya empat potong, dan tiap potong punya dua sisi yang matang serta gosong sendiri-sendiri.
import { API } from '../masak/aturan.js';
const { min, max, hypot, abs, exp, floor, ceil, sin, cos } = Math, jepit = (x, a = 0, b = 1) => max(a, min(b, x));
export { API };
export const LANGKAH = 1 / 60;
export const URUT = [['lumuri'], ['ungkep'], ['api'], ['goreng'], ['tiris'], ['hias']];

/* Semua angka menggoreng. Setelah mengubahnya: node tools/tes-goreng.mjs */
/** tebal: makin tebal makin lama matangnya. letup: berapa kali potongannya mau meletup. */
export const JENIS = { dagingAyam: { tebal: 1, letup: 2 }, dagingKambing: { tebal: 1.12, letup: 1 }, dagingSapi: { tebal: 0.95, letup: 1 } };
export const POTONG = 4, TEMPAT = [[-0.45, -0.36], [0.43, -0.4], [-0.43, 0.38], [0.45, 0.36]];          // letak potongannya di tampah bumbu
export const LUMUR = { r: 0.44, kuat: 1.15, cukup: 0.94 };                                             // jangkauan tangan, bumbu per satuan jalan, dan bagian yang harus kena
export const UNGKEP = { masuk: 1.25, lama: 2.6, santai: 5, kering: 7, buka: 0.75 };                    // detik potongannya masuk panci, sampai mendidih, lalu sampai mulai kering dan kering betul
export const TES = { panas: 0.5 }, MINYAK = { turun: 0.055, letup: 0.04 };                              // suhu yang sudah berbuih, dan turunnya suhu tiap ada yang masuk
export const MATANG = { laju: 0.33, mulai: 0.2, atas: 0.28, cukup: 0.85, pas: 1, lewat: 1.72, gosong: 0.1, panas: 1, hitam: 0.4 }, HANGUS = 0.62;
export const BALIK = 0.46, RAPAT = { r: 0.31, tepi: 0.5 };
export const LETUP = { pertama: [3.5, 5.5], jeda: [5, 8], lama: 1.9, tutup: 0.3 };                      // lama: detik dari mulai bergetar sampai meletup. tutup: berapa lama tutupnya harus menutup
export const LEMPAR = 2.3;                                                                             // jari yang lepas secepat ini, dalam lebar layar per detik, membuat minyaknya menciprat
export const TIRIS = { kuat: 0.115, cepat: 6 }, HIASAN = ['sambal', 'timun', 'kemangi', 'kremes'];
export const BINTANG = [0.68, 0.89];

const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, antara = (k, [a, b]) => a + (b - a) * acak(k);
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };
const rata = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/** bekal.daging: jenis daging yang dimasak. */
export function mulai(benih = 7, { daging = 'dagingAyam' } = {}) {
  if (!JENIS[daging]) daging = 'dagingAyam';
  return { benih: (benih * 7919) % 2147483646 + 1, langkah: 'lumuri', lama: 0, beres: 0, t: 0, selesai: false, kabar: [], daging,
    potong: TEMPAT.map(([x, z]) => ({ di: 'tampah', x, z, bumbu: 0, sisi: [{ matang: 0, gosong: 0 }, { matang: 0, gosong: 0 }], bawah: 0, balik: -1, letup: 0, siap: false })), tangan: { x: 0, z: 0, tekan: false, laju: 0 },
    didih: 0, tutupPanci: 0, telat: 0, empuk: 1, kenop: 0, nyala: false, suhu: 0, tes: 0, pegang: -1, tutup: 0, letupLagi: 0, letupSisa: JENIS[daging].letup, tiris: 0, goyang: { x: 0, pegang: false, arah: 0, sisa: 0, laju: 0 }, hias: HIASAN.map(() => null),
    siap: false, bintang: 0, hangus: false, catatan: { lama: 0, balik: 0, ciprat: 0, letup: 0, aman: 0, mentah: 0 } };
}

/* Yang diukur dari potongannya. warna: 1 berarti kedua sisinya sama cokelatnya. */
export function ukur(k) {
  const sisi = k.potong.flatMap((q) => q.sisi); return { matang: rata(sisi.map((s) => min(1, s.matang / MATANG.pas))), warna: rata(k.potong.map(({ sisi: [a, b] }) => jepit(1 - max(0, abs(min(1.6, a.matang) - min(1.6, b.matang)) - 0.35) * 1.5))), gosong: rata(sisi.map((s) => s.gosong)) };
}
/** Hasil akhirnya. bintang 0 berarti hangus. kata: yang bagus dan yang bisa diperbaiki. */
export function hasil(k) {
  const u = ukur(k), c = k.catatan, nilai = 0.5 * u.matang ** 1.4 + 0.24 * u.warna + 0.26 * k.empuk - 1.3 * u.gosong - 0.035 * min(4, c.ciprat) - 0.05 * min(3, c.letup), bintang = k.hangus ? 0 : nilai >= BINTANG[1] ? 3 : nilai >= BINTANG[0] ? 2 : 1, kata = [];
  if (!bintang) kata.push('hangus'); else { if (u.gosong > 0.05) kata.push('gosong'); if (u.matang < 0.86) kata.push('pucat'); if (u.warna < 0.68) kata.push('belang'); if (c.letup > 1) kata.push('letup'); if (c.ciprat > 1) kata.push('ciprat'); if (k.empuk < 0.85) kata.push('kering'); if (!kata.length) kata.push('pas'); } return { bintang, nilai, kata, daging: k.daging, ...u, empuk: k.empuk };
}
const diWajan = (k) => k.potong.filter((q) => q.di === 'wajan'), matangnya = (q) => q.sisi.every((s) => s.matang >= MATANG.cukup), garing = (q) => matangnya(q) && (q.sisi[1 - q.bawah].matang > 0.93 || q.sisi[q.bawah].matang > 1.15), indeks = (k, q) => k.potong.indexOf(q);

/** Yang perlu dikerjakan sekarang: { apa, i }. i menunjuk potongannya, kalau ada. Urutannya tetap, dan yang sedang dijepit didahulukan, supaya petunjuknya tidak berpindah-pindah. */
export function tujuan(k) {
  const l = k.langkah; if (l === 'lumuri') { const q = [...k.potong].sort((a, b) => a.bumbu - b.bumbu)[0]; return { apa: k.beres ? 'tunggu' : 'lumuri', i: indeks(k, q) }; }
  if (l === 'ungkep') return { apa: k.beres ? 'tunggu' : k.didih >= 1 ? 'buka' : 'tungguDidih' };
  const api = k.kenop * API.sampai; if (l === 'api') return { apa: k.beres || k.tes > 0 ? 'tunggu' : !k.nyala ? 'apiNyala' : api < API.pas[0] + 0.05 || api > API.pas[1] + 0.05 ? 'apiPas' : k.suhu < TES.panas ? 'tungguPanas' : 'tes' };
  if (l !== 'goreng') return { apa: k.beres ? 'tunggu' : l }; const W = diWajan(k); if (W.some((q) => q.letup > 0)) return { apa: 'tutup', i: k.potong.findIndex((q) => q.letup > 0) };
  if (!k.nyala) return { apa: 'apiMati' }; const bawah = (q) => q.sisi[q.bawah].matang, atas = (q) => q.sisi[1 - q.bawah].matang, diam = W.filter((q) => q.balik < 0), dulu = (daftar) => daftar.find((q) => indeks(k, q) === k.pegang) || daftar[0], jadi = dulu(diam.filter(matangnya)), perluBalik = dulu(diam.filter((q) => bawah(q) >= 0.96 && atas(q) < MATANG.cukup)), mentah = k.potong.findIndex((q) => q.di === 'piring');
  if (jadi && garing(jadi)) return { apa: 'angkat', i: indeks(k, jadi) }; if (perluBalik && (mentah < 0 || bawah(perluBalik) > 1.12)) return { apa: 'balik', i: indeks(k, perluBalik) }; if (k.suhu > API.pas[1] + 0.05 && api > API.pas[1] + 0.02) return { apa: 'kecilkan' }; if (mentah >= 0) return { apa: 'masukkan', i: mentah }; if (perluBalik) return { apa: 'balik', i: indeks(k, perluBalik) }; if (api < API.pas[0] + 0.03) return { apa: 'besarkan' }; return { apa: 'tungguMatang' };
}
export const saran = (k) => tujuan(k).apa;

/* Satu langkah. m: hanya isi yang perlu.
   gosok: { x, z } di tampah. buka: 0 sampai 1, tutup pancinya ditarik ke atas. kenop: 0 sampai 1. tes: sendok kayunya dicelupkan.
   pegang: urutan potongan yang sedang dijepit. taruh: { i, ke: 'wajan' atau 'saring', x, z, laju }. balik: urutan potongan yang dibalik. tutup: true selama tutupnya ditahan di atas wajan.
   goyang: letak saringan dari kiri ke kanan. hias: { i, x, z } di piring. cukup: selesai menghias. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (k.selesai) return; k.t += dt; k.lama += dt; k.catatan.lama += dt; const l = k.langkah;
  if (l === 'lumuri') lumuri(k, m, dt); if (l === 'ungkep') ungkep(k, m, dt);
  if (l === 'api' || l === 'goreng') kompor(k, m, dt);
  if (l === 'api') { if (k.tes > 0) { k.tes = max(0, k.tes - dt); if (!k.tes && k.berbuih) { k.beres = 1e-6; } } else if (m.tes && !k.beres && k.lama > 0.8) { k.tes = 0.9; k.berbuih = k.suhu >= TES.panas; kabar(k, k.berbuih ? 'berbuih' : 'belumPanas'); } if (k.beres && (k.beres += dt) > 0.35) { k.letupLagi = antara(k, LETUP.pertama); ke(k, 'goreng'); } }
  if (l === 'goreng') goreng(k, m, dt); if (l === 'tiris') tiriskan(k, m, dt);
  if (l === 'hias') { if (m.hias && k.lama > 0.6 && !k.beres && k.hias[m.hias.i] === null) { const r = max(1, hypot(m.hias.x, m.hias.z) / 0.86); k.hias[m.hias.i] = { x: m.hias.x / r, z: m.hias.z / r }; kabar(k, 'hias', { i: m.hias.i }); } if ((k.hias.every(Boolean) || m.cukup) && !k.beres) k.beres = 1e-6; if (k.beres && (k.beres += dt) > (m.cukup ? 0 : 0.9)) selesaikan(k); }
}
/* Tangan yang menggosok bumbu. Gerak yang cepat dibagi supaya tidak ada yang terlewat. */
function lumuri(k, m, dt) {
  const T = k.tangan, dari = { x: T.x, z: T.z }, baru = !T.tekan; let jalan = 0; if (m.gosok && k.lama > 0.3 && !k.beres) { T.x = m.gosok.x; T.z = m.gosok.z; T.tekan = true; if (!baru) jalan = hypot(T.x - dari.x, T.z - dari.z); } else T.tekan = false; T.laju += (jalan / dt - T.laju) * min(1, dt * 14);
  if (jalan > 0) { const n = ceil(jalan / 0.08); for (let j = 1; j <= n; j++) { const x = dari.x + ((T.x - dari.x) * j) / n, z = dari.z + ((T.z - dari.z) * j) / n; k.potong.forEach((q, i) => { const d = hypot(q.x - x, q.z - z); if (d > LUMUR.r || q.bumbu >= 1) return; q.bumbu = min(1, q.bumbu + (jalan / n) * LUMUR.kuat * (1.35 - d / LUMUR.r)); if (q.bumbu >= 1) kabar(k, 'lumur', { i }); }); } }
  if (!k.beres && k.potong.every((q) => q.bumbu >= LUMUR.cukup)) { k.potong.forEach((q) => { q.bumbu = 1; }); k.beres = 1e-6; kabar(k, 'meresap'); } if (k.beres && (k.beres += dt) > 0.75) { k.potong.forEach((q) => { q.di = 'panci'; }); ke(k, 'ungkep'); }
}
/* Mengungkep: tutupnya bergetar waktu dagingnya empuk. Yang dibuka terlalu cepat ditolak, dan yang dibiarkan lama jadi agak kering. */
function ungkep(k, m, dt) {
  if (k.beres) { if ((k.beres += dt) > 1) { k.potong.forEach((q) => { q.di = 'piring'; }); ke(k, 'api'); } return; } if (k.lama < UNGKEP.masuk) return; if (k.didih < 1) { const lama = k.didih; k.didih = min(1, k.didih + dt / UNGKEP.lama); if (lama < 0.45 && k.didih >= 0.45) kabar(k, 'blubuk'); if (k.didih >= 1) kabar(k, 'mendidih'); } else k.telat += dt;
  k.empuk = 1 - 0.45 * jepit((k.telat - UNGKEP.santai) / UNGKEP.kering); const mau = jepit(m.buka || 0); k.tutupPanci += ((k.didih < 1 ? min(0.16, mau) : mau) - k.tutupPanci) * min(1, dt * 16); if (!m.buka) k.tolak = false;
  if (mau >= UNGKEP.buka) { if (k.didih >= 1) { k.beres = 1e-6; k.tutupPanci = 1; kabar(k, 'terbuka'); } else if (!k.tolak) { k.tolak = true; kabar(k, 'belumEmpuk'); } }
}
function kompor(k, m, dt) {
  if (m.kenop !== undefined && k.lama > 0.2) { k.kenop = jepit(m.kenop); if (!k.nyala && k.kenop > API.nyala) { k.nyala = true; kabar(k, 'nyala'); } else if (k.nyala && k.kenop < API.nyala * 0.55) { k.nyala = false; kabar(k, 'padam'); } } const api = k.nyala ? k.kenop * API.sampai : 0; k.suhu += (api - k.suhu) * (1 - exp(-API.ikut * dt * (api > k.suhu ? 1 : 1.35)));
}
function goreng(k, m, dt) {
  const jenis = JENIS[k.daging], siap = k.lama > 0.35; k.tutup += ((m.tutup ? 1 : 0) - k.tutup) * min(1, dt * 13); k.pegang = -1;
  if (siap && k.potong[m.pegang] && ['piring', 'wajan'].includes(k.potong[m.pegang].di) && k.potong[m.pegang].balik < 0) k.pegang = m.pegang;
  /* Menaruh: dari piring ke wajan, digeser di dalam wajan, atau diangkat ke saringan. */
  const t = m.taruh, q0 = t && k.potong[t.i]; if (siap && q0 && q0.balik < 0) {
    if (t.ke === 'wajan' && (q0.di === 'piring' || q0.di === 'wajan')) { const r = max(1, hypot(t.x, t.z) / RAPAT.tepi), masuk = q0.di === 'piring'; q0.x = t.x / r; q0.z = t.z / r; q0.di = 'wajan'; if (masuk) { k.suhu = max(0, k.suhu - MINYAK.turun); const keras = (t.laju || 0) > LEMPAR; if (keras) k.catatan.ciprat++; kabar(k, 'cemplung', { i: t.i, x: q0.x, z: q0.z, keras }); } }
    if (t.ke === 'saring' && q0.di === 'wajan') { if (matangnya(q0)) { q0.di = 'saring'; q0.letup = 0; kabar(k, 'angkat', { i: t.i }); } else { k.catatan.mentah++; kabar(k, 'belumMatang', { i: t.i }); } }
  }
  const b = k.potong[m.balik]; if (siap && b?.di === 'wajan' && b.balik < 0 && k.tutup < 0.5) { b.balik = 0; k.catatan.balik++; kabar(k, 'balik', { i: m.balik }); }

  /* Potongan yang bergetar sebentar lagi meletup. Ditutup sebentar, minyaknya tidak ke mana-mana. */
  const W = diWajan(k), goyah = W.find((q) => q.letup > 0); if (goyah) { goyah.letup += dt / LETUP.lama; goyah.aman = k.tutup > 0.75 ? (goyah.aman || 0) + dt : 0; if (goyah.aman > LETUP.tutup) { goyah.letup = goyah.aman = 0; k.catatan.aman++; kabar(k, 'aman', { x: goyah.x, z: goyah.z }); } else if (goyah.letup >= 1) { goyah.letup = goyah.aman = 0; k.catatan.letup++; k.suhu = max(0, k.suhu - MINYAK.letup); kabar(k, 'meletup', { x: goyah.x, z: goyah.z }); } if (!goyah.letup) k.letupLagi = antara(k, LETUP.jeda); }
  else if (k.letupSisa > 0 && k.suhu > 0.4 && W.length > 1 && (k.letupLagi -= dt) <= 0) { const bisa = W.filter((q) => q.balik < 0 && indeks(k, q) !== k.pegang && !matangnya(q)); if (bisa.length) { const q = bisa[floor(acak(k) * bisa.length)]; q.letup = 1e-6; k.letupSisa--; kabar(k, 'bergetar', { i: indeks(k, q) }); } else k.letupLagi = 1; }

  /* Matang dan gosong tiap sisi. Yang sedang dijepit tidak kena minyak. */
  k.potong.forEach((q, i) => {
    if (q.di !== 'wajan') return; if (q.balik >= 0) { const lama = q.balik; q.balik += dt / BALIK; if (lama < 0.5 && q.balik >= 0.5) q.bawah = 1 - q.bawah; if (q.balik >= 1) { q.balik = -1; kabar(k, 'mendarat', { x: q.x, z: q.z }); } return; } if (i === k.pegang) return;
    q.sisi.forEach((s, n) => { const p = max(0, k.suhu - MATANG.mulai) * (n === q.bawah ? 1 : MATANG.atas); s.matang = min(2.4, s.matang + (p * MATANG.laju * dt) / jenis.tebal); if (n !== q.bawah) return; let g = 0; if (s.matang > MATANG.lewat) g += (s.matang - MATANG.lewat + 0.3) * MATANG.gosong * min(1.3, p * 2); if (k.suhu > MATANG.panas) g += (k.suhu - MATANG.panas) * MATANG.hitam; s.gosong = min(1, s.gosong + g * dt); });
    if (!q.siap && garing(q)) { q.siap = true; kabar(k, 'cokelat', { i }); }
  });
  /* Potongan yang bertabrakan saling mendorong pelan, dengan sedikit belokan supaya yang berbaris lurus pun menyebar. */
  for (const a of W) { if (indeks(k, a) === k.pegang) continue; for (const c of W) { if (c === a || indeks(k, c) === k.pegang) continue; let dx = a.x - c.x, dz = a.z - c.z; if (hypot(dx, dz) < RAPAT.r * 2) { const i = indeks(k, a) * 1.6; dx += 0.02 * cos(i); dz += 0.02 * sin(i); } const d = max(0.01, hypot(dx, dz)); if (d < RAPAT.r * 2) { const e = ((RAPAT.r * 2 - d) / d) * min(1, dt * 7) * 0.5; a.x += dx * e; a.z += dz * e; } } const r = hypot(a.x, a.z); if (r > RAPAT.tepi) { a.x *= RAPAT.tepi / r; a.z *= RAPAT.tepi / r; } }

  if ((k.hitung = (k.hitung || 0) + 1) % 6 === 0) { const h = hasil(k); k.siap = k.potong.every((q) => q.di === 'saring' || (q.di === 'wajan' && matangnya(q))); if (k.siap) k.bintang = h.bintang; if (W.length && rata(k.potong.map((q) => max(q.sisi[0].gosong, q.sisi[1].gosong))) > HANGUS) { k.hangus = true; kabar(k, 'hangus'); selesaikan(k); return; } }
  if (k.potong.every((q) => q.di === 'saring') && (k.beres += dt) > 0.7) { k.nyala = false; k.kenop = 0; ke(k, 'tiris'); }
}
/* Saringannya digoyang ke kiri dan kanan. Ayunannya ditampung dulu, jadi di HP yang lambat pun tidak ada yang hilang. */
function tiriskan(k, m, dt) {
  const G = k.goyang; if (m.goyang !== undefined && k.lama > 0.4 && !k.beres) { const d = G.pegang ? m.goyang - G.x : 0; G.x = m.goyang; G.pegang = true; G.sisa = min(0.8, G.sisa + abs(d)); if (abs(d) > 0.002) { const arah = Math.sign(d); if (arah !== G.arah) { if (G.ayun > 0.18) kabar(k, 'kocok'); G.arah = arah; G.ayun = 0; } G.ayun = (G.ayun || 0) + abs(d); } } else G.pegang = false;
  let pakai = 0; if (G.sisa > 0) { pakai = min(G.sisa, TIRIS.cepat * dt); G.sisa -= pakai; } G.laju += (pakai / dt - G.laju) * min(1, dt * 8); k.tiris = min(1, k.tiris + pakai * TIRIS.kuat); if (k.tiris >= 1 && !k.beres) { k.beres = 1e-6; kabar(k, 'kesat'); } if (k.beres && (k.beres += dt) > 0.6) { k.potong.forEach((q) => { q.di = 'sajian'; }); ke(k, 'hias'); }
}
function selesaikan(k) { k.selesai = true; const h = hasil(k); kabar(k, 'selesai', { bintang: h.bintang, kata: h.kata }); }
