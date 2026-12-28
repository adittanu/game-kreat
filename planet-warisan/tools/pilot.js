// Orang tiruan untuk tes dan menimbang angka. Dia hanya memakai tuas dan tombol, sama seperti pemain. hati: seberapa hati-hati menghindari jemuran (0 sampai 1), penuh: seberapa penuh awannya diisi. pikir: berapa detik dia diam dulu tiap ganti pekerjaan.
import * as U from '../src/ruang.js'; import { AIR, BAKARAN, DAPUR, DERMAGA, GUNUNG, HALAMAN, HALANGAN, JAGA, JEMURAN3, LETAK_PETAK, PINTU, diDermaga } from '../src/peta.js'; import { AWAN, PADI } from '../src/angka.js'; import * as A from '../src/aturan.js'; import { menjaga } from './penjaga.js';
const { jarak, menuju, tambah, kali, satukan, rebahkan, titik, silang } = U;
// Titik hujan yang masuk akal: tepat di atas satu petak, atau di antara dua petak. Petak yang kena sudah dihitung di depan.
const TITIK = LETAK_PETAK.flatMap((p, i) => LETAK_PETAK.slice(i).filter((q) => jarak(p, q) <= 1.5).map((q) => { const n = satukan(tambah(p, q)); return { n, kena: LETAK_PETAK.flatMap((t, k) => (jarak(t, n) < AWAN.jejak * 0.9 ? [k] : [])) }; }));
// Jaring jalan: titik-titik merata di permukaan planet, dihubungkan dengan tetangganya. Jarak ke satu tujuan dihitung sekali lalu disimpan.
const DEKAT = Math.cos(1.15 / U.R), N = 4400, JARING = Array.from({ length: N }, (_, i) => { const y = 1 - (2 * (i + 0.5)) / N, a = i * 2.399963, r = Math.sqrt(1 - y * y); return [Math.cos(a) * r, y, Math.sin(a) * r]; }), TETANGGA = JARING.map((p) => JARING.flatMap((q, j) => { if (titik(p, q) < DEKAT) return []; const d = jarak(p, q); return d > 0 ? [[j, d]] : []; })), LUBANG = { orang: HALANGAN.map((h) => [h.n, h.r + 0.27]) }; LUBANG.awan = [...LUBANG.orang, [GUNUNG.n, 3.1]]; LUBANG.hindar = [...LUBANG.awan, ...JEMURAN3.map((j) => [j.n, 1.75])];
const BEBAS = Object.fromEntries(Object.entries(LUBANG).map(([k, l]) => [k, JARING.map((p) => l.every(([n, r]) => jarak(p, n) > r))])), simpan = new Map(), dekatnya = (n) => { let b = 0, k = -9; JARING.forEach((p, i) => { const t = titik(p, n); if (t > k) { k = t; b = i; } }); return b; };
// Ruas jalan yang menyerempet benda di tengahnya, walau kedua ujungnya bebas. Tanpa ini orangnya bisa mondar-mandir di depan satu tiang.
const TUTUP = Object.fromEntries(Object.entries(LUBANG).map(([k, l]) => { const buntu = new Set(); for (const [n, r] of l) { const batas = Math.cos((r + 1.2) / U.R); JARING.forEach((p, i) => { if (titik(p, n) < batas) return; for (const [j] of TETANGGA[i]) if ([0.25, 0.5, 0.75].some((e) => jarak(satukan(tambah(kali(p, 1 - e), JARING[j], e)), n) < r)) buntu.add(i * N + j); }); } return [k, buntu]; })), bisa = (cara, i, j) => BEBAS[cara][j] && !TUTUP[cara].has(i * N + j);
function medan(tuju, cara) { const kunci = cara + tuju; if (simpan.has(kunci)) return simpan.get(kunci); const D = new Float64Array(N).fill(1e9), tumpuk = [tuju]; D[tuju] = 0; for (let k = 0; k < tumpuk.length; k++) { const i = tumpuk[k]; for (const [j, d] of TETANGGA[i]) { const e = D[i] + d * (bisa(cara, i, j) ? 1 : 9); if (e < D[j] - 1e-6) { D[j] = e; tumpuk.push(j); } } } simpan.set(kunci, D); return D; }
const lurus = (a, b, cara) => [0.3, 0.6].every((k) => { const p = satukan(tambah(kali(a, 1 - k), b, k)); return LUBANG[cara].every(([n, r]) => jarak(p, n) > r - 0.04); });
// Simpul berikutnya di jaring. Yang pertama dicari dari letak orangnya, selanjutnya tinggal menuruni medan jaraknya, jadi dia tidak pernah bolak-balik.
function simpul(o, n, cara, kini) { const D = medan(dekatnya(n), cara); let b = -1, nilai = 1e9; const asal = kini >= 0 ? kini : dekatnya(o); for (const [j, d] of TETANGGA[asal]) { const e = D[j] + (kini >= 0 ? d : jarak(o, JARING[j])) * (kini >= 0 ? (bisa(cara, asal, j) ? 1 : 9) : BEBAS[cara][j] ? 1 : 9) + (kini >= 0 || lurus(o, JARING[j], cara) ? 0 : 6); if (e < nilai) { nilai = e; b = j; } } return b; }
const DARAT = U.letak(HALAMAN.danau, DERMAGA.x, 2.95);
export function pilot({ hati = 1, penuh = 1, gugup = 0, pikir = 0, benih = 3 } = {}) {
  let r = benih, mode = '', tengok = 0, sasaran = null, tahan = false, hitung = 0, lama = 0, arahnya = -1, mengisi = false, tepi = null, tunggu = 0, macet = 0, serong = 0, ulang = 0, belok = 1.7, mikir = 0; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  // Berjalan ke satu tempat lewat jalur terpendek yang tidak menabrak apa pun.
  const jalan = (s, n, cukup = 0.15) => {
    const o = s.orang.n, d = jarak(o, n), cara = s.giring ? (hati > 0.7 ? 'hindar' : 'awan') : 'orang'; if (d < cukup) return { x: 0, y: 0 };
    macet = s.orang.jalan < 0.4 ? macet + 1 : Math.max(0, macet - 1); // Kalau tersangkut lagi di tempat yang sama, menyamping lebih lama ke arah yang lain.
    if (macet > 45) { macet = 0; ulang = Math.min(6, ulang + 1); belok = -belok; serong = 20 + 20 * ulang; arahnya = -1; } if (ulang && serong < -240) ulang = 0; if (arahnya >= 0 && ++lama > 90) arahnya = -1;
    let ke = n; if (d > 1.2) { if (arahnya < 0 || jarak(o, JARING[arahnya]) < 0.3) { arahnya = simpul(o, n, cara, arahnya); lama = 0; } ke = JARING[arahnya]; } else arahnya = -1;
    let v = menuju(o, ke); if (serong-- > 0) v = U.putar(v, o, belok); const kanan = silang(s.kam, o), k = Math.min(1, d / 0.5 + 0.25), g = gugup * (acak() - 0.5); return { x: (titik(v, kanan) + g) * k, y: (titik(v, s.kam) + g) * k };
  };
  // Titik hujan terbaik: yang kena petak haus paling banyak. Dicari dari semua petak dan titik tengah di antaranya.
  const titikHujan = (s) => { const haus = s.petak.map((x) => x.umur >= 0 && x.umur < PADI.matang && x.basah < 1); let b = null, nilai = 0; for (const { n, kena } of TITIK) { let k = 0; for (const i of kena) k += haus[i]; if (k <= nilai) continue; k -= Math.min(0.9, jarak(n, s.awan.n) * 0.12); if (k > nilai) { nilai = k; b = n; } } return b; };
  return (s) => {
    const m = { x: 0, y: 0, tekan: false, tahan: false, tali: false }, g = A.saran(s); if (g.apa === 'isi') mengisi = true; if (mengisi && (!s.giring || s.awan.isi >= AWAN.muat * penuh - 0.05)) mengisi = false;
    if (mengisi && g.apa === 'siram') { const d = jarak(s.awan.n, AIR.danau.n) < 4; if (d || s.kolam > 0.05) Object.assign(g, { apa: 'isi', air: d ? 'danau' : 'kolam' }); else mengisi = false; } if (tengok-- > 0 && !s.giring) return m;
    if (g.apa !== mode) { mode = g.apa; sasaran = null; mikir = pikir * 60 * (0.6 + acak() * 0.8); } if (mikir-- > 0) return m;
    if (g.apa === 'petik') Object.assign(m, jalan(s, g.n, 0.05));
    else if (g.apa === 'tanam') { Object.assign(m, jalan(s, g.n, 0.05)); m.tahan = true; m.tekan = A.aksi(s) === 'tanam' && !s.menanam; }
    else if (g.apa === 'awan') { Object.assign(m, jalan(s, g.n, 0.4)); if (A.jarakAwan(s) < AWAN.raih * 0.8) m.tali = true; }
    else if (g.apa === 'tidur') { if (jarak(s.orang.n, PINTU) < 0.6) { m.tahan = true; m.tekan = !tahan; } else Object.assign(m, jalan(s, g.n, 0.3)); }
    else if (g.apa === 'masak' || g.apa === 'bakar' || g.apa === 'warung' || g.apa === 'kasih') { const sampai = A.aksi(s) === g.apa && (g.apa === 'kasih' || jarak(s.orang.n, { masak: DAPUR, bakar: BAKARAN, warung: JAGA }[g.apa]) < 0.6); if (sampai) m.tahan = m.tekan = !tahan; /* diketuk lagi kalau lembarnya tertutup, misalnya sesudah membenahi warung */ else Object.assign(m, jalan(s, g.n, 0.2)); }
    else if (g.apa === 'mancing') { // lewat ujung darat dermaganya dulu, lalu lurus ke ujung air
      if (A.aksi(s) === 'mancing') { m.tahan = true; m.tekan = !tahan; } else if (diDermaga(s.orang.n) || jarak(s.orang.n, DARAT) < 0.3) { const v = menuju(s.orang.n, g.n); m.x = titik(v, silang(s.kam, s.orang.n)); m.y = titik(v, s.kam); } else Object.assign(m, jalan(s, DARAT, 0.1)); }
    else if (g.apa === 'lepas') m.tali = true;
    else if (g.apa === 'isi') { // berdiri di seberang airnya, supaya awannya tertarik melintas di atasnya
      const a = AIR[g.air]; if (A.airDiBawah(s)) { tepi = null; return m; } if (!tepi || tepi.air !== g.air || ++tunggu > 360) { tunggu = 0; const w = jarak(s.awan.n, a.n) > 0.2 ? menuju(a.n, s.awan.n) : [0, 0, 0]; tepi = { air: g.air, n: U.geser(a.n, kali(w, -(a.r + 0.4)), 1) }; } Object.assign(m, jalan(s, tepi.n, 0.1)); }
    else if (g.apa === 'siram') {
      // Awannya digeser dengan berjalan melewati titik tujuannya, karena talinya menarik dari depan.
      if (!sasaran || (!s.hujan && ++hitung % 12 === 0)) sasaran = titikHujan(s); if (!sasaran) return m; const e = jarak(s.awan.n, sasaran); if (e < 0.42 || (s.hujan && e < 0.7)) m.tahan = true; if (e > 0.25) { const lewat = satukan(tambah(sasaran, menuju(s.awan.n, sasaran), Math.min(AWAN.tali + 0.25, 0.9 + e) / U.R)); Object.assign(m, jalan(s, e > 3 ? sasaran : lewat, 0.12)); if (e < 0.8) { m.x *= 0.55; m.y *= 0.55; } }
    }
    tahan = m.tahan; return m;
  };
}
/** Jaga warung sampai pembelinya habis, lalu membenahi yang paling murah kalau uangnya cukup. Dipakai mainkan() dan tes di browser. */
export function berjualan(s, sifat = 'biasa') { const h = menjaga(sifat, s.hari * 7 + s.warung.sesi, A.bekalWarung(s)).hasil; A.terimaWarung(s, h); for (const b of A.belumDibenahi(s)) if (!A.benahi(s, b.id)) break; return h; }
/** Memainkan beberapa hari. Permainannya sendiri tidak ada akhirnya. masak: bintang tiap masakan, atau fungsi (ke berapa). jaga: sifat penjaga warungnya. */
export function mainkan(benih, { hariHari = 5, masak = 2, jaga = 'biasa', ...sifat } = {}, tiap) { const s = A.mulai(benih), p = pilot({ ...sifat, benih: benih + 5 }), hari = []; let n = 0, kerja = 0; const jumlah = {}; while (s.hari <= hariHari && n++ < 60 * 200 * hariHari) { const lama = s.hari, t = s.t; A.maju(s, p(s)); kerja += 1 / 60; for (const k of s.kabar) { jumlah[k.jenis] = (jumlah[k.jenis] || 0) + 1; if (k.jenis === 'tidur') hari.push({ hari: lama, kerja: +kerja.toFixed(1), jam: +(t % 180).toFixed(0) }); if (k.jenis === 'pagi') kerja = 0; } if (s.kabar.some((k) => k.jenis === 'bukaMasak')) A.terimaMasakan(s, { resep: 'nasgor', bintang: typeof masak === 'function' ? masak(s.resep.nasgor?.kali || 0) : masak }); if (s.kabar.some((k) => k.jenis === 'bukaBakar')) A.terimaMasakan(s, { resep: 'ikanBakar', bintang: 2, ikan: A.jenisIkan(s)[0] }); if (s.kabar.some((k) => k.jenis === 'bukaMancing')) A.terimaIkan(s, { jenis: 'mujair', cm: 20, bintang: 2 }); if (s.kabar.some((k) => k.jenis === 'bukaWarung')) berjualan(s, jaga); tiap?.(s, n); s.kabar.length = 0; } return { s, hari, jumlah, detik: n / 60 }; }
