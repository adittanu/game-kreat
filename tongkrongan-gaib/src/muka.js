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

// Mbak Kunti: usil, matanya setengah merem, senyumnya kelebaran.
export function mukaKunti(c, { lirik = 0, ketawa = false, melotot = false } = {}) {
  for (const s of [-1, 1]) {
    const x = 256 + s * 88;
    pudar(c, x, 250, 104, '88,48,124', 0.95, 1, 0.98);
    pudar(c, 256 + s * 170, 350, 66, '255,92,130', 0.6, 1.15, 0.72);
    if (ketawa) { c.beginPath(); c.moveTo(x - 52, 268); c.quadraticCurveTo(x, 196, x + 52, 268); garis(c, '#1c1026', 17); continue; }
    if (melotot) {
      el(c, x, 248, 68, 74); isi(c, '#fffdf4'); c.save(); c.clip(); pudar(c, x, 164, 92, '132,104,170', 0.5, 1.2, 0.6); c.restore(); el(c, x, 248, 68, 74); garis(c, '#1c1026', 9);
      el(c, x + lirik * 26 - s * 8, 254, 15, 17); isi(c, '#170d20'); kilau(c, x + lirik * 26 - s * 8, 254, 15);
      for (const a of [-2.35, -1.95, -1.57, -1.19, -0.79]) { c.beginPath(); c.moveTo(x + Math.cos(a) * 70, 248 + Math.sin(a) * 76); c.lineTo(x + Math.cos(a) * 88, 248 + Math.sin(a) * 96); garis(c, '#1c1026', 7); }
      c.beginPath(); c.moveTo(x - s * 40, 128); c.quadraticCurveTo(x + s * 10, 100, x + s * 54, 126); garis(c, '#2a1a38', 9); continue;
    }
    c.save(); el(c, x, 252, 58, 63, s * 0.06); isi(c, '#fffdf4'); c.clip();
    pudar(c, x, 176, 96, '132,104,170', 0.55, 1.2, 0.7);
    el(c, x + lirik * 24 - s * 7, 264, 21, 24); isi(c, '#170d20'); kilau(c, x + lirik * 24 - s * 7, 264, 21);
    // Kelopak yang turun membuat tatapannya mengejek.
    c.beginPath(); c.moveTo(x - 70, 170); c.lineTo(x + 70, 170); c.lineTo(x + 70, 222 + s * 7); c.quadraticCurveTo(x, 236, x - 70, 222 - s * 7); c.closePath(); isi(c, '#cdb9dc');
    c.restore();
    c.beginPath(); c.moveTo(x - 60, 226 - s * 7); c.quadraticCurveTo(x, 239, x + 60, 226 + s * 7); garis(c, '#1c1026', 11);
    for (const [dx, dy, u] of [[56, -6, 20], [46, -15, 15]]) { c.beginPath(); c.moveTo(x + s * dx * 0.95, 226 + dy * 0.2); c.lineTo(x + s * (dx + u), 226 + dy - u * 0.55); garis(c, '#1c1026', 7); }
    c.beginPath(); c.moveTo(x - s * 38, 166); c.quadraticCurveTo(x + s * 14, 136, x + s * 56, 160); garis(c, '#2a1a38', 9);
  }
  el(c, 247, 316, 4, 6); isi(c, 'rgba(110,70,120,.6)'); el(c, 266, 316, 4, 6); isi(c, 'rgba(110,70,120,.6)');
  // Senyum lebar dengan gigi rapi dan dua taring kecil.
  const mulut = () => { c.beginPath(); c.moveTo(146, 344); c.quadraticCurveTo(256, 398, 366, 344); c.quadraticCurveTo(352, 462, 256, 466); c.quadraticCurveTo(160, 462, 146, 344); c.closePath(); };
  c.save(); mulut(); isi(c, '#43091f'); c.clip();
  el(c, 256, 470, 70, 44); isi(c, '#e2506f');
  c.beginPath(); c.moveTo(140, 330); c.lineTo(372, 330); c.lineTo(366, 372); c.quadraticCurveTo(256, 430, 146, 372); c.closePath(); isi(c, '#fff8ea');
  for (let i = -4; i <= 4; i++) { c.beginPath(); c.moveTo(256 + i * 23, 340); c.lineTo(256 + i * 21, 416); garis(c, 'rgba(120,70,90,.42)', 3.5); }
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 78, 382); c.lineTo(256 + s * 62, 424); c.lineTo(256 + s * 48, 393); c.closePath(); isi(c, '#fff8ea'); }
  c.restore(); mulut(); garis(c, '#2b0817', 9);
  for (const s of [-1, 1]) { c.beginPath(); c.moveTo(256 + s * 116, 330); c.quadraticCurveTo(256 + s * 124, 342, 256 + s * 112, 356); garis(c, '#7d3f63', 7); }
}

// Mas Poci: gampang cemas, dan matanya selalu melirik kartu sebelah.
export function mukaPoci(c, { lirik = -1 } = {}) {
  let g = c.createRadialGradient(256, 262, 60, 256, 262, 196); g.addColorStop(0, '#382c46'); g.addColorStop(0.8, '#1a1226'); g.addColorStop(1, '#120b1b');
  el(c, 256, 262, 176, 196); isi(c, g);
  el(c, 256, 262, 176, 196); garis(c, 'rgba(120,98,86,.55)', 14);
  g = c.createRadialGradient(256, 225, 30, 256, 280, 176); g.addColorStop(0, '#dbe6c0'); g.addColorStop(0.7, '#b3c49c'); g.addColorStop(1, '#7f9280');
  el(c, 256, 276, 148, 166); isi(c, g);
  for (const s of [-1, 1]) {
    const x = 256 + s * 64;
    pudar(c, x, 268, 82, '86,96,104', 0.8, 1, 1.02); pudar(c, 256 + s * 104, 342, 44, '255,120,110', 0.55, 1.1, 0.7);
    el(c, x, 256, 54, 58); isi(c, '#fffbe2'); el(c, x, 256, 54, 58); garis(c, 'rgba(52,58,60,.85)', 6);
    el(c, x + lirik * 24, 264, 17, 19); isi(c, '#1a141f'); kilau(c, x + lirik * 24, 264, 17);
    c.beginPath(); c.arc(x, 262, 68, 0.75, 2.4); garis(c, 'rgba(70,84,84,.5)', 7);
    // Alis naik di tengah: panik.
    c.beginPath(); c.moveTo(x + s * 46, 192); c.quadraticCurveTo(x, 168, x - s * 34, 158); garis(c, '#4b5a50', 13);
  }
  c.beginPath(); c.moveTo(214, 374); c.quadraticCurveTo(230, 356, 246, 372); c.quadraticCurveTo(262, 388, 278, 370); c.quadraticCurveTo(290, 357, 302, 371); garis(c, '#39433c', 11);
  // Keringat dingin.
  c.beginPath(); c.moveTo(372, 176); c.quadraticCurveTo(398, 214, 372, 222); c.quadraticCurveTo(346, 214, 372, 176); isi(c, '#a9e3ff');
}

// Mata Om Wowo saja; hidung, mulut, dan taringnya berupa model.
export function mataWowo(c) {
  let g = c.createRadialGradient(256, 256, 20, 256, 256, 250); g.addColorStop(0, '#fff7b8'); g.addColorStop(0.45, '#ffc02e'); g.addColorStop(0.8, '#f0641c'); g.addColorStop(1, '#8c1f12');
  el(c, 256, 256, 250); isi(c, g);
  el(c, 256, 270, 74, 104); isi(c, '#1c0a0c'); el(c, 214, 200, 40); isi(c, '#fff'); el(c, 300, 330, 17); isi(c, 'rgba(255,255,255,.8)');
}

export function kanvas(w, h, gambar) {
  const k = document.createElement('canvas'); k.width = w; k.height = h; gambar(k.getContext('2d')); return k;
}
