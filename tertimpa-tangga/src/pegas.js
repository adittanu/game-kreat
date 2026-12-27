// Fisika kecil untuk yang bergoyang, terpantul, dan roboh. Tidak menyentuh tampilan, jadi bisa dites tanpa browser: node tools/tes-gerak.mjs
// Yang bergoyang dihitung dalam langkah tetap 1/120 detik lalu dihaluskan di antara dua langkah, jadi hasilnya sama di HP 30, 60, maupun 120 gambar per detik.
export const LANGKAH = 1 / 120, MAKS = 18;   // paling banyak 18 langkah per gambar, supaya HP yang sempat macet tidak melempar bendanya

// Setiap benda punya x (letak sekarang), tampil (letak yang digambar), dan tidur (sudah diam, jadi tidak dihitung lagi).
export function buatDunia() {
  const isi = new Set(); let sisa = 0;
  return {
    tambah(b) { isi.add(b); return b; },
    get diam() { for (const b of isi) if (!b.tidur) return false; return true; },
    maju(detik) {
      sisa = Math.min(sisa + Math.max(0, detik), MAKS * LANGKAH); let n = 0; while (sisa >= LANGKAH - 1e-9) { for (const b of isi) if (!b.tidur) { b.ingat(); b.langkah(LANGKAH); } sisa -= LANGKAH; n++; }
      const u = Math.max(0, sisa) / LANGKAH; for (const b of isi) b.haluskan(b.tidur ? 1 : u); return n;
    },
    tenangkan() { sisa = 0; for (const b of isi) b.taruh(); },
  };
}

// Pegas yang selalu kembali ke tujuan. kaku: makin besar makin cepat. redam: 1 berarti langsung berhenti, di bawah itu masih bergoyang dulu.
export const pegas = ({ kaku = 200, redam = 0.4, batas = Infinity, diam = 0 } = {}) => ({
  x: diam, v: 0, lama: diam, tampil: diam, tujuan: diam, tidur: true,
  ingat() { this.lama = this.x; }, haluskan(u) { this.tampil = this.tidur ? this.x : this.lama + (this.x - this.lama) * u; },
  langkah(h) {
    this.v += (-kaku * (this.x - this.tujuan) - 2 * redam * Math.sqrt(kaku) * this.v) * h; this.x += this.v * h; if (Math.abs(this.x) > batas) { this.x = Math.sign(this.x) * batas; this.v = 0; }
    if (Math.abs(this.v) < 0.004 && Math.abs(this.x - this.tujuan) < 0.0004) { this.x = this.tujuan; this.v = 0; this.tidur = true; }
  },
  dorong(v) { this.v += v; this.tidur = false; }, tuju(x) { if (x !== this.tujuan) { this.tujuan = x; this.tidur = false; } },
  taruh(x = this.tujuan) { this.x = this.lama = this.tampil = x; this.v = 0; this.tidur = x === this.tujuan; },
});

/* Barisan yang saling berpegangan. Kepalanya disentak, lalu yang di belakang ikut tersentak satu per satu. di(i): geser anak ke-i, dalam satuan kotak. */
export const rantai = ({ banyak = 12, kaku = 190, redam = 0.34, ikut = 0.86, batas = 0.4 } = {}) => {
  const x = new Float64Array(banyak), v = new Float64Array(banyak), lama = new Float64Array(banyak), tampil = new Float64Array(banyak), r = 2 * redam * Math.sqrt(kaku);
  return {
    tidur: true, di: (i) => tampil[i] ?? 0, ingat() { lama.set(x); }, haluskan(u) { for (let i = 0; i < banyak; i++) tampil[i] = lama[i] + (x[i] - lama[i]) * u; },
    langkah(h) { let ramai = 0; for (let i = banyak - 1; i >= 0; i--) { v[i] += (-kaku * (x[i] - (i ? x[i - 1] * ikut : 0)) - r * v[i]) * h; x[i] += v[i] * h; if (Math.abs(x[i]) > batas) { x[i] = Math.sign(x[i]) * batas; v[i] = 0; } ramai = Math.max(ramai, Math.abs(v[i]) * 0.1, Math.abs(x[i])); } if (ramai < 0.0006) this.taruh(); },
    dorong(k) { v[0] += k; this.tidur = false; }, taruh() { x.fill(0); v.fill(0); lama.fill(0); tampil.fill(0); this.tidur = true; },
  };
};

/* Lintasan benda yang dilempar: naik, jatuh karena gravitasi, lalu memantul makin pendek. Gravitasinya disesuaikan supaya sentuhan pertama tepat di detik ke-lama.
   naik: setinggi apa di atas titik awal. turun: lantainya sejauh apa di bawah titik awal. sentuh: kapan saja menyentuh lantai. */
export function lintasan({ naik, turun = 0, lama, pantul = 0.3, kali = 2 }) {
  const a = Math.sqrt(2 * naik), b = Math.sqrt(Math.max(0, 2 * (naik + turun))), g = ((a + b) / lama) ** 2, ruas = [{ dari: 0, v: a * Math.sqrt(g), y: 0 }], sentuh = [lama]; let v = b * Math.sqrt(g) * pantul, t = lama;
  for (let i = 0; i < kali; i++) { ruas.push({ dari: t, v, y: -turun }); t += (2 * v) / g; sentuh.push(t); v *= pantul; }
  return {
    lama: t, sentuh, berat: g,
    tinggi(w) { if (w >= t) return -turun; let r = ruas[0]; for (const s of ruas) if (w >= s.dari) r = s; const d = Math.max(0, w - r.dari); return r.y + r.v * d - 0.5 * g * d * d; },
    // Seberapa jauh sudah maju, 0 sampai 1. Sisa jalannya ditempuh sambil terpental-pental.
    maju(w, sisa = 0.2) { return w <= lama ? (w / lama) * (1 - sisa) : 1 - sisa * (1 - Math.min(1, (w - lama) / Math.max(1e-6, t - lama))) ** 2; },
  };
}

/* Tangga yang roboh: hampir diam dulu, makin lama makin cepat, lalu terpental sedikit. miring(t) dari 0 (berdiri) sampai 1 (rebah), dan sentuhan pertamanya tepat di detik ke-lama. */
export function tumbang({ lama, pantul = 0.3, kali = 2, awal = 0.09 } = {}) {
  const h = 1 / 480, P = Math.PI / 2, jejak = [], sentuh = []; let a = awal, w = 0, n = 0;
  while (sentuh.length <= kali && n < 6000) { jejak.push(a); w += 9 * Math.sin(Math.max(a, 0.02)) * h; a += w * h; n++; if (a >= P) { a = P; w = -w * pantul; sentuh.push(n); } }
  jejak.push(P); const skala = lama / sentuh[0], akhir = sentuh.at(-1) * skala;
  return { lama: akhir, sentuh: sentuh.map((x) => x * skala), miring(t) { const i = Math.min(jejak.length - 1, Math.max(0, t / skala)), j = Math.floor(i), z = jejak[Math.min(jejak.length - 1, j + 1)]; return (jejak[j] + (z - jejak[j]) * (i - j) - awal) / (P - awal); } };
}

// Guncangan kamera. Tiap kejadian menambah, lalu meluruh menurut waktu sungguhan, jadi tetap berhenti walaupun permainannya sedang ditahan. Besarnya dikuadratkan supaya yang kecil hampir tidak terasa.
export function guncangan({ luruh = 1.5 } = {}) {
  let isi = 0, t = 0; const gelombang = (a, b, c) => 0.6 * Math.sin(t * a + c) + 0.4 * Math.sin(t * b + c * 2);
  return {
    get isi() { return isi; }, tambah(n) { isi = Math.min(1, isi + Math.max(0, n)); }, kosong() { isi = 0; }, maju(detik) { if (!isi) return; t += detik; isi = Math.max(0, isi - luruh * detik); },
    // Mendatar, tegak, dan miring, masing-masing antara -1 dan 1.
    get geser() { const k = isi * isi; return [k * gelombang(47, 83, 0.3), k * gelombang(53, 71, 1.7), k * gelombang(37, 61, 4.1)]; },
  };
}
