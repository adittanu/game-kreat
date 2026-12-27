// Tes aturan tanpa browser: node tools/tes-aturan.mjs
import assert from 'node:assert/strict'; import { biayaNaik, hargaJajan, hargaLewat, kekayaan, lakukan, mulai, pandangan, pesaing, tujuan } from '../src/aturan.js'; import { PAPAN, letak, sisi } from '../src/papan.js'; import { mainkan } from './timbang.mjs';
let n = 0; const tes = (nama, f) => { f(); n++; console.log('ok  ' + nama); };
// Papan buatan: pemain 0 berdiri di kotak di[0], dan dadunya diatur supaya sampai di tujuan yang diinginkan.
const siap = (di, dadu, lapak = {}) => { const s = mulai({ benih: 5 }); s.jadwal = []; s.pemain.forEach((p, i) => { p.di = di[i]; }); s.dadu = dadu.map((d) => [d, d]); for (const [k, [milik, tingkat]] of Object.entries(lapak)) Object.assign(s.kotak[k], { milik, tingkat }); return s; };
const semua = (x) => [x, x, x, x], D0 = semua({ dadu: 0, ke: 0 }), uang = (ev, sebab) => ev.filter((e) => e.e === 'uang' && e.sebab === sebab);

tes('papan 20 kotak dengan 14 lapak', () => { assert.equal(PAPAN.length, 20); assert.equal(PAPAN.filter((k) => k.jenis === 'lapak').length, 14); });
tes('letak kotak berurutan dan tidak bertumpuk', () => { assert.equal(new Set(PAPAN.map((_, n) => letak(n).join())).size, 20); for (let n = 0; n < 20; n++) { const [a, b] = letak(n), [c, d] = letak((n + 1) % 20); assert.equal(Math.abs(a - c) + Math.abs(b - d), 1); } assert.deepEqual([0, 4, 10, 14].map(sisi), [0, 1, 2, 3]); });
tes('dua dadu selalu berbeda', () => { for (let b = 1; b < 300; b++) for (const [x, y] of mulai({ benih: b }).dadu) { assert.notEqual(x, y); assert.ok(x >= 1 && x <= 6 && y >= 1 && y <= 6); } });
tes('ronde pertama: tiap orang punya satu lapak yang tidak bisa direbut, dan dadunya adil', () => {
  const dapat = Array.from({ length: 4 }, () => Array(7).fill(0)); for (let b = 1; b <= 3000; b++) { const s = mulai({ benih: b }), buka = s.dadu.map((d) => d.filter((x) => PAPAN[x].jenis === 'lapak')); s.dadu.forEach((d, i) => { assert.notEqual(d[0], d[1]); assert.ok(buka[i].some((x) => !pesaing(s, i, x).length), `benih ${b} pemain ${i}`); d.forEach((x) => { dapat[i][x]++; }); }); for (let x = 1; x <= 6; x++) assert.ok(s.dadu.filter((d) => d.includes(x)).length <= 2, 'paling banyak dua orang di kotak yang sama'); }
  for (let x = 1; x <= 6; x++) { const n = dapat.map((d) => d[x]); assert.ok(Math.max(...n) - Math.min(...n) < 200, `dadu ${x} tidak merata: ${n}`); }
});
tes('pesaing: hanya yang dadunya sampai, uangnya cukup, dan kotaknya kosong', () => {
  const s = siap([4, 3, 2, 13], [1, 2, 3, 1]); assert.equal(tujuan(s, 0, { dadu: 0 }), 5); assert.deepEqual(pesaing(s, 0, 5), [1, 2]); s.pemain[1].uang = 0; assert.deepEqual(pesaing(s, 0, 5), [2]); s.pemain[2].bebas = true; assert.deepEqual(pesaing(s, 0, 5), []);
  const t = siap([4, 3, 2, 13], [1, 2, 3, 1], { 5: [3, 1] }); assert.deepEqual(pesaing(t, 0, 5), []); assert.deepEqual(pesaing(pandangan(siap([4, 3, 2, 13], [1, 2, 3, 1])), 0, 5), [1, 2]);
});
tes('mendarat di kotak kosong membuka lapak', () => { const s = siap([4, 9, 9, 13], [1, 1, 1, 1]); const ev = lakukan(s, D0); assert.deepEqual([s.kotak[5].milik, s.kotak[5].tingkat], [0, 1]); assert.equal(uang(ev, 'lapak')[0].n, 30); });
tes('mendarat di lapak orang membayar pemiliknya', () => { const s = siap([4, 9, 9, 13], [1, 1, 1, 1], { 5: [1, 3] }), h = hargaJajan(s, 5), ev = lakukan(s, D0); assert.deepEqual(uang(ev, 'jajan').map((e) => [e.dari, e.ke, e.n]), [[0, 1, h]]); });
tes('lewat di depan lapak orang membayar sedikit, lewat di lapak sendiri gratis', () => { const s = siap([4, 9, 9, 13], [4, 1, 1, 1], { 5: [1, 1], 6: [0, 1] }), h = hargaLewat(s, 0, 5), ev = lakukan(s, D0); assert.ok(h > 0); assert.deepEqual(uang(ev, 'lewat').map((e) => [e.dari, e.ke, e.n]), [[0, 1, h]]); });
tes('lima permen membayar satu jajan besar', () => { const s = siap([4, 9, 9, 13], [1, 1, 1, 1], { 5: [1, 3] }); s.pemain[0].permen = 5; const ev = lakukan(s, D0); assert.equal(uang(ev, 'jajan').length, 0); assert.equal(s.pemain[0].permen, 0); });
tes('uang boleh minus, dan yang berutang tidak bisa membuka lapak', () => { const s = siap([4, 9, 9, 13], [1, 1, 1, 1], { 5: [1, 3] }); s.pemain[0].uang = 1; lakukan(s, D0); assert.ok(s.pemain[0].uang < 0); assert.equal(s.tahap, 'pilih'); s.pemain[0].di = 5; s.dadu[0] = [1, 1]; lakukan(s, D0); assert.notEqual(s.kotak[6].milik, 0); });
tes('rebutan kotak kosong diselesaikan dengan suit', () => { const s = siap([4, 4, 9, 13], [1, 1, 1, 1]); lakukan(s, D0); assert.equal(s.tahap, 'suit'); assert.deepEqual(s.suit, [{ kotak: 5, siapa: [0, 1] }]); lakukan(s, ['semut', 'gajah']); assert.equal(s.kotak[5].milik, 0); });
for (const [a, b] of [['gajah', 'orang'], ['orang', 'semut'], ['semut', 'gajah']]) tes(`suit: ${a} mengalahkan ${b}`, () => { const s = siap([4, 4, 9, 13], [1, 1, 1, 1]); lakukan(s, D0); lakukan(s, [b, a]); assert.equal(s.kotak[5].milik, 1); });
const razia = (lapak, pilihan, uangnya = 500) => { const s = siap([4, 4, 4, 4], [1, 1, 1, 1], lapak); s.pemain.forEach((p) => { p.uang = uangnya; }); s.tahap = 'razia'; s.razia = { terlihat: 1, kedua: 2 }; return [s, lakukan(s, pilihan)]; };
tes('razia: gerobak kabur gratis lalu tutup satu ronde', () => { const [s] = razia({ 5: [0, 1] }, semua('kabur')); assert.equal(s.pemain[0].uang, 500); assert.equal(hargaJajan(s, 5), 0); lakukan(s, D0); });
tes('razia: tenda membayar ongkos bongkar, kios tidak bisa kabur', () => { const [s, ev] = razia({ 5: [0, 2], 6: [0, 3] }, semua('kabur')); assert.equal(uang(ev, 'bongkar').length, 1); assert.deepEqual(uang(ev, 'tebus').map((e) => e.kotak), [6]); assert.equal(s.kotak[6].tingkat, 3); });
tes('razia: nekat di sisi yang aman dapat borongan', () => { const [, ev] = razia({ 1: [0, 1] }, semua('nekat')); assert.equal(uang(ev, 'borong').length, 1); });
tes('razia: yang tidak sanggup menebus kehilangan lapaknya', () => { const [s, ev] = razia({ 5: [0, 1] }, semua('nekat'), 2); assert.equal(s.kotak[5].milik, null); assert.equal(ev.filter((e) => e.e === 'disita').length, 1); });
tes('lewat gapura menaikkan satu lapak dengan gratis', () => { const s = siap([19, 9, 9, 13], [2, 1, 1, 1], { 5: [0, 1], 6: [0, 2], 8: [0, 3] }), ev = lakukan(s, D0), n = ev.filter((e) => e.gratis); assert.deepEqual(n.map((e) => [e.kotak, e.tingkat]), [[6, 3]]); });
tes('jam ramai menggandakan harga', () => { const s = siap([5, 5, 5, 5], [1, 1, 1, 1], { 5: [0, 1] }), h = hargaJajan(s, 5); s.ronde = 11; assert.equal(hargaJajan(s, 5), h * 2); });
tes('pandangan pemain tidak membocorkan rahasia', () => { const [s] = [siap([5, 5, 5, 5], [1, 1, 1, 1])]; s.razia = { terlihat: 1, kedua: 2 }; const v = JSON.stringify(pandangan(s)); for (const x of ['benih', 'jadwal', 'kedua']) assert.ok(!v.includes(x), x); });
tes('1.000 permainan: selesai di ronde 12, uangnya cocok dengan catatan kejadian, dan bisa diulang persis', () => {
  for (let g = 1; g <= 1000; g++) {
    const catatan = [0, 0, 0, 0].map(() => mulai({ benih: 1 }).A.modal);
    const s = mainkan(g, semua({ jeli: 0.7 }), {}, (ev, s) => { for (const e of ev) if (e.e === 'uang') { assert.ok(Number.isInteger(e.n) && e.n >= 0); if (e.dari !== null) catatan[e.dari] -= e.n; if (e.ke !== null) catatan[e.ke] += e.n; } s.kotak.forEach((k, x) => { assert.equal(k.milik === null, k.tingkat === 0); assert.ok(k.tingkat <= 3 && (PAPAN[x].jenis === 'lapak' || !k.tingkat)); }); });
    assert.equal(s.ronde, 12); assert.deepEqual(s.pemain.map((p) => p.uang), catatan); assert.ok(s.juara.length >= 1 && s.juara.every((i) => kekayaan(s, i) === Math.max(...[0, 1, 2, 3].map((x) => kekayaan(s, x)))));
    if (g <= 50) assert.deepEqual(mainkan(g, semua({ jeli: 0.7 })), s);
  }
});
console.log(`${n} tes lulus`);
