// Yang menutupi layar: celah tempat sembunyi, dan tangan hantu yang mencengkeram pinggir layar dari arah dia datang. Pocong tidak punya tangan bebas, jadi pinggir layarnya tetap bersih.
import { acak } from './peta.js';
const { sin, cos, PI, min, max, atan2, abs } = Math, r = acak(31), f = (n) => n.toFixed(1), segi = (titik, w) => `<path d="M${titik.map(([x, y]) => `${f(x)} ${f(y)}`).join('L')}z" fill="${w}"/>`;

/* Daun di pinggir layar, rapat di tepi dan jarang di tengah. Digambar di kotak 200 x 200 yang ditarik memenuhi layar. */
const DAUN = ['#0d140d', '#131d12', '#1a2717', '#0a100b', '#202f1b'];
function semak() { let isi = ''; for (let i = 0; i < 96; i++) { const a = r() * PI * 2, k = 0.8 + r() * 0.55, x = 100 + sin(a) * 92 * k, y = 100 + cos(a) * 88 * k, p = 34 + r() * 26, l = 6 + r() * 8, b = atan2(100 - x, 100 - y) + (r() - 0.5) * 1.7, u = [x + sin(b) * p, y + cos(b) * p], c = cos(b) * l, s = -sin(b) * l, m = [x + sin(b) * p * 0.45, y + cos(b) * p * 0.45]; isi += segi([[x, y], [m[0] + c, m[1] + s], u], DAUN[i % 5]) + segi([[x, y], [m[0] - c, m[1] - s], u], DAUN[(i + 2) % 5]); } return `<svg viewBox="0 0 200 200" preserveAspectRatio="none">${isi}</svg>`; }

/* Satu tangan, pergelangannya di luar layar. Jarinya empat, tiap jari tiga ruas dengan kuku panjang. */
const WARNA = { kunti: ['#8b988e', '#6d7a72', '#58635d', '#a1ada2'], wowo: ['#6b4a3b', '#4d3429', '#38261e', '#7d5847'] };
function tangan(jenis) {
  const K = WARNA[jenis] || WARNA.kunti, gemuk = jenis === 'wowo' ? 1.45 : 1, bulu = jenis === 'wowo' ? Array.from({ length: 26 }, (_, i) => { const x = -34 + (i / 25) * 68, y = -4 - r() * 26, p = 16 + r() * 15; return segi([[x - 4, y], [x + 4, y], [x + (r() - 0.5) * 12, y - p]], ['#2e211b', '#3a2a21', '#1f1612'][i % 3]); }).join('') : '';
  const jari = (x, a, p, i) => { const s = sin(a), c = -cos(a), w = [7.5, 6.4, 5.2, 4].map((v) => v * gemuk); let q = [x, -26], isi = ''; for (let j = 0; j < 3; j++) { const n = [q[0] + s * p * [0.42, 0.34, 0.24][j] + (j ? s * 2 : 0), q[1] + c * p * [0.42, 0.34, 0.24][j]], A = w[j], B = w[j + 1]; isi += segi([[q[0] - A, q[1]], [q[0], q[1] + 1], [n[0], n[1]], [n[0] - B, n[1]]], K[j % 2 ? 0 : 3]) + segi([[q[0], q[1] + 1], [q[0] + A, q[1]], [n[0] + B, n[1]], [n[0], n[1]]], K[1 + (j % 2)]); q = n; } return `<g class="jari" style="animation-delay:${-i * 0.37}s;transform-origin:${f(x)}px -26px">${isi}${segi([[q[0] - 3.6, q[1] + 2], [q[0] + 3.4, q[1] + 2], [q[0] + s * 17, q[1] + c * 17]], '#17140f')}</g>`; };
  return `<svg viewBox="-60 -112 120 112">${segi([[-24, 6], [-29, -14], [-24, -30], [0, -34], [2, 6]], K[0])}${segi([[2, 6], [0, -34], [24, -29], [28, -12], [20, 6]], K[1])}${[[-22, -0.34, 66], [-8, -0.1, 80], [8, 0.1, 78], [21, 0.33, 62]].map(([x, a, p], i) => jari(x, a, gemuk > 1 ? p * 0.86 : p, i)).join('')}${bulu}</svg>`;
}

export function buatTirai(celah, cengkeram) {
  celah.innerHTML = `<i class="a"></i><i class="b"></i>${semak()}`; cengkeram.innerHTML = '<div></div><div></div>'; const T = [...cengkeram.children]; let rupa = '', k = 0, arah = 0, jenisKini = '';
  return {
    /** Tangan siapa yang dipakai: kunti atau wowo. */
    jenis(j) { if (j === jenisKini) return; jenisKini = j; for (const e of T) e.innerHTML = tangan(j); },
    /** rupa: lemari, gentong, semak, atau kosong kalau tidak sedang sembunyi. */
    celah(baru, tahan) { if (baru !== rupa) { rupa = baru; celah.className = `tirai${rupa ? ` ada ${rupa}` : ` ${celah.classList[1] === 'ada' ? celah.classList[2] : celah.classList[1] || ''}`}`; } celah.classList.toggle('tahan', !!(rupa && tahan)); },
    /** kuat: 0 sampai 1. asal: letak pemain di layar. ke: letak hantunya, di luar layar. */
    cengkeram(dt, kuat, asal, ke) {
      if (kuat > 0) { const a = atan2(ke.y - asal.y, ke.x - asal.x); let d = ((a - arah + PI * 3) % (PI * 2)) - PI; if (d < -PI) d += PI * 2; arah = k < 0.05 ? a : arah + d * (1 - Math.exp(-dt * 6)); } k += (kuat - k) * (1 - Math.exp(-dt * (kuat > k ? 5 : 8))); cengkeram.style.visibility = k > 0.02 ? 'visible' : 'hidden'; if (k <= 0.02) return;
      const w = innerWidth, h = innerHeight, c = cos(arah), s = sin(arah), n = min(c > 0 ? (w - asal.x) / c : c < 0 ? -asal.x / c : 1e9, s > 0 ? (h - asal.y) / s : s < 0 ? -asal.y / s : 1e9), x = asal.x + c * n, y = asal.y + s * n, datar = abs(y) < 1 || abs(y - h) < 1, putar = abs(x) < 1 ? 90 : abs(x - w) < 1 ? -90 : y < h / 2 ? 180 : 0, lebar = min(150, min(w, h) * 0.36);
      T.forEach((e, i) => { const g = (i ? 1 : -1) * lebar * 0.56, jx = datar ? max(lebar * 0.4, min(w - lebar * 0.4, x + g)) : x, jy = datar ? y : max(lebar * 0.4, min(h - lebar * 0.4, y + g)); e.style.width = `${lebar}px`; e.style.transform = `translate(${jx}px,${jy}px) rotate(${putar + (i ? 7 : -7)}deg) translate(-50%,${-100 + (1 - k) * 100}%) scaleX(${i ? -1 : 1})`; });
    },
    diam() { k = 0; cengkeram.style.visibility = 'hidden'; this.celah('', false); },
  };
}
