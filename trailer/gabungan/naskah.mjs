// Naskah trailer gabungan: memperkenalkan game satu per satu, tanpa cerita sambungan. Urutannya sama dengan halaman depan, lalu dua game yang belum tayang.
// Tiap game mendapat logo, tiga keterangan, dan tiga rekaman, dengan musik dan ketukannya sendiri. Klip dan musiknya disalin dari trailer tiap game, jadi rekam dulu yang itu.
import { GAME } from '../../situs/daftar-game.mjs'; import { BINGKAI } from '../../situs/bingkai.mjs';
const f = (x) => +x.toFixed(3), Q = { kancil: 0.62, tangga: 60 / 126, sultan: 0.448, razia: 0.394, gaib: 0.54, numpang: 60 / 152, monster: 60 / 104, planet: 0.625 };
const geser = (y, s = 1) => ({ y, scale: s, transformOrigin: '50% 50%' }), p = Q.tangga;

// ---------- Tiap game: [keterangan, lamanya] sebanyak tiga, dan tempelan di bawahnya ----------
const BAB = {
  kancil: [['Kabur dari Pak Tani', 4 * Q.kancil], ['Lewat hutan, pantai, dan kawah', 3 * Q.kancil], ['Sampai garis finis', 3 * Q.kancil]],
  tangga: [['Ular tangga, dadunya sandal', 4 * p], ['Ularnya ikut ngejar', 4 * p], ['Ketemu lawan? Lomba 17-an', 4 * p]],
  sultan: [['Adu kaya di pasar malam', 5 * Q.sultan], ['Rebutan lapak? Suit dulu', 4 * Q.sultan], ['Awas, ada razia', 5 * Q.razia]],
  gaib: [['Main kartu bareng hantu', 4 * Q.gaib], ['Awas ditempel Mbak Kunti', 4 * Q.gaib], ['Hantunya bisa kesurupan', 3 * Q.gaib]],
  numpang: [['Horor kejar-kejaran', 6 * Q.numpang], ['Nyalakan petromaknya', 4 * Q.numpang], ['Sembunyi, tahan napas', 5 * Q.numpang]],
  monster: [['Berburu monster lewat kamera HP', 4 * Q.monster], ['Tarik sampai lepas', 3 * Q.monster], ['Pancing pakai rengginang', 3 * Q.monster]],
  planet: [['Rawat planet kecilmu sendiri', 4 * Q.planet], ['Siram padi pakai awan', 3 * Q.planet], ['Masak hasil panennya', 3 * Q.planet]],
};
const BUKA = 4 * Q.kancil, B = {}; let jam = BUKA; for (const [g, isi] of Object.entries(BAB)) { B[g] = [jam]; for (const [, lama] of isi) B[g].push(jam += lama); } // B.tangga[1]: mulainya bagian kedua Tertimpa Tangga, B.tangga[3]: habisnya
const AKHIR = jam, BELAH = AKHIR + 4 * p, ALAMAT = AKHIR + 9 * p, DURASI = AKHIR + 16 * p;
const tempelan = (g) => { const d = GAME.find((x) => x.id === g); return !d?.tampil ? 'Segera' : d.bareng ? 'Bisa bareng teman' : ''; };
const keterangan = Object.entries(BAB).flatMap(([g, isi]) => [
  ...isi.map(([teks], i) => { const a = B[g][i] + (i ? 0.02 : 0.34), z = i < 2 ? B[g][i + 1] : B[g][3] - 0.1; return `<div id="k-${g}${i}" class="clip ket" data-start="${f(a)}" data-duration="${f(z - a)}" data-track-index="8" style="z-index:86"><div id="k-${g}${i}i" class="ketl"><span>${teks}</span></div></div>`; }),
  ...(tempelan(g) ? [`<div id="s-${g}" class="clip tempel${tempelan(g) === 'Segera' ? ' segera' : ''}" data-start="${f(B[g][0] + 0.8)}" data-duration="${f(B[g][3] - 0.1 - B[g][0] - 0.8)}" data-track-index="9" style="z-index:87"><b id="s-${g}i">${tempelan(g)}</b></div>`] : []),
]);
const gerakKet = Object.entries(BAB).map(([g, isi]) => isi.map((_, i) => { const a = B[g][i] + (i ? 0.02 : 0.34), id = `#k-${g}${i}i`; return (i ? `tl.fromTo("${id}", { scaleY: 0.2, scaleX: 1.08 }, { scaleY: 1, scaleX: 1, duration: 0.26, ease: "back.out(2.4)" }, ${f(a)});` : `tl.fromTo("${id}", { x: -1080 }, { x: 0, duration: 0.36, ease: "back.out(1.1)" }, ${f(a)});`) + (i === 2 ? `\n    tl.to("${id}", { x: 1080, duration: 0.18, ease: "power2.in" }, ${f(B[g][3] - 0.29)});` : ''); }).join('\n    ') + (tempelan(g) ? `\n    tl.fromTo("#s-${g}i", { scale: 0, rotation: -24 }, { scale: 1, rotation: 0, duration: 0.42, ease: "back.out(2.2)" }, ${f(B[g][0] + 0.8)}).to("#s-${g}i", { x: 1080, duration: 0.18, ease: "power2.in" }, ${f(B[g][3] - 0.29)});` : '')).join('\n    ');
const alamat = 'game.kreat.id'.replaceAll('.', '<i class="titik">.</i>'); // titik huruf Jakarta terlalu renggang
const gigi = Array.from({ length: 9 }, (_, i) => `<path d="M${i * 120} 0h120v196a60 60 0 0 1-120 0z" fill="${i % 2 ? '#fff1d6' : '#cf2320'}"/><path d="M${i * 120} 150h120v46a60 60 0 0 1-120 0z" fill="#3a0f1e" opacity=".12"/>`).join('');

// ---------- Pembuka: halaman komik berisi ketujuh gamenya. Petak teratas adalah klip Kancil Lari sendiri, yang terbuka penuh waktu halamannya turun ----------
// [klip, baris, sisi, dari, titik yang ditengahkan di klipnya, besarnya, laju]
const BARIS = [440, 800, 1130, 1510, 1990], tepi = (y, x) => f(y - x / 18), LAMABUKA = f(BUKA + 0.2);
const petak = [['tangga-ular', 0, 0, 0.3, [600, 830], 0.84, 1], ['sultan-hasil', 0, 1, 0.3, [540, 650], 0.62, 1], ['gaib-wowo', 2, 0, 0.3, [540, 1010], 0.62, 1], ['numpang-lemari', 2, 1, 0.5, [540, 960], 0.7, 0.62], ['monster-judul', 3, 0, 1.3, [640, 930], 0.62, 1], ['planet-judul', 3, 1, 0.4, [560, 930], 0.6, 1]].map(([src, b, sisi, dari, [fx, fy], s, laju], i) => {
  const T = BARIS[b] + 8, D = BARIS[b + 1] - 8, a = sisi ? 568 : 552, z = sisi ? 528 : 512, tepiPetak = sisi ? [[a, T], [1080, T], [1080, D], [z, D]] : [[0, T], [a, T], [z, D], [0, D]], cx = sisi ? 810 : 270, cy = (T + D) / 2 - cx / 18;
  return `<div class="petak" style="clip-path:polygon(${tepiPetak.map(([x, y]) => `${x}px ${tepi(y, x)}px`).join(',')})"><div id="o${i}" class="petaki" style="left:${f(cx - fx * s)}px;top:${f(cy - fy * s)}px;width:${f(1080 * s)}px;height:${f(1920 * s)}px;transform-origin:${f(fx / 10.8)}% ${f(fy / 19.2)}%"><video id="o${i}v" class="clip" src="assets/${src}.mp4" muted playsinline data-start="0" data-duration="${LAMABUKA}" data-media-start="${dari}"${laju === 1 ? '' : ` data-playback-rate="${laju}"`} data-track-index="${11 + i}"></video></div></div>`;
});
const halamanBuka = `<div id="buka" class="penuh" style="z-index:80"><div id="bukaIsi"><i id="bukaKertas" style="clip-path:polygon(0 440px,100% 380px,100% 100%,0 100%)"></i>${petak.join('')}<i id="bukaPita" style="clip-path:polygon(0 ${BARIS[1]}px,100% ${BARIS[1] - 60}px,100% ${BARIS[2] - 60}px,0 ${BARIS[2]}px)"></i><div id="bukaTeks">Ada game apa aja<br>di ${alamat}?</div></div></div>`;

// ---------- Penutup: lajur komik seperti halaman depan ----------
// Batas atas tiap lajur di sisi kiri. Sisi kanannya MIRING lebih tinggi. SELA: tebal sela kremnya.
const BATAS = [0, 424, 730, 1036, 1342, 1980], MIRING = 60, SELA = 14, NAIK = [-70, -136, -196, 196, 196], [bx, by, bw, bt] = BINGKAI;
const lajur = GAME.filter((g) => g.tampil).map((g, i) => {
  const atas = i ? MIRING : 0, T = BATAS[i] - atas, H = BATAS[i + 1] - T, tp = BATAS[i + 1] - BATAS[i], s = [452, 400, 400, 410, 440][i], kanan = [36, 34, 26, 30, 30][i], dasar = i === 4 ? 224 : MIRING * 0.72 - 6;
  const batas = (a) => `polygon(0 ${a ? a : atas + 'px'},100% ${a || '0px'},100% ${H - MIRING - SELA}px,0 ${H - SELA}px)`, kotak = (d) => `width:${f(d)}px;height:${f(d)}px;right:${f(kanan + (s - d) / 2)}px;bottom:${f(dasar - (1 - g.kaki) * d)}px`;
  const d = Math.max(s, 560, (H - dasar) / (g.kaki + 0.6), dasar / (1.3 - g.kaki)), [, warna] = g.gaya.match(/--langit:(#\w+)/), [, tanah] = g.gaya.match(/--tanah:(#\w+)/), [, teduh] = g.gaya.match(/--teduh:([\d,]+)/);
  const judul = g.logo || (i ? `<span>${g.judul[0]}</span><span>${g.judul[1]}</span>` : `<span>${g.nama}</span>`), tokoh = g.id === 'kancil' ? '<span class="lari tani"><img id="tani" src="assets/gambar/kancil-tani.webp" alt=""></span><span class="lari larinya"><img id="larinya" src="assets/gambar/kancil-kancil.webp" alt=""></span>' : g.lapis.map((n) => `<img class="isi" src="assets/gambar/${g.id}-${n}.webp" alt="">`).join('');
  return `<div id="l${i}" class="lj l-${g.id}" style="top:${T}px;height:${H}px;z-index:${i + 2}">${i ? `<div class="ljs" style="clip-path:polygon(0 ${atas - SELA}px,100% ${-SELA}px,100% ${H - MIRING}px,0 ${H}px)"></div>` : ''}<div class="ljl" style="clip-path:${batas()};background:linear-gradient(${warna} 50%,${tanah} 50%)"><div class="ktk" style="${kotak(d)}"><img style="position:absolute;left:${bx * 100}%;top:${by * 100}%;width:${bw * 100}%;height:${bt * 100}%" src="assets/gambar/${g.id}-latar.webp" alt=""></div><i style="background:linear-gradient(90deg,rgba(${teduh},.82) 14%,rgba(${teduh},0) 66%)"></i></div><div class="ljt" style="clip-path:${batas('-30%')}"><div id="l${i}t" class="ktk" style="${kotak(s)};transform-origin:50% ${g.kaki * 100}%">${tokoh}</div></div><div id="l${i}j" class="ljj" style="top:${i ? atas - 18 : 150}px;height:${i === 4 ? 330 : i ? tp - SELA - 6 : 190}px">${judul}</div></div>`;
});
// Petak pucat di halaman yang belum terisi, supaya terlihat ada lajur yang akan jatuh di situ.
const kosong = BATAS.slice(1, 5).map((T, i) => `<i class="kosong" style="top:${T - MIRING}px;height:${BATAS[i + 2] - T + MIRING}px;clip-path:polygon(0 ${MIRING}px,100% 0,100% calc(100% - ${MIRING + SELA}px),0 calc(100% - ${SELA}px))"></i>`).join('');
const pukul = (i) => AKHIR + (i * p) / 2, gerakLajur = lajur.map((_, i) => `
    tl.fromTo("#l${i}", { xPercent: ${i % 2 ? 112 : -112}, y: 0 }, { xPercent: 0, y: 0, duration: 0.2, ease: "power3.in" }, ${f(pukul(i) - 0.2)});
    tl.fromTo("#l${i}t", { x: ${i % 2 ? 120 : -120}, scaleX: 1.14, scaleY: 0.84 }, { x: 0, scaleX: 1, scaleY: 1, duration: 0.55, ease: "elastic.out(1, 0.55)" }, ${f(pukul(i))});
    tl.fromTo("#l${i}j", { scale: 1.35, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.24, ease: "back.out(1.8)" }, ${f(pukul(i) + 0.03)});
    tl.to("#l${i}", { y: ${NAIK[i]}, duration: 0.42, ease: "back.out(1.25)" }, ${f(BELAH)});
    tl.to("#l${i}t", { keyframes: [${[0, 1, 2, 3].map(() => '{ scaleY: 1.035, scaleX: 0.985, duration: 0.238, ease: "sine.out" }, { scaleY: 1, scaleX: 1, duration: 0.238, ease: "sine.in" }').join(', ')}] }, ${f(BELAH + 2 * p)});`).join('');

export default {
  id: 'gabungan', nama: 'game.kreat.id', durasi: DURASI, latar: '#0b0810', sela: '#fffbe8', sapu: ['#fffbe8'], rana: '#1b1626',
  huruf: { Lilita: 'lilita.woff2', Nunito: 'nunito.woff2', Shrikhand: 'shrikhand.woff2', Jakarta: 'jakarta.woff2', Freckle: 'freckle.woff2', Bahiana: 'bahiana.woff2', Dela: 'dela.woff2', Grand: 'grandstander.woff2' }, tebal: { Nunito: '200 1000', Jakarta: '200 800', Grand: '100 900' },
  salin: [
    ...['kancil/buka', 'kancil/mulai', 'kancil/hutan', 'kancil/pantai', 'kancil/kawah', 'kancil/finis', 'tangga/main', 'tangga/ular', 'tangga/bantal', 'sultan/hasil', 'sultan/buka', 'sultan/suit', 'sultan/razia2', 'gaib/wowo', 'gaib/nempel', 'gaib/rasuk', 'numpang/kejar', 'numpang/pompa', 'numpang/lemari', 'monster/judul', 'monster/kejar', 'monster/tarik', 'monster/kaleng', 'planet/judul', 'planet/hujan', 'planet/masak-goyang'].map((n) => [`trailer/${n.replace('/', '/assets/')}.mp4`, `${n.replace('/', '-')}.mp4`]),
    ...[['kancil', 'musik-mentah', 6], ['tangga', 'musik'], ['sultan', 'musik'], ['gaib', 'musikronda'], ['numpang', 'musikkejar'], ['monster', 'musik'], ['planet', 'musik']].map(([g, m, dB]) => [`trailer/${g}/assets/${m}.wav`, `musik-${g}.wav`, dB]),
    ...GAME.filter((g) => g.tampil).flatMap((g) => ['latar', ...g.lapis, ...(g.id === 'kancil' ? ['tani', 'kancil'] : [])].map((n) => [`situs/gambar/${g.id}-${n}.webp`, `gambar/${g.id}-${n}.webp`])),
  ],
  gaya: `
    .tulisan { line-height: 0.98; } .muka { color: #fffbe8; } .bayang { stroke-linejoin: round; transform: translateY(9px); }
    .g-kancil { font-family: Lilita; font-size: 196px; line-height: 0.88; letter-spacing: 1px; } .g-kancil .bayang { color: #0f3d2e; -webkit-text-stroke: 42px #0f3d2e; } .g-kancil .muka .baris:last-child { color: #ffd23e; }
    .g-gaib { font-family: Freckle; font-size: 156px; line-height: 0.96; } .g-gaib .baris:last-child { font-size: 196px; line-height: 0.86; } .g-gaib .muka { color: #fff4d4; } .g-gaib .bayang { color: #150f38; -webkit-text-stroke: 34px #150f38; }
    .g-numpang { font-family: Bahiana; font-size: 272px; line-height: 0.74; letter-spacing: 2px; text-transform: uppercase; } .g-numpang .muka { color: #efe6cf; } .g-numpang .muka .baris:last-child { color: #ffb454; } .g-numpang .bayang { color: #04070b; -webkit-text-stroke: 34px #04070b; filter: blur(16px); opacity: 0.9; }
    .g-monster { font-family: Dela; font-size: 158px; line-height: 0.98; letter-spacing: -3px; } .g-monster .muka { color: #fff4da; } .g-monster .muka .baris:last-child { color: #c9f73a; } .g-monster .bayang { color: #1b1626; -webkit-text-stroke: 40px #1b1626; }
    .g-monster .h { position: relative; } .g-monster .muka :is(.h1, .h8, .h10)::after { content: ""; position: absolute; left: 50%; top: 56%; width: 0.3em; height: 0.16em; translate: -50% -50%; background: radial-gradient(circle at 25% 50%, #1b1626 0.03em, #fff4da 0.036em 0.07em, transparent 0.076em), radial-gradient(circle at 75% 50%, #1b1626 0.03em, #fff4da 0.036em 0.07em, transparent 0.076em); }
    .g-planet { font-family: Grand; font-weight: 900; font-size: 178px; line-height: 0.88; letter-spacing: -1px; } .g-planet .muka { color: #fff6dc; } .g-planet .muka .baris:last-child { color: #ffd048; } .g-planet .bayang { color: #2a2450; -webkit-text-stroke: 38px #2a2450; }
    #langitLomba { background: linear-gradient(#4aaeea, #86cdec 26%, #9bd8ea 31%, rgba(155,216,234,0) 38%); }
    #logoTangga { left: 212px; top: 246px; width: 656px; height: 341px; } #logoTangga svg { width: 100%; height: 100%; overflow: visible; font-family: Lilita; }
    .ket { left: 0; top: 622px; width: 1080px; height: 112px; } .ketl { position: absolute; inset: 0; display: flex; justify-content: center; } .ketl span { display: block; height: 108px; padding: 0 46px; background: #fffbe8; color: #1a0f06; font: 800 54px/102px Jakarta; letter-spacing: -1px; white-space: nowrap; transform: skewX(-9deg); box-shadow: 0 10px 0 rgba(26,15,6,0.35); }
    .tempel { left: 0; top: 716px; width: 1080px; height: 110px; } .tempel b { position: absolute; right: 74px; top: 0; padding: 14px 32px 17px; background: #0f7a63; color: #fffbe8; border-radius: 16px; box-shadow: 0 8px 0 rgba(26,15,6,0.4); font: 800 44px/1 Jakarta; rotate: -3deg; } .tempel.segera b { background: #d92a24; font-size: 66px; padding: 14px 40px 20px; }
    .titik { font-style: normal; margin: 0 -0.07em; } #buka { overflow: hidden; } #bukaIsi, #bukaKertas, #bukaPita, .petak { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; } #bukaKertas { background: #fffbe8; } #bukaPita { background: #ffd23e; } .petaki { position: absolute; } .petaki video { position: absolute; left: 0; top: 0; width: 100%; height: 100%; object-fit: cover; }
    #bukaTeks { position: absolute; left: 0; top: 815px; width: 1080px; text-align: center; font: 800 108px/1.1 Jakarta; letter-spacing: -4px; color: #2b1608; rotate: -3.18deg; }
    #papanSultan span { display: block; } #tenda { height: 640px; z-index: 35; filter: drop-shadow(0 16px 0 rgba(6,20,28,0.35)); } #tenda svg { position: absolute; left: 0; top: 0; width: 1080px; height: 260px; }
    #papanSultan { position: absolute; padding-top: 4px; text-align: center; font: 400 138px/1 Shrikhand; color: #fff1d6; text-shadow: 5px 6px 0 #7d0f0d; left: 50px; top: 268px; width: 980px; height: 316px; background: #cf2320; border-block: 16px solid #ffd98a; clip-path: polygon(0 3%, 50% 0, 100% 3%, 99% 97%, 50% 100%, 1% 97%); }
    .nama { left: 0; top: 1300px; width: 1080px; height: 190px; } .luar { position: absolute; left: -40px; top: 0; padding: 12px 14px 12px 0; background: #fffbe8; clip-path: none; transform-origin: 30% 50%; transform: skewX(-9deg); }
    .dalam { padding: 20px 46px 24px 96px; font-size: 84px; line-height: 1; white-space: nowrap; }
    .luar b { position: absolute; right: -150px; top: -62px; padding: 12px 30px 14px; background: #fffbe8; color: #1a0f06; border-radius: 16px; box-shadow: 0 8px 0 rgba(26,15,6,0.55); font: 800 50px/1 Jakarta; }
    .n-kancil .dalam { font-family: Lilita; background: #d92a24; color: #fffbe8; } .n-tangga .dalam { font-family: Lilita; font-size: 96px; background: #5c1a1c; color: #ffd23e; } .n-sultan .dalam { font-family: Shrikhand; font-size: 76px; background: #0b2832; color: #ffd98a; }
    .n-gaib .dalam { font-family: Freckle; background: #2a1440; color: #ffd98c; } .n-numpang .dalam { font-family: Bahiana; font-size: 118px; letter-spacing: 3px; padding-block: 12px 14px; background: #1a0f06; color: #ffb454; text-transform: uppercase; } .n-monster .dalam { font-family: Dela; font-size: 70px; background: #1b1626; color: #c9f73a; } .n-planet .dalam { font-family: Grand; font-weight: 900; background: #2a2450; color: #ffd048; }
    #halaman { background: #fffbe8; overflow: hidden; } .kosong { position: absolute; left: 0; width: 1080px; background: #efe4c6; } .ljs { position: absolute; inset: 0; background: #fffbe8; } .lj, .ljl, .ljt, .ljl i, .ktk, .ljj { position: absolute; } .lj { left: 0; width: 1080px; } .ljl, .ljt, .ljl i { inset: 0; } .ktk .isi { position: absolute; inset: 0; width: 100%; height: 100%; }
    .ljj { left: 54px; width: 600px; display: flex; flex-direction: column; justify-content: center; transform-origin: 20% 50%; white-space: nowrap; }
    .l-kancil .ljj { font: 400 120px/0.94 Lilita; color: #fffbe8; -webkit-text-stroke: 27px #0f3d2e; paint-order: stroke fill; stroke-linejoin: round; } .l-tangga .ljj { font-family: Lilita; } .l-tangga .ljj svg { width: 452px; height: 235px; overflow: visible; }
    .l-sultan .ljj { font: 400 78px/0.98 Shrikhand; color: #cf2320; } .l-sultan .ljj span { width: max-content; padding: 0.16em 0.4em 0.26em; background: #fff1d6; border-block: 0.12em solid #cf2320; text-shadow: 0.045em 0.045em 0 #ffd98a; clip-path: polygon(0 2%, 50% 0, 100% 2%, 99% 98%, 50% 100%, 1% 98%); }
    .l-gaib .ljj { font: 400 88px/0.96 Freckle; color: #fff4d4; text-shadow: 0 0.06em 0 #150f38, 0 0 0.5em rgba(21,15,56,0.8); } .l-gaib .ljj span + span { font-size: 1.42em; line-height: 0.86; } .l-numpang .ljj { font: 400 156px/0.8 Bahiana; color: #efe6cf; text-transform: uppercase; text-shadow: 0 0 0.5em rgba(255,170,80,0.35), 0 0.035em 0 #2a1a10; }
    .lari { position: absolute; overflow: hidden; } .lari img { display: block; width: 800%; height: 100%; max-width: none; } .larinya { left: 5.35%; top: 18.37%; width: 40.47%; height: 66.98%; } .tani { left: 26.05%; top: 10.23%; width: 58.84%; height: 65.58%; }
    #pita { position: absolute; left: 0; top: 812px; width: 1080px; height: 460px; z-index: 1; background: #ffd23e; color: #2b1608; text-align: center; } #pitaIsi { position: absolute; left: 0; top: 56px; width: 1080px; rotate: -3.18deg; }
    #beta1, #beta2 { position: absolute; left: 0; top: 0; width: 1080px; } #beta1 { top: 34px; } #beta1 b { display: block; font: 800 130px/1.1 Jakarta; letter-spacing: -5px; } #beta1 span { display: block; margin-top: 6px; font: 700 54px/1.3 Jakarta; }
    #beta2 { top: 14px; } #ajak { font: 700 53px/1.2 Jakarta; letter-spacing: -0.5px; } #alamat { font: 800 140px/1.14 Jakarta; letter-spacing: -6px; } #ket { font: 700 45px/1.3 Jakarta; }
    #cap { left: 0; top: 0; width: 1080px; height: 1920px; } #cap b { position: absolute; right: 52px; top: 716px; padding: 12px 34px 16px; background: #d92a24; color: #fffbe8; border: 8px solid #fffbe8; border-radius: 20px; box-shadow: 0 10px 0 rgba(26,15,6,0.35); font: 800 64px/1 Jakarta; rotate: 5deg; }`,
  klip: [
    { src: 'kancil-buka', mulai: 0, dari: 0.06, volume: 0, alas: '#d08c50', kam: [[0, { y: -930 }], [BUKA - 0.36, { y: 0 }, 0.44, 'power3.inOut']] },
    { src: 'kancil-mulai', mulai: BUKA + 2 * Q.kancil, dari: 0.86, volume: 1 },
    { src: 'kancil-hutan', mulai: B.kancil[1], dari: 3.0, masuk: 'whip kiri', volume: 0.8 },
    { src: 'kancil-pantai', mulai: B.kancil[1] + Q.kancil, dari: 1.1, volume: 0.8 },
    { src: 'kancil-kawah', mulai: B.kancil[1] + 2 * Q.kancil, dari: 0.8, volume: 0.8 },
    { src: 'kancil-finis', mulai: B.kancil[2], dari: 1.0, volume: 1 },
    { src: 'tangga-main', mulai: B.tangga[0], dari: 0.32, laju: 0.82, masuk: 'lajur kiri', volume: 0.8 },
    { src: 'tangga-ular', mulai: B.tangga[1], dari: 0.45, volume: 0.8, kam: [[0, { scale: 1.42, transformOrigin: '45% 55%' }], [0.02, { scale: 1.6 }, 1.9, 'none']] },
    { src: 'tangga-bantal', mulai: B.tangga[2], dari: 0.35, volume: 0.7, kam: [[0, { scale: 1.5, y: 460, transformOrigin: '50% 50%' }], [0.02, { scale: 1.58, y: 480 }, 1.9, 'none']], guncang: [[0.6, 34]] },
    { src: 'sultan-hasil', mulai: B.sultan[0], dari: 0.6, masuk: 'lajur kanan', alas: '#0b2832', volume: 0, kam: [[0, geser(400, 1.06)], [0.02, geser(400, 1.16), 0.9, 'none']] },
    { src: 'sultan-buka', mulai: B.sultan[0] + 2 * Q.sultan, dari: 0.5, alas: '#0b2832', volume: 0.8, kam: [[0, geser(180, 1.12)], [0.1, { ...geser(120, 1.34), x: -130 }, 1.1, 'power1.inOut']] },
    { src: 'sultan-suit', mulai: B.sultan[1], dari: 0.75, volume: 0.8, alas: '#0b2832', kam: [[0, geser(-400)], [0.72, geser(300, 1.12), 0.3, 'power3.inOut']] },
    { src: 'sultan-razia2', mulai: B.sultan[2], dari: 1.0, volume: 0.8, kam: [[0, { ...geser(200, 1.2), x: 90 }], [0.3, { ...geser(170, 1.62), x: 280 }, 1.1, 'power2.inOut']], guncang: [[1.53, 34]] },
    { src: 'gaib-wowo', mulai: B.gaib[0], dari: 0.5, masuk: 'lajur kiri', z: 36, volume: 0.8 },
    { src: 'gaib-nempel', mulai: B.gaib[1], dari: 0.95, volume: 0.9 },
    { src: 'gaib-rasuk', mulai: B.gaib[2], dari: 0.9, volume: 0.8 },
    { src: 'numpang-kejar', mulai: B.numpang[0], dari: 0.72, masuk: 'lajur kanan', volume: 0.65, kam: [[0, { scale: 1.5, transformOrigin: '86% 0%' }], [0.02, { scale: 1.62 }, 2.3, 'none']] },
    { src: 'numpang-pompa', mulai: B.numpang[1], dari: 0.3, volume: 0.8, kam: [[0, { scale: 1.65, y: 98, transformOrigin: '58% 8%' }], [0.02, { scale: 1.78, y: 116 }, 1.6, 'none']] },
    { src: 'numpang-lemari', mulai: B.numpang[2], dari: 0.45, masuk: 'padam 0.08', volume: 0.9 },
    { src: 'monster-kejar', mulai: B.monster[0], dari: 0.4, masuk: 'lajur kiri', volume: 0.8 },
    { src: 'monster-tarik', mulai: B.monster[1], dari: 0.2, volume: 0.8, kam: [[0, { scale: 1.35, y: 100, transformOrigin: '50% 48%' }]], guncang: [[1.25, 36]] },
    { src: 'monster-kaleng', mulai: B.monster[2], dari: 0.35, volume: 0.8 },
    { src: 'planet-judul', mulai: B.planet[0], dari: 0.4, masuk: 'lajur kanan', volume: 0, kam: [[0, { y: 235, scale: 1.25, transformOrigin: '50% 52%' }], [0.02, { scale: 1.36, y: 250 }, 2.5, 'none']] },
    { src: 'planet-hujan', mulai: B.planet[1], dari: 0.35, volume: 0.8, kam: [[0, { scale: 1.18, y: 150, transformOrigin: '62% 46%' }], [0.02, { scale: 1.3 }, 1.9, 'none']] },
    { src: 'planet-masak-goyang', mulai: B.planet[2], sampai: AKHIR + 0.02, dari: 0.05, volume: 0.9, kam: [[0, { scale: 1.16, transformOrigin: '50% 58%' }], [0.02, { scale: 1.3 }, 1.8, 'none']] },
  ],
  tulisan: [
    ...[['kancil', ['Kancil', 'Lari'], 246, 'lompat'], ['gaib', ['Tongkrongan', 'Gaib'], 262, 'kata'], ['numpang', ['Numpang', 'Lewat'], 196, 'kedip'], ['monster', ['Monster', 'Kolong'], 262, 'kata'], ['planet', ['Planet', 'Warisan'], 266, 'lompat']].map(([g, teks, y, masuk]) => ({ id: 'j-' + g, teks, mulai: B[g][0] + 0.12, lama: B[g][3] - 0.1 - B[g][0] - 0.12, y, gaya: 'g-' + g, masuk, bunyi: 0 })),
  ],
  sisipan: [
    halamanBuka,
    `<div id="logoTangga" class="clip" data-start="${f(B.tangga[0] + 0.1)}" data-duration="${f(B.tangga[3] - 0.1 - B.tangga[0] - 0.1)}" data-track-index="3" style="z-index:60"><div id="logoTanggai">${GAME.find((g) => g.id === 'tangga').logo}</div></div>`,
    `<div id="langitLomba" class="clip penuh" data-start="${f(B.tangga[2])}" data-duration="${f(B.tangga[3] - B.tangga[2] + 0.24)}" data-track-index="2" style="z-index:9"></div>`, // menutup papan nama lombanya, supaya tidak menabrak logo
    `<div id="tenda" class="clip penuh" data-start="${f(B.sultan[0] + 0.1)}" data-duration="${f(B.sultan[3] + 0.24 - B.sultan[0] - 0.1)}" data-track-index="2"><div id="papanSultan"><span>Sultan</span><span>Kaki Lima</span></div><svg viewBox="0 0 1080 260">${gigi}</svg></div>`,
    ...keterangan,
    `<div id="halaman" class="clip penuh" data-start="${f(AKHIR - 0.2)}" data-duration="${f(DURASI - AKHIR + 0.2)}" data-track-index="4" style="z-index:80"><div id="pita"><div id="pitaIsi"><div id="beta1"><b>Masih versi beta</b><span>Belum mulus semua, harap maklum</span></div><div id="beta2"><div id="ajak">Tapi sudah bisa langsung dimainkan di</div><div id="alamat">${alamat}</div><div id="ket">Tanpa unduh, tanpa login</div></div></div></div>${kosong}${lajur.join('')}</div>`,
    `<div id="cap" class="clip" data-start="${f(ALAMAT + 0.3)}" data-duration="${f(DURASI - ALAMAT - 0.3)}" data-track-index="9" style="z-index:88"><b id="capi">Versi beta</b></div>`,
  ],
  gerak: `
    tl.fromTo("#bukaIsi", { y: 0 }, { y: 1560, duration: 0.46, ease: "power3.inOut" }, ${f(BUKA - 0.34)}).set("#buka", { autoAlpha: 0 }, ${LAMABUKA});
    ${petak.map((_, i) => `tl.fromTo("#o${i}", { scale: 1 }, { scale: 1.07, duration: ${LAMABUKA}, ease: "none" }, 0);`).join('\n    ')}
    tl.fromTo("#logoTanggai", { rotation: -24, y: -620, transformOrigin: "80% 90%" }, { rotation: 0, y: 0, duration: 0.6, ease: "bounce.out" }, ${f(B.tangga[0] + 0.1)}).to("#logoTanggai", { opacity: 0, filter: "blur(10px)", duration: 0.16, ease: "power2.in" }, ${f(B.tangga[3] - 0.27)});
    tl.fromTo("#tenda", { yPercent: -105 }, { yPercent: 0, duration: 0.3, ease: "back.out(1.2)" }, ${f(B.sultan[0] + 0.1)});
    ${gerakKet}
    tl.fromTo("#halaman", { backgroundColor: "rgba(255,251,232,0)" }, { backgroundColor: "rgba(255,251,232,1)", duration: 0.02 }, ${f(AKHIR - 0.04)});
    ${gerakLajur}
    tl.set(".kosong", { autoAlpha: 0 }, 0).set(".kosong", { autoAlpha: 1 }, ${f(AKHIR - 0.03)}).set(".kosong", { autoAlpha: 0 }, ${f(BELAH - 0.05)});
    tl.set("#pita", { autoAlpha: 0 }, 0).set("#pita", { autoAlpha: 1 }, ${f(BELAH - 0.05)});
    tl.fromTo("#beta1", { scale: 0.7 }, { scale: 1, duration: 0.4, ease: "back.out(1.6)" }, ${f(BELAH + 0.02)}).to("#beta1", { x: -1150, duration: 0.2, ease: "power2.in" }, ${f(ALAMAT - 0.2)});
    tl.fromTo("#beta2", { x: 1150 }, { x: 0, duration: 0.36, ease: "back.out(1.1)" }, ${f(ALAMAT - 0.04)});
    tl.fromTo("#capi", { scale: 2, opacity: 0, rotation: 14 }, { scale: 1, opacity: 1, rotation: 0, duration: 0.18, ease: "power4.in" }, ${f(ALAMAT + 0.3)});
    tl.fromTo("#larinya", { xPercent: 0 }, { xPercent: -87.5, duration: 0.544, ease: "steps(7)", repeat: ${Math.ceil((DURASI - AKHIR) / 0.544)} }, ${f(AKHIR - 0.2)});
    tl.fromTo("#tani", { xPercent: 0 }, { xPercent: -87.5, duration: 0.601, ease: "steps(7)", repeat: ${Math.ceil((DURASI - AKHIR) / 0.601)} }, ${f(AKHIR - 0.2)});
    tl.to("#alamat", { keyframes: [{ scale: 1.06, duration: 0.08 }, { scale: 1, duration: 0.2 }] }, ${f(AKHIR + 12 * p)});`,
  bunyi: [
    { src: 'bunyi/sapu.wav', mulai: BUKA - 0.3, volume: 0.45 }, { src: 'bunyi/dug.wav', mulai: B.tangga[0] + 0.3, volume: 0.7 }, { src: 'bunyi/dug.wav', mulai: B.sultan[0] + 0.24, volume: 0.5 }, { src: 'bunyi/dug.wav', mulai: B.numpang[0] + 0.32, volume: 0.6 },
    ...Object.values(B).flatMap((t) => [t[1], t[2]].map((x) => ({ src: 'bunyi/plop.wav', mulai: x + 0.02, volume: 0.35 }))), ...Object.keys(BAB).filter(tempelan).map((g) => ({ src: 'bunyi/plop.wav', mulai: B[g][0] + 0.8, volume: 0.45 })),
    ...lajur.map((_, i) => ({ src: 'bunyi/dug.wav', mulai: pukul(i), volume: 0.6 })), { src: 'bunyi/sapu.wav', mulai: AKHIR - 0.26, volume: 0.4 },
    { src: 'bunyi/sapu.wav', mulai: BELAH - 0.06, volume: 0.4 }, { src: 'bunyi/plop.wav', mulai: BELAH + 0.12, volume: 0.6 }, { src: 'bunyi/sapu.wav', mulai: ALAMAT - 0.2, volume: 0.4 }, { src: 'bunyi/dug.wav', mulai: ALAMAT + 0.46, volume: 0.7 },
  ],
  musik: [
    { src: 'musik-kancil.wav', mulai: 0, lama: B.tangga[0], dari: 0.016, volume: 1 },
    { src: 'musik-tangga.wav', mulai: B.tangga[0], lama: B.sultan[0] - B.tangga[0], dari: 0.109, volume: 0.62 },
    { src: 'musik-sultan.wav', mulai: B.sultan[0], lama: B.sultan[2] - B.sultan[0], dari: 0.34, volume: 0.82, turun: 0.02 },
    { src: 'musik-sultan.wav', mulai: B.sultan[2], lama: B.sultan[3] - B.sultan[2], dari: 13.62, volume: 0.58 },
    { src: 'musik-gaib.wav', mulai: B.gaib[0], lama: B.numpang[0] - B.gaib[0], dari: 0.17, volume: 1 },
    { src: 'musik-numpang.wav', mulai: B.numpang[0], lama: B.monster[0] - B.numpang[0], dari: 0.105, volume: 0.5 },
    { src: 'musik-monster.wav', mulai: B.monster[0], lama: B.planet[0] - B.monster[0], dari: 0.11, volume: 0.62 },
    { src: 'musik-planet.wav', mulai: B.planet[0], lama: AKHIR - B.planet[0], dari: 0.11, volume: 0.72 },
    { src: 'musik-tangga.wav', mulai: AKHIR, lama: DURASI - AKHIR, dari: 0.109 + 16 * p, volume: 0.66, turun: 1.1 },
  ],
};
