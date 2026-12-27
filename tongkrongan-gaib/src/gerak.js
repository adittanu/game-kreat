// Jam permainan. Semua animasi dan jeda memakai jam ini, jadi menjeda jamnya berarti menjeda seluruh permainan.
export const haluskan = (u) => u * u * (3 - 2 * u), keluar = (u) => 1 - (1 - u) ** 3, masuk = (u) => u * u * u, lurus = (u) => u;
export const membal = (u) => 1 + 2.2 * (u - 1) ** 3 + 1.2 * (u - 1) ** 2;   // sedikit kelewatan, lalu kembali
export const antara = (a, b, u) => a + (b - a) * u;

export function buatJam() {
  let t = 0; const jalan = new Set();
  const jam = {
    jeda: false, laju: 1, mati: false, get t() { return t; }, get sibuk() { for (const g of jalan) if (!g.diam) return true; return false; },
    maju(ms) {
      if (jam.jeda) return; t += ms * jam.laju;
      for (const g of [...jalan]) { if (!jalan.has(g)) continue; const u = Math.min(1, Math.max(0, (t - g.mulai) / g.lama)); if (t >= g.mulai) g.fn(g.ease(u), u); if (u >= 1) { jalan.delete(g); g.selesai(true); } }
    },
    // fn(nilai sesudah ease, nilai mentah) dipanggil tiap bingkai sampai 1.
    gerak(lama, fn, ease = haluskan, tunda = 0, diam = false) { return jam.mati ? Promise.resolve(false) : new Promise((selesai) => jalan.add({ mulai: t + tunda, lama: Math.max(1, lama), fn, ease, selesai, diam })); },
    tunggu(lama) { return jam.gerak(lama, () => {}, lurus, 0, true); },
    // Membatalkan semua yang sedang berjalan, dipakai saat keluar dari ronde. Janjinya diselesaikan dengan false.
    // Selama mati bernilai true, gerak baru langsung selesai tanpa diperagakan, supaya sisa ronde lama cepat rampung.
    kosongkan() { const lama = [...jalan]; jalan.clear(); for (const g of lama) g.selesai(false); },
  };
  return jam;
}
