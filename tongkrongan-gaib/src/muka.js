// Muka para hantu, digambar dengan canvas di bidang 512 x 512. Dipakai untuk model 3D dan untuk gambar di kartu.
const el = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };
const isi = (c, w) => { c.fillStyle = w; c.fill(); };
const garis = (c, w, t) => { c.strokeStyle = w; c.lineWidth = t; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); };
// Noda lembut yang memudar ke tepi.
function pudar(c, x, y, r, rgb, a, sx = 1, sy = 1) {
  c.save(); c.translate(x, y); c.scale(sx, sy);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(0.55, `rgba(${rgb},${a * 0.62})`); g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g; c.fillRect(-r, -r, r * 2, r * 2); c.restore();
}
const kilau = (c, x, y, r) => { el(c, x - r * 0.42, y - r * 0.45, r * 0.42); isi(c, '#fff'); el(c, x + r * 0.35, y + r * 0.4, r * 0.18); isi(c, 'rgba(255,255,255,.75)'); };
// Mata orang kesurupan.
const pusaran = (c, x, y, r, w, t, awal = 0) => { c.beginPath(); for (let i = 0; i <= 80; i++) { const q = i / 80, a = awal + q * Math.PI * 5.4; c.lineTo(x + Math.cos(a) * r * q, y + Math.sin(a) * r * q); } garis(c, w, t); };
// Mata merem rapat, bentuknya > <.
const rapat = (c, x, y, s, r, w, t) => { c.beginPath(); c.moveTo(x - s * r, y - r * 0.62); c.lineTo(x + s * r * 0.72, y); c.lineTo(x - s * r, y + r * 0.62); garis(c, w, t); };

// Mbak Kunti: usil, matanya setengah merem, senyumnya kelebaran.
// mata: sayu, ketawa, melotot, sebal, kaget, merem, pusing. mulut: lebar, manyun, bulat, lidah.
export function mukaKunti(c, { lirik = 0, mata = 'sayu', mulut = 'lebar' } = {}) {
  const T = '#1c1026';
  for (const s of [-1, 1]) {
    const x = 256 + s * 88, alis = (y1, y2) => { c.beginPath(); c.moveTo(x - s * 40, y1); c.quadraticCurveTo(x + s * 10, (y1 + y2) / 2 - 27, x + s * 54, y2); garis(c, '#2a1a38', 9); };
    pudar(c, x, 250, 104, '88,48,124', 0.95, 1, 0.98);
    pudar(c, 256 + s * 170, 350, 66, '255,92,130', 0.6, 1.15, 0.72);
    if (mata === 'ketawa') { c.beginPath(); c.moveTo(x - 52, 268); c.quadraticCurveTo(x, 196, x + 52, 268); garis(c, T, 17); continue; }
    if (mata === 'merem') { rapat(c, x, 254, s, 44, T, 17); alis(174, 188); continue; }
    if (mata !== 'sayu' && mata !== 'sebal') {
      el(c, x, 248, 68, 74); isi(c, '#fffdf4'); c.save(); c.clip(); pudar(c, x, 164, 92, '132,104,170', 0.5, 1.2, 0.6); c.restore(); el(c, x, 248, 68, 74); garis(c, T, 9);
      if (mata === 'pusing') pusaran(c, x, 248, 50, '#8b2fd0', 12, s > 0 ? 0 : 2);
      else { const r = mata === 'kaget' ? 10 : 15, px = x + lirik * 26 - s * 8; el(c, px, 254, r, r * 1.13); isi(c, '#170d20'); kilau(c, px, 254, r); }
      for (const a of [-2.35, -1.95, -1.57, -1.19, -0.79]) { c.beginPath(); c.moveTo(x + Math.cos(a) * 70, 248 + Math.sin(a) * 76); c.lineTo(x + Math.cos(a) * 88, 248 + Math.sin(a) * 96); garis(c, T, 7); }
      if (mata === 'kaget') alis(112, 134); else alis(128, 126); continue;
    }
    // Kelopak yang turun membuat tatapannya mengejek; kalau sebal, turunnya miring ke tengah.
    const m = mata === 'sebal' ? -20 : 7, turun = mata === 'sebal' ? 12 : 0;
    c.save(); el(c, x, 252, 58, 63, s * 0.06); isi(c, '#fffdf4'); c.clip();
    pudar(c, x, 176, 96, '132,104,170', 0.55, 1.2, 0.7);
    el(c, x + lirik * 24 - s * 7, 264 + turun, 21, 24); isi(c, '#170d20'); kilau(c, x + lirik * 24 - s * 7, 264 + turun, 21);
    c.beginPath(); c.moveTo(x - 70, 170); c.lineTo(x + 70, 170); c.lineTo(x + 70, 222 + turun + s * m); c.quadraticCurveTo(x, 236 + turun, x - 70, 222 + turun - s * m); c.closePath(); isi(c, '#cdb9dc');
    c.restore();
    c.beginPath(); c.moveTo(x - 60, 226 + turun - s * m); c.quadraticCurveTo(x, 239 + turun, x + 60, 226 + turun + s * m); garis(c, T, 11);
    for (const [dx, dy, u] of [[56, -6, 20], [46, -15, 15]]) { c.beginPath(); c.moveTo(x + s * dx * 0.95, 226 + turun + m * 0.9 + dy * 0.2); c.lineTo(x + s * (dx + u), 226 + turun + m * 0.9 + dy - u * 0.55); garis(c, T, 7); }
    if (mata === 'sebal') { c.beginPath(); c.moveTo(x - s * 44, 196); c.lineTo(x + s * 46, 162); garis(c, '#2a1a38', 11); } else { c.beginPath(); c.moveTo(x - s * 38, 166); c.quadraticCurveTo(x + s * 14, 136, x + s * 56, 160); garis(c, '#2a1a38', 9); }
  }
  el(c, 247, 316, 4, 6); isi(c, 'rgba(110,70,120,.6)'); el(c, 266, 316, 4, 6); isi(c, 'rgba(110,70,120,.6)');
  if (mulut === 'manyun') { c.beginPath(); c.moveTo(206, 398); c.quadraticCurveTo(230, 366, 256, 378); c.quadraticCurveTo(282, 366, 306, 398); garis(c, '#5d1030', 12); c.beginPath(); c.moveTo(232, 412); c.quadraticCurveTo(256, 424, 280, 412); garis(c, 'rgba(93,16,48,.5)', 7); return; }
  if (mulut === 'bulat') { el(c, 256, 398, 40, 50); isi(c, '#43091f'); c.save(); c.clip(); el(c, 256, 446, 34, 26); isi(c, '#e2506f'); c.restore(); el(c, 256, 398, 40, 50); garis(c, '#2b0817', 9); return; }
  // Senyum lebar dengan gigi rapi dan dua taring kecil.
  const bentuk = () => { c.beginPath(); c.moveTo(146, 344); c.quadraticCurveTo(256, 398, 366, 344); c.quadraticCurveTo(352, 462, 256, 466); c.quadraticCurveTo(160, 462, 146, 344); c.closePath(); };
  c.save(); bentuk(); isi(c, '#43091f'); c.clip();
  el(c, 256, 470, 70, 44); isi(c, '#e2506f');
  c.beginPath(); c.moveTo(140, 330); c.lineTo(372, 330); c.lineTo(366, 372); c.quadraticCurveTo(256, 430, 146, 372); c.closePath(); isi(c, '#fff8ea');
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(256 + i * 23, 340); c.lineTo(256 + i * 21, 416); garis(c, 'rgba(120,70,90,.42)', 3.5); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 78, 382); c.lineTo(256 + s * 62, 424); c.lineTo(256 + s * 48, 393); c.closePath(); isi(c, '#fff8ea'); }
  c.restore(); bentuk(); garis(c, '#2b0817', 9);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 116, 330); c.quadraticCurveTo(256 + s * 124, 342, 256 + s * 112, 356); garis(c, '#7d3f63', 7); }
  if (mulut === 'lidah') { c.beginPath(); c.moveTo(262, 440); c.bezierCurveTo(256, 512, 326, 512, 320, 432); c.closePath(); isi(c, '#ff6f8d'); garis(c, '#2b0817', 8); c.beginPath(); c.moveTo(290, 446); c.lineTo(291, 474); garis(c, 'rgba(120,20,60,.6)', 6); }
}

// Mas Poci: gampang cemas, dan matanya selalu melirik kartu sebelah.
// mata: biasa, kaget, senang, merem, pusing. mulut: cemas, senyum, bulat, lidah.
export function mukaPoci(c, { lirik = -1, mata = 'biasa', mulut = 'cemas' } = {}) {
  let g = c.createRadialGradient(256, 262, 60, 256, 262, 196); g.addColorStop(0, '#382c46'); g.addColorStop(0.8, '#1a1226'); g.addColorStop(1, '#120b1b');
  el(c, 256, 262, 176, 196); isi(c, g);
  el(c, 256, 262, 176, 196); garis(c, 'rgba(120,98,86,.55)', 14);
  g = c.createRadialGradient(256, 225, 30, 256, 280, 176); g.addColorStop(0, '#dbe6c0'); g.addColorStop(0.7, '#b3c49c'); g.addColorStop(1, '#7f9280');
  el(c, 256, 276, 148, 166); isi(c, g); const T = '#39433c';
  for (const s of [-1, 1]) {
    const x = 256 + s * 64;
    pudar(c, x, 268, 82, '86,96,104', 0.8, 1, 1.02); pudar(c, 256 + s * 104, 342, 44, '255,120,110', 0.55, 1.1, 0.7);
    if (mata === 'senang') { c.beginPath(); c.moveTo(x - 40, 274); c.quadraticCurveTo(x, 218, x + 40, 274); garis(c, '#1f2a24', 15); }
    else if (mata === 'merem') rapat(c, x, 262, s, 36, '#1f2a24', 15);
    else {
      const b = mata === 'kaget' ? 1.12 : 1; el(c, x, 256, 54 * b, 58 * b); isi(c, '#fffbe2'); el(c, x, 256, 54 * b, 58 * b); garis(c, 'rgba(52,58,60,.85)', 6);
      if (mata === 'pusing') pusaran(c, x, 256, 42, '#8b2fd0', 11, s > 0 ? 0 : 2); else { const r = mata === 'kaget' ? 10 : 17, px = x + (mata === 'kaget' ? 0 : lirik * 24); el(c, px, 262, r, r * 1.12); isi(c, '#1a141f'); kilau(c, px, 262, r); }
      c.beginPath(); c.arc(x, 262, 68, 0.75, 2.4); garis(c, 'rgba(70,84,84,.5)', 7);
    }
    // Alis naik di tengah: panik.
    const n = mata === 'kaget' ? -14 : 0; c.beginPath(); c.moveTo(x + s * 46, 192 + n); c.quadraticCurveTo(x, 168 + n, x - s * 34, (mata === 'senang' ? 176 : 158) + n); garis(c, '#4b5a50', 13);
  }
  if (mulut === 'senyum') { c.beginPath(); c.moveTo(208, 358); c.quadraticCurveTo(256, 376, 304, 358); c.quadraticCurveTo(296, 408, 256, 408); c.quadraticCurveTo(216, 408, 208, 358); c.closePath(); isi(c, '#4a1a2e'); garis(c, T, 9); }
  else if (mulut === 'bulat') { el(c, 256, 380, 25, 32); isi(c, '#4a1a2e'); garis(c, T, 9); }
  else { c.beginPath(); c.moveTo(214, 374); c.quadraticCurveTo(230, 356, 246, 372); c.quadraticCurveTo(262, 388, 278, 370); c.quadraticCurveTo(290, 357, 302, 371); garis(c, T, 11); if (mulut === 'lidah') { c.beginPath(); c.moveTo(252, 380); c.bezierCurveTo(246, 432, 300, 432, 292, 372); c.closePath(); isi(c, '#ff8a9c'); garis(c, T, 8); } }
  // Keringat dingin.
  if (mata !== 'senang') { c.beginPath(); c.moveTo(372, 176); c.quadraticCurveTo(398, 214, 372, 222); c.quadraticCurveTo(346, 214, 372, 176); isi(c, '#a9e3ff'); }
}

// Mata Om Wowo saja; hidung, mulut, dan taringnya berupa model. mata: biasa, lirik, sebal, senang, kaget, merem, pusing.
export function mataWowo(c, { mata = 'biasa' } = {}) {
  if (mata === 'senang' || mata === 'merem') { el(c, 256, 256, 250); isi(c, '#a5686a'); c.beginPath(); if (mata === 'senang') { c.moveTo(96, 408); c.quadraticCurveTo(256, 232, 416, 408); } else { c.moveTo(84, 330); c.quadraticCurveTo(256, 452, 428, 330); } garis(c, '#2b1022', 44); return; }
  let g = c.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, '#fff7b8'); g.addColorStop(0.45, '#ffc02e'); g.addColorStop(0.8, '#f0641c'); g.addColorStop(1, '#8c1f12');
  el(c, 256, 256, 250); isi(c, g);
  if (mata === 'pusing') { pusaran(c, 256, 270, 190, '#5b1a8c', 40); return; }
  const x = mata === 'lirik' ? 330 : 256, k = mata === 'kaget' ? 0.5 : 1; el(c, x, 270, 74 * k, 104 * k); isi(c, '#1c0a0c'); el(c, x - 42 * k, 270 - 70 * k, 40 * k); isi(c, '#fff'); el(c, x + 44 * k, 270 + 60 * k, 17 * k); isi(c, 'rgba(255,255,255,.8)');
  if (mata === 'sebal') { c.save(); el(c, 256, 256, 252); c.clip(); c.fillStyle = '#a5686a'; c.fillRect(0, 0, 512, 236); c.beginPath(); c.moveTo(0, 236); c.lineTo(512, 236); garis(c, '#2b1022', 26); c.restore(); }
}

// Dek Tuyul: bocah usil, matanya kebesaran dan gigi depannya ompong satu.
// mata: biasa, senang, sebal, kaget, merem, pusing. mulut: nyengir, ngakak, manyun, bulat, lidah.
export function mukaTuyul(c, { lirik = 0, mata = 'biasa', mulut = 'nyengir' } = {}) {
  const T = '#1c2b27';
  for (const s of [-1, 1]) {
    const x = 256 + s * 92; pudar(c, x, 238, 100, '44,92,84', 0.42, 1, 1.02); pudar(c, 256 + s * 158, 336, 62, '255,112,104', 0.72, 1.15, 0.8);
    const alis = (dalam, luar) => { c.beginPath(); c.moveTo(x - s * 40, dalam); c.quadraticCurveTo(x + s * 4, Math.min(dalam, luar) - 14, x + s * 48, luar); garis(c, '#26382f', 15); };
    if (mata === 'senang') { c.beginPath(); c.moveTo(x - 50, 262); c.quadraticCurveTo(x, 184, x + 50, 262); garis(c, T, 19); alis(150, 144); continue; }
    if (mata === 'merem') { rapat(c, x, 240, s, 46, T, 19); alis(170, 150); continue; }
    const b = mata === 'kaget' ? 1.1 : 1; el(c, x, 236, 66 * b, 72 * b); isi(c, '#fffef2'); c.save(); c.clip(); pudar(c, x, 156, 96, '70,120,116', 0.45, 1.2, 0.6);
    if (mata === 'pusing') pusaran(c, x, 238, 52, '#8b2fd0', 13, s > 0 ? 0 : 2);
    else { const r = mata === 'kaget' ? 15 : 41, px = x + lirik * 24 - s * 5, py = 244; el(c, px, py, r, r * 1.08); isi(c, '#2a1710'); if (r > 20) { c.beginPath(); c.arc(px, py, r * 0.7, 0.35, 2.8); garis(c, '#a8602c', 9); } kilau(c, px, py, r); }
    if (mata === 'sebal') { c.beginPath(); c.moveTo(x - 90, 140); c.lineTo(x + 90, 140); c.lineTo(x + 90, 214 - s * 18); c.lineTo(x - 90, 214 + s * 18); c.closePath(); isi(c, '#9ccba8'); }
    c.restore(); el(c, x, 236, 66 * b, 72 * b); garis(c, T, 10); if (mata === 'sebal') { c.beginPath(); c.moveTo(x - 62, 214 + s * 12); c.lineTo(x + 62, 214 - s * 12); garis(c, T, 12); }
    if (mata === 'kaget') alis(112, 128); else if (mata === 'sebal') alis(176, 134); else alis(152, 126);
  }
  c.beginPath(); c.arc(256, 304, 13, 0.4, 2.7); garis(c, 'rgba(40,84,74,.75)', 9);
  if (mulut === 'manyun') { c.beginPath(); c.moveTo(216, 398); c.quadraticCurveTo(256, 356, 296, 398); garis(c, '#4d1a24', 14); c.beginPath(); c.moveTo(236, 416); c.quadraticCurveTo(256, 426, 276, 416); garis(c, 'rgba(77,26,36,.45)', 8); return; }
  if (mulut === 'bulat') { el(c, 256, 392, 34, 42); isi(c, '#43091f'); c.save(); c.clip(); el(c, 256, 434, 30, 22); isi(c, '#e2506f'); c.restore(); el(c, 256, 392, 34, 42); garis(c, '#2b0817', 10); return; }
  // Senyum lebar dengan satu gigi depan yang hilang. Ngakak: mulutnya terbuka lebih dalam.
  const d = mulut === 'nyengir' ? 0 : 26, bentuk = () => { c.beginPath(); c.moveTo(158, 348); c.quadraticCurveTo(256, 384, 354, 340); c.quadraticCurveTo(346, 430 + d, 256, 436 + d); c.quadraticCurveTo(174, 430 + d, 158, 348); c.closePath(); };
  c.save(); bentuk(); isi(c, '#43091f'); c.clip(); el(c, 262, 442 + d, 62, 36); isi(c, '#e2506f'); c.beginPath(); c.moveTo(150, 330); c.lineTo(362, 326); c.lineTo(356, 372); c.quadraticCurveTo(256, 418, 156, 376); c.closePath(); isi(c, '#fffaf0');
  for (const x of [196, 226, 288, 320]) { c.beginPath(); c.moveTo(x, 334); c.lineTo(x + 2, 410); garis(c, 'rgba(110,80,90,.45)', 4); } c.fillStyle = '#43091f'; c.fillRect(228, 330, 28, 90); c.restore(); bentuk(); garis(c, '#2b0817', 10);
  for (const [s, y] of [[-1, 348], [1, 340]]) { c.beginPath(); c.moveTo(256 + s * 106, y - 14); c.quadraticCurveTo(256 + s * 116, y, 256 + s * 104, y + 12); garis(c, '#4b7f6e', 8); }
  if (mulut === 'lidah') { c.beginPath(); c.moveTo(258, 430); c.bezierCurveTo(250, 506, 324, 506, 316, 424); c.closePath(); isi(c, '#ff6f8d'); garis(c, '#2b0817', 8); c.beginPath(); c.moveTo(286, 438); c.lineTo(287, 466); garis(c, 'rgba(120,20,60,.6)', 6); }
}

// Muka Jelangkung: digores kapur di batok kelapa, matanya besar sebelah.
export function mukaJelangkung(c, { mata = 'biasa' } = {}) {
  const K = '#e9fff6', t = (w) => garis(c, K, w); c.shadowColor = 'rgba(90,255,200,.85)'; c.shadowBlur = 20;
  el(c, 170, 220, 56, 60); t(17); el(c, 344, 226, 38, 40); t(17);
  if (mata === 'pusing') { pusaran(c, 170, 222, 34, K, 11); pusaran(c, 344, 226, 22, K, 9); } else { el(c, 178, 232, 17); isi(c, K); el(c, 340, 236, 13); isi(c, K); }
  c.beginPath(); c.moveTo(108, 128); c.lineTo(214, 144); t(15); c.beginPath(); c.moveTo(304, 152); c.lineTo(392, 126); t(15);
  // Senyum dijahit.
  c.beginPath(); c.moveTo(122, 344); c.quadraticCurveTo(256, 446, 396, 332); t(17); for (let i = 0; i <= 6; i++) { const u = i / 6, x = (1 - u) ** 2 * 122 + 2 * u * (1 - u) * 256 + u * u * 396, y = (1 - u) ** 2 * 344 + 2 * u * (1 - u) * 446 + u * u * 332; c.beginPath(); c.moveTo(x - 5, y - 24); c.lineTo(x + 6, y + 24); t(12); }
  c.beginPath(); c.moveTo(250, 282); c.lineTo(238, 306); c.lineTo(262, 308); t(11); c.shadowBlur = 0;
}

// Gambarnya dibuat sekali lalu dipakai terus, jadi prosesor saja yang menggambar. Lewat kartu grafis, ribuan goresannya menahan halaman waktu game dimuat.
export function kanvas(w, h, gambar) {
  const k = document.createElement('canvas'); k.width = Math.round(w); k.height = Math.round(h); gambar(k.getContext('2d', { willReadFrequently: true })); return k;
}
