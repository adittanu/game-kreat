// Aturan ternak, terpisah dari tampilan: ayam, kambing, dan sapi yang diberi makan, disayang, beranak, lalu memberi telur, susu, atau daging. Yang memanggilnya aturan.js planet.
// s.ternak = { benih, no: nomor hewan berikutnya, hewan: [...], eram: [{ malam: sisa malam sampai menetas, v: corak, k: kelamin, r: letak kandangnya }], tawar: hari kandang tiap jenis pernah disarankan, tengok: hari terakhir lembar kandangnya dibuka, buku: { 'ayam:kampung': hari pertama dipunyai }, hitung: { telur, tetas, lahir, susu, jual, potong }, perah: { id, t } waktu tombolnya ditahan }.
// Satu hewan = { id, j: jenis, v: corak, k: 'b' betina atau 'j' jantan, nama, umur: hari kenyang yang sudah dilewati, makan dan elus: hari terakhir diberi makan dan dielus, sayang, perah: susunya siap, bunting: sisa malam, janin: corak bapaknya, jeda: malam istirahat sesudah melahirkan, ibu: nomor induknya, r: letak kandangnya, n, hadap, gaya, t, ke }. Empat yang terakhir hanya untuk geraknya.
// Tiap jenis punya kandangnya sendiri, yang harus dibangun dulu. Kandangnya barang di s.hias.taruh, dan denahnya di kandang.js. Siangnya hewan ada di dalam pagar, dan malamnya naik ke bangunannya.
// Hewannya tidak pernah sakit atau mati. Yang tidak diberi makan hanya berhenti tumbuh, bertelur, dan memberi susu sampai kenyang lagi.
import * as U from '../ruang.js'; import { BARANG, CORAK, DENAH, HEWAN, JALAN, KURIR, TERNAK } from '../angka.js'; import { HALANGAN, KANDANG_KAKEK, PANAS } from '../peta.js'; import * as Hias from '../hias/aturan.js'; import * as D from './kandang.js'; import * as Alam from '../alam/aturan.js'; import { NAMA_AWAL, PANGGILAN } from './kata.js'; import { semangat } from '../masakan/aturan.js';
const { jarak, menuju, geser, satukan, rebahkan, sudut, putar, panjang, titik, kali, tambah } = U, { min, max, floor, round, exp, PI, sin, cos } = Math, angka = Number.isFinite, bulat = (x, a, b) => max(a, min(b, floor(angka(x) ? x : 0)));
export const JENIS = Object.keys(HEWAN), KELAMIN = ['b', 'j'], BUKU = JENIS.flatMap((j) => Object.keys(CORAK[j]).map((v) => `${j}:${v}`));
/** Bahan yang didapat dari ternak, urut seperti di tas. */
export const HASIL = ['telur', 'susu', 'dagingAyam', 'dagingKambing', 'dagingSapi'];
// Pengacaknya sendiri, supaya ternak tidak mengubah giliran angin dan kebun.
const acak = (h) => { h.benih = (h.benih * 16807) % 2147483647; return (h.benih - 1) / 2147483646; }, antara = (h, a, b) => a + (b - a) * acak(h);
const bawah = (n) => U.rangka(n).bawah;
/** Isi awalnya: satu induk ayam peninggalan Kakek yang sedang mengerami tiga telur, di halaman kandang yang belum jadi. Yang menetas selalu dua betina dan satu jantan, supaya ayamnya bisa beranak lagi. */
export const awal = (benih = 7) => { const [K] = Hias.awal().taruh, t = { benih: ((benih * 48271) % 2147483646) + 1, no: 1, hewan: [], eram: [['kampung', 'b'], ['blorok', 'j'], ['putih', 'b']].map(([v, k]) => ({ malam: 3, v, k, r: K.n })), tawar: {}, tengok: 0, buku: { 'ayam:kampung': 1 }, hitung: hitungAwal(), perah: { id: 0, t: 0 } }; const h = baru(t, { j: 'ayam', v: 'kampung', k: 'b', r: K.n, n: D.tempat(K, 'eram'), umur: 12 }); h.gaya = 'eram'; h.nama = NAMA_AWAL; t.hewan.push(h); return t; };
const hitungAwal = () => ({ telur: 0, tetas: 0, lahir: 0, susu: 0, jual: 0, potong: 0 });
/** Membuat satu hewan. Namanya diisi yang memanggil lewat namai(). */
function baru(t, { j, v, k, r, n, umur = 0, ibu = 0, tahu = false }) { return { id: t.no++, j, v, k, nama: '', umur, makan: 0, elus: 0, sayang: 0, perah: false, bunting: 0, janin: '', jeda: 0, ibu, tahu, r, n, hadap: bawah(n), gaya: 'diam', t: 1, ke: 0 }; }

const GAYA = ['diam', 'jalan', 'makan', 'senang', 'tidur', 'eram', 'lari', 'ranjang'];
/** Simpanan yang dibaca dari HP dibersihkan: jenis yang tidak dikenal dan letak yang rusak dibuang. */
export function rapikan(t) {
  const arah = (n, d) => (Array.isArray(n) && n.length === 3 && n.every(angka) && panjang(n) > 0.5 ? (Math.abs(panjang(n) - 1) < 1e-3 ? n : satukan(n)) : d), ada = new Set(); t.benih = bulat(t.benih, 1, 2147483646);
  t.hewan = t.hewan.filter((h) => h && HEWAN[h.j] && KELAMIN.includes(h.k)).slice(0, TERNAK.batas).map((h) => { const r = arah(h.r, KANDANG_KAKEK.n), n = arah(h.n, r), H = HEWAN[h.j]; return { id: bulat(h.id, 1, 1e9), j: h.j, v: CORAK[h.j][h.v] ? h.v : Object.keys(CORAK[h.j])[0], k: h.k, nama: bersihNama(h.nama) || 'Si Kecil', umur: bulat(h.umur, 0, 9999), makan: bulat(h.makan, 0, 1e6), elus: bulat(h.elus, 0, 1e6), sayang: bulat(h.sayang, 0, 9999), perah: !!h.perah && !!H.susu && h.k === 'b', bunting: H.bunting ? bulat(h.bunting, 0, H.bunting) : 0, janin: CORAK[h.j][h.janin] ? h.janin : '', jeda: bulat(h.jeda, 0, TERNAK.jeda), ibu: bulat(h.ibu, 0, 1e9), tahu: !!h.tahu, r, n, hadap: arah(h.hadap, bawah(n)), ...(GAYA.includes(h.gaya) && angka(h.t) ? { gaya: h.gaya, t: h.t, ke: arah(h.ke, 0) } : { gaya: 'diam', t: 1, ke: 0 }) }; }).filter((h) => !ada.has(h.id) && ada.add(h.id));
  t.no = max(bulat(t.no, 1, 1e9), 1 + max(0, ...ada)); t.eram = t.eram.filter((e) => e && CORAK.ayam[e.v] && KELAMIN.includes(e.k)).slice(0, TERNAK.batas).map((e) => ({ malam: bulat(e.malam, 1, 9), v: e.v, k: e.k, r: arah(e.r, KANDANG_KAKEK.n) })); t.tengok = bulat(t.tengok, 0, 1e6); t.tawar = Object.fromEntries(Object.entries(t.tawar).filter(([j, v]) => HEWAN[j] && angka(v))); t.buku = Object.fromEntries(Object.entries(t.buku).filter(([k, v]) => BUKU.includes(k) && angka(v))); t.hitung = { ...hitungAwal(), ...Object.fromEntries(Object.entries(t.hitung).map(([k, v]) => [k, bulat(v, 0, 1e9)])) }; t.perah = { id: 0, t: 0 }; delete t.sarang; return t;
}
/** Nama yang ditulis pemain: huruf, angka, dan spasi, paling panjang 12 huruf. */
export const bersihNama = (x) => (typeof x === 'string' ? x.normalize('NFC').replace(/[^\p{L}\p{N} .'-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim() : '');

/* Membaca keadaan */
/** 0 masih kecil, 1 remaja, 2 dewasa. */
export const fase = (h) => { const { remaja, dewasa } = HEWAN[h.j]; return h.umur < remaja ? 0 : h.umur < dewasa ? 1 : 2; }, dewasa = (h) => fase(h) === 2, sisaBesar = (h) => max(0, HEWAN[h.j].dewasa - h.umur);
/** Besar badannya dibanding yang dewasa. Naik sedikit tiap hari, supaya kelihatan tumbuhnya. */
export const besarnya = (h) => { const d = HEWAN[h.j].dewasa, k = min(1, h.umur / d), kecil = h.j === 'ayam' ? 0.42 : 0.5; return kecil + (1 - kecil) * k ** 0.85; };
/** Jantan atau betinanya anak ayam baru kelihatan waktu remaja, kecuali yang dibeli. Kambing dan sapi sudah ketahuan sejak lahir. */
export const kelaminnya = (h) => (h.j !== 'ayam' || h.tahu || fase(h) > 0 ? h.k : '');
export const lapar = (s, h) => h.makan < s.hari, belumElus = (s, h) => h.elus < s.hari, hati = (h) => TERNAK.hati.filter((x) => h.sayang >= x).length, cari = (s, id) => s.ternak.hewan.find((h) => h.id === id);
const jari = (h) => HEWAN[h.j].jari * besarnya(h), pakannya = (s) => s.tas.pakan || 0, corak = (h) => CORAK[h.j][h.v];
export const hasilPerah = (h) => HEWAN[h.j].susu + (corak(h).susu || 0);
/** Harga anaknya di pasar hewan, dan harga jual satu hewan. Yang masih kecil lebih murah dari harga belinya. */
export const hargaAnak = (j, v) => round((HEWAN[j].harga * CORAK[j][v].kali) / 1000) * 1000, hargaJual = (h) => { const H = HEWAN[h.j], k = fase(h); return round(((k === 2 ? H.jual : H.harga * (k ? 0.9 : 0.7)) * corak(h).kali) / 1000) * 1000; };

/* Kandang. Hewan menyimpan letak kandangnya sendiri. Yang belum punya kandang tetap hidup, hanya keluyuran di sekitar tempatnya. */
const { sama } = D;
/** Kandang yang sudah jadi, semuanya atau hanya untuk satu jenis. */
export const kandang = (s, j) => D.siap(s, j), rumahnya = (s, h) => D.semua(s, h.j || 'ayam').find((t) => sama(t.n, h.r)) || null, muat = (t) => BARANG[t.j].tempat, tempatnya = (h) => (h.bunting ? 2 : 1);
/** Tempat yang sudah terpakai di satu kandang, termasuk telur yang dierami dan hewan yang masih di jalan. */
export const terpakai = (s, t) => s.ternak.hewan.reduce((n, h) => n + (sama(h.r, t.n) ? tempatnya(h) : 0), 0) + s.ternak.eram.filter((e) => sama(e.r, t.n)).length + (s.kurir.antar && sama(s.kurir.antar.r, t.n) ? 1 : 0), longgar = (s, t) => muat(t) - terpakai(s, t);
export const jumlah = (s) => s.ternak.hewan.reduce((n, h) => n + tempatnya(h), 0) + s.ternak.eram.length + (s.kurir.antar ? 1 : 0);
/** Masih muat satu hewan jenis j lagi. */
export const adaTempat = (s, j) => jumlah(s) < TERNAK.batas && kandang(s, j).some((t) => longgar(s, t) > 0);
/** Kandang yang masih muat dan paling dekat dari n. Kalau semuanya penuh, yang paling longgar. */
const paling = (s, j, n) => kandang(s, j).map((t) => ({ t, sisa: longgar(s, t) })).sort((a, b) => (b.sisa > 0) - (a.sisa > 0) || (a.sisa > 0 ? jarak(a.t.n, n) - jarak(b.t.n, n) : b.sisa - a.sisa))[0]?.t;
/** Hewan yang belum punya kandang masuk ke yang sudah jadi. */
function rapikanKandang(s) { for (const h of s.ternak.hewan) if (!rumahnya(s, h)) { const t = paling(s, h.j, h.r); if (t) { h.r = t.n; h.gaya = 'diam'; h.t = 0; } } for (const e of s.ternak.eram) if (!rumahnya(s, e)) { const t = paling(s, 'ayam', e.r); if (t) e.r = t.n; } }
/** Pindah ke kandang lain untuk jenis yang sama, yang masih muat. */
export const bisaPindah = (s, h) => kandang(s, h.j).filter((t) => !sama(t.n, h.r) && longgar(s, t) >= tempatnya(h));
export function pindahKandang(s, h) { const L = bisaPindah(s, h).sort((a, b) => jarak(a.n, h.r) - jarak(b.n, h.r)); if (!L.length) return false; h.r = L[0].n; h.gaya = 'jalan'; h.ke = D.halaman(L[0]); h.t = 16; return true; }
/** Tempat induk ayam mengerami di kandangnya. */
const eraman = (s, r) => { const t = rumahnya(s, { r }); return t ? D.tempat(t, 'eram') : r; };
/** Kandang yang sudah jadi, yang pintunya sedang didekati atau halamannya sedang diinjak. */
export const diPintu = (s) => D.siap(s).find((t) => jarak(s.orang.n, D.depan(t)) < TERNAK.pintu) || null, diHalaman = (s) => D.siap(s).find((t) => D.didalam(t, s.orang.n)) || null, kandangDekat = (s) => diPintu(s) || diHalaman(s);

/* Membangun. Tombolnya ditahan di dekat bangunan yang belum jadi, dan palunya keluar sendiri. Ayunannya diurus alat/aturan.js. */
/** Yang belum jadi di dekat pemain: { t, n: bagian yang dipukul, d }, atau null. */
export function bangunanDekat(s) { let b = null; for (const t of D.semua(s)) { if (D.jadi(t) || titik(t.n, s.orang.n) < 0.97) continue; const q = D.bangunan(t, s.orang.n), d = q.d - JALAN.badan; if (d < TERNAK.bangun && (!b || d < b.d)) b = { t, n: q.n, d }; } return b; }
/** Satu ketukan palu. kuat: dihitung berapa, menurut tingkat palunya. Mengembalikan { ke, dari, naik: tahap gambarnya bertambah, jadi }. */
export function ketok(s, t, kuat = 1) { const dari = BARANG[t.j].pukul, dulu = D.tahap(t); t.bangun = Math.min(dari, t.bangun + kuat); const ke = t.bangun; if (ke >= dari) { delete t.bangun; t.hari = s.hari; s.catatan.kandang++; rapikanKandang(s); } return { ke, dari, naik: D.tahap(t) > dulu, jadi: D.jadi(t) }; }
/** Kandang siap pakai di tempat kosong terdekat, untuk simpanan lama dan percobaan. */
export function dirikan(s, j, dekat = KANDANG_KAKEK.n) {
  // Dicari juga di kiri dan kanannya, supaya kandangnya berjajar. Yang berdiri tepat di depan kandang lain menutupi pemain yang sedang memberi makan di situ.
  const barang = D.BARANGNYA[j], a = 0.12, { kanan } = U.rangka(dekat), menutupi = (n) => D.semua(s).some((t) => { const [x, z] = D.setempat(t, n); return Math.abs(x) < 2.4 && Math.abs(z) < 7; }); let n = null, terbaik = Infinity;
  for (const x of [0, -3.5, 3.5, -5, 5, -7, 7]) { const q = Hias.cariTempat(s, barang, x ? geser(dekat, kali(kanan, x < 0 ? -1 : 1), Math.abs(x)) : dekat, a); if (Hias.halangan(s, barang, q, a)) continue; const nilai = jarak(q, dekat) + (menutupi(q) ? 7 : 0); if (nilai < terbaik) { terbaik = nilai; n = q; } }
  if (!n) return null; const t = { j: barang, n: satukan(n), a, hari: s.hari }; s.hias.taruh.unshift(t); return t; }
/** Simpanan dari sebelum tiap jenis punya kandangnya sendiri. Semua hewannya langsung mendapat kandang yang sudah jadi, supaya tidak ada yang telantar. */
export function daftarkan(s, lama) {
  if (!D.semua(s, 'ayam').length) { const { n: di, a } = KANDANG_KAKEK, n = Hias.cariTempat(s, 'kandangAyam', di, a); if (Hias.halangan(s, 'kandangAyam', n, a)) s.hias.gudang.kandangAyam = (s.hias.gudang.kandangAyam || 0) + 1; else s.hias.taruh.unshift({ j: 'kandangAyam', n: satukan(n), a, hari: 1, ...(lama ? {} : { bangun: 0 }) }); }
  for (const j of JENIS) {
    const L = s.ternak.hewan.filter((h) => h.j === j), E = j === 'ayam' ? s.ternak.eram : [], perlu = L.reduce((n, h) => n + tempatnya(h), 0) + E.length; let muatnya = D.semua(s, j).reduce((n, t) => n + muat(t), 0); while (muatnya < perlu) { const t = dirikan(s, j); if (!t) break; muatnya += muat(t); }
    const T = D.semua(s, j).map((t) => ({ t, sisa: muat(t) })), masuk = (n) => { const x = T.find((q) => q.sisa >= n) || T.reduce((a, b) => (b.sisa > a.sisa ? b : a)); x.sisa -= n; return x.t; }; if (!T.length) continue; for (const e of E) e.r = masuk(1).n; for (const h of L) { const t = masuk(tempatnya(h)); Object.assign(h, { r: t.n, n: D.halaman(t), gaya: 'diam', ke: 0, t: 0.5 }); h.hadap = bawah(h.n); }
  } s.catatan.kandang = max(s.catatan.kandang, D.siap(s).length);
}

/* Yang sedang didekati pemain */
const dekat = (s, h) => jarak(s.orang.n, h.n) - jari(h) - JALAN.badan, siapa = (s) => s.ternak.hewan.filter((h) => h.id !== s.kurir.jemput);
/** Hewan terdekat yang bisa disentuh, atau null. */
export function hewanDekat(s) { let b = null, d = TERNAK.raih; for (const h of siapa(s)) { if (titik(h.n, s.orang.n) < 0.99) continue; const e = dekat(s, h) - (h.id === s.ternak.perah.id ? 0.2 : 0); if (e < d) { d = e; b = h; } } return b; }
export const adaLapar = (s, r = TERNAK.ajak) => siapa(s).some((h) => lapar(s, h) && titik(h.n, s.orang.n) > 0.95 && dekat(s, h) < r);
/** Isi tombol besar di dekat hewan atau di depan kandang, atau null. */
export function aksi(s) {
  const p = s.ternak.perah; if (p.id && p.t > 0) return 'perah'; const kenyang = !adaLapar(s), bisa = !kenyang && s.ternak.hewan.some((h) => lapar(s, h) && pakannya(s) >= HEWAN[h.j].pakan); if (bisa) return 'pakan'; if (diPintu(s)) return 'kandang';
  const h = hewanDekat(s); if (!h) return diHalaman(s) ? 'kandang' : null; return h.perah ? 'perah' : belumElus(s, h) ? 'elus' : 'hewan';
}
/** Isi tombol kecilnya: lembar kandang atau lembar hewan yang sedang didekati. */
export const kecil = (s, A) => (A !== 'kandang' && diPintu(s) ? 'kandang' : A !== 'hewan' && hewanDekat(s) ? 'hewan' : null);

/* Memberi makan, mengelus, memerah, dan memungut telur */
/** Satu taburan untuk semua yang lapar di sekitarnya. Yang paling dekat makan lebih dulu. Mengembalikan yang kebagian. */
export function beriPakan(s, n = s.orang.n, r = TERNAK.sebar) { const makan = []; for (const h of siapa(s).filter((h) => lapar(s, h) && jarak(h.n, n) < r).sort((a, b) => jarak(a.n, n) - jarak(b.n, n))) { const p = HEWAN[h.j].pakan; if (pakannya(s) < p) continue; s.tas.pakan -= p; h.makan = s.hari; makan.push(h); } return makan; }
export function elus(s, h) { if (!belumElus(s, h)) return null; const dulu = hati(h); h.elus = s.hari; h.sayang += TERNAK.elus; return { hati: hati(h), naik: hati(h) > dulu }; }
export function perah(s, h) { if (!h.perah) return 0; const n = hasilPerah(h); h.perah = false; s.tas.susu = (s.tas.susu || 0) + n; s.ternak.hitung.susu += n; return n; }
/** Telur di semua sarang, atau di satu kandang saja. */
export const telurnya = (s, t = null) => (t ? [t] : D.semua(s, 'ayam')).reduce((n, x) => n + (x.telur || 0), 0);
export function pungut(s, t) { const n = t.telur || 0; if (!n) return 0; delete t.telur; s.tas.telur = (s.tas.telur || 0) + n; s.ternak.hitung.telur += n; return n; }
export function beliPakan(s) { const { karung, harga } = TERNAK.pakan; if (s.uang < harga) return false; s.uang -= harga; s.tas.pakan = pakannya(s) + karung; return true; }
export function namai(s, h, nama) { const n = bersihNama(nama); if (!n) return false; h.nama = n; return true; }

/* Beranak. Coraknya ikut ibu atau bapaknya, dan sesekali muncul yang lain sama sekali. */
const undi = (t, j) => { const L = Object.entries(CORAK[j]), semua = L.reduce((n, [, c]) => n + c.sering, 0); let x = acak(t) * semua; for (const [v, c] of L) if ((x -= c.sering) < 0) return v; return L[0][0]; };
const turunan = (t, j, ibu, bapak) => { const x = acak(t), m = (1 - TERNAK.mutasi) / 2; return x < m ? ibu : x < 2 * m ? bapak || ibu : undi(t, j); };
export const jantan = (s, j) => siapa(s).filter((h) => h.j === j && h.k === 'j' && dewasa(h)).sort((a, b) => b.sayang - a.sayang)[0] || null, induk = (s) => siapa(s).filter((h) => h.j === 'ayam' && h.k === 'b' && dewasa(h));
/** Alasan telurnya belum bisa ditetaskan, atau '' kalau bisa. */
export const halangTetas = (s, K) => (!induk(s).some((h) => sama(h.r, K.n)) ? 'induk' : !jantan(s, 'ayam') ? 'jago' : !(s.tas.telur > 0) ? 'telur' : s.ternak.eram.filter((e) => sama(e.r, K.n)).length >= TERNAK.eram ? 'penuh' : jumlah(s) >= TERNAK.batas || longgar(s, K) < 1 ? 'tempat' : '');
/** Menaruh satu telur dari tas ke eraman. Induk yang paling disayang lebih sering jadi ibunya. */
export function tetaskan(s, K) { if (halangTetas(s, K)) return null; const t = s.ternak, L = induk(s), semua = L.reduce((n, h) => n + 1 + hati(h), 0); let x = acak(t) * semua, ibu = L[0]; for (const h of L) if ((x -= 1 + hati(h)) < 0) { ibu = h; break; } s.tas.telur--; const e = { malam: TERNAK.tetas, v: turunan(t, 'ayam', ibu.v, jantan(s, 'ayam').v), k: acak(t) < 0.5 ? 'b' : 'j', r: K.n }; t.eram.push(e); return e; }
/** Alasan kambing atau sapi ini belum bisa dijodohkan, atau '' kalau bisa. */
export const halangJodoh = (s, h) => (h.k !== 'b' || !HEWAN[h.j].bunting ? 'bukan' : h.bunting ? 'bunting' : !dewasa(h) ? 'muda' : h.jeda ? 'jeda' : hati(h) < TERNAK.jodoh ? 'sayang' : !jantan(s, h.j) ? 'jantan' : !adaTempat(s, h.j) ? 'tempat' : '');
export function jodohkan(s, h) { if (halangJodoh(s, h)) return null; const b = jantan(s, h.j); h.bunting = HEWAN[h.j].bunting; h.janin = b.v; b.gaya = 'lari'; b.ke = geser(h.n, menuju(h.n, b.n), jari(h) + jari(b) + 0.05); b.t = 5; h.gaya = 'senang'; h.t = 2.6; return b; }

/* Jual beli. Kang Asep yang mengantar dan menjemput, jadi kurirnya harus sedang tidak ada tugas lain. */
/** Yang dijual di pasar hewan hari ini: dua corak untuk tiap jenis, dan berganti tiap hari. */
export const pasarHewan = (s, jenis = '') => { const t = { benih: ((s.hari * 7919 + 104729) * 16807) % 2147483646 + 1 }; acak(t); return JENIS.flatMap((j) => { const a = undi(t, j); let b = undi(t, j); while (b === a) b = undi(t, j); return [a, b].sort((x, y) => CORAK[j][x].kali - CORAK[j][y].kali).flatMap((v) => KELAMIN.map((k) => ({ j, v, k, harga: hargaAnak(j, v) }))); }).filter((p) => !jenis || p.j === jenis); };
export const kurirKosong = (s) => !s.kurir.tahap, halangPesan = (s, p) => (!kandang(s, p.j).length ? 'kandang' : !kurirKosong(s) ? 'kurir' : !adaTempat(s, p.j) ? 'tempat' : s.uang < p.harga ? 'uang' : '');
/** Tempat Kang Asep mendarat: tanah yang lapang di dekat n. */
export function mendarat(s, n) { const T = [...rintangan(s, n), ...Hias.berpagar(s, n), ...s.petak.filter((p) => jarak(p.n, n) < 5).map((p) => ({ n: p.n, r: 0.5 }))], { kanan, bawah: b } = U.rangka(n); let hasil = null, nilai = -9; for (const d of [1.3, 1.7, 2.1, 2.6, 3.2, 4]) for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, q = geser(n, tambah(kali(kanan, cos(a)), b, sin(a)), d), lapang = min(0.75, ...T.map((x) => jarak(x.n, q) - x.r)), k = lapang * 3 - d * 0.12 + 0.12 * sin(a); if (k > nilai) { nilai = k; hasil = q; } } return hasil; }
export function pesan(s, p, K = null) { if (halangPesan(s, p)) return false; s.uang -= p.harga; const t = K && longgar(s, K) > 0 ? K : paling(s, p.j, s.orang.n); s.kurir = { tahap: 'datang', t: KURIR.datang, nilai: 0, di: mendarat(s, D.depan(t)), antar: { j: p.j, v: p.v, k: p.k, r: t.n } }; return true; }
export function jual(s, h) { if (!kurirKosong(s)) return 0; const nilai = hargaJual(h), K = rumahnya(s, h), di = mendarat(s, K ? D.depan(K) : h.n); s.kurir = { tahap: 'datang', t: KURIR.datang, nilai, di, jemput: h.id }; Object.assign(h, { gaya: 'pergi', ke: turun(di), t: 99 }); return nilai; }
/** Tempat hewannya berdiri di samping motor. */
export const turun = (di) => geser(di, tambah(kali(U.rangka(di).kanan, -0.75), U.rangka(di).bawah, 0.65), 0.62);
const lepas = (s, h) => { const i = s.ternak.hewan.indexOf(h); if (i >= 0) s.ternak.hewan.splice(i, 1); if (s.ternak.perah.id === h.id) s.ternak.perah = { id: 0, t: 0 }; };
/** Menjadikan bahan masak. Hanya untuk yang dewasa dan tidak bunting. Mengembalikan { bahan: banyaknya }. */
export const bisaPotong = (s, h) => dewasa(h) && !h.bunting && h.id !== s.kurir.jemput;
export function potong(s, h) { if (!bisaPotong(s, h)) return null; const [bahan, n] = HEWAN[h.j].daging; lepas(s, h); s.tas[bahan] = (s.tas[bahan] || 0) + n; s.ternak.hitung.potong++; return { [bahan]: n }; }
/** Tugas kurirnya selesai: yang dijemput pergi, atau yang diantar turun. Mengembalikan hewan yang datang, atau null. */
export function selesaiKurir(s) { const { antar, jemput, di } = s.kurir; if (jemput) { const h = cari(s, jemput); if (h) { lepas(s, h); s.ternak.hitung.jual++; } return null; } if (!antar) return null; const h = tambahHewan(s, { ...antar, tahu: true, n: turun(di || mendarat(s, antar.r)) }); s.kurir.antar = null; h.gaya = 'senang'; h.t = 1.2; return h; }
/** Kurir yang sedang mengantar atau menjemput waktu gamenya ditutup langsung selesai. */
export function rapikanKurir(s) { const k = s.kurir, a = k.antar; if (a && !(HEWAN[a.j] && CORAK[a.j][a.v] && KELAMIN.includes(a.k) && Array.isArray(a.r) && a.r.length === 3 && a.r.every(angka))) k.antar = null; if (!k.antar && !k.jemput) return; if (k.jemput && cari(s, k.jemput)) s.uang += max(0, floor(angka(k.nilai) ? k.nilai : 0)); if (!Array.isArray(k.di) || k.di.length !== 3) k.di = null; selesaiKurir(s); s.kurir = { tahap: '', t: 0, nilai: 0 }; }
/** Hewan baru masuk ke planet. Coraknya dicatat di buku kalau belum pernah punya. */
function tambahHewan(s, o) { const t = s.ternak, h = baru(t, o); h.nama = namaBaru(s, h); t.hewan.push(h); return h; }
/** Mencatat corak baru. Mengembalikan true kalau ini yang pertama. */
export const catat = (s, h) => { const k = `${h.j}:${h.v}`; if (s.ternak.buku[k]) return false; s.ternak.buku[k] = s.hari; return true; };
const namaBaru = (s, h) => { const L = PANGGILAN[h.j], pakai = new Set(s.ternak.hewan.map((x) => x.nama)), sisa = L.filter((n) => !pakai.has(n)), D = sisa.length ? sisa : L; return D[floor(acak(s.ternak) * D.length)]; };

/* Pagi di kandang. Dipanggil sebelum harinya bertambah. Mengembalikan yang perlu diceritakan ke pemain: telur, susu, dan yang belum makan berupa angka, selebihnya daftar hewan. */
export function pagi(s) {
  const t = s.ternak, k = { telur: 0, susu: 0, lapar: 0, palung: 0, tetas: [], lahir: [], besar: [], baru: [], datang: null }; if (s.kurir.antar || s.kurir.jemput) { k.datang = selesaiKurir(s); } rapikanKandang(s); const erami = new Set(D.semua(s, 'ayam').map((K) => pengeram(s, K.n))); // induk yang mengerami libur bertelur
  for (const h of [...t.hewan]) {
    const H = HEWAN[h.j], dulu = fase(h); Object.assign(h, { gaya: 'diam', t: antara(t, 0.2, 2), ke: 0 }); if (h.jeda) h.jeda--; if (lapar(s, h)) { k.lapar++; continue; }
    h.umur++; h.sayang += TERNAK.kenyang; if (fase(h) > dulu) k.besar.push(h); if (h.k !== 'b' || fase(h) < 2 || dulu < 2) continue; if (h.j === 'ayam') { const K = rumahnya(s, h); if (K && D.jadi(K) && !erami.has(h) && (K.telur || 0) < TERNAK.sarang) { K.telur = (K.telur || 0) + 1; k.telur++; } } else if (!h.perah) { h.perah = true; k.susu++; }
    if (h.bunting && !--h.bunting) { const n = acak(t) < H.kembar && jumlah(s) < TERNAK.batas ? 2 : 1; for (let i = 0; i < n; i++) k.lahir.push(tambahHewan(s, { j: h.j, v: turunan(t, h.j, h.v, h.janin), k: acak(t) < 0.5 ? 'b' : 'j', r: h.r, n: geser(h.n, putar(h.hadap, h.n, 2 + i * 1.6), 0.5), ibu: h.id })); h.janin = ''; h.jeda = TERNAK.jeda; t.hitung.lahir += n; }
  }
  for (const e of t.eram) e.malam--; for (const e of t.eram.filter((x) => x.malam <= 0)) { const a = t.hewan.length * 2.1, c = eraman(s, e.r), K = rumahnya(s, e), { kanan, bawah: b } = U.rangka(c), ibu = pengeram(s, e.r), n = geser(c, tambah(kali(kanan, cos(a)), b, sin(a)), 0.34); k.tetas.push(tambahHewan(s, { j: 'ayam', v: e.v, k: e.k, r: e.r, n: K ? D.kurung(K, n) : n, ibu: ibu ? ibu.id : 0 })); t.hitung.tetas++; } t.eram = t.eram.filter((x) => x.malam > 0);
  for (const h of [...k.tetas, ...k.lahir, ...(k.datang ? [k.datang] : [])]) if (catat(s, h)) k.baru.push(h);
  // Palung mengisi perut semua hewan di kandang terdekatnya, selama pakan di tas masih ada.
  const P = s.hias.taruh.filter((x) => x.j === 'palung'); if (P.length) for (const h of t.hewan) if (P.some((p) => jarak(p.n, h.r) < TERNAK.palung) && pakannya(s) >= HEWAN[h.j].pakan) { s.tas.pakan -= HEWAN[h.j].pakan; h.makan = s.hari + 1; k.palung++; } t.perah = { id: 0, t: 0 }; tawarkan(s); return k;
}

/* Gerak hewannya. Hanya yang berada di sisi planet yang sama dengan pemain yang dihitung, supaya tetap ringan. */
let ingat = new Map(), ingatT = -9;
/** Yang tidak bisa dilewati hewan di sekitar satu tempat. Dihitung ulang tiap dua detik. */
function rintangan(s, r) { if (Math.abs(s.t - ingatT) > 2) { ingat = new Map(); ingatT = s.t; } const k = r.join(); let L = ingat.get(k); if (!L) { L = [...HALANGAN, PANAS, ...Hias.dekatnya(s, r), ...Alam.dekatnya(s, r), ...s.musim.boneka].filter((h) => jarak(h.n, r) < 6 + h.r); ingat.set(k, L); } return L; }
/** Induk yang sedang bertugas mengerami di satu kandang. */
export const pengeram = (s, r) => (s.ternak.eram.some((e) => sama(e.r, r)) ? induk(s).filter((h) => sama(h.r, r))[0] || null : null), mengerami = (s, h) => h.j === 'ayam' && h === pengeram(s, h.r);
/** Tempat tidur ekor ke-i: di lantai kandangnya, atau berkumpul di tanah kalau belum punya. */
const tempatTidur = (K, h, i) => { if (K && D.jadi(K)) { const T = DENAH[h.j].tidur; return D.titik(K, T[i % T.length]); } const a = i * 2.4 + 0.6, { kanan, bawah: b } = U.rangka(K ? D.halaman(K) : h.r); return geser(K ? D.halaman(K) : h.r, tambah(kali(kanan, cos(a)), b, sin(a)), 0.3 + 0.2 * Math.sqrt(i)); };
function pilihTujuan(s, h, K, L) {
  const t = s.ternak, sela = jari(h) + (K ? 0.05 : 0.1), dalam = (q) => (K ? D.kurung(K, q, sela) : q), ibu = h.ibu && !dewasa(h) && cari(s, h.ibu); if (ibu && sama(ibu.r, h.r) && jarak(ibu.n, h.n) > 0.55 && acak(t) < 0.8) return dalam(geser(ibu.n, putar(ibu.hadap, ibu.n, antara(t, 1.8, 4.4)), jari(ibu) + 0.2 + 0.2 * acak(t)));
  // Yang sudah sayang mendekat ke pemain, sampai ke pagarnya.
  const o = s.orang.n, d = jarak(o, h.n); if (hati(h) >= 2 && d > 0.9 && d < 3 && acak(t) < 0.4) { const q = dalam(geser(o, menuju(o, h.n), 0.62 + jari(h))); if (jarak(q, h.n) > 0.2 && (!K || D.lapang(K, D.setempat(K, q), sela * 0.6))) return q; }
  const kosong = (q, k = 1) => t.hewan.every((x) => x === h || jarak(x.ke || x.n, q) > (jari(h) + jari(x) + 0.06) * k); // di kandang yang ramai, lama-lama mau berdempetan
  if (K) { const { w, d: p } = DENAH[h.j]; for (let i = 0; i < 14; i++) { const x = [antara(t, sela - w, w - sela), antara(t, sela - p, p - sela)], q = D.titik(K, x); if (D.lapang(K, x, sela) && kosong(q, 1 - i * 0.06)) return q; } return null; }
  const { kanan, bawah: b } = U.rangka(h.r); for (let i = 0; i < 6; i++) { const a = acak(t) * 2 * PI, q = geser(h.r, tambah(kali(kanan, cos(a)), b, sin(a)), TERNAK.main * Math.sqrt(acak(t))); if (L.every((x) => jarak(x.n, q) > x.r + jari(h) + 0.08) && !s.petak.some((p) => jarak(p.n, q) < 0.62) && kosong(q)) return q; } return null;
}
/** Pemain yang diam di tengah pintu atau tangganya digeser pelan ke samping oleh hewan yang mau lewat, supaya hewannya tidak terkunci di luar. */
function menyenggol(s, h, dt) { const { n, hadap } = s.orang, samping = putar(h.hadap, h.n, PI / 2), ke = titik(menuju(h.n, n), samping) < 0 ? -1 : 1, b = geser(n, kali(satukan(rebahkan(samping, n)), ke), 0.9 * dt); s.orang.hadap = satukan(rebahkan(U.bawa(hadap, n, b), b)); s.orang.n = b; }
/** Satu langkah. malam(n): sudah gelap di tempat itu. */
export function gerak(s, dt, malam) {
  const t = s.ternak, o = s.orang.n, rumah = new Map(), urut = new Map(); if (floor(s.t) !== floor(s.t - dt)) rapikanKandang(s);
  /* Tiap kandang cukup diperiksa sekali: bangunannya, gelapnya, siapa yang mengerami, dan yang menghalangi di dalamnya. */
  const lihat = (h) => { const k = `${h.j} ${h.r[0]} ${h.r[2]}`; let q = rumah.get(k); if (!q) { const K = rumahnya(s, h); q = { K, gelap: malam(h.r), erami: h.j === 'ayam' ? pengeram(s, h.r) : null, L: K ? [...Hias.lingkaran(K.j, K.n, K.a, 'halang'), ...(D.jadi(K) ? Hias.lingkaran(K.j, K.n, K.a, 'isi') : [])] : rintangan(s, h.r) }; rumah.set(k, q); } const i = urut.get(k) || 0; urut.set(k, i + 1); return { ...q, i }; };
  for (const h of t.hewan) {
    // Yang tidak kelihatan pemain tidak dihitung. Kalau kandangnya pindah jauh, dia langsung ada di sana.
    if (titik(h.n, o) < 0.25) { const K = rumahnya(s, h), c = K ? D.halaman(K) : h.r; if (h.gaya !== 'pergi' && jarak(h.n, c) > TERNAK.main + 2) { h.hadap = bawah(c); h.n = c; h.gaya = 'diam'; h.ke = 0; h.t = 1; } urut.set(`${h.j} ${h.r[0]} ${h.r[2]}`, (urut.get(`${h.j} ${h.r[0]} ${h.r[2]}`) || 0) + 1); continue; }
    const H = HEWAN[h.j], { K, gelap, erami, L, i } = lihat(h), kecil = jari(h), sarang = h === erami ? eraman(s, h.r) : null; h.t -= dt; if (t.perah.id === h.id && t.perah.t > 0) { h.gaya = 'diam'; h.t = 0.6; continue; } if (h.gaya === 'tidur' && gelap && !sarang) { if (K) { const depan = U.rangka(h.n).bawah, k = sudut(h.hadap, putar(depan, h.n, K.a), h.n); if (Math.abs(k) > 0.02) h.hadap = putar(h.hadap, h.n, k * (1 - exp(-3 * dt))); } continue; }
    if (h.gaya !== 'pergi' && h.gaya !== 'lari' && !(h.t > 0 && (h.gaya === 'senang' || h.gaya === 'makan'))) {
      if (sarang) { if (jarak(h.n, sarang) < 0.07) { h.gaya = 'eram'; continue; } h.gaya = 'jalan'; h.ke = sarang; h.t = 9; }
      else if (gelap) { const q = tempatTidur(K, h, i); if (jarak(h.n, q) < 0.07 || (h.gaya === 'ranjang' && h.t <= 0)) { h.gaya = 'tidur'; h.n = q; h.ke = 0; continue; } if (h.gaya !== 'ranjang' || h.ke !== q) { if (h.gaya !== 'ranjang') h.t = 14; h.gaya = 'ranjang'; h.ke = q; } }
      else if (h.gaya !== 'jalan' || h.t <= 0) { if (h.t <= 0 || h.gaya === 'tidur' || h.gaya === 'eram' || h.gaya === 'ranjang') { const keluar = K && D.zona(K, h.n) !== 'halaman', q = keluar || acak(t) < 0.62 ? pilihTujuan(s, h, K, L) : null; if (q) Object.assign(h, { gaya: 'jalan', ke: q, t: 12 }); else Object.assign(h, { gaya: acak(t) < 0.65 && !keluar ? 'makan' : 'diam', ke: 0, t: antara(t, 1.2, 3.4) }); } }
    }
    /* Berjalan lewat tangga dan pintunya. Yang sedang naik atau turun boleh melewati lantai kandangnya, selebihnya memutar. */
    let n = h.n; const naik = !!K && (D.zona(K, n) === 'rumah' || h.gaya === 'ranjang'); if (h.ke && ['jalan', 'lari', 'pergi', 'ranjang'].includes(h.gaya)) {
      const tuju = K && D.jadi(K) ? D.lewat(K, n, h.ke) : h.ke, d = jarak(n, tuju), sampai = tuju === h.ke && d < 0.06; if (sampai || (h.t <= 0 && h.gaya !== 'pergi')) { if (h.gaya === 'lari') { h.gaya = 'makan'; h.t = antara(t, 2.6, 3.8); h.ke = 0; } else if (h.gaya === 'jalan') { h.gaya = 'diam'; h.t = antara(t, 0.6, 2.2); h.ke = 0; } }
      else if (d > 1e-6) { const cepat = H.laju * (h.gaya === 'lari' ? 2.5 : h.gaya === 'pergi' ? 1.9 : 0.62), k = sudut(h.hadap, menuju(n, tuju), n); h.hadap = putar(h.hadap, n, k * (1 - exp(-(h.gaya === 'jalan' ? 5 : 11) * dt))); const lurus = max(0, cos(k)); n = geser(n, h.hadap, min(d, cepat * (0.15 + 0.85 * lurus) * dt)); }
    }
    // Menyingkir dari kaki pemain dan benda di sekitarnya, tapi tidak sampai keluar pagar.
    if (h.gaya !== 'eram') { const e = jarak(n, o), sela = kecil + JALAN.badan * 0.8; if (e < sela && e > 1e-4 && h.gaya !== 'pergi') { if (K && h.ke && D.zona(K, n) !== 'halaman' && panjang(s.orang.v) < 0.1) menyenggol(s, h, dt); n = geser(o, menuju(o, n), sela); if (K && D.didalam(K, h.n)) n = D.kurung(K, n, kecil * 0.7); } if (!naik) for (const x of L) { const q = jarak(n, x.n); if (q < x.r + kecil * 0.8 && q > 1e-6 && h.ke !== sarang) n = geser(x.n, menuju(x.n, n), x.r + kecil * 0.8); } }
    if (n !== h.n) { h.hadap = satukan(rebahkan(U.bawa(h.hadap, h.n, n), n)); h.n = n; }
  }
}
/** Yang kena taburan berlari ke arahnya, lalu makan berkeliling. */
export function kumpulkan(s, makan, pusat) { const b = U.rangka(pusat); makan.forEach((h, i) => { if (h.gaya === 'eram') return; const a = i * 2.4 + acak(s.ternak), r = min(1.1, 0.16 + jari(h) + 0.13 * Math.sqrt(i)); const q = geser(pusat, tambah(kali(b.kanan, cos(a)), b.bawah, sin(a)), r), K = rumahnya(s, h); Object.assign(h, { gaya: 'lari', ke: K ? D.kurung(K, q, jari(h) + 0.08) : q, t: 5 }); }); }

/** Satu langkah: tombol yang ditekan, telur yang dilewati, dan gerak hewannya. A: isi tombol besar sebelum orangnya bergeser. T: isi tombol kecil kalau ditekan. */
export function maju(s, m, A, T, dt, kabar, malam) {
  const t = s.ternak, o = s.orang, tekan = m.tekan; for (const K of D.semua(s, 'ayam')) if (K.telur && jarak(o.n, D.tempat(K, 'sarang')) < TERNAK.petik) kabar('ambilTelur', { banyak: pungut(s, K), n: D.tempat(K, 'sarang') });
  if (tekan && A === 'pakan') { let pusat = geser(o.n, o.hadap, 0.75); const K = D.siap(s).find((x) => jarak(x.n, pusat) < 3); if (K) pusat = D.kurung(K, pusat, 0.35); const makan = beriPakan(s); if (makan.length) { s.catatan.ternak++; kumpulkan(s, makan, pusat); kabar('pakan', { n: pusat, id: makan.map((h) => h.id), sisa: pakannya(s) }); } }
  const h = (tekan && (A === 'elus' || A === 'hewan' || A === 'perah')) || T === 'hewan' ? hewanDekat(s) : null, lihat = (jenis, e) => { o.v = [0, 0, 0]; kabar(jenis, e); };
  if (h && A === 'elus' && tekan) { const e = elus(s, h); if (e) { s.catatan.ternak++; o.hadap = menuju(o.n, h.n); h.hadap = menuju(h.n, o.n); Object.assign(h, { gaya: h.gaya === 'eram' ? 'eram' : 'senang', t: 1.4, ke: 0 }); kabar('elus', { id: h.id, j: h.j, n: h.n, ...e }); } }
  if (h && A === 'perah' && tekan && !t.perah.t) { t.perah = { id: h.id, t: 1e-6 }; o.hadap = menuju(o.n, h.n); }
  if (t.perah.t > 0) { const q = cari(s, t.perah.id); if (!q?.perah || !m.tahan || dekat(s, q) > TERNAK.raih + 0.35) t.perah = { id: 0, t: 0 }; else { s.sedang = 'perah'; const dulu = t.perah.t; t.perah.t += dt * semangat(s); if (floor(dulu / 0.3) !== floor(t.perah.t / 0.3)) kabar('perahan', { n: q.n, id: q.id, ke: floor(t.perah.t / 0.3) }); if (t.perah.t >= TERNAK.perah) { const banyak = perah(s, q); t.perah = { id: 0, t: 0 }; s.catatan.ternak++; Object.assign(q, { gaya: 'senang', t: 1.2, ke: 0 }); kabar('dapatSusu', { banyak, n: q.n, id: q.id }); } } }
  if ((tekan && A === 'kandang') || T === 'kandang') { const K = kandangDekat(s); if (K) { s.catatan.ternak++; t.tengok = s.hari; lihat('bukaKandang', { K }); } } if (h && ((tekan && A === 'hewan') || T === 'hewan')) lihat('bukaHewan', { id: h.id }); gerak(s, dt, malam);
}
/** Bangunan yang belum jadi: { apa, n } atau null. kini: hanya yang baru dipasang hari ini. */
export function belumJadi(s, kini = false) { const o = s.orang.n, [q] = D.semua(s).filter((t) => !D.jadi(t) && (!kini || (t.hari === s.hari && s.hari > 1))).map((t) => ({ t, n: D.bangunan(t, o).n })).sort((a, b) => jarak(a.n, o) - jarak(b.n, o)); return q ? { apa: q.t.j === 'kandangAyam' && !s.catatan.kandang && s.ternak.hewan.some((h) => sama(h.r, q.t.n)) ? 'kandangKakek' : 'bangun', n: q.n } : null; }
/** Ajakan pertama: mendirikan kandang Kakek, lalu memberi makan induk ayamnya. */
export const ajakan = (s) => belumJadi(s) || (s.catatan.ternak || !s.ternak.hewan.length || !D.siap(s).length ? null : { apa: 'ternak', n: D.depan(D.siap(s)[0]) });
/** Yang masih menunggu di kandang hari ini: { apa, n } atau null. Baru diingatkan sesudah pemainnya pernah mengurus ternaknya. */
export function tuju(s) {
  const o = s.orang.n, dekatnya = (L) => L.sort((a, b) => jarak(a.n, o) - jarak(b.n, o))[0];
  if (!s.catatan.ternak) return null; const L = siapa(s), l = dekatnya(L.filter((h) => lapar(s, h) && pakannya(s) >= HEWAN[h.j].pakan)); if (l) return { apa: 'pakan', n: l.n };
  const p = dekatnya(L.filter((h) => h.perah)); if (p) return { apa: 'perah', n: p.n }; const e = D.semua(s, 'ayam').find((t) => t.telur); if (e) return { apa: 'telur', n: D.tempat(e, 'sarang') }; if (L.some((h) => lapar(s, h)) && s.uang >= TERNAK.pakan.harga && D.siap(s).length) return { apa: 'beliPakan', n: dekatnya(D.siap(s).map((t) => ({ n: D.depan(t) }))).n };
  if (s.ternak.tengok === s.hari) return null; // sarannya cukup sekali sehari, dan selesai begitu lembar kandangnya dibuka
  const kosong = D.siap(s).find((t) => jenisKosong(s, D.jenisnya(t)) && s.uang >= HEWAN[D.jenisnya(t)].harga); if (kosong) return { apa: 'isiKandang', n: D.depan(kosong) }; const j = JENIS.find((x) => s.ternak.tawar[x] === s.hari && !punyaKandang(s, x)); return j ? { apa: D.BARANGNYA[j], n: D.depan(dekatnya(D.siap(s).map((t) => ({ ...t })))) } : null;
}
const punyaKandang = (s, j) => D.semua(s, j).length > 0 || s.hias.gudang[D.BARANGNYA[j]] > 0, jenisKosong = (s, j) => !s.ternak.hewan.some((h) => h.j === j) && s.kurir.antar?.j !== j;
/** Kandang berikutnya disarankan sekali, di pagi pertama bahannya atau uangnya cukup. Kambing dulu, baru sapi. */
function tawarkan(s) { if (!s.catatan.ternak || !D.siap(s, 'ayam').length) return; const j = JENIS.find((x) => !punyaKandang(s, x)); if (j && !s.ternak.tawar[j] && Hias.bisaBayar(s, D.BARANGNYA[j])) s.ternak.tawar[j] = s.hari + 1; }
/** Ternak untuk dicoba tanpa menunggu berhari-hari: ketiga kandangnya sudah jadi dan ada isinya. */
export function contoh(s) {
  const t = s.ternak, K = {}; for (const x of D.semua(s, 'ayam')) delete x.bangun; for (const j of JENIS) K[j] = D.siap(s, j)[0] || dirikan(s, j); s.catatan.kandang = 3;
  const tambahkan = (j, v, k, umur, x, o = {}) => { const h = tambahHewan(s, { j, v, k, umur, tahu: true, r: K[j].n, n: D.titik(K[j], x) }); Object.assign(h, o); catat(s, h); return h; };
  t.eram = [{ malam: 1, v: 'cemani', k: 'j', r: K.ayam.n }]; K.ayam.telur = 3; tambahkan('ayam', 'blorok', 'j', 9, [0.1, 0.55], { sayang: 8 }); tambahkan('ayam', 'putih', 'b', 6, [-0.4, 0.7], { sayang: 4 }); tambahkan('ayam', 'kampung', 'b', 1, [0.35, 0.3]); const k = tambahkan('kambing', 'etawa', 'b', 8, [0.4, 0.5], { sayang: 9, perah: true }); tambahkan('kambing', 'kacang', 'j', 7, [-0.6, 0.85], { sayang: 3 }); tambahkan('kambing', 'gembrong', 'b', 1, [0.75, 0.8], { ibu: k.id }); tambahkan('sapi', 'ongole', 'b', 9, [0.3, 0.6], { sayang: 7 }); tambahkan('sapi', 'madura', 'j', 2, [1.3, 0.2]);
  s.catatan.ternak = 1; s.tas.pakan = 40; Object.assign(s.tas, { telur: 4, susu: 2, dagingAyam: 2, dagingKambing: 1, dagingSapi: 1 }); s.hias.gudang.palung = 1; return s;
}
