// Penggerak animasi. Tiap gerakan berupa janji (Promise) yang selesai saat animasinya selesai, jadi alur game bisa ditulis berurutan.
export const laju = { v: 1 };
export const halus = (k) => k * k * (3 - 2 * k), lurus = (k) => k, mental = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, jatuh = (k) => k * k;
const daftar = new Set();
export const gerak = (lama, f, mulus = halus) => new Promise((ok) => daftar.add({ t: 0, lama, f, mulus, ok }));
export const tunggu = (lama) => gerak(lama, null);
export function majukan(dt) { for (const g of [...daftar]) { if (!daftar.has(g)) continue; g.t += dt * laju.v; const k = Math.min(1, g.t / g.lama); g.f?.(g.mulus(k)); if (k === 1) { daftar.delete(g); g.ok(); } } return daftar.size; }
// Dipakai saat pemain keluar di tengah permainan: sisa alurnya ikut berhenti karena janjinya tidak pernah selesai.
export const hentikan = () => daftar.clear();
