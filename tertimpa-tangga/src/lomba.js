// Tiga lomba 17-an dan jarum keseimbangan, tanpa tampilan. ketuk(i) dipanggil saat pemain i mengetuk, maju(dt) tiap bingkai. Lombanya selesai begitu juara terisi.
export const LOMBA_INFO = {
  tarik: { nama: 'Tarik tambang', cara: 'Ketuk secepatnya sampai lawan masuk kubangan.' },
  kerupuk: { nama: 'Makan kerupuk', cara: 'Ketuk waktu kerupuknya sampai di mulut.' },
  bantal: { nama: 'Gebuk bantal', cara: 'Ketuk begitu muncul GEBUK. Awas, ada kata yang mirip.' },
};
const kabar = (L, k) => L.kabar.push(k);
function tarik(acak, bot) {
  const L = { posisi: 0, hentak: [0, 0], lama: 5.5 }, ritme = bot.map(() => 5.1 + acak() * 1.8), nanti = bot.map(() => 0.2 + acak() * 0.2);
  L.ketuk = (i) => { if (L.juara !== null) return; L.posisi += i ? 0.08 : -0.08; L.hentak[i] = 1; kabar(L, { t: 'tarik', i }); if (Math.abs(L.posisi) >= 1) L.juara = L.posisi < 0 ? 0 : 1; };
  L.langkah = (dt) => { for (const i of [0, 1]) { L.hentak[i] = Math.max(0, L.hentak[i] - dt * 6); if (bot[i] && (nanti[i] -= dt) <= 0) { nanti[i] += 1 / (ritme[i] * (0.75 + acak() * 0.5)); L.ketuk(i); } } if (L.juara === null && L.t >= L.lama) L.juara = L.posisi === 0 ? (acak() < 0.5 ? 0 : 1) : L.posisi < 0 ? 0 : 1; };
  return L;
}
export const GIGITAN = 4, MULUT = 0.1; // gigitan untuk menang, dan sedekat apa kerupuknya harus ke mulut
function kerupuk(acak, bot) {
  const L = { sisa: [GIGITAN, GIGITAN], fase: [Math.PI, Math.PI], macet: [0, 0], gigit: [0, 0], lama: 14 }, niat = [null, null];
  L.jarak = (i) => (1 - Math.cos(L.fase[i])) / 2; // 0 waktu kerupuknya menempel di mulut
  L.ketuk = (i) => { if (L.juara !== null || L.macet[i] > 0) return; const kena = L.jarak(i) < MULUT; L.gigit[i] = 1; L.macet[i] = kena ? 0.2 : 0.42; if (kena) L.sisa[i]--; kabar(L, { t: kena ? 'gigit' : 'meleset', i }); if (!L.sisa[i]) L.juara = i; };
  L.langkah = (dt) => {
    for (const i of [0, 1]) {
      const w = 5.4 + (GIGITAN - L.sisa[i]) * 0.75, dulu = Math.floor(L.fase[i] / (Math.PI * 2)); L.fase[i] += dt * w; L.gigit[i] = Math.max(0, L.gigit[i] - dt * 5); L.macet[i] = Math.max(0, L.macet[i] - dt);
      if (bot[i]) { if (niat[i] === null) niat[i] = acak() < 0.8 ? acak() * 0.09 : 0.26 + acak() * 0.1; const s = ((L.fase[i] + Math.PI) % (Math.PI * 2)) - Math.PI; if (niat[i] !== null && s >= (niat[i] - 0.05) * w && s < 2.4) { L.ketuk(i); niat[i] = undefined; } if (Math.floor(L.fase[i] / (Math.PI * 2)) !== dulu || niat[i] === undefined) if (s > 2.4 || s < -2.4) niat[i] = null; }
    }
    if (L.juara === null && L.t >= L.lama) L.juara = L.sisa[0] === L.sisa[1] ? (acak() < 0.5 ? 0 : 1) : L.sisa[0] < L.sisa[1] ? 0 : 1;
  };
  return L;
}
export const MIRIP = ['GEBAK', 'GEPUK', 'GEROBAK', 'GERAK'];
function bantal(acak, bot) {
  const L = { skor: [0, 0], aba: null, asli: false, jeda: 0, lama: 40, pukul: [0, 0], babak: 0 }; let jadwal = [], jam = 0, reaksi = [0, 0], terkecoh = [false, false];
  const babak = () => { L.babak++; jam = 0; L.aba = null; L.asli = false; const n = acak() < 0.6 ? (acak() < 0.35 ? 2 : 1) : 0; let w = 0.75 + acak() * 0.7; jadwal = []; for (let i = 0; i < n; i++) { jadwal.push([w, MIRIP[Math.floor(acak() * MIRIP.length)]], [w + 0.62, null]); w += 0.95 + acak() * 0.6; } jadwal.push([w, 'GEBUK']); reaksi = bot.map(() => 0.4 + acak() * 0.34); terkecoh = bot.map(() => acak() < 0.05); }; babak();
  const kena = (i, kepagian) => { L.skor[i]++; L.pukul[i] = 1; L.jeda = 0.95; L.aba = null; kabar(L, { t: 'pukul', i, kepagian }); if (L.skor[i] >= 2) L.juara = i; };
  // b: babak yang dilihat pengetuknya. Ketukan untuk babak yang sudah lewat tidak dihitung, karena kabarnya bisa terlambat sampai di HP lain.
  L.ketuk = (i, b = L.babak) => { if (L.juara !== null || L.jeda > 0 || (b - L.babak) % 4) return; if (L.asli) kena(i, false); else kena(1 - i, true); };
  L.langkah = (dt) => {
    for (const i of [0, 1]) L.pukul[i] = Math.max(0, L.pukul[i] - dt * 3.2); if (L.juara !== null) return; if (L.t >= L.lama) { L.juara = L.skor[0] === L.skor[1] ? (acak() < 0.5 ? 0 : 1) : L.skor[0] > L.skor[1] ? 0 : 1; return; } if (L.jeda > 0) { L.jeda -= dt; if (L.jeda <= 0) babak(); return; } jam += dt;
    while (jadwal.length && jam >= jadwal[0][0]) { const [w, k] = jadwal.shift(); L.aba = k; L.asli = k === 'GEBUK'; L.sejak = w; kabar(L, { t: 'aba', kata: k, asli: L.asli }); }
    for (const i of acak() < 0.5 ? [0, 1] : [1, 0]) if (bot[i] && L.jeda <= 0 && L.aba) { if (L.asli ? jam - L.sejak >= reaksi[i] : terkecoh[i] && jam - L.sejak >= reaksi[i] * 0.9) L.ketuk(i); }
  };
  return L;
}
/** bot: [kiri, kanan], true kalau dimainkan komputer. acak: fungsi angka acak 0 sampai 1. */
export function buatLomba(jenis, acak, bot) {
  const L = Object.assign({ tarik, kerupuk, bantal }[jenis](acak, bot), { jenis, bot, t: 0, juara: null }); L.kabar = [];
  L.maju = (dt) => { if (L.juara === null) L.t += dt; L.langkah(dt); return L.kabar.splice(0); }; return L;
}

/* Jarum untuk naik tangga dan tiang pinang: bergoyang dari -1 sampai 1, selamat kalau dihentikan di tengah. */
export const JARUM = { tangga: [{ lebar: 0.42, lama: 1.75 }, { lebar: 0.36, lama: 1.5 }, { lebar: 0.3, lama: 1.3 }], tiang: [{ lebar: 0.42, lama: 1.6 }, { lebar: 0.34, lama: 1.4 }, { lebar: 0.28, lama: 1.22 }] };
/** Jarum untuk satu permintaan dari aturan.js. Tiang yang sudah kesat memberi bagian hijau yang lebih lebar. */
export const jarumUntuk = (k) => { const j = JARUM[k.perlu][k.perlu === 'tangga' ? k.teras : k.tingkat]; return { ...j, lebar: j.lebar + Math.min(5, k.kesat || 0) * 0.05 }; };
export const letakJarum = (t, lama) => Math.sin((t / lama) * Math.PI * 2 + 1.1);
