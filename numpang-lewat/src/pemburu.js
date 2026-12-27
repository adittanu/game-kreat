// Layar waktu pemain menjadi hantu: isi dua tombolnya, tanda di pinggir layar, serta bunyi dan pesan tiap kejadian. Aturannya ada di kendali.js.
import { ANGKA, ruang } from './aturan.js'; import { jurusHantu, tawaranHantu } from './kendali.js'; import { ATUR, sedangMengejar } from './hantu.js'; import { KATA, ORANG, TOMBOL_HANTU } from './kata.js'; import * as suara from './suara.js';
const { hypot, ceil, min, max } = Math, B = KATA.hantu;
/* alat: { A, pesan, kabar, sekali, kilat, getar, tulisTanda, gambarLampu, simpanan } dari main.js. */
export function buatPemburu(alat) {
  const { A, pesan, kabar, sekali, kilat, getar, tulisTanda, gambarLampu, simpanan } = alat; let modeLalu = '', lamaMode = 1, tanda = [], jedaTanda = 0, tangkapan = 0, terbukaDulu = false; const nama = (o) => ORANG[o.siapa].nama, baru = () => (simpanan.mainHantu || 0) <= 3;
  return {
    mulai() { modeLalu = ''; tanda = []; tangkapan = 0; terbukaDulu = false; },
    /** Isi tombol besar: kelas tampilannya, tulisannya, dan seberapa penuh lingkarannya. */
    aksi(s) {
      const h = s.hantu, t = tawaranHantu(s); if (h.mode !== modeLalu) { modeLalu = h.mode; lamaMode = max(0.1, h.tm); } if (!t) return { kelas: 'giat', teks: TOMBOL_HANTU.sibuk[h.mode] || '', isi: h.tm > 0 && h.tm < 90 ? 1 - h.tm / lamaMode : 0 };
      if (t.tunggu > 0) return { kelas: 'giat', teks: `Tunggu ${ceil(t.tunggu)}`, isi: 1 - t.tunggu / ANGKA.manusia.kunci }; return { kelas: t.ada ? 'ada' : 'kosong', teks: TOMBOL_HANTU[t.j], isi: 0 };
    },
    /** Isi tombol jurus. p: seberapa siap, 0 sampai 1. */
    jurus(s) {
      const h = s.hantu, t = jurusHantu(s); if (!t) return null; const penuh = t.j === 'terbang' ? ATUR.kunti.cdTerbang : t.j === 'terjang' ? ATUR.wowo.cdTerjang : ATUR[h.jenis].cd || 1; return { teks: TOMBOL_HANTU[t.j], tunggu: t.tunggu > 0 ? ceil(t.tunggu) : 0, siap: t.siap, p: t.tunggu > 0 ? 1 - min(1, t.tunggu / penuh) : 1 };
    },
    /** Tanda di pinggir layar: [jenis, x, z, menyala]. Yang terpenting lebih dulu. */
    penunjuk(s) {
      const h = s.hantu, P = ruang(s).peta, isi = tanda.filter((q) => q.sampai > s.t).map((q) => [q.j, q.x, q.z, true]); if (h.mode === 'pisang') { P.kebun.map((k, i) => ['daun', k.x, k.z, h.akan === i, hypot(k.x - h.x, k.z - h.z)]).filter((k) => k[4] > 3).sort((a, b) => b[3] - a[3] || a[4] - b[4]).forEach((k) => isi.push(k)); return isi; }
      if (!s.siap) P.petromak.map((l, i) => [l, s.lampu[i], hypot(l.x - h.x, l.z - h.z)]).filter(([, q]) => !q.nyala).sort((a, b) => a[2] - b[2]).slice(0, 4).forEach(([l]) => isi.push(['api', l.x, l.z])); else P.gapura.forEach((g, i) => { if (!s.gapura.some((q) => q.buka) || s.gapura[i].buka) isi.push(['pintu', P.kentongan[i].x, P.kentongan[i].z]); }); return isi;
    },
    /** Petunjuk yang muncul waktu dibutuhkan, dan suasana suaranya. */
    langkah(s, bolehPetunjuk) {
      const h = s.hantu, M = ANGKA.manusia, kejar = sedangMengejar(h); suara.suasana({ jauh: 11, kejar: kejar && s.t > M.kunci, main: true, gaib: false, sembunyi: false }); if (!terbukaDulu && s.t > M.kunci) { terbukaDulu = true; suara.bunyi('bangun'); getar(60); pesan(B.terbuka, 2, true); return; } if (!bolehPetunjuk) return;
      if (baru() && s.t > M.kunci + 5) { const j = jurusHantu(s); if (j?.siap && !kejar && (j.j === 'terbang' || j.j === 'nyamar' || j.j === 'terjang') && sekali(`jurus-${j.j}`, B.jurus[j.j], 4)) return; if (h.mode === 'pisang' && h.tunda <= 0 && sekali('pisang', B.pisang, 4.5)) return; if (h.mode === 'samar' && sekali('samar', B.samar, 4)) return; if (tawaranHantu(s)?.j === 'periksa') sekali('periksa', B.periksa, 2.6); }
    },
    /** Kejadian dari aturan. */
    tangani(s, k) {
      const h = s.hantu, o = k.o >= 0 ? s.orang[k.o] : null, n = o ? nama(o) : '', dx = k.x === undefined ? 0 : k.x - h.x, dz = k.x === undefined ? 0 : k.z - h.z, d = hypot(dx, dz), j = k.j;
      if (j === 'langkah') { if (d < 9) suara.dari('langkah', dx, dz, { lari: k.lari, kuat: 0.6 }); return; } if (j === 'dug') { suara.bunyi('dug', { kuat: 0.4 }); return; } if (j === 'tawa' || j === 'geram') { suara.bunyi(j, { kuat: 0.35, basah: 0.4 }); return; }
      if (j === 'terdengar') { tanda = tanda.filter((q) => hypot(q.x - k.x, q.z - k.z) > 5).slice(-2); tanda.push({ j: 'bunyi', x: k.x, z: k.z, sampai: s.t + 2.4 }); if (baru()) sekali('riak', B.riak, 3.4); return; }
      if (j === 'firasat') { tanda.push({ j: 'orang', x: k.x, z: k.z, sampai: s.t + 4 }); suara.bunyi('isyarat', { kuat: 0.4 }); sekali('firasat', B.firasat, 3); return; } if (j === 'napas') { suara.dari('lepas', dx, dz, { kuat: 1.2 }); tulisTanda('dug', k.x, k.z, 'hhh…', 0.35); if (baru()) sekali('napas', B.napas, 2.6); return; }
      if (j === 'kepergok') { suara.bunyi({ kunti: 'tawa', pocong: 'dug', wowo: 'geram' }[h.jenis], { kuat: 0.55 }); getar(30); return; }
      if (j === 'kena') { tangkapan++; suara.bunyi('kena'); kilat('rgba(255,120,60,.55)', 340); getar([90, 40, 60]); pesan(tangkapan < 3 ? B.kenaDulu(n) : B.kena(n), 2.6); return; }
      if (j === 'digondol') { suara.bunyi('kena'); suara.bunyi('digondol', { kuat: 0.8 }); suara.bunyi({ kunti: 'puas', pocong: 'dug', wowo: 'geram' }[h.jenis]); kilat('rgba(255,90,40,.7)', 520); getar([140, 50, 140]); pesan(B.digondol(n), 2.4, true); if (sekali('panci', '', 0)) kabar(B.panci, 3.6); return; }
      if (j === 'gugur') { suara.bunyi('gugur'); if (k.cara !== 'waktu') { suara.bunyi('kena'); kilat('rgba(255,90,40,.7)', 520); getar([140, 50, 140]); pesan(B.gugur(n), 2.6, true); } else kabar(B.gugur(n), 2.6); return; }
      if (j === 'nyala') { gambarLampu(true); suara.dari('nyala', dx, dz, { kuat: 1.6 }); kabar(B.nyala(k.sisa), 2.8); tanda.push({ j: 'bunyi', x: k.x, z: k.z, sampai: s.t + 4 }); return; } if (j === 'siap') { suara.bunyi('siap'); pesan(B.siap, 4); getar(80); return; }
      if (j === 'tok') { suara.dari('tok', dx, dz, { p: k.p, kuat: 1.5 }); if (s.t > jedaTanda) { jedaTanda = s.t + 0.7; tulisTanda('geram', k.x, k.z, 'TOK', 0.5); } sekali(`tok${k.i}`, B.tok, 2.6); return; } if (j === 'panci') { suara.dari('panci', dx, dz, { kuat: 1.3 }); if (d < 24) tulisTanda('geram', k.x, k.z, 'TENG', max(0.15, 0.7 - d / 34)); return; }
      if (j === 'retak') { suara.dari('retak', dx, dz, { kuat: 1.5 }); pesan(B.retak, 3); getar(90); return; } if (j === 'buka') { suara.dari('buka', dx, dz, { kuat: 1.5 }); pesan(B.buka, 3); return; } if (j === 'lolos') { suara.bunyi('lolos', { kuat: 0.4 }); kabar(B.lolos(n), 2.4); return; } if (j === 'kembali') { kabar(k.oleh >= 0 ? B.ditolong(n) : B.lepas(n), 2.4); return; }
      if (j === 'kokok') { suara.bunyi('kokok', { n: k.n }); pesan(B.kokok[k.n - 1], 3.2); return; } if (j === 'belumSiap') { suara.bunyi('ketuk', { kuat: 0.5 }); return; } if (j === 'menyamar') { pesan(B.menyamar(n), 2.6); return; } if (j === 'bangun') { pesan(B.bangun, 4); return; }
      if (j === 'letup') { suara.dari('letup', dx, dz); if (d > 6) tulisTanda('geram', k.x, k.z, 'BUM', max(0.2, 0.9 - d / 45)); return; } if (j === 'jepret') { suara.dari('jepret', dx, dz); if (k.kena) kilat('rgba(240,248,255,.95)', 700); return; } if (j === 'ketemu') { suara.bunyi('ketemu'); pesan(B.ketemu(n), 1.6, true); return; }
      if (j === 'hampa') { suara.dari('pintu', dx, dz); return; } if (B.diri[j]) pesan(B.diri[j], 2.2); if (['jatuh', 'silau', 'tertimpa', 'tabrak'].includes(j)) getar([60, 30, 90]); if (!['pergi', 'cek', 'pas', 'lumayan', 'luput', 'sembunyi', 'salin', 'lepasSamar', 'obati', 'tolong', 'segar', 'reda', 'selamat', 'timba', 'sahut', 'isyarat', 'batuk'].includes(j)) alat.bunyikan(k);
    },
  };
}
