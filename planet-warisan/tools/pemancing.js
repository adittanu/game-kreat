// Orang tiruan yang mancing, untuk tes dan memotret. Dia hanya memakai gerakan yang juga bisa dilakukan jari.
import { JENIS, LEMPAR, UMPAN, jatuhDi, saran } from '../src/mancing/aturan.js';
const { hypot, min, max, sin, abs } = Math;
/** reaksi: detik sebelum bereaksi. putar: laju jari di gulungan. lawan: seberapa rajin memiringkan joran. berhenti: berhenti menggulung waktu ikannya lari. incar: membidik ikan yang paling besar. */
export const SIFAT = { rapi: { reaksi: 0.28, putar: 11, lawan: 1, berhenti: 1, incar: 1 }, biasa: { reaksi: 0.42, putar: 9.5, lawan: 0.7, berhenti: 1, incar: 0.4 }, santai: { reaksi: 0.6, putar: 7.5, lawan: 0, berhenti: 1, incar: 0 }, nekat: { reaksi: 0.3, putar: 13, lawan: 0, berhenti: 0, incar: 1 }, gugup: { reaksi: 0.35, putar: 10, lawan: 0.5, berhenti: 1, incar: 0.4, kecepatan: 1 }, bengong: { diam: true } };
export function pemancing({ reaksi = 0.4, putar = 10, lawan = 1, berhenti = 1, incar = 0, kecepatan = 0, diam = false } = SIFAT.biasa, benih = 3) {
  let r = benih * 7 + 1, sar = '', t = 0, tuju = null, tarik = 0, cium = 0; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  return (k) => {
    const m = {}, s = saran(k); if (s !== sar) { sar = s; t = 0; } t += 1 / 60; if (diam) return m;
    if (s === 'pasang' && t > reaksi + 0.4) { const besar = k.ikan.reduce((a, b) => (b.cm > a.cm ? b : a)), i = incar > acak() ? JENIS[besar.j].suka.indexOf(max(...JENIS[besar.j].suka)) : Math.floor(acak() * UMPAN.length); m.pasang = i; }
    if (s === 'lempar' || s === 'lepaskan') {
      if (!tuju) { const c = k.ikan.filter((q) => q.takut <= 0), q = incar > acak() ? c.reduce((a, b) => (b.cm > a.cm ? b : a), c[0]) : c[Math.floor(acak() * c.length)] || k.ikan[0]; let x = q.x + (acak() - 0.5) * 0.3, z = q.z + 0.45; for (const p of k.teratai) if (hypot(p.x - x, p.z - z) < p.r + 0.12) x = p.x - Math.sign(p.x) * (p.r + 0.2); tuju = { kuat: max(0.2, min(1, LEMPAR.min + ((LEMPAR.dekat - z) / LEMPAR.panjang) * (1 - LEMPAR.min))), miring: max(-1, min(1, x / LEMPAR.lebar)) }; tarik = 0; }
      if (k.lama > reaksi) tarik = min(1, tarik + 1 / 60 / 0.6); if (tarik > 0) m.bidik = { kuat: tuju.kuat * tarik, miring: tuju.miring * tarik }; if (tarik >= 1 && t > reaksi * 0.6) { delete m.bidik; m.lempar = true; tuju = null; }
    } else tuju = null;
    if (s === 'pancing' && t > 0.5) m.goyang = 0.7; if (kecepatan && s === 'sabar' && !cium && t > 0.9) { cium = 1; m.sentak = 0.8; } if (s === 'sentak' && t > reaksi * (0.9 + acak() * 0.2)) m.sentak = 0.9;
    if (k.langkah === 'tarik') { const lari = k.fase === 'lari', sadar = lari && t > reaksi; if (!(sadar && berhenti)) m.gulung = (putar * (k.tegang > 0.86 && berhenti ? 0.4 : 1) * (0.94 + 0.12 * sin(k.t * 7))) / 60; if (sadar && lawan) m.joran = -k.arah * lawan; }
    if (s === 'serok' && !k.beres && k.lama > reaksi + 0.4) { const d = k.serok ? hypot(k.serok.x - k.x, k.serok.z + k.d) : 9; if (!(k.serok && d < 0.2 + acak() * 0.06 && k.lama > 1)) m.serok = { x: k.x, z: -k.d }; }
    return m;
  };
}
/** Satu kali mancing sampai selesai, atau sampai batas detiknya. */
export function pancing(A, sifat, benih, bekal, batas = 120) { const k = A.mulai(benih, bekal), p = pemancing(sifat, benih), kabar = []; while (!k.selesai && k.t < batas) { A.maju(k, p(k)); kabar.push(...k.kabar); k.kabar.length = 0; } return { k, kabar, h: A.hasil(k) }; }
export { abs, jatuhDi };
