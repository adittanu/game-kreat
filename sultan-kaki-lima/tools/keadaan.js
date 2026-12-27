// Keadaan layar yang diperiksa tes-layar.mjs dan dipotret potret-keadaan.mjs. Dijalankan di dalam halaman, sesudah gamenya siap.
// Kalimatnya sengaja yang paling panjang. Setiap menambah tombol, tulisan, atau kejadian, tambahkan keadaannya di sini.
export const pasangKeadaan = () => {
  const $ = (x) => document.getElementById(x), S = sultan, U = S.uji, jeda = (n) => new Promise((r) => setTimeout(r, n)), sampai = async (f, apa = f) => { for (let i = 0; i < 1500; i++) { if (f()) return; await jeda(8); } throw Error(`macet di ${apa}`); };
  // Menahan waktu permainan, supaya yang cuma sekejap sempat diperiksa.
  const LAJU = S.laju.v, tahan = () => { S.laju.v = 0.0001; };
  // Papan buatan. lapak: { kotak: [pemilik, tingkat] }. Sisanya mengubah keadaan permainan langsung.
  const bersih = () => { S.laju.v = LAJU; U.batal(); document.querySelectorAll('#awang>*').forEach((e) => e.remove()); $('toast').hidden = true; $('infoPermen').hidden = true; document.body.classList.remove('razia'); S.panggung.trukHilang(); S.panggung.tandai([]); if (!$('lembar').hidden) U.tutupLembar(); };
  const papan = async ({ di = [4, 9, 12, 16], dadu = [1, 2], lain = [[1, 2], [3, 4], [5, 6]], uang = [140, 122, 96, 203], permen = 2, ronde = 6, lapak = {}, tahap = 'pilih', orang = {}, ...ubah } = {}) => {
    if (S.layar !== 'main') { S.mulaiMain(); await sampai(() => S.layar === 'main' && document.querySelector('#isi .pilihan:not(.kocok) button'), 'mulai main'); } bersih(); const s = structuredClone(S.s);
    Object.assign(s, { ronde, tahap, hujan: false, viral: null, suit: [], razia: null, dadu: [dadu, ...lain], ...ubah }); s.pemain = [0, 1, 2, 3].map((i) => ({ di: di[i], uang: uang[i], permen: i ? 1 : permen, bebas: false, parkir: false, ...orang[i] }));
    s.kotak = s.kotak.map((k, n) => ({ milik: lapak[n]?.[0] ?? null, tingkat: lapak[n]?.[1] ?? 0, tutup: !!lapak[n]?.[2], dobel: false })); U.atur(s); S.uang.splice(0, 4, ...s.pemain.map((p) => p.uang)); const P = S.panggung; P.rapikan(); P.pasangPemain([0, 1, 2, 3], di); await U.selaras(); $('ronde').textContent = `Ronde ${ronde} dari 12`; return s;
  }, tanya = async (o, tombol = '#isi button') => { const s = await papan(o); void U.tanyaAku(); await sampai(() => document.querySelector(tombol) && !document.querySelector('.kocok'), 'pertanyaan'); await jeda(20); return s; };
  const RAMAI = { 1: [1, 2], 2: [0, 1], 3: [2, 1], 5: [0, 3], 6: [1, 1], 8: [2, 2], 9: [3, 3], 11: [1, 3], 12: [0, 2], 13: [3, 1], 15: [2, 1], 16: [1, 2], 18: [3, 2], 19: [0, 1] }, kejadian = (ev) => { U.kabarBaru(); void U.putar(ev); };
  const hasil = async (uang, tamat) => { const s = await papan({ lapak: RAMAI, uang, ronde: 12, tahap: 'selesai' }); s.juara = tamat; S.hasil(); await sampai(() => document.querySelector('#peringkat .juara'), 'pengumuman'); await jeda(60); };
  window.KEADAAN = {
    judul: async () => { if (S.layar !== 'judul') { bersih(); if (S.layar === 'main') { U.bukaMenu(); $('mKeluar').click(); } else $('gantiTokoh').click(); } await sampai(() => S.layar === 'judul'); },
    'judul, cara main': async () => { await KEADAAN.judul(); $('caraMain').click(); },
    'meja, isi nama': async () => { await KEADAAN.judul(); if (!$('lembar').hidden) U.tutupLembar(); await sampai(() => !$('bareng').hidden, 'tombol bareng'); $('bareng').click(); await sampai(() => $('formMeja')); $('nama').value = ''; $('masukMeja').click(); await sampai(() => $('salah').textContent); },
    'meja, menunggu teman': async () => { $('nama').value = 'Bambang JR'; $('masukMeja').click(); await sampai(() => $('kursi')); },
    'pilih, awal': async () => { $('mejaKembali')?.click(); await sampai(() => S.layar === 'judul' || S.layar === 'main'); await tanya({ di: [0, 0, 0, 0], dadu: [4, 5], ronde: 1, permen: 0, uang: [140, 140, 140, 140] }); },
    'pilih, tiga saingan': () => tanya({ di: [0, 2, 1, 19], dadu: [3, 5], lain: [[1, 3], [2, 4], [4, 6]] }),
    'pilih, saingan dan jajan': () => tanya({ di: [4, 4, 5, 19], dadu: [4, 5], lain: [[4, 5], [3, 4], [1, 2]], lapak: { 5: [1, 3], 6: [2, 2] }, orang: { 0: { parkir: true } } }),
    'pilih, bayar mahal': () => tanya({ di: [8, 9, 12, 16], dadu: [1, 5], lapak: { 9: [3, 3], 13: [1, 3], 11: [2, 3] }, ronde: 11, viral: 9, orang: { 0: { parkir: true } } }),
    'pilih, pakai permen': () => tanya({ di: [0, 9, 12, 16], dadu: [2, 3], lapak: { 1: [3, 2], 3: [3, 3], 2: [2, 1] }, permen: 7 }),
    'pilih, naik kelas': () => tanya({ di: [0, 9, 12, 16], dadu: [2, 3], lapak: { 3: [0, 2], 2: [0, 3] } }),
    'pilih, uang kurang': () => tanya({ di: [14, 9, 12, 16], dadu: [4, 5], uang: [-125, 1022, -96, 1203], lapak: { 18: [0, 1] }, hujan: true }),
    'pilih, lewat gapura': () => tanya({ di: [17, 9, 12, 1], dadu: [4, 6], lapak: { ...RAMAI, 1: [3, 1, true] }, orang: { 0: { parkir: true } } }),
    'pilih, kotak khusus': () => tanya({ di: [8, 9, 12, 16], dadu: [2, 6] }),
    'permen dijelaskan': async () => { await tanya({ di: [0, 9, 12, 16], permen: 5 }); $('permen').click(); },
    'info kotak': async () => { await tanya({ di: [0, 9, 12, 16], dadu: [1, 2], lapak: RAMAI }); U.infoKotak(9); },
    'info kotak kiri': async () => { await tanya({ di: [0, 9, 12, 16], dadu: [1, 2], lapak: RAMAI }); U.infoKotak(16); },
    bebas: () => tanya({ di: [14, 9, 12, 16], orang: { 0: { bebas: true } }, lapak: { 3: [0, 1] } }),
    suit: () => tanya({ di: [9, 9, 12, 16], tahap: 'suit', suit: [{ kotak: 9, siapa: [0, 1] }] }),
    'suit berempat': () => tanya({ di: [9, 9, 9, 9], tahap: 'suit', suit: [{ kotak: 9, siapa: [0, 1, 2, 3] }] }),
    razia: async () => { await papan({ lapak: RAMAI }); await U.siapkanRazia(1); Object.assign(S.s, { tahap: 'razia', razia: { terlihat: 1 } }); void U.tanyaAku(); await sampai(() => document.querySelector('#isi [data-p]')); },
    'razia, aman': async () => { await papan({ lapak: { 1: [0, 2], 2: [0, 2], 3: [0, 3], 19: [0, 1] }, tahap: 'razia', razia: { terlihat: 2 } }); void U.tanyaAku(); await sampai(() => document.querySelector('#isi [data-p]')); },
    'razia, semua kios': async () => { await papan({ lapak: { 11: [0, 3] }, tahap: 'razia', razia: { terlihat: 2 } }); void U.tanyaAku(); await sampai(() => document.querySelector('#isi [data-p]')); },
    'razia, tidak punya': async () => { await papan({ lapak: { 11: [1, 3] }, tahap: 'razia', razia: { terlihat: 2 } }); void U.tanyaAku(); await sampai(() => $('perintah').textContent === 'Razia!'); },
    kabar: async () => { await papan({ lapak: RAMAI }); U.kabarBaru(); [0, 1, 2, 3].forEach((i) => { U.kabar(i, i % 2 ? 'naik bianglala, ronde depan bebas ke mana saja' : 'lewat Gapura, Telur Gulung jadi kios'); }); [...$('kabar').querySelectorAll('b')].forEach((b, i) => { b.textContent = i % 2 ? '−125rb' : '+108rb'; b.className = i % 2 ? 'kurang' : 'tambah'; }); },
    'uang beruntun': async () => { await papan({ di: [8, 9, 12, 16], lapak: RAMAI }); U.kabarBaru(); const P = S.panggung; for (const n of [3, 4, 2]) U.angka(P.kepala(0), -n); U.angka(P.atasLapak(8), 12, 'kotak8'); U.angka(P.atasLapak(9), 30, 'kotak9'); U.angka(P.kepala(0), 25); },
    'bayar mahal': async () => { await papan({ di: [9, 9, 12, 16], lapak: RAMAI }); kejadian([{ e: 'uang', dari: 0, ke: 3, n: 70, sebab: 'jajan', kotak: 9 }]); await jeda(25); },
    'dapat jajan': async () => { await papan({ di: [4, 5, 5, 16], lapak: RAMAI }); kejadian([{ e: 'uang', dari: 1, ke: 0, n: 60, sebab: 'jajan', kotak: 5 }, { e: 'uang', dari: 2, ke: 0, n: 60, sebab: 'jajan', kotak: 5 }]); await jeda(25); },
    arisan: async () => { await papan({ di: [10, 9, 12, 16] }); kejadian([{ e: 'uang', dari: 1, ke: 0, n: 10, sebab: 'arisan' }, { e: 'uang', dari: 2, ke: 0, n: 10, sebab: 'arisan' }, { e: 'uang', dari: 3, ke: 0, n: 10, sebab: 'arisan' }, { e: 'arisan', siapa: 0, menang: 0 }]); await sampai(() => !$('toast').hidden); tahan(); },
    viral: async () => { await papan({ di: [7, 9, 12, 16], lapak: RAMAI }); kejadian([{ e: 'kejutan', siapa: 0, jenis: 'viral' }, { e: 'viral', kotak: 3 }]); await sampai(() => !$('toast').hidden); tahan(); },
    kondangan: async () => { await papan({ di: [7, 9, 12, 16], lapak: RAMAI }); kejadian([{ e: 'kejutan', siapa: 0, jenis: 'kondangan' }, ...[1, 2, 3].map((ke) => ({ e: 'uang', dari: 0, ke, n: 5, sebab: 'kondangan' }))]); await sampai(() => !$('toast').hidden); tahan(); },
    'suit diayun': async () => { await papan({ di: [9, 9, 9, 9] }); U.kabarBaru(); void U.adu({ kotak: 9, siapa: [0, 1, 2, 3], pilihan: ['gajah', 'orang', 'semut', 'gajah'], menang: 3, undian: true }); await sampai(() => document.querySelector('.ayun')); tahan(); },
    'suit dibuka': async () => { await papan({ di: [9, 9, 9, 9] }); U.kabarBaru(); void U.adu({ kotak: 9, siapa: [0, 1, 2, 3], pilihan: ['gajah', 'orang', 'semut', 'gajah'], menang: 3, undian: true }); await sampai(() => document.querySelector('.adu .menang')); tahan(); },
    menu: async () => { await tanya({ lapak: RAMAI }); U.bukaMenu(); },
    'menu, cara main': async () => { await tanya({ lapak: RAMAI }); U.bukaMenu(); $('mCara').click(); },
    'menu online': async () => { await tanya({ lapak: RAMAI }); U.menuJauh(); },
    'hasil, menang': () => hasil([1140, 322, 96, 203], [0]),
    'hasil, kalah': async () => { $('lagi').click(); await sampai(() => S.layar === 'main'); await hasil([-325, 322, -96, 1203], [3]); },
  };
};
