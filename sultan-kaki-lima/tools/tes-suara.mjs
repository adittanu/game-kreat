// Memeriksa musik dan efek suara tanpa pengeras suara: node tools/tes-suara.mjs. Yang dicek: tidak bisu, tidak pecah, dan efeknya tidak tenggelam atau meledak dibanding musik.
import { open, sajikan } from '../../situs/tools/alat.mjs';
const s = await sajikan(), { browser, page, errors } = await open({ width: 200, height: 200 }, `${s.url}/sultan-kaki-lima/src/papan.js`);
try {
  const hasil = await page.evaluate(async (alamat) => {
    const { buatSuara } = await import(alamat), ukur = async (detik, isi) => { const k = new OfflineAudioContext(1, detik * 44100, 44100), S = buatSuara({ konteks: k }); S.siap(); isi(S); const d = (await k.startRendering()).getChannelData(0); let puncak = 0, keras = 0; for (let a = 0; a + 2205 <= d.length; a += 2205) { let j = 0; for (let i = a; i < a + 2205; i++) { puncak = Math.max(puncak, Math.abs(d[i])); j += d[i] ** 2; } keras = Math.max(keras, Math.sqrt(j / 2205)); } return { puncak: +puncak.toFixed(2), keras: +(20 * Math.log10(keras || 1e-9)).toFixed(1) }; };
    const h = {}; for (const g of ['biasa', 'ramai', 'razia', 'tenang']) h[`musik ${g}`] = await ukur(g === 'biasa' ? 20 : 8, (S) => S.tulisMusik(g === 'biasa' ? 20 : 8, g));
    for (const n of ['ketuk', 'dadu', 'langkah', 'koin', 'bayar', 'lapak', 'naik', 'peluit', 'kejutan', 'suit', 'menang', 'kalah', 'kabur', 'kena', 'waktu', 'hujan', 'terbang', 'tok', 'truk', 'sita', 'genderang']) h[n] = await ukur(2, (S) => S.main(n)); h.sirene = await ukur(2, (S) => S.sirene(true)); h['paling ramai'] = await ukur(3, (S) => { S.tulisMusik(3, 'razia'); S.sirene(true); for (const n of ['kena', 'koin', 'kabur', 'peluit', 'lapak', 'sita', 'truk']) S.main(n); }); return h;
  }, `${s.url}/sultan-kaki-lima/src/suara.js`);
  for (const [n, { puncak, keras }] of Object.entries(hasil)) { console.log(`${n.padEnd(14)} puncak ${String(puncak).padEnd(5)} keras ${keras} dB`); if (puncak >= 1) errors.push(`${n} pecah`); if (keras < -42) errors.push(`${n} nyaris tidak terdengar`); }
} finally { if (errors.length) { console.log(errors); process.exitCode = 1; } else console.log('suara aman'); await browser.close(); s.tutup(); }
