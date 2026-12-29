// Koki tiruan untuk tes dan menimbang angka memasak. Dia hanya memberi masukan yang juga bisa diberikan jari.
import * as M from '../src/masak/aturan.js'; const { sin, cos, PI } = Math;
// api: bukaan kenop. aduk: berapa kali sutil bolak-balik sedetik. goyang: jeda antar goyangan, 0 berarti tidak pernah. pikir: detik diam tiap ganti langkah. sigap: mengecilkan api waktu berasap. henti: bagian waktu dia berhenti mengaduk. sabar: bintang yang ditunggu sebelum mematikan kompor.
export const SIFAT = {
  rapi: { api: 0.52, aduk: 1.3, goyang: 3, pikir: 0.5, sigap: true, henti: 0.1 }, biasa: { api: 0.55, aduk: 0.9, goyang: 5, pikir: 1.2, sigap: true, henti: 0.3 }, pelan: { api: 0.45, aduk: 0.5, goyang: 0, pikir: 2.5, sigap: true, henti: 0.4, sabar: 2 },
  nekat: { api: 0.95, aduk: 1.6, goyang: 1.4, pikir: 0.4, sigap: false, henti: 0.05 }, ceroboh: { api: 0.9, aduk: 0.6, goyang: 6, pikir: 1.5, sigap: false, henti: 0.5, sabar: 1 }, bengong: { api: 0.8, aduk: 0.05, goyang: 0, pikir: 2, sigap: false, henti: 0.95, sabar: 1 },
};
export function koki({ api, aduk, goyang, pikir, sigap, henti, sabar = 3 }, benih = 3) {
  let r = benih * 7919 + 3, t = 0, langkah = '', tunggu = 0, ke = 0, jedaG = goyang, sentuh = 0; const acak = () => ((r = (r * 16807) % 2147483647) - 1) / 2147483646;
  return (k) => {
    t += 1 / 60; if (k.langkah !== langkah) { langkah = k.langkah; tunggu = pikir * (0.7 + acak() * 0.6); ke = 0; } if ((tunggu -= 1 / 60) > 0) return {}; const m = {}, putar = (v) => { if (Math.abs(k.kenop - v) > 0.015) m.kenop = k.kenop + Math.max(-0.02, Math.min(0.02, v - k.kenop)); }, wajan = () => { const berhenti = sin(t * 0.8) * 0.5 + 0.5 < henti; if (!berhenti) { const a = t * aduk * 2 * PI, l = 0.55 + 0.2 * sin(t * 1.7); m.sutil = { x: cos(a) * l, z: sin(a * 1.31 + t * 0.4) * l }; } if (goyang && (jedaG -= 1 / 60) <= 0) { jedaG = goyang * (0.8 + acak() * 0.4); m.goyang = 0.7 + acak() * 0.35; } };
    if (langkah === 'bumbu') { if ((sentuh -= 1 / 60) <= 0) { m.ketuk = M.BUMBU[k.masuk.indexOf(false)]; sentuh = 0.35; } }
    else if (langkah === 'ulek') { const b = k.bumbu.filter((q) => q.halus < 0.98).sort((x, y) => x.halus - y.halus)[0] || { x: 0, z: 0 }, a = t * 9; m.ulek = { x: b.x + cos(a) * 0.2, z: b.z + sin(a) * 0.2 }; }
    else if (langkah === 'api') putar(Math.min(0.62, api)); else if (langkah === 'minyak') m.tuang = k.minyak < 0.66 + (sigap ? 0 : 0.25) * acak();
    else if (langkah === 'tumis') wajan(); else if (langkah === 'isi') { if ((sentuh -= 1 / 60) <= 0) { m.ketuk = k.retak < 2 ? 'telur' : k.tambah.length && !k.sayurMasuk ? 'sayur' : 'nasi'; sentuh = 0.45; } else wajan(); }
    else if (langkah === 'kecap') { const a = t * 3; m.kecap = { x: sin(a) * 0.55 * (0.5 + 0.5 * sin(t)), z: cos(a * 0.7) * 0.5 }; } else if (langkah === 'aduk') { wajan(); const s = M.saran(k); if ((s === 'mati' || s === 'matang') && (k.bintang >= sabar || k.kenop < 0.05)) putar(0); else if (s === 'apiMati') putar(api); else if (s === 'kecilkan' && sigap) putar(0.3); else if (sigap && !k.embus) putar(api); else if (!sigap) putar(api); }
    else if (langkah === 'cetak') m.angkat = Math.min(1, (ke += 1 / 40)); else if (langkah === 'hias') { if ((sentuh -= 1 / 60) <= 0) { const i = k.hias.indexOf(null); if (i >= 0) m.taruh = { i, x: cos(i * 2) * 0.6, z: sin(i * 2) * 0.6 }; sentuh = 0.6; } } return m;
  };
}
export function memasak(sifat, benih = 1, tiap, bekal) { const k = M.mulai(benih, bekal), p = koki(typeof sifat === 'string' ? SIFAT[sifat] : sifat, benih), waktu = {}, jumlah = {}; let n = 0; while (!k.selesai && n++ < 60 * 150) { const l = k.langkah; M.maju(k, p(k)); waktu[l] = (waktu[l] || 0) + 1 / 60; for (const e of k.kabar) jumlah[e.jenis] = (jumlah[e.jenis] || 0) + 1; tiap?.(k, n); k.kabar.length = 0; } return { k, waktu, jumlah, detik: n / 60, hasil: M.hasil(k) }; }
