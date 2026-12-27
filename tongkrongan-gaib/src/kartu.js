// Gambar kartu. Tiap kartu adalah malam kecil: langit berwarna bermotif kawung, bulan purnama tempat angkanya, dan kabut di bawah.
// Tiap warna punya simbol sendiri supaya tetap terbedakan oleh pemain buta warna.
import { kanvas } from './muka.js';

export const LEBAR = 250, TINGGI = 350, HURUF = '"Freckle Face"';
export const WARNA = {
  merah: { isi: '#e0344a', muda: '#ff6f62', tua: '#8e1238', simbol: 'kembang' },
  kuning: { isi: '#f0a318', muda: '#ffcf4d', tua: '#a5520a', simbol: 'api' },
  hijau: { isi: '#22a06b', muda: '#66d17e', tua: '#0b5546', simbol: 'daun' },
  biru: { isi: '#3a76ea', muda: '#79b4ff', tua: '#1c3596', simbol: 'bulan' },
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
function simbol(c, nama, x, y, s, warna) {
  // Digambar di kanvas sendiri, supaya lubangnya tidak ikut melubangi kartu.
  const k = kanvas(96, 96, (d) => { d.translate(48, 48); d.scale(2, 2); d.fillStyle = warna; SIMBOL[nama](d); });
  c.drawImage(k, x - 24 * s, y - 24 * s, 48 * s, 48 * s);
}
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
// Potret hantu diambil dari model 3D-nya lewat tools/potret.html, supaya yang di kartu sama dengan yang di meja.
const potret = {};
export const muatPotret = () => Promise.all(['kunti', 'poci', 'wowo'].map((n) => new Promise((ok, gagal) => { const g = new Image(); g.onload = () => { potret[n] = g; ok(); }; g.onerror = () => gagal(new Error('potret ' + n + ' tidak termuat')); g.src = new URL('../gambar/potret-' + n + '.png', import.meta.url); })));

// kartu: { warna: 'merah', angka: 7 } atau { warna: 'biru', hantu: 'poci' } atau { warna: 'hijau', tambah: 2 }
export function gambarKartu(k, skala = 1) {
  const w = WARNA[k.warna], teks = k.angka !== undefined ? String(k.angka) : k.tambah ? '+' + k.tambah : '';
  return kanvas(LEBAR * skala, TINGGI * skala, (c) => {
    c.scale(skala, skala);
    kotak(c, 0, 0, LEBAR, TINGGI, 34); c.fillStyle = '#170d28'; c.fill();
    c.save(); kotak(c, 9, 9, LEBAR - 18, TINGGI - 18, 26); c.clip();
    const g = c.createLinearGradient(0, 0, 50, TINGGI); g.addColorStop(0, w.isi); g.addColorStop(0.5, w.isi); g.addColorStop(1, w.tua); c.fillStyle = g; c.fillRect(0, 0, LEBAR, TINGGI);
    c.globalAlpha = 0.17; kawung(c, w.tua); c.globalAlpha = 1;
    bulan(c, 125, 172, 88, w.muda);
    if (k.hantu) { kabut(c, 268, 20, 0.9, w.tua, 0.55); c.drawImage(potret[k.hantu], -5, 48, 260, 260); }
    kabut(c, 286, 24, 0.3, w.tua, 0.72); kabut(c, 322, 22, 1.7, '#170d28', 0.5);
    if (teks) {
      const u = teks.length > 1 ? 128 : 168; c.font = `${u}px ${HURUF}`; c.textAlign = 'center'; c.textBaseline = 'alphabetic'; const y = 172 + u * 0.36, x = teks.length > 1 ? 121 : 125;
      c.lineJoin = 'round'; c.strokeStyle = '#fff8df'; c.lineWidth = 15; c.strokeText(teks, x, y); c.fillStyle = w.tua; c.fillText(teks, x, y + 5); c.fillStyle = w.isi; c.fillText(teks, x, y);
      if (teks === '6' || teks === '9') { kotak(c, 94, y + 13, 62, 11, 5); c.fillStyle = w.tua; c.fill(); }
    }
    c.restore();
    kotak(c, 9, 9, LEBAR - 18, TINGGI - 18, 26); c.strokeStyle = 'rgba(255,244,214,.55)'; c.lineWidth = 3; c.stroke();
    for (const putar of [0, Math.PI]) {
      c.save(); c.translate(125, 175); c.rotate(putar); c.translate(-125, -175);
      if (teks) { c.font = `${teks.length > 1 ? 40 : 48}px ${HURUF}`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#170d28'; c.lineWidth = 9; c.strokeText(teks, 39, 57); c.fillStyle = '#fff4d4'; c.fillText(teks, 39, 57); simbol(c, w.simbol, 39, 83, 0.72, '#170d28'); simbol(c, w.simbol, 39, 83, 0.56, '#fff4d4'); }
      else { simbol(c, w.simbol, 40, 42, 1, '#170d28'); simbol(c, w.simbol, 40, 42, 0.8, '#fff4d4'); }
      c.restore();
    }
  });
}

export function gambarPunggung(skala = 1) {
  return kanvas(LEBAR * skala, TINGGI * skala, (c) => {
    c.scale(skala, skala);
    kotak(c, 0, 0, LEBAR, TINGGI, 34); c.fillStyle = '#efc76a'; c.fill();
    c.save(); kotak(c, 10, 10, LEBAR - 20, TINGGI - 20, 25); c.clip(); const g = c.createLinearGradient(0, 0, 0, TINGGI); g.addColorStop(0, '#7a3796'); g.addColorStop(1, '#341759'); c.fillStyle = g; c.fillRect(0, 0, LEBAR, TINGGI);
    c.globalAlpha = 0.3; kawung(c, '#d08be6', 42); c.globalAlpha = 1; c.restore();
    el(c, 125, 175, 88); c.fillStyle = '#efc76a'; c.fill(); el(c, 125, 175, 80); c.fillStyle = '#22103f'; c.fill();
    // Satu mata yang mengintip.
    c.beginPath(); c.moveTo(58, 176); c.quadraticCurveTo(125, 104, 192, 176); c.quadraticCurveTo(125, 236, 58, 176); c.closePath(); c.fillStyle = '#fff4d4'; c.fill(); el(c, 125, 172, 28); c.fillStyle = '#e0344a'; c.fill(); el(c, 125, 172, 12, 17); c.fillStyle = '#170d28'; c.fill(); el(c, 114, 161, 7); c.fillStyle = '#fff'; c.fill();
    for (const [x, y] of [[125, 50], [125, 300]]) { simbol(c, 'kembang', x, y, 0.95, '#efc76a'); }
  });
}
