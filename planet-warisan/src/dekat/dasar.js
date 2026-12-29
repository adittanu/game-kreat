// Yang dipakai semua aturan kegiatan dari dekat: angka acak yang bisa diulang, kejadian, dan pindah langkah. Tanpa gambar, supaya bisa dites tanpa browser.
const { min, max, abs, sign } = Math;
export const LANGKAH = 1 / 60;
export const jepit = (x, a = 0, b = 1) => max(a, min(b, x)), rata = (a) => (a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0);
export const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, antara = (k, a, b) => a + (b - a) * acak(k);
export const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
export const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };
/** Isi keadaan yang wajib ada di semua kegiatan. */
export const dasar = (benih, langkah) => ({ benih: (benih * 7919) % 2147483646 + 1, langkah, lama: 0, beres: 0, t: 0, selesai: false, kabar: [] });
/** Menjalankan jamnya. Mengembalikan false kalau kegiatannya sudah selesai. */
export const detak = (k, dt) => { if (k.selesai) return false; k.t += dt; k.lama += dt; return true; };
/** Menunggu sebentar sesudah satu langkah beres, lalu pindah. mulai: kejadian yang dikabarkan sekali di awalnya. */
export function lanjut(k, dt, lama, langkah, mulai) { if (!k.beres && mulai) kabar(k, mulai); if ((k.beres += dt) > lama) ke(k, langkah); }

/* Bara di tungku tepi danau, dipakai semua yang dibakar. Ayunan kipas ditampung dulu, jadi di HP yang lambat pun tidak ada yang hilang. */
export const BARA = { diam: 0.2, dingin: 0.062, kipas: 0.042, cepat: 5, pas: [0.42, 0.86], sampai: 1.25 };
export const kipasBaru = () => ({ x: 0, arah: 0, ayun: 0, sisa: 0, laju: 0, pegang: false });
export function membara(k, x, dt, { dingin = BARA.dingin } = {}) {
  const K = k.kipas; let kipas = 0; if (x !== undefined) { const d = K.pegang ? x - K.x : 0; K.x = x; K.pegang = true; K.sisa = min(0.7, K.sisa + abs(d)); if (abs(d) > 0.002) { if (sign(d) !== K.arah) { if (K.ayun > 0.22) kabar(k, 'kepak', { kuat: min(1, K.ayun) }); K.arah = sign(d); K.ayun = 0; } K.ayun += abs(d); } } else { K.pegang = false; K.ayun = 0; }
  if (K.sisa > 0) { kipas = min(K.sisa, BARA.cepat * dt); K.sisa -= kipas; } K.laju += (kipas / dt - K.laju) * min(1, dt * 7); k.bara = jepit(k.bara + kipas * BARA.kipas * (k.bara > 0.8 ? 0.6 : 1) - (k.bara - BARA.diam) * dingin * dt, 0, BARA.sampai);
}
/** Bintang dari nilai 0 sampai 1. */
export const bintangnya = (nilai, [dua, tiga] = [0.6, 0.84]) => (nilai >= tiga ? 3 : nilai >= dua ? 2 : 1);
