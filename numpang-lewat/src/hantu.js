// Hantu yang digerakkan komputer. Mereka hanya tahu yang mereka lihat dan dengar, ditambah firasat supaya permainannya tidak sepi.
// Cara berkeliling, melihat, dan mencarinya sama. Yang berbeda jurusnya: kuntilanak terbang, pocong berpindah lewat kebun pisang, genderuwo menyamar jadi teman dan menerjang.
// mode bersama: tidur, ronda, selidik, kejar, cari, periksa, pukul, meleset, puas, silau, hancurkan. kuntilanak: ancang, terbang, mendarat, jatuh.
// pocong: keKebun, masuk, pisang, muncul, jongkok, terkam, guling. genderuwo: salin, samar, ngamuk, ancangTerjang, terjang.
import { ANGKA } from './angka.js'; import { bebas, cahayaDekat, gondol, gugur, kabari, keluar, ruang, undi } from './aturan.js'; import { dorong, jarak, jepit, potong, terlihat } from './ruang.js'; import { dengarManusia } from './kendali.js';
const { hypot, min, max, atan2, PI, sin, cos, floor } = Math;
/** Angka tiap hantu: angka umum yang ditimpa angka jenisnya. */
export const ATUR = Object.fromEntries(Object.entries(ANGKA.jenis).map(([k, v]) => [k, { ...ANGKA.hantu, ...v }]));
const TERPAKU = new Set(['tidur', 'ancang', 'terbang', 'mendarat', 'pukul', 'meleset', 'puas', 'jatuh', 'silau', 'hancurkan', 'masuk', 'pisang', 'muncul', 'jongkok', 'terkam', 'guling', 'salin', 'samar', 'ngamuk', 'ancangTerjang', 'terjang']);
const MENGEJAR = new Set(['kejar', 'ancang', 'terbang', 'mendarat', 'pukul', 'meleset', 'hancurkan', 'muncul', 'jongkok', 'terkam', 'guling', 'ngamuk', 'ancangTerjang', 'terjang']);
const SIBUK = new Set(['pompa', 'cuci', 'obati', 'kentongan']);
export const sedangMengejar = (h) => MENGEJAR.has(h.mode);
/** Menyamar: yang kelihatan bukan hantunya, tapi temanmu atau pohon pisang. */
export const menyamar = (h) => h.mode === 'pisang' || h.mode === 'samar';
export const ganti = (h, mode, tm = 0) => { h.mode = mode; h.tm = tm; h.jalur = null; h.tj = 0; };
const nyalaKini = (s) => min(4, s.lampu.filter((l) => l.nyala).length), irama = (s) => ATUR.kunti.irama[nyalaKini(s)], lega = (s) => ANGKA.hantu.lega * irama(s) * (s.orang.length > 1 ? 1 : 2.4);

/** Ada bunyi di (x, z). Kalau terdengar, hantunya datang memeriksa. */
export function dengar(s, x, z, jauh, meleset = 1, pasti = false) {
  const h = s.hantu; if (!jauh) return; if (h.manusia) { dengarManusia(s, x, z, jauh); return; } const d = hypot(h.x - x, h.z - z); if (h.mode === 'pisang' && jauh > 30 && d < jauh) { h.tm = min(h.tm, 0.2); h.panggilan ||= { x, z }; return; }
  if (TERPAKU.has(h.mode) || h.mode === 'kejar' || h.mode === 'periksa') return; if (h.lega > 0 && !pasti) jauh *= 0.6; if (d > jauh) return;
  if (h.mode === 'selidik' && h.tuju && hypot(h.tuju.x - x, h.tuju.z - z) < 3.5) return; const a = undi(s) * PI * 2, g = undi(s) * meleset * min(1, d / 8); ganti(h, 'selidik', 14); h.tuju = { x: x + sin(a) * g, z: z + cos(a) * g }; h.lega = 0;
}
/** Semua petromak menyala: dia mundur sebentar. Sunyi sebelum kentongannya dipukul. */
export function menjauh(s) { const h = s.hantu; if (h.manusia || sedangMengejar(h) || TERPAKU.has(h.mode)) return; ganti(h, 'ronda'); h.tuju = null; h.lega = ANGKA.hantu.legaSiap; h.tawa = 1.5; }
/** Kentongannya selesai dipukul: dia datang ke gapura secepat waktu mengejar. */
export function panggil(s, x, z) { const h = s.hantu; if (h.manusia) return; h.lega = 0; h.panggilan = { x, z }; if (h.mode === 'samar') { bongkar(s, h); datang(h); } else if (h.mode === 'pisang') h.tm = min(h.tm, 0.2); else if (!TERPAKU.has(h.mode) && h.mode !== 'kejar') datang(h); }
function datang(h) { ganti(h, 'selidik', 14); h.tuju = h.panggilan; h.panggilan = null; h.buru = true; h.periksa = []; }
/** Penyamaran genderuwo terbongkar. */
export function bongkar(s, h) { if (h.samar < 0) return; h.samar = -1; h.cd = ATUR[h.jenis].cd; kabari(s, 'terbongkar', { x: h.x, z: h.z }); }
export const turun = (s, h) => { const k = ruang(s).hantu, q = k.titik(k.terdekat(h.x, h.z)); h.x = q.x; h.z = q.z; };
/** Kena lampu kilat: yang terbang jatuh, yang lain berhenti kesilauan. */
export function silaukan(s, h, lama) { bongkar(s, h); if (h.tinggi > 0.3 || h.mode === 'terbang') { turun(s, h); ganti(h, 'jatuh', ATUR.kunti.jatuh); kabari(s, 'jatuh', { x: h.x, z: h.z }); } else { ganti(h, 'silau', lama); kabari(s, 'silau', { x: h.x, z: h.z }); } }
/** Tumpukan bambu roboh. Hantu yang kena sempoyongan. */
export function kagetkan(s, k, t, p) {
  const h = s.hantu; if (h.tinggi > 0.3 || h.mode === 'tidur' || h.mode === 'pisang' || hypot(h.x - jepit(h.x, k.x0, k.x1), h.z - jepit(h.z, k.z0, k.z1)) > 1.05) return false;
  const datar = t.arah === 'x', sisi = Math.sign((datar ? h.z - t.z : h.x - t.x)) || -Math.sign(datar ? p.z - t.z : p.x - t.x) || 1; bongkar(s, h); if (datar) h.z = t.z + sisi * 0.75; else h.x = t.x + sisi * 0.75; ganti(h, 'silau', ATUR[h.jenis].silau); kabari(s, 'tertimpa', { x: h.x, z: h.z }); return true;
}

export const kali = (s) => (1 + s.lampu.filter((l) => l.nyala).length * ANGKA.hantu.naikTiapLampu + s.kokok * ANGKA.hantu.naikTiapKokok);
export const putar = (h, a, dt, v) => { let d = ((a - h.hadap + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; h.hadap += d * (1 - Math.exp(-dt * v)); };
// Genderuwo hanya menghancurkan pagar waktu mengejar. Waktu berkeliling dan menyamar dia memutar seperti biasa.
function melangkah(s, h, ke, v, dt) {
  const b = ruang(s), J = ATUR[h.jenis], ganas = h.jenis === 'wowo' && h.mode === 'kejar', k = h.jenis === 'wowo' && !ganas ? b.sopan : b.hantu; h.tj -= dt; let q = ke;
  if (!k.lurus(h, ke)) {
    if (!h.jalur || h.tj <= 0 || hypot(h.jalur.ke.x - ke.x, h.jalur.ke.z - ke.z) > 1.2) { const c = k.cari(h, ke); h.jalur = c && { ...c, ke: { x: ke.x, z: ke.z } }; h.tj = 0.35; }
    if (h.jalur) { while (h.jalur.titik.length > 1 && (hypot(h.x - h.jalur.titik[0].x, h.z - h.jalur.titik[0].z) < 0.42 || k.lurus(h, h.jalur.titik[1]))) h.jalur.titik.shift(); q = h.jalur.titik[0]; }
  } else h.jalur = null;
  const dx = q.x - h.x, dz = q.z - h.z, d = hypot(dx, dz);
  if (h.jenis === 'pocong') melompat(s, h, dx, dz, d, v, dt); else if (d > 0.02) { const l = min(d, v * dt); h.x += (dx / d) * l; h.z += (dz / d) * l; putar(h, atan2(dx, dz), dt, 9); }
  // Yang menghalangi jalannya dihancurkan: bambu yang roboh, dan untuk genderuwo juga pagar dan jendela.
  if (h.mode !== 'samar') { const isi = ganas ? b.lompatan : b.rebah, ux = dx / (d || 1), uz = dz / (d || 1), halang = isi.find((r) => hypot(h.x - jepit(h.x, r.x0, r.x1), h.z - jepit(h.z, r.z0, r.z1)) < J.r + 0.12 && potong(h.x, h.z, h.x + ux * 1.2, h.z + uz * 1.2, r, 0.05)); if (halang) { h.dulu = [h.mode, h.tm]; ganti(h, 'hancurkan', J.hancurkan); h.i = halang.rupa === 'rebah' ? halang.i : -1; h.pagar = halang.rupa === 'rebah' ? -1 : halang.no; kabari(s, 'cakar', { x: h.x, z: h.z }); } }
  dorong(h, J.r, b.padat); h.laju = v; return hypot(ke.x - h.x, ke.z - h.z);
}
/* Pocong melompat-lompat. Arahnya terkunci sejak kakinya lepas dari tanah, jadi dia bisa dihindari ke samping. */
export function melompat(s, h, dx, dz, d, v, dt) {
  const [udara, tanah] = ATUR.pocong.hop, dulu = h.hop; h.hop -= dt; if (dulu > tanah && h.hop <= tanah) kabari(s, 'dug', { x: h.x, z: h.z });
  if (h.hop <= 0) { if (d < 0.05) { h.hop = 0; return; } const l = min(d, v * (udara + tanah)); h.hop = udara + tanah; h.arah = { x: ((dx / d) * l) / udara, z: ((dz / d) * l) / udara }; }
  if (h.hop > tanah && h.arah) { h.x += h.arah.x * dt; h.z += h.arah.z * dt; putar(h, atan2(h.arah.x, h.arah.z), dt, 16); }
}
export function hancurkan(s, h) { const b = ruang(s); if (h.i >= 0) { s.tumpukan[h.i] = 2; kabari(s, 'hancur', { ...b.peta.tumpukan[h.i], i: h.i, pagar: -1 }); } else if (h.pagar >= 0 && !s.rusak.includes(h.pagar)) rusakkan(s, h.pagar); h.i = h.pagar = -1; }
function rusakkan(s, no) { const k = ruang(s).peta.lompatan[no]; s.rusak.push(no); kabari(s, 'hancur', { x: (k.x0 + k.x1) / 2, z: (k.z0 + k.z1) / 2, i: -1, pagar: no }); }

/** Seberapa jelas hantu melihat orang ini: 0 tidak terlihat, 1 langsung ketahuan. */
export function tampak(s, h, p, mengejar) {
  const H = ANGKA.hantu; if (!bebas(p) || p.lagi?.j === 'sembunyi') return 0; const d = jarak(h, p); let jauh = p.lari || (p.lagi && ['pompa', 'kentongan', 'obati', 'tolong'].includes(p.lagi.j)) || p.ngebut > 0 ? H.lihat : H.lihatPelan; if (cahayaDekat(s, p.x, p.z, 4)) jauh += 2; if (h.lega > 0) jauh *= p.no === h.hindar ? 0.4 : 0.55; if (mengejar) jauh = H.lihatKejar; if (d > jauh) return 0;
  if (!mengejar && d > H.dekat) { const c = ((p.x - h.x) * sin(h.hadap) + (p.z - h.z) * cos(h.hadap)) / (d || 1); if (c < H.sudut) return 0; } if (!terlihat(h, p, ruang(s).tinggi)) return 0; return d < H.dekat ? 1 : 0.25 + 0.75 * (1 - d / jauh);
}
function mulaiKejar(s, h, i, kaget = true) { const p = s.orang[i]; ganti(h, 'kejar'); h.sasaran = i; h.hindar = h.incar = -1; h.akhir = { x: p.x, z: p.z }; h.hilang = 0; h.lamaKejar = 0; h.curiga = 1; h.lega = 0; h.pindah = 0; h.periksa = []; if (h.jenis === 'kunti') h.cd = max(h.cd, 1.6); if (kaget) p.ngebut = max(p.ngebut, ANGKA.orang.kaget); s.catatan.dikejar++; p.jasa.dikejar++; p.sepi = 0; kabari(s, 'kepergok', { o: i, x: h.x, z: h.z }); }
export function kenai(s, h, p, cara = 'pukul') {
  const J = ATUR[h.jenis]; p.sepi = 0; s.catatan.kena++; if (p.lagi?.j === 'sembunyi') keluar(s, p); p.lagi = null; h.samar = -1; h.hindar = p.no; h.sasaran = p.no; ganti(h, 'puas', h.manusia ? ANGKA.manusia.puas : J.puas);
  if (p.luka) { if (p.gaib >= ANGKA.gaib.kesempatan) gugur(s, p, cara); else gondol(s, p, cara); return; }
  p.luka = true; p.ngebut = ANGKA.orang.ngebut; p.kebal = ANGKA.orang.kebal; kabari(s, 'kena', { o: p.no, x: p.x, z: p.z, cara });
}

/* Orang yang paling lama tenang paling mungkin didatangi. Semua dapat giliran dikejar, dan yang baru lepas diberi waktu.
   Orang sungguhan lebih sering didatangi daripada temannya yang digerakkan bot, supaya permainannya tidak sepi buat dia. */
function pilihOrang(s, h) {
  const batas = ANGKA.hantu.gelisah * irama(s) * (s.orang.length > 1 ? 1 : 2.6), hidup = s.orang.filter(bebas), calon = hidup.filter((q) => q.no !== h.hindar || hidup.length === 1).map((q) => [q, (max(0, q.sepi - batas) ** 1.3 / (1 + jarak(q, h) / 25)) * (q.bot ? 1 : ANGKA.hantu.pilihOrang)]).filter(([, w]) => w > 0); if (!calon.length) return null;
  const bosan = calon.find(([q]) => !q.bot && q.sepi > ANGKA.hantu.bosan); if (bosan) { h.incar = bosan[0].no; return bosan[0]; } // sudah terlalu lama tenang: dia didatangi, dan orang lain di jalan hampir tidak dihiraukan
  let n = undi(s) * calon.reduce((a, [, w]) => a + w, 0); for (const [q, w] of calon) if ((n -= w) <= 0) return q; return calon[0][0];
}
function pilihRonda(s, h) {
  const b = ruang(s), P = b.peta, jauhi = s.orang[h.hindar], sakit = s.orang.some((q) => bebas(q) && q.luka), q = h.lega <= 0 && undi(s) < 0.85 ? pilihOrang(s, h) : null;
  if (q) { const r = max(2.5, 12 - (q.sepi - ANGKA.hantu.gelisah) * 0.3), a = undi(s) * PI * 2, d = r * (0.3 + undi(s) * 0.7); return { x: jepit(q.x + sin(a) * d, -20, 20), z: jepit(q.z + cos(a) * d, -20, 20) }; } // firasat
  let calon = P.petromak.map((l, i) => ({ ...l, w: s.lampu[i].nyala ? 0.4 : 2 + s.lampu[i].p * 4 })).concat(P.sembunyi.map((o) => ({ x: o.x, z: o.z, w: 0.4 })), P.gapura.map((g) => ({ x: g.x, z: g.z - g.ke * 2, w: s.siap ? 5 : 0.4 })), [{ x: P.sumur.x, z: P.sumur.z + 1.6, w: sakit ? 2.5 : 0.5 }]).filter((c) => hypot(c.x - h.x, c.z - h.z) > 5);
  if (h.lega > 0 && jauhi) calon = calon.map((c) => ({ ...c, w: hypot(c.x - jauhi.x, c.z - jauhi.z) > 14 ? c.w : c.w * 0.05 })); let n = undi(s) * calon.reduce((a, c) => a + c.w, 0); for (const c of calon) if ((n -= c.w) <= 0) return { x: c.x + (undi(s) - 0.5) * 2, z: c.z + 1 + (undi(s) - 0.5) }; return { x: 0, z: 0 };
}

/* ---- Jurus kuntilanak. Terbang hanya dipakai kalau jalan kakinya jauh memutar, atau buruannya hampir lepas. */
function cobaTerbang(s, h, p, los) {
  const J = ATUR.kunti; if (h.cd > 0 || h.tinggi > 0) return false; const d = jarak(h, h.akhir); if (d < 3.4 || d > J.terbangJauh) return false;
  const c = los && ruang(s).hantu.lurus(h, p) ? d : ruang(s).hantu.cari(h, h.akhir)?.panjang ?? 99; if (c < d * 1.5 + 2 && d < 7.5) return false;
  const lampu = ruang(s).peta.petromak.some((l, i) => s.lampu[i].nyala && potong(h.x, h.z, h.akhir.x, h.akhir.z, { x: l.x, z: l.z, r: J.takutLampu })); if (lampu && undi(s) < J.hatiHati) { h.cd = 3; return false; }
  ganti(h, 'ancang', J.ancangTerbang); kabari(s, 'ancang', { x: h.x, z: h.z }); return true;
}
/* ---- Jurus pocong. Ada dua: pindah lewat kebun pisang ke kebun yang dekat buruannya, atau berdiri sebagai pohon pisang di dekat tempat yang bakal didatangi orang. */
function rencanaKebun(s, h) {
  if (h.cd > 0 || h.lega > 0 || h.panggilan) return false; const q = pilihOrang(s, h); if (!q) return false; const P = ruang(s).peta, K = P.kebun, kosong = (o) => !s.orang.some((c) => bebas(c) && jarak(c, o) < 4), urut = (o) => K.map((k, i) => [jarak(k, o), i]).sort((a, b) => a[0] - b[0]);
  if (q.lagi && SIBUK.has(q.lagi.j) && jarak(h, q) < 20) for (let n = 0; n < 12; n++) { // orangnya sedang sibuk: berdiri agak jauh dulu, lalu bergeser mendekat
    const a = undi(s) * PI * 2, d = 5 + undi(s) * 2.5, x = q.x + sin(a) * d, z = q.z + cos(a) * d; if (ruang(s).hantu.bebas(x, z) && kosong({ x, z })) { ganti(h, 'keKebun', 12); h.tuju = { x, z }; h.dari = h.kebun = -1; return true; }
  }
  if (jarak(h, q) < 17 || undi(s) < 0.35) { // menunggu di dekat petromak, sumur, atau kentongan yang paling mungkin didatangi orang itu
    const T = [...(q.luka ? [{ ...P.sumur, w: 9 }] : []), ...(s.siap ? P.kentongan.map((k) => ({ ...k, w: 5 })) : P.petromak.filter((l, i) => !s.lampu[i].nyala).map((l) => ({ ...l, w: 0 })))].filter((o) => kosong(o) && jarak(o, h) < 22).sort((a, b) => jarak(a, q) - a.w - jarak(b, q) + b.w)[0];
    if (T) for (let n = 0; n < 9; n++) { const a = undi(s) * PI * 2, d = 1.7 + undi(s) * 1.3, x = T.x + sin(a) * d, z = T.z + cos(a) * d; if (ruang(s).hantu.bebas(x, z) && terlihat({ x, z }, T, ruang(s).tinggi)) { ganti(h, 'keKebun', 12); h.tuju = { x, z }; h.dari = h.kebun = -1; return true; } }
  }
  const [jauhA, A] = urut(h)[0], tujuan = urut(q).find(([d, i]) => d > 2.6 && d < 14 && i !== A && kosong(K[i])); if (!tujuan || jauhA > 15) return false; ganti(h, 'keKebun', 9); h.tuju = { ...K[A] }; h.dari = A; h.kebun = tujuan[1]; return true;
}
/* ---- Jurus genderuwo. Dia hanya berganti rupa waktu tidak ada yang melihat. */
function rencanaSamar(s, h) {
  if (h.cd > 0 || h.lega > 0 || h.panggilan || s.orang.some((q) => bebas(q) && (jarak(q, h) < 6 || (jarak(q, h) < 15 && terlihat(q, h, ruang(s).tinggi))))) return false; const q = pilihOrang(s, h); if (!q) return false;
  const lain = s.orang.filter((o) => o !== q), jauh = lain.filter((o) => !bebas(o) || jarak(o, q) > 9), isi = jauh.length ? jauh : lain.length ? lain : [q]; ganti(h, 'salin', ATUR.wowo.salin); h.sasaran = q.no; h.akan = isi[floor(undi(s) * isi.length)].no; kabari(s, 'salin', { x: h.x, z: h.z }); return true;
}
function gerakSamar(s, h, p, dt, k) {
  const J = ATUR.wowo, b = ruang(s); if (!bebas(p)) { const q = s.orang.filter(bebas).sort((a, c) => jarak(a, h) - jarak(c, h))[0]; if (!q) { h.samar = -1; h.cd = J.cd; ganti(h, 'ronda'); return; } h.sasaran = q.no; p = q; }
  const d = jarak(h, p), tutup = p.lagi?.j === 'sembunyi'; if (h.tm <= 0 || (tutup && d < 2.2)) { h.samar = -1; h.cd = J.cd; h.akhir = { x: p.x, z: p.z }; kabari(s, 'lepasSamar', { x: h.x, z: h.z }); h.periksa = tutup ? [p.lagi.i] : []; h.pasti = false; ganti(h, 'cari', 4); return; }
  if (!tutup && d < J.buka && p.kebal <= 0 && jangkau(s, h, p)) { h.samar = -1; h.cd = J.cd; h.cdTerjang = 0; ganti(h, 'ngamuk', J.ngamuk); kabari(s, 'ngamuk', { o: p.no, x: h.x, z: h.z }); return; }
  const laju = hypot(p.vx, p.vz); h.akhir = { x: p.x, z: p.z }; melangkah(s, h, h.akhir, min(4.3, d > 8 ? 4.15 : max(2.3, laju * 1.06)) * (k > 1.15 ? 1.05 : 1), dt);
}
export function gerakTerjang(s, h, p, dt, k, arah = null) { // arah: ke mana orang yang menggerakkannya mendorong jempol
  const J = ATUR.wowo, b = ruang(s), v = J.terjang * min(1.12, k); if (arah !== null || bebas(p)) { let d = (((arah ?? atan2(p.x - h.x, p.z - h.z)) - h.hadap + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; h.hadap += jepit(d, -1, 1) * min(1, dt * 1.3); } const ux = sin(h.hadap), uz = cos(h.hadap); h.x += ux * v * dt; h.z += uz * v * dt; h.laju = v;
  for (const r of b.lompatan) if (hypot(h.x - jepit(h.x, r.x0, r.x1), h.z - jepit(h.z, r.z0, r.z1)) < J.r + 0.06) { if (r.rupa === 'rebah') { h.i = r.i; h.pagar = -1; hancurkan(s, h); } else rusakkan(s, r.no); }
  const mau = { x: h.x, z: h.z }; dorong(h, J.r, ruang(s).padat); const tahan = -((h.x - mau.x) * ux + (h.z - mau.z) * uz); const q = s.orang.find((o) => bebas(o) && o.kebal <= 0 && o.lagi?.j !== 'sembunyi' && jarak(h, o) < 1.1 && jangkau(s, h, o)); if (q) { kenai(s, h, q, 'terjang'); return; }
  if (tahan > v * dt * 0.7) { ganti(h, 'silau', J.tabrak); kabari(s, 'tabrak', { x: h.x, z: h.z }); return; } if (h.tm <= 0) { h.akhir = { x: p.x, z: p.z }; ganti(h, 'meleset', 0.8); }
}

export function gerakHantu(s, dt) {
  const h = s.hantu, b = ruang(s), J = ATUR[h.jenis], k = kali(s); h.tm -= dt; h.cd = max(0, h.cd - dt); h.cdTerjang = max(0, h.cdTerjang - dt); h.lega = max(0, h.lega - dt); h.laju = 0; let p = s.orang[h.sasaran]; if (h.lega <= 0 && !sedangMengejar(h) && h.mode !== 'puas') h.hindar = s.orang[h.hindar]?.sepi > 20 ? -1 : h.hindar;
  // Tanda: tawa kuntilanak dan geraman genderuwo, hanya waktu berkeliaran. Pocong tidak bersuara, yang terdengar lompatannya.
  if (h.jenis !== 'pocong' && !sedangMengejar(h) && !TERPAKU.has(h.mode) && (h.tawa -= dt) <= 0) { h.tawa = 6.5 + undi(s) * 4; kabari(s, h.jenis === 'kunti' ? 'tawa' : 'geram', { x: h.x, z: h.z }); }
  // Napas dari tempat sembunyi terdengar kalau tidak ditahan.
  s.orang.forEach((q, i) => { if (q.lagi?.j !== 'sembunyi') return; const d = jarak(h, q); if (d < 3.6 && h.tinggi < 0.3 && !q.tahan) q.bunyi += dt; else q.bunyi = max(0, q.bunyi - dt * 0.4); if (q.bunyi > 0.85 && d < 6 && ['ronda', 'selidik', 'cari'].includes(h.mode)) { h.sasaran = i; h.periksa = [q.lagi.i]; ganti(h, 'cari', 6); q.bunyi = 0.3; } });

  if (h.mode === 'tidur') { if (h.tm <= 0) { ganti(h, 'ronda'); h.lega = 3; kabari(s, 'bangun', { x: h.x, z: h.z }); } return; }
  if (['puas', 'meleset', 'silau', 'jatuh', 'mendarat', 'guling'].includes(h.mode)) {
    h.tinggi = max(0, h.tinggi - dt * (h.mode === 'jatuh' ? 3 : 2)); if (h.tm > 0) return; const dulu = h.mode;
    if (dulu === 'puas' || dulu === 'jatuh' || dulu === 'silau') h.cd = max(h.cd, 5); if (dulu === 'puas') { h.lega = lega(s); h.tuju = null; h.curiga = 0; ganti(h, 'ronda'); if (h.panggilan) datang(h); kabari(s, 'pergi'); return; } ganti(h, 'kejar'); // sesudah menyentuh orang dia menjauh dulu
    h.hilang = tampak(s, h, p, true) ? 0 : 1.2; h.akhir ||= { x: p.x, z: p.z }; return;
  }
  if (h.mode === 'hancurkan') { if (h.tm <= 0) { hancurkan(s, h); ganti(h, ...(h.dulu || ['cari', J.cariLama])); } return; }
  /* Kuntilanak */
  if (h.mode === 'ancang') {
    h.tinggi = min(1, h.tinggi + dt / J.ancangTerbang); putar(h, atan2(h.akhir.x - h.x, h.akhir.z - h.z), dt, 8); if (tampak(s, h, p, true)) h.akhir = { x: p.x + p.vx * 0.45, z: p.z + p.vz * 0.45 };
    if (h.tm <= 0) { const q = b.hantu.titik(b.hantu.terdekat(h.akhir.x, h.akhir.z)), d = max(0.1, hypot(q.x - h.x, q.z - h.z)); ganti(h, 'terbang', d / J.terbang); h.tuju = q; h.arah = { x: (q.x - h.x) / d, z: (q.z - h.z) / d }; kabari(s, 'terbang', { x: h.x, z: h.z }); } return;
  }
  if (h.mode === 'terbang') {
    h.x += h.arah.x * J.terbang * dt; h.z += h.arah.z * J.terbang * dt; h.laju = J.terbang; putar(h, atan2(h.arah.x, h.arah.z), dt, 12); h.cd = J.cdTerbang;
    if (cahayaDekat(s, h.x, h.z, J.takutLampu)) { turun(s, h); ganti(h, 'jatuh', J.jatuh); kabari(s, 'jatuh', { x: h.x, z: h.z }); return; }
    if (h.tm <= 0) { h.x = h.tuju.x; h.z = h.tuju.z; h.akhir = { x: p.x, z: p.z }; ganti(h, 'mendarat', J.mendarat); kabari(s, 'mendarat', { x: h.x, z: h.z }); } return;
  }
  /* Pocong */
  if (h.mode === 'masuk') { if (h.tm <= 0) { const q = b.peta.kebun[h.kebun]; h.x = q.x; h.z = q.z; ganti(h, 'pisang', J.tungguKebun + undi(s) * 2); kabari(s, 'pindah', { x: q.x, z: q.z, i: h.kebun }); } return; }
  if (h.mode === 'pisang') {
    const i = s.orang.findIndex((q) => bebas(q) && q.lagi?.j !== 'sembunyi' && q.kebal <= 0 && jarak(h, q) < J.sergap && jangkau(s, h, q)); if (i >= 0) { h.sasaran = i; h.cd = J.cd; h.akhir = { x: s.orang[i].x, z: s.orang[i].z }; ganti(h, 'muncul', J.muncul); kabari(s, 'muncul', { o: i, x: h.x, z: h.z }); return; }
    // Pohon pisangnya bergeser mendekati orang yang sedang sibuk.
    h.geser = (h.geser ?? 2) - dt; if (h.geser <= 0) { h.geser = J.geser; const q = s.orang.filter((o) => bebas(o) && o.lagi && SIBUK.has(o.lagi.j) && jarak(o, h) < 10).sort((a, c) => jarak(a, h) - jarak(c, h))[0], c = q && b.hantu.cari(h, q); if (c && c.panjang < 16) { let sisa = 1.5, x = h.x, z = h.z; for (const o of c.titik) { const d = hypot(o.x - x, o.z - z), l = min(d, sisa); if (d > 0.01) { x += ((o.x - x) / d) * l; z += ((o.z - z) / d) * l; } sisa -= l; if (sisa <= 0.01) break; } h.x = x; h.z = z; dorong(h, J.r, b.padat); h.tm = max(h.tm, J.geser + 0.6); kabari(s, 'geser', { x: h.x, z: h.z }); } }
    if (h.tm <= 0) { h.cd = J.cd; kabari(s, 'bangkit', { x: h.x, z: h.z }); if (h.panggilan) { datang(h); return; } const q = pilihOrang(s, h); ganti(h, q ? 'selidik' : 'ronda', 10); h.tuju = q ? { x: jepit(q.x + (undi(s) - 0.5) * 6, -20, 20), z: jepit(q.z + (undi(s) - 0.5) * 6, -20, 20) } : null; } return;
  }
  if (h.mode === 'jongkok' || h.mode === 'muncul') { if (bebas(p) && h.tm > J.kunci) putar(h, atan2(p.x + p.vx * 0.3 - h.x, p.z + p.vz * 0.3 - h.z), dt, 14); if (h.tm > 0) return; // arahnya terkunci sesaat sebelum melompat, supaya bisa dihindari ke samping
    const d = bebas(p) ? hypot(p.x + p.vx * 0.3 - h.x, p.z + p.vz * 0.3 - h.z) : 2; const l = min(J.jauhTerkam, d + 0.5); h.arah = { x: (sin(h.hadap) * l) / J.terkam, z: (cos(h.hadap) * l) / J.terkam }; ganti(h, 'terkam', J.terkam); kabari(s, 'terkam', { x: h.x, z: h.z }); return; }
  if (h.mode === 'terkam') { h.x += h.arah.x * dt; h.z += h.arah.z * dt; h.laju = 9; dorong(h, J.r, b.padat); const q = s.orang.find((o) => bebas(o) && o.kebal <= 0 && o.lagi?.j !== 'sembunyi' && jarak(h, o) < J.kena && jangkau(s, h, o)); if (q) { kenai(s, h, q, 'terkam'); return; } if (h.tm <= 0) { h.akhir = { x: p.x, z: p.z }; ganti(h, 'guling', J.guling); kabari(s, 'guling', { x: h.x, z: h.z }); } return; }
  /* Genderuwo */
  if (h.mode === 'salin') { if (h.tm <= 0) { h.samar = h.akan; ganti(h, 'samar', J.samar); } return; }
  if (h.mode === 'samar') { gerakSamar(s, h, p, dt, k); return; }
  if (h.mode === 'ngamuk') { putar(h, atan2(p.x - h.x, p.z - h.z), dt, 8); if (h.tm > 0) return; if (bebas(p) && p.kebal <= 0 && jarak(h, p) < J.kena + 0.2 && jangkau(s, h, p)) kenai(s, h, p, 'samar'); else mulaiKejar(s, h, h.sasaran); return; }
  if (h.mode === 'ancangTerjang') { if (bebas(p)) putar(h, atan2(p.x + p.vx * 0.35 - h.x, p.z + p.vz * 0.35 - h.z), dt, 9); if (h.tm <= 0) { ganti(h, 'terjang', J.lamaTerjang); h.cdTerjang = J.cdTerjang; kabari(s, 'terjang', { x: h.x, z: h.z }); } return; }
  if (h.mode === 'terjang') { gerakTerjang(s, h, p, dt, k); return; }
  if (h.mode === 'pukul') {
    const d = jarak(h, p); putar(h, atan2(p.x - h.x, p.z - h.z), dt, 10); if (d > 0.7) { h.x += sin(h.hadap) * J.kejar * k * 1.12 * dt; h.z += cos(h.hadap) * J.kejar * k * 1.12 * dt; dorong(h, J.r, b.padat); } if (h.tm > 0) return;
    if (bebas(p) && jarak(h, p) < J.kena && p.kebal <= 0 && p.lagi?.j !== 'sembunyi' && jangkau(s, h, p)) kenai(s, h, p); else { ganti(h, 'meleset', J.meleset); kabari(s, 'meleset', { x: h.x, z: h.z }); } return;
  }

  /* Dari sini hantunya bebas bergerak. Melihat dulu, baru memutuskan. */
  if (h.mode !== 'kejar') {
    let yang = -1, jelas = 0; if (h.incar >= 0 && !(s.orang[h.incar].sepi > ANGKA.hantu.bosan && bebas(s.orang[h.incar]))) h.incar = -1; s.orang.forEach((q, i) => { let j = tampak(s, h, q, false); if (h.incar >= 0 && i !== h.incar) j *= jarak(h, q) < 1.6 ? 1 : 0.15; if (j > jelas) { jelas = j; yang = i; } }); h.curiga = jepit(h.curiga + (jelas ? jelas * dt * 2.3 : -dt * 0.5), 0, 1);
    if (yang >= 0) { if (h.curiga > 0.3) putar(h, atan2(s.orang[yang].x - h.x, s.orang[yang].z - h.z), dt, 5); if (jelas >= 1 || (h.curiga >= 1 && h.mode !== 'keKebun')) { mulaiKejar(s, h, yang); return; } }
  }
  if (h.mode === 'kejar') {
    if (!bebas(p)) { h.periksa = []; h.tuju = null; ganti(h, 'cari', 2.5); return; } p.sepi = 0; h.lamaKejar += dt; s.catatan.lama += dt; p.jasa.lama += dt; const los = tampak(s, h, p, true); if (los) { h.hilang = 0; h.akhir = { x: p.x, z: p.z }; } else { h.hilang += dt; if (h.hilang < 0.5 && p.lagi?.j !== 'sembunyi') h.akhir = { x: p.x, z: p.z }; }
    if (p.lagi?.j === 'sembunyi') { // melihat orangnya masuk berarti tahu tempatnya
      if (h.hilang < 1.0) { h.periksa = [p.lagi.i]; h.pasti = true; ganti(h, 'cari', 8); return; } h.pasti = false; h.periksa = tempatDekat(s, h.akhir, 2); ganti(h, 'cari', J.cariLama); return;
    }
    if (h.hilang > J.lupa || (h.hilang > 0.9 && jarak(h, h.akhir) < 0.8)) { h.periksa = tempatDekat(s, h.akhir, 2); h.pasti = false; ganti(h, 'cari', J.cariLama); return; }
    const d = jarak(h, p); if (los && d < J.pukul && p.kebal <= 0 && jangkau(s, h, p)) { if (h.jenis === 'pocong') ganti(h, 'jongkok', J.jongkok); else ganti(h, 'pukul', J.ancangPukul); kabari(s, 'ancangPukul', { o: p.no, x: h.x, z: h.z }); return; }
    // Orang lain lewat jauh lebih dekat: buruannya berganti.
    const lain = s.orang.findIndex((q) => q !== p && bebas(q) && q.kebal <= 0 && jarak(h, q) < min(4, d * 0.5) && tampak(s, h, q, true) > 0); h.pindah = lain >= 0 ? (h.pindah || 0) + dt : 0; if (h.pindah > 0.45) { mulaiKejar(s, h, lain); return; }
    if (h.jenis === 'kunti' && cobaTerbang(s, h, p, los)) return; if (h.jenis === 'wowo' && los && h.cdTerjang <= 0 && d > 2.8 && d < 9) { ganti(h, 'ancangTerjang', J.ancangTerjang); kabari(s, 'ancangTerjang', { o: p.no, x: h.x, z: h.z }); return; } if (d < 0.75) { putar(h, atan2(p.x - h.x, p.z - h.z), dt, 9); return; }
    // Buruan di balik pagar: berputar, bukan menempel di pagarnya.
    melangkah(s, h, h.akhir, J.kejar * k * (1 + floor(h.lamaKejar / 9) * J.naikKejar), dt); return;
  }
  if (h.mode === 'periksa') {
    const q = b.peta.sembunyi[h.i], isi = s.orang.findIndex((o) => o.lagi?.j === 'sembunyi' && o.lagi.i === h.i); putar(h, atan2(q.x - h.x, q.z - h.z), dt, 7);
    if (isi >= 0) { const o = s.orang[isi]; if (h.pasti ? h.tm < J.periksa - 0.7 : h.tm < J.periksa - 0.55 && !o.tahan) { h.sasaran = isi; h.akhir = { x: o.x, z: o.z }; h.pasti = false; kabari(s, 'ketemu', { o: isi, x: q.x, z: q.z }); kenai(s, h, o, 'sembunyi'); return; } }
    if (h.tm <= 0) { h.pasti = false; if (isi >= 0) { kabari(s, 'selamat', { o: isi }); s.catatan.lolosKejar++; s.orang[isi].sepi = 0; h.periksa = []; h.hindar = isi; ganti(h, 'ronda'); h.lega = lega(s); h.tuju = null; } else ganti(h, 'cari', max(2.5, h.sisaCari)); } return;
  }
  if (h.mode === 'cari') {
    if (h.periksa.length) { const i = h.periksa[0], q = b.peta.sembunyi[i], d = { x: q.x + sin(q.hadap) * 1, z: q.z + cos(q.hadap) * 1 }; if (melangkah(s, h, d, h.pasti ? J.kejar * k : J.cari * k, dt) < 0.55 || jarak(h, q) < 1.15) { h.sisaCari = h.tm; h.periksa.shift(); h.i = i; ganti(h, 'periksa', J.periksa); kabari(s, 'periksa', { x: q.x, z: q.z }); } if (h.mode !== 'cari') return; if (h.tm < -6) h.periksa = []; return; }
    if (h.tm <= 0) { s.catatan.lolosKejar++; ganti(h, 'ronda'); h.hindar = h.sasaran; h.lega = lega(s) * 0.6; h.tuju = null; kabari(s, 'reda', { o: h.sasaran }); return; }
    if (!h.tuju || h.tj2 <= 0 || jarak(h, h.tuju) < 0.7) { const a = undi(s) * PI * 2, r = 2.5 + undi(s) * 5, o = h.akhir || h; h.tuju = b.sopan.titik(b.sopan.terdekat(jepit(o.x + sin(a) * r, -20, 20), jepit(o.z + cos(a) * r, -20, 20))); h.tj2 = 2.8; } h.tj2 -= dt; melangkah(s, h, h.tuju, J.cari * k, dt); return;
  }
  if (h.mode === 'keKebun') { if (melangkah(s, h, h.tuju, J.selidik * k, dt) < 0.7) { if (h.mode !== 'keKebun') return; if (h.dari === h.kebun) ganti(h, 'pisang', J.tunggu + undi(s) * 4); else { ganti(h, 'masuk', J.masuk); kabari(s, 'masuk', { x: h.x, z: h.z, i: h.dari }); } } else if (h.tm <= 0) { h.cd = 4; ganti(h, 'ronda'); h.tuju = null; } return; }
  if (h.mode === 'selidik') { if (melangkah(s, h, h.tuju, (h.buru ? J.kejar : J.selidik) * k, dt) < 0.9 || h.tm <= 0) { if (h.mode !== 'selidik') return; h.buru = false; h.akhir = { ...h.tuju }; h.periksa = undi(s) < 0.45 ? tempatDekat(s, h.tuju, 1) : []; h.pasti = false; h.tuju = null; ganti(h, 'cari', 4); } return; }
  if (h.mode === 'ronda') {
    if (h.panggilan) { datang(h); return; } h.rencana = (h.rencana || 0) - dt; if (h.rencana <= 0) { h.rencana = 1.1; if (h.jenis === 'pocong' ? rencanaKebun(s, h) : h.jenis === 'wowo' && rencanaSamar(s, h)) return; } if (h.diam > 0) { h.diam -= dt; h.hadap += sin(s.t * 1.7) * dt * 1.6; return; } if (!h.tuju) h.tuju = pilihRonda(s, h);
    if (melangkah(s, h, h.tuju, J.ronda * k, dt) < 1 || h.tm < -16) { if (h.mode !== 'ronda') return; h.tuju = null; h.diam = 0.4 + undi(s) * 0.8; h.tm = 0; }
  }
}
const tempatDekat = (s, q, n) => ruang(s).peta.sembunyi.map((o, i) => [i, jarak(o, q)]).filter(([, d]) => d < 6.5).sort((a, c) => a[1] - c[1]).slice(0, n).map(([i]) => i);
/* Tangannya tidak menembus dinding, pagar, atau jendela. */
export function jangkau(s, h, p) { return !ruang(s).padat.some((k) => k.rupa !== 'petromak' && k.r === undefined && potong(h.x, h.z, p.x, p.z, k)); }
