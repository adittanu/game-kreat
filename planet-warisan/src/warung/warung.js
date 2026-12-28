// Jaga warung Kakek. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up. Bedanya dengan kegiatan lain: banyaknya langkah mengikuti banyaknya pembeli, dan yang berhenti di tengah jalan tetap membawa pulang hasilnya.
import * as Aturan from './aturan.js'; import { buatLapak } from './lapak.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js';
const { min, max, random } = Math, $ = (id) => document.getElementById(id);

/* Balon ucapan pembeli dan catatan uangnya. Hanya diubah kalau isinya berganti. */
let punya = null, ingat = {}; const ubah = (nama, isi, fn) => { if (ingat[nama] !== isi) { ingat[nama] = isi; fn(isi); } }, el = (tag, isi, kelas = '') => Object.assign(document.createElement(tag), { textContent: isi, className: kelas });
function tampil(k, P, G) {
  if (punya !== k) { punya = k; ingat = {}; } const p = Aturan.pembeli(k), q = p && !k.selesai ? G.kepala(k) : null, teks = q?.sampai && !(k.langkah === 'pamit' && k.lama > 1.1) ? Kata.ucapan(k, q.salah) : '', u = $('ucap'), perintah = $('perintah'), datar = innerWidth > innerHeight;
  ubah('ucap', teks && `${p.siapa}${teks}`, () => { u.hidden = !teks; if (!teks) return; const asal = Kata.ASAL[p.siapa]; u.replaceChildren(el('b', asal ? `${Kata.NAMA[p.siapa]}, ${asal}` : Kata.NAMA[p.siapa]), teks); u.classList.remove('baru'); void u.offsetWidth; u.classList.add('baru'); });
  // Di layar miring balonnya di samping kepala, karena di atasnya tidak ada tempat.
  if (teks) { const l = u.offsetWidth, t = u.offsetHeight; u.classList.toggle('samping', datar); if (datar) { const a = P.kePiksel(q.tengah), lebar = P.kePiksel([q.tengah.x + 0.86, q.tengah.y, q.tengah.z]).x; u.style.transform = `translate(${min(innerWidth - l - 12, lebar)}px,${max(56, a.y - t * 0.5)}px)`; } else { const a = P.kePiksel(q.atas), x = max(l / 2 + 12, min(innerWidth - l / 2 - 12, a.x)); u.style.transform = `translate(${x - l / 2}px,${max(74, a.y - t - 12, perintah.classList.contains('pudar') ? 0 : perintah.offsetTop + perintah.offsetHeight + 5)}px)`; u.style.setProperty('--ekor', `${max(22, min(l - 22, a.x - x + l / 2))}px`); } }
  const bayar = k.langkah === 'bayar' && k.lama > Aturan.BAYAR.muncul && p.kembali > 0, n = $('nota'), isi = bayar ? Kata.nota(k) : null; ubah('nota', isi ? JSON.stringify(isi) : '', () => { n.hidden = !isi; if (!isi) return; n.replaceChildren(el('span', Kata.NOTA.belanja), el('i', isi.belanja), el('span', Kata.NOTA.uang), el('i', isi.uang), el('small', Kata.NOTA.kembali), el('strong', isi.kembali), el('em', isi.status || ' ', isi.status === Kata.NOTA.pas ? 'pas' : isi.status === Kata.NOTA.lebih ? 'lebih' : '')); });
  // Di layar tegak catatannya di samping muka pembeli. Di layar miring di kanan nampan, supaya tidak menutupi balon dan uangnya.
  if (isi) { const a = P.kePiksel(datar ? G.tepiNampan() : [q.tengah.x + 0.72, q.tengah.y + 0.1, q.tengah.z]); n.style.transform = `translate(${min(innerWidth - n.offsetWidth - 8, a.x + (datar ? 6 : 0))}px,${max(datar ? 60 : 150, a.y - n.offsetHeight * (datar ? 0.82 : 0.42))}px)`; }
}
export default {
  id: 'warung', judul: 'Jaga warung', aturan: Aturan, buat: buatLapak, kata: Kata, suara: Suara, kelas: 'warung', latar: '#7fd0e6', gagal: 'habis', tampil,
  rasa: { terbuka: ['sedang', { tahan: 0, guncang: 0.2 }], ambil: ['sentuh'], salahAmbil: ['kecil', { getar: [18, 40, 18] }], kelebihanBeras: ['kecil', { getar: [20, 30, 20] }], beratPas: ['kecil'], lipat: ['sentuh'], karetLepas: ['kecil', { guncang: 0.14 }], jepret: ['sedang', { tahan: 0 }], dicatat: ['kecil'], tolakBon: ['kecil'], taruh: ['sentuh'], kelebihanUang: ['kecil', { getar: [18, 40, 18] }], uangPas: ['kecil'], masukKaleng: ['kecil'], pamit: ['kecil', { getar: [18, 30, 18] }] },
  /** Di atas pembelinya harus ada tempat untuk balon ucapannya. */
  tepi: (k, datar) => (datar ? { atas: 54, bawah: 6 } : { atas: k.langkah === 'buka' ? 110 : 172, bawah: 20 }), terang: (t) => t * 3 + 0.5, titik: Aturan.titik,
  /** Dipanggil waktu pemain menutup warung di tengah jalan. */
  berhenti: (k) => (k.jadi.length ? bungkusHasil(k) : null),
  petunjuk: (n, k) => (n === 'permen' && Aturan.pembeli(k)?.permen ? Kata.PETUNJUK.permenMau : null),
  terus(k) { const b = k.bungkus, lipat = k.langkah === 'bungkus' && b.tahap === 'lipat' ? max(b.kiri % 1, b.kanan % 1) : 0, gerak = (nama, v) => { const d = Math.abs(v - (tadi[nama] ?? v)); tadi[nama] = v; return min(1, d * 22); }; return { beras: k.langkah === 'timbang' ? k.timbang.aliran : 0, kertas: gerak('lipat', lipat), kerai: k.langkah === 'buka' ? gerak('kerai', k.kerai) : 0, pensil: k.langkah === 'bon' ? gerak('coret', k.coret) : 0 }; },
  /** Butiran beras yang meretih selama dituang. */
  bunyi(k, main) { if (k.langkah === 'timbang' && random() < k.timbang.aliran * 0.3) main('butir'); },
  bunyiKejadian: (e) => ({ selesai: null, langkah: null, datang: ['sapa', e.siapa], beratPas: ['beratPas', e.tepat], taruh: ['taruh', e.permen ? 'permen' : e.n === 1000 ? 'koin' : 'uang'], pamit: ['pamit', e.bintang] })[e.jenis] ?? (e.jenis === 'selesai' || e.jenis === 'langkah' ? null : [e.jenis]),
  hasil: (k) => bungkusHasil(k),
};
const tadi = {}, bungkusHasil = (k) => { const h = Aturan.hasil(k), b = max(1, h.bintang); return { ...h, bintang: b, judul: Kata.HASIL[b], besar: `+${Kata.rupiah(h.dapat)}`, kata: `${Kata.rincian(h)} ${Kata.CATATAN[h.kata[0]]}`, catatan: h.kata, bidik: 'laris' }; };
