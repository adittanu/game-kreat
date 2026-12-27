// Hitungan ruang: tabrakan, garis pandang, dan pencarian jalan. Tidak tahu apa-apa soal aturan main.
import { TEPI } from './peta.js';
const { min, max, abs, hypot, floor, SQRT2 } = Math;
export const jepit = (v, a, b) => max(a, min(b, v)), jarak = (a, b) => hypot(a.x - b.x, a.z - b.z);

/* Rintangan dikelompokkan per petak tiga meter, jadi yang diperiksa hanya yang ada di sekitarnya. Urutannya tetap, jadi hasilnya sama dengan memeriksa semuanya. */
const PETAK = 3, LUAS = 24, SISI = (LUAS * 2) / PETAK, petak = new WeakMap(), nomorPetak = (v) => floor((v + LUAS) / PETAK);
function sekitar(daftar, x, z) {
  let p = petak.get(daftar); if (!p) { p = Array.from({ length: SISI * SISI }, () => []); for (const k of daftar) { const m = 1.1, x0 = (k.r !== undefined ? k.x - k.r : k.x0) - m, x1 = (k.r !== undefined ? k.x + k.r : k.x1) + m, z0 = (k.r !== undefined ? k.z - k.r : k.z0) - m, z1 = (k.r !== undefined ? k.z + k.r : k.z1) + m; for (let j = max(0, nomorPetak(z0)); j <= min(SISI - 1, nomorPetak(z1)); j++) for (let i = max(0, nomorPetak(x0)); i <= min(SISI - 1, nomorPetak(x1)); i++) p[j * SISI + i].push(k); } petak.set(daftar, p); }
  return p[nomorPetak(z) * SISI + nomorPetak(x)] || daftar;
}
/** Mendorong lingkaran keluar dari semua rintangan. Mengubah o langsung. */
export function dorong(o, r, semua) {
  const daftar = sekitar(semua, o.x, o.z);
  for (let ulang = 0; ulang < 2; ulang++) for (const k of daftar) {
    if (k.r !== undefined) { const dx = o.x - k.x, dz = o.z - k.z, d = hypot(dx, dz), R = r + k.r; if (d < R) { const n = d || 1; o.x = k.x + (d ? dx / n : 1) * R; o.z = k.z + (dz / n) * R; } continue; }
    if (o.x < k.x0 - r || o.x > k.x1 + r || o.z < k.z0 - r || o.z > k.z1 + r) continue;
    const px = jepit(o.x, k.x0, k.x1), pz = jepit(o.z, k.z0, k.z1), dx = o.x - px, dz = o.z - pz, d = hypot(dx, dz);
    if (d > 0) { if (d < r) { o.x = px + (dx / d) * r; o.z = pz + (dz / d) * r; } continue; }
    const kiri = o.x - k.x0, kanan = k.x1 - o.x, atas = o.z - k.z0, bawah = k.z1 - o.z, m = min(kiri, kanan, atas, bawah); // titiknya sudah di dalam kotak
    if (m === kiri) o.x = k.x0 - r; else if (m === kanan) o.x = k.x1 + r; else if (m === atas) o.z = k.z0 - r; else o.z = k.z1 + r;
  }
}
/** Apakah ruas a ke b menyentuh rintangan k yang digemukkan sebesar g. */
export function potong(ax, az, bx, bz, k, g = 0) {
  const dx = bx - ax, dz = bz - az;
  if (k.r !== undefined) { const l = dx * dx + dz * dz, t = l ? jepit(((k.x - ax) * dx + (k.z - az) * dz) / l, 0, 1) : 0; return hypot(ax + dx * t - k.x, az + dz * t - k.z) < k.r + g; }
  let t0 = 0, t1 = 1;
  for (const [p, d, a, b] of [[ax, dx, k.x0 - g, k.x1 + g], [az, dz, k.z0 - g, k.z1 + g]]) { if (abs(d) < 1e-9) { if (p < a || p > b) return false; continue; } let u = (a - p) / d, v = (b - p) / d; if (u > v) [u, v] = [v, u]; t0 = max(t0, u); t1 = min(t1, v); if (t0 > t1) return false; }
  return true;
}
export const terlihat = (a, b, tinggi) => !tinggi.some((k) => potong(a.x, a.z, b.x, b.z, k));

/* Kisi untuk mencari jalan. Tiap petak setengah meter. biaya: 0 bisa dilewati, -1 tertutup, selain itu tambahan jarak. */
const SEL = 0.5, N = Math.round((TEPI * 2 + 0.2) / SEL) + 1, ASAL = -(N * SEL) / 2;
const ke = (v) => jepit(floor((v - ASAL) / SEL), 0, N - 1), dari = (i) => ASAL + (i + 0.5) * SEL;
export class Kisi {
  constructor(r) { this.r = r; this.biaya = new Float32Array(N * N); this.g = new Float32Array(N * N); this.asal = new Int32Array(N * N); this.cap = new Uint32Array(N * N); this.tutup = new Uint32Array(N * N); this.nomor = 0; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (abs(dari(i)) > TEPI - r + 0.05 || abs(dari(j)) > TEPI - r + 0.05) this.biaya[j * N + i] = -1; }
  tandai(k, biaya) {
    const r = this.r, x0 = (k.r !== undefined ? k.x - k.r : k.x0) - r, x1 = (k.r !== undefined ? k.x + k.r : k.x1) + r, z0 = (k.r !== undefined ? k.z - k.r : k.z0) - r, z1 = (k.r !== undefined ? k.z + k.r : k.z1) + r;
    for (let j = ke(z0); j <= ke(z1); j++) for (let i = ke(x0); i <= ke(x1); i++) { const x = dari(i), z = dari(j), kena = k.r !== undefined ? hypot(x - k.x, z - k.z) < k.r + r : hypot(x - jepit(x, k.x0, k.x1), z - jepit(z, k.z0, k.z1)) < r; if (!kena) continue; const n = j * N + i; if (biaya < 0) this.biaya[n] = -1; else if (this.biaya[n] >= 0) this.biaya[n] = max(this.biaya[n], biaya); }
  }
  salin() { const k = new Kisi(this.r); k.biaya.set(this.biaya); return k; }
  bebas(x, z) { return this.biaya[ke(z) * N + ke(x)] === 0; }
  /** Petak terbuka yang paling dekat dari sebuah titik. */
  terdekat(x, z) { const a = ke(x), b = ke(z); if (this.biaya[b * N + a] === 0) return b * N + a; for (let r = 1; r < 14; r++) { let pilih = -1, d = 1e9; for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) { if (max(abs(i - a), abs(j - b)) !== r || i < 0 || j < 0 || i >= N || j >= N) continue; const n = j * N + i; if (this.biaya[n] !== 0) continue; const l = hypot(dari(i) - x, dari(j) - z); if (l < d) { d = l; pilih = n; } } if (pilih >= 0) return pilih; } return b * N + a; }
  titik(n) { return { x: dari(n % N), z: dari(floor(n / N)) }; }
  /** Bisa jalan lurus tanpa menyentuh apa pun. */
  lurus(a, b) { const d = hypot(b.x - a.x, b.z - a.z), n = Math.ceil(d / 0.22); for (let i = 1; i <= n; i++) if (!this.bebas(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false; return true; }
  /** Jalan terpendek dari a ke b, sudah diluruskan. Hasil: { titik: [{x,z}...], panjang } atau null. */
  cari(a, b) {
    const mulai = this.terdekat(a.x, a.z), akhir = this.terdekat(b.x, b.z), ax = akhir % N, az = floor(akhir / N), h = (n) => { const x = abs((n % N) - ax), z = abs(floor(n / N) - az); return (max(x, z) + (SQRT2 - 1) * min(x, z)) * SEL; };
    const { biaya, g, asal, cap, tutup } = this, no = ++this.nomor, tumpuk = [], nilai = [];
    const dorongKe = (n, f) => { let i = tumpuk.length; tumpuk.push(n); nilai.push(f); while (i) { const p = (i - 1) >> 1; if (nilai[p] <= f) break; tumpuk[i] = tumpuk[p]; nilai[i] = nilai[p]; i = p; } tumpuk[i] = n; nilai[i] = f; };
    const ambil = () => { const n = tumpuk[0], x = tumpuk.pop(), f = nilai.pop(), l = tumpuk.length; if (l) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= l) break; if (c + 1 < l && nilai[c + 1] < nilai[c]) c++; if (nilai[c] >= f) break; tumpuk[i] = tumpuk[c]; nilai[i] = nilai[c]; i = c; } tumpuk[i] = x; nilai[i] = f; } return n; };
    g[mulai] = 0; cap[mulai] = no; asal[mulai] = -1; dorongKe(mulai, h(mulai)); let ketemu = false;
    while (tumpuk.length) {
      const n = ambil(); if (tutup[n] === no) continue; tutup[n] = no; if (n === akhir) { ketemu = true; break; } const x = n % N, z = floor(n / N);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || x + dx < 0 || z + dz < 0 || x + dx >= N || z + dz >= N) continue; const m = n + dz * N + dx, c = biaya[m]; if (c < 0 || tutup[m] === no) continue;
        if (dx && dz && (biaya[n + dx] !== 0 || biaya[n + dz * N] !== 0)) continue; // jangan memotong sudut
        // Tambahan jarak dihitung waktu masuk ke rintangan, bukan di tiap petaknya.
        const v = g[n] + (dx && dz ? SQRT2 : 1) * SEL + (c > 0 && biaya[n] === 0 ? c : 0); if (cap[m] === no && g[m] <= v) continue; cap[m] = no; g[m] = v; asal[m] = n; dorongKe(m, v + h(m));
      }
    }
    if (!ketemu) return null; const urut = []; for (let n = akhir; n >= 0; n = asal[n]) urut.push(n); urut.reverse();
    const mentah = urut.map((n) => ({ ...this.titik(n), k: biaya[n] })), titik = []; let i = 0;
    while (i < mentah.length - 1) { let j = min(mentah.length - 1, i + 24); while (j > i + 1 && !(mentah.slice(i, j + 1).every((p) => p.k === 0) && this.lurus(mentah[i], mentah[j]))) j--; titik.push(mentah[j]); i = j; }
    if (!titik.length) titik.push(mentah[0]); return { titik, panjang: g[akhir] };
  }
  /** Jarak jalan dari a ke semua petak, sampai sejauh maks. Petak yang tidak tercapai bernilai Infinity.
      kalah: jarak lawan ke tiap petak. Petak yang dicapai lawan lebih dulu tidak dilewati. asal: dari petak mana tiap petak dicapai. */
  jarakSemua(a, maks = 40, kalah = null, asal = null) {
    const d = new Float32Array(N * N).fill(Infinity), ember = Array.from({ length: Math.ceil(maks / 0.25) + 60 }, () => []), { biaya } = this, m0 = this.terdekat(a.x, a.z); d[m0] = 0; if (asal) asal[m0] = -1; ember[0].push(m0);
    for (let e = 0; e < ember.length; e++) for (const n of ember[e]) {
      if (floor(d[n] / 0.25) < e || d[n] > maks) continue; const x = n % N, z = floor(n / N);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
        if ((!dx && !dz) || x + dx < 0 || z + dz < 0 || x + dx >= N || z + dz >= N) continue; const m = n + dz * N + dx, c = biaya[m]; if (c < 0 || (dx && dz && (biaya[n + dx] !== 0 || biaya[n + dz * N] !== 0))) continue;
        const v = d[n] + (dx && dz ? SQRT2 : 1) * SEL + (c > 0 && biaya[n] === 0 ? c : 0); if (kalah && v > kalah[m] * 0.85 - 0.4) continue; if (v < d[m] - 1e-4) { d[m] = v; if (asal) asal[m] = n; ember[min(ember.length - 1, floor(v / 0.25))].push(m); }
      }
    }
    return d;
  }
  bebasNo(n) { return this.biaya[n] === 0; }
  get banyak() { return N * N; }
}
