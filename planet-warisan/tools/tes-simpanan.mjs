// Tes menyimpan planet, tanpa browser: node planet-warisan/tools/tes-simpanan.mjs
// Contoh di tools/simpanan/ dibuat oleh game versi lama yang asli, jadi jangan disunting. Setiap VERSI naik, tambahkan satu contoh dari versi sebelumnya.
import fs from 'node:fs'; import * as A from '../src/aturan.js'; import { CADANGAN, KUNCI, RUSAK, TAB, buatSimpanan, gudangSementara } from '../src/simpanan.js'; import { pilot } from './pilot.js';
let lolos = 0; const gagal = [], cek = (nama, ya, isi = '') => { if (ya) lolos++; else gagal.push(`${nama} ${isi}`); }, salin = (x) => JSON.parse(JSON.stringify(x)), contoh = (v) => fs.readFileSync(new URL(`./simpanan/versi-${v}.json`, import.meta.url), 'utf8');
const sehat = (x, jalur = 's') => { if (typeof x === 'number') return Number.isFinite(x) ? '' : jalur; if (x === null || x === undefined) return jalur; if (typeof x === 'object') for (const k in x) { const h = sehat(x[k], `${jalur}.${k}`); if (h) return h; } return ''; };
/** Planetnya bukan hanya terbaca, tapi juga bisa dimainkan. */
const hidup = (s) => { const p = pilot(); for (let i = 0; i < 60 * 20; i++) { A.maju(s, p(s)); s.kabar = []; } return sehat(s); };
const isiGudang = (teks) => { const g = gudangSementara(); g.setItem(KUNCI, teks); return g; };

/* Versi lama */
for (let v = 2; v <= A.VERSI; v++) { const lama = JSON.parse(contoh(v)), S = buatSimpanan(isiGudang(contoh(v))), s = S.data.s; cek(`versi ${v} terbaca`, S.keadaan === 'ada' && s?.versi === A.VERSI, S.keadaan); cek(`versi ${v}: hari, tas, dan hati tetap`, s.hari === lama.s.hari && s.tas.padi === lama.s.tas.padi && String(s.suka) === String(lama.s.suka)); cek(`versi ${v}: sawahnya tetap`, s.petak.every((p, i) => p.umur === lama.s.petak[i].umur)); cek(`versi ${v}: setelan dan petunjuk tetap`, S.data.suara && S.data.tahu.petik === 3); cek(`versi ${v} bisa dilanjutkan`, hidup(s) === '', sehat(s)); }
{ const s = salin(JSON.parse(contoh(A.VERSI)).s), l = A.lengkapi(salin(s)); delete s.kabar; delete l.kabar; const sama = (a, b) => (typeof a === 'number' ? Math.abs(a - b) < 1e-9 : a && typeof a === 'object' ? Object.keys(a).every((k) => sama(a[k], b?.[k])) : a === b); cek('simpanan yang sehat tidak diubah', sama(s, l)); }

/* Yang rusak */
{ const s = A.mulai(5); s.orang.n[1] = NaN; s.awan.v = [null, 0, 0]; s.petak[3] = null; s.kolam = NaN; s.masakan = [{ resep: 'nasgor', bintang: 2 }, null, { bintang: 3 }]; s.tas = { padi: 4, garam: null, mujair: -3 }; s.ikan = { lele: null, nila: { kali: 1, cm: 20 } }; s.kam = [0, 0, 0]; const l = A.lengkapi(salin(s)); cek('angka rusak diganti nilai awal', sehat(l) === '', sehat(l)); cek('isi tas yang sehat selamat', l.tas.padi === 4 && !('garam' in l.tas) && !('mujair' in l.tas)); cek('piring rusak dibuang', l.masakan.length === 1); cek('catatan ikan yang sehat selamat', l.ikan.nila.cm === 20 && !l.ikan.lele); cek('planet yang diperbaiki bisa dilanjutkan', hidup(l) === '', sehat(l)); }
for (const [nama, x] of [['null', null], ['angka', 5], ['teks', 'a'], ['daftar', []], ['kosong', {}], ['tanpa sawah', { versi: A.VERSI, orang: {} }], ['versi 1', { ...A.mulai(3), versi: 1 }], ['versi aneh', { ...A.mulai(3), versi: 'x' }]]) { let h = 'galat'; try { h = A.lengkapi(x); } catch (e) { h = e.message; } cek(`bukan simpanan: ${nama}`, h === null, h); }
{ const s = A.mulai(5); s.hari = 4; s.t = 9e9; s.awan.isi = 99; s.petak[0].umur = 70; const l = A.lengkapi(salin(s)); cek('angka di luar batas dijepit', l.t <= 4 * 180 && l.awan.isi < 20 && l.petak[0].umur === 4, `${l.t} ${l.awan.isi}`); }

/* Cadangan tadi pagi */
{ const g = gudangSementara(), S = buatSimpanan(g, 'a'); cek('gudang kosong berarti baru', S.keadaan === 'baru' && S.data.s === null); S.ambil(); const s = A.mulai(5); s.hari = 3; s.t = 400; cek('tersimpan', S.simpan(s) && S.cadangkan(s)); s.tas.padi = 9; S.simpan(s); const utuh = g.getItem(KUNCI);
  cek('terbaca lagi', buatSimpanan(g).data.s.tas.padi === 9); g.setItem(KUNCI, utuh.slice(0, 300)); const R = buatSimpanan(g, 'b'); cek('yang terpotong diganti cadangan', R.keadaan === 'cadangan' && R.data.s.hari === 3 && R.data.s.tas.padi === 0, R.keadaan); cek('yang terpotong disisihkan', g.getItem(RUSAK) === utuh.slice(0, 300)); R.ambil(); R.simpan(R.data.s); cek('sesudahnya normal lagi', buatSimpanan(g).keadaan === 'ada');
  g.setItem(KUNCI, '{'); g.setItem(CADANGAN, '['); const D = buatSimpanan(g); cek('dua-duanya rusak', D.keadaan === 'rusak' && D.data.s === null); }
{ const g = gudangSementara(), S = buatSimpanan(g, 'a'); S.ambil(); const s = A.mulai(5); S.simpan(s); S.cadangkan(s); S.mulaiBaru(); cek('mulai dari awal menghapus cadangannya', g.getItem(CADANGAN) === null && S.data.s === null); }

/* Versi lebih baru */
{ const teks = JSON.stringify({ suara: false, tahu: {}, s: { ...A.mulai(5), versi: A.VERSI + 1 } }), g = isiGudang(teks), S = buatSimpanan(g); cek('versi lebih baru dikenali', S.keadaan === 'lebihBaru' && S.data.s === null); S.ambil(); cek('versi lebih baru tidak ditimpa', !S.simpan(A.mulai(1)) && g.getItem(KUNCI) === teks); S.mulaiBaru(); cek('boleh ditimpa kalau pemain memilih mulai baru', S.simpan(A.mulai(1)) && buatSimpanan(g).keadaan === 'ada'); }

/* Gudang yang menolak */
{ const g = { getItem: () => null, setItem: () => { throw new Error('penuh'); }, removeItem: () => {} }, S = buatSimpanan(g); S.ambil(); cek('gagal menyimpan ketahuan', S.simpan(A.mulai(1)) === false && S.gagal); g.setItem = () => {}; cek('pulih kalau sudah lega', S.simpan(A.mulai(1)) && !S.gagal); }
{ const g = { getItem: () => { throw new Error('dilarang'); }, setItem: () => { throw new Error('dilarang'); }, removeItem: () => { throw new Error('dilarang'); } }; let ok = true; try { const S = buatSimpanan(g); S.ambil(); S.simpan(A.mulai(1)); S.mulaiBaru(); } catch { ok = false; } cek('gudang yang dilarang tidak membuat galat', ok); }

/* Dua tab */
{ const g = gudangSementara(), a = buatSimpanan(g, 'a'); a.ambil(); const s = A.mulai(5); s.tas.padi = 3; a.simpan(s); const b = buatSimpanan(g, 'b'); cek('membuka tab saja belum merebut', a.simpan(s) && !a.direbut); cek('melanjutkan di tab kedua membaca simpanan', b.ambil() && b.data.s.tas.padi === 3); const t = b.data.s; t.tas.padi = 8; b.simpan(t); cek('tab lama berhenti menulis', !a.simpan(s) && a.direbut && !a.cadangkan(s) && JSON.parse(g.getItem(KUNCI)).s.tas.padi === 8); cek('tab lama yang dilanjutkan memakai yang terbaru', a.ambil() && a.data.s.tas.padi === 8 && !a.direbut); cek('giliran tab kedua yang berhenti', !b.simpan(t) && b.direbut); cek('melanjutkan di tab yang sama tidak membaca ulang', a.ambil() === false); g.removeItem(TAB); cek('penanda yang hilang tidak menghentikan', a.simpan(a.data.s)); }
{ const S = buatSimpanan(gudangSementara()), t = S.data.tahu; t.petik = 1; S.ambil(); cek('catatan petunjuk tetap objek yang sama', S.data.tahu === t); }
console.log(gagal.length ? gagal.join('\n') : `Semua ${lolos} pemeriksaan simpanan lolos.`); process.exitCode = gagal.length ? 1 : 0;
