// Layar lomba 17-an, dipakai untuk lomba di HP ini maupun lawan orang di HP lain. Jalannya lomba ada di tanding.js, dan gambarnya di gelanggang.js.
import { buatGelanggang } from './gelanggang.js'; import { tunggu } from './gerak.js'; import { $, buat } from './hud.js'; import { daftarNama } from './kata.js'; import { LOMBA_INFO, buatLomba } from './lomba.js'; import * as suara from './suara.js'; import { buatTanding, cermin } from './tanding.js';
const { bunyi } = suara, LABEL = { tarik: 'Tarik', kerupuk: 'Gigit', bantal: 'Gebuk' };

/** N(i): sebutan pemain i di awal kalimat, n(i) di tengah kalimat. tokoh(i): nama tokohnya. tirai(tukar): menutup layar sebentar. keArena() dan kePapan() dipanggil di balik tirai. */
export function buatArena({ A, N, n, tokoh, tirai, keArena, kePapan, rasa }) {
  // K: lomba yang sedang tampil. Sisi 0 dan 1 mengikuti urutan siapa, sedangkan tukar berarti sisi 1 yang berdiri di kiri layar.
  let gl = null, K = null; const siapkan = () => { if (gl) return gl; gl = buatGelanggang(A); gl.saatKena = (letak) => { bunyi('buk'); rasa('pukul', { aku: !!K?.milik[K.tukar ? letak : 1 - letak] }); }; return gl; };
  function aba(teks, kelas = '') { const e = $('aba'); if (teks) e.replaceChildren(buat('span', kelas, teks)); else e.replaceChildren(); }
  // Yang digambar. Pemilik HP selalu di kiri, jadi lombanya kadang dilihat dari sisi seberang.
  const terlihat = () => { const L = K.T?.L ?? K.contoh, J = K.juara === undefined ? L : Object.create(L, { juara: { value: K.juara } }); return K.tukar ? cermin(J) : J; };
  // Menunggu sesuatu sambil layarnya tetap digambar. Syaratnya diperiksa tiap bingkai, jadi ikut berhenti kalau halamannya ditinggal.
  const sampai = (f) => new Promise((ok) => { K.tunggu = { f, ok }; });

  async function buka({ jenis, siapa, tukar = false, milik }) {
    siapkan(); const info = LOMBA_INFO[jenis], kiri = tukar ? 1 : 0, urut = [kiri, 1 - kiri]; K = { jenis, siapa, tukar, milik, siap: milik.map((x) => !x), T: null, contoh: buatLomba(jenis, Math.random, [false, false]), jalan: false, tiap: null, tunggu: null, ketukSiap: null, juara: undefined, tombol: [], layar: null };
    $('namaLomba').textContent = info.nama; $('caraLomba').textContent = info.cara; urut.forEach((x, letak) => { const i = siapa[x], [foto, nama] = letak ? ['kananLomba', 'namaKanan'] : ['kiriLomba', 'namaKiri']; $(foto).src = A.gambar.muka[tokoh(i)].biasa; $(nama).textContent = N(i); }); aba(''); $('sisaWaktu').hidden = jenis === 'bantal'; $('sisaWaktu').firstElementChild.style.transform = '';
    pasangTombol(urut); await tirai(() => { keArena(); gl.mulai(jenis, A.pion[siapa[kiri]].b, A.pion[siapa[1 - kiri]].b); }); suara.redupkan(true);
  }
  // Satu tombol besar untuk tiap orang yang bermain di HP ini, atau papan keterangan kalau dia hanya menonton.
  function pasangTombol(urut) {
    K.tombol = urut.filter((x) => K.milik[x]).map((x) => { const e = buat('div', '', 'Siap'); e.append(buat('small')); return { x, e }; }); K.layar = null; if (!K.tombol.length) { K.layar = buat('div', 'tonton', `${N(K.siapa[urut[0]])} lawan ${n(K.siapa[urut[1]])}`); K.layar.append(buat('small')); } $('ketukan').replaceChildren(...(K.layar ? [K.layar] : K.tombol.map((b) => b.e)));
  }
  const tulis = (e, besar, kecil) => { if (besar !== null) e.firstChild.textContent = besar; if (e.lastChild.textContent !== kecil) e.lastChild.textContent = kecil; };
  function keterangan() {
    const { jenis, siapa, tombol, layar } = K, L = K.T.L, sisa = (x) => (L.sisa[x] ? `${L.sisa[x]} gigitan lagi` : 'habis'); for (const { x, e } of tombol) tulis(e, null, jenis === 'kerupuk' ? (L.sisa[x] ? sisa(x) : 'Habis') : jenis === 'bantal' ? `Skor ${L.skor[x]} lawan ${L.skor[1 - x]}` : tombol.length > 1 ? N(siapa[x]) : 'Secepatnya');
    if (layar) { const [a, b] = K.tukar ? [1, 0] : [0, 1]; tulis(layar, null, jenis === 'kerupuk' ? `${N(siapa[a])} ${sisa(a)}, ${n(siapa[b])} ${sisa(b)}` : jenis === 'bantal' ? `Skor ${L.skor[a]} lawan ${L.skor[b]}` : 'Kamu menonton'); }
  }
  function kabar(k) {
    if (k.t === 'tarik') bunyi('tarik'); if (k.t === 'gigit') { bunyi('kunyah'); gl.gigit(K.tukar ? 1 - k.i : k.i); if (K.milik[k.i]) rasa('gigit', { aku: true }); } if (k.t === 'meleset') bunyi('meleset'); if (k.t === 'aba') { aba(k.kata, k.asli ? 'asli' : ''); if (k.kata) bunyi(k.asli ? 'toa' : 'hitung'); }
    if (k.t === 'pukul') { const ini = K; bunyi('lempar'); aba(k.kepagian ? 'Kepagian' : 'Kena', 'kecil'); setTimeout(() => { if (K === ini && !K.T.L.aba && K.T.L.juara === null) aba(''); }, 700); } keterangan();
  }
  async function hitungMundur() { const ini = K; aba('Siap'); bunyi('hitung'); await tunggu(0.8); aba('Mulai'); bunyi('peluit'); mulai(); await tunggu(0.05); setTimeout(() => { if (K === ini && !K.T.L.aba && K.T.L.juara === null) aba(''); }, 550); }
  function mulai() { for (const { e } of K.tombol) e.firstChild.textContent = LABEL[K.jenis]; keterangan(); K.jalan = true; }
  async function tutup(x) {
    K.juara = x; suara.redupkan(false); for (const { e } of K.tombol) e.classList.add('diam'); await tunggu(0.12); aba(K.tombol.length === 1 ? (K.tombol[0].x === x ? 'Menang' : 'Kalah') : `${N(K.siapa[x])} menang`, 'kecil'); await gl.tutup(terlihat(), (b) => { bunyi(b); if (b === 'lumpur') rasa('cebur', { aku: !!K.milik[1 - x] }); }); await tunggu(1.15);
  }
  const pulang = () => tirai(() => { gl.selesai(); K = null; kePapan(); });

  return {
    siapkan, get gl() { return gl; }, get kini() { return K; },
    /** Lomba di satu HP. siapa: dua nomor pemain, dan yang pertama berdiri di kiri. Mengembalikan nomor pemenangnya. */
    async disini({ jenis, siapa, bot, benih }) {
      await buka({ jenis, siapa, milik: bot.map((x) => !x) }); K.T = buatTanding({ jenis, benih, bot, milik: K.milik }); for (const { x, e } of K.tombol) tulis(e, null, K.tombol.length > 1 ? `${N(siapa[x])}, ketuk kalau siap` : 'Ketuk kalau sudah siap');
      K.ketukSiap = ({ x, e }) => { K.siap[x] = true; bunyi('senang'); tulis(e, 'Oke', K.siap.every(Boolean) ? '' : 'Tunggu lawanmu'); }; await sampai(() => K.siap.every(Boolean)); await hitungMundur(); await sampai(() => K.T.selesai); const x = K.T.L.juara; await tutup(x); await pulang(); return siapa[x];
    },
    /** Lomba yang diikuti orang di HP lain. G: antrean langkah dari server, aku: nomor pemilik HP ini, kirim(apa, isi, masih, batas): kiriman ke server. */
    async jauh(G, aku, { detik, kirim }) {
      const ke = G.ke, t = G.tanding, sudah = () => !!G.langkah[ke], sisiku = () => { const x = t.siapa.indexOf(aku); return x >= 0 && !t.bot[x] && !t.mati[x] ? x : -1; }; let x = sisiku(); await buka({ jenis: t.jenis, siapa: t.siapa, tukar: x === 1, milik: [x === 0, x === 1] });
      if (!t.jalan) {
        const batas = performance.now() + detik * 1000, lawan = x < 0 ? null : t.siapa[1 - x], siap = (otomatis) => { K.siap[x] = true; bunyi('senang'); void kirim('siap', { n: ke, otomatis }, () => !t.jalan && !sudah()); }; if (x >= 0) { K.siap[x] = t.siap[x]; bunyi('giliran'); K.ketukSiap = () => siap(false); }
        K.tiap = () => { if (x < 0) { const belum = t.siapa.filter((_, y) => !t.bot[y] && !t.siap[y]); return tulis(K.layar, null, belum.length ? `Menunggu ${daftarNama(belum.map(n))} siap` : 'Sebentar lagi mulai'); } const sisa = Math.ceil((batas - performance.now()) / 1000); if (!K.siap[x] && sisa <= 0) siap(true); if (K.siap[x]) tulis(K.tombol[0].e, 'Oke', t.bot[1 - x] || t.siap[1 - x] ? 'Sebentar lagi mulai' : `Tunggu ${n(lawan)}`); else tulis(K.tombol[0].e, null, `Ketuk kalau siap, mulai sendiri dalam ${sisa} detik`); };
        await sampai(() => t.jalan || sudah()); K.tiap = null; if (!t.jalan) return pulang(); // keduanya digantikan bot, jadi hasilnya langsung ada
      }
      if (x !== sisiku()) { x = sisiku(); K.milik = [x === 0, x === 1]; pasangTombol(K.tukar ? [1, 0] : [0, 1]); }
      const T = (K.T = buatTanding({ jenis: t.jenis, benih: t.benih, bot: t.bot, milik: K.milik, jauh: [0, 1].map((y) => y !== x && !t.bot[y]), ketuk: t.k, s: t.s })); G.saatKetuk = (y, dari, k, s) => T.terima(y, dari, k, s);
      // Ketukan dikirim begitu terjadi, dan tiap seperdelapan detik dikabarkan sampai tik berapa catatannya lengkap. Kiriman yang hilang diulang oleh kiriman berikutnya.
      let akui = x < 0 ? 0 : t.k[x].length, terkirim = akui, terbang = 0, kapan = 0; const lapor = () => { const kini = performance.now(), sejak = kini - kapan, o = T.laporan(x, akui), banyak = akui + o.k.length; if (terbang > 2 || sudah() || !(banyak > terkirim ? sejak > 25 : sejak > (terbang ? 450 : 120))) return; kapan = kini; terkirim = banyak; terbang++; void kirim('ketuk', { n: ke, ...o }, undefined, 2500).then((r) => { terbang--; if (r.ada > akui) akui = r.ada; }); };
      if (x >= 0) K.tiap = lapor; if (T.tik || t.s.some((n) => n > 90)) mulai(); else await hitungMundur();
      // Server yang memutuskan. Kalau catatan di sini tidak lengkap, misalnya karena sinyalnya sempat hilang, yang dipakai hasil dari server.
      let sejak = 0; await sampai(() => T.selesai || (sudah() && ((x >= 0 && t.mati[x]) || performance.now() - (sejak ||= performance.now()) > 4000))); let j = T.selesai ? T.L.juara : -1; if (sudah()) { const y = t.siapa.indexOf(G.langkah[ke].j); if (j >= 0 && j !== y) console.error('Hasil lomba di HP ini berbeda dari server.'); j = y; }
      await tutup(j); await sampai(sudah); await pulang(); G.saatKetuk = null;
    },
    /** Dipanggil tiap bingkai selama layar lomba terbuka. */
    maju(dt, laju, dtMain) {
      if (!K) return; const { T } = K; if (T && K.jalan) { for (const k of T.maju(dt * laju)) kabar(k); if (K.jenis !== 'bantal') $('sisaWaktu').firstElementChild.style.transform = `scaleX(${Math.max(0, 1 - T.L.t / T.L.lama)})`; } K.tiap?.(); if (K.tunggu?.f()) { const { ok } = K.tunggu; K.tunggu = null; ok(); } gl.gambarkan(dt, dtMain, terlihat());
    },
    /** letak: 0 kalau yang diketuk separuh kiri layar, 1 kalau kanan. */
    ketuk(letak) { const b = K && (K.tombol.length > 1 ? K.tombol[letak] : K.tombol[0]); if (!b) return; b.e.classList.add('tekan'); setTimeout(() => b.e.classList.remove('tekan'), 70); if (K.jalan) { if (K.T.ketuk(b.x)) rasa('ketuk', { aku: true }); } else if (!K.siap[b.x]) K.ketukSiap?.(b); },
    // Ditinggalkan di tengah jalan: bonekanya dikembalikan ke papan.
    batal() { if (!K) return; K = null; gl.selesai(); suara.redupkan(false); aba(''); },
  };
}
