// Orang tiruan yang membuat sambal, kopi, sate, dan jagung bakar, untuk tes dan memotret. Dia hanya memakai gerakan yang juga bisa dilakukan jari.
import * as Kopi from '../src/kopi/aturan.js'; import * as Sambal from '../src/sambal/aturan.js'; import * as Sate from '../src/sate/aturan.js'; import * as Jagung from '../src/jagung/aturan.js'; const { sin, cos, min, max, abs, hypot, PI } = Math, TAU = PI * 2;
export const ATURAN = { kopi: Kopi, sambal: Sambal, sate: Sate, jagung: Jagung };
/** reaksi: detik sebelum bereaksi. laju: secepat apa jarinya. goyah: seberapa sering meleset. sabar: menunggu sampai benar-benar pas. bengong: hampir tidak berbuat apa-apa waktu memasak. */
export const SIFAT = {
  rapi: { reaksi: 0.3, laju: 1, goyah: 0, sabar: 1 }, biasa: { reaksi: 0.55, laju: 0.8, goyah: 0.35, sabar: 0.8 }, pelan: { reaksi: 1.2, laju: 0.5, goyah: 0.3, sabar: 1 },
  nekat: { reaksi: 0.2, laju: 1.9, goyah: 0.6, sabar: 0.4 }, ceroboh: { reaksi: 0.9, laju: 0.65, goyah: 1, sabar: 0 }, bengong: { reaksi: 1, laju: 0.6, goyah: 0.5, sabar: 1, bengong: true },
};
function otak(sifat, benih) { let r = benih * 7919 + 3, lama = 0, sar = ''; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646; for (let i = 0; i < 4; i++) acak(); const o = { ...sifat, laju: sifat.laju * (0.85 + 0.3 * acak()), reaksi: sifat.reaksi * (0.7 + 0.8 * acak()), goyah: sifat.goyah * (0.5 + 1.1 * acak()), t: 0, acak, ingat: {}, baru(s) { o.t += 1 / 60; if (s !== sar) { sar = s; lama = 0; o.ingat = {}; } lama += 1 / 60; return (o.lama = lama); }, get sadar() { return lama > o.reaksi; } }; return o; }
/* Tiap resep: (otak, keadaan, saran, masukan). */
const CARA = {
  kopi(o, k, s, m) {
    if (k.langkah === 'sangrai') { if (o.bengong && k.t > 2) return; const awal = o.sabar < 0.3 ? 0.68 : 0.88 + 0.12 * o.sabar - 0.1 * o.goyah * (1 - o.sabar); if (k.matang >= awal && (o.lama > o.reaksi || s !== 'angkat') && !k.beres) { o.tunda = (o.tunda || 0) + 1 / 60; if (o.tunda > o.reaksi + o.goyah * 0.5) { m.angkat = o.t % 0.6 < 1 / 50; return; } } const a = o.t * 3.4 * o.laju, r2 = 0.26 + 0.24 * sin(o.t * 1.3 * o.laju); if (k.lama > o.reaksi + 0.4 && !(o.goyah > 0.8 && o.t % 5 < 2.2)) m.sendok = { x: cos(a) * r2, z: sin(a) * r2 }; }
    else if (k.langkah === 'tumbuk') { const A = k.alu, mau = 0.52 + (o.acak() - 0.5) * 0.02 + 0.5 * o.goyah * sin(A.kali * 2.7); if (k.lama > 0.5 + o.reaksi && A.t > max(0.16, mau / (o.laju > 1.5 ? 1.7 : 1)) && !k.beres) m.alu = true; }
    else if (k.langkah === 'seduh') { const [a] = Kopi.SEDUH.garis, penuh = k.isi + k.buih * Kopi.SEDUH.tinggi; if (k.lama > o.reaksi + 0.4 && k.isi < a + 0.05 - o.goyah * 0.03) { if (penuh > 0.93 + 0.1 * o.goyah) o.ingat.reda = true; if (k.buih < 0.3) o.ingat.reda = false; if (o.sabar < 0.5 || !o.ingat.reda) m.air = true; } }
    else if (k.langkah === 'aduk') { if (k.lama > o.reaksi + 0.4) m.aduk = (11 * o.laju) / 60; } else if (k.langkah === 'tutup' && k.lama > o.reaksi + 0.4) m.tutup = true;
  },
  sambal(o, k, s, m) {
    if (k.langkah === 'petik') { const i = k.cabai.findIndex((c) => !c.copot); if (i !== o.i) { o.i = i; o.mulai = o.t; } const u = (o.t - o.mulai - o.reaksi * 0.6) * 2.6 * o.laju; if (i >= 0 && u > 0) m.tarik = { i, nilai: u % 1.8 }; }
    else if (k.langkah === 'ulek') { if (o.bengong && k.lama > 3) return; if (k.lama < o.reaksi + 0.3 || (k.pedih > 0 && o.goyah < 0.5)) return; const q = k.isi.filter((q) => q.halus < 0.95).sort((a, b) => a.halus - b.halus)[0]; if (q) { const a = o.t * 11 * o.laju; m.ulek = { x: q.x + cos(a) * 0.17, z: q.z + sin(a) * 0.17 }; } }
    else if (k.langkah === 'bumbui') { const h = k.cicip.hasil; if (!h || k.cicip.t || k.beres) { o.tabur = null; return; } if (!o.tabur) { if (k.cicip.tunggu) return; o.tabur = { j: Sambal.obatnya(k, h), t: 0, lama: h.kurang ? (h.jauh + 0.11) / Sambal.CICIP.laju * (1 + 0.55 * o.goyah * (o.acak() - 0.35) * 2) : 0.4 }; } const T = o.tabur; T.t += 1 / 60; if (T.t > o.reaksi && T.t < o.reaksi + T.lama) m.tabur = T.j; else if (T.t > o.reaksi + T.lama + 0.1) o.tabur = k.cicip.tunggu ? T : null; if (o.sabar < 0.2 && k.catatan.cicip >= 2) m.cukup = true; }
  },
  sate(o, k, s, m) {
    if (k.langkah === 'tusuk') { const i = Sate.kini(k), q = k.tusuk[i]; if (!q) return; if (i !== o.i) { o.i = i; o.mulai = o.t; o.salah = q.daging.map(() => (o.acak() - 0.5) * 0.36 * o.goyah); } if (o.t - o.mulai < o.reaksi * 0.7) return; const z = q.kena < Sate.TUSUK.isi ? q.daging[q.kena] + (q.mental ? 0 : o.salah[q.kena]) : 0; o.x = min(Sate.TUSUK.ujung, max(q.x, (o.x > q.x + 0.4 ? q.x : o.x ?? -9)) + 2.6 * o.laju / 60); m.tusuk = { x: max(q.x + 0.06 * o.laju, o.x), z }; }
    else if (k.langkah === 'bakar') {
      if (o.bengong && k.t > 6) return; if (k.lama < 0.6 + o.reaksi || k.beres) return; if (s === 'kipas' || o.kipas > 0) { o.kipas = s === 'kipas' ? 1.2 : o.kipas - 1 / 60; m.kipas = 0.5 * sin(o.t * 2.3 * TAU * min(1.2, o.laju)); return; }
      if (o.laju > 1.5 && k.lama % 4 < 1.2) { m.kipas = 0.5 * sin(o.t * 3 * TAU); return; } if (k.siap && o.lama > o.reaksi) { m.tarik = 1; return; } if (o.sabar === 0 && k.lama > 16) { m.tarik = 1; return; } if (s === 'celup' && o.lama > o.reaksi) { m.celup = true; return; } const G = k.sate.map((q, i) => (Sate.perluBalik(k, q) ? i : -1)).filter((i) => i >= 0); if (G.length) { o.g = (o.g || 0) + 1 / 60; if (o.g > o.reaksi + o.goyah * 1.4) { m.gulir = o.goyah > 0.8 ? [0, 1, 2, 3] : [G[0]]; if (G.length === 1 || o.goyah > 0.8) o.g = 0; } } else o.g = 0;
    } else if (k.langkah === 'siram' && k.lama > 0.6 + o.reaksi) { const t = k.lama - 0.6 - o.reaksi, u = min(1, t * 0.17 * o.laju * 1.3); m.siram = { x: -0.95 + 1.9 * u, z: 0.44 * sin(t * 9 * min(1.3, o.laju)) }; if (u >= 1) { m.siram = { x: 0.95 * sin(t * 2.4), z: 0.44 * sin(t * 9) }; if (o.sabar < 0.9) m.cukup = true; } }
  },
  jagung(o, k, s, m) {
    if (k.langkah === 'kupas') { const i = k.kulit.findIndex((v) => v < Jagung.KUPAS); if (i !== o.i) { o.i = i; o.mulai = o.t; } const u = (o.t - o.mulai - o.reaksi * 0.5) * 1.9 * o.laju; if (i >= 0 && u > 0) m.kupas = { i, nilai: u % 1.6 }; } else if (k.langkah === 'rambut') { if (k.lama > o.reaksi) m.gosok = { x: 0.48 * sin(o.t * 7 * o.laju) }; }
    else if (k.langkah === 'bakar') { if (k.lama < 0.5 + o.reaksi) return; if (o.bengong) return; if ((k.siap && o.lama > o.reaksi) || (o.sabar < 0.2 && k.lama > 9)) { m.tarik = 1; return; } const u = o.t % (0.9 / o.laju), jeda = o.goyah * 0.55; if (u < 0.3) m.putar = ((2.6 + 1.2 * o.laju) * (1 - jeda * 0.6)) / 60; else if (o.goyah > 0.8 && k.lama % 6 > 3.5) m.putar = 0; }
    else if (k.langkah === 'pilih') { if (k.lama > 0.6 + o.reaksi) m.pilih = Math.floor(o.acak() * 3); } else if (k.langkah === 'oles' && k.lama > 0.4 + o.reaksi) { m.kuas = { x: 0.46 * sin(o.t * 5.2 * o.laju) }; if (o.sabar < 0.2 && k.lama > 4) m.cukup = true; }
  },
};
/** Menggerakkan satu resep. Mengembalikan fungsi (keadaan) yang menghasilkan masukan aturannya. */
export function juru(resep, sifat = 'rapi', benih = 3) { const o = otak(typeof sifat === 'string' ? SIFAT[sifat] : sifat, benih), A = ATURAN[resep], cara = CARA[resep]; return (k) => { const m = {}, s = A.saran(k); o.baru(s); cara(o, k, s, m); return m; }; }
/** Satu kali membuat sampai selesai. */
export function membuat(resep, sifat = 'rapi', benih = 1, bekal = {}, batas = 150) { const A = ATURAN[resep], k = A.mulai(benih, bekal), p = juru(resep, sifat, benih), kabar = [], langkah = {}; let n = 0; while (!k.selesai && n++ < batas * 60) { A.maju(k, p(k)); langkah[k.langkah] = (langkah[k.langkah] || 0) + 1 / 60; kabar.push(...k.kabar); k.kabar.length = 0; } return { k, kabar, langkah, hasil: A.hasil(k), detik: k.catatan.lama }; }
/** Bekal yang berganti-ganti, supaya semua pilihannya ikut dites. */
export const BEKAL = { kopi: [{}, { tambah: ['jahe'] }, { tambah: ['susu'] }], sambal: [{}, { tambah: ['tomat', 'limau'] }, { tambah: ['bawang', 'kacang', 'tomat'] }], sate: [{ daging: 'dagingAyam' }, { daging: 'dagingKambing', kacang: true }, { daging: 'dagingSapi' }], jagung: [{}] };
