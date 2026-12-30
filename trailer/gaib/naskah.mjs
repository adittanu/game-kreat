// Naskah trailer Tongkrongan Gaib. Tiap meja memakai musiknya sendiri: pos ronda 0,54 detik seketukan, rumah kosong 0,72, dan kebun pisang 0,8.
const r = 0.54, w = 0.72, b = 0.8, RUMAH = 9 * r, KEBUN = RUMAH + 9 * w, NENGOK = KEBUN + 6 * b, AKHIR = NENGOK + 6 * b, DURASI = AKHIR + 4, f = (x) => +x.toFixed(3);
export default {
  id: 'gaib', nama: 'Tongkrongan Gaib', durasi: DURASI, latar: '#120a2e', sapu: ['#2a1440', '#ffd98c', '#120a2e'],
  huruf: { Freckle: 'freckle.woff2', Nunito: 'nunito.woff2' }, tebal: { Nunito: '200 1000' },
  gaya: `
    .tulisan { font-family: Freckle; font-size: 158px; line-height: 1; }
    .muka { color: #fff4d4; } .bayang { color: #150f38; -webkit-text-stroke: 34px #150f38; stroke-linejoin: round; transform: translateY(8px); }
    .kuning .muka { color: #ffd98c; } .hijau .muka { color: #b8f0a0; } .kecil { font-size: 128px; }
    .logo { font-size: 168px; line-height: 0.96; } .logo .baris:last-child { font-size: 270px; line-height: 0.88; } .logo .muka .baris:last-child { color: #ffd98c; }
    #padam { background: #07030f; } #malam { background: linear-gradient(rgba(18,10,46,0.7), rgba(18,10,46,0.1) 40%, rgba(18,10,46,0) 60%, #120a2e 82%); }
    #akhir .ket { position: absolute; left: 60px; width: 960px; top: 1236px; text-align: center; font: 900 45px/60px Nunito; color: #fff4d4; text-shadow: 0 4px 14px #120a2e; }
    #akhir .alamat { position: absolute; left: 200px; width: 680px; top: 1384px; height: 134px; border-radius: 40px; background: #ffd98c; box-shadow: 0 12px 0 #a5662a; color: #2a1440; font: 400 88px/134px Freckle; text-align: center; }`,
  klip: [
    { src: 'judul', mulai: 0, dari: 0.2, volume: 0, kam: [[0, { scale: 1.04, transformOrigin: '50% 58%' }], [0.02, { scale: 1.16 }, 2.6, 'none']] },
    { src: 'main', mulai: 5 * r, dari: 0.15, masuk: 'whip atas', volume: 0.8 },
    { src: 'wowo', mulai: RUMAH, dari: 0.3, masuk: 'kartu', volume: 0.8 },
    { src: 'nempel', mulai: KEBUN, dari: 0.4, masuk: 'padam 0.2', volume: 0.9 },
    { src: 'nengok', mulai: NENGOK, dari: 0.3, masuk: 'lipat', volume: 0.9 },
    { src: 'rasuk', mulai: NENGOK + 3 * b, dari: 0.5, masuk: 'zum', volume: 0.8 },
    { src: 'judul', mulai: AKHIR, dari: 0.35, laju: 0.75, masuk: 'padam 0.3', volume: 0 },
  ],
  tulisan: [
    { teks: ['Diajak main kartu', 'sama hantu'], mulai: 0, lama: 5 * r - 0.14, y: 300, css: 'font-size:132px', masuk: 'sudah', keluar: 'naik', bunyi: 0 },
    { teks: ['Buang kartunya,', 'jangan panik'], mulai: 5 * r + 0.2, lama: 4 * r - 0.34, y: 300, gaya: 'kuning kecil', masuk: 'kata' },
    { teks: ['Tiap ditumpuk', 'makin gede'], mulai: RUMAH + 0.2, lama: 9 * w - 0.5, y: 300, gaya: 'kuning', css: 'font-size:146px', masuk: 'lompat' },
    { teks: ['Makin pelan', 'ketawanya,'], mulai: KEBUN + 0.36, lama: 6 * b - 0.6, y: 292, gaya: 'hijau', css: 'font-size:146px', masuk: 'kabur', bunyi: 0 },
    { teks: ['makin dekat dia'], mulai: KEBUN + 2.1, lama: 6 * b - 2.34, y: 590, gaya: 'hijau', css: 'font-size:126px', masuk: 'kabur', bunyi: 0 },
    { id: 'logo', teks: ['Tongkrongan', 'Gaib'], mulai: AKHIR + 0.34, lama: DURASI - AKHIR - 0.34, y: 286, gaya: 'logo', masuk: 'melayang', keluar: 'potong', bunyi: 0 },
  ],
  sisipan: [
    `<div id="malam" class="clip penuh" data-start="${f(AKHIR)}" data-duration="${f(DURASI - AKHIR)}" data-track-index="2" style="z-index:39"></div>`,
    `<div id="akhir" class="clip penuh" data-start="${f(AKHIR + 0.3)}" data-duration="${f(DURASI - AKHIR - 0.3)}" data-track-index="4" style="z-index:80"><div id="ket" class="ket">Sendiri, atau bareng teman lewat tautan.<br>Tanpa unduh, tanpa login.</div><div id="alamat" class="alamat">game.kreat.id</div></div>`,
  ],
  gerak: `
    tl.fromTo("#ket", { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power2.out" }, ${f(AKHIR + 1.1)});
    tl.fromTo("#alamat", { scale: 0 }, { scale: 1, duration: 0.45, ease: "back.out(1.7)" }, ${f(AKHIR + 1.6)});
    tl.to("#alamat", { keyframes: [{ y: 9, duration: 0.07 }, { y: 0, duration: 0.16 }] }, ${f(AKHIR + 2.7)});`,
  bunyi: [{ src: 'bunyi/dug.wav', mulai: AKHIR + 0.34, volume: 0.7 }, { src: 'bunyi/plop.wav', mulai: AKHIR + 1.6, volume: 0.5 }, { src: 'bunyi/klik.wav', mulai: AKHIR + 2.7, volume: 0.6 }],
  musik: [
    { src: 'musikronda.wav', mulai: 0, lama: RUMAH, dari: 0.17, volume: 1, turun: 0.04 },
    { src: 'musikrumah.wav', mulai: RUMAH, lama: KEBUN - RUMAH, dari: 0.17, volume: 1, turun: 0.05 },
    { src: 'musikkebun.wav', mulai: KEBUN + 0.2, lama: AKHIR - KEBUN - 0.2, dari: 0.17, volume: 1, naik: 0.3, turun: 0.1 },
    { src: 'musikronda.wav', mulai: AKHIR + 0.3, lama: DURASI - AKHIR - 0.3, dari: 0.17, volume: 1, turun: 1 },
  ],
};
