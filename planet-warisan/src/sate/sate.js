// Kegiatan membakar sate di tepi danau. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatPanggang } from './panggang.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { sateJadi } from './isi.js'; import { terangTepi } from '../bakar/tepi.js';
const { min, max, random } = Math, B = Aturan.BARA;
export default {
  id: 'sate', judul: 'Sate', aturan: Aturan, buat: buatPanggang, kata: Kata, suara: Suara, bentuk: sateJadi, latar: '#7fd0e6', gagal: 'meong', terang: terangTepi,
  rasa: { jleb: ['sentuh'], meleset: ['sentuh'], setusuk: ['kecil'], semuaTusuk: ['kecil'], kepak: ['sentuh'], gulir: ['sentuh'], dicelup: ['kecil'], mendarat: ['kecil', { guncang: 0.18 }], siap: ['kecil', { getar: [18, 30, 18] }], belumMatang: ['kecil'], angkatSate: ['sedang', { tahan: 0 }], tersiram: ['kecil'], hangus: ['besar', { tahan: 0 }] },
  tepi: (k, datar) => (datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: k.langkah === 'bakar' ? 70 : 26 }),
  pengukur(k) { if (k.langkah !== 'bakar') return null; const [a, b] = B.pas, s = B.sampai; return { nilai: min(1, k.bara / s), dari: a / s, ke: b / s, kata: Kata.BARA[k.bara < a ? 0 : k.bara > b + 0.06 ? 2 : 1], bintang: k.siap ? k.bintang : null }; },
  terus(k) { const b = k.langkah === 'bakar'; return { bara: b ? 0.25 + min(0.75, k.bara * 0.7) : 0.18, panggang: b && !k.celup && k.lama > 0.6 ? max(0, min(1, 0.12 + k.bara * 0.7 + (k.sudahCelup ? 0.15 : 0))) : 0, tuang: k.tuang ? 1 : 0 }; },
  /** Arang yang meretih sesekali. */
  bunyi(k, main) { if (k.langkah === 'bakar' && random() < (0.03 + k.bara * 0.07 + k.kipas.laju * 0.012) * 0.6) main('retih'); },
  bunyiKejadian: (e) => (['selesai', 'langkah', 'semuaTusuk'].includes(e.jenis) ? null : e.jenis === 'jleb' ? ['jleb', e.j] : e.jenis === 'setusuk' ? ['setusuk', e.n] : e.jenis === 'kepak' ? ['kepak', e.kuat] : [e.jenis]),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, daging: h.daging, kacang: h.kacang, judul: h.bintang ? Kata.HASIL[h.bintang](Kata.NAMA[h.daging]) : Kata.HASIL.hangus, kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
  bolehCukup: (k) => k.langkah === 'siram' && k.lama > 2.2 && !k.beres && Aturan.ukur(k).saus > 0.45,
};
