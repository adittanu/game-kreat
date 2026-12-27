// Menjalankan semua tes: npm test. Dua bagian sekaligus, supaya mesin kecil tidak kewalahan.
import { spawn } from 'node:child_process';
const antre = [['test-logic.mjs'], ...['ukuran', 'gambar', 'papan', 'menang', 'bingkai', 'sentuh', 'pilih', 'gagal'].map((b) => ['test-browser.mjs', b])];
const mulai = Date.now(); let gagal = 0;
const jalankan = ([berkas, ...arg]) => new Promise((selesai) => {
  const p = spawn(process.execPath, [new URL(berkas, import.meta.url).pathname, ...arg]); let teks = '';
  p.stdout.on('data', (d) => (teks += d)); p.stderr.on('data', (d) => (teks += d));
  p.on('close', (kode) => { if (kode) gagal++; console.log(teks.trimEnd()); selesai(); });
});
const pekerja = async () => { while (antre.length) await jalankan(antre.shift()); };
await Promise.all([pekerja(), pekerja()]);
console.log(gagal ? `${gagal} bagian gagal` : 'Semua bagian lolos', `dalam ${Math.round((Date.now() - mulai) / 1000)} detik`);
process.exitCode = gagal ? 1 : 0;
