// Kegiatan membuat kopi tubruk di dapur. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatDapur } from './dapur.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { kopiJadi } from './isi.js';
const TETES = '<path d="M13.5 2C17 9 23 14 23 21a9.5 9.5 0 0 1-19 0C4 14 10 9 13.5 2Z" fill="#8fd8f0"/><path d="M9 20a5 5 0 0 0 4 6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>';
const { min } = Math, SAMPAI = 1.42, [A, B] = Aturan.SANGRAI.pas, [G, H] = Aturan.SEDUH.garis;
export default {
  id: 'kopi', judul: 'Kopi tubruk', aturan: Aturan, buat: buatDapur, kata: Kata, suara: Suara, bentuk: kopiJadi, latar: '#7a5034', gagal: 'meong',
  rasa: { menguning: ['sentuh'], meretak: ['kecil'], harum: ['kecil', { getar: [18, 30, 18] }], masihHijau: ['kecil'], diangkat: ['sedang', { tahan: 0 }], tumbuk: ['kecil', { guncang: 0.2, tahan: 30 }], halus: ['kecil'], meluap: ['kecil', { getar: [20, 30, 20] }], terisi: ['kecil'], ciprat: ['kecil'], larut: ['kecil'], rapat: ['kecil', { guncang: 0.12 }], hangus: ['besar', { tahan: 0 }] },
  tepi: (k, datar) => (datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: k.langkah === 'sangrai' || k.langkah === 'seduh' ? 64 : 26 }),
  /** Waktu menyangrai yang diukur matangnya, dan waktu menuang yang diukur tinggi airnya. */
  pengukur(k) {
    if (k.langkah === 'sangrai') { const m = min(1.7, k.matang), g = k.gosong; return { nilai: min(1, m / SAMPAI), dari: A / SAMPAI, ke: B / SAMPAI, kata: Kata.MATANG[m < A ? 0 : m > B + 0.05 ? 2 : 1], bintang: k.siap ? (g > 0.22 || m > B + 0.12 ? 1 : g > 0.1 || m > B ? 2 : 3) : null }; }
    if (k.langkah === 'seduh') return { nilai: min(1, k.isi), dari: G, ke: H, kata: Kata.AIR[k.isi < G ? 0 : k.isi > H ? 2 : 1], bintang: null, ikon: TETES }; return null;
  },
  terus(k) { const l = k.langkah, s = l === 'sangrai'; return { api: s && !k.beres ? 0.6 : 0, sangrai: s && k.sendok.tekan ? min(1, k.sendok.laju * 0.32) : 0, alir: l === 'seduh' ? k.alir : 0, aduk: l === 'aduk' ? min(1, k.laju * 0.08) : 0 }; },
  /** Sendok yang sesekali beradu dengan gelasnya. */
  bunyi(k, main, D) { if (k.langkah === 'sangrai' && !D.nyala && k.lama > 0.35) { D.nyala = true; main('nyala'); } if (k.langkah === 'aduk' && k.laju > 3) { D.putar = (D.putar || 0) + k.laju / 60; if (D.putar > 3.1) { D.putar = 0; main('denting'); } } },
  bunyiKejadian: (e) => (e.jenis === 'selesai' || e.jenis === 'langkah' ? null : e.jenis === 'harum' ? ['siap'] : e.jenis === 'masihHijau' ? ['belumMatang'] : e.jenis === 'tumbuk' ? ['tumbuk', e.kuat === 'pas' ? e.irama : e.kuat === 'biasa' ? 0 : -1] : e.jenis === 'terisi' ? ['terisi', e.pas] : [e.jenis]),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, tambah: h.tambah, judul: h.bintang ? Kata.HASIL[h.bintang](Kata.namanya(h.tambah)) : Kata.HASIL.hangus, kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
  bolehCukup: () => false,
};
