// Aturan main. Tidak menyentuh tampilan sama sekali, jadi bisa dites tanpa browser dan dipakai lagi oleh server online.
// Keadaan permainan (s) berupa objek biasa yang bisa disimpan sebagai JSON, dan acakannya ikut di dalamnya.
// Perubahan hanya lewat lakukan(s, siapa, aksi). Hasilnya daftar kejadian berurutan untuk dianimasikan.
// Bot dan pemain hanya boleh melihat pandangan(s, siapa), bukan s langsung.

export const WARNA = ['merah', 'kuning', 'hijau', 'biru'];
// Kartu: { id, jenis, warna, angka }. Kartu hitam warnanya null dan selalu boleh dibuang.
export const HITAM = ['kembang', 'wowo', 'nengok', 'kesurupan'];
export const TAMBAH = { tambah2: 2, wowo: 4 };
export const KEJUTAN = ['gelap', 'oleh', 'sedekah', 'warna', 'putar'];
export const JURUS = ['senter', 'lompat', 'nempel', 'gebrak', 'nyolong'];
// Dari kartu yang paling pantas dicuri sampai yang paling rela ditukar.
const HARGA = ['wowo', 'kesurupan', 'kembang', 'tambah2', 'nengok', 'kunti', 'poci', 'kesasar', 'angka'];
const KENA_KUNTI = 5, KENA_NENGOK = 2, KENA_PERGOKI = 2;

const acak = (s) => { s.benih = (s.benih + 0x6d2b79f5) | 0; let t = Math.imul(s.benih ^ (s.benih >>> 15), 1 | s.benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const antara = (s, a, b) => a + Math.floor(acak(s) * (b - a + 1));
const kocok = (s, d) => { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(acak(s) * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; };

// isi: berapa lembar tiap jenis. angka, poci, kesasar, dan tambah2 dihitung per warna; sisanya jumlah keseluruhan.
export function buatDek(isi) {
  const dek = [], tambah = (jenis, warna, n = 0, lain) => { for (let i = 0; i < n; i++) dek.push({ id: dek.length, jenis, warna, ...lain }); };
  for (const w of WARNA) {
    for (let a = 0; a <= 9; a++) tambah('angka', w, a ? isi.angka : 1, { angka: a });
    for (const j of ['poci', 'kesasar', 'tambah2']) tambah(j, w, isi[j]);
  }
  tambah('kunti', 'merah', isi.kunti); for (const j of HITAM) tambah(j, null, isi[j]);
  return dek;
}

// pemain: [{ id, jurus }]. Yang id-nya "kunti" tidak bisa ditempeli Mbak Kunti, karena itu dia sendiri.
// jelangkung: [paling cepat, paling lama] jarak antarkemunculan dalam giliran, atau kosong kalau dia tidak ikut.
// batas: banyaknya giliran sampai waktunya habis. Sesudah itu yang kartunya paling sedikit menang; kalau seri, lanjut sampai ada yang unggul.
// bawaan: [[pemain, jenis]] yang pasti ada di kartu awalnya. ombak: berapa kartu bukan angka di antara kartu yang dibagikan, lalu di tiap sepuluh kartu berikutnya. Keduanya boleh kosong, dan meja online memang belum memakainya.
export function mulai({ pemain, isi, kartuAwal = 7, benih = 1, jelangkung = null, awal = 0, batas = 0, bawaan = null, ombak = null }) {
  const s = { benih: benih | 0, pemain: pemain.map((p) => ({ id: p.id, jurus: p.jurus || null, terpakai: false, kartu: [], kliwon: false })), tumpukan: [], buang: [], warna: null, arah: 1, giliran: awal, dalang: null, tahap: 'main', barusan: null, utang: 0, kunti: null, kuntiBaru: false, gelap: 0, rawan: null, jelangkung: null, jarakJelangkung: jelangkung, kejutanLama: null, giliranKe: 0, batas, pemenang: null };
  s.tumpukan = kocok(s, buatDek(isi)); if (ombak) s.tumpukan = susunOmbak(s, ombak, pemain.length * kartuAwal);
  for (let n = 0; n < kartuAwal; n++) for (const p of s.pemain) p.kartu.push(s.tumpukan.pop());
  const i = s.tumpukan.findLastIndex((k) => k.jenis === 'angka'); s.buang.push(...s.tumpukan.splice(i, 1)); s.warna = s.buang[0].warna;
  if (jelangkung) s.jelangkung = antara(s, ...jelangkung);
  for (const [i, jenis] of bawaan || []) titipkan(s, i, jenis);
  return s;
}
// Menukar satu kartu angka di tangan pemain i dengan kartu jenis itu dari tumpukan, kalau dia belum punya.
function titipkan(s, i, jenis) { const d = s.pemain[i].kartu, a = d.findIndex((k) => k.jenis === 'angka'), b = s.tumpukan.findIndex((k) => k.jenis === jenis); if (a >= 0 && b >= 0 && !d.some((k) => k.jenis === jenis)) [d[a], s.tumpukan[b]] = [s.tumpukan[b], d[a]]; }
// Isi deknya tetap sama, hanya urutannya yang diatur. ombak[0]: berapa kartu bergambar di antara semua kartu yang dibagikan di awal. Sesudah itu tiap sepuluh kartu dibuka dengan kartu angka dan ditutup dengan kartu bergambar sebanyak angka berikutnya, jadi ramainya datang bergelombang dan makin malam makin sering.
function susunOmbak(s, [dibagi, ...lanjut], bagian) {
  const angka = s.tumpukan.filter((k) => k.jenis === 'angka'), lain = s.tumpukan.filter((k) => k.jenis !== 'angka'), urut = kocok(s, [...angka.splice(0, bagian - dibagi), ...lain.splice(0, dibagi)]);
  for (const n of lanjut) { if (angka.length < 10 - n || lain.length < n) break; const tenang = angka.splice(0, 10 - n), ramai = lain.splice(0, n); urut.push(...tenang.splice(0, Math.ceil(tenang.length / 2)), ...kocok(s, [...tenang, ...ramai])); }
  return [...urut, ...kocok(s, [...angka, ...lain])].reverse();   // kartu diambil dari ujung belakang
}

const atasnya = (s) => s.buang[s.buang.length - 1];
const langkah = (s, i) => (i + s.arah + s.pemain.length) % s.pemain.length;
// Seberapa jauh Mbak Kunti: 4 masih jauh dan ketawanya keras, 1 berarti habis giliran ini dia mengagetkan.
export const tingkatKunti = (sumbu) => (sumbu >= 6 ? 4 : sumbu >= 4 ? 3 : sumbu >= 2 ? 2 : 1);

export function bolehBuang(s, i, k) {
  if (s.utang) return k.jenis in TAMBAH;
  if (!k.warna || k.warna === s.warna) return true;
  if (k.warna === 'merah' && s.kunti?.di === i) return true;
  const a = atasnya(s); return a.jenis === k.jenis && a.angka === k.angka;
}
export const bolehKliwon = (s, i) => { const p = s.pemain[i]; return s.tahap !== 'selesai' && !p.kliwon && (s.rawan === i || (s.giliran === i && s.dalang === null && s.tahap !== 'nengok' && p.kartu.length === 2)); };
export function bolehJurus(s, i) {
  const p = s.pemain[i]; if (!p.jurus || p.terpakai || s.giliran !== i || s.dalang !== null || s.tahap !== 'main') return false;
  return p.jurus === 'lompat' ? s.utang > 0 || s.kunti?.di === i : true;
}
export const bolehJadiSasaran = (s, i, j, apa) => j !== i && j !== s.giliran && !!s.pemain[j] && !(apa === 'nempel' && (s.pemain[j].id === 'kunti' || s.kunti?.di === j));

function ambil(s, ev, i, n, sebab) {
  const p = s.pemain[i], dapat = [];
  while (dapat.length < n) {
    if (!s.tumpukan.length) { if (s.buang.length < 2) break; const a = s.buang.pop(); s.tumpukan = kocok(s, s.buang); s.buang = [a]; ev.push({ e: 'kocok' }); }
    dapat.push(s.tumpukan.pop());
  }
  p.kartu.push(...dapat); if (p.kartu.length > 1) { p.kliwon = false; if (s.rawan === i) s.rawan = null; }
  if (dapat.length) ev.push({ e: 'ambil', siapa: i, kartu: dapat, sebab }); return dapat;
}
// Mbak Kunti pindah ke pemain berikutnya sesudah i yang bisa ditempeli. Kalau tidak ada, dia pergi.
function pindahKunti(s, ev, i, sumbu) {
  let j = langkah(s, i); while (s.pemain[j].id === 'kunti' && j !== i) j = langkah(s, j);
  tempelKunti(s, ev, j === i ? -1 : j, sumbu);
}
function tempelKunti(s, ev, j, sumbu) {
  const dari = s.kunti ? s.kunti.di : -1; s.kunti = j < 0 ? null : { di: j, sumbu: s.kunti ? s.kunti.sumbu : sumbu };
  ev.push({ e: 'kunti', di: j, dari, tingkat: s.kunti ? tingkatKunti(s.kunti.sumbu) : 0 });
}

function munculJelangkung(s, ev) {
  const pilihan = KEJUTAN.filter((k) => k !== s.kejutanLama && (k !== 'sedekah' || s.pemain.some((p) => p.kartu.length > 2)) && (k !== 'gelap' || !s.gelap)), k = pilihan[antara(s, 0, pilihan.length - 1)];
  s.kejutanLama = k; s.jelangkung = antara(s, ...s.jarakJelangkung); const j = { e: 'jelangkung', kejutan: k }; ev.push(j);
  if (k === 'gelap') s.gelap = s.pemain.length + 1;
  if (k === 'oleh') s.pemain.forEach((_, i) => ambil(s, ev, i, 1, 'jelangkung'));
  // Sedekah: satu kartu acak kembali ke tumpukan. Yang kartunya tinggal dua atau kurang tidak ikut, supaya tidak ada yang menang karena ini.
  if (k === 'sedekah') s.pemain.forEach((p, i) => { if (p.kartu.length > 2) { const [q] = p.kartu.splice(antara(s, 0, p.kartu.length - 1), 1); s.tumpukan.splice(antara(s, 0, s.tumpukan.length), 0, q); ev.push({ e: 'sedekah', siapa: i, kartu: q }); } });
  if (k === 'warna') { const w = WARNA.filter((x) => x !== s.warna); s.warna = w[antara(s, 0, w.length - 1)]; j.warna = s.warna; }
  if (k === 'putar') { s.arah *= -1; j.arah = s.arah; }
}

// Menutup giliran ini dan membuka giliran berikutnya.
function majukan(s, ev, { lompati = false, ke = null, dalang = null, diam = false } = {}) {
  if (s.dalang !== null) ev.push({ e: 'sadar', siapa: s.giliran });
  s.tahap = 'main'; s.barusan = null; s.dalang = null; s.giliranKe++;
  // Kalau Mbak Kunti baru saja pindah, dia diam dulu, supaya yang ditempeli sempat mengusirnya.
  if (s.kunti && !diam) {
    const { di } = s.kunti; s.kunti.sumbu--;
    if (s.kunti.sumbu > 0) ev.push({ e: 'hihi', di, tingkat: tingkatKunti(s.kunti.sumbu) });
    else { ev.push({ e: 'kaget', siapa: di }); ambil(s, ev, di, KENA_KUNTI, 'kunti'); tempelKunti(s, ev, -1); }
  }
  let j = ke ?? langkah(s, s.giliran); if (lompati) { ev.push({ e: 'lompat', siapa: j }); j = langkah(s, j); }
  if (s.gelap && !--s.gelap) ev.push({ e: 'terang' });
  if (s.jelangkung !== null) { s.jelangkung--; if (s.jelangkung <= 0 && !s.utang && dalang === null) { const arah = s.arah; munculJelangkung(s, ev); if (s.arah !== arah && ke === null) j = langkah(s, s.giliran); } }
  if (s.batas && s.giliranKe >= s.batas && !s.utang && dalang === null) {
    const paling = Math.min(...s.pemain.map((p) => p.kartu.length)), unggul = s.pemain.flatMap((p, i) => (p.kartu.length === paling ? [i] : []));
    if (unggul.length === 1) { ev.push({ e: 'habis' }); selesai(s, ev, unggul[0]); return; }
  }
  s.giliran = j; s.dalang = dalang; ev.push({ e: 'giliran', siapa: j, dalang });
}
function selesai(s, ev, i) { s.tahap = 'selesai'; s.pemenang = i; s.dalang = null; s.kunti = null; s.rawan = null; ev.push({ e: 'menang', siapa: i }); }

const syarat = (benar, alasan) => { if (!benar) throw new Error('Aksi tidak sah: ' + alasan); };

// siapa: nomor pemain yang bertindak. Waktu kesurupan, yang bertindak adalah dalangnya.
// Aksi: buang { kartu, warna, sasaran }, ambil, lewat, kliwon, pergoki { sasaran }, jurus { sasaran }, nengok { hasil }.
export function lakukan(s, siapa, aksi) {
  const ev = [], i = s.giliran; syarat(s.tahap !== 'selesai', 'permainan sudah selesai');
  if (aksi.jenis === 'kliwon') { syarat(bolehKliwon(s, siapa), 'belum waktunya teriak Kliwon'); s.pemain[siapa].kliwon = true; if (s.rawan === siapa) s.rawan = null; return [{ e: 'kliwon', siapa }]; }
  if (aksi.jenis === 'pergoki') { syarat(s.rawan === aksi.sasaran && siapa !== aksi.sasaran, 'tidak ada yang bisa dipergoki'); const j = s.rawan; s.rawan = null; ev.push({ e: 'pergoki', siapa: j, oleh: siapa }); ambil(s, ev, j, KENA_PERGOKI, 'pergoki'); return ev; }
  if (aksi.jenis === 'nengok') {
    // hasil[i]: { waktu, ngintip }. Yang mengintip ambil 2. Kalau tidak ada, yang paling telat menutup mata yang ambil 2.
    syarat(s.tahap === 'nengok' && aksi.hasil?.length === s.pemain.length, 'lampunya tidak sedang mati'); s.rawan = null;
    const ngintip = aksi.hasil.flatMap((h, j) => (h.ngintip ? [j] : [])), telat = aksi.hasil.reduce((b, h, j) => (h.waktu > aksi.hasil[b].waktu ? j : b), 0), kalah = ngintip.length ? ngintip : [telat];
    ev.push({ e: 'nengokHasil', kalah, ngintip: ngintip.length > 0 }); for (const j of kalah) ambil(s, ev, j, KENA_NENGOK, 'nengok'); const diam = s.kuntiBaru; s.kuntiBaru = false; majukan(s, ev, { diam }); return ev;
  }
  if (aksi.jenis === 'jurus') {
    syarat(bolehJurus(s, siapa), 'jurusnya belum bisa dipakai'); const p = s.pemain[siapa], j = aksi.sasaran; if (['senter', 'nempel', 'nyolong'].includes(p.jurus)) syarat(bolehJadiSasaran(s, siapa, j, p.jurus), 'sasarannya tidak bisa dipilih');
    p.terpakai = true; s.rawan = null; ev.push({ e: 'jurus', siapa, jurus: p.jurus, sasaran: j ?? null });
    if (p.jurus === 'senter') ev.push({ e: 'senter', siapa, sasaran: j, kartu: s.pemain[j].kartu.map((k) => ({ ...k })) });
    if (p.jurus === 'nempel') tempelKunti(s, ev, j, antara(s, 4, 6));
    // Nyolong: kartu terbaik lawan ditukar dengan kartu terjelek sendiri, jadi jumlah kartunya tidak berubah.
    if (p.jurus === 'nyolong') { const q = s.pemain[j], petik = (d, arah) => { const h = (k) => arah * HARGA.indexOf(k.jenis), paling = Math.min(...d.map(h)), calon = d.flatMap((k, n) => (h(k) === paling ? [n] : [])); return calon[antara(s, 0, calon.length - 1)]; }, a = petik(q.kartu, 1), b = petik(p.kartu, -1), dapat = q.kartu[a], beri = p.kartu[b]; q.kartu[a] = beri; p.kartu[b] = dapat; ev.push({ e: 'nyolong', siapa, sasaran: j, dapat, beri }); }
    if (p.jurus === 'gebrak') s.pemain.forEach((_, q) => { if (q !== siapa) ambil(s, ev, q, 1, 'gebrak'); });
    if (p.jurus === 'lompat') { if (s.utang) { ev.push({ e: 'utang', jumlah: s.utang, untuk: langkah(s, i), pindah: true }); majukan(s, ev); } else pindahKunti(s, ev, siapa); }
    return ev;
  }

  // Sisanya hanya untuk yang sedang giliran.
  syarat(siapa === (s.dalang ?? i), 'belum gilirannya'); syarat(s.tahap === 'main' || s.tahap === 'simpan', 'tunggu dulu');
  const p = s.pemain[i]; if (s.rawan !== null && s.rawan !== i) s.rawan = null;
  if (aksi.jenis === 'lewat') { syarat(s.tahap === 'simpan', 'ambil kartu dulu'); ev.push({ e: 'simpan', siapa: i }); majukan(s, ev); return ev; }
  if (aksi.jenis === 'ambil') {
    syarat(s.tahap === 'main', 'sudah ambil kartu');
    if (s.utang) { const n = s.utang; s.utang = 0; ambil(s, ev, i, n, 'utang'); majukan(s, ev); return ev; }
    const [k] = ambil(s, ev, i, 1, 'biasa');
    // Kalau kartu yang baru diambil cocok, boleh langsung dibuang. Yang sedang kesurupan tidak dapat kesempatan ini.
    if (k && s.dalang === null && bolehBuang(s, i, k)) { s.tahap = 'simpan'; s.barusan = k.id; ev.push({ e: 'cocok', siapa: i, kartu: k }); } else majukan(s, ev);
    return ev;
  }

  syarat(aksi.jenis === 'buang', 'jenis aksi tidak dikenal'); const letak = p.kartu.findIndex((k) => k.id === aksi.kartu), k = p.kartu[letak]; syarat(k, 'kartunya tidak ada di tangan'); syarat(s.tahap === 'main' || k.id === s.barusan, 'hanya kartu yang baru diambil');
  if (!bolehBuang(s, i, k)) {
    // Waktu mati lampu, pemain memang tidak tahu angkanya. Salah tebak sama dengan mengambil kartu.
    syarat(s.gelap && k.warna, 'kartunya tidak cocok'); ev.push({ e: 'salah', siapa: i, kartu: k }); const n = s.utang || 1; s.utang = 0; ambil(s, ev, i, n, 'salah'); majukan(s, ev); return ev;
  }
  if (k.jenis === 'kembang' || k.jenis === 'wowo') syarat(WARNA.includes(aksi.warna), 'pilih warnanya');
  if (k.jenis === 'kesurupan') syarat(bolehJadiSasaran(s, siapa, aksi.sasaran), 'pilih siapa yang dirasuki');
  p.kartu.splice(letak, 1); s.buang.push(k); ev.push({ e: 'buang', siapa: i, kartu: k, dalang: s.dalang });
  if (k.warna) s.warna = k.warna; else if (aksi.warna && k.jenis !== 'nengok' && k.jenis !== 'kesurupan') { s.warna = aksi.warna; ev.push({ e: 'warna', warna: s.warna }); }
  if (!p.kartu.length) { selesai(s, ev, i); return ev; }
  if (p.kartu.length === 1) { if (s.dalang !== null) p.kliwon = true; if (!p.kliwon) { s.rawan = i; ev.push({ e: 'rawan', siapa: i }); } }

  if (k.jenis === 'kesasar') { s.arah *= -1; ev.push({ e: 'balik', arah: s.arah }); }
  if (k.jenis in TAMBAH) { s.utang += TAMBAH[k.jenis]; ev.push({ e: 'utang', jumlah: s.utang, untuk: langkah(s, i) }); }
  // Kartu merah mengusir Mbak Kunti. Kartu Mbak Kunti memanggilnya, dari mana pun dia berada.
  let diam = false; if (k.jenis === 'kunti' || (k.warna === 'merah' && s.kunti?.di === i)) { pindahKunti(s, ev, i, antara(s, 5, 9)); diam = true; }
  if (k.jenis === 'nengok') { s.tahap = 'nengok'; s.kuntiBaru = diam; ev.push({ e: 'nengok', oleh: i }); return ev; }
  if (k.jenis === 'kesurupan') { const dalang = siapa, j = aksi.sasaran; if (s.dalang !== null) ev.push({ e: 'sadar', siapa: i }); s.dalang = null; ev.push({ e: 'rasuk', korban: j, dalang }); majukan(s, ev, { ke: j, dalang, diam }); return ev; }
  majukan(s, ev, { lompati: k.jenis === 'poci', diam }); return ev;
}

// Yang boleh dilihat pemain i. Waktu mati lampu, kartu berwarna di tangannya hanya kelihatan warnanya; kartu hitam menyala dalam gelap.
const samarkan = (s, k) => (s.gelap && k.warna ? { id: k.id, warna: k.warna, samar: true } : { ...k });
export function pandangan(s, i) {
  const korban = s.dalang === i ? s.giliran : null, main = korban ?? i, bisaMain = s.tahap !== 'selesai' && s.tahap !== 'nengok' && s.giliran === main && (s.dalang ?? s.giliran) === i;
  // Waktu gelap, yang ditandai cocok hanya yang bisa ia simpulkan sendiri dari warnanya.
  const kelihatan = (k) => !s.gelap || korban !== null || !k.warna || (!s.utang && (k.warna === s.warna || (k.warna === 'merah' && s.kunti?.di === i)));
  const cocok = bisaMain ? s.pemain[main].kartu.filter((k) => (s.tahap === 'main' ? bolehBuang(s, main, k) && kelihatan(k) : k.id === s.barusan)) : [];
  return {
    saya: i, kartu: s.pemain[i].kartu.map((k) => samarkan(s, k)), korban, kartuKorban: korban === null ? null : s.pemain[korban].kartu.map((k) => ({ ...k })),
    pemain: s.pemain.map((p) => ({ id: p.id, jumlah: p.kartu.length, kliwon: p.kliwon })), atas: atasnya(s), warna: s.warna, arah: s.arah, giliran: s.giliran, dalang: s.dalang, tahap: s.tahap, barusan: s.barusan, utang: s.utang,
    kunti: s.kunti && { di: s.kunti.di, tingkat: tingkatKunti(s.kunti.sumbu) }, gelap: s.gelap, rawan: s.rawan, giliranKe: s.giliranKe, batas: s.batas, pemenang: s.pemenang, sisa: s.tumpukan.length,
    bisaMain, cocok: cocok.map((k) => k.id),
    bisaKliwon: bolehKliwon(s, i), jurus: s.pemain[i].jurus, jurusTerpakai: s.pemain[i].terpakai, bisaJurus: bolehJurus(s, i),
  };
}
