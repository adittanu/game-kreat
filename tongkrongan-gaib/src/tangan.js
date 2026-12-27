// Kartu di tangan pemain, disusun seperti kipas di bawah layar.
// Ketuk untuk membuang, lempar ke atas juga bisa. Geser ke samping atau tahan untuk membaca gunanya.
import { LEBAR, TINGGI, rupaKartu } from './kartu.js';
import { sebut } from './kata.js';
import { buatDunia, pegas } from './pegas.js';

// Kapan lepasnya jari dihitung sebagai lemparan. Jarak dalam piksel di kartu selebar 102, laju dalam piksel per milidetik.
const LEMPAR = { jauh: 60, dekat: 18, cepat: 0.55, batal: -0.3, jendela: 90 };   // jendela: laju dihitung dari gerak jari selama sekian milidetik terakhir
const URUTAN = { merah: 0, kuning: 1, hijau: 2, biru: 3 }, JENIS = { angka: 0, tambah2: 1, poci: 2, kesasar: 3, kunti: 4, kembang: 5, wowo: 6, nengok: 7, kesurupan: 8 };
const urut = (a, b) => (URUTAN[a.warna] ?? 4) - (URUTAN[b.warna] ?? 4) || (JENIS[a.jenis] ?? 0) - (JENIS[b.jenis] ?? 0) || (a.angka ?? 0) - (b.angka ?? 0) || a.id - b.id;
export const jepit = (x, a, b) => Math.min(b, Math.max(a, x));
export function salin(g, el = document.createElement('canvas')) { el.width = g.width; el.height = g.height; el.getContext('2d', { willReadFrequently: true }).drawImage(g, 0, 0); return el; }
export const salinRupa = (k, el) => salin(rupaKartu(k), el);

// Matriks yang memetakan kotak w x h ke empat titik di layar (kiri atas, kanan atas, kanan bawah, kiri bawah), supaya kartu dari tangan mendarat pas di atas kartu di meja.
export function matriks(w, h, [[x0, y0], [x1, y1], [x2, y2], [x3, y3]]) {
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3, dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1 || 1e-9, g = (dx3 * dy2 - dx2 * dy3) / d, p = (dx1 * dy3 - dx3 * dy1) / d;
  return `matrix3d(${[(x1 - x0 + g * x1) / w, (y1 - y0 + g * y1) / w, 0, g / w, (x3 - x0 + p * x3) / h, (y3 - y0 + p * y3) / h, 0, p / h, 0, 0, 1, 0, x0, y0, 0, 1].map((v) => +v.toFixed(8)).join(',')})`;
}

// kait: { main(id), info(kartu | null, alasan, x, y), bunyi(nama) }
export function buatTangan(el, kait) {
  const isi = new Map(); let urutan = [], cocok = new Set(), aktif = false, bebas = false, dipilih = null, seret = null, tekan = null, W = 390, H = 844, kk = 102, sisi = 8, terakhirSentuh = 0, capSentuh = -1e9, fokus = false, jejak = [], lemparan = null, geserX = 0, tidurkan = 0, menata = false;
  const dunia = buatDunia(), miring = dunia.tambah(pegas({ kaku: 170, redam: 0.42, batas: 24 }));   // kartu yang dipegang tertinggal sedikit di belakang jari, lalu tegak lagi
  const kt = () => (kk * TINGGI) / LEBAR, S = () => kk / 102;

  // Waktu mati lampu (bebas), kartu berwarna apa pun boleh dicoba.
  const bisa = (k) => aktif && (cocok.has(k.id) || (bebas && !!k.warna));
  function susun() {
    // Kartu paling pinggir miring paling jauh, jadi sisakan tempat supaya angkanya tidak keluar layar.
    const n = urutan.length; if (!n) return; const ruang = W - 2 * sisi - kk - Math.min(1, (n - 1) / 5) * kk * 0.36, strip = urutan.slice(0, -1).map((k) => (bisa(k) ? 1 : aktif && cocok.size ? 0.62 : 1)), berat = strip.reduce((a, b) => a + b, 0), satuan = Math.min(kk * 0.6, ruang / Math.max(1, berat)); let lebar = strip.map((s) => s * satuan);
    // Kalau sesak, kartu yang bisa dibuang tetap dapat tempat selebar jari.
    const p = strip.filter((s) => s === 1).length, q = strip.length - p; if (satuan < 40 && q && p) { const lp = Math.min(40, ruang / (p + q * 0.22)), lq = (ruang - lp * p) / q; lebar = strip.map((s) => (s === 1 ? lp : lq)); }
    const total = lebar.reduce((a, b) => a + b, 0); let x = -total / 2;
    urutan.forEach((k, i) => {
      const o = isi.get(k.id), siap = aktif && cocok.has(k.id), coba = !siap && bisa(k), pilih = dipilih === k.id, a = x / (41 * S()); let y = Math.min(38, Math.abs(a) ** 1.8 * 3.4) * S() + (siap ? -34 : coba ? -6 : aktif ? 8 : 20) * S(), rot = jepit(a * 4.2, -12.5, 12.5), besar = 1, dx = 0;
      if (pilih) { y = Math.min(y, -34 * S()) - 30 * S(); rot *= 0.35; besar = 1.1; } if (seret?.id === k.id) { y += seret.dy; dx = seret.dx; rot = rot * 0.2 + miring.tampil; }
      Object.assign(o, { x: x + dx, y, rot, besar }); o.el.style.transform = `translate(${(x + dx).toFixed(1)}px,${y.toFixed(1)}px) rotate(${rot.toFixed(2)}deg) scale(${besar})`; o.el.style.setProperty('--i', i); o.el.style.zIndex = pilih && (tekan || fokus) ? 99 : i + 1;   // sesudah jarinya lepas, kartu yang dipilih tidak menutupi tetangganya
      o.el.className = 'kartu' + (siap ? ' cocok' : aktif && !coba ? ' redup' : '') + (pilih ? ' dipilih' : '') + (seret?.id === k.id ? ' diseret' + (bisa(k) && akanTerlempar() ? ' lepas' : '') : '') + (o.el.dataset.goyang ? ' goyang' : ''); o.el.setAttribute('aria-label', sebut(k) + (siap ? ', bisa dibuang' : coba ? ', bisa dicoba' : '')); x += lebar[i] ?? 0;
    });
  }
  // Laju jari ke atas (positif berarti menjauh dari pemain) selama sesaat terakhir. Jari yang sempat diam dianggap tidak melempar.
  function lajuJari(kini) { const d = jejak.filter((q) => kini - q.t <= LEMPAR.jendela); if (d.length < 2) return 0; const a = d[0], b = d.at(-1); return (a.y - b.y) / Math.max(8, kini - a.t); }
  function akanTerlempar(kini = jejak.at(-1)?.t ?? 0) { if (!seret) return false; const naik = -seret.dy, laju = lajuJari(kini); return naik > LEMPAR.jauh * S() ? laju > LEMPAR.batal : naik > LEMPAR.dekat * S() && laju > LEMPAR.cepat; }
  function pasang(kartu, { sembunyi = [] } = {}) {
    const fokusKe = urutan.findIndex((k) => { const e = isi.get(k.id).el; return e === document.activeElement && e.matches(':focus-visible'); }), fokusLama = urutan[fokusKe]?.id;   // pemain yang memakai papan ketik tidak boleh kehilangan tempatnya
    menata = true;   // selama kartunya dibongkar pasang, perpindahan fokus belum berarti apa-apa
    const ada = new Set(kartu.map((k) => k.id)); for (const [id, o] of isi) if (!ada.has(id)) { o.el.remove(); isi.delete(id); if (dipilih === id) dipilih = null; if (seret?.id === id) seret = null; }
    const gelap = (k) => (k.samar ? 's' : 'a') + k.id; urutan = [...kartu].sort(urut);
    for (const k of urutan) { let o = isi.get(k.id); if (!o) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = k.id; b.append(salinRupa(k)); isi.set(k.id, (o = { el: b, rupa: gelap(k) })); el.append(b); } else if (o.rupa !== gelap(k)) { salinRupa(k, o.el.firstChild); o.rupa = gelap(k); } o.k = k; o.el.style.visibility = sembunyi.includes(k.id) ? 'hidden' : ''; }
    for (const k of urutan) el.append(isi.get(k.id).el);   // urutan di halaman mengikuti urutan di tangan, supaya tombol Tab berjalan dari kiri ke kanan
    menata = false; if (fokusKe >= 0 && urutan.length) (isi.get(fokusLama) || isi.get(urutan[Math.min(fokusKe, urutan.length - 1)].id)).el.focus({ preventScroll: true }); susun();
  }
  // Keempat sudut kartu di layar.
  function sudut(id) { const o = isi.get(id); if (!o) return null; const a = (o.rot * Math.PI) / 180, cx = W / 2 + o.x, cy = H + o.y, w = (kk * o.besar) / 2, h = kt() * o.besar; return [[-w, -h], [w, -h], [w, 0], [-w, 0]].map(([x, y]) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)]); }

  const pilih = (id) => { if (dipilih === id) return; dipilih = id; susun(); };
  const beritahu = (id, alasan) => { const q = sudut(id); if (q) kait.info(isi.get(id).k, alasan, (q[0][0] + q[1][0]) / 2, Math.min(q[0][1], q[1][1])); };
  function goyang(id) { const o = isi.get(id); if (!o) return; o.el.dataset.goyang = 1; susun(); setTimeout(() => { delete o.el.dataset.goyang; o.el.classList.remove('goyang'); }, 380); }
  function ketuk(id) { if (!isi.has(id)) return; if (bisa(isi.get(id).k)) { kait.info(null); dipilih = null; kait.main(id); return; } goyang(id); pilih(id); beritahu(id, aktif); kait.bunyi('salah'); }

  // Kartu di bawah jari. Waktu menggeser, yang dipakai lajurnya, karena kartu yang sedang terangkat menutupi tetangganya.
  function lajur(x) { let b = null, j = 24; urutan.forEach((k, i) => { const kiri = W / 2 + isi.get(k.id).x - kk / 2, kanan = i < urutan.length - 1 ? W / 2 + isi.get(urutan[i + 1].id).x - kk / 2 : kiri + kk, d = x < kiri ? kiri - x : x > kanan ? x - kanan : 0; if (d < j) { j = d; b = k.id; } }); return b; }
  function dari(x, y) { const e = document.elementFromPoint(x, y)?.closest?.('.kartu'); return e && el.contains(e) ? +e.dataset.id : lajur(x); }
  el.addEventListener('pointerdown', (e) => {
    if (tekan && e.isPrimary) { clearTimeout(tekan.tahan); tekan = seret = null; }   // jari sebelumnya sudah pergi tanpa kabar
    if (e.button || tekan) return; terakhirSentuh = performance.now(); capSentuh = e.timeStamp; fokus = false; el.classList.remove('bangun'); const id = dari(e.clientX, e.clientY); if (id === null) { pilih(null); kait.info(null); return; }
    e.preventDefault(); el.setPointerCapture(e.pointerId); jejak = [{ y: e.clientY, t: e.timeStamp }]; geserX = 0; tekan = { id, ke: e.pointerId, x: e.clientX, y: e.clientY, waktu: e.timeStamp, cara: 'ketuk' }; if (dipilih === id) susun(); else pilih(id); kait.info(null); tekan.tahan = setTimeout(() => { if (tekan) { tekan.cara = 'baca'; tekan.diam = true; beritahu(tekan.id, false); } }, 420);
  });
  el.addEventListener('pointermove', (e) => {
    if (!tekan || e.pointerId !== tekan.ke) return; const dx = e.clientX - tekan.x, dy = e.clientY - tekan.y; jejak.push({ y: e.clientY, t: e.timeStamp }); if (jejak.length > 24) jejak.shift();
    if (tekan.cara !== 'angkat' && dy < -20 && -dy > Math.abs(dx)) { clearTimeout(tekan.tahan); tekan.cara = 'angkat'; tekan.diam = false; kait.info(null); }
    else if (tekan.cara !== 'angkat' && Math.abs(dx) > 14) { clearTimeout(tekan.tahan); tekan.cara = 'baca'; tekan.diam = false; }
    if (tekan.cara === 'angkat') { geserX += dx - (seret?.dx ?? dx); seret = { id: tekan.id, dx, dy: Math.min(0, dy) }; susun(); }
    else if (tekan.cara === 'baca') { const id = lajur(e.clientX); if (id !== null && id !== tekan.id) { tekan.id = id; pilih(id); kait.bunyi('geser'); } beritahu(tekan.id, false); }
  });
  const lepas = (e, batal) => {
    if (!tekan || e.pointerId !== tekan.ke) return; terakhirSentuh = performance.now(); capSentuh = e.timeStamp; const { id, tahan } = tekan, terlempar = akanTerlempar(e.timeStamp), laju = Math.max(0, lajuJari(e.timeStamp)), cara = tekan.diam && e.timeStamp - tekan.waktu < 420 ? 'ketuk' : tekan.cara;   // HP yang sedang tersendat bisa mengira ketukan sebagai tahanan, jadi lama sebenarnya diperiksa lagi
    clearTimeout(tahan); tekan = null;
    if (cara === 'angkat' && !batal && terlempar) { const boleh = isi.has(id) && bisa(isi.get(id).k); if (!boleh) seret = null; else lemparan = { id, laju }; ketuk(id); seret = null; if (boleh) return; susun(); return; } seret = null;
    if (cara === 'ketuk' && !batal) return ketuk(id); if (cara === 'angkat' || batal) { pilih(null); kait.info(null); } susun();
  };
  el.addEventListener('pointerup', (e) => lepas(e, false)); el.addEventListener('pointercancel', (e) => lepas(e, true)); el.addEventListener('contextmenu', (e) => e.preventDefault());
  // Tombol Enter dan pembaca layar datang sebagai klik tanpa sentuhan sebelumnya.
  el.addEventListener('click', (e) => { if (performance.now() - terakhirSentuh < 600 || Math.abs(e.timeStamp - capSentuh) < 600) return; const b = e.target.closest('.kartu'); if (b) ketuk(+b.dataset.id); });
  el.addEventListener('focusin', (e) => { if (menata) return; const b = e.target.closest('.kartu'); if (b && b.matches(':focus-visible')) { fokus = true; pilih(+b.dataset.id); beritahu(+b.dataset.id, false); } }); el.addEventListener('focusout', () => { if (!tekan && !menata) { pilih(null); kait.info(null); } });
  el.addEventListener('keydown', (e) => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], b = e.target.closest('.kartu'); if (!d || !b) return; e.preventDefault(); const i = urutan.findIndex((k) => k.id === +b.dataset.id); isi.get(urutan[jepit(i + d, 0, urutan.length - 1)].id).el.focus(); });

  return {
    // Laju lemparan terakhir untuk kartu ini, 0 kalau kartunya diketuk.
    laju(id) { const l = lemparan?.id === id ? Math.min(3, lemparan.laju) : 0; lemparan = null; return l; },
    // Dipanggil tiap gambar. Hanya bekerja selagi ada kartu yang dipegang, dan miringnya mengikuti laju jari ke samping.
    maju(ms) { if (!seret) { if (!miring.tidur) miring.taruh(); geserX = 0; return; } miring.tuju(jepit((geserX / Math.max(ms, 8)) * 15, -17, 17)); geserX *= Math.exp(-ms / 45); dunia.maju(ms / 1000); if (!miring.tidur) susun(); },
    pasang, susun, sudut, goyang, ukur(w, h, lebarKartu, tepi) { W = w; H = h; kk = lebarKartu; sisi = tepi; susun(); },
    tandai(daftar, giliran, tebak = false) { if (giliran && !aktif) { el.classList.add('bangun'); clearTimeout(tidurkan); tidurkan = setTimeout(() => el.classList.remove('bangun'), 480); } cocok = new Set(daftar); aktif = giliran; bebas = tebak; if (!giliran && !tekan) dipilih = null; susun(); },
    lepaskan() { if (tekan) clearTimeout(tekan.tahan); tekan = seret = null; dipilih = null; lemparan = null; kait.info(null); susun(); }, sembunyi(id, ya) { const o = isi.get(id); if (o) o.el.style.visibility = ya ? 'hidden' : ''; }, get tinggi() { return kt(); }, get jumlah() { return urutan.length; }, elemen: (id) => isi.get(id)?.el,
  };
}
