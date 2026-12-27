// Lomba yang bisa diputar ulang dari catatan ketukan. Dua HP dan server memakai benih dan catatan yang sama, jadi hasilnya selalu sama
// walaupun sinyalnya berbeda. Tiap HP memakai jamnya sendiri: yang dihitung adalah kapan orangnya mengetuk menurut layarnya, bukan kapan kabarnya sampai.
import { pengacak } from './aturan.js'; import { buatLomba } from './lomba.js';
export const TIK = 60, JEDA_KETUK = 3; // tik per detik, dan jarak terdekat dua ketukan dari orang yang sama
const TAHAN = 10; // tik yang boleh lewat setelah ketukan yang belum pasti: cukup buat mengayun bantal, tapi belum kena
export const kemas = (tik, babak = 0) => tik * 4 + (babak % 4), tikDari = (k) => Math.floor(k / 4);

/** ketuk: dua daftar ketukan terkemas, urut. Isinya boleh bertambah; panggil ulang() kalau ada yang masuk di waktu yang sudah lewat. */
export function buatRekaman(jenis, benih, bot, ketuk = [[], []]) {
  let L, tik, ke; const awal = () => { L = buatLomba(jenis, pengacak(benih), bot); tik = 0; ke = [0, 0]; }; awal();
  function maju(sampai) {
    const kabar = []; while (tik < sampai && L.juara === null) {
      // Kalau ketukannya jatuh di tik yang sama persis, yang didahulukan bergantian.
      for (const i of (benih + tik) % 2 ? [1, 0] : [0, 1]) if (ke[i] < ketuk[i].length && tikDari(ketuk[i][ke[i]]) === tik) L.ketuk(i, ketuk[i][ke[i]++] % 4);
      for (const k of L.maju(1 / TIK)) kabar.push({ ...k, tik }); tik++;
    } return kabar;
  }
  return { ketuk, maju, get L() { return L; }, get tik() { return tik; }, get usai() { return L.juara !== null; }, ulang() { const n = tik; awal(); return maju(n); }, terakhir: (i) => (ketuk[i].length ? tikDari(ketuk[i][ketuk[i].length - 1]) : -JEDA_KETUK) };
}

/** Satu lomba seperti yang terlihat di satu HP.
 *  milik[i]: sisi itu diketuk di HP ini. jauh[i]: sisi itu diketuk di HP lain, jadi catatannya datang lewat server. Sisanya bot.
 *  ketuk dan s: catatan yang sudah ada, dipakai saat menyusul. s[i] berarti semua ketukan sisi i sebelum tik itu sudah lengkap, dan null berarti tidak akan ada ketukan lagi. */
export function buatTanding({ jenis, benih, bot, milik, jauh = [false, false], ketuk = [[], []], s = [0, 0] }) {
  const R = buatRekaman(jenis, benih, bot, ketuk.map((d) => [...d])), lengkap = s.map((n, i) => (jauh[i] ? n ?? Infinity : Infinity)), menonton = !milik.some(Boolean), sudah = new Set(); let jam = 0, gantung = -1, tunda = [];
  const pasti = () => Math.min(...[0, 1].map((i) => (milik[i] ? R.tik : lengkap[i])));
  // Tiap kejadian disampaikan sekali. Pukulan bantal baru disampaikan setelah pasti tidak ada yang lebih dulu.
  function saring(kabar) { const p = pasti(); gantung = -1; return kabar.filter((k) => { const kunci = [k.tik, k.t, k.i, k.kata].join(); if (sudah.has(kunci)) return false; if (k.t === 'pukul' && k.tik >= p) { gantung = k.tik; return false; } sudah.add(kunci); return true; }); }
  const periksa = () => { if (gantung >= 0 && gantung < pasti()) tunda.push(...saring(R.ulang())); };
  // Orang yang menyusul melanjutkan dari catatannya sendiri yang terakhir sampai di server.
  const awal = Math.max(0, ...milik.map((ya, i) => (ya ? s[i] : 0))); if (awal) { saring(R.maju(awal)); jam = R.tik; }
  return {
    get L() { return R.L; }, get tik() { return R.tik; }, get menunggu() { return gantung >= 0 || (R.usai && R.tik > pasti()); }, get selesai() { return R.usai && R.tik <= pasti() && !tunda.length; }, pasti,
    maju(dt) {
      // Penonton hanya memutar yang sudah pasti. Kalau tertinggal jauh, jamnya dipercepat sampai menyusul.
      const sela = pasti() - R.tik, tempo = !menonton ? 1 : sela > 150 ? 3 : sela > 60 ? 1.6 : sela > 25 ? 1.15 : 1; jam += dt * TIK * tempo; const kabar = tunda; tunda = [];
      while (!R.usai && R.tik < Math.floor(jam) && R.tik < (menonton ? pasti() : gantung >= 0 ? gantung + TAHAN : Infinity)) kabar.push(...saringBaru(R.maju(R.tik + 1))); if (R.tik < Math.floor(jam)) jam = R.tik; periksa(); return kabar;
    },
    /** Mengembalikan true kalau ketukannya tercatat. */
    ketuk(i) { if (!milik[i] || R.usai || gantung >= 0 || R.tik - R.terakhir(i) < JEDA_KETUK) return false; R.ketuk[i].push(kemas(R.tik, R.L.babak)); return true; },
    /** Catatan dari HP lain: ketukan mulai nomor dari, dan sampai tik berapa catatannya lengkap. */
    terima(i, dari, daftar, sampai) { if (!jauh[i] || dari > R.ketuk[i].length) return; const baru = daftar.slice(R.ketuk[i].length - dari); R.ketuk[i].push(...baru); lengkap[i] = Math.max(lengkap[i], sampai ?? Infinity); if (baru.some((k) => tikDari(k) < R.tik)) tunda.push(...saring(R.ulang())); periksa(); },
    laporan: (i, dari = 0) => ({ dari, k: R.ketuk[i].slice(dari), s: R.tik }),
  };
  // Kejadian dari tik yang baru saja diputar. Yang masih menggantung dari tik sebelumnya tetap diingat.
  function saringBaru(kabar) { const g = gantung, k = saring(kabar); if (gantung < 0) gantung = g; return k; }
}
/** Lomba dilihat dari sisi seberang, supaya pemilik HP selalu berdiri di kiri. */
export const cermin = (L) => { const b = (d) => d && [d[1], d[0]]; return { jenis: L.jenis, t: L.t, lama: L.lama, aba: L.aba, asli: L.asli, jeda: L.jeda, babak: L.babak, posisi: -L.posisi, hentak: b(L.hentak), sisa: b(L.sisa), gigit: b(L.gigit), macet: b(L.macet), fase: b(L.fase), pukul: b(L.pukul), skor: b(L.skor), jarak: L.jarak && ((i) => L.jarak(1 - i)), juara: L.juara === null ? null : 1 - L.juara }; };

/** Wasit di server. t: { jenis, benih, bot, k, s, mati } yang bisa disimpan sebagai JSON. k: ketukan tiap sisi, s: tik terakhir yang lengkap, mati: sisi yang HP-nya menghilang. */
export function buatWasit(t) {
  const R = buatRekaman(t.jenis, t.benih, t.bot, t.k), batas = (x) => (t.bot[x] || t.mati[x] ? Infinity : t.s[x]);
  return {
    get L() { return R.L; }, get tik() { return R.tik; },
    /** Mencatat laporan satu HP. paling: tik terjauh yang masuk akal menurut jam server. Mengembalikan ketukan yang baru, atau null kalau laporannya tidak sah. */
    catat(x, { dari, k, s }, paling = Infinity) {
      if (t.bot[x] || t.mati[x]) return []; const ada = t.k[x].length; if (!Number.isInteger(dari) || dari < 0 || dari > ada || !Array.isArray(k) || k.length > 400 || !Number.isInteger(s) || s < 0 || s > paling) return null;
      const baru = k.slice(ada - dari); let akhir = R.terakhir(x); for (const v of baru) { if (!Number.isInteger(v)) return null; const n = tikDari(v); if (n < t.s[x] || n > paling || n - akhir < JEDA_KETUK) return null; akhir = n; }
      t.k[x].push(...baru); t.s[x] = Math.max(t.s[x], s); return baru;
    },
    /** Memutar sejauh yang sudah pasti. Mengembalikan 0 atau 1 kalau sudah ada juaranya. */
    putuskan() { R.maju(Math.min(batas(0), batas(1))); return R.L.juara; },
    /** Sisi yang sedang ditunggu, atau -1 kalau tidak ada. */
    ditunggu() { const [a, b] = [batas(0), batas(1)]; return Math.min(a, b) === Infinity ? -1 : a <= b ? 0 : 1; },
  };
}
