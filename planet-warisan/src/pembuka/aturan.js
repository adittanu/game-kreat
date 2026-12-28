// Aturan cerita pembuka: paket nyasar, surat Kakek, bajaj, terbang lewat bulan, mendarat, dan buku catatan. Terpisah dari gambar, 60 langkah sedetik, dan tidak ada yang bisa gagal.
const { min, max, abs, sign } = Math, jepit = (x, a = 0, b = 1) => max(a, min(b, x)); export const LANGKAH = 1 / 60;
/** Satu titik di atas layar untuk tiap adegan. Kunci dan tuas satu adegan, di dalam bajaj. */
export const URUT = [['paket'], ['surat'], ['kunci', 'tuas'], ['terbang'], ['mendarat'], ['buku']];
/** Adegan yang berpindah tempat, jadi layarnya ditutup dulu sebentar. */
export const PINDAH = ['kunci', 'terbang', 'mendarat', 'buku'];
export const ANGKA = {
  lakban: 2.6, buka: 1.35,                 // laju tercepat lakbannya, dan jeda sesudah kardusnya terbuka
  surat: 1.1, ambil: 1.0,                  // suratnya sampai di depan mata, dan jeda sesudah kuncinya diambil
  putar: 1.15, batuk: 0.95, nyala: 1.2,    // putaran kunci dalam radian, jeda tiap mesinnya batuk, dan jeda sesudah menyala
  tuas: 5, lepas: 2.2,                     // laju tuas, dan lamanya terangkat dari gang
  terbang: 13, lambai: 7.4,                // lama terbang, dan kapan Nini Anteh melambai
  jatuh: 0.8, pelan: 2.5, baris: 0.45,     // kapan bajajnya menyentuh tanah, kapan tetangga mulai bicara, dan jeda terpendek antarkalimat
  jepret: 0.9, tempel: 1.0, siap: 1.5,     // foto Hari 1, menempelkannya, dan kapan tombol mulainya muncul
};
/** Bintang di sepanjang jalan: [detik, letak dari -1 sampai 1]. Menyentuhnya hanya berbunyi. */
export const BINTANG = [[1.5, 0], [2.0, -0.2], [2.5, -0.42], [4.5, -0.5], [5.0, -0.22], [5.5, 0.1], [6.0, 0.4], [9.6, 0.42], [10.1, 0.12], [10.6, -0.18], [11.1, 0]];
/** Cangkir kopi yang mengambang di jalur bajajnya. */
export const CANGKIR = { t: 3.5, x: -0.6, lebar: 0.34 };
export const BARIS = 4;

export function mulai(benih = 1, { ulang = false } = {}) {
  return { benih, ulang, langkah: 'paket', t: 0, jeda: 0, kabar: [], kupas: 0, tarikan: 0, terbuka: false, diambil: false, kunci: 0, coba: 0, tunggu: 0, mesin: false, tuas: 0, lepas: false, x: 0, vx: 0, tuju: 0, kena: 0, tumpah: false, jatuh: false, baris: -1, tBaris: 0, jepret: false, tempel: false, selesai: false };
}
const kabar = (k, jenis, isi = {}) => { k.kabar.push({ jenis, ...isi }); }, pindah = (k, langkah) => { k.langkah = langkah; k.t = k.jeda = 0; kabar(k, 'langkah', { langkah }); };
const lewat = (k, t, dt) => k.t >= t && k.t - dt < t;
/** Menunggu sebentar, lalu pindah ke langkah berikutnya. */
const lanjut = (k, dt, langkah) => { if ((k.jeda -= dt) <= 0) pindah(k, langkah); };

/* m: { tarik: letak ujung lakban 0-1, ambil, putar: radian searah jarum jam, pegang, dorong: letak tuas 0-1, geser: arah bajaj -1 sampai 1, ketuk, mulai } */
const ADEGAN = {
  paket(k, m, dt) {
    if (k.terbuka) { k.tarikan = 0; lanjut(k, dt, 'surat'); return; }
    const d = jepit((m.tarik ?? 0) - k.kupas, 0, ANGKA.lakban * dt); k.kupas += d; k.tarikan += (d / dt / ANGKA.lakban - k.tarikan) * min(1, dt * 14); if (k.kupas > 0.97) { k.kupas = 1; k.terbuka = true; k.jeda = ANGKA.buka; kabar(k, 'terbuka'); }
  },
  surat(k, m, dt) { if (lewat(k, 0.05, dt)) kabar(k, 'suratNaik'); if (k.diambil) lanjut(k, dt, 'kunci'); else if (m.ambil && k.t > ANGKA.surat) { k.diambil = true; k.jeda = ANGKA.ambil; kabar(k, 'ambil'); } },
  kunci(k, m, dt) {
    if (lewat(k, 0.55, dt)) kabar(k, 'sobek'); if (k.mesin) { lanjut(k, dt, 'tuas'); return; }
    if (k.tunggu > 0) { k.tunggu -= dt; k.kunci *= 1 - min(1, dt * 7); return; } if (k.t < 0.9) return;
    if (m.pegang) k.kunci = max(0, k.kunci + (m.putar || 0)); else k.kunci *= 1 - min(1, dt * 6);
    if (k.kunci >= ANGKA.putar) { k.kunci = ANGKA.putar; k.coba++; if (k.coba < 3) { k.tunggu = ANGKA.batuk; kabar(k, 'batuk', { ke: k.coba }); } else { k.mesin = true; k.jeda = ANGKA.nyala; kabar(k, 'nyala'); } }
  },
  tuas(k, m, dt) {
    if (k.lepas) { k.tuas = 1; lanjut(k, dt, 'terbang'); return; } const mau = m.dorong ?? 0; k.tuas = jepit(k.tuas + jepit(mau - k.tuas, -ANGKA.tuas * dt, ANGKA.tuas * dt));
    if (k.tuas > 0.93) { k.lepas = true; k.jeda = ANGKA.lepas; kabar(k, 'lepasLandas'); }
  },
  terbang(k, m, dt) {
    if (m.geser !== undefined) k.tuju = jepit(m.geser, -1, 1); k.vx += ((k.tuju - k.x) * 46 - k.vx * 11) * dt; k.x = jepit(k.x + k.vx * dt, -1, 1);
    for (const [t, x] of BINTANG) if (lewat(k, t, dt) && abs(k.x - x) < 0.3) kabar(k, 'bintang', { x, t, ke: k.kena++ }); if (lewat(k, CANGKIR.t, dt) && abs(k.x - CANGKIR.x) < CANGKIR.lebar) { k.tumpah = true; k.vx += 1.6 * (sign(k.x - CANGKIR.x) || 1); kabar(k, 'tumpah'); }
    if (lewat(k, ANGKA.lambai, dt)) kabar(k, 'lambai'); if (k.t >= ANGKA.terbang) pindah(k, 'mendarat');
  },
  mendarat(k, m, dt) {
    if (lewat(k, ANGKA.jatuh, dt)) { k.jatuh = true; kabar(k, 'jatuh'); } if (lewat(k, 1.45, dt)) kabar(k, 'lempar'); if (lewat(k, 2.0, dt)) kabar(k, 'plak'); if (lewat(k, ANGKA.pelan, dt)) bicara(k);
    if (k.jepret) { lanjut(k, dt, 'buku'); return; } k.tBaris += dt; if (k.baris >= 0 && m.ketuk && k.tBaris > ANGKA.baris) { if (k.baris < BARIS - 1) bicara(k); else { k.jepret = true; k.jeda = ANGKA.jepret; kabar(k, 'jepret'); } }
  },
  buku(k, m, dt) { if (lewat(k, ANGKA.tempel, dt)) { k.tempel = true; kabar(k, 'tempel'); } if (m.mulai && k.t > ANGKA.siap && !k.selesai) { k.selesai = true; kabar(k, 'selesai'); } },
};
const bicara = (k) => { k.baris++; k.tBaris = 0; kabar(k, 'bicara', { baris: k.baris }); };
export function maju(k, m, dt = LANGKAH) { k.t += dt; ADEGAN[k.langkah](k, m || {}, dt); }
/** Yang harus dilakukan pemain sekarang, atau kosong kalau tinggal menonton. */
export function saran(k) {
  if (k.langkah === 'paket') return k.terbuka ? '' : 'lakban'; if (k.langkah === 'surat') return k.diambil || k.t < ANGKA.surat + 0.9 ? '' : 'ambil'; if (k.langkah === 'kunci') return k.mesin || k.t < 0.9 ? '' : k.coba ? 'putarLagi' : 'putar';
  if (k.langkah === 'tuas') return k.lepas ? '' : 'dorong'; if (k.langkah === 'terbang') return k.t < 5.5 ? 'belok' : ''; if (k.langkah === 'mendarat') return k.baris >= 0 && !k.jepret ? 'lanjut' : ''; return '';
}
export const hasil = (k) => ({ tamat: k.selesai });
/** Melakukan yang diminta tanpa jari: dipakai waktu Spasi ditahan, dan oleh tes. */
export function bantu(k) {
  const m = {}; if (k.langkah === 'paket') m.tarik = min(1, k.kupas + 0.02); if (k.langkah === 'surat') m.ambil = saran(k) === 'ambil'; if (k.langkah === 'kunci') { m.pegang = true; m.putar = 0.045; } if (k.langkah === 'tuas') m.dorong = min(1, k.t * 1.6);
  if (k.langkah === 'terbang') { const b = BINTANG.find(([t]) => t > k.t); m.geser = b ? b[1] : 0; } if (k.langkah === 'mendarat') m.ketuk = k.tBaris > 1.4; if (k.langkah === 'buku') m.mulai = k.t > ANGKA.siap + 0.6; return m;
}
