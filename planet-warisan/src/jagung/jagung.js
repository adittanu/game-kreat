// Kegiatan membakar jagung di tepi danau. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatPanggang } from './panggang.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { jagungJadi } from './isi.js'; import { terangTepi } from '../bakar/tepi.js';
const { min, max, random } = Math, SAMPAI = 1.35;
export default {
  id: 'jagungBakar', judul: 'Jagung bakar', aturan: Aturan, buat: buatPanggang, kata: Kata, suara: Suara, bentuk: jagungJadi, latar: '#7fd0e6', gagal: 'meong', terang: terangTepi,
  rasa: { sobek: ['sentuh'], terkupas: ['kecil'], rambutLepas: ['sentuh'], mulus: ['kecil'], angin: ['kecil', { getar: [30, 40, 30] }], letus: ['kecil', { guncang: 0.12 }], siap: ['kecil', { getar: [18, 30, 18] }], belumMatang: ['kecil'], angkatJagung: ['sedang', { tahan: 0 }], pilihRasa: ['kecil'], oles: ['sentuh'], tersaji: ['kecil'], hangus: ['besar', { tahan: 0 }] },
  tepi: (k, datar) => (datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: k.langkah === 'bakar' ? 70 : 26 }),
  /** Yang diukur di sini matangnya, bukan baranya: rata-rata semua sisi. */
  pengukur(k) { if (k.langkah !== 'bakar') return null; const m = k.sisi.reduce((a, s) => a + min(1.6, s.m), 0) / k.sisi.length, a = 0.82, b = 1.12; return { nilai: min(1, m / SAMPAI), dari: a / SAMPAI, ke: b / SAMPAI, kata: Kata.MATANG[m < a ? 0 : m > b + 0.06 ? 2 : 1], bintang: k.siap ? k.bintang : null }; },
  terus(k) { const b = k.langkah === 'bakar'; return { bara: b ? 0.25 + min(0.75, k.bara * 0.7) : 0.18, panggang: b && k.lama > 0.6 ? max(0, min(1, 0.05 + k.bara * 0.55)) : 0, gosok: k.langkah === 'rambut' && k.gosok.tekan ? min(1, k.gosok.laju * 0.5) : 0 }; },
  /** Arang yang meretih sesekali. */
  bunyi(k, main) { if (k.langkah === 'bakar' && random() < (0.03 + k.bara * 0.07) * 0.6) main('retih'); },
  bunyiKejadian: (e) => (e.jenis === 'selesai' ? null : e.jenis === 'langkah' ? (e.langkah === 'bakar' ? ['turunkan'] : null) : e.jenis === 'terkupas' ? ['terkupas', e.n] : e.jenis === 'pilihRasa' ? ['pilihRasa', e.i] : [e.jenis]),
  /** Nama bumbu di bawah mangkuknya. */
  tanda: (k, G) => (k.langkah === 'pilih' && k.lama > 0.35 && !k.rasa ? Aturan.RASA.map((r, i) => [Kata.PILIHAN[r], [G.MANGKUK[i][0], 0, G.MANGKUK[i][1] + 0.46]]) : []),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, rasa: h.rasa, judul: h.bintang ? Kata.HASIL[h.bintang](Kata.NAMA[h.rasa]) : Kata.HASIL.hangus, kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
  bolehCukup: (k) => k.langkah === 'oles' && k.lama > 2.2 && !k.beres && Aturan.ukur(k).oles > 0.5,
};
