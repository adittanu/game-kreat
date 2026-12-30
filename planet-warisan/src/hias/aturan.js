// Aturan menghias planet, terpisah dari tampilan: letak yang boleh dipakai, membeli, memindahkan, dan menyimpan barang, serta tanaman yang tumbuh tiap pagi.
// s.hias = { taruh: [{ j: jenis, n: letak, a: putaran, hari: hari dipasang atau terakhir ditebang, tebang: pernah ditebang, bangun dan telur: hanya untuk kandang, lihat ternak/kandang.js }], gudang: { jenis: banyaknya yang ada di tas }, puji: jenis yang sudah dipuji tiap tetangga, hariPuji }.
import * as U from '../ruang.js'; import { ALAM, BARANG, HIAS, JALAN, TERNAK } from '../angka.js'; import { AIR, BAJAJ, BAKARAN, BASAH, BENDA, CERMIN, DAPUR, DERMAGA, HALAMAN, JAGA, JEMBATAN, JEMURAN3, KANDANG_KAKEK, KERBAU, LADANG, LIAR, LINGKAR, OYEN, PETI, PINTU, RAK, TETANGGA, TITIK } from '../peta.js'; import { kena as kenaPetak } from '../petak.js'; import * as Alam from '../alam/aturan.js'; import * as Denah from '../ternak/kandang.js'; import { di as letakWarga } from '../tetangga/letak.js';
const { jarak, letak, menuju, geser, rangka, sudut, satukan, panjang } = U, { min, max, sin, cos, PI, round } = Math;
export const JENIS = Object.keys(BARANG), KELOMPOK = ['kandang', 'tanaman', 'hiasan', 'jalan'], isiKelompok = (kel) => JENIS.filter((j) => BARANG[j].kel === kel);
const rapi = (n) => satukan(n).map((x) => round(x * 1e5) / 1e5);
/** Isi awalnya: kandang ayam Kakek yang bahannya sudah siap tapi belum didirikan, dan beberapa barang di gudang, supaya bisa langsung dicoba tanpa uang. */
export const awal = () => ({ taruh: [{ j: 'kandangAyam', n: rapi(KANDANG_KAKEK.n), a: KANDANG_KAKEK.a, hari: 1, bangun: 0 }], gudang: { ...HIAS.gudang }, puji: TETANGGA.map(() => []), hariPuji: TETANGGA.map(() => 0) });
/** Simpanan yang dibaca dari HP dibersihkan: jenis yang tidak dikenal dan letak yang rusak dibuang. */
export function rapikan(h) {
  const angka = Number.isFinite, dasar = awal(); h.taruh = h.taruh.filter((t) => t && BARANG[t.j] && Array.isArray(t.n) && t.n.length === 3 && t.n.every(angka) && panjang(t.n) > 0.5).slice(0, HIAS.batas + 8).map((t) => ({ j: t.j, n: Math.abs(panjang(t.n) - 1) < 1e-3 ? t.n : satukan(t.n), a: angka(t.a) ? t.a : 0, hari: angka(t.hari) ? t.hari : 1, ...(t.tebang ? { tebang: true } : {}), ...(BARANG[t.j].ternak ? { ...(angka(t.bangun) ? { bangun: max(0, min(BARANG[t.j].pukul - 1, Math.floor(t.bangun))) } : {}), ...(t.telur > 0 ? { telur: min(TERNAK.sarang, Math.floor(t.telur)) } : {}) } : {}) }));
  h.gudang = Object.fromEntries(Object.entries(h.gudang).filter(([j, n]) => BARANG[j] && angka(n) && n >= 0).map(([j, n]) => [j, Math.floor(n)]));
  // Lemari Kakek, rak bibit, dan peti kiriman baru ada sejak 28 Desember 2026. Barang yang terlanjur dipasang di tempatnya dipindah ke gudang, bukan dihapus.
  for (const t of h.taruh.filter(tergusur)) masukGudang({ hias: h }, t); h.puji = dasar.puji.map((_, i) => (Array.isArray(h.puji[i]) ? [...new Set(h.puji[i].filter((j) => BARANG[j]))] : [])); return h;
}

/* Letak. Tiap barang memakai satu atau beberapa lingkaran, dan lingkarannya ikut berputar. */
const bulat = (j, apa) => BARANG[j][apa] || (apa === 'jejak' ? [[0, 0, BARANG[j].luas]] : BARANG[j].r ? [[0, 0, BARANG[j].r]] : []);
export const lingkaran = (j, n, a, apa = 'jejak') => bulat(j, apa).map(([x, z, r]) => ({ n: x || z ? letak(n, x * cos(a) + z * sin(a), z * cos(a) - x * sin(a)) : n, r }));
/** Jari-jari yang menutupi seluruh barangnya, untuk lingkaran di tanah. */
const LEBAR = {}; export const lebar = (j) => (LEBAR[j] ??= max(...bulat(j, 'jejak').map(([x, z, r]) => Math.hypot(x, z) + r)));
const di = (h, x, z) => letak(HALAMAN[h], x, z), longgar = (r) => (r > 0.5 ? 0.2 : 0.06);
// Benda yang tidak pernah berubah, termasuk yang hanya gambar: semak, hewan, dan tamu yang menunggu di samping warung. Pohon dan batunya ditanyakan ke alam/aturan.js.
export const TERPAKAI = [...BENDA.flatMap(([, h, x, z, o]) => (o.lingkar || o.tutup || [[0, 0, max(o.r ?? 0.16, 0.12)]]).map(([a, b, r]) => ({ n: di(h, x + a, z + b), r, longgar: longgar(r) }))), ...TITIK.map((q) => ({ n: q.n, r: max(q.r, 0.24), longgar: 0.08 })), ...JEMURAN3.flatMap((j) => [-0.9, -0.45, 0, 0.45, 0.9].map((s) => ({ n: di(j.h, j.x + s * cos(j.putar), j.z - s * sin(j.putar)), r: 0.18 }))), { n: di('sawah', ...KERBAU), r: 0.62 }, { n: di('warung', -2.15, 0.1), r: 0.72 }, { n: di('warung', -1.42, 0.86), r: 0.42 }];
// Tempat berdiri yang tidak boleh tertutup, supaya semua kegiatan tetap bisa didatangi. Di depan lemari, garis pandang kameranya juga dikosongkan.
const PANDANG = [0.95, 1.6, 2.25].map((d) => ({ n: letak(CERMIN.n, sin(CERMIN.putar) * d, cos(CERMIN.putar) * d), r: 0.4 }));
export const LEWAT = [[PINTU, 0.7], [DAPUR, 0.55], [BAKARAN, 0.55], [JAGA, 0.75], [BAJAJ.raih, 0.5], [CERMIN.n, 0.7], [LADANG, 0.55], [OYEN.n, 0.2], ...TETANGGA.slice(0, 3).map((n) => [n, 0.75]), [di('ronda', 0, 1.35), 0.6], [di('danau', DERMAGA.x, 3.05), 0.55], [di('danau', DERMAGA.x, 2.6), 0.5], ...JEMBATAN.flatMap((j) => j.ujung.map((n) => [n, 0.55]))].map(([n, r]) => ({ n, r })).concat(PANDANG);
const kena = (daftar, n, r, rapat) => daftar.some((h) => jarak(h.n, n) < h.r + r + (rapat ? 0 : h.longgar || 0));
/** Tempat itu dipakai air, bangunan, atau hasil alam yang datang belakangan. Dipakai sekali, waktu simpanan lama dinaikkan. */
const BELAKANGAN = [...BASAH.filter((b) => b.n !== AIR.kolam.n && b.n !== AIR.danau.n), ...LINGKAR.filter((q) => LIAR.includes(q.h)), ...BAJAJ.lingkar, ...TITIK.map((q) => ({ n: q.n, r: max(q.r, 0.24) })), ...JEMBATAN.flatMap((j) => j.ujung.map((n) => ({ n, r: 0.5 })))];
export const kenaLiar = (n, r) => kena(BELAKANGAN, n, r, true), deret = (j) => !!BARANG[j].jeda;
const tergusur = (t) => lingkaran(t.j, t.n, t.a).some((c) => jarak(c.n, CERMIN.lemari) < c.r + 0.38 || jarak(c.n, RAK) < c.r + 0.2 || jarak(c.n, PETI) < c.r + 0.22 || (!BARANG[t.j].datar && jarak(c.n, LADANG) < c.r + 0.51) || (!BARANG[t.j].datar && (jarak(c.n, CERMIN.n) < c.r + 0.66 || kena(PANDANG, c.n, c.r - 0.04))));
/** Alasan sebuah barang tidak bisa ditaruh di situ, atau null kalau bisa. kecuali: barang yang sedang dipindahkan. */
export function halangan(s, j, n, a = 0, kecuali = null) {
  const B = BARANG[j]; for (const c of lingkaran(j, n, a)) { if (kena(BASAH, c.n, c.r + 0.1)) return 'air'; if (s.petak.some((p) => kenaPetak(p, c.n, c.r))) return 'sawah'; if (kena(TERPAKAI, c.n, c.r, B.datar) || kena(Alam.tempati(s), c.n, c.r, B.datar)) return 'benda'; if (!B.datar && kena(LEWAT, c.n, c.r)) return 'lewat'; }
  if (B.r || B.halang) for (const c of lingkaran(j, n, a, 'halang')) if (jarak(c.n, s.orang.n) < c.r + JALAN.badan) return 'orang';
  for (const c of lingkaran(j, n, a)) if (kena(s.musim.boneka, c.n, c.r)) return 'rapat'; const jauh = lebar(j); for (const t of s.hias.taruh) { if (t === kecuali || jarak(t.n, n) > jauh + lebar(t.j)) continue; if (t.j === j && B.jeda) { if (jarak(t.n, n) < B.jeda * 0.6) return 'rapat'; continue; } const L = lingkaran(t.j, t.n, t.a); for (const c of lingkaran(j, n, a)) if (kena(L, c.n, c.r * 0.94)) return 'rapat'; } return null;
}
/** Letak terdekat dari n yang boleh dipakai. Dicari melingkar, makin lama makin jauh. */
export function cariTempat(s, j, n, a = 0) { if (!halangan(s, j, n, a)) return n; const { kanan, bawah } = rangka(n); for (let d = 0.35; d < (BARANG[j].ternak ? 16 : 7); d += 0.35) { const banyak = max(8, round(d * 7)); for (let i = 0; i < banyak; i++) { const t = (i / banyak) * 2 * PI, q = geser(n, U.tambah(U.kali(kanan, cos(t)), bawah, sin(t)), d); if (!halangan(s, j, q, a)) return q; } } return n; }
/** Putaran supaya bagian depannya menghadap ke arah v. */
export const hadapkan = (n, v) => sudut(rangka(n).bawah, U.rebahkan(v, n), n);

/* Memasang dan menyimpan. Yang ada di tas dipakai dulu, lalu dibuat dari kayu dan batu, baru membeli. */
/** Muncul di laci walau belum dipunyai. Kenang-kenangan tetangga tidak, dan yang hanya dari bijih baru muncul sesudah pemainnya pernah ke bulan. */
export const dijual = (s, j) => !BARANG[j].hadiah && (!!BARANG[j].harga || s.bulan.kali > 0);
export const punya = (s, j) => s.hias.gudang[j] || 0, cukupBahan = (s, j) => !!BARANG[j].bahan && Object.entries(BARANG[j].bahan).every(([k, n]) => (s.tas[k] || 0) >= n), pakai = (s, j) => (punya(s, j) > 0 ? 'tas' : cukupBahan(s, j) ? 'bahan' : s.uang >= BARANG[j].harga ? 'uang' : ''), bisaBayar = (s, j) => !!pakai(s, j), penuh = (s) => s.hias.taruh.length >= HIAS.batas;
/** Memasang satu barang. Mengembalikan { t, bayar, bahan }, atau null kalau letaknya tidak boleh, uangnya kurang, atau planetnya penuh. */
export function pasang(s, j, n, a = 0) {
  if (penuh(s) || !bisaBayar(s, j) || halangan(s, j, n, a)) return null; const cara = pakai(s, j), bayar = cara === 'uang' ? BARANG[j].harga : 0, bahan = cara === 'bahan' ? BARANG[j].bahan : null; if (cara === 'tas') s.hias.gudang[j]--; for (const k in bahan) s.tas[k] -= bahan[k]; s.uang -= bayar;
  const t = { j, n: rapi(n), a: round(a * 1000) / 1000, hari: s.hari, ...(BARANG[j].ternak ? { bangun: 0 } : {}) }; s.hias.taruh.push(t); s.catatan.hias++; return { t, bayar, bahan };
}
export function pindah(s, t, n, a) { if (!s.hias.taruh.includes(t) || halangan(s, t.j, n, a, t)) return false; const dulu = { ...t }; t.n = rapi(n); t.a = round(a * 1000) / 1000; if (BARANG[t.j].ternak) boyong(s, dulu, t); return true; }
/** Kandang yang dipindah membawa isinya, termasuk telur yang sedang dierami. */
const seisi = (s, t) => [...s.ternak.hewan, ...s.ternak.eram, ...(s.kurir.antar ? [s.kurir.antar] : [])].filter((h) => Denah.sama(h.r, t.n));
function boyong(s, dulu, t) { for (const h of seisi(s, dulu)) { h.r = t.n; if (!h.n) continue; h.n = Denah.titik(t, Denah.setempat(dulu, Denah.kurung(dulu, h.n, 0.1))); h.hadap = rangka(h.n).bawah; Object.assign(h, { gaya: h.gaya === 'eram' || h.gaya === 'tidur' ? h.gaya : 'diam', ke: 0, t: 0.5 }); } }
/** Kandang yang masih ada penghuninya tidak bisa dibongkar atau disimpan. */
export const berisi = (s, t) => !!BARANG[t.j].ternak && seisi(s, t).length > 0;
/** Barangnya masuk tas dan bisa dipasang lagi tanpa membayar. */
export function masukGudang(s, t) { const i = s.hias.taruh.indexOf(t); if (i < 0 || (s.ternak && berisi(s, t))) return false; s.hias.taruh.splice(i, 1); if (t.telur && s.tas) s.tas.telur = (s.tas.telur || 0) + t.telur; s.hias.gudang[t.j] = punya(s, t.j) + 1; return true; }
/** Membatalkan pemasangan yang baru saja dilakukan. Uang atau bahannya kembali utuh. */
export function urung(s, { t, bayar, bahan }) { if (!masukGudang(s, t)) return false; if (bayar || bahan) s.hias.gudang[t.j]--; s.uang += bayar; for (const k in bahan) s.tas[k] += bahan[k]; s.catatan.hias--; return true; }
/** Menyambung barang deret dari titik dari ke arah ke, sepotong demi sepotong. Bagian yang terhalang dilewati, jadi pagarnya otomatis bolong di depan pintu. Mengembalikan titik terakhir, potongan yang terpasang, dan sebabnya berhenti. */
export function sambung(s, j, dari, ke, paling = 12) {
  const B = BARANG[j], jadi = []; let berhenti = null, lewati = null; for (let i = 0; i < paling && jarak(dari, ke) >= B.jeda; i++) {
    if (penuh(s) || !bisaBayar(s, j)) { berhenti = penuh(s) ? 'penuh' : 'uang'; break; } const v = menuju(dari, ke), ujung = geser(dari, v, B.jeda), n = geser(dari, v, B.jeda / 2), a = sudut(rangka(n).kanan, menuju(n, ujung), n), h = halangan(s, j, n, a); if (h) lewati = h; else jadi.push(pasang(s, j, n, a)); dari = ujung;
  } return { titik: dari, jadi, berhenti, lewati };
}

/* Yang terjadi di planet */
/** 0 baru ditanam sampai 1 sudah besar. Barang yang bukan tanaman selalu 1. */
export const besarnya = (s, t) => (BARANG[t.j].tumbuh ? min(1, max(0, s.hari - t.hari) / BARANG[t.j].tumbuh) : 1);
/** Menebang pohon yang ditanam pemain. Tunggulnya tumbuh lagi seperti waktu baru ditanam. */
export function tebang(s, t) { t.hari = s.hari; t.tebang = true; return { kayu: ALAM.pohon[t.j].kayu }; }
/** Tanaman, yang di musim kembang memunculkan kembang liar di dekatnya. */
export const bertunas = (j) => !!BARANG[j].tumbuh;
// Lingkaran yang menghalangi jalan disimpan per barang, dan dihitung lagi hanya kalau barangnya pindah.
const INGAT = new WeakMap(), padat = (t) => { let c = INGAT.get(t); if (!c || c.n !== t.n || c.a !== t.a || c.b !== t.bangun) { c = { n: t.n, a: t.a, b: t.bangun, isi: [...lingkaran(t.j, t.n, t.a, 'halang'), ...(BARANG[t.j].isi && t.bangun === undefined ? lingkaran(t.j, t.n, t.a, 'isi') : [])] }; INGAT.set(t, c); } return c.isi; };
/** Barang di sekitar n yang tidak bisa dilewati, sebagai daftar { n, r }. */
export function dekatnya(s, n) { const h = []; for (const t of s.hias.taruh) if (U.titik(t.n, n) > 0.985) h.push(...padat(t)); return h; }
/** Halaman kandang di sekitar n, sebagai daftar { n, r }. Pagarnya bisa dilompati orang, tapi tidak bisa dilewati bola salju atau motor. */
export const berpagar = (s, n) => Denah.semua(s).filter((t) => jarak(t.n, n) < 7).flatMap((t) => lingkaran(t.j, t.n, t.a));
/** Tetangga yang sedang didekati memuji barang baru di dekat tempatnya, paling banyak sekali sehari. Mengembalikan { i, j } atau null. */
export function pujian(s) { const h = s.hias; for (let i = 0; i < TETANGGA.length; i++) { if (h.hariPuji[i] === s.hari || jarak(s.orang.n, letakWarga(s, i)) > 2.4) continue; const t = h.taruh.find((x) => !h.puji[i].includes(x.j) && jarak(x.n, letakWarga(s, i)) < HIAS.lihat); if (t) return { i, j: t.j }; } return null; }
/** Mencatat pujiannya. Mengembalikan true kalau hatinya ikut bertambah. */
export function terimaPuji(s, { i, j }) { const h = s.hias; h.puji[i].push(j); h.hariPuji[i] = s.hari; if (h.puji[i].length > HIAS.puji) return false; s.suka[i]++; return true; }
/** Masih ada barang di tas yang belum pernah dipasang. */
export const adaGudang = (s) => Object.values(s.hias.gudang).some((n) => n > 0);
