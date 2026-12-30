// Aturan alat yang disimpan di tas, terpisah dari tampilan. Pemain memilih sendiri kapan alatnya dipegang, dan alat yang lama menganggur masuk tas lagi. Yang memanggilnya aturan.js planet.
// s.alat = { pegang: alat di tangan atau '', nganggur: detiknya, t: detik ayunan yang sedang berjalan, 0 kalau diam, ke: pukulan yang sudah kena, kunci: sasarannya, sesi: jenis sasaran selama tombolnya ditahan, antre: tombolnya ditekan lagi sebelum ayunannya selesai, pinjam: sisa detik palunya masih di tangan sesudah membangun, tingkat: tingkat tiap alat, lihat tingkat.js }. Hanya pegang dan tingkat yang berarti setelah gamenya ditutup.
// Membangun kandang tidak perlu memilih palu dulu. Palunya keluar sendiri waktu ada bangunan yang belum jadi, seperti gembor.
import * as U from '../ruang.js'; import { ALAM, ALAT, BARANG, JALAN, TINGKAT } from '../angka.js'; import { AIR, diDermaga } from '../peta.js'; import * as Alam from '../alam/aturan.js'; import * as Hias from '../hias/aturan.js'; import * as Denah from '../ternak/kandang.js'; import * as Kebun from '../kebun/aturan.js'; import * as Ternak from '../ternak/aturan.js'; import { semangat } from '../masakan/aturan.js'; import * as Tingkat from './tingkat.js'; import * as Bulan from '../bulan/aturan.js';
const { jarak, titik, menuju } = U, { max } = Math;
/** Urut seperti di layar. Gembor tidak ada di sini, karena keluar sendiri waktu ada tanaman yang haus. */
export const JENIS = ['cangkul', 'kapak', 'beliung', 'palu', 'joran'];
/** Isi tombol besar untuk tiap alat yang diayunkan. Cangkul diurus kebun/aturan.js, dan joran membuka kegiatan memancing. */
export const KERJA = { kapak: 'tebang', beliung: 'pecah', palu: 'bongkar' };
export const awal = () => ({ pegang: '', nganggur: 0, t: 0, ke: 0, kunci: '', sesi: '', antre: false, pinjam: 0, tingkat: Tingkat.awal() });
export function rapikan(a) { Object.assign(a, { ...awal(), pegang: JENIS.includes(a.pegang) ? a.pegang : '', tingkat: Tingkat.rapikan(a.tingkat) }); return a; }
const diam = (a) => Object.assign(a, { t: 0, ke: 0, kunci: '', sesi: '', antre: false });
/** Mengambil satu alat dari tas, atau menyimpan semuanya kalau ''. sendiri: disimpan karena lama tidak dipakai. */
export function pegang(s, j, kabar, sendiri = false) { const a = s.alat; if (a.pegang === j || (j && !JENIS.includes(j))) return false; diam(a); a.pinjam = 0; a.pegang = j; a.nganggur = 0; kabar('pegangAlat', { alat: j, sendiri }); return true; }

/* Di bulan tidak ada kandang yang sedang dibangun, walau letaknya kebetulan sama. */
const bangunan = (s) => (s.bulan.di ? null : Ternak.bangunanDekat(s));
/* Sasaran di sekitar orangnya: { jenis, sesi, kunci, n, r, pukul, muda: sisa hari kalau pohonnya masih kecil, butuh: tingkat beliung yang kurang, apa: benda aslinya }. */
const DEKAT = 0.985, kuncinya = (n) => n.join(), tepi = (s, n, r) => max(0, jarak(s.orang.n, n) - r - JALAN.badan);
function semua(s) {
  const o = s.orang.n, h = [], tambah = (x) => { x.d ??= tepi(s, x.n, x.r); h.push(x); }, kali = (j, n) => Tingkat.pukulan(s, j, n);
  if (s.bulan.di) { if (s.alat.pegang === 'beliung') for (const b of s.bulan.batu) if (titik(b.n, o) > DEKAT) { const q = Bulan.isiBatu(s, b); tambah({ jenis: 'batuBulan', sesi: 'batu', kunci: kuncinya(b.n), n: b.n, r: b.r * 0.9, pukul: q.pukul, butuh: q.keras ? q.butuh : 0, j: b.j, apa: b }); } return h; }
  if (s.alat.pegang === 'kapak') {
    for (const p of Alam.pohon(s)) { if (titik(p.n, o) < DEKAT) continue; const k = Alam.besarnya(s, p); if (k > 0) tambah({ jenis: 'pohon', sesi: 'pohon', kunci: p.id, n: p.n, r: p.r, pukul: kali('kapak', ALAM.pohon[p.j].pukul), muda: k < 1 ? Alam.sisaHari(s, p) : 0, j: p.j, apa: p }); }
    for (const t of s.hias.taruh) { if (!ALAM.pohon[t.j] || titik(t.n, o) < DEKAT) continue; const k = Hias.besarnya(s, t); if (t.tebang && !k) continue; tambah({ jenis: 'tanaman', sesi: 'pohon', kunci: kuncinya(t.n), n: t.n, r: BARANG[t.j].r, pukul: kali('kapak', ALAM.pohon[t.j].pukul), muda: k < 1 ? BARANG[t.j].tumbuh - (s.hari - t.hari) : 0, j: t.j, apa: t }); }
  } else if (s.alat.pegang === 'beliung') { for (const b of s.alam.batu) if (titik(b.n, o) > DEKAT) tambah({ jenis: 'batu', sesi: 'batu', kunci: kuncinya(b.n), n: b.n, r: b.r * 0.9, pukul: kali('beliung', Alam.isiBatu(b).pukul), apa: b }); }
  else if (s.alat.pegang === 'palu') {
    for (const t of s.hias.taruh) { if (titik(t.n, o) < DEKAT || Hias.berisi(s, t)) continue; const B = BARANG[t.j], K = B.ternak ? Denah.bangunan(t, o) : null, L = K ? [] : Hias.lingkaran(t.j, t.n, t.a); tambah({ jenis: 'hias', sesi: 'barang', kunci: kuncinya(t.n), n: K ? K.n : t.n, r: K ? 0.3 : Hias.lebar(t.j), pukul: kali('palu', B.jeda ? 1 : K || t.j === 'saung' || t.j === 'gapura' ? 3 : 2), j: t.j, apa: t, d: K ? max(0, K.d - JALAN.badan) : Math.min(...L.map((c) => tepi(s, c.n, c.r))) }); }
    for (const p of Alam.pohon(s)) if (titik(p.n, o) > DEKAT && !Alam.besarnya(s, p)) tambah({ jenis: 'tunggul', sesi: 'barang', kunci: p.id, n: p.n, r: p.r, pukul: kali('palu', 2), j: p.j, apa: p });
    for (const b of s.musim.boneka) if (titik(b.n, o) > DEKAT) tambah({ jenis: 'boneka', sesi: 'barang', kunci: kuncinya(b.n), n: b.n, r: 0.3, pukul: kali('palu', 2), apa: b });
    const p = Kebun.injak(s); if (p) tambah({ jenis: 'petak', sesi: p.j ? 'tumbuhan' : 'lahan', kunci: (p.j ? 't' : 'l') + kuncinya(p.n), n: p.n, a: p.a, r: 0.4, pukul: kali('palu', 2), j: p.j, apa: p, d: 0.16 });
  } return h;
}
/** Yang akan kena kalau alatnya diayunkan sekarang, atau null. Yang ada di depan orangnya didahulukan. */
export function sasaran(s) {
  if (!KERJA[s.alat.pegang] || s.giring || bangunan(s)) return null; let b = null, nilai = 1e9; for (const x of semua(s)) { if (x.d > ALAT.raih) continue; const k = x.jenis === 'petak' ? x.d : x.d - 0.3 * titik(s.orang.hadap, menuju(s.orang.n, x.n)) - (x.kunci === s.alat.kunci ? 0.12 : 0) + (x.butuh ? 0.6 : 0); if (k < nilai) { nilai = k; b = x; } } return b;
}
/** Isi tombol besarnya, atau null kalau tidak ada yang bisa dikerjakan alatnya di sini. */
export const aksi = (s) => { if (!s.giring && (s.alat.sesi === 'bangun' && s.alat.t > 0 || bangunan(s))) return 'bangun'; const k = KERJA[s.alat.pegang]; return k && !s.giring && (s.alat.t > 0 || sasaran(s)) ? k : null; };
/** Alat yang kelihatan di tangannya: yang dipilih dari tas, atau palu yang keluar sendiri waktu membangun. */
export const ditangan = (s) => (s.alat.pinjam > 0 || (s.alat.sesi === 'bangun' && s.alat.t > 0) ? 'palu' : s.alat.pegang);
/** Berdiri di tepi danau, sendang air terjun, telaga, atau laguna sambil memegang joran. */
const BERIKAN = [AIR.danau, AIR.sendang, AIR.telaga, AIR.laguna]; export const diTepi = (s) => s.alat.pegang === 'joran' && !s.giring && (BERIKAN.some((a) => jarak(s.orang.n, a.n) < a.r + ALAT.tepi) || !!diDermaga(s.orang.n));

/* Waktu mengayun, orangnya berputar ke arah sasarannya. Yang diinjak tidak perlu dilihat. */
function menoleh(s, dt) { const q = s.alat.sesi === 'bangun' ? bangunan(s) : semua(s).find((x) => x.kunci === s.alat.kunci), o = s.orang; if (!q || q.jenis === 'petak' || jarak(o.n, q.n) < 0.05) return; o.hadap = U.satukan(U.rebahkan(U.putar(o.hadap, o.n, U.sudut(o.hadap, menuju(o.n, q.n), o.n) * (1 - Math.exp(-16 * dt))), o.n)); }

/** Satu langkah. Ayunan yang sudah mulai selalu selesai, jadi ketukan yang sangat singkat pun dihitung. Selama ditahan, ayunannya berulang untuk sasaran sejenis: mencabut tanaman tidak langsung ikut meratakan lahannya. A: isi tombol besar sebelum orangnya bergeser. */
export function maju(s, m, A, dt, kabar) {
  const a = s.alat; if (typeof m.alat === 'string') pegang(s, m.alat, kabar); if (membangun(s, m, A, dt, kabar) || !a.pegang) return; const kerja = KERJA[a.pegang]; if (!m.tahan) a.sesi = '';
  if (s.bulan.di) a.nganggur = 0; if (!kerja) { a.nganggur = (a.pegang === 'cangkul' && s.garap) || (a.pegang === 'joran' && diTepi(s)) ? 0 : a.nganggur + dt; if (a.nganggur > ALAT.simpan) pegang(s, '', kabar, true); return; }
  if (s.giring) { diam(a); a.nganggur += dt; return; }
  if (a.t > 0) { if (!m.x && !m.y) menoleh(s, dt); s.sedang = kerja; const dulu = a.t; a.t += dt * semangat(s); a.nganggur = 0; if (m.tekan) a.antre = true; if (dulu < ALAT.kena && a.t >= ALAT.kena) kena(s, kabar); if (a.t < ALAT.ayun) return; a.t = 0; }
  if (s.garap && s.garap !== 'usai') return; const tekan = (m.tekan && A === kerja) || a.antre, q = tekan || (m.tahan && a.sesi) ? sasaran(s) : null; a.antre = false;
  if (q && (tekan || q.sesi === a.sesi)) { if (q.muda) { if (tekan) kabar('masihKecil', { sisa: q.muda, j: q.j, n: q.n }); a.sesi = ''; return; } if (a.kunci !== q.kunci) { a.kunci = q.kunci; a.ke = 0; } a.sesi = q.sesi; a.t = 1e-6; s.sedang = kerja; kabar('ayun', { alat: a.pegang, n: q.n }); }
  else if ((a.nganggur += dt) > ALAT.simpan) pegang(s, '', kabar, true);
}
/** Mendirikan kandang. Selama tombolnya ditahan, ketukannya berulang sampai jadi, lalu berhenti. Sesudahnya tombolnya harus ditekan lagi, supaya tidak langsung membuka yang lain. */
function membangun(s, m, A, dt, kabar) {
  const a = s.alat, sendiri = a.sesi === 'bangun'; a.pinjam = max(0, a.pinjam - dt); if (a.sesi && !sendiri) return false; if (sendiri && s.giring) { diam(a); return false; }
  if (sendiri && a.t > 0) { if (!m.x && !m.y) menoleh(s, dt); s.sedang = 'bangun'; const dulu = a.t; a.t += dt * semangat(s); a.nganggur = 0; a.pinjam = 1.2; if (m.tekan) a.antre = true; if (dulu < ALAT.kena && a.t >= ALAT.kena) { const q = bangunan(s); if (q) { const { t, n } = q, r = Ternak.ketok(s, t, TINGKAT.ketuk[Tingkat.tingkat(s, 'palu')]); kabar('ketok', { n, j: t.j, t, ...r }); if (r.jadi) { a.kunci = 'usai'; kabar('kandangJadi', { n: t.n, j: t.j, t }); } } } if (a.t < ALAT.ayun) return true; a.t = 0; }
  const tekan = (m.tekan && A === 'bangun') || (sendiri && a.antre), q = a.kunci !== 'usai' && (tekan || (sendiri && m.tahan)) ? bangunan(s) : null; if (sendiri || q) a.antre = false; if (!q) { if (sendiri && !(m.tahan && a.kunci === 'usai')) diam(a); return sendiri; }
  Object.assign(a, { sesi: 'bangun', kunci: '', t: 1e-6, pinjam: 1.2 }); s.sedang = 'bangun'; kabar('ayun', { alat: 'palu', n: q.n }); return true;
}
/** Ayunannya mengenai sasaran. Kalau itu pukulan terakhir, bendanya roboh, pecah, atau masuk tas. */
function kena(s, kabar) {
  const a = s.alat, q = semua(s).find((x) => x.kunci === a.kunci); if (!q) { a.ke = 0; a.kunci = ''; return; } if (q.butuh) { a.ke = 0; a.sesi = ''; a.antre = false; kabar('keras', { n: q.n, r: q.r, j: q.j, butuh: q.butuh }); return; } a.ke++; const { n, r, j, jenis, pukul } = q; kabar('pukul', { alat: a.pegang, kena: jenis, j, n, r, ke: a.ke, dari: pukul, apa: q.apa, tingkat: Tingkat.tingkat(s, a.pegang) }); if (a.ke < pukul) return; a.ke = 0; a.kunci = '';
  const beri = (dapat) => { for (const k in dapat) s.tas[k] = (s.tas[k] || 0) + dapat[k]; return dapat; }, lebih = (dapat, k, j) => { if (dapat?.[k]) dapat[k] += Tingkat.lebih(s, j); return dapat; }, dari = s.orang.n;
  if (jenis === 'batuBulan') { const kucing = !!q.apa.lebih, dapat = beri(Bulan.pecah(s, q.apa)); s.catatan.tambang++; kabar('batuPecah', { n, r, j, dapat, kucing, bulan: true }); }
  else if (jenis === 'pohon') { const dapat = beri(lebih(Alam.tebang(s, q.apa), 'kayu', 'kapak')); s.catatan.tebang++; kabar('tumbang', { n, j, dari, skala: q.apa.skala, putar: q.apa.putar, dapat, sisa: ALAM.pohon[j].hari }); }
  else if (jenis === 'tanaman') { const dapat = beri(lebih(Hias.tebang(s, q.apa), 'kayu', 'kapak')); s.catatan.tebang++; kabar('tumbang', { n, j, dari, skala: 1, putar: q.apa.a, milik: true, dapat, sisa: BARANG[j].tumbuh }); }
  else if (jenis === 'batu') { const dapat = beri(lebih(Alam.pecah(s, q.apa), 'batu', 'beliung')); s.catatan.pecah++; kabar('batuPecah', { n, r, dapat }); }
  else { s.catatan.bongkar++; if (jenis === 'petak') { const { j: isi } = q.apa; if (isi) Kebun.cabutTanaman(s, q.apa); else Kebun.ratakan(s, q.apa); kabar(isi ? 'cabutTanaman' : 'ratakan', { letak: n, a: q.a, j: isi, palu: true }); return; }
    let dapat = {}; if (jenis === 'hias') Hias.masukGudang(s, q.apa); else if (jenis === 'tunggul') dapat = beri(Alam.cabut(s, q.apa)); else s.musim.boneka.splice(s.musim.boneka.indexOf(q.apa), 1); kabar('bongkar', { apa: jenis, j, n, r, dapat }); }
}
