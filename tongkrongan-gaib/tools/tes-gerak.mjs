// Tes jam permainan dan fisika kecilnya tanpa browser: node tools/tes-gerak.mjs
import assert from 'node:assert/strict';
import { buatJam } from '../src/gerak.js'; import { bandul, buatDunia, guncangan, lonjak, pegas } from '../src/pegas.js';
let n = 0; const tes = async (nama, f) => { const info = await f(); n++; console.log('ok', nama, info ?? ''); };
// Menjalankan satu dunia selama sekian detik pada laju gambar tertentu, lalu melaporkan letak dan ketinggian yang dilewati.
const jalankan = (hz, detik, siapkan) => { const d = buatDunia(), b = siapkan(d); let puncak = 0; const jejak = []; for (let i = 1; i <= Math.round(hz * detik); i++) { d.maju(1 / hz); puncak = Math.max(puncak, Math.abs(b.tampil)); if (i % (hz / 10) < 1e-9) jejak.push(b.tampil); } return { d, b, puncak, jejak }; };

await tes('goyangannya sama di 30, 60, 120, dan 240 gambar per detik', () => {
  const benda = { pegas: (d) => { const b = d.tambah(pegas({ kaku: 260, redam: 0.34 })); b.dorong(3); return b; }, lampu: (d) => { const b = d.tambah(bandul()); b.dorong(0.7); return b; }, cangkir: (d) => { const b = d.tambah(lonjak()); b.dorong(1.3); return b; } }, beda = [];
  for (const [nama, f] of Object.entries(benda)) { const acuan = jalankan(120, 2, f).jejak; for (const hz of [30, 60, 240]) { const j = jalankan(hz, 2, f).jejak, x = Math.max(...j.map((v, i) => Math.abs(v - acuan[i]))); beda.push(x); assert.ok(x < 1e-6, `${nama} di ${hz} gambar per detik meleset ${x}`); } } return `selisih terbesar ${Math.max(...beda).toExponential(1)}`;
});
await tes('irama gambar yang tidak rata tidak mengubah hasil akhirnya', () => { const buat = () => { const d = buatDunia(), b = d.tambah(bandul()); b.dorong(0.6); return [d, b]; }, [d1, b1] = buat(), [d2, b2] = buat(); let t = 0, i = 0; while (t < 1.5 - 1e-9) { const dt = Math.min([0.016, 0.033, 0.009, 0.05, 0.021][i++ % 5], 1.5 - t); d1.maju(dt); t += dt; } for (let j = 0; j < 180; j++) d2.maju(1 / 120); assert.ok(Math.abs(b1.x - b2.x) < 0.002, `${b1.x} dan ${b2.x}`); });
await tes('semua benda akhirnya diam tepat di tempatnya, lalu tidak dihitung lagi', () => {
  const lama = {}; for (const [nama, f, v] of [['pegas', () => pegas({ kaku: 260, redam: 0.34 }), 4], ['lampu', bandul, 0.9], ['cangkir', lonjak, 1.4]]) { const d = buatDunia(), b = d.tambah(f()); b.dorong(v); let t = 0; while (!d.diam && t < 30) { d.maju(1 / 60); t += 1 / 60; } assert.ok(d.diam, nama + ' tidak pernah diam'); assert.equal(b.tampil, 0); lama[nama] = +t.toFixed(1); } assert.ok(lama.pegas < 1.6 && lama.cangkir < 1.2 && lama.lampu < 13, JSON.stringify(lama)); return JSON.stringify(lama);
});
await tes('HP yang macet setengah detik tidak melempar bendanya', () => { const d = buatDunia(), b = d.tambah(pegas({ kaku: 420, redam: 0.5 })); b.dorong(5); assert.ok(d.maju(0.5) <= 18); assert.ok(Math.abs(b.x) < 0.3); d.maju(-1); assert.ok(Number.isFinite(b.tampil)); });
await tes('dua gebrakan beruntun tidak menerbangkan cangkirnya', () => { const sekali = jalankan(60, 1, (d) => { const b = d.tambah(lonjak()); b.dorong(1.3); return b; }).puncak, d = buatDunia(), b = d.tambah(lonjak()); let p = 0; b.dorong(1.3); for (let i = 0; i < 90; i++) { if (i === 2) b.dorong(1.3); d.maju(1 / 60); p = Math.max(p, b.tampil); } assert.ok(p < sekali * 1.15, `${p} dari ${sekali}`); return `setinggi ${(p * 100).toFixed(1)} cm`; });
await tes('lampu tidak pernah berayun sampai menabrak kamera', () => { const { puncak } = jalankan(60, 3, (d) => { const b = d.tambah(bandul()); for (let i = 0; i < 6; i++) b.dorong(0.8); return b; }); assert.ok(puncak <= 0.34 + 1e-9); });
await tes('guncangan selalu berhenti tepat waktu, juga selama permainannya ditahan', () => { const g = guncangan({ luruh: 1.35 }); g.tambah(0.9); g.tambah(0.9); assert.equal(g.isi, 1); let t = 0; while (g.isi && t < 5) { g.maju(1 / 60); t += 1 / 60; for (const x of g.geser) assert.ok(Math.abs(x) <= 1); } assert.ok(t <= 1 / 1.35 + 0.02, `${t} detik`); assert.deepEqual(g.geser.map(Math.abs), [0, 0, 0]); const kecil = guncangan(), besar = guncangan(); kecil.tambah(0.2); besar.tambah(0.8); return `selesai dalam ${t.toFixed(2)} detik`; });
await tes('dua pukulan berjarak 30 milidetik: jamnya kembali normal sesudah yang terakhir', () => {
  const jam = buatJam(), maju = (ms) => { const a = jam.t; jam.maju(ms); return jam.t - a; }; jam.tahan(50); maju(30); jam.tahan(110); let ms = 30; while (jam.tertahan) { assert.ok(maju(5) < 1); ms += 5; } assert.equal(ms, 140); assert.equal(maju(16), 16);
  jam.tahan(9000); maju(150); assert.equal(maju(16), 16);   // tidak pernah lebih dari 0,15 detik
});
await tes('tahanannya hilang kalau rondenya ditinggal, tidak jalan waktu dijeda, dan tidak dipakai waktu mengejar meja online', async () => {
  const jam = buatJam(); jam.tahan(100); jam.kosongkan(); assert.ok(!jam.tertahan); jam.tahan(100); jam.jeda = true; jam.maju(500); assert.ok(jam.tertahan); jam.jeda = false; jam.maju(100); assert.ok(!jam.tertahan); jam.susul = 3; jam.tahan(100); assert.ok(!jam.tertahan);
  jam.susul = 1; let selesai = false; jam.gerak(100, () => {}).then(() => { selesai = true; }); jam.tahan(60); jam.maju(60); await null; assert.ok(!selesai); jam.maju(98); await null; await null; assert.ok(selesai);
});
console.log(`${n} tes gerak lolos`);
