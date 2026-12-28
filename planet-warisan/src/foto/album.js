// Album foto di browser pemain. Gambarnya terlalu besar untuk localStorage, jadi disimpan di IndexedDB. Kalau tidak boleh, penuh, atau planetnya cuma percobaan, fotonya di ingatan saja sampai halamannya ditutup.
import { FOTO } from '../angka.js';
const { max } = Math, NAMA = 'planet-warisan-album', LACI = 'foto', janji = (q) => new Promise((ok, gagal) => { q.onsuccess = () => ok(q.result); q.onerror = () => gagal(q.error); });
/** Satu isian: { id, hari, l, t, isi: ArrayBuffer gambar JPEG, kecil: data URL }. sementara: tidak pernah disimpan. diam: tidak perlu memberi tahu pemain, karena planetnya memang percobaan. jaga(): nomor foto yang tidak boleh ikut terhapus. */
export function buatAlbum({ sementara = false, diam = false, batas = FOTO.album, jaga = () => new Set() } = {}) {
  const ingatan = new Map(); let db = null, boleh = !sementara, awet = !sementara;
  async function laci(cara) { if (!boleh) return null; if (!db) try { const q = indexedDB.open(NAMA, 1); q.onupgradeneeded = () => q.result.createObjectStore(LACI, { keyPath: 'id' }); db = await janji(q); db.onversionchange = () => { db.close(); db = null; }; } catch { boleh = awet = false; return null; } return db.transaction(LACI, cara).objectStore(LACI); }
  const coba = async (cara, fn) => { try { const l = await laci(cara); return l ? await janji(fn(l)) : null; } catch { return null; } };
  const semua = async () => [...ingatan.values(), ...((await coba('readonly', (l) => l.getAll())) || [])].sort((a, b) => b.id - a.id), hapus = async (id) => { ingatan.delete(id); await coba('readwrite', (l) => l.delete(id)); };
  return { /** false kalau foto terakhir tidak bisa disimpan. */ get awet() { return awet || diam; }, semua, hapus, ambil: async (id) => ingatan.get(id) || (await coba('readonly', (l) => l.get(id))) || null,
    /** Menyimpan satu foto. Yang paling lama dihapus kalau albumnya penuh, kecuali yang sedang dipajang di rumah. Mengembalikan banyaknya yang dihapus. */
    async simpan(f) { const jadi = await coba('readwrite', (l) => l.put(f)); awet = jadi !== null; if (!awet) ingatan.set(f.id, f); const daftar = await semua(), aman = jaga(), boleh = daftar.filter((q) => !aman.has(q.id)), lebih = boleh.slice(max(1, batas - (daftar.length - boleh.length))); for (const q of lebih) await hapus(q.id); return lebih.length; } };
}
