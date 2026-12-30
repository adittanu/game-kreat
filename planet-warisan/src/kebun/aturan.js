// Aturan lahan dan tanaman, terpisah dari tampilan. Lahannya dicangkul di rumput mana pun, lalu ditanami bibit apa saja: padi, sayur, atau buah. Yang memanggilnya aturan.js planet.
// s.petak = [{ n, a: letak dan putarannya (lihat petak.js), j: tanaman atau '', umur: hari, basah: 0-1, layu, banjir: 0-1, gulma, ulat: banyaknya, kali: sudah berapa kali dipanen, rawat: belum pernah telantar, gembur: 0-1 }].
// s.kebun = { benih, pilih: bibit yang sedang dipegang, gratis: sisa bibit dari Kakek, hasil: { tanaman: banyaknya yang pernah dipanen }, hari: hari terakhir kebunnya ditinggalkan, peti: { tanaman: banyaknya yang menunggu kurir }, tanam, kirim: berapa kali, hariKirim: hari terakhir mengirim, total: rupiah }. s.kurir = { tahap: '', 'datang', 'muat', atau 'pulang', t: sisa detiknya, nilai: rupiah }.
import { BAHAN, CAMPUR, HASIL, KEBUN, KURIR, LAHAN, PADI, TANAMAN, TINGKAT } from '../angka.js'; import { diHari } from '../musim/aturan.js'; import * as Hias from '../hias/aturan.js'; import { BASAH, HALAMAN, PETI } from '../peta.js'; import { geser, jarak, kali, panjang, rangka, satukan, tambah } from '../ruang.js'; import * as Petak from '../petak.js'; import * as Alam from '../alam/aturan.js'; import { semangat } from '../masakan/aturan.js'; import { dijanjikan } from '../tetangga/letak.js'; import { tingkat } from '../alat/tingkat.js';
const { min, max, floor, round } = Math, { SISI, SAWAH_KAKEK, KEBUN_KAKEK, terdekat } = Petak, angka = Number.isFinite, bulat = (x, a, b) => max(a, min(b, floor(angka(x) ? x : 0)));
/** Letak empat tanaman di satu petak, dan rumput liar di sela-selanya. Dihitung dari tengah petaknya. */
export const LUBANG = [[-0.22, -0.21], [0.22, -0.21], [-0.22, 0.23], [0.22, 0.23]], LETAK_GULMA = [[0.01, 0.02], [-0.33, 0.03], [0.34, 0.05], [-0.01, -0.33], [0.03, 0.36]];
export const JENIS = Object.keys(TANAMAN), SAYUR = JENIS.filter((j) => j !== 'padi'), ALAM = Object.keys(HASIL).filter((j) => BAHAN[j].jual), PASAR = [...JENIS, ...Object.keys(BAHAN).filter((j) => BAHAN[j].jual)];
const kosong = (gembur = 1, gulma = 0) => ({ j: '', umur: 0, basah: 0, layu: false, banjir: 0, gulma, ulat: 0, kali: 0, rawat: true, gembur });
/** Lahan peninggalan Kakek. Baris belakang sawahnya dirawat tetangga dan siap dipanen, berikutnya layu tapi masih hidup, dan selebihnya kosong. Di sebelah peti ada dua petak singkong yang tinggal dicabut. */
export const petakAwal = () => [...SAWAH_KAKEK.map((q, k) => ({ ...q, ...kosong(), ...(k < 4 ? { j: 'padi', umur: 4 } : k < 8 ? { j: 'padi', umur: 2, layu: true } : {}) })), ...[1, 4].map((k) => ({ ...KEBUN_KAKEK[k], ...kosong(), j: 'singkong', umur: TANAMAN.singkong.hari }))];
export const awal = () => ({ benih: 11, peti: {}, pilih: 'padi', gratis: KEBUN.gratis, hasil: {}, hari: 0, tanam: 0, kirim: 0, hariKirim: 0, total: 0 }), kurirAwal = () => ({ tahap: '', t: 0, nilai: 0 });
/** Simpanan yang dibaca dari HP dibersihkan. */
export function rapikan(h) {
  const bersih = (o) => Object.fromEntries(Object.entries(o).filter(([j, n]) => PASAR.includes(j) && angka(n) && n > 0).map(([j, n]) => [j, floor(n)]));
  h.gratis = bulat(h.gratis, 0, KEBUN.gratis); h.benih = bulat(h.benih, 1, 2147483646); h.peti = bersih(h.peti); h.hasil = bersih(h.hasil); if (!TANAMAN[h.pilih]) h.pilih = ''; return h;
}
export function rapikanPetak(daftar) {
  return daftar.filter((p) => p && Array.isArray(p.n) && p.n.length === 3 && p.n.every(angka) && panjang(p.n) > 0.5).slice(0, LAHAN.batas).map((p) => {
    const n = Math.abs(panjang(p.n) - 1) < 1e-3 ? p.n : satukan(p.n), h = { n, a: angka(p.a) ? p.a : 0, ...kosong(angka(p.gembur) ? max(0, min(1, p.gembur)) : 1, bulat(p.gulma, 0, 5)), basah: max(0, min(1, angka(p.basah) ? p.basah : 0)) }, T = TANAMAN[p.j]; if (!T) { if (h.gulma) h.gembur = 0; return h; }
    return { ...h, j: p.j, gembur: 1, umur: bulat(p.umur, 0, T.hari), layu: !!p.layu, banjir: max(0, min(1, angka(p.banjir) ? p.banjir : 0)), ulat: bulat(p.ulat, 0, 3), kali: bulat(p.kali, 0, (T.kali || 1) - 1), rawat: p.rawat !== false };
  });
}
/** Kurir yang sedang di jalan waktu gamenya ditutup langsung membayar. */
export function rapikanKurir(s) { const k = s.kurir; if (!['datang', 'muat', 'pulang'].includes(k.tahap)) { s.kurir = kurirAwal(); s.kebun.peti = {}; } else { k.t = max(0, min(KURIR.datang + KURIR.pulang, k.t)); k.nilai = max(0, round(k.nilai / 1000) * 1000); } }
/** Simpanan versi 4: enam belas petak padi di tempat tetap, dan bedeng yang terpisah. Semuanya jadi petak biasa. Uang untuk membuka lahan dikembalikan, dan isi petinya langsung dibayar. */
export function dariVersi4(s) {
  const K = s.kebun || {}, sawah = SAWAH_KAKEK.map((q, k) => { const p = s.petak[k] || {}, ada = p.umur >= 0; return { ...q, ...kosong(), j: ada ? 'padi' : '', umur: ada ? p.umur : 0, basah: p.basah, layu: ada && !!p.layu, banjir: p.banjir }; }), buka = Array.isArray(K.bedeng) ? bulat(K.buka, 4, 6) : 0, bedeng = buka ? K.bedeng.slice(0, buka).map((b, i) => ({ ...kosong(), ...b, ...KEBUN_KAKEK[i] })) : petakAwal().slice(16);
  const { buka: _, bedeng: __, peti = {}, ...kebun } = K, laku = Object.entries(peti || {}).reduce((n, [j, q]) => n + (TANAMAN[j] && q > 0 ? floor(q) * harga(j, floor(s.hari) || 0) : 0), 0); if (!kebun.pilih) kebun.pilih = 'padi'; return { ...s, petak: [...sawah, ...bedeng], kebun, uang: (s.uang || 0) + laku + (buka > 4 ? 40000 : 0) + (buka > 5 ? 80000 : 0) };
}
// Pengacaknya sendiri, supaya kebun tidak mengubah giliran angin dan yang lain.
const acak = (h) => { h.benih = (h.benih * 16807) % 2147483647; return (h.benih - 1) / 2147483646; };

/* Membaca keadaan */
export const musimnya = (s) => diHari(s.hari), siap = (p) => !!p.j && p.umur >= TANAMAN[p.j].hari, padi = (p) => p.j === 'padi';
/** Di musim salju hanya tanaman musim salju yang tumbuh. Yang lain tidur sampai hangat lagi. */
export const tidur = (s, p) => !!p.j && !siap(p) && musimnya(s) === 'salju' && TANAMAN[p.j].musim !== 'salju';
/** Tanaman yang hari ini belum cukup air. */
export const haus = (s, p) => !!p.j && !siap(p) && !TANAMAN[p.j].tahan && !(p.banjir > 0) && p.basah < 1 && !tidur(s, p);
/** Besarnya di gambar: 0 tunas, 1 muda, 2 remaja, 3 siap panen. Padi punya gambar sendiri tiap umurnya. */
export const tahap = (p) => (padi(p) ? min(p.umur, PADI.matang) : siap(p) ? 3 : p.kali ? (p.j === 'kangkung' ? 1 : 2) : !p.umur ? 0 : p.umur / TANAMAN[p.j].hari < 0.6 ? 1 : 2);
export const sisaHari = (p) => max(0, TANAMAN[p.j].hari - p.umur);
/** Harga satuan di pasar hari ini. Harga cabai naik turun. */
export const harga = (j, hari) => { const h = (TANAMAN[j] || BAHAN[j]).jual; return Array.isArray(h) ? h[hari % h.length] : h; };
/** Banyaknya hasil satu petak. Yang tidak pernah telantar mendapat satu tambahan, kecuali padi. */
export const hasilPetak = (p) => TANAMAN[p.j].buah + (p.rawat && !padi(p) ? 1 : 0);
/** Bibit yang dijual hari ini: padi selalu ada kecuali tanahnya beku, ditambah tiga milik musimnya. */
export const dijual = (s) => { const m = musimnya(s); return JENIS.filter((j) => (j === 'padi' ? m !== 'salju' : TANAMAN[j].musim === m)); }, hargaBibit = (s, j) => (s.kebun.gratis > 0 ? 0 : TANAMAN[j].bibit), bisaBibit = (s, j) => dijual(s).includes(j) && s.uang >= hargaBibit(s, j), adaBibit = (s) => dijual(s).some((j) => bisaBibit(s, j));
/** Bibit yang akan ditanam, atau '' kalau pemain harus memilih dulu: belum memilih, musimnya sudah lewat, atau uangnya kurang. */
export const bibitKini = (s) => (bisaBibit(s, s.kebun.pilih) ? s.kebun.pilih : '');
/** Yang perlu dikerjakan di satu petak. Namanya sama dengan isi tombol besarnya, kecuali panen yang cukup dilewati. Padi hanya bisa disiram awan, karena airnya harus menggenang. */
export const perlu = (s, p) => (siap(p) ? 'panen' : p.j ? (p.gulma ? 'cabut' : p.ulat ? 'usir' : haus(s, p) && !padi(p) ? 'gembor' : null) : p.gembur < 1 ? 'cangkul' : 'tanam');
/** Petak yang sedang diinjak orangnya, atau undefined. */
export const injak = (s) => s.petak[Petak.petakDi(s.petak, s.orang.n)];
/** Pekerjaan yang dilakukan sambil menahan tombol. */
export const DITAHAN = ['cangkul', 'tanam', 'gembor', 'cabut', 'usir'];
/** Pemain sudah waktunya tahu soal bibit dan lahan. Sebelum itu tombolnya mendahulukan awan. */
export const kenal = (s) => s.hari >= KEBUN.mulai || s.catatan.lahan > 0;
/** Isi tombol besar di petak yang diinjak, atau null. */
export function aksi(s) { if (s.garap && s.garap !== 'usai') return s.garap; const p = injak(s), a = p && perlu(s, p); return !a || a === 'panen' ? null : a === 'tanam' && !bibitKini(s) ? 'bibit' : a; }
export const penuh = (s) => s.petak.length >= LAHAN.batas;

/* Membuat lahan baru */
const luar = (daftar, p, lebih = 0) => daftar.every((h) => !Petak.kena(p, h.n, h.r + lebih));
/** Tempat petak peninggalan Kakek. Sebagian sedikit menyerempet jalan atau kerbaunya, tapi tetap boleh dibuat lagi sesudah diratakan. */
const WARISAN = [...SAWAH_KAKEK, ...KEBUN_KAKEK], warisan = (n, r) => WARISAN.find((q) => jarak(q.n, n) < r);
/** Petak q boleh dibuat di situ: bukan air, jalan setapak, depan pintu, atau tempat yang sudah ada isinya. */
export function bolehLahan(s, q) {
  for (const p of s.petak) if (Petak.bertumpuk(p, q)) return false; if (!luar(s.musim.boneka, q) || (!warisan(q.n, 0.05) && (!luar(BASAH, q, 0.16) || !luar(Hias.TERPAKAI, q) || !luar(Alam.tempati(s), q) || !luar(Hias.LEWAT, q, -0.08) || Petak.diJalan(q)))) return false;
  for (const t of s.hias.taruh) if (Petak.kena(q, t.n, Hias.lebar(t.j)) && !luar(Hias.lingkaran(t.j, t.n, t.a), q, -0.03)) return false; return true;
}
/** Petak yang tempatnya sekarang dipakai air, jalan, atau benda dari alam liar, dan tempat kosong terdekat untuk memindahkannya: di sebelah petak lain kalau bisa. */
export const kenaLiar = (p) => !warisan(p.n, 0.05) && (!luar(BASAH, p, 0.16) || !luar(Hias.TERPAKAI, p) || !luar(Hias.LEWAT, p, -0.08) || Petak.diJalan(p));
export function lahanDekat(s, n) {
  const sebelah = s.petak.filter((p) => jarak(p.n, n) < 5).flatMap((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => Petak.geserPetak(p, x * SISI, z * SISI))).filter((q) => bolehLahan(s, q)).sort((a, b) => jarak(a.n, n) - jarak(b.n, n))[0]; if (sebelah) return sebelah;
  const { kanan, bawah } = rangka(n); for (let d = 0.4; d < 9; d += 0.4) for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * Math.PI, q = Petak.petakBaru(geser(n, tambah(kali(bawah, Math.cos(a)), kanan, Math.sin(a)), d)); if (bolehLahan(s, q)) return q; } return null;
}
let ingat = {};
/** Petak baru yang akan jadi kalau pemain mencangkul di tempatnya berdiri, atau null. Di dekat petak lain letaknya merapat ke barisannya. */
export function calon(s) {
  const n = s.orang.n; if (ingat.n === n && ingat.petak === s.petak && ingat.p === s.petak.length && ingat.h === s.hias.taruh.length && ingat.alam === s.alam.ubah) return ingat.hasil; const [i, d] = terdekat(s.petak, n); let q = warisan(n, 0.5) || Petak.petakBaru(n);
  if (d < LAHAN.rapat) { const p = s.petak[i], [x, z] = Petak.lokal(p, n), a = round(x / SISI), b = round(z / SISI); q = a || b ? Petak.geserPetak(p, a * SISI, b * SISI) : null; } const hasil = q && bolehLahan(s, q) ? q : null; ingat = { n, petak: s.petak, p: s.petak.length, h: s.hias.taruh.length, alam: s.alam.ubah, hasil }; return hasil;
}
/** Tempat yang disarankan untuk lahan pertama: rumput kosong yang paling dekat dari peti, di sebelah petak yang sudah ada kalau bisa. */
export function tempatLahan(s, dari = PETI) {
  const dekat = [...s.petak].filter((p) => jarak(p.n, dari) < 6).sort((a, b) => jarak(a.n, dari) - jarak(b.n, dari)), coba = dekat.flatMap((p) => [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([x, z]) => Petak.geserPetak(p, x * SISI, z * SISI))); if (!coba.length) coba.push(...KEBUN_KAKEK);
  return coba.filter((q) => bolehLahan(s, q)).sort((a, b) => jarak(a.n, dari) - jarak(b.n, dari))[0] ?? null;
}
/** Meratakan petak jadi rumput lagi, atau mencabut tanamannya supaya petaknya bisa ditanami yang lain. */
export function ratakan(s, p) { const i = s.petak.indexOf(p); if (i < 0) return false; s.petak.splice(i, 1); return true; }
export function cabutTanaman(s, p) { if (!p.j) return false; Object.assign(p, kosong(), { basah: p.basah }); return true; }

/* Mengerjakan */
/** Memanen satu petak. Yang bisa berbuah lagi tetap di tempatnya, dan yang habis meninggalkan tanah yang masih gembur. */
export function panen(s, p) {
  if (!siap(p)) return null; const { j } = p, T = TANAMAN[j], n = hasilPetak(p), lebat = p.rawat && !padi(p); s.tas[j] = (s.tas[j] || 0) + n; s.kebun.hasil[j] = (s.kebun.hasil[j] || 0) + n; const kali = p.kali + 1, lagi = kali < (T.kali || 1);
  Object.assign(p, lagi ? { kali, umur: T.hari - T.lagi, rawat: true, layu: false, ulat: 0 } : { ...kosong(), basah: p.basah }); return { j, n, lebat, lagi };
}
/** Memilih bibit yang dipegang. */
export function pilih(s, j) { if (!bisaBibit(s, j)) return false; s.kebun.pilih = j; s.catatan.bibit++; return true; }
/** Menanam satu petak yang sudah gembur. Bibitnya baru dibayar di sini, dan pemberian Kakek tidak terpakai untuk bibit yang memang gratis. */
export function tanam(s, p, j) { if (p.j || p.gembur < 1 || !bisaBibit(s, j)) return null; const bayar = hargaBibit(s, j); if (TANAMAN[j].bibit && s.kebun.gratis > 0) s.kebun.gratis--; s.uang -= bayar; Object.assign(p, kosong(), { j, basah: p.basah }); s.kebun.tanam++; return { j, bayar }; }
/** Menyiram. Mengembalikan true waktu petaknya baru saja basah seluruhnya. */
export function siram(p, banyak) { if (p.basah >= 1 || banyak <= 0) return false; p.basah = min(1, p.basah + banyak); if (p.basah < 0.999) return false; p.basah = 1; if (p.j) p.layu = false; return true; }
/** Mencangkul sedikit. o: petak lama yang mengeras, atau lahan baru yang sedang dibuat. Mengembalikan ayunan ke berapa yang baru saja kena tanah, atau 0. */
export function cangkul(o, banyak, ayun = KEBUN.ayun) { const lama = floor(o.gembur * ayun + 1e-6); o.gembur = min(1, o.gembur + banyak); if (o.gembur > 0.999) o.gembur = 1; const n = floor(o.gembur * ayun + 1e-6); if (n === lama) return 0; if (o.gulma) o.gulma = o.gembur >= 1 ? 0 : max(0, o.gulma - 1); return n; }

/** Ayunan cangkul sampai satu petak gembur, menurut tingkat cangkulnya. */
export const ayunan = (s) => TINGKAT.ayun[tingkat(s, 'cangkul')];
/** Petak haus di sekeliling p yang ikut tersiram gembor yang sudah ditingkatkan. */
const sekitarnya = (s, p) => { const n = TINGKAT.petak[tingkat(s, 'gembor')] - 1; return n ? s.petak.filter((q) => q !== p && !padi(q) && haus(s, q) && jarak(q.n, p.n) < SISI * TINGKAT.jauh).sort((a, b) => jarak(a.n, p.n) - jarak(b.n, p.n)).slice(0, n) : []; };

/** Satu langkah di lahan: memanen dengan melewatinya, dan selebihnya dengan menahan tombol sambil berjalan. A: isi tombol besar sebelum orangnya bergeser. Satu tahanan membereskan satu macam pekerjaan di semua petak yang dilewati, lalu berganti ke pekerjaan berikutnya. Menanam dan membuka lahan baru selalu butuh tekanan baru. */
export function maju(s, m, A, dt, kabar) {
  const o = s.orang, i = Petak.petakDi(s.petak, o.n), p = s.petak[i]; s.sedang = ''; dt *= semangat(s);
  { const [k, d] = terdekat(s.petak, o.n, siap); if (d < KEBUN.petik) { const q = s.petak[k], h = panen(s, q); if (h.j === 'padi') { s.catatan.petik++; kabar('petik', { i: k, n: q.n }); } else { s.catatan.kebun++; s.urus = 1; if (!s.catatan.bibit && kenal(s)) s.kebun.pilih = ''; kabar('panenKebun', { i: k, letak: q.n, ...h }); } } }
  s.jedaTanam = max(0, s.jedaTanam - dt); if (!m.tahan || s.giring) { s.garap = ''; s.garapan = null; s.nganggur = 0; return; }
  if ((!s.garap || (s.garap === 'usai' && A !== 'tanam')) && DITAHAN.includes(A) && (A !== 'cangkul' || p || m.tekan)) { if (A === 'cangkul' && !p && penuh(s)) { if (m.tekan) kabar('lahanPenuh'); } else s.garap = A; } const g = s.garap; if (!g || g === 'usai') return;
  const cocok = p && perlu(s, p) === g, kerja = (KEBUN.kerja[g] || 1); if (g !== 'tanam' && g !== 'cangkul' && cocok) s.urus = 1;
  if (g === 'cangkul') {
    // Lahan baru dikunci sampai selesai, walau kakinya sudah sedikit melewatinya.
    if (s.garapan && jarak(s.garapan.n, o.n) > LAHAN.lepas) s.garapan = null; if (!s.garapan && !p && !penuh(s)) { const q = calon(s); if (q) s.garapan = { ...q, gembur: 0 }; } const q = s.garapan || (cocok ? p : null);
    if (q) { s.sedang = g; const ayun = ayunan(s), ke = cangkul(q, (dt / kerja) * (KEBUN.ayun / ayun), ayun); if (ke) kabar('cangkul', { letak: q.n, a: q.a, ke, dari: ayun, baru: !!s.garapan }); if (s.garapan?.gembur >= 1) { const baru = { n: q.n, a: q.a, ...kosong() }; s.garapan = null; s.petak.push(baru); s.catatan.lahan++; if (!s.catatan.bibit) s.kebun.pilih = ''; kabar('lahanJadi', { i: s.petak.length - 1, letak: q.n }); } }
  }
  if (g === 'tanam' && cocok && !s.jedaTanam) { const h = tanam(s, p, bibitKini(s)); if (h) { s.jedaTanam = KEBUN.jedaTanam; s.catatan.tanam++; if (h.j !== 'padi') { s.catatan.kebun++; s.urus = 1; } kabar('tanam', { i, letak: p.n, ...h }); } }
  if (g === 'gembor' && cocok) { s.sedang = g; if (siram(p, dt / kerja)) { s.catatan.siram++; kabar('subur', { i, letak: p.n, segar: true }); for (const q of sekitarnya(s, p)) if (siram(q, 1)) { s.catatan.siram++; kabar('subur', { i: s.petak.indexOf(q), letak: q.n, segar: true, ikut: true }); } } }
  if ((g === 'cabut' || g === 'usir') && cocok) { s.sedang = g; const apa = g === 'cabut' ? 'gulma' : 'ulat'; if ((s.lamaGarap += dt) >= kerja) { s.lamaGarap = 0; p[apa]--; kabar(g, { i, letak: p.n, sisa: p[apa] }); } } else s.lamaGarap = 0;
  // Selesai kalau tidak ada lagi yang sama di sekitarnya, atau kalau cangkulnya sudah tidak mengenai apa-apa.
  s.nganggur = s.sedang || g === 'tanam' && cocok ? 0 : s.nganggur + dt; if (g === 'cangkul' ? s.nganggur > KEBUN.usai : (g === 'tanam' && !bibitKini(s)) || (s.nganggur > 0.05 && terdekat(s.petak, o.n, (q) => perlu(s, q) === g)[1] > KEBUN.sekitar)) s.garap = 'usai';
}

/* Pasar dan kurirnya */
/** Isi tas yang laku di pasar, dan nilainya kalau dikirim semua hari ini. */
export const diTas = (s) => PASAR.filter((j) => (s.tas[j] || 0) > 0), nilaiKirim = (s, isi) => Object.entries(isi).reduce((n, [j, q]) => n + q * harga(j, s.hari), 0), bisaKirim = (s) => !s.kurir.tahap && diTas(s).length > 0;
/** Isian awal lembar kirim: semua sayur dan buah, disisakan satu untuk yang enak dicampur ke nasi goreng. Padinya tidak ikut, karena dipakai memasak dan lebih mahal di warung. */
export const usulKirim = (s) => Object.fromEntries(diTas(s).map((j) => [j, j === 'padi' ? 0 : max(0, s.tas[j] - max((BAHAN[j] || TANAMAN[j]).sisa ?? (CAMPUR[j] ? 1 : 0), dijanjikan(s, j)))]));
/** Memindahkan pilihan pemain dari tas ke peti, lalu memanggil kurirnya. Harganya dikunci saat itu. Mengembalikan rupiahnya, atau 0 kalau tidak ada yang dikirim. */
export function kirim(s, isi) {
  if (s.kurir.tahap) return 0; const benar = Object.fromEntries(Object.entries(isi).map(([j, n]) => [j, min(bulat(n, 0, 9999), PASAR.includes(j) ? s.tas[j] || 0 : 0)]).filter(([, n]) => n > 0)), nilai = nilaiKirim(s, benar); if (!nilai) return 0;
  for (const j in benar) { s.tas[j] -= benar[j]; s.kebun.peti[j] = (s.kebun.peti[j] || 0) + benar[j]; } s.kurir = { tahap: 'datang', t: KURIR.datang, nilai }; s.kebun.kirim++; s.kebun.hariKirim = s.hari; s.catatan.kebun++; return nilai;
}
function bayar(s, kabar) { const { nilai } = s.kurir; s.uang += nilai; s.kebun.total += nilai; s.kebun.peti = {}; s.kurir.nilai = 0; kabar('kurirBayar', { jumlah: nilai }); }
/** selesai(): dipanggil waktu muatannya sudah naik atau turun, untuk kurir yang mengantar atau menjemput hewan. */
export function majuKurir(s, dt, kabar, selesai = () => {}) {
  const k = s.kurir; if (!k.tahap) return; k.t -= dt; if (k.t > 0) return; if (k.tahap === 'datang') { k.tahap = 'muat'; k.t = KURIR.muat; kabar('kurirTiba'); } else if (k.tahap === 'muat') { selesai(); if (k.nilai) bayar(s, kabar); k.tahap = 'pulang'; k.t = KURIR.pulang; } else s.kurir = kurirAwal();
}

/* Yang masih menunggu */
/** Pekerjaan di lahan hari ini, tanpa memanen, menanam, dan menyiram padi yang punya petunjuk sendiri. Mencangkul hanya dihitung kalau ada bibit yang terbeli, dan mengirim sekali sehari kalau hasilnya sudah cukup banyak. */
export function pekerjaan(s) { const h = { panen: 0, cabut: 0, usir: 0, cangkul: 0, gembor: 0, kirim: s.kurir.tahap || s.kebun.hariKirim === s.hari || [...SAYUR, ...ALAM].reduce((n, j) => n + (s.tas[j] || 0), 0) < KEBUN.titip ? 0 : 1 }, mampu = adaBibit(s); for (const p of s.petak) { const a = perlu(s, p); if (a in h && !(a === 'panen' && padi(p)) && (a !== 'cangkul' || mampu)) h[a]++; } return h; }
/** Yang sebaiknya dikerjakan berikutnya: { apa, n }. Tiap macam pekerjaan dihabiskan dulu, mulai dari petak yang paling dekat. */
export function tuju(s) {
  const p = pekerjaan(s), n = s.orang.n; if (p.panen) return { apa: 'panenKebun', n: s.petak[terdekat(s.petak, n, (q) => siap(q) && !padi(q))[0]].n }; if (!s.catatan.lahan) { const q = s.garapan || (!penuh(s) && tempatLahan(s)); if (q) return { apa: 'lahan', n: q.n }; }
  for (const a of ['cabut', 'usir', 'cangkul', 'gembor']) if (p[a]) return { apa: a, n: s.petak[terdekat(s.petak, n, (q) => perlu(s, q) === a)[0]].n }; return p.kirim ? { apa: 'kirim', n: PETI } : null;
}
/** Ada yang bisa dikerjakan hari ini. */
export const adaKerja = (s) => Object.values(pekerjaan(s)).some(Boolean);
/** Pemain yang sudah mulai mengurus kebunnya lalu berjalan menjauh dari pekerjaan yang ditunjuk berarti tidak mau diingatkan lagi sampai besok. g: saran planet sekarang. Dipanggil beberapa kali sedetik. */
export function lupakan(s, g) {
  if (!adaKerja(s)) { s.urus = 0; return; } const J = s.jauh; if (!KERJA.includes(g.apa)) { J.apa = ''; return; } const d = jarak(g.n, s.orang.n), sama = J.apa === g.apa && Math.abs(d - J.d) < 1.5; s.jauh = { apa: g.apa, d, n: sama ? max(0, J.n + d - J.d) : 0 }; if (s.jauh.n > 4 && d > 5) { s.urus = 0; s.jauh.apa = ''; s.kebun.hari = s.hari; }
}
const KERJA = ['panenKebun', 'cabut', 'usir', 'cangkul', 'gembor', 'kirim'];

/** Pagi di lahan. Dipanggil sebelum harinya bertambah, jadi musimnya masih musim kemarin. hujan: tadi malam semuanya basah karena musim hujan. Mengembalikan yang perlu diceritakan ke pemain. */
export function pagi(s, hujan = false) {
  const h = s.kebun, kabar = { tumbuh: 0, layu: 0, matang: 0, terendam: 0, tidur: 0, siap: 0 }, musim = diHari(s.hari + 1); let gulma = 0, ulat = 0;
  for (const p of s.petak) {
    if (p.gulma || p.ulat) p.rawat = false; if (p.j && !siap(p)) { if (tidur(s, p)) kabar.tidur++; else if (p.banjir > 0) kabar.terendam++; else if (hujan || !haus(s, p)) { p.umur++; p.layu = false; kabar.tumbuh++; if (siap(p)) kabar.matang++; } else { p.layu = true; p.rawat = false; kabar.layu++; } } p.basah = 0;
  }
  // Tamu baru, paling banyak beberapa petak semalam: rumput liar di petak kosong dan di antara sayur, ulat hanya di sayur yang masih tumbuh dan bukan di musim salju. Padinya terendam air, jadi aman.
  const n = s.petak.length, dari = floor(acak(h) * n); for (let k = 0; k < n; k++) { const p = s.petak[(dari + k) % n], g = acak(h), u = acak(h); if (padi(p) || p.banjir > 0) continue; if (!p.gulma && gulma < KEBUN.paling.gulma && g < KEBUN.gulma[musim]) { gulma++; p.gulma = 2 + floor(acak(h) * 3); if (!p.j) p.gembur = 0; } if (p.j && p.umur > 0 && !siap(p) && !p.ulat && !TANAMAN[p.j].tahan && musim !== 'salju' && ulat < KEBUN.paling.ulat && u < KEBUN.ulat) { ulat++; p.ulat = 1 + floor(acak(h) * 2); } }
  kabar.siap = s.petak.filter(siap).length; if (s.kurir.nilai) { kabar.laku = s.kurir.nilai; bayar(s, () => {}); } s.kurir = kurirAwal(); return kabar;
}
/** Lahan untuk dicoba tanpa bertani dulu: dua petak siap panen, satu haus dan berulat, satu penuh rumput liar, dan dua kosong. */
export function contoh(s) {
  const [a, b, c] = dijual(s).filter((j) => j !== 'padi'), isi = (j, umur, o) => ({ ...kosong(), j, umur, ...o }); s.uang = 100000; s.kebun.gratis = 0; s.catatan.lahan = 6; s.catatan.bibit = 1; s.kebun.pilih = a;
  s.petak = [...s.petak.slice(0, 16), ...[isi(c, 1, { ulat: 2 }), isi(b, TANAMAN[b].hari), isi(c, TANAMAN[c].hari), kosong(0, 3), kosong(), isi(a, 1)].map((x, i) => ({ ...KEBUN_KAKEK[i], ...x }))]; s.tas[a] = 4; return s;
}
/** Tanaman yang pernah dipanen, untuk catatan panen. */
export const pernah = (s) => JENIS.filter((j) => s.kebun.hasil[j]);
export { HALAMAN };
