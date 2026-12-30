// Naskah trailer Kancil Lari. Potongannya mengikuti ketukan musik gamenya, 0,62 detik sekali.
const k = (n) => n * 0.62, DURASI = 26.9, KENA = k(18) + 2.36;
export default {
  id: 'kancil', nama: 'Kancil Lari', durasi: DURASI, latar: '#3c9be0', sapu: ['#0f3d2e', '#7ed321', '#fffbe8'],
  huruf: { Lilita: 'lilita.woff2', Nunito: 'nunito.woff2' }, tebal: { Nunito: '200 1000' },
  gaya: `
    .tulisan { font-family: Lilita; font-size: 172px; line-height: 0.98; letter-spacing: 1px; }
    .muka { color: #fffbe8; } .bayang { color: #0f3d2e; -webkit-text-stroke: 40px #0f3d2e; stroke-linejoin: round; transform: translateY(9px); }
    .raksasa { font-size: 246px; } .raksasa .bayang { -webkit-text-stroke-width: 54px; }
    .kuning .muka { color: #ffd23e; } .merah .muka { color: #ff5a3c; }
    .sedang { font-size: 122px; } .sedang .bayang { -webkit-text-stroke-width: 32px; }
    .logo { font-size: 262px; line-height: 0.86; } .logo .bayang { -webkit-text-stroke-width: 58px; }
    #akhirLatar { background: linear-gradient(#429ee1 0, #429ee1 190px, rgba(66,158,225,0) 260px); }
    #akhir .ket { position: absolute; left: 90px; width: 900px; top: 786px; text-align: center; font: 900 50px Nunito; color: #0f3d2e; }
    #akhir .alamat { position: absolute; left: 210px; width: 660px; top: 866px; height: 132px; border-radius: 66px; background: #d92a24; box-shadow: 0 12px 0 #8e1613; color: #fffbe8; font: 400 84px/126px Lilita; text-align: center; }`,
  klip: [
    { src: 'buka', mulai: 0, dari: 0.3, volume: 0 },
    { src: 'mulai', mulai: k(3), dari: 0.5, masuk: 'whip kiri' },
    { src: 'mulai', mulai: k(8), dari: 4.05 },
    { src: 'mulai', mulai: k(10), dari: 5.5 },
    { src: 'hutan', mulai: k(12), dari: 2.95, masuk: 'sapu' },
    { src: 'pantai', mulai: k(14), dari: 2.6, masuk: 'whip kiri' },
    { src: 'kawah', mulai: k(16), dari: 0.55, masuk: 'whip kiri' },
    { src: 'tabrak', mulai: k(18), dari: 0.45, volume: 1, guncang: [[0.45, 34], [2.36, 46]], kam: [[2.9, { transformOrigin: '56% 46%', scale: 1.5 }, 0.3, 'expo.out']] },
    { src: 'tokoh-kancil', mulai: k(25), dari: 0.3, masuk: 'sapu kanan', volume: 0 },
    { src: 'tokoh-oyen', mulai: k(26.5), dari: 0.4, volume: 0 },
    { src: 'tokoh-jago', mulai: k(28), dari: 0.5, volume: 0 },
    { src: 'tokoh-komo', mulai: k(29.5), dari: 0.4, volume: 0 },
    { src: 'finis', mulai: k(31), dari: 0.35, masuk: 'whip atas', volume: 1 },
    { src: 'buka', mulai: k(38), dari: 0.5, masuk: 'iris 50%,62%', volume: 0, kam: [[0, { y: 185 }]] },
  ],
  tulisan: [
    { teks: ['Timunnya', 'dicolong'], mulai: 0, lama: k(3) - 0.12, y: 300, masuk: 'sudah', keluar: 'kiri', bunyi: 0 },
    { teks: ['Pak Tani', 'nggak terima'], mulai: k(3) + 0.2, lama: k(3) - 0.2, y: 300, css: 'font-size:154px', masuk: 'cap', bunyi: 'dug', jedaBunyi: 0.18, volume: 0.6 },
    { teks: ['Belok!'], mulai: k(6) + 0.04, lama: k(2) - 0.06, y: 340, gaya: 'raksasa kuning', masuk: 'belok', keluar: 'kiri', bunyi: 'sapu' },
    { teks: ['Lompat!'], mulai: k(8), lama: k(2) - 0.02, y: 340, gaya: 'raksasa kuning', masuk: 'lompat', keluar: 'naik' },
    { teks: ['Merunduk!'], mulai: k(10) + 0.04, lama: k(2) - 0.1, y: 360, gaya: 'raksasa kuning', css: 'font-size:184px', masuk: 'gepeng', bunyi: 'dug', jedaBunyi: 0.16, volume: 0.6 },
    { teks: ['Hutan'], mulai: k(12) + 0.12, lama: k(2) - 0.2, y: 330, gaya: 'raksasa', masuk: 'kata', keluar: 'kiri' },
    { teks: ['Pantai'], mulai: k(14) + 0.12, lama: k(2) - 0.2, y: 330, gaya: 'raksasa', masuk: 'kata', keluar: 'kiri' },
    { teks: ['Kawah'], mulai: k(16) + 0.12, lama: k(2) - 0.14, y: 330, gaya: 'raksasa', masuk: 'kata' },
    { teks: ['Pilih jagoanmu'], mulai: k(25) + 0.08, lama: k(6) - 0.26, y: 300, gaya: 'sedang', masuk: 'naik', keluar: 'naik' },
    ...['Kancil', 'Oyen', 'Jago', 'Komo'].map((n, i) => ({ teks: [n], mulai: k(25 + i * 1.5) + (i ? 0 : 0.16), lama: k(1.5) - (i ? 0 : 0.16) - (i === 3 ? 0.16 : 0), y: 430, gaya: 'kuning', css: 'font-size:200px', masuk: 'kata', keluar: i === 3 ? 'naik' : 'potong' })),
    { teks: ['Kejar', 'garis finis'], mulai: k(31) + 0.2, lama: k(3) - 0.3, y: 300, masuk: 'belok', keluar: 'naik', bunyi: 'sapu', volume: 0.3 },
    { id: 'logo', teks: ['Kancil', 'Lari'], mulai: k(38) + 0.28, lama: DURASI - k(38) - 0.28, y: 296, gaya: 'logo', masuk: 'lompat', keluar: 'potong' },
  ],
  sisipan: [
    `<div id="akhirLatar" class="clip penuh" data-start="${k(38) + 0.34}" data-duration="${(DURASI - k(38) - 0.34).toFixed(3)}" data-track-index="2" style="z-index:30"></div>`,
    `<div id="akhir" class="clip penuh" data-start="${(k(38) + 0.3).toFixed(3)}" data-duration="${(DURASI - k(38) - 0.3).toFixed(3)}" data-track-index="4" style="z-index:80"><div id="ket" class="ket">Tanpa unduh, tanpa login</div><div id="alamat" class="alamat">game.kreat.id</div></div>`,
  ],
  gerak: `
    tl.fromTo("#ket", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${k(38) + 0.75});
    tl.fromTo("#alamat", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(1.8)" }, ${k(39) + 0.31});
    tl.to("#alamat", { keyframes: [{ y: 10, duration: 0.07 }, { y: 0, duration: 0.16 }] }, ${k(41)});`,
  bunyi: [{ src: 'bunyi/dug.wav', mulai: k(18) + 2.96, volume: 0.9 }, { src: 'bunyi/plop.wav', mulai: k(39) + 0.31, volume: 0.5 }, { src: 'bunyi/klik.wav', mulai: k(41), volume: 0.6 }],
  musik: [
    { src: 'musik-mentah.wav', mulai: 0, lama: KENA + 0.03, dari: 0.016, volume: 0.9 },
    { src: 'musik-mentah.wav', mulai: k(25), lama: DURASI - k(25), dari: k(25) + 0.016, volume: 0.9, turun: 1.1 },
  ],
};
