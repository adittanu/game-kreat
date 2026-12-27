// Menyambungkan aturan main, bot, panggung, suara, dan tombol. Alurnya: kumpulkan pilihan semua pemain, jalankan aturan, lalu putar kejadiannya.
import { biayaNaik, dilewati, hargaJajan, hargaLewat, jamRamai, kekayaan, lakukan, milik, mulai, nilaiLapak, pandangan, tujuan } from './aturan.js';
import { SIFAT, pikirkan } from './bot.js'; import { gerak, hentikan, laju, lurus, majukan, tunggu } from './gerak.js'; import { KEJUTAN, SUIT, nama, panggilan, petunjuk, rb, ucapan } from './kata.js'; import { buatPanggung } from './panggung.js'; import { PAPAN, TINGKAT, sisi } from './papan.js'; import { buatSuara } from './suara.js'; import { PEMAIN } from './tokoh.js';

const $ = (id) => document.getElementById(id), q = new URLSearchParams(location.search), jepit = (v, a, b) => Math.max(a, Math.min(b, v));
const simpan = { get(k) { try { return localStorage.getItem('sultan-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('sultan-' + k, v); } catch { /* mode privat: hanya berlaku sampai halaman ditutup */ } } };
const pip = { 1: [4], 2: [2, 6], 3: [2, 4, 6], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dadu = (n, u = 32) => `<svg class="dadu" width="${u}" height="${u}" viewBox="0 0 32 32" role="img" aria-label="Dadu ${n}"><rect width="32" height="32" rx="8" fill="#cf2320"/>${pip[n].map((i) => `<circle cx="${8 + (i % 3) * 8}" cy="${8 + Math.floor(i / 3) * 8}" r="3.1" fill="#fff1d6"/>`).join('')}</svg>`;
const DEPAN = ['depan', 'kanan', 'belakang', 'kiri'];

const suara = buatSuara({ bisu: simpan.get('bisu') === '1' }); let panggung, s = null, tokoh = [0, 1, 2, 3], aku = jepit(+simpan.get('tokoh') || 0, 0, 3), sudahMain = +simpan.get('main') || 0, pakaiWaktu = simpan.get('waktu') !== '0', cepat = simpan.get('cepat') === '1', layar = 'judul', jeda = false, uang = [], selisih = [], pilihKotak = null;
const CEPAT = +q.get('cepat') || 0, aturLaju = () => { laju.v = jeda ? 0 : CEPAT || (cepat && layar === 'main' ? 2 : 1); }, warna = (i) => PEMAIN[tokoh[i]].warna, id = (i) => PEMAIN[tokoh[i]].id, sebut = (i) => (i ? PEMAIN[tokoh[i]].nama : 'kamu'), pendek = (i) => (i ? PEMAIN[tokoh[i]].nama.replace(/^(Tante|Mas|Si) /, '') : 'Kamu'), besar = (t) => t[0].toUpperCase() + t.slice(1), terang = (w) => ['#ff5d8f', '#8a6bff'].includes(w);

// ---------- Tulisan yang melayang di atas papan ----------
function letakkan(el, v) { const [x, y] = panggung.layar(v); el.style.left = `${x}px`; el.style.top = `${y}px`; return x; }
// Penanda dadu ditahan di bawah papan skor, supaya skor lawan tetap terbaca waktu tujuannya di baris belakang.
function letakTanda(el) { const n = +el.dataset.n, v = panggung.atasLapak(n); letakkan(el, v.setY(0.85 + s.kotak[n].tingkat * 0.42)); el.style.top = `${Math.max(parseFloat(el.style.top), (innerWidth >= innerHeight ? 0 : $('skor').getBoundingClientRect().bottom) + 63)}px`; }
function angka(v, n, kecil) { const el = document.createElement('div'); el.className = `angka ${n < 0 ? 'kurang' : 'tambah'}${kecil ? ' kecil' : ''}`; el.textContent = `${n < 0 ? '−' : '+'}${rb(Math.abs(n))}`; $('awang').append(el); const x = letakkan(el, v); el.style.left = `${jepit(x - el.offsetWidth / 2, 4, innerWidth - el.offsetWidth - 4)}px`;
  // Angka yang muncul berdekatan ditumpuk ke bawah supaya semuanya terbaca.
  const l = parseFloat(el.style.left); let y = parseFloat(el.style.top); const lain = [...document.querySelectorAll('.angka')].filter((o) => o !== el && Math.abs(parseFloat(o.style.left) - l) < 52).map((o) => parseFloat(o.style.top)); while (lain.some((o) => Math.abs(o - y) < 19)) y += 20; el.style.top = `${y}px`; setTimeout(() => el.remove(), 1100); }
function balon(v, teks, lama = 1.5, kelas = '') { const el = document.createElement('div'); el.className = `balon ${kelas}`; el.textContent = teks; $('awang').append(el); const x = letakkan(el, v), l = el.offsetWidth / 2 + 6, g = jepit(x, l, innerWidth - l); el.style.left = `${g}px`; el.style.setProperty('--geser', `${jepit(x - g, -l + 18, l - 18)}px`); setTimeout(() => el.remove(), (lama * 1000) / Math.max(1, laju.v || 1)); return el; }
const ucap = (i, kapan) => balon(panggung.kepala(i), ucapan(id(i), kapan));
async function toast(judul, teks, { lama = 1.25, garis = '#cf2320', html = '' } = {}) { const t = $('toast'); t.style.setProperty('--w', garis); t.innerHTML = '<h3></h3><p></p>' + html; t.children[0].textContent = judul; t.children[1].textContent = teks; t.children[1].hidden = !teks; t.hidden = true; void t.offsetWidth; t.hidden = false; await tunggu(lama); t.hidden = true; }

// ---------- Papan skor ----------
function buatSkor() { $('skor').innerHTML = s.pemain.map((_, i) => `<div class="${i ? '' : 'kamu'}" style="--w:${warna(i)}"><svg viewBox="0 0 22 16" aria-hidden="true"><path d="M1.5 3.5 6 8l5-7 5 7 4.5-4.5L19 15H3z" fill="#ffc531" stroke="#3a1d2e" stroke-width="1.5" stroke-linejoin="round"/></svg><img src="${panggung.gambar.muka[tokoh[i]]}" alt=""><span>${pendek(i)}<b></b></span></div>`).join(''); uang = s.pemain.map((p) => p.uang); s.pemain.forEach((_, i) => tulisUang(i)); }
function tulisUang(i, arah = 0) { const el = $('skor').children[i]; el.querySelector('b').innerHTML = `${String(uang[i]).replace('-', '−')}<i>rb</i>`; el.classList.toggle('minus', uang[i] < 0); if (arah) { el.classList.remove('naik', 'turun'); void el.offsetWidth; el.classList.add(arah > 0 ? 'naik' : 'turun'); } }
function ubahUang(i, n) { uang[i] += n; selisih[i] += n; tulisUang(i, n); const b = $('kabar')?.children[i]?.querySelector('b'); if (b) { b.textContent = selisih[i] ? `${selisih[i] < 0 ? '−' : '+'}${rb(Math.abs(selisih[i]))}` : ''; b.className = selisih[i] < 0 ? 'kurang' : 'tambah'; } }
// Memindahkan uang satu kejadian: angkanya melayang, papan skornya ikut berubah.
function pindahUang(e, { kecil = false, tanpaAngka = false } = {}) { if (e.dari !== null) { ubahUang(e.dari, -e.n); if (!tanpaAngka) angka(panggung.kepala(e.dari), -e.n, kecil); } if (e.ke !== null) { ubahUang(e.ke, e.n); if (!tanpaAngka && e.dari === null) angka(panggung.kepala(e.ke), e.n, kecil); } }
function tulisRonde() {
  $('ronde').textContent = `Ronde ${s.ronde} dari ${s.A.ronde}`; $('jumlahPermen').textContent = `${s.pemain[0].permen} dari ${s.A.permen}`;
  const W = $('tali').clientWidth || innerWidth, y = (x) => 4 + 26 * (x / W) * (1 - x / W) * 2, A = s.A.ronde; let g = `<path d="M0 4 Q${W / 2} 30 ${W} 4" fill="none" stroke="#fff1d6" stroke-opacity=".5" stroke-width="2"/>`; const a = 104, b = W - 58;
  for (let i = 0; i < A; i++) { const x = a + ((i + 0.5) / A) * (b - a), hidup = i >= s.ronde - 1, w = !hidup ? '#33545a' : i >= A - s.A.ramai ? '#ff5d6c' : '#ffd23c', Y = y(x) + 7; g += `${hidup ? `<circle cx="${x}" cy="${Y}" r="9" fill="${w}" opacity=".25"/>` : ''}<rect x="${x - 2}" y="${Y - 7}" width="4" height="4" rx="1" fill="#0b2830"/><circle cx="${x}" cy="${Y}" r="${i === s.ronde - 1 ? 5.5 : 4.2}" fill="${w}"/>`; } $('tali').setAttribute('viewBox', `0 0 ${W} 44`); $('tali').innerHTML = g;
}

// ---------- Papan mengikuti keadaan permainan ----------
function tulisKotak(n) { if (PAPAN[n].jenis !== 'lapak') return panggung.tulis(n); const k = s.kotak[n], w = k.milik === null ? null : warna(k.milik); panggung.tulis(n, { warna: w, terang: terang(w), teks: k.tutup ? 'tutup' : rb(k.milik === null ? biayaNaik(s, n) : hargaJajan(s, n)) }); }
async function selaras() {
  if (s.pemain.some((p, i) => p.uang !== uang[i])) console.warn(`Uang di layar ${uang} tidak sama dengan aturan ${s.pemain.map((p) => p.uang)} di ronde ${s.ronde}`);
  const tunda = []; PAPAN.forEach((p, n) => { if (p.jenis === 'lapak') { const k = s.kotak[n]; if (!k.tutup) { tunda.push(panggung.balik(n)); panggung.lapak(n, k.tingkat, k.milik === null ? '#ffffff' : warna(k.milik)); } } tulisKotak(n); }); panggung.viral(s.viral); uang = s.pemain.map((p) => p.uang); s.pemain.forEach((_, i) => tulisUang(i));
  const k = s.pemain.map((_, i) => kekayaan(s, i)), atas = Math.max(...k); [...$('skor').children].forEach((el, i) => el.classList.toggle('unggul', k[i] === atas && s.kotak.some((x) => x.tingkat))); $('jumlahPermen').textContent = `${s.pemain[0].permen} dari ${s.A.permen}`; await Promise.all(tunda);
}
const suasanaKini = () => { panggung.suasana(s.hujan ? 'hujan' : jamRamai(s) ? 'ramai' : 'biasa'); suara.gaya(jamRamai(s) ? 'ramai' : 'biasa'); };

// ---------- Panel bawah ----------
let mundur = null;
function panel(judul, ket, html, detik = 0) { $('perintah').textContent = judul; $('perintah').hidden = !judul; $('ket').textContent = ket; $('ket').hidden = !judul; $('isi').innerHTML = html; $('waktu').hidden = !judul; $('waktu').className = detik ? '' : 'mati'; $('waktu').firstChild.style.transform = ''; mundur = null; }
// Menunggu pemain memilih. Kalau waktunya habis, pilihan "habis" dipakai.
function tungguPilihan(pasang, detik, habis) { return new Promise((ok) => { const beres = (v) => { mundur = null; suara.main('ketuk'); ok(v); }; if (detik) mundur = { t: detik, total: detik, habis: () => beres(habis()) }; pasang(beres); }); }
const batas = (detik) => (pakaiWaktu && !(sudahMain === 0 && s.ronde <= 2) ? detik : 0);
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
    else if (p.permen >= s.A.permen) Object.assign(r, { teks: `Jajan di ${pendek(k.milik)}, bayar pakai`, uang: `${s.A.permen} permen` });
    else Object.assign(r, { teks: `Jajan di ${sebut(k.milik)}`, uang: rb(hargaJajan(s, n)), bayar: true });
  } else Object.assign(r, { gapura: { teks: 'Satu lapak naik kelas', uang: 'gratis' }, parkir: { teks: 'Bayar waktu pergi', uang: rb(s.A.parkir), bayar: true }, arisan: { teks: 'Satu orang dapat', uang: rb(s.A.arisan * s.pemain.length) }, bianglala: { teks: 'Ronde depan bebas', uang: 'pilih kotak' }, kejutan: { teks: 'Isinya rahasia', uang: '?' } }[P.jenis]);
  if (P.jenis === 'arisan') kecil.push(`Semua setor ${rb(s.A.arisan)}`); const jajan = jalanKaki ? dilewati(p.di, n).reduce((j, x) => j + hargaLewat(s, 0, x), 0) : 0, parkir = p.parkir ? s.A.parkir : 0;
  if (jajan || parkir) kecil.push(`+${rb(jajan + parkir)} ${jajan && parkir ? 'jajan, parkir' : jajan ? 'jajan di jalan' : 'parkir'}`); if (jalanKaki && n < p.di && n && milik(s, 0).some((x) => s.kotak[x].tingkat < 3)) kecil.push('Gapura: naik kelas'); return r;
}
const kartu = (n, r, kepala = '', tag = 'button', lain = '') => `<${tag} class="spanduk${r.nama.length > 9 ? ' panjang' : ''}" ${tag === 'button' ? 'type="button"' : ''} ${lain} style="--w:${r.warna}"><strong>${r.nama}</strong>${kepala}<p>${r.teks}</p><div class="uang${r.bayar ? ' bayar' : ''}">${r.uang}</div>${r.kecil.slice(0, 2).map((x) => `<small>${x}</small>`).join('')}${PAPAN[n].jenis === 'lapak' ? `<img src="${panggung.gambar.makanan[r.nama]}" alt="">` : ''}</${tag}>`;

async function pilihDadu() {
  const d = s.dadu[0], ke = [0, 1].map((x) => tujuan(s, 0, { dadu: x })), isi = ke.map((n, x) => kartu(n, rincian(n), dadu(d[x], 34), 'button', `data-dadu="${x}"`)).join(''); panel('Pilih satu dadu', petunjuk(s, sudahMain === 0), `<div class="pilihan kocok">${isi}</div>`, batas(15));
  suara.main('dadu'); const kotakDadu = [...$('isi').querySelectorAll('.dadu')]; await gerak(0.5, (k) => { if (k < 1 && Math.floor(k * 9) !== kotakDadu.lama) { kotakDadu.lama = Math.floor(k * 9); kotakDadu.forEach((el) => { el.innerHTML = dadu(1 + Math.floor(Math.random() * 6)).replace(/<\/?svg[^>]*>/g, ''); }); } }, lurus); kotakDadu.forEach((el, x) => { el.innerHTML = dadu(d[x]).replace(/<\/?svg[^>]*>/g, ''); }); $('isi').firstChild.classList.remove('kocok');
  panggung.tandai(ke.map((n, x) => [n, x ? '#ffc531' : '#fff1d6'])); const tanda = ke.map((n, x) => { const el = document.createElement('div'); el.className = 'tanda'; el.innerHTML = dadu(d[x], 30); $('awang').append(el); el.dataset.n = n; letakTanda(el); return el; });
  pilihKotak = infoKotak; const hasil = await tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres({ dadu: +b.dataset.dadu }); }), batas(15), () => { toast('Waktu habis', 'Dadunya dipilihkan.', { lama: 0.9 }); return pikirkan(pandangan(s), 0, { jeli: 1 }, Math.random); });
  pilihKotak = null; panggung.tandai([]); tanda.forEach((el) => el.remove()); return hasil;
}
let infoLama = null;
function infoKotak(n) { infoLama?.remove(); const P = PAPAN[n], k = s.kotak[n]; suara.main('ketuk'); const teks = P.jenis !== 'lapak' ? `${P.nama}. ${{ gapura: 'Lewat sini, satu lapakmu naik kelas gratis.', parkir: `Waktu pergi, bayar ${rb(s.A.parkir)}.`, arisan: `Semua setor ${rb(s.A.arisan)}, satu orang dapat semuanya.`, bianglala: 'Ronde berikutnya bebas pilih kotak.', kejutan: 'Isinya bisa untung, bisa buntung.' }[P.jenis]}` : k.milik === null ? `${P.nama}, belum ada yang punya. Buka lapak ${rb(biayaNaik(s, n))}.` : `${besar(TINGKAT[k.tingkat])} ${P.nama} punya ${sebut(k.milik)}. Berhenti ${rb(hargaJajan(s, n))}, lewat ${rb(Math.round(hargaJajan(s, n) * s.A.lewat))}.`; infoLama = balon(panggung.atasLapak(n), teks, 3.2); infoLama.style.maxWidth = '200px'; }

async function pilihBebas() {
  let n = pikirkan(pandangan(s), 0, { jeli: 1 }, Math.random).ke; const gambarkan = (beres) => { panggung.tandai([[n, '#ffc531']]); $('isi').innerHTML = `<div id="bebas">${kartu(n, rincian(n, false), '', 'div')}<button class="utama" type="button">Ke sini</button></div>`; $('isi').querySelector('.utama').onclick = () => beres({ ke: n }); };
  panel('Mau ke mana?', 'Turun dari bianglala. Ketuk kotak mana saja di papan.', '', batas(20)); const hasil = await tungguPilihan((beres) => { gambarkan(beres); pilihKotak = (x) => { n = x; suara.main('ketuk'); gambarkan(beres); }; }, batas(20), () => ({ ke: n })); pilihKotak = null; panggung.tandai([]); return hasil;
}
async function pilihSuit(r) {
  const lawan = r.siapa.filter((i) => i).map(sebut).join(' dan '); panggung.tandai([[r.kotak, '#ffc531']]); panel(`Rebutan ${nama(r.kotak)}!`, `Suit lawan ${lawan}. Yang menang buka lapak.`, `<div class="tiga">${Object.entries(SUIT).map(([k, [n, t]]) => `<button class="spanduk" type="button" data-suit="${k}" style="--w:${warna(0)}"><img src="${panggung.gambar.suit[k]}" alt=""><strong>${n}</strong><small>${t}</small></button>`).join('')}</div>`, batas(10));
  suara.main('suit'); const hasil = await tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres(b.dataset.suit); }), batas(10), () => 'gajah'); panggung.tandai([]); return hasil;
}
async function pilihRazia() {
  const punya = milik(s, 0), t = s.razia.terlihat; if (!punya.length) { panel('Razia!', 'Kamu belum punya lapak, jadi tenang saja.', '', 0); await tunggu(1.4); return 'nekat'; }
  const depan = punya.filter((n) => sisi(n) === t), untung = Math.max(...[0, 1, 2, 3].filter((x) => x !== t).map((x) => punya.filter((n) => ![x, t].includes(sisi(n))).reduce((j, n) => j + Math.round(hargaJajan(s, n) * s.A.borong), 0))), tebus = (d) => d.reduce((j, n) => j + Math.round(nilaiLapak(s, n) * s.A.tebus), 0), kios = punya.filter((n) => s.kotak[n].tingkat === 3), bongkar = punya.filter((n) => s.kotak[n].tingkat === 2).length * s.A.bongkar;
  const kabur = kios.length === punya.length ? 'Kios tidak bisa dibawa lari. Kalau didatangi, tetap harus menebus.' : `${bongkar ? `Bayar <b>${rb(bongkar)}</b> bongkar tenda, lalu tutup` : 'Lapakmu tutup'} satu ronde.${kios.length ? ' Kios tetap di tempat.' : ''}`, tetap = depan.length ? `${untung ? `Dapat sampai <b>${rb(untung)}</b>, tapi pasti` : 'Pasti'} menebus <b>${rb(tebus(depan))}</b> di sisi ${DEPAN[t]}.` : `Dapat sampai <b>${rb(untung)}</b>. Kalau didatangi, harus menebus.`;
  panel('Razia!', `Truk ke sisi ${DEPAN[t]}, lalu ke satu sisi rahasia.`, `<div class="pilihan"><button class="spanduk dua hijau" type="button" data-p="kabur" style="--w:#19a99b"><strong>Kabur</strong><p>${kabur}</p></button><button class="spanduk dua" type="button" data-p="nekat" style="--w:#e2342d"><strong>Tetap jualan</strong><p>${tetap}</p></button></div>`, batas(14));
  return tungguPilihan((beres) => $('isi').querySelectorAll('button').forEach((b) => { b.onclick = () => beres(b.dataset.p); }), batas(14), () => 'kabur');
}
async function kumpulkan() { const v = pandangan(s), bot = s.pemain.map((_, i) => (i ? pikirkan(v, i, SIFAT[id(i)], Math.random) : null)); let r; bot[0] = s.tahap === 'pilih' ? await (s.pemain[0].bebas ? pilihBebas() : pilihDadu()) : s.tahap === 'razia' ? await pilihRazia() : (r = s.suit.find((x) => x.siapa.includes(0))) ? await pilihSuit(r) : null; return bot; }

// ---------- Memutar kejadian ----------
const naikKelas = async (e, ket) => { suara.main(e.tingkat > 1 ? 'naik' : 'lapak'); kabar(e.siapa, ket || (e.tingkat > 1 ? `naikkan ${nama(e.kotak)} jadi ${TINGKAT[e.tingkat]}` : `buka lapak ${nama(e.kotak)}`)); if (Math.random() < 0.45) ucap(e.siapa, 'lapak'); panggung.gembira(e.siapa); await panggung.lapak(e.kotak, e.tingkat, warna(e.siapa), { muncul: true }); tulisKotak(e.kotak); };
async function putarJalan(ev) {
  const per = s.pemain.map(() => ({ lewat: {}, jumlah: 0 })); let i = 0;
  for (; i < ev.length; i++) { const e = ev[i], x = e.dari ?? e.ke ?? e.siapa; if (e.e === 'uang' && e.sebab === 'parkir') per[x].parkir = e; else if (e.e === 'jalan') per[e.siapa].jalan = e; else if (e.e === 'uang' && e.sebab === 'lewat') per[x].lewat[e.kotak] = e; else if (e.e === 'uang' && e.sebab === 'gapura') per[x].gapura = e; else if (e.e === 'lapak' && e.gratis) per[e.siapa].gapura = e; else break; }
  per.forEach((p, x) => { kabar(x, p.jalan.terbang ? `turun dari bianglala ke ${nama(p.jalan.ke)}` : `jalan ke ${nama(p.jalan.ke)}`); if (p.parkir) { pindahUang(p.parkir); suara.main('peluit'); } }); if (per.some((p) => p.jalan.terbang)) suara.main('terbang'); const tunda = []; let panggil = 0;
  await panggung.jalan(per.map((p, siapa) => ({ siapa, dari: p.jalan.dari, ke: p.jalan.ke, terbang: p.jalan.terbang })), (x, n, terakhir) => {
    if (!x || terakhir) suara.main('langkah'); const l = !terakhir && per[x].lewat[n]; if (l) { pindahUang(l, { kecil: true }); suara.main('koin'); panggung.koin(panggung.kepala(x), panggung.atasLapak(n), 2, 0.35); if (panggil < 2 && (!x || Math.random() < 0.3)) { panggil++; balon(panggung.atasLapak(n), panggilan(), 1.1); } }
    if (n === 0 && per[x].gapura) { const g = per[x].gapura; if (g.e === 'uang') { pindahUang(g); kabar(x, 'lewat Gapura, dapat uang'); } else tunda.push(naikKelas(g, `lewat Gapura, ${nama(g.kotak)} jadi ${TINGKAT[g.tingkat]}`)); } }); await Promise.all(tunda); return i;
}
async function jajan(e) { const n = e.kotak; suara.main('bayar'); kabar(e.dari, `jajan di ${nama(n)} punya ${pendek(e.ke).toLowerCase() === 'kamu' ? 'kamu' : pendek(e.ke)}`); if (e.n >= 30 || Math.random() < 0.3) ucap(e.dari, 'bayar'); pindahUang(e); angka(panggung.atasLapak(n), e.n); panggung.koin(panggung.kepala(e.dari), panggung.atasLapak(n), jepit(Math.round(e.n / 6), 3, 12)); await tunggu(0.75); }
async function putar(ev) {
  let i = 0; const tunda = []; if (ev.some((e) => e.e === 'jalan')) i = await putarJalan(ev);
  while (i < ev.length) {
    const e = ev[i];
    if (e.e === 'tutup' || e.e === 'permen' || (e.e === 'uang' && e.sebab === 'jajan')) { const kumpul = []; for (; i < ev.length; i++) { const x = ev[i]; if (x.e === 'uang' && x.sebab === 'jajan') kumpul.push(jajan(x)); else if (x.e === 'tutup') { kabar(x.siapa, `mau jajan, tapi ${nama(x.kotak)} tutup`); kumpul.push(tunggu(0.4)); } else if (x.e === 'permen') { if (x.pakai) { kabar(x.siapa, `jajan di ${nama(x.kotak)} pakai permen`); suara.main('kejutan'); balon(panggung.kepala(x.siapa), 'Bayar pakai permen, ya!'); kumpul.push(tunggu(0.8)); } } else break; } await Promise.all(kumpul); continue; }
    if (e.e === 'uang' && e.sebab === 'lapak') { pindahUang(e); tunda.push(naikKelas(ev[i + 1])); i += 2; await tunggu(0.22); continue; }
    if (e.e === 'uang' && e.sebab === 'omzet') { await Promise.all(tunda.splice(0)); suara.main('koin'); for (; ev[i]?.sebab === 'omzet'; i++) { const x = ev[i]; pindahUang(x, { tanpaAngka: true }); for (const n of milik(s, x.ke)) if (!s.kotak[n].tutup) panggung.koin(panggung.titik(...panggung.atasLapak(n)).setY(0.9), panggung.titik(...panggung.atasLapak(n)).setY(1.9), 1, 0.45); angka(panggung.kepala(x.ke), x.n, true); } await tunggu(0.6); continue; }
    if (e.e === 'uang' && e.sebab === 'arisan') { let n = i; while (ev[n].e !== 'arisan') n++; const w = ev[n].menang; suara.main('kejutan'); toast('Arisan!', `Semua setor ${rb(s.A.arisan)}. Yang dapat ${w ? sebut(w) : 'kamu'}!`, { garis: '#ff5d8f', lama: 1.5 }); await tunggu(0.5); for (; i < n; i++) { pindahUang(ev[i], { kecil: true }); panggung.koin(panggung.kepala(ev[i].dari), panggung.kepala(w), 3, 0.6); } i++; kabar(e.ke, 'dapat arisan'); await tunggu(1.1); continue; }
    if (e.e === 'kejutan') { suara.main(e.jenis === 'hujan' ? 'hujan' : 'kejutan'); const [judul, t] = KEJUTAN[e.jenis], v = e.jenis === 'viral' ? ev[i + 1].kotak : null; kabar(e.siapa, { hujan: 'membawa hujan', viral: `punya ${v === null ? '' : nama(v)} yang mendadak viral`, thr: 'dapat THR', kondangan: 'diundang kondangan', bocor: 'kena ban bocor' }[e.jenis]); const T = toast(judul, v === null ? t : `Ronde depan, harga ${nama(v)} tiga kali lipat.`, { garis: '#8a3df0', lama: 1.5 }); i++; await tunggu(0.45); for (; ['viral'].includes(ev[i]?.e) || ['thr', 'kondangan', 'bocor'].includes(ev[i]?.sebab); i++) if (ev[i].e === 'uang') { pindahUang(ev[i], { kecil: true }); if (ev[i].dari !== null && ev[i].ke !== null) panggung.koin(panggung.kepala(ev[i].dari), panggung.kepala(ev[i].ke), 2); } await T; continue; }
    if (e.e === 'kurang') kabar(e.siapa, `belum sanggup ${s.kotak[e.kotak].milik === e.siapa ? 'menaikkan' : 'buka'} ${nama(e.kotak)}`);
    if (e.e === 'bianglala') { kabar(e.siapa, 'naik bianglala, ronde depan bebas ke mana saja'); suara.main('terbang'); }
    if (e.e === 'suitSelesai') { await adu(e); } if (e.e === 'ronde' || e.e === 'sirene' || e.e === 'selesai') break; i++;
  }
  await Promise.all(tunda);
}
async function adu(e) { suara.main('suit'); e.siapa.forEach((x) => kabar(x, x === e.menang ? `menang suit rebutan ${nama(e.kotak)}` : `kalah suit rebutan ${nama(e.kotak)}`)); const html = `<div class="adu">${e.siapa.map((x, n) => `<div class="${x === e.menang ? 'menang' : 'kalah'}"><img src="${panggung.gambar.suit[e.pilihan[n]]}" alt="${SUIT[e.pilihan[n]][0]}">${pendek(x)}</div>`).join('')}</div>`; await toast(`${e.menang ? besar(sebut(e.menang)) : 'Kamu'} menang!`, e.undian ? `Seri, jadi ${nama(e.kotak)} diundi.` : `Rebutan ${nama(e.kotak)}.`, { html, garis: warna(e.menang), lama: e.siapa.includes(0) ? 1.7 : 1.15 }); }

async function siapkanRazia(terlihat) { document.body.classList.add('razia'); suara.gaya('razia'); suara.sirene(true); panggung.suasana('razia'); panel('Razia!', `Truk ke sisi ${DEPAN[terlihat]}, lalu ke satu sisi rahasia.`, ''); panggung.lihat('razia', 0.7); await panggung.trukDatang(terlihat); suara.main('peluit'); panggung.tandai(PAPAN.map((p, n) => n).filter((n) => sisi(n) === terlihat && s.kotak[n].tingkat).map((n) => [n, '#ff3b4e'])); }
async function putarRazia(ev) {
  const { kena, pilihan } = ev[0], isi = ev.slice(1).filter((e) => !['ronde', 'selesai'].includes(e.e)), punya = s.pemain.map((_, i) => isi.some((e) => e.siapa === i || e.dari === i || e.ke === i)); panggung.tandai([]);
  s.pemain.forEach((_, i) => { if (!punya[i]) return kabar(i, 'tidak punya lapak, jadi aman'); kabar(i, pilihan[i] === 'kabur' ? 'kabur' : 'tetap jualan'); ucap(i, pilihan[i]); }); const lari = isi.filter((e) => e.e === 'kabur'); if (lari.length) suara.main('kabur');
  for (const e of isi) if (e.sebab === 'bongkar') pindahUang(e, { kecil: true }); await Promise.all([tunggu(1), ...lari.map((e) => panggung.kabur(e.kotak))]); lari.forEach((e) => tulisKotak(e.kotak));
  for (const [urut, sisiKena] of kena.entries()) {
    if (urut) { await panggung.trukPindah(sisiKena); suara.main('peluit'); } const di = isi.filter((e) => (e.sebab === 'tebus' || e.e === 'disita') && sisi(e.kotak) === sisiKena); if (!di.length) { await tunggu(0.35); continue; } suara.main('kena'); const sudah = new Set();
    await Promise.all(di.map(async (e) => { const i = e.siapa ?? e.dari; if (!sudah.has(i)) { sudah.add(i); ucap(i, 'kena'); } if (e.e === 'disita') { kabar(i, `kehilangan lapak ${nama(e.kotak)}`); await panggung.angkut(e.kotak); tulisKotak(e.kotak); } else { kabar(i, `menebus ${nama(e.kotak)}`); pindahUang(e); await panggung.koin(panggung.kepala(i), panggung.atasTruk(), 5, 0.6); } })); await tunggu(0.35);
  }
  suara.sirene(false); panggung.trukPergi(); document.body.classList.remove('razia'); const borong = isi.filter((e) => e.sebab === 'borong'); if (borong.length) { suara.main('koin'); const sudah = new Set(); for (const e of borong) { pindahUang(e, { tanpaAngka: true }); angka(panggung.atasLapak(e.kotak), e.n); suara.main('koin', 0.12 * sudah.size); panggung.koin(panggung.titik(0, 0.6, 0.6), panggung.atasLapak(e.kotak), jepit(Math.round(e.n / 6), 2, 6), 0.6); if (!sudah.has(e.ke)) { sudah.add(e.ke); ucap(e.ke, 'lolos'); kabar(e.ke, 'diborong pembeli'); } } await tunggu(1.1); }
  await panggung.lihat('papan', 0.7); suasanaKini();
}

// ---------- Satu permainan penuh ----------
async function main(benih) {
  hentikan(); jeda = false; tokoh = [aku, ...[0, 1, 2, 3].filter((x) => x !== aku)]; s = mulai({ benih }); selisih = s.pemain.map(() => 0); $('awang').textContent = ''; $('toast').hidden = true; document.body.classList.remove('razia');
  panggung.pesta(false); panggung.pajang([]); panggung.pasangPemain(tokoh); buatSkor(); tulisRonde(); panel('', '', ''); tampil('main'); selaras(); suasanaKini(); suara.musik(true); panggung.lihat('papan', 1); await tunggu(0.7); await toast('Pasar dibuka!', `Yang paling kaya setelah ${s.A.ronde} ronde menang.`, { lama: 1.5 });
  while (s.tahap !== 'selesai') {
    const tahap = s.tahap, pilihan = await kumpulkan(); if (tahap !== 'suit' || !$('kabar')) kabarBaru(); const ev = lakukan(s, pilihan); if (tahap === 'razia') await putarRazia(ev); else await putar(ev); await selaras();
    const e = ev.at(-1); if (e.e === 'sirene') await siapkanRazia(e.terlihat); if (e.e === 'ronde') { await tunggu(0.35); tulisRonde(); suasanaKini(); if (e.ke === s.A.ronde - s.A.ramai + 1) { suara.main('naik'); await toast('Jam ramai!', 'Dua ronde terakhir, semua harga dobel.', { lama: 1.5 }); } }
  }
  await tunggu(0.6); hasil();
}
function hasil() {
  const k = s.pemain.map((_, i) => kekayaan(s, i)), urut = [...k.keys()].sort((a, b) => k[b] - k[a]), menang = s.juara.includes(0); sudahMain++; simpan.set('main', sudahMain); suara.musik(false); suara.main(menang ? 'menang' : 'kalah');
  $('juara').textContent = menang ? (s.juara.length > 1 ? 'Seri! Sultannya berdua' : 'Kamu sultan kaki lima!') : `${PEMAIN[tokoh[urut[0]]].nama} jadi sultan`;
  $('peringkat').innerHTML = urut.map((i) => { const nilai = k[i] - s.pemain[i].uang; return `<li class="${i ? '' : 'kamu'}" style="--w:${warna(i)}"><img src="${panggung.gambar.muka[tokoh[i]]}" alt=""><span>${i ? PEMAIN[tokoh[i]].nama : 'Kamu'}<small>${s.pemain[i].uang < 0 ? `Kasbon ${rb(-s.pemain[i].uang)}` : `Uang ${rb(s.pemain[i].uang)}`}, lapak ${rb(nilai)}</small></span><b>${rb(k[i]).replace('-', '−')}</b></li>`; }).join('');
  panggung.tampilkanPapan(false); panggung.pajang(urut.map((i) => tokoh[i])); panggung.pesta(true); panggung.suasana('sorot'); panggung.viral(null); contohPapan(); $('awang').textContent = ''; tampil('hasil'); $('lagi').focus({ preventScroll: true }); setTimeout(() => { if (layar === 'hasil') balon(panggung.titik(0, 1.55, 5.4), ucapan(PEMAIN[tokoh[urut[0]]].id, 'menang'), 4); }, 900);
}

// ---------- Layar, menu, dan ukuran ----------
function sela() {
  const lebar = innerWidth >= innerHeight, kotak = (el) => el.getBoundingClientRect(); if (layar === 'main') return lebar ? { atas: 58, bawah: 8, kiri: 8, kanan: innerWidth - kotak($('panel')).left + 4 } : { atas: kotak($('skor')).bottom - 6, bawah: innerHeight - kotak($('panel')).top + 2, kiri: 4, kanan: 4 };
  const el = $(layar), kaki = kotak(el.querySelector('.kaki')), kepala = kotak(el.firstElementChild); return lebar ? { atas: 30, bawah: 30, kiri: 10, kanan: innerWidth - kaki.left } : { atas: kepala.bottom + 6, bawah: innerHeight - kaki.top - 6, kiri: 10, kanan: 10 };
}
function ukur() { if (!panggung) return; panggung.ukur(sela()); if (s && layar === 'main') tulisRonde(); $('awang').querySelectorAll('.tanda').forEach(letakTanda); $('toast').style.setProperty('--tengah', innerWidth >= innerHeight ? '45%' : `${(sela().atas + innerHeight - sela().bawah) / 2}px`); if (innerWidth >= innerHeight) $('toast').style.left = `${(innerWidth - sela().kanan) / 2}px`; else $('toast').style.left = ''; }
function tampil(nama) { layar = nama; document.body.dataset.layar = nama; for (const x of ['judul', 'main', 'hasil']) $(x).hidden = x !== nama; aturLaju(); if (nama !== 'main') panggung.lihat(nama, 0); else { panggung.tampilkanPapan(true); } ukur(); }
function keJudul() { hentikan(); s = null; jeda = false; mundur = null; pilihKotak = null; suara.sirene(false); suara.gaya('tenang'); suara.musik(true); document.body.classList.remove('razia'); $('toast').hidden = true; $('awang').textContent = ''; panggung.pesta(false); panggung.trukPergi(); panggung.tandai([]); panggung.viral(null); panggung.suasana('sorot'); panggung.tampilkanPapan(false); contohPapan(); panggung.pajang([aku]); tampil('judul'); }
// Papan di belakang tokoh besar diisi lapak supaya pasarnya kelihatan ramai. Kotak tepat di belakangnya dikosongkan supaya tidak menempel di kepala.
function contohPapan() { PAPAN.forEach((p, n) => { if (p.jenis === 'lapak') { const w = (n * 7) % 4; panggung.lapak(n, n === 2 ? 0 : 1 + (n % 3), PEMAIN[w].warna); panggung.balik(n); } panggung.tulis(n); }); }
function pilihTokoh(i) { aku = i; simpan.set('tokoh', i); [...$('pilihTokoh').children].forEach((b, x) => { b.setAttribute('aria-checked', x === i); b.tabIndex = x === i ? 0 : -1; }); panggung.pajang([i]); }
const tulisSuara = () => { $('suaraJudul').textContent = suara.bisu ? 'Suara mati' : 'Suara nyala'; $('suaraJudul').setAttribute('aria-label', suara.bisu ? 'Nyalakan suara' : 'Matikan suara'); };
function gantiSuara() { suara.siap(); suara.bisukan(!suara.bisu); simpan.set('bisu', suara.bisu ? '1' : '0'); tulisSuara(); suara.main('ketuk'); }
let sebelumnya = null;
function bukaLembar(html) { sebelumnya = document.activeElement; $('lembar').firstElementChild.innerHTML = html; $('lembar').hidden = false; $('lembar').querySelector('button')?.focus({ preventScroll: true }); $('lembar').querySelectorAll('[data-tutup]').forEach((b) => { b.onclick = tutupLembar; }); }
function tutupLembar() { suara.main('ketuk'); $('lembar').hidden = true; jeda = false; aturLaju(); if (layar === 'main') suara.musik(true); sebelumnya?.focus?.({ preventScroll: true }); }
const ATURAN = (kembali) => `<h2 id="judulLembar">Cara main</h2><dl><div><dt>Pilih satu dari dua dadu</dt><dd>Semua orang jalan bersamaan. Tiap dadu membawamu ke kotak yang berbeda.</dd></div><div><dt>Buka lapak</dt><dd>Berhenti di kotak kosong untuk membuka lapak. Berhenti lagi di sana supaya gerobakmu jadi tenda, lalu kios.</dd></div><div><dt>Jajan di lapak orang</dt><dd>Berhenti di lapak orang berarti jajan. Cuma lewat pun kena sedikit.</dd></div><div><dt>Hadapi razia</dt><dd>Kabur berarti lapakmu tutup satu ronde. Tetap jualan bisa untung besar, bisa juga harus menebus. Kios tidak bisa kabur.</dd></div><div><dt>Jadi yang paling kaya</dt><dd>Setelah 12 ronde, uang dan nilai lapak dijumlahkan. Kalau uangmu habis, kamu kasbon dulu dan tetap main.</dd></div></dl><button class="utama" type="button" style="width:100%" ${kembali ? 'id="kembaliMenu"' : 'data-tutup'}>${kembali ? 'Kembali' : 'Mengerti'}</button>`;
function bukaMenu() {
  jeda = true; aturLaju(); suara.musik(false); const saklar = (k, teks, ya) => `<button class="saklar" type="button" role="switch" aria-checked="${ya}" id="${k}">${teks}<i></i></button>`;
  bukaLembar(`<h2 id="judulLembar">Istirahat dulu</h2><div class="tumpuk"><button class="utama" type="button" data-tutup>Lanjut main</button>${saklar('sSuara', 'Suara', !suara.bisu)}${saklar('sWaktu', 'Batas waktu memilih', pakaiWaktu)}<button class="lain" type="button" id="mCara">Cara main</button><button class="lain" type="button" id="mUlang">Ulang dari ronde 1</button><button class="lain" type="button" id="mKeluar">Keluar ke layar awal</button></div>`);
  $('sSuara').onclick = () => { gantiSuara(); $('sSuara').setAttribute('aria-checked', !suara.bisu); }; $('sWaktu').onclick = () => { pakaiWaktu = !pakaiWaktu; simpan.set('waktu', pakaiWaktu ? '1' : '0'); if (!pakaiWaktu) { mundur = null; $('waktu').className = 'mati'; } $('sWaktu').setAttribute('aria-checked', pakaiWaktu); suara.main('ketuk'); };
  $('mCara').onclick = () => { $('lembar').firstElementChild.innerHTML = ATURAN(true); $('kembaliMenu').onclick = bukaMenu; $('kembaliMenu').focus(); }; $('mUlang').onclick = () => { $('lembar').hidden = true; mulaiMain(); }; $('mKeluar').onclick = () => { $('lembar').hidden = true; keJudul(); };
}
const mulaiMain = () => { suara.siap(); suara.sirene(false); panggung.trukPergi(); mundur = null; pilihKotak = null; main(q.get('benih') ? +q.get('benih') : (Math.random() * 2 ** 31) | 0); };

$('mulai').onclick = $('lagi').onclick = mulaiMain; $('gantiTokoh').onclick = () => { suara.main('ketuk'); keJudul(); }; $('caraMain').onclick = () => { suara.siap(); suara.main('ketuk'); bukaLembar(ATURAN(false)); }; $('suaraJudul').onclick = gantiSuara; $('menu').onclick = () => { suara.main('ketuk'); bukaMenu(); };
$('adegan').addEventListener('pointerdown', (e) => { if (!pilihKotak || jeda) return; const n = panggung.kotakDi(e.clientX, e.clientY); if (n >= 0) pilihKotak(n); });
addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!$('lembar').hidden) tutupLembar(); else if (layar === 'main') bukaMenu(); } else if (layar === 'main' && $('lembar').hidden && /^[1-3]$/.test(e.key)) $('isi').querySelectorAll('.pilihan button,.tiga button')[+e.key - 1]?.click(); else if (layar === 'judul' && $('lembar').hidden && /^Arrow(Left|Right)$/.test(e.key)) { pilihTokoh((aku + (e.key === 'ArrowRight' ? 1 : 3)) % 4); $('pilihTokoh').children[aku].focus(); } });
addEventListener('resize', ukur); document.addEventListener('visibilitychange', () => { const c = suara.konteks; if (!c) return; if (document.hidden) c.suspend(); else c.resume(); });

let lama = 0, detak = -1;
function bingkai(kini) {
  requestAnimationFrame(bingkai); const dt = Math.min(0.1, (kini - lama) / 1000 || 0.016); lama = kini; const sibuk = majukan(dt);
  if (mundur && !jeda) { mundur.t -= dt * (CEPAT || 1); const k = Math.max(0, mundur.t / mundur.total), el = $('waktu'); el.firstChild.style.transform = `scaleX(${k})`; el.classList.toggle('gawat', mundur.t < 4); const d = Math.ceil(mundur.t); if (d !== detak && d <= 3 && d > 0) suara.main('waktu'); detak = d; if (mundur.t <= 0) { const h = mundur.habis; mundur = null; h(); } }
  panggung.gambarkan(jeda ? 0 : dt, sibuk);
}
await Promise.all([document.fonts.load('40px Shrikhand'), document.fonts.load('600 14px Jakarta'), document.fonts.load('800 40px Jakarta')]).catch(() => {});
try {
  panggung = buatPanggung($('adegan')); $('pilihTokoh').innerHTML = PEMAIN.map((p, i) => `<button type="button" role="radio"><img src="${panggung.gambar.muka[i]}" alt="">${p.nama}</button>`).join(''); [...$('pilihTokoh').children].forEach((b, i) => { b.onclick = () => { suara.siap(); suara.main('ketuk'); pilihTokoh(i); }; }); tulisSuara(); pilihTokoh(aku); keJudul(); $('muat').remove(); requestAnimationFrame(bingkai);
  window.sultan = { get s() { return s; }, get layar() { return layar; }, get uang() { return uang; }, panggung, suara, laju, mulaiMain, hasil, get mundur() { return mundur; } }; window.siap = true;
} catch (e) { console.error(e); $('muat').textContent = 'Browser ini belum bisa menampilkan gambar 3D. Coba buka lewat Chrome atau Safari versi terbaru.'; }
