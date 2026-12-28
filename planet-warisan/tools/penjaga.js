// Orang tiruan yang menjaga warung, untuk tes dan memotret. Dia hanya memakai gerakan yang juga bisa dilakukan jari.
import * as W from '../src/warung/aturan.js'; const { min } = Math;
/** reaksi: detik sebelum bereaksi. salah: peluang salah mengambil barang atau uang. telat: detik terlambat melepas tuangan beras. tarik: sejauh apa karetnya ditarik. permen: peluang memberi permen sebagai ganti koin. bon: peluang mau dibon. */
export const SIFAT = {
  rapi: { reaksi: 0.35, salah: 0, telat: 0, tarik: 0.8, permen: 0, bon: 1 }, biasa: { reaksi: 0.75, salah: 0.06, telat: 0.1, tarik: 0.85, permen: 0.15, bon: 0.7 }, pelan: { reaksi: 2.1, salah: 0.04, telat: 0.12, tarik: 0.7, permen: 0.1, bon: 0.5 },
  ceroboh: { reaksi: 0.45, salah: 0.4, telat: 0.45, tarik: 1.3, permen: 0.8, bon: 1 }, pelit: { reaksi: 0.5, salah: 0, telat: 0, tarik: 0.8, permen: 1, bon: 0 },
};
export function penjaga({ reaksi, salah, telat, tarik, permen, bon }, benih = 3) {
  let r = benih * 7919 + 3, sar = '', lama = 0, jeda = 0, sela = 0, maju = 0, tahan = false, gagal = 0; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  return (k) => {
    const m = {}, s = W.saran(k); if (s !== sar) { sar = s; lama = 0; maju = 0; gagal = 0; } lama += 1 / 60; if ((jeda -= 1 / 60) > 0 || lama < reaksi) { if (s !== 'lepas') tahan = false; if (s !== 'tuang' && s !== 'lepas') return m; }
    if (s === 'buka') { maju = min(1, maju + 1 / 40); m.kerai = maju; } else if (s === 'pilih' || s === 'kerupuk') { const perlu = W.kurangnya(k)[0], lain = k.stok.map((x) => x.barang).filter((b) => b !== perlu); m.ambil = acak() < salah && lain.length ? lain[0] : perlu; jeda = 0.5 + reaksi * 0.4; }
    else if (s === 'tuang') { // Dituang deras dulu, lalu diketuk pendek-pendek waktu hampir sampai.
      const kurang = W.pembeli(k).jumlah - k.timbang.isi; sela -= 1 / 60; if (lama < reaksi) return m; if (kurang > 0.3) { m.tuang = tahan = true; sela = 0; } else if (telat > 0.3) m.tuang = true; else if (sela <= 0) { m.tuang = true; if (sela < -0.11) sela = 0.3; } } else if (s === 'lepas') { if (tahan && telat && lama < telat) m.tuang = true; else tahan = false; } else if (s === 'kurangi') m.kurangi = true;
    else if (s === 'lipat') { const sisi = k.bungkus.kiri < 1 ? 0 : 1; if (sela !== sisi + 10) { sela = sisi + 10; maju = 0; jeda = 0.25; return m; } maju = min(1, maju + 1 / 24); m.lipat = { sisi, nilai: maju }; } else if (s === 'karet') { const jauh = tarik > W.BUNGKUS.ke && gagal ? 0.8 : tarik; if (k.bungkus.tunggu) { gagal++; maju = 0; jeda = 0.5; return m; } maju += 1 / 60; if (maju < 0.55 || (jauh > W.BUNGKUS.ke && maju < 1.2)) m.karet = min(jauh, maju * 2.4); else maju = 0; }
    else if (s === 'bon') { if (k.mau === undefined) k.mau = acak() < bon; if (k.mau) m.coret = 0.02; else m.tolak = true; } else if (s === 'simpan') m.simpan = true; else if (s === 'permen') { m.uang = 'permen'; jeda = 0.35 + reaksi * 0.5; }
    else if (s === 'kembali') { let u = W.berikutnya(k); if (u === 1000 && acak() < permen) u = 'permen'; if (acak() < salah * 0.5) u = 10000; m.uang = u; jeda = 0.35 + reaksi * 0.5; } return m;
  };
}
/** Satu sesi sampai selesai, atau sampai batas detiknya. */
export function menjaga(sifat, benih = 1, bekal, batas = 400) { const k = W.mulai(benih, bekal), p = penjaga(typeof sifat === 'string' ? SIFAT[sifat] : sifat, benih), jumlah = {}, waktu = {}; let n = 0; while (!k.selesai && n++ < 60 * batas) { const l = k.langkah; W.maju(k, p(k)); waktu[l] = (waktu[l] || 0) + 1 / 60; for (const e of k.kabar) jumlah[e.jenis] = (jumlah[e.jenis] || 0) + 1; k.kabar.length = 0; } return { k, jumlah, waktu, detik: n / 60, hasil: W.hasil(k) }; }
