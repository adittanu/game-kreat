// Tes aturan main tanpa browser: node tools/tes-aturan.mjs
import assert from 'node:assert/strict';
import { WARNA, bolehBuang, bolehJurus, buatDek, lakukan, mulai, pandangan, tingkatKunti } from '../src/aturan.js';
import { pikirkan, pilihWarna } from '../src/bot.js'; import { HANTU, MEJA, mengalah } from '../src/malam.js'; import { mainkan } from './timbang.mjs';

let n = 0; const tes = (nama, fn) => { const info = fn(); n++; console.log('ok', nama, info ?? ''); };
let nomor = 1000; const k = (warna, apa, lain) => ({ id: nomor++, warna: warna === 'hitam' ? null : warna, ...(typeof apa === 'number' ? { jenis: 'angka', angka: apa } : { jenis: apa }), ...lain });
// Meja kecil dengan kartu yang ditentukan sendiri. Kursi: 0 kamu, 1 kunti, 2 wowo, 3 poci.
function meja(tangan, atas = k('biru', 7), opsi = {}) {
  const s = mulai({ pemain: ['kamu', ...HANTU].slice(0, tangan.length).map((id) => ({ id })), isi: MEJA[2].isi, kartuAwal: 0, benih: 5 }); s.pemain.forEach((p, i) => (p.kartu = tangan[i])); s.buang = [atas]; s.warna = atas.warna || 'biru'; return Object.assign(s, opsi);
}
const isi = (jumlah) => Array.from({ length: jumlah }, (_, i) => k('kuning', i % 10)), nama = (ev) => ev.map((e) => e.e), buang = (s, i, q, lain) => lakukan(s, i, { jenis: 'buang', kartu: q.id, ...lain }), cari = (ev, e) => ev.find((x) => x.e === e);

tes('isi dek sesuai susunan tiap meja', () => {
  for (const m of MEJA) { const d = buatDek(m.isi), hitung = (f) => d.filter(f).length; assert.equal(new Set(d.map((q) => q.id)).size, d.length); assert.equal(hitung((q) => q.jenis === 'angka'), 4 * (1 + 9 * m.isi.angka)); assert.equal(hitung((q) => q.jenis === 'kunti'), m.isi.kunti || 0); assert.ok(d.filter((q) => q.jenis === 'kunti').every((q) => q.warna === 'merah')); assert.equal(hitung((q) => !q.warna), ['kembang', 'wowo', 'nengok', 'kesurupan'].reduce((a, j) => a + (m.isi[j] || 0), 0)); }
  return MEJA.map((m) => buatDek(m.isi).length + ' kartu').join(', ');
});
tes('kartu bawaan dan ombak hanya mengatur urutan, isi deknya tetap', () => {
  const rupa = (q) => `${q.jenis} ${q.warna} ${q.angka ?? ''}`, semua = (s) => [...s.tumpukan, ...s.buang, ...s.pemain.flatMap((p) => p.kartu)];
  for (const m of MEJA) for (let benih = 1; benih <= 60; benih++) {
    const s = mulai({ pemain: ['kamu', ...HANTU].map((id) => ({ id })), isi: m.isi, kartuAwal: m.kartuAwal, batas: m.batas, bawaan: m.bawaan, ombak: m.ombak, benih }), d = semua(s); assert.equal(new Set(d.map((q) => q.id)).size, d.length); assert.deepEqual(d.map(rupa).sort(), buatDek(m.isi).map(rupa).sort());
    for (const [i, jenis] of m.bawaan) assert.ok(s.pemain[i].kartu.some((q) => q.jenis === jenis), `${m.id} ${jenis}`); assert.ok(s.pemain.every((p) => p.kartu.length === m.kartuAwal)); assert.equal(s.buang[0].jenis, 'angka'); assert.ok(m.bawaan.every(([i]) => i !== 0), 'pemain tidak boleh diberi kartu diam-diam');
  }
});
tes('kartu cocok kalau warnanya, angkanya, atau jenisnya sama; kartu hitam selalu cocok', () => {
  const s = meja([isi(3), isi(3), isi(3), isi(3)]); for (const [q, benar] of [[k('biru', 1), 1], [k('merah', 7), 1], [k('merah', 1), 0], [k('hijau', 'poci'), 0], [k('biru', 'tambah2'), 1], [k('hitam', 'kembang'), 1], [k('hitam', 'nengok'), 1]]) assert.equal(bolehBuang(s, 0, q), !!benar, JSON.stringify(q));
  s.buang = [k('biru', 'poci')]; assert.ok(bolehBuang(s, 0, k('merah', 'poci'))); assert.ok(!bolehBuang(s, 0, k('merah', 'kesasar')));
});
tes('giliran berputar, dan kartu yang tidak cocok ditolak', () => {
  const q = k('biru', 1), salah = k('merah', 2), s = meja([[q, salah, ...isi(2)], isi(3), isi(3), isi(3)]); assert.throws(() => buang(s, 0, salah), /tidak cocok/); assert.throws(() => lakukan(s, 1, { jenis: 'ambil' }), /belum gilirannya/); buang(s, 0, q); assert.equal(s.giliran, 1); assert.equal(s.buang.at(-1).id, q.id); assert.throws(() => buang(s, 0, salah), /belum gilirannya/);
});
tes('Mas Poci melompati pemain berikutnya', () => { const q = k('biru', 'poci'), s = meja([[q, ...isi(2)], isi(3), isi(3), isi(3)]), ev = buang(s, 0, q); assert.equal(cari(ev, 'lompat').siapa, 1); assert.equal(s.giliran, 2); });
tes('Kesasar membalik arah', () => { const q = k('biru', 'kesasar'), s = meja([[q, ...isi(2)], isi(3), isi(3), isi(3)]); buang(s, 0, q); assert.equal(s.arah, -1); assert.equal(s.giliran, 3); });
tes('kartu + ditumpuk, lalu yang tidak bisa membalas mengambil semuanya', () => {
  const a = k('biru', 'tambah2'), b = k('merah', 'tambah2'), c = k('hitam', 'wowo'), lain = k('biru', 3), s = meja([[a, ...isi(2)], [b, lain, ...isi(1)], [c, ...isi(2)], isi(3)]);
  buang(s, 0, a); assert.equal(s.utang, 2); assert.throws(() => buang(s, 1, lain), /tidak cocok/); buang(s, 1, b); assert.throws(() => buang(s, 2, c), /pilih warnanya/); const ev = buang(s, 2, c, { warna: 'hijau' }); assert.equal(s.utang, 8); assert.equal(s.warna, 'hijau'); assert.deepEqual(nama(ev), ['buang', 'warna', 'utang', 'giliran']);
  const e2 = lakukan(s, 3, { jenis: 'ambil' }); assert.equal(s.pemain[3].kartu.length, 11); assert.equal(cari(e2, 'ambil').sebab, 'utang'); assert.equal(s.utang, 0); assert.equal(s.giliran, 0);
});
tes('ambil kartu: yang cocok boleh dibuang atau disimpan, yang tidak cocok langsung ganti giliran', () => {
  let s = meja([isi(2), isi(3), isi(3), isi(3)]), q = k('biru', 9); s.tumpukan.push(q); let ev = lakukan(s, 0, { jenis: 'ambil' }); assert.equal(s.tahap, 'simpan'); assert.deepEqual(pandangan(s, 0).cocok, [q.id]); assert.throws(() => lakukan(s, 0, { jenis: 'ambil' }), /sudah ambil/); lakukan(s, 0, { jenis: 'lewat' }); assert.equal(s.giliran, 1); assert.equal(s.pemain[0].kartu.length, 3);
  s = meja([isi(2), isi(3), isi(3), isi(3)]); s.tumpukan.push(q); lakukan(s, 0, { jenis: 'ambil' }); buang(s, 0, q); assert.equal(s.pemain[0].kartu.length, 2);
  s = meja([isi(2), isi(3), isi(3), isi(3)]); s.tumpukan.push(k('merah', 9)); ev = lakukan(s, 0, { jenis: 'ambil' }); assert.equal(s.giliran, 1); assert.ok(!cari(ev, 'cocok'));
});
tes('Mbak Kunti nempel ke pemain berikutnya, diusir kartu merah, dan mengagetkan yang telat', () => {
  const q = k('merah', 'kunti'), usir = k('merah', 2), s = meja([[usir, ...isi(4)], isi(5), [q, ...isi(4)], isi(5)], k('merah', 5), { giliran: 2 }); let ev = buang(s, 2, q); assert.equal(s.kunti.di, 3); const awal = s.kunti.sumbu; assert.ok(awal >= 5 && awal <= 9);
  // Giliran saat dia baru datang tidak dihitung. Sesudahnya berkurang satu tiap giliran.
  s.warna = 'biru'; s.tumpukan.push(k('hijau', 1)); ev = lakukan(s, 3, { jenis: 'ambil' }); assert.equal(s.kunti.sumbu, awal - 1); assert.equal(cari(ev, 'hihi').tingkat, tingkatKunti(awal - 1));
  s.kunti = { di: 0, sumbu: 1 }; assert.ok(bolehBuang(s, 0, usir), 'kartu merah selalu boleh saat ditempeli'); assert.ok(!bolehBuang(s, 1, usir));
  ev = buang(s, 0, usir); assert.equal(s.kunti.di, 2, 'melewati kursi Mbak Kunti sendiri'); assert.equal(s.kunti.sumbu, 1, 'yang baru ditempeli dapat satu giliran'); s.tumpukan.push(k('hijau', 1)); lakukan(s, 1, { jenis: 'ambil' }); assert.equal(s.kunti, null); assert.equal(s.pemain[2].kartu.length, 9);
});
tes('Mbak Kunti mengagetkan: ambil lima lalu dia pergi', () => { const s = meja([isi(3), isi(3), isi(3), isi(3)], undefined, { kunti: { di: 0, sumbu: 1 } }); s.tumpukan.push(k('hijau', 1)); const ev = lakukan(s, 0, { jenis: 'ambil' }); assert.deepEqual(nama(ev), ['ambil', 'kaget', 'ambil', 'kunti', 'giliran']); assert.equal(s.pemain[0].kartu.length, 9); assert.equal(cari(ev, 'kunti').di, -1); });
tes('kartu merah waktu ditempeli tetap menjalankan gunanya sendiri', () => { const q = k('merah', 'tambah2'), s = meja([[q, ...isi(3)], isi(3), isi(3), isi(3)], undefined, { kunti: { di: 0, sumbu: 3 } }); buang(s, 0, q); assert.equal(s.utang, 2); assert.equal(s.kunti.di, 2); assert.equal(s.kunti.sumbu, 3); });
tes('jangan nengok: yang mengintip ambil dua; kalau tidak ada, yang paling telat', () => {
  const q = k('hitam', 'nengok'); let s = meja([[q, ...isi(3)], isi(3), isi(3), isi(3)]); buang(s, 0, q); assert.equal(s.tahap, 'nengok'); assert.equal(s.warna, 'biru', 'warna tetap'); assert.throws(() => lakukan(s, 0, { jenis: 'ambil' }), /tunggu/);
  const h = (...w) => w.map((x) => ({ waktu: Math.abs(x), ngintip: x < 0 })); let ev = lakukan(s, -1, { jenis: 'nengok', hasil: h(500, 700, 1200, 400) }); assert.deepEqual(cari(ev, 'nengokHasil').kalah, [2]); assert.equal(s.pemain[2].kartu.length, 5); assert.equal(s.giliran, 1);
  const q2 = k('hitam', 'nengok'); s = meja([[q2, ...isi(3)], isi(3), isi(3), isi(3)]); buang(s, 0, q2); ev = lakukan(s, -1, { jenis: 'nengok', hasil: h(-500, 700, 1200, -400) }); assert.deepEqual(cari(ev, 'nengokHasil').kalah, [0, 3]); assert.equal(s.pemain[2].kartu.length, 3);
});
tes('kesurupan: dalang memainkan satu giliran korban dengan kartu korban', () => {
  const q = k('hitam', 'kesurupan'), punyaKorban = k('biru', 'tambah2'), s = meja([[q, ...isi(3)], isi(3), [punyaKorban, ...isi(3)], isi(3)]); assert.throws(() => buang(s, 0, q), /siapa yang dirasuki/); assert.throws(() => buang(s, 0, q, { sasaran: 0 }), /siapa yang dirasuki/);
  const ev = buang(s, 0, q, { sasaran: 2 }); assert.deepEqual(nama(ev), ['buang', 'rasuk', 'giliran']); assert.equal(s.giliran, 2); assert.equal(s.dalang, 0); const v = pandangan(s, 0); assert.equal(v.korban, 2); assert.equal(v.kartuKorban.length, 4); assert.ok(v.bisaMain && !v.bisaJurus); assert.equal(pandangan(s, 2).bisaMain, false); assert.equal(pandangan(s, 1).kartuKorban, null); assert.throws(() => lakukan(s, 2, { jenis: 'ambil' }), /belum gilirannya/);
  buang(s, 0, punyaKorban); assert.equal(s.dalang, null); assert.equal(s.giliran, 3, 'lanjut dari korban'); assert.equal(s.utang, 2);
});
tes('kesurupan: disuruh ambil kartu, dan tidak dapat kesempatan membuangnya', () => { const q = k('hitam', 'kesurupan'), s = meja([[q, ...isi(3)], isi(3), isi(1), isi(3)]); buang(s, 0, q, { sasaran: 2 }); s.tumpukan.push(k('biru', 1)); const ev = lakukan(s, 0, { jenis: 'ambil' }); assert.ok(cari(ev, 'sadar')); assert.equal(s.pemain[2].kartu.length, 2); assert.equal(s.giliran, 3); });
tes('kesurupan beruntun: korban memegang kartu kesurupan juga', () => { const q = k('hitam', 'kesurupan'), q2 = k('hitam', 'kesurupan'), s = meja([[q, ...isi(3)], isi(3), [q2, ...isi(3)], isi(3)]); buang(s, 0, q, { sasaran: 2 }); assert.throws(() => buang(s, 0, q2, { sasaran: 0 }), /siapa yang dirasuki/); const ev = buang(s, 0, q2, { sasaran: 1 }); assert.equal(s.giliran, 1); assert.equal(s.dalang, 0); assert.equal(ev.filter((e) => e.e === 'sadar').length, 1); });
tes('korban kesurupan yang kartunya tinggal satu tidak bisa dipergoki', () => { const q = k('hitam', 'kesurupan'), b = k('biru', 1), s = meja([[q, ...isi(3)], isi(3), [b, k('merah', 1)], isi(3)]); buang(s, 0, q, { sasaran: 2 }); buang(s, 0, b); assert.equal(s.rawan, null); assert.equal(s.pemain[2].kartu.length, 1); });
tes('Kliwon: lupa berteriak bisa dipergoki sampai pemain berikutnya jalan', () => {
  const buat = () => { const a = k('biru', 1), s = meja([[a, k('merah', 3)], isi(3), isi(3), isi(3)]); return [s, a]; };
  let [s, a] = buat(); buang(s, 0, a); assert.equal(s.rawan, 0); assert.throws(() => lakukan(s, 0, { jenis: 'pergoki', sasaran: 0 }), /tidak ada/); let ev = lakukan(s, 2, { jenis: 'pergoki', sasaran: 0 }); assert.equal(s.pemain[0].kartu.length, 3); assert.equal(cari(ev, 'pergoki').oleh, 2); assert.throws(() => lakukan(s, 2, { jenis: 'pergoki', sasaran: 0 }));
  [s, a] = buat(); lakukan(s, 0, { jenis: 'kliwon' }); buang(s, 0, a); assert.equal(s.rawan, null, 'berteriak sebelum membuang');
  [s, a] = buat(); buang(s, 0, a); lakukan(s, 0, { jenis: 'kliwon' }); assert.equal(s.rawan, null, 'berteriak sesudah membuang'); assert.throws(() => lakukan(s, 1, { jenis: 'pergoki', sasaran: 0 }));
  [s, a] = buat(); buang(s, 0, a); lakukan(s, 1, { jenis: 'ambil' }); assert.throws(() => lakukan(s, 2, { jenis: 'pergoki', sasaran: 0 }), /tidak ada/);
  s = meja([isi(3), isi(3), isi(3), isi(3)]); assert.throws(() => lakukan(s, 0, { jenis: 'kliwon' }), /belum waktunya/);
  // Teriakan hangus kalau kartunya bertambah lagi.
  s = meja([[k('merah', 1), k('hijau', 2)], isi(3), isi(3), isi(3)]); lakukan(s, 0, { jenis: 'kliwon' }); s.tumpukan.push(k('merah', 9)); lakukan(s, 0, { jenis: 'ambil' }); assert.equal(s.pemain[0].kliwon, false);
});
tes('kartu terakhir langsung menang, apa pun jenisnya', () => { for (const [q, lain] of [[k('biru', 3)], [k('biru', 'tambah2')], [k('hitam', 'nengok')], [k('hitam', 'wowo'), { warna: 'merah' }], [k('hitam', 'kesurupan'), { sasaran: 1 }]]) { const s = meja([[q], isi(3), isi(3), isi(3)]), ev = buang(s, 0, q, lain); assert.equal(s.pemenang, 0); assert.equal(s.tahap, 'selesai'); assert.equal(ev.at(-1).e, 'menang'); assert.equal(s.utang, 0); assert.throws(() => lakukan(s, 1, { jenis: 'ambil' }), /selesai/); assert.equal(pandangan(s, 1).bisaMain, false); } });
tes('mati lampu: angka di tangan sendiri disembunyikan, dan salah tebak berarti ambil kartu', () => {
  const benar = k('biru', 1), angkaSama = k('merah', 7), salah = k('merah', 2), hitam = k('hitam', 'kembang'), s = meja([[benar, angkaSama, salah, hitam], isi(3), isi(3), isi(3)], undefined, { gelap: 3 }), v = pandangan(s, 0);
  assert.deepEqual(v.kartu.map((q) => Object.keys(q).sort().join()), ['id,samar,warna', 'id,samar,warna', 'id,samar,warna', 'id,jenis,warna']); assert.deepEqual(v.cocok, [benar.id, hitam.id], 'yang bisa disimpulkan dari warnanya saja');
  const ev = buang(s, 0, salah); assert.equal(ev[0].e, 'salah'); assert.equal(s.pemain[0].kartu.length, 5); assert.equal(s.giliran, 1); assert.equal(s.gelap, 2);
  const s2 = meja([[angkaSama, ...isi(2)], isi(3), isi(3), isi(3)], undefined, { gelap: 1 }), e2 = buang(s2, 0, angkaSama); assert.equal(e2[0].e, 'buang', 'tebakan yang ternyata cocok tetap sah'); assert.ok(cari(e2, 'terang')); assert.ok(!pandangan(s2, 0).kartu[0].samar);
});
tes('Jelangkung: kelima kejutannya', () => {
  const lihat = {}; for (let b = 1; b < 60; b++) { const s = meja([isi(4), isi(4), isi(2), isi(4)], undefined, { benih: b, jelangkung: 1, jarakJelangkung: [8, 12] }); s.tumpukan.push(k('hijau', 1)); const ev = lakukan(s, 0, { jenis: 'ambil' }), j = cari(ev, 'jelangkung'), c = s.pemain.map((p) => p.kartu.length); lihat[j.kejutan] = 1; assert.ok(s.jelangkung >= 8);
    if (j.kejutan === 'oleh') assert.deepEqual(c, [6, 5, 3, 5]); if (j.kejutan === 'sedekah') assert.deepEqual(c, [4, 3, 2, 3], 'yang kartunya tinggal dua tidak ikut'); if (j.kejutan === 'warna') assert.ok(j.warna !== 'biru' && s.warna === j.warna); if (j.kejutan === 'putar') assert.deepEqual([s.arah, s.giliran], [-1, 3]); if (j.kejutan === 'gelap') assert.equal(s.gelap, 5); }
  assert.equal(Object.keys(lihat).length, 5); const s = meja([[k('biru', 'tambah2'), ...isi(3)], isi(4), isi(4), isi(4)], undefined, { jelangkung: 1, jarakJelangkung: [8, 12] }); assert.ok(!cari(buang(s, 0, s.pemain[0].kartu[0]), 'jelangkung'), 'menunggu sampai utang kartu beres');
});
tes('jurus: sekali per ronde, dan hanya di giliran sendiri', () => {
  const buat = (jurus, opsi) => { const s = meja([isi(4), isi(4), isi(4), isi(4)], undefined, opsi); s.pemain[0].jurus = jurus; return s; }; let s = buat('senter'), ev = lakukan(s, 0, { jenis: 'jurus', sasaran: 3 }); assert.equal(cari(ev, 'senter').kartu.length, 4); assert.equal(s.giliran, 0); assert.throws(() => lakukan(s, 0, { jenis: 'jurus', sasaran: 3 }), /belum bisa/);
  s = buat('gebrak'); lakukan(s, 0, { jenis: 'jurus' }); assert.deepEqual(s.pemain.map((p) => p.kartu.length), [4, 5, 5, 5]);
  s = buat('nempel'); assert.throws(() => lakukan(s, 0, { jenis: 'jurus', sasaran: 1 }), /sasarannya/); lakukan(s, 0, { jenis: 'jurus', sasaran: 3 }); assert.equal(s.kunti.di, 3); assert.equal(s.giliran, 0);
  s = buat('lompat'); assert.ok(!bolehJurus(s, 0)); s.utang = 6; lakukan(s, 0, { jenis: 'jurus' }); assert.deepEqual([s.utang, s.giliran, s.pemain[0].kartu.length], [6, 1, 4]); s = buat('lompat', { kunti: { di: 0, sumbu: 2 } }); lakukan(s, 0, { jenis: 'jurus' }); assert.deepEqual([s.kunti.di, s.giliran], [2, 0]);
  s = buat('senter', { giliran: 1 }); assert.throws(() => lakukan(s, 0, { jenis: 'jurus', sasaran: 2 }), /belum bisa/);
});
tes('jurus nyolong: kartu terbaik lawan ditukar dengan kartu terjelek sendiri', () => {
  const buruk = k('kuning', 3), lumayan = k('hijau', 'poci'), hebat = k('hitam', 'wowo'), s = meja([[lumayan, buruk], isi(3), [k('kuning', 5), hebat, k('merah', 'kunti')], isi(3)]); s.pemain[0].jurus = 'nyolong';
  for (const sasaran of [0, 7, undefined]) assert.throws(() => lakukan(s, 0, { jenis: 'jurus', sasaran }), /sasarannya/); assert.ok(bolehJurus(s, 0), 'jurusnya hangus padahal sasarannya salah');
  const ev = lakukan(s, 0, { jenis: 'jurus', sasaran: 2 }), e = cari(ev, 'nyolong'); assert.deepEqual([e.siapa, e.sasaran, e.dapat.id, e.beri.id], [0, 2, hebat.id, buruk.id]); assert.deepEqual(s.pemain[0].kartu.map((q) => q.id), [lumayan.id, hebat.id]); assert.equal(s.pemain[2].kartu.length, 3); assert.ok(s.pemain[2].kartu.some((q) => q.id === buruk.id) && !s.pemain[2].kartu.some((q) => q.id === hebat.id));
  assert.deepEqual([s.giliran, s.tahap], [0, 'main']); assert.throws(() => lakukan(s, 0, { jenis: 'jurus', sasaran: 2 }), /belum bisa/); buang(s, 0, hebat, { warna: 'hijau' }); assert.equal(s.utang, 4);
});
tes('waktu habis: kartu paling sedikit menang, kalau seri lanjut sampai ada yang unggul', () => {
  let s = meja([isi(4), isi(3), isi(5), isi(6)], undefined, { batas: 10, giliranKe: 9 }), ev = lakukan(s, 0, { jenis: 'ambil' }); if (s.tahap === 'simpan') ev = lakukan(s, 0, { jenis: 'lewat' }); assert.ok(cari(ev, 'habis')); assert.equal(s.pemenang, 1);
  s = meja([[k('merah', 1), k('hijau', 1), k('merah', 2)], isi(3), isi(3), isi(6)], undefined, { batas: 10, giliranKe: 9 }); s.tumpukan.push(k('hijau', 3)); lakukan(s, 0, { jenis: 'ambil' }); assert.equal(s.pemenang, null); s.pemain[1].kartu[0] = k('biru', 1); buang(s, 1, s.pemain[1].kartu[0]); assert.equal(s.pemenang, 1);
});
tes('tumpukan habis: kartu buangan dikocok lagi, kartu teratas tetap di tempatnya', () => { const atas = k('biru', 7), s = meja([isi(2), isi(2), isi(2), isi(2)], atas); s.tumpukan = []; s.buang = [k('merah', 1), k('hijau', 2), atas]; const ev = lakukan(s, 0, { jenis: 'ambil' }); assert.ok(cari(ev, 'kocok')); assert.deepEqual(s.buang, [atas]); assert.equal(s.tumpukan.length, 1); s.tumpukan = []; const g = s.giliran; lakukan(s, g, { jenis: 'ambil' }); assert.notEqual(s.giliran, g, 'tidak macet walaupun tidak ada kartu tersisa'); });
tes('berdua pun jalan: Mbak Kunti pergi kalau tidak ada yang bisa ditempeli', () => { const q = k('merah', 3), s = meja([[q, ...isi(3)], isi(4)], k('merah', 1), { kunti: { di: 0, sumbu: 3 } }), ev = buang(s, 0, q); assert.equal(s.kunti, null); assert.equal(cari(ev, 'kunti').di, -1); });
tes('pandangan tidak membocorkan kartu lawan', () => { const s = mulai({ pemain: ['kamu', ...HANTU].map((id) => ({ id })), isi: MEJA[0].isi, benih: 3 }), v = pandangan(s, 0), teks = JSON.stringify({ ...v, kartu: null, atas: null }); for (const p of s.pemain.slice(1)) for (const q of p.kartu) assert.ok(!v.kartu.some((x) => x.id === q.id)); assert.ok(!/angka|"id":\d/.test(teks), teks); v.kartu[0].angka = 99; assert.notEqual(s.pemain[0].kartu[0].angka, 99, 'pandangan berupa salinan'); });
tes('bot memilih warna yang paling banyak dia punya, dan mengusir Mbak Kunti saat genting', () => { assert.equal(pilihWarna([k('hijau', 1), k('hijau', 2), k('merah', 3)], null, () => 0), 'hijau'); const merah = k('merah', 2), s = meja([[k('biru', 1), k('biru', 2), k('biru', 4), merah], isi(3), isi(3), isi(3)], undefined, { kunti: { di: 0, sumbu: 1 } }); for (let i = 0; i < 20; i++) assert.equal(pikirkan(pandangan(s, 0), { pintar: 1 }).kartu, merah.id); });
tes('para hantu mengalah kalau pemain kalah terus, dan nilainya tetap masuk akal', () => { for (const m of MEJA) for (let i = 0; i < 9; i++) for (const x of Object.values(mengalah(m.sifat, i))) assert.ok(x >= 0 && x <= 1); });

// Ribuan ronde acak: kartunya tidak boleh hilang atau dobel, selalu selesai, dan hasilnya sama kalau diulang dari benih yang sama.
const [mulaiN, akhirN] = [1, +(process.argv[2] || 700)];
for (const m of MEJA) tes(`ronde acak di ${m.nama}`, () => {
  const total = buatDek(m.isi).length; let terlama = 0, giliran = 0; for (let b = mulaiN; b <= akhirN; b++) {
    const s = mainkan({ ...m, sifat: { ...m.sifat, jurus: 0.3 } }, b, ['senter', 'lompat', 'nempel', 'gebrak'][b % 4], (ev, q) => { const semua = [...q.tumpukan, ...q.buang, ...q.pemain.flatMap((p) => p.kartu)]; assert.equal(semua.length, total); assert.equal(new Set(semua.map((x) => x.id)).size, total); assert.ok(WARNA.includes(q.warna) && q.pemain[q.giliran] && q.utang >= 0 && ev.length); assert.ok(!q.kunti || (q.kunti.sumbu > 0 && q.pemain[q.kunti.di].id !== 'kunti')); assert.ok(q.rawan === null || q.pemain[q.rawan].kartu.length === 1); });
    assert.equal(s.tahap, 'selesai', `benih ${b} tidak selesai`); terlama = Math.max(terlama, s.giliranKe); giliran += s.giliranKe;
  }
  return `${akhirN} ronde, rata-rata ${Math.round(giliran / akhirN)} giliran, terlama ${terlama}`;
});
tes('hasil yang sama kalau diulang, juga setelah disimpan sebagai JSON', () => { const a = [], b = []; mainkan(MEJA[2], 77, 'lompat', (ev) => a.push(JSON.stringify(ev))); mainkan(MEJA[2], 77, 'lompat', (ev) => b.push(JSON.stringify(ev))); assert.deepEqual(a, b); const s = mulai({ pemain: ['kamu', ...HANTU].map((id) => ({ id })), isi: MEJA[2].isi, benih: 9, jelangkung: [8, 12] }), t = JSON.parse(JSON.stringify(s)); assert.deepEqual(t, s); assert.deepEqual(lakukan(t, 0, { jenis: 'ambil' }), lakukan(s, 0, { jenis: 'ambil' })); assert.deepEqual(t, s); });
console.log(n + ' tes aturan lolos');
