// Kegiatan mancing di danau. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatDanau } from './danau.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { ikanUtuh } from './isi.js';
const { min, max, floor } = Math, T = Aturan.TARIK;
export default {
  id: 'mancing', judul: 'Mancing', aturan: Aturan, buat: buatDanau, kata: Kata, suara: Suara, bentuk: ikanUtuh, latar: '#a9e0f3', gagal: 'kecewa',
  rasa: { pasangUmpan: ['kecil'], tarikJoran: ['sentuh'], lemparKail: ['kecil'], plung: ['sentuh'], nyangkut: ['kecil'], cium: ['sentuh'], sambar: ['kecil', { getar: [30, 30, 30] }], kena: ['sedang'], kecepatan: ['kecil'], umpanHabis: ['kecil'], ancang: ['sentuh'], lari: ['kecil', { guncang: 0.18, getar: [20, 25, 20, 25, 20] }], hampirPutus: ['kecil', { getar: [12, 20, 12, 20, 12] }], celup: ['sentuh'], luput: ['kecil'], kabur: ['kecil', { guncang: 0.2 }], terserok: ['sedang', { getar: [26, 40, 26] }], senarPutus: ['besar', { tahan: 60 }], ikanLepas: ['sedang', { tahan: 0 }] },
  /** Matahari selalu rendah di danau, jadi beda siang dan malamnya dibuat lebih jelas daripada di dapur. */
  terang: (t) => t * 5.5 + 0.62,
  /** Gambar kecil di samping pengukur: kail. */
  ikonUkur: '<path d="M14 2.500V18a6.200 6.200 0 1 1-12.300 0" transform="translate(4 0)" fill="none" stroke="#fff6dc" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/><circle cx="18" cy="4" r="3.200" fill="#ff6a4a"/>',
  pengukur(k) { if (k.langkah !== 'tarik') return null; const [a, b] = T.pas, s = T.puncak; return { nilai: max(0, min(1, k.tegang / s)), dari: a / s, ke: b / s, kata: Kata.TEGANG[k.tegang < a ? 0 : k.tegang > b ? 2 : 1], bintang: null }; },
  terus: (k) => ({ air: 1, tegang: k.langkah === 'tarik' ? max(0, min(1, (k.tegang - 0.55) * 1.7)) : 0 }),
  /** Gulungannya berbunyi tiap giginya lewat. */
  bunyi(k, main, D) { const g = floor(k.gulungan / 0.8); if (g !== D.gigi) { if (D.gigi !== undefined) main('gerigi'); D.gigi = g; } },
  bunyiKejadian: (e) => (e.jenis === 'selesai' ? null : e.jenis === 'pasangUmpan' ? [e.jenis, e.i] : e.jenis === 'lemparKail' ? [e.jenis, e.kuat] : [e.jenis]),
  hasil(k) {
    const h = Aturan.hasil(k), J = Aturan.JENIS[h.jenis], lama = k.rekor[h.jenis] || 0; if (!h.bintang) return { ...h, judul: Kata.HASIL[k.gagal], kata: Kata.CATATAN[k.gagal], bidik: 'lepas' };
    const kata = h.jenis === 'sandal' ? Kata.CATATAN.sandal : !lama ? Kata.jenisBaru(Kata.UMPAN[J.suka.indexOf(max(...J.suka))]) : h.cm > lama ? Kata.rekor(lama) : Kata.CATATAN[h.kata[0]]; return { ...h, judul: h.jenis === 'sandal' ? `${Kata.NAMA.sandal}!` : `${Kata.NAMA[h.jenis]} ${h.cm} cm`, kata, bidik: 'dapat' };
  },
};
