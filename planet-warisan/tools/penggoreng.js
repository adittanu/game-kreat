// Orang tiruan yang menggoreng, untuk tes dan memotret. Dia hanya memakai gerakan yang juga bisa dilakukan jari.
import * as G from '../src/goreng/aturan.js'; const { sin, cos, min, max, PI } = Math;
/** reaksi: detik sebelum bereaksi. gosok: laju tangannya. api: letak kenop yang dituju. lempar: laju jari waktu memasukkan. tutup: sempat menutup yang mau meletup. lupa: detik tambahan sebelum membalik dan mengangkat. balik: 0 berarti tidak pernah membalik. */
export const SIFAT = {
  rapi: { reaksi: 0.35, gosok: 1.5, api: 0.52, lempar: 0.6, tutup: 1, lupa: 0, balik: 1 }, biasa: { reaksi: 0.7, gosok: 1.1, api: 0.56, lempar: 1.6, tutup: 0.7, lupa: 0.8, balik: 1 }, pelan: { reaksi: 1.3, gosok: 0.7, api: 0.48, lempar: 0.8, tutup: 0.3, lupa: 1.6, balik: 1 },
  nekat: { reaksi: 0.3, gosok: 1.8, api: 0.95, lempar: 4, tutup: 0, lupa: 0.2, balik: 1 }, ceroboh: { reaksi: 0.9, gosok: 1.2, api: 0.6, lempar: 3.2, tutup: 0, lupa: 3.2, balik: 1 }, bengong: { reaksi: 1, gosok: 1, api: 0.7, lempar: 1, tutup: 0, lupa: 99, balik: 0 },
};
export function penggoreng({ reaksi, gosok, api, lempar, tutup, lupa, balik }, benih = 3) {
  let r = benih * 7919 + 3, t = 0, tanda = '', lama = 0, niat = null; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  return (k) => {
    t += 1 / 60; const m = {}, l = k.langkah, { apa, i } = G.tujuan(k), kini = `${apa}${i ?? ''}`; if (kini !== tanda) { tanda = kini; lama = 0; niat = acak(); } lama += 1 / 60; const sadar = lama > reaksi;
    if (apa === 'lumuri' && k.lama > reaksi) { const q = k.potong[i]; m.gosok = { x: q.x + 0.26 * sin(t * gosok * 8), z: q.z + 0.2 * cos(t * gosok * 6.3) }; }
    if (apa === 'buka' && sadar) m.buka = min(1, (lama - reaksi) * 3); if ((apa === 'apiNyala' || apa === 'apiPas' || apa === 'apiMati' || apa === 'kecilkan' || apa === 'besarkan') && sadar) { const mau = apa === 'kecilkan' ? 0.5 : api, d = mau - k.kenop; m.kenop = k.kenop + max(-0.02, min(0.02, d)); }
    if (apa === 'tes' && sadar) m.tes = true; if (apa === 'tutup' && sadar && niat < tutup) m.tutup = true;
    if (apa === 'masukkan' && sadar) { if (lama < reaksi + 0.45) m.pegang = i; else m.taruh = { i, ke: 'wajan', x: G.TEMPAT[i][0] * 0.75, z: G.TEMPAT[i][1] * 0.75, laju: lempar * (0.7 + 0.6 * niat) }; }
    if (apa === 'balik' && balik && lama > reaksi * 0.6 + lupa) m.balik = i; if (apa === 'angkat' && lama > reaksi * 0.6 + lupa) { if (lama < reaksi * 0.6 + lupa + 0.4) m.pegang = i; else m.taruh = { i, ke: 'saring', laju: 0.5 }; }
    if (l === 'tiris' && k.lama > 0.5) m.goyang = 0.55 * sin(t * 2 * PI * 1.7); if (l === 'hias' && k.lama > 0.9) { const j = k.hias.indexOf(null); if (j >= 0 && lama % 0.7 < 1 / 50) m.hias = { i: j, x: [-0.55, 0.6, 0.1, 0.3][j], z: [0.45, -0.35, 0.6, 0][j] }; }
    return m;
  };
}
/** Satu kali menggoreng sampai selesai. */
export function menggoreng(sifat = 'rapi', benih = 1, daging = 'dagingAyam', batas = 150) { const k = G.mulai(benih, { daging }), p = penggoreng(typeof sifat === 'string' ? SIFAT[sifat] : sifat, benih), kabar = []; let n = 0; while (!k.selesai && n++ < batas * 60) { G.maju(k, p(k)); kabar.push(...k.kabar); k.kabar.length = 0; } return { k, kabar, hasil: G.hasil(k), detik: k.catatan.lama }; }
