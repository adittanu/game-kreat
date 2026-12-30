// Deretan alat di sebelah tombol Alat, dan lembar Tas. Isinya hanya membaca keadaan planet; yang mengubahnya aturan.js.
import * as Kata from './kata.js'; import * as KataHias from '../hias/kata.js'; import { NAMA as NAMA_KEBUN } from '../kebun/kata.js'; import { NAMA as NAMA_IKAN } from '../mancing/kata.js'; import * as KataMasakan from '../masakan/kata.js'; import { RAK, barangnya } from '../masakan/aturan.js'; import { DAGING, TANAMAN } from '../angka.js'; import * as Alam from '../jelajah/kata.js'; const { PETA } = Alam; import { LEMBAR as WARGA } from '../tetangga/kata.js'; import { GUNA as GUNA_TERNAK } from '../ternak/kata.js'; import * as Kebun from '../kebun/aturan.js'; import { JENIS } from './aturan.js'; import { sudutKipas, tunjukKipas } from '../jempol.js';
const $ = (id) => document.getElementById(id);
/** Isi tas untuk ditampilkan: [{ k: kuncinya, j, nama, n, ket, gambar: dari mana ikonnya, kerja: 'pasang' untuk hiasan, 'minum' untuk kopi }]. */
export function isiTas(s) {
  const h = [], T = Kata.TAS, ada = (j) => s.tas[j] > 0, masuk = (j, nama, n, ket, gambar, lebih) => h.push({ k: `${gambar}-${j}`, j, nama, n, ket, gambar, ...lebih });
  for (const j of ['kayu', 'batu', 'akik']) if (ada(j)) masuk(j, Kata.BAHAN[j], s.tas[j], j === 'akik' ? T.akik(Kebun.harga(j, s.hari)) : T[j], 'bahan');
  for (const j of Object.keys(TANAMAN)) if (ada(j)) masuk(j, NAMA_KEBUN[j], s.tas[j], j === 'padi' ? T.padi : T.sayur(Kebun.harga(j, s.hari), KataMasakan.caraPakai(j)), 'kebun');
  for (const j in Alam.HASIL) if (ada(j)) masuk(j, Alam.HASIL[j], s.tas[j], Alam.GUNA(j, Kebun.harga(j, s.hari)), 'kebun');
  for (const j of ['pakan', 'telur', 'susu', ...DAGING]) if (ada(j)) { const g = GUNA_TERNAK[j] || GUNA_TERNAK.daging; masuk(j, NAMA_KEBUN[j], s.tas[j], typeof g === 'string' ? g : g(Kebun.harga(j, s.hari)), 'kebun'); }
  for (const j in NAMA_IKAN) if (ada(j)) masuk(j, NAMA_IKAN[j], s.tas[j], j === 'sandal' ? T.sandal : T.ikan, 'ikan');
  for (const b of RAK) { const n = s.masakan.filter((p) => barangnya(p) === b).length; if (n) masuk(b, KataMasakan.NAMA[b], n, KataMasakan.GUNA[b] || T.masakan, 'masakan', b === 'kopi' && { kerja: 'minum' }); }
  if (ada('sambal')) masuk('sambal', KataMasakan.NAMA.sambal, s.tas.sambal, KataMasakan.GUNA.sambal, 'masakan');
  if (ada('kembang')) masuk('kembang', 'Kembang', s.tas.kembang, T.kembang, 'kembang');
  for (const [j, n] of Object.entries(s.hias.gudang)) if (n > 0) masuk(j, KataHias.NAMA[j], n, T.siapPasang, 'hias', { kerja: 'pasang' });
  return h;
}
/** satuJempol(): HP-nya sedang dipegang tegak. bukaTas(): membuka lembarnya beserta suaranya. disarankan(): alat yang sedang disebut petunjuknya. geserAlat(pernah): alatnya dipilih dengan menggeser, atau masih dengan mengetuk.
    s(): keadaan planet. ikon(barang) dan ikonAlat(j): alamat gambarnya. pilihAlat(j), bukaHias(j), bukaFoto(), bukaPeta(), bukaTetangga(), dan minum(): yang dilakukan main.js. lembar: { buat, tombol, buka, tutup, uang }. */
export function buatTas({ s, ikon, ikonAlat, pilihAlat, bukaHias, bukaFoto, bukaPeta, bukaTetangga, minum, lembar, bunyi, boleh, satuJempol, bukaTas: tasnya, disarankan, geserAlat }) {
  const { buat, tombol } = lembar, sabuk = $('sabuk'); let buka = false;
  const petak = (src, nama, kelas, data, fn) => { const b = buat('button', [buat('img', undefined, { src, alt: '' }), buat('span', nama)], { className: kelas }); Object.assign(b.dataset, data); b.setAttribute('aria-pressed', false); b.addEventListener('click', () => fn(b)); return b; };
  /* Deretan alat. Permainannya tetap berjalan, dan sekali ketuk di luarnya menutupnya. Di HP yang dipegang tegak, bentuknya kipas di sekeliling tombol Tas. */
  function bukaSabuk(ya = !buka) {
    if (ya && !boleh()) return; if (ya === buka) return; const kipas = satuJempol(), dipegang = s().alat.pegang; if (!ya) { bunyi('letak'); tutupSabuk(); return; } buka = true; bunyi('angkat'); $(kipas ? 'tombolTas' : 'tombolAlat').setAttribute('aria-expanded', true); sabuk.className = kipas ? 'kipas' : '';
    sabuk.replaceChildren(...(kipas ? JENIS : [...JENIS, '']).map((j, i) => { const simpan = kipas && j === dipegang, b = petak(ikonAlat(j), Kata.NAMA[simpan ? '' : j], '', { alat: j }, () => { tutupSabuk(); pilihAlat(simpan ? '' : j); if (kipas) geserAlat(false); }); b.setAttribute('aria-pressed', !!j && dipegang === j); b.disabled = !j && !dipegang; b.classList.toggle('panggil', !!j && j === disarankan()); if (kipas) { const a = sudutKipas(i); b.style.setProperty('--x', Math.cos(a).toFixed(3)); b.style.setProperty('--y', (-Math.sin(a)).toFixed(3)); b.style.setProperty('--i', i); } return b; })); sabuk.hidden = false; $('main').classList.toggle('memilih', kipas);
  }
  function tutupSabuk() { if (!buka) return; buka = false; sabuk.hidden = true; $('main').classList.remove('memilih'); $('tombolAlat').setAttribute('aria-expanded', false); $('tombolTas').removeAttribute('aria-expanded'); }
  /* Satu jempol: sentuh tasnya dan kipasnya langsung terbuka. Digeser ke satu alat lalu dilepas berarti memilihnya. Dilepas di tempat berarti kipasnya tetap terbuka untuk diketuk, dan ketukan berikutnya membuka lembar Tas. */
  let g = null; const T0 = $('tombolTas'), tandai = (i) => { if (g.i === i) return; g.i = i; [...sabuk.children].forEach((b, k) => b.classList.toggle('tunjuk', k === i)); if (i >= 0 && i !== null) bunyi('letak'); };
  T0.addEventListener('pointerdown', (e) => { if (!satuJempol() || g || !boleh()) return; g = { id: e.pointerId, x: e.clientX, y: e.clientY, i: -1, sudah: buka }; try { T0.setPointerCapture(e.pointerId); } catch { /* jarinya sudah diangkat */ } if (!buka) bukaSabuk(true); });
  T0.addEventListener('pointermove', (e) => { if (g?.id === e.pointerId && buka) tandai(tunjukKipas(e.clientX - g.x, e.clientY - g.y, JENIS.length)); });
  for (const n of ['pointerup', 'pointercancel']) T0.addEventListener(n, (e) => { if (g?.id !== e.pointerId) return; const { i, sudah } = g; g = null; if (!buka) return; if (n === 'pointercancel' || i === null) { bukaSabuk(false); return; } if (i >= 0) { const j = JENIS[i]; tutupSabuk(); pilihAlat(j === s().alat.pegang ? '' : j); geserAlat(true); } else if (sudah) { tutupSabuk(); tasnya(); } });
  T0.addEventListener('touchend', (e) => { if (satuJempol() && e.cancelable) e.preventDefault(); }, { passive: false });
  /** Lembar Tas. sorot: tombol yang sedang disarankan petunjuknya, 'hias' atau 'foto'. */
  function bukaTas(sorot = '') {
    const T = Kata.TAS, isi = isiTas(s()), ket = buat('p', T.pilih, { className: 'ket' }), kerja = tombol('', () => lakukan(), 'kecilnya'); let lakukan = () => {}; kerja.hidden = true; ket.setAttribute('role', 'status');
    /* Satu ketukan menjelaskan barangnya, lalu tombol di bawahnya yang mengerjakan. Alat dan barang sama caranya. */
    const semua = [], pilih = (b, nama, isinya, teks, fn) => { bunyi('letak'); for (const o of semua) o.setAttribute('aria-pressed', o === b); ket.replaceChildren(buat('strong', `${nama}.`), ` ${isinya}`); kerja.textContent = teks; kerja.hidden = !fn; lakukan = () => { lembar.tutup(); fn(); }; };
    const alat = JENIS.map((j) => { const dipakai = s().alat.pegang === j, b = petak(ikonAlat(j), Kata.NAMA[j], `petakTas${dipakai ? ' dipakai' : ''}`, { alat: j }, (b) => pilih(b, Kata.NAMA[j], Kata.GUNA[j], dipakai ? T.simpan : T.pakai(j), () => pilihAlat(dipakai ? '' : j))); if (dipakai) b.append(buat('small', T.dipegang)); return b; });
    const barang = isi.map((x) => { const b = petak(ikon(x), x.nama, 'petakTas', { k: x.k }, (b) => pilih(b, x.nama, x.ket, x.kerja === 'minum' ? KataMasakan.GUNA.minum : T.pasang, x.kerja && (() => (x.kerja === 'minum' ? minum() : bukaHias(x.j))))); b.append(buat('b', String(x.n))); return b; }); semua.push(...alat, ...barang);
    const hias = tombol(T.hias, () => { lembar.tutup(); bukaHias(); }, sorot === 'hias' ? 'kedua panggil' : 'kedua'), foto = tombol(T.foto, () => { lembar.tutup(); bukaFoto(); }, sorot === 'foto' ? 'kedua panggil' : 'kedua'); const peta = tombol(PETA.tombol, () => { lembar.tutup(); bukaPeta(); }, 'kedua'); const warga = tombol(WARGA.warga, () => { lembar.tutup(); bukaTetangga(); }, 'kedua'); hias.dataset.ke = 'hias'; foto.dataset.ke = 'foto'; peta.dataset.ke = 'peta'; warga.dataset.ke = 'warga';
    lembar.buka([buat('div', [buat('h2', T.judul), lembar.uang()], { className: 'kepalaTas' }), buat('div', alat, { className: 'kisi alatnya' }), isi.length ? buat('div', barang, { className: 'kisi barangnya gulir' }) : buat('p', T.kosong, { className: 'kosongnya' }), buat('div', [ket, kerja], { className: 'ketTas' }), buat('div', [hias, foto, peta], { className: 'berdua bertiga' }), buat('div', [warga, tombol(T.tutup, lembar.tutup, 'kedua')], { className: 'berdua' })], lembar.tutup, 'tas');
  }
  return { bukaSabuk, tutupSabuk, bukaTas, get buka() { return buka; } };
}
