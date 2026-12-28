// Kegiatan bakar ikan di tepi danau. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatTungku } from './tungku.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { ikanBakarJadi } from './isi.js';
const { min, max, random } = Math, B = Aturan.BARA;
export default {
  id: 'ikanBakar', judul: 'Ikan bakar', aturan: Aturan, buat: buatTungku, kata: Kata, suara: Suara, bentuk: ikanBakarJadi, latar: '#7fd0e6', gagal: 'meong',
  rasa: { pilihIkan: ['kecil'], bersih: ['kecil'], sayat: ['sentuh'], kepak: ['sentuh'], membara: ['sedang', { tahan: 0 }], balik: ['sentuh'], mendarat: ['kecil', { guncang: 0.2 }], apiBesar: ['kecil', { guncang: 0.24, getar: [30, 30, 30] }], apiPadam: ['sentuh'], oles: ['sentuh'], merata: ['kecil'], siap: ['kecil', { getar: [18, 30, 18] }], belumMatang: ['kecil'], angkatIkan: ['sedang', { tahan: 0 }], segar: ['kecil'], hangus: ['besar', { tahan: 0 }] },
  /** Sama seperti danau: beda siang dan malamnya dibuat jelas. */
  terang: (t) => t * 5.5 + 0.62,
  pengukur(k) { if (k.langkah !== 'kipas' && k.langkah !== 'panggang') return null; const [a, b] = B.pas, s = B.sampai; return { nilai: min(1, k.bara / s), dari: a / s, ke: b / s, kata: Kata.BARA[k.bara < a ? 0 : k.bara > b + 0.06 ? 2 : 1], bintang: k.siap ? k.bintang : null }; },
  terus(k) { const nyala = k.langkah === 'kipas' || k.langkah === 'panggang', kena = k.langkah === 'panggang' && k.balik < 0 && k.angkat < 0.3 && k.lama > 0.5; return { bara: nyala ? 0.25 + min(0.75, k.bara * 0.7) : 0, panggang: kena ? max(0, min(1, 0.15 + k.bara * 0.8)) : 0, gerus: k.langkah === 'sisik' && k.pisau.tekan ? min(1, k.pisau.laju * 0.22) : 0, api: k.langkah === 'panggang' ? min(1, k.api.t * 1.3) : 0 }; },
  /** Arang yang meretih sesekali. */
  bunyi(k, main) { if ((k.langkah === 'kipas' || k.langkah === 'panggang') && random() < (0.03 + k.bara * 0.07 + k.kipas.laju * 0.012) * 0.6) main('retih'); },
  bunyiKejadian: (e) => (e.jenis === 'selesai' ? null : e.jenis === 'langkah' ? (e.langkah === 'panggang' ? ['turun'] : null) : e.jenis === 'sayat' ? [e.jenis, e.rapi] : e.jenis === 'kepak' ? [e.jenis, e.kuat] : e.jenis === 'bintangNaik' ? [e.jenis, e.bintang] : [e.jenis]),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, ikan: h.jenis, judul: h.bintang ? Kata.HASIL[h.bintang](Kata.NAMA[h.jenis]) : Kata.HASIL.hangus, kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
};
