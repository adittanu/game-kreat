// Aturan main, terpisah dari tampilan. Keadaan (s) berupa objek biasa, dan maju() menjalankannya sebentar demi sebentar.
// Tampilan membaca s.kejadian setelah tiap maju() untuk bunyi dan animasi. Kejadian yang dilakukan orang membawa o, yaitu nomor orangnya. Hantunya digerakkan src/hantu.js.
import { LEBAR_GAPURA, TEPI, kotakRoboh, petaDari } from './peta.js'; import { Kisi, dorong, jarak, jepit, potong, terlihat } from './ruang.js'; import { ANGKA } from './angka.js'; import { ATUR, gerakHantu, dengar, kagetkan, menjauh, panggil, silaukan } from './hantu.js'; import { gerakManusia } from './kendali.js';
const { hypot, min, max, atan2, abs, PI, sin, cos } = Math;
export { ANGKA };
export const TOKOH = ['ferdi', 'yanti', 'rara', 'karso'], HANTU = ['kunti', 'pocong', 'wowo'];

/* Bahan yang bisa dihitung ulang dari benih, jadi tidak ikut disimpan di s. */
const bahan = new WeakMap();
export function ruang(s) {
  let b = bahan.get(s); const jenis = s.hantu?.jenis || 'kunti'; let tanda = s.rusak.length * 100; for (const v of s.tumpukan) tanda += v; // tiap perubahan menambah satu, jadi cukup dijumlahkan
  if (!b) { const p = petaDari(s.benih); b = { peta: p, tinggi: p.rintang.filter((k) => k.tinggi), tanda: null, banyakRusak: -1 }; bahan.set(s, b); }
  if (b.tanda !== tanda) {
    b.tanda = tanda;
    if (b.banyakRusak !== s.rusak.length) { // pagar dan jendela yang dihancurkan genderuwo tidak menghalangi siapa pun lagi
      b.banyakRusak = s.rusak.length; const rusak = new Set(s.rusak); b.utuh = b.peta.rintang.filter((k) => !(k.lompat && rusak.has(k.no))); b.lompatUtuh = b.utuh.filter((k) => k.lompat); b.dasar = new Kisi(0.32); b.dasarOrang = new Kisi(0.3); b.dasarBesar = new Kisi(0.32);
      for (const k of b.utuh) { b.dasar.tandai(k, -1); b.dasarOrang.tandai(k, k.lompat ? 1.6 : -1); b.dasarBesar.tandai(k, k.lompat ? ANGKA.jenis.wowo.hancurkan * ANGKA.jenis.wowo.kejar + 0.6 : -1); }
    }
    // Tumpukan bambu berubah: hantu boleh lewat setelah menghancurkannya, jadi hitungannya jalan memutar.
    b.rebah = b.peta.tumpukan.map((t, i) => (s.tumpukan[i] === 1 ? { ...kotakRoboh(t), rupa: 'rebah', i } : null)).filter(Boolean); b.sopan = b.dasar.salin(); b.hantu = jenis === 'wowo' ? b.dasarBesar.salin() : b.dasar.salin(); b.orang = b.dasarOrang.salin(); const J = ATUR[jenis];
    for (const k of b.rebah) { b.hantu.tandai(k, J.hancurkan * J.kejar); b.sopan.tandai(k, 14); b.orang.tandai(k, 1.6); }
    b.padat = [...b.utuh, ...b.rebah]; b.lompatan = [...b.lompatUtuh, ...b.rebah];
  }
  return b;
}
export const undi = (s) => { let t = (s.r = (s.r + 0x6d2b79f5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
export const kabari = (s, j, o = {}) => { s.kejadian.push({ j, ...o }); };
/* Keadaan orang. aktif: masih di dalam kampung dan masih bisa pulang. bebas: aktif dan tidak sedang disembunyikan. */
export const aktif = (p) => p.nasib === 'main', diGaib = (p) => p.lagi?.j === 'gaib', bebas = (p) => aktif(p) && !diGaib(p);

/** siapa: daftar tokoh, yang pertama digerakkan pemain. hantu: kunti, pocong, atau wowo. Kosong berarti diundi.
    pertama: permainan pertama orang ini, jadi hantunya baru bangun setelah satu petromak menyala.
    manusia: hantunya digerakkan orang, dan semua penumpangnya digerakkan bot. */
export function mulai(benih = 1, { pertama = false, siapa = TOKOH, hantu = null, manusia = false } = {}) {
  const p = petaDari(benih), s = { benih, r: (benih * 48271 + 11) >>> 0, t: 0, tahap: 'main', kokok: 0, kejadian: [], lampu: p.petromak.map(() => ({ p: 0, nyala: false })), gapura: p.gapura.map(() => ({ p: 0, sisa: 0, buka: false })), siap: false, pertama, sisa: 0, lalu: null, tumpukan: p.tumpukan.map(() => 0), rusak: [], sorot: 0, orang: [], hantu: null, catatan: { dikejar: 0, lama: 0, kena: 0, sembunyi: 0, lolosKejar: 0 } };
  // Berpencar di titik yang berbeda, dan hantunya di tempat yang paling jauh dari semuanya.
  const jenis = hantu || HANTU[Math.floor(undi(s) * HANTU.length)], titik = p.lahir.map(([x, z]) => ({ x, z })), mulaiDari = Math.floor(undi(s) * titik.length); siapa.forEach((nama, no) => {
    const q = titik[(mulaiDari + no) % titik.length], putar = Math.floor(no / titik.length) * 0.8;
    s.orang.push({ no, siapa: nama, bot: manusia || no > 0, nasib: 'main', x: q.x + putar, z: q.z, vx: 0, vz: 0, hadap: atan2(-q.x, -q.z), lari: false, luka: false, lagi: null, napas: 1, tahan: false, batuk: 0, capek: 0, ngebut: 0, kebal: 0, tunggu: 0, langkah: 0, keluar: 0, bunyi: 0, gaib: 0, tanda: 0, panci: 0, diobati: -9, sepi: 0, jurus: ANGKA.tokoh[nama]?.jepret || 0, mauTekan: false, mauJurus: false, niat: null, jasa: { pompa: 0, tolong: 0, obat: 0, dikejar: 0, lama: 0 } });
  });
  const jauh = (q) => min(...s.orang.map((o) => jarak(o, q))), awal = (siapa.length < titik.length ? titik.map((q) => ({ x: q.x * 0.9, z: q.z * 0.9 })) : [{ x: 0.4, z: -1 }, { x: -2, z: 4.4 }]).sort((a, b) => jauh(b) - jauh(a))[0];
  s.hantu = { jenis, x: awal.x, z: awal.z, hadap: 0, mode: 'tidur', tm: manusia ? ANGKA.manusia.tidur : pertama ? ANGKA.hantu.tidurPertama : ANGKA.hantu.tidur, tinggi: 0, curiga: 0, tuju: null, jalur: null, tj: 0, cd: 6, cdTerjang: 0, akhir: null, hilang: 0, lamaKejar: 0, lega: 0, tawa: 3, periksa: [], sasaran: 0, hindar: -1, incar: -1, laju: 0, hop: 0, arah: null, samar: -1, kebun: -1, manusia, vx: 0, vz: 0, tunda: 0, sunyi: 0, tekanan: 0, tahanArah: 0, akan: -1, gema: [], kaget: {}, diperiksa: {}, mauTekan: false, mauJurus: false, niat: null };
  return s;
}
export const sisaLampu = (s) => max(0, ANGKA.lampu - s.lampu.filter((l) => l.nyala).length);
export const cahayaDekat = (s, x, z, r) => ruang(s).peta.petromak.find((l, i) => s.lampu[i].nyala && hypot(l.x - x, l.z - z) < r);

/* Tujuan lompatan: titik di seberang rintangan rendah. null kalau seberangnya tertutup. */
export function seberang(s, p, k) {
  const datar = k.x1 - k.x0 > k.z1 - k.z0, tengah = datar ? (k.z0 + k.z1) / 2 : (k.x0 + k.x1) / 2, sisi = Math.sign((datar ? p.z : p.x) - tengah) || 1, tebal = (datar ? k.z1 - k.z0 : k.x1 - k.x0) / 2 + ANGKA.orang.r + 0.22, geser = ANGKA.orang.r + 0.05;
  const lurus = datar ? { x: jepit(p.x, k.x0 + geser, max(k.x0 + geser, k.x1 - geser)), z: tengah - sisi * tebal } : { x: tengah - sisi * tebal, z: jepit(p.z, k.z0 + geser, max(k.z0 + geser, k.z1 - geser)) };
  if (abs(lurus.x) > TEPI - 0.3 || abs(lurus.z) > TEPI - 0.3) return null; const b = ruang(s); if (b.padat.some((o) => o !== k && potong(lurus.x, lurus.z, lurus.x, lurus.z, o, ANGKA.orang.r - 0.06))) return null; return lurus;
}
const jarakKotak = (p, k) => hypot(p.x - jepit(p.x, k.x0, k.x1), p.z - jepit(p.z, k.z0, k.z1));
/** Apa yang terjadi kalau tombolnya ditekan sekarang. null kalau tidak ada apa-apa di dekat orang ini. */
export function tawaran(s, p) {
  if (p.nasib === 'arwah') return { j: 'isyarat', i: -1, q: null }; if (p.lagi || !aktif(p)) return null;
  const b = ruang(s), P = b.peta, J = ANGKA.jangkau, calon = [], arah = (q) => { const d = hypot(q.x - p.x, q.z - p.z) || 1; return ((q.x - p.x) * sin(p.hadap) + (q.z - p.z) * cos(p.hadap)) / d; }, tambah = (j, i, q, d, batas, bobot = 1) => { if (d < batas) calon.push({ j, i, n: (d / batas) * bobot - arah(q) * 0.35, q }); }; let ada = false;
  for (const q of s.orang) if (q !== p && aktif(q)) { if (diGaib(q)) { ada = true; tambah('tolong', q.no, q, jarak(p, q), J.tolong, 0.3); } else if (q.luka && !q.lagi) tambah('obati', q.no, q, jarak(p, q), J.obati, 0.85); }
  if (!s.siap) P.petromak.forEach((l, i) => { if (!s.lampu[i].nyala) tambah('pompa', i, l, jarak(p, l), J.pompa, 0.8); }); else P.kentongan.forEach((k, i) => { if (s.gapura[i].p < 1) tambah('kentongan', i, k, jarak(p, k), J.kentongan, 0.8); });
  if (p.luka) tambah('cuci', 0, P.sumur, jarak(p, P.sumur), J.sumur, 0.9); P.sembunyi.forEach((h, i) => { const d = jarak(p, h); if (d < J.sembunyi && !s.orang.some((q) => q !== p && q.lagi && ['masuk', 'sembunyi'].includes(q.lagi.j) && q.lagi.i === i)) tambah('masuk', i, h, d, J.sembunyi); });
  P.tumpukan.forEach((t, i) => { if (s.tumpukan[i] === 0) tambah('robohkan', i, t, jarak(p, t), J.robohkan, 0.7); });
  for (const k of b.lompatan) { const d = jarakKotak(p, k); if (d < J.lompat) { const ke = seberang(s, p, k); if (ke) tambah('lompat', k.i ?? -1, ke, d, J.lompat, 0.9); } }
  if (!calon.length) return ada ? { j: 'panci', i: -1, q: null } : null; calon.sort((a, c) => a.n - c.n); const { j, i, q } = calon[0]; return { j, i, q };
}

function selesaiLampu(s, i, p) {
  s.lampu[i].p = 1; s.lampu[i].nyala = true; p.lagi = null; const P = ruang(s).peta; kabari(s, 'nyala', { o: p.no, i, ...P.petromak[i], sisa: sisaLampu(s) }); dengar(s, P.petromak[i].x, P.petromak[i].z, ANGKA.dengar.nyala, 2.5);
  if (s.pertama && s.hantu.mode === 'tidur') s.hantu.tm = min(s.hantu.tm, 5); if (!s.siap && sisaLampu(s) === 0) { s.siap = true; kabari(s, 'siap'); menjauh(s); }
}
/* Cincin yang harus diketuk pada waktunya. Dipakai waktu memompa dan waktu melepaskan diri dari alam gaib. */
const cekBaru = (s) => ({ t: 0, zona: 0.42 + undi(s) * 0.36 }), jedaCek = (s, l) => (l.j === 'gaib' ? 1.1 + undi(s) * 0.8 : 2.8 + undi(s) * 2.4);
function hasilCek(s, p, l, pas) { // pas: 0 meleset, 1 masuk, 2 tepat sekali
  l.cek = null; l.tc = jedaCek(s, l); const C = ANGKA.cek;
  if (l.j === 'pompa') { if (!pas) letup(s, p, l); else { s.lampu[l.i].p += pas === 2 ? C.bonus : C.lumayan; kabari(s, pas === 2 ? 'pas' : 'lumayan', { o: p.no }); } return; }
  l.p = jepit(l.p + (pas ? (pas === 2 ? 1.35 : 1) : -0.6) / ANGKA.gaib.lepas, 0, 1); kabari(s, pas === 2 ? 'pas' : pas ? 'lumayan' : 'luput', { o: p.no }); if (!pas) dengar(s, p.x, p.z, ANGKA.dengar.ronta, 2); if (l.p >= 0.999) kembali(s, p, null);
}
function jalanCek(s, p, l, dt, boleh) { if (l.cek) { l.cek.t += dt; if (l.cek.t / ANGKA.cek.lama > l.cek.zona + ANGKA.cek.lebar + 0.05) hasilCek(s, p, l, 0); } else if ((l.tc -= dt) <= 0 && boleh) { l.cek = cekBaru(s); kabari(s, 'cek', { o: p.no }); } }

function tekan(s, p) {
  const A = ANGKA; if (p.nasib === 'arwah') { if (p.panci <= 0) isyarat(s, p); return; } if (p.lagi) {
    const l = p.lagi; if (l.cek) { const d = l.cek.t / A.cek.lama - l.cek.zona; hasilCek(s, p, l, d >= 0 && d <= A.cek.lebar ? (d <= A.cek.pas ? 2 : 1) : 0); }
    else if (l.j === 'kentongan' && l.sela <= 0) { l.sela = A.kentongan.sela; const g = s.gapura[l.i], k = ruang(s).peta.kentongan[l.i]; if (g.p >= 1) { p.lagi = null; return; } g.p = min(1, g.p + 1 / A.kentongan.pukulan); kabari(s, 'tok', { ...k, o: p.no, i: l.i, p: g.p }); dengar(s, k.x, k.z, A.dengar.kentongan, 1.5, true); if (g.p >= 0.999) { g.p = 1; g.sisa = A.kentongan.buka; p.lagi = null; kabari(s, 'retak', { ...k, o: p.no, i: l.i }); panggil(s, k.x, k.z); } }
    else if (l.j === 'lompat' || l.j === 'robohkan') p.tunggu = A.orang.tunggu;
    return;
  }
  const t = tawaran(s, p); if (!t) { p.tunggu = A.orang.tunggu; return; }
  if (t.j === 'panci') { p.tunggu = A.orang.tunggu; if (p.panci <= 0) panci(s, p); return; } p.tunggu = 0; p.vx = p.vz = 0; const o = p.no;
  if (t.j === 'pompa') p.lagi = { j: 'pompa', i: t.i, tc: 1.2 + undi(s), cek: null }; else if (t.j === 'kentongan') { p.lagi = { j: 'kentongan', i: t.i, sela: 0 }; tekan(s, p); } else if (t.j === 'cuci') { p.lagi = { j: 'cuci', t: 0 }; kabari(s, 'timba', { o, x: p.x, z: p.z }); }
  else if (t.j === 'obati') { p.lagi = { j: 'obati', o: t.i, t: 0 }; kabari(s, 'obati', { o, ke: t.i, x: p.x, z: p.z }); } else if (t.j === 'tolong') { p.lagi = { j: 'tolong', o: t.i, t: 0 }; kabari(s, 'tolong', { o, ke: t.i, x: p.x, z: p.z }); }
  else if (t.j === 'masuk') { p.lagi = { j: 'masuk', i: t.i, t: 0, x: p.x, z: p.z }; kabari(s, 'pintu', { o, x: p.x, z: p.z }); } else if (t.j === 'robohkan') { p.lagi = { j: 'robohkan', i: t.i, t: 0 }; } else if (t.j === 'lompat') { p.lagi = { j: 'lompat', t: 0, x: p.x, z: p.z, ke: t.q, lama: (p.lari || p.ngebut > 0 ? A.orang.lompatLari : A.orang.lompat) * (1 + max(0, p.capek - 1) * 0.45) }; p.capek += 1; kabari(s, 'lompat', { o, x: p.x, z: p.z }); }
  if (t.q) p.hadap = atan2(t.q.x - p.x, t.q.z - p.z);
}
/* Memukul panci memanggil teman yang disembunyikan. Yang cukup dekat menyahut, dan hantunya ikut mendengar. */
function panci(s, p) { p.panci = ANGKA.panci.sela; kabari(s, 'panci', { o: p.no, x: p.x, z: p.z }); dengar(s, p.x, p.z, ANGKA.dengar.panci, 2); for (const q of s.orang) if (aktif(q) && diGaib(q) && jarak(p, q) < ANGKA.panci.jauh) { q.tanda = ANGKA.panci.tanda; kabari(s, 'sahut', { o: q.no, untuk: p.no, x: q.x, z: q.z }); } }
/* Arwah memberi tanda: temannya jadi tahu letak hantu atau orang yang disembunyikan di dekat situ. */
function isyarat(s, p) { const A = ANGKA.arwah, h = s.hantu; p.panci = A.sela; const dapat = h.mode !== 'tidur' && jarak(h, p) < A.jauh; if (dapat) s.sorot = A.tanda; let teman = false; for (const q of s.orang) if (aktif(q) && diGaib(q) && jarak(p, q) < A.jauh) { q.tanda = A.tanda; teman = true; } kabari(s, 'isyarat', { o: p.no, x: p.x, z: p.z, hantu: dapat, teman }); }
/* Lampu kilat Rara. Hantu yang kena silau berhenti sebentar, dan penyamarannya terbongkar. */
function jepret(s, p) { const K = ANGKA.tokoh[p.siapa], h = s.hantu; p.jurus--; const kena = h.mode !== 'tidur' && jarak(p, h) < K.jauh && terlihat(p, h, ruang(s).tinggi); kabari(s, 'jepret', { o: p.no, x: p.x, z: p.z, kena }); dengar(s, p.x, p.z, ANGKA.dengar.jepret, 1); if (kena) silaukan(s, h, K.silau); }

/* Keluar dari alam gaib. penolong: orang yang mengeluarkannya, atau null kalau lepas sendiri. */
function kembali(s, p, penolong) {
  const l = p.lagi; p.lagi = null; p.tanda = 0; p.kebal = ANGKA.gaib.kebal; p.ngebut = ANGKA.orang.ngebut; p.sepi = 0; dorong(p, ANGKA.orang.r, ruang(s).padat); if (penolong) { penolong.lagi = null; penolong.jasa.tolong++; penolong.kebal = max(penolong.kebal, 1.5); } kabari(s, 'kembali', { o: p.no, oleh: penolong?.no ?? -1, x: p.x, z: p.z }); void l;
}
/** Orang yang kesambet lalu tersentuh lagi: disembunyikan di tempat acak yang jauh dari hantunya. */
export function gondol(s, p, cara) {
  const h = s.hantu, G = ruang(s).peta.gaib, kosong = G.map((q, i) => i).filter((i) => !s.orang.some((o) => o.lagi?.j === 'gaib' && o.lagi.i === i)), jauh = kosong.filter((i) => jarak(G[i], h) > ANGKA.gaib.jauh), isi = jauh.length ? jauh : kosong, i = isi[Math.floor(undi(s) * isi.length)], x = p.x, z = p.z;
  p.gaib++; p.vx = p.vz = 0; p.x = G[i].x; p.z = G[i].z; p.lagi = { j: 'gaib', i, p: 0, t: 0, sisa: ANGKA.gaib.lama, tc: 2.4, cek: null, dibantu: -9 }; kabari(s, 'digondol', { o: p.no, cara, x, z });
}
export function gugur(s, p, cara) { p.nasib = 'arwah'; p.lagi = null; p.luka = false; p.vx = p.vz = 0; p.lari = false; p.panci = 2; p.akhir = s.t; kabari(s, 'gugur', { o: p.no, cara, x: p.x, z: p.z }); }
function letup(s, p, l) { const k = ruang(s).peta.petromak[l.i]; s.lampu[l.i].p = max(0, s.lampu[l.i].p - ANGKA.cek.rugi); l.diam = 0.7; kabari(s, 'letup', { ...k, o: p.no }); dengar(s, k.x, k.z, ANGKA.dengar.letup, 1); }
/** Berapa kali kecepatan biasa orang ini mengisi petromaknya sekarang. */
const lajuPompa = (s, p, l) => (ANGKA.tokoh[p.siapa]?.pompa || 1) * (s.orang.some((q) => q.no < p.no && q.lagi?.j === 'pompa' && q.lagi.i === l.i) ? ANGKA.bantu : 1) * (s.orang.some((q) => q.nasib === 'arwah' && !q.bot && jarak(p, q) < 2.6) ? 1.2 : 1);
const obat = (p) => ANGKA.tokoh[p.siapa]?.obat || 1;

function gerakOrang(s, p, m, dt) {
  const A = ANGKA.orang, b = ruang(s), o = p.no; if (p.panci > 0) p.panci -= dt; if (p.nasib !== 'main') { if (p.nasib === 'arwah') gerakArwah(s, p, m, dt); return; }
  p.kebal = max(0, p.kebal - dt); p.ngebut = max(0, p.ngebut - dt); p.batuk = max(0, p.batuk - dt); p.capek = max(0, p.capek - dt / 6); p.tanda = max(0, p.tanda - dt); p.sepi += dt; let kuat = min(1, hypot(m.x || 0, m.z || 0)); const l = p.lagi;
  if (m.jurus && p.jurus > 0 && !(l && ['gaib', 'sembunyi', 'masuk'].includes(l.j))) jepret(s, p);
  if (m.tekan) tekan(s, p); else if (p.tunggu > 0) { p.tunggu -= dt; if (!p.lagi && ['lompat', 'robohkan', 'masuk'].includes(tawaran(s, p)?.j)) tekan(s, p); }
  p.tahan = !!m.tahan && l?.j === 'sembunyi' && p.batuk <= 0;
  if (p.tahan) { p.napas -= dt / (p.luka ? A.napasLuka : A.napas); if (p.napas <= 0) { p.napas = 0; p.batuk = 1.6; kabari(s, 'batuk', { o, x: p.x, z: p.z }); p.bunyi = 9; } } else p.napas = min(1, p.napas + dt / A.napasPulih);
  if (p.lagi) {
    const l = p.lagi; l.t = (l.t || 0) + dt; const batal = kuat > 0.45;
    if (l.j === 'pompa') {
      const q = s.lampu[l.i]; if (batal || q.nyala || s.siap) p.lagi = null; else {
        if (l.diam > 0) l.diam -= dt; else { const n = (dt / ANGKA.pompa) * lajuPompa(s, p, l); q.p += n; p.jasa.pompa += n; } dengar(s, p.x, p.z, ANGKA.dengar.pompa, 2); jalanCek(s, p, l, dt, q.p < 0.96); if (q.p >= 1) selesaiLampu(s, l.i, p); }
    } else if (l.j === 'kentongan') { l.sela -= dt; if (batal || s.gapura[l.i].p >= 1) p.lagi = null; }
    else if (l.j === 'gaib') { if (s.t - l.dibantu > 0.1) l.sisa -= dt; jalanCek(s, p, l, dt, true); if (p.lagi && l.sisa <= 0) gugur(s, p, 'waktu'); }
    else if (l.j === 'cuci') { if (batal) p.lagi = null; else { dengar(s, p.x, p.z, ANGKA.dengar.cuci, 2); if (l.t * obat(p) >= ANGKA.cuci) { p.luka = false; p.lagi = null; kabari(s, 'segar', { o, x: p.x, z: p.z }); } } }
    else if (l.j === 'obati') { const q = s.orang[l.o]; if (batal || !bebas(q) || !q.luka || jarak(p, q) > 2) p.lagi = null; else { q.diobati = s.t; p.hadap = atan2(q.x - p.x, q.z - p.z); if (l.t * obat(p) >= ANGKA.obati) { q.luka = false; p.lagi = null; p.jasa.obat++; kabari(s, 'segar', { o: q.no, oleh: o, x: q.x, z: q.z }); } } }
    else if (l.j === 'tolong') { const q = s.orang[l.o]; if (batal || !aktif(q) || !diGaib(q)) p.lagi = null; else { q.lagi.dibantu = s.t; q.tanda = max(q.tanda, 0.5); if (l.t * (1 + (obat(p) - 1) * 0.5) >= ANGKA.tolong) kembali(s, q, p); } }
    else if (l.j === 'lompat') { const k = min(1, l.t / l.lama); p.x = l.x + (l.ke.x - l.x) * k; p.z = l.z + (l.ke.z - l.z) * k; if (k === 1) { p.lagi = null; kabari(s, 'tapak', { o, x: p.x, z: p.z }); dengar(s, p.x, p.z, ANGKA.dengar.lompat, 1); if (kuat > 0.55) { p.vx = sin(p.hadap) * A.lari; p.vz = cos(p.hadap) * A.lari; } } }
    else if (l.j === 'robohkan') { if (s.tumpukan[l.i] !== 0) p.lagi = null; else if (l.t >= A.robohkan) { s.tumpukan[l.i] = 1; p.lagi = null; const t = b.peta.tumpukan[l.i]; kabari(s, 'roboh', { ...t, i: l.i, o }); dengar(s, t.x, t.z, ANGKA.dengar.roboh, 1); kagetkan(s, kotakRoboh(t), t, p); for (const q of s.orang) if (bebas(q)) dorong(q, A.r, ruang(s).padat); } }
    else if (l.j === 'masuk') { const h = b.peta.sembunyi[l.i], k = min(1, l.t / A.masuk); p.x = l.x + (h.x - l.x) * k; p.z = l.z + (h.z - l.z) * k; if (k === 1) { p.lagi = { j: 'sembunyi', i: l.i, dari: { x: l.x, z: l.z }, t: 0 }; p.bunyi = 0; p.keluar = 0; s.catatan.sembunyi++; kabari(s, 'sembunyi', { o }); } }
    else if (l.j === 'sembunyi') { if (kuat > 0.5) { p.keluar += dt; if (p.keluar > 0.22) keluar(s, p, m); } else p.keluar = 0; }
    if (p.lagi || p.nasib !== 'main') { p.lari = false; return; } kuat = min(1, hypot(m.x || 0, m.z || 0));
  }
  // Dorongan pelan berarti berjalan tanpa suara, dorongan penuh berarti lari.
  const lari = kuat > 0.62 || (kuat > 0.1 && p.ngebut > 0), v = kuat < 0.12 ? 0 : (lari ? A.lari : A.jalan) * (p.ngebut > 0 ? A.kaliNgebut : 1), n = 1 - Math.exp(-dt * 13), k = kuat || 1;
  p.vx += (((m.x || 0) / k) * v - p.vx) * n; p.vz += (((m.z || 0) / k) * v - p.vz) * n; p.lari = lari && v > 0; const laju = hypot(p.vx, p.vz); if (v) { let d = atan2(m.x, m.z) - p.hadap; d = ((d + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; p.hadap += d * (1 - Math.exp(-dt * 11)); }
  p.x += p.vx * dt; p.z += p.vz * dt; const mau = { x: p.x, z: p.z }; dorong(p, A.r, b.padat); batas(s, p); /* Menyusur dinding: hanya gerak yang menabrak yang hilang, sisanya tetap. */ const nx = p.x - mau.x, nz = p.z - mau.z, nd = hypot(nx, nz); if (nd > 1e-4) { const kena = (p.vx * nx + p.vz * nz) / nd; if (kena < 0) { p.vx -= (kena * nx) / nd; p.vz -= (kena * nz) / nd; } }
  p.langkah += laju * dt; const panjang = p.lari ? 1.25 : 0.85; if (p.langkah > panjang) { p.langkah = 0; kabari(s, 'langkah', { o, x: p.x, z: p.z, lari: p.lari }); dengar(s, p.x, p.z, p.lari ? ANGKA.dengar.lari : p.luka ? ANGKA.dengar.luka : 0, 1.5); }
  b.peta.gapura.forEach((g, i) => { if (p.nasib === 'main' && s.gapura[i].buka && abs(p.x - g.x) < LEBAR_GAPURA && (p.z - g.z) * g.ke > -0.25) { p.nasib = 'lolos'; p.akhir = s.t; p.lagi = null; p.vx = p.vz = 0; kabari(s, 'lolos', { o, i, x: p.x, z: p.z }); } });
}
/* Arwah melayang bebas menembus dinding. */
function gerakArwah(s, p, m, dt) { const A = ANGKA.arwah, n = 1 - Math.exp(-dt * 6), v = A.laju; p.vx += ((m.x || 0) * v - p.vx) * n; p.vz += ((m.z || 0) * v - p.vz) * n; p.x = jepit(p.x + p.vx * dt, -TEPI + 0.5, TEPI - 0.5); p.z = jepit(p.z + p.vz * dt, -TEPI + 0.5, TEPI - 0.5); if (hypot(p.vx, p.vz) > 0.3) p.hadap = atan2(p.vx, p.vz); if (m.tekan) tekan(s, p); }
function batas(s, p) { const b = ruang(s).peta; p.x = jepit(p.x, -TEPI + 0.35, TEPI - 0.35); let bawah = -TEPI + 0.35, atas = TEPI - 0.35; b.gapura.forEach((g, i) => { if (s.gapura[i].buka && abs(p.x - g.x) < LEBAR_GAPURA) { if (g.ke < 0) bawah = -TEPI - 1; else atas = TEPI + 1; } }); p.z = jepit(p.z, bawah, atas); }
export function keluar(s, p, m) { const l = p.lagi, h = ruang(s).peta.sembunyi[l.i], d = l.dari; p.x = d.x; p.z = d.z; if (hypot(d.x - h.x, d.z - h.z) < 0.5) { p.x = h.x + sin(h.hadap); p.z = h.z + cos(h.hadap); } dorong(p, ANGKA.orang.r, ruang(s).padat); p.lagi = null; p.keluar = 0; if (m && (m.x || m.z)) p.hadap = atan2(m.x, m.z); kabari(s, 'pintu', { o: p.no, x: p.x, z: p.z }); dengar(s, p.x, p.z, 4, 1); }

/** Memajukan permainan sebanyak dt detik. masukan: { x, z, tekan, tahan, jurus } untuk orang pertama, atau untuk hantunya kalau hantunya digerakkan orang. tekan dan jurus hanya dihitung sekali.
    Orang lain membaca niatnya sendiri di p.niat, bentuknya sama. Langkahnya selalu 1/60 detik, jadi hasilnya sama di layar 60, 90, atau 144 Hz.
    Sisanya disimpan di s.sisa, dan s.lalu dipakai tampilan untuk menghaluskan gerak. */
export const LANGKAH = 1 / 60; const DIAM = {};
const niatnya = (p, luar) => { const asal = luar || p.niat || DIAM, m = { x: asal.x || 0, z: asal.z || 0, tahan: asal.tahan, tekan: p.mauTekan || (!luar && asal.tekan), jurus: p.mauJurus || (!luar && asal.jurus) }; p.mauTekan = p.mauJurus = false; if (p.niat) p.niat.tekan = p.niat.jurus = false; return m; };
export function maju(s, masukan, dt) {
  s.kejadian = []; const satu = s.hantu.manusia ? s.hantu : s.orang[0]; if (masukan?.tekan) satu.mauTekan = true; if (masukan?.jurus) satu.mauJurus = true; const kini = []; s.sisa += dt;
  while (s.sisa > LANGKAH - 1e-6 && s.tahap === 'main') {
    const d = LANGKAH, h = s.hantu; s.sisa = max(0, s.sisa - d); s.t += d; s.sorot = max(0, s.sorot - d); if (s.sisa <= LANGKAH - 1e-6) s.lalu = { o: s.orang.map((o) => [o.x, o.z, o.hadap]), h: [h.x, h.z, h.hadap] };
    for (const p of s.orang) gerakOrang(s, p, niatnya(p, p === satu && masukan), d); if (h.manusia) gerakManusia(s, niatnya(h, h === satu && masukan), d); else gerakHantu(s, d); h.x = jepit(h.x, -TEPI + 0.35, TEPI - 0.35); h.z = jepit(h.z, -TEPI + 0.35, TEPI - 0.35);
    s.gapura.forEach((g, i) => { if (g.sisa > 0 && (g.sisa -= d) <= 0) { g.sisa = 0; g.buka = true; kabari(s, 'buka', { i, ...ruang(s).peta.gapura[i] }); } });
    const n = ANGKA.kokok.filter((t) => s.t >= t).length; if (n > s.kokok) { s.kokok = n; kabari(s, 'kokok', { n }); if (n === ANGKA.kokok.length) { for (const p of s.orang) if (aktif(p)) { p.nasib = 'lenyap'; p.akhir = s.t; p.lagi = null; } s.tahap = 'lenyap'; } }
    if (s.tahap === 'main' && !s.orang.some(aktif)) s.tahap = 'usai';
    kini.push(...s.kejadian); s.kejadian = [];
  }
  s.kejadian = kini; return kini;
}
export const banyakLolos = (s) => s.orang.filter((p) => p.nasib === 'lolos').length;
export { terlihat, jarak };
