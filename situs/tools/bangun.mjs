// Menyusun seluruh situs ke satu folder: node tools/bangun.mjs <folder tujuan, harus kosong atau belum ada>
// Isinya halaman depan, Kancil Lari dari ../kancil-lari, Sultan Kaki Lima dari ../sultan-kaki-lima, Tongkrongan Gaib dari ../tongkrongan-gaib, Tertimpa Tangga dari ../tertimpa-tangga, Numpang Lewat dari ../numpang-lewat, Planet Warisan dari ../planet-warisan, Monster Kolong dari ../monster-kolong, serta pustaka dan huruf yang dipakai bersama.
import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import { createHash } from 'node:crypto'; import { GAME } from '../daftar-game.mjs'; import { susunDepan } from '../depan.mjs';
const AKAR = path.resolve(import.meta.dirname, '..'), KANCIL = path.resolve(AKAR, '../kancil-lari'), SULTAN = path.resolve(AKAR, '../sultan-kaki-lima'), GAIB = path.resolve(AKAR, '../tongkrongan-gaib'), TANGGA = path.resolve(AKAR, '../tertimpa-tangga'), NUMPANG = path.resolve(AKAR, '../numpang-lewat'), KOLONG = path.resolve(AKAR, '../monster-kolong'), PLANET = path.resolve(AKAR, '../planet-warisan'), SITUS = 'https://game.kreat.id/', tuju = path.resolve(process.argv[2] || '');
if (!process.argv[2] || (fs.existsSync(tuju) && fs.readdirSync(tuju).length)) { console.error('Sebutkan folder tujuan yang masih kosong.'); process.exit(1); }
const baca = (...p) => fs.readFileSync(path.join(...p), 'utf8'), tulis = (nama, isi) => { const f = path.join(tuju, nama); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, isi); }, salin = (dari, nama) => tulis(nama, fs.readFileSync(dari));
// Penggantian yang tidak menemukan sasarannya berarti gamenya sudah berubah; lebih baik berhenti daripada memasang halaman rusak.
const ganti = (teks, cari, jadi) => { const n = teks.split(cari).length - 1; if (n !== 1) throw new Error(`"${String(cari).slice(0, 60)}" ditemukan ${n} kali, seharusnya sekali`); return teks.replace(cari, () => jadi); };
const kartuNama = (judul, isi, jalur, gambar) => `<meta property="og:type" content="website">\n<meta property="og:site_name" content="game.kreat.id">\n<meta property="og:title" content="${judul}">\n<meta property="og:description" content="${isi}">\n<meta property="og:url" content="${SITUS}${jalur}">\n<meta property="og:image" content="${SITUS}gambar/${gambar}">\n<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">\n<meta name="twitter:card" content="summary_large_image">`;
const ikon = (naik) => `<link rel="icon" href="${naik}ikon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="${naik}ikon-180.png">`;

// Game yang belum diizinkan muncul di halaman depan (tampil: false di daftar-game.mjs) tetap dipasang, tapi tidak dicatat mesin pencari dan gambar panelnya tidak ikut.
const game = (id) => GAME.find((g) => g.id === id), sembunyi = (id) => (game(id).tampil ? '' : '\n<meta name="robots" content="noindex">'), panelSembunyi = (n) => GAME.some((g) => !g.tampil && n.startsWith(`${g.id}-`));

for (const [folder, saring] of [['gambar', /\.(webp|jpg|png)$/], ['huruf', /\.(woff2|txt)$/]]) for (const n of fs.readdirSync(path.join(AKAR, folder))) if (saring.test(n) && !panelSembunyi(n)) salin(path.join(AKAR, folder, n), `${folder}/${n}`);
fs.cpSync(path.join(AKAR, 'pustaka'), path.join(tuju, 'pustaka'), { recursive: true }); for (const n of ['404.html', 'ikon.svg', 'ikon-180.png']) salin(path.join(AKAR, n), n);
// Alamat gambar dan huruf diberi sidik isi, jadi boleh disimpan lama di HP dan tetap berganti kalau isinya berubah.
const bersidik = (teks, naik = '') => teks.replace(/(["(])((?:\.\.\/)?(?:gambar|huruf)\/[\w-]+\.\w+)(?=[")])/g, (_, a, f) => `${a}${f}?v=${createHash('sha256').update(fs.readFileSync(path.join(tuju, f.replace('../', '')))).digest('hex').slice(0, 8)}`);

let depan = susunDepan(); const warnaDepan = depan.match(/<meta name="theme-color"[^>]*>/)[0]; depan = ganti(depan, warnaDepan, `${warnaDepan}\n${ikon('')}\n${kartuNama('Mau main apa?', 'Pilih game, lalu langsung main di browser HP.', '', 'bagikan-depan.jpg')}`); tulis('index.html', bersidik(depan));

let k = baca(KANCIL, 'index.html');
k = k.replace(/<meta name="claude:search"[^>]*>/, `<meta name="description" content="Kabur dari Pak Tani sampai garis finis sambil mengumpulkan koin. Langsung main di browser HP.">\n${ikon('../')}\n${kartuNama('Kancil Lari', 'Kabur dari Pak Tani sampai garis finis. Langsung main di browser HP.', 'kancil-lari/', 'bagikan-kancil.jpg')}`);
k = ganti(k, '<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>\n', '');
k = ganti(k, '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Lilita+One&family=Nunito:wght@700;900&display=swap">', '<style>@font-face{font-family:"Lilita One";src:url(../huruf/lilita.woff2) format("woff2");font-display:swap}@font-face{font-family:Nunito;src:url(../huruf/nunito.woff2) format("woff2");font-weight:700 900;font-display:swap}</style>');
k = ganti(k, 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js', '../pustaka/three-0.187.0/three.module.js'); k = ganti(k, 'https://cdn.jsdelivr.net/npm/three@0.187.0/examples/jsm/', '../pustaka/three-0.187.0/addons/');
// Tombol balik ke halaman depan, hanya di layar judul. Di HP letaknya di atas panel, di layar lebar di pojok kiri atas.
k = ganti(k, '</style>\n</head>', `#beranda { pointer-events: auto; align-self: flex-start; margin: auto 0 12px 14px; height: 48px; padding: 0 16px 0 10px; border-radius: 16px; background: var(--hutan); font-weight: 900; font-size: 15px; display: flex; align-items: center; gap: 4px; }\n#beranda svg { width: 22px; height: 22px; }\n#beranda + .panel { margin-top: 0; }\n@media (min-aspect-ratio: 1/1) { #beranda { position: absolute; left: 16px; top: 14px; margin: 0; background: var(--hutan2); } }\n@media (min-aspect-ratio: 1/1) and (max-height: 460px) { #beranda { left: 10px; top: 8px; width: 44px; height: 44px; padding: 0; justify-content: center; } #beranda span { display: none; } }\n</style>\n</head>`);
k = ganti(k, '<h1>Kancil Lari</h1>\n', '<h1>Kancil Lari</h1>\n  <button id="beranda" type="button" aria-label="Pilih game lain" onclick="location.href=\'../\'"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg><span>Game lain</span></button>\n');
if (/https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(k)) throw new Error('Kancil Lari masih memakai alamat luar.');
tulis('kancil-lari/index.html', bersidik(k)); for (const n of fs.readdirSync(path.join(KANCIL, 'src'))) salin(path.join(KANCIL, 'src', n), `kancil-lari/src/${n}`);

let g = baca(GAIB, 'index.html').replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/');
const modul = fs.readdirSync(path.join(GAIB, 'src')).filter((n) => n.endsWith('.js')), gambarGaib = fs.readdirSync(path.join(GAIB, 'gambar')).filter((n) => /^potret-[\w-]+\.webp$/.test(n)); if (!gambarGaib.length) throw new Error('Potret Tongkrongan Gaib belum dibuat.');
// Semua modul diminta sekaligus, jadi HP tidak menunggu berkas satu per satu.
const dulu = ['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...modul.map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n');
g = ganti(g, '<meta name="theme-color" content="#140f2e">', `<meta name="theme-color" content="#140f2e">\n${ikon('../')}\n${kartuNama('Tongkrongan Gaib', 'Main kartu bareng hantu sampai subuh. Langsung main di browser HP.', 'tongkrongan-gaib/', 'bagikan-gaib.jpg')}`); g = ganti(g, '\n<style>', `\n${dulu}\n<style>`);
if (/situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(g)) throw new Error('Tongkrongan Gaib masih memakai alamat luar.');
tulis('tongkrongan-gaib/index.html', bersidik(g)); for (const n of modul) salin(path.join(GAIB, 'src', n), `tongkrongan-gaib/src/${n}`); for (const n of gambarGaib) salin(path.join(GAIB, 'gambar', n), `tongkrongan-gaib/gambar/${n}`);

// Sultan Kaki Lima memakai pustaka dan huruf dari situs/, jadi hanya jalurnya yang diganti. Semua modulnya diminta sekaligus supaya HP tidak menunggu berkas satu per satu.
let sl = baca(SULTAN, 'index.html').replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/'); const modulSultan = fs.readdirSync(path.join(SULTAN, 'src')).filter((n) => n.endsWith('.js'));
sl = ganti(sl, '<meta name="theme-color" content="#0f2f3d">', `<meta name="theme-color" content="#0f2f3d">\n${ikon('../')}\n${kartuNama('Sultan Kaki Lima', 'Buka lapak di pasar malam, kabur dari razia, dan jadi juragan. Langsung main di browser HP.', 'sultan-kaki-lima/', 'bagikan-sultan.jpg')}`);
sl = ganti(sl, '\n<style>', `\n${['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...modulSultan.map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n')}\n<style>`);
if (/situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(sl)) throw new Error('Sultan Kaki Lima masih memakai alamat luar.');
tulis('sultan-kaki-lima/index.html', bersidik(sl)); for (const n of modulSultan) salin(path.join(SULTAN, 'src', n), `sultan-kaki-lima/src/${n}`);

// Tertimpa Tangga.
// Sidik aturannya ikut ditulis, supaya halaman yang dibuka sebelum pembaruan tahu kapan harus dimuat ulang.
const { versi: versiTangga } = await import(path.join(TANGGA, 'server/versi.mjs'));
let tt = baca(TANGGA, 'index.html').replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/'); const modulTangga = fs.readdirSync(path.join(TANGGA, 'src')).filter((n) => n.endsWith('.js'));
tt = ganti(tt, '<meta name="theme-color" content="#2e9ce8">', `<meta name="theme-color" content="#2e9ce8">${sembunyi('tangga')}\n<meta name="versi" content="${versiTangga}">\n${ikon('../')}\n${kartuNama('Tertimpa Tangga', 'Ular tangga di kampung lereng, lengkap dengan lomba 17-an. Langsung main di browser HP.', 'tertimpa-tangga/', 'bagikan-tangga.jpg')}`);
tt = ganti(tt, '\n<style>', `\n${['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...modulTangga.map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n')}\n<style>`);
if (/situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(tt)) throw new Error('Tertimpa Tangga masih memakai alamat luar.');
tulis('tertimpa-tangga/index.html', bersidik(tt)); for (const n of modulTangga) salin(path.join(TANGGA, 'src', n), `tertimpa-tangga/src/${n}`);

// Numpang Lewat. Pratinjau tautannya baru ikut kalau gamenya sudah muncul di halaman depan.
let nl = baca(NUMPANG, 'index.html').replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/'); const modulNumpang = fs.readdirSync(path.join(NUMPANG, 'src')).filter((n) => n.endsWith('.js'));
nl = ganti(nl, '<meta name="theme-color" content="#05080b">', `<meta name="theme-color" content="#05080b">${sembunyi('numpang')}\n${ikon('../')}${game('numpang').tampil ? `\n${kartuNama('Numpang Lewat', 'Kabur dari hantu kampung sebelum ayam berkokok tiga kali. Langsung main di browser HP.', 'numpang-lewat/', 'bagikan-numpang.jpg')}` : ''}`);
nl = ganti(nl, '\n<style>', `\n${['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...modulNumpang.map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n')}\n<style>`);
if (/situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(nl)) throw new Error('Numpang Lewat masih memakai alamat luar.');
tulis('numpang-lewat/index.html', bersidik(nl)); for (const n of modulNumpang) salin(path.join(NUMPANG, 'src', n), `numpang-lewat/src/${n}`);

// Planet Warisan. Modulnya ratusan dan sebagian ada di dalam folder. Yang diminta di awal hanya yang dipakai planetnya, sedangkan dapur, danau, rumah, dan kegiatan dari dekat lainnya baru diunduh waktu dibuka.
let pw = baca(PLANET, 'index.html').replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/'); const modulPlanet = fs.readdirSync(path.join(PLANET, 'src'), { recursive: true }).filter((n) => n.endsWith('.js')), awalPlanet = new Set();
(function telusuri(n) { if (awalPlanet.has(n)) return; awalPlanet.add(n); if (!modulPlanet.includes(n)) throw new Error(`Planet Warisan meminta ${n}, tapi berkasnya tidak ada.`); for (const [, m] of baca(PLANET, 'src', n).matchAll(/(?:^|[\s;])(?:import|export)\b[^;'"()]*?from\s*['"](\.[^'"]+)['"]/g)) telusuri(path.posix.join(path.posix.dirname(n), m)); })('main.js');
pw = ganti(pw, '<meta name="theme-color" content="#1b1a45">', `<meta name="theme-color" content="#1b1a45">${sembunyi('planet')}\n${ikon('../')}\n${kartuNama('Planet Warisan', 'Rawat planet kecil warisan Kakek: bertani, beternak, mancing, dan masak. Langsung main di browser HP.', 'planet-warisan/', 'bagikan-planet.jpg')}`);
// Tombol balik ke halaman depan, hanya di layar judul.
pw = ganti(pw, '</style>\n</head>', '#gameLain{position:absolute;left:var(--kiri);top:var(--atas);width:46px;height:46px;border-radius:50%;background:var(--krim);color:#2a2458;display:grid;place-items:center;pointer-events:auto}#gameLain svg{width:26px;height:26px;margin-right:3px;fill:none;stroke:currentColor;stroke-width:3.6;stroke-linecap:round;stroke-linejoin:round}#judul.pergi #gameLain{pointer-events:none}@media (max-height:520px){#gameLain{width:40px;height:40px}}\n</style>\n</head>'); pw = ganti(pw, '<div id="judul" hidden>', '<div id="judul" hidden><a id="gameLain" href="../" aria-label="Pilih game lain"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7"/></svg></a>');
pw = ganti(pw, '\n<style>', `\n${['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...[...awalPlanet].map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n')}\n<style>`);
const isiPlanet = modulPlanet.map((n) => [n, baca(PLANET, 'src', n)]); if ([pw, ...isiPlanet.map(([, t]) => t)].some((t) => /\.\.\/situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(t))) throw new Error('Planet Warisan masih memakai alamat luar.');
tulis('planet-warisan/index.html', bersidik(pw)); for (const [n, t] of isiPlanet) tulis(`planet-warisan/src/${n}`, t);

// Monster Kolong masih prototipe: alamatnya tidak dicatat mesin pencari dan gamenya belum punya isian di daftar-game.mjs.
// Pengenal bendanya baru diunduh setelah pemain memilih memakai kamera, jadi tidak ikut diminta di awal. Jalur pustakanya ada juga di dalam modul.
const jalurKolong = (t) => t.replaceAll('../situs/pustaka/', '../pustaka/').replaceAll('../situs/huruf/', '../huruf/'), modulKolong = fs.readdirSync(path.join(KOLONG, 'src')).filter((n) => n.endsWith('.js'));
let mk = jalurKolong(baca(KOLONG, 'index.html')); mk = ganti(mk, '<meta name="theme-color" content="#1b1626">', `<meta name="theme-color" content="#1b1626">\n<meta name="robots" content="noindex">\n${ikon('../')}`);
mk = ganti(mk, '\n<style>', `\n${['../pustaka/three-0.187.0/three.core.js', '../pustaka/three-0.187.0/three.module.js', ...modulKolong.filter((n) => n !== 'pengenal.js').map((n) => `src/${n}`)].map((n) => `<link rel="modulepreload" href="${n}">`).join('\n')}\n<style>`);
const isiKolong = modulKolong.map((n) => [n, jalurKolong(baca(KOLONG, 'src', n))]); if ([mk, ...isiKolong.map(([, t]) => t)].some((t) => /situs\/|https?:\/\/(?!game\.kreat\.id|www\.w3\.org)/.test(t))) throw new Error('Monster Kolong masih memakai alamat luar.');
tulis('monster-kolong/index.html', bersidik(mk)); for (const [n, t] of isiKolong) tulis(`monster-kolong/src/${n}`, t);

// Versi terkompres dibuat sekali di sini, jadi nginx tidak perlu mengompres ulang untuk tiap pengunjung.
let total = 0, padat = 0; const jelajah = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) jelajah(f); else { const isi = fs.readFileSync(f); total += isi.length; if (/\.(html|js|svg|txt|wasm|tflite)$/.test(f)) { const z = zlib.gzipSync(isi, { level: 9 }); fs.writeFileSync(f + '.gz', z); padat += z.length; } else padat += isi.length; } } }; jelajah(tuju);
console.log(`Selesai di ${tuju}: ${Math.round(total / 1024)} KB, dikirim ${Math.round(padat / 1024)} KB`);
