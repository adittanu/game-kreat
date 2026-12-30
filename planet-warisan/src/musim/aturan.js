// Aturan musim, terpisah dari tampilan. Musimnya dihitung dari harinya, jadi tidak perlu disimpan. Yang disimpan hanya isinya:
// s.musim = { siap: hari terakhir isinya disiapkan, kembang: [{ n, w }], kasih: hari terakhir tiap tetangga dikasih kembang, hitung: berapa kali tiap hal pernah didapat, layang, pelangi, bola: [{ n, r }], boneka: [{ n, r, hari }] }.
import * as U from '../ruang.js'; import { AWAN, HARI, JALAN, JEMURAN, KOLAM, MUSIM, TANAMAN, WARGA } from '../angka.js'; import { semua as semuaWarga } from '../tetangga/letak.js'; import { HALAMAN, HALANGAN, TETANGGA } from '../peta.js'; import * as Hias from '../hias/aturan.js'; import * as Alam from '../alam/aturan.js';
const { jarak, geser, menuju, kali, tambah, rangka, jepit } = U, { min, max, floor, sin, cos, PI, abs } = Math;
export const URUT = ['kembang', 'kemarau', 'hujan', 'salju'];
/** Musim di satu hari, dan musim yang sedang berjalan. */
export const diHari = (hari) => URUT[floor((hari - 1) / MUSIM.hari) % URUT.length], kini = (s) => diHari(s.hari), baruGanti = (s) => s.hari > 1 && (s.hari - 1) % MUSIM.hari === 0;
/** Sisa harinya, termasuk hari ini. */
export const sisa = (s) => MUSIM.hari - ((s.hari - 1) % MUSIM.hari), berikut = (s) => diHari(s.hari + sisa(s));
/** Detik ke berapa hari ini. tMusim dipakai foto, yang bisa meminjam cahaya jam lain. */
const detik = (s) => jepit((s.tMusim ?? s.t) - (s.hari - 1) * HARI, 0, HARI), halus = (x) => { const k = jepit(x, 0, 1); return k * k * (3 - 2 * k); };
/** Seberapa kuat tiap musim terasa, 0 sampai 1. Berpindah pelan-pelan di pagi pertama musim yang baru. */
export function suasana(s) { const h = { kembang: 0, kemarau: 0, hujan: 0, salju: 0 }, k = baruGanti(s) ? halus(detik(s) / (MUSIM.pindah * HARI)) : 1; h[kini(s)] += k; if (k < 1) h[diHari(s.hari - 1)] += 1 - k; return h; }

/* Hujan pagi. Mulainya dihitung dari harinya, dan selalu selesai sebelum pemain boleh tidur. */
const mulaiHujan = (hari) => MUSIM.hujan.mulai + ((hari * 7) % 5);
/** Seberapa deras hujannya sekarang, 0 sampai 1. */
export function deras(s) { if (kini(s) !== 'hujan') return 0; const d = detik(s) - mulaiHujan(s.hari); return halus(d / 3) * halus((MUSIM.hujan.lama - d) / 4); }
/** Hujan hari ini belum selesai. */
export const belumReda = (s) => kini(s) === 'hujan' && detik(s) < mulaiHujan(s.hari) + MUSIM.hujan.lama;
export const beku = (s) => kini(s) === 'salju', jatahKolam = (s) => (kini(s) === 'kemarau' ? MUSIM.kolam : KOLAM.jatah), hangat = (s) => (beku(s) ? MUSIM.hangat : 0);
/** Jemuran di musim kemarau lebih tahan air dan lebih cepat kering. */
export const jemuran = (s) => (kini(s) === 'kemarau' ? { ...JEMURAN, ...MUSIM.jemuran } : JEMURAN);
export const kebanjiran = (s) => s.petak.filter((p) => p.banjir > 0).length;

const kosong = () => ({ layang: { hari: 0, t: 0, a: 0, c: [...TETANGGA[0]], n: [...TETANGGA[0]] }, pelangi: { hari: 0, t: 0, n: [...TETANGGA[0]], m: [...TETANGGA[0]] } });
export const awal = () => ({ siap: 1, kembang: [], kasih: TETANGGA.map(() => 0), hitung: { kembang: 0, layang: 0, pelangi: 0, boneka: 0 }, bola: [], boneka: [], banjir: 0, ...kosong() });
const angka = Number.isFinite, arahBenar = (n) => Array.isArray(n) && n.length === 3 && n.every(angka) && U.panjang(n) > 0.5;
/** Simpanan yang dibaca dari HP dibersihkan. Planet dari sebelum ada musim langsung mendapat isi musimnya. */
export function rapikan(s) {
  const m = s.musim, benar = (d, r) => d.filter((x) => x && arahBenar(x.n) && (!r || (angka(x.r) && x.r > 0))).map((x) => ({ ...x, n: abs(U.panjang(x.n) - 1) < 1e-3 ? x.n : U.satukan(x.n) }));
  m.kembang = benar(m.kembang).slice(0, 20); m.bola = benar(m.bola, true).slice(0, 4); m.boneka = benar(m.boneka, true).slice(0, MUSIM.boneka.batas);
  for (const k of ['c', 'n']) if (!arahBenar(m.layang[k])) m.layang = kosong().layang; for (const k of ['n', 'm']) if (!arahBenar(m.pelangi[k])) m.pelangi = kosong().pelangi; if (m.siap !== s.hari) siapkan(s); return m;
}

const acak = (s) => { s.benih = (s.benih * 16807) % 2147483647; return (s.benih - 1) / 2147483646; }, antara = (s, [a, b]) => a + (b - a) * acak(s), ke = (n, a) => { const r = rangka(n); return tambah(kali(r.kanan, cos(a)), r.bawah, sin(a)); };
const TEBAR = ['rumah', 'sawah', 'kolam', 'warung', 'ronda', 'padang', 'kebun', 'kandang', 'danau', 'bukit', 'pantai', 'teh', 'telaga', 'savana', 'curug'];
/** Tempat kosong yang bisa didatangi, dicari acak di sekitar n. Mengembalikan null kalau tidak ketemu. */
function tempat(s, n, [dekat, jauh], barang = 'melati', boleh = () => true) { for (let i = 0; i < 24; i++) { const q = geser(n, ke(n, acak(s) * 2 * PI), antara(s, [dekat, jauh])); if (!Hias.halangan(s, barang, q) && boleh(q)) return q; } return null; }
/** Isi musim untuk hari ini: kembang liar, bola salju, dan membersihkan yang sudah lewat musimnya. Dipanggil tiap pergantian hari. */
export function siapkan(s) {
  const m = s.musim, musim = kini(s); m.siap = s.hari; Object.assign(m, kosong()); m.banjir = 0; for (const p of s.petak) p.banjir = 0; if (musim !== 'kembang') m.kembang = []; if (musim !== 'salju') { m.bola = []; m.boneka = []; }
  if (musim === 'kembang') {
    const K = MUSIM.kembang, tanam = (n, jauh) => { if (m.kembang.length >= K.batas) return; const q = n && tempat(s, n, jauh, 'melati', (q) => m.kembang.every((x) => jarak(x.n, q) > 0.8)); if (q) m.kembang.push({ n: q, w: floor(acak(s) * 5) }); };
    // Sebagian tumbuh di dekat tanaman yang sudah besar, jadi planet yang ditanami lebih banyak kembangnya.
    const besar = s.hias.taruh.filter((t) => Hias.bertunas(t.j) && Hias.besarnya(s, t) >= 1); for (let i = 0; i < min(K.hias, besar.length); i++) tanam(besar[floor(acak(s) * besar.length)].n, [0.45, 1.3]); for (let i = 0; i < K.banyak; i++) tanam(HALAMAN[TEBAR[floor(acak(s) * TEBAR.length)]], [1.4, 3.6]);
  }
  if (musim === 'salju') while (m.bola.length < MUSIM.bola.banyak && m.boneka.length < MUSIM.boneka.batas) { const lain = m.bola[0], q = lain ? tempat(s, lain.n, [1.3, 2.8], 'gentong') : tempat(s, HALAMAN[acak(s) < 0.6 ? 'padang' : 'sawah'], [2.6, 4.4], 'gentong'); if (!q) break; m.bola.push({ n: q, r: MUSIM.bola.awal }); }
}
/** Memindahkan harinya ke tengah satu musim, untuk ?musim= dan tes. */
export function pindahKe(s, musim, detikKe = 34, hariKe = 2) { const i = max(0, URUT.indexOf(musim)), putaran = URUT.length * MUSIM.hari; s.hari = putaran + i * MUSIM.hari + hariKe; s.t = (s.hari - 1) * HARI + detikKe; s.kolam = jatahKolam(s); siapkan(s); return s; }

/* Satu langkah. Dipanggil dari maju() planet sesudah orang dan awannya bergerak. kabar(jenis, isi) memberi tahu tampilan. */
export function maju(s, dt, kabar) {
  const m = s.musim, musim = kini(s), o = s.orang, d = detik(s);
  if (musim === 'kembang') { const i = m.kembang.findIndex((k) => jarak(k.n, o.n) < MUSIM.kembang.raih); if (i >= 0) { const [{ n, w }] = m.kembang.splice(i, 1); s.tas.kembang = (s.tas.kembang || 0) + 1; m.hitung.kembang++; kabar('petikKembang', { n, w }); } }
  if (musim === 'kemarau') layangan(s, m, d, dt, kabar);
  if (musim === 'hujan') {
    const k = deras(s), dulu = d - dt - mulaiHujan(s.hari); if (d > mulaiHujan(s.hari) && dulu <= 0) kabar('mulaiHujan');
    if (k > 0) { for (const p of s.petak) if (p.basah < 1) { p.basah = min(1, p.basah + (k * dt) / MUSIM.hujan.basah); if (p.basah >= 1) p.layu = false; } s.kolam = min(KOLAM.jatah, s.kolam + (k * dt * KOLAM.jatah) / MUSIM.hujan.basah); for (const j of s.jemuran) j.basah = 0; }
    if (!belumReda(s) && m.banjir !== s.hari) reda(s, m, kabar); if (m.pelangi.t > 0) { const P = m.pelangi; P.t = max(0, P.t - dt); if (jarak(o.n, P.n) < MUSIM.pelangi.raih) { P.t = 0; m.hitung.pelangi++; s.uang += MUSIM.pelangi.uang; kabar('ujungPelangi', { n: P.n, jumlah: MUSIM.pelangi.uang }); } }
  }
  if (musim === 'salju') dorong(s, m, dt, kabar);
}
/** Sesudah hujan: beberapa petak yang berdekatan kebanjiran, dan pelangi muncul. Lengkungnya melintang di layar supaya kelihatan utuh. */
function reda(s, m, kabar) {
  m.banjir = s.hari; const boleh = s.petak.filter((p) => p.j && p.umur < TANAMAN[p.j].hari), pusat = boleh[floor(acak(s) * boleh.length)], kena = pusat ? boleh.map((p) => [jarak(p.n, pusat.n) * (0.6 + acak(s) * 0.8), p]).sort((a, b) => a[0] - b[0]).slice(0, MUSIM.banjir.petak).map((x) => x[1]) : []; for (const p of s.petak) p.basah = 1; for (const p of kena) p.banjir = 1;
  const n = tempat(s, s.orang.n, MUSIM.pelangi.jauh, 'gentong', (q) => q[1] > 0.1); if (n) { const x = acak(s), arah = (x < 0.5 ? 0 : PI) + (((x * 2) % 1) - 0.5) * 0.9; m.pelangi = { hari: s.hari, t: MUSIM.pelangi.lama, n, m: geser(n, ke(n, arah), 9) }; } kabar('hujanReda', { banjir: kena.length, pelangi: !!n });
}
/** Layangan putus sekali sehari, menunggu sampai pemain tidak sedang menarik awan. Dia terbang memutar di sekitar pemain, makin lama makin rendah, lalu tergeletak sebentar. */
function layangan(s, m, d, dt, kabar) {
  const L = MUSIM.layang; let l = m.layang; const mulai = L.mulai + ((s.hari * 5) % 11);
  if (l.hari !== s.hari) { if (d < mulai || (s.giring && d < L.paksa) || d > HARI - L.lama - 10) return; l = m.layang = { hari: s.hari, t: L.lama, a: acak(s) * 2 * PI, c: [...s.orang.n], n: s.orang.n }; l.n = diUdara(l); kabar('layanganPutus', { n: l.n }); }
  if (l.t <= 0) return; l.t = max(0, l.t - dt); if (l.t > L.jatuh) { l.a += (L.laju / L.jauh) * dt; l.n = diUdara(l); if (l.t - dt <= L.jatuh) l.n = Hias.halangan(s, 'gentong', l.n) ? Hias.cariTempat(s, 'gentong', l.n) : l.n; }
  if (jarak(s.orang.n, l.n) < L.raih) { l.t = 0; m.hitung.layang++; s.uang += L.uang; kabar('dapatLayangan', { n: l.n, jumlah: L.uang }); } else if (!l.t) kabar('layanganHilang', { n: l.n });
}
const diUdara = (l) => geser(l.c, ke(l.c, l.a), MUSIM.layang.jauh + 0.7 * sin(l.a * 2.3));
/** Tinggi layangannya dari tanah. */
export const tinggiLayang = (l) => { const L = MUSIM.layang; return l.t > L.jatuh ? 0.9 + (1.5 * (l.t - L.jatuh)) / (L.lama - L.jatuh) : max(0.12, 0.9 - (L.jatuh - l.t) * 0.9); };

/* Bola salju. Yang tersentuh orang ikut terdorong dan membesar, dan pelan-pelan bergeser ke depan langkahnya supaya gampang diarahkan. Bola yang menyentuh bola lain ikut mendorongnya, jadi tidak pernah saling mengunci. Yang tersangkut di antara dua bangunan terkikis sampai muat lewat, dan yang sudah sekecil-kecilnya tapi masih tersangkut menggelinding ke tempat kosong terdekat. */
/** Benda yang keras untuk satu bola: bangunan, air, hiasan, dan boneka salju. Lahan boleh dilewati, dan tanamannya tidak apa-apa. */
const keras = (s, b) => [...HALANGAN, ...Alam.dekatnya(s, b.n), ...Hias.dekatnya(s, b.n), ...Hias.berpagar(s, b.n), ...padat(s), ...semuaWarga(s).map((n) => ({ n, r: WARGA.badan }))], terjepit = (s, b) => keras(s, b).filter((h) => jarak(b.n, h.n) < h.r + b.r * 0.9 + 0.02).length > 1;
function lurus(s, b) { for (let ulang = 0; ulang < 2; ulang++) { for (const h of keras(s, b)) { const d = jarak(b.n, h.n), r = h.r + b.r * 0.9; if (d < r && d > 1e-6) b.n = geser(h.n, menuju(h.n, b.n), r); }} }
function dorong(s, m, dt, kabar) {
  const B = MUSIM.bola, o = s.orang; if (!m.bola.length) return; if (s.hujan) for (const b of m.bola) if (jarak(b.n, s.awan.n) < AWAN.jejak) b.r = min(B.paling, b.r + B.hujan * dt);
  for (const b of m.bola) { const r = b.r + JALAN.badan * 0.8, d = jarak(o.n, b.n); if (d >= r) continue; let v = d > 1e-5 ? menuju(o.n, b.n) : o.hadap; if (o.jalan > 0.3) { const k = U.sudut(v, U.satukan(o.v), o.n); if (abs(k) < 1.1) v = U.putar(v, o.n, k * (1 - Math.exp(-B.lurus * dt))); } const lama = b.n; b.n = geser(o.n, v, r); lurus(s, b); const pindah = jarak(lama, b.n); const jepitan = terjepit(s, b); b.r = jepitan ? max(B.awal, b.r - B.kikis * dt) : min(B.paling, b.r + pindah * B.tumbuh); if (!jepitan) delete b.jepit; else if (b.r <= B.awal && (b.jepit = (b.jepit || 0) + dt) > 0.8) { b.n = Hias.cariTempat(s, 'gentong', b.n); delete b.jepit; } if (pindah > 0.004) kabar('dorong', { r: b.r, n: b.n }); const sisa = b.r + JALAN.badan * 0.8 - jarak(o.n, b.n); if (sisa > 0.01) o.n = geser(o.n, menuju(b.n, o.n), sisa); }
  if (m.bola.length < 2) return; const [p, q] = m.bola, d = jarak(p.n, q.n); if (d >= p.r + q.r) return;
  if (p.r >= B.jadi && q.r >= B.jadi && m.boneka.length < MUSIM.boneka.batas) { const besar = p.r >= q.r ? p : q, n = Hias.halangan(s, 'bambu', besar.n) ? Hias.cariTempat(s, 'bambu', besar.n) : besar.n; m.bola.splice(0, 2); m.boneka.push({ n: n.map((x) => Math.round(x * 1e5) / 1e5), r: Math.round(besar.r * 1000) / 1000, hari: s.hari }); m.hitung.boneka++; kabar('bonekaJadi', { n }); return; }
  // Yang lebih jauh dari orangnya yang terdorong.
  const [diam, geserlah] = jarak(o.n, p.n) <= jarak(o.n, q.n) ? [p, q] : [q, p], lama = geserlah.n; geserlah.n = geser(diam.n, d > 1e-5 ? menuju(diam.n, geserlah.n) : o.hadap, p.r + q.r); lurus(s, geserlah); geserlah.r = min(B.paling, geserlah.r + jarak(lama, geserlah.n) * B.tumbuh); const lebih = p.r + q.r - jarak(p.n, q.n); if (lebih > 0.01) diam.n = geser(diam.n, menuju(geserlah.n, diam.n), lebih);
}
/** Boneka salju tidak bisa ditembus orang. */
export const padat = (s) => s.musim.boneka.map((b) => ({ n: b.n, r: MUSIM.boneka.r }));

/* Yang dipakai aturan planet */
/** Awan menyedot air dari petak yang kebanjiran di bawahnya. Mengembalikan banyaknya air yang masuk. */
export function sedot(s, dt, kabar) { const a = s.awan; let masuk = 0; for (const [i, p] of s.petak.entries()) { if (!(p.banjir > 0) || jarak(p.n, a.n) > AWAN.jejak) continue; const b = min(p.banjir * MUSIM.banjir.air, MUSIM.banjir.sedot * dt, AWAN.muat - a.isi - masuk); if (b <= 0) break; masuk += b; p.banjir -= b / MUSIM.banjir.air; if (p.banjir < 0.02) { p.banjir = 0; kabar('surut', { i, letak: p.n, sisa: kebanjiran(s) }); } } a.isi += masuk; return masuk; }
/** Hujan awan yang jatuh ke petak kebanjiran mengisinya lagi. */
export const rendam = (p, k) => { if (p.banjir > 0) p.banjir = min(1, p.banjir + k); };
/** Tetangga yang mau dikasih kembang, atau -1. i: tetangga yang sedang didekati. */
export const mauKembang = (s, i) => i >= 0 && (s.tas.kembang || 0) > 0 && s.musim.kasih[i] !== s.hari;
export function kasihKembang(s, i) { if (!mauKembang(s, i)) return false; s.tas.kembang--; s.musim.kasih[i] = s.hari; s.suka[i]++; return true; }
/** Yang sayang dilewatkan sekarang, sampai pemain sudah hafal. */
export function ajakan(s) { const m = s.musim; if (m.layang.t > 0 && m.hitung.layang < MUSIM.layang.ajar) return { apa: 'layang', n: m.layang.n }; if (m.pelangi.t > 0 && m.hitung.pelangi < MUSIM.pelangi.ajar) return { apa: 'pelangi', n: m.pelangi.n }; return null; }
/** Pemainnya sedang asyik membesarkan bola pertamanya, jadi ajakan lain menunggu dulu. */
export const sedangDorong = (s) => !!ajakBola(s) && s.musim.bola.some((b) => b.r > MUSIM.bola.awal + 0.01 && jarak(b.n, s.orang.n) < 1.6);
/** Bola salju pertama: dorong yang masih kecil dulu, lalu pertemukan keduanya. */
export function ajakBola(s) { const m = s.musim, B = MUSIM.bola; if (!beku(s) || m.hitung.boneka || m.bola.length < 2) return null; const kecil = m.bola.filter((b) => b.r < B.jadi).sort((a, b) => b.r - a.r)[0]; return kecil ? { apa: 'bola', n: kecil.n } : { apa: 'temukan', n: m.bola[jarak(m.bola[0].n, s.orang.n) < jarak(m.bola[1].n, s.orang.n) ? 1 : 0].n }; }
