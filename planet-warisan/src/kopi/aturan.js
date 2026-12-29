// Aturan membuat kopi tubruk, terpisah dari gambar. maju() dipanggil 60 kali sedetik.
// Urutannya: sangrai bijinya, tumbuk, seduh, aduk, lalu tutup sampai ampasnya turun. Letak di kuali dihitung dari tengahnya, dan tepinya berjarak 1.
import { LANGKAH, acak, antara, bintangnya, dasar, detak, jepit, kabar, ke, lanjut, rata } from '../dekat/dasar.js'; export { LANGKAH };
const { min, max, hypot, abs, cos, sin, PI, sqrt } = Math;
export const URUT = [['sangrai'], ['tumbuk'], ['seduh'], ['aduk', 'tutup']];

/* Semua angka membuat kopi. Setelah mengubahnya: node tools/tes-resep.mjs kopi */
export const TAMBAHAN = ['jahe', 'madu', 'susu', 'kelapa'];
/** matang: 0 biji hijau, 1 cokelat tua. diam: detik sebelum biji yang tidak diaduk mulai gosong di satu sisi. letus: saat bijinya mulai meletup. boleh: paling cepat bisa diangkat. */
export const BIJI = 30, SANGRAI = { laju: 0.108, diam: 1.9, gosong: 0.052, letus: 0.66, boleh: 0.6, pas: [0.86, 1.2], sampai: 1.7, raih: 0.34, hangus: 0.5 };
/** Alunya naik sendiri sesudah menghantam. pas: detik sesudah hantaman, waktu alunya di puncak. */
export const TUMBUK = { pas: [0.36, 0.78], kuat: 0.17, biasa: 0.11, lemah: 0.04 };
/** garis: tinggi air yang pas. buih: naiknya buih selama dituang. Isi ditambah buih yang lewat bibir gelas tumpah. */
export const SEDUH = { deras: 1.5, sisa: 7, laju: 0.27, buih: 0.62, turun: 0.75, tinggi: 0.4, garis: [0.78, 0.92], cukup: 0.72 };
export const ADUK = { putar: 24, cepat: 17 }, TUTUP = { lama: 0.45, endap: 1.7 };

export function mulai(benih = 7, { tambah = [] } = {}) {
  const k = { ...dasar(benih, 'sangrai'), tambah: tambah.filter((j) => TAMBAHAN.includes(j)).slice(0, 1), biji: [], sendok: { x: 0.4, z: 0.3, tekan: false, laju: 0 }, matang: 0, gosong: 0, siap: false, letus: 0, hangus: false, asap: 0,
    alu: { t: 9, kali: 0, irama: 0 }, halus: 0, isi: 0, buih: 0, alir: 0, meluap: 0, putar: 0, laju: 0, ciprat: 0, tutup: 0, endap: 0, catatan: { lama: 0, tumpah: 0, pas: 0, tumbuk: 0, ciprat: 0, luap: 0 } };
  for (let i = 0; i < BIJI; i++) { const a = i * 2.39996, r = 0.66 * sqrt((i + 0.4) / BIJI); k.biji.push({ x: cos(a) * r, z: sin(a) * r, m: 0, g: 0, d: 0, cepat: antara(k, 0.93, 1.07), a: antara(k, 0, 6.28) }); } return k;
}
/** Seberapa pas satu biji: 1 kalau cokelatnya merata, makin kecil kalau terlalu muda atau tua. */
const pasnya = (m) => { const [a, b] = SANGRAI.pas; return m < a ? jepit(1 - (a - m) / 0.4) : m > b ? jepit(1 - (m - b) / 0.5) : 1; };
export function hasil(k) {
  const biji = rata(k.biji.map((q) => pasnya(q.m) * (1 - min(1, q.g * 1.3)))), irama = k.catatan.tumbuk ? k.catatan.pas / k.catatan.tumbuk : 0, [a, b] = SEDUH.garis, air = k.isi < a ? jepit(1 - (a - k.isi) / 0.2) : k.isi > b ? 0.7 : 1, tumpah = min(1, k.catatan.tumpah * 1.4 + k.catatan.ciprat * 0.25);
  const nilai = 0.56 * biji + 0.14 * min(1, irama * 1.25) + 0.16 * air + 0.14 * (1 - tumpah) - 0.5 * k.gosong, bintang = k.hangus ? 0 : bintangnya(nilai, [0.6, 0.88]), kata = []; if (!bintang) kata.push('hangus'); else { const m = rata(k.biji.map((q) => q.m)); if (k.gosong > 0.1) kata.push('gosong'); if (m < SANGRAI.pas[0]) kata.push('muda'); if (m > SANGRAI.pas[1]) kata.push('tua'); if (tumpah > 0.3) kata.push('tumpah'); if (irama < 0.45) kata.push('irama'); if (!kata.length) kata.push('pas'); }
  return { bintang, nilai, kata, tambah: k.tambah, biji, irama, air };
}
export function saran(k) {
  const l = k.langkah; if (l === 'sangrai') { if (k.beres) return 'tunggu'; if (k.siap) return 'angkat'; return k.lama < 0.4 ? 'tunggu' : 'sangrai'; }
  if (l === 'tumbuk') return k.beres ? 'tunggu' : 'tumbuk'; if (l === 'seduh') return k.beres ? 'tunggu' : k.isi + k.buih * SEDUH.tinggi > 0.95 ? 'lepas' : k.isi >= SEDUH.garis[0] ? 'cukupAir' : 'tuang'; if (l === 'aduk') return k.beres ? 'tunggu' : 'aduk'; return k.tutup ? 'endap' : 'tutup';
}
/* m: sendok { x, z } di kuali selama ditekan. angkat: tampahnya diketuk. alu: sekali ketuk. air: ceretnya dimiringkan. aduk: putaran sendok sejak langkah lalu, dalam radian. tutup: tatakannya diketuk. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (!detak(k, dt)) return; k.catatan.lama += dt; const l = k.langkah;
  if (l === 'sangrai') sangrai(k, m, dt);
  if (l === 'tumbuk') { const A = k.alu; A.t += dt; if (k.beres || k.lama < 0.45) { if (k.beres) lanjut(k, dt, 0.7, 'seduh'); } else if (m.alu && A.t > 0.12) { const [a, b] = TUMBUK.pas, pas = A.t >= a && (A.t <= b || !A.kali), kuat = pas ? 'pas' : A.t < a ? 'lemah' : 'biasa'; A.irama = pas ? A.irama + 1 : 0; A.t = 0; A.kali++; k.catatan.tumbuk++; if (pas) k.catatan.pas++; k.halus = min(1, k.halus + (pas ? TUMBUK.kuat : TUMBUK[kuat])); kabar(k, 'tumbuk', { kuat, irama: A.irama }); if (k.halus >= 0.999) { k.beres = 1e-6; kabar(k, 'halus'); } } }
  if (l === 'seduh') seduh(k, m, dt);
  if (l === 'aduk') { if (k.beres) lanjut(k, dt, 0.55, 'tutup'); else if (k.lama > 0.5) { const d = min(abs(m.aduk || 0), 0.9); k.putar = min(ADUK.putar, k.putar + min(d, ADUK.cepat * dt)); k.laju += (d / dt - k.laju) * min(1, dt * 8); k.ciprat = max(0, k.ciprat - dt); if (k.laju > ADUK.cepat && !k.ciprat) { k.ciprat = 0.9; k.catatan.ciprat++; kabar(k, 'ciprat'); } if (k.putar >= ADUK.putar) { k.beres = 1e-6; kabar(k, 'larut'); } } k.laju *= Math.exp(-dt * 1.6); }
  if (l === 'tutup') { k.laju *= Math.exp(-dt * 1.6); if (!k.tutup) { if (m.tutup && k.lama > 0.4) { k.tutup = 1e-6; kabar(k, 'ditutup'); } } else if (k.tutup < 1) { k.tutup = min(1, k.tutup + dt / TUTUP.lama); if (k.tutup >= 1) kabar(k, 'rapat'); } else if ((k.endap = min(1, k.endap + dt / TUTUP.endap)) >= 1 && (k.beres += dt) > 0.35) selesaikan(k); }
}
function selesaikan(k) { k.selesai = true; kabar(k, 'selesai', { bintang: hasil(k).bintang }); }
/* Biji yang diam terlalu lama gosong di satu sisi. Sendoknya mendorong biji di dekatnya, dan yang di tengah paling panas. */
function sangrai(k, m, dt) {
  const u = k.sendok; u.tekan = !!m.sendok; let jalan = 0, gx = 0, gz = 0; if (m.sendok && !k.beres) { const r = hypot(m.sendok.x, m.sendok.z), f = r > 0.8 ? 0.8 / r : 1, dx = m.sendok.x * f - u.x, dz = m.sendok.z * f - u.z, d = hypot(dx, dz), g = min(1, (6 * dt) / max(d, 1e-6)); gx = dx * g; gz = dz * g; u.x += gx; u.z += gz; jalan = d * g; } u.laju += (jalan / dt - u.laju) * min(1, dt * 12);
  const api = !k.beres && k.lama > 0.35; for (const q of k.biji) {
    const dx = q.x - u.x, dz = q.z - u.z, d = hypot(dx, dz); if (jalan > 0 && d < SANGRAI.raih) { const w = 1 - d / SANGRAI.raih, e = max(d, 0.04); q.x += gx * w * 0.75 + (dx / e) * w * jalan * 0.55; q.z += gz * w * 0.75 + (dz / e) * w * jalan * 0.55; q.a += jalan * 9 * (0.5 + w); q.d = max(0, q.d - jalan * (3 + 9 * w)); } else if (jalan > 0) q.d = max(0, q.d - jalan * 1.6); const r = hypot(q.x, q.z), f = r > 0.78 ? 0.78 / r : 1 - min(1, 0.3 * dt); q.x *= f; q.z *= f;
    if (!api) continue; const panas = (1.16 - 0.34 * r) * q.cepat; q.m = min(2, q.m + SANGRAI.laju * panas * dt); q.d += dt; if (q.d > SANGRAI.diam && q.m > 0.35) q.g = min(1, q.g + SANGRAI.gosong * min(1.6, q.d - SANGRAI.diam) * panas * dt); if (q.m > SANGRAI.pas[1] + 0.15) q.g = min(1, q.g + 0.16 * dt);
  } const lalu = k.matang; k.matang = rata(k.biji.map((q) => q.m)); k.gosong = rata(k.biji.map((q) => q.g)); if (lalu < 0.36 && k.matang >= 0.36) kabar(k, 'menguning'); if (lalu < SANGRAI.letus && k.matang >= SANGRAI.letus) kabar(k, 'meretak');
  if (api && k.matang > SANGRAI.letus && k.matang < 1.35 && acak(k) < dt * 7) { const q = k.biji[Math.floor(acak(k) * BIJI) % BIJI]; kabar(k, 'letus', { x: q.x, z: q.z }); } if (!k.siap && k.matang >= SANGRAI.pas[0] + 0.03) { k.siap = true; kabar(k, 'harum'); }
  if (!k.beres && k.gosong > SANGRAI.hangus) { k.hangus = true; kabar(k, 'hangus'); selesaikan(k); return; } if (k.beres) lanjut(k, dt, 1.05, 'tumbuk'); else if (m.angkat && k.lama > 0.6) { if (k.matang < SANGRAI.boleh) kabar(k, 'masihHijau'); else { k.beres = 1e-6; kabar(k, 'diangkat'); } }
}
/* Makin lama ditahan makin deras, dan buihnya naik lebih cepat daripada turunnya. Dilepas sebentar supaya buihnya reda. */
function seduh(k, m, dt) {
  const tuang = m.air && !k.beres && k.lama > 0.45; if (tuang && k.alir < 0.02) kabar(k, 'mengucur'); k.alir = tuang ? min(1, k.alir + dt * SEDUH.deras) : k.alir * Math.exp(-SEDUH.sisa * dt); if (k.alir < 0.02 && !tuang) k.alir = 0;
  k.isi = min(1, k.isi + k.alir * SEDUH.laju * dt); k.buih = max(0, k.buih + k.alir * SEDUH.buih * (0.5 + k.isi) * dt - k.buih * SEDUH.turun * dt); const lewat = k.isi + k.buih * SEDUH.tinggi - 1; if (lewat > 0) { k.catatan.tumpah += dt; k.buih = max(0, k.buih - lewat); if (!k.meluap) { k.catatan.luap++; kabar(k, 'meluap'); } k.meluap = 0.5; } else k.meluap = max(0, k.meluap - dt);
  if (k.beres) { lanjut(k, dt, 0.6, 'aduk'); return; } k.diam = !tuang && !k.alir && k.isi >= SEDUH.cukup ? (k.diam || 0) + dt : 0; if (k.diam > 0.7 || k.isi >= 1) { k.beres = 1e-6; kabar(k, 'terisi', { pas: k.isi >= SEDUH.garis[0] && k.isi <= SEDUH.garis[1] }); }
}
