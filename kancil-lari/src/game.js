// Aturan main Kancil Lari. Tidak menyentuh layar atau Three.js, jadi bisa dites di Node.

export const LANE = 2.3;            // jarak antarjalur (meter)
const G = 36.3, JUMP = 12.35;       // lompat setinggi 2,1 m selama 0,68 detik
const LANE_SPEED = LANE / 0.16;     // pindah satu jalur butuh 0,16 detik
const DUCK_TIME = 0.62;
const BUFFER = 0.16;                // lompat yang ditekan sedikit terlalu cepat tetap dihitung

// Pak Tani: tersandung sekali membuatnya menempel selama AWAS detik. Tersandung lagi saat itu berarti tertangkap.
export const AWAS = 5;
const KEBAL = 1.3;                  // jeda aman setelah tersandung
export const DEKAT = 2.6, JAUH = 15;// jarak Pak Tani di belakang pemain (meter)
const AWAL = 2.2;                   // di awal stage ia mengejar rapat selama ini, lalu mulai tertinggal
const SUSUL = [0.36, 0.7];          // di titik-titik ini (bagian dari panjang stage) ia menyusul rapat lagi sebentar

// aksi: cara melewati rintangan. hz: setengah panjangnya di arah lari.
// guling: rintangan menggelinding mendekat, sekian kali laju pemain. tetap: tidak hilang setelah tertabrak.
export const KINDS = {
  karung: { aksi: 'lompat', hz: 0.42, top: 0.6 },
  jemuran: { aksi: 'runduk', hz: 0.2 },
  jerami: { aksi: 'hindar', hz: 0.75 },
  orangan: { aksi: 'hindar', hz: 0.35 },
  gerobak: { aksi: 'hindar', hz: 0.75 },
  batang: { aksi: 'lompat', hz: 0.35, top: 0.6 },
  buaya: { aksi: 'lompat', hz: 1.3, top: 0.55 },
  gerbang: { aksi: 'runduk', hz: 0.2 },
  batu: { aksi: 'hindar', hz: 0.7 },
  tunggul: { aksi: 'hindar', hz: 0.55 },
  kepiting: { aksi: 'lompat', hz: 0.4, top: 0.55 },
  tong: { aksi: 'lompat', hz: 0.42, top: 0.7, guling: 0.5 },
  jaring: { aksi: 'runduk', hz: 0.2 },
  selancar: { aksi: 'hindar', hz: 0.35 },
  peti: { aksi: 'hindar', hz: 0.45 },
  retak: { aksi: 'lompat', hz: 1.05, top: 0.15, tetap: true },
  lengkung: { aksi: 'runduk', hz: 0.4 },
  bongkah: { aksi: 'hindar', hz: 0.75 },
  guling: { aksi: 'hindar', hz: 0.9, guling: 0.5 },
};

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const antara = ([a, b], st, d) => a + (b - a) * Math.min(1, d / st.panjang);
export const speedAt = (st, d) => antara(st.laju, st, d);

// Susunan rintangan dan koin satu stage, dari awal sampai garis finis.
function susun(st) {
  const r = rng(st.benih), rows = [], coins = [], akhir = st.panjang - 26;
  // Jenis baru dikenalkan bertahap sepanjang stage.
  const pilih = (daftar, s) => daftar[Math.floor(r() * Math.min(daftar.length, 1 + Math.floor((s / st.panjang) * daftar.length * 1.7)))];
  let s = 38, safe = 0, same = 0, prev = 12;
  for (let i = 0; s < akhir; i++) {
    const o = [null, null, null], dulu = rows.at(-1)?.o;
    let aksi = null, hint = null;
    // Tiga baris pertama selalu sama, untuk mengenalkan gerakan.
    if (i === 0) { o[1] = st.hindar[0]; safe = r() < 0.5 ? -1 : 1; hint = 'geser'; }
    else if (i === 1) { o.fill(st.lompat[0]); aksi = 'lompat'; hint = 'lompat'; }
    else if (i === 2) { o.fill(st.runduk[0]); aksi = 'runduk'; hint = 'runduk'; }
    else {
      // Jalur aman bergeser paling banyak satu jalur per baris, jadi selalu ada jalan keluar.
      let step = Math.floor(r() * 3) - 1;
      if (same >= 2 && !step) step = r() < 0.5 ? -1 : 1;
      let to = safe + step;
      if (Math.abs(to) > 1) to = safe - step;
      same = to === safe ? same + 1 : 0;
      safe = to;
      const q = r(), [lompat, runduk] = st.gerak;
      aksi = q < lompat ? 'lompat' : q < lompat + runduk ? 'runduk' : null;
      // Rintangan yang menggelinding datang dari jauh, jadi jalurnya di baris berikut harus kosong.
      const bebas = (l) => !KINDS[dulu[l + 1]]?.guling;
      if (!bebas(safe)) aksi = null;
      if (aksi === 'lompat' && r() < st.sungai && dulu.every((k) => !KINDS[k]?.guling)) o.fill(st.lompat[0]);
      else for (let l = -1; l <= 1; l++) {
        if (!bebas(l)) continue;
        if (l === safe) { if (aksi) o[l + 1] = pilih(st[aksi], s); }
        else if (r() < st.padat) { const k = r(); o[l + 1] = pilih(st[k < 0.55 ? 'hindar' : k < 0.8 ? 'lompat' : 'runduk'], s); }
      }
      if (!o.some(Boolean)) { const l = [-1, 0, 1].find((l) => l !== safe && bebas(l)); if (l !== undefined) o[l + 1] = pilih(st.hindar, s); }
    }
    rows.push({ s, o, safe, aksi, hint });

    // Koin memandu pemain ke jalur aman.
    if (i < 3 || r() < 0.82) {
      const v = speedAt(st, s), T = (2 * JUMP) / G, line = [];
      if (aksi === 'lompat') for (let i = -2; i <= 2; i++) { const t = T / 2 + i * T * 0.19; line.push([s + (t - T / 2) * v, JUMP * t - (G * t * t) / 2 + 0.75]); }
      else if (aksi === 'runduk') for (let i = -2; i <= 2; i++) line.push([s + i * 1.7, 0.6]);
      else for (let i = 0; i < 5; i++) line.push([s - 4 + i * 1.9, 0.75]);
      for (const [cs, y] of line) if (cs > prev + 3) coins.push({ s: cs, l: safe, y, got: 0 });
    }
    prev = s;
    s += speedAt(st, s) * antara(st.jeda, st, s);
  }
  // Lurusan terakhir tanpa rintangan, tinggal koin menuju garis finis.
  for (let i = 0; i < 7; i++) coins.push({ s: st.panjang - 17 + i * 2, l: safe, y: 0.75, got: 0 });
  return { rows, coins };
}

// dari: titik lanjut { d, koin, sandung } kalau lari sebelumnya terputus.
export function createRun(stage, dari = {}) {
  const { rows, coins } = susun(stage), d = dari.d || 0;
  return {
    stage, total: coins.length, koin: dari.koin || 0, sandung: dari.sandung || 0,
    d, v: speedAt(stage, d), lane: 0, x: 0, y: 0, vy: 0, duck: 0, duckNext: false, buffer: 0,
    tani: d ? JAUH : 3.1, awal: d ? 0 : AWAL, susul: SUSUL.map((x) => x * stage.panjang).filter((x) => x > d), awas: 0, kebal: 0, lambat: 0, kalah: false, menang: false, hit: null,
    rows: rows.filter((w) => w.s > d + (d && 20)), coins: coins.filter((c) => c.s > d + (d && 12)), events: [],
  };
}

export function act(run, a) {
  if (run.kalah || run.menang) return;
  if (a === 'kiri' || a === 'kanan') {
    const l = Math.max(-1, Math.min(1, run.lane + (a === 'kiri' ? -1 : 1)));
    if (l !== run.lane) { run.lane = l; run.events.push('geser'); }
  } else if (a === 'lompat') {
    if (run.y > 0) run.buffer = BUFFER;
    else { run.vy = JUMP; run.y = 1e-4; run.duck = 0; run.events.push('lompat'); }
  } else if (a === 'runduk') {
    if (run.y > 0) { run.vy = Math.min(run.vy, -24); run.duckNext = true; }
    else run.duck = DUCK_TIME;
    run.events.push('runduk');
  }
}

// Gerak tubuh saja, dipakai juga untuk adegan penutup.
export function gerak(run, dt) {
  const tx = run.lane * LANE, dx = tx - run.x, mx = LANE_SPEED * dt;
  run.x = Math.abs(dx) <= mx ? tx : run.x + Math.sign(dx) * mx;
  run.duck = Math.max(0, run.duck - dt);
  run.buffer = Math.max(0, run.buffer - dt);
  if (run.y > 0) {
    run.vy -= G * dt;
    run.y += run.vy * dt;
    if (run.y <= 0) {
      run.y = 0; run.vy = 0; run.events.push('mendarat');
      if (run.duckNext) { run.duck = DUCK_TIME; run.duckNext = false; run.buffer = 0; }
      else if (run.buffer) act(run, 'lompat');
    }
  }
}

export function step(run, dt) {
  if (run.kalah || run.menang) return;
  run.lambat = Math.max(0, run.lambat - dt / 0.9);
  run.kebal = Math.max(0, run.kebal - dt);
  run.v = speedAt(run.stage, run.d) * (1 - 0.5 * run.lambat);
  run.d += run.v * dt;
  gerak(run, dt);

  // Pak Tani cepat mendekat, tapi tertinggal pelan-pelan.
  if (run.awas > 0) { run.awas = Math.max(0, run.awas - dt); if (!run.awas) run.events.push('lolos'); }
  run.awal = Math.max(0, run.awal - dt);
  if (run.d >= run.susul[0]) { run.susul.shift(); if (!run.awas) { run.awal = AWAL + 0.6; run.events.push('susul'); } }
  const jeda = (run.awas > 0 ? DEKAT : run.awal > 0 ? 3.1 : JAUH) - run.tani;
  run.tani += Math.max(-14 * dt, Math.min(2 * dt, jeda));

  for (const c of run.coins) {
    if (c.s - run.d > 3) break;
    if (!c.got && Math.abs(c.s - run.d) < 0.8 && Math.abs(c.l * LANE - run.x) < 1.1 && Math.abs(run.y + 0.7 - c.y) < 1.15) {
      c.got = 1; run.koin++; run.events.push('koin'); run.last = c;
    }
  }
  for (const w of run.rows) {
    if (w.s - run.d > 3) break;
    if (run.kebal > 0) break;
    for (let l = -1; l <= 1; l++) {
      const jenis = w.o[l + 1], k = KINDS[jenis];
      if (!k || Math.abs(w.s - run.d) * (1 + (k.guling || 0)) > k.hz + 0.3 || Math.abs(l * LANE - run.x) > 1.25) continue;
      if (k.aksi === 'lompat' && run.y > k.top) continue;
      if (k.aksi === 'runduk' && run.duck > 0 && run.y < 0.3) continue;
      run.hit = jenis; run.kena = { w, l };
      if (!k.tetap) w.o[l + 1] = null;
      if (run.awas > 0) { run.kalah = true; run.events.push('tertangkap'); return; }
      run.awas = AWAS; run.kebal = KEBAL; run.lambat = 1; run.sandung++;
      run.events.push('sandung');
      break;
    }
  }
  while (run.rows.length && run.rows[0].s < run.d - 12) run.rows.shift();
  while (run.coins.length && run.coins[0].s < run.d - 12) run.coins.shift();
  if (run.d >= run.stage.panjang) { run.menang = true; run.events.push('sampai'); }
}

// Bintang: sampai finis, mengumpulkan cukup koin, dan tidak tersandung sama sekali.
export const CUKUP = 0.7;
export const bintang = (run) => [run.menang, run.menang && run.koin >= Math.ceil(run.total * CUKUP), run.menang && !run.sandung];
