// Menyimpan planet di browser pemain. Terpisah dari tampilan dan gudangnya bisa diganti, supaya bisa dites tanpa browser.
// Planetnya dirawat tanpa akhir, jadi berkas ini tidak pernah membuang simpanan diam-diam: yang rusak diganti cadangan tadi pagi, dan yang tidak terbaca disisihkan.
import { VERSI, lengkapi } from './aturan.js';
export const KUNCI = 'planet-warisan', CADANGAN = `${KUNCI}-cadangan`, RUSAK = `${KUNCI}-rusak`, TAB = `${KUNCI}-tab`;
const ATUR = { suara: true, guncang: true, ketuk: false };

/** Gudang di ingatan saja, untuk planet percobaan dan browser yang melarang penyimpanan. */
export function gudangSementara() { const isi = new Map(); return { getItem: (k) => (isi.has(k) ? isi.get(k) : null), setItem: (k, v) => { isi.set(k, String(v)); }, removeItem: (k) => { isi.delete(k); } }; }
/** localStorage kalau boleh dipakai. Di mode penyamaran tertentu, menyentuhnya saja sudah galat. */
export function gudangBrowser() { try { const g = window.localStorage, k = `${KUNCI}-coba`; g.setItem(k, '1'); g.removeItem(k); return g; } catch { return null; } }

/**
 * data: { suara, guncang, ketuk, tahu, s }, dengan s keadaan planetnya atau null.
 * keadaan: 'baru' belum ada simpanan, 'ada', 'cadangan' memakai planet tadi pagi karena yang terakhir rusak, 'rusak' tidak ada yang bisa dibaca, atau 'lebihBaru' disimpan oleh versi game yang lebih baru.
 */
export function buatSimpanan(gudang, tab = `${Date.now()}-${Math.random()}`) {
  const data = { ...ATUR, tahu: {}, s: null }, S = { data, keadaan: 'baru', gagal: false, direbut: false, muat, simpan, ambil, cek, cadangkan, mulaiBaru }; let milik = false;
  const baca = (kunci) => { let teks = null; try { teks = gudang.getItem(kunci); if (teks === null) return { ada: false }; const isi = JSON.parse(teks); return { ada: true, teks, isi: isi && typeof isi === 'object' ? isi : null }; } catch { return { ada: teks !== null, teks, isi: null }; } };
  const tulis = (kunci, isi) => { try { gudang.setItem(kunci, isi); S.gagal = false; return true; } catch { S.gagal = true; return false; } };

  function muat() {
    const a = baca(KUNCI), lama = a.isi || {}; for (const k in ATUR) data[k] = typeof lama[k] === 'boolean' ? lama[k] : ATUR[k];
    for (const k in data.tahu) delete data.tahu[k]; for (const [k, v] of Object.entries(lama.tahu || {})) if (Number.isFinite(v)) data.tahu[k] = v; // objeknya sama terus, karena dipegang bingkai.js
    data.s = null; if (!a.ada || (a.isi && !lama.s)) return (S.keadaan = 'baru'); if (lama.s?.versi > VERSI) return (S.keadaan = 'lebihBaru');
    if ((data.s = lengkapi(lama.s))) return (S.keadaan = 'ada'); try { gudang.setItem(RUSAK, a.teks); } catch { /* tidak apa-apa, ini hanya untuk diperiksa */ }
    return (S.keadaan = (data.s = lengkapi(baca(CADANGAN).isi?.s)) ? 'cadangan' : 'rusak');
  }
  /** Tab lain yang melanjutkan planetnya jadi pemilik, dan tab ini berhenti menulis supaya kemajuannya tidak tertimpa. */
  function cek() { if (milik) { let kini = tab; try { kini = gudang.getItem(TAB); } catch { /* dianggap masih milik sendiri */ } if (kini !== null && kini !== tab) { milik = false; S.direbut = true; } } return S.direbut; }
  function simpan(s) { if (s) data.s = JSON.parse(JSON.stringify({ ...s, kabar: [] })); return S.keadaan !== 'lebihBaru' && !cek() && tulis(KUNCI, JSON.stringify(data)); }
  /** Dipanggil waktu pemain menekan Main atau Lanjut. Mengembalikan true kalau planetnya dibaca ulang, karena mungkin ada tab lain yang memajukannya. */
  function ambil() { if (milik && !cek()) return false; milik = true; S.direbut = false; muat(); try { gudang.setItem(TAB, tab); } catch { /* sudah ketahuan waktu menyimpan */ } return true; }
  /** Sekali tiap pagi. Jaraknya sengaja jauh, supaya keadaan yang rusak tidak ikut masuk ke cadangannya. */
  function cadangkan(s) { return !cek() && tulis(CADANGAN, JSON.stringify({ s: { ...s, kabar: [] } })); }
  function mulaiBaru() { data.s = null; S.keadaan = 'baru'; try { gudang.removeItem(CADANGAN); } catch { /* tidak ada yang perlu dihapus */ } }
  muat(); return S;
}
