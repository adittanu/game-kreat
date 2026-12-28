// Aturan jaga warung, terpisah dari gambar. maju() dipanggil 60 kali sedetik, sama seperti aturan planetnya.
// Tiap pembeli melewati urutan yang sama: ambilkan pesanannya, timbang atau bungkus, lalu bayar. Yang dijual hanya yang dibawa pemain, jadi tidak ada pesanan yang mustahil.
const { min, max, abs, floor, round, ceil } = Math, jepit = (x, a, b) => max(a, min(b, x));
export const LANGKAH = 1 / 60;
export const URUT = [['buka'], ['pilih', 'timbang', 'bungkus', 'bon', 'bayar', 'pamit']];

/* Semua angka jaga warung. Setelah mengubahnya: node tools/tes-warung.mjs */
export const KERAI = { cukup: 0.6, lama: 0.45 };
/** laju: kilo per detik waktu tuangannya sudah deras. deras: secepat apa jadi deras, jadi ketukan pendek menuang sedikit. sisa: beras yang masih jatuh sesudah dilepas. kurang dan lebih: batas yang masih diterima. */
export const TIMBANG = { laju: 0.95, deras: 2.6, sisa: 9, kurang: 0.08, lebih: 0.2, tepat: 0.06, ambil: 0.5, diam: 0.45, muat: 4 };
/** Karet ditarik lalu dilepas. Terlalu pendek tidak sampai, terlalu panjang lepas dari jari. */
export const BUNGKUS = { lipat: 0.78, dari: 0.5, ke: 1.08, tahan: 0.22 };
export const BON = { coret: 1, peluang: 0.32, paling: 20000 };
export const UANG = [10000, 5000, 2000, 1000], BAYAR = { muncul: 0.75, pas: 0.5, batal: 0.75 };
export const SABAR = { beras: 27, bungkus: 27 }, TIP = { biasa: 1000, besar: 2000, batas: 10000 };
/** Empat tetangga lebih dulu, urutannya sama dengan TETANGGA di peta.js. Selebihnya tamu dari planet lain. */
export const TAMU = 8, BULAN = 7;

const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, pilih = (k, a) => a[min(a.length - 1, floor(acak(k) * a.length))];
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };
/** Uang sebanyak n jadi lembaran dan koin yang paling sedikit. */
export const pecah = (n) => { const h = []; for (const u of [50000, 20000, ...UANG]) while (n >= u) { h.push(u); n -= u; } return h; };
/** Masakan dan ikan dibungkus, sedangkan beras ditimbang. */
export const ditimbang = (barang) => barang === 'beras';

/** bekal.stok: [{ barang, harga: harga tiap satuannya }]. pembeli: paling banyak yang datang. baru: pertama kali jaga warung. bon: utang tiap tetangga yang belum lunas. kerupuk: kalengnya sudah ada. */
export function mulai(benih = 7, { stok = [{ barang: 'beras', harga: [3000, 3000, 3000] }], pembeli = 3, baru = false, bon = [], kerupuk = false, hargaKerupuk = 2000 } = {}) {
  const k = { benih: (benih * 7919) % 2147483646 + 1, langkah: 'buka', lama: 0, beres: 0, t: 0, selesai: false, kabar: [], kerai: 0, tarik: false, stok: stok.filter((x) => x.harga.length).map((x) => ({ barang: x.barang, harga: [...x.harga] })), kerupuk, antre: [], ke: -1,
    ambil: [], timbang: { isi: 0, aliran: 0, diam: 0, lewat: false }, bungkus: { kiri: 0, kanan: 0, tahap: 'lipat', karet: 0, lebih: 0, tegang: 0, pegang: false }, coret: 0,
    bayar: { nampan: [], batal: 0, pas: 0, urut: 0 }, koin: 4, nilai: null, jadi: [], dapat: 0, tip: 0, bon: [], terjual: {} };
  const sisa = Object.fromEntries(k.stok.map((x) => [x.barang, [...x.harga]])), siapa = urutkan(k, baru); let lama = '', adaBon = false;
  for (let i = 0; i < pembeli; i++) {
    const ada = Object.keys(sisa).filter((b) => sisa[b].length); if (!ada.length) break; const lain = ada.filter((b) => b !== lama), barang = baru && !i && sisa.beras?.length ? 'beras' : pilih(k, lain.length ? lain : ada), orang = siapa[i % siapa.length]; lama = barang;
    const jumlah = ditimbang(barang) ? min(sisa[barang].length, baru && !i ? 1 : 1 + floor(acak(k) * 3)) : 1, tambah = kerupuk && !ditimbang(barang) && acak(k) < 0.45 ? ['kerupuk'] : [], harga = sisa[barang].splice(0, jumlah).reduce((a, b) => a + b, 0) + tambah.length * hargaKerupuk, uang = uangnya(k, harga, baru && !i);
    const kembali = uang - harga, ngebon = !adaBon && !baru && orang < 4 && !bon[orang] && harga <= BON.paling && acak(k) < BON.peluang; adaBon ||= ngebon;
    k.antre.push({ siapa: orang, barang, jumlah, tambah, harga, uang, kembali, permen: !ngebon && kembali > 0 && kembali <= 3000 && (orang === BULAN || acak(k) < 0.16), bon: ngebon, ucap: floor(acak(k) * 997) });
  } return k;
}
/* Tetangga dan tamu datang bergantian. Yang pertama kali belanja selalu Bu Tuti, karena dia paling dekat sawah. */
function urutkan(k, baru) { const kocok = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = floor(acak(k) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, dekat = kocok([0, 1, 2, 3]), jauh = kocok([4, 5, 6, 7]), h = []; if (baru) dekat.sort((a, b) => (a === 0 ? -1 : b === 0 ? 1 : 0)); const awal = baru || acak(k) < 0.5; for (let i = 0; i < 4; i++) h.push(...(awal ? [dekat[i], jauh[i]] : [jauh[i], dekat[i]])); return h; }
/* Pembeli membayar pas, atau dengan uang bulat di atasnya. Kembaliannya paling banyak lima belas ribu, supaya tidak jadi soal hitungan. */
function uangnya(k, harga, mudah) { if (!mudah && acak(k) < 0.16) return harga; const bulat = [...new Set([5000, 10000, 20000, 50000].map((u) => ceil((harga + 1) / u) * u))].filter((u) => u - harga <= 15000 && pecah(u - harga).length <= 4); return mudah ? bulat[0] : pilih(k, bulat); }

/** Pembeli yang sedang dilayani, atau null sebelum warungnya buka. */
export const pembeli = (k) => k.antre[k.ke] || null;
/** Yang masih harus diambilkan: barangnya, lalu kerupuknya. */
export const kurangnya = (k) => { const p = pembeli(k); return p ? [p.barang, ...p.tambah].filter((b) => !k.ambil.includes(b)) : []; };
export const isiNampan = (k) => k.bayar.nampan.reduce((a, u) => a + u.n, 0);
/** Uang terbesar yang masih muat di kembaliannya. Kalau koinnya habis atau orangnya minta, seribuannya diganti permen. */
export function berikutnya(k) { const p = pembeli(k), sisa = p.kembali - isiNampan(k); if (sisa <= 0) return null; if (p.permen) return 'permen'; const u = UANG.find((n) => n <= sisa); return u === 1000 && !k.koin ? 'permen' : u; }

/** Bintang satu pembeli, dan yang membuatnya berkurang. */
export function nilai(k) {
  const n = k.nilai, p = pembeli(k), salah = []; if (n.salah) salah.push('salah'); if (n.timbang) salah.push('timbang'); if (n.meleset) salah.push('meleset'); if (n.lebih) salah.push('lebih'); if (n.permen > 1 && !p.permen) salah.push('permen'); if (n.lama > (ditimbang(p.barang) ? SABAR.beras : SABAR.bungkus)) salah.push('lama'); return { bintang: max(1, 3 - salah.length), salah };
}
/** Hasil jaga warung. Boleh dipanggil di tengah jalan, dan yang dihitung hanya pembeli yang sudah selesai. */
export function hasil(k) {
  const n = k.jadi.length, rata = n ? k.jadi.reduce((a, j) => a + j.bintang, 0) / n : 0, hitung = {}; for (const j of k.jadi) for (const s of j.salah) hitung[s] = (hitung[s] || 0) + 1; const kata = Object.keys(hitung).sort((a, b) => hitung[b] - hitung[a]); return { bintang: round(rata), layani: n, dapat: k.dapat, tip: k.tip, bon: k.bon, terjual: k.terjual, kata: kata.length ? kata : ['pas'] };
}
/** Titik kemajuan: [yang sedang dikerjakan, semuanya]. */
export const titik = (k) => [k.ke + 1, k.antre.length + 1];

/** Yang perlu dikatakan ke pemain sekarang. Dipakai untuk petunjuk di layar dan oleh orang tiruan. */
export function saran(k) {
  const l = k.langkah, p = pembeli(k); if (l === 'buka') return k.kerai >= 1 ? 'tunggu' : 'buka'; if (k.beres || l === 'pamit') return 'tunggu'; if (l === 'pilih') return kurangnya(k)[0] === 'kerupuk' ? 'kerupuk' : 'pilih';
  if (l === 'timbang') { const d = k.timbang.isi - p.jumlah; return d < -TIMBANG.kurang ? 'tuang' : d > TIMBANG.lebih ? 'kurangi' : 'lepas'; } if (l === 'bungkus') return k.bungkus.tahap === 'karet' ? 'karet' : 'lipat'; if (l === 'bon') return 'bon'; if (k.lama < BAYAR.muncul) return 'tunggu'; return !p.kembali ? 'simpan' : k.bayar.batal ? 'tunggu' : berikutnya(k) === 'permen' ? 'permen' : berikutnya(k) ? 'kembali' : 'tunggu';
}

/* Satu langkah. m: hanya isi yang perlu.
   kerai: 0 sampai 1, seberapa jauh kerainya ditarik ke atas. ambil: nama barang yang diketuk. tuang dan kurangi: true selama ditahan.
   lipat: { sisi: 0 kiri atau 1 kanan, nilai: 0 sampai 1 }. karet: seberapa jauh karetnya ditarik selama jarinya menempel, 1 sudah kencang.
   coret: panjang coretan baru di buku bon, 1 berarti sudah tercatat. tolak: papan tunainya diketuk.
   uang: 10000, 5000, 2000, 1000, atau 'permen'. balik: urutan uang di nampan yang dikembalikan ke kaleng. simpan: uang pasnya diketuk. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (k.selesai) return; k.t += dt; k.lama += dt; const l = k.langkah, p = pembeli(k); if (k.nilai && l !== 'pamit') k.nilai.lama += dt;
  if (l === 'buka') {
    if (k.kerai < 1) { const pegang = m.kerai !== undefined, mau = pegang ? jepit(m.kerai, 0, 1) : k.kerai >= KERAI.cukup ? 1 : 0; if (pegang) k.kerai += (mau - k.kerai) * min(1, dt * 16); else k.kerai = mau ? min(1, k.kerai + dt / KERAI.lama) : max(0, k.kerai - dt * 1.6); if (k.kerai > 0.985) { k.kerai = 1; kabar(k, 'terbuka'); } } else if ((k.beres += dt) > 0.55) datang(k); return;
  }
  if (l === 'pilih') {
    if (m.ambil && k.lama > 0.35 && !k.beres) { const perlu = kurangnya(k); if (perlu.includes(m.ambil)) { k.ambil.push(m.ambil); kabar(k, 'ambil', { barang: m.ambil }); } else if (!k.ambil.includes(m.ambil)) { k.nilai.salah++; kabar(k, 'salahAmbil', { barang: m.ambil }); } }
    if (!kurangnya(k).length && (k.beres += dt) > 0.6) { if (ditimbang(p.barang)) { Object.assign(k.timbang, { isi: 0, aliran: 0, diam: 0, lewat: false }); ke(k, 'timbang'); } else { Object.assign(k.bungkus, { kiri: 0, kanan: 0, tahap: 'lipat', karet: 0, lebih: 0, tegang: 0, pegang: false }); ke(k, 'bungkus'); } }
  }
  if (l === 'timbang') timbang(k, p, m, dt); if (l === 'bungkus') bungkus(k, m, dt);
  if (l === 'bon') { if (k.beres) { if ((k.beres += dt) > 0.75) { if (k.dicatat) pamit(k); else ke(k, 'bayar'); } } else if (k.lama > 0.5) { if (m.tolak) { k.beres = 1e-6; kabar(k, 'tolakBon'); } else if (m.coret) { k.coret = min(BON.coret, k.coret + m.coret); if (k.coret >= BON.coret) { k.dicatat = true; k.beres = 1e-6; kabar(k, 'dicatat', { siapa: p.siapa }); } } } }
  if (l === 'bayar') bayar(k, p, m, dt); if (l === 'pamit' && k.lama > 1.45) { if (k.ke + 1 < k.antre.length) datang(k); else { k.selesai = true; const h = hasil(k); kabar(k, 'selesai', { bintang: h.bintang, dapat: h.dapat }); } }
}
function datang(k) { k.ke++; k.ambil = []; k.coret = 0; k.dicatat = false; k.nilai = { salah: 0, timbang: 0, meleset: 0, lebih: 0, permen: 0, lama: 0 }; Object.assign(k.bayar, { nampan: [], batal: 0, pas: 0 }); ke(k, 'pilih'); kabar(k, 'datang', { siapa: pembeli(k).siapa }); }
/* Beras baru dianggap pas kalau tuangannya sudah berhenti sebentar. Yang lebih sedikit diterima dengan senang, yang lebih banyak harus dikurangi dulu. */
function timbang(k, p, m, dt) {
  const T = k.timbang, tuang = m.tuang && !k.beres && k.lama > 0.35; T.aliran = tuang ? min(1, T.aliran + dt * TIMBANG.deras) : T.aliran * Math.exp(-TIMBANG.sisa * dt); if (T.aliran < 0.01 && !tuang) T.aliran = 0; T.isi = min(TIMBANG.muat, T.isi + T.aliran * TIMBANG.laju * dt); if (m.kurangi && !tuang && !k.beres) T.isi = max(0, T.isi - TIMBANG.ambil * dt);
  const d = T.isi - p.jumlah; if (d > TIMBANG.lebih && !T.lewat) { T.lewat = true; k.nilai.timbang++; kabar(k, 'kelebihanBeras'); } if (k.beres) { if ((k.beres += dt) > 0.75) lanjutBayar(k, p); return; }
  T.diam = !tuang && !m.kurangi && !T.aliran && d >= -TIMBANG.kurang && d <= TIMBANG.lebih ? T.diam + dt : 0; if (T.diam > TIMBANG.diam) { k.beres = 1e-6; kabar(k, 'beratPas', { tepat: abs(d) <= TIMBANG.tepat, lebih: d > TIMBANG.kurang }); }
}
function bungkus(k, m, dt) {
  const B = k.bungkus; if (k.beres) { if ((k.beres += dt) > 0.75) lanjutBayar(k, pembeli(k)); return; } if (k.lama < 0.35) return;
  if (B.tahap === 'lipat') { ['kiri', 'kanan'].forEach((s, i) => { if (B[s] >= 1) return; const v = m.lipat?.sisi === i ? jepit(m.lipat.nilai, 0, 1) : null; if (B[s] >= BUNGKUS.lipat) { B[s] = min(1, B[s] + dt * 5); if (B[s] >= 1) kabar(k, 'lipat', { sisi: i }); } else B[s] += ((v ?? 0) - B[s]) * min(1, dt * (v === null ? 8 : 22)); }); if (B.kiri >= 1 && B.kanan >= 1 && (B.siap = (B.siap || 0) + dt) > 0.3) { B.siap = 0; B.tahap = 'karet'; kabar(k, 'terbungkus'); } return; }
  // Karetnya harus dilepas dulu sesudah meleset, supaya jari yang masih menempel tidak langsung menariknya lagi.
  if (m.karet === undefined) { if (B.pegang && B.karet >= BUNGKUS.dari) { B.pegang = false; B.karet = 0; k.beres = 1e-6; kabar(k, 'jepret'); return; } B.pegang = B.tunggu = false; B.lebih = 0; B.karet = max(0, B.karet - dt * 6); return; }
  if (B.tunggu) { B.karet = max(0, B.karet - dt * 8); return; } B.pegang = true; B.karet += (jepit(m.karet, 0, 1.35) - B.karet) * min(1, dt * 20); B.lebih = B.karet > BUNGKUS.ke ? B.lebih + dt : 0; if (B.lebih > BUNGKUS.tahan) { B.tunggu = true; B.pegang = false; k.nilai.meleset++; kabar(k, 'karetLepas'); }
}
const lanjutBayar = (k, p) => ke(k, p.bon ? 'bon' : 'bayar');
function bayar(k, p, m, dt) {
  const R = k.bayar; if (k.beres) { if ((k.beres += dt) > 0.55) pamit(k); return; } if (k.lama < BAYAR.muncul) { if (k.lama - dt < 0.3 && k.lama >= 0.3) kabar(k, 'menaruhUang'); return; }
  if (!p.kembali) { if (m.simpan) { k.beres = 1e-6; kabar(k, 'masukKaleng'); } return; }
  // Uang yang kelebihan ditolak pembelinya, lalu kembali sendiri ke kaleng.
  if (R.batal) { if ((R.batal += dt) > BAYAR.batal) { R.batal = 0; keluar(k, R.nampan.length - 1); } return; }
  if (m.balik !== undefined && R.nampan[m.balik]) keluar(k, m.balik); else if (m.uang) { const permen = m.uang === 'permen', n = permen ? 1000 : m.uang; if (!permen && !UANG.includes(n)) return; if (n === 1000 && !permen && !k.koin) { kabar(k, 'koinHabis'); return; } if (n === 1000 && !permen) k.koin--; if (permen) k.nilai.permen++; R.nampan.push({ n, permen, id: R.urut++ }); R.pas = 0; kabar(k, 'taruh', { n, permen }); if (isiNampan(k) > p.kembali) { R.batal = 1e-6; k.nilai.lebih++; kabar(k, 'kelebihanUang'); } }
  if (isiNampan(k) === p.kembali) { if ((R.pas += dt) > BAYAR.pas) { k.beres = 1e-6; kabar(k, 'uangPas'); } } else R.pas = 0;
}
function keluar(k, i) { const [u] = k.bayar.nampan.splice(i, 1); if (!u) return; if (u.permen) k.nilai.permen--; else if (u.n === 1000) k.koin++; kabar(k, 'balikUang', { n: u.n, permen: u.permen }); }
function pamit(k) {
  const p = pembeli(k), h = nilai(k), tip = k.dicatat || h.bintang < 3 ? 0 : p.harga >= TIP.batas ? TIP.besar : TIP.biasa; if (k.dicatat) k.bon.push({ siapa: p.siapa, jumlah: p.harga }); else { k.dapat += p.harga + tip; k.tip += tip; k.koin += pecah(p.uang).filter((n) => n === 1000).length; } k.terjual[p.barang] = (k.terjual[p.barang] || 0) + p.jumlah; k.jadi.push({ ...h, siapa: p.siapa, tip }); ke(k, 'pamit'); kabar(k, 'pamit', { siapa: p.siapa, bintang: h.bintang, tip });
}
