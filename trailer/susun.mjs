// Menyusun proyek HyperFrames dari naskahnya: node trailer/susun.mjs <game>
// Naskah ada di trailer/<game>/naskah.mjs, klipnya dari trailer/rekam/, hasilnya trailer/<game>/index.html.
import fs from 'node:fs'; import path from 'node:path'; import { spawnSync } from 'node:child_process';
const SINI = import.meta.dirname, game = process.argv[2], D = path.join(SINI, game), { default: N } = await import(path.join(D, 'naskah.mjs')), b = (x) => +x.toFixed(3);
const aman = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
const salin = (dari, ke) => { ke = path.join(D, 'assets', ke); fs.mkdirSync(path.dirname(ke), { recursive: true }); fs.copyFileSync(dari, ke); };
for (const f of Object.values(N.huruf)) salin(path.join(SINI, '../situs/huruf', f), 'fonts/' + f);
for (const f of fs.readdirSync(path.join(SINI, 'bunyi'))) salin(path.join(SINI, 'bunyi', f), 'bunyi/' + f);
const gsap = process.env.GSAP || path.join(SINI, 'node_modules/gsap/dist/gsap.min.js'); if (fs.existsSync(gsap)) salin(gsap, 'gsap.min.js');
// salin: [dari, ke, dB]. Kalau dB diisi, suaranya dikeraskan dulu karena volume di HyperFrames paling tinggi 1.
for (const [a, k, dB] of N.salin || []) { salin(path.join(SINI, '..', a), k); if (dB) { const ke = path.join(D, 'assets', k); fs.rmSync(ke); spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', path.join(SINI, '..', a), '-af', `volume=${dB}dB,alimiter=limit=0.84:attack=3:release=80:level=false`, ke], { stdio: 'inherit' }); } }

// ---------- Klip dan perpindahannya ----------
// ekor: berapa lama klip sebelumnya masih terlihat sesudah potongan. kepala: berapa lama klip baru sudah terlihat sebelum potongan.
const PINDAH = { potong: [0, 0], whip: [0.15, 0.15], zum: [0, 0], iris: [0.34, 0.08], sapu: [0, 0], jatuh: [0.42, 0.06], kartu: [0, 0], padam: [0, 0], rana: [0, 0], lipat: [0.3, 0.1], lajur: [0.24, 0.32] };
const PANJANG = {}, panjang = (n) => (PANJANG[n] ??= +spawnSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', path.join(D, 'assets', n + '.mp4')]).stdout || Infinity);
const jenis = (k) => (k?.masuk || 'potong').split(' '), html = [], js = [], K = N.klip; let z = 1, idBunyi = 0; const suara = [];
const LAMA = { sapu: 0.42, dug: 0.5, plop: 0.16, naik: 1.24, klik: 0.09 }; const bunyi = (src, mulai, volume = 0.5, lama = LAMA[path.basename(src, '.wav')]) => suara.push(`<audio id="b${++idBunyi}" class="clip" src="assets/${src}" data-start="${b(Math.max(0, mulai))}"${lama ? ` data-duration="${b(lama)}"` : ''} data-track-index="${5 + (idBunyi % 3)}" data-volume="${volume}"></audio>`);
K.forEach((k, i) => {
  const c = k.mulai, akhir = k.sampai ?? K[i + 1]?.mulai ?? N.durasi, [j, arah = '', ...sisa] = jenis(k), [, kepala] = PINDAH[j], [ekor] = K[i + 1] && !k.sampai ? PINDAH[jenis(K[i + 1])[0]] : [0], laju = k.laju || 1, h = i ? kepala : 0, m = b(c - h), lama = b(akhir + ekor - m), dari = b(k.dari - h * laju), id = 'a' + (i + 1); if (dari < 0) throw new Error(`${id}: klipnya kurang ${-dari} detik di depan`); if (dari + lama * laju > panjang(k.src) + 0.034) console.log(`KLIP HABIS ${id} ${k.src}: kurang ${b(dari + lama * laju - panjang(k.src))} detik di belakang`);
  // lajur: klip barunya masuk sebagai lajur komik miring bersela krem, lalu melebar sampai penuh. k.z menaikkan lapisannya kalau ada sisipan yang harus tertutup.
  if (k.z) z = k.z; if (i && j === 'lajur') html.push(`<div id="g${i}" class="clip penuh" data-start="${b(c - 0.32)}" data-duration="0.56" data-track-index="10" style="z-index:${z};background:${N.sela}"></div>`);
  html.push(`<div id="${id}" class="adegan" style="z-index:${z++}"><div id="${id}p" class="pindah"${k.alas ? ` style="background:${k.alas}"` : ''}><div id="${id}k" class="kam"><video id="${id}v" class="clip" src="assets/${k.src}.mp4" ${k.volume === 0 ? 'muted' : `data-has-audio="true" data-volume="${k.volume ?? 0.8}" data-fade-in="0.04" data-fade-out="0.06"`} playsinline data-start="${m}" data-duration="${lama}" data-media-start="${dari}"${laju !== 1 ? ` data-playback-rate="${laju}"` : ''} data-track-index="${i % 2}"></video></div></div></div>`);
  const P = `#${id}p`, L = i ? `#a${i}p` : null, t = (sel, dari, ke, pada) => js.push(`tl.fromTo("${sel}", ${JSON.stringify(dari)}, ${JSON.stringify(ke)}, ${b(pada)});`);
  if (i) switch (j) {
    case 'whip': { const s = { kiri: ['xPercent', 1], kanan: ['xPercent', -1], atas: ['yPercent', 1], bawah: ['yPercent', -1] }[arah]; t(L, { [s[0]]: 0 }, { [s[0]]: -100 * s[1], duration: 0.3, ease: 'power2.inOut', immediateRender: false }, c - 0.15); t(P, { [s[0]]: 100 * s[1] }, { [s[0]]: 0, duration: 0.3, ease: 'power2.inOut' }, c - 0.15); for (const [q, x] of [[L, false], [P, false]]) js.push(`tl.fromTo("${q}", { filter: "blur(0px)" }, { filter: "blur(16px)", duration: 0.15, ease: "power2.in", immediateRender: false }, ${b(c - 0.15)}).to("${q}", { filter: "blur(0px)", duration: 0.15, ease: "power2.out" }, ${b(c)});`); bunyi('bunyi/sapu.wav', c - 0.2, k.sapu ?? 0.4); break; }
    case 'zum': t(L, { scale: 1, filter: 'blur(0px)' }, { scale: 1.45, filter: 'blur(14px)', duration: 0.2, ease: 'power3.in', immediateRender: false }, c - 0.2); t(P, { scale: 1.3, filter: 'blur(12px)' }, { scale: 1, filter: 'blur(0px)', duration: 0.45, ease: 'expo.out' }, c); bunyi('bunyi/sapu.wav', c - 0.24, k.sapu ?? 0.35); break;
    case 'iris': { const [x, y] = arah ? arah.split(',') : ['50%', '50%']; t(P, { clipPath: `circle(0% at ${x} ${y})` }, { clipPath: `circle(125% at ${x} ${y})`, duration: 0.42, ease: 'power2.in' }, c - 0.08); bunyi('bunyi/sapu.wav', c - 0.1, k.sapu ?? 0.35); break; }
    case 'sapu': { const W = N.sapu, kanan = arah === 'kanan' ? -1 : 1; html.push(`<div id="s${i}" class="clip sapu" data-start="${b(c - 0.32)}" data-duration="0.66" data-track-index="2" style="z-index:90">${W.map((w, n) => `<i id="s${i}_${n}" style="background:${w}"></i>`).join('')}</div>`); W.forEach((_, n) => { t(`#s${i}_${n}`, { xPercent: 130 * kanan }, { xPercent: 0, duration: 0.26, ease: 'power2.inOut' }, c - 0.32 + n * 0.03); js.push(`tl.to("#s${i}_${n}", { xPercent: ${-130 * kanan}, duration: 0.26, ease: "power2.inOut" }, ${b(c + 0.02 + (W.length - 1 - n) * 0.03)});`); }); bunyi('bunyi/sapu.wav', c - 0.24, k.sapu ?? 0.45); break; }
    case 'jatuh': t(P, { yPercent: -102 }, { yPercent: 0, duration: 0.46, ease: 'bounce.out' }, c - 0.06); bunyi('bunyi/dug.wav', c + 0.1, k.sapu ?? 0.6); break;
    case 'kartu': t(L, { rotationY: 0, scale: 1 }, { rotationY: 90, scale: 0.86, duration: 0.17, ease: 'power2.in', immediateRender: false }, c - 0.17); t(P, { rotationY: -90, scale: 0.86 }, { rotationY: 0, scale: 1, duration: 0.3, ease: 'back.out(1.3)' }, c); bunyi('bunyi/sapu.wav', c - 0.18, k.sapu ?? 0.4); break;
    case 'padam': { const g = +arah || 0.14; js.push(`tl.fromTo("${P}", { autoAlpha: 0 }, { autoAlpha: 0, duration: ${g} }, ${c}).set("${P}", { autoAlpha: 1 }, ${b(c + g)});`); bunyi('bunyi/klik.wav', c - 0.02, k.sapu ?? 0.6); break; }
    case 'rana': html.push(`<div id="r${i}" class="clip rana" data-start="${b(c - 0.12)}" data-duration="0.34" data-track-index="2" style="z-index:90"><i id="r${i}a"></i><i id="r${i}b"></i></div>`); for (const [s, d] of [['a', -101], ['b', 101]]) { t(`#r${i}${s}`, { yPercent: d }, { yPercent: 0, duration: 0.1, ease: 'power2.in' }, c - 0.12); js.push(`tl.to("#r${i}${s}", { yPercent: ${d}, duration: 0.17, ease: "power2.out" }, ${b(c + 0.04)});`); } bunyi('bunyi/klik.wav', c - 0.06, k.sapu ?? 0.7); break;
    case 'lajur': { const a = arah === 'kanan' ? -100 : 100, pita = (n) => `polygon(0% ${42 - n}%,100% ${36 - n}%,100% ${59 + n}%,0% ${65 + n}%)`, penuh = (n) => `polygon(0% ${-7 - n}%,100% ${-13 - n}%,100% ${107 + n}%,0% ${113 + n}%)`; for (const [q, n] of [[`#g${i}`, 1], [P, 0]]) { t(q, { xPercent: a, clipPath: pita(n) }, { xPercent: 0, clipPath: pita(n), duration: 0.17, ease: 'power3.out' }, c - 0.32); js.push(`tl.to("${q}", { clipPath: "${penuh(n)}", duration: 0.24, ease: "power3.inOut" }, ${b(c - 0.06)});`); } bunyi('bunyi/sapu.wav', c - 0.34, k.sapu ?? 0.4); break; }
    case 'lipat': t(P, { clipPath: 'polygon(0% 0%,0% 0%,-40% 100%,-40% 100%)' }, { clipPath: 'polygon(0% 0%,140% 0%,100% 100%,-40% 100%)', duration: 0.4, ease: 'power3.inOut' }, c - 0.1); bunyi('bunyi/sapu.wav', c - 0.06, k.sapu ?? 0.4); break;
  }
  // alas: warna di belakang klip yang digeser sampai sisi layarnya kosong. Hanya terlihat selama klipnya diputar.
  if (k.alas) js.push(`${m > 0 ? `tl.set("${P}", { autoAlpha: 0 }, 0).set("${P}", { autoAlpha: 1 }, ${m});` : ''}tl.set("${P}", { autoAlpha: 0 }, ${b(akhir + ekor)});`);
  // Gerak kamera di dalam klip: [detik sejak potongan, keadaan, lama, ease]
  (k.kam || []).forEach(([d, ke, lm = 0, e = 'power2.inOut']) => js.push(lm ? `tl.to("#${id}k", ${JSON.stringify({ ...ke, duration: lm, ease: e })}, ${b(c + d)});` : `tl.set("#${id}k", ${JSON.stringify(ke)}, ${b(d ? c + d : m)});`));
  // Guncangan: [detik, kuat px]. Dipasang di lapisan luar, supaya geseran kameranya tidak ikut kembali ke nol.
  (k.guncang || []).forEach(([d, w]) => { js.push(`tl.to("${P}", { keyframes: [${[[1, 0.6], [-0.8, -0.7], [0.6, 0.4], [-0.35, -0.3], [0, 0]].map(([x, y]) => `{ x: ${b(x * w)}, y: ${b(y * w)}, duration: 0.045 }`)}], ease: "none" }, ${b(c + d)});`); });
});

// ---------- Tulisan ----------
const lapis = (baris) => { let n = 0; return baris.map((s) => `<span class="baris">${aman(s).split(' ').map((kata) => `<span class="kata">${[...kata].map((h) => `<span class="h h${n++}">${h}</span>`).join('')}</span>`).join(' ')}</span>`).join(''); };
N.tulisan.forEach((t, i) => {
  const id = t.id || 't' + (i + 1), isi = lapis(t.teks); z = Math.max(z, 40) + 1;
  html.push(`<div id="${id}" class="clip tulisan ${t.gaya || ''}" data-start="${b(t.mulai)}" data-duration="${b(t.lama)}" data-track-index="3" style="z-index:${z}"><div class="kotak" style="top:${t.y}px${t.css ? ';' + t.css : ''}"><div id="${id}i" class="isi"><div class="bayang" aria-hidden="true" data-layout-ignore>${isi}</div><div class="muka">${isi}</div></div></div></div>`);
  js.push(`tulis("${id}", "${t.masuk || 'cap'}", ${b(t.mulai)}, ${b(t.mulai + t.lama)}, "${t.keluar || 'pudar'}");`); if (t.bunyi !== 0) bunyi(`bunyi/${t.bunyi || 'plop'}.wav`, t.mulai + (t.jedaBunyi || 0), t.volume ?? 0.4);
});
for (const s of N.sisipan || []) html.push(s);
for (const x of N.bunyi || []) bunyi(x.src, x.mulai, x.volume, x.lama);
(N.musik || []).forEach((m, i) => suara.push(`<audio id="m${i + 1}" class="clip" src="assets/${m.src}" data-start="${b(m.mulai)}" data-duration="${b(m.lama)}" data-media-start="${m.dari || 0}" data-track-index="8" data-fade-in="${m.naik ?? 0.02}" data-fade-out="${m.turun ?? 0.05}" ${m.jalur ? `data-volume="1" data-automation='${JSON.stringify({ version: 1, lanes: [{ target: 'volume', points: m.jalur.map(([t, v]) => ({ t, v })) }] })}'` : `data-volume="${m.volume ?? 0.6}"`}></audio>`));

const TULIS = `function tulis(id, cara, a, z, pergi) {
        const L = ["bayang", "muka"].map((k) => "#" + id + " ." + k), semua = (f) => L.forEach((s) => f(s)), n = document.querySelectorAll(L[1] + " .h").length, isi = "#" + id + "i";
        const huruf = (dari, ke, jeda) => semua((s) => tl.fromTo(s + " .h", dari, { ...ke, stagger: jeda }, a));
        const kata = (dari, ke, jeda) => semua((s) => tl.fromTo(s + " .kata", dari, { ...ke, stagger: jeda }, a));
        const baris = (dari, ke, jeda) => semua((s) => tl.fromTo(s + " .baris", dari, { ...ke, stagger: jeda }, a));
        if (cara === "cap") tl.fromTo(isi, { scale: 1.7, opacity: 0, filter: "blur(10px)" }, { scale: 1, opacity: 1, filter: "blur(0px)", duration: 0.22, ease: "power4.in" }, a).to(isi, { keyframes: [{ scale: 0.95, duration: 0.05 }, { scale: 1, duration: 0.12 }] }, a + 0.22);
        if (cara === "sudah") tl.set(isi, { opacity: 1 }, a);
        if (cara === "lompat") huruf({ y: 170, scaleY: 0.5, opacity: 0 }, { y: 0, scaleY: 1, opacity: 1, duration: 0.42, ease: "back.out(2.6)" }, 0.028);
        if (cara === "gepeng") { tl.fromTo(isi, { scaleY: 2.1, scaleX: 0.86, y: -190, opacity: 0, transformOrigin: "50% 100%" }, { scaleY: 0.52, scaleX: 1.12, y: 0, opacity: 1, duration: 0.2, ease: "power3.in" }, a).to(isi, { scaleY: 1, scaleX: 1, duration: 0.42, ease: "elastic.out(1, 0.5)" }, a + 0.24); }
        if (cara === "belok") tl.fromTo(isi, { x: 620, skewX: -22, opacity: 0 }, { x: -46, skewX: 14, opacity: 1, duration: 0.24, ease: "power3.out" }, a).to(isi, { x: 0, skewX: 0, duration: 0.24, ease: "back.out(2)" }, a + 0.24);
        if (cara === "kata") kata({ opacity: 0, scale: 0.6, y: 40 }, { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, 0.11);
        if (cara === "kabur") kata({ opacity: 0, filter: "blur(14px)" }, { opacity: 1, filter: "blur(0px)", duration: 0.28, ease: "power2.out" }, 0.09);
        if (cara === "ketik") huruf({ opacity: 0 }, { opacity: 1, duration: 0.01 }, 0.045);
        if (cara === "guling") huruf({ rotation: -220, x: -260, opacity: 0 }, { rotation: 0, x: 0, opacity: 1, duration: 0.5, ease: "back.out(1.4)" }, 0.03);
        if (cara === "roboh") huruf({ rotation: 80, y: -220, opacity: 0 }, { rotation: 0, y: 0, opacity: 1, duration: 0.46, ease: "bounce.out" }, 0.035);
        if (cara === "naik") baris({ yPercent: 115, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.4, ease: "expo.out" }, 0.1);
        if (cara === "spanduk") tl.fromTo(isi, { scaleX: 0, transformOrigin: "0% 50%" }, { scaleX: 1, duration: 0.34, ease: "back.out(1.5)" }, a);
        if (cara === "melayang") huruf({ opacity: 0, y: (i) => (i % 2 ? 46 : -46), filter: "blur(12px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.55, ease: "power3.out" }, 0.03);
        if (cara === "kedip") [0, 1, 0, 1, 0.35, 1].forEach((v, i) => tl.set(isi, { opacity: v }, a + [0, 0.02, 0.1, 0.2, 0.28, 0.36][i]));
        if (cara === "balik") kata({ rotationX: -100, opacity: 0, transformPerspective: 700, transformOrigin: "50% 0%" }, { rotationX: 0, opacity: 1, duration: 0.42, ease: "back.out(1.6)" }, 0.1);
        const p = (ke, lama) => tl.to("#" + id + " .kotak", { ...ke, duration: lama, ease: "power2.in" }, z - lama);
        if (pergi === "pudar") p({ opacity: 0, filter: "blur(10px)" }, 0.16);
        if (pergi === "naik") p({ y: -260, opacity: 0 }, 0.18);
        if (pergi === "jatuh") p({ y: 300, rotation: 9, opacity: 0 }, 0.22);
        if (pergi === "potong" && z < ${b(N.durasi)} - 0.05) tl.set("#" + id + " .kotak", { autoAlpha: 0 }, z - 0.01);
        if (pergi === "kiri") p({ x: -1000, filter: "blur(8px)" }, 0.18);
      }`;
const html5 = `<!doctype html>
<html lang="id">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=1080, height=1920" />
    <title>${aman(N.nama)}</title>
    <!-- Disusun oleh trailer/susun.mjs dari naskah.mjs. Ubah naskahnya, bukan berkas ini. -->
    <script src="assets/gsap.min.js"></script>
    <style>
      ${Object.entries(N.huruf).map(([n, f]) => `@font-face { font-family: "${n}"; src: url("assets/fonts/${f}") format("woff2"); font-weight: ${N.tebal?.[n] || '400'}; }`).join('\n      ')}
      * { margin: 0; padding: 0; box-sizing: border-box; }
      html, body { width: 1080px; height: 1920px; overflow: hidden; background: ${N.latar}; }
      #root { position: relative; width: 1080px; height: 1920px; overflow: hidden; background: ${N.latar}; }
      .clip { position: absolute; }
      .adegan, .pindah, .kam, .kam video, .sapu, .rana, .penuh { position: absolute; left: 0; top: 0; width: 1080px; height: 1920px; }
      .adegan { overflow: hidden; perspective: 1800px; }
      .kam video { object-fit: cover; }
      .sapu, .rana { overflow: hidden; }
      .sapu i { position: absolute; left: -30%; top: -5%; width: 160%; height: 110%; clip-path: polygon(16% 0, 100% 0, 84% 100%, 0 100%); }
      .rana i { position: absolute; left: 0; width: 100%; height: 50.5%; background: ${N.rana || '#111'}; }
      .rana i:first-child { top: 0; } .rana i:last-child { bottom: 0; }
      .tulisan { left: 0; top: 0; width: 1080px; height: 1920px; }
      .tulisan .kotak { position: absolute; left: -300px; width: 1680px; text-align: center; }
      .isi { position: relative; } .bayang { position: absolute; inset: 0; } .muka { position: relative; }
      .baris { display: block; white-space: nowrap; } .kata, .h { display: inline-block; }
${N.gaya.trim().split('\n').map((s) => '      ' + s.trim()).join('\n')}
    </style>
  </head>
  <body>
    <div id="root" data-composition-id="main" data-start="0" data-duration="${b(N.durasi)}" data-width="1080" data-height="1920">
      ${[...html, ...suara].join('\n      ')}
    </div>
    <script>
      const tl = gsap.timeline({ paused: true });
      ${TULIS}
      ${js.join('\n      ')}
      ${(N.gerak || '').trim().split('\n').map((s) => s.trim()).join('\n      ')}
      window.__timelines = window.__timelines || {};
      window.__timelines["main"] = tl;
    </script>
  </body>
</html>
`;
fs.writeFileSync(path.join(D, 'index.html'), html5);
fs.writeFileSync(path.join(D, 'hyperframes.json'), JSON.stringify({ $schema: 'https://hyperframes.heygen.com/schema/hyperframes.json', paths: { blocks: 'compositions', components: 'compositions/components', assets: 'assets' }, media: { autoProxy: true } }, null, 2) + '\n');
fs.writeFileSync(path.join(D, 'meta.json'), JSON.stringify({ id: N.id, name: 'Trailer ' + N.nama }, null, 2) + '\n');
for (const m of [...html5.matchAll(/src="(assets\/[^"]+)"/g)].map((x) => x[1])) if (!fs.existsSync(path.join(D, m))) console.log('BELUM ADA', m);
console.log(`${game}: ${N.durasi.toFixed(2)} detik, ${K.length} klip, ${N.tulisan.length} tulisan`);
