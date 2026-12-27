// Aturan main Sultan Kaki Lima. Tidak menyentuh tampilan, jadi bisa dites tanpa browser dan dipakai lagi oleh server online.
// Keadaan permainan (s) berupa objek biasa yang bisa disimpan sebagai JSON, dan acakannya ikut di dalamnya.
// Semua pemain memilih bersamaan. Kumpulkan dulu pilihan mereka, lalu panggil lakukan(s, pilihan). Hasilnya daftar kejadian untuk dianimasikan.
//   tahap 'pilih' : { dadu: 0 | 1 }, atau { ke: kotak } kalau pemain itu baru turun dari bianglala
//   tahap 'suit'  : 'gajah' | 'orang' | 'semut' dari pemain yang berebut kotak yang sama
//   tahap 'razia' : 'kabur' | 'nekat'
// Bot dan pemain hanya boleh melihat pandangan(s), bukan s langsung.
import { ANGKA, PAPAN, sisi } from './papan.js';

export const SUIT = ['gajah', 'orang', 'semut'];
export const KEJUTAN = ['hujan', 'viral', 'thr', 'kondangan', 'bocor'];
const KALAH = { gajah: 'semut', orang: 'gajah', semut: 'orang' };

const acak = (s) => { s.benih = (s.benih + 0x6d2b79f5) | 0; let t = Math.imul(s.benih ^ (s.benih >>> 15), 1 | s.benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const antara = (s, a, b) => a + Math.floor(acak(s) * (b - a + 1));
const salahSatu = (s, d) => d[Math.floor(acak(s) * d.length)];
const bulat = (n) => Math.round(n);

export function mulai({ pemain = 4, benih = 1, angka = {} } = {}) {
  const A = { ...ANGKA, ...angka }, s = { benih: benih | 0, A, ronde: 0, tahap: 'pilih', pemain: Array.from({ length: pemain }, () => ({ uang: A.modal, permen: 0, di: 0, parkir: false, bebas: false })), kotak: PAPAN.map(() => ({ milik: null, tingkat: 0, tutup: false, dobel: false })), dadu: [], hujan: false, viral: null, suit: [], razia: null, jadwal: [], juara: null };
  s.jadwal = A.razia.map(([a, b]) => antara(s, a, b)); rondeBaru(s, []); return s;
}

export const jamRamai = (s) => s.ronde > s.A.ronde - s.A.ramai;
// Harga sekali jajan di satu kotak saat ini.
export function hargaJajan(s, n) {
  const k = s.kotak[n]; if (!k.tingkat || k.tutup) return 0;
  let h = PAPAN[n].harga * s.A.jajan[k.tingkat]; if (jamRamai(s)) h *= 2; if (k.dobel) h *= 2; if (s.viral === n) h *= 3;
  if (s.hujan) h *= { dingin: 0.5, panas: 1.5, biasa: 1 }[PAPAN[n].rasa]; return bulat(h);
}
export const biayaNaik = (s, n) => (s.kotak[n].tingkat < 3 ? bulat(PAPAN[n].harga * s.A.naik[s.kotak[n].tingkat]) : Infinity);
export const nilaiLapak = (s, n) => { let v = 0; for (let t = 0; t < s.kotak[n].tingkat; t++) v += bulat(PAPAN[n].harga * s.A.naik[t]); return v; };
export const milik = (s, i) => PAPAN.map((_, n) => n).filter((n) => s.kotak[n].milik === i);
export const kekayaan = (s, i) => s.pemain[i].uang + milik(s, i).reduce((j, n) => j + nilaiLapak(s, n), 0);
// Yang lewat di depan lapak orang dipanggil pedagangnya, lalu jajan sedikit.
export const hargaLewat = (s, i, n) => (s.kotak[n].tingkat && s.kotak[n].milik !== i ? bulat(hargaJajan(s, n) * s.A.lewat) : 0);
export const dilewati = (dari, ke) => { const d = []; for (let n = (dari + 1) % 20; n !== ke; n = (n + 1) % 20) d.push(n); return d; };
export const tujuan = (s, i, p) => (s.pemain[i].bebas ? p.ke : (s.pemain[i].di + s.dadu[i][p.dadu]) % 20);

// Siapa saja yang dadunya juga bisa sampai di lapak kosong ini dan sanggup membukanya. Kalau benar-benar datang bersamaan, mereka suit.
export const pesaing = (s, i, n) => (s.kotak[n].milik !== null || PAPAN[n].jenis !== 'lapak' ? [] : s.pemain.map((_, x) => x).filter((x) => x !== i && !s.pemain[x].bebas && s.pemain[x].uang >= biayaNaik(s, n) && [0, 1].some((dadu) => tujuan(s, x, { dadu }) === n)));

function bayar(s, ev, dari, ke, n, sebab, lain) { if (dari !== null) s.pemain[dari].uang -= n; if (ke !== null) s.pemain[ke].uang += n; ev.push({ e: 'uang', dari, ke, n, sebab, ...lain }); }

const kocok = (s, d) => { for (let i = d.length; i > 1; i--) { const j = antara(s, 0, i - 1); [d[i - 1], d[j]] = [d[j], d[i - 1]]; } return d; };
// Di ronde pertama semua orang masih di Gapura, jadi dadunya dibagi: tiap orang punya satu lapak yang tidak bisa direbut siapa pun.
// Dadu satunya menuju Kang Parkir atau lapak yang juga bisa didatangi satu orang lain. Pembagiannya diacak, jadi tidak ada yang diuntungkan.
function daduPembuka(s) {
  const buka = kocok(s, [1, 2, 3, 4, 5, 6].filter((n) => PAPAN[n].jenis === 'lapak')), lain = [1, 2, 3, 4, 5, 6].filter((n) => !buka.slice(0, 4).includes(n)), kedua = kocok(s, [...lain, ...lain]);
  return s.pemain.map((_, i) => kocok(s, [buka[i], kedua[i]]));
}

function rondeBaru(s, ev) {
  s.ronde++; s.tahap = 'pilih'; s.dadu = s.ronde === 1 && s.pemain.length === 4 ? daduPembuka(s) : s.pemain.map(() => { const a = antara(s, 1, 6); let b = antara(s, 1, 5); if (b >= a) b++; return [a, b]; });
  ev.push({ e: 'ronde', ke: s.ronde, ramai: jamRamai(s), dadu: s.dadu });
}

function buka(s, ev, i, n) {
  const b = biayaNaik(s, n), p = s.pemain[i]; if (p.uang < b) { if (Number.isFinite(b)) ev.push({ e: 'kurang', siapa: i, kotak: n, butuh: b }); return; }
  bayar(s, ev, i, null, b, 'lapak', { kotak: n }); s.kotak[n].milik = i; s.kotak[n].tingkat++; s.kotak[n].tutup = false; ev.push({ e: 'lapak', siapa: i, kotak: n, tingkat: s.kotak[n].tingkat });
}

// Lewat gapura: satu lapak naik kelas gratis. Yang dipilih tingkatnya paling tinggi, lalu yang paling mahal. Kalau tidak ada, dapat uang.
function gapura(s, ev, i) {
  const n = milik(s, i).filter((x) => s.kotak[x].tingkat < 3).sort((a, b) => s.kotak[b].tingkat - s.kotak[a].tingkat || PAPAN[b].harga - PAPAN[a].harga)[0];
  if (n === undefined) return bayar(s, ev, null, i, s.A.gapura, 'gapura'); s.kotak[n].tingkat++; ev.push({ e: 'lapak', siapa: i, kotak: n, tingkat: s.kotak[n].tingkat, gratis: true });
}

function kejutan(s, ev, i) {
  const punya = milik(s, i), jenis = salahSatu(s, punya.length ? KEJUTAN : KEJUTAN.filter((k) => k !== 'viral')); ev.push({ e: 'kejutan', siapa: i, jenis });
  if (jenis === 'hujan') s.hujanNanti = true;
  if (jenis === 'viral') { s.viralNanti = salahSatu(s, punya); ev.push({ e: 'viral', kotak: s.viralNanti }); }
  if (jenis === 'thr') bayar(s, ev, null, i, 25, 'thr');
  if (jenis === 'kondangan') s.pemain.forEach((_, j) => { if (j !== i) bayar(s, ev, i, j, 5, 'kondangan'); });
  if (jenis === 'bocor') bayar(s, ev, i, null, 10, 'bocor');
}

function jalan(s, ev, pilihan) {
  const kosong = {}, asal = s.pemain.map((p) => p.di);
  s.pemain.forEach((p, i) => { const n = tujuan(s, i, pilihan[i]); if (p.parkir) { bayar(s, ev, i, null, s.A.parkir, 'parkir'); p.parkir = false; } ev.push({ e: 'jalan', siapa: i, dari: asal[i], ke: n, terbang: p.bebas }); if (!p.bebas) for (const x of dilewati(asal[i], n)) { const h = hargaLewat(s, i, x); if (h) { bayar(s, ev, i, s.kotak[x].milik, h, 'lewat', { kotak: x }); p.permen++; } } if (!p.bebas && n < asal[i]) gapura(s, ev, i); p.di = n; p.bebas = false; });
  // Jajan dihitung lebih dulu untuk semua orang, supaya urutan pemain tidak berpengaruh.
  s.pemain.forEach((p, i) => {
    const k = s.kotak[p.di]; if (PAPAN[p.di].jenis !== 'lapak') return; if (k.milik === null) { (kosong[p.di] ||= []).push(i); return; } if (k.milik === i) return;
    const h = hargaJajan(s, p.di); if (!h) { ev.push({ e: 'tutup', siapa: i, kotak: p.di }); return; }
    if (p.permen >= s.A.permen) { p.permen -= s.A.permen; ev.push({ e: 'permen', siapa: i, kotak: p.di, pakai: true }); } else { bayar(s, ev, i, k.milik, h, 'jajan', { kotak: p.di }); p.permen++; ev.push({ e: 'permen', siapa: i, jumlah: p.permen }); }
  });
  s.pemain.forEach((p, i) => {
    const j = PAPAN[p.di].jenis; if (s.kotak[p.di].milik === i) buka(s, ev, i, p.di);
    if (j === 'parkir') p.parkir = true; if (j === 'bianglala') { p.bebas = true; ev.push({ e: 'bianglala', siapa: i }); } if (j === 'kejutan') kejutan(s, ev, i);
    if (j === 'arisan') { const w = antara(s, 0, s.pemain.length - 1); s.pemain.forEach((_, x) => { if (x !== w) bayar(s, ev, x, w, s.A.arisan, 'arisan'); }); ev.push({ e: 'arisan', siapa: i, menang: w }); }
  });
  s.suit = []; for (const [n, siapa] of Object.entries(kosong)) { const mampu = siapa.filter((i) => s.pemain[i].uang >= biayaNaik(s, +n)); if (mampu.length > 1) s.suit.push({ kotak: +n, siapa: mampu }); else buka(s, ev, mampu[0] ?? siapa[0], +n); }
  if (s.suit.length) { s.tahap = 'suit'; ev.push({ e: 'suit', rebutan: s.suit }); } else sesudahJalan(s, ev);
}

function suit(s, ev, pilihan) {
  for (const { kotak, siapa } of s.suit) {
    const jenis = [...new Set(siapa.map((i) => pilihan[i]))]; let sisa = siapa; if (jenis.length === 2) { const unggul = KALAH[jenis[0]] === jenis[1] ? jenis[1] : jenis[0]; sisa = siapa.filter((i) => pilihan[i] === unggul); }
    const menang = sisa.length === 1 ? sisa[0] : salahSatu(s, sisa); ev.push({ e: 'suitSelesai', kotak, siapa, pilihan: siapa.map((i) => pilihan[i]), menang, undian: sisa.length > 1 }); buka(s, ev, menang, kotak);
  }
  s.suit = []; sesudahJalan(s, ev);
}

function sesudahJalan(s, ev) {
  // Pengunjung pasar ikut jajan, lalu lapak yang tadi bersembunyi buka lagi.
  s.pemain.forEach((_, i) => { const n = milik(s, i).reduce((j, k) => j + bulat(hargaJajan(s, k) * s.A.omzet), 0); if (n) bayar(s, ev, null, i, n, 'omzet'); });
  for (const k of s.kotak) { k.tutup = false; k.dobel = false; } s.hujan = !!s.hujanNanti; s.viral = s.viralNanti ?? null; s.hujanNanti = false; s.viralNanti = null;
  if (s.jadwal.includes(s.ronde) && s.kotak.some((k) => k.tingkat)) { const terlihat = antara(s, 0, 3), lain = [0, 1, 2, 3].filter((x) => x !== terlihat); s.razia = { terlihat, kedua: salahSatu(s, lain) }; s.tahap = 'razia'; ev.push({ e: 'sirene', terlihat }); } else tutupRonde(s, ev);
}

function razia(s, ev, pilihan) {
  const kena = [s.razia.terlihat, s.razia.kedua]; ev.push({ e: 'razia', kena, pilihan });
  s.pemain.forEach((p, i) => { for (const n of milik(s, i)) {
    const k = s.kotak[n];
    // Gerobak kabur gratis, tenda perlu ongkos bongkar, dan kios tidak bisa dibawa lari.
    if (pilihan[i] === 'kabur' && k.tingkat < 3) { if (k.tingkat === 2) bayar(s, ev, i, null, s.A.bongkar, 'bongkar', { kotak: n }); k.tutup = true; ev.push({ e: 'kabur', siapa: i, kotak: n }); continue; }
    if (kena.includes(sisi(n))) { const t = bulat(nilaiLapak(s, n) * s.A.tebus); if (p.uang >= t) bayar(s, ev, i, null, t, 'tebus', { kotak: n }); else { k.milik = null; k.tingkat = 0; ev.push({ e: 'disita', siapa: i, kotak: n }); } }
    else if (pilihan[i] === 'nekat') { if (s.A.hadiahNekat === 'dobel') k.dobel = true; else bayar(s, ev, null, i, bulat(hargaJajan(s, n) * s.A.borong), 'borong', { kotak: n }); }
  } });
  s.razia = null; tutupRonde(s, ev);
}

function tutupRonde(s, ev) {
  if (s.ronde < s.A.ronde) return rondeBaru(s, ev);
  s.tahap = 'selesai'; const k = s.pemain.map((_, i) => kekayaan(s, i)), atas = Math.max(...k); s.juara = k.map((v, i) => i).filter((i) => k[i] === atas); ev.push({ e: 'selesai', kekayaan: k, juara: s.juara });
}

// Apakah pemain i harus memilih di tahap ini. Yang tidak perlu memilih cukup menunggu.
export const perlu = (s, i) => (s.tahap === 'pilih' ? true : s.tahap === 'suit' ? s.suit.some((r) => r.siapa.includes(i)) : s.tahap === 'razia' ? s.kotak.some((k) => k.milik === i) : false);
export function lakukan(s, pilihan) { const ev = []; ({ pilih: jalan, suit, razia })[s.tahap](s, ev, pilihan); return ev; }
// Yang boleh diketahui pemain: semuanya, kecuali benih acakan, jadwal razia, dan sisi kedua yang akan didatangi truk.
// Hasilnya untuk dibaca saja, karena isinya masih menunjuk ke s.
export function pandangan(s) { const { benih, jadwal, razia, ...v } = s; v.razia = razia && { terlihat: razia.terlihat }; return v; }
