// Lembar-lembar ternak: satu kandang, satu hewan, pasar hewan, memilih kandang yang mau dibangun, dan buku ternak. Hanya membaca keadaan; yang mengubahnya aturan.js planet.
import * as Aturan from '../aturan.js'; import { BARANG, CORAK, HEWAN, TERNAK, rupiah } from '../angka.js'; import * as L from './aturan.js'; import * as D from './kandang.js'; import * as Hias from '../hias/aturan.js'; import { resep } from '../alat/kata.js'; import * as Kata from './kata.js'; import * as I from './isi.js';
const HATI = '<path d="M12 20.500C4 14.500 1.500 11 1.500 7a5.300 5.300 0 0 1 10.500-1.600A5.300 5.300 0 0 1 22.500 7c0 4-2.500 7.500-10.500 13.500Z"/>', PENSIL = '<path d="M4 20l1-4.500L16.500 4a2.100 2.100 0 0 1 3 0l.5.5a2.100 2.100 0 0 1 0 3L8.500 19Z"/>';
/** Keadaan satu hewan dalam beberapa kata, untuk daftar di lembar kandang. */
export const ringkas = (s, h) => { const W = Kata.KANDANG; return [Kata.sebutan(h.j, L.fase(h), L.kelaminnya(h)), h.perah ? W.susu.toLowerCase() : L.lapar(s, h) ? W.lapar.toLowerCase() : h.bunting ? W.bunting.toLowerCase() : W.kenyang.toLowerCase()].join(', '); };
/** Semua yang perlu diketahui tentang satu hewan, tiap kalimat satu baris. */
export function kabarHewan(s, h) {
  const W = Kata.HEWANNYA, f = L.fase(h), isi = [L.lapar(s, h) ? W.lapar : W.kenyang]; if (f < 2) isi.push(W.besar(L.sisaBesar(h))); if (h.k === 'b' && f === 2) { if (h.j === 'ayam') isi.push(h === L.pengeram(s, h.r) ? W.eram : D.siap(s, 'ayam').length ? W.telur : W.tanpaKandang); else isi.push(h.perah ? W.siap : W.susu(L.hasilPerah(h))); } if (h.bunting) isi.push(W.bunting(h.bunting)); return isi;
}
/** s(): keadaan planet. ikon(fn, bidikan) dan barang(j): alamat gambar sebuah bentuk, dan gambar satu barang di tas. mulai(): menghentikan planetnya, false kalau belum boleh. tutup(): kembali ke planet. bangun(barang): memasang kandang baru di planet, dan ikonKandang(barang): gambarnya. */
export function buatLembarTernak({ s, ikon, barang, bangun, ikonKandang, bunyi, mulai, tutup, lembar: { buat, tombol, buka, tutup: lepas, uang } }) {
  const ingat = {}, gambarHewan = ({ j, v, k = 'b', anak = false }) => ingat[`${j} ${v} ${anak ? '' : k} ${anak}`] ??= ikon((m) => I.hewan(m, { j, v, k, anak }), { y: I.IKON_HEWAN[j][0], jauh: I.IKON_HEWAN[j][1], putar: I.IKON_HEWAN[j][2], miring: 0.24 }), foto = (h) => gambarHewan({ j: h.j, v: h.v, k: h.k, anak: L.fase(h) === 0 });
  const gambar = (src, className = '') => buat('img', undefined, { src, alt: '', className }), svg = (isi, kelas) => { const e = buat('i', undefined, { className: kelas }); e.innerHTML = `<svg viewBox="0 0 24 22" aria-hidden="true">${isi}</svg>`; return e; }, hatinya = (n) => { const e = buat('div', Array.from({ length: TERNAK.hati.length }, (_, i) => svg(HATI, i < n ? 'ada' : '')), { className: 'hatiTernak' }); e.setAttribute('role', 'img'); e.setAttribute('aria-label', Kata.HEWANNYA.hati(n)); return e; };
  /* Lembar yang satu menggantikan yang lain, jadi tidak pernah bertumpuk. */
  let terbuka = false; const pasang = (isi, batal, kelas = 'warung ternak') => { if (terbuka) lepas(); terbuka = true; buka(isi, batal, kelas); }, selesai = () => { terbuka = false; tutup(); }, awali = () => terbuka || mulai();
  /* Dua sisi: berurutan ke bawah di layar tegak, dan berdampingan di layar miring. */
  const sisi = (atas, bawah) => [atas, bawah].map((isi) => buat('div', isi, { className: 'sisi' }));
  const baris = ({ id, src, nama, ket, harga, mati = false, fn }) => { const b = buat('button', [gambar(src), buat('span', [nama, buat('small', ket)]), ...(harga ? [buat('b', harga)] : [])], { className: mati ? 'benahi kurang' : 'benahi' }); b.dataset.id = id; b.disabled = mati; b.addEventListener('click', () => { bunyi('ketuk'); fn(); }); return b; };

  /** Lembar satu kandang (K): pakan, telur yang mau ditetaskan, dan semua penghuninya. */
  function bukaKandang(K, gulir = 0) {
    if (!K || !awali()) return; const x = s(), T = x.ternak, W = Kata.KANDANG, j = D.jenisnya(K), perlu = T.hewan.reduce((n, h) => n + HEWAN[h.j].pakan, 0), kurang = TERNAK.pakan.harga - x.uang, segar = () => bukaKandang(K, daftar.scrollTop);
    const isi = [baris({ id: 'pakan', src: barang('pakan'), nama: W.beli(TERNAK.pakan.karung), ket: kurang > 0 ? `${W.sisa(x.tas.pakan || 0, perlu)}. ${Kata.PASAR.kurang(kurang)}` : W.sisa(x.tas.pakan || 0, perlu), harga: rupiah(TERNAK.pakan.harga), mati: kurang > 0, fn: () => { if (Aturan.beliPakan(x)) bunyi('pakan'); segar(); } })];
    if (j === 'ayam') { const halang = L.halangTetas(x, K), eram = T.eram.filter((e) => L.rumahnya(x, e) === K); isi.push(baris({ id: 'telur', src: barang('telur'), nama: W.tetaskan, ket: halang ? W.halangTetas[halang] : W.punya(x.tas.telur), mati: !!halang, fn: () => { if (Aturan.tetaskan(x, K)) bunyi('letak'); segar(); } })); if (eram.length) isi.push(buat('p', W.dierami(eram.length, Math.min(...eram.map((e) => e.malam))), { className: 'kecil' })); }
    const penghuni = T.hewan.filter((h) => h.id !== x.kurir.jemput && L.rumahnya(x, h) === K).sort((a, b) => L.fase(b) - L.fase(a) || a.id - b.id).map((h) => { const n = L.hati(h), b = baris({ id: h.id, src: foto(h), nama: h.nama, ket: ringkas(x, h), fn: () => bukaHewan(h.id, K) }); if (n) { const e = buat('em', [svg(HATI, 'ada'), String(n)]); e.setAttribute('aria-label', Kata.HEWANNYA.hati(n)); b.append(e); } return b; });
    const daftar = buat('div', [...isi, ...(penghuni.length ? [buat('h3', W.hewan), ...penghuni] : [buat('p', W.kosong(j), { className: 'kecil' })])], { className: 'daftar gulir panjang' });
    pasang([buat('h2', W.judul(j)), buat('p', W.tempat(L.terpakai(x, K), L.muat(K)), { className: 'kecil' }), daftar, buat('div', [tombol(W.pesan(j), () => bukaPasar(j, K)), tombol(W.bangun, () => bukaBangun(K))], { className: 'berdua' }), buat('div', [tombol(W.buku, () => bukaBuku(K)), tombol(W.tutup, selesai)], { className: 'berdua' })], selesai); daftar.scrollTop = gulir;
  }
  /** Memilih kandang yang mau dibangun. Sesudah dipilih, kandangnya langsung dipegang di Hias planet. */
  function bukaBangun(K) {
    if (!awali()) return; const x = s(), W = Kata.BANGUN, kembali = () => (K ? bukaKandang(K) : selesai()), daftar = L.JENIS.map((j) => { const b = D.BARANGNYA[j], B = BARANG[b], cara = Hias.pakai(x, b), ada = D.semua(x, j).length; return baris({ id: b, src: ikonKandang(b), nama: Kata.KANDANG.judul(j), ket: cara ? [W.muat(B.tempat), ...(ada ? [W.ada(ada)] : [])].join('. ') : W.kurang(B.harga - x.uang, resep(B.bahan)), harga: cara === 'tas' ? W.tas : cara === 'bahan' ? resep(B.bahan) : rupiah(B.harga), mati: !cara || Hias.penuh(x), fn: () => { selesai(); bangun(b); } }); });
    pasang([buat('h2', W.judul), uang(), buat('p', W.isi, { className: 'kecil' }), buat('div', daftar, { className: 'daftar gulir panjang' }), tombol(W.tutup, kembali)], kembali);
  }
  /** Satu hewan. dari: lembar kandang yang membukanya, jadi kembalinya ke sana. */
  function bukaHewan(id, dari = null) {
    const x = s(), h = L.cari(x, id); if (!h || h.id === x.kurir.jemput || !awali()) return; const W = Kata.HEWANNYA, balik = () => (dari ? bukaKandang(dari) : selesai()), segar = () => bukaHewan(id, dari), aksi = [], ket = [];
    if (h.k === 'b' && HEWAN[h.j].bunting) { const halang = L.halangJodoh(x, h), b = L.jantan(x, h.j); if (!halang) { aksi.push(tombol(W.jodohkan, () => { selesai(); Aturan.jodohkan(x, h); })); ket.push(W.jodoh(b.nama)); } else if (halang !== 'bunting' && halang !== 'muda') ket.push(halang === 'jantan' ? W.halangJodoh.jantan(h.j) : W.halangJodoh[halang]); } if (h.j === 'ayam' && h.k === 'b' && L.dewasa(h)) ket.push(W.telurnya);
    if (L.bisaPindah(x, h).length) aksi.push(tombol(W.pindah, () => { selesai(); Aturan.pindahKandang(x, h); })); const sibuk = !L.kurirKosong(x); aksi.push(Object.assign(tombol(W.jual(L.hargaJual(h)), () => yakin(h, dari, 'jual')), { disabled: sibuk })); if (sibuk) ket.push(W.sibuk); if (L.bisaPotong(x, h)) aksi.push(tombol(W.potong, () => yakin(h, dari, 'potong')));
    const nama = buat('button', [h.nama, svg(PENSIL, 'pensil')], { className: 'namanya' }); nama.setAttribute('aria-label', `${h.nama}. ${W.ganti}`); nama.addEventListener('click', () => { bunyi('ketuk'); gantiNama(h, segar); });
    pasang(sisi([gambar(foto(h), 'gambarnya besarnya'), buat('h2', nama), hatinya(L.hati(h)), buat('p', `${Kata.CORAK[h.j][h.v]}. ${L.kelaminnya(h) ? `${Kata.kelamin(h.k)}, ${W.umur(h.umur)}` : Kata.kelamin('')}.`, { className: 'kecil' })], [buat('p', [...kabarHewan(x, h), ...ket].map((q) => (/[.!?]$/.test(q) ? q : `${q}.`)).join(' ')), ...aksi.reduce((a, b, i) => { if (i % 2) a.at(-1).append(b); else a.push(buat('div', [b], { className: 'berdua' })); return a; }, []), tombol(W.tutup, balik, 'utama')]), balik);
  }
  /** Ditanya sekali lagi sebelum hewannya pergi untuk selamanya. */
  function yakin(h, dari, apa) {
    const x = s(), W = Kata.HEWANNYA, lain = x.ternak.hewan.some((o) => o !== h && o.j === h.j && o.k === h.k && L.dewasa(o)), balik = () => bukaHewan(h.id, dari), [bahan, n] = HEWAN[h.j].daging;
    pasang(sisi([gambar(apa === 'jual' ? foto(h) : barang(bahan), 'gambarnya besarnya'), buat('h2', W[apa === 'jual' ? 'yakinJual' : 'yakinPotong'](h.nama))], [buat('p', [apa === 'jual' ? W.dijemput(L.hargaJual(h)) : `${W.dapat(Kata.HASIL[bahan], n)}.`, W.tidakKembali(h.nama), ...(L.dewasa(h) && !lain ? [W.terakhir(Kata.sebutan(h.j, 2, h.k).toLowerCase())] : [])].join(' ')), tombol(W.batal, balik, 'utama'), tombol(W[apa === 'jual' ? 'yaJual' : 'yaPotong'], () => { selesai(); if (apa === 'jual') Aturan.jualHewan(x, h); else Aturan.potongHewan(x, h); })]), balik);
  }
  function gantiNama(h, balik) {
    const W = Kata.HEWANNYA, isian = buat('input', undefined, { type: 'text', maxLength: 12, value: h.nama, className: 'isianNama', autocomplete: 'off', enterKeyHint: 'done' }), simpan = () => { if (L.namai(s(), h, isian.value)) bunyi('pasang'); balik(); }; isian.setAttribute('aria-label', W.isian); isian.spellcheck = false; const b = tombol(W.simpan, simpan, 'utama'), cek = () => { b.disabled = !L.bersihNama(isian.value); }; isian.addEventListener('input', cek); isian.addEventListener('keydown', (e) => { if (e.key !== 'Enter') return; e.preventDefault(); if (!b.disabled) simpan(); });
    pasang(sisi([gambar(foto(h), 'gambarnya besarnya'), buat('h2', W.ganti)], [isian, b, tombol(W.batal, balik)]), balik); isian.focus({ preventScroll: true }); isian.select();
  }
  /** Beli anak hewan. Isinya ganti tiap hari. */
  function bukaPasar(j, K) {
    const x = s(), W = Kata.PASAR, kembali = () => bukaKandang(K), isi = L.pasarHewan(x, j), sebab = ['kurir', 'tempat'].find((n) => isi.every((p) => L.halangPesan(x, p) === n));
    const daftar = isi.map((p) => { const halang = L.halangPesan(x, p); return baris({ id: `${p.v}-${p.k}`, src: gambarHewan({ ...p, anak: true }), nama: Kata.CORAK[p.j][p.v], ket: `${Kata.kelamin(p.k)}. ${halang === 'uang' ? W.kurang(p.harga - x.uang) : halang === 'tempat' && !sebab ? W.penuh : x.ternak.buku[`${p.j}:${p.v}`] ? W.jadi(HEWAN[p.j].dewasa) : W.baru}`, harga: rupiah(p.harga), mati: !!halang, fn: () => { selesai(); Aturan.pesanHewan(x, p, K); } }); });
    pasang([buat('h2', W.judul(j)), uang(), buat('p', sebab ? W.halang[sebab] : W.isi, { className: 'kecil' }), buat('div', daftar, { className: 'daftar gulir panjang' }), tombol(W.tutup, kembali)], kembali);
  }
  /** Semua corak. Yang belum pernah dipunyai hanya bayangannya. */
  function bukaBuku(K) {
    const x = s(), W = Kata.BUKU, B = x.ternak.buku, kembali = () => bukaKandang(K), ket = buat('p', W.caranya, { className: 'ket' }), semua = []; ket.setAttribute('role', 'status');
    for (const j of L.JENIS) for (const v of Object.keys(CORAK[j])) { const punya = B[`${j}:${v}`], b = buat('button', [gambar(gambarHewan({ j, v, k: j === 'ayam' ? 'j' : 'b' })), buat('span', Kata.CORAK[j][v])], { className: `petakTas${punya ? '' : ' bayang'}` }); b.dataset.id = `${j}:${v}`; b.setAttribute('aria-pressed', false); b.addEventListener('click', () => { bunyi('letak'); for (const o of semua) o.setAttribute('aria-pressed', o === b); ket.replaceChildren(buat('strong', `${Kata.CORAK[j][v]}.`), ` ${punya ? `${Kata.CERITA[j][v]} ${W.sejak(punya)}.` : `${W.belum}.`}`); }); semua.push(b); }
    pasang([buat('h2', W.judul), buat('p', W.isi(Object.keys(B).length, L.BUKU.length), { className: 'kecil' }), buat('div', semua, { className: 'kisi bukunya' }), ket, tombol(Kata.PASAR.tutup, kembali)], kembali);
  }
  return { bukaKandang: (K) => bukaKandang(K), bukaHewan: (id) => bukaHewan(id), bukaPasar, bukaBangun, bukaBuku, gambarHewan, foto };
}
