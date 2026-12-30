// Naskah trailer Planet Warisan. Potongannya mengikuti ketukan musiknya, 96 ketukan semenit.
const q = 0.625, k = (n) => n * q, AKHIR = k(40), DURASI = AKHIR + 4.2, f = (x) => +x.toFixed(3);
const wajan = (s = 1.12, ke = 1.22, y = 58) => [[0, { scale: s, transformOrigin: `50% ${y}%` }], [0.02, { scale: ke }, 1.8, 'none']];
const dekat = (s = 1.3, ke = 1.42, y = 50) => [[0, { scale: s, transformOrigin: `50% ${y}%` }], [0.02, { scale: ke }, 1.9, 'none']];
export default {
  id: 'planet', nama: 'Planet Warisan', durasi: DURASI, latar: '#2b1f5c', sapu: ['#ffd048', '#fff6dc', '#3f93e2'],
  huruf: { Grand: 'grandstander.woff2', Nunito: 'nunito.woff2' }, tebal: { Grand: '100 900', Nunito: '200 1000' },
  gaya: `
    .tulisan { font-family: Grand; font-weight: 900; font-size: 156px; line-height: 0.98; letter-spacing: -1px; }
    .muka { color: #fff6dc; } .bayang { color: #2a2450; -webkit-text-stroke: 38px #2a2450; stroke-linejoin: round; transform: translateY(9px); }
    .kuning .muka { color: #ffd048; } .kecil { font-size: 128px; }
    .logo { font-size: 246px; line-height: 0.86; } .logo .baris:last-child { font-size: 214px; } .logo .muka .baris:last-child { color: #ffd048; }
    #akhir .ket { position: absolute; left: 60px; width: 960px; top: 1300px; text-align: center; font: 900 56px/66px Nunito; color: #fff6dc; text-shadow: 0 4px 0 #2a2450, 0 0 18px rgba(42,36,80,0.7); }
    #akhir .cap { position: absolute; left: 330px; width: 420px; top: 1444px; height: 128px; border-radius: 64px; background: #ffd048; box-shadow: 0 12px 0 #c98a1c; color: #2a2450; font: 900 78px/134px Grand; text-align: center; }`,
  klip: [
    { src: 'judul', mulai: 0, dari: 0.1, volume: 0, kam: [[0, { y: 90, scale: 1.1, transformOrigin: '50% 52%' }], [0.02, { scale: 1.24, y: 100 }, 2.4, 'none']] },
    { src: 'cangkul', mulai: k(4), dari: 0.12, masuk: 'iris 50%,52%', volume: 0.9, kam: dekat() },
    { src: 'tarik', mulai: k(7), dari: 0.2, masuk: 'whip kiri', volume: 0.8, kam: [[0, { scale: 1.12, transformOrigin: '50% 48%' }], [0.02, { scale: 1.2 }, 1.9, 'none']] },
    { src: 'hujan', mulai: k(10), dari: 0.35, volume: 0.8, kam: [[0, { scale: 1.18, transformOrigin: '62% 46%' }], [0.02, { scale: 1.3 }, 1.9, 'none']] },
    { src: 'petik', mulai: k(13), dari: 0.3, volume: 0.8, kam: dekat() },
    { src: 'kurir', mulai: k(16), dari: 1.6, masuk: 'whip kanan', volume: 0.9, kam: dekat(1.2, 1.32, 46) },
    { src: 'masak-ulek', mulai: k(19), dari: 0.12, masuk: 'zum', volume: 0.9, kam: wajan() },
    { src: 'masak-telur', mulai: k(21), dari: 0.35, volume: 0.9, kam: wajan(1.12, 1.2), guncang: [[0.62, 20]] },
    { src: 'masak-kecap', mulai: k(24), dari: 0.12, volume: 0.9, kam: wajan() },
    { src: 'masak-goyang', mulai: k(26), dari: 0.05, volume: 0.9, kam: wajan(1.16, 1.3) },
    { src: 'tebang', mulai: k(29), dari: 1.6, masuk: 'whip kiri', volume: 0.9, kam: dekat(1.16, 1.26, 46) },
    ...['kembang', 'kemarau', 'hujan', 'salju'].map((m, i) => ({ src: 'musim-' + m, mulai: k(32 + i), dari: 0.2 + i * 0.12, masuk: i ? 'potong' : 'iris 50%,52%', volume: 0.5, kam: [[0, { scale: 1.1 + i * 0.04, transformOrigin: '50% 48%' }], [0.02, { scale: 1.14 + i * 0.04 }, 0.6, 'none']] })),
    { src: 'marah', mulai: k(36), dari: 0.4, masuk: 'whip kanan', volume: 0.9, kam: [[0, { scale: 1.4, y: 250, transformOrigin: '56% 44%' }], [0.02, { scale: 1.52 }, 2.6, 'none']] },
    { src: 'judul', mulai: AKHIR, dari: 0.35, masuk: 'iris 50%,50%', volume: 0, kam: [[0, { y: 60, scale: 1.08, transformOrigin: '50% 52%' }]] },
  ],
  tulisan: [
    { teks: ['Dapat warisan', 'satu planet'], mulai: 0, lama: k(4) - 0.1, y: 300, css: 'font-size:138px', masuk: 'sudah', keluar: 'pudar', bunyi: 0 },
    { teks: ['Bikin lahan', 'di mana saja'], mulai: k(4) + 0.26, lama: k(3) - 0.46, y: 296, css: 'font-size:138px', masuk: 'lompat' },
    { teks: ['Tarik', 'awannya'], mulai: k(7) + 0.2, lama: k(3) - 0.28, y: 236, gaya: 'kuning', masuk: 'lompat', keluar: 'potong' },
    { teks: ['Siram padinya'], mulai: k(10) + 0.06, lama: k(3) - 0.12, y: 320, css: 'font-size:138px', masuk: 'kata', keluar: 'potong' },
    { teks: ['Panen!'], mulai: k(13) + 0.04, lama: k(3) - 0.24, y: 300, gaya: 'kuning', css: 'font-size:220px', masuk: 'lompat' },
    { teks: ['Dijemput', 'kurir terbang'], mulai: k(16) + 0.22, lama: k(3) - 0.44, y: 296, css: 'font-size:138px', masuk: 'kata' },
    { teks: ['Sisanya dimasak'], mulai: k(19) + 0.16, lama: k(5) - 0.24, y: 300, css: 'font-size:122px', masuk: 'kata', keluar: 'potong' },
    { teks: ['Kecap dulu'], mulai: k(24) + 0.04, lama: k(2) - 0.08, y: 300, css: 'font-size:150px', masuk: 'kata', keluar: 'potong', bunyi: 0 },
    { teks: ['Goyang', 'wajannya'], mulai: k(26) + 0.04, lama: k(3) - 0.24, y: 276, gaya: 'kuning', masuk: 'guling' },
    { teks: ['Butuh kayu?', 'Tebang'], mulai: k(29) + 0.2, lama: k(3) - 0.42, y: 296, css: 'font-size:138px', masuk: 'lompat' },
    { teks: ['Musimnya', 'ganti-ganti'], mulai: k(32) + 0.2, lama: k(4) - 0.4, y: 290, gaya: 'kuning', css: 'font-size:146px', masuk: 'kata' },
    { teks: ['Awas, jemuran', 'tetangga'], mulai: k(36) + 0.24, lama: k(4) - 0.44, y: 296, css: 'font-size:132px', masuk: 'belok', bunyi: 0 },
    { id: 'logo', teks: ['Planet', 'Warisan'], mulai: AKHIR + 0.34, lama: DURASI - AKHIR - 0.34, y: 290, gaya: 'logo', masuk: 'lompat', keluar: 'potong' },
  ],
  sisipan: [
    `<div id="akhir" class="clip penuh" data-start="${f(AKHIR + 0.3)}" data-duration="${f(DURASI - AKHIR - 0.3)}" data-track-index="4" style="z-index:80"><div id="ket" class="ket">Rawat planet kecilmu sendiri</div><div id="cap" class="cap">Segera</div></div>`,
  ],
  gerak: `
    tl.fromTo("#ket", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${f(AKHIR + 1.1)});
    tl.fromTo("#cap", { scale: 0 }, { scale: 1, duration: 0.5, ease: "back.out(1.9)" }, ${f(AKHIR + 3 * q - 0.02)});`,
  bunyi: [{ src: 'bunyi/plop.wav', mulai: AKHIR + 3 * q, volume: 0.6 }],
  musik: [{ src: 'musik.wav', mulai: 0, lama: DURASI, dari: 0.11, volume: 0.85, turun: 1.1 }],
};
