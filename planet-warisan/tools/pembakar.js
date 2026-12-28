// Orang tiruan yang membakar ikan, untuk tes dan memotret. Dia hanya memakai gerakan yang juga bisa dilakukan jari.
import * as B from '../src/bakar/aturan.js'; const { sin, cos, min, max, abs, PI } = Math;
/** reaksi: detik sebelum bereaksi. kipas: ayunan sedetik. oles: laju kuas. rapi: seberapa lurus sayatannya. api: mengangkat ikan waktu apinya menyambar. sabar: bintang yang ditunggu sebelum diangkat. lupa: detik tambahan sebelum membalik. nafsu: terus mengipas walau baranya sudah panas. */
export const SIFAT = {
  rapi: { reaksi: 0.35, kipas: 2.4, oles: 1.6, rapi: 1, api: 1, sabar: 3, lupa: 0 }, biasa: { reaksi: 0.7, kipas: 1.9, oles: 1.2, rapi: 0.6, api: 1, sabar: 3, lupa: 1 }, pelan: { reaksi: 1.4, kipas: 1.4, oles: 0.7, rapi: 0.5, api: 1, sabar: 2, lupa: 2 },
  nekat: { reaksi: 0.3, kipas: 2.8, oles: 1.6, rapi: 0.3, api: 0, sabar: 3, lupa: 0, nafsu: 1 }, ceroboh: { reaksi: 0.9, kipas: 2, oles: 0, rapi: 0.2, api: 0, sabar: 1, lupa: 3 }, bengong: { reaksi: 1, kipas: 2.4, oles: 0, rapi: 0.5, api: 0, sabar: 9, lupa: 99, nafsu: 1 },
};
export function pembakar({ reaksi, kipas, oles, rapi, api, sabar, lupa, nafsu }, benih = 3) {
  let r = benih * 7919 + 3, t = 0, sar = '', lama = 0, garis = 0, maju = 0, kerok = 0, sapu = 0, meleset = 0; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646, ayun = () => 0.5 * sin(t * kipas * 2 * PI);
  return (k) => {
    t += 1 / 60; const m = {}, l = k.langkah, s = B.saran(k); if (s !== sar) { sar = s; lama = 0; maju = 0; } lama += 1 / 60; const sadar = lama > reaksi;
    if (l === 'pilih') { if (k.lama > reaksi + 0.5 && !k.ikan) m.ketuk = 0; } else if (l === 'sisik') { if (k.lama > reaksi + 0.3 && !k.beres) { kerok += 1 / 60; const sisa = k.sisik.map((q, i) => [q, i]).filter(([q]) => q > 0).map(([, i]) => B.petakSisik(i)), q = sisa.length ? sisa.reduce((a, b) => (b.x < a.x ? b : a)) : { x: 0, z: 0 }; m.pisau = { x: q.x + 0.02 + 0.11 * sin(kerok * 13), z: q.z + 0.05 * cos(kerok * 9) }; } }
    else if (l === 'kerat') { garis = k.kerat.indexOf(null); if (garis >= 0 && lama > reaksi) { const u = ((lama - reaksi) % 0.75) / 0.32; if (u < 1.05) { if (u < 0.06) meleset = (acak() - 0.5) * 0.17 * (1 - rapi); const z = 0.16 - u * 0.32; m.pisau = { x: B.garisKerat(garis, z) + meleset, z }; } } }
    else if (l === 'kipas') { if (sadar) m.kipas = ayun(); } else if (l === 'panggang') {
      if (k.balik >= 0) return m; const b = B.ukur(k), siapBalik = b.S[k.bawah].matang > 0.97; if (s === 'api' && api) { if (sadar) m.angkat = 0.5; return m; } if (nafsu && k.lama % 3 < 1.6) { m.kipas = ayun(); if (lupa > 50) return m; }
      if (s === 'kipasLagi') { if (sadar) sapu = 1.4; } if ((sapu -= 1 / 60) > 0) { m.kipas = ayun(); return m; }
      if (k.siap && (k.bintang >= sabar || (sabar < 3 && !oles && k.lama > 20) || s === 'tarik' || k.t - k.siapT > 16) && lupa < 50) { maju += 1 / 60; if (maju > reaksi) m.tarik = min(1, (maju - reaksi) * 3); return m; }
      if (s === 'balik' || ((!oles || !api) && siapBalik && b.S[1 - k.bawah].matang < 0.97)) { if (lama > reaksi + lupa) m.angkat = min(1, (lama - reaksi - lupa) * 2.6); return m; }
      if (oles && b.S[1 - k.bawah].oles < 0.92 && lama > reaksi) { const a = t * oles * PI; m.kuas = { x: -0.02 + 0.44 * sin(a), z: 0.08 * cos(a * 1.7) }; }
    } else if (l === 'peras') { if (k.lama > reaksi + 0.6) m.peras = { x: 0.3 * sin(t * 2), z: 0 }; } return m;
  };
}
/** Satu ikan sampai selesai, atau sampai batas detiknya. */
export function membakar(sifat, benih = 1, jenis = 'nila', batas = 150) { const k = B.mulai(benih, { ikan: [jenis] }), p = pembakar(typeof sifat === 'string' ? SIFAT[sifat] : sifat, benih), waktu = {}, jumlah = {}; let n = 0; while (!k.selesai && n++ < 60 * batas) { const l = k.langkah; B.maju(k, p(k)); waktu[l] = (waktu[l] || 0) + 1 / 60; for (const e of k.kabar) jumlah[e.jenis] = (jumlah[e.jenis] || 0) + 1; k.kabar.length = 0; } return { k, waktu, jumlah, detik: n / 60, hasil: B.hasil(k) }; }
export { abs, max };
