// Gambar kartu. Tiap kartu adalah malam kecil: langit berwarna bermotif kawung, bulan purnama tempat angkanya, dan kabut di bawah.
// Tiap warna punya simbol sendiri supaya tetap terbedakan oleh pemain buta warna.
import { kanvas } from './muka.js';

export const LEBAR = 250, TINGGI = 350, HURUF = '"Freckle Face"';
export const WARNA = {
  // label dan tulis: latar dan huruf untuk tombol dan label warna. Kontrasnya paling sedikit 4,5 banding 1, supaya terbaca di HP yang redup.
  merah: { isi: '#e0344a', muda: '#ff6f62', tua: '#8e1238', label: '#cc2a40', tulis: '#ffffff', simbol: 'kembang' },
  kuning: { isi: '#f0a318', muda: '#ffcf4d', tua: '#a5520a', label: '#f0a318', tulis: '#2a1440', simbol: 'api' },
  hijau: { isi: '#22a06b', muda: '#66d17e', tua: '#0b5546', label: '#187a50', tulis: '#ffffff', simbol: 'daun' },
  biru: { isi: '#3a76ea', muda: '#79b4ff', tua: '#1c3596', label: '#3068d8', tulis: '#ffffff', simbol: 'bulan' },
};
const kotak = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const el = (c, x, y, rx, ry = rx, rot = 0) => { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, 7); };

// Simbol digambar di sekitar (0, 0) dengan ukuran kira-kira 40 x 40.
const SIMBOL = {
  kembang(c) { for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * Math.PI * 2) / 5); el(c, 0, -11.5, 8.2, 11); c.fill(); c.restore(); } c.save(); c.globalCompositeOperation = 'destination-out'; el(c, 0, 0, 5); c.fill(); c.restore(); },
  api(c) { c.beginPath(); c.moveTo(1, -22); c.bezierCurveTo(5, -10, 18, -4, 14, 9); c.bezierCurveTo(12, 20, -12, 21, -14, 8); c.bezierCurveTo(-15, 0, -8, -3, -8, -11); c.bezierCurveTo(-3, -9, 1, -13, 1, -22); c.fill(); },
  daun(c) { c.beginPath(); c.moveTo(0, -22); c.bezierCurveTo(21, -10, 18, 13, 0, 21); c.bezierCurveTo(-18, 13, -21, -10, 0, -22); c.fill(); c.save(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 3; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, -9); c.lineTo(0, 22); for (const y of [0, 9]) { c.moveTo(0, y + 4); c.lineTo(9, y - 4); c.moveTo(0, y + 4); c.lineTo(-9, y - 4); } c.stroke(); c.restore(); },
  bulan(c) { c.beginPath(); c.arc(0, 0, 19, 0.62, 5.1); c.bezierCurveTo(-7, -13, -9, 8, 15.5, 11); c.fill(); },
};
// Bulan purnama dengan halo dan beberapa kawah.
function bulan(c, x, y, r, halo) {
  let g = c.createRadialGradient(x, y, r * 0.8, x, y, r * 1.62); g.addColorStop(0, halo); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.globalAlpha = 0.85; c.fillRect(0, 0, LEBAR, TINGGI); c.globalAlpha = 1;
  g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r); g.addColorStop(0, '#fffdf0'); g.addColorStop(0.7, '#fff0c4'); g.addColorStop(1, '#f7d98f'); el(c, x, y, r); c.fillStyle = g; c.fill();
  c.fillStyle = 'rgba(222,178,96,.26)'; for (const [a, b, k] of [[-0.58, -0.3, 0.15], [0.6, 0.34, 0.19], [0.5, -0.56, 0.1], [-0.5, 0.56, 0.12], [-0.76, 0.18, 0.07]]) { el(c, x + a * r, y + b * r, k * r); c.fill(); }
}
// Kabut bergulung di bagian bawah kartu.
function kabut(c, y, tinggi, fase, warna, alfa) {
  c.save(); c.globalAlpha = alfa; c.fillStyle = warna; c.beginPath(); c.moveTo(0, TINGGI); c.lineTo(0, y);
  for (let x = 0; x <= LEBAR; x += 5) c.lineTo(x, y - Math.abs(Math.sin(x * 0.0205 + fase)) * tinggi); c.lineTo(LEBAR, TINGGI); c.closePath(); c.fill(); c.restore();
}
function kawung(c, warna, jarak = 44) {
  c.fillStyle = warna;
  for (let y = 0; y <= TINGGI + jarak; y += jarak) for (let x = 0; x <= LEBAR + jarak; x += jarak) for (const a of [0.785, 2.356]) { el(c, x, y, jarak * 0.62, jarak * 0.2, a); c.save(); c.clip(); c.fillRect(0, 0, LEBAR, TINGGI); c.restore(); }
}
// Simbol satu warna sebagai gambar kecil, untuk tombol pilih warna.
export const gambarSimbol = (w, isi = '#fff', n = 80) => kanvas(n, n, (c) => { c.translate(n / 2, n / 2); c.scale(n / 46, n / 46); c.fillStyle = c.strokeStyle = isi; SIMBOL[WARNA[w].simbol](c); });
// Tanda kecil di pojok untuk kartu yang bukan angka, digambar di sekitar (0, 0) seukuran 40 x 40. Saat kartu bertumpuk di tangan, hanya pojok ini yang kelihatan.
const TANDA = {
  poci(c) { c.beginPath(); c.moveTo(-4, -13); c.bezierCurveTo(-13, -21, -9, -23, 0, -20); c.bezierCurveTo(9, -23, 13, -21, 4, -13); c.bezierCurveTo(20, -8, 20, 20, 0, 20); c.bezierCurveTo(-20, 20, -20, -8, -4, -13); c.fill(); c.globalCompositeOperation = 'destination-out'; el(c, 0, 5, 9.5, 10); c.fill(); c.globalCompositeOperation = 'source-over'; for (const s of [-1, 1]) { el(c, s * 4, 4, 2.3, 3); c.fill(); } },
  kunti(c) { c.beginPath(); c.moveTo(0, -20); c.bezierCurveTo(20, -20, 17, 0, 19, 20); c.lineTo(9, 15); c.lineTo(9, -1); c.lineTo(-1, -9); c.lineTo(-9, 1); c.lineTo(-9, 15); c.lineTo(-19, 20); c.bezierCurveTo(-17, 0, -20, -20, 0, -20); c.fill(); for (const s of [-1, 1]) { el(c, s * 4.4, 4, 2.4, 3); c.fill(); } c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.arc(0, 8, 5.5, 0.35, 2.8); c.stroke(); },
  kesasar(c) { c.lineWidth = 6; c.lineCap = 'round'; for (const s of [0, Math.PI]) { c.save(); c.rotate(s); c.beginPath(); c.arc(0, 0, 13, -2.75, -0.62); c.stroke(); c.beginPath(); c.moveTo(18.5, -15); c.lineTo(17, 1.5); c.lineTo(3.5, -6); c.closePath(); c.fill(); c.restore(); } },
  kembang(c) { for (let i = 0; i < 7; i++) { c.save(); c.rotate((i * Math.PI * 2) / 7); el(c, 0, -12.5, 5.6, 8.4); c.fill(); c.restore(); } c.globalCompositeOperation = 'destination-out'; el(c, 0, 0, 5.4); c.fill(); c.globalCompositeOperation = 'source-over'; el(c, 0, 0, 2.6); c.fill(); },
  nengok(c) { c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(-19, 1); c.quadraticCurveTo(0, -19, 19, 1); c.quadraticCurveTo(0, 19, -19, 1); c.stroke(); el(c, 0, 0.5, 5.6); c.fill(); c.globalCompositeOperation = 'destination-out'; c.lineWidth = 12; c.beginPath(); c.moveTo(-14, 17); c.lineTo(14, -16); c.stroke(); c.globalCompositeOperation = 'source-over'; c.lineWidth = 5; c.beginPath(); c.moveTo(-14, 17); c.lineTo(14, -16); c.stroke(); },
  kesurupan(c) { pusaran(c, 0, 0, 18, 5, 2.3); },
};
function pusaran(c, x, y, r, tebal, putaran, awal = 0) { c.lineWidth = tebal; c.lineCap = 'round'; c.beginPath(); for (let i = 0; i <= 70; i++) { const t = i / 70, a = awal + t * putaran * Math.PI * 2; c.lineTo(x + Math.cos(a) * r * t, y + Math.sin(a) * r * t); } c.stroke(); }
const cap = (c, gambar, x, y, s, warna) => { const k = kanvas(96, 96, (d) => { d.translate(48, 48); d.scale(2, 2); d.fillStyle = d.strokeStyle = warna; gambar(d); }); c.drawImage(k, x - 24 * s, y - 24 * s, 48 * s, 48 * s); };
// Gambar diberi garis luar gelap supaya terbaca di atas warna apa pun.
function capGaris(c, gambar, x, y, s, warna = '#fff4d4', luar = '#170d28', t = 2.6) { for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; cap(c, gambar, x + Math.cos(a) * t, y + Math.sin(a) * t, s, luar); } cap(c, gambar, x, y, s, warna); }

// Isi tengah kartu yang bukan angka.
const kembangAt = (c, x, y, r, warna, isi, putar) => { c.save(); c.translate(x, y); c.rotate(putar); c.lineWidth = r * 0.16; c.strokeStyle = '#2a1440'; for (const garis of [true, false]) for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * Math.PI * 2) / 5); el(c, 0, -r * 0.56, r * 0.4, r * 0.5); if (garis) c.stroke(); else { c.fillStyle = warna; c.fill(); el(c, 0, -r * 0.42, r * 0.1, r * 0.26); c.fillStyle = 'rgba(42,20,64,.2)'; c.fill(); } c.restore(); } el(c, 0, 0, r * 0.22); c.fillStyle = isi; c.fill(); c.lineWidth = r * 0.08; c.stroke(); c.restore(); };
const ISI = {
  kesasar(c) {
    c.lineJoin = 'round'; c.strokeStyle = '#2a1440'; c.lineWidth = 9; kotak(c, 117, 96, 18, 190, 6); c.stroke(); c.fillStyle = '#8a5330'; c.fill();
    for (const [y, s, w, a] of [[116, 1, '#fff0c4', -0.05], [172, -1, '#fff0c4', 0.06]]) { c.save(); c.translate(125, y); c.rotate(a); c.beginPath(); c.moveTo(-62 * s, -23); c.lineTo(50 * s, -23); c.lineTo(80 * s, 0); c.lineTo(50 * s, 23); c.lineTo(-62 * s, 23); c.closePath(); c.lineWidth = 9; c.stroke(); c.fillStyle = w; c.fill(); c.fillStyle = 'rgba(138,83,48,.28)'; c.fillRect(-58, -12, 104, 3); c.fillRect(-46, 13, 96, 3); c.font = `34px ${HURUF}`; c.textAlign = 'center'; c.fillStyle = '#5a2b1c'; c.fillText('Pulang', -2 * s, 11); c.restore(); }
  },
  kembang(c) { const w = [WARNA.merah.isi, WARNA.kuning.isi, WARNA.hijau.isi, WARNA.biru.isi, '#ff8fc0', '#a56bf0']; w.forEach((x, i) => { const a = (i / 6) * Math.PI * 2 - 1.05; kembangAt(c, 125 + Math.cos(a) * 58, 172 + Math.sin(a) * 58, 36, x, '#ffe9a8', a); }); kembangAt(c, 125, 172, 40, '#fffdf5', '#ffc93a', 0.2); },
  nengok(c) {
    // Bulannya merem rapat karena ada yang berdiri di belakangnya.
    c.save(); c.shadowColor = '#ffcf4a'; c.shadowBlur = 20; c.beginPath(); c.moveTo(92, 310); c.bezierCurveTo(90, 118, 110, 64, 166, 62); c.bezierCurveTo(222, 64, 242, 120, 240, 310); c.closePath(); c.fillStyle = '#0d0620'; c.fill(); c.restore();
    for (const [x, a] of [[146, 0.16], [193, -0.16]]) { c.save(); c.shadowColor = '#ffcf4a'; c.shadowBlur = 16; el(c, x, 99, 15, 11, a); c.fillStyle = '#ffdf6b'; c.fill(); c.restore(); el(c, x, 100, 4, 8); c.fillStyle = '#2a1030'; c.fill(); }
    const g = c.createRadialGradient(88, 158, 8, 113, 188, 80); g.addColorStop(0, '#f6fbff'); g.addColorStop(0.65, '#c4ddff'); g.addColorStop(1, '#7f9fe0'); el(c, 113, 188, 76); c.fillStyle = g; c.fill(); c.strokeStyle = '#2a1440'; c.lineWidth = 7; c.stroke();
    c.strokeStyle = '#2a1440'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(113 + s * 50, 158); c.lineTo(113 + s * 20, 175); c.lineTo(113 + s * 50, 190); c.stroke(); }
    c.lineWidth = 7; c.beginPath(); c.moveTo(80, 224); for (let i = 1; i <= 6; i++) c.lineTo(80 + i * 11, 224 + (i % 2 ? -9 : 3)); c.stroke();
    c.beginPath(); c.moveTo(56, 128); c.quadraticCurveTo(74, 156, 56, 160); c.quadraticCurveTo(38, 156, 56, 128); c.fillStyle = '#8fdcff'; c.fill(); c.lineWidth = 4; c.stroke();
  },
  kesurupan(c) {
    // Bulannya sendiri yang kesurupan.
    const g = c.createRadialGradient(96, 140, 10, 125, 172, 90); g.addColorStop(0, '#f2ffc9'); g.addColorStop(0.65, '#c3f07a'); g.addColorStop(1, '#6fb04a'); el(c, 125, 172, 88); c.fillStyle = g; c.fill(); c.strokeStyle = '#2a1440'; c.lineWidth = 7; c.stroke();
    for (const s of [-1, 1]) { el(c, 125 + s * 35, 156, 32); c.fillStyle = '#fffdf4'; c.fill(); c.strokeStyle = '#2a1440'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#8b2fd0'; pusaran(c, 125 + s * 35, 156, 25, 5.5, 2.6, s > 0 ? 0 : 2); }
    c.beginPath(); c.moveTo(84, 206); c.quadraticCurveTo(104, 194, 125, 206); c.quadraticCurveTo(146, 218, 166, 204); c.quadraticCurveTo(160, 240, 125, 240); c.quadraticCurveTo(90, 240, 84, 206); c.closePath(); c.fillStyle = '#4a1050'; c.fill(); c.strokeStyle = '#2a1440'; c.lineWidth = 6; c.lineJoin = 'round'; c.stroke();
    c.beginPath(); c.moveTo(112, 222); c.bezierCurveTo(108, 262, 146, 264, 142, 222); c.closePath(); c.fillStyle = '#ff6f8d'; c.fill(); c.lineWidth = 5; c.stroke(); c.beginPath(); c.moveTo(127, 226); c.lineTo(127, 243); c.lineWidth = 3.5; c.stroke();
  },
};

// Potret hantu diambil dari model 3D-nya lewat tools/potret.html, supaya yang di kartu sama dengan yang di meja.
const potret = {};
export const muatPotret = () => Promise.all(['kunti', 'poci', 'wowo'].map((n) => new Promise((ok, gagal) => { const g = new Image(); g.onload = () => { potret[n] = g; ok(); }; g.onerror = () => gagal(new Error('potret ' + n + ' tidak termuat')); g.src = new URL('../gambar/potret-' + n + '.webp', import.meta.url); })));
export const potretnya = (n) => potret[n];

const HITAM = { isi: '#3a2270', muda: '#b99cff', tua: '#170b33' }, BINGKAI = [[0, 0, 'merah'], [125, 0, 'kuning'], [125, 175, 'hijau'], [0, 175, 'biru']];
// kartu: { jenis, warna, angka } seperti di aturan.js. samar: true berarti hanya warnanya yang kelihatan, yaitu waktu mati lampu.
export function gambarKartu(k, skala = 1) {
  const w = k.warna ? WARNA[k.warna] : HITAM, tambah = { tambah2: '+2', wowo: '+4' }[k.jenis], teks = k.samar ? '?' : k.jenis === 'angka' ? String(k.angka) : k.jenis === 'tambah2' ? tambah : '', pojok = teks || tambah;
  return kanvas(LEBAR * skala, TINGGI * skala, (c) => {
    c.scale(skala, skala);
    kotak(c, 0, 0, LEBAR, TINGGI, 34); c.fillStyle = '#170d28'; c.fill();
    c.save(); kotak(c, 9, 9, LEBAR - 18, TINGGI - 18, 26); c.clip();
    const g = c.createLinearGradient(0, 0, 50, TINGGI); g.addColorStop(0, w.isi); g.addColorStop(0.5, w.isi); g.addColorStop(1, w.tua); c.fillStyle = g; c.fillRect(0, 0, LEBAR, TINGGI);
    c.globalAlpha = k.warna ? 0.17 : 0.5; kawung(c, w.tua); c.globalAlpha = 1;
    bulan(c, 125, 172, 88, w.muda);
    if (!k.samar && ['poci', 'kunti', 'wowo'].includes(k.jenis)) { kabut(c, 268, 20, 0.9, w.tua, 0.55); c.drawImage(potret[k.jenis], -5, k.jenis === 'wowo' ? 34 : 48, 260, 260); }
    if (!k.samar) ISI[k.jenis]?.(c);
    kabut(c, 286, 24, 0.3, w.tua, 0.72); kabut(c, 322, 22, 1.7, '#170d28', 0.5);
    if (teks) {
      const u = teks.length > 1 ? 128 : 168; c.font = `${u}px ${HURUF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const y = 172 + u * 0.36, x = teks.length > 1 ? 121 : 125;
      c.lineJoin = 'round'; c.strokeStyle = '#fff8df'; c.lineWidth = 15; c.strokeText(teks, x, y); c.fillStyle = w.tua; c.fillText(teks, x, y + 5); c.fillStyle = w.isi; c.fillText(teks, x, y);
      if (teks === '6' || teks === '9') { kotak(c, 94, y + 13, 62, 11, 5); c.fillStyle = w.tua; c.fill(); }
    }
    if (k.jenis === 'wowo') { c.font = `104px ${HURUF}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#170d28'; c.lineWidth = 20; c.strokeText(tambah, 121, 306); c.fillStyle = '#ffcf4d'; c.fillText(tambah, 121, 306); }
    c.restore();
    c.lineWidth = 3; if (k.warna) { kotak(c, 9, 9, LEBAR - 18, TINGGI - 18, 26); c.strokeStyle = 'rgba(255,244,214,.55)'; c.stroke(); }
    // Tepi empat warna menandai kartu yang bisa dibuang kapan saja.
    else for (const [x, y, n] of BINGKAI) { c.save(); c.beginPath(); c.rect(x, y, 125, 175); c.clip(); kotak(c, 11, 11, LEBAR - 22, TINGGI - 22, 24); c.strokeStyle = WARNA[n].isi; c.lineWidth = 7; c.stroke(); c.restore(); }
    for (const putar of [0, Math.PI]) {
      if (putar && k.jenis === 'wowo') continue;
      c.save(); c.translate(125, 175); c.rotate(putar); c.translate(-125, -175); const y = k.warna ? 57 : 60;
      if (pojok) { c.font = `${pojok.length > 1 ? 40 : 48}px ${HURUF}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#170d28'; c.lineWidth = 9; c.strokeText(pojok, 40, y); c.fillStyle = '#fff4d4'; c.fillText(pojok, 40, y); }
      else capGaris(c, TANDA[k.jenis], 41, y - 17, 0.86);
      if (k.warna) capGaris(c, SIMBOL[w.simbol], 40, 84, 0.56);
      c.restore();
    }
  });
}
// Setiap rupa kartu cukup digambar sekali, lalu disalin.
const simpanan = new Map(), kunciKartu = (k) => (k.samar ? 'samar' : k.jenis) + '-' + (k.warna || '') + '-' + (k.angka ?? '');
export function rupaKartu(k, skala = 1.2) { const n = kunciKartu(k) + '@' + skala; let g = simpanan.get(n); if (!g) simpanan.set(n, (g = gambarKartu(k, skala))); return g; }
export { kunciKartu };

export function gambarPunggung(skala = 1) {
  return kanvas(LEBAR * skala, TINGGI * skala, (c) => {
    c.scale(skala, skala);
    kotak(c, 0, 0, LEBAR, TINGGI, 34); c.fillStyle = '#efc76a'; c.fill();
    c.save(); kotak(c, 10, 10, LEBAR - 20, TINGGI - 20, 25); c.clip(); const g = c.createLinearGradient(0, 0, 0, TINGGI); g.addColorStop(0, '#7a3796'); g.addColorStop(1, '#341759'); c.fillStyle = g; c.fillRect(0, 0, LEBAR, TINGGI);
    c.globalAlpha = 0.3; kawung(c, '#d08be6', 42); c.globalAlpha = 1; c.restore();
    el(c, 125, 175, 88); c.fillStyle = '#efc76a'; c.fill(); el(c, 125, 175, 80); c.fillStyle = '#22103f'; c.fill();
    // Satu mata yang mengintip.
    c.beginPath(); c.moveTo(58, 176); c.quadraticCurveTo(125, 104, 192, 176); c.quadraticCurveTo(125, 236, 58, 176); c.closePath(); c.fillStyle = '#fff4d4'; c.fill(); el(c, 125, 172, 28); c.fillStyle = '#e0344a'; c.fill(); el(c, 125, 172, 12, 17); c.fillStyle = '#170d28'; c.fill(); el(c, 114, 161, 7); c.fillStyle = '#fff'; c.fill();
    for (const [x, y] of [[125, 50], [125, 300]]) cap(c, SIMBOL.kembang, x, y, 0.95, '#efc76a');
  });
}
