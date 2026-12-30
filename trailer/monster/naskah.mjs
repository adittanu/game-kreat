// Naskah trailer Monster Kolong. Judulnya sobekan kertas selebaran, dan potongannya mengikuti ketukan musiknya, 104 ketukan semenit.
const q = 60 / 104, k = (n) => n * q, AKHIR = k(33), DURASI = AKHIR + 3.9, f = (x) => +x.toFixed(3);
const DEKAT = { scale: 1.75, transformOrigin: '52% 63%' };
export default {
  id: 'monster', nama: 'Monster Kolong', durasi: DURASI, latar: '#1b1626', sapu: ['#c9f73a', '#ffb7cb', '#ffe27a'], rana: '#1b1626',
  huruf: { Dela: 'dela.woff2', Jakarta: 'jakarta.woff2' }, tebal: { Jakarta: '200 800' },
  gaya: `
    .tulisan { font-family: Dela; font-size: 92px; line-height: 1.1; } .kata + .kata { margin-left: 0.3em; } .bayang { display: none; } .muka { color: #1b1626; }
    .muka .baris { display: table; margin: 0 auto; padding: 12px 40px 22px; background: #ffe27a; box-shadow: 0 12px 26px rgba(27,22,38,0.4); rotate: -2deg; } .muka .baris + .baris { margin-top: -6px; rotate: 1.4deg; }
    .korek .muka .baris { background: #ffb7cb; } .kaus .muka .baris { background: #a5dcff; } .lime .muka .baris { background: #c9f73a; }
    #lantai { background: linear-gradient(rgba(27,22,38,0) 58%, rgba(27,22,38,0.92) 74%); }
    #akhir .ket { position: absolute; left: 90px; width: 900px; top: 1236px; text-align: center; font: 800 50px/62px Jakarta; color: #fff4da; }
    #akhir .cap { position: absolute; left: 290px; width: 500px; top: 1392px; height: 146px; background: #c9f73a; color: #1b1626; font: 400 92px/138px Dela; text-align: center; box-shadow: 0 14px 30px rgba(0,0,0,0.4); rotate: -3deg; }`,
  klip: [
    { src: 'hilang', mulai: 0, dari: 0.02, laju: 0.84, volume: 0, kam: [[0, { y: 330, scale: 0.98 }], [0.02, { y: 330, scale: 1.05 }, 1.68, 'none']] },
    { src: 'judul', mulai: k(3), dari: 0.3, masuk: 'padam 0.12', volume: 0, kam: [[0, DEKAT], [0.02, { ...DEKAT, scale: 1.92 }, 1.7, 'none']] },
    { src: 'kejar', mulai: k(6), dari: 0.3, masuk: 'rana', volume: 0.8 },
    { src: 'kaleng', mulai: k(10), dari: 0, volume: 0.8 },
    { src: 'kaleng', mulai: k(12), dari: 1.5, volume: 0.8 },
    { src: 'kaleng', mulai: k(14), dari: 3.0, masuk: 'zum', volume: 0.8 },
    { src: 'dor', mulai: k(16), dari: 0.5, masuk: 'rana', volume: 0.9, kam: [[0, { scale: 1.5, transformOrigin: '50% 46%' }], [0.02, { scale: 1.75 }, 1.6, 'none']], guncang: [[0.42, 30]] },
    { src: 'endus', mulai: k(19), dari: 0.2, volume: 0.9 },
    { src: 'intip', mulai: k(22.5), dari: 0.16, laju: 0.88, masuk: 'rana', volume: 0.8, kam: [[0, { scale: 1.5, transformOrigin: '50% 42%' }], [0.02, { scale: 1.8 }, 1.4, 'none']] },
    { src: 'tarik', mulai: k(25), dari: 0, volume: 0.9, kam: [[0, { scale: 1.35, transformOrigin: '50% 48%' }]], guncang: [[1.45, 36]] },
    { src: 'ketemu', mulai: k(30), dari: 0.02, laju: 0.73, masuk: 'zum', volume: 0.9, kam: [[0, { y: 180 }], [0.02, { y: 180, scale: 1.06 }, 1.65, 'none']] },
    { src: 'judul', mulai: AKHIR, dari: 0.05, masuk: 'rana', volume: 0 },
  ],
  tulisan: [
    { teks: ['Sandal sebelah', 'hilang lagi?'], mulai: 0, lama: k(3) - 0.06, y: 290, masuk: 'sudah', keluar: 'potong', bunyi: 0 },
    { teks: ['Pencurinya', 'tinggal di kolong'], mulai: k(3) + 0.22, lama: k(3) - 0.36, y: 292, gaya: 'lime', css: 'font-size:88px', masuk: 'naik', bunyi: 'sapu', volume: 0.35 },
    { teks: ['Kejar pakai', 'HP-mu'], mulai: k(6) + 0.2, lama: k(4) - 0.3, y: 290, css: 'font-size:100px', masuk: 'kata' },
    { teks: ['Pancing pakai', 'rengginang'], mulai: k(10) + 0.1, lama: k(2) - 0.14, y: 290, masuk: 'kata' },
    { teks: ['Tutup kalengnya!'], mulai: k(12) + 0.06, lama: k(2) - 0.26, y: 330, gaya: 'lime', css: 'font-size:88px', masuk: 'cap', bunyi: 'dug', jedaBunyi: 0.18 },
    { teks: ['Yang ini pemalu'], mulai: k(16) + 0.2, lama: k(3) - 0.26, y: 310, gaya: 'korek', masuk: 'naik', keluar: 'potong' },
    { teks: ['Jangan gerak'], mulai: k(19) + 0.1, lama: k(3.5) - 0.3, y: 1130, gaya: 'korek', css: 'font-size:112px', masuk: 'cap', bunyi: 0 },
    { teks: ['Siapa itu', 'di kolong?'], mulai: k(22.5) + 0.2, lama: k(2.5) - 0.26, y: 290, gaya: 'kaus', masuk: 'naik', keluar: 'potong', bunyi: 0 },
    { teks: ['Tarik sampai', 'lepas'], mulai: k(25) + 0.08, lama: k(5) - 0.4, y: 290, gaya: 'kaus', css: 'font-size:102px', masuk: 'kata' },
  ],
  sisipan: [
    `<div id="lantai" class="clip penuh" data-start="${f(AKHIR)}" data-duration="${f(DURASI - AKHIR)}" data-track-index="2" style="z-index:39"></div>`,
    `<div id="akhir" class="clip penuh" data-start="${f(AKHIR + 0.1)}" data-duration="${f(DURASI - AKHIR - 0.1)}" data-track-index="4" style="z-index:80"><div id="ket" class="ket">Berburu pencuri barangmu<br>lewat kamera HP</div><div id="cap" class="cap">Segera</div></div>`,
  ],
  gerak: `
    tl.fromTo("#ket", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, ${f(AKHIR + 0.8)});
    tl.fromTo("#cap", { scale: 2.2, opacity: 0, rotation: 14 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.2, ease: "power4.in" }, ${f(AKHIR + 3 * q)});`,
  bunyi: [{ src: 'bunyi/dug.wav', mulai: AKHIR + 3 * q + 0.18, volume: 0.9 }],
  musik: [{ src: 'musik.wav', mulai: 0, lama: DURASI, dari: 0.11, volume: 0.9, turun: 1 }],
};
