// Aturan main, terpisah dari tampilan. Keadaannya objek biasa yang bisa disimpan sebagai JSON.
//   s = baru('sandal', arah, benih)   mulai memburu satu monster
//   maju(s, masuk)                    satu langkah 1/60 detik, mengembalikan daftar kejadian
// masuk: arah [x, y, z] arah pandang HP, putar kecepatan putar HP (derajat sedetik), gelap 0 sampai 1,
//        benda (hanya waktu ada hasil baru dari kamera: { nama, yakin, arah, lebar, tinggi }, ukurannya dalam radian),
//        tekan (jari sedang menempel), ketuk (jari baru menempel), tarikan (panjang sapuan ke bawah, 1 berarti sepertiga layar)
import { LANGKAH as D, TINGGI_HP, SANDAL, KOREK, KAUS, KALENG, BENDA } from './angka.js';
const RAD = Math.PI / 180, jepit = (v, a, b) => Math.min(b, Math.max(a, v)), mirip = (a, b, k) => a + (b - a) * k;
const acak = (s) => ((s.benih = (s.benih * 16807) % 2147483647) - 1) / 2147483646, antara = (s, a, b) => a + (b - a) * acak(s);
export const JENIS = ['sandal', 'korek', 'kaus'];
/** Arah mendatar: 0 lurus ke depan (-Z), positif ke kanan. */
export const azimut = (v) => Math.atan2(v[0], -v[2]);
export const letak = (az, r, y = 0) => [Math.sin(az) * r, y, -Math.cos(az) * r];
export const selisih = (a, b) => { const d = (a - b) % (Math.PI * 2); return d > Math.PI ? d - Math.PI * 2 : d < -Math.PI ? d + Math.PI * 2 : d; };
/** Sudut antara arah pandang dan sebuah titik, dalam derajat. badan: tinggi tengah badannya dari titik itu. */
export function sudut(arah, p, badan = 0.24) { const x = p[0], y = p[1] + badan - TINGGI_HP, z = p[2], n = Math.hypot(x, y, z) || 1; return Math.acos(jepit((arah[0] * x + arah[1] * y + arah[2] * z) / n, -1, 1)) / RAD; }

/** benda: true kalau kameranya bisa mengenali benda, jadi monsternya mulai dari balik benda asli. */
export function baru(jenis, arah = [0, 0, -1], benih = 7, benda = false) {
  const s = { jenis, benih: (Math.abs(Math.floor(benih)) % 2147483646) + 1, tahap: 'cari', t: 0, waktu: 0, p: [0, 0, 0], hadap: 0, laju: 0, isi: 0, rengginang: KALENG.rengginang, gagal: 0, pusat: azimut(arah) };
  for (let i = 0; i < 3; i++) acak(s);
  const sisi = acak(s) < 0.5 ? -1 : 1;
  if (jenis === 'sandal') Object.assign(s, { az: s.pusat + sisi * 42 * RAD, r: 2, vaz: 0, tuju: -sisi, tBelok: 1.2, luar: 0, y: 0, vy: 0, tonggak: 0 });
  if (jenis === 'korek') Object.assign(s, { az: s.pusat + sisi * 34 * RAD, r: KOREK.jauh, takut: 0, tenang: KOREK.tenang, dor: false, diam: 0, napas: 0 });
  if (jenis === 'kaus') Object.assign(s, { az: s.pusat, r: 1.5, lama: 0, silau: 0, arahGelap: null, tonggak: 0, mode: 'gelap' });
  s.p = letak(s.az ?? s.pusat, s.r, 0); s.hadap = s.az; if (benda && BENDA.suka[jenis].length) Object.assign(s, { tahap: 'benda', mode: 'mencari', cocok: 0, sepi: 0, tCeletuk: 1.5, sembunyi: null }); return s;
}

const pindah = (s, tahap) => { s.tahap = tahap; s.t = 0; };
function keKaleng(s, arah, k) {
  // Kalengnya ada di tangan pemain, jadi monsternya berdiri di depan arah yang sedang dilihat.
  s.isi = 1; s.ke = 0; s.mode = KALENG.urutan[s.jenis][0][0]; s.tm = 0; s.kunci = 0; s.dari = [...s.p]; s.tujuan = letak(azimut(arah), 1.55, 0); s.tahanan = 0; s.tGedor = 0; pindah(s, 'kaleng'); k.push({ j: 'kaleng' });
}

// Mencari benda asli yang disukai monsternya. Setelah cukup yakin, monsternya mengintip dari balik benda itu lalu melompat keluar.
function benda(s, m, k) {
  const A = BENDA, b = m.benda;
  if (s.mode === 'mencari') {
    s.sepi += D; s.tCeletuk -= D; if (s.sepi > A.lupa) s.cocok = 0; if (s.t > A.lewati && !s.bolehLewat) { s.bolehLewat = true; k.push({ j: 'bolehLewat' }); }
    if (b && b.yakin >= A.yakin) {
      if (A.suka[s.jenis].includes(b.nama)) { const c = s.sembunyi, sama = c && s.cocok > 0 && c.nama === b.nama && c.arah[0] * b.arah[0] + c.arah[1] * b.arah[1] + c.arah[2] * b.arah[2] > Math.cos(A.geser * RAD); s.cocok = sama ? s.cocok + 1 : 1; s.sepi = 0; s.sembunyi = { nama: b.nama, arah: [...b.arah], lebar: b.lebar, tinggi: b.tinggi }; if (s.cocok === 1) k.push({ j: 'curiga', nama: b.nama }); if (s.cocok >= A.cocok) { s.mode = 'gemerisik'; s.tm = 0; k.push({ j: 'benda', nama: b.nama }); } }
      else if (s.tCeletuk <= 0 && s.cocok === 0 && b.yakin >= A.yakinLain) { s.tCeletuk = A.celetuk; k.push({ j: 'bendaLain', nama: b.nama }); }
    } return;
  }
  s.tm += D; if (s.mode === 'gemerisik') { if (s.tm > A.gemerisik) { s.mode = 'ngintip'; s.tm = 0; k.push({ j: 'ngintip' }); } return; }
  if (s.tm < A.ngintip) return; s.mode = undefined; const az = azimut(s.sembunyi.arah); Object.assign(s, { az, pusat: az }); if (s.jenis === 'sandal') Object.assign(s, { r: 2, y: 0.5, vy: 1.8, tBelok: 1.4 }); if (s.jenis === 'korek') s.r = KOREK.jauh * 0.9;
  s.p = letak(s.az, s.r, s.y || 0); pindah(s, 'kejar'); k.push({ j: 'keluar' });
}
/** Tidak punya bendanya: monsternya keluar dari mana saja. */
export function lewati(s) { if (s.tahap === 'benda') { s.mode = undefined; pindah(s, 'cari'); } }

const KEJAR = {
  sandal(s, m, k) {
    const A = SANDAL, dalam = sudut(m.arah, s.p) < A.cincin;
    if (s.tahap === 'cari') { if (sudut(m.arah, s.p) < A.cincin * 1.5 || s.t > 14) { pindah(s, 'kejar'); k.push({ j: 'lihat' }); } }
    else {
      s.luar = dalam ? 0 : s.luar + D; if (dalam) s.isi += D / A.lama; else if (s.luar > A.maaf) s.isi = Math.max(0, s.isi - D / A.surut);
      const n = Math.floor(s.isi * 3); if (n > s.tonggak && n < 3) { s.tonggak = n; k.push({ j: 'hampir', n }); s.tBelok = 0; if (s.y <= 0) { s.vy = 2.6; k.push({ j: 'lompat' }); } }
      if (s.isi >= 1) { s.y = 0; s.laju = 0; k.push({ j: 'capek' }); return true; }
    }
    // Larinya bolak-balik di depan pemain. Makin terisi makin ngebut, lalu melambat waktu hampir capek.
    const semangat = s.tahap === 'cari' ? 0 : Math.sin(Math.min(1, s.isi * 1.25) * Math.PI * 0.75), v = mirip(A.laju[0], A.laju[1], Math.max(0, semangat)) * RAD * (s.isi > 0.85 ? 0.7 : 1);
    s.tBelok -= D; const jauh = selisih(s.az, s.pusat) / RAD;
    if (Math.abs(jauh) > A.batas && Math.sign(jauh) === s.tuju) { s.tuju = -s.tuju; s.tBelok = antara(s, ...A.belok); k.push({ j: 'belok' }); }
    else if (s.tBelok <= 0) { const lama = s.tuju; s.tuju = acak(s) < 0.62 ? -s.tuju : s.tuju; s.tBelok = antara(s, ...A.belok) * (1 - s.isi * 0.35); s.rTuju = antara(s, ...A.jarak); if (lama !== s.tuju) k.push({ j: 'belok' }); else if (s.tahap === 'kejar' && acak(s) < A.lompat && s.y <= 0) { s.vy = 2.3; k.push({ j: 'lompat' }); } }
    s.vaz = mirip(s.vaz, v * s.tuju, 1 - Math.exp(-D * 5)); s.az += s.vaz * D; s.r = mirip(s.r, s.rTuju ?? 2, 1 - Math.exp(-D * 1.4));
    if (s.vy || s.y > 0) { s.vy -= 8.5 * D; s.y += s.vy * D; if (s.y <= 0) { s.y = 0; s.vy = 0; k.push({ j: 'mendarat' }); } }
    s.p = letak(s.az, s.r, s.y); s.laju = Math.abs(s.vaz) * s.r; s.hadap = s.az + Math.PI - jepit(s.vaz / (12 * RAD), -1, 1) * 0.95; return false;
  },
  korek(s, m, k) {
    const A = KOREK, lihat = sudut(m.arah, s.p) < A.lihat;
    if (s.tahap === 'cari') { if (sudut(m.arah, s.p) < A.lihat * 0.8) { pindah(s, 'kejar'); k.push({ j: 'lihat' }); } return false; }
    if (s.tahap === 'kaget') { s.r = Math.min(A.jauh, s.r + (A.mundur / 0.55) * D); s.p = letak(s.az, s.r, 0); s.laju = 1.6; s.takut = 1; if (s.t > 0.55) { s.laju = 0; if (s.t > 1.5) { s.takut = 0.45; pindah(s, 'kejar'); } } s.isi = (A.jauh - s.r) / (A.jauh - A.dekat) * 0.75; return false; }
    const batas = s.tenang * (s.tahap === 'endus' ? 1.5 : 1), kasar = Math.max(A.kasar, batas * 2.2) * (s.tahap === 'endus' ? 1.4 : 1); s.goyang = m.putar / batas;
    // Waktu baru ketemu, HP-nya pasti masih berputar. Itu belum dihitung.
    if (s.tahap === 'kejar' && !s.sudah) { if (s.t < A.kenalan) { s.goyang = 0; return false; } s.sudah = true; }
    if (m.putar > batas) s.takut += (D / A.sabar) * jepit((m.putar - batas) / batas + 0.35, 0.35, 1.6); else s.takut -= D * 0.9; s.takut = jepit(s.takut, 0, 1);
    if (s.takut >= 1 || m.putar > kasar) { if (s.tahap === 'endus') { s.r = 1.8; s.az = azimut(m.arah); } s.tenang *= A.longgar; s.diam = 0; pindah(s, 'kaget'); k.push({ j: 'kaget' }); return false; }
    if (s.tahap === 'endus') { s.az = azimut(m.arah); s.p = letak(s.az, A.dekat, 0); s.isi = 0.75 + 0.25 * jepit(s.t / A.endus, 0, 1); if (s.t > A.endus) { k.push({ j: 'lega' }); return true; } return false; }
    // Dia hanya berani maju kalau dilihat dan HP-nya diam.
    const maju = lihat && s.takut < 0.35 && !(s.gertak > 0); if (s.gertak > 0) s.gertak -= D; s.diam = maju ? s.diam + D : 0; s.laju = maju ? A.laju : 0;
    if (maju) s.r -= A.laju * D * jepit(s.diam * 2, 0, 1);
    if (!s.dor && s.r < A.dor) { s.dor = true; s.gertak = 1.1; k.push({ j: 'dor' }); }
    s.isi = jepit((A.jauh - s.r) / (A.jauh - A.dekat), 0, 1) * 0.75; s.p = letak(s.az, s.r, 0); s.hadap = s.az + Math.PI;
    if (s.r <= A.dekat) { pindah(s, 'endus'); k.push({ j: 'endus' }); } return false;
  },
  kaus(s, m, k) {
    const A = KAUS;
    if (s.mode === 'gelap') {
      s.tCeletuk = (s.tCeletuk ?? 2) - D; if (m.benda && s.tCeletuk <= 0 && s.lama === 0 && m.benda.yakin >= BENDA.yakin && BENDA.berkolong.includes(m.benda.nama)) { s.tCeletuk = 8; k.push({ j: 'adaKolong', nama: m.benda.nama }); }
      s.lama = m.gelap > A.gelap ? s.lama + D : Math.max(0, s.lama - D * 2); if (s.t > A.petunjuk && !s.petunjuk) { s.petunjuk = true; k.push({ j: 'petunjuk' }); }
      if (s.lama < A.tahan) return false;
      // Matanya ditaruh persis di tempat gelap yang sedang dilihat.
      s.arahGelap = [...m.arah]; s.az = azimut(m.arah); s.mode = 'intip'; s.silau = 0; pindah(s, 'kejar'); k.push({ j: 'gelap' }); return false;
    }
    const lihat = (m.arah[0] * s.arahGelap[0] + m.arah[1] * s.arahGelap[1] + m.arah[2] * s.arahGelap[2]) > Math.cos(24 * RAD);
    s.silau = m.gelap < A.terang || !lihat ? s.silau + D : Math.max(0, s.silau - D * 2);
    if (s.silau > A.silau) { s.mode = 'gelap'; s.lama = 0; s.isi *= 0.5; s.tonggak = Math.floor(s.isi * 5); pindah(s, 'cari'); k.push({ j: 'silau', palingLain: !lihat }); return false; }
    if (s.mode === 'intip') { if (s.t > (s.isi ? 0.7 : A.intip)) { s.mode = 'tarik'; s.t = 0; k.push({ j: 'ujung' }); } return false; }
    s.tegang = Math.max(0, (s.tegang || 0) - D * 3); if (m.tarikan > 0) { s.isi += m.tarikan / A.tarikan; s.tegang = Math.min(1, s.tegang + m.tarikan * 1.6); } else s.isi = Math.max(0, s.isi - A.melorot * D);
    const n = Math.floor(s.isi * 5); if (n > s.tonggak) { s.tonggak = n; if (n < 5) k.push({ j: 'melar', n }); } else if (n < s.tonggak - 1) s.tonggak = n + 1;
    if (s.isi >= 1) { s.p = letak(azimut(m.arah), 1.55, 0); k.push({ j: 'lepas' }); return true; } return false;
  },
};

function kaleng(s, m, k) {
  const A = KALENG, urut = A.urutan[s.jenis]; const u = Math.min(1, s.t / 0.5); s.p = s.dari.map((v, i) => mirip(v, s.tujuan[i], u * u * (3 - 2 * u))); s.hadap = azimut(s.p) + Math.PI; s.laju = u < 1 ? 1 : 0;
  if (s.kunci > 0) s.kunci -= D;
  s.tm += D; const lama = urut[s.ke][1] + (s.mode === 'dalam' ? s.gagal * A.tambah : 0); s.bagian = jepit(s.tm / lama, 0, 1);
  if (m.ketuk && s.kunci <= 0 && s.t > 0.5) {
    if (s.mode === 'dalam') { s.tahanan = 0; s.tGedor = 0.25; pindah(s, 'tutup'); k.push({ j: 'tutup' }); return; }
    if (s.mode === 'lirik') k.push({ j: 'belum' }); // Belum mendekat, jadi rengginangnya tidak berkurang.
    else return gagal(s, k, 'kecepatan');
  }
  if (s.tm >= lama) { s.tm = 0; s.ke = (s.ke + 1) % urut.length; s.mode = urut[s.ke][0]; k.push({ j: 'gerak', mode: s.mode }); }
}
function gagal(s, k, j) {
  s.gagal++; s.rengginang--; s.kunci = KALENG.kosong; k.push({ j, sisa: s.rengginang });
  if (s.rengginang > 0) { s.ke = 0; s.tm = 0; s.mode = KALENG.urutan[s.jenis][0][0]; if (s.tahap !== 'kaleng') { pindah(s, 'kaleng'); s.t = 0.51; } return; }
  // Rengginangnya habis: dia kabur, dan separuh kerja harus diulang.
  s.rengginang = KALENG.rengginang; s.isi = 0.5; k.push({ j: 'kabur' }); pindah(s, 'kejar'); s.mode = undefined;
  const az = azimut(s.p); if (s.jenis === 'sandal') Object.assign(s, { az, r: 1.6, pusat: az, vaz: 0, luar: 0, tonggak: 1, tBelok: 0.8, y: 0, vy: 0 });
  if (s.jenis === 'korek') Object.assign(s, { az, r: 2.3, takut: 0, dor: true, diam: 0 });
  if (s.jenis === 'kaus') Object.assign(s, { mode: 'gelap', tahap: 'cari', lama: 0, silau: 0, tonggak: 2 });
}
function tutup(s, m, k) {
  if (!m.tekan) return gagal(s, k, 'lolos');
  s.tahanan += D / KALENG.tahan; s.tGedor -= D; if (s.tGedor <= 0 && s.tahanan < 0.86) { s.tGedor = 0.2 + acak(s) * 0.2; k.push({ j: 'gedor' }); }
  if (s.tahanan >= 1) { s.tahanan = 1; pindah(s, 'dapat'); k.push({ j: 'dapat' }); }
}

export function maju(s, m) {
  const k = []; if (s.tahap === 'dapat') { s.t += D; return k; }
  s.t += D; s.waktu += D;
  if (s.tahap === 'benda') benda(s, m, k); else if (s.tahap === 'kaleng') kaleng(s, m, k); else if (s.tahap === 'tutup') tutup(s, m, k); else if (KEJAR[s.jenis](s, m, k)) keKaleng(s, m.arah, k);
  return k;
}
