// Orang tiruan yang mengisi rumah: membersihkannya, memasang isi gudang, lalu membeli yang paling menambah betah dengan uang yang ada. Dipakai tes dan mainkan() di pilot.js.
import * as R from '../src/rumah/aturan.js'; import { PERABOT } from '../src/angka.js';
export function bersihkan(s) { if (!s.rumah.siap) R.masuk(s); R.bukaJendela(s); R.DEBU.forEach(([x, z]) => R.sapu(s, x, z)); s.rumah.sarang.forEach((_, i) => R.buangSarang(s, i)); R.bukaKardus(s); }
const taruh = (s, j) => { const p = R.cariTempat(s, j, R.diDinding(j) ? { w: 'B', u: 11, v: 5 } : { x: 6, z: 0, a: 0 }); return p && R.pasang(s, j, p); };
export function penata(s, belanja = true) {
  bersihkan(s); for (const j in s.rumah.gudang) while (R.punya(s, j) && taruh(s, j));
  while (belanja) { const ada = new Set(s.rumah.isi.map((t) => t.j)), mau = R.JENIS.filter((j) => PERABOT[j].harga && PERABOT[j].harga <= s.uang && !ada.has(j) && R.cariTempat(s, j, R.diDinding(j) ? { w: 'B', u: 11, v: 5 } : { x: 6, z: 0, a: 0 })).sort((a, b) => PERABOT[b].betah / PERABOT[b].harga - PERABOT[a].betah / PERABOT[a].harga)[0]; if (!mau) { const b = R.luasBerikut(s); if (b && s.uang >= b.harga && R.perluas(s)) continue; break; } if (!taruh(s, mau)) break; }
  R.hitungBetah(s);
}
