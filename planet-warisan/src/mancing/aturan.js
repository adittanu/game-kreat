// Aturan mancing di danau, terpisah dari gambar. maju() dipanggil 60 kali sedetik, sama seperti aturan planetnya.
// Ukurannya satuan dermaga: ujung dermaga di z = 0, airnya ke arah z negatif, permukaan air di y = 0.
const { sin, cos, PI, min, max, hypot, abs, atan2 } = Math, jepit = (x, a, b) => max(a, min(b, x));
export const LANGKAH = 1 / 60;
export const URUT = [['umpan'], ['lempar'], ['tunggu'], ['tarik'], ['serok']];
export const UMPAN = ['cacing', 'lumut', 'jangkrik'];

/* Semua angka mancing. Setelah mengubahnya: node tools/tes-mancing.mjs */
export const AIR = { x: 1.75, dekat: -0.9, jauh: -4.4 };                              // tempat ikannya berenang
export const LEMPAR = { min: 0.12, dekat: -0.75, panjang: 3.5, lebar: 1.75, terbang: 0.7, kaget: 0.3 };
/** cm: panjang terpendek dan terpanjang. kuat: seberapa keras melawan. suka: cacing, lumut, jangkrik. siang dan malam: seberapa sering muncul. sigap: detik untuk menyentak. */
export const JENIS = {
  mujair: { cm: [12, 24], kuat: 0.55, suka: [0.9, 0.7, 0.3], siang: 3, malam: 1.6, sigap: 1.15 },
  nila: { cm: [16, 32], kuat: 0.72, suka: [0.5, 1, 0.3], siang: 2.6, malam: 1.2, sigap: 1.05 },
  lele: { cm: [20, 48], kuat: 0.88, suka: [1, 0.1, 0.6], siang: 0.9, malam: 5, sigap: 1 },
  gurame: { cm: [25, 55], kuat: 1, suka: [0.25, 1, 0.2], siang: 1.3, malam: 0.6, sigap: 1 },
  gabus: { cm: [28, 62], kuat: 1.15, suka: [0.35, 0.05, 1], siang: 1.3, malam: 1.4, sigap: 0.85 },
  mas: { cm: [38, 75], kuat: 1.35, suka: [0.85, 0.6, 0.4], siang: 0.5, malam: 0.2, sigap: 0.8 },
  sandal: { cm: [26, 26], kuat: 0.2, suka: [0.6, 0.6, 0.6], siang: 0, malam: 0, sigap: 1.4 },
};
export const PELUANG = { sandal: 0.14, banyak: 5 };
export const TARIK = {
  nyaman: 11, ikut: 4.5,                                                              // radian sedetik yang nyaman buat jari, dan seberapa cepat senarnya bereaksi
  pas: [0.3, 0.88], puncak: 1.25, aus: 2.3, longgar: 0.27,                            // di atas pas senarnya aus, di bawahnya kailnya longgar
  gulung: 0.8, tenang: [1.7, 2.9], lari: [1.1, 1.8], ancang: 0.5, habis: 0.2,
};
export const SEROK = { r: 0.36, luput: 3 };
export const BINTANG = [0.5, 0.82];

const acak = (k) => { k.benih = (k.benih * 16807) % 2147483647; return (k.benih - 1) / 2147483646; }, antara = (k, a, b) => a + (b - a) * acak(k);
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); };
const ke = (k, langkah) => { k.langkah = langkah; k.lama = 0; k.beres = 0; kabar(k, 'langkah', { langkah }); };

/** bekal: { terang: 0 sampai 1, baru: belum pernah dapat ikan, rekor: { jenis: cm terpanjang }, senar dan panjang: dari tingkat jorannya, lihat TINGKAT di angka.js }. Yang baru pertama kali kebagian ikan kecil di dekat dermaga dan waktu menyentak yang lebih panjang. */
export function mulai(benih = 7, { terang = 1, baru = false, rekor = {}, senar = 1, panjang = 1 } = {}) {
  const k = { benih: (benih * 7919) % 2147483646 + 1, langkah: 'umpan', lama: 0, beres: 0, t: 0, selesai: false, kabar: [], baru, rekor, senar, umpan: -1,
    ikan: [], teratai: [], bidik: null, apung: { x: 0, z: -1.6 }, terbang: -1, tuju: null,
    calon: -1, cium: 0, jeda: 0, sambar: -1, sepi: 0, cek: 0, goyang: 0,
    kail: -1, d: 0, x: 0, arah: 1, fase: 'tenang', sisa: 0, tenaga: 1, tegang: 0, aus: 0, longgar: 0, putar: 0, gulungan: 0, joran: 0,
    serok: null, luput: 0, gagal: '', catatan: { lama: 0, tepat: 0, ausPuncak: 0, luput: 0, kaget: 0, lari: 0, lawan: 0 } };
  // Teratai di kiri dan kanan. Kail yang jatuh di sana nyangkut.
  for (let i = 0; i < 3; i++) k.teratai.push({ x: (i % 2 ? -1 : 1) * antara(k, 0.85, 1.5), z: -1.7 - i * 0.95 - antara(k, 0, 0.35), r: antara(k, 0.26, 0.36) });
  const nama = Object.keys(JENIS), bobot = nama.map((n) => JENIS[n].malam + (JENIS[n].siang - JENIS[n].malam) * terang), semua = bobot.reduce((a, b) => a + b, 0), sandal = !baru && acak(k) < PELUANG.sandal;
  for (let i = 0; i < PELUANG.banyak; i++) {
    let r = acak(k) * semua, j = 0; while (r > bobot[j] && j < nama.length - 1) r -= bobot[j++]; const n = baru && i < 3 ? 'mujair' : sandal && i === 2 ? 'sandal' : nama[j], [a, b] = JENIS[n].cm, u = (acak(k) + acak(k)) / 2;
    k.ikan.push({ j: n, cm: Math.round((a + (b - a) * u) * (n === 'sandal' ? 1 : panjang)), x: antara(k, -1.4, 1.4), z: baru && i < 2 ? antara(k, -1.6, -2.4) : rumah(Math.round(a + (b - a) * u)) + antara(k, -0.7, 0.7), arah: antara(k, 0, 2 * PI), laju: 0, tx: 0, tz: -2, ganti: 0, takut: 0, ayun: antara(k, 0, 6) });
  }
  return k;
}

/** Ikan kecil bermain di dekat dermaga, yang besar lebih ke tengah. Jadi lemparan yang jauh ada gunanya. */
const rumah = (cm) => -1.5 - 2.5 * jepit((cm - 14) / 44, 0, 1);
/* Ikan yang belum terpancing: berkeliling, menghindari teratai, dan kabur kalau kaget. */
function renang(k, q, i, dt) {
  const lamban = q.j === 'sandal'; q.takut = max(0, q.takut - dt); q.ganti -= dt; let laju = lamban ? 0.07 : 0.32;
  if (i === k.calon) { const dx = q.x - k.apung.x, dz = q.z - k.apung.z, d = hypot(dx, dz) || 1, henti = 0.16 + q.cm * 0.0042; q.tx = k.apung.x + (dx / d) * henti; q.tz = k.apung.z + (dz / d) * henti; laju = lamban ? 0.55 : 0.85 + k.goyang * 0.5; }
  else if (q.takut > 0) laju = 1.9; else if (q.ganti <= 0) { q.ganti = antara(k, 1.8, 4.2); q.tx = antara(k, -AIR.x, AIR.x); q.tz = jepit(rumah(q.cm) + antara(k, -0.9, 0.9), AIR.jauh, AIR.dekat - 0.2); }
  const dx = q.tx - q.x, dz = q.tz - q.z, d = hypot(dx, dz), mau = d < 0.05 ? 0 : min(laju, d * 2.6), a = i === k.calon && d < 0.25 ? atan2(k.apung.x - q.x, k.apung.z - q.z) : atan2(dx, dz); let e = a - q.arah; e = atan2(sin(e), cos(e)); q.arah += e * min(1, dt * (q.takut > 0 ? 9 : 3.4)); q.laju += (mau - q.laju) * min(1, dt * 4);
  if (d > 0.03) { const g = min(d, q.laju * dt); q.x += (dx / d) * g; q.z += (dz / d) * g; } q.x = jepit(q.x, -AIR.x, AIR.x); q.z = jepit(q.z, AIR.jauh, AIR.dekat); q.ayun += dt * (2.5 + q.laju * 9);
  if (!lamban) for (const t of k.teratai) { const x = q.x - t.x, z = q.z - t.z, h = hypot(x, z) || 1; if (h < t.r * 0.6) { q.x += (x / h) * dt * 0.5; q.z += (z / h) * dt * 0.5; } }
}
function kagetkan(q, dari, lama = 3.2) { if (q.j === 'sandal') return; const x = q.x - dari.x, z = q.z - dari.z, d = hypot(x, z) || 1; q.takut = lama; q.ganti = lama; q.tx = jepit(q.x + (x / d) * 1.8, -AIR.x, AIR.x); q.tz = jepit(q.z + (z / d) * 1.8, AIR.jauh, AIR.dekat); }
const suka = (k, q) => JENIS[q.j].suka[max(0, k.umpan)];
const sigap = (k, q) => JENIS[q.j].sigap + (k.baru ? 0.6 : 0);

/** Hasil akhirnya. bintang 0 berarti lepas. kata: yang bagus dan yang bisa diperbaiki. */
export function hasil(k) {
  const q = k.ikan[k.kail]; if (k.gagal || !q) return { bintang: 0, kata: [k.gagal || 'lepas'], jenis: q?.j || null, cm: q?.cm || 0 };
  if (q.j === 'sandal') return { bintang: 1, nilai: 0, kata: ['sandal'], jenis: q.j, cm: q.cm };
  const [a, b] = JENIS[q.j].cm, besar = (q.cm - a) / (b - a), c = k.catatan, cekatan = 0.4 * c.tepat + 0.35 * (1 - min(1, c.ausPuncak)) + 0.25 * max(0, 1 - c.luput * 0.5), nilai = 0.45 * min(1, besar * 1.25) + 0.55 * cekatan, kata = [];
  if (c.ausPuncak > 0.7) kata.push('nyaris'); if (c.luput > 0) kata.push('luput'); if (besar > 0.75) kata.push('raksasa'); if (c.tepat < 0.3) kata.push('telat'); if (besar < 0.22) kata.push('kecil'); if (!kata.length) kata.push(c.lawan > 1.2 ? 'lawan' : 'pas');
  return { bintang: nilai >= BINTANG[1] ? 3 : nilai >= BINTANG[0] ? 2 : 1, nilai, kata, jenis: q.j, cm: q.cm };
}

/** Yang perlu dikatakan ke pemain sekarang. Dipakai untuk petunjuk di layar dan oleh pemancing tiruan. */
export function saran(k) {
  const l = k.langkah; if (l === 'umpan') return 'pasang'; if (l === 'lempar') return k.terbang >= 0 ? 'terbang' : k.bidik && k.bidik.kuat > LEMPAR.min ? 'lepaskan' : 'lempar';
  if (l === 'tunggu') return k.sambar >= 0 ? 'sentak' : k.calon >= 0 && k.cium < 9 && k.dekat ? 'sabar' : k.lama > 2.6 && k.calon < 0 ? 'pancing' : 'tunggu';
  if (l === 'tarik') return k.fase === 'lari' ? (k.putar > 3 ? 'berhenti' : k.arah > 0 ? 'lawanKiri' : 'lawanKanan') : 'gulung'; return 'serok';
}

/* Satu langkah. m: hanya isi yang perlu.
   pasang: nomor umpan yang ditaruh di kail. bidik: { kuat: 0 sampai 1, miring: -1 sampai 1 } selama jarinya menarik. lempar: jarinya dilepas. goyang: 0 sampai 1. sentak: kuatnya sentilan.
   gulung: putaran jari di gulungan, dalam radian. joran: -1 sampai 1. serok: { x, z } serokan yang sedang dipegang, dan hilang waktu diangkat. */
export function maju(k, m = {}, dt = LANGKAH) {
  if (k.selesai) return; k.t += dt; k.lama += dt; k.catatan.lama += dt; const l = k.langkah;
  if (l !== 'serok') k.ikan.forEach((q, i) => { if (i !== k.kail) renang(k, q, i, dt); });

  if (l === 'umpan') { if (m.pasang >= 0 && m.pasang < UMPAN.length && !k.beres) { k.umpan = m.pasang; k.beres = 1e-6; kabar(k, 'pasangUmpan', { i: k.umpan }); } if (k.beres && (k.beres += dt) > 0.75) ke(k, 'lempar'); }

  if (l === 'lempar') {
    if (k.terbang < 0) {
      if (m.bidik) { if (!k.bidik && m.bidik.kuat > LEMPAR.min) kabar(k, 'tarikJoran'); if (k.bidik || m.bidik.kuat > LEMPAR.min) k.bidik = { kuat: jepit(m.bidik.kuat, 0, 1), miring: jepit(m.bidik.miring, -1, 1) }; }
      if (m.lempar && k.bidik) { if (k.bidik.kuat > LEMPAR.min) { k.tuju = jatuhDi(k.bidik); k.terbang = 0; kabar(k, 'lemparKail', { kuat: k.bidik.kuat }); } k.bidik = null; } else if (!m.bidik) k.bidik = null;
    } else if ((k.terbang += dt / LEMPAR.terbang) >= 1) {
      k.terbang = -1; Object.assign(k.apung, k.tuju); const nyangkut = k.teratai.some((t) => hypot(t.x - k.apung.x, t.z - k.apung.z) < t.r + 0.03);
      if (nyangkut) { kabar(k, 'nyangkut', { ...k.apung }); k.lama = 0; } else { kabar(k, 'plung', { ...k.apung }); for (const q of k.ikan) if (hypot(q.x - k.apung.x, q.z - k.apung.z) < LEMPAR.kaget) { kagetkan(q, k.apung, 1.6); k.catatan.kaget++; } Object.assign(k, { calon: -1, sambar: -1, sepi: 0, cek: 0, cium: 0, dekat: false, goyang: 0 }); ke(k, 'tunggu'); }
    }
  }

  if (l === 'tunggu') {
    k.goyang += ((m.goyang ? min(1, m.goyang) : 0) - k.goyang) * min(1, dt * 5); const q = k.ikan[k.calon];
    if (k.beres) { if ((k.beres += dt) > 0.8) { k.umpan = -1; ke(k, 'umpan'); } }
    else if (m.sentak > 0 && k.jedaSentak <= 0) {
      k.jedaSentak = 0.5; if (q && k.sambar >= 0) { const w = sigap(k, q); k.catatan.tepat = jepit(1.15 - k.sambar / w, 0, 1); k.kail = k.calon; Object.assign(k, { d: -k.apung.z, x: k.apung.x, tenaga: 1, tegang: 0.5, aus: 0, longgar: 0, putar: 0, fase: 'tenang', sisa: q.j === 'sandal' ? 99 : 0.9, joran: 0 }); kabar(k, 'kena', { j: q.j, cm: q.cm }); ke(k, 'tarik'); }
      else if (q && k.dekat) { kagetkan(q, k.apung); k.calon = -1; k.dekat = false; k.sepi = 0.5; k.catatan.kaget++; kabar(k, 'kecepatan'); } else kabar(k, 'sentakKosong');
    } else if (!q) {
      // Makin lama sepi, makin tidak pilih-pilih, jadi menunggunya tidak pernah lebih dari beberapa detik.
      k.sepi += dt * (1 + k.goyang * 1.2); if ((k.cek -= dt) <= 0 && k.lama > 0.7) { k.cek = 0.35; let b = -1, nilai = max(0.03, 0.6 - k.sepi * 0.13); k.ikan.forEach((c, i) => { if (c.takut > 0) return; const e = (suka(k, c) * antara(k, 0.7, 1.15)) / (0.55 + hypot(c.x - k.apung.x, c.z - k.apung.z)); if (e > nilai) { nilai = e; b = i; } }); if (b >= 0) { k.calon = b; k.dekat = false; k.cium = k.ikan[b].j === 'sandal' ? 0 : 1 + Math.floor(acak(k) * 2.6); k.jeda = antara(k, 0.35, 0.8); k.sambar = -1; } }
    } else if (k.sambar < 0) {
      const d = hypot(q.x - k.apung.x, q.z - k.apung.z); if (!k.dekat && d < 0.24 + q.cm * 0.0042) k.dekat = true; if (k.dekat && (k.jeda -= dt) <= 0) { if (k.cium-- > 0) { k.jeda = antara(k, 0.5, 1.15); kabar(k, 'cium', { x: k.apung.x, z: k.apung.z }); } else { k.sambar = 0; kabar(k, 'sambar', { j: q.j, cm: q.cm }); } }
    } else if ((k.sambar += dt) > sigap(k, q)) { k.sambar = -1; kagetkan(q, k.apung, 2); k.calon = -1; k.dekat = false; k.beres = 1e-6; kabar(k, 'umpanHabis'); }
    k.jedaSentak = max(0, (k.jedaSentak || 0) - dt);
  }

  if (l === 'tarik') lawan(k, m, dt);

  if (l === 'serok') {
    const q = k.ikan[k.kail], gesit = 0.6 + JENIS[q.j].kuat * 0.5, t = k.lama; k.x = sin(t * 1.25 * gesit + k.awalX) * 0.62 + sin(t * 2.9) * 0.1; k.d = 0.78 + cos(t * 1.7 * gesit) * 0.2; q.x = k.x; q.z = -k.d; q.arah = atan2(cos(t * 1.25 * gesit + k.awalX), 0.25 * sin(t)); q.ayun += dt * 13;
    if (k.beres) { if ((k.beres += dt) > 0.75) { k.selesai = true; kabar(k, 'selesai'); } }
    else if (m.serok) { const x = jepit(m.serok.x, -1.3, 1.3), z = jepit(m.serok.z, -1.7, -0.1); if (!k.serok) { k.serok = { x, z }; kabar(k, 'celup'); } const g = min(1, dt * 14); k.serok.x += (x - k.serok.x) * g; k.serok.z += (z - k.serok.z) * g; }
    else if (k.serok) { const kena = hypot(k.serok.x - k.x, k.serok.z + k.d) < SEROK.r; if (kena) { k.beres = 1e-6; kabar(k, 'terserok', { j: q.j, cm: q.cm }); } else { k.serok = null; k.luput++; k.catatan.luput++; kabar(k, 'luput'); if (k.luput >= SEROK.luput) { k.luput = 0; Object.assign(k, { d: 1.7, tenaga: 0.34, tegang: 0.5, aus: min(k.aus, 0.4), longgar: 0, fase: 'tenang', sisa: q.j === 'sandal' ? 99 : 0.5, putar: 0 }); kabar(k, 'kabur'); ke(k, 'tarik'); } } }
  }
}
/** Tempat jatuhnya kail untuk tarikan sekian. */
export const jatuhDi = ({ kuat, miring }) => ({ x: miring * LEMPAR.lebar, z: LEMPAR.dekat - ((kuat - LEMPAR.min) / (1 - LEMPAR.min)) * LEMPAR.panjang });

/* Tarik-menarik. Waktu ikannya tenang, gulung. Waktu dia lari, berhenti menggulung dan miringkan jorannya ke arah sebaliknya. */
function lawan(k, m, dt) {
  const q = k.ikan[k.kail], K = JENIS[q.j].kuat, c = k.catatan, putar = abs(m.gulung || 0) / dt; k.putar += (min(18, putar) - k.putar) * min(1, dt * 7); k.gulungan += k.putar * dt; k.joran += (jepit(m.joran || 0, -1, 1) - k.joran) * min(1, dt * 9);
  const G = min(1.4, k.putar / TARIK.nyaman), searah = k.joran * k.arah, lari = k.fase === 'lari', menahan = lari && searah < -0.3;
  if ((k.sisa -= dt) <= 0) {
    if (lari) { k.fase = 'tenang'; k.sisa = antara(k, ...TARIK.tenang) * (1.25 - 0.35 * k.tenaga); if (k.tenaga < TARIK.habis) { k.sisa = 99; kabar(k, 'capek'); } }
    else if (k.fase === 'ancang') { k.fase = 'lari'; k.sisa = antara(k, ...TARIK.lari) * (0.75 + 0.3 * K); c.lari++; kabar(k, 'lari', { arah: k.arah, lompat: acak(k) < 0.55 }); }
    else { k.fase = 'ancang'; k.sisa = TARIK.ancang; k.arah = k.x > 0.8 ? -1 : k.x < -0.8 ? 1 : acak(k) < 0.5 ? -1 : 1; kabar(k, 'ancang', { arah: k.arah }); }
  }
  const mau = lari ? 0.5 + 0.21 * K + 0.45 * G + 0.15 * searah : 0.16 + 0.42 * G + 0.1 * K; k.tegang += (mau - k.tegang) * min(1, dt * TARIK.ikut);
  const [kendur, kencang] = TARIK.pas, dulu = k.aus; if (k.tegang > kencang) k.aus += (k.tegang - kencang) * TARIK.aus * k.senar * dt; else k.aus = max(0, k.aus - 0.11 * dt); c.ausPuncak = max(c.ausPuncak, k.aus); if (dulu < 0.5 && k.aus >= 0.5) kabar(k, 'hampirPutus');
  if (k.tegang < kendur && k.lama > 1.2) k.longgar += TARIK.longgar * k.senar * dt; else k.longgar = max(0, k.longgar - 0.5 * dt);
  if (lari) { k.d += (0.4 + 0.32 * K) * (menahan ? 0.35 : 1) * (0.5 + 0.5 * k.tenaga) * dt; k.x += k.arah * 0.95 * (menahan ? 0.4 : 1) * dt; k.tenaga -= ((menahan ? 0.36 : 0.13) / K) * dt; if (menahan) c.lawan += dt; } else { k.d -= G * TARIK.gulung * (1 - 0.32 * k.tenaga) * dt; k.x += (0 - k.x) * min(1, dt * 0.6 * G); k.tenaga -= (0.035 * G * dt) / K; }
  k.tenaga = max(0, k.tenaga); k.x = jepit(k.x, -1.6, 1.6); k.d = min(4.5, k.d); q.x = k.x; q.z = -k.d; const a = lari ? atan2(k.arah * 0.9, -0.5) : atan2(-k.x * 0.3, 1); let e = a - q.arah; e = atan2(sin(e), cos(e)); q.arah += e * min(1, dt * 7); q.ayun += dt * (lari ? 20 : 9); q.laju = lari ? 1 : 0.4;
  if (k.aus >= 1) return gagal(k, 'putus'); if (k.longgar >= 1) return gagal(k, 'lepas');
  if (k.d <= 0.85) { if (k.tenaga > 0.42 && !k.sentakAkhir && q.j !== 'sandal') { k.sentakAkhir = true; k.fase = 'ancang'; k.sisa = 0.25; k.d = 0.86; kabar(k, 'ancang', { arah: k.arah }); } else if (!lari && k.fase !== 'ancang') { k.awalX = Math.asin(jepit(k.x / 0.62, -1, 1)); kabar(k, 'sampai'); ke(k, 'serok'); } else k.d = 0.86; }
}
function gagal(k, apa) { k.gagal = apa; k.selesai = true; kabar(k, apa === 'putus' ? 'senarPutus' : 'ikanLepas'); kabar(k, 'selesai'); }
