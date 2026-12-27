// Memainkan game di browser dan memotretnya: node tools/coba.mjs <folder hasil> [lebar] [tinggi] [benih] [kerapatan]
// Tiap jenis layar dipotret sekali, dan FOTO=tidak melewatkannya supaya cepat. Pilihannya diketuk seperti pemain biasa, lalu uang di layar dicocokkan dengan aturan main.
import { buka, tidur } from './peramban.mjs';
const [folder, w = 390, h = 844, benih = 7, dpr = 1] = process.argv.slice(2), { page, errors, foto, sudah, tutup } = await buka({ folder, w, h, benih, dpr }), mulai = Date.now(); let ketukan = 0;
try {
  await foto('judul'); await page.click('#mulai');
  while (Date.now() - mulai < 110000) {
    const k = await page.evaluate(() => { const j = document.getElementById('perintah').textContent, b = [...document.querySelectorAll('#isi .pilihan:not(.kocok) button, #isi .tiga button, #bebas button')]; return { layar: sultan.layar, judul: j, tombol: b.length, ronde: sultan.s?.ronde, beda: b.length && sultan.uang.some((u, i) => u !== sultan.s.pemain[i].uang), kabar: !!document.getElementById('kabar') }; });
    if (k.layar === 'hasil') break; if (!k.tombol) { if (k.kabar && k.ronde >= 3) await foto('kabar'); await tidur(40); continue; }
    const jenis = k.judul.startsWith('Rebutan') ? 'suit' : k.judul === 'Razia!' ? 'razia' : k.judul === 'Mau ke mana?' ? 'bebas' : k.ronde >= 6 ? 'pilih-lanjut' : 'pilih-awal'; if (k.beda) errors.push(`uang di layar tidak cocok di ronde ${k.ronde}`); await foto(jenis);
    await page.evaluate((n) => { const b = [...document.querySelectorAll('#isi .pilihan button, #isi .tiga button, #bebas button')]; b[n % b.length]?.click(); }, ketukan++); await tidur(30);
  }
  const akhir = await page.evaluate(() => sultan.layar); if (akhir !== 'hasil') errors.push(`belum sampai layar hasil, masih di layar ${akhir}`); await tidur(1200); await foto('hasil'); console.log(`${w}x${h} benih ${benih}: ${ketukan} ketukan, ${Math.round((Date.now() - mulai) / 1000)} detik, foto: ${sudah.join(' ')}`);
} finally { await tutup(); }
