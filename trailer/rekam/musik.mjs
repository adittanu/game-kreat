// Musik tiap game untuk alas trailernya: node trailer/rekam/musik.mjs <game>. Dibuat oleh kode suara gamenya sendiri, tanpa efek.
import path from 'node:path'; import { buka, TUJUAN } from './alat.mjs'; import { ratakan } from './ratakan.mjs';
const G = {
  tangga: ['/tertimpa-tangga/?benih=7', 36, () => {}, null],
  sultan: ['/sultan-kaki-lima/?benih=7', 40, () => { sultan.suara.siap(); sultan.suara.musik(true); }, (t) => { sultan.suara.gaya(t > 13 && t < 19 ? 'razia' : t > 26 ? 'ramai' : 'biasa'); }],
  gaibkebun: ['/tongkrongan-gaib/', 40, () => { gaib.suara.hidupkan(); gaib.suara.musik('kebun'); }, null],
  gaibronda: ['/tongkrongan-gaib/', 40, () => { gaib.suara.hidupkan(); gaib.suara.musik('ronda'); }, null],
  gaibrumah: ['/tongkrongan-gaib/', 40, () => { gaib.suara.hidupkan(); gaib.suara.musik('rumah'); }, null],
  numpangsepi: ['/numpang-lewat/?benih=5', 30, () => {}, null],
  numpangdekat: ['/numpang-lewat/?benih=5', 24, () => {}, (t) => numpang.suara.suasana({ main: true, kejar: false, gaib: 0, sembunyi: false, jauh: Math.max(3.5, 12 - t * 0.6) })],
  numpangkejar: ['/numpang-lewat/?benih=5', 24, () => {}, (t) => numpang.suara.suasana({ main: true, kejar: true, gaib: 0, sembunyi: false, jauh: t > 10 ? 4 : 8 })],
  monster: ['/monster-kolong/?benih=7', 34, () => { void import('/monster-kolong/src/suara.js').then((S) => { S.siapkan(); S.mainkanMusik(true); }); }, null],
  planet: ['/planet-warisan/?benih=7', 40, () => { planet.mulaiBaru(); planet.masuk(); planet.otomatis = () => ({ x: 0, y: 0, tahan: false, tekan: false, tali: false }); }, null],
};
for (const nama of process.argv.slice(2)) { const [alamat, lama, awal, tiap] = G[nama], h = await buka(alamat, { suara: 'musik', benih: 7, panjangSuara: 60 }); await h.muat(() => !!(window.siap || window.gaib?.siap)); await h.sentuh(); await h.ev((a, f) => { (0, eval)(`(${a})`)(); if (f) { const g = (0, eval)(`(${f})`), t0 = window.__jam.kini; window.__sebelum = () => g((window.__jam.kini - t0) / 1000); } }, awal.toString(), tiap ? tiap.toString() : ''); console.log(nama, 'mulai', (await h.ev(() => window.__jam.kini / 1000)).toFixed(3)); await h.maju(lama); const f = nama.replace(/^(tangga|sultan|gaib|numpang|monster|planet)/, '$1/musik'); await h.suara(f); await h.tutup(); const [g, ...k] = f.split('/'); ratakan(path.join(TUJUAN, g, 'assets', k.join('/') + '.wav'), { musiksepi: -26, musikdekat: -22 }[k[0]] ?? -20); }
