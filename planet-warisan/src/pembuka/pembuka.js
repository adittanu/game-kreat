// Cerita pembuka. Berkas ini menyambungkan aturan, gambar, kata, dan suaranya ke bingkai close-up. Bedanya dengan kegiatan lain: berpindah tempat, punya tulisan cerita, dan tidak ada bintangnya.
import * as Aturan from './aturan.js'; import { buatPembuka } from './adegan.js'; import * as Kata from './kata.js'; import * as Suara from './suara.js';
const { min, max, floor } = Math, $ = (id) => document.getElementById(id), A = Aturan.ANGKA, TIRAI = Object.fromEntries(Aturan.PINDAH.map((n) => [n, true]));
const NAMA = ['Bu Tuti', 'Bu Nining', 'Bu Ratmi', 'Pak Ujang'];

/* Tulisan milik cerita. Hanya diubah kalau isinya berganti. */
let punya = null, ingat = {}; const ubah = (nama, isi, fn) => { if (ingat[nama] !== isi) { ingat[nama] = isi; fn(isi); } };
function tampil(k, P, G) {
  if (punya !== k) { punya = k; ingat = {}; } const w = $('dekat'); ubah('langkah', k.langkah, (v) => { w.dataset.langkah = v; });
  ubah('kisah', Kata.KISAH[k.langkah], (v) => { const p = $('kisah'); p.textContent = v; p.classList.toggle('pudar', !v); }); ubah('surat', k.langkah === 'surat', (v) => { $('bacaan').textContent = v ? Kata.SURAT.map(([b]) => b).join(' ') : ''; });
  // Balon kata tetangga, di atas kepala yang bicara.
  const u = G.ucapan(k), el = $('ucap'); ubah('ucap', u ? k.baris : -1, () => { el.hidden = !u; if (!u) return; el.replaceChildren(Object.assign(document.createElement('b'), { textContent: NAMA[u.siapa] }), u.kata); el.classList.remove('baru'); void el.offsetWidth; el.classList.add('baru'); });
  if (u) { const p = P.kePiksel(u.di), l = el.offsetWidth, t = el.offsetHeight, x = max(l / 2 + 12, min(innerWidth - l / 2 - 12, p.x)), atas = innerWidth > innerHeight ? 10 : 74; el.style.transform = `translate(${x - l / 2}px,${max(atas, p.y - t - 14)}px)`; el.style.setProperty('--ekor', `${max(22, min(l - 22, p.x - x + l / 2))}px`); }
  ubah('kilat', k.jepret, (v) => { const f = $('kilat'); f.classList.remove('jepret'); if (v) { void f.offsetWidth; f.classList.add('jepret'); } });
  ubah('mulai', k.langkah === 'buku' && k.t > A.siap && !k.selesai, (v) => { const b = $('hariSatu'); b.textContent = Kata.TOMBOL[k.ulang ? 'kembali' : 'mulai']; b.hidden = !v; if (v) b.focus({ preventScroll: true }); }); ubah('lewati', k.langkah !== 'buku', (v) => { $('lewati').hidden = !v; });
}
export default {
  id: 'pembuka', aturan: Aturan, buat: buatPembuka, kata: Kata, suara: Suara, kelas: 'kisah', langsung: true, tirai: TIRAI, bantu: Aturan.bantu, tampil,
  rasa: { terbuka: ['kecil', { getar: [18, 40, 18] }], ambil: ['kecil'], sobek: ['kecil'], batuk: ['kecil', { guncang: 0.26, getar: [22, 30, 22] }], nyala: ['sedang', { tahan: 0, getar: [40, 30, 60] }], lepasLandas: ['sedang', { tahan: 0, guncang: 0.45, getar: 60 }], bintang: ['sentuh'], tumpah: ['kecil', { guncang: 0.2 }], jatuh: ['besar'], plak: ['kecil'], jepret: ['kecil'], tempel: ['sentuh'], selesai: ['kecil'] },
  /** Ruang untuk tulisan: cerita di atas, perintah di bawah. Di bajaj dan buku catatan yang miring, ceritanya di kiri dan perintahnya di kanan. */
  tepi(k, datar) { const cerita = !!Kata.KISAH[k.langkah]; if (datar) return k.langkah === 'kunci' || k.langkah === 'tuas' ? { atas: 4, bawah: 4 } : k.langkah === 'buku' ? { atas: 8, bawah: 8, kiri: 0.26 * innerWidth, kanan: 0.26 * innerWidth } : { atas: cerita ? 62 : 30, bawah: k.langkah === 'surat' ? 44 : 50 }; return { atas: cerita ? 138 : 66, bawah: k.langkah === 'buku' ? 112 : 84 }; },
  /** Musiknya pelan sampai bajajnya terbang. */
  redup: (k) => k.langkah === 'paket' || k.langkah === 'surat' || k.langkah === 'kunci' || k.langkah === 'tuas',
  terus(k) { const l = k.langkah, dalam = l === 'paket' || l === 'surat', bajaj = l === 'kunci' || l === 'tuas'; return { hujan: dalam ? 0.5 : bajaj && !k.lepas ? 0.85 : 0, lakban: l === 'paket' ? min(1, k.tarikan * 1.2) : 0, angin: k.lepas && l === 'tuas' ? 0.9 : l === 'terbang' ? 0.5 : l === 'mendarat' && !k.jatuh ? 1 : 0 }; },
  /** Mesin bajajnya terus meletup selama menyala, dan kuncinya berbunyi waktu mulai diputar. */
  bunyi(k, main, D) {
    if (k.langkah === 'kunci' && !k.mesin && k.tunggu <= 0) { const n = floor(k.kunci / 0.38); if (n > (D.klik || 0)) main('klik'); D.klik = n; }
    const nyala = (k.mesin && k.langkah !== 'mendarat' && k.langkah !== 'buku') || (k.langkah === 'mendarat' && !k.jatuh); if (!nyala) return; D.putt = (D.putt || 0) - Aturan.LANGKAH; if (D.putt > 0) return; D.putt = k.langkah === 'terbang' ? 0.1 : k.lepas ? 0.062 : 0.088; main('putt', k.langkah === 'terbang' ? 0.5 : 1);
  },
  bunyiKejadian: (e) => ({ langkah: null, terbuka: ['terbuka'], suratNaik: ['suratNaik'], ambil: ['ambil'], sobek: ['sobek'], batuk: ['batuk', e.ke], nyala: ['nyala'], lepasLandas: ['lepasLandas'], bintang: ['bintang', e.ke], tumpah: ['tumpah'], lambai: ['lambai'], jatuh: ['jatuh'], lempar: ['lempar'], plak: ['kena'], bicara: ['gumam', Kata.SAMBUTAN[e.baris]?.siapa], jepret: ['jepret'], tempel: ['tempel'], selesai: ['bukaHari'] })[e.jenis],
  hasil: Aturan.hasil,
};
