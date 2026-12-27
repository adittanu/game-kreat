// Tes aturan main: node tools/test-logic.mjs
import assert from 'node:assert/strict';
import { act, AWAS, bintang, createRun, DEKAT, JAUH, KINDS, step } from '../src/game.js';
import { STAGES, TOKOH } from '../src/stages.js';
import { bot } from './bot.js';

const DT = 1 / 120, [KEBUN] = STAGES;
const play = (stage, sec, fn, dari) => {
  const run = createRun(stage, dari); run.kejadian = []; run.waktu = 0;
  for (let i = 0; i < sec / DT && !run.kalah && !run.menang; i++) { fn?.(run, i); step(run, DT); run.waktu += DT; run.kejadian.push(...run.events); run.events.length = 0; }
  return run;
};
const kosong = () => { const r = createRun(KEBUN); r.rows = []; r.coins = []; return r; };
let n = 0;
const test = (name, fn) => { const info = fn(); n++; console.log('ok', name, info ?? ''); };

for (const st of STAGES) test(`stage ${st.nama}: bisa sampai finis tanpa tersandung dengan reaksi lambat`, () => {
  let info;
  for (const [lag, hz] of [[0, 60], [0.25, 120], [0.35, 60], [0.45, 60]]) {
    const r = play(st, 200, (r, i) => { if (i % (120 / hz) === 0) bot(r, lag); });
    assert.ok(r.menang && !r.sandung, `${st.id} jeda ${lag}: ${r.hit} di ${Math.round(r.d)} m`);
    assert.deepEqual(bintang(r), [true, true, true], `koin ${r.koin}/${r.total} dengan jeda ${lag}`);
    info = `${r.waktu.toFixed(0)} detik, koin ${r.koin}/${r.total}`;
  }
  return info;
});
test('susunan acak lain juga selalu punya jalan keluar: 4 stage x 150 benih x 2 waktu reaksi', () => {
  const buruk = [];
  for (const st of STAGES) for (let b = 100; b < 250; b++) for (const lag of [0, 0.35]) { const r = play({ ...st, benih: b }, 200, (r, i) => { if (i % 2 === 0) bot(r, lag); }); if (!r.menang || r.sandung) buruk.push([st.id, b, lag, r.hit, Math.round(r.d)]); }
  assert.deepEqual(buruk, []);
});
test('susunan satu stage selalu sama, dan tiap stage memakai semua rintangannya', () => {
  for (const st of STAGES) {
    const [a, b] = [createRun(st), createRun(st)]; assert.deepEqual(a.rows, b.rows); assert.deepEqual(a.coins, b.coins);
    const ada = new Set(a.rows.flatMap((w) => w.o)); for (const k of [...st.lompat, ...st.runduk, ...st.hindar]) { assert.ok(KINDS[k], k); assert.ok(ada.has(k), `${st.id} tidak memunculkan ${k}`); }
    assert.ok(a.rows.at(-1).s < st.panjang - 20); assert.ok(a.coins.every((c, i) => !i || c.s >= a.coins[i - 1].s), 'koin urut');
  }
});
test('rintangan menggelinding tidak menembus baris di belakangnya', () => {
  for (const st of STAGES) for (let b = 0; b < 60; b++) { const { rows } = createRun({ ...st, benih: b }); rows.forEach((w, i) => w.o.forEach((k, l) => { if (KINDS[k]?.guling) assert.equal(rows[i + 1]?.o[l] ?? null, null); })); }
});
test('diam saja: tersandung dulu, lalu tertangkap', () => {
  for (const st of STAGES) { const r = play(st, 60); assert.ok(r.kalah && !r.menang); assert.equal(r.sandung, 1); assert.deepEqual(r.kejadian.filter((e) => ['sandung', 'tertangkap', 'sampai'].includes(e)), ['sandung', 'tertangkap']); assert.ok(r.tani < 4); }
});
test('Pak Tani menempel setelah tersandung, lalu tertinggal kalau lari bersih', () => {
  const r = kosong(); let i = 0; const maju = (s) => { for (let k = 0; k < s / DT; k++) step(r, DT); };
  maju(1); assert.ok(r.tani < 3.2, 'mengejar rapat di awal'); maju(9); assert.equal(r.tani, JAUH);
  r.rows = [{ s: r.d + 5, o: ['jerami', 'jerami', 'jerami'], safe: 0 }]; maju(1.6); assert.equal(r.sandung, 1); assert.ok(!r.kalah); assert.ok(Math.abs(r.tani - DEKAT) < 1e-9);
  r.events.length = 0; maju(AWAS + 0.2); assert.ok(r.events.includes('lolos')); assert.equal(r.awas, 0); assert.ok(r.tani > DEKAT);
  r.rows = [{ s: r.d + 5, o: ['jerami', 'jerami', 'jerami'], safe: 0 }]; maju(1.2); assert.equal(r.sandung, 2); assert.ok(!r.kalah);
  maju(1); r.rows = [{ s: r.d + 5, o: ['batu', 'batu', 'batu'], safe: 0 }]; maju(1); assert.ok(r.kalah); assert.equal(r.hit, 'batu');
  const d = r.d; maju(1); act(r, 'kiri'); assert.equal(r.d, d); assert.equal(r.lane, 0);
});
test('lari bersih pun tetap dikejar: Pak Tani merapat di awal dan dua kali di tengah stage, tanpa menangkap', () => {
  for (const st of STAGES) {
    let rapat = 0, dekat = false; const r = play(st, 200, (r) => { bot(r, 0.2); const d = r.tani < 3.3; if (d && !dekat) rapat++; dekat = d; });
    assert.equal(rapat, 3, st.id); assert.equal(r.kejadian.filter((e) => e === 'susul').length, 2); assert.ok(r.menang && !r.sandung);
    assert.equal(createRun(st, { d: st.panjang * 0.5 }).susul.length, 1);
  }
});
test('tiap rintangan hanya lewat dengan gerakan yang benar', () => {
  const need = { lompat: 'lompat', runduk: 'runduk' };
  for (const [k, info] of Object.entries(KINDS)) for (const v of [11, 22]) for (const a of [null, 'lompat', 'runduk']) {
    const r = createRun({ ...KEBUN, laju: [v, v] }); r.coins = []; r.rows = [{ s: 20, o: [k, k, k], safe: 0 }];
    for (let i = 0; i < 400 && !r.sandung; i++) { if (a && i && Math.abs((20 - r.d) / r.v - 0.3) < 0.006 && !r.y && !r.duck) act(r, a); step(r, DT); }
    assert.equal(!r.sandung, !!a && need[info.aksi] === a, `${k} + ${a} di laju ${v}`);
  }
});
test('melewati garis finis berarti menang, walaupun Pak Tani menempel', () => {
  const r = kosong(); r.awas = 4; r.d = r.stage.panjang - 1; r.sandung = 1; r.koin = r.total; for (let i = 0; i < 60; i++) step(r, DT);
  assert.ok(r.menang && !r.kalah); assert.deepEqual(bintang(r), [true, true, false]); assert.deepEqual(bintang({ ...r, koin: Math.floor(r.total * 0.69) }), [true, false, false]); assert.deepEqual(bintang({ ...r, menang: false, sandung: 0 }), [false, false, false]);
});
test('tidak bisa keluar dari tiga jalur', () => { const r = kosong(); for (let i = 0; i < 5; i++) act(r, 'kiri'); assert.equal(r.lane, -1); for (let i = 0; i < 9; i++) act(r, 'kanan'); assert.equal(r.lane, 1); });
test('laju gambar 30, 60, 120 fps memberi lompatan yang setara', () => {
  const h = [30, 60, 120].map((f) => { const r = kosong(); act(r, 'lompat'); let top = 0, sub = Math.ceil(120 / f); for (let i = 0; i < f; i++) for (let k = 0; k < sub; k++) { step(r, 1 / f / sub); top = Math.max(top, r.y); } return top; });
  assert.ok(Math.max(...h) - Math.min(...h) < 0.05); return h.map((x) => x.toFixed(2)).join(' / ') + ' m';
});
test('lari yang terputus bisa dilanjutkan sampai finis', () => {
  for (const st of STAGES) { const awal = createRun(st), r = play(st, 200, (r) => bot(r, 0.3), { d: st.panjang / 2, koin: 30, sandung: 1 }); assert.ok(r.menang && r.koin > 30 && r.sandung === 1 && r.total === awal.total); }
});
test('ada tokoh gratis selain Kancil, dan satu putaran Kebun cukup untuk membuka tokoh pertama yang berbayar', () => {
  assert.ok(TOKOH.filter((t) => !t.harga).length >= 2); const { total } = createRun(KEBUN), murah = Math.min(...TOKOH.filter((t) => t.harga).map((t) => t.harga)); assert.ok(total >= murah, `${total} koin, harga ${murah}`); return `${total} koin di Kebun, harga termurah ${murah}`;
});
console.log(`${n} tes lolos`);
