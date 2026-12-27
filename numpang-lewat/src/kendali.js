// Hantu yang digerakkan orang. Kecepatan, pukulan, dan jurusnya memakai angka yang sama dengan hantu komputer di hantu.js, dan nama modenya juga sama, jadi teman bot dan tampilannya tidak perlu tahu bedanya.
// Yang berbeda: dia memilih sendiri mau ke mana. Yang dia dengar dan rasakan dikabarkan lewat kejadian 'terdengar', 'napas', dan 'firasat' supaya bisa digambar di layar.
import { ANGKA } from './angka.js'; import { bebas, cahayaDekat, kabari, ruang, undi } from './aturan.js'; import { ATUR, bongkar, ganti, gerakTerjang, hancurkan, jangkau, kali, kenai, melompat, putar, sedangMengejar, tampak, turun } from './hantu.js'; import { dorong, jarak, jepit, potong, terlihat } from './ruang.js';
const { hypot, min, max, atan2, abs, PI, sin, cos, floor } = Math, LELUASA = new Set(['ronda', 'kejar']);
const selisih = (a, b) => { let d = ((a - b + PI * 3) % (PI * 2)) - PI; return d < -PI ? d + PI * 2 : d; }, kuatnya = (m) => min(1, hypot(m.x || 0, m.z || 0)), arahnya = (h, m) => (kuatnya(m) > 0.2 ? atan2(m.x, m.z) : h.hadap);
const kotak = (h, k) => hypot(h.x - jepit(h.x, k.x0, k.x1), h.z - jepit(h.z, k.z0, k.z1)), sasaranSah = (o) => bebas(o) && o.kebal <= 0 && o.lagi?.j !== 'sembunyi';
/** Hantunya sedang bebas berjalan, tidak sedang memukul, terbang, atau sempoyongan. */
export const leluasa = (h) => LELUASA.has(h.mode);

/* Siapa yang dibidik: yang paling dekat, dan yang searah dorongan jempol didahulukan. */
function bidik(s, h, arah, jauh) { let n = 1e9, pilih = null; for (const q of s.orang) { if (!sasaranSah(q)) continue; const d = jarak(h, q); if (d > jauh || !jangkau(s, h, q)) continue; const w = d - 1.4 * cos(selisih(atan2(q.x - h.x, q.z - h.z), arah)); if (w < n) { n = w; pilih = q; } } return pilih; }
/** Orang yang kelihatan oleh hantu ini sekarang, paling dekat dulu. */
export const kelihatan = (s, h = s.hantu) => s.orang.filter((q) => tampak(s, h, q, true) > 0).sort((a, b) => jarak(a, h) - jarak(b, h));
const dilihatOrang = (s, h) => s.orang.some((q) => bebas(q) && (jarak(q, h) < 5 || (jarak(q, h) < 13 && terlihat(q, h, ruang(s).tinggi))));

/** Isi tombol utama sekarang. ada: ada sesuatu dalam jangkauan, jadi tombolnya menyala. */
export function tawaranHantu(s) {
  const h = s.hantu, J = ATUR[h.jenis], M = ANGKA.manusia, serang = h.jenis === 'pocong' ? 'terkam' : 'pukul'; if (h.mode === 'pisang') return { j: 'terkam', i: -1, ada: s.t > M.kunci && h.tunda <= 0 && !!bidik(s, h, h.hadap, J.jauhTerkam + 0.6), tunggu: max(0, M.kunci - s.t) };
  if (h.mode === 'samar') return { j: 'sergap', i: -1, ada: s.t > M.kunci && !!bidik(s, h, h.hadap, J.buka), tunggu: max(0, M.kunci - s.t) }; if (!leluasa(h)) return null; if (s.t < M.kunci) return { j: serang, i: -1, ada: false, tunggu: M.kunci - s.t };
  const p = bidik(s, h, h.hadap, M.raih[h.jenis]); if (p) return { j: serang, i: p.no, ada: true, tunggu: 0 }; const b = ruang(s);
  if (!bidik(s, h, h.hadap, 4)) { // tidak ada yang bisa dipukul di dekat sini
    let i = -1, d = M.jangkauPeriksa; b.peta.sembunyi.forEach((o, n) => { const a = jarak(h, o); if (a < d && s.t - (h.diperiksa[n] ?? -99) > 3) { d = a; i = n; } }); if (i >= 0) return { j: 'periksa', i, ada: true, tunggu: 0 };
    const k = b.rebah.find((o) => kotak(h, o) < 0.9); if (k) return { j: 'hancurkan', i: k.i, ada: true, tunggu: 0 };
  }
  return { j: serang, i: -1, ada: false, tunggu: 0 };
}
/** Isi tombol jurus sekarang. siap: bisa dipakai, tunggu: berapa detik lagi. */
export function jurusHantu(s) {
  const h = s.hantu, M = ANGKA.manusia; if (h.mode === 'tidur') return null; if (h.mode === 'terbang') return { j: 'turun', siap: true, tunggu: 0 }; if (h.mode === 'pisang') return { j: 'bangkit', siap: h.tunda <= 0, tunggu: 0 }; if (h.mode === 'samar') return { j: 'lepas', siap: true, tunggu: 0 };
  const boleh = leluasa(h), isi = (j, tunggu, bisa = true) => ({ j, siap: boleh && bisa && tunggu <= 0, tunggu }); if (h.jenis === 'kunti') return isi('terbang', h.cd); if (h.jenis === 'pocong') return isi('nyamar', h.cd);
  return h.cd <= 0 && h.mode === 'ronda' && !dilihatOrang(s, h) ? isi('nyamar', 0) : isi('terjang', max(h.cdTerjang, M.kunci - s.t));
}
/** Kebun pisang yang dituju kalau jempolnya didorong ke arah a. */
export function kebunArah(s, a) { const h = s.hantu; let n = 1e9, pilih = -1; ruang(s).peta.kebun.forEach((k, i) => { const d = jarak(h, k), c = cos(selisih(atan2(k.x - h.x, k.z - h.z), a)); if (d < 3 || c < 0.5) return; const w = d / c ** 3; if (w < n) { n = w; pilih = i; } }); return pilih; }

/** Bunyi yang sampai ke telinganya. Bunyi dari tempat yang sama tidak dikabarkan berulang-ulang. */
export function dengarManusia(s, x, z, jauh) {
  const h = s.hantu, M = ANGKA.manusia; if (h.mode === 'tidur') return; const d = hypot(h.x - x, h.z - z); if (d > jauh * M.telinga || (d < 9 && terlihat(h, { x, z }, ruang(s).tinggi))) return; // yang kelihatan tidak perlu ditandai lagi
  h.gema = h.gema.filter((g) => s.t - g.t < M.selaGema); if (h.gema.some((g) => hypot(g.x - x, g.z - z) < 3.4)) return; h.gema.push({ x, z, t: s.t }); h.sunyi = max(0, h.sunyi - 6); const a = undi(s) * PI * 2, r = undi(s) * min(1.6, d / 9); kabari(s, 'terdengar', { x: x + sin(a) * r, z: z + cos(a) * r, jauh });
}

function mulaiMemburu(s, h, p) { h.mode = 'kejar'; h.sasaran = p.no; h.hilang = 0; h.lamaKejar = 0; h.pindah = 0; if (s.t - (h.kaget[p.no] ?? -99) < ANGKA.manusia.jedaKaget) return; h.kaget[p.no] = s.t; p.ngebut = max(p.ngebut, ANGKA.manusia.kaget); s.catatan.dikejar++; p.jasa.dikejar++; p.sepi = 0; kabari(s, 'kepergok', { o: p.no, x: h.x, z: h.z }); }
/* Sedang mengejar siapa. Tidak mengubah geraknya, hanya dipakai teman bot, musik, dan tampilan. */
function catatBuruan(s, h, dt) {
  const M = ANGKA.manusia, lihat = kelihatan(s, h), dekat = lihat[0]; if (h.mode === 'ronda') { if (dekat && jarak(dekat, h) < M.kepergok && s.t > M.kunci * 0.6) mulaiMemburu(s, h, dekat); return; }
  const p = s.orang[h.sasaran]; if (dekat && (dekat === p || !lihat.includes(p) || jarak(dekat, h) < jarak(p, h) * 0.6)) { if (dekat !== p) { h.pindah += dt; if (h.pindah > 0.35) { mulaiMemburu(s, h, dekat); return; } } else h.pindah = 0; }
  if (lihat.includes(p)) { h.hilang = 0; h.akhir = { x: p.x, z: p.z }; p.sepi = 0; h.lamaKejar += dt; s.catatan.lama += dt; p.jasa.lama += dt; } else if ((h.hilang += dt) > M.lupa || !bebas(p)) { h.mode = 'ronda'; if (bebas(p)) { s.catatan.lolosKejar++; kabari(s, 'reda', { o: h.sasaran }); } }
}
/* Orang yang sembunyi tanpa menahan napas terdengar, dan firasat menunjuk ke orang yang sudah lama tenang. */
function rasakan(s, h, dt) {
  const M = ANGKA.manusia; for (const q of s.orang) { if (q.lagi?.j !== 'sembunyi') continue; const d = jarak(h, q); if (d < 3.8 && h.tinggi < 0.3 && !q.tahan) q.bunyi += dt; else q.bunyi = max(0, q.bunyi - dt * 0.4); if (q.bunyi > 0.7 && d < 6) { q.bunyi = 0; kabari(s, 'napas', { o: q.no, x: q.x, z: q.z }); } }
  if (sedangMengejar(h)) { h.sunyi = 0; return; } if ((h.sunyi += dt) < M.firasat) return; const q = s.orang.filter(bebas).sort((a, b) => b.sepi - a.sepi)[0]; h.sunyi = M.firasat - M.ulangFirasat; if (!q) return; const a = undi(s) * PI * 2, r = undi(s) * 3; kabari(s, 'firasat', { x: jepit(q.x + sin(a) * r, -20, 20), z: jepit(q.z + cos(a) * r, -20, 20) });
}

/* Jalan kaki. Menyusur dinding seperti orang: hanya gerak yang menabrak yang hilang. */
function jalan(s, h, m, v, dt) {
  const J = ATUR[h.jenis], b = ruang(s), kuat = kuatnya(m), f = kuat < 0.12 ? 0 : 0.45 + 0.55 * jepit((kuat - 0.12) / 0.6, 0, 1), k = kuat || 1; h.laju = v * f;
  if (h.jenis === 'pocong') { melompat(s, h, ((m.x || 0) / k) * 9, ((m.z || 0) / k) * 9, f ? 9 : 0, v * f, dt); h.vx = h.vz = 0; } else {
    const n = 1 - Math.exp(-dt * 12); h.vx += (((m.x || 0) / k) * v * f - h.vx) * n; h.vz += (((m.z || 0) / k) * v * f - h.vz) * n; h.x += h.vx * dt; h.z += h.vz * dt; if (f) putar(h, atan2(m.x, m.z), dt, 10);
  }
  const mau = { x: h.x, z: h.z }; dorong(h, J.r, b.padat); const nx = h.x - mau.x, nz = h.z - mau.z, nd = hypot(nx, nz); if (nd > 1e-4) { const kena = (h.vx * nx + h.vz * nz) / nd; if (kena < 0) { h.vx -= (kena * nx) / nd; h.vz -= (kena * nz) / nd; } }
  // Genderuwo tinggal mendorong: pagar, jendela, dan bambu yang menghalanginya hancur.
  if (h.jenis !== 'wowo' || h.mode === 'samar' || !f) { h.tekanan = 0; return; } const ux = (m.x || 0) / k, uz = (m.z || 0) / k, halang = b.lompatan.find((r) => kotak(h, r) < J.r + 0.1 && potong(h.x, h.z, h.x + ux, h.z + uz, r, 0.05)); h.tekanan = halang ? h.tekanan + dt : 0; if (h.tekanan > 0.12) robek(s, h, halang, J.hancurkan);
}
function robek(s, h, r, lama) { h.dulu = null; h.tekanan = 0; h.vx = h.vz = 0; ganti(h, 'hancurkan', lama); h.i = r.rupa === 'rebah' ? r.i : -1; h.pagar = r.rupa === 'rebah' ? -1 : r.no; kabari(s, 'cakar', { x: h.x, z: h.z }); }

function serang(s, h, m) {
  const J = ATUR[h.jenis], M = ANGKA.manusia, arah = arahnya(h, m), t = tawaranHantu(s); if (!t || t.tunggu > 0) return; const p = bidik(s, h, arah, h.jenis === 'pocong' ? J.jauhTerkam + 1 : M.raih[h.jenis] + 0.8);
  if (t.j === 'periksa') { h.i = t.i; h.vx = h.vz = 0; ganti(h, 'periksa', M.periksa); const q = ruang(s).peta.sembunyi[t.i]; kabari(s, 'periksa', { x: q.x, z: q.z }); return; } if (t.j === 'hancurkan') { robek(s, h, ruang(s).rebah.find((r) => r.i === t.i), M.hancurkan[h.jenis]); return; }
  h.sasaran = p ? p.no : h.sasaran; h.luput = !p; h.arahPukul = p ? null : arah;
  if (h.mode === 'pisang') { if (h.tunda > 0) return; h.cd = J.cd; ganti(h, 'muncul', J.muncul); kabari(s, 'muncul', { o: p ? p.no : -1, x: h.x, z: h.z }); return; }
  if (h.mode === 'samar') { h.samar = -1; h.cd = J.cd; h.cdTerjang = min(h.cdTerjang, 2); ganti(h, 'ngamuk', M.ngamuk); kabari(s, 'ngamuk', { o: p ? p.no : -1, x: h.x, z: h.z }); return; }
  ganti(h, h.jenis === 'pocong' ? 'jongkok' : 'pukul', h.jenis === 'pocong' ? J.jongkok : J.ancangPukul); h.sasaran = p ? p.no : h.sasaran; kabari(s, 'ancangPukul', { o: p ? p.no : -1, x: h.x, z: h.z });
}
function pakaiJurus(s, h, m) {
  const t = jurusHantu(s), J = ATUR[h.jenis], M = ANGKA.manusia; if (!t) return; if (!t.siap) { if (leluasa(h)) kabari(s, 'belumSiap', { tunggu: t.tunggu }); return; } h.vx = h.vz = 0; h.tunda = 0; if (t.j === 'terbang') { ganti(h, 'ancang', M.ancangTerbang); kabari(s, 'ancang', { x: h.x, z: h.z }); return; } if (t.j === 'turun') { h.tm = 0; return; }
  if (t.j === 'terjang') { h.hadap = arahnya(h, m); ganti(h, 'ancangTerjang', J.ancangTerjang); kabari(s, 'ancangTerjang', { o: -1, x: h.x, z: h.z }); return; } if (t.j === 'bangkit') { h.cd = M.bangkit; ganti(h, 'ronda'); kabari(s, 'bangkit', { x: h.x, z: h.z }); return; } if (t.j === 'lepas') { h.samar = -1; h.cd = J.cd * 0.5; ganti(h, 'ronda'); kabari(s, 'lepasSamar', { x: h.x, z: h.z }); return; }
  if (h.jenis === 'pocong') { h.kebun = -1; ganti(h, 'masuk', M.nyamar); kabari(s, 'masuk', { x: h.x, z: h.z, i: -1 }); return; }
  const lain = s.orang.filter((o) => !bebas(o) || jarak(o, h) > 12), isi = lain.length ? lain : s.orang; ganti(h, 'salin', J.salin); h.akan = isi[floor(undi(s) * isi.length)].no; kabari(s, 'salin', { x: h.x, z: h.z });
}

/** Satu langkah hantu yang digerakkan orang. m: { x, z, tekan, jurus }. */
export function gerakManusia(s, m, dt) {
  const h = s.hantu, b = ruang(s), J = ATUR[h.jenis], M = ANGKA.manusia, k = kali(s) * M.laju[h.jenis]; h.tm -= dt; h.cd = max(0, h.cd - dt); h.cdTerjang = max(0, h.cdTerjang - dt); h.tunda = max(0, h.tunda - dt); h.laju = 0; h.lega = 0; if (h.mode === 'tidur') { if (h.tm <= 0) { ganti(h, 'ronda'); kabari(s, 'bangun', { x: h.x, z: h.z }); } return; }
  if (m.tekan) serang(s, h, m); if (m.jurus) pakaiJurus(s, h, m); rasakan(s, h, dt); const mode = h.mode, p = s.orang[h.sasaran] || s.orang[0], arah = arahnya(h, m), selesai = () => { h.vx = h.vz = 0; h.hilang = 0; ganti(h, 'ronda'); };
  if (h.jenis !== 'pocong' && leluasa(h) && (h.tawa -= dt) <= 0) { h.tawa = 6.5 + undi(s) * 4; kabari(s, h.jenis === 'kunti' ? 'tawa' : 'geram', { x: h.x, z: h.z }); } // tandanya tetap terdengar oleh orang, sama seperti hantu komputer
  if (leluasa(h)) { catatBuruan(s, h, dt); jalan(s, h, m, J.kejar * k * (1 + (h.mode === 'kejar' ? floor(h.lamaKejar / 9) * J.naikKejar : 0)), dt); return; }
  if (['puas', 'meleset', 'silau', 'jatuh', 'mendarat', 'guling'].includes(mode)) { h.tinggi = max(0, h.tinggi - dt * (mode === 'jatuh' ? 3 : 2)); if (h.tm <= 0) { h.panggilan = null; selesai(); if (mode === 'puas') { h.cd = max(h.cd, 3); kabari(s, 'pergi'); } } return; }
  if (mode === 'hancurkan') { if (h.tm <= 0) { hancurkan(s, h); selesai(); } return; }
  if (mode === 'periksa') { const q = b.peta.sembunyi[h.i], isi = s.orang.find((o) => o.lagi?.j === 'sembunyi' && o.lagi.i === h.i); putar(h, atan2(q.x - h.x, q.z - h.z), dt, 9); if (h.tm > 0) return; h.diperiksa[h.i] = s.t; if (isi) { kabari(s, 'ketemu', { o: isi.no, x: q.x, z: q.z }); kenai(s, h, isi, 'sembunyi'); } else { selesai(); kabari(s, 'hampa', { x: q.x, z: q.z }); } return; }
  if (mode === 'pukul') {
    if (!h.luput) { putar(h, atan2(p.x - h.x, p.z - h.z), dt, 12); if (jarak(h, p) > 0.7) { const v = J.kejar * k * M.serbu; h.x += sin(h.hadap) * v * dt; h.z += cos(h.hadap) * v * dt; dorong(h, J.r, b.padat); } } else putar(h, h.arahPukul, dt, 12); if (h.tm > 0) return;
    if (!h.luput && sasaranSah(p) && jarak(h, p) < M.kena[h.jenis] && jangkau(s, h, p)) { kenai(s, h, p); return; } h.vx = h.vz = 0; ganti(h, 'meleset', h.luput ? M.luput : J.meleset); kabari(s, 'meleset', { x: h.x, z: h.z }); return;
  }
  /* Kuntilanak: arah terbangnya mengikuti jempol, dan bisa dibelokkan sedikit di udara. */
  if (mode === 'ancang') { h.tinggi = min(1, h.tinggi + dt / M.ancangTerbang); putar(h, arah, dt, 9); if (h.tm <= 0) { ganti(h, 'terbang', J.terbangJauh / J.terbang); h.cd = J.cdTerbang; kabari(s, 'terbang', { x: h.x, z: h.z }); } return; }
  if (mode === 'terbang') {
    h.hadap += jepit(selisih(arah, h.hadap), -1, 1) * min(1, dt * M.belok); h.x += sin(h.hadap) * J.terbang * dt; h.z += cos(h.hadap) * J.terbang * dt; h.laju = J.terbang; if (cahayaDekat(s, h.x, h.z, J.takutLampu)) { turun(s, h); ganti(h, 'jatuh', J.jatuh); kabari(s, 'jatuh', { x: h.x, z: h.z }); return; }
    if (h.tm <= 0 || abs(h.x) > 20.9 || abs(h.z) > 20.9) { h.x = jepit(h.x, -20.9, 20.9); h.z = jepit(h.z, -20.9, 20.9); turun(s, h); ganti(h, 'mendarat', M.mendarat); kabari(s, 'mendarat', { x: h.x, z: h.z }); } return;
  }
  /* Pocong: menjadi pohon pisang, lalu menerkam dari situ atau pindah ke kebun yang searah jempol. */
  if (mode === 'masuk') { if (h.tm > 0) return; if (h.kebun >= 0) { const q = b.peta.kebun[h.kebun]; h.x = q.x; h.z = q.z; kabari(s, 'pindah', { x: q.x, z: q.z, i: h.kebun }); } h.tunda = h.kebun >= 0 ? M.tundaPindah : 0.2; h.akan = -1; h.tahanArah = 0; ganti(h, 'pisang', 1e6); return; }
  if (mode === 'pisang') { h.akan = kuatnya(m) > 0.55 ? kebunArah(s, arah) : -1; h.tahanArah = h.akan >= 0 && h.tunda <= 0 ? h.tahanArah + dt : 0; if (h.tahanArah > M.tahanArah) { h.kebun = h.akan; h.tahanArah = 0; ganti(h, 'masuk', J.masuk); kabari(s, 'masuk', { x: h.x, z: h.z, i: h.kebun }); } return; }
  if (mode === 'jongkok' || mode === 'muncul') {
    if (h.tm > J.kunci) putar(h, h.luput || !bebas(p) ? arah : atan2(p.x + p.vx * 0.3 - h.x, p.z + p.vz * 0.3 - h.z), dt, 16); if (h.tm > 0) return; const d = !h.luput && bebas(p) ? hypot(p.x + p.vx * 0.3 - h.x, p.z + p.vz * 0.3 - h.z) : J.jauhTerkam, l = min(J.jauhTerkam, d + 0.5);
    h.arah = { x: (sin(h.hadap) * l) / J.terkam, z: (cos(h.hadap) * l) / J.terkam }; ganti(h, 'terkam', J.terkam); kabari(s, 'terkam', { x: h.x, z: h.z }); return;
  }
  if (mode === 'terkam') { h.x += h.arah.x * dt; h.z += h.arah.z * dt; h.laju = 9; dorong(h, J.r, b.padat); const q = s.orang.find((o) => sasaranSah(o) && jarak(h, o) < M.kena.pocong && jangkau(s, h, o)); if (q) { kenai(s, h, q, 'terkam'); return; } if (h.tm <= 0) { h.hop = 0; ganti(h, 'guling', h.luput ? M.gulingKosong : M.guling); kabari(s, 'guling', { x: h.x, z: h.z }); } return; }
  /* Genderuwo */
  if (mode === 'salin') { if (h.tm <= 0) { h.samar = h.akan; ganti(h, 'samar', J.samar); kabari(s, 'menyamar', { o: h.samar }); } return; }
  if (mode === 'samar') { if (h.tm <= 0) { h.samar = -1; h.cd = J.cd; ganti(h, 'ronda'); kabari(s, 'lepasSamar', { x: h.x, z: h.z }); return; } jalan(s, h, m, J.kejar * k, dt); return; }
  if (mode === 'ngamuk') { if (!h.luput) { putar(h, atan2(p.x - h.x, p.z - h.z), dt, 10); if (jarak(h, p) > 0.9) { const v = J.kejar * k * M.serbu * 0.7; h.x += sin(h.hadap) * v * dt; h.z += cos(h.hadap) * v * dt; dorong(h, J.r, b.padat); } } if (h.tm > 0) return; if (!h.luput && sasaranSah(p) && jarak(h, p) < M.kena.wowo + 0.2 && jangkau(s, h, p)) kenai(s, h, p, 'samar'); else selesai(); return; }
  if (mode === 'ancangTerjang') { putar(h, arah, dt, 9); if (h.tm <= 0) { ganti(h, 'terjang', J.lamaTerjang); h.cdTerjang = J.cdTerjang; kabari(s, 'terjang', { x: h.x, z: h.z }); } return; }
  if (mode === 'terjang') { h.vx = h.vz = 0; gerakTerjang(s, h, p, dt, k, kuatnya(m) > 0.2 ? arah : h.hadap); return; }
  bongkar(s, h); selesai(); // mode yang tidak dikenal orang, misalnya kalau dia mengambil alih dari komputer
}
