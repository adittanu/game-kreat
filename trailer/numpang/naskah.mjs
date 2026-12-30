// Naskah trailer Numpang Lewat. Awalnya sepi, lalu dari kejar-kejaran potongannya mengikuti ketukan musiknya, 60/152 detik.
const q = 60 / 152, KEJAR = 15.3, k = (n) => KEJAR + n * q, GELAP = k(23), KAGET = GELAP + 0.62, AKHIR = KAGET + 0.98, DURASI = AKHIR + 3.7;
export default {
  id: 'numpang', nama: 'Numpang Lewat', durasi: DURASI, latar: '#04070b', sapu: ['#04070b'],
  huruf: { Bahiana: 'bahiana.woff2', Jakarta: 'jakarta.woff2' }, tebal: { Jakarta: '200 800' },
  gaya: `
    .tulisan { font-family: Bahiana; font-size: 224px; line-height: 0.9; letter-spacing: 2px; text-transform: uppercase; }
    .muka { color: #efe6cf; } .bayang { color: #04070b; -webkit-text-stroke: 34px #04070b; filter: blur(16px); opacity: 0.9; }
    .besar { font-size: 380px; } .kuning .muka { color: #ffb454; } .sedang { font-size: 186px; }
    .logo { font-size: 372px; line-height: 0.82; } .logo .baris:last-child { color: inherit; } .logo .muka .baris:last-child { color: #ffb454; }
    #hitam { background: #04070b; } #redup { background: linear-gradient(rgba(4,7,11,0.55), rgba(4,7,11,0.3) 38%, rgba(4,7,11,0.86) 50%, #04070b 74%); }
    #akhir .ket { position: absolute; left: 90px; width: 900px; top: 968px; text-align: center; font: 700 46px Jakarta; color: #efe6cf; }
    #akhir .alamat { position: absolute; left: 210px; width: 660px; top: 1050px; height: 128px; border-radius: 18px; background: #ffb454; color: #1a0f04; font: 400 104px/130px Bahiana; letter-spacing: 4px; text-align: center; text-transform: uppercase; }`,
  klip: [
    { src: 'judul', mulai: 0, dari: 0.5, volume: 0.9 },
    { src: 'jalan', mulai: 3.4, dari: 0.5, masuk: 'padam 0.2', volume: 0.9, kam: [[0, { scale: 1.55, transformOrigin: '50% 0%' }]] },
    { src: 'pompa', mulai: 5.5, dari: 0.3, volume: 0.9, masuk: 'zum', kam: [[0, { scale: 1.65, transformOrigin: '58% 8%' }], [0.02, { scale: 1.78 }, 1.8, 'none']] },
    { src: 'hadang', mulai: 7.4, dari: 0.1, volume: 1 },
    { src: 'lemari', mulai: 11.2, dari: 0.2, masuk: 'padam 0.16', volume: 1 },
    { src: 'kejar', mulai: k(0), dari: 0.7, masuk: 'padam 0.1', volume: 0.8 },
    { src: 'terkam', mulai: k(5), dari: 1.15, volume: 0.8, guncang: [[0.75, 40]] },
    { src: 'samar', mulai: k(9), dari: 0.75, masuk: 'zum', volume: 0.8, guncang: [[2.95, 50]] },
    { src: 'pulang', mulai: k(17.5), sampai: GELAP + 0.05, dari: 0.2, masuk: 'whip atas', volume: 0.8 },
    { src: 'sergap', mulai: KAGET, dari: 0.05, volume: 1.2, kam: [[0, { scale: 1.02, transformOrigin: '52% 45%' }], [0.02, { scale: 1.35 }, 0.9, 'expo.out']], guncang: [[0.02, 60], [0.3, 40]] },
    { src: 'judul', mulai: AKHIR, dari: 0.4, volume: 0 },
  ],
  tulisan: [
    { teks: ['Mobilnya', 'mogok'], mulai: 0, lama: 1.45, y: 296, gaya: 'besar', css: 'font-size:300px', masuk: 'sudah', bunyi: 0 },
    { teks: ['di kampung', 'yang nggak ada', 'di peta'], mulai: 1.5, lama: 1.9, y: 296, masuk: 'kabur', bunyi: 0 },
    { teks: ['Cari jalan', 'pulang'], mulai: 3.75, lama: 1.6, y: 300, masuk: 'ketik', bunyi: 0 },
    { teks: ['Nyalakan', 'petromaknya'], mulai: 5.75, lama: 1.6, y: 300, gaya: 'kuning', masuk: 'kedip', bunyi: 'klik', volume: 0.5 },
    { teks: ['Kamu nggak', 'sendirian'], mulai: 8.62, lama: 1.2, y: 330, masuk: 'kabur', keluar: 'potong', bunyi: 0 },
    { teks: ['Sembunyi'], mulai: 11.6, lama: 1.3, y: 300, gaya: 'besar', css: 'font-size:310px', masuk: 'ketik', bunyi: 0 },
    { teks: ['Tahan napas'], mulai: 13.15, lama: 1.7, y: 300, css: 'font-size:270px', masuk: 'kabur', bunyi: 0 },
    { teks: ['Lari'], mulai: k(0) + 0.12, lama: k(5) - k(0) - 0.12, y: 290, gaya: 'besar kuning', css: 'font-size:400px;margin-left:-210px', masuk: 'cap', keluar: 'potong', bunyi: 'dug', jedaBunyi: 0.18, volume: 0.9 },
    { teks: ['Pocong'], mulai: k(5) + 0.1, lama: 4 * q - 0.14, y: 1060, css: 'font-size:310px', masuk: 'kedip', keluar: 'potong', bunyi: 0 },
    { teks: ['Temanmu itu', 'kok nggak', 'bawa senter'], mulai: k(9) + 0.15, lama: 2.05, y: 290, css: 'font-size:200px;margin-left:-70px', masuk: 'kata', keluar: 'potong', bunyi: 0 },
    { teks: ['Keluar', 'sebelum subuh'], mulai: k(17.5) + 0.2, lama: k(23) - k(17.5) - 0.3, y: 300, masuk: 'naik', bunyi: 0 },
    { id: 'logo', teks: ['Numpang', 'Lewat'], mulai: AKHIR + 0.25, lama: DURASI - AKHIR - 0.25, y: 330, gaya: 'logo', masuk: 'melayang', keluar: 'potong', bunyi: 0 },
  ],
  sisipan: [
    `<div id="hitam" class="clip penuh" data-start="${GELAP.toFixed(3)}" data-duration="${(KAGET - GELAP).toFixed(3)}" data-track-index="2" style="z-index:70"></div>`,
    `<div id="redup" class="clip penuh" data-start="${AKHIR.toFixed(3)}" data-duration="${(DURASI - AKHIR).toFixed(3)}" data-track-index="2" style="z-index:39"></div>`,
    `<div id="akhir" class="clip penuh" data-start="${(AKHIR + 0.8).toFixed(3)}" data-duration="${(DURASI - AKHIR - 0.8).toFixed(3)}" data-track-index="4" style="z-index:80"><div id="ket" class="ket">Tanpa unduh, tanpa login</div><div id="alamat" class="alamat">game.kreat.id</div></div>`,
  ],
  gerak: `
    tl.fromTo("#ket", { opacity: 0 }, { opacity: 1, duration: 0.5, ease: "power1.out" }, ${(AKHIR + 0.9).toFixed(3)});
    tl.fromTo("#alamat", { opacity: 0, scaleX: 0.7 }, { opacity: 1, scaleX: 1, duration: 0.4, ease: "expo.out" }, ${(AKHIR + 1.15).toFixed(3)});`,
  bunyi: [{ src: 'bunyi/naik.wav', mulai: KEJAR - 1.24, volume: 0.6 }, { src: 'bunyi/dug.wav', mulai: AKHIR + 0.25, volume: 0.9 }, { src: 'bunyi/dug.wav', mulai: 1.5, volume: 0.5 }],
  musik: [
    { src: "musiksepi.wav", mulai: 0, lama: 7.4, dari: 0.3, volume: 1, turun: 0.5 },
    { src: 'musikdekat.wav', mulai: 7.4, lama: KEJAR - 7.4, dari: 6, volume: 0.9, naik: 0.8, turun: 0.05 },
    { src: 'musikkejar.wav', mulai: KEJAR, lama: GELAP - KEJAR, dari: 0.105, volume: 0.75, turun: 0.02 },
    { src: 'musiksepi.wav', mulai: AKHIR, lama: DURASI - AKHIR, dari: 12, volume: 1, naik: 0.3, turun: 0.9 },
  ],
};
