// Mengunduh huruf (lisensi OFL) dari Google Fonts ke huruf/, supaya pengunjung tidak perlu menghubungi situs luar.
import fs from 'node:fs'; import path from 'node:path';
const tuju = path.resolve(import.meta.dirname, '../huruf'), UA = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36';
for (const [berkas, keluarga] of [['jakarta', 'Plus+Jakarta+Sans:wght@500..800'], ['lilita', 'Lilita+One'], ['freckle', 'Freckle+Face'], ['shrikhand', 'Shrikhand'], ['nunito', 'Nunito:wght@700..900'], ['grandstander', 'Grandstander:wght@500..800'], ['bahiana', 'Bahiana'], ['dela', 'Dela+Gothic+One']]) {
  const css = await (await fetch(`https://fonts.googleapis.com/css2?family=${keluarga}&display=swap`, { headers: { 'user-agent': UA } })).text(), blok = css.split('/* ').find((b) => b.startsWith('latin */')), url = blok.match(/url\((https:[^)]+\.woff2)\)/)[1];
  const isi = Buffer.from(await (await fetch(url)).arrayBuffer()); fs.writeFileSync(path.join(tuju, berkas + '.woff2'), isi); console.log(berkas, Math.round(isi.length / 1024) + ' KB', (blok.match(/font-weight: [^;]+/) || [''])[0], (blok.match(/unicode-range: [^;]+/) || [''])[0].slice(0, 60));
}
