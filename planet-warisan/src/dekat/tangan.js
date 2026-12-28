// Tangan pemain dari dekat: kepalan dengan jari yang menggenggam gagang, dan lengan yang masuk dari bawah layar.
import * as THREE from 'three'; import { Model, V, nada } from '../bentuk.js'; import { W } from '../tokoh.js';
const A = V(), AWAL = { kulit: W.kulit, kain: '#f4efe0', tepi: W.merah, lengan: 'pendek' }; let KINI = AWAL;
/** Kulit dan lengan baju mengikuti yang sedang dipakai pemain. Berlaku untuk tangan yang dibuat sesudahnya. Tanpa isi berarti baju awal. */
export const pakaiLengan = (o) => { KINI = { ...AWAL, ...o }; };
/* Genggaman. Gagang yang dipegang searah sumbu y dan lewat titik nol. s: -1 tangan kiri, 1 tangan kanan. */
function kepal(m, s) {
  const k = KINI.kulit; m.batu(0.2, k, [0, 0, 0.02, 0, 0.3, 0, [0.92, 1.12, 0.86]], { rinci: 2, beda: 0.03 }); for (let i = 0; i < 4; i++) m.batu(0.078, (t, n) => nada(k, 1.02 + n.y * 0.05), [s * -0.13, 0.135 - i * 0.092, -0.075, 0, 0, 0, [1.35, 0.72, 1]], { rinci: 1, beda: 0.03 });
  m.ruas([s * 0.05, 0.1, -0.1], [s * -0.1, 0.2, -0.14], 0.07, 0.058, nada(k, 1.04), 7, 0.03); m.batu(0.06, nada(k, 1.04), [s * -0.1, 0.2, -0.14], { rinci: 1, beda: 0.02 });
}
/* Lengan ke arah +z. Lengan panjang sampai ke pergelangan, dan kaus kutang tidak berlengan. */
function lengan(m) {
  const { kulit: k, kain: a, tepi: b, lengan: l } = KINI; if (l === 'buntung') { m.ruas([0, 0, 0.1], [0, 0, 4.4], 0.105, 0.27, k, 8, 0.03); return; }
  if (l === 'panjang') { m.ruas([0, 0, 0.1], [0, 0, 0.5], 0.105, 0.115, k, 8, 0.03); m.ruas([0, 0, 0.36], [0, 0, 0.52], 0.158, 0.162, b, 9); m.ruas([0, 0, 0.52], [0, 0, 4.4], 0.162, 0.32, a, 9); return; }
  m.ruas([0, 0, 0.1], [0, 0, 1.5], 0.105, 0.15, k, 8, 0.03); m.ruas([0, 0, 1.36], [0, 0, 1.5], 0.198, 0.2, b, 9); m.ruas([0, 0, 1.5], [0, 0, 1.76], 0.2, 0.212, a, 9); m.ruas([0, 0, 1.76], [0, 0, 1.92], 0.212, 0.22, b, 9); m.ruas([0, 0, 1.92], [0, 0, 4.4], 0.22, 0.32, a, 9);
}
const rakit = (fn) => { const m = new Model(5); fn(m); return m.jadi(); };
/** s: -1 kiri, 1 kanan. arahkan(titik, bahu) memindahkan tangannya; bahu biasanya P.bahu(s). */
export function buatTangan(S, s) {
  const g = new THREE.Group(), genggam = rakit((m) => kepal(m, s)), l = rakit(lengan), kini = V(), mau = V(); let ada = 0, pertama = true; g.add(genggam, l); S.add(g); g.visible = false; l.castShadow = false;
  return { grup: g, genggam,
    /** tampak: 0 menyembunyikan tangannya ke bawah layar. gagang: arah gagang yang digenggam. */
    gambar(dt, tampak, titik, bahu, gagang, cepat = 26) { ada += ((tampak ? 1 : 0) - ada) * Math.min(1, dt * 11); g.visible = ada > 0.02; if (!g.visible) { pertama = true; return; } if (tampak) mau.copy(titik); if (pertama) { kini.copy(mau); pertama = false; } kini.lerp(mau, Math.min(1, dt * cepat)); g.position.copy(kini).lerp(bahu, (1 - ada) * 0.6); if (gagang) genggam.quaternion.setFromUnitVectors(V(0, 1, 0), A.copy(gagang).normalize()); l.lookAt(bahu); } };
}
