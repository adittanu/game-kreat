// Lembar peta: tempat yang sudah ketemu, isinya, dan penunjuk jalannya. Hanya membaca keadaan; tujuannya diubah lewat aturan.js.
import * as Alam from './aturan.js'; import * as Kata from './kata.js'; import * as I from './isi.js'; import * as B from '../benda.js'; import { batu } from '../alat/isi.js';
/* Tiap tempat digambar dari bentuk yang sama dengan yang ada di planet: [bentuk, tinggi tengahnya, jauh kamera, putaran, miring]. */
const semakLebat = (m) => { for (const [x, z, a] of [[-0.55, 0.1, 0], [0.55, -0.1, 1.4], [0, 0.45, 2.6]]) m.di([x, 0, z, 0, a, 0], () => I.semakTeh(m, a !== 1.4)); };
const rusa = (m) => { for (const a of [-1, 1]) for (const b of [-1, 1]) m.di([a * 0.11, 0.52, b * 0.24], () => I.RUSA.kaki(m)); I.RUSA.badan(m); m.di([0, 1.04, 0.46], () => I.RUSA.kepala(m)); };
export const GAMBAR = {
  padang: [(m) => { for (const [x, z, w, s] of [[0, 0, '#ff6f9f', 1.2], [-0.42, 0.12, '#ffc62e', 1], [0.44, 0.1, '#fff6e4', 1], [0.16, 0.42, '#b98cf0', 0.85], [-0.2, 0.46, '#ff8a5a', 0.8]]) m.di([x, 0, z, 0, 0, x * 0.3, s], () => { m.ruas([0, 0, 0], [0, 0.42, 0], 0.025, 0.02, '#4f9d44', 4); for (let i = 0; i < 6; i++) { const a = i * 1.047; m.batu(0.09, w, [Math.cos(a) * 0.12, 0.48 + Math.sin(a) * 0.12, 0.02, 0, 0, a, [1.15, 0.8, 0.45]], { rinci: 1 }); } m.batu(0.075, '#ffd23e', [0, 0.48, 0.06], { rinci: 1 }); }); }, 0.36, 2.3, 0.1, 0.15],
  teh: [semakLebat, 0.18, 3, 0.2, 0.4], telaga: [(m) => { I.ditas(m, 'teratai'); }, 0.12, 1.35, 0.3, 0.4], curug: [I.tebing, 1.5, 8.6, 0.12, 0.16], hutan: [(m) => { m.di([-0.5, 0, 0, 0, 0, 0, 0.82], () => B.mangga(m)); m.di([0.72, 0, 0.4, 0, 1, 0, 0.62], () => B.mangga(m)); }, 0.95, 5.6, 0.2],
  kopi: [(m) => I.tumbuhan(m, 'kopi'), 0.42, 2.1, 0.3], beringin: [I.beringin, 1.6, 9, 0.2, 0.14], lembah: [(m) => { for (const [x, y, z, s] of [[-0.3, 0, 0, 1], [0.34, 0, 0.1, 0.8], [0.02, 0.26, -0.05, 0.7]]) m.di([x, y, z, 0, x * 5, 0, s], () => batu(m)); }, 0.26, 2, 0.3], candi: [I.candi, 1.3, 7.8, 0.35, 0.2],
  matahari: [(m) => { for (const [x, z, h] of [[-0.34, 0, 0.8], [0.32, 0.08, 0.95], [0, 0.4, 0.6]]) m.di([x, 0, z], () => I.mataharinya(m, h)); }, 0.62, 3, 0.05, 0.1], panas: [(m) => { I.pemandian(m); m.tabung(1.3, 1.3, 0.04, 16, '#7fd6c8', [0, 0.02, 0]); }, 0.1, 5.4, 0.1, 0.62], savana: [rusa, 0.72, 3.5, 1.05, 0.12], pinus: [(m) => { m.di([-0.4, 0, 0], () => I.pinus(m)); m.di([0.55, 0, 0.35, 0, 1, 0, 0.72], () => I.pinus(m)); }, 1.05, 6, 0.2],
  bambu: [(m) => B.bambu(m), 1.25, 6.2, 0.2], kawah: [I.kawah, 0.35, 8.2, 0.1, 0.5], laguna: [I.mercusuar, 1.4, 7, 0.2, 0.12],
};
/** s(): keadaan planet. ikon(fn, bidikan) dan barang(k): alamat gambar satu bentuk, dan gambar tempat yang sudah dikenal sejak awal. mulai(): menghentikan planetnya, false kalau belum boleh. tutup(): kembali ke planet. */
export function buatLembarPeta({ s, ikon, barang, bunyi, mulai, tutup, lembar: { buat, tombol, buka } }) {
  const ingat = {}, gambar = (k) => ingat[k] ??= GAMBAR[k] ? ikon(GAMBAR[k][0], { y: GAMBAR[k][1], jauh: GAMBAR[k][2], putar: GAMBAR[k][3], miring: GAMBAR[k][4] ?? 0.24 }) : barang(k), W = Kata.PETA;
  function baris(x, k) { const tujuan = x.jelajah.tuju === k, b = buat('button', [buat('img', undefined, { alt: '', ...(ingat[k] ? { src: ingat[k] } : {}) }), buat('span', [Kata.TEMPAT[k], buat('small', Kata.isinya(k, Alam.siapDi(x, k)))]), ...(tujuan ? [buat('b', W.ke)] : [])], { className: 'benahi' }); b.dataset.id = k; b.setAttribute('aria-pressed', tujuan); b.addEventListener('click', () => { bunyi('angkat'); tutup(); Alam.tujukan(x, k); }); return b; }
  /* Gambar yang belum pernah dibuat menyusul satu per satu, supaya lembarnya langsung terbuka di HP yang lambat. */
  function susulkan(daftar) { const [b] = [...daftar.children].filter((b) => !b.firstChild.hasAttribute('src')); if (!b || !daftar.isConnected) return; b.firstChild.src = gambar(b.dataset.id); setTimeout(susulkan, 16, daftar); }
  function bukaPeta() {
    if (!mulai()) return; const x = s(), ketemu = Alam.diPeta(x), sisa = Alam.TEMPAT.length - Alam.banyakKetemu(x), daftar = buat('div', ketemu.map((k) => baris(x, k)), { className: 'daftar gulir panjang' });
    buka([buat('h2', W.judul), buat('p', W.isi), daftar, buat('p', sisa ? W.sisa(sisa) : W.lengkap, { className: 'kecil' }), ...(x.jelajah.tuju ? [tombol(W.batal, () => { tutup(); Alam.tujukan(x, ''); }, 'kedua')] : []), tombol(W.tutup, tutup, 'kedua')], tutup, 'warung ternak'); setTimeout(susulkan, 60, daftar);
  }
  return { bukaPeta, gambar };
}
