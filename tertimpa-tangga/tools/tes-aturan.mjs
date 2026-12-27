// Tes aturan main tanpa browser: node tools/tes-aturan.mjs
import assert from 'node:assert/strict'; import { AKHIR, ANGKA, BARIS, KEJUTAN, KOLOM, OMBAK, SANDAL, TOKOH, atasnya, bawahnya, buatKeadaan, daftarPilihan, keUlar, letak, nomor, pengacak, permainan } from '../src/aturan.js'; import { jawabBot } from '../src/bot.js'; import { JARUM, jarumUntuk } from '../src/lomba.js';
let lulus = 0; const tes = (nama, fn) => { try { fn(); lulus++; } catch (e) { console.log(`GAGAL ${nama}\n  ${e.message}`); process.exitCode = 1; } };
const EMPAT = TOKOH.map((tokoh) => ({ tokoh })), kosong = (s) => { for (const k of Object.keys(s.isi)) delete s.isi[k]; s.ular = { h: 44, l: 3 }; return s; };
// Memainkan giliran pemain i sampai habis. jawab bisa fungsi atau isian per jenis permintaan. lempar memaksa jumlah sandal tengadah.
function putar(s, i, jawab = {}, tengadah = null) {
  const g = permainan(s, i), catatan = []; let r = g.next(), mulai = false;
  if (tengadah !== null) { let n = 0; s.acak = () => (n++ % SANDAL < tengadah ? 0 : 0.99); }
  while (!r.done) { const k = r.value; if (k.t === 'giliran') { if (mulai) break; mulai = true; } catatan.push(k); const j = jawab[k.perlu]; r = g.next(k.perlu ? (typeof j === 'function' ? j(k) : j ?? { pilih: 0, tangga: { naik: true, selamat: true }, tiang: { naik: true, selamat: true }, tanya: 'soktahu', lomba: k.siapa, lempar: true }[k.perlu]) : undefined); }
  return catatan;
}
const siap = (tokoh, posisi, benih = 5) => { const s = kosong(buatKeadaan({ pemain: tokoh.map((t) => ({ tokoh: t })), benih })); posisi.forEach((n, i) => (s.pemain[i].n = n)); return s; };
const jenis = (c) => c.filter((k) => k.t).map((k) => k.t);

tes('nomor kotak zigzag dan bolak-balik', () => { for (let n = 1; n <= AKHIR; n++) { const p = letak(n); assert.equal(nomor(p.b, p.k), n); } assert.equal(letak(5).k, 4); assert.equal(letak(6).k, 4); assert.equal(letak(10).k, 0); });
tes('atas dan bawah berada di kolom yang sama', () => { for (let n = KOLOM + 1; n <= AKHIR; n++) { assert.equal(letak(bawahnya(n)).k, letak(n).k); assert.equal(atasnya(bawahnya(n)), n); } assert.equal(bawahnya(3), 0); assert.equal(atasnya(43), null); });
tes('papan: 5 tangga, satu kejutan per teras, tidak bertumpuk', () => {
  for (let b = 1; b <= 400; b++) {
    const s = buatKeadaan({ pemain: EMPAT, benih: b }), isi = Object.entries(s.isi).map(([n, x]) => [+n, x]), T = isi.filter(([, x]) => x.t === 'tangga'), K = isi.filter(([, x]) => x.t === 'kejutan');
    assert.equal(T.length, ANGKA.tangga, `benih ${b}: ${T.length} tangga`); assert.equal(K.length, KEJUTAN.length); assert.equal(new Set(K.map(([n]) => letak(n).b)).size, BARIS); assert.equal(new Set(T.map(([n]) => letak(n).b)).size, T.length); assert.ok(!s.isi[AKHIR]);
    for (const [n, x] of T) { const p = letak(n); assert.ok(p.b + x.tinggi < BARIS); for (const [m, y] of T) if (m !== n && letak(m).k === p.k) assert.ok(p.b > letak(m).b + y.tinggi || letak(m).b > p.b + x.tinggi, `benih ${b}: tangga ${n} dan ${m} bersilangan`); }
  }
});
tes('benih yang sama menghasilkan permainan yang sama', () => { const main = () => { const s = buatKeadaan({ pemain: EMPAT, benih: 77 }), a = pengacak(3), g = permainan(s), c = []; let r = g.next(); while (!r.done) { c.push(JSON.stringify(r.value)); r = g.next(r.value.perlu ? jawabBot(s, r.value, a) : undefined); } return c.join(); }; assert.equal(main(), main()); });

// Tampilan menggambar dari kejadian, jadi letak pemain menurut kejadian harus selalu sama dengan keadaan sebenarnya.
const jawabAsal = (k, a) => ({ lempar: true, pilih: k.bolehUlang && a() < 0.3 ? 'ulang' : Math.floor(a() * (k.pilihan?.length || 1)), tangga: { naik: !k.bolehBerhenti || a() < 0.6, selamat: a() < 0.6 }, tiang: { naik: !k.bolehBerhenti || a() < 0.6, selamat: a() < 0.6 }, tanya: a() < 0.5 ? 'tanya' : 'soktahu', lomba: a() < 0.5 ? k.siapa : k.lawan })[k.perlu];
tes('kejadian selalu cocok dengan keadaan, untuk 2 sampai 4 pemain, bot maupun asal pilih', () => {
  for (let b = 1; b <= 360; b++) {
    const s = buatKeadaan({ pemain: EMPAT.slice(0, 2 + (b % 3)), benih: b }), a = pengacak(b + 9), g = permainan(s), di = s.pemain.map(() => 0), tiang = s.pemain.map(() => 0), kaki = new Set(Object.keys(s.isi).filter((n) => s.isi[n].t === 'tangga').map(Number)); let h = s.ular.h, l = s.ular.l, r = g.next(), menang = null;
    while (!r.done) {
      const k = r.value;
      if (['jalan', 'senggol', 'pindah', 'gelinding', 'seret', 'naik', 'terpeleset'].includes(k.t)) { assert.equal(di[k.siapa], k.dari, `benih ${b}: ${k.t} dari ${k.dari}, padahal di ${di[k.siapa]}`); di[k.siapa] = k.ke; tiang[k.siapa] = 0; }
      if (k.t === 'gula' && k.semut !== null) { assert.equal(di[k.semut], k.dari); di[k.semut] = k.ke; } if (k.t === 'panjat') { assert.equal(k.tingkat, tiang[k.siapa] + 1); tiang[k.siapa]++; } if (k.t === 'merosot') tiang[k.siapa] = 0;
      if (k.t === 'ular') { assert.equal(k.dari, h); h = k.ke; } if (k.t === 'tambahEkor') { l = k.panjang; assert.ok(l <= ANGKA.ular.paling); }
      if (k.t === 'tanggaPindah') { assert.ok(kaki.delete(k.dari)); if (k.ke) kaki.add(k.ke); } if (k.t === 'menang') menang = k.siapa;
      if (k.perlu === 'pilih') { assert.ok(k.pilihan.length >= 2); for (const o of k.pilihan) assert.equal(o.jalan - o.geser + o.ular, SANDAL); }
      s.pemain.forEach((q, i) => { assert.equal(q.n, di[i], `benih ${b}: letak pemain ${i} tidak cocok sesudah ${k.t || k.perlu}`); assert.ok(q.n >= 0 && q.n <= AKHIR); assert.equal(q.tiang, tiang[i]); assert.ok(q.bensin >= 0 && q.lolos >= 0); }); assert.equal(s.ular.h, h); assert.equal(s.ular.l, l);
      assert.deepEqual([...kaki].sort(), Object.keys(s.isi).filter((n) => s.isi[n].t === 'tangga').map(Number).sort()); assert.ok(s.giliranKe < 2000, `benih ${b}: tidak selesai`);
      r = g.next(k.perlu ? (b % 2 ? jawabAsal(k, a) : jawabBot(s, k, a)) : undefined);
    }
    assert.equal(menang, s.menang); assert.equal(s.pemain[menang].tiang, ANGKA.tiang.length);
  }
});

tes('memilih sandal tengadah untuk jalan, sisanya untuk ular', () => { const s = siap(['bocil', 'rt'], [10, 30]), c = putar(s, 0, {}, 3); const p = c.find((k) => k.perlu === 'pilih'); assert.deepEqual(p.pilihan.map((o) => [o.jalan, o.ular]), [[3, 4], [4, 3]]); assert.equal(s.pemain[0].n, 13); assert.equal(s.ular.h, 3); });
tes('hanya yang paling belakang yang boleh melempar ulang, dan cuma sekali', () => {
  let n = 0; const c = putar(siap(['bocil', 'rt'], [10, 30]), 0, { pilih: (k) => { n++; return k.bolehUlang ? 'ulang' : 0; } }); assert.equal(n, 2); assert.equal(c.filter((k) => k.t === 'lempar').length, 2);
  assert.equal(putar(siap(['bocil', 'rt'], [30, 10]), 0).find((k) => k.perlu === 'pilih').bolehUlang, false); assert.equal(putar(siap(['bocil', 'rt'], [10, 10]), 0).find((k) => k.perlu === 'pilih').bolehUlang, false);
});
tes('Bang Ojol punya bensin terbatas', () => { const s = siap(['ojol', 'rt'], [10, 40]); assert.equal(daftarPilihan(s, s.pemain[0], 4, 3).length, 4); const c = putar(s, 0, { pilih: 1 }, 4); assert.equal(s.pemain[0].n, 15); assert.equal(s.pemain[0].bensin, ANGKA.bensin - 1); s.pemain[0].bensin = 0; assert.equal(daftarPilihan(s, s.pemain[0], 4, 3).length, 2); assert.ok(c.length); });
tes('Mas Galon mendorong yang dilewati, beruntun kalau di belakangnya ada orang', () => { const s = siap(['galon', 'rt', 'bocil'], [10, 13, 12]); putar(s, 0, {}, 5); assert.equal(s.pemain[0].n, 15); assert.ok(s.pemain[1].n < 13 && s.pemain[2].n < 12); });
tes('Pak RT menyuruh lapor, lalu istirahat dulu', () => { const s = siap(['bocil', 'rt'], [10, 14]); const c = putar(s, 0, {}, 2); assert.ok(jenis(c).includes('lapor')); assert.equal(s.pemain[0].diam, 1); assert.equal(s.pemain[1].lapor, ANGKA.lapor - 1, 'giliran Pak RT berikutnya sudah dihitung'); s.pemain[0].diam = 0; s.pemain[0].n = 10; assert.ok(!jenis(putar(s, 0, {}, 3)).includes('lapor')); });
tes('kalah lomba menggelinding satu teras dan menimpa yang di bawah', () => { const s = siap(['bocil', 'rt', 'galon'], [20, 24, 17]); s.pemain[1].lapor = 9; const c = putar(s, 0, { lomba: (k) => k.siapa }, 4); assert.deepEqual(c.filter((k) => k.t === 'gelinding').map((k) => [k.siapa, k.dari, k.ke, k.sebab]), [[1, 24, 17, 'lomba'], [2, 17, 14, 'timpa']]); });
tes('kena kepala ular diseret ke belakang ekor dan barisannya bertambah', () => { const s = siap(['rt', 'galon'], [10, 40]); s.ular = { h: 10, l: 5 }; const c = putar(s, 0, {}, 3); assert.ok(!jenis(c).includes('seret')); s.pemain[0].n = 20; s.ular.h = 22; s.ular.l = 6; const d = putar(s, 1, { pilih: (k) => k.pilihan.findIndex((o) => o.kena.length) }, 1); assert.equal(s.pemain[0].n, 20, 'ular lewat tanpa berhenti tidak menyeret'); assert.ok(d.length); s.pemain[0].n = 23; s.ular.h = 22; s.pemain[1].n = 38; putar(s, 1, { pilih: 1 }, 1); assert.equal(s.pemain[0].n, 23 - 6); assert.equal(s.ular.l, 7); });
tes('Bocil lolos dari ular dua kali', () => { const s = siap(['bocil', 'rt'], [10, 40]); s.ular = { h: 8, l: 5 }; putar(s, 0, { pilih: (k) => k.pilihan.findIndex((o) => o.kena.includes(0)) }, 3); for (let i = 0; i < 2; i++) { s.ular.h = 20; s.pemain[0].n = 21; s.pemain[1].n = 38; s.pemain[1].diam = 0; putar(s, 1, { pilih: 1 }, 1); assert.equal(s.pemain[0].n, 21); } s.ular.h = 20; s.pemain[1].n = 38; putar(s, 1, { pilih: 1 }, 1); assert.ok(s.pemain[0].n < 21 || s.pemain[0].lolos === 0); });
tes('ular yang sampai puncak mulai lagi dari bawah', () => { assert.equal(keUlar(44, 3), 2); assert.equal(keUlar(40, 5), 45); assert.equal(keUlar(45, 1), 1); });
tes('kambing hitam mengalihkan sial ke pemain terdepan', () => { const s = siap(['bocil', 'rt', 'galon'], [20, 24, 40]); s.pemain[1].lapor = 9; s.pemain[0].kambing = true; const c = putar(s, 0, { lomba: (k) => k.lawan }, 4); assert.equal(s.pemain[0].n, 24); assert.equal(s.pemain[2].n, bawahnya(40)); assert.ok(!s.pemain[0].kambing); assert.ok(jenis(c).includes('kambing')); });
tes('terpeleset: balik ke bawah, diam satu giliran, tangganya pindah', () => { const s = siap(['bocil', 'rt'], [10, 44]); s.pemain[1].lapor = 9; s.isi[14] = { t: 'tangga', tinggi: 3 }; let n = 0; const c = putar(s, 0, { tangga: () => ({ naik: true, selamat: n++ < 1 }) }, 4); assert.equal(s.pemain[0].n, 14); assert.equal(s.pemain[0].diam, 1); assert.ok(!s.isi[14]); const p = c.find((k) => k.t === 'tanggaPindah'); assert.equal(s.isi[p.ke].t, 'tangga'); assert.notEqual(p.ke, 14); assert.deepEqual(jenis(putar(s, 0)), ['giliran', 'diam']); });
tes('tangga: pijakan pertama wajib, sesudahnya boleh berhenti', () => { const s = siap(['bocil', 'rt'], [10, 44]); s.pemain[1].lapor = 9; s.isi[14] = { t: 'tangga', tinggi: 3 }; const c = putar(s, 0, { tangga: (k) => (k.bolehBerhenti ? { naik: false } : { naik: true, selamat: true }) }, 4); assert.equal(s.pemain[0].n, atasnya(14)); assert.ok(s.isi[14]); assert.equal(c.filter((k) => k.perlu === 'tangga').length, 2); });
const kejutan = (j, isi = {}, jawab = {}) => { const s = siap(['bocil', 'rt'], [10, 40]); s.pemain[1].lapor = 9; Object.assign(s.pemain[0], isi); s.isi[14] = { t: 'kejutan', jenis: j }; return [s, putar(s, 0, jawab, 4)]; };
tes('gali lubang tutup lubang: maju 6, lalu ditagih mundur 8', () => { const [s] = kejutan('lubang'); assert.equal(s.pemain[0].n, 20); for (let i = 0; i < ANGKA.utang.tempo - 1; i++) { s.pemain[0].n = 20; putar(s, 0, {}, 7); assert.equal(s.pemain[0].utang.length, 1); } s.pemain[0].n = 30; const c = putar(s, 0, {}, 3); assert.deepEqual(c.filter((k) => k.sebab === 'utang').map((k) => [k.dari, k.ke]), [[30, 22]]); assert.equal(s.pemain[0].utang.length, 0); });
tes('malu bertanya: bertanya maju 6 lalu diam, sok tahu diacak', () => { const [s] = kejutan('tanya', {}, { tanya: 'tanya' }); assert.equal(s.pemain[0].n, 20); assert.equal(s.pemain[0].diam, 1); const [u] = kejutan('tanya', {}, { tanya: 'soktahu' }); assert.ok(ANGKA.sesat.map((x) => 14 + x).includes(u.pemain[0].n)); assert.equal(u.pemain[0].diam, 0); });
tes('kambing dan tempurung menempel pada pemain', () => { assert.ok(kejutan('kambing')[0].pemain[0].kambing); const [s] = kejutan('tempurung'); assert.ok(s.pemain[0].buta); const c = putar(s, 0); assert.ok(c.find((k) => k.perlu === 'pilih').buta); assert.ok(!s.pemain[0].buta); });
tes('ada gula ada semut: pemain terdekat ditarik, lalu lomba', () => { const s = siap(['bocil', 'rt', 'galon'], [10, 19, 40]); s.pemain[1].lapor = 9; s.isi[14] = { t: 'kejutan', jenis: 'gula' }; const c = putar(s, 0, {}, 4); assert.equal(c.find((k) => k.t === 'gula').semut, 1); assert.equal(c.filter((k) => k.perlu === 'lomba').length, 1); });
tes('menang: tiga pijakan tiang pinang', () => { const s = siap(['bocil', 'rt'], [AKHIR, 10]); const c = putar(s, 0); assert.equal(s.menang, 0); assert.deepEqual(jenis(c), ['giliran', 'panjat', 'panjat', 'panjat', 'menang']); });
tes('merosot dari tiang: pusing dan mulai lagi dari bawah tiang', () => { const s = siap(['bocil', 'rt'], [AKHIR, 10]); let n = 0; putar(s, 0, { tiang: () => ({ naik: true, selamat: n++ < 1 }) }); assert.equal(s.pemain[0].tiang, 0); assert.equal(s.pemain[0].n, AKHIR); assert.equal(s.pemain[0].diam, 1); });
tes('papan bertahap: teras pertama tanpa tangga, kejutannya dari yang ramah ke yang merepotkan', () => { for (let b = 1; b <= 300; b++) { const s = buatKeadaan({ pemain: EMPAT, benih: b }), isi = Object.entries(s.isi).map(([n, x]) => ({ ...x, b: letak(+n).b })), k = isi.filter((x) => x.t === 'kejutan').sort((x, y) => x.b - y.b).map((x) => x.jenis); assert.ok(isi.every((x) => x.t !== 'tangga' || x.b > 0), `benih ${b}`); let dari = 0; for (const d of OMBAK) { assert.deepEqual(k.slice(dari, dari + d.length).sort(), [...d].sort(), `benih ${b}`); dari += d.length; } } });
tes('tiap ada yang merosot, tiangnya makin mudah buat semua orang', () => {
  const s = siap(['bocil', 'rt'], [AKHIR, AKHIR]), lihat = []; const jatuh = { tiang: (k) => { lihat.push(k); return { naik: true, selamat: false }; } }; putar(s, 0, jatuh); putar(s, 1, jatuh); s.pemain[0].diam = 0; putar(s, 0, jatuh); assert.deepEqual(lihat.map((k) => k.kesat), [0, 1, 2]); assert.ok(lihat[1].peluang > lihat[0].peluang && lihat[2].peluang >= lihat[1].peluang); assert.equal(s.merosot, 3);
  const L = (kesat, tingkat = 0) => jarumUntuk({ perlu: 'tiang', tingkat, kesat }).lebar; assert.equal(L(0), JARUM.tiang[0].lebar); assert.ok(L(1) > L(0) && L(5) > L(4)); assert.equal(L(50), L(5)); for (const t of [0, 1, 2]) assert.ok(L(5, t) < 1, 'jarumnya masih bisa meleset'); s.merosot = 99; s.pemain[1].diam = 0; putar(s, 1, jatuh); assert.ok(lihat.at(-1).peluang <= 0.92);
});
console.log(`${lulus} tes lulus`);
