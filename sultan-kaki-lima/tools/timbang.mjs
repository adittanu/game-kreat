// Menimbang aturan tanpa browser: node tools/timbang.mjs [jumlah permainan] ['{"omzet":0.2}' untuk mencoba angka lain]
import { kekayaan, lakukan, milik, mulai, pandangan } from '../src/aturan.js'; import { pikirkan } from '../src/bot.js';
const N = +(process.argv[2] || 2000), angka = JSON.parse(process.argv[3] || '{}');
export function mainkan(benih, sifat, angka = {}, catat = null) {
  const s = mulai({ benih, angka, pemain: sifat.length }); let b = benih * 7919 + 13; const acak = () => { b = (b * 48271) % 2147483647; return b / 2147483647; };
  while (s.tahap !== 'selesai') { const v = pandangan(s), tahap = s.tahap, ronde = s.ronde, p = sifat.map((x, i) => pikirkan(v, i, x, acak)), ev = lakukan(s, p); catat?.(ev, s, { tahap, ronde, p, v }); } return s;
}
if (process.argv[1] === import.meta.filename) {
  const J = { jeli: 0.9 }, rata = (d) => d.reduce((a, b) => a + b, 0) / d.length, kuantil = (d, q) => [...d].sort((a, b) => a - b)[Math.floor(d.length * q)], persen = (x) => (x * 100).toFixed(0) + '%';
  const h = {}, tambah = (k, n = 1) => { h[k] = (h[k] || 0) + n; }, unggul = {}, uangMasuk = {}, akhir = [], jarak = [], ketukan = [], detik = []; let gantiPemimpin = 0, minusAkhir = 0, seri = 0;
  for (let g = 1; g <= N; g++) {
    let k = 0, t = 0, dulu = null; const pimpin = {};
    const s = mainkan(g, [J, J, J, J], angka, (ev, s, { tahap, ronde, p, v }) => {
      // Tiruan waktu: pemain butuh sekitar 3 detik memilih, dadu dan jalan 4 detik, dan tiap kejadian besar punya animasinya sendiri.
      if (tahap === 'pilih') { k++; t += 3 + 4; } if (tahap === 'suit') { tambah('suit'); if (v.suit.some((r) => r.siapa.includes(0))) k++; t += 5; } if (tahap === 'razia') { k++; t += 4 + 6; p.forEach((x, i) => { if (milik(v, i).length) tambah(x); }); }
      for (const e of ev) { tambah(e.e === 'uang' ? 'uang ' + e.sebab : e.e); if (e.e === 'uang' && ['jajan', 'lewat', 'lapak', 'tebus', 'borong', 'kondangan'].includes(e.sebab)) t += e.sebab === 'jajan' ? 1.5 : 0.8; if (['kejutan', 'arisan'].includes(e.e)) t += 3; if (e.e === 'uang' && e.dari === null) uangMasuk[e.sebab] = (uangMasuk[e.sebab] || 0) + e.n; if (e.e === 'permen' && e.pakai) tambah('permen terpakai'); }
      if (s.ronde !== ronde || s.tahap === 'selesai') { const w = s.pemain.map((_, i) => kekayaan(s, i)), a = w.indexOf(Math.max(...w)); pimpin[ronde] = a; if (dulu !== null && a !== dulu) gantiPemimpin++; dulu = a; s.pemain.forEach((q) => { if (q.uang < 0) tambah('kasbon (pemain x ronde)'); }); }
    });
    for (const r in pimpin) unggul[r] = (unggul[r] || 0) + (s.juara.includes(pimpin[r]) ? 1 : 0); const w = s.pemain.map((_, i) => kekayaan(s, i)).sort((a, b) => b - a); akhir.push(w); jarak.push((w[0] - w[1]) / Math.max(1, w[0])); ketukan.push(k); detik.push(t); seri += s.juara.length > 1; minusAkhir += s.pemain.filter((p) => p.uang < 0).length;
  }
  console.log(`Ketukan per pemain: ${rata(ketukan).toFixed(1)} | perkiraan lama: tengah ${(kuantil(detik, 0.5) / 60).toFixed(1)} menit, p90 ${(kuantil(detik, 0.9) / 60).toFixed(1)} menit`);
  console.log(`Kekayaan akhir rata-rata, juara sampai buncit: ${[0, 1, 2, 3].map((i) => rata(akhir.map((w) => w[i])).toFixed(0)).join(' / ')} | selisih juara dan kedua: tengah ${persen(kuantil(jarak, 0.5))} | seri ${persen(seri / N)}`);
  console.log(`Pemimpin akhirnya juara: ${[3, 5, 7, 8, 9].map((r) => `ronde ${r} ${persen(unggul[r] / N)}`).join(', ')} | ganti pemimpin ${(gantiPemimpin / N).toFixed(1)} kali | kasbon di akhir ${(minusAkhir / N).toFixed(2)} orang`);
  console.log('Per permainan:', Object.entries(h).filter(([k]) => !['ronde', 'jalan', 'selesai', 'permen'].includes(k)).map(([k, n]) => `${k} ${(n / N).toFixed(1)}`).join(', '));
  console.log('Uang baru:', Object.entries(uangMasuk).map(([k, n]) => `${k} ${(n / N).toFixed(0)}`).join(', '));
  const lawan = (nama, x) => { let m = 0; for (let g = 1; g <= N; g++) { const s = mainkan(g, [x, J, J, J], angka); if (s.juara.includes(0)) m += 1 / s.juara.length; } console.log(`  ${nama}: menang ${persen(m / N)} (imbang = 25%)`); };
  console.log('Satu pemain bergaya lain melawan tiga bot biasa:'); lawan('sama dengan bot', J); lawan('asal pilih dadu', { jeli: 0 }); lawan('selalu pilihan terbaik', { jeli: 1 }); lawan('razia selalu kabur', { jeli: 0.9, razia: 'kabur' }); lawan('razia selalu nekat', { jeli: 0.9, razia: 'nekat' });
}
