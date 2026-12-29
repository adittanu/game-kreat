// Kegiatan memasak nasi goreng. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up. Kegiatan lain mengikuti susunan yang sama.
import * as Aturan from './aturan.js'; import { buatDapur } from './dapur.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { piringJadi } from './isi.js';
const { min, max, hypot } = Math;
export default {
  id: 'nasgor', judul: 'Nasi goreng', aturan: Aturan, buat: buatDapur, kata: Kata, suara: Suara, bentuk: piringJadi, latar: '#7a5034',
  /** Getar dan guncangan tiap kejadian: [tingkat, perubahan]. Tingkatnya ada di rasa.js. */
  rasa: { cemplung: ['sentuh'], remuk: ['sentuh'], lembut: ['kecil'], cetek: ['sentuh'], nyala: ['kecil', { guncang: 0.16 }], retak: ['kecil'], telurMasuk: ['kecil', { getar: 24 }], sayurMasuk: ['kecil'], nasiMasuk: ['kecil', { guncang: 0.2 }], goyang: ['sentuh'], mendarat: ['kecil', { guncang: 0.24 }], embus: ['kecil'], siap: ['kecil', { getar: [18, 30, 18] }], tok: ['sentuh'], tercetak: ['sedang'], hias: ['sentuh'], hangus: ['besar', { tahan: 0 }] },
  /** Isi pengukur di atas layar, atau null kalau langkah ini tidak memakainya. */
  pengukur(k) { if (!['tumis', 'isi', 'kecap', 'aduk'].includes(k.langkah)) return null; const [a, b] = Aturan.API.pas, s = Aturan.API.sampai; return { nilai: min(1, k.suhu / s), dari: a / s, ke: b / s, kata: Kata.SUHU[k.suhu < a ? 0 : k.suhu > b + 0.08 ? 2 : 1], bintang: k.langkah === 'aduk' ? k.bintang : null }; },
  /** Suara yang terus berbunyi, 0 sampai 1. */
  terus(k) { const panas = k.nyala || k.suhu > 0.3, isi = k.butir.length ? 1 : k.minyak > 0.1 ? 0.35 : 0, gerak = hypot(k.sutil.vx, k.sutil.vz); return { api: k.nyala ? 0.3 + k.kenop * 0.7 : 0, tumis: panas ? max(0, min(1, (k.suhu - 0.2) * 1.1)) * isi * (0.65 + min(0.35, gerak * 0.12)) * (k.langkah === 'cetak' || k.langkah === 'hias' ? 0 : 1) : 0, gerus: k.langkah === 'ulek' && k.ulekan.tekan ? min(1, k.ulekan.laju * 0.3) : 0, alir: (k.menuang && k.langkah === 'minyak') || k.kecapDi ? 1 : 0 }; },
  /** Bunyi yang tidak datang dari kejadian: sutil yang beradu dengan wajan tiap berganti arah. */
  bunyi(k, main, D) { const s = k.sutil, v = hypot(s.vx, s.vz); D.jauh = (D.jauh || 0) + v / 60; if (s.tekan && k.butir.length && D.jauh > 0.75 && v > 1) { D.jauh = 0; main('tek'); } },
  bunyiKejadian: (e) => (e.jenis === 'selesai' ? null : e.jenis === 'hias' || e.jenis === 'cemplung' ? [e.jenis, e.i] : e.jenis === 'bintangNaik' ? [e.jenis, e.bintang] : [e.jenis]),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, judul: Kata.HASIL[h.bintang], kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
  /** Tombol selesai di langkah yang boleh diakhiri kapan saja. */
  bolehCukup: (k) => k.langkah === 'hias' && k.lama > 0.8,
};
