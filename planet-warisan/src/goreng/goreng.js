// Kegiatan menggoreng ayam, kambing, dan empal di dapur. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up.
import * as Aturan from './aturan.js'; import { buatKuali } from './kuali.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js'; import { gorengJadi } from './isi.js';
const { min, max, random } = Math, B = Aturan.API, jepit = (x) => max(0, min(1, x)), adaDi = (k, di) => k.potong.filter((q) => q.di === di).length;
export default {
  id: 'goreng', judul: 'Menggoreng', aturan: Aturan, buat: buatKuali, kata: Kata, suara: Suara, bentuk: gorengJadi, latar: '#7a5034', gagal: 'meong',
  rasa: { lumur: ['sentuh'], meresap: ['kecil'], blubuk: ['sentuh'], mendidih: ['kecil', { getar: [18, 30, 18] }], terbuka: ['sedang', { tahan: 0 }], belumEmpuk: ['kecil'], nyala: ['kecil', { guncang: 0.16 }], berbuih: ['kecil'], cemplung: ['kecil', { guncang: 0.1 }], angkat: ['sentuh'], belumMatang: ['kecil'], balik: ['sentuh'], mendarat: ['kecil', { guncang: 0.14 }], bergetar: ['kecil', { getar: [20, 30, 20, 30, 20] }], meletup: ['sedang', { tahan: 0 }], aman: ['kecil', { getar: 26 }], cokelat: ['kecil', { getar: [18, 30, 18] }], kocok: ['sentuh'], kesat: ['kecil'], hias: ['sentuh'], hangus: ['besar', { tahan: 0 }] },
  /** Di HP yang pendek, wajannya digeser ke atas supaya kenop dan tutupnya tidak tertutup pengukur. */
  tepi: (k, datar) => (datar ? { atas: 58, bawah: 6 } : { atas: 128, bawah: k.langkah === 'api' || k.langkah === 'goreng' ? 78 : 26 }),
  pengukur(k) { if (k.langkah !== 'api' && k.langkah !== 'goreng') return null; const [a, b] = B.pas, s = B.sampai; return { nilai: min(1, k.suhu / s), dari: a / s, ke: b / s, kata: Kata.SUHU[k.suhu < a ? 0 : k.suhu > b + 0.08 ? 2 : 1], bintang: k.siap ? k.bintang : null }; },
  terus(k) { const l = k.langkah, n = adaDi(k, 'wajan'); return { api: l === 'ungkep' ? 0.45 : k.nyala && (l === 'api' || l === 'goreng') ? 0.3 + k.kenop * 0.7 : 0, goreng: l === 'goreng' ? jepit((k.suhu - 0.2) * 1.15) * min(1, n * 0.32) * (1 - k.tutup * 0.55) : l === 'api' && k.tes > 0 && k.berbuih ? 0.4 : 0, gosok: l === 'lumuri' && k.tangan.tekan ? min(1, k.tangan.laju * 0.3) : 0, didih: l === 'ungkep' && !k.beres ? jepit(k.didih * 1.1 - 0.1) : 0 }; },
  /** Bunyi yang tidak datang dari kejadian: minyak yang meretih, tutup panci yang bergetar, dan minyak yang dituang sendiri. */
  bunyi(k, main, D) {
    const l = k.langkah; if (l === 'goreng' && random() < adaDi(k, 'wajan') * jepit(k.suhu - 0.2) * 0.022) main('letupKecil'); if (l === 'ungkep' && k.didih >= 1 && !k.beres && k.lama - (D.getar || 0) > 0.11) { D.getar = k.lama; main('getarTutup'); }
    if (l === 'ungkep' && !D.tutup && k.lama > 1.2) { D.tutup = true; main('tutupPanci'); } if (l === 'api' && !D.tuang) { D.tuang = true; main('tuangMinyak'); }
  },
  bunyiKejadian: (e) => (e.jenis === 'selesai' ? null : e.jenis === 'langkah' ? (e.langkah === 'ungkep' ? ['masukPanci'] : null) : e.jenis === 'cemplung' ? ['masuk', e.keras] : e.jenis === 'hias' ? ['hias', e.i] : [e.jenis]),
  hasil: (k) => { const h = Aturan.hasil(k); return { bintang: h.bintang, daging: h.daging, judul: h.bintang ? Kata.HASIL[h.bintang](Kata.NAMA[h.daging]) : Kata.HASIL.hangus, kata: Kata.CATATAN[h.kata[0]], bidik: h.bintang ? 'jadi' : 'hangus' }; },
  bolehCukup: (k) => k.langkah === 'hias' && k.lama > 0.8,
};
