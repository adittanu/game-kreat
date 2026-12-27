// Menyambungkan aturan main, bot, panggung, suara, dan tombol. Alurnya: kumpulkan pilihan semua pemain, jalankan aturan, lalu putar kejadiannya.
import { biayaNaik, dilewati, hargaJajan, hargaLewat, jamRamai, kekayaan, lakukan, milik, mulai, nilaiLapak, pandangan, perlu, pesaing, tujuan } from './aturan.js';
import { SIFAT, pikirkan } from './bot.js'; import { cepat as lekas, detik, gerak, hentikan, laju, luncur, majukan, tahan, tunggu } from './gerak.js'; import { KEJUTAN, SUIT, nama, panggilan, petunjuk, rb, ucapan } from './kata.js'; import { buatPanggung } from './panggung.js'; import { PAPAN, TINGKAT, sisi } from './papan.js'; import { lintasan } from './pegas.js'; import { buatRasa } from './rasa.js'; import { buatSuara } from './suara.js'; import { PEMAIN } from './tokoh.js';
import { PANJANG_NAMA, keLayar, putar as putarKursi, putarKejadian, putarPandangan, rapikanNama } from './kursi.js'; import { buatSambungan } from './sambungan.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const simpan = { get(k) { try { return localStorage.getItem('sultan-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sultan-' + k, v); } catch { /* mode privat: hanya berlaku sampai halaman ditutup */ } } };
const pip = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dadu = (n, u = 32) => `<svg class="dadu" width="${u}" height="${u}" viewBox="0 0 32 32" role="img" aria-label="Dadu ${n}"><rect width="32" height="32" rx="8" fill="#cf2320"/>${pip[n].map((i) => `<circle cx="${8 + (i % 3) * 8}" cy="${8 + Math.floor(i / 3) * 8}" r="3.1" fill="#fff1d6"/>`).join('')}</svg>`;
const DEPAN = ['depan', 'kanan', 'belakang', 'kiri'];

const suara = buatSuara({ bisu: simpan.get('bisu') === '1' }); let panggung, s = null, tokoh = [0, 1, 2, 3], aku = jepit(+simpan.get('tokoh') || 0, 0, 3), sudahMain = +simpan.get('main') || 0, pakaiWaktu = simpan.get('waktu') !== '0', cepat = simpan.get('cepat') === '1', layar = 'judul', jeda = false, uang = [], selisih = [], pilihKotak = null, batalPilih = null, waktuHabis = false, guncang = simpan.get('guncang') !== '0', rasa = () => {}, saingDijelaskan = sudahMain > 0;
// Meja online, atau null kalau lawannya bot di HP ini. Nomor kursinya sudah diterjemahkan, jadi pemilik layar selalu 0.
// n: langkah yang sedang tampil. antrean: langkah dari server yang belum diputar. nKabar: langkah yang dimaksud oleh sudah.
let O = null;
const CEPAT = +q.get('cepat') || 0, aturLaju = () => { laju.v = jeda ? 0 : CEPAT || (cepat && layar === 'main' ? 2 : 1); }, warna = (i) => PEMAIN[tokoh[i]].warna, id = (i) => PEMAIN[tokoh[i]].id, namaOrang = (i) => O?.kursi[i]?.nama ?? PEMAIN[tokoh[i]].nama, sebut = (i) => (i ? namaOrang(i) : 'kamu'), pendek = (i) => (i ? O?.kursi[i]?.nama ?? PEMAIN[tokoh[i]].nama.replace(/^(Tante|Mas|Si) /, '') : 'Kamu'), besar = (t) => t[0].toUpperCase() + t.slice(1), terang = (w) => ['#ff5d8f', '#8a6bff'].includes(w);

// ---------- Tulisan yang melayang di atas papan ----------
function letakkan(el, v) { const [x, y] = panggung.layar(v); el.style.left = `${x}px`; el.style.top = `${y}px`; return x; }
// Penanda dadu ditahan di bawah papan skor, supaya skor lawan tetap terbaca waktu tujuannya di baris belakang.
function letakTanda(el) { const n = +el.dataset.n, v = panggung.atasLapak(n); letakkan(el, v.setY(0.85 + s.kotak[n].tingkat * 0.42)); el.style.top = `${Math.max(parseFloat(el.style.top), (innerWidth >= innerHeight ? 0 : $('skor').getBoundingClientRect().bottom) + 63)}px`; }
// Hanya uang pemilik layar yang melayang. Uang orang lain cukup di papan skor dan daftar kabar, supaya papannya tidak penuh angka.
// Yang datang beruntun dijumlahkan jadi satu angka yang makin besar. kunci: angka mana yang boleh digabung.
const melayang = {};
function angka(v, n, kunci = 'aku') {
  const k = kunci + (n < 0 ? '-' : '+'), lama = melayang[k], sambung = lama?.el.isConnected && performance.now() - lama.sejak < 700, a = sambung ? lama : { el: document.createElement('div'), n: 0 }, { el } = a; clearTimeout(a.jam); melayang[k] = a; a.n += n; a.sejak = performance.now(); el.className = `angka ${n < 0 ? 'kurang' : 'tambah'}${Math.abs(a.n) < 10 ? ' kecil' : Math.abs(a.n) >= 30 ? ' besar' : ''}`; el.textContent = `${a.n < 0 ? '−' : '+'}${rb(Math.abs(a.n))}`;
  if (sambung) { void el.offsetWidth; el.classList.add('sambung'); } else $('awang').append(el); const x = letakkan(el, v); el.style.left = `${jepit(x - el.offsetWidth / 2, 4, innerWidth - el.offsetWidth - 4)}px`;
  // Kalau dekat dengan angka lain, ditumpuk ke bawah supaya semuanya terbaca.
  const l = parseFloat(el.style.left); let y = parseFloat(el.style.top); const lain = [...document.querySelectorAll('.angka')].filter((o) => o !== el && Math.abs(parseFloat(o.style.left) - l) < 64).map((o) => parseFloat(o.style.top)); while (lain.some((o) => Math.abs(o - y) < 25)) y += 26; el.style.top = `${y}px`; a.jam = setTimeout(() => el.remove(), 1100);
}
function balon(v, teks, lama = 1.5, kelas = '') {
  const el = document.createElement('div'); el.className = `balon ${kelas}`; el.textContent = teks; $('awang').append(el); const x = letakkan(el, v), l = el.offsetWidth / 2 + 6, g = jepit(x, l, innerWidth - l); el.style.left = `${g}px`; el.style.setProperty('--geser', `${jepit(x - g, -l + 18, l - 18)}px`); setTimeout(() => el.remove(), (lama * 1000) / Math.max(1, laju.v || 1));
  // Balon yang berdekatan ditumpuk ke atas. top adalah letak ekornya, jadi badannya ada di atas angka itu.
  const w = el.offsetWidth, h = el.offsetHeight, atas = layar === 'main' ? $('ronde').getBoundingClientRect().bottom + 4 : 4, lain = [...document.querySelectorAll('.balon')].filter((o) => o !== el && Math.abs(parseFloat(o.style.left) - g) < (o.offsetWidth + w) / 2 + 2).map((o) => [parseFloat(o.style.top) - o.offsetHeight, parseFloat(o.style.top)]).sort((p, q) => q[0] - p[0]);
  let y = parseFloat(el.style.top); for (const [p, q] of lain) if (y > p - 5 && y - h < q + 5) y = p - 6; el.style.top = `${Math.max(y, atas + h + 9)}px`; return el;
}
const ucap = (i, kapan) => balon(panggung.kepala(i), ucapan(id(i), kapan));
async function toast(judul, teks, { lama = 1.25, garis = '#cf2320', html = '' } = {}) { const t = $('toast'); t.style.setProperty('--w', garis); t.innerHTML = '<h3></h3><p></p>' + html; t.children[0].textContent = judul; t.children[1].textContent = teks; t.children[1].hidden = !teks; t.hidden = true; void t.offsetWidth; t.hidden = false; await tunggu(lama); t.hidden = true; }

// ---------- Papan skor ----------
function buatSkor() { $('skor').innerHTML = s.pemain.map((_, i) => `<div class="${i ? '' : 'kamu'}" style="--w:${warna(i)}"><svg viewBox="0 0 22 16" aria-hidden="true"><path d="M1.5 3.5 6 8l5-7 5 7 4.5-4.5L19 15H3z" fill="#ffc531" stroke="#3a1d2e" stroke-width="1.5" stroke-linejoin="round"/></svg><img src="${panggung.gambar.muka[tokoh[i]]}" alt=""><span><em>${pendek(i)}</em><b></b></span></div>`).join(''); uang = s.pemain.map((p) => p.uang); s.pemain.forEach((_, i) => tulisUang(i)); }
function tulisUang(i, arah = 0) { const el = $('skor').children[i]; el.querySelector('b').innerHTML = `${String(uang[i]).replace('-', '−')}<i>rb</i>`; el.classList.toggle('minus', uang[i] < 0); if (arah) { el.classList.remove('naik', 'turun'); void el.offsetWidth; el.classList.add(arah > 0 ? 'naik' : 'turun'); } }
function ubahUang(i, n) { uang[i] += n; selisih[i] += n; tulisUang(i, n); const b = $('kabar')?.children[i]?.querySelector('b'); if (b) { b.textContent = selisih[i] ? `${selisih[i] < 0 ? '−' : '+'}${rb(Math.abs(selisih[i]))}` : ''; b.className = selisih[i] < 0 ? 'kurang' : 'tambah'; } }
// Memindahkan uang satu kejadian. di: tempat angkanya muncul kalau pemilik layar yang menerima, misalnya di atas lapaknya.
function pindahUang(e, di = null) { if (e.dari !== null) { ubahUang(e.dari, -e.n); if (!e.dari) angka(panggung.kepala(0), -e.n); } if (e.ke !== null) { ubahUang(e.ke, e.n); if (!e.ke) angka(di ?? panggung.kepala(0), e.n, di ? `kotak${e.kotak}` : 'aku'); } }
let permenLama = 0;
function tulisPermen() { const n = s.pemain[0].permen, P = s.A.permen, el = $('permen'); $('jumlahPermen').textContent = `${Math.min(n, P)} dari ${P}`; el.classList.toggle('penuh', n >= P); if (n !== permenLama) { el.classList.remove('baru'); void el.offsetWidth; if (n > permenLama) el.classList.add('baru'); permenLama = n; } }
function tulisRonde() {
  $('ronde').textContent = `Ronde ${s.ronde} dari ${s.A.ronde}`; tulisPermen();
  const W = $('tali').clientWidth || innerWidth, y = (x) => 4 + 26 * (x / W) * (1 - x / W) * 2, A = s.A.ronde; let g = `<path d="M0 4 Q${W / 2} 30 ${W} 4" fill="none" stroke="#fff1d6" stroke-opacity=".5" stroke-width="2"/>`; const a = 104, b = W - 58;
  for (let i = 0; i < A; i++) { const x = a + ((i + 0.5) / A) * (b - a), hidup = i >= s.ronde - 1, w = !hidup ? '#33545a' : i >= A - s.A.ramai ? '#ff5d6c' : '#ffd23c', Y = y(x) + 7; g += `${hidup ? `<circle cx="${x}" cy="${Y}" r="9" fill="${w}" opacity=".25"/>` : ''}<rect x="${x - 2}" y="${Y - 7}" width="4" height="4" rx="1" fill="#0b2830"/><circle cx="${x}" cy="${Y}" r="${i === s.ronde - 1 ? 5.5 : 4.2}" fill="${w}"/>`; } $('tali').setAttribute('viewBox', `0 0 ${W} 44`); $('tali').innerHTML = g;
}

// ---------- Papan mengikuti keadaan permainan ----------
function tulisKotak(n) { if (PAPAN[n].jenis !== 'lapak') return panggung.tulis(n); const k = s.kotak[n], w = k.milik === null ? null : warna(k.milik); panggung.tulis(n, { warna: w, terang: terang(w), teks: k.tutup ? 'tutup' : rb(k.milik === null ? biayaNaik(s, n) : hargaJajan(s, n)) }); }
async function selaras() {
  if (s.pemain.some((p, i) => p.uang !== uang[i])) console.warn(`Uang di layar ${uang} tidak sama dengan aturan ${s.pemain.map((p) => p.uang)} di ronde ${s.ronde}`);
  const tunda = []; PAPAN.forEach((p, n) => { if (p.jenis === 'lapak') { const k = s.kotak[n]; if (!k.tutup) { tunda.push(panggung.balik(n)); panggung.lapak(n, k.tingkat, k.milik === null ? '#ffffff' : warna(k.milik)); } } tulisKotak(n); }); panggung.viral(s.viral); uang = s.pemain.map((p) => p.uang); s.pemain.forEach((_, i) => tulisUang(i));
  const k = s.pemain.map((_, i) => kekayaan(s, i)), atas = Math.max(...k); [...$('skor').children].forEach((el, i) => el.classList.toggle('unggul', k[i] === atas && s.kotak.some((x) => x.tingkat))); tulisPermen(); await Promise.all(tunda);
}
const suasanaKini = () => { panggung.suasana(s.hujan ? 'hujan' : jamRamai(s) ? 'ramai' : 'biasa'); suara.gaya(jamRamai(s) ? 'ramai' : 'biasa'); };

// ---------- Panel bawah ----------
let mundur = null;
function panel(judul, ket, html, detik = 0) { $('panel').classList.remove('terkirim'); $('perintah').textContent = judul; $('perintah').hidden = !judul; $('ket').textContent = ket; $('ket').hidden = !judul; $('isi').innerHTML = html; $('waktu').hidden = !judul; $('waktu').className = detik ? '' : 'mati'; $('waktu').firstChild.style.transform = ''; mundur = null; }
// Menunggu pemain memilih. Kalau waktunya habis, pilihan "habis" dipakai.
// Di meja online, hasilnya null kalau server keburu memilihkan.
function tungguPilihan(pasang, detik, habis) { waktuHabis = false; if (O?.antrean.length) return Promise.resolve(null); return new Promise((ok) => { const beres = (v) => { mundur = null; batalPilih = null; suara.main('ketuk'); if (!waktuHabis) rasa('ketuk', { aku: true }); ok(v); }; batalPilih = () => { mundur = null; batalPilih = null; ok(null); }; if (detik) mundur = { t: detik, total: detik, habis: () => { waktuHabis = true; beres(habis()); } }; pasang(beres); siapkanFokus(); }); }
// Yang memakai papan ketik langsung berada di pilihan pertama.
const siapkanFokus = () => { if ($('lembar').hidden) $('isi').querySelector('button')?.focus({ preventScroll: true }); };
// Kartu yang dipilih menonjol sebentar, supaya jelas ketukannya kena.
async function tonjolkan(b) { if (!b) return; [...b.parentElement.children].forEach((x) => x.classList.add(x === b ? 'dipilih' : 'ditinggal')); await tunggu(0.14); }
const LAMA = { pilih: 15, bebas: 20, suit: 10, razia: 14 }, batas = (jenis) => (O ? O.detik[jenis] : pakaiWaktu && !(sudahMain === 0 && s.ronde <= 2) ? LAMA[jenis] : 0);
function kabarBaru() { selisih = s.pemain.map(() => 0); panel('', '', `<ul id="kabar">${s.pemain.map((_, i) => `<li style="--w:${warna(i)}"><img src="${panggung.gambar.muka[tokoh[i]]}" alt=""><span></span><b></b></li>`).join('')}</ul><button id="cepat" type="button" aria-pressed="${cepat}"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M2 4l8 6-8 6zM10 4l8 6-8 6z"/></svg>Percepat</button>`); $('cepat').onclick = () => { cepat = !cepat; simpan.set('cepat', cepat ? '1' : '0'); aturLaju(); $('cepat').setAttribute('aria-pressed', cepat); suara.main('ketuk'); }; }
const kabar = (i, teks) => { const el = $('kabar')?.children[i]?.querySelector('span'); if (el) el.textContent = i ? `${pendek(i)} ${teks}` : `Kamu ${teks}`; };

// Apa yang terjadi kalau pemain berhenti di kotak n.
function rincian(n, jalanKaki = true) {
  const p = s.pemain[0], P = PAPAN[n], k = s.kotak[n], kecil = [], r = { nama: P.nama, teks: '', uang: '', bayar: false, warna: '#cf2320', kecil };
  if (P.jenis === 'lapak') {
    const biaya = biayaNaik(s, n), kurang = p.uang < biaya; r.warna = k.milik === null ? '#c98a52' : warna(k.milik);
    if (k.milik === null) Object.assign(r, { teks: kurang ? 'Uangmu belum cukup' : 'Buka lapak', uang: rb(biaya), warna: kurang ? '#c98a52' : warna(0) });
    else if (k.milik === 0) Object.assign(r, k.tingkat > 2 ? { teks: 'Kiosmu sendiri', uang: 'gratis' } : { teks: kurang ? 'Uangmu belum cukup' : `Naik jadi ${TINGKAT[k.tingkat + 1]}`, uang: rb(biaya) });
    else if (k.tutup) Object.assign(r, { teks: `Lapak ${pendek(k.milik)} lagi tutup`, uang: 'gratis' });
    else if (p.permen >= s.A.permen) Object.assign(r, { teks: `Jajan di ${sebut(k.milik)}`, uang: `${s.A.permen} permen` });
    else Object.assign(r, { teks: `Jajan di ${sebut(k.milik)}`, uang: rb(hargaJajan(s, n)), bayar: true });
  } else Object.assign(r, { gapura: { teks: 'Satu lapak naik kelas', uang: 'gratis' }, parkir: { teks: 'Bayar waktu pergi', uang: rb(s.A.parkir), bayar: true }, arisan: { teks: 'Satu orang dapat', uang: rb(s.A.arisan * s.pemain.length) }, bianglala: { teks: 'Ronde depan bebas', uang: 'pilih kotak' }, kejutan: { teks: 'Isinya rahasia', uang: '?' } }[P.jenis]);
  if (P.jenis === 'arisan') kecil.push(`Semua setor ${rb(s.A.arisan)}`); const jajan = jalanKaki ? dilewati(p.di, n).reduce((j, x) => j + hargaLewat(s, 0, x), 0) : 0, parkir = p.parkir ? s.A.parkir : 0;
  if (jajan || parkir) kecil.push(`+${rb(jajan + parkir)} ${jajan && parkir ? 'jajan, parkir' : jajan ? 'jajan di jalan' : 'parkir'}`); if (jalanKaki && n < p.di && n && milik(s, 0).some((x) => s.kotak[x].tingkat < 3)) kecil.push('Gapura: naik kelas'); return r;
}
const kartu = (n, r, kepala = '', tag = 'button', lain = '') => `<${tag} class="spanduk${r.nama.length > 9 ? ' panjang' : ''}" ${tag === 'button' ? 'type="button"' : ''} ${lain} style="--w:${r.warna}"><strong>${r.nama}</strong>${kepala}<p>${r.teks}</p><div class="uang${r.bayar ? ' bayar' : ''}">${r.uang}</div>${r.kecil.slice(0, 2).map((x) => `<small>${x}</small>`).join('')}${PAPAN[n].jenis === 'lapak' ? `<img src="${panggung.gambar.makanan[r.nama]}" alt="">` : ''}</${tag}>`;

// Dadunya dilempar dari bawah, memantul di kartunya, lalu menunjukkan angka yang sudah ditentukan aturan.
// Janjinya selesai di sentuhan pertama kedua dadu, jadi pemain bisa memilih tanpa menunggu pantulannya habis.
const JATUH = 120, isiDadu = (el, n) => { el.innerHTML = dadu(n).replace(/<\/?svg[^>]*>/g, ''); el.setAttribute('aria-label', `Dadu ${n}`); };
function lemparDadu(els, d) {
  suara.main('dadu'); return Promise.all(els.map((el, x) => new Promise((ok) => {
    const L = lintasan({ naik: 180, turun: -JATUH, lama: 0.34 + x * 0.07, pantul: 0.46, kali: 2 }), arah = x ? -1 : 1; let ganti = -1;
    void luncur(L, (t) => { const sisa = 1 - L.maju(t, 0.1), k = Math.floor(t * 18); el.style.transform = `translate(${arah * 64 * sisa}px,${JATUH - L.tinggi(t)}px) rotate(${-arah * 560 * sisa}deg) scale(${1 + sisa * 0.35})`; if (t < L.sentuh[0] && k !== ganti) { ganti = k; isiDadu(el, 1 + Math.floor(Math.random() * 6)); } }, (ke) => { suara.main('tok', 0, 1 - ke * 0.4); if (!ke) { isiDadu(el, d[x]); if (x) rasa('dadu', { aku: true }); ok(); } }).then(() => { el.style.transform = ''; });
  })));
}
// Muka orang yang dadunya juga bisa sampai di lapak kosong itu.
const mukaSaing = (d) => (d.length ? `<span class="saing" role="img" aria-label="${gabung(d.map(pendek))} juga bisa ke sini">${d.map((i) => `<img src="${panggung.gambar.muka[tokoh[i]]}" alt="" style="--w:${warna(i)}">`).join('')}</span>` : '');
async function pilihDadu() {
  const d = s.dadu[0], ke = [0, 1].map((x) => tujuan(s, 0, { dadu: x })), saing = ke.map((n) => (s.pemain[0].uang >= biayaNaik(s, n) ? pesaing(s, 0, n) : [])), jelaskan = !saingDijelaskan && s.ronde > 1 && saing.some((x) => x.length); saingDijelaskan ||= jelaskan;
  panel('Pilih satu dadu', petunjuk(s, sudahMain === 0, jelaskan), `<div class="pilihan kocok">${ke.map((n, x) => kartu(n, rincian(n), dadu(d[x], 34) + mukaSaing(saing[x]), 'button', `data-dadu="${x}"`)).join('')}</div>`, batas('pilih')); panggung.tunjuk(true);
  await lemparDadu([...$('isi').querySelectorAll('.dadu')], d); $('isi').firstChild.classList.remove('kocok');
  panggung.tandai(ke.map((n, x) => [n, x ? '#ffc531' : '#fff1d6'])); const tanda = ke.map((n, x) => { const el = document.createElement('div'); el.className = 'tanda'; el.innerHTML = dadu(d[x], 30); $('awang').append(el); el.dataset.n = n; letakTanda(el); return el; });
  pilihKotak = infoKotak; const hasil = await tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres({ dadu: +b.dataset.dadu }); }), batas('pilih'), () => { toast('Waktu habis', 'Dadunya dipilihkan.', { lama: 0.9 }); return pikirkan(pandangan(s), 0, { jeli: 1 }, Math.random); });
  pilihKotak = null; infoLama?.remove(); panggung.tunjuk(false); tanda.forEach((el) => el.remove()); panggung.tandai(hasil ? [[ke[hasil.dadu], warna(0)]] : []); if (hasil) await tonjolkan($('isi').querySelector(`[data-dadu="${hasil.dadu}"]`)); return hasil;
}
let infoLama = null;
function infoKotak(n) { infoLama?.remove(); const P = PAPAN[n], k = s.kotak[n]; suara.main('ketuk'); if (k.tingkat) panggung.sentil(n, 0.8); const teks = P.jenis !== 'lapak' ? `${P.nama}. ${{ gapura: 'Lewat sini, satu lapakmu naik kelas gratis.', parkir: `Waktu pergi, bayar ${rb(s.A.parkir)}.`, arisan: `Semua setor ${rb(s.A.arisan)}, satu orang dapat semuanya.`, bianglala: 'Ronde berikutnya bebas pilih kotak.', kejutan: 'Isinya bisa untung, bisa buntung.' }[P.jenis]}` : k.milik === null ? `${P.nama}, belum ada yang punya. Buka lapak ${rb(biayaNaik(s, n))}.` : `${besar(TINGKAT[k.tingkat])} ${P.nama} punya ${sebut(k.milik)}. Berhenti ${rb(hargaJajan(s, n))}, lewat ${rb(Math.round(hargaJajan(s, n) * s.A.lewat))}.`; infoLama = balon(panggung.atasLapak(n), teks, 3.2, 'info'); }

async function pilihBebas() {
  let n = pikirkan(pandangan(s), 0, { jeli: 1 }, Math.random).ke; const gambarkan = (beres) => { panggung.tandai([[n, '#ffc531']]); $('isi').innerHTML = `<div id="bebas">${kartu(n, rincian(n, false), '', 'div')}<button class="utama" type="button">Ke sini</button></div>`; $('isi').querySelector('.utama').onclick = () => beres({ ke: n }); };
  panel('Mau ke mana?', 'Turun dari bianglala. Ketuk kotak mana saja di papan.', '', batas('bebas')); panggung.tunjuk(true); const hasil = await tungguPilihan((beres) => { gambarkan(beres); pilihKotak = (x) => { n = x; suara.main('ketuk'); gambarkan(beres); }; }, batas('bebas'), () => ({ ke: n })); pilihKotak = null; panggung.tunjuk(false); panggung.tandai(hasil ? [[n, warna(0)]] : []); return hasil;
}
async function pilihSuit(r) {
  const lawan = r.siapa.filter((i) => i).map(sebut).join(' dan '); panggung.tandai([[r.kotak, '#ffc531']]); panel(`Rebutan ${nama(r.kotak)}!`, `Suit lawan ${lawan}. Yang menang buka lapak.`, `<div class="tiga">${Object.entries(SUIT).map(([k, [n, t]]) => `<button class="spanduk" type="button" data-suit="${k}" style="--w:${warna(0)}"><img src="${panggung.gambar.suit[k]}" alt=""><strong>${n}</strong><small>${t}</small></button>`).join('')}</div>`, batas('suit'));
  suara.main('suit'); const hasil = await tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres(b.dataset.suit); }), batas('suit'), () => 'gajah'); panggung.tandai([]); if (hasil) await tonjolkan($('isi').querySelector(`[data-suit="${hasil}"]`)); return hasil;
}
async function pilihRazia() {
  const punya = milik(s, 0), t = s.razia.terlihat; if (!punya.length) { panel('Razia!', 'Kamu belum punya lapak, jadi tenang saja.', '', 0); await tunggu(1.4); return 'nekat'; }
  const depan = punya.filter((n) => sisi(n) === t), untung = Math.max(...[0, 1, 2, 3].filter((x) => x !== t).map((x) => punya.filter((n) => ![x, t].includes(sisi(n))).reduce((j, n) => j + Math.round(hargaJajan(s, n) * s.A.borong), 0))), tebus = (d) => d.reduce((j, n) => j + Math.round(nilaiLapak(s, n) * s.A.tebus), 0), kios = punya.filter((n) => s.kotak[n].tingkat === 3), bongkar = punya.filter((n) => s.kotak[n].tingkat === 2).length * s.A.bongkar;
  const kabur = kios.length === punya.length ? 'Kios tidak bisa dibawa lari. Kalau didatangi, tetap harus menebus.' : `${bongkar ? `Bayar <b>${rb(bongkar)}</b> bongkar tenda, lalu tutup` : 'Lapakmu tutup'} satu ronde.${kios.length ? ' Kios tetap di tempat.' : ''}`, tetap = depan.length ? `${untung ? `Dapat sampai <b>${rb(untung)}</b>, tapi pasti` : 'Pasti'} menebus <b>${rb(tebus(depan))}</b> di sisi ${DEPAN[t]}.` : `Dapat sampai <b>${rb(untung)}</b>. Kalau didatangi, harus menebus.`;
  panel('Razia!', `Truk ke sisi ${DEPAN[t]}, lalu ke satu sisi rahasia.`, `<div class="pilihan"><button class="spanduk dua hijau" type="button" data-p="kabur" style="--w:#19a99b"><strong>Kabur</strong><p>${kabur}</p></button><button class="spanduk dua" type="button" data-p="nekat" style="--w:#e2342d"><strong>Tetap jualan</strong><p>${tetap}</p></button></div>`, batas('razia'));
  const hasil = await tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres(b.dataset.p); }), batas('razia'), () => 'kabur'); if (hasil) await tonjolkan($('isi').querySelector(`[data-p="${hasil}"]`)); return hasil;
}
const tanyaAku = () => { if (s.tahap === 'pilih') return s.pemain[0].bebas ? pilihBebas() : pilihDadu(); if (s.tahap === 'razia') return pilihRazia(); const r = s.suit.find((x) => x.siapa.includes(0)); return r ? pilihSuit(r) : null; };
async function kumpulkan() { const v = pandangan(s), bot = s.pemain.map((_, i) => (i ? pikirkan(v, i, SIFAT[id(i)], Math.random) : null)); bot[0] = await tanyaAku(); return bot; }

// ---------- Memutar kejadian ----------
const naikKelas = async (e, ket) => {
  kabar(e.siapa, ket || (e.tingkat > 1 ? `naikkan ${nama(e.kotak)} jadi ${TINGKAT[e.tingkat]}` : `buka lapak ${nama(e.kotak)}`)); if (Math.random() < 0.45) ucap(e.siapa, 'lapak'); panggung.gembira(e.siapa);
  await panggung.lapak(e.kotak, e.tingkat, warna(e.siapa), { muncul: true, tiba: () => { suara.main(e.tingkat > 1 ? 'naik' : 'lapak'); rasa(['', 'bangun', 'naik', 'kios'][e.tingkat], { aku: !e.siapa }); tulisKotak(e.kotak); } });
};
async function putarJalan(ev) {
  const per = s.pemain.map(() => ({ lewat: {}, jumlah: 0 })); let i = 0;
  for (; i < ev.length; i++) { const e = ev[i], x = e.dari ?? e.ke ?? e.siapa; if (e.e === 'uang' && e.sebab === 'parkir') per[x].parkir = e; else if (e.e === 'jalan') per[e.siapa].jalan = e; else if (e.e === 'uang' && e.sebab === 'lewat') per[x].lewat[e.kotak] = e; else if (e.e === 'uang' && e.sebab === 'gapura') per[x].gapura = e; else if (e.e === 'lapak' && e.gratis) per[e.siapa].gapura = e; else break; }
  per.forEach((p, x) => { kabar(x, p.jalan.terbang ? `turun dari bianglala ke ${nama(p.jalan.ke)}` : `jalan ke ${nama(p.jalan.ke)}`); if (p.parkir) { pindahUang(p.parkir); suara.main('peluit'); } }); if (per.some((p) => p.jalan.terbang)) suara.main('terbang'); const tunda = []; let panggil = 0;
  await panggung.jalan(per.map((p, siapa) => ({ siapa, dari: p.jalan.dari, ke: p.jalan.ke, terbang: p.jalan.terbang })), (x, n, terakhir) => {
    if (!x || terakhir) suara.main('langkah'); if (terakhir && per[x].jalan.terbang) rasa('mendarat', { aku: !x }); const l = !terakhir && per[x].lewat[n]; if (l) { pindahUang(l, panggung.atasLapak(n)); panggung.sentil(n, 0.7, x % 2 ? 1 : -1); panggung.koin(panggung.kepala(x), panggung.atasLapak(n), 2, 0.35, (i) => { if (!i) suara.main('koin'); }); if (panggil < 2 && (!x || Math.random() < 0.3)) { panggil++; balon(panggung.atasLapak(n), panggilan(), 1.1); } }
    if (n === 0 && per[x].gapura) { const g = per[x].gapura; if (g.e === 'uang') { pindahUang(g); kabar(x, 'lewat Gapura, dapat uang'); } else tunda.push(naikKelas(g, `lewat Gapura, ${nama(g.kotak)} jadi ${TINGKAT[g.tingkat]}`)); } }); panggung.tandai([]); await Promise.all(tunda); return i;
}
// Uangnya berpindah koin demi koin: yang bayar langsung berkurang, yang menerima bertambah tiap ada koin yang sampai.
async function jajan(e) {
  const n = e.kotak, mahal = e.n >= 30, banyak = jepit(Math.round(e.n / 6), 3, 12), bagian = Math.floor(e.n / banyak); let sisa = e.n, sampai = 0; suara.main('bayar'); kabar(e.dari, `jajan di ${nama(n)} punya ${e.ke ? pendek(e.ke) : 'kamu'}`); if (mahal || Math.random() < 0.3) ucap(e.dari, 'bayar');
  ubahUang(e.dari, -e.n); if (!e.dari) { angka(panggung.kepala(0), -e.n); rasa(mahal ? 'mahal' : 'jajan', { aku: true }); }
  await Promise.all([tunggu(0.75), panggung.koin(panggung.kepala(e.dari), panggung.atasLapak(n), banyak, 0.45, () => { const b = ++sampai === banyak ? sisa : bagian; sisa -= b; ubahUang(e.ke, b); panggung.tekan(n, 0.4); if (sampai % 2) suara.main('koin'); if (!e.ke) { angka(panggung.atasLapak(n), b, `kotak${n}`); if (sampai === 1) rasa('untung', { aku: true }); } })]);
}
async function putar(ev) {
  let i = 0; const tunda = []; if (ev.some((e) => e.e === 'jalan')) i = await putarJalan(ev);
  while (i < ev.length) {
    const e = ev[i];
    if (e.e === 'tutup' || e.e === 'permen' || (e.e === 'uang' && e.sebab === 'jajan')) { const kumpul = []; for (; i < ev.length; i++) { const x = ev[i]; if (x.e === 'uang' && x.sebab === 'jajan') kumpul.push(jajan(x)); else if (x.e === 'tutup') { kabar(x.siapa, `mau jajan, tapi ${nama(x.kotak)} tutup`); kumpul.push(tunggu(0.4)); } else if (x.e === 'permen') { if (x.pakai) { kabar(x.siapa, `jajan di ${nama(x.kotak)} pakai permen`); suara.main('kejutan'); balon(panggung.kepala(x.siapa), 'Bayar pakai permen, ya!'); kumpul.push(tunggu(0.8)); } } else break; } await Promise.all(kumpul); continue; }
    if (e.e === 'uang' && e.sebab === 'lapak') { pindahUang(e); tunda.push(naikKelas(ev[i + 1])); i += 2; await tunggu(0.22); continue; }
    if (e.e === 'uang' && e.sebab === 'omzet') { await Promise.all(tunda.splice(0)); suara.main('koin'); for (; ev[i]?.sebab === 'omzet'; i++) { const x = ev[i]; pindahUang(x); for (const n of milik(s, x.ke)) if (!s.kotak[n].tutup) { panggung.tekan(n, 0.35); panggung.koin(panggung.atasLapak(n).setY(0.9), panggung.atasLapak(n).setY(1.9), 1, 0.45); } } await tunggu(0.6); continue; }
    if (e.e === 'uang' && e.sebab === 'arisan') { let n = i; while (ev[n].e !== 'arisan') n++; const w = ev[n].menang; suara.main('kejutan'); toast('Arisan!', `Semua setor ${rb(s.A.arisan)}. Yang dapat ${w ? sebut(w) : 'kamu'}!`, { garis: '#ff5d8f', lama: 1.5 }); await tunggu(0.5); for (; i < n; i++) { pindahUang(ev[i]); panggung.koin(panggung.kepala(ev[i].dari), panggung.kepala(w), 3, 0.6, (k) => { if (!k) suara.main('koin'); }); } i++; if (!w) rasa('untung', { aku: true }); panggung.gembira(w); kabar(e.ke, 'dapat arisan'); await tunggu(1.1); continue; }
    if (e.e === 'kejutan') { suara.main(e.jenis === 'hujan' ? 'hujan' : 'kejutan'); const [judul, t] = KEJUTAN[e.jenis], v = e.jenis === 'viral' ? ev[i + 1].kotak : null; kabar(e.siapa, { hujan: 'membawa hujan', viral: `punya ${v === null ? '' : nama(v)} yang mendadak viral`, thr: 'dapat THR', kondangan: 'diundang kondangan', bocor: 'kena ban bocor' }[e.jenis]); const T = toast(judul, v === null ? t : `Ronde depan, harga ${nama(v)} tiga kali lipat.`, { garis: '#8a3df0', lama: 1.5 }); panggung.serpih(panggung.kepala(e.siapa), ['#a860ff', '#ffd23c', '#fff1d6'], 14); i++; await tunggu(0.45); for (; ['viral'].includes(ev[i]?.e) || ['thr', 'kondangan', 'bocor'].includes(ev[i]?.sebab); i++) if (ev[i].e === 'uang') { pindahUang(ev[i]); if (ev[i].dari !== null && ev[i].ke !== null) panggung.koin(panggung.kepala(ev[i].dari), panggung.kepala(ev[i].ke), 2); } await T; continue; }
    if (e.e === 'kurang') kabar(e.siapa, `belum sanggup ${s.kotak[e.kotak].milik === e.siapa ? 'menaikkan' : 'buka'} ${nama(e.kotak)}`);
    if (e.e === 'bianglala') { kabar(e.siapa, 'naik bianglala, ronde depan bebas ke mana saja'); suara.main('terbang'); }
    if (e.e === 'suitSelesai') { await adu(e); } if (e.e === 'ronde' || e.e === 'sirene' || e.e === 'selesai') break; i++;
  }
  await Promise.all(tunda);
}
// Kalau pemilik layar ikut suit, tangannya diayun tiga kali dulu baru dibuka.
async function adu(e) {
  const ikut = e.siapa.includes(0), petak = (isi) => `<div class="adu">${e.siapa.map((x, n) => isi(x, e.pilihan[n])).join('')}</div>`; suara.main('suit');
  if (ikut) await toast('Suit!', '', { html: petak((x) => `<div class="ayun" style="--d:${0.2 / Math.max(1, laju.v || 1)}s"><img src="${muka(tokoh[x])}" alt="">${pendek(x)}</div>`), garis: '#cf2320', lama: 0.6 });
  e.siapa.forEach((x) => kabar(x, x === e.menang ? `menang suit rebutan ${nama(e.kotak)}` : `kalah suit rebutan ${nama(e.kotak)}`)); if (ikut) { rasa(e.menang ? 'kalahSuit' : 'menangSuit', { aku: true }); suara.main(e.menang ? 'bayar' : 'kejutan'); }
  await toast(`${e.menang ? besar(sebut(e.menang)) : 'Kamu'} menang!`, e.undian ? `Seri, jadi ${nama(e.kotak)} diundi.` : `Rebutan ${nama(e.kotak)}.`, { html: petak((x, p) => `<div class="${x === e.menang ? 'menang' : 'kalah'}"><img src="${panggung.gambar.suit[p]}" alt="${SUIT[p][0]}">${pendek(x)}</div>`), garis: warna(e.menang), lama: ikut ? 1.3 : 1.15 });
}

async function siapkanRazia(terlihat) { document.body.classList.add('razia'); suara.gaya('razia'); suara.sirene(true); panggung.suasana('razia'); panel('Razia!', `Truk ke sisi ${DEPAN[terlihat]}, lalu ke satu sisi rahasia.`, ''); panggung.lihat('razia', 0.7); await panggung.trukDatang(terlihat); suara.main('truk'); rasa('truk', { aku: true }); suara.main('peluit', 0.15); panggung.tandai(PAPAN.map((p, n) => n).filter((n) => sisi(n) === terlihat && s.kotak[n].tingkat).map((n) => [n, '#ff3b4e'])); }
async function putarRazia(ev) {
  const { kena, pilihan } = ev[0], isi = ev.slice(1).filter((e) => !['ronde', 'selesai'].includes(e.e)), punya = s.pemain.map((_, i) => isi.some((e) => e.siapa === i || e.dari === i || e.ke === i)); panggung.tandai([]);
  s.pemain.forEach((_, i) => { if (!punya[i]) return kabar(i, 'tidak punya lapak, jadi aman'); kabar(i, pilihan[i] === 'kabur' ? 'kabur' : 'tetap jualan'); ucap(i, pilihan[i]); }); const lari = isi.filter((e) => e.e === 'kabur'); if (lari.length) suara.main('kabur');
  for (const e of isi) if (e.sebab === 'bongkar') pindahUang(e); await Promise.all([tunggu(1), ...lari.map((e) => panggung.kabur(e.kotak))]); lari.forEach((e) => tulisKotak(e.kotak));
  for (const [urut, sisiKena] of kena.entries()) {
    if (urut) { await panggung.trukPindah(sisiKena); suara.main('truk'); rasa('truk', { aku: true }); suara.main('peluit', 0.15); } const di = isi.filter((e) => (e.sebab === 'tebus' || e.e === 'disita') && sisi(e.kotak) === sisiKena); if (!di.length) { await tunggu(0.35); continue; } suara.main('kena'); const sudah = new Set();
    await Promise.all(di.map(async (e) => { const i = e.siapa ?? e.dari; if (!sudah.has(i)) { sudah.add(i); ucap(i, 'kena'); } if (e.e === 'disita') { kabar(i, `kehilangan lapak ${nama(e.kotak)}`); await panggung.angkut(e.kotak, () => { suara.main('sita'); rasa('sita', { aku: !i }); }); tulisKotak(e.kotak); } else { kabar(i, `menebus ${nama(e.kotak)}`); pindahUang(e); panggung.sentil(e.kotak, 1.8); if (!i) rasa('tebus', { aku: true }); await panggung.koin(panggung.kepala(i), panggung.atasTruk(), 5, 0.6, (k) => { if (!k) suara.main('koin'); }); } })); await tunggu(0.35);
  }
  suara.sirene(false); panggung.trukPergi(); document.body.classList.remove('razia'); const borong = isi.filter((e) => e.sebab === 'borong'); if (borong.length) { suara.main('koin'); const sudah = new Set(); if (borong.some((e) => !e.ke)) rasa('untung', { aku: true }); for (const e of borong) { pindahUang(e, panggung.atasLapak(e.kotak)); panggung.tekan(e.kotak, 0.9); if (!e.ke) panggung.serpih(panggung.atasLapak(e.kotak), ['#ffd23c', '#7be8b0', '#fff1d6'], 8); suara.main('koin', 0.12 * sudah.size); panggung.koin(panggung.titik(0, 0.6, 0.6), panggung.atasLapak(e.kotak), jepit(Math.round(e.n / 6), 2, 6), 0.6); if (!sudah.has(e.ke)) { sudah.add(e.ke); ucap(e.ke, 'lolos'); kabar(e.ke, 'diborong pembeli'); } } await tunggu(1.1); }
  await panggung.lihat('papan', 0.7); suasanaKini();
}

// ---------- Satu permainan penuh ----------
// awal: keadaan dari server, dipakai saat mulai atau menyusul permainan di meja online.
async function main(benih, awal = null) {
  hentikan(); jeda = false; mundur = null; pilihKotak = null; batalPilih = null; tokoh = O ? [0, 1, 2, 3].map((i) => (O.aku + i) % 4) : [aku, ...[0, 1, 2, 3].filter((x) => x !== aku)]; s = awal ?? mulai({ benih }); selisih = s.pemain.map(() => 0); $('awang').textContent = ''; $('toast').hidden = true; document.body.classList.remove('razia'); $('infoPermen').hidden = true; permenLama = s.pemain[0].permen;
  suara.sirene(false); panggung.trukHilang(); panggung.rapikan(); panggung.tandai([]);
  panggung.pesta(false); panggung.pajang([]); panggung.pasangPemain(tokoh, s.pemain.map((p) => p.di)); buatSkor(); tulisRonde(); panel('', '', ''); tampil('main'); if (awal) s.kotak.forEach((k, n) => { if (k.tutup) { panggung.lapak(n, k.tingkat, warna(k.milik)); panggung.sembunyikan(n); } }); selaras(); suasanaKini(); suara.musik(true); panggung.lihat('papan', 1); await tunggu(0.7);
  if (s.ronde === 1 && s.tahap === 'pilih') await toast('Pasar dibuka!', `Yang paling kaya setelah ${s.A.ronde} ronde menang.`, { lama: 1.5 }); if (s.tahap === 'razia') await siapkanRazia(s.razia.terlihat);
  while (s.tahap !== 'selesai') {
    const tahap = s.tahap, ev = O ? await giliranJauh() : lakukan(s, await kumpulkan()); if (tahap !== 'suit' || !$('kabar')) kabarBaru(); if (tahap === 'razia') await putarRazia(ev); else await putar(ev); await selaras();
    const e = ev.at(-1); if (e.e === 'sirene') await siapkanRazia(e.terlihat); if (e.e === 'ronde') { await tunggu(0.35); tulisRonde(); suasanaKini(); if (e.ke === s.A.ronde - s.A.ramai + 1) { suara.main('naik'); await toast('Jam ramai!', 'Dua ronde terakhir, semua harga dobel.', { lama: 1.5 }); } }
  }
  await tunggu(0.6); hasil();
}
function hasil() {
  const k = s.pemain.map((_, i) => kekayaan(s, i)), urut = [...k.keys()].sort((a, b) => k[b] - k[a]), menang = s.juara.includes(0); sudahMain++; simpan.set('main', sudahMain); suara.musik(false); $('juara').textContent = 'Siapa sultannya?'; $('lagi').textContent = O ? 'Main lagi bareng' : 'Main lagi'; $('gantiTokoh').textContent = O ? 'Keluar dari meja' : 'Ganti tokoh';
  $('peringkat').innerHTML = urut.map((i) => { const nilai = k[i] - s.pemain[i].uang; return `<li class="nanti${i ? '' : ' kamu'}" style="--w:${warna(i)}"><img src="${panggung.gambar.muka[tokoh[i]]}" alt=""><span>${i ? namaOrang(i) : 'Kamu'}<small>${s.pemain[i].uang < 0 ? `Kasbon ${rb(-s.pemain[i].uang)}` : `Uang ${rb(s.pemain[i].uang)}`}, lapak ${rb(nilai)}</small></span><b>${rb(k[i]).replace('-', '−')}</b></li>`; }).join('');
  panggung.rapikan(); panggung.tampilkanPapan(false); panggung.pajang(tokoh); panggung.pesta(false); panggung.suasana('biasa'); panggung.viral(null); contohPapan(); $('awang').textContent = ''; tampil('hasil'); $('lagi').focus({ preventScroll: true }); void umumkan(urut, k, menang);
}
// Pemenangnya diumumkan dari urutan bawah. Tombolnya bisa ditekan kapan saja, dan mengetuk layar mempercepat hitungannya.
async function umumkan(urut, k, menang) {
  const baris = [...$('peringkat').children], tulis = (el, n) => { el.querySelector('b').textContent = rb(Math.round(n)).replace('-', '−'); }; await tunggu(0.35);
  for (let n = 3; n >= 0; n--) {
    const el = baris[n], akhir = k[urut[n]]; if (!n) { suara.main('genderang'); await tunggu(0.5); } el.classList.remove('nanti'); let detak = -1; await gerak(n ? 0.42 : 0.6, (x) => { tulis(el, akhir * x); const d = Math.floor(x * 5); if (d !== detak) { detak = d; suara.main('koin'); } }, lekas); tulis(el, akhir); if (n) await tunggu(0.1);
  }
  $('juara').textContent = menang ? (s.juara.length > 1 ? 'Seri! Sultannya berdua' : 'Kamu sultan kaki lima!') : `${namaOrang(urut[0])} jadi sultan`; baris[0].classList.add('juara'); aturLaju(); suara.main(menang ? 'menang' : 'kalah'); rasa('juara', { aku: menang });
  panggung.pajang(urut.map((i) => tokoh[i])); panggung.pesta(true); panggung.suasana('sorot'); await tunggu(0.6); balon(panggung.titik(0, 1.55, 5.4), ucapan(PEMAIN[tokoh[urut[0]]].id, 'menang'), 4);
}

// ---------- Layar, menu, dan ukuran ----------
function sela() {
  const lebar = innerWidth >= innerHeight, kotak = (el) => el.getBoundingClientRect(); if (layar === 'main') return lebar ? { atas: 58, bawah: 8, kiri: 8, kanan: innerWidth - kotak($('panel')).left + 4 } : { atas: kotak($('skor')).bottom - 6, bawah: innerHeight - kotak($('panel')).top + 2, kiri: 4, kanan: 4 };
  const el = $(layar), kaki = kotak(el.querySelector('.kaki')), kepala = kotak(el.firstElementChild); return lebar ? { atas: 30, bawah: 30, kiri: 10, kanan: innerWidth - kaki.left } : { atas: kepala.bottom + 6, bawah: innerHeight - kaki.top - 6, kiri: 10, kanan: 10 };
}
function ukur() { if (!panggung) return; panggung.ukur(sela()); if (s && layar === 'main') tulisRonde(); $('awang').querySelectorAll('.tanda').forEach(letakTanda); $('toast').style.setProperty('--tengah', innerWidth >= innerHeight ? '45%' : `${(sela().atas + innerHeight - sela().bawah) / 2}px`); if (innerWidth >= innerHeight) $('toast').style.left = `${(innerWidth - sela().kanan) / 2}px`; else $('toast').style.left = ''; }
function tampil(nama) { layar = nama; document.body.dataset.layar = nama; for (const x of ['judul', 'main', 'hasil', 'meja']) $(x).hidden = x !== nama; aturLaju(); if (nama !== 'main') panggung.lihat(nama === 'meja' ? 'judul' : nama, 0); else { panggung.tampilkanPapan(true); } ukur(); }
function kosongkan() { hentikan(); panggung.rapikan(); s = null; jeda = false; mundur = null; pilihKotak = null; batalPilih = null; suara.sirene(false); suara.gaya('tenang'); suara.musik(true); document.body.classList.remove('razia'); $('toast').hidden = true; $('awang').textContent = ''; panggung.pesta(false); panggung.trukHilang(); panggung.tandai([]); panggung.viral(null); panggung.suasana('sorot'); panggung.tampilkanPapan(false); contohPapan(); }
function keJudul() { kosongkan(); panggung.pajang([aku]); tampil('judul'); }
// Papan di belakang tokoh besar diisi lapak supaya pasarnya kelihatan ramai. Kotak tepat di belakangnya dikosongkan supaya tidak menempel di kepala.
function contohPapan() { PAPAN.forEach((p, n) => { if (p.jenis === 'lapak') { const w = (n * 7) % 4; panggung.lapak(n, n === 2 ? 0 : 1 + (n % 3), PEMAIN[w].warna); panggung.balik(n); } panggung.tulis(n); }); }
function pilihTokoh(i, pajang = true) { aku = i; simpan.set('tokoh', i); [...$('pilihTokoh').children].forEach((b, x) => { b.setAttribute('aria-checked', x === i); b.tabIndex = x === i ? 0 : -1; }); if (pajang) panggung.pajang([i]); }
const tulisSuara = () => { $('suaraJudul').textContent = suara.bisu ? 'Suara mati' : 'Suara nyala'; $('suaraJudul').setAttribute('aria-label', suara.bisu ? 'Nyalakan suara' : 'Matikan suara'); };
function gantiSuara() { suara.siap(); suara.bisukan(!suara.bisu); simpan.set('bisu', suara.bisu ? '1' : '0'); tulisSuara(); suara.main('ketuk'); }
let sebelumnya = null;
// Selama lembarnya terbuka, tombol di belakangnya tidak bisa disentuh maupun dicapai lewat papan ketik.
const kunci = (ya) => { for (const x of ['main', 'judul', 'hasil', 'meja']) $(x).inert = ya; $('lembar').hidden = !ya; };
function bukaLembar(html) { if ($('lembar').hidden) sebelumnya = document.activeElement; kunci(true); $('lembar').firstElementChild.innerHTML = html; $('lembar').querySelector('button')?.focus({ preventScroll: true }); $('lembar').querySelectorAll('[data-tutup]').forEach((b) => { b.onclick = tutupLembar; }); }
function tutupLembar() { suara.main('ketuk'); kunci(false); jeda = false; aturLaju(); if (layar === 'main') suara.musik(true); if (sebelumnya?.isConnected && sebelumnya !== document.body) sebelumnya.focus({ preventScroll: true }); else siapkanFokus(); }
const ATURAN = (kembali) => `<h2 id="judulLembar">Cara main</h2><dl><div><dt>Pilih satu dari dua dadu</dt><dd>Semua orang jalan bersamaan. Tiap dadu membawamu ke kotak yang berbeda.</dd></div><div><dt>Buka lapak</dt><dd>Berhenti di kotak kosong untuk membuka lapak. Berhenti lagi di sana supaya gerobakmu jadi tenda, lalu kios.</dd></div><div><dt>Jajan di lapak orang</dt><dd>Berhenti di lapak orang berarti jajan. Cuma lewat pun kena sedikit.</dd></div><div><dt>Hadapi razia</dt><dd>Kabur berarti lapakmu tutup satu ronde. Tetap jualan bisa untung besar, bisa juga harus menebus. Kios tidak bisa kabur.</dd></div><div><dt>Kumpulkan permen</dt><dd>Tiap jajan, kembaliannya satu permen. Lima permen bisa buat bayar sekali jajan.</dd></div><div><dt>Jadi yang paling kaya</dt><dd>Setelah 12 ronde, uang dan nilai lapak dijumlahkan. Kalau uangmu habis, kamu kasbon dulu dan tetap main.</dd></div></dl><button class="utama" type="button" style="width:100%" ${kembali ? 'id="kembaliMenu"' : 'data-tutup'}>${kembali ? 'Kembali' : 'Mengerti'}</button>`;
const saklar = (k, teks, ya) => `<button class="saklar" type="button" role="switch" aria-checked="${ya}" id="${k}">${teks}<i></i></button>`;
function pasangGuncang() { $('sGuncang').onclick = () => { guncang = !guncang; simpan.set('guncang', guncang ? '1' : '0'); $('sGuncang').setAttribute('aria-checked', guncang); suara.main('ketuk'); if (guncang) rasa('mendarat', { aku: true }); }; }
function bukaMenu() {
  if (O) return menuJauh(); jeda = true; aturLaju(); suara.musik(false);
  bukaLembar(`<h2 id="judulLembar">Istirahat dulu</h2><div class="tumpuk"><button class="utama" type="button" data-tutup>Lanjut main</button>${saklar('sSuara', 'Suara', !suara.bisu)}${saklar('sGuncang', 'Guncangan dan getar', guncang)}${saklar('sWaktu', 'Batas waktu memilih', pakaiWaktu)}<button class="lain" type="button" id="mCara">Cara main</button><button class="lain" type="button" id="mUlang">Ulang dari ronde 1</button><button class="lain" type="button" id="mKeluar">Keluar ke layar awal</button></div>`);
  pasangGuncang(); $('sSuara').onclick = () => { gantiSuara(); $('sSuara').setAttribute('aria-checked', !suara.bisu); }; $('sWaktu').onclick = () => { pakaiWaktu = !pakaiWaktu; simpan.set('waktu', pakaiWaktu ? '1' : '0'); if (!pakaiWaktu) { mundur = null; $('waktu').className = 'mati'; } $('sWaktu').setAttribute('aria-checked', pakaiWaktu); suara.main('ketuk'); };
  $('mCara').onclick = () => { $('lembar').firstElementChild.innerHTML = ATURAN(true); $('kembaliMenu').onclick = bukaMenu; $('kembaliMenu').focus(); }; $('mUlang').onclick = () => { kunci(false); mulaiMain(); }; $('mKeluar').onclick = () => { kunci(false); keJudul(); };
}
const mulaiMain = () => { suara.siap(); main(q.get('benih') ? +q.get('benih') : (Math.random() * 2 ** 31) | 0); };

// ---------- Meja online ----------
const kursiKu = { get() { try { return JSON.parse(simpan.get('kursi')); } catch { return null; } }, set(k) { simpan.set('kursi', JSON.stringify(k)); } }, sambungan = buatSambungan({ terima: terimaPesan, sinyal: (ya) => { $('sinyal').hidden = ya; } });
const GALAT = { nama: 'Isi namamu dulu, ya.', terisi: 'Tokoh itu baru saja diambil. Pilih yang lain.', penuh: 'Mejanya sudah penuh.', 'tidak-ada': 'Meja ini sudah bubar.', sibuk: 'Semua meja sedang terpakai. Coba lagi nanti.', sering: 'Kamu baru saja membuat banyak meja. Coba lagi nanti.', sinyal: 'Belum tersambung. Periksa internetmu, lalu coba lagi.' }, sebab = (g) => GALAT[g] || 'Belum berhasil. Coba lagi sebentar lagi.';
const tautan = (kode) => `${location.origin}${location.pathname}?meja=${kode}`, gabung = (d) => (d.length < 2 ? d.join('') : `${d.slice(0, -1).join(', ')} dan ${d.at(-1)}`), CENTANG = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function aturAlamat(kode) { const u = new URL(location.href); if (kode) u.searchParams.set('meja', kode); else u.searchParams.delete('meja'); history.replaceState(null, '', u); }
const muka = (t) => panggung.gambar.muka[t];
function layarMeja(judul, html) { if (layar !== 'meja') { kosongkan(); tampil('meja'); } $('judulMeja').textContent = judul; $('isiMeja').innerHTML = html; }
function pajangMeja(daftar) { panggung.pajang(daftar); ukur(); panggung.lihat(daftar.length > 1 ? 'hasil' : 'judul', 0); }
const tombolLain = (...d) => `<div class="baris">${d.map(([k, t]) => `<button class="lain" type="button" id="${k}">${t}</button>`).join('')}</div>`;
// lepas: kursinya memang sudah tidak ada. Kalau hanya pindah tab, kursinya masih dipakai di sana.
function kabarMeja(judul, teks, lepas = true) { O = null; sambungan.tutup(); layarMeja(judul, `<p class="ketMeja">${teks}</p><button id="mejaBaru" class="utama" type="button">Buat meja baru</button>${tombolLain(['mejaKembali', 'Kembali'])}`); pajangMeja([aku]); $('mejaBaru').onclick = () => { suara.main('ketuk'); aturAlamat(null); formMeja(null); }; $('mejaKembali').onclick = () => { if (lepas) return keluarMeja(); suara.main('ketuk'); aturAlamat(null); keJudul(); }; }

// Mengisi nama dan memilih tokoh. info: keadaan meja dari tautan teman, atau null kalau membuat meja sendiri.
function formMeja(info) {
  const kosong = info ? info.kursi.map((k, i) => (k ? -1 : i)).filter((i) => i >= 0) : [0, 1, 2, 3]; if (!kosong.length) return kabarMeja('Mejanya penuh', 'Sudah ada empat orang di meja ini. Kamu bisa membuat meja sendiri.');
  let t = kosong.includes(aku) ? aku : kosong[0]; const nama = $('nama')?.value ?? simpan.get('nama') ?? '';
  layarMeja(!info ? 'Main bareng teman' : info.jalan ? 'Gantikan bot, yuk' : `${rapikanNama(info.tuan) || 'Temanmu'} ngajak main`, `<form id="formMeja" autocomplete="off"><p class="ketMeja">${!info ? 'Buat meja, lalu kirim tautannya. Kursi yang kosong diisi bot.' : info.jalan ? 'Permainannya sudah jalan. Pilih bot yang mau kamu gantikan.' : 'Isi namamu dan pilih tokoh.'}</p><div class="tokohGrid" role="radiogroup" aria-label="Pilih tokohmu">${PEMAIN.map((p, i) => { const k = info?.kursi[i]; return `<button type="button" role="radio" data-t="${i}" aria-checked="${i === t}" ${k ? 'disabled' : ''}><img src="${muka(i)}" alt="">${k ? rapikanNama(k.nama) : p.nama}</button>`; }).join('')}</div><label for="nama">Namamu</label><input id="nama" type="text" maxlength="${PANJANG_NAMA}" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Misalnya Rani"><p id="salah" role="alert"></p><button id="masukMeja" class="utama" type="submit">${info ? 'Ikut main' : 'Buat meja'}</button></form>${tombolLain(['mejaKembali', 'Kembali'])}`);
  $('nama').value = nama; pajangMeja([t]); $('nama').onblur = () => scrollTo(0, 0); const petak = [...$('isiMeja').querySelectorAll('[data-t]')]; petak.forEach((b) => { b.onclick = () => { suara.siap(); suara.main('ketuk'); t = +b.dataset.t; petak.forEach((x) => x.setAttribute('aria-checked', x === b)); pajangMeja([t]); }; }); $('mejaKembali').onclick = keluarMeja;
  $('formMeja').onsubmit = async (e) => {
    e.preventDefault(); suara.siap(); suara.main('ketuk'); const n = rapikanNama($('nama').value), b = $('masukMeja'); if (!n) { $('salah').textContent = GALAT.nama; ukur(); return $('nama').focus(); }
    b.disabled = true; $('salah').textContent = ''; const r = await sambungan.minta(info ? 'ikut' : 'buat', { nama: n, tokoh: t, meja: info?.kode }); if (!b.isConnected) return; b.disabled = false;
    if (r.galat) { if (info && ['terisi', 'penuh', 'tidak-ada'].includes(r.galat)) await bukaTautan(info.kode); if ($('salah')) { $('salah').textContent = sebab(r.galat); ukur(); } return; }
    aku = t; simpan.set('tokoh', t); pilihTokoh(t, false); simpan.set('nama', n); duduki({ meja: r.kode, t: r.t });
  };
}
function duduki(k) { kursiKu.set(k); aturAlamat(k.meja); $('nama')?.blur(); sambungan.dengar(k); }
// Tombol di layar judul. Kalau masih punya kursi di sebuah meja, langsung kembali ke sana.
function bukaMeja() { const k = kursiKu.get(); if (k) { O = null; sambungan.dengar(k); } else formMeja(null); }
async function bukaTautan(kode) { const r = await sambungan.minta(`lihat?meja=${encodeURIComponent(kode)}`); if (r.galat) return kabarMeja(r.galat === 'tidak-ada' ? 'Mejanya sudah bubar' : 'Belum tersambung', r.galat === 'tidak-ada' ? 'Tautan ini sudah tidak berlaku. Buat meja baru, lalu ajak lagi temanmu.' : sebab(r.galat)); formMeja(r); }
// Tombolnya hanya muncul kalau servernya hidup.
async function siapkanOnline() { const kode = q.get('meja'); if (kode) { const k = kursiKu.get(); if (k?.meja === kode.toUpperCase()) sambungan.dengar(k); else await bukaTautan(kode); } const r = await sambungan.minta('cek'); if (!r.siap) return; $('bareng').hidden = false; $('mulai').textContent = 'Lawan bot'; ukur(); }
function keluarMeja() { suara.main('ketuk'); if (O) void sambungan.kirim('keluar'); lepaskan(); keJudul(); }
function lepaskan() { sambungan.tutup(); O = null; kursiKu.set(null); aturAlamat(null); }

function ruangTunggu() {
  const ada = O.kursi.map((k, i) => (k ? i : -1)).filter((i) => i >= 0), t = (i) => (O.aku + i) % 4, siap = ada.length > 1, tuan = O.tuan === 0, wa = `https://wa.me/?text=${encodeURIComponent(`Ayo main Sultan Kaki Lima bareng aku! Buka tautannya, isi nama, langsung main:\n${tautan(O.kode)}`)}`, ajak = (kelas, teks) => `<a class="${kelas}" id="ajak" href="${wa}" target="_blank" rel="noopener">${teks}</a>`;
  O.ruang = true; O.lagi = false; const urut = [0, 1, 2, 3].map((x) => (x - O.aku + 4) % 4);
  layarMeja(siap ? `Sudah ${['', '', 'berdua', 'bertiga', 'berempat'][ada.length]}` : 'Mejamu sudah siap', `<ul id="kursi">${urut.map((i) => { const k = O.kursi[i]; return `<li class="${k ? '' : 'kosong'}${i ? '' : ' kamu'}" style="--w:${PEMAIN[t(i)].warna}"><img src="${muka(t(i))}" alt=""><span>${k ? (i ? k.nama : 'Kamu') : 'Kosong'}<small>${!k ? 'diisi bot' : i && !k.ada ? 'belum kembali' : i === O.tuan ? 'yang memulai' : 'sudah siap'}</small></span></li>`; }).join('')}</ul>${siap ? (tuan ? '<button id="mulaiBareng" class="utama" type="button">Mulai jualan</button>' : `<p class="ketMeja tengah" role="status">Tunggu ${O.kursi[O.tuan]?.nama ?? 'temanmu'} memulai, ya.</p>`) : ajak('utama', 'Ajak lewat WhatsApp')}<div class="baris">${siap && ada.length < 4 ? ajak('lain', 'Ajak lagi') : ''}<button class="lain" type="button" id="salin">Salin tautan</button><button class="lain" type="button" id="mejaKembali">Keluar</button></div>`);
  pajangMeja(ada.map(t)); $('mejaKembali').onclick = keluarMeja; $('salin').onclick = async () => { suara.main('ketuk'); try { await navigator.clipboard.writeText(tautan(O.kode)); $('salin').textContent = 'Tersalin'; } catch { prompt('Salin tautan ini:', tautan(O.kode)); } };
  if (siap && tuan) $('mulaiBareng').onclick = async () => { suara.siap(); suara.main('ketuk'); $('mulaiBareng').disabled = true; const r = await sambungan.kirim('mulai'); if (r.galat && $('mulaiBareng')) $('mulaiBareng').disabled = false; };
}
function lagiBareng() { suara.siap(); suara.main('ketuk'); if (O.ruang) return ruangTunggu(); O.lagi = true; void sambungan.kirim('ulang'); }

function terimaKabar(o) { const lama = O.kursi; O.kursi = putarKursi(o.kursi, O.aku).map((k) => k && { ...k, nama: rapikanNama(k.nama) }); O.tuan = keLayar(o.tuan, O.aku); O.nKabar = o.n; O.sudah = putarKursi(o.sudah, O.aku); return lama; }
function terimaPesan(o) {
  if (o.j === 'pindah') { O = null; return kabarMeja('Dibuka di tempat lain', 'Mejamu sedang terbuka di tab lain. Lanjutkan di sana, ya.', false); }
  if (o.j === 'bubar') { const kode = new URL(location.href).searchParams.get('meja'); O = null; kursiKu.set(null); return kode ? void bukaTautan(kode) : formMeja(null); }
  if (o.j === 'meja') {
    // Sambungan yang putus sebentar tidak perlu mengulang apa pun kalau tidak ada langkah yang terlewat.
    if (O && o.s && layar === 'main' && !O.ruang && O.aku === o.aku && (O.antrean.at(-1)?.n ?? O.n) === o.n) { terimaKabar(o); return; }
    const lagi = O?.lagi, dariHasil = layar === 'hasil'; O = { aku: o.aku, kode: o.kode, n: o.n, detik: o.detik, antrean: [], tunggu: null, kursi: [], lagi, ruang: !o.s }; terimaKabar(o); aturAlamat(o.kode);
    if (!o.s) return dariHasil && !lagi ? undefined : ruangTunggu(); const v = putarPandangan(o.s, o.aku); if (v.tahap !== 'selesai') return void main(0, v); if (dariHasil) return;
    tokoh = [0, 1, 2, 3].map((i) => (O.aku + i) % 4); s = v; return hasil();
  }
  if (!O) return;
  if (o.j === 'langkah') { O.antrean.push({ n: o.n, s: putarPandangan(o.s, O.aku), ev: o.ev.map((e) => putarKejadian(e, O.aku)) }); if (O.antrean.length > 6) return lompat(); batalPilih?.(); O.tunggu?.(); return; }
  if (o.j !== 'kabar') return; const lama = terimaKabar(o); if (layar === 'meja' && O.ruang) return ruangTunggu(); if (layar !== 'main') return;
  O.kursi.forEach((k, i) => { const el = $('skor').children[i], a = lama[i]; if (!i || !el) return; el.querySelector('em').textContent = pendek(i); el.classList.toggle('hilang', !!k?.diganti); const teks = a && !k ? 'Aku pulang dulu. Bot, gantikan aku!' : !a && k ? `Halo, aku ${k.nama}!` : !a?.diganti && k?.diganti ? 'Aku hilang sebentar. Bot, gantikan aku!' : a?.diganti && !k?.diganti ? 'Aku balik!' : ''; if (teks) balon(panggung.kepala(i), teks, 2.4); });
  if (harusMemilih()) O.tunggu?.(); else if (O.menunggu) gambarTunggu();
}
// Menyusul ke langkah terakhir tanpa memutar yang terlewat.
function lompat() { const l = O.antrean.at(-1); mundur = null; batalPilih = null; pilihKotak = null; O = { ...O, antrean: [], tunggu: null, menunggu: false, n: l.n }; if (l.s.tahap === 'selesai') { hentikan(); s = l.s; hasil(); } else void main(0, l.s); }
let pergi = 0; function tinggalkan() { pergi = Date.now(); sambungan.pamit(); }
function susul() { if (!sambungan.kursi) return; if (O?.antrean.length > 1) lompat(); if (Date.now() - pergi > 5000) sambungan.buka(); else void sambungan.kirim('dekat'); }

// Satu langkah di meja online: tanya pemilik layar kalau perlu, kirim jawabannya, lalu tunggu langkah berikutnya dari server.
const harusMemilih = () => perlu(s, 0) && O.dikirim !== O.n && !(O.nKabar === O.n && O.sudah[0]) && !O.kursi[0]?.bengong;
async function giliranJauh() {
  const m = O, n = m.n;
  while (!m.antrean.length) {
    if (harusMemilih()) { void sambungan.kirim('siap', { n }); const p = await tanyaAku(); if (p === null) continue; m.dikirim = n; $('panel').classList.add('terkirim'); void sambungan.kirim('pilih', { n, p, otomatis: waktuHabis }, () => O === m && m.n === n && !m.antrean.length); if (m.antrean.length) break; }
    // Jawaban server biasanya datang seketika, jadi layar tunggu baru tampil kalau memang lama.
    const t = setTimeout(() => { if (O === m && m.tunggu) { m.menunggu = true; gambarTunggu(); } }, 350); await new Promise((ok) => { m.tunggu = ok; }); clearTimeout(t); m.tunggu = null; m.menunggu = false;
  }
  const l = m.antrean.shift(); m.n = l.n; s = l.s; return l.ev;
}
function gambarTunggu() {
  const kena = O.nKabar === O.n, belum = [1, 2, 3].filter((i) => O.kursi[i] && perlu(s, i) && !(kena && O.sudah[i])), nama = gabung(belum.map(pendek)), aku = O.kursi[0]?.bengong, suitLain = s.tahap === 'suit' && !perlu(s, 0);
  panel(aku ? 'Dimainkan bot dulu' : suitLain ? 'Ada yang suit' : s.tahap === 'razia' && !perlu(s, 0) ? 'Kamu aman' : 'Menunggu yang lain', aku ? 'Kamu tadi tidak memilih dua kali. Ketuk layar untuk main lagi.' : suitLain ? `${nama || 'Mereka'} rebutan ${nama_(s.suit)}.` : s.tahap === 'razia' && !perlu(s, 0) ? 'Kamu belum punya lapak, jadi tenang saja.' : nama ? `${nama} masih memilih.` : 'Sebentar, ya.',
    `${aku ? '<button class="utama" type="button">Aku main lagi</button>' : `<ul id="tunggu">${s.pemain.map((_, i) => { const beres = !perlu(s, i) || !O.kursi[i] || !belum.includes(i); return `<li class="${beres ? 'beres' : ''}" style="--w:${warna(i)}"><img src="${muka(tokoh[i])}" alt=""><span>${pendek(i)}</span>${beres ? CENTANG : '<i aria-hidden="true"></i>'}</li>`; }).join('')}</ul>`}`);
}
const nama_ = (suit) => gabung(suit.map((r) => nama(r.kotak)));
addEventListener('pointerdown', () => { if (O && !suara.konteks) { suara.siap(); suara.musik(true); } if (O?.kursi[0]?.bengong) void sambungan.kirim('kembali'); });
function menuJauh() {
  bukaLembar(`<h2 id="judulLembar">Menu</h2><div class="tumpuk"><p>Permainannya tetap jalan, jadi jangan lama-lama.</p><button class="utama" type="button" data-tutup>Lanjut main</button>${saklar('sSuara', 'Suara', !suara.bisu)}${saklar('sGuncang', 'Guncangan dan getar', guncang)}<button class="lain" type="button" id="mCara">Cara main</button><button class="lain" type="button" id="mKeluar">Keluar, biar bot yang lanjut</button></div>`);
  pasangGuncang(); $('sSuara').onclick = () => { gantiSuara(); $('sSuara').setAttribute('aria-checked', !suara.bisu); }; $('mCara').onclick = () => { $('lembar').firstElementChild.innerHTML = ATURAN(true); $('kembaliMenu').onclick = menuJauh; $('kembaliMenu').focus(); }; $('mKeluar').onclick = () => { kunci(false); keluarMeja(); };
}

$('mulai').onclick = mulaiMain; $('lagi').onclick = () => (O ? lagiBareng() : mulaiMain()); $('gantiTokoh').onclick = () => { suara.main('ketuk'); if (O) keluarMeja(); else keJudul(); }; $('bareng').onclick = () => { suara.siap(); suara.main('ketuk'); bukaMeja(); }; $('caraMain').onclick = () => { suara.siap(); suara.main('ketuk'); bukaLembar(ATURAN(false)); }; $('suaraJudul').onclick = gantiSuara; $('menu').onclick = () => { suara.main('ketuk'); bukaMenu(); }; let jamPermen = 0; $('permen').onclick = () => { suara.main('ketuk'); const el = $('infoPermen'); el.hidden = !el.hidden; clearTimeout(jamPermen); if (!el.hidden) jamPermen = setTimeout(() => { el.hidden = true; }, 4500); };
$('hasil').addEventListener('pointerdown', (e) => { if (!e.target.closest('button') && !$('peringkat').querySelector('.juara')) laju.v = Math.max(laju.v, 5); });
$('adegan').addEventListener('pointerdown', (e) => { if (!pilihKotak || jeda) return; const n = panggung.kotakDi(e.clientX, e.clientY); if (n >= 0) pilihKotak(n); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('lembar').hidden) tutupLembar(); else if (layar === 'main') bukaMenu(); } else if (layar === 'main' && $('lembar').hidden && /^[1-3]$/.test(e.key)) $('isi').querySelectorAll('.pilihan button,.tiga button')[+e.key - 1]?.click(); else if (layar === 'judul' && $('lembar').hidden && /^Arrow(Left|Right)$/.test(e.key)) { pilihTokoh((aku + (e.key === 'ArrowRight' ? 1 : 3)) % 4); $('pilihTokoh').children[aku].focus(); } });
addEventListener('resize', ukur); document.addEventListener('visibilitychange', () => { if (document.hidden) tinggalkan(); else susul(); const c = suara.konteks; if (!c) return; if (document.hidden) c.suspend(); else c.resume(); }); addEventListener('pagehide', () => sambungan.pamit());

let lama = 0, detak = -1;
function bingkai(kini) {
  requestAnimationFrame(bingkai); const dt = Math.min(0.1, (kini - lama) / 1000 || 0.016); lama = kini; const d = detik(dt), sibuk = majukan(d);
  if (mundur && !jeda) { mundur.t -= dt * (CEPAT || 1); const k = Math.max(0, mundur.t / mundur.total), el = $('waktu'); el.firstChild.style.transform = `scaleX(${k})`; el.classList.toggle('gawat', mundur.t < 4); const d = Math.ceil(mundur.t); if (d !== detak && d <= 3 && d > 0) suara.main('waktu'); detak = d; if (mundur.t <= 0) { const h = mundur.habis; mundur = null; h(); } }
  panggung.gambarkan(jeda ? 0 : dt, d, sibuk, dt);
}
await Promise.all([document.fonts.load('40px Shrikhand'), document.fonts.load('600 14px Jakarta'), document.fonts.load('800 40px Jakarta')]).catch(() => {});
try {
  panggung = buatPanggung($('adegan')); rasa = buatRasa({ kamera: panggung.kamera, tahan, boleh: () => guncang, tenang: panggung.tenang }); $('pilihTokoh').innerHTML = PEMAIN.map((p, i) => `<button type="button" role="radio"><img src="${panggung.gambar.muka[i]}" alt="">${p.nama}</button>`).join(''); [...$('pilihTokoh').children].forEach((b, i) => { b.onclick = () => { suara.siap(); suara.main('ketuk'); pilihTokoh(i); }; }); tulisSuara(); pilihTokoh(aku); keJudul(); $('muat').remove(); requestAnimationFrame(bingkai); void siapkanOnline();
  window.sultan = { get s() { return s; }, get rasa() { return rasa; }, uji: { angka, adu, putar, putarRazia, siapkanRazia, tanyaAku, toast, panel, kabarBaru, gambarTunggu, infoKotak, bukaMenu, menuJauh, tutupLembar, selaras, rincian, balon, kabar, batal() { mundur = null; batalPilih = null; pilihKotak = null; }, atur(v) { s = v; } }, get layar() { return layar; }, get uang() { return uang; }, panggung, suara, laju, sambungan, get O() { return O; }, mulaiMain, hasil, get mundur() { return mundur; } }; window.siap = true;
} catch (e) { console.error(e); $('muat').textContent = 'Browser ini belum bisa menampilkan gambar 3D. Coba buka lewat Chrome atau Safari versi terbaru.'; }
