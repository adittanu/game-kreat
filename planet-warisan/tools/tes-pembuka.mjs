// Tes aturan cerita pembuka, tanpa browser: node planet-warisan/tools/tes-pembuka.mjs
import * as A from '../src/pembuka/aturan.js'; import * as Kata from '../src/pembuka/kata.js';
let lolos = 0; const gagal = [], cek = (nama, ya, isi = '') => { if (ya) lolos++; else gagal.push(`${nama} ${typeof isi === 'string' ? isi : JSON.stringify(isi)}`); }, putar = (k, detik, m = {}) => { const semua = []; for (let i = 0; i < Math.round(detik * 60); i++) { A.maju(k, typeof m === 'function' ? m(k, i) : m); semua.push(...k.kabar); k.kabar = []; } return semua; }, ada = (d, jenis) => d.filter((e) => e.jenis === jenis).length;
const di = (langkah) => { const k = A.mulai(1); while (k.langkah !== langkah) { A.maju(k, A.bantu(k)); } k.kabar = []; return k; };

/* Dari awal sampai akhir */
{ const k = A.mulai(1), urut = []; let t = 0; while (!k.selesai && t < 200) { A.maju(k, A.bantu(k)); t += A.LANGKAH; for (const e of k.kabar) urut.push(e.langkah || e.jenis); k.kabar = []; } cek('ceritanya sampai selesai', k.selesai, t); cek('sekitar satu menit', t > 32 && t < 62, t.toFixed(1)); cek('urutannya benar', urut.filter((u) => A.URUT.flat().includes(u)).join() === 'surat,kunci,tuas,terbang,mendarat,buku', urut); cek('semua bintang di jalur bisa disentuh', k.kena === A.BINTANG.length, k.kena); console.log(`Orang yang terus maju selesai dalam ${t.toFixed(0)} detik.`); }
/* Didiamkan: tidak pernah macet dalam keadaan rusak, dan yang butuh jari menunggu */
for (const [l, detik] of [['paket', 30], ['surat', 30], ['kunci', 30], ['tuas', 30], ['mendarat', 30], ['buku', 30]]) { const k = di(l); putar(k, detik); cek(`${l} menunggu jarinya`, k.langkah === l); cek(`${l} punya petunjuk`, l === 'buku' || Kata.PETUNJUK[A.saran(k)], A.saran(k)); cek(`${l} keadaannya sehat`, Object.values(k).every((v) => typeof v !== 'number' || Number.isFinite(v))); }
{ const k = di('terbang'), d = putar(k, 13.1); cek('terbang jalan sendiri walau didiamkan', k.langkah === 'mendarat'); cek('lurus terus tidak menabrak cangkir', !ada(d, 'tumpah')); cek('Nini Anteh melambai sekali', ada(d, 'lambai') === 1); }
/* Lakban */
{ const k = A.mulai(1); putar(k, 0.1, { tarik: 1 }); cek('lakban tidak langsung lepas', k.kupas < 0.4, k.kupas); const v = k.kupas; putar(k, 0.5, { tarik: 0 }); cek('lakban tidak menempel lagi', k.kupas === v); const d = putar(k, 1, { tarik: 1 }); cek('kardusnya terbuka sekali', ada(d, 'terbuka') === 1); }
/* Surat: kuncinya tidak bisa diambil sebelum suratnya sampai */
{ const k = di('surat'); putar(k, 0.8, { ambil: true }); cek('jari yang masih menekan tidak langsung mengambil kunci', !k.diambil); putar(k, 0.5, { ambil: true }); cek('kuncinya terambil', k.diambil); }
/* Mesinnya batuk dua kali, dan yang ketiga menyala */
{ const k = di('kunci'); putar(k, 1); const d = putar(k, 0.7, { pegang: true, putar: 0.05 }); cek('putaran pertama batuk', k.coba === 1 && ada(d, 'batuk') === 1 && !k.mesin, k.coba); putar(k, 1.2); cek('kuncinya balik sendiri', k.kunci < 0.05, k.kunci); putar(k, 0.3, { pegang: true, putar: -0.05 }); cek('diputar terbalik tidak merusak', k.kunci === 0); const e = putar(k, 6, { pegang: true, putar: 0.05 }); cek('yang ketiga menyala', k.mesin && k.coba === 3 && ada(e, 'nyala') === 1, k.coba); }
/* Tuas yang dilepas di tengah jalan balik lagi */
{ const k = di('tuas'); putar(k, 0.12, { dorong: 0.6 }); const v = k.tuas; putar(k, 0.5); cek('tuas balik kalau dilepas', v > 0.4 && k.tuas === 0, `${v} ${k.tuas}`); putar(k, 0.4, { dorong: 1 }); cek('terangkat', k.lepas); }
/* Terbang */
{ const k = di('terbang'), d = putar(k, 4, { geser: -0.6 }); cek('cangkirnya tersenggol sekali', ada(d, 'tumpah') === 1); cek('sesudah ketumpahan tetap di layar', Math.abs(k.x) <= 1); putar(k, 2, { geser: 9 }); cek('tidak bisa keluar layar', k.x <= 1 && k.x > 0.9, k.x); }
/* Obrolan sambutan */
{ const k = di('mendarat'); putar(k, 2.6); cek('tetangga mulai bicara', k.baris === 0); putar(k, 0.2, { ketuk: true }); cek('ketukan yang terlalu cepat diabaikan', k.baris === 0); let n = 0; while (!k.jepret && n++ < 9) { putar(k, 0.5); putar(k, 1 / 60, { ketuk: true }); } cek('satu ketukan satu kalimat', n === A.BARIS, n); }
/* Kalimat */
cek('sambutannya lengkap', Kata.SAMBUTAN.length === A.BARIS && Kata.SAMBUTAN.every((s) => s.kata.length < 70)); cek('tiap langkah punya tulisan cerita', A.URUT.flat().every((l) => l in Kata.KISAH)); cek('tiap petunjuk ada kalimatnya', ['lakban', 'ambil', 'putar', 'putarLagi', 'dorong', 'belok', 'lanjut'].every((p) => Kata.PETUNJUK[p]));
{ const k = A.mulai(3); for (let i = 0; i < 700; i++) A.maju(k, A.bantu(k)); const s = JSON.parse(JSON.stringify(k)); for (let i = 0; i < 600; i++) { A.maju(k, A.bantu(k)); A.maju(s, A.bantu(s)); } cek('bisa disalin sebagai JSON', JSON.stringify(k) === JSON.stringify(s)); }
console.log(gagal.length ? gagal.join('\n') : `Semua ${lolos} pemeriksaan pembuka lolos.`); process.exitCode = gagal.length ? 1 : 0;
