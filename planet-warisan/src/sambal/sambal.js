// Kegiatan membuat sambal ulek di dapur. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatMeja } from './meja.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { sambalJadi } from './isi.js';
const { min } = Math, { RASA } = Aturan;
export default {
  id: 'sambal', judul: 'Sambal', aturan: Aturan, buat: buatMeja, kata: Kata, suara: Suara, bentuk: sambalJadi, latar: '#7a5034', gagal: 'meong',
  rasa: { copot: ['kecil', { guncang: 0.06 }], pecah: ['sentuh'], lumat: ['sentuh'], muncrat: ['sedang', { tahan: 0 }], lembut: ['kecil'], menabur: ['sentuh'], cicip: ['kecil'], mantap: ['sedang', { tahan: 0 }] },
  tepi: (k, datar) => (datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: 26 }),
  terus(k) { const j = k.langkah === 'bumbui' ? k.tabur : ''; return { gerus: k.langkah === 'ulek' && k.ulekan.tekan ? min(1, k.ulekan.laju * 0.24) : 0, tabur: j === 'asin' || j === 'manis' ? 1 : 0, peras: j === 'asam' ? 1 : 0 }; },
  bunyi(k, main, D) { if (!D.lompat && k.isi.length) { D.lompat = true; main('melompat'); } },
  bunyiKejadian: (e) => (e.jenis === 'selesai' || e.jenis === 'langkah' ? null : e.jenis === 'copot' ? ['copot', e.n] : e.jenis === 'pecah' ? ['remuk'] : e.jenis === 'menabur' ? ['menabur', RASA.indexOf(e.apa)] : e.jenis === 'cicip' ? (e.apa === 'pas' ? ['pas'] : ['cicip', !e.kurang]) : [e.jenis]),
  /** Nama bumbu di bawah mangkuknya. Yang sedang ditabur menyala. */
  tanda: (k, G) => (k.langkah === 'bumbui' && k.lama > 0.5 && !k.beres ? RASA.map((r, i) => [Kata.RASA[r], [G.MANGKUK[i].x, 0, G.MANGKUK[i].z + 0.5], k.tabur === r]) : []),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, tambah: h.tambah, judul: Kata.HASIL[h.bintang], kata: Kata.CATATAN[h.kata[0]], bidik: 'jadi' }; },
  /** Kalau sudah lama mencari rasa yang pas, sambalnya boleh diambil seadanya. */
  bolehCukup: (k) => k.langkah === 'bumbui' && k.catatan.cicip > 3 && !k.beres && !k.tabur && !k.cicip.t,
};
