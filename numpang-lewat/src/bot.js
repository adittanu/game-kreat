// Penyintas yang digerakkan komputer: teman main, dan alat untuk menimbang angka permainan.
// Dia hanya memakai yang bisa diketahui orang: hantu yang kelihatan, jangkrik yang diam, tanda dari arwah, dan teman yang menyahut.
import { ANGKA, aktif, bebas, diGaib, ruang, tawaran } from './aturan.js'; import { jarak, terlihat } from './ruang.js'; import { acak } from './peta.js'; import { menyamar, sedangMengejar } from './hantu.js';
const { hypot, sin, cos, PI, min, max } = Math;
export const SIFAT = {
  pemula: { cek: 0.62, sadar: 0.75, takut: 9, sembunyi: 0.25, balik: 0.5, curiga: 0.15, setia: 0.6 }, biasa: { cek: 0.8, sadar: 0.4, takut: 8, sembunyi: 0.4, balik: 0.35, curiga: 0.4, setia: 0.85 }, jago: { cek: 0.95, sadar: 0.18, takut: 6.5, sembunyi: 0.5, balik: 0.25, curiga: 0.7, setia: 1 },
};
export function buatBot(sifat = 'biasa', benih = 1) {
  const S = SIFAT[sifat], r = acak(benih * 31 + 7); let jalur = null, tj = 0, ingat = null, sadar = 0, lari = 0, sepi = 0, niatCek = null, tekanJeda = 0, mauSembunyi = false, dulu = false, keLampu = -1, macet = 0, lama = null, tujuKabur = null, baruLompat = false, nilai = 0, tugas = null, tt = 0, cariGaib = [], palsu = 0, mauCuriga = false, geserLalu = 0, pohonCuriga = 0;
  const ikuti = (s, p, ke, pelan) => {
    const b = ruang(s); if (!jalur || tj <= 0 || hypot(jalur.ke.x - ke.x, jalur.ke.z - ke.z) > 0.8) { const c = b.orang.cari(p, ke); jalur = c && { ...c, ke: { x: ke.x, z: ke.z } }; tj = 0.6; } if (!jalur) return {};
    while (jalur.titik.length > 1 && hypot(p.x - jalur.titik[0].x, p.z - jalur.titik[0].z) < 0.4) jalur.titik.shift(); const q = jalur.titik[0], d = hypot(q.x - p.x, q.z - p.z) || 1, k = pelan ? 0.5 : 1, m = { x: ((q.x - p.x) / d) * k, z: ((q.z - p.z) / d) * k };
    const t = tawaran(s, p); if (tekanJeda <= 0 && t?.j === 'lompat' && jalur.titik.slice(0, 5).some((u) => !b.orang.bebas(u.x, u.z) && (u.x - p.x) * (t.q.x - p.x) + (u.z - p.z) * (t.q.z - p.z) > 0 && hypot(u.x - p.x, u.z - p.z) < 1.4)) { m.tekan = true; tekanJeda = 0.3; } return m;
  };
  /* Memilih pekerjaan: menolong, mengobati, cuci muka, memompa, atau membuka gapura. */
  function pilihTugas(s, p) {
    const P = ruang(s).peta, teman = s.orang.filter((q) => q !== p && aktif(q)), hilang = teman.filter(diGaib), sisa = ANGKA.kokok.at(-1) - s.t, bot = teman.filter((q) => q.bot && bebas(q) && q.sepi > 2), h = ingat && s.t - ingat.t < 14 ? ingat : null, terdekat = (q) => !bot.some((o) => jarak(o, q) < jarak(p, q) - 0.5), buka = s.gapura.findIndex((g) => g.buka);
    if (hilang.length && sisa > 25 && S.setia > (buka >= 0 ? 0.7 : 0)) { const q = hilang.sort((a, b) => a.lagi.sisa - b.lagi.sisa).find((o) => terdekat(o) || o.lagi.sisa < 18); if (q && !(p.luka && buka >= 0)) return { j: 'tolong', o: q.no }; }
    if (buka >= 0) return { j: 'keluar', i: buka }; if (s.siap) { const n = P.kentongan.map((k, i) => [s.gapura[i].p >= 1 ? -9 : jarak(p, k) - (h ? jarak(h, k) * 0.7 : 0) - s.gapura[i].p * 14, i]).sort((a, b) => a[0] - b[0])[0]; return { j: 'kentongan', i: n[1] }; }
    const sakit = teman.filter((q) => bebas(q) && q.luka && jarak(p, q) < (p.siapa === 'yanti' ? 15 : 7) && (!h || jarak(h, q) > 9) && s.t - q.diobati > 0.5).sort((a, b) => jarak(p, a) - jarak(p, b))[0]; if (sakit && terdekat(sakit)) return { j: 'obati', o: sakit.no };
    if (p.luka && (jarak(p, P.sumur) < 26 || p.gaib) && !(h && jarak(h, P.sumur) < 7)) return { j: 'cuci' };
    let n = 1e9, pilih = -1; P.petromak.forEach((l, j) => { if (s.lampu[j].nyala) return; const ramai = teman.filter((q) => q.lagi?.j === 'pompa' && q.lagi.i === j).length, v = jarak(p, l) - s.lampu[j].p * 14 + ramai * 11 - (h ? hypot(h.x - l.x, h.z - l.z) * 0.6 : 0) + r() * 5 - (j === keLampu ? 4 : 0); if (v < n) { n = v; pilih = j; } }); keLampu = pilih; return { j: 'pompa', i: pilih };
  }
  return function pikir(s, i, dt) {
    const p = s.orang[i], h = s.hantu, b = ruang(s), P = b.peta, d = jarak(p, h); if (!aktif(p)) return {}; tj -= dt; lari -= dt; tekanJeda -= dt; tt -= dt;
    // Yang menyamar baru dikenali kalau sudah dekat dan orangnya curiga: temannya tidak membawa senter.
    const palsuDekat = h.mode === 'samar' && d < 6.5 && terlihat(p, h, b.tinggi); if (palsuDekat) { if (!palsu) mauCuriga = r() < S.curiga; palsu += dt; } else palsu = max(0, palsu - dt * 0.2); if (h.mode === 'pisang' && h.geser !== geserLalu) { if (h.geser > geserLalu && d < 7 && terlihat(p, h, b.tinggi) && r() < S.curiga * 0.5) pohonCuriga = 4; geserLalu = h.geser; } pohonCuriga = max(0, pohonCuriga - dt); // pohon pisangnya kelihatan bergeser
    const terbaca = !menyamar(h) || pohonCuriga > 0 || (palsuDekat && mauCuriga && palsu > S.sadar * 2 + 0.3);
    const lihat = h.mode !== 'tidur' && terbaca && ((d < (p.siapa === 'karso' ? 17 : 13) && terlihat(p, h, b.tinggi)) || d < (p.siapa === 'karso' ? 11 : 7.5)); if (lihat) { sadar += dt; if (sadar > S.sadar) ingat = { x: h.x, z: h.z, t: s.t }; } else sadar = 0; if (s.sorot > 0) ingat = { x: h.x, z: h.z, t: s.t };
    const kejar = sedangMengejar(h) && (h.sasaran === i || d < 8), lemah = ['puas', 'jatuh', 'silau', 'guling'].includes(h.mode), gawat = ingat && s.t - ingat.t < 2.5 && (d < S.takut || (kejar && h.sasaran === i) || (lemah && d < 11));
    if (p.lagi?.j === 'lompat') { baruLompat = true; return m0(jalur, p); } if (baruLompat) { baruLompat = false; tj = 0; nilai = 0; }
    const cincin = (l) => { if (l.cek) { if (!niatCek) niatCek = l.cek.zona + (r() < S.cek ? ANGKA.cek.lebar * (0.15 + r() * 0.7) : (r() < 0.5 ? -0.08 : ANGKA.cek.lebar + 0.03)); if (l.cek.t / ANGKA.cek.lama >= niatCek) { niatCek = null; return { tekan: true }; } } else niatCek = null; return {}; };
    if (p.lagi) {
      const l = p.lagi; if (l.j === 'sembunyi') { sepi = d > 8 || menyamar(h) ? sepi + dt : 0; if (sepi > 1.2 || l.t > 25) { sepi = 0; mauSembunyi = false; return { x: sin(s.t), z: cos(s.t) }; } return { tahan: d < 4.6 && (p.napas > 0.12 || p.tahan) }; }
      if (l.j === 'pompa') { if (gawat) { lari = 3; tt = 0; return arahLari(s, p); } if (tt <= 0) { tt = 3; const t = pilihTugas(s, p); if (t.j === 'tolong' || t.j === 'obati') { tugas = t; return { x: sin(p.hadap + PI), z: cos(p.hadap + PI) }; } } return cincin(l); } if (l.j === 'gaib') return cincin(l);
      if (l.j === 'kentongan') { if (gawat && d < 4 && !(s.gapura[l.i].p > 0.75)) { lari = 2; return arahLari(s, p); } return { tekan: true }; } if (l.j === 'tolong') return gawat && d < 3 ? arahLari(s, p) : {}; if (l.j === 'cuci' || l.j === 'obati') return gawat ? arahLari(s, p) : {}; return {};
    }
    // Gapuranya sudah terbuka dan dia lebih dekat ke sana daripada hantunya: langsung keluar.
    const pintu = P.gapura.filter((g, j) => s.gapura[j].buka).map((g) => ({ x: g.x, z: g.z + g.ke * 0.6 })).find((g) => jarak(p, g) < jarak(h, g) - 0.8); if (pintu && (gawat || jarak(p, pintu) < 6)) { if (gawat || !s.orang.some((q) => q !== p && aktif(q) && diGaib(q)) || S.setia < 0.7) return ikuti(s, p, pintu, false); }
    if (gawat && p.jurus > 0 && kejar && h.sasaran === i && d < 4.5 && !lemah && terlihat(p, h, b.tinggi)) return { ...arahLari(s, p), jurus: true };
    if (gawat) lari = kejar || lemah ? 3.2 : 1.6; if (lari > 0 && ingat) {
      const t = tawaran(s, p); tt = 0; if (tekanJeda <= 0 && t) { if (t.j === 'robohkan' && d < 4.2 && kejar && (t.q.x - p.x) * (h.x - p.x) + (t.q.z - p.z) * (h.z - p.z) > 0) { tekanJeda = 0.4; return { tekan: true }; } if (t.j === 'masuk' && !terlihat(p, h, b.tinggi) && d > 4 && mauSembunyi) { tekanJeda = 0.5; return { tekan: true }; } } if (kejar && !dulu) mauSembunyi = r() < S.sembunyi; dulu = kejar; if (mauSembunyi && d > 5 && !terlihat(p, h, b.tinggi)) { const q = P.sembunyi.map((o) => [jarak(o, p), o]).sort((a, c) => a[0] - c[0])[0]; if (q[0] < 6 && jarak(q[1], h) > q[0]) return ikuti(s, p, { x: q[1].x + sin(q[1].hadap) * 0.9, z: q[1].z + cos(q[1].hadap) * 0.9 }); } return arahLari(s, p);
    }
    dulu = false; if (s.t - p.diobati < 0.25) return {}; // sedang diobati teman: diam dulu
    if (tt <= 0 || !tugas) { const t = pilihTugas(s, p); if (t.j === 'tolong' && !(tugas?.j === 'tolong' && tugas.o === t.o)) cariGaib = []; tugas = t; tt = 1.6 + r(); }
    let ke = null, pelan = false; const t = tawaran(s, p), T = tugas, teman = T.o !== undefined ? s.orang[T.o] : null;
    if (T.j === 'tolong') { // menyisir tempat yang mungkin sambil memukul panci, sampai temannya menyahut
      if (!teman || !diGaib(teman) || !aktif(teman)) { tugas = null; return {}; } if (t?.j === 'tolong' && tekanJeda <= 0) { tekanJeda = 0.3; return { tekan: true }; } if (teman.tanda > 0) ke = teman; else { if (tekanJeda <= 0 && t?.j === 'panci' && p.panci <= 0) { tekanJeda = 1.2 + r(); return { ...(jalur ? ikuti(s, p, jalur.ke, false) : {}), tekan: true }; } if (!cariGaib.length) cariGaib = P.gaib.map((q, j) => j).sort((a, c) => jarak(P.gaib[a], p) - jarak(P.gaib[c], p)); while (cariGaib.length > 1 && jarak(P.gaib[cariGaib[0]], p) < 5) cariGaib.shift(); ke = P.gaib[cariGaib[0]]; }
    } else if (T.j === 'obati') { if (!teman || !teman.luka || !bebas(teman)) { tugas = null; return {}; } if (t?.j === 'obati' && tekanJeda <= 0) { tekanJeda = 0.6; return { tekan: true }; } ke = teman; }
    else if (T.j === 'cuci') { if (!p.luka) { tugas = null; return {}; } ke = P.sumur; } else if (T.j === 'keluar') ke = { x: P.gapura[T.i].x, z: P.gapura[T.i].z + P.gapura[T.i].ke * 0.6 }; else if (T.j === 'kentongan') ke = P.kentongan[T.i]; else { if (T.i < 0 || s.lampu[T.i].nyala || s.siap) { tugas = null; return {}; } ke = P.petromak[T.i]; }
    if (d < 11 && !kejar && !menyamar(h) && h.mode !== 'tidur') pelan = d < 8 && T.j !== 'keluar'; if (t && ['pompa', 'kentongan', 'cuci'].includes(t.j) && (t.j === T.j) && tekanJeda <= 0) { tekanJeda = 0.3; return { tekan: true }; }
    macet = lama && hypot(lama.x - p.x, lama.z - p.z) < dt * 0.4 ? macet + dt : 0; lama = { x: p.x, z: p.z }; if (macet > 0.8) { if (macet > 1.3) macet = 0; tj = 0; const a = r() * PI * 2; return { x: sin(a), z: cos(a) }; } return ikuti(s, p, ke, pelan);
  };
  // Lari ke tempat yang bisa dicapai lebih dulu daripada hantunya, lewat jalan yang tidak terpotong olehnya.
  function arahLari(s, p) {
    const b = ruang(s), h = s.hantu; nilai -= 1 / 20;
    if (!tujuKabur || jarak(p, tujuKabur) < 1 || nilai <= 0) {
      nilai = 1; const asal = new Int32Array(b.orang.banyak), darinya = b.hantu.jarakSemua(h, 50), dariku = b.orang.jarakSemua(p, 22, darinya, asal); let pilih = -1, n = -1e9; const tengah = tujuKabur && { ...tujuKabur };
      // Dipilih dari contoh acak: unggul jauh dari hantunya, cukup jauh dari sini, dan kalau bisa tidak kelihatan olehnya.
      const calon = [[], []]; for (let c = 0; c < b.orang.banyak; c++) { const a = dariku[c]; if (a < 21 && b.orang.bebasNo(c)) calon[a >= 5 ? 0 : 1].push(c); } const isi = calon[0].length ? calon[0] : calon[1];
      for (let k = 0; k < min(isi.length, 220); k++) { const c = isi[Math.floor(r() * isi.length)], a = dariku[c], q = b.orang.titik(c); let w = min(darinya[c], 60) - a * 0.95 + min(a, 14) * 0.45; if (tengah) w -= min(8, hypot(q.x - tengah.x, q.z - tengah.z)) * 0.6; if (w > n - 4 && !terlihat(h, q, b.tinggi)) w += 4; if (w > n) { n = w; pilih = c; } }
      if (pilih >= 0) { const titik = []; for (let c = pilih; c >= 0; c = asal[c]) titik.push(b.orang.titik(c)); titik.reverse(); tujuKabur = b.orang.titik(pilih); jalur = { titik: titik.length > 1 ? titik.slice(1) : titik, ke: { ...tujuKabur } }; tj = 9; } else { tujuKabur = null; jalur = null; }
    }
    if (!tujuKabur) { const d = jarak(p, h) || 1; return { x: (p.x - h.x) / d, z: (p.z - h.z) / d }; } return ikuti(s, p, tujuKabur, false);
  }
}
const m0 = (jalur, p) => { const q = jalur?.titik.at(-1); if (!q) return {}; const d = hypot(q.x - p.x, q.z - p.z) || 1; return { x: (q.x - p.x) / d, z: (q.z - p.z) / d }; };

/** Regu teman yang digerakkan komputer. Tiap teman berpikir 20 kali sedetik dan bergantian, supaya HP tidak tersendat.
    sifat: satu nama untuk semua, atau kosong berarti campuran. Kalau hantunya digerakkan orang, campurannya lebih pintar. semua: yang pertama ikut digerakkan juga, untuk menimbang dan mengetes. */
export function buatRegu(s, { sifat = null, semua = false, benih = s.benih } = {}) {
  const campur = s.hantu.manusia ? ['jago', 'biasa', 'jago', 'biasa'] : ['biasa', 'pemula', 'biasa', 'jago'], isi = s.orang.map((p, i) => (p.bot || semua ? buatBot(sifat || campur[(benih + i) % 4], benih * 5 + i) : null)), sela = s.orang.map((_, i) => (i * 0.05) / s.orang.length);
  return (dt) => { isi.forEach((b, i) => { if (!b || (sela[i] += dt) < 0.05 - 1e-6) return; const n = min(0.1, sela[i]); sela[i] = 0; const p = s.orang[i], tekan = p.niat?.tekan, m = b(s, i, n); p.niat = { x: m.x || 0, z: m.z || 0, tekan: !!(m.tekan || tekan), tahan: !!m.tahan, jurus: !!m.jurus }; }); };
}
