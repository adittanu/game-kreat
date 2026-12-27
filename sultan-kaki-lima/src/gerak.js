// Penggerak animasi. Tiap gerakan berupa janji (Promise) yang selesai saat animasinya selesai, jadi alur game bisa ditulis berurutan.
export const laju = { v: 1 };
export const halus = (k) => k * k * (3 - 2 * k), lurus = (k) => k, cepat = (k) => 1 - (1 - k) ** 3, rem = (k) => 1 - (1 - k) ** 2, mental = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2, jatuh = (k) => k * k;
const daftar = new Set(), PELAN = 0.04; let tertahan = 0;
export const gerak = (lama, f, mulus = halus) => new Promise((ok) => daftar.add({ t: 0, lama, f, mulus, ok }));
export const tunggu = (lama) => gerak(lama, null);
/** Memutar lintasan dari pegas.js. f(detik) dipanggil tiap bingkai, dan sentuh(ke) tiap kali bendanya menyentuh lantai. */
export function luncur(L, f, sentuh) { let ke = 0; return gerak(L.lama, (k) => { const t = k * L.lama; f(t); while (ke < L.sentuh.length && t >= L.sentuh[ke] - 1e-6) sentuh?.(ke++); }, lurus); }
// Menahan semuanya sekejap waktu ada pukulan. Kalau dua pukulan beruntun, yang dipakai yang selesai paling akhir, bukan jumlahnya.
export const tahan = (milidetik) => { tertahan = Math.max(tertahan, Math.min(milidetik, 150) / 1000); }, sedangTertahan = () => tertahan > 0;
/** Waktu permainan untuk satu bingkai. Animasi dan fisikanya memakai angka yang sama, jadi tidak ada yang mendahului yang lain. */
export function detik(dtAsli) { let d = Math.min(0.1, Math.max(0, dtAsli)) * laju.v; if (tertahan > 0) { const p = Math.min(tertahan, d); tertahan -= p; d += p * (PELAN - 1); } return d; }
export function majukan(d) { for (const g of [...daftar]) { if (!daftar.has(g)) continue; g.t += d; const k = Math.min(1, g.t / g.lama); g.f?.(g.mulus(k)); if (k === 1) { daftar.delete(g); g.ok(); } } return daftar.size; }
// Dipakai saat pemain keluar di tengah permainan: sisa alurnya ikut berhenti karena janjinya tidak pernah selesai.
export const hentikan = () => { daftar.clear(); tertahan = 0; };
