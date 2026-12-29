// Aturan memasak nasi goreng, terpisah dari gambar. maju() dipanggil 60 kali sedetik, sama seperti aturan planetnya.
// Ukurannya satuan wajan: jari-jari bibir wajan 1, dasar wajan di y = 0. Isi wajan berupa gumpalan kecil yang punya berat, jadi mengaduk dan menggoyang benar-benar memindahkannya.
const { sin, cos, PI, min, max, sqrt, hypot, exp, abs } = Math, jepit = (x, a, b) => max(a, min(b, x));
export const LANGKAH = 1 / 60;
/** Urutan langkah. Yang di dalam satu kurung digambar sebagai satu titik di atas layar. */
export const URUT = [['bumbu', 'ulek'], ['api'], ['minyak', 'tumis'], ['isi', 'kecap'], ['aduk'], ['cetak', 'hias']];
export const BUMBU = ['cabai', 'bawangMerah', 'bawangPutih', 'terasi', 'garam'], HIASAN = ['telur', 'timun', 'kerupuk', 'bawang'];

/* Semua angka memasak. Setelah mengubahnya: node tools/tes-masak.mjs */
export const WAJAN = { r: 1, dalam: 0.36, butir: 0.075 }; export const LENGKUNG = (WAJAN.r ** 2 + WAJAN.dalam ** 2) / (2 * WAJAN.dalam);
export const ISI = { nasi: 84, telur: 10, bumbu: 12, sayur: 7 };       // sayur: potongan untuk tiap macam hasil kebun
export const API = { nyala: 0.14, pas: [0.52, 0.86], asap: 1.0, ikut: 0.42, sampai: 1.32 };        // suhu wajan mengikuti api pelan-pelan. pas: rentang suhu yang aman
export const MINYAK = { alir: 0.36, pas: [0.6, 0.86], jeda: 0.35 };
export const ULEK = { raih: 0.36, hancur: 0.5, kuat: 0.62 };
export const MATANG = { laju: 0.2, mulai: 0.2, panas: 1.5, dingin: 0.9, gosong: 0.92, hangus: 0.4 };    // gumpalan yang diam di dasar lebih cepat panas daripada yang bergerak
export const KECAP = { alir: 40, raih: 0.27, campur: 2.6 };
export const BINTANG = [0.7, 0.87];                                                                  // nilai untuk bintang dua dan tiga
export const EMBUS = { jeda: [3.2, 5.5], kuat: 0.85, lama: 6 };                                     // angin dari jendela membesarkan apinya sekali
export const BERAT = 15, SUTIL = { r: 0.25, laju: 9, tepi: 0.8 }, GOYANG = { naik: 4.1, jeda: 0.55, tumpah: 1.12 };

const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, antara = (k, a, b) => a + (b - a) * acak(k);
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };

/** bekal.tambah: hasil kebun yang ikut dimasak, paling banyak tiga macam. */
export function mulai(benih = 7, { tambah = [] } = {}) {
  const k = { benih: (benih * 7919) % 2147483646 + 1, langkah: 'bumbu', lama: 0, beres: 0, t: 0, selesai: false, kabar: [],
    masuk: BUMBU.map(() => false), bumbu: [], ulekan: { x: 0.5, z: 0.45, tekan: false, laju: 0 }, halus: 0,
    kenop: 0, nyala: false, suhu: 0, embus: 0, embusLagi: 0, minyak: 0, harum: 0, retak: 0, nasiMasuk: false, tambah: tambah.slice(0, 3), sayurMasuk: false, kecap: 0, kecapDi: null,
    sutil: { x: 0.45, z: 0.35, vx: 0, vz: 0, tekan: false }, wajan: { x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, t: 9, kuat: 0 }, goyang: 0, jedaGoyang: 0, butir: [], tumpah: 0,
    siap: false, siapT: 0, bintang: 0, hangus: false, angkat: 0, hias: HIASAN.map(() => null), catatan: { goyang: 0, aduk: 0, asap: 0, lama: 0 } };
  return k;
}

/* Isi wajan */
const jenisnya = (k, j) => k.butir.filter((q) => q.j === j && !q.jatuh);
function tuang(k, j, banyak, lebar, tinggi) { for (let i = 0; i < banyak; i++) { const a = antara(k, 0, 2 * PI), r = sqrt(acak(k)) * lebar; k.butir.push({ j, x: cos(a) * r, y: tinggi + (i / banyak) * tinggi * 1.6, z: sin(a) * r, vx: 0, vy: -0.6, vz: 0, lolos: false, panas: j === 'nasi' ? 0 : 0.2, matang: 0, kecap: 0, gosong: 0, tahan: antara(k, 0.15, 0.95), putar: antara(k, 0, 6), jatuh: false, dasar: false }); } }
const RS = LENGKUNG - WAJAN.butir, TEPI = 0.9, D2 = (WAJAN.butir * 1.92) ** 2;
/** Tinggi permukaan wajan di jarak r dari tengahnya. */
export const lantai = (r) => LENGKUNG - sqrt(max(0, LENGKUNG ** 2 - r * r));

function fisika(k, dt) {
  const w = k.wajan, S = k.sutil, B = k.butir, n = B.length, rapat = exp(-1.2 * dt), seret = 1 - exp(-7 * dt), ls = hypot(S.vx, S.vz), sy = lantai(hypot(S.x, S.z)) + 0.07;
  for (const q of B) {
    if (q.jatuh) { if (q.y > -0.5) { q.vy -= BERAT * dt; q.x += q.vx * dt; q.y = max(-0.5, q.y + q.vy * dt); q.z += q.vz * dt; } continue; }
    // Sutil mendorong yang di depannya dan sedikit mengangkatnya, jadi yang di bawah berganti ke atas.
    if (S.tekan) { const dx = q.x - S.x, dy = q.y - sy, dz = q.z - S.z, d = sqrt(dx * dx + dy * dy + dz * dz), r = SUTIL.r + WAJAN.butir * 0.5; if (d < r) { const e = (r - d) / max(d, 0.02), f = min(1, ls * 0.5); q.x += dx * e * 0.5; q.z += dz * e * 0.5; q.y += max(0, dy) * e * 0.4; q.vx += (S.vx * 0.75 - q.vx) * 0.3 * f; q.vz += (S.vz * 0.75 - q.vz) * 0.3 * f; q.vy += min(1.1, ls * 0.34) * 0.45; } }
    q.vy -= BERAT * dt; q.vx *= rapat; q.vz *= rapat; q.lx = q.x; q.ly = q.y; q.lz = q.z; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.dasar = false;
  }
  for (let ulang = 0; ulang < 2; ulang++) {
    for (let i = 0; i < n; i++) { const a = B[i]; if (a.jatuh) continue; for (let j = i + 1; j < n; j++) { const b = B[j]; if (b.jatuh) continue; const dx = a.x - b.x, dz = a.z - b.z, dy = a.y - b.y, d2 = dx * dx + dy * dy + dz * dz; if (d2 >= D2) continue; const d = sqrt(d2) || 1e-4, e = ((WAJAN.butir * 1.92 - d) / d) * 0.36; a.x += dx * e; a.y += dy * e; a.z += dz * e; b.x -= dx * e; b.y -= dy * e; b.z -= dz * e;
      // Kecap hanya merata di antara gumpalan yang bergerak dan bersentuhan.
      if (!ulang && a.j === 'nasi' && b.j === 'nasi') { const g = min(1, (abs(a.vx) + abs(a.vz) + abs(b.vx) + abs(b.vz)) * 0.7); if (g > 0.12) { const s = (a.kecap - b.kecap) * min(0.5, KECAP.campur * g * dt); a.kecap -= s; b.kecap += s; } } } }
    for (const q of B) {
      if (q.jatuh) continue; const x = q.x - w.x, y = q.y - w.y - LENGKUNG, z = q.z - w.z, h = hypot(x, z), d = sqrt(h * h + y * y);
      // Yang tidak ditandai lolos selalu kembali ke dalam wajan, jadi mengaduk biasa tidak pernah menumpahkan apa pun.
      if (!q.lolos) { let e = 1; if (h > TEPI) { q.x = w.x + x * (TEPI / h); q.z = w.z + z * (TEPI / h); } const hx = q.x - w.x, hz = q.z - w.z, dd = sqrt(hx * hx + hz * hz + y * y); if (dd > RS && y < 0) { e = RS / dd; q.x = w.x + hx * e; q.y = w.y + LENGKUNG + y * e; q.z = w.z + hz * e; q.dasar = true; } }
      else if (h < WAJAN.r * 1.03 || q.y - w.y > WAJAN.dalam) { if (d > RS && y < 0 && h < WAJAN.r * 0.9) q.y = w.y + LENGKUNG - sqrt(RS * RS - h * h); }
      else { q.jatuh = true; q.vx = (x / h) * 0.9; q.vz = (z / h) * 0.9; k.tumpah++; kabar(k, 'tumpah'); }
    }
  }
  for (const q of B) { if (q.jatuh) continue; q.vx = (q.x - q.lx) / dt; q.vy = min(6, (q.y - q.ly) / dt); q.vz = (q.z - q.lz) / dt; if (q.dasar) { q.vx += (w.vx - q.vx) * seret; q.vz += (w.vz - q.vz) * seret; } const v = hypot(q.vx, q.vy, q.vz); if (v < 0.05 && q.dasar) q.vx = q.vz = 0; q.putar += min(9, v * 5) * dt; }
}

function panaskan(k, dt) {
  const api = k.nyala ? k.kenop * API.sampai * (1 + k.embus * EMBUS.kuat) : 0; k.suhu += (api - k.suhu) * (1 - exp(-API.ikut * dt * (api > k.suhu ? 1 : 1.35))); if (k.suhu > API.asap) k.catatan.asap += dt;
  for (const q of k.butir) {
    if (q.jatuh) continue; const kena = q.dasar || q.y - k.wajan.y < lantai(hypot(q.x - k.wajan.x, q.z - k.wajan.z)) + WAJAN.butir * 1.7, v = abs(q.vx) + abs(q.vz) + abs(q.vy);
    q.panas += kena ? (k.suhu - q.panas) * MATANG.panas * (v > 0.5 ? 0.45 : 1) * dt : (k.suhu * 0.55 - q.panas) * MATANG.dingin * dt; if (q.panas > MATANG.mulai) q.matang += (q.panas - MATANG.mulai) * MATANG.laju * dt; if (q.panas > MATANG.gosong) q.gosong = min(1, q.gosong + (q.panas - MATANG.gosong) * MATANG.hangus * dt);
  }
}

/* Yang diukur dari isi wajan. rata: 1 berarti kecapnya sama di semua nasi. */
export function ukur(k) {
  const nasi = jenisnya(k, 'nasi'), n = nasi.length || 1; let jumlah = 0, matang = 0, gosong = 0; for (const q of nasi) { jumlah += q.kecap; matang += min(1, q.matang); gosong += q.gosong > q.tahan; } const tengah = jumlah / n; let beda = 0; for (const q of nasi) beda += (q.kecap - tengah) ** 2;
  return { kecap: tengah, rata: tengah > 0.05 ? jepit(1 - sqrt(beda / n) / max(0.3, tengah) / 0.75, 0, 1) : 0, matang: matang / n, gosong: gosong / n, tumpah: k.tumpah / (ISI.nasi + ISI.telur + ISI.bumbu + ISI.sayur * k.tambah.length) };
}
const nilaiMinyak = (k) => (k.minyak < MINYAK.pas[0] ? 0.5 : jepit(1 - (k.minyak - MINYAK.pas[1]) * 4, 0, 1));
/** Hasil akhirnya. bintang 0 berarti hangus. kata: yang bagus dan yang bisa diperbaiki. */
export function hasil(k) {
  const u = ukur(k), minyak = nilaiMinyak(k), nilai = 0.1 * minyak + 0.45 * u.rata + 0.45 * u.matang - 1.3 * u.gosong - 0.7 * u.tumpah, bintang = k.hangus || u.gosong > 0.45 ? 0 : nilai >= BINTANG[1] ? 3 : nilai >= BINTANG[0] ? 2 : 1, kata = [];
  if (u.gosong > 0.45 || k.hangus) kata.push('hangus'); else { if (u.gosong > 0.07) kata.push('gosong'); if (u.rata < 0.72) kata.push('belang'); if (u.matang < 0.75) kata.push('mentah'); if (u.tumpah > 0.05) kata.push('tumpah'); if (minyak < 0.6) kata.push('berminyak'); if (!kata.length) kata.push(k.catatan.goyang > 2 ? 'wajan' : 'pas'); } return { bintang, nilai, kata, ...u };
}

/** Sayurnya masih di mangkuk. */
const kurangSayur = (k) => k.tambah.length > 0 && !k.sayurMasuk;
/** Yang perlu dikatakan ke pemain sekarang. Dipakai untuk petunjuk di layar dan oleh koki tiruan. */
export function saran(k) {
  const l = k.langkah; if (l === 'api') return k.nyala ? 'apiPas' : 'apiNyala'; if (l === 'isi') return k.retak < 2 ? 'telur' : kurangSayur(k) ? 'sayur' : 'nasi'; if (l !== 'aduk') return l;
  if (k.siap && k.suhu <= API.asap) return k.bintang < 3 && k.t - k.siapT < 6 ? 'matang' : 'mati'; if (k.siap) return 'mati'; if (!k.nyala) return 'apiMati'; if (k.suhu > 0.96) return 'kecilkan'; if (k.suhu < 0.44 && k.lama > 2 && k.kenop < 0.36) return 'besarkan'; return k.catatan.goyang < 1 && k.lama > 4 ? 'goyang' : 'aduk';
}

/* Satu langkah. m: hanya isi yang perlu.
   ketuk: nama benda yang diketuk ('cabai', 'telur', 'sayur', 'nasi', ...). ulek: { x, z } di cobek. kenop: 0 sampai 1. tuang: botol minyak sedang ditahan.
   sutil: { x, z } di wajan. geser: { x, z } wajan yang sedang dipegang. goyang: kuatnya sentilan. kecap: { x, z } di wajan. angkat: 0 sampai 1. taruh: { i, x, z } hiasan di piring. cukup: tombol selesai. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (k.selesai) return; k.t += dt; k.lama += dt; k.catatan.lama += dt; const l = k.langkah, dulu = k.kenop;
  /* Kenop selalu bisa diputar begitu kompornya kelihatan. */
  if (m.kenop !== undefined && l !== 'bumbu' && l !== 'ulek' && l !== 'cetak' && l !== 'hias') { k.kenop = jepit(m.kenop, 0, 1); if (dulu < 0.05 && k.kenop >= 0.05 && !k.nyala) kabar(k, 'cetek'); if (!k.nyala && k.kenop >= API.nyala) { k.nyala = true; kabar(k, 'nyala'); } if (k.nyala && k.kenop < 0.05) { k.nyala = false; kabar(k, 'padam'); } }
  k.embus = max(0, k.embus - dt / EMBUS.lama);

  /* Cobek */
  if (l === 'bumbu') { const i = BUMBU.indexOf(m.ketuk); if (i >= 0 && !k.masuk[i]) { k.masuk[i] = true; const n = i === 4 ? 1 : i === 3 ? 1 : 3; for (let j = 0; j < n; j++) { const a = i * 1.9 + j * 2.1; k.bumbu.push({ j: i, x: cos(a) * (0.16 + j * 0.13), z: sin(a) * (0.16 + j * 0.13), halus: 0, putar: a }); } kabar(k, 'cemplung', { i }); } if (k.masuk.every(Boolean) && (k.beres += dt) > 0.45) ke(k, 'ulek'); }
  if (l === 'ulek') {
    const u = k.ulekan; u.tekan = !!m.ulek; let jalan = 0; if (m.ulek) { const r = hypot(m.ulek.x, m.ulek.z), f = r > 0.66 ? 0.66 / r : 1, x = m.ulek.x * f, z = m.ulek.z * f, dx = x - u.x, dz = z - u.z, d = hypot(dx, dz), g = min(1, (7 * dt) / max(d, 1e-6)); u.x += dx * g; u.z += dz * g; jalan = d * g; } u.laju += (jalan / dt - u.laju) * min(1, dt * 12);
    for (const q of k.bumbu) { const dx = q.x - u.x, dz = q.z - u.z, d = hypot(dx, dz); if (u.tekan && d < ULEK.raih) { const lama = q.halus; q.halus = min(1, q.halus + jalan * ULEK.kuat * (1.25 - d / ULEK.raih)); for (const b of [0.34, 0.67, 1]) if (lama < b && q.halus >= b) kabar(k, 'remuk', { j: q.j, x: q.x, z: q.z, halus: b === 1 }); const e = max(d, 0.03), f = (ULEK.raih - d) * 5 * dt * min(1, u.laju); q.x += (dx / e) * f; q.z += (dz / e) * f; q.putar += jalan * 3; } const r = hypot(q.x, q.z); if (r > 0.12) { const f = 1 - min(1, (r > 0.6 ? 4 : 0.35) * dt); q.x *= f; q.z *= f; } }
    k.halus = k.bumbu.reduce((a, q) => a + q.halus, 0) / k.bumbu.length; if (k.bumbu.every((q) => q.halus >= 0.98)) { if (!k.beres) kabar(k, 'lembut'); if ((k.beres += dt) > 0.75) ke(k, 'api'); }
  }

  if (l === 'api') { const t = k.kenop * API.sampai; k.beres = k.nyala && t > API.pas[0] - 0.02 && t < API.pas[1] + 0.12 && m.kenop === undefined ? k.beres + dt : 0; if (k.beres > 0.35) ke(k, 'minyak'); }
  if (l === 'minyak') { k.menuang = !!m.tuang && k.lama > 0.5; if (k.menuang) { if (!k.minyak) kabar(k, 'tuangMinyak'); k.minyak = min(1.15, k.minyak + MINYAK.alir * dt); k.beres = 0; } else if (k.minyak >= MINYAK.pas[0] && (k.beres += dt) > MINYAK.jeda) { k.menuang = false; tuang(k, 'bumbu', ISI.bumbu, 0.24, 0.3); kabar(k, 'bumbuMasuk'); ke(k, 'tumis'); } }

  /* Sutil dan wajan. Dua-duanya bekerja sejak ada isinya. */
  const bisa = l === 'tumis' || l === 'isi' || l === 'aduk', S = k.sutil, w = k.wajan;
  { const t = bisa && m.sutil ? m.sutil : null; let x = S.x, z = S.z; if (t) { const r = hypot(t.x, t.z), f = r > SUTIL.tepi ? SUTIL.tepi / r : 1, dx = t.x * f - S.x, dz = t.z * f - S.z, d = hypot(dx, dz), g = S.tekan ? min(1, (SUTIL.laju * dt) / max(d, 1e-6)) : 1; x += dx * g; z += dz * g; } S.vx = S.tekan && t ? (x - S.x) / dt : 0; S.vz = S.tekan && t ? (z - S.z) / dt : 0; S.x = x; S.z = z; S.tekan = !!t; k.catatan.aduk += hypot(S.vx, S.vz) * dt; }
  { const lx = w.x, ly = w.y, lz = w.z, t = bisa && m.geser ? m.geser : { x: 0, z: 0 }, r = hypot(t.x, t.z), f = r > 0.22 ? 0.22 / r : 1; w.x += (t.x * f - w.x) * min(1, dt * 16); w.z += (t.z * f - w.z) * min(1, dt * 16); k.jedaGoyang = max(0, k.jedaGoyang - dt);
    if (bisa && m.goyang > 0 && !k.jedaGoyang) { const q = jepit(m.goyang, 0.55, 1.3); k.jedaGoyang = GOYANG.jeda; w.t = 0; w.kuat = q; k.catatan.goyang++; kabar(k, 'goyang', { kuat: q }); for (const b of k.butir) if (!b.jatuh) { b.vy = GOYANG.naik * q * antara(k, 0.72, 1.12); b.vz = -b.z * 1.3 + antara(k, -0.7, 0.5); b.vx = -b.x * 1.3 + antara(k, -0.6, 0.6); if (q > GOYANG.tumpah && acak(k) < 0.045) { const h = hypot(b.x, b.z) || 1; b.lolos = true; b.vx = (b.x / h) * 2.2; b.vz = (b.z / h) * 2.2; } b.y += 0.02; } }
    if (w.t < 0.6) { w.t += dt; w.y = w.t < 0.34 ? 0.24 * w.kuat * sin((w.t / 0.34) * PI) : 0; if (w.t >= 0.6 && k.butir.length) kabar(k, 'mendarat', { kuat: w.kuat }); } else w.y = 0; w.vx = (w.x - lx) / dt; w.vy = (w.y - ly) / dt; w.vz = (w.z - lz) / dt; }
  if (l !== 'cetak' && l !== 'hias') { if (k.butir.length) { fisika(k, dt / 2); fisika(k, dt / 2); } panaskan(k, dt); }

  if (l === 'tumis') { const v = hypot(S.vx, S.vz) + (w.t < 0.3 ? 3 : 0); k.harum = min(1, k.harum + (k.suhu > 0.25 ? 0.05 + min(3, v) * 0.21 : 0.01) * dt); if (k.harum >= 1) { if (!k.beres) kabar(k, 'harum'); if ((k.beres += dt) > 0.5) ke(k, 'isi'); } }
  if (l === 'isi') {
    if (m.ketuk === 'telur' && k.retak < 2) { k.retak++; kabar(k, k.retak < 2 ? 'retak' : 'telurMasuk'); if (k.retak === 2) { tuang(k, 'telur', ISI.telur, 0.2, 0.28); k.suhu *= 0.93; } } if (m.ketuk === 'nasi' && !k.nasiMasuk) { k.nasiMasuk = true; tuang(k, 'nasi', ISI.nasi, 0.42, 0.5); k.suhu *= 0.76; kabar(k, 'nasiMasuk'); }
    if (m.ketuk === 'sayur' && kurangSayur(k)) { k.sayurMasuk = true; for (let i = 0; i < ISI.sayur; i++) for (const j of k.tambah) tuang(k, j, 1, 0.34, 0.34 + i * 0.05); k.suhu *= 0.94; kabar(k, 'sayurMasuk'); }
    if (k.nasiMasuk && k.retak >= 2 && !kurangSayur(k) && (k.beres += dt) > 0.7) ke(k, 'kecap');
  }
  if (l === 'kecap') { k.kecapDi = m.kecap && k.lama > 0.2 ? { x: m.kecap.x, z: m.kecap.z } : null; if (k.kecapDi) { let kena = jenisnya(k, 'nasi').filter((q) => hypot(q.x - k.kecapDi.x, q.z - k.kecapDi.z) < KECAP.raih); if (kena.length) { const b = min(ISI.nasi - k.kecap, KECAP.alir * dt); k.kecap += b; for (const q of kena) q.kecap += b / kena.length; } } if (k.kecap >= ISI.nasi - 1e-6) { k.kecapDi = null; if (!k.beres) kabar(k, 'kecapHabis'); if ((k.beres += dt) > 0.3) { k.embusLagi = antara(k, ...EMBUS.jeda); ke(k, 'aduk'); } } }
  if (l === 'aduk') {
    if (k.embusLagi > 0 && (k.embusLagi -= dt) <= 0) { k.embus = 1; kabar(k, 'embus'); } if ((k.hitung = (k.hitung || 0) + 1) % 6 === 0) { const u = (k.u = hasil(k)); if (!k.siap && u.matang > 0.72 && u.rata > 0.4) { k.siap = true; k.siapT = k.t; kabar(k, 'siap'); } if (k.siap && u.bintang !== k.bintang) { if (u.bintang > k.bintang) kabar(k, 'bintangNaik', { bintang: u.bintang }); k.bintang = u.bintang; } if (u.gosong > 0.6) { k.hangus = true; k.nyala = false; k.kenop = 0; kabar(k, 'hangus'); selesaikan(k); return; } }
    // Kompor yang dimatikan setelah nasinya wangi berarti selesai. Sebelum itu, apinya tinggal dinyalakan lagi.
    if (k.siap && !k.nyala) { if ((k.beres += dt) > 0.55) ke(k, 'cetak'); } else k.beres = 0;
  }
  if (l === 'cetak') { k.angkat = m.angkat !== undefined && k.lama > 0.7 ? max(k.angkat, jepit(m.angkat, 0, 1)) : max(0, k.angkat - dt * 3 * (k.angkat < 1)); if (k.angkat >= 0.62 && !k.beres) { k.angkat = 1; k.beres = 1e-6; kabar(k, 'tercetak'); } if (k.beres && (k.beres += dt) > 0.75) ke(k, 'hias'); if (m.ketuk === 'mangkuk') kabar(k, 'tok'); }
  if (l === 'hias') { const t = m.taruh; if (t && !k.hias[t.i]) { const r = hypot(t.x, t.z), f = r > 0.92 ? 0.92 / r : 1; k.hias[t.i] = { x: t.x * f, z: t.z * f }; kabar(k, 'hias', { i: t.i }); } const semua = k.hias.every(Boolean); if ((semua && (k.beres += dt) > 0.8) || (m.cukup && k.lama > 0.4)) selesaikan(k); }
}
function selesaikan(k) { k.selesai = true; const h = hasil(k); kabar(k, 'selesai', { bintang: h.bintang, kata: h.kata }); }
