// Jari di atas layar, dipakai kegiatan dari dekat. pilih(j, k) dipanggil waktu jari menyentuh dan mengembalikan nama yang dipegang, atau null. lepas(j, k) dipanggil waktu jarinya diangkat.
import { lajuJari } from './jari.js'; import { V } from '../bentuk.js'; const { hypot, max } = Math;
export function buatJari(pilih, lepas) {
  const jari = new Map(); let t = 0; const J = {
    turun(id, x, y, sentuh, k) { const j = { id, x, y, x0: x, y0: y, xl: x, yl: y, t0: t, sentuh, naik: 0, pindah: 0, laju: lajuJari(), apa: null }; j.laju.tambah(t, x, y); j.apa = pilih(j, k) || null; if (!j.apa) return null; jari.set(id, j); return j.apa; },
    geser(id, x, y) { const j = jari.get(id); if (!j) return; j.pindah += hypot(x - j.x, y - j.y); j.x = x; j.y = y; j.laju.tambah(t, x, y); j.geser?.(j); },
    naik(id, k, batal) { const j = jari.get(id); jari.delete(id); if (j && !batal) lepas?.(j, k); }, lepas() { jari.clear(); }, get ada() { return jari.size > 0; },
    ambil: (nama) => [...jari.values()].find((j) => j.apa === nama), pegang: (nama) => [...jari.values()].some((j) => j.apa === nama), semua: () => [...jari.values()], cepat: (j) => t - j.t0 < 0.35 && j.pindah < 14, detak(dt) { t += dt; }, get t() { return t; },
  }; return J;
}
/** Jari-jari r di titik p, dalam piksel. Tidak pernah lebih kecil dari ujung jari. */
export const luas = (P, p, r) => { const a = P.kePiksel(p), b = P.kePiksel(V(p.x + r, p.y, p.z)); return max(34, hypot(b.x - a.x, b.y - a.y)); };
