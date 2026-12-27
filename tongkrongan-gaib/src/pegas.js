// Fisika kecil untuk benda yang bergoyang: pegas, lampu gantung, dan benda yang terlonjak waktu mejanya digebrak.
// Dihitung dalam langkah tetap 1/120 detik lalu dihaluskan di antara dua langkah, jadi hasilnya sama di HP 30, 60, maupun 120 gambar per detik.
// Tidak menyentuh tampilan, jadi bisa dites tanpa browser: node tools/tes-gerak.mjs
export const LANGKAH = 1 / 120, MAKS = 18;   // paling banyak 18 langkah per gambar, supaya HP yang sempat macet tidak melempar bendanya

// Setiap benda punya x (letak sekarang), tampil (letak yang digambar), dan tidur (sudah diam, jadi tidak dihitung lagi).
export function buatDunia() {
  const isi = new Set(); let sisa = 0;
  return {
    tambah(b) { isi.add(b); return b; },
    get diam() { for (const b of isi) if (!b.tidur) return false; return true; },
    maju(detik) {
      sisa = Math.min(sisa + Math.max(0, detik), MAKS * LANGKAH); let n = 0; while (sisa >= LANGKAH - 1e-9) { for (const b of isi) if (!b.tidur) { b.lama = b.x; b.langkah(LANGKAH); } sisa -= LANGKAH; n++; }
      const u = Math.max(0, sisa) / LANGKAH; for (const b of isi) b.tampil = b.tidur ? b.x : b.lama + (b.x - b.lama) * u; return n;
    },
    tenangkan() { sisa = 0; for (const b of isi) b.taruh(); },
  };
}
const benda = (diam, langkah, lain) => ({ x: diam, v: 0, lama: diam, tampil: diam, tidur: true, langkah, taruh(x = diam) { this.x = this.lama = this.tampil = x; this.v = 0; this.tidur = x === diam; }, dorong(v) { this.v += v; this.tidur = false; }, ...lain });

// Pegas yang selalu kembali ke tujuan. kaku: makin besar makin cepat. redam: 1 berarti langsung berhenti, di bawah itu masih bergoyang dulu.
export const pegas = ({ kaku = 200, redam = 0.4, batas = Infinity } = {}) => benda(0, function (h) {
  const r = 2 * redam * Math.sqrt(kaku); this.v += (-kaku * (this.x - this.tujuan) - r * this.v) * h; this.x += this.v * h; if (Math.abs(this.x) > batas) { this.x = Math.sign(this.x) * batas; this.v = 0; }
  if (Math.abs(this.v) < 0.004 && Math.abs(this.x - this.tujuan) < 0.0004) { this.x = this.tujuan; this.v = 0; this.tidur = true; }
}, { tujuan: 0, tuju(x) { if (x !== this.tujuan) { this.tujuan = x; this.tidur = false; } } });

// Lampu yang tergantung. x adalah sudutnya dalam radian. panjang: dari paku sampai lampunya, dalam meter.
export const bandul = ({ panjang = 1.3, redam = 0.9, batas = 0.34 } = {}) => benda(0, function (h) {
  this.v += (-(9.8 / panjang) * Math.sin(this.x) - redam * this.v) * h; this.x += this.v * h; if (Math.abs(this.x) > batas) { this.x = Math.sign(this.x) * batas; this.v *= -0.2; }
  if (Math.abs(this.v) < 0.003 && Math.abs(this.x) < 0.0012) { this.x = this.v = 0; this.tidur = true; }
});

// Benda di atas meja: terlempar ke atas, jatuh, lalu memantul makin pendek. pantul: sisa kecepatannya sesudah kena meja.
export const lonjak = ({ berat = 9.8, pantul = 0.36 } = {}) => benda(0, function (h) {
  this.v -= berat * h; this.x += this.v * h; if (this.x > 0) return; this.x = 0; this.v = -this.v * pantul; if (this.v < 0.12) { this.v = 0; this.tidur = true; }
}, { dorong(v) { if (this.x > 0.012 || v <= this.v) return; this.v = v; this.tidur = false; } });   // selagi melayang tidak menyentuh meja, jadi gebrakan berikutnya tidak menambah apa-apa

// Guncangan kamera. Tiap kejadian menambah, lalu meluruh sendiri menurut waktu sungguhan, jadi tetap berhenti walaupun permainannya sedang ditahan. Besarnya dikuadratkan supaya yang kecil hampir tidak terasa.
export function guncangan({ luruh = 1.35 } = {}) {
  let isi = 0, t = 0; const gelombang = (a, b, c) => 0.6 * Math.sin(t * a + c) + 0.4 * Math.sin(t * b + c * 2);
  return {
    get isi() { return isi; }, tambah(n) { isi = Math.min(1, isi + Math.max(0, n)); }, kosong() { isi = 0; }, maju(detik) { if (!isi) return; t += detik; isi = Math.max(0, isi - luruh * detik); },
    // Mendatar, tegak, dan miring, masing-masing antara -1 dan 1.
    get geser() { const k = isi * isi; return [k * gelombang(47, 83, 0.3), k * gelombang(53, 71, 1.7), k * gelombang(37, 61, 4.1)]; },
  };
}
