// Aturan isi rumah, terpisah dari tampilan: letak yang boleh dipakai, membeli, memindahkan, membersihkan rumah yang lama kosong, tingkat betah, hadiah, dan jalan di antara perabot.
// Lantainya kotak-kotak: x ke kanan, z ke depan. Dinding belakang bernama B dan dinding kiri bernama K, dan pembagiannya setengah kotak: u menyusuri dindingnya dari sudut, v tingginya dari lantai.
// s.rumah = { luas, isi: [{ j: jenis, x, z, a: putaran 0 sampai 3, nyala } atau { j, w: dindingnya, u, v, nyala, foto: nomor foto di album, khusus pigura }], gudang: { jenis: banyaknya }, gaya: { dinding, lantai, punya }, debu, sarang, jendela, kardus: yang belum dibersihkan, siap: sudah pernah dimasuki, tingkat, kucing: hari datangnya, tamu: { hari, siapa }, baru: hadiah yang belum dilihat, puji }.
import { BETAH, GAYA, LUAS, PERABOT, RUMAH } from '../angka.js'; import { TETANGGA } from '../peta.js'; import { tingkatHati } from '../obrolan/aturan.js';
const { min, max, floor, hypot, sin } = Math, angka = Number.isFinite, bulat = Number.isInteger, objek = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
export const JENIS = Object.keys(PERABOT), KELOMPOK = ['perabot', 'kecil', 'dinding', 'alas'], isiKelompok = (kel) => JENIS.filter((j) => PERABOT[j].kel === kel), GAYANYA = Object.keys(GAYA);
/** Peninggalan Kakek yang sudah ada di tempatnya, dan yang tersimpan di kardus. */
export const AWAL = [{ j: 'dipan', x: 0, z: 0, a: 0 }, { j: 'tikar', x: 3, z: 3, a: 0 }, { j: 'meja', x: 4, z: 3, a: 0 }, { j: 'kursi', x: 6, z: 4, a: 3 }, { j: 'lampuMinyak', x: 4, z: 3, a: 0, nyala: true }, { j: 'foto', w: 'B', u: 12, v: 4 }], KARDUS = { radio: 1, kaleng: 1 };
export const awal = () => ({ luas: 0, isi: [], gudang: {}, gaya: { dinding: 'gedek', lantai: 'plester', punya: {} }, debu: Array(RUMAH.debu).fill(1), sarang: [1, 1, 1], jendela: 0, kardus: 1, siap: 0, tingkat: 1, kucing: 0, tamu: { hari: 0, siapa: 0 }, baru: [], puji: TETANGGA.map(() => []) });

/* Ukuran dan letak */
export const ukuran = (r) => LUAS[r.luas], diDinding = (j) => PERABOT[j].kel === 'dinding';
/** Lebar dan dalam barangnya sesudah diputar. */
export const tapak = (j, a = 0) => { const [l, d] = PERABOT[j].u; return a % 2 && !diDinding(j) ? [d, l] : [l, d]; };
/** Bagian dinding yang tidak bisa ditempeli, dan lantai di depan pintu yang tidak boleh tertutup. */
export const JENDELA = { w: 'B', u: 5, v: 3, l: 5, t: 4 }, DAUN = 2, PINTU = { w: 'K', u: 9, v: 0, l: 3, t: 7 }, LEWAT = [[0, 4], [0, 5]];
const potong = (a, la, b, lb) => a < b + lb && b < a + la, tumpuk = (p, lp, dp, q, lq, dq) => potong(p.x, lp, q.x, lq) && potong(p.z, dp, q.z, dq);
const kotakNya = (t) => { const [l, d] = tapak(t.j, t.a), h = []; for (let x = 0; x < l; x++) for (let z = 0; z < d; z++) h.push([t.x + x, t.z + z]); return h; }, menutupi = (t, x, z) => { const [l, d] = tapak(t.j, t.a); return x >= t.x && x < t.x + l && z >= t.z && z < t.z + d; };
/** Meja di kotak itu, atau null. */
export const mejaDi = (r, x, z, kecuali = null) => r.isi.find((t) => t !== kecuali && PERABOT[t.j].meja && menutupi(t, x, z)) || null;
/** Barang kecil yang sedang berdiri di atas meja ini. */
export const penumpang = (r, t) => (PERABOT[t.j].meja ? r.isi.filter((q) => PERABOT[q.j].kel === 'kecil' && menutupi(t, q.x, q.z)) : []);
/** Tinggi tempat barang kecil berdiri. */
export const tinggiDi = (r, x, z, kecuali) => { const m = mejaDi(r, x, z, kecuali); return m ? PERABOT[m.j].meja : 0; };
/** Alasan sebuah barang tidak bisa ditaruh di situ, atau null kalau bisa. p: { x, z, a } atau { w, u, v }. kecuali: barang yang sedang dipindahkan, beserta yang ada di atasnya. */
export function halangan(s, j, p, kecuali = null) {
  const r = s.rumah, { l, d } = ukuran(r), P = PERABOT[j], lewati = kecuali ? [kecuali, ...penumpang(r, kecuali)] : [], lain = r.isi.filter((t) => !lewati.includes(t));
  if (P.kel === 'dinding') { const [pl, pt] = P.u, panjang = (p.w === 'B' ? l : d) * 2; if (!'BK'.includes(p.w) || p.u < 0 || p.v < 0 || p.u + pl > panjang || p.v + pt > RUMAH.tinggi) return 'luar'; const kena = (q, lebar = 0) => q.w === p.w && potong(p.u, pl, q.u - lebar, q.l + 2 * lebar) && potong(p.v, pt, q.v, q.t); if (kena(JENDELA, DAUN)) return 'jendela'; if (kena(PINTU)) return 'pintu'; return lain.some((t) => t.w && kena({ w: t.w, u: t.u, v: t.v, l: PERABOT[t.j].u[0], t: PERABOT[t.j].u[1] })) ? 'rapat' : null; }
  const [pl, pd] = tapak(j, p.a); if (p.x < 0 || p.z < 0 || p.x + pl > l || p.z + pd > d) return 'luar'; if (P.kel !== 'alas' && LEWAT.some(([x, z]) => potong(p.x, pl, x, 1) && potong(p.z, pd, z, 1))) return 'pintu';
  for (const t of lain) { const K = PERABOT[t.j].kel; if (K === 'dinding' || (K === 'alas') !== (P.kel === 'alas')) continue; const [ql, qd] = tapak(t.j, t.a); if (!tumpuk(p, pl, pd, t, ql, qd)) continue; if (P.kel !== 'kecil' || !PERABOT[t.j].meja) return 'rapat'; } return null;
}
/** Letak terdekat dari p yang boleh dipakai, atau null kalau rumahnya sudah penuh. jauh: paling jauh berapa kotak. */
export function cariTempat(s, j, p, kecuali = null, jauh = 99) {
  if (!halangan(s, j, p, kecuali)) return p; const { l, d } = ukuran(s.rumah); let b = null, nilai = 1e9; const coba = (q, n) => { if (n < nilai && n <= jauh && !halangan(s, j, q, kecuali)) { nilai = n; b = q; } };
  if (diDinding(j)) for (const w of ['B', 'K']) for (let u = 0; u < (w === 'B' ? l : d) * 2; u++) for (let v = 0; v < RUMAH.tinggi; v++) coba({ w, u, v }, hypot(u - p.u, (v - p.v) * 1.5) + (w === p.w ? 0 : 20)); else for (let x = 0; x < l; x++) for (let z = 0; z < d; z++) coba({ x, z, a: p.a }, hypot(x - p.x, z - p.z)); return b;
}

/* Membeli dan memindahkan. Yang ada di gudang dipakai dulu, baru membeli. */
export const punya = (s, j) => s.rumah.gudang[j] || 0, terpasang = (s, j) => s.rumah.isi.filter((t) => t.j === j).length, bisaBayar = (s, j) => punya(s, j) > 0 || (!!PERABOT[j].harga && s.uang >= PERABOT[j].harga), penuh = (s) => s.rumah.isi.length >= RUMAH.batas;
const letaknya = (j, p) => (diDinding(j) ? { w: p.w, u: p.u, v: p.v } : { x: p.x, z: p.z, a: p.a });
/** Memasang satu barang. Mengembalikan { t, bayar }, atau null kalau letaknya tidak boleh, uangnya kurang, atau rumahnya penuh. */
export function pasang(s, j, p) { if (penuh(s) || !bisaBayar(s, j) || halangan(s, j, p)) return null; const bayar = punya(s, j) ? 0 : PERABOT[j].harga; if (bayar) s.uang -= bayar; else s.rumah.gudang[j]--; const t = { j, ...letaknya(j, p) }; if (PERABOT[j].cahaya) t.nyala = true; s.rumah.isi.push(t); s.catatan.perabot++; return { t, bayar }; }
/** Memindahkan barang. Yang ada di atas mejanya ikut, juga kalau mejanya diputar. */
export function pindah(s, t, p) {
  const r = s.rumah; if (!r.isi.includes(t) || halangan(s, t.j, p, t)) return false; if (t.w) { Object.assign(t, letaknya(t.j, p)); return true; }
  const ikut = penumpang(r, t).map((q) => ({ q, i: q.x - t.x, k: q.z - t.z })); let [l, d] = tapak(t.j, t.a); const putaran = (((p.a - t.a) % 4) + 4) % 4; for (let n = 0; n < putaran; n++) { for (const e of ikut) { [e.i, e.k] = [e.k, l - 1 - e.i]; e.q.a = (e.q.a + 1) % 4; } [l, d] = [d, l]; } Object.assign(t, letaknya(t.j, p)); for (const { q, i, k } of ikut) { q.x = t.x + i; q.z = t.z + k; } return true;
}
/** Barangnya masuk gudang, beserta yang ada di atasnya. Mengembalikan daftar yang ikut masuk. */
export function masukGudang(s, t) { const r = s.rumah, semua = r.isi.includes(t) ? [t, ...penumpang(r, t)] : []; r.isi = r.isi.filter((q) => !semua.includes(q)); for (const q of semua) r.gudang[q.j] = punya(s, q.j) + 1; return semua; }
export function nyalakan(s, t) { if (PERABOT[t.j].guna !== 'nyala') return null; if (t.nyala) delete t.nyala; else t.nyala = true; return !!t.nyala; }
/** Memasang foto dari album ke pigura. id: nomor fotonya, atau null untuk mengosongkan. */
export function pajang(s, t, id) { if (t?.j !== 'pigura' || !s.rumah.isi.includes(t)) return false; if (angka(id)) t.foto = id; else delete t.foto; return true; }
/** Nomor semua foto yang sedang dipajang. */
export const dipajang = (s) => new Set(s.rumah.isi.filter((t) => t.foto).map((t) => t.foto));

/* Dinding, lantai, dan memperluas rumah */
export const punyaGaya = (s, g) => !GAYA[g].harga || !!s.rumah.gaya.punya[g];
export function ganti(s, g) { const G = GAYA[g]; if (!G || !punyaGaya(s, g)) return false; s.rumah.gaya[G.di] = g; return true; }
export function beliGaya(s, g) { const h = GAYA[g]?.harga; if (!h || punyaGaya(s, g) || s.uang < h) return false; s.uang -= h; s.rumah.gaya.punya[g] = true; return ganti(s, g); }
/** Ukuran berikutnya, atau null kalau sudah yang paling besar. */
export const luasBerikut = (s) => LUAS[s.rumah.luas + 1] || null;
export function perluas(s) { const b = luasBerikut(s); if (!b || s.uang < b.harga) return false; s.uang -= b.harga; s.rumah.luas++; return true; }

/* Membersihkan rumah yang sebelas tahun kosong. Cukup sekali. */
const goyang = (i, k) => { const x = sin(i * 12.9 + k * 78.2) * 43758.5; return x - floor(x); };
/** Letak gumpalan debu ke-i di lantai, tidak di bawah dipan. */
export const DEBU = Array.from({ length: RUMAH.debu }, (_, i) => { const k = i % 6, b = floor(i / 6), x = 0.36 + k * 0.655 + goyang(i, 1) * 0.2, z = 0.4 + b * 0.82 + goyang(i, 2) * 0.24; return x < 1.15 && z < 1.75 ? [x + 0.1, 1.85 + goyang(i, 3) * 1.4] : [x, z]; });
export const belumDisapu = (s) => s.rumah.debu.reduce((n, x) => n + (x ? 1 : 0), 0), bersih = (s) => !!s.rumah.jendela && !belumDisapu(s) && !s.rumah.sarang.some(Boolean), beres = (s) => bersih(s) && !s.rumah.kardus;
/** Sapunya lewat di titik (x, z). Mengembalikan gumpalan yang baru tersapu. */
export function sapu(s, x, z, r = 0.4) { const h = []; DEBU.forEach(([a, b], i) => { if (s.rumah.debu[i] && hypot(a - x, b - z) < r) { s.rumah.debu[i] = 0; h.push(i); } }); return h; }
export function buangSarang(s, i) { if (!s.rumah.sarang[i]) return false; s.rumah.sarang[i] = 0; return true; }
export function bukaJendela(s) { if (s.rumah.jendela) return false; s.rumah.jendela = 1; return true; }
/** Kardus di bawah dipan. Isinya masuk gudang. */
export function bukaKardus(s) { if (!s.rumah.kardus || !bersih(s)) return false; s.rumah.kardus = 0; for (const j in KARDUS) s.rumah.gudang[j] = punya(s, j) + KARDUS[j]; return true; }

/* Betah: makin banyak macam barangnya, makin tinggi. Yang sejenis hanya dihitung sekali. */
export function nilai(s) { const r = s.rumah, macam = new Set(r.isi.map((t) => t.j)); let n = GAYA[r.gaya.dinding].betah + GAYA[r.gaya.lantai].betah + r.luas * 3; for (const j of macam) n += PERABOT[j].betah; return n; }
/** { nilai, tingkat 1 sampai 5, sampai: 0 sampai 1 ke tingkat berikutnya }. */
export function betah(s) { const n = nilai(s); let k = 1; while (k < BETAH.length && n >= BETAH[k]) k++; return { nilai: n, tingkat: k, sampai: k === BETAH.length ? 1 : (n - BETAH[k - 1]) / (BETAH[k] - BETAH[k - 1]) }; }
export function kemajuan(s, j) { const h = PERABOT[j].hadiah; if (h.hati) return [tingkatHati(s, h.hati[0]), h.hati[1]]; if (h.ikan) return [Object.keys(s.ikan).filter((i) => i !== 'sandal').length, h.ikan]; if (h.kucing) return [s.bulan.temu, h.kucing]; return [s.rumah.tingkat, h.betah]; }
const sudahDapat = (s, j) => s.rumah.gudang[j] !== undefined || terpasang(s, j) > 0;
/** Hadiah yang syaratnya baru terpenuhi masuk gudang. Mengembalikan daftarnya. */
export function terimaHadiah(s) { const h = JENIS.filter((j) => { if (!PERABOT[j].hadiah || sudahDapat(s, j)) return false; const [kini, perlu] = kemajuan(s, j); return kini >= perlu; }); for (const j of h) { s.rumah.gudang[j] = 1; s.rumah.baru.push(j); } return h; }
export function sudahDilihat(s, j) { const i = s.rumah.baru.indexOf(j); if (i < 0) return false; s.rumah.baru.splice(i, 1); return true; }
/** Dipanggil tiap isi rumahnya berubah. Tingkat yang pernah dicapai tidak pernah turun. Mengembalikan { naik: tingkat barunya atau 0, kucing: baru datang, hadiah }. */
export function hitungBetah(s) { const r = s.rumah, { tingkat } = betah(s), naik = tingkat > r.tingkat ? tingkat : 0; if (naik) r.tingkat = naik; const kucing = r.tingkat >= 2 && !r.kucing; if (kucing) r.kucing = s.hari; return { naik, kucing, hadiah: naik ? terimaHadiah(s) : [] }; }

/* Masuk rumah, tamu, dan pujiannya */
/** Dipanggil tiap pemain masuk. Mulai tingkat tiga, sehari satu tetangga ikut bertamu. */
export function masuk(s) { const r = s.rumah, baru = !r.siap; if (baru) { r.siap = 1; r.isi.push(...AWAL.map((t) => ({ ...t }))); } s.catatan.rumah++; if (r.tingkat >= 3 && beres(s) && r.tamu.hari !== s.hari) r.tamu = { hari: s.hari, siapa: (r.tamu.siapa + (r.tamu.hari ? 1 : 0)) % TETANGGA.length }; return { baru }; }
export const tamu = (s) => (s.rumah.tamu.hari === s.hari ? s.rumah.tamu.siapa : -1);
/** Barang yang belum pernah dipuji tamu hari ini. Yang paling berharga didahulukan. Mengembalikan jenisnya, atau null. */
export function pujian(s) { const i = tamu(s); if (i < 0) return null; const p = s.rumah.puji[i], h = s.rumah.isi.map((t) => t.j).filter((j) => !p.includes(j) && !AWAL.some((a) => a.j === j)); return h.sort((a, b) => PERABOT[b].betah - PERABOT[a].betah || JENIS.indexOf(a) - JENIS.indexOf(b))[0] || null; }
/** Mencatat pujiannya. Mengembalikan true kalau hatinya ikut bertambah. */
export function terimaPuji(s, j) { const i = tamu(s), p = s.rumah.puji[i]; p.push(j); if (p.length > RUMAH.puji) return false; s.suka[i]++; return true; }

/* Jalan di dalam rumah */
/** Kotak yang tidak bisa dilewati, sebagai fungsi (x, z). */
export function padat(s, kecuali = null) { const { l, d } = ukuran(s.rumah), isi = new Uint8Array(l * d); for (const t of s.rumah.isi) if (t !== kecuali && (PERABOT[t.j].kel === 'perabot' || PERABOT[t.j].kel === 'kecil')) for (const [x, z] of kotakNya(t)) if (x < l && z < d) isi[z * l + x] = 1; return (x, z) => x < 0 || z < 0 || x >= l || z >= d || isi[z * l + x] === 1; }
const ARAH = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
/** Jarak tiap kotak dari satu kotak, lewat jalan yang bebas. Tidak memotong sudut perabot. */
function medan(s, [ax, az], P) { const { l, d } = ukuran(s.rumah), D = new Float64Array(l * d).fill(1e9), antre = [[ax, az]]; D[az * l + ax] = 0; for (let k = 0; k < antre.length; k++) { const [x, z] = antre[k]; for (const [i, j] of ARAH) { const u = x + i, w = z + j; if (P(u, w) || (i && j && (P(x + i, z) || P(x, z + j)))) continue; const n = D[z * l + x] + (i && j ? 1.42 : 1); if (n < D[w * l + u] - 1e-9) { D[w * l + u] = n; antre.push([u, w]); } } } return D; }
/** Kotak bebas yang paling dekat. Dipakai kalau tempat berdirinya baru saja tertutup perabot. */
export function bebasTerdekat(s, x, z) { const P = padat(s), { l, d } = ukuran(s.rumah); let b = [min(l - 1, 1), min(d - 1, 4)], n = 1e9; for (let i = 0; i < l; i++) for (let k = 0; k < d; k++) { const e = hypot(i - x, k - z); if (!P(i, k) && e < n) { n = e; b = [i, k]; } } return b; }
/** Jalan dari satu kotak ke kotak lain sebagai daftar kotak, atau null kalau tertutup. */
export function jalur(s, dari, ke) { const P = padat(s), { l } = ukuran(s.rumah); if (P(...ke)) return null; const D = medan(s, ke, P); if (D[dari[1] * l + dari[0]] >= 1e9) return null; const h = []; let [x, z] = dari; for (let n = 0; n < 200 && (x !== ke[0] || z !== ke[1]); n++) { let b = null, m = D[z * l + x]; for (const [i, j] of ARAH) { const u = x + i, w = z + j; if (P(u, w) || (i && j && (P(x + i, z) || P(x, z + j))) || D[w * l + u] >= m) continue; m = D[w * l + u]; b = [u, w]; } if (!b) return null; [x, z] = b; h.push(b); } return h; }
/** Kotak bebas di samping barang yang paling cepat dicapai, atau null. depan: hanya dari sisi depannya kalau bisa. */
export function dekati(s, t, dari) { const P = padat(s), { l } = ukuran(s.rumah), D = medan(s, dari, P), [pl, pd] = tapak(t.j, t.a), [fx, fz] = [[0, 1], [1, 0], [0, -1], [-1, 0]][t.a || 0]; let b = null, n = 1e9; for (let x = t.x - 1; x <= t.x + pl; x++) for (let z = t.z - 1; z <= t.z + pd; z++) { const sx = x < t.x || x >= t.x + pl, sz = z < t.z || z >= t.z + pd; if (sx === sz || P(x, z)) continue; const depan = (fx && (fx > 0 ? x >= t.x + pl : x < t.x)) || (fz && (fz > 0 ? z >= t.z + pd : z < t.z)), e = D[z * l + x] + (depan ? 0 : 2.5); if (e < n && D[z * l + x] < 1e9) { n = e; b = [x, z]; } } return b; }

/** Simpanan yang dibaca dari HP dibersihkan: jenis yang tidak dikenal dan letak yang rusak dibuang, dan yang bertumpuk masuk gudang. */
export function rapikan(s) {
  const r = s.rumah, d = awal(), ya = (x) => (x ? 1 : 0); r.luas = max(0, min(LUAS.length - 1, floor(r.luas))); r.gudang = Object.fromEntries(Object.entries(r.gudang).filter(([j, n]) => PERABOT[j] && angka(n) && n >= 0).map(([j, n]) => [j, floor(n)]));
  r.gaya.punya = Object.fromEntries(Object.keys(objek(r.gaya.punya) ? r.gaya.punya : {}).filter((g) => GAYA[g]?.harga && r.gaya.punya[g]).map((g) => [g, true])); for (const k of ['dinding', 'lantai']) if (GAYA[r.gaya[k]]?.di !== k || !punyaGaya(s, r.gaya[k])) r.gaya[k] = d.gaya[k];
  const lama = r.isi.filter((t) => objek(t) && PERABOT[t.j] && (diDinding(t.j) ? bulat(t.u) && bulat(t.v) : bulat(t.x) && bulat(t.z) && bulat(t.a))).slice(0, RUMAH.batas); r.isi = []; const asli = [...lama], jadi = new Map(), urut = { alas: 0, perabot: 1, kecil: 2, dinding: 3 };
  for (const t of lama.sort((a, b) => urut[PERABOT[a.j].kel] - urut[PERABOT[b.j].kel])) { const q = { j: t.j, ...letaknya(t.j, t.w ? t : { ...t, a: ((t.a % 4) + 4) % 4 }) }; if (PERABOT[t.j].guna === 'nyala' && t.nyala) q.nyala = true; if (t.j === 'pigura' && angka(t.foto)) q.foto = t.foto; if (halangan(s, t.j, q)) r.gudang[t.j] = punya(s, t.j) + 1; else { r.isi.push(q); jadi.set(t, q); } }
  r.isi = asli.filter((t) => jadi.has(t)).map((t) => jadi.get(t));
  r.debu = r.debu.map(ya); r.sarang = r.sarang.map(ya); r.tingkat = max(1, min(BETAH.length, floor(r.tingkat))); r.tamu.siapa = max(0, min(TETANGGA.length - 1, floor(r.tamu.siapa))); r.baru = r.baru.filter((j) => PERABOT[j]?.hadiah && sudahDapat(s, j)); r.puji = d.puji.map((_, i) => (Array.isArray(r.puji[i]) ? [...new Set(r.puji[i].filter((j) => PERABOT[j]))] : [])); return r;
}
