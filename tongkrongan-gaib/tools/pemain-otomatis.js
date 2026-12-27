// Pemain otomatis untuk tes: menekan tombol dan kartu yang tampil di halaman, sama seperti pemain sungguhan.
// Dijalankan di dalam halaman lewat page.evaluate. Berhenti saat layar hasil muncul.
export function pemainOtomatis({ kliwon = 0.7, ngawur = 0.15, merem = 0.9 } = {}) {
  const $ = (s) => document.querySelector(s), kejadian = (e, n, x = 200, y = 300) => e.dispatchEvent(new PointerEvent(n, { bubbles: true, cancelable: true, pointerId: 7, clientX: x, clientY: y })), catat = { langkah: 0, merem: 0, warna: 0, sasaran: 0, kliwon: 0, pergoki: 0, jurus: 0, tebak: 0, simpan: 0, korban: 0, ambil: 0 }; let ditahan = false, niat = null;
  const langkah = () => {
    const S = gaib.sesi; if (gaib.mode !== 'main' || !S) return; const m = $('#merem');
    if (!m.hidden && m.querySelector('h2')) { const k = m.classList; if (niat === null) niat = Math.random() < merem ? 'tahan' : Math.random() < 0.5 ? 'lepas' : 'diam'; if (k.contains('padam') && !k.contains('tutup') && !ditahan && niat !== 'diam') { ditahan = true; kejadian(m, 'pointerdown'); catat.merem++; } else if (ditahan && (k.contains('terang') || (niat === 'lepas' && k.contains('tutup')))) { ditahan = false; kejadian(window, 'pointerup'); } return; } if (ditahan) { ditahan = false; kejadian(window, 'pointerup'); } niat = null;
    if (!$('#pilihWarna').hidden) { catat.warna++; [...document.querySelectorAll('#pilihWarna .empat button')][Math.floor(Math.random() * 4)].click(); return; }
    if (!$('#senter').hidden) { $('#senter .lain').click(); return; } const s = [...document.querySelectorAll('.nama.sasaran')]; if (s.length) { catat.sasaran++; s[Math.floor(Math.random() * s.length)].click(); return; }
    const kl = $('#kliwon'); if (!kl.disabled && Math.random() < kliwon * 0.2) { catat[kl.dataset.keadaan === 'pergoki' ? 'pergoki' : 'kliwon']++; kl.click(); return; }
    if (!S.menunggu || S.bertanya) return; catat.langkah++; if (!$('#jurus').disabled && Math.random() < 0.05) { catat.jurus++; $('#jurus').click(); return; }
    if (S.tampil.kartuKorban) catat.korban++; const boleh = [...document.querySelectorAll('.kartu.cocok')], semua = [...document.querySelectorAll('.kartu:not(.redup)')];
    if (S.s.gelap && semua.length > boleh.length && Math.random() < 0.3) { catat.tebak++; semua[Math.floor(Math.random() * semua.length)].click(); return; }
    if (S.s.tahap === 'simpan' && Math.random() < 0.2) { catat.simpan++; [...document.querySelectorAll('#pesan .lain')].at(-1).click(); return; }
    if (boleh.length && Math.random() > ngawur) { boleh[Math.floor(Math.random() * boleh.length)].click(); return; } if (S.s.tahap === 'main') { catat.ambil++; const t = document.querySelector('#pesan .lain'); (t && Math.random() < 0.5 ? t : $('#ambil')).click(); } else document.querySelector('#pesan .lain').click();
  };
  window.otomatis = { catat, id: setInterval(() => { try { langkah(); } catch (e) { gaib.galat.push('otomatis: ' + (e.stack || e)); } }, 16), henti() { clearInterval(this.id); } };
}
// Menyiapkan keadaan tertentu di tengah ronde, supaya tiap kejadian bisa dites tanpa menunggu kebetulan. Dipakai sebagai window.uji.
// Kartu ditulis sebagai teks: "7 merah", "poci biru", "tambah2 hijau", "kembang", "kunti".
export function pasangUji() {
  let id = 900; const S = () => gaib.sesi, K = (t) => { const [a, b] = t.split(' '); return /^\d$/.test(a) ? { id: id++, jenis: 'angka', warna: b, angka: +a } : { id: id++, jenis: a, warna: a === 'kunti' ? 'merah' : b || null }; };
  window.uji = {
    kartu: K, ada: (t) => { const [a, b] = t.split(' '); return S().s.pemain[0].kartu.some((k) => (/^\d$/.test(a) ? k.angka === +a && k.warna === b : k.jenis === a && (!b || k.warna === b))); },
    tangan(...d) { const k = d.map(K); S().s.pemain[0].kartu = k; S().s.pemain[0].kliwon = false; S().tampil.kartu = k.map((x) => ({ ...x })); S().tampil.jumlah[0] = k.length; },
    isi(i, ...d) { S().s.pemain[i].kartu = d.map(K); S().s.pemain[i].kliwon = false; S().tampil.jumlah[i] = d.length; },
    meja(t) { const k = K(t); S().s.buang.push(k); S().tampil.atas = k; gaib.adegan.taruh(k, 0.1); if (k.warna) this.warna(k.warna); }, warna(w) { S().s.warna = S().tampil.warna = w; gaib.adegan.warna(w); },
    utang(n) { S().s.utang = S().tampil.utang = n; gaib.hud.utang(n); gaib.adegan.besarkan(n); },
    kunti(di, tingkat) { S().s.kunti = di < 0 ? null : { di, sumbu: [0, 1, 2, 4, 6][tingkat] }; S().tampil.kunti = di < 0 ? null : { di, tingkat }; document.body.classList.toggle('nempel', di === 0); gaib.adegan.pindahKunti(di < 0 ? gaib.adegan.RUMAH : di, di === 0 ? tingkat : 0); },
    segar() { gaib.selaraskan(); },
  };
}
// Semua kerja kartu grafis dibuang, geseran CSS dimatikan, dan halaman cukup hidup 30 kali per detik (jarak: milidetik antargambar), supaya tesnya ringan walaupun mesinnya sedang sibuk.
export const tanpaGambar = (jarak = 33) => {
  window.requestAnimationFrame = (f) => setTimeout(() => f(performance.now()), jarak); window.cancelAnimationFrame = clearTimeout;
  const G = WebGL2RenderingContext.prototype, asli = G.getProgramParameter; for (const n of ['drawElements', 'drawArrays', 'drawElementsInstanced', 'drawArraysInstanced', 'drawRangeElements', 'compileShader', 'linkProgram', 'useProgram', 'texImage2D', 'texSubImage2D', 'texStorage2D', 'generateMipmap', 'bufferData', 'bufferSubData', 'clear', 'clearBufferfv', 'blitFramebuffer']) G[n] = () => {};
  G.getProgramParameter = function (p, n) { return n === this.ACTIVE_UNIFORMS || n === this.ACTIVE_ATTRIBUTES ? 0 : n === this.LINK_STATUS || n === 0x91b1 ? true : asli.call(this, p, n); }; G.getProgramInfoLog = G.getShaderInfoLog = () => ''; G.checkFramebufferStatus = function () { return this.FRAMEBUFFER_COMPLETE; };
  addEventListener('DOMContentLoaded', () => { const e = document.createElement('style'); e.textContent = '*,*::before,*::after{transition:none!important}'; document.head.append(e); });
};
