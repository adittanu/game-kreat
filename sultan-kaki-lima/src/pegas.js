// Fisika kecil untuk yang bergoyang, jatuh, dan terpental. Tidak menyentuh tampilan, jadi bisa dites tanpa browser: node tools/tes-gerak.mjs
// Semuanya dihitung dalam langkah tetap 1/120 detik lalu dihaluskan di antara dua langkah, jadi hasilnya sama di HP 30, 60, maupun 120 gambar per detik.
export const LANGKAH = 1 / 120, MAKS = 18;   // paling banyak 18 langkah per gambar, supaya HP yang sempat macet tidak melempar bendanya

// Setiap benda punya tidur (sudah diam, jadi tidak dihitung lagi), langkah(h), ingat(), haluskan(u), dan taruh().
export function buatDunia() {
  const isi = new Set(); let sisa = 0;
  return {
    tambah(b) { isi.add(b); return b; }, buang(...d) { d.forEach((b) => isi.delete(b)); }, get banyak() { return isi.size; },
    get diam() { for (const b of isi) if (!b.tidur) return false; return true; },
    maju(detik) {
      sisa = Math.min(sisa + Math.max(0, detik), MAKS * LANGKAH); let n = 0; while (sisa >= LANGKAH - 1e-9) { for (const b of isi) if (!b.tidur) { b.ingat(); b.langkah(LANGKAH); } sisa -= LANGKAH; n++; }
      const u = Math.max(0, sisa) / LANGKAH; for (const b of isi) b.haluskan(b.tidur ? 1 : u); return n;
    },
    tenangkan() { sisa = 0; for (const b of isi) b.taruh(); },
  };
}

// Pegas yang selalu kembali ke nol. kaku: makin besar makin cepat. redam: 1 berarti langsung berhenti, di bawah itu masih bergoyang dulu. x: letak sekarang, tampil: letak yang digambar.
export const pegas = ({ kaku = 200, redam = 0.4, batas = Infinity } = {}) => ({
  x: 0, v: 0, lama: 0, tampil: 0, tidur: true,
  ingat() { this.lama = this.x; }, haluskan(u) { this.tampil = this.tidur ? this.x : this.lama + (this.x - this.lama) * u; },
  langkah(h) {
    this.v += (-kaku * this.x - 2 * redam * Math.sqrt(kaku) * this.v) * h; this.x += this.v * h; if (Math.abs(this.x) > batas) { this.x = Math.sign(this.x) * batas; this.v = 0; }
    if (Math.abs(this.v) < 0.004 && Math.abs(this.x) < 0.0004) this.taruh();
  },
  dorong(v) { this.v += v; this.tidur = false; }, taruh(x = 0) { this.x = this.lama = this.tampil = x; this.v = 0; this.tidur = x === 0; },
});

/* Lintasan benda yang dilempar: naik, jatuh karena gravitasi, lalu memantul makin pendek. Gravitasinya disesuaikan supaya sentuhan pertama tepat di detik ke-lama.
   naik: setinggi apa di atas titik awal. turun: lantainya sejauh apa di bawah titik awal, dan boleh negatif kalau mendaratnya lebih tinggi. sentuh: kapan saja menyentuh lantai. */
export function lintasan({ naik = 0, turun = 0, lama, pantul = 0.3, kali = 2 }) {
  const a = Math.sqrt(2 * naik), b = Math.sqrt(Math.max(0, 2 * (naik + turun))), g = ((a + b) / lama) ** 2, ruas = [{ dari: 0, v: a * Math.sqrt(g), y: 0 }], sentuh = [lama]; let v = b * Math.sqrt(g) * pantul, t = lama;
  for (let i = 0; i < kali; i++) { ruas.push({ dari: t, v, y: -turun }); t += (2 * v) / g; sentuh.push(t); v *= pantul; }
  return {
    lama: t, sentuh, berat: g,
    tinggi(w) { if (w >= t) return -turun; let r = ruas[0]; for (const s of ruas) if (w >= s.dari) r = s; const d = Math.max(0, w - r.dari); return r.y + r.v * d - 0.5 * g * d * d; },
    // Seberapa jauh sudah maju, 0 sampai 1. Sisa jalannya ditempuh sambil terpental-pental.
    maju(w, sisa = 0.2) { return w <= lama ? (w / lama) * (1 - sisa) : 1 - sisa * (1 - Math.min(1, (w - lama) / Math.max(1e-6, t - lama))) ** 2; },
  };
}

/* Serpihan yang beterbangan, jatuh, lalu memantul di lantai. Tempatnya dipakai bergiliran, jadi jumlahnya tidak pernah bertambah.
   di(i) mengembalikan [x, y, z, putaran, ukuran], dan ukurannya nol kalau serpihannya sudah habis. */
export function serpihan({ banyak = 110, berat = 7, lantai = 0.1, pantul = 0.32, licin = 0.55 } = {}) {
  const B = Array.from({ length: banyak }, () => ({ hidup: 0, p: [0, 0, 0], q: [0, 0, 0], v: [0, 0, 0], a: 0, s: 0 })); let giliran = 0, u = 1;
  return {
    tidur: true, banyak,
    lempar(p, v, hidup, s, a = 0) { const i = giliran++ % banyak; Object.assign(B[i], { hidup, p: [...p], q: [...p], v: [...v], a, s }); this.tidur = false; return i; },
    ingat() { for (const b of B) if (b.hidup > 0) for (let k = 0; k < 3; k++) b.q[k] = b.p[k]; }, haluskan(x) { u = x; },
    langkah(h) {
      let ada = false; for (const b of B) { if (b.hidup <= 0) continue; b.hidup -= h; ada ||= b.hidup > 0; b.v[1] -= berat * h; b.a += h * 9; for (let k = 0; k < 3; k++) b.p[k] += b.v[k] * h; if (b.p[1] < lantai && b.v[1] < 0) { b.p[1] = lantai; b.v[1] *= -pantul; b.v[0] *= licin; b.v[2] *= licin; } }
      if (!ada) this.tidur = true;
    },
    di(i) { const b = B[i]; return [0, 1, 2].map((k) => b.q[k] + (b.p[k] - b.q[k]) * u).concat(b.a, b.hidup > 0 ? b.s * Math.min(1, b.hidup * 5) : 0); },
    taruh() { for (const b of B) b.hidup = 0; this.tidur = true; },
  };
}

// Mendekati tujuan dengan kecepatan yang sama di semua HP. cepat: makin besar makin lekas sampai.
export const kejar = (dari, ke, cepat, detik) => ke + (dari - ke) * Math.exp(-cepat * detik);

// Guncangan kamera. Tiap kejadian menambah, lalu meluruh menurut waktu sungguhan, jadi tetap berhenti walaupun permainannya sedang ditahan. Besarnya dikuadratkan supaya yang kecil hampir tidak terasa.
export function guncangan({ luruh = 1.5 } = {}) {
  let isi = 0, t = 0; const gelombang = (a, b, c) => 0.6 * Math.sin(t * a + c) + 0.4 * Math.sin(t * b + c * 2);
  return {
    get isi() { return isi; }, tambah(n) { isi = Math.min(1, isi + Math.max(0, n)); }, kosong() { isi = 0; }, maju(detik) { if (!isi) return; t += detik; isi = Math.max(0, isi - luruh * detik); },
    // Mendatar, tegak, dan miring, masing-masing antara -1 dan 1.
    get geser() { const k = isi * isi; return [k * gelombang(47, 83, 0.3), k * gelombang(53, 71, 1.7), k * gelombang(37, 61, 4.1)]; },
  };
}
