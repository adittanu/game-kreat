// Orang tiruan yang mengurus lembar kandangnya: membeli pakan, memesan kandang yang belum punya, menetaskan telur, menjodohkan, membeli anakan, dan menjual yang berlebih. Dipakai pilot.js, timbang.mjs, dan tes di browser. rajin: berusaha punya ketiga jenis hewannya. Yang tidak rajin hanya membeli pakan.
import * as A from '../src/aturan.js'; import * as Hias from '../src/hias/aturan.js'; import * as Ternak from '../src/ternak/aturan.js'; import * as Denah from '../src/ternak/kandang.js'; import { HEWAN, TERNAK } from '../src/angka.js'; import { KANDANG_KAKEK } from '../src/peta.js';
/** Pakan yang dibutuhkan sehari. */
export const sehari = (s) => s.ternak.hewan.reduce((n, h) => n + HEWAN[h.j].pakan, 0);
/** Memasang kandang satu jenis di tempat kosong terdekat dari kandang Kakek, seperti lewat laci hiasan. Bangunannya masih harus didirikan sesudahnya. */
export function pesanKandang(s, j) { const b = Denah.BARANGNYA[j], a = KANDANG_KAKEK.a; return Hias.bisaBayar(s, b) ? Hias.pasang(s, b, Hias.cariTempat(s, b, KANDANG_KAKEK.n, a), a) : null; }
export function urusKandang(s, rajin = true) {
  while ((s.tas.pakan || 0) < sehari(s) * 1.5 && s.uang >= TERNAK.pakan.harga * 1.5) if (!A.beliPakan(s)) break; if (!rajin) return; const T = s.ternak, dari = (j, k) => T.hewan.filter((h) => h.j === j && h.k === k);
  for (const j of Ternak.JENIS) if (!Denah.semua(s, j).length) { pesanKandang(s, j); break; } // satu-satu, dari yang paling murah
  for (const h of T.hewan) A.jodohkan(s, h); for (const K of Denah.siap(s, 'ayam')) for (let i = Ternak.terpakai(s, K); i < Ternak.muat(K) - 1; i++) if (!A.tetaskan(s, K)) break; if (!Ternak.kurirKosong(s)) return;
  // Yang dibeli dulu pasangan yang belum lengkap, mulai dari yang paling murah.
  for (const j of Ternak.JENIS) { if (!Denah.siap(s, j).length) break; const p = Ternak.pasarHewan(s, j).find((p) => !dari(j, p.k).length); if (!p) continue; if (s.uang >= p.harga * 1.3 && A.pesanHewan(s, p)) return; break; }
  // Yang berlebih dijual: jago dan jantan kedua, lalu yang paling tua kalau kandangnya hampir penuh.
  const sempit = (h) => { const K = Ternak.rumahnya(s, h); return !K || Ternak.longgar(s, K) < 2; }, lebih = T.hewan.filter((h) => Ternak.dewasa(h) && !h.bunting && ((h.k === 'j' && dari(h.j, 'j').filter(Ternak.dewasa).length > 1) || (sempit(h) && dari(h.j, 'b').filter(Ternak.dewasa).length > 2))); if (lebih[0]) A.jualHewan(s, lebih[0]);
}
/** Mengambil daging dari ayam jago yang berlebih, untuk digoreng. */
export function ambilDaging(s, j = 'ayam') { const L = s.ternak.hewan.filter((h) => h.j === j && h.k === 'j' && Ternak.bisaPotong(s, h)); return L.length > 1 ? A.potongHewan(s, L.at(-1)) : null; }
