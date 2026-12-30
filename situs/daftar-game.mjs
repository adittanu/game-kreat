// Daftar game di halaman depan. Urutannya dari siang ke malam, dan yang pertama mendapat tempat paling besar.
// Menambah game: tulis satu isian di sini, lalu buat gambarnya dengan tools/potret-panel.mjs. Pembagian barisnya dihitung sendiri oleh depan.mjs.
//   id      nama pendek, dipakai juga untuk nama berkas gambar: gambar/<id>-latar.webp dan gambar/<id>-<lapis>.webp
//   judul   dua baris judulnya. logo: pengganti judul berupa gambar SVG, kalau gamenya punya
//   isi     satu kalimat, paling panjang 45 huruf supaya cukup dua baris di HP
//   bareng  true kalau yang tayang sudah bisa dimainkan bareng teman
//   tampil  false kalau belum diizinkan muncul di halaman depan. Gamenya tetap dipasang dan bisa dibuka lewat alamatnya, tapi tidak dicatat mesin pencari
//   lapis   gambar tokohnya, dari yang paling belakang
//   em      lebar baris judul terpanjang dibagi ukuran hurufnya. Ukur dengan tools/tes-depan.mjs
//   kaki    letak telapak kaki di kotak adegan, 0 di atas dan 1 di bawah. Kalau tanah di bawahnya perlu ikut kelihatan, isi --angkat di gaya: sekian bagian tinggi panel
//   gaya    warna dan huruf khasnya. --lh: tinggi judulnya dibagi ukuran hurufnya, --km: pembesar huruf di tombol, --teduh: warna di belakang kalimat supaya terbaca. Pemilih "&" berarti panel game ini
const kerikil = (() => { // Kerikil jalan mengecil menuju titik hilang di cakrawala. Susunannya berulang tiap dua kali jarak, jadi putarannya tidak kelihatan bersambung.
  const x0 = 77.8, y0 = 67.9, pola = [[-1.5, 1, 0.1], [-0.55, 1.35, 0.13], [0.25, 1.1, 0.07], [-2.4, 1.5, 0.14], [0.9, 1.45, 0.09], [-1, 1.8, 0.11], [-3.1, 1.2, 0.1], [-1.9, 1.75, 0.06], [0.45, 1.7, 0.06], [-4.4, 1.35, 0.11], [-5.6, 1.7, 0.13]]; let d = ''; const b = (v) => +v.toFixed(1);
  for (let n = 0; n < 6; n++) for (const [a, t, r] of pola) { const k = 2 ** n * 1.87, l = r * k; d += `M${b(x0 + a * k - l)} ${b(y0 + t * k)}l${b(l * 0.7)} ${b(-l * 0.34)}h${b(l * 0.8)}l${b(l * 0.5)} ${b(l * 0.3)}l${b(-l * 0.6)} ${b(l * 0.3)}h${b(-l * 0.9)}Z`; } return d;
})();

export const GAME = [
  {
    id: 'kancil', alamat: 'kancil-lari/', nama: 'Kancil Lari', judul: ['Kancil', 'Lari'], isi: 'Kabur dari Pak Tani sampai garis finis.', tampil: true, em: 2.7, kaki: 0.855,
    lapis: [], tambahLatar: `<svg class="jalan" viewBox="0 0 100 100"><path d="${kerikil}"/></svg>`, tambahTokoh: '<span class="lari tani"><img src="gambar/kancil-tani.webp" alt=""></span><span class="lari larinya"><img src="gambar/kancil-kancil.webp" alt=""></span>',
    gaya: `&{--langit:#3c9be0;--tanah:#d08c50;--tinta:#2b1608;--tintaAtas:#0a2b20;--tombol:#d92a24;--sisi:#8e1613;--teduh:226,166,108;--huruf:Lilita,"Arial Black",sans-serif}
&{--lh:2}
& .logo{color:#fffbe8;-webkit-text-stroke:.2em #0f3d2e;paint-order:stroke fill;stroke-linejoin:round;line-height:.98}
& .latar::after{background:linear-gradient(8deg,rgba(var(--teduh),.95) 16%,rgba(var(--teduh),0) 46%)}
.jalan{inset:0;width:100%;height:100%;overflow:visible;fill:#c07c47}.jalan path{transform-origin:77.8% 67.9%;transform-origin:77.8px 67.9px;animation:jalan .62s linear infinite}
.lari{overflow:hidden}.lari img{display:block;width:800%;height:100%;max-width:none;animation:lari steps(8) infinite}
.larinya{left:5.35%;top:18.37%;width:40.47%;height:66.98%}.larinya img{animation-duration:.544s}
.tani{left:26.05%;top:10.23%;width:58.84%;height:65.58%}.tani img{animation-duration:.601s}
@keyframes lari{to{transform:translateX(-100%)}}@keyframes jalan{from{transform:scale(2)}to{transform:scale(1)}}`,
  },
  {
    id: 'planet', alamat: 'planet-warisan/', nama: 'Planet Warisan', judul: ['Planet', 'Warisan'], isi: 'Rawat planet kecil warisan Kakek.', tampil: true, em: 3.85, kaki: 0.8, lapis: ['awan', 'ayam', 'orang'],
    gaya: `&{--langit:#2f9fe6;--tanah:#6cc23c;--tinta:#1f1a4d;--tintaAtas:#1f1a4d;--tombol:#ffd048;--teksTombol:#2a2458;--sisi:#c98a1c;--teduh:214,243,247;--huruf:Grand,"Arial Black",sans-serif}
&{--lh:1.95;--angkat:.15}
@media (min-width:600px) and (min-aspect-ratio:1/1){&{--angkat:0}}
& .latar::after{background:linear-gradient(90deg,rgba(var(--teduh),.55) 8%,rgba(var(--teduh),0) 50%)}
& .logo span,& .logo b,& .main{font-weight:900}
& .main{padding-top:.2em}
& .logo{line-height:.93;letter-spacing:-.01em;color:#fff6dc;-webkit-text-stroke:.17em #2a2458;paint-order:stroke fill;stroke-linejoin:round;text-shadow:0 .07em 0 #2a2458}& .logo b{color:#ffd048}
& .planet-orang{transform-origin:55% 80%;animation:ayun 1.7s ease-in-out infinite alternate}& .planet-ayam{transform-origin:82% 85%;animation:patuk 3.4s ease-in-out infinite}& .planet-awan{animation:hanyut 4.6s ease-in-out infinite alternate}
@keyframes ayun{from{transform:rotate(-1.1deg) scale(1.004,.996)}to{transform:rotate(1.1deg) scale(.998,1.008)}}@keyframes patuk{0%,60%,100%{transform:none}68%,80%{transform:rotate(-7deg)}74%{transform:rotate(-2deg)}}@keyframes hanyut{from{transform:translate(-.6%,.5%)}to{transform:translate(1.4%,-1.1%)}}`,
  },
  {
    id: 'tangga', alamat: 'tertimpa-tangga/', nama: 'Tertimpa Tangga', isi: 'Ular tangga yang ularnya ikut mengejar.', bareng: true, tampil: true, em: 1, kaki: 0.875, lapis: ['ular', 'warga'],
    logo: `<svg viewBox="0 0 366 190"><defs><g id="hurufTangga" text-anchor="middle"><text x="150" y="52" font-size="55" letter-spacing="1.5" transform="rotate(-3 150 52)">TERTIMPA</text><g font-size="98"><text x="41" y="152" transform="rotate(-7 41 152)">T</text><text x="93" y="157" transform="rotate(5 93 157)">A</text><text x="153" y="152" transform="rotate(-4 153 152)">N</text><text x="211" y="158" transform="rotate(7 211 158)">G</text><text x="266" y="152" transform="rotate(-6 266 152)">G</text><text x="322" y="160" transform="rotate(13 322 160)">A</text></g></g><path id="bambuTangga" fill="none" stroke-linecap="round" d="M322 178 276 6M350 170 304-2M283 34l28-8M292 66l28-8M301 98l28-8M309 130l28-8M318 162l28-8"/></defs><use href="#bambuTangga" stroke="#5c1a1c" stroke-width="17"/><use href="#bambuTangga" stroke="#e8b84c" stroke-width="8"/><use href="#hurufTangga" stroke="#5c1a1c" stroke-width="18" stroke-linejoin="round" fill="#5c1a1c"/><use href="#hurufTangga" y="3" fill="#c4860f"/><use href="#hurufTangga" fill="#ffd23e"/></svg>`,
    gaya: `&{--langit:#2e9ce8;--tanah:#b98f5f;--tinta:#fff6e4;--tintaAtas:#0a2b3c;--tombol:#ffd23e;--teksTombol:#5c1a1c;--sisi:#c4860f;--teduh:92,26,28;--huruf:Lilita,"Arial Black",sans-serif}
& .tangga-ular{transform-origin:55% 88%;animation:angguk 1.1s ease-in-out infinite alternate}& .tangga-warga{transform-origin:50% 88%;animation:lompat .55s cubic-bezier(.3,0,.5,1) infinite alternate}
@keyframes angguk{from{transform:rotate(-1.6deg)}to{transform:rotate(1.6deg)}}@keyframes lompat{to{transform:translateY(-1.6%)}}`,
  },
  {
    id: 'sultan', alamat: 'sultan-kaki-lima/', nama: 'Sultan Kaki Lima', judul: ['Sultan', 'Kaki Lima'], isi: 'Rebutan lapak, awas ada razia.', tampil: true, em: 6.3, kaki: 0.885, lapis: ['tokoh'],
    gaya: `&{--langit:#6b2f86;--tanah:#2f8a5c;--tinta:#fffbe8;--tintaAtas:#fffbe8;--tombol:#d92a24;--sisi:#8e1613;--teduh:12,48,38;--huruf:Shrikhand,Georgia,serif}
&{--lh:2.65;--km:.96}
& .logo{line-height:.98;color:#cf2320}& .logo span{width:max-content;padding:.16em .4em .26em;background:#fff1d6;border-block:.12em solid #cf2320;text-shadow:.045em .045em 0 #ffd98a;clip-path:polygon(0 2%,50% 0,100% 2%,99% 98%,50% 100%,1% 98%)}
& .sultan-tokoh{transform-origin:50% 88%;animation:goyang 1.5s ease-in-out infinite alternate}
@keyframes goyang{from{transform:scale(1.006,.994)}to{transform:scale(.996,1.012)}}`,
  },
  {
    id: 'gaib', alamat: 'tongkrongan-gaib/', nama: 'Tongkrongan Gaib', judul: ['Tongkrongan', 'Gaib'], isi: 'Main kartu bareng hantu sampai subuh.', bareng: true, tampil: true, em: 5.55, kaki: 0.92, lapis: ['wowo', 'kunti', 'poci', 'meja'],
    gaya: `&{--langit:#050322;--tanah:#1c1440;--tinta:#fff4d4;--tintaAtas:#fff4d4;--tombol:#ffd98c;--teksTombol:#2a1440;--sisi:#a5662a;--teduh:21,15,56;--huruf:Freckle,"Arial Black",sans-serif}
&{--lh:2.2;--km:1.1}
& .logo{line-height:.96;text-shadow:0 .06em 0 #150f38,0 0 .5em rgba(21,15,56,.8)}& .logo b{font-size:1.42em;line-height:.86}
& .gaib-kunti{animation:melayang 2.6s ease-in-out infinite alternate}& .gaib-wowo{transform-origin:50% 90%;animation:napas 2.2s ease-in-out infinite alternate}& .gaib-poci{animation:gemetar 4.6s linear infinite}
@keyframes melayang{from{transform:translateY(.8%)}to{transform:translateY(-1.8%)}}@keyframes napas{to{transform:scale(1.008,1.016)}}@keyframes gemetar{0%,78%,100%{transform:none}80%,84%,88%,92%,96%{transform:translateX(.5%)}82%,86%,90%,94%,98%{transform:translateX(-.5%)}}`,
  },
  {
    id: 'numpang', alamat: 'numpang-lewat/', nama: 'Numpang Lewat', judul: ['Numpang', 'Lewat'], isi: 'Pulang sebelum ayam berkokok tiga kali.', tampil: true, em: 2.4, kaki: 0.985, lapis: ['hantu', 'penumpang'],
    gaya: `&{--langit:#05090c;--tanah:#a87d49;--tinta:#efe6cf;--tintaAtas:#efe6cf;--tombol:#ffb454;--teksTombol:#1a0f06;--sisi:#8f5418;--teduh:5,8,11;--huruf:Bahiana,Impact,sans-serif}
&{--lh:1.62;--km:1.38}
& .logo{line-height:.8;text-shadow:0 0 .5em rgba(255,170,80,.35),0 .035em 0 #2a1a10}
& .numpang-hantu{animation:mendekat 5.2s ease-in-out infinite}
@keyframes mendekat{0%,100%{transform:translateY(0)}50%{transform:translateY(-2.4%)}}`,
  },
];
