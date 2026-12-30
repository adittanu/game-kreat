// Naskah trailer Sultan Kaki Lima. Judulnya di spanduk tenda yang terus ada di atas, dan rekamannya digeser supaya bagian yang penting ada di bawah tenda.
// Musiknya tiga bagian: pasar biasa 0,448 detik seketukan, razia 0,394, dan ronde terakhir 0,403.
const q = 0.448, r = 0.394, p = 0.403, RAZIA = 23 * q, RAMAI = RAZIA + 13 * r, k = (n) => n * q, z = (n) => RAZIA + n * r, m = (n) => RAMAI + n * p, AKHIR = m(11), DURASI = AKHIR + 3.7, f = (x) => +x.toFixed(3);
const geser = (y, s = 1) => ({ y, scale: s, transformOrigin: '50% 50%' });
const gigi = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 120} 0h120v196a60 60 0 0 1-120 0z" fill="${i % 2 ? '#fff1d6' : '#cf2320'}"/><path d="M${i * 120} 150h120v46a60 60 0 0 1-120 0z" fill="#3a0f1e" opacity=".12"/>`).join('');
export default {
  id: 'sultan', nama: 'Sultan Kaki Lima', durasi: DURASI, latar: '#0b2832', sapu: ['#cf2320', '#fff1d6', '#ffd98a'],
  huruf: { Shrikhand: 'shrikhand.woff2', Jakarta: 'jakarta.woff2' }, tebal: { Jakarta: '200 800' },
  gaya: `
    .tulisan { font-family: Shrikhand; font-size: 118px; line-height: 1.02; }
    .muka { color: #cf2320; } .bayang { color: #ffd98a; transform: translate(5px, 6px); }
    .satu { font-size: 142px; } .gawat .muka { color: #fff1d6; } .gawat .bayang { color: #7d0f0d; }
    #tenda { height: 640px; z-index: 35; filter: drop-shadow(0 16px 0 rgba(6,20,28,0.35)); } #tenda svg { position: absolute; left: 0; top: 0; width: 1080px; height: 260px; }
    #papan, #papanRazia { position: absolute; left: 50px; top: 268px; width: 980px; height: 316px; background: #fff1d6; border-block: 16px solid #cf2320; clip-path: polygon(0 3%, 50% 0, 100% 3%, 99% 97%, 50% 100%, 1% 97%); }
    #papanRazia { background: #cf2320; border-color: #ffd98a; }
    #akhirPapan { position: absolute; left: 60px; top: 262px; width: 960px; text-align: center; font: 400 178px/1 Shrikhand; color: #cf2320; text-shadow: 7px 7px 0 #ffd98a; }
    #akhirPapan span { display: table; margin: 0 auto; padding: 14px 54px 34px; background: #fff1d6; border-block: 16px solid #cf2320; clip-path: polygon(0 3%, 50% 0, 100% 3%, 99% 97%, 50% 100%, 1% 97%); } #akhirPapan span + span { margin-top: -8px; font-size: 156px; }
    #lantai { position: absolute; left: 0; top: 1236px; width: 1080px; height: 684px; background: #0b2832; border-top: 16px solid #cf2320; }
    #akhir .ket { position: absolute; left: 60px; width: 960px; top: 1290px; text-align: center; font: 700 46px Jakarta; color: #fff1d6; }
    #akhir .alamat { position: absolute; left: 200px; width: 680px; top: 1376px; height: 138px; border-radius: 26px; background: #ffd98a; box-shadow: 0 12px 0 #b9812c; color: #7d0f0d; font: 400 82px/132px Shrikhand; text-align: center; }`,
  klip: [
    { src: 'hasil', mulai: 0, dari: 0.5, volume: 0, kam: [[0, geser(400, 1.06)], [0.02, geser(400, 1.16), 1.7, 'none']] },
    { src: 'buka', mulai: k(4), dari: 0.06, masuk: 'sapu', volume: 0.8, kam: [[0, geser(180, 1.12)], [0.02, { ...geser(120, 1.34), x: -130 }, 1.5, 'power1.inOut']] },
    { src: 'pilih', mulai: k(8), dari: 0.16, masuk: 'whip kiri', volume: 0.8, kam: [[0, geser(-400)]] },
    { src: 'suit', mulai: k(12), dari: 0.3, masuk: 'kartu', volume: 0.8, kam: [[0, geser(-400)], [1.3, geser(160, 1.12), 0.35, 'power3.inOut']] },
    { src: 'ramai', mulai: k(19), dari: 0.16, masuk: 'whip kanan', volume: 0.8, kam: [[0, geser(250, 1.1)], [0.02, geser(250, 1.2), 1.7, 'none']] },
    { src: 'razia', mulai: z(0), dari: 0.15, masuk: 'sapu', volume: 0.8, kam: [[0, geser(-360)]] },
    { src: 'razia2', mulai: z(5), dari: 0.38, volume: 0.8, kam: [[0, { ...geser(200, 1.2), x: 90 }], [0.8, { ...geser(170, 1.62), x: 280 }, 1.1, 'power2.inOut']], guncang: [[2.15, 34]] },
    { src: 'ramai', mulai: m(0), dari: 3.0, masuk: 'whip kiri', volume: 0.8, kam: [[0, geser(-380)]] },
    { src: 'hasil', mulai: m(5), dari: 1.55, masuk: 'zum', volume: 0.9, kam: [[0, geser(400, 1.06)], [1.15, geser(410, 1.18), 0.2, 'back.out(2)']] },
    { src: 'hasil', mulai: AKHIR, dari: 0.6, laju: 0.9, masuk: 'sapu', volume: 0, kam: [[0, geser(500)]] },
  ],
  tulisan: [
    { teks: ['Siapa paling', 'sultan?'], mulai: 0, lama: k(4) - 0.1, y: 300, masuk: 'sudah', keluar: 'pudar', bunyi: 0 },
    { teks: ['Buka lapak', 'di pasar malam'], mulai: k(4) + 0.18, lama: k(4) - 0.28, y: 300, css: 'font-size:103px', masuk: 'kata' },
    { teks: ['Pilih satu', 'dadu'], mulai: k(8) + 0.1, lama: k(4) - 0.2, y: 300, masuk: 'naik' },
    { teks: ['Rebutan', 'tempat?'], mulai: k(12) + 0.14, lama: 1.24, y: 300, masuk: 'balik' },
    { teks: ['Suit!'], mulai: k(12) + 1.42, lama: k(7) - 1.54, y: 322, css: 'font-size:200px', masuk: 'cap', bunyi: 'dug', jedaBunyi: 0.18 },
    { teks: ['Ada yang lewat?', 'Suruh jajan'], mulai: k(19) + 0.14, lama: k(4) - 0.3, y: 300, css: 'font-size:101px', masuk: 'kata' },
    { teks: ['Awas, razia!'], mulai: z(0) + 0.1, lama: 5 * r - 0.14, y: 350, gaya: 'gawat', css: 'font-size:136px', masuk: 'kedip', bunyi: 0 },
    { teks: ['Yang nekat', 'diangkut'], mulai: z(5) + 0.1, lama: 8 * r - 0.24, y: 300, gaya: 'gawat', css: 'font-size:122px', masuk: 'kata' },
    { teks: ['Ronde terakhir,', 'harga dobel'], mulai: m(0) + 0.14, lama: 5 * p - 0.24, y: 300, css: 'font-size:103px', masuk: 'naik' },
    { teks: ['Sultannya', 'adalah...'], mulai: m(5) + 0.06, lama: 1.06, y: 300, masuk: 'kata', keluar: 'potong', bunyi: 0 },
    { teks: ['Mas Bagyo!'], mulai: m(5) + 1.14, lama: 6 * p - 1.2, y: 344, css: 'font-size:146px', masuk: 'cap', keluar: 'potong', bunyi: 'dug', jedaBunyi: 0.16 },
  ],
  sisipan: [
    `<div id="tenda" class="clip penuh" data-start="0" data-duration="${f(AKHIR)}" data-track-index="2"><div id="papan"></div><div id="papanRazia"></div><svg viewBox="0 0 1080 260">${gigi}</svg></div>`,
    `<div id="akhir" class="clip penuh" data-start="${f(AKHIR - 0.06)}" data-duration="${f(DURASI - AKHIR + 0.06)}" data-track-index="4" style="z-index:80"><div id="lantai"></div><div id="akhirPapan"><span id="ap1">Sultan</span><span id="ap2">Kaki Lima</span></div><svg id="akhirTenda" viewBox="0 0 1080 260" style="position:absolute;left:0;top:0;width:1080px;height:260px">${gigi}</svg><div id="ket" class="ket">Tanpa unduh, tanpa login</div><div id="alamat" class="alamat">game.kreat.id</div></div>`,
  ],
  gerak: `
    tl.set("#papanRazia", { yPercent: -130 }, 0).to("#papanRazia", { yPercent: 0, duration: 0.24, ease: "back.out(1.6)" }, ${f(z(0) - 0.06)}).to("#papanRazia", { yPercent: -130, duration: 0.24, ease: "power2.in" }, ${f(m(0) - 0.14)});
    tl.fromTo("#ap1", { y: -620, rotation: -5 }, { y: 0, rotation: -2, duration: 0.55, ease: "back.out(1.3)" }, ${f(AKHIR + 0.1)});
    tl.fromTo("#ap2", { y: -860, rotation: 5 }, { y: 0, rotation: 1.5, duration: 0.6, ease: "back.out(1.3)" }, ${f(AKHIR + 0.18)});
    tl.fromTo("#ket", { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, ${f(AKHIR + 0.85)});
    tl.fromTo("#alamat", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(1.8)" }, ${f(AKHIR + 3 * p)});
    tl.to("#alamat", { keyframes: [{ y: 9, duration: 0.07 }, { y: 0, duration: 0.16 }] }, ${f(AKHIR + 6 * p)});`,
  bunyi: [{ src: 'bunyi/dug.wav', mulai: AKHIR + 0.28, volume: 0.8 }, { src: 'bunyi/plop.wav', mulai: AKHIR + 3 * p, volume: 0.5 }, { src: 'bunyi/klik.wav', mulai: AKHIR + 6 * p, volume: 0.6 }],
  musik: [
    { src: 'musik.wav', mulai: 0, lama: RAZIA, dari: 0.34, volume: 0.9, turun: 0.02 },
    { src: 'musik.wav', mulai: RAZIA, lama: RAMAI - RAZIA, dari: 13.62, volume: 0.9, turun: 0.02 },
    { src: 'musik.wav', mulai: RAMAI, lama: DURASI - RAMAI, dari: 26.28, volume: 0.9, turun: 1 },
  ],
};
