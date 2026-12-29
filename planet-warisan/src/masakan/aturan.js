// Semua masakan: bahannya, harganya, namanya di rak warung, dan yang bisa dibuat dari isi tas. Dapur, panggangan, warung, tas, foto, dan simpanan membacanya dari sini, jadi menambah masakan cukup satu isian di MASAKAN. Tidak mengubah keadaan planet.
// Satu piring = { resep, bintang, ikan atau daging: bahan utamanya, isi: sayur atau tambahannya, kacang: satenya berbumbu kacang, rasa: bumbu jagungnya, sambal: ditemani sambal }.
import { BAHAN, CAMPUR, DAGING, HARGA, MASAK, SAJIAN } from '../angka.js';
const { max, min } = Math, satuan = (L = []) => Object.fromEntries(L.map((j) => [j, 1])), nilaiIsi = (p, H) => (p.isi || []).reduce((n, j) => n + (H[j] || 0), 0), daging = (p) => (BAHAN[p.daging] || BAHAN.dagingAyam).jual, huruf = (p) => (p.daging || 'dagingAyam').replace('daging', '');
/** di: tempat memasaknya. bahan(p): yang diambil dari tas. harga(p): di warung, belum termasuk sambal. isi: tambahan yang boleh beserta harganya, dan paling: sebanyak apa. pedas: bisa ditemani sambal. barang(p): namanya di rak, kalau berbeda menurut dagingnya. */
export const MASAKAN = {
  nasgor: { di: 'dapur', bahan: (p) => ({ padi: MASAK.padi, ...satuan(p.isi) }), harga: (p) => HARGA.nasgor[p.bintang] + nilaiIsi(p, CAMPUR), isi: CAMPUR, paling: MASAK.tambah },
  ikanBakar: { di: 'tungku', bahan: (p) => ({ [p.ikan]: 1 }), harga: (p) => (HARGA[p.ikan] || HARGA.nila) + HARGA.bakar[p.bintang], pedas: true },
  goreng: { di: 'dapur', bahan: (p) => ({ [p.daging]: 1 }), harga: (p) => daging(p) + HARGA.goreng[p.bintang], pedas: true, barang: (p) => `goreng${huruf(p)}` },
  sate: { di: 'tungku', bahan: (p) => ({ [p.daging]: 1, ...(p.kacang ? { kacang: 1 } : {}) }), harga: (p) => daging(p) + HARGA.sate[p.bintang] + (p.kacang ? SAJIAN.kacang : 0), pedas: true, barang: (p) => `sate${huruf(p)}` },
  jagungBakar: { di: 'tungku', bahan: () => ({ jagung: 1 }), harga: (p) => HARGA.jagungBakar[p.bintang] },
  kopi: { di: 'dapur', bahan: (p) => ({ kopi: 1, ...satuan(p.isi) }), harga: (p) => HARGA.kopi[p.bintang] + nilaiIsi(p, SAJIAN.kopi), isi: SAJIAN.kopi, paling: 1 },
};
/** Nama masakan di rak warung, urut seperti di raknya. contoh(barang): satu piring dengan nama itu, untuk digambar. */
export const RAK = ['nasgor', 'ikanBakar', ...DAGING.map((d) => d.replace('daging', 'goreng')), ...DAGING.map((d) => d.replace('daging', 'sate')), 'jagungBakar', 'kopi'];
export const barangnya = (p) => MASAKAN[p.resep].barang?.(p) || p.resep, contoh = (b) => { const [, resep, jenis] = /^(goreng|sate)(Ayam|Kambing|Sapi)$/.exec(b) || []; return resep ? { resep, bintang: 3, daging: `daging${jenis}` } : { resep: b, bintang: 3 }; };
export const hargaPiring = (p) => MASAKAN[p.resep].harga(p) + (p.sambal ? SAJIAN.pedas : 0), bahannya = (p) => MASAKAN[p.resep].bahan(p);
/** Hati tetangga dari satu piring. i: tetangga ke berapa. Nasi goreng yang isinya ramai, yang ditemani sambal, dan kopi untuk Pak Ujang masing-masing menambah satu. */
export const hatinya = (p, i) => p.bintang + ((p.isi || []).length >= 2 ? 1 : 0) + (p.sambal ? 1 : 0) + (p.resep === 'kopi' && i === SAJIAN.ngopi ? 1 : 0);
/** Piring dari simpanan, atau null kalau tidak dikenal. */
export function rapikan(p) {
  const M = p && Object.hasOwn(MASAKAN, p.resep) && Number.isFinite(p.bintang) ? MASAKAN[p.resep] : null; if (!M) return null; const h = { ...p, bintang: max(1, min(3, Math.round(p.bintang))) };
  if ('isi' in h) { if (Array.isArray(h.isi) && M.isi) h.isi = h.isi.filter((j) => M.isi[j]).slice(0, M.paling); else delete h.isi; } return h;
}

const punya = (s, j) => Math.floor(s.tas[j] || 0), dagingnya = (s, resep) => DAGING.filter((j) => punya(s, j)).map((j) => ({ resep, daging: j, kurang: 0 }));
export const penuh = (s) => s.masakan.length >= MASAK.bawa;
/** Yang bisa dibuat di dapur dan di panggangan. kurang: bahan utama yang masih kurang. Sambal dan kopi baru muncul kalau cabai atau kopinya ada. */
export const diDapur = (s) => [{ resep: 'nasgor', kurang: max(0, MASAK.padi - punya(s, 'padi')) }, ...dagingnya(s, 'goreng'), ...(punya(s, 'cabai') ? [{ resep: 'sambal', kurang: max(0, SAJIAN.cabai - punya(s, 'cabai')) }] : []), ...(punya(s, 'kopi') ? [{ resep: 'kopi', kurang: 0 }] : [])];
export const diTungku = (s) => [...(Object.keys(s.ikan).some((j) => j !== 'sandal' && punya(s, j)) ? [{ resep: 'ikanBakar', kurang: 0 }] : []), ...(punya(s, 'jagung') ? [{ resep: 'jagungBakar', kurang: 0 }] : []), ...dagingnya(s, 'sate')];
/** Bahannya cukup dan hasilnya terbawa. Sambal masuk tas, jadi tetap bisa dibuat waktu tangannya penuh. */
export const bisa = (s, x) => !x.kurang && (x.resep === 'sambal' || !penuh(s));
/** Tambahan yang ada di tas untuk satu resep, dari yang paling menambah harga. */
export const tambahannya = (s, resep) => { const H = resep === 'sambal' ? SAJIAN.sambal : resep === 'sate' ? { kacang: SAJIAN.kacang } : MASAKAN[resep].isi || {}; return Object.keys(H).filter((j) => punya(s, j)).sort((a, b) => H[b] - H[a]); };

/** Resep baru dicontohkan sekali kalau bahannya sudah ada, paling banyak satu sehari: 'sambal', 'kopi', 'jagungBakar', 'sate', atau null. */
const BARU = ['kopi', 'sambal', 'jagungBakar', 'sate'];
export function ajakan(s) { if (s.hari < SAJIAN.mulai || BARU.some((r) => s.resep[r]?.kali === 1 && s.resep[r].hari === s.hari)) return null; const ada = [...diDapur(s), ...diTungku(s)]; return BARU.find((r) => !s.resep[r] && ada.some((x) => x.resep === r && bisa(s, x))) || null; }
/** Kopi yang diminum pemain membuat pekerjaannya lebih cepat sampai harinya berganti. */
export const semangat = (s) => (s.minum.hari === s.hari ? SAJIAN.semangat[s.minum.bintang] || 1 : 1);
/** Masakan yang terakhir dibuat, untuk dipamerkan di foto. Sambal tidak dihitung, karena bukan sepiring masakan. */
export const terakhir = (s) => Object.keys(s.resep).filter((r) => MASAKAN[r]).sort((a, b) => s.resep[b].hari - s.resep[a].hari)[0] || null;
