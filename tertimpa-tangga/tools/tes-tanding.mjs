// Tes lomba antara dua HP dengan sinyal yang berbeda, tanpa browser: node tools/tes-tanding.mjs
// Tiap HP punya jam, laju gambar, dan sinyal sendiri. Yang diperiksa: hasilnya sama di kedua HP, di layar penonton, dan di server, lalu tetap adil untuk yang sinyalnya lambat.
import assert from 'node:assert/strict'; import { pengacak } from '../src/aturan.js'; import { GIGITAN } from '../src/lomba.js'; import { TIK, buatTanding, buatWasit, cermin, kemas } from '../src/tanding.js';
let n = 0; const tes = (nama, f) => { f(); n++; console.log('ok  ' + nama); }, normal = (a) => Math.sqrt(-2 * Math.log(1 - a())) * Math.cos(6.2832 * a()), JENIS = ['tarik', 'kerupuk', 'bantal'];
// Orang tiruan: hanya melihat layarnya sendiri, lalu mengetuk dengan ketepatan yang wajar.
const orang = {
  tarik(a) { let t = 0.3; const r = 6.2 + normal(a) * 0.9; return (L, dt) => ((t -= dt) <= 0 ? ((t += 1 / Math.max(3, r)), true) : false); },
  kerupuk(a, i) { let s = normal(a) * 0.07, sudah = false; return (L) => { const w = 5.4 + (GIGITAN - L.sisa[i]) * 0.75, f = ((L.fase[i] + Math.PI) % (Math.PI * 2)) - Math.PI; if (f < -2) sudah = false; if (!sudah && f / w >= s && f < 2) { sudah = true; s = normal(a) * 0.07; return true; } return false; }; },
  bantal(a) { let sejak = null, r = 0; return (L, dt) => { if (!L.aba || L.jeda > 0) { sejak = null; return false; } if (sejak === null) { sejak = 0; r = 0.5 + normal(a) * 0.08; if (!L.asli && a() > 0.1) r = 9; } sejak += dt; if (sejak < r) return false; sejak = -9; return true; }; },
};
/** sinyal: [jeda sekali jalan rata-rata, goyangannya] tiap HP dalam detik. Mengembalikan hasil di semua layar. */
function dunia(jenis, benih, sinyal, { bot = [false, false], bingkai = [1 / 60, 1 / 60], hilang = null } = {}) {
  const a = pengacak(benih * 31 + 7), t = { jenis, benih, bot, k: [[], []], s: [0, 0], mati: [false, false] }, W = buatWasit(t), surat = [], kirim = (jeda, f) => surat.push({ di: kini + jeda, f }), jeda = (i) => Math.max(0.01, sinyal[i][0] + (a() - 0.5) * 2 * sinyal[i][1] + (a() < 0.02 ? sinyal[i][1] * 4 : 0));
  let kini = 0, juara = null, kapan = 0; const semua = [], ambil = (f) => { for (const h of semua) f(h); }, ujung = (h) => (h.x < 2 ? h.x : 0);
  // Pesan di satu sambungan sampai berurutan, seperti aliran sungguhan.
  const keHP = (h, f) => { const di = Math.max(h.antre, kini + jeda(ujung(h))); h.antre = di; surat.push({ di, f }); };
  const terima = (x, o) => { const baru = W.catat(x, o, Math.floor((kini + 0.5) * TIK)); assert.ok(baru, `laporan ${x} ditolak`); const ada = t.k[x].length, s = t.s[x]; ambil((h) => { if (h.x !== x) keHP(h, () => h.T.terima(x, ada - baru.length, baru, s)); }); if (juara === null && (juara = W.putuskan()) !== null) kapan = kini; return ada; };
  for (const x of [0, 1, 2]) { const milik = [x === 0 && !bot[0], x === 1 && !bot[1]]; semua.push({ x, antre: 0, T: buatTanding({ jenis, benih, bot, milik, jauh: [0, 1].map((i) => !milik[i] && !bot[i]) }), mulai: jeda(x < 2 ? x : 0), tanya: x < 2 && !bot[x] ? orang[jenis](a, x) : null, akui: 0, sibuk: false, laporT: 0, sisa: 0, kejadian: [], beku: 0, usai: null }); }
  for (; kini < 90; kini += 1 / 120) {
    for (let i = 0; i < surat.length; ) if (surat[i].di <= kini) surat.splice(i, 1)[0].f(); else i++;
    if (hilang && t.jenis && !t.mati[hilang.x] && kini > hilang.di + 5) { t.mati[hilang.x] = true; ambil((h) => { if (h.x !== hilang.x) keHP(h, () => h.T.terima(hilang.x, t.k[hilang.x].length, [], null)); }); juara ??= W.putuskan(); }
    for (const h of semua) {
      if (kini < h.mulai || (hilang && h.x === hilang.x && kini > hilang.di)) continue; h.sisa += 1 / 120; const dt = bingkai[h.x] ?? 1 / 60; if (h.sisa < dt) continue; const lewat = h.sisa; h.sisa = 0; h.kejadian.push(...h.T.maju(lewat)); if (h.T.selesai) h.usai ??= kini; if (h.x > 1 || bot[h.x]) continue;
      if (h.T.menunggu && !h.T.selesai) h.beku += lewat; const ketuk = !h.T.selesai && !h.T.menunggu && h.tanya(h.T.L, lewat) && h.T.ketuk(h.x); h.laporT += lewat;
      if ((ketuk || h.laporT > 0.12) && !h.sibuk && juara === null) { h.laporT = 0; h.sibuk = true; const o = structuredClone(h.T.laporan(h.x, h.akui)); kirim(jeda(h.x), () => { const ada = juara === null ? terima(h.x, o) : t.k[h.x].length; keHP(h, () => { h.akui = Math.max(h.akui, ada); h.sibuk = false; }); }); }
    }
    if (juara !== null && semua.every((h) => h.T.selesai || (hilang && h.x === hilang.x))) break;
  }
  return { juara, kapan, kini, t, W, semua };
}
const DEKAT = [0.03, 0.01], BIASA = [0.09, 0.05], LAMBAT = [0.35, 0.2];
tes('hasilnya sama di dua HP, di layar penonton, dan di server, di sinyal apa pun', () => {
  for (const jenis of JENIS) for (let b = 1; b <= 120; b++) { const d = dunia(jenis, b, [[DEKAT, BIASA, LAMBAT][b % 3], [LAMBAT, DEKAT, BIASA, LAMBAT][b % 4]], { bingkai: [1 / 60, b % 5 ? 1 / 60 : 1 / 24] }); assert.ok(d.juara !== null, `${jenis} ${b} tidak selesai`);
    for (const h of d.semua) { assert.ok(h.T.selesai, `${jenis} ${b}: layar ${h.x} tidak selesai`); assert.equal(h.T.L.juara, d.juara, `${jenis} ${b}: juara di layar ${h.x}`); if (jenis === 'bantal') assert.deepEqual(h.T.L.skor, d.W.L.skor); }
    // Tiap pukulan diberitakan tepat sekali, dan skor yang diberitakan sama dengan skor akhirnya.
    if (jenis === 'bantal') for (const h of d.semua) { const s = [0, 0]; for (const k of h.kejadian) if (k.t === 'pukul') s[k.i]++; assert.deepEqual(s, d.W.L.skor, `${b}: berita pukulan di layar ${h.x}`); } }
});
tes('yang sinyalnya lambat tidak dirugikan', () => {
  for (const jenis of JENIS) { const N = 700; let kiri = 0, beku = [0, 0], lama = 0; for (let b = 1; b <= N; b++) { const tukar = b % 2, d = dunia(jenis, b * 3 + 1, tukar ? [DEKAT, LAMBAT] : [LAMBAT, DEKAT]); if (d.juara === (tukar ? 0 : 1)) kiri++; beku[0] += d.semua[tukar ? 0 : 1].beku / N; beku[1] += d.semua[tukar ? 1 : 0].beku / N; lama += d.kini / N; }
    const p = kiri / N; console.log(`    ${jenis}: sinyal cepat menang ${(p * 100).toFixed(0)}% lawan sinyal lambat, menunggu kepastian ${beku.map((x) => x.toFixed(2)).join(' dan ')} detik, selesai ${lama.toFixed(1)} detik`); assert.ok(Math.abs(p - 0.5) < 0.07, `${jenis}: ${p}`); }
});
tes('lawan bot tidak perlu menunggu kepastian', () => { for (const jenis of JENIS) for (let b = 1; b <= 60; b++) { const d = dunia(jenis, b, [LAMBAT, LAMBAT], { bot: [false, true] }); assert.equal(d.semua[0].beku < 0.02, true); for (const h of d.semua) if (h.x !== 1) assert.equal(h.T.L.juara, d.juara); } });
tes('HP yang menghilang di tengah lomba tidak membuat lawannya menggantung', () => { let menang = 0; for (const jenis of JENIS) for (let b = 1; b <= 40; b++) { const d = dunia(jenis, b, [BIASA, BIASA], { hilang: { x: 1, di: 1.2 } }); assert.ok(d.juara !== null); for (const h of d.semua) if (h.x !== 1) assert.equal(h.T.L.juara, d.juara); if (d.juara === 0) menang++; } assert.ok(menang > 100, `yang bertahan hanya menang ${menang} dari 120`); });
tes('laporan palsu ditolak, dan laporan berulang tidak dihitung dua kali', () => {
  const baru = () => { const t = { jenis: 'tarik', benih: 3, bot: [false, false], k: [[], []], s: [0, 0], mati: [false, false] }; return [t, buatWasit(t)]; }; let [t, W] = baru(); const k = [kemas(5), kemas(12)]; assert.deepEqual(W.catat(0, { dari: 0, k, s: 20 }), k); assert.deepEqual(W.catat(0, { dari: 0, k, s: 20 }), []); assert.deepEqual(W.catat(0, { dari: 0, k: [...k, kemas(25)], s: 30 }), [kemas(25)]); assert.deepEqual(W.catat(0, { dari: 1, k: [k[1]], s: 9 }), []); assert.equal(t.s[0], 30);
  for (const [o, paling] of [[{ dari: 9, k: [], s: 40 }], [{ dari: 3, k: [kemas(28)], s: 40 }], [{ dari: 3, k: [kemas(31), kemas(32)], s: 40 }], [{ dari: 3, k: [kemas(50)], s: 40 }, 45], [{ dari: 3, k: ['x'], s: 40 }], [{ dari: 3, k: 'x', s: 40 }], [{ dari: 3, k: [], s: 1.5 }], [{ dari: 3, k: [], s: 500 }, 100], [{ dari: -1, k: [], s: 40 }], [{}]]) assert.equal(W.catat(0, o, paling), null, JSON.stringify(o)); assert.equal(t.k[0].length, 3); assert.equal(t.s[0], 30);
});
tes('menyusul di tengah lomba melanjutkan dari catatan yang ada', () => { for (const jenis of JENIS) for (let b = 1; b <= 30; b++) { const d = dunia(jenis, b, [BIASA, BIASA]), { k, s } = d.t; for (const milik of [[true, false], [false, true], [false, false]]) { const T = buatTanding({ jenis, benih: b, bot: [false, false], milik, jauh: milik.map((x) => !x), ketuk: k, s }); for (let i = 0; i < 6000 && !T.selesai; i++) T.maju(1 / 60); assert.equal(T.L.juara, d.juara); } } });
tes('sisi seberang adalah cerminannya', () => { const T = buatTanding({ jenis: 'tarik', benih: 5, bot: [false, true], milik: [true, false] }); for (let i = 0; i < 90; i++) { if (i % 8 === 0) T.ketuk(0); T.maju(1 / 60); } const c = cermin(T.L); assert.equal(c.posisi, -T.L.posisi); assert.deepEqual(c.hentak, [...T.L.hentak].reverse()); assert.equal(c.juara, null); });
console.log(`${n} tes lulus`);
