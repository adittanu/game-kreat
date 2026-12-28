// Aturan bakar ikan di tepi danau, terpisah dari gambar. maju() dipanggil 60 kali sedetik, sama seperti aturan planetnya.
// Ukurannya satuan panjang ikan: kepala di x = -0,5, ekor di x = 0,5, dan punggungnya ke arah z negatif. Ikannya punya dua sisi, dan tiap sisi dibagi delapan ruas yang matang, terolesi, dan gosong sendiri-sendiri.
const { min, max, hypot, abs, sign } = Math, jepit = (x, a, b) => max(a, min(b, x));
export const LANGKAH = 1 / 60;
export const URUT = [['pilih', 'sisik'], ['kerat'], ['kipas'], ['panggang'], ['peras']];

/* Semua angka bakar ikan. Setelah mengubahnya: node tools/tes-bakar.mjs
   MATANG.redup: bara yang lebih redup dari ini tidak menggosongkan, jadi pemain yang pergi sebentar tidak dihukum. */
/** tebal: makin tebal makin lama matangnya. lemak: berapa kali apinya menyambar. licin: tidak bersisik, jadi yang dikerok lendirnya. */
export const JENIS = { mujair: { tebal: 0.9, lemak: 1 }, nila: { tebal: 1, lemak: 1 }, lele: { tebal: 0.95, lemak: 2, licin: true }, gurame: { tebal: 1.15, lemak: 1 }, gabus: { tebal: 1.05, lemak: 1 }, mas: { tebal: 1.1, lemak: 2 } };
export const RUAS = 8, ruasX = (i) => -0.4 + (i / (RUAS - 1)) * 0.76;
export const SISIK = { u: 9, v: 4, r: 0.15, kuat: 3.4, cukup: 0.93 };                                 // petak yang dikerok, jangkauan pisaunya, dan bagian yang harus bersih
export const petakSisik = (i) => ({ x: -0.3 + ((i % SISIK.u) / (SISIK.u - 1)) * 0.66, z: ((Math.floor(i / SISIK.u) + 0.5) / SISIK.v - 0.5) * 0.3 });
export const KERAT = { x: [-0.17, 0.02, 0.21], miring: 0.45, panjang: 0.13, dekat: 0.1, rapi: 0.05 };    // garis sayatan. dekat: seberapa jauh jari boleh meleset
export const garisKerat = (i, z) => KERAT.x[i] + z * KERAT.miring;
export const BARA = { awal: 0.1, diam: 0.2, dingin: 0.062, kipas: 0.042, cepat: 5, siap: 0.64, pas: [0.42, 0.86], sampai: 1.25 };   // kipas: panas per satuan ayunan. cepat: ayunan tercepat yang dihitung
export const MATANG = { laju: 0.245, cukup: 0.8, lewat: 1.4, gosong: 0.15, panas: 0.13, atas: 0.08, redup: 0.25 }, HANGUS = 0.85;
export const OLES = { r: 0.13, kuat: 5.2, serap: 0.72 };                                            // serap: secepat apa olesannya jadi mengilap waktu menghadap bara
export const API = { pertama: [4.5, 7], jeda: [7, 11], habis: 0.13, diangkat: 1.5, bakar: 0.115, lebar: 0.17, tinggi: 0.22 };
export const BALIK = { mulai: 0.86, lama: 0.62 }, TARIK = 0.7, JERUK = 0.42;
export const BINTANG = [0.62, 0.86];

const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, antara = (k, [a, b]) => a + (b - a) * acak(k);
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };
const rata = (a) => a.reduce((x, y) => x + y, 0) / a.length;

/** bekal: { ikan: jenis yang ada di tas }. */
export function mulai(benih = 7, { ikan = ['nila'] } = {}) {
  const sisi = () => ({ matang: Array(RUAS).fill(0), oles: Array(RUAS).fill(0), kilap: Array(RUAS).fill(0), gosong: Array(RUAS).fill(0) });
  const k = { benih: (benih * 7919) % 2147483646 + 1, langkah: 'pilih', lama: 0, beres: 0, t: 0, selesai: false, kabar: [], pilihan: ikan.filter((j) => JENIS[j]), ikan: '',
    pisau: { x: 0.3, z: 0, tekan: false, laju: 0 }, sisik: Array(SISIK.u * SISIK.v).fill(1), kerat: KERAT.x.map(() => null), jejak: null,
    bara: BARA.awal, kipas: { x: 0, arah: 0, ayun: 0, sisa: 0, laju: 0 }, profil: Array(RUAS).fill(1),
    sisi: [sisi(), sisi()], bawah: 0, angkat: 0, balik: -1, lepas: true, tarik: 0, kuas: { x: 0, z: 0, tekan: false, laju: 0 }, api: { t: 0, x: 0 }, apiLagi: 0, apiSisa: 1,
    siap: false, siapT: 0, bintang: 0, hangus: false, jeruk: 0, tetes: 0, jerukDi: null, catatan: { lama: 0, balik: 0, api: 0, meleset: 0, panas: 0 } };
  if (!k.pilihan.length) k.pilihan = ['nila']; return k;
}

/* Yang diukur dari ikannya. */
export function ukur(k) {
  const S = k.sisi.map((s) => ({ matang: rata(s.matang.map((m) => min(1, m / MATANG.cukup))), oles: rata(s.oles), kilap: rata(s.kilap), gosong: rata(s.gosong) }));
  return { S, matang: (S[0].matang + S[1].matang) / 2, kilap: (S[0].kilap + S[1].kilap) / 2, gosong: (S[0].gosong + S[1].gosong) / 2, kerat: rata(k.kerat.map((q) => (q === null ? 0 : jepit(1 - (q - KERAT.rapi) / (KERAT.dekat - KERAT.rapi) * 0.6, 0.4, 1)))) };
}
/** Hasil akhirnya. bintang 0 berarti hangus. kata: yang bagus dan yang bisa diperbaiki. */
export function hasil(k) {
  const u = ukur(k), nilai = 0.46 * u.matang ** 1.5 + 0.42 * min(1, u.kilap / 0.85) + 0.12 * u.kerat - 1.35 * u.gosong, bintang = k.hangus ? 0 : nilai >= BINTANG[1] ? 3 : nilai >= BINTANG[0] ? 2 : 1, kata = [];
  if (!bintang) kata.push('hangus'); else { if (u.gosong > 0.07) kata.push(k.catatan.api > 1.6 ? 'api' : 'gosong'); if (u.matang < 0.85) kata.push('mentah'); if (u.kilap < 0.6) kata.push('polos'); if (!kata.length) kata.push(u.kerat < 0.75 ? 'miring' : k.catatan.balik > 3 ? 'balik' : 'pas'); } return { bintang, nilai, kata, jenis: k.ikan, ...u };
}

/** Yang perlu dikatakan ke pemain sekarang. Dipakai untuk petunjuk di layar dan oleh orang tiruan. */
export function saran(k) {
  const l = k.langkah; if (l === 'sisik') return JENIS[k.ikan].licin ? 'lendir' : 'sisik'; if (l !== 'panggang') return l; if (k.balik >= 0) return 'tunggu';
  const u = ukur(k), b = u.S[k.bawah], a = u.S[1 - k.bawah]; if (k.api.t > 0.12) return 'api'; if (k.bara < 0.4) return 'kipasLagi'; if (k.siap && (k.bintang >= 3 || max(b.gosong, a.gosong) > 0.14)) return 'tarik';
  if (b.matang > 0.97 && (a.matang < 0.97 || (a.oles > 0.62 && a.kilap < 0.6))) return 'balik'; if (k.bara > 0.96) return 'kepanasan'; if (a.oles < 0.66 && k.lama > 0.8) return 'oles'; if (k.siap && k.t - k.siapT > 7) return 'tarik'; return 'tunggu';
}

/* Satu langkah. m: hanya isi yang perlu.
   ketuk: urutan ikan yang dipilih. pisau: { x, z } di atas ikan selama ditekan. kipas: letak kipas dari kiri ke kanan. kuas: { x, z } di atas ikan.
   angkat: 0 sampai 1, gagangnya ditarik ke atas. tarik: 0 sampai 1, gagangnya ditarik ke bawah. peras: { x, z } jeruknya sedang diperas. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (k.selesai) return; k.t += dt; k.lama += dt; k.catatan.lama += dt; const l = k.langkah;
  if (l === 'pilih') { if (!k.ikan && k.pilihan[m.ketuk]) { k.ikan = k.pilihan[m.ketuk]; k.apiSisa = JENIS[k.ikan].lemak; k.profil = k.profil.map((_, i) => 0.9 + 0.14 * Math.sin((i / (RUAS - 1)) * Math.PI) + 0.08 * (acak(k) - 0.5)); kabar(k, 'pilihIkan', { i: m.ketuk }); } if (k.ikan && (k.beres += dt) > 0.7) ke(k, 'sisik'); }

  /* Pisau: mengerok sisik, lalu menyayat. Di antaranya jarinya harus dilepas dulu, supaya kerokan terakhir tidak jadi sayatan. Gerak yang cepat dibagi supaya tidak ada yang terlewat. */
  const P = k.pisau; if (!m.pisau) P.tunggu = false; const bisa = (l === 'sisik' || l === 'kerat') && !k.beres && !P.tunggu && k.lama > 0.25; let jalan = 0; const dari = { x: P.x, z: P.z }, baru = !P.tekan;
  if (bisa && m.pisau) { P.x = m.pisau.x; P.z = m.pisau.z; if (!baru) jalan = hypot(P.x - dari.x, P.z - dari.z); P.tekan = true; } else P.tekan = false; P.laju += (jalan / dt - P.laju) * min(1, dt * 14);
  if (l === 'sisik') {
    if (jalan > 0) { const n = Math.ceil(jalan / 0.05); for (let j = 1; j <= n; j++) { const x = dari.x + ((P.x - dari.x) * j) / n, z = dari.z + ((P.z - dari.z) * j) / n; k.sisik.forEach((s, i) => { if (s <= 0) return; const q = petakSisik(i), d = hypot(q.x - x, (q.z - z) * 1.15); if (d > SISIK.r) return; k.sisik[i] = max(0, s - (jalan / n) * SISIK.kuat * (1.3 - d / SISIK.r)); if (!k.sisik[i]) kabar(k, 'sisikLepas', { i }); }); } }
    if (!k.beres && k.sisik.filter((s) => s <= 0).length >= k.sisik.length * SISIK.cukup) { k.sisik.forEach((s, i) => { if (s > 0) { k.sisik[i] = 0; kabar(k, 'sisikLepas', { i }); } }); k.beres = 1e-6; kabar(k, 'bersih'); } if (k.beres && (k.beres += dt) > 0.8) { P.tunggu = true; ke(k, 'kerat'); }
  }
  if (l === 'kerat') {
    // Satu sayatan jadi kalau jarinya menyusuri garisnya hampir dari ujung ke ujung. Garisnya boleh disayat dari arah mana saja, dan urutannya bebas.
    if (!P.tekan) k.jejak = null; else { if (!k.jejak) k.jejak = KERAT.x.map(() => ({ a: 9, b: -9, n: 0, d: 0 })); const n = max(1, Math.ceil(jalan / 0.02)); for (let j = 1; j <= n; j++) { const x = dari.x + ((P.x - dari.x) * j) / n, z = dari.z + ((P.z - dari.z) * j) / n; k.jejak.forEach((q, i) => { if (k.kerat[i] !== null) return; const d = abs(x - garisKerat(i, z)); if (d > KERAT.dekat || abs(z) > KERAT.panjang + 0.08) return; q.a = min(q.a, z); q.b = max(q.b, z); q.n++; q.d += d; if (q.b - q.a > KERAT.panjang * 1.45) { k.kerat[i] = q.d / q.n; kabar(k, 'sayat', { i, rapi: k.kerat[i] < KERAT.rapi }); } }); } }
    if (k.kerat.every((q) => q !== null) && (k.beres += dt) > 0.75) ke(k, 'kipas');
  }

  /* Bara. Ayunan kipas ditampung dulu, jadi di HP yang lambat pun tidak ada yang hilang. */
  const K = k.kipas, membara = l === 'kipas' || l === 'panggang'; let kipas = 0;
  if (membara && m.kipas !== undefined) { const d = K.pegang ? m.kipas - K.x : 0; K.x = m.kipas; K.pegang = true; K.sisa = min(0.7, K.sisa + abs(d)); if (abs(d) > 0.002) { if (sign(d) !== K.arah) { if (K.ayun > 0.22) kabar(k, 'kepak', { kuat: min(1, K.ayun) }); K.arah = sign(d); K.ayun = 0; } K.ayun += abs(d); } } else { K.pegang = false; K.ayun = 0; }
  if (K.sisa > 0) { kipas = min(K.sisa, BARA.cepat * dt); K.sisa -= kipas; } K.laju += (kipas / dt - K.laju) * min(1, dt * 7);
  if (membara) { k.bara = jepit(k.bara + kipas * BARA.kipas * (k.bara > 0.8 ? 0.6 : 1) - (k.bara - BARA.diam) * BARA.dingin * dt, 0, BARA.sampai); if (k.bara > 0.95) k.catatan.panas += dt; }
  if (l === 'kipas') { if (k.bara >= BARA.siap && !k.beres) { k.beres = 1e-6; kabar(k, 'membara'); } if (k.beres && (k.beres += dt) > 0.7) { k.apiLagi = antara(k, API.pertama); ke(k, 'panggang'); } }

  if (l === 'panggang') panggang(k, m, dt);
  if (l === 'peras') { k.jerukDi = m.peras && k.lama > 0.5 && !k.beres ? { x: m.peras.x, z: m.peras.z } : null; if (k.jerukDi) { k.jeruk = min(1, k.jeruk + JERUK * dt); if ((k.tetes -= dt) <= 0) { k.tetes = 0.13; kabar(k, 'tetes', { ...k.jerukDi }); } } if (k.jeruk >= 1) { if (!k.beres) kabar(k, 'segar'); if ((k.beres += dt) > 0.9) selesaikan(k); } }
}

function panggang(k, m, dt) {
  const siap = k.lama > 0.7, jenis = JENIS[k.ikan], Q = k.kuas;
  /* Gagang: ditarik ke atas mengintip bagian bawah, dan kalau diteruskan ikannya terbalik. Harus dilepas dulu sebelum bisa dibalik lagi. */
  if (k.balik >= 0) { const lama = k.balik; k.balik += dt / BALIK.lama; if (lama < 0.5 && k.balik >= 0.5) { k.bawah = 1 - k.bawah; } if (k.balik >= 1) { k.balik = -1; k.angkat = 0; k.catatan.balik++; kabar(k, 'mendarat'); } }
  else { const mau = siap && k.lepas ? jepit(m.angkat || 0, 0, 1) : 0; k.angkat += (mau - k.angkat) * min(1, dt * 14); if (!m.angkat) k.lepas = true; if (k.angkat < 0.004) k.angkat = 0; if (mau >= BALIK.mulai) { k.balik = 0; k.lepas = false; kabar(k, 'balik'); } }
  const diBara = k.balik < 0 && k.angkat < API.tinggi ? 1 - k.angkat * 2 : 0;

  /* Api yang menyambar dari tetesan lemak, padam kalau ikannya diangkat. */
  const A = k.api; if (A.t > 0) { A.t = max(0, A.t - (diBara ? API.habis : API.diangkat) * dt); k.catatan.api += diBara ? dt : 0; if (!A.t) kabar(k, 'apiPadam'); } else if (k.apiSisa > 0 && diBara && k.bara > 0.36 && (k.apiLagi -= dt) <= 0) { A.t = 1; A.x = ruasX(1 + Math.floor(acak(k) * (RUAS - 2))); k.apiSisa--; k.apiLagi = antara(k, API.jeda); kabar(k, 'apiBesar', { x: A.x }); }

  /* Kuas: hanya bagian atas yang kena. */
  Q.tekan = !!m.kuas && siap && k.balik < 0; if (Q.tekan) { const j = Q.lama ? hypot(m.kuas.x - Q.x, m.kuas.z - Q.z) : 0, x0 = Q.x, s = k.sisi[1 - k.bawah]; Q.x = m.kuas.x; Q.z = m.kuas.z; Q.laju += (j / dt - Q.laju) * min(1, dt * 12); if (j > 0 && abs(Q.z) < 0.3) { const n = Math.ceil(j / 0.05); let dapat = 0; for (let i = 1; i <= n; i++) { const x = x0 + ((Q.x - x0) * i) / n; for (let r = 0; r < RUAS; r++) { const d = abs(ruasX(r) - x); if (d < OLES.r) { const b = min(1 - s.oles[r], (j / n) * OLES.kuat * (1 - d / OLES.r)); s.oles[r] += b; dapat += b; } } } k.olesan = (k.olesan || 0) + dapat; if (k.olesan > 0.8) { k.olesan = 0; kabar(k, 'oles', { x: Q.x }); } if (dapat && rata(s.oles) > 0.9 && k.penuh !== k.catatan.balik) { k.penuh = k.catatan.balik; kabar(k, 'merata'); } } Q.lama = true; } else { Q.lama = false; Q.laju *= 1 - min(1, dt * 10); }

  /* Panas: yang di bawah matang, olesannya mengilap, dan yang kelewat jadi gosong. */
  k.sisi.forEach((s, i) => { const bawah = i === k.bawah; for (let r = 0; r < RUAS; r++) {
    const p = k.bara * k.profil[r] * (bawah ? diBara : 0) + (bawah ? 0 : k.bara * MATANG.atas * diBara); s.matang[r] = min(2.4, s.matang[r] + (p * MATANG.laju * dt) / jenis.tebal); if (!bawah || !diBara) continue; s.kilap[r] += (s.oles[r] - s.kilap[r]) * min(1, p * OLES.serap * dt);
    let g = 0; if (s.matang[r] > MATANG.lewat) g += (s.matang[r] - MATANG.lewat + 0.25) * MATANG.gosong * max(0, p - MATANG.redup) * 1.6; if (p > 0.92) g += (p - 0.92) * MATANG.panas; if (A.t > 0 && abs(ruasX(r) - A.x) < API.lebar) g += API.bakar * min(1, A.t * 2); s.gosong[r] = min(1, s.gosong[r] + g * dt); } });

  if ((k.hitung = (k.hitung || 0) + 1) % 6 === 0) { const u = hasil(k); if (!k.siap && u.S[0].matang > 0.95 && u.S[1].matang > 0.95) { k.siap = true; k.siapT = k.t; kabar(k, 'siap'); } if (k.siap && u.bintang !== k.bintang) { if (u.bintang > k.bintang) kabar(k, 'bintangNaik', { bintang: u.bintang }); k.bintang = u.bintang; } if (max(u.S[0].gosong, u.S[1].gosong) > HANGUS) { k.hangus = true; kabar(k, 'hangus'); selesaikan(k); return; } }
  /* Ditarik ke bawah: diangkat dari api. Yang belum matang ditolak, supaya tidak ada yang makan ikan mentah. */
  k.tarik = k.balik < 0 && siap ? jepit(m.tarik || 0, 0, 1) : 0; if (!m.tarik) k.tolak = false; if (k.tarik >= TARIK) { if (k.siap) { k.angkat = 0; kabar(k, 'angkatIkan'); ke(k, 'peras'); } else if (!k.tolak) { k.tolak = true; k.catatan.meleset++; kabar(k, 'belumMatang'); } }
}
function selesaikan(k) { k.selesai = true; const h = hasil(k); kabar(k, 'selesai', { bintang: h.bintang, kata: h.kata }); }
