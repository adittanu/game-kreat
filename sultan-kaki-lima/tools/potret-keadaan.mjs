// Memotret keadaan yang jarang muncul: node tools/potret-keadaan.mjs <awalan berkas> [lebar] [tinggi] [saring] [kerapatan]
// saring: potongan nama keadaan, dipisah |. DAFTAR=ya hanya menampilkan namanya. Isinya ada di tools/keadaan.js.
import { buka, potret } from './peramban.mjs'; import { pasangKeadaan } from './keadaan.js';
const [awalan = '', w = 390, h = 844, saring = '', dpr = 1] = process.argv.slice(2), { page, errors, tutup } = await buka({ w, h, dpr, cepat: 12 });
try {
  await page.evaluate(pasangKeadaan); const semua = await page.evaluate(() => Object.keys(KEADAAN)); if (process.env.DAFTAR) console.log(semua.join('\n')); else for (const nama of semua.filter((n) => !saring || saring.split('|').some((x) => n.includes(x)))) { try { await page.evaluate((n) => KEADAAN[n](), nama); await potret(page, `${awalan}${nama.replace(/[ ,]+/g, '-')}.png`); } catch (e) { errors.push(`${nama}: ${e.message.split('\n')[0]}`); } }
} finally { await tutup(); }
