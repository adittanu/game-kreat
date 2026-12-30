// Naskah trailer Tertimpa Tangga. Potongannya mengikuti ketukan musik gamenya, 126 ketukan semenit.
import { GAME } from '../../situs/daftar-game.mjs';
const q = 60 / 126, k = (n) => n * q, GUBRAK = 2.28, AKHIR = k(46), DURASI = k(53.4), LOGO = GAME.find((g) => g.id === 'tangga').logo;
const lomba = (y = 50) => [[0, { scale: 1.36, transformOrigin: `50% ${y}%` }], [0.02, { scale: 1.46 }, 1.9, 'none']];
export default {
  id: 'tangga', nama: 'Tertimpa Tangga', durasi: DURASI, latar: '#2e9ce8', sapu: ['#e02b20', '#fff6e4', '#ffc93a'],
  huruf: { Lilita: 'lilita.woff2', Nunito: 'nunito.woff2' }, tebal: { Nunito: '200 1000' },
  gaya: `
    .tulisan { font-family: Lilita; font-size: 182px; line-height: 0.96; letter-spacing: 1px; } .kata + .kata { margin-left: 0.13em; } .tulisan .kotak { rotate: -3deg; }
    .muka { color: #ffd23e; } .bayang { color: #5c1a1c; -webkit-text-stroke: 46px #5c1a1c; stroke-linejoin: round; transform: translateY(10px); }
    .krem .muka { color: #fff6e4; } .kanan .kotak { rotate: 3deg; } .lurus .kotak { rotate: 0deg; }
    #langit { background: linear-gradient(#2e9ce8 0, #2e9ce8 52%, rgba(46,156,232,0) 66%); }
    #akhir svg { position: absolute; left: 90px; top: 300px; width: 900px; height: 468px; font-family: Lilita; overflow: visible; }
    #akhir .ket { position: absolute; left: 60px; width: 960px; top: 806px; text-align: center; font: 900 46px/60px Nunito; color: #fff6e4; }
    #akhir .alamat { position: absolute; left: 200px; width: 680px; top: 970px; height: 138px; border-radius: 34px; background: #ffd23e; box-shadow: 0 13px 0 #c4860f; color: #5c1a1c; font: 400 86px/134px Lilita; text-align: center; }`,
  klip: [
    { src: 'gubrak', mulai: 0, dari: 0.9, volume: 0.8, kam: [[0, { scale: 1.3, transformOrigin: '84% 36%' }], [1.95, { scale: 1.42 }, 0.3, 'power2.in'], [GUBRAK, { scale: 1.26, transformOrigin: '80% 34%' }, 0.12, 'expo.out']], guncang: [[1.36, 22], [GUBRAK, 54]] },
    { src: 'main', mulai: k(7), dari: 0.25, masuk: 'sapu', volume: 0.8 },
    { src: 'ular', mulai: k(12), dari: 0.45, masuk: 'whip kanan', volume: 0.8, kam: [[0, { scale: 1.42, transformOrigin: '45% 55%' }], [0.02, { scale: 1.6 }, 2.3, 'none']] },
    { src: 'serbu', mulai: k(17), dari: 1.1, volume: 0.8, kam: [[0, { scale: 1.25, transformOrigin: '30% 55%' }]] },
    { src: 'tarik', mulai: k(20), dari: 0.85, masuk: 'sapu', volume: 0.7, kam: lomba(), guncang: [[1.5, 26]] },
    { src: 'kerupuk', mulai: k(24), dari: 1.65, masuk: 'kartu', volume: 0.7, kam: lomba() },
    { src: 'bantal', mulai: k(28), dari: 0.35, masuk: 'kartu', volume: 0.7, kam: lomba(), guncang: [[0.6, 34]] },
    { src: 'sandal', mulai: k(32), dari: 0.16, masuk: 'whip kiri', volume: 0.8, kam: [[0, { scale: 1.12, transformOrigin: '30% 44%' }], [0.45, { scale: 1.42 }, 0.4, 'power2.inOut']], guncang: [[0.92, 40]] },
    { src: 'tiang', mulai: k(36), dari: 0.35, masuk: 'whip atas', volume: 0.8, kam: [[0, { scale: 1.12, transformOrigin: '62% 62%' }], [1.9, { scale: 1.26 }, 1.9, 'power1.inOut']] },
    { src: 'tiang', mulai: AKHIR, dari: 3.95, laju: 0.4, masuk: 'sapu', volume: 0, kam: [[0, { y: 430, scale: 1.12, transformOrigin: '60% 50%' }]] },
  ],
  tulisan: [
    { teks: ['Sudah jatuh'], mulai: 0, lama: 1.95, y: 306, masuk: 'sudah', keluar: 'pudar', bunyi: 0 },
    { teks: ['tertimpa', 'tangga'], mulai: GUBRAK - 0.12, lama: k(7) - GUBRAK - 0.14, y: 262, css: 'font-size:176px', masuk: 'roboh', keluar: 'potong', bunyi: 0 },
    { teks: ['Dadunya', 'sandal jepit'], mulai: k(7) + 0.2, lama: k(5) - 0.34, y: 320, gaya: 'krem kanan', css: 'font-size:166px', masuk: 'guling' },
    { teks: ['Ularnya', 'ikut ngejar'], mulai: k(12) + 0.16, lama: k(5) - 0.2, y: 300, css: 'font-size:174px', masuk: 'belok', keluar: 'kiri', bunyi: 0 },
    { teks: ['Ketemu?', 'Lomba!'], mulai: k(17) + 0.06, lama: k(3) - 0.28, y: 290, gaya: 'krem', masuk: 'kata' },
    { teks: ['Tarik tambang'], mulai: k(20) + 0.14, lama: k(4) - 0.3, y: 1296, gaya: 'lurus', css: 'font-size:143px', masuk: 'gepeng', keluar: 'potong', bunyi: 0 },
    { teks: ['Makan kerupuk'], mulai: k(24) + 0.12, lama: k(4) - 0.28, y: 1296, gaya: 'lurus krem', css: 'font-size:140px', masuk: 'gepeng', keluar: 'potong', bunyi: 0 },
    { teks: ['Gebuk bantal'], mulai: k(28) + 0.12, lama: k(4) - 0.28, y: 1296, gaya: 'lurus', css: 'font-size:154px', masuk: 'gepeng', keluar: 'potong', bunyi: 0 },
    { teks: ['Timpuk', 'yang di depan'], mulai: k(32) + 0.4, lama: k(4) - 0.5, y: 282, gaya: 'krem kanan', css: 'font-size:148px', masuk: 'kata', keluar: 'naik', bunyi: 0 },
    { teks: ['Rebutan', 'kipas angin'], mulai: k(36) + 0.9, lama: k(8) - 0.9, y: 296, masuk: 'lompat', keluar: 'naik' },
  ],
  sisipan: [
    `<div id="langit" class="clip penuh" data-start="${(AKHIR + 0.02).toFixed(3)}" data-duration="${(DURASI - AKHIR - 0.02).toFixed(3)}" data-track-index="2" style="z-index:30"></div>`,
    `<div id="akhir" class="clip penuh" data-start="${(AKHIR + 0.04).toFixed(3)}" data-duration="${(DURASI - AKHIR - 0.04).toFixed(3)}" data-track-index="4" style="z-index:80"><div id="logo">${LOGO}</div><div id="ket" class="ket">Sendiri, atau bareng teman lewat tautan.<br>Tanpa unduh, tanpa login.</div><div id="alamat" class="alamat">game.kreat.id</div></div>`,
  ],
  gerak: `
    tl.fromTo("#logo", { rotation: -24, y: -520, transformOrigin: "80% 90%" }, { rotation: 0, y: 0, duration: 0.6, ease: "bounce.out" }, ${(AKHIR + 0.12).toFixed(3)});
    tl.fromTo("#ket", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${k(47.6).toFixed(3)});
    tl.fromTo("#alamat", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(1.8)" }, ${k(48.6).toFixed(3)});
    tl.to("#alamat", { keyframes: [{ y: 10, duration: 0.07 }, { y: 0, duration: 0.16 }] }, ${k(51).toFixed(3)});`,
  bunyi: [{ src: 'bunyi/dug.wav', mulai: AKHIR + 0.3, volume: 0.9 }, { src: 'bunyi/plop.wav', mulai: k(48.6), volume: 0.5 }, { src: 'bunyi/klik.wav', mulai: k(51), volume: 0.6 }],
  musik: [
    { src: 'musik.wav', mulai: 0, lama: GUBRAK, dari: 0.109, volume: 0.7, turun: 0.02 },
    { src: 'musik.wav', mulai: k(7), lama: DURASI - k(7), dari: k(7) + 0.109, volume: 0.8, turun: 1 },
  ],
};
