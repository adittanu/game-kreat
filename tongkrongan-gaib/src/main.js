// Jalannya permainan: layar judul, ronde lawan bot, ronde di meja online, peragaan tiap kejadian, dan hasilnya.
// Aturannya ada di aturan.js. Di sini hanya urutan tampil: aksi masuk ke lakukan() atau dikirim ke server, lalu kejadiannya diperagakan satu per satu lewat antrean.
import { bolehJadiSasaran, bolehKliwon, lakukan, mulai, pandangan, tingkatKunti } from './aturan.js';
import { pikirkan, reaksiNengok } from './bot.js';
import { HANTU, KALAH_LEWAT, MEJA, PERTAMA, REAKSI, mengalah, terbuka as sudahTerbuka } from './malam.js';
import { KURSI, buka, keLayar, keMeja } from './kursi.js';
import { buatOnline } from './online.js';
import { buatAdegan } from './adegan.js';
import { buatHud } from './hud.js';
import { buatJam, melempar } from './gerak.js';
import { buatRasa } from './rasa.js';
import { buatSuara } from './suara.js';
import { buatTangan, salinRupa } from './tangan.js';
import { WARNA, muatPotret, rupaKartu } from './kartu.js';
import { LETAK } from './panggung.js';
import { CELETUK, CERITA, JURUS, KARTU, KEJUTAN, NAMA, TEMAN, sebut } from './kata.js';

const $ = (s) => document.querySelector(s), badan = document.body, halus = !matchMedia('(prefers-reduced-motion: reduce)').matches, acak = Math.random, pilih = (d) => d[Math.floor(acak() * d.length)];
const SISI = [0, -0.6, 0, 0.6], potret = (n) => new URL(`../gambar/potret-${n}.webp`, import.meta.url).href;
const SENTER = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#ffd98c" d="M3 9.5 11 7v10l-8-2.5z"/><path fill="#fff4d4" d="M12 8.2h9v7.6h-9z"/><path fill="#5a3a78" d="M15 10.6h3v2.6h-3z"/></svg>';

// ---------- Siapa duduk di mana ----------
// Kursi 0 selalu pemilik HP, lalu kiri, belakang, dan kanan. Waktu lawan bot susunannya tetap, sedangkan di meja online tergantung hantu yang dia pilih.
const BIASA = [{ id: 'pemain', nama: 'Kamu' }, ...HANTU.map((id) => ({ id, nama: NAMA[id] }))]; let duduk = BIASA;
const nama = (i) => duduk[i].nama, kecil = (i) => (i === 0 ? 'kamu' : nama(i)), di = (id) => duduk.findIndex((o) => o.id === id);   // di(): nomor kursi satu hantu, atau -1 kalau tidak ikut

// ---------- Catatan pemain di HP-nya sendiri ----------
const KUNCI = 'tongkrongan-gaib', catatan = { selesai: [], lewat: [], kalah: {}, teman: 'kamu', suara: true, getar: true, kenal: [], nama: '', hantu: null };
try { const c = JSON.parse(localStorage.getItem(KUNCI)) || {}; for (const n of ['selesai', 'lewat']) if (Array.isArray(c[n])) catatan[n] = MEJA.map((m) => m.id).filter((id) => c[n].includes(id)); if (c.kalah && typeof c.kalah === 'object') for (const m of MEJA) catatan.kalah[m.id] = Math.max(0, Math.floor(c.kalah[m.id]) || 0); if (TEMAN.some((t) => t.id === c.teman)) catatan.teman = c.teman; catatan.suara = c.suara !== false; catatan.getar = c.getar !== false; if (Array.isArray(c.kenal)) catatan.kenal = c.kenal.filter((n) => n === 'nengok'); if (typeof c.nama === 'string') catatan.nama = c.nama; if (KURSI.includes(c.hantu)) catatan.hantu = c.hantu; } catch { /* penyimpanan diblokir: tetap bisa main, hanya tidak tercatat */ }
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(catatan)); } catch { /* lihat di atas */ } };
const terbuka = (n) => sudahTerbuka(n, catatan), temanAda = () => TEMAN.filter((t) => !t.dari || catatan.selesai.includes(t.dari));

const jam = buatJam(), suara = buatSuara(), kartuDi = $('#tangan');
let adegan, hud, tangan, rasa, online, mode = 'muat', sesi = null, dipilih = 0, dpr = Math.min(window.devicePixelRatio || 1, 2), warnai = true, sentuhan = 0;
const warnaKartu = (k) => (k.warna ? WARNA[k.warna].muda : '#efc76a');
const lapor = (e) => { console.error(e); gaib.galat.push(String(e?.stack || e)); };

// ---------- Jam malam ----------
const menit = (j) => { const [a, b] = j.split('.').map(Number); return a * 60 + b; };
const pukul = (m, u) => { const a = menit(m.jam), n = Math.floor(a + ((menit(m.sampai) - a + 1440) % 1440) * Math.min(1, u)) % 1440; return `${String(Math.floor(n / 60)).padStart(2, '0')}.${String(n % 60).padStart(2, '0')}`; };

// ---------- Tata letak ----------
function tata() {
  const { W, H, tepi } = hud.ukur(), gepeng = W > H; let aman; if (mode === 'main') aman = hud.tataMain(); else aman = gepeng ? { x0: W * 0.48, x1: W - tepi.n - 8, y0: tepi.a + 6, y1: H * 0.97 } : { x0: tepi.k, x1: W - tepi.n, y0: tepi.a + H * 0.17, y1: H * 0.66 };   // di layar lebar, tulisannya di kiri dan mejanya di kanan
  adegan.atur(W, H, dpr, aman); if (mode === 'main') hud.pasangLetak();
}

// ---------- Celetukan ----------
// Angka acak dari 0 sampai 1. Di meja online hasilnya sama di semua HP, jadi yang duduk berdekatan melihat celetukan yang sama.
const sidik = (teks) => { let h = 2166136261; for (let i = 0; i < teks.length; i++) h = Math.imul(h ^ teks.charCodeAt(i), 16777619); h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const undi = (kunci, i = -1) => (sesi?.online ? sidik([online.kode, sesi.ronde, sesi.peraga, keMeja(i, sesi.aku), kunci].join('|')) : acak());
const terakhir = {}; function celetuk(i, jenis) { const id = duduk[i].id, d = CELETUK[id]?.[jenis]; if (!d) return ''; let n = Math.floor(undi('baris ' + jenis, i) * d.length); if (!sesi?.online && d.length > 1 && n === terakhir[id + jenis]) n = (n + 1) % d.length; terakhir[id + jenis] = n; return d[n]; }
const ngomong = (i, jenis, peluang = 1) => { if (i > 0 && undi('ngomong ' + jenis, i) < peluang) hud.bicara(i, celetuk(i, jenis)); };
// Salah satu yang di meja nyeletuk, kecuali kursi yang disebut. Kalau yang kebagian pemilik HP, di layarnya sendiri tidak ada apa-apa.
function saksi(jenis, peluang = 1, bukan = -1) {
  if (undi('saksi ' + jenis, bukan) >= peluang) return; const S = sesi, calon = [0, 1, 2, 3].filter((i) => (S?.online ? i !== keMeja(bukan, S.aku) : i > 0 && i !== bukan)), p = calon[Math.floor(undi('pilih ' + jenis, bukan) * calon.length)]; ngomong(S?.online ? keLayar(p, S.aku) : p, jenis);
}
const muka = (i, rupa, lama = 1300) => { if (i > 0 && !(duduk[i].id === 'kunti' && adegan.kuntiDi === 0)) adegan.muka(i, rupa, lama); };

// ---------- Menampilkan keadaan ----------
// tampil menyimpan apa yang sudah kelihatan di layar. Mesin aturan boleh lebih maju, karena kejadiannya masih menunggu diperagakan.
// Waktu mati lampu hanya warnanya yang diteruskan, jadi gambar dan urutan kartunya juga tidak membocorkan isinya.
const samarkan = (S, d) => (S.tampil.gelap && !S.tampil.kartuKorban ? d.map((k) => (k.warna ? { id: k.id, warna: k.warna, samar: true } : k)) : d);
const lihatTangan = (S, sembunyi) => tangan.pasang(samarkan(S, S.tampil.kartuKorban || S.tampil.kartu), { sembunyi });
// berikut: yang giliran sesudah pemain. Dialah yang kena kalau pemain membuang kartu + atau Mas Poci.
function segarkan(S) { const t = S.tampil, berikut = t.giliran === 0 && t.dalang === null ? (t.arah + 4) % 4 : -1; for (const i of [1, 2, 3]) { hud.orang(i, { jumlah: t.jumlah[i], jalan: t.giliran === i, berikut: berikut === i, kliwon: t.sudah[i] && t.jumlah[i] === 1, pergi: duduk[i].pergi }); adegan.jumlah(i, t.jumlah[i]); } hud.warna(t.atas && t.atas.warna !== t.warna ? t.warna : null); suara.suasana({ tegang: tegang(S) ? 1 : 0 }); }
// Musiknya sedikit lebih cepat waktu rondenya hampir selesai.
const tegang = (S) => S.tampil.giliran >= 0 && (S.tampil.jumlah.some((n) => n <= 2) || S.s.giliranKe >= S.meja.batas - 8);
function aturTombol(S) {
  const v = pandangan(S.s, 0), r = S.s.rawan; hud.aturKliwon(S.teriak === S.n && S.online ? 'sudah' : r > 0 && S.rawan === r ? 'pergoki' : r === 0 ? 'buru' : v.bisaKliwon && S.menunggu ? 'bisa' : v.pemain[0].kliwon && v.pemain[0].jumlah <= 2 ? 'sudah' : 'mati');
  const j = JURUS[v.jurus]; hud.aturJurus({ nama: j.nama, gambar: j.milik === 'kamu' ? SENTER : potret(j.milik), bisa: S.menunggu && v.bisaJurus, terpakai: v.jurusTerpakai });
}
// Kartu apa saja yang boleh dibuang, dalam kata-kata.
function syaratBuang(v) { const a = v.atas, w = `kartu ${v.warna}`; return a.jenis === 'angka' ? `${w} atau angka ${a.angka}` : a.warna && !(a.jenis === 'kunti' && v.warna === 'merah') ? `${w} atau ${KARTU[a.jenis].nama}` : w; }
function kenapaTidak(S) { const v = pandangan(S.s, 0); return v.tahap === 'simpan' ? 'Cuma kartu yang baru kamu ambil yang boleh dibuang.' : v.utang ? `Lagi kena +${v.utang}. Yang bisa membalas cuma kartu +.` : `Belum cocok. Buang ${syaratBuang(v)}.`; }
function petunjuk(S, v) {
  const ambil = () => S.jawab?.({ jenis: 'ambil' }), punya = v.cocok.length > 0, satu = [{ teks: 'Ambil kartu', pokok: true, aksi: ambil }], u = v.utang;
  if (v.korban !== null) return [`Main buat ${nama(v.korban)}`, punya ? 'Buang kartu terbaiknya, atau suruh dia ambil.' : 'Kartunya nggak ada yang cocok.', [{ teks: u ? `Suruh ambil ${u}` : 'Suruh ambil', pokok: !punya, aksi: ambil }]];
  if (v.tahap === 'simpan') return ['Eh, cocok!', 'Mau langsung dibuang?', [{ teks: 'Buang', pokok: true, aksi: () => pilihKartu(S, v.barusan) }, { teks: 'Simpan', aksi: () => S.jawab?.({ jenis: 'lewat' }) }]];
  if (u) return [`Kamu kena +${u}`, v.gelap ? 'Tebak kartu + mu yang mana, atau terima saja.' : punya ? 'Balas pakai kartu +, atau terima saja.' : 'Kamu nggak punya kartu + buat membalas.', [{ teks: `Ambil ${u}`, pokok: !punya, aksi: ambil }]];
  if (v.kunti?.di === 0) { const merah = v.kartu.some((k) => k.warna === 'merah'); return ['Mbak Kunti nempel!', !merah ? 'Kamu nggak punya kartu merah. Coba ambil satu.' : v.kunti.tingkat === 1 ? 'Kesempatan terakhir. Buang kartu merah sekarang.' : 'Buang kartu merah sebelum ketawanya habis.', merah ? [] : satu]; }
  if (v.gelap) return ['Giliranmu', `Kartu ${v.warna} pasti cocok. Yang lain untung-untungan.`, []];
  if (punya && v.bisaKliwon) return ['Giliranmu', 'Teriak Kliwon dulu, baru buang satu kartu.', []];
  return ['Giliranmu', punya ? `Buang ${syaratBuang(v)}.` : 'Nggak ada yang cocok.', punya ? [] : satu];
}
function petunjukLawan(S) {
  const t = S.tampil, i = t.giliran; if (S.s.rawan === 0) return hud.pesan('Tinggal satu!', 'Teriak Kliwon sebelum ketahuan.'); if (t.dalang > 0 && i === 0) return hud.pesan(`${nama(t.dalang)} pegang kartumu`, 'Kamu cuma bisa lihat.');
  if (t.kunti?.di === 0) return hud.pesan('Mbak Kunti nempel!', 'Siapkan kartu merah buat giliranmu.'); if (i > 0) hud.pesan(`Giliran ${nama(i)}`, S.s.rawan > 0 && S.rawan === S.s.rawan ? `${nama(S.rawan)} lupa teriak Kliwon. Pergoki dia!` : '');
}
function ajak(S) { const v = pandangan(S.s, 0); tangan.tandai(v.cocok, true, v.gelap > 0 && v.korban === null && v.tahap === 'main'); hud.ambil(v.tahap === 'main', !v.cocok.length); hud.pesan(...petunjuk(S, v)); aturTombol(S); }

// ---------- Aksi masuk ke aturan, kejadiannya masuk ke antrean peragaan ----------
const laku = (S, siapa, aksi) => peragakan(S, lakukan(S.s, siapa, aksi), S.s);
// s: keadaan sesudah semua kejadian ini. Di meja online, permainannya bisa sudah lebih maju daripada yang sedang diperagakan.
function peragakan(S, ev, s, n = 0) {
  const ke = s.giliranKe; S.tunda++; gaib.aksi++; susul(S);
  S.antre = S.antre.then(async () => { S.peraga = n; for (const e of ev) { if (S.tanda.aborted) return; await PERAGAAN[e.e]?.(S, e, ke, s, ev); } await Promise.all(S.sambil.splice(0)); }).catch(lapor).then(() => { S.tunda--; if (S.tanda.aborted) return; susul(S); if (!S.tunda) { selaraskan(S); if (S.online) kabariSiap(S); } }); return S.antre;
}
// Kalau layar ketinggalan dari meja online, animasinya dipercepat sampai menyusul.
const susul = (S) => { jam.susul = !S.online || S.tunda < 2 ? 1 : S.tunda < 4 ? 1.8 : 3; };
// Pengaman: kalau yang tampil berbeda dari aturan, aturan yang benar.
function selaraskan(S) {
  const t = S.tampil, s = S.s, id = (d) => d.map((k) => k.id).sort((a, b) => a - b).join(); let beda = id(t.kartu) !== id(s.pemain[0].kartu) || s.pemain.some((p, i) => p.kartu.length !== t.jumlah[i]) || t.warna !== s.warna || t.gelap !== s.gelap > 0 || (t.kunti?.di ?? -1) !== (s.kunti?.di ?? -1) && s.tahap !== 'selesai';
  if (beda) { gaib.selisih.push({ tampil: JSON.stringify({ kartu: id(t.kartu), jumlah: t.jumlah, warna: t.warna, gelap: t.gelap, kunti: t.kunti }), aturan: JSON.stringify({ kartu: id(s.pemain[0].kartu), jumlah: s.pemain.map((p) => p.kartu.length), warna: s.warna, gelap: s.gelap, kunti: s.kunti }) }); t.kartu = s.pemain[0].kartu.map((k) => ({ ...k })); t.jumlah = s.pemain.map((p) => p.kartu.length); t.warna = s.warna; t.gelap = s.gelap > 0; }
  if (S.online) kenali(S, s.pemain[0].kartu);   t.sudah = s.pemain.map((p) => p.kliwon); t.sisa = s.tumpukan.length; adegan.sisa(t.sisa); lihatTangan(S); segarkan(S); if (S.menunggu && !S.bertanya) ajak(S); else { aturTombol(S); if (!S.menunggu && s.tahap !== 'selesai') petunjukLawan(S); }
}
// Di meja online, kartu yang datang waktu mati lampu baru diketahui isinya setelah lampunya nyala.
function kenali(S, daftar) { const jelas = new Map(daftar.filter((k) => k && !k.samar).map((k) => [k.id, k])); S.tampil.kartu = S.tampil.kartu.map((k) => (k.samar && jelas.has(k.id) ? { ...jelas.get(k.id) } : k)); }

// Kartu untuk pemain: terbang dari tumpukan, terbalik di jalan, lalu masuk ke tangan.
async function terima(S, daftar) {
  const t = S.tampil, ids = daftar.map((k) => k.id), asal = t.kartuKorban; if (asal) { t.kartu.push(...daftar); t.jumlah[0] += daftar.length; return; } t.kartu.push(...daftar); lihatTangan(S, ids);
  await Promise.all(daftar.map(async (k, i) => { const jeda = i * Math.min(120, 620 / daftar.length); jam.tunggu(jeda).then(() => { if (!S.tanda.aborted) suara.bunyi('ambil'); }); await hud.terbangkan(samarkan(S, [k])[0], adegan.sudutKartu('ambil'), tangan.sudut(k.id), { lama: 400, balik: true, tunda: jeda, tinggi: 46 }); t.jumlah[0]++; tangan.sembunyi(k.id, false); }));
}
const kembaliDuduk = async () => { if (adegan.kuntiDi !== adegan.RUMAH) await adegan.pindahKunti(adegan.RUMAH, 0); };

const PERAGAAN = {
  async buang(S, e) {
    const t = S.tampil, daftar = t.kartuKorban && e.dalang === 0 ? t.kartuKorban : e.siapa === 0 ? t.kartu : null; hud.siar(`${nama(e.siapa)} buang ${sebut(e.kartu)}.`);
    if (daftar) {
      if (e.siapa === 0 && e.dalang > 0) { tangan.tandai([e.kartu.id], true); await jam.tunggu(650); }
      const dari = tangan.sudut(e.kartu.id), putar = LETAK.buang[1] + (acak() - 0.5) * 0.6, i = daftar.findIndex((k) => k.id === e.kartu.id); if (i >= 0) daftar.splice(i, 1); tangan.tandai([], false); lihatTangan(S); suara.bunyi('kartu'); const laju = e.siapa === 0 ? tangan.laju(e.kartu.id) : 0; if (dari) await hud.terbangkan(e.kartu, dari, adegan.sudutKartu('buang', putar), { lama: 320 / (1 + laju * 0.55), tinggi: laju ? 14 : 30, ease: melempar }); if (S.tanda.aborted) return; adegan.tiba(e.kartu, putar, laju);
    } else { suara.bunyi('kartu', SISI[e.siapa]); await adegan.lempar(e.siapa, e.kartu); }
    suara.bunyi('taruh'); rasa.kartu(e.kartu, { di: adegan.titikBuang(), warna: warnaKartu(e.kartu), aku: e.siapa === 0 }); t.jumlah[e.siapa]--; t.atas = e.kartu; if (e.kartu.warna) { t.warna = e.kartu.warna; adegan.warna(t.warna); } segarkan(S); aturTombol(S);
    if (e.siapa > 0 && e.dalang === null && ['tambah2', 'wowo', 'poci', 'kunti', 'kesurupan'].includes(e.kartu.jenis)) { ngomong(e.siapa, 'serang', 0.5); muka(e.siapa, 'senang'); }
    if (t.jumlah[e.siapa] === 2 && (S.online || e.siapa === 0)) saksi('dikit', 0.6, e.siapa);
  },
  async warna(S, e) { S.tampil.warna = e.warna; adegan.warna(e.warna); segarkan(S); suara.bunyi('warna'); hud.siar(`Warnanya sekarang ${e.warna}.`); await jam.tunggu(320); },
  async utang(S, e) {
    S.tampil.utang = e.jumlah; hud.utang(e.jumlah); suara.bunyi('utang', e.jumlah); adegan.besarkan(e.jumlah); if (!e.pindah) muka(di('wowo'), 'senang', 1500); if (e.jumlah >= 6) rasa(e.jumlah >= 10 ? 'besar' : 'sedang', { aku: e.untuk === 0 });
    if (e.jumlah >= 8) await hud.seru(`+${e.jumlah}!`, di('wowo') ? 'Om Wowo makin gede.' : 'Badanmu makin gede.', 900); else await jam.tunggu(380);
  },
  async lompat(S, e) { const p = di('poci'); suara.bunyi('lompat', SISI[p]); adegan.lompat(p, 0.5, 1, () => rasa('kecil', { guncang: 0.3, percik: 6, pukul: 0.3, di: adegan.titikKaki(p), warna: '#e8dcff', aku: e.siapa === 0 })); await hud.seru('Lompat!', e.siapa === 0 ? (p ? 'Giliranmu dilompati Mas Poci.' : 'Giliranmu dilompati.') : `${nama(e.siapa)} nggak kebagian giliran.`, 1000); ngomong(e.siapa, 'dilompat', 0.6); },
  async balik(S, e) { S.tampil.arah = e.arah; adegan.arah(e.arah); suara.bunyi('balik'); await hud.seru('Putar arah!', '', 700); },
  async ambil(S, e) {
    const t = S.tampil, n = e.kartu.length ?? e.kartu, i = e.siapa; if (e.sebab === 'utang' || e.sebab === 'salah') { hud.utang(0); if (t.utang) adegan.besarkan(0); t.utang = 0; } hud.siar(`${nama(i)} ambil ${n} kartu.`); t.sisa -= n;
    if (i === 0) { if (n > 1 || e.sebab === 'jelangkung') suara.bunyi('kocok'); await terima(S, e.kartu); adegan.sisa(Math.max(1, t.sisa)); segarkan(S); if (e.sebab === 'utang') muka(di('wowo'), 'senang', 1500); return; }
    if (n > 1) suara.bunyi('kocok'); const beri = adegan.beri(i, n, (q) => { t.jumlah[i] += q; suara.bunyi('ambil', SISI[i]); segarkan(S); }); adegan.sisa(Math.max(1, t.sisa));
    if (e.sebab === 'jelangkung' || e.sebab === 'gebrak') { S.sambil.push(beri); await jam.tunggu(170); return; } await beri; if (S.tanda.aborted) return;
    if (n > 1) { muka(i, duduk[i].id === 'poci' ? 'kaget' : 'sebal', 1900); ngomong(i, 'kena', 0.7); if (duduk[i].id !== 'kunti' && n >= 4) { adegan.ngambek(i, true); jam.tunggu(4200).then(() => adegan.ngambek(i, false)); } } else if (e.sebab === 'biasa') ngomong(i, 'ambil', 0.14);
  },
  async cocok(S, e) { if (e.siapa) await jam.tunggu(260); },
  async kocok(S, e, ke, s) { suara.bunyi('kocok'); S.tampil.sisa = s.tumpukan.length; adegan.sisa(S.tampil.sisa || 1); await jam.tunggu(260); },
  async kunti(S, e) {
    const t = S.tampil; t.kunti = e.di < 0 ? null : { di: e.di, tingkat: e.tingkat }; badan.classList.toggle('nempel', e.di === 0); suara.suasana({ dekat: e.di === 0 ? 1 : 0 });
    if (e.di < 0) { await kembaliDuduk(); return; } if (e.dari === 0) ngomong(di('kunti'), 'pamit', 0.8);
    if (e.di === 0) { suara.bunyi('hihi', 4); hud.pesan('Mbak Kunti nempel!', 'Makin pelan ketawanya, makin dekat dia.'); hud.hihi(4, 0); hud.siar('Mbak Kunti nempel di kamu. Buang kartu merah supaya dia pindah.'); await adegan.pindahKunti(0, e.tingkat); rasa('sedang', { percik: 0, pukul: 0, tahan: 0, getar: [40, 60, 40], aku: true }); await jam.tunggu(520); return; }
    suara.bunyi('hihi', 3, SISI[e.di]); await adegan.pindahKunti(e.di, 0); hud.hihi(3, e.di); muka(e.di, duduk[e.di].id === 'wowo' ? 'sebal' : 'kaget', 1500); await jam.tunggu(260);
  },
  async hihi(S, e) {
    if (S.tampil.kunti) S.tampil.kunti.tingkat = e.tingkat; suara.bunyi('hihi', e.tingkat, e.di === 0 ? 0 : SISI[e.di] || 0.2); hud.hihi(e.tingkat, e.di); if (e.di !== 0) { await jam.tunggu(180); return; }
    adegan.pindahKunti(0, e.tingkat); if (e.tingkat <= 2) rasa('sentuh', { getar: [18, 110, 28], aku: true }); hud.siar(e.tingkat === 1 ? 'Ketawa Mbak Kunti tinggal bisikan. Dia sudah dekat sekali.' : 'Ketawa Mbak Kunti makin pelan.'); await jam.tunggu(420);
  },
  async kaget(S, e) {
    if (e.siapa === 0) { suara.bunyi('kaget'); if (halus && catatan.getar) hud.kilat(0.45); rasa('besar', { guncang: 1, percik: 0, getar: [60, 40, 130], aku: true }); hud.hihi(5, 0); adegan.pindahKunti(0, halus ? 0 : 1); await jam.tunggu(300); await hud.seru('Kaget, kan?', 'Ambil 5 kartu.', 1500); await jam.tunggu(700); return; }
    suara.bunyi('hihi', 4, SISI[e.siapa]); hud.hihi(4, e.siapa); adegan.kuntiMelompat(); rasa('sedang', { percik: 0 }); muka(e.siapa, 'kaget', 2200); adegan.lompat(e.siapa, 0.25, 1); await hud.seru('Kaget!', `${nama(e.siapa)} ambil 5 kartu.`, 1200);
  },
  async nengok(S, e) { hud.diam(); hud.siar(`${nama(e.oleh)} buang kartu jangan nengok.`); await jam.tunggu(260); },
  async nengokHasil(S, e) { const d = e.kalah.map((i, n) => (n ? kecil(i) : nama(i))), siapa = d.length > 1 ? `${d.slice(0, -1).join(', ')} dan ${d.at(-1)}` : d[0]; await hud.catatanMerem(`${siapa} ${e.ngintip ? 'ngintip' : 'paling telat'}`, d.length > 1 ? 'Masing-masing ambil 2 kartu.' : 'Ambil 2 kartu.', (e.hasil || S.hasil).map((h, i) => ({ ...h, nama: nama(i), kena: e.kalah.includes(i) }))); for (const i of e.kalah) ngomong(i, 'telat', 0.8); },
  async rasuk(S, e) {
    suara.bunyi('rasuk'); S.rasuk = e.korban; if (e.korban === 0) { badan.classList.add('rasuk'); rasa('sedang', { percik: 0, getar: [30, 50, 30, 50, 60], aku: true }); await hud.seru('Kamu kesurupan!', `${nama(e.dalang)} yang pegang kartumu.`, 1500); await jam.tunggu(500); return; }
    adegan.rasuki(e.korban, true); await hud.seru('Kesurupan!', e.dalang === 0 ? `Sekarang kamu yang main buat ${nama(e.korban)}.` : `${nama(e.dalang)} merasuki ${kecil(e.korban)}.`, 1300); await jam.tunggu(350);
  },
  async sadar(S, e) { suara.bunyi('sadar'); S.tampil.kartuKorban = null; badan.classList.remove('rasuk'); lihatTangan(S); if (e.siapa > 0) { await adegan.rasuki(e.siapa, false); ngomong(e.siapa, 'sadar', 0.55); } else await jam.tunggu(200); },
  async jelangkung(S, e) {
    const k = KEJUTAN[e.kejutan], t = S.tampil; suara.bunyi('jelangkung'); hud.diam(); adegan.munculJelangkung(...k.papan); rasa('sedang', { tahan: 0, percik: 0, aku: true }); S.jelangkung = true; badan.classList.add('tamu'); for (const i of [1, 2, 3]) muka(i, 'kaget', 1200); await jam.tunggu(420); await hud.seru(k.judul, k.isi + (e.warna ? e.warna + '.' : ''), 1700, true); await jam.tunggu(700);
    if (e.kejutan === 'gelap') { t.gelap = true; suara.bunyi('padam'); suara.suasana({ gelap: 1 }); await adegan.gelapkan(true); lihatTangan(S); } if (e.warna) { t.warna = e.warna; adegan.warna(e.warna); suara.bunyi('warna'); segarkan(S); } if (e.arah) { t.arah = e.arah; adegan.arah(e.arah); suara.bunyi('balik'); }
  },
  async sedekah(S, e) {
    const t = S.tampil; t.sisa++; if (e.siapa > 0) { t.jumlah[e.siapa]--; adegan.kepul(adegan.kepalaDunia(e.siapa), 0.7); suara.bunyi('sedekah'); segarkan(S); await jam.tunggu(260); return; }
    const dari = tangan.sudut(e.kartu.id); t.kartu = t.kartu.filter((k) => k.id !== e.kartu.id); t.jumlah[0]--; lihatTangan(S); suara.bunyi('sedekah'); if (dari) await hud.terbangkan(samarkan(S, [e.kartu])[0], dari, adegan.sudutKartu('ambil'), { lama: 420, tinggi: 40 });
  },
  async terang(S, e, ke, s, ev) { S.tampil.gelap = false; if (S.online) kenali(S, [...s.pemain[0].kartu, ...ev.map((x) => x.siapa === 0 && x.kartu?.id !== undefined && x.kartu)]); suara.bunyi('nyala'); suara.suasana({ gelap: 0 }); await adegan.gelapkan(false); lihatTangan(S); hud.siar('Lampunya nyala lagi.'); },
  async salah(S, e) { suara.bunyi('salah'); if (e.siapa === 0) { tangan.goyang(e.kartu.id); rasa('sentuh', { getar: [12, 40, 12], aku: true }); } await hud.seru('Salah tebak!', e.kartu ? `Itu ternyata ${sebut(e.kartu)}.` : `Kartu ${nama(e.siapa)} nggak cocok.`, 1300); await jam.tunggu(500); },
  async rawan(S, e) { S.rawan = e.siapa; S.sejakRawan = performance.now(); aturTombol(S); if (!S.online) cobaPergoki(S, e.siapa); },
  async kliwon(S, e) { S.tampil.sudah[e.siapa] = true; segarkan(S); aturTombol(S); if (!e.siapa) return; suara.bunyi('kliwon', duduk[e.siapa].id); muka(e.siapa, 'senang'); hud.bicara(e.siapa, celetuk(e.siapa, 'kliwon')); rasa('sedang', { tahan: 0, percik: 0, guncang: 0.3 }); await hud.seru('Kliwon!', `Kartu ${nama(e.siapa)} tinggal satu.`, 1000); },
  async pergoki(S, e) { S.rawan = null; aturTombol(S); rasa('sedang', { percik: 0, aku: e.siapa === 0 || e.oleh === 0 }); if (e.oleh) suara.bunyi('pergoki'); muka(e.siapa, 'kaget'); const s = hud.seru('Kepergok!', `${nama(e.siapa)} lupa teriak Kliwon.${S.online ? ` Ketahuan ${kecil(e.oleh)}.` : ''}`, 1200); if (e.oleh) ngomong(e.oleh, 'pergoki'); else ngomong(e.siapa, 'kepergok'); await s; },
  // Tiap jurus milik satu hantu, jadi hantunya yang memperagakan, juga waktu jurusnya sedang dipinjam pemain.
  async jurus(S, e) {
    const j = JURUS[e.jurus], i = e.siapa, p = di(j.milik), utang = S.tampil.utang; aturTombol(S); hud.siar(`${nama(i)} pakai jurus ${j.nama.toLowerCase()}.`);
    if (e.jurus === 'gebrak') { hud.seru('Gebrak meja!', i ? `${nama(i)} menggebrak. Yang lain ambil 1 kartu.` : 'Semua lawan ambil 1 kartu.', 1100); await jam.tunggu(150); await adegan.hentak(p, () => { suara.bunyi('gebrak'); rasa('besar', { di: adegan.titikBuang(), aku: true }); }); for (const q of [1, 2, 3]) if (q !== p) { muka(q, 'kaget'); adegan.lompat(q, 0.18, 1); } return; }
    if (e.jurus === 'senter') { suara.bunyi('senter'); return; }
    if (e.jurus === 'lompat') { suara.bunyi('lompat', SISI[p]); adegan.lompat(p, 0.5, 1, () => rasa('kecil', { guncang: 0.3, pukul: 0.3, aku: i === 0 })); const apa = utang ? 'utangnya' : 'Mbak Kunti'; await hud.seru('Lompat!', i ? `${nama(i)} mengoper ${apa}.` : `${utang ? 'Utangnya' : apa} pindah ke pemain berikutnya.`, 1100); return; }
    if (e.jurus === 'nyolong') { suara.bunyi('nyolong'); muka(p, 'senang', 2400); adegan.lompat(p, 0.3, 1); await hud.seru('Nyolong!', i === 0 ? `Kartumu ditukar dengan punya ${nama(e.sasaran)}.` : e.sasaran === 0 ? `${nama(i)} menukar satu kartumu.` : `${nama(i)} menukar kartu dengan ${nama(e.sasaran)}.`, 1300); return; }
    await hud.seru(`${j.nama}!`, `Mbak Kunti pindah ke ${kecil(e.sasaran)}.`, 1000);
  },
  // Kartu terbaik korban bertukar dengan kartu terjelek pencurinya. Yang tidak terlibat hanya melihat punggung kartunya.
  async nyolong(S, e) {
    const t = S.tampil, [pergi, datang, lawan] = e.siapa === 0 ? [e.beri, e.dapat, e.sasaran] : [e.dapat, e.beri, e.siapa]; if (e.siapa && e.sasaran) { muka(e.sasaran, 'sebal', 1900); await adegan.tukar(e.siapa, e.sasaran); ngomong(e.sasaran, 'kena', 0.6); return; }
    const dari = tangan.sudut(pergi.id), sana = adegan.sudutTangan(lawan); t.kartu = t.kartu.filter((k) => k.id !== pergi.id); lihatTangan(S); suara.bunyi('kartu'); if (dari) await hud.terbangkan(samarkan(S, [pergi])[0], dari, sana, { lama: 460, tinggi: 50 }); if (S.tanda.aborted) return;
    t.kartu.push(datang); lihatTangan(S, [datang.id]); suara.bunyi('ambil', SISI[lawan]); await hud.terbangkan(samarkan(S, [datang])[0], sana, tangan.sudut(datang.id), { lama: 520, balik: true, tinggi: 60 }); tangan.sembunyi(datang.id, false); if (S.tanda.aborted) return;
    if (e.siapa) await jam.tunggu(300); else { muka(lawan, 'sebal', 1900); ngomong(lawan, 'kena', 0.7); await hud.seru(datang.samar ? 'Dapat!' : `Dapat ${sebut(datang)}!`, '', 900); }
  },
  async senter(S, e) { if (e.siapa === 0) await hud.senter(`Kartu ${nama(e.sasaran)}`, e.kartu, S.tanda); },
  async giliran(S, e, ke, s) {
    const t = S.tampil, m = S.meja; if (S.jelangkung) { S.jelangkung = false; badan.classList.remove('tamu'); await adegan.pergiJelangkung(); if (S.tanda.aborted) return; }
    t.giliran = e.siapa; t.dalang = e.dalang; adegan.giliran(e.siapa); $('#pukul').textContent = pukul(m, ke / m.batas); if (e.dalang === 0) t.kartuKorban = s.pemain[e.siapa].kartu.map((k) => ({ ...k })); badan.classList.toggle('rasuk', e.dalang === 0 || (e.dalang > 0 && e.siapa === 0)); if (e.dalang === 0) lihatTangan(S); segarkan(S); petunjukLawan(S);
    if (ke === m.batas - 8) await hud.seru(`Hampir jam ${m.sampai}`, 'Habis itu yang kartunya paling sedikit menang.', 1700); if (e.siapa === 0 && e.dalang === null) { suara.bunyi('giliran'); rasa('sentuh', { getar: 14, aku: true }); }
  },
  async habis(S) { const m = S.meja; $('#pukul').textContent = m.sampai; suara.bunyi('giliran'); await hud.seru(`Jam ${m.sampai}!`, 'Waktunya habis. Yang kartunya paling sedikit menang.', 2100); await jam.tunggu(1100); },
  async menang(S, e, ke, s) {
    badan.classList.remove('nempel', 'rasuk', 'tamu'); hud.utang(0); hud.pesan(''); tangan.tandai([], false); suara.musik(null); adegan.giliran(-1); S.tampil.kunti = null; if (S.jelangkung) { S.jelangkung = false; adegan.pergiJelangkung(); } if (S.tampil.gelap) adegan.gelapkan(false); if (S.tampil.utang) adegan.besarkan(0); if (S.rasuk > 0 && s.dalang === null) adegan.rasuki(S.rasuk, false); await kembaliDuduk(); if (S.tanda.aborted) return;
    if (e.siapa === 0) { suara.bunyi('menang'); rasa('besar', { guncang: 0, tahan: 0, percik: 40, di: adegan.titikBuang(), warna: '#ffcf4d', getar: [30, 50, 30, 50, 90], aku: true }); adegan.hujanKembang(6000); for (const i of [1, 2, 3]) adegan.muka(i, duduk[i].id === 'poci' ? 'senang' : 'sebal'); saksi('kalah', 1, 0); await jam.tunggu(1700); }
    else { suara.bunyi('kalah'); adegan.muka(e.siapa, 'senang'); adegan.lompat(e.siapa, 0.26, 3, () => rasa('kecil', { guncang: 0.2, pukul: 0.25 })); hud.bicara(e.siapa, celetuk(e.siapa, 'menang')); await jam.tunggu(2100); }
  },
};

// Yang lupa teriak Kliwon bisa dipergoki hantu lain, asal pemain berikutnya belum main.
function cobaPergoki(S, j) { if (acak() >= S.sifat.jeli) return; jam.tunggu(1300 + acak() * 1000).then(() => { if (S.tanda.aborted || S.s.rawan !== j) return; laku(S, pilih([1, 2, 3].filter((i) => i !== j)), { jenis: 'pergoki', sasaran: j }); }); }

// ---------- Giliran ----------
async function pilihKartu(S, id) {
  if (!S.menunggu || S.bertanya) return; const v = pandangan(S.s, 0), k = (S.tampil.kartuKorban || S.tampil.kartu).find((q) => q.id === id), habis = v.pemain[v.korban ?? 0].jumlah === 1; if (!k) return; let warna, sasaran;
  if (k.jenis === 'kembang' || k.jenis === 'wowo') { warna = habis ? v.warna : await bertanya(S, () => hud.pilihWarna(S.pemutus.signal)); if (!warna) return; suara.bunyi('tombol'); }
  if (k.jenis === 'kesurupan') { const boleh = [1, 2, 3].filter((j) => bolehJadiSasaran(S.s, 0, j)); sasaran = habis ? boleh[0] : await bertanya(S, () => hud.pilihSasaran(boleh, 'Rasuki siapa?', S.pemutus.signal)); if (!sasaran) return; }
  S.jawab?.({ jenis: 'buang', kartu: id, ...(warna && { warna }), ...(sasaran && { sasaran }) });
}
async function bertanya(S, buka) { S.bertanya = true; tangan.tandai([], false); hud.ambil(false); const x = await buka(); S.bertanya = false; if (!x && S.menunggu) ajak(S); return S.menunggu ? x : null; }
async function pakaiJurus(S) {
  if (!S.menunggu || S.bertanya || !pandangan(S.s, 0).bisaJurus) return; const n = S.s.pemain[0].jurus, j = JURUS[n]; let sasaran; suara.bunyi('tombol');
  if (j.tanya) { const boleh = [1, 2, 3].filter((i) => bolehJadiSasaran(S.s, 0, i, n)); if (!boleh.length) return; sasaran = await bertanya(S, () => hud.pilihSasaran(boleh, j.tanya, S.pemutus.signal)); if (!sasaran) return; } S.jawab?.({ jenis: 'jurus', ...(sasaran && { sasaran }) });
}
function teriak() {
  const S = sesi; if (!S || S.tanda.aborted) return; const r = S.s.rawan;
  const waktu = Math.round(performance.now() - (S.sejakRawan || 0));   // di meja online, teriakan yang nyaris bersamaan dibandingkan menurut jam HP masing-masing
  if (r > 0 && S.rawan === r) { suara.bunyi('pergoki'); if (S.online) { S.rawan = null; void teriakkan(S, 'pergoki', { sasaran: r, waktu }); } else laku(S, 0, { jenis: 'pergoki', sasaran: r }); aturTombol(S); }
  else if (bolehKliwon(S.s, 0) && S.teriak !== (S.n ?? -1) && (S.menunggu || r === 0)) { suara.bunyi('kliwon', duduk[0].id); rasa('sedang', { tahan: 0, guncang: 0.3, percik: 14, di: adegan.titikBuang(), aku: true }); hud.seru('Kliwon!', '', 800); if (S.online) { S.teriak = S.n; void teriakkan(S, 'kliwon', { waktu }); } else laku(S, 0, { jenis: 'kliwon' }); aturTombol(S); if (!S.menunggu) petunjukLawan(S); }
}
// Yang membuka pertanyaan ke pemain. Pertanyaannya ditutup kalau rondenya berhenti, atau server keburu memilihkan.
function pemutus(S) { const c = new AbortController(), putus = () => c.abort(); if (S.tanda.aborted) c.abort(); S.tanda.addEventListener('abort', putus); c.signal.addEventListener('abort', () => S.tanda.removeEventListener('abort', putus), { once: true }); return (S.pemutus = c); }
function mintaAksi(S) {
  return new Promise((ok) => {
    const c = pemutus(S), nomor = ++S.nomor, batal = () => selesai(null), selesai = (a) => { c.signal.removeEventListener('abort', batal); S.menunggu = false; S.jawab = null; c.abort(); tangan.tandai([], false); hud.ambil(false); hud.info(null); hud.waktu(null); if (a) { hud.pesan(''); aturTombol(S); } ok(a); }; if (c.signal.aborted) { ok(null); return; }
    c.signal.addEventListener('abort', batal); S.jawab = selesai; S.menunggu = true; ajak(S); if (S.tampil.dalang === null) for (const i of [1, 2, 3]) if (acak() < 0.4) muka(i, 'lirik', 1800);
    (async () => { await jam.tunggu(16000); while (S.menunggu && S.nomor === nomor && !S.tanda.aborted) { if (!S.bertanya) ngomong(1 + Math.floor(acak() * 3), 'nunggu'); await jam.tunggu(24000); } })();
  });
}
async function giliranBot(S, i) {
  const s = S.s, korban = s.dalang === i ? s.giliran : null; if (korban === null) ngomong(i, 'pikir', 0.1); await jam.tunggu(s.rawan !== null ? 2350 : s.tahap === 'simpan' ? 420 : 620 + acak() * 560); await S.antre; if (S.tanda.aborted || s.tahap === 'selesai' || (s.dalang ?? s.giliran) !== i || s.tahap === 'nengok') return;
  const v = pandangan(s, i), aksi = pikirkan(v, S.sifat, acak); if (korban === null && aksi.jenis === 'buang' && v.kartu.length === 2 && acak() < S.sifat.ingat) await laku(S, i, { jenis: 'kliwon' }); if (!S.tanda.aborted) await laku(S, i, aksi);
}
// Lampunya padam, dan semua yang di meja menutup mata. telat: kapan tiap hantu ikut merem. bukaan: jeda dan lama gelap dari server, atau kosong untuk acak.
async function merem(S, telat, tanda, bukaan) {
  return hud.jangan(tanda, { ...bukaan, padam: () => { adegan.padamkan(true, 70); rasa('sentuh', { getar: 35, aku: true }); telat.forEach((ms, i) => jam.tunggu(ms).then(() => { if (duduk[i + 1].id !== 'kunti' || adegan.kuntiDi !== 0) adegan.muka(i + 1, 'merem'); })); }, nyala: () => { adegan.padamkan(false, 160); for (const i of [1, 2, 3]) if (duduk[i].id !== 'kunti' || adegan.kuntiDi !== 0) adegan.muka(i, 'biasa'); } });
}
async function giliranMerem(S) {
  // Pertemuan pertama dibuat ramah: lampunya padam lebih lama lagi, dan para hantu lebih lamban.
  const pertama = !catatan.kenal.includes('nengok'), bot = HANTU.map((id) => { const h = reaksiNengok(REAKSI[id], acak); return pertama ? { ...h, waktu: h.waktu + PERTAMA.lambat } : h; }), saya = await merem(S, bot.map((h) => h.waktu), S.tanda, pertama ? { tunda: PERTAMA.tunda, ajar: true } : undefined); if (!saya) return; if (pertama) { catatan.kenal.push('nengok'); simpan(); } S.hasil = [saya, ...bot]; await laku(S, -1, { jenis: 'nengok', hasil: S.hasil });
}
async function jalankan(S) {
  await bagi(S); while (!S.tanda.aborted && S.s.tahap !== 'selesai') {
    await S.antre; const s = S.s; if (S.tanda.aborted || s.tahap === 'selesai') break; if (s.tahap === 'nengok') { await giliranMerem(S); continue; }
    const i = s.dalang ?? s.giliran; if (i !== 0) { await giliranBot(S, i); continue; } const a = await mintaAksi(S); if (a) await laku(S, 0, a);
  }
  await S.antre; if (!S.tanda.aborted) hasil(S);
}
// Membagi kartu di awal ronde.
async function bagi(S, s = S.s) {
  const t = S.tampil, saya = s.pemain[0].kartu.map((k) => ({ ...k })), n = saya.length; suara.bunyi('kocok'); await jam.tunggu(420); const janji = [];
  for (let j = 0; j < n && !S.tanda.aborted; j++) { for (const i of [1, 2, 3]) janji.push(adegan.beri(i, 1, () => { t.jumlah[i]++; segarkan(S); })); janji.push(terima(S, [saya[j]])); await jam.tunggu(135); } await Promise.all(janji); if (S.tanda.aborted) return;
  t.atas = s.buang[0]; t.warna = s.warna; suara.bunyi('taruh'); adegan.taruh(t.atas, LETAK.buang[1]); adegan.warna(t.warna); segarkan(S); saksi('mulai'); await jam.tunggu(520); if (S.tanda.aborted) return; t.giliran = s.giliran; adegan.giliran(t.giliran); segarkan(S); suara.bunyi('giliran');
}

// ---------- Meja online ----------
// Server yang menjalankan aturannya. HP hanya mengirim pilihan, lalu memperagakan kejadian yang diterima lewat antrean yang sama. Layar mengajak temannya ada di online.js.
const bacaDuduk = (M, aku) => [0, 1, 2, 3].map((d) => { const m = keMeja(d, aku), id = KURSI[m], k = M?.kursi[m]; return d ? { id, nama: k ? k.nama : NAMA[id], pergi: !!k?.diganti } : { id, nama: 'Kamu' }; });
const pertanyaan = (s) => [s.giliranKe, s.tahap, s.barusan, s.dalang].join();   // selama ini tidak berubah, yang ditanyakan ke pemain juga tidak berubah
const giliranku = (s) => s.tahap !== 'nengok' && s.tahap !== 'selesai' && (s.dalang ?? s.giliran) === 0;
// Server menunggu kabar ini sebelum bot jalan, dan mulai menghitung waktu memilih.
function kabariSiap(S) { const n = S.n; S.batas = giliranku(S.s) ? performance.now() + S.detik * 1000 : null; void online.kirim('siap', { n }, () => sesi === S && S.n === n, true); }
function terimaLangkah(p) {
  const S = sesi; if (!S?.online || p.n <= S.n) return; if (p.n !== S.n + 1) { online.segar(); return; }   // ada kabar yang tercecer
  S.n = p.n; S.s = buka(p.s); S.batas = null; const padam = p.ev.find((e) => e.e === 'nengok'); if (padam) S.bukaan = { tunda: padam.tunda, lama: padam.lama };
  if (S.ditanya !== pertanyaan(S.s)) S.pemutus?.abort(); peragakan(S, p.ev, S.s, p.n); tanyaLagi(S); S.bangunkan?.();
}
// Jurus tidak selalu mengakhiri giliran, dan pilihan yang keduluan teriakan orang bisa batal. Jadi kalau hasil pilihannya sudah diterima tapi yang ditanyakan masih sama, pemainnya ditanya lagi.
// S.jadi: langkah ke berapa yang dihasilkan pilihan terakhir.
function tanyaLagi(S) { if (S.jadi === null || S.n < S.jadi) return; S.jadi = null; if (S.dijawab === pertanyaan(S.s) && S.s.tahap !== 'nengok') { S.dijawab = null; S.bangunkan?.(); } }
async function teriakkan(S, apa, isi) { const n = S.n, masih = () => sesi === S && S.n === n, r = await online.kirim(apa, isi, masih); if (r.galat && masih()) { S.teriak = null; S.rawan = S.s.rawan; aturTombol(S); } }
async function kirimAksi(S, kunci, aksi) {
  const masih = () => sesi === S && S.dijawab === kunci && pertanyaan(S.s) === kunci, r = await online.kirim('main', { ke: S.s.giliranKe, tahap: S.s.tahap, aksi }, masih); if (!masih()) return; if (!r.galat) { S.jadi = r.n ?? S.n + 1; tanyaLagi(S); return; }
  S.dijawab = null; S.bangunkan?.(); if (r.galat === 'salah') online.segar();   // tidak sampai atau ditolak, jadi ditanyakan lagi
}
async function meremBareng(S, kunci) {
  const ke = S.s.giliranKe, saya = await merem(S, [1, 2, 3].map(() => 420 + acak() * 700), pemutus(S).signal, S.bukaan); if (!saya) return; const masih = () => sesi === S && pertanyaan(S.s) === kunci && !S.tunda;
  void online.kirim('merem', { ke, waktu: Math.round(saya.waktu), ngintip: saya.ngintip }, masih); jam.tunggu(900).then(() => { if (masih()) hud.tungguMerem(); });
}
async function jalankanOnline(S) {
  while (!S.tanda.aborted) {
    await S.antre; if (S.tanda.aborted) return; if (S.tunda) continue; const kunci = pertanyaan(S.s), padam = S.s.tahap === 'nengok'; if (S.s.tahap === 'selesai') break;
    if (S.dijawab === kunci || !(padam || giliranku(S.s))) { await new Promise((ok) => { S.bangunkan = ok; }); continue; }   // menunggu kabar berikutnya
    S.ditanya = kunci; if (padam) { S.dijawab = kunci; await meremBareng(S, kunci); continue; } const a = await mintaAksi(S); if (a) { S.dijawab = kunci; void kirimAksi(S, kunci, a); }
  }
  if (!S.tanda.aborted) { mode = 'hasil'; $('#papan').hidden = true; await online.hasil(S.s.pemenang); if (innerWidth > innerHeight) tata(); }
}
// Waktu memilih hampir habis: garisnya memendek, lalu server yang memilihkan.
setInterval(() => {
  const S = sesi; if (!S?.online || !S.menunggu || !S.batas) return; const sisa = S.batas - performance.now(); hud.waktu(Math.max(0, sisa / 1000 / S.detik), sisa < 7000); if (sisa < 5000 && Math.ceil(sisa / 1000) !== S.detak) { S.detak = Math.ceil(sisa / 1000); suara.bunyi('geser'); }
  if (sisa <= 0) { S.batas = null; S.dijawab = pertanyaan(S.s); S.jadi = S.n + 1; void online.kirim('habis', { ke: S.s.giliranKe }); S.jawab?.(null); hud.pesan('Waktunya habis', 'Kartumu dipilihkan.'); }
}, 200);
// Layar yang baru tersambung lagi langsung menampilkan keadaan terakhir, tanpa mengulang animasinya.
function pajang(S) {
  const t = S.tampil, s = S.s, kunti = s.kunti && { di: s.kunti.di, tingkat: tingkatKunti(s.kunti.sumbu) }; Object.assign(t, { kartu: s.pemain[0].kartu.map((k) => ({ ...k })), jumlah: s.pemain.map((p) => p.kartu.length), sudah: s.pemain.map((p) => p.kliwon), atas: s.buang[0], arah: s.arah, giliran: s.giliran, dalang: s.dalang, gelap: !!s.gelap, kunti, utang: s.utang, kartuKorban: s.dalang === 0 ? s.pemain[s.giliran].kartu.map((k) => ({ ...k })) : null });
  S.rawan = s.rawan; S.sejakRawan = performance.now(); S.rasuk = s.dalang === null ? null : s.giliran; adegan.taruh(t.atas, LETAK.buang[1]); adegan.arah(t.arah); adegan.giliran(t.giliran); adegan.langsung({ di: kunti ? kunti.di : adegan.RUMAH, tingkat: kunti?.tingkat || 0, gelap: t.gelap, utang: t.utang, rasuk: S.rasuk || 0 });
  hud.utang(t.utang); badan.classList.toggle('nempel', kunti?.di === 0); badan.classList.toggle('rasuk', s.dalang === 0 || (s.dalang > 0 && s.giliran === 0)); suara.suasana({ gelap: t.gelap ? 1 : 0, dekat: kunti?.di === 0 ? 1 : 0 }); $('#pukul').textContent = pukul(S.meja, s.giliranKe / S.meja.batas); lihatTangan(S);
}
// M: keadaan lengkap dari server. Kalau tidak ada kabar yang terlewat, permainan di layar diteruskan saja.
async function masukMeja(M) {
  const lama = sesi; duduk = bacaDuduk(M, M.aku); if (lama?.online && lama.kode === M.kode && lama.ronde === M.ronde && lama.n === M.n && lama.aku === M.aku && lama.tunda < 3) { segarkan(lama); if (!lama.tunda) kabariSiap(lama); lama.bangunkan?.(); return; }
  await hentikan(); const m = MEJA.find((x) => x.id === M.tempat), s = buka(M.s), awal = M.n === 1 && !(lama?.kode === M.kode && lama.ronde === M.ronde); bukaPapan(m);
  const S = (sesi = buatSesi(m, s, { online: true, kode: M.kode, n: M.n, peraga: M.n, ronde: M.ronde, aku: M.aku, detik: M.detik, bukaan: M.merem, dijawab: null, ditanya: null, jadi: null })); S.tanda.addEventListener('abort', () => S.bangunkan?.()); adegan.sisa(s.tumpukan.length); adegan.warna(s.warna); if (!awal) pajang(S); segarkan(S); hud.pesan(m.nama, awal ? 'Kartunya dibagi dulu.' : ''); aturTombol(S); tata(); suara.musik(m.id); dorongRiwayat();
  if (awal) { S.tunda++; S.antre = bagi(S, s).catch(lapor).then(() => { S.tunda--; if (!S.tunda && !S.tanda.aborted) { selaraskan(S); kabariSiap(S); } }); } else { selaraskan(S); kabariSiap(S); } S.selesai = jalankanOnline(S).catch(lapor);
}

// ---------- Berpindah layar ----------
async function hentikan() { const S = sesi; if (!S) return; sesi = null; jam.mati = true; S.henti.abort(); jam.kosongkan(); await S.selesai; jam.mati = false; jam.susul = 1; jam.kosongkan(); }
const layar = (id) => { for (const e of document.querySelectorAll('.layar')) e.hidden = e.id !== id; };
function beres() { badan.classList.remove('nempel', 'rasuk', 'tamu'); adegan.pulihkan(); hud.bersihkan(); tangan.pasang([]); suara.suasana({ gelap: 0, dekat: 0, tegang: 0 }); }
function bukaPapan(m) { mode = 'main'; adegan.susun(duduk.slice(1).map((o) => o.id)); jedakan(false); layar(''); $('#papan').hidden = false; beres(); adegan.tempat(m.id); $('#pukul').textContent = m.jam; }
function buatSesi(m, s, lain) { const henti = new AbortController(); return { meja: m, s, henti, tanda: henti.signal, antre: Promise.resolve(), sambil: [], tunda: 0, nomor: 0, rawan: null, jawab: null, menunggu: false, bertanya: false, tampil: { kartu: [], jumlah: [0, 0, 0, 0], sudah: [false, false, false, false], atas: null, warna: s.warna, arah: 1, giliran: -1, dalang: null, kartuKorban: null, gelap: false, kunti: null, utang: 0, sisa: s.tumpukan.length }, ...lain }; }
async function mainkan(id, { benih, jurus } = {}) {
  if (online?.aktif) online.pulang(); await hentikan(); const m = MEJA.find((x) => x.id === id), teman = temanAda().find((t) => t.id === catatan.teman) || TEMAN[0]; duduk = BIASA; bukaPapan(m);
  const s = mulai({ pemain: [{ id: 'pemain', jurus: jurus || teman.jurus }, ...HANTU.map((h) => ({ id: h }))], isi: m.isi, kartuAwal: m.kartuAwal, batas: m.batas, jelangkung: m.jelangkung || null, bawaan: m.bawaan, ombak: m.ombak, benih: benih ?? Math.floor(Math.random() * 2 ** 31) });
  const S = (sesi = buatSesi(m, s, { sifat: mengalah(m.sifat, catatan.kalah[id] || 0) })); adegan.sisa(s.tumpukan.length); adegan.warna(s.warna); segarkan(S); hud.pesan(m.nama, 'Kartunya dibagi dulu.'); aturTombol(S); tata(); suara.musik(id); dorongRiwayat(); S.selesai = jalankan(S).catch(lapor); return S;
}
function hasil(S) {
  const m = S.meja, n = MEJA.indexOf(m), lanjut = MEJA[n + 1], menang = S.s.pemenang === 0, e = $('#hasil'), isi = e.querySelector('.isi'), baru = menang && !catatan.selesai.includes(m.id); if (menang) { if (baru) catatan.selesai.push(m.id); catatan.kalah[m.id] = 0; } else catatan.kalah[m.id] = (catatan.kalah[m.id] || 0) + 1;
  const kalah = catatan.kalah[m.id], teman = baru && TEMAN.find((t) => t.dari === m.id), sisa = S.s.pemain[0].kartu.length; if (teman) catatan.teman = teman.id; simpan(); mode = 'hasil'; $('#papan').hidden = true;
  const tombol = (teks, kelas, aksi) => { const b = document.createElement('button'); b.type = 'button'; b.className = kelas; b.textContent = teks; b.onclick = () => { suara.bunyi('tombol'); aksi(); }; return b; }, p = (teks) => { const q = document.createElement('p'); q.textContent = teks; return q; };
  e.querySelector('h2').textContent = menang ? 'Kamu menang!' : `${nama(S.s.pemenang)} menang`; isi.replaceChildren();
  if (menang) {
    isi.insertAdjacentHTML('beforeend', `<div class="maju"><span class="baca">Jam maju dari</span>${m.jam}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg><span class="baca">ke</span>${m.sampai}</div>`);
    if (teman) isi.insertAdjacentHTML('beforeend', `<div class="dapat"><img src="${potret(teman.id + '-senang')}" alt="" width="62" height="62"><span><b>${teman.nama} mau jadi temanmu</b>Jurus ${JURUS[teman.jurus].nama.toLowerCase()} sekarang bisa kamu pakai.</span></div>`); if (!lanjut) isi.append(p('Kuburan jam 02.00 dan beringin tua jam 04.00 segera dibuka.'));
    isi.append(lanjut ? tombol(`Ke ${lanjut.nama.toLowerCase()}`, 'utama', () => sebelum(n + 1)) : tombol('Main lagi', 'utama', () => mainkan(m.id)));
  } else { isi.append(p(sisa === 1 ? 'Padahal kartumu tinggal satu.' : `Kartumu masih ${sisa}.`), tombol('Coba lagi', 'utama', () => mainkan(m.id))); if (kalah >= KALAH_LEWAT && lanjut && !terbuka(n + 1)) isi.append(tombol(`Lewati, ke ${lanjut.nama.toLowerCase()}`, 'teks', () => { if (!catatan.lewat.includes(m.id)) catatan.lewat.push(m.id); simpan(); sebelum(n + 1); })); }
  isi.append(tombol('Pulang ke depan', 'teks', depan)); layar('hasil'); if (innerWidth > innerHeight) tata(); isi.querySelector('.utama').focus({ preventScroll: true }); hud.siar(e.querySelector('h2').textContent);
}

// Lembar sebelum duduk: cerita, kartu baru, dan teman yang jurusnya mau dipakai.
const contohKartu = { poci: { jenis: 'poci', warna: 'biru' }, wowo: { jenis: 'wowo' }, kesasar: { jenis: 'kesasar', warna: 'hijau' }, tambah2: { jenis: 'tambah2', warna: 'kuning' }, kembang: { jenis: 'kembang' }, kunti: { jenis: 'kunti', warna: 'merah' }, nengok: { jenis: 'nengok' }, kesurupan: { jenis: 'kesurupan' } };
const barisKartu = (j) => { const li = document.createElement('li'), isi = document.createElement('span'); isi.innerHTML = `<b>${KARTU[j].nama}</b>${KARTU[j].guna}`; if (contohKartu[j]) { const c = salinRupa(contohKartu[j]); c.setAttribute('aria-hidden', 'true'); li.append(c); } else { const g = new Image(58, 58); g.src = potret(j); g.alt = ''; li.append(g); } li.append(isi); return li; };
const daftarKartu = (d) => { const ul = document.createElement('ul'); ul.className = 'barisan'; ul.append(...d.map(barisKartu)); return ul; };
function sebelum(n) {
  const m = MEJA[n], isi = $('#sebelum .isi'), ada = temanAda(); dipilih = n; mode = 'judul'; isi.innerHTML = `<div class="jam besar">${m.jam}</div><h2>${m.nama}</h2><p style="margin-top:8px">${CERITA[m.id]}</p>`;
  if (n === 0) isi.insertAdjacentHTML('beforeend', '<h3>Mainnya gampang</h3><p>Buang kartu yang warna atau angkanya sama dengan kartu di meja. Nggak punya? Ambil satu. Yang kartunya habis duluan menang.</p><p style="margin-top:8px">Kalau kartumu tinggal dua, teriak Kliwon dulu sebelum membuang satu.</p>');
  isi.insertAdjacentHTML('beforeend', `<h3>${n ? 'Yang baru di sini' : 'Kartu yang bukan angka'}</h3>`); isi.append(daftarKartu(m.baru));
  if (ada.length > 1) {
    isi.insertAdjacentHTML('beforeend', '<h3>Mau bawa siapa?</h3><div class="teman"></div><p id="gunaTeman"></p>'); const kotak = isi.querySelector('.teman'), guna = isi.querySelector('#gunaTeman');
    const tandai = () => { for (const b of kotak.children) b.setAttribute('aria-pressed', b.dataset.id === catatan.teman); const t = TEMAN.find((x) => x.id === catatan.teman); guna.textContent = `Jurus ${JURUS[t.jurus].nama.toLowerCase()}: ${JURUS[t.jurus].guna} Sekali tiap main.`; };
    for (const t of ada) { const b = document.createElement('button'); b.type = 'button'; b.dataset.id = t.id; b.innerHTML = `<i${t.dari ? ` style="background-image:url(${potret(t.id)})"` : ''}>${t.dari ? '' : SENTER}</i>${t.nama}`; b.onclick = () => { catatan.teman = t.id; simpan(); suara.bunyi('tombol'); tandai(); }; kotak.append(b); } tandai();
  }
  adegan.tempat(m.id); layar('sebelum'); isi.scrollTop = 0; $('#duduk').focus({ preventScroll: true });
}
// Meja di belakang layar judul dan ruang tunggu.
function latar(susunan = BIASA) { duduk = susunan; $('#papan').hidden = true; adegan.susun(duduk.slice(1).map((o) => o.id)); beres(); jedakan(false); for (const i of [1, 2, 3]) adegan.jumlah(i, 6); adegan.sisa(70); adegan.taruh({ jenis: 'kembang', warna: null }, 0.2); adegan.warna('kuning'); }
const NANTI = [['02.00', 'Kuburan'], ['04.00', 'Beringin tua']];
async function depan() {
  online?.pulang(); await hentikan(); mode = 'judul'; latar();
  dipilih = Math.max(0, MEJA.findLastIndex((_, n) => terbuka(n))); gambarMalam(); layar('judul'); adegan.tempat(MEJA[dipilih].id); tata(); suara.musik(MEJA[dipilih].id); lepasRiwayat();
}
function gambarMalam() {
  const ol = $('#malam'); ol.replaceChildren(...MEJA.map((m, n) => { const li = document.createElement('li'), buka = terbuka(n), sudah = catatan.selesai.includes(m.id); if (sudah) li.className = 'tuntas'; li.innerHTML = `<button type="button"${buka ? '' : ' disabled'}${n === dipilih ? ' aria-current="true"' : ''}><i>${m.jam}</i>${m.nama}<small>${sudah ? 'menang' : buka ? 'buka' : 'terkunci'}</small></button>`; li.firstChild.onclick = () => { suara.bunyi('tombol'); dipilih = n; gambarMalam(); adegan.tempat(m.id); tata(); suara.musik(m.id); }; return li; }), ...NANTI.map(([j, n]) => { const li = document.createElement('li'); li.innerHTML = `<button type="button" disabled><i>${j}</i>${n}<small>segera</small></button>`; return li; }));
}
function isiCara() {
  const e = $('#cara .isi'); e.innerHTML = '<h2 id="judulCara">Cara main</h2><h3>Dasarnya</h3><p>Buang kartu yang warna atau angkanya sama dengan kartu di meja. Nggak punya? Ambil satu. Yang kartunya habis duluan menang.</p><p style="margin-top:8px">Ketuk kartunya, atau lempar ke atas. Tahan sebentar kalau mau baca gunanya. Tanda panah di papan nama menunjukkan siapa yang main sesudah kamu.</p><p style="margin-top:8px">Kartu dengan tepi empat warna boleh dibuang kapan saja.</p><h3>Kliwon</h3><p>Waktu kartumu tinggal dua, tekan Kliwon sebelum membuang satu. Kalau lupa dan kepergok, kamu ambil 2. Kamu juga boleh memergoki hantu yang lupa.</p><h3>Jam malam</h3><p>Setiap meja ada batas jamnya. Kalau jamnya habis duluan, yang kartunya paling sedikit menang.</p><h3>Jurus</h3><p>Sekali tiap main. Hantu yang sudah kamu kalahkan mau meminjamkan jurusnya.</p><section id="caraBareng"><h3>Bareng teman</h3><p>Buat meja, lalu kirim tautannya ke temanmu. Kursi yang kosong dimainkan bot, dan jurusmu ikut hantu yang kamu pilih.</p><p style="margin-top:8px">Tiap giliran ada waktu 25 detik. Kalau kamu pergi atau sinyalmu putus, bot menggantikan sampai kamu balik.</p></section><h3>Kartu dan tamunya</h3>'; e.append(daftarKartu(['tambah2', 'poci', 'kesasar', 'kembang', 'wowo', 'kunti', 'nengok', 'kesurupan', 'jelangkung']));
}

// ---------- Jeda, tombol kembali, dan suara ----------
const dJeda = $('#jeda'), dCara = $('#cara');
// Di meja online permainannya jalan terus, jadi yang terbuka hanya menunya.
function jedakan(ya) { const bareng = !!sesi?.online; jam.jeda = ya && !bareng; suara.jeda(jam.jeda || document.hidden); dJeda.classList.toggle('bareng', bareng); $('#judulJeda').textContent = bareng ? 'Mainnya jalan terus' : 'Rehat dulu'; $('[data-jeda=keluar]').textContent = bareng ? 'Keluar dari meja' : 'Pulang ke depan'; if (ya && !dJeda.open) { tangan.lepaskan(); dJeda.showModal(); } if (!ya && dJeda.open) dJeda.close(); }
dJeda.addEventListener('close', () => { jam.jeda = false; suara.jeda(document.hidden); });
// Usapan di tepi layar HP sering terbaca sebagai "kembali". Saat main, itu hanya menjeda permainan.
let didorong = false, abaikan = false; const dorongRiwayat = () => { if (!didorong) { didorong = true; try { history.pushState({ main: 1 }, ''); } catch { didorong = false; } } }, lepasRiwayat = () => { if (didorong) { didorong = false; abaikan = true; history.back(); } };
addEventListener('popstate', () => { if (abaikan) { abaikan = false; online.aturAlamat(); return; } if (!didorong) return; didorong = false; if (mode === 'main') { dorongRiwayat(); jedakan(true); } else depan(); });
const teksSuara = () => { $('#bunyi').textContent = catatan.suara ? 'Suara nyala' : 'Suara mati'; $('#bunyi').setAttribute('aria-pressed', catatan.suara); $('[data-jeda=suara]').textContent = catatan.suara ? 'Matikan suara' : 'Nyalakan suara'; };
const teksGetar = () => { $('[data-jeda=getar]').textContent = catatan.getar ? 'Matikan guncangan' : 'Nyalakan guncangan'; }, gantiGetar = () => { catatan.getar = !catatan.getar; simpan(); teksGetar(); if (catatan.getar) rasa('kecil', { getar: 30, aku: true }); };
const gantiSuara = () => { catatan.suara = !catatan.suara; suara.atur(catatan.suara); simpan(); teksSuara(); suara.bunyi('tombol'); };
function pasangTombol() {
  $('#menu').onclick = () => { suara.bunyi('tombol'); jedakan(true); }; $('#kliwon').onclick = teriak; $('#jurus').onclick = () => sesi && pakaiJurus(sesi); $('#ambil').onclick = () => { if (sesi?.menunggu && !sesi.bertanya) sesi.jawab({ jenis: 'ambil' }); };
  $('#mulai').onclick = () => { suara.bunyi('tombol'); sebelum(dipilih); }; $('#duduk').onclick = () => { suara.bunyi('tombol'); mainkan(MEJA[dipilih].id); }; $('#sebelum [data-kembali]').onclick = () => { suara.bunyi('tombol'); depan(); }; $('#bunyi').onclick = gantiSuara; $('#bukaBareng').onclick = () => { suara.bunyi('tombol'); online.buka(); }; $('#bareng [data-kembali]').onclick = () => { suara.bunyi('tombol'); depan(); }; $('#ganti button').onclick = () => { suara.bunyi('tombol'); online.kembali(); };
  for (const b of document.querySelectorAll('[data-buka=cara]')) b.onclick = () => { suara.bunyi('tombol'); if (!$('#cara .isi').childElementCount) isiCara(); $('#caraBareng').hidden = !online.ada; dCara.showModal(); $('#cara .isi').scrollTop = 0; }; $('#cara [data-tutup]').onclick = () => dCara.close();
  for (const b of document.querySelectorAll('[data-jeda]')) b.onclick = () => { suara.bunyi('tombol'); ({ lanjut: () => jedakan(false), suara: gantiSuara, getar: gantiGetar, ulang: () => mainkan(sesi.meja.id), ajak: () => online.salinTautan(b), keluar: () => (sesi?.online ? online.keluar() : depan()) })[b.dataset.jeda](); };
  for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { sentuhan = performance.now(); if (!jam.jeda) suara.hidupkan(); }, { capture: true, passive: true }); addEventListener('pointermove', () => { sentuhan = performance.now(); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden) { if (online.aktif) online.pergi(); else if (mode === 'main' && sesi && !dJeda.open) jedakan(true); suara.jeda(true); } else { suara.jeda(jam.jeda); if (online.aktif) online.balik(sesi?.tunda > 2); } }); addEventListener('pagehide', () => { if (online.aktif) online.pergi(); });
  addEventListener('keydown', (e) => { if (mode !== 'main' || document.querySelector('dialog[open],.tirai:not([hidden])') || !$('#merem').hidden || e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toLowerCase(); if (k === 'escape' || k === 'p') { e.preventDefault(); jedakan(true); } else if (k === 'k') teriak(); else if (k === 'a') $('#ambil').click(); else if (k === 'j') $('#jurus').click(); else if ((k === 'arrowleft' || k === 'arrowright') && !kartuDi.contains(document.activeElement)) (kartuDi.querySelector('.cocok') || kartuDi.querySelector('.kartu'))?.focus(); });
  let menanti = 0; const ulang = () => { cancelAnimationFrame(menanti); menanti = requestAnimationFrame(tata); }; addEventListener('resize', ulang); addEventListener('orientationchange', ulang);
}

// ---------- Gambar tiap bingkai ----------
let lalu = 0, hitung = 0, jumlahDt = 0, dtMin = 1e9, dtMax = 0;
function bingkai(t) {
  requestAnimationFrame(bingkai); let dt = t - lalu; if (dt <= 0) return; if (!jam.sibuk && !adegan.bergerak && performance.now() - sentuhan > 700 && dt < 30) return;   // diam: cukup 30 gambar per detik supaya HP tidak cepat panas
  lalu = t; const asli = dt; dt = Math.min(dt, 120); jam.maju(dt); tangan.maju(dt); if (warnai && !document.hidden) adegan.gambar(dt);
  // Kalau HP-nya kewalahan, ketajaman gambar diturunkan sedikit demi sedikit. Irama yang rata berarti memang dibatasi sistem, bukan kewalahan.
  if (!jam.sibuk || asli > 150 || !warnai) return; jumlahDt += asli; dtMin = Math.min(dtMin, asli); dtMax = Math.max(dtMax, asli); if (++hitung < 48) return; const r = jumlahDt / hitung; if (r > 27 && dtMax - dtMin > 7 && dpr > 1) { dpr = Math.max(1, dpr - 0.34); tata(); } hitung = jumlahDt = dtMax = 0; dtMin = 1e9;
}

const gaib = (window.gaib = { jam, suara, catatan, galat: [], selisih: [], aksi: 0, mainkan, depan, get sesi() { return sesi; }, get mode() { return mode; }, get adegan() { return adegan; }, get hud() { return hud; }, get rasa() { return rasa; }, get tangan() { return tangan; }, get online() { return online; }, get duduk() { return duduk; }, get dpr() { return dpr; }, pandangan: () => pandangan(sesi.s, 0), laku: (siapa, aksi) => laku(sesi, siapa, aksi), selaraskan: () => selaraskan(sesi), tata, warnai(ya) { warnai = ya; } });
async function muat() {
  suara.atur(catatan.suara); await Promise.all([document.fonts.load('40px "Freckle Face"'), document.fonts.load('600 16px Grandstander'), document.fonts.load('800 16px Grandstander'), muatPotret()]);
  adegan = buatAdegan($('#adegan'), jam, { halus }); tangan = buatTangan(kartuDi, { main: (id) => sesi && pilihKartu(sesi, id), info: (k, alasan, x, y) => hud?.info(k, alasan && sesi ? kenapaTidak(sesi) : '', x, y), bunyi: (n) => suara.bunyi(n) }); hud = buatHud({ adegan, jam, suara, tangan, siapa: (i) => duduk[i] });
  rasa = buatRasa({ adegan, jam, halus, boleh: () => catatan.getar }); online = buatOnline({ catatan, simpan, suara, potret, lapor, layar, depan, hentikan, mode: () => mode, aturMode: (m) => { mode = m; tata(); dorongRiwayat(); }, masuk: masukMeja, langkah: terimaLangkah, kabar(M) { duduk = bacaDuduk(M, M.aku); if (sesi) segarkan(sesi); }, pajang(M, aku, tempat = MEJA[dipilih].id) { latar(M ? bacaDuduk(M, aku) : BIASA); adegan.tempat(tempat); suara.musik(tempat); tata(); } });
  pasangTombol(); teksSuara(); teksGetar(); await depan(); adegan.siapkan(); adegan.gambar(16); await new Promise((ok) => requestAnimationFrame(ok)); requestAnimationFrame((t) => { lalu = t - 16; bingkai(t); });   // gambar pertama paling berat, jadi diselesaikan sebelum layar tunggunya hilang
  void online.siapkan(); const m = $('#muat'); m.classList.add('pergi'); setTimeout(() => { m.hidden = true; }, 380);
  // Gambar semua kartu selagi pemain membaca layar judul, supaya tidak tersendat saat main.
  const antre = []; for (const w of Object.keys(WARNA)) { for (let a = 0; a <= 9; a++) antre.push({ jenis: 'angka', warna: w, angka: a }); for (const j of ['poci', 'kesasar', 'tambah2']) antre.push({ jenis: j, warna: w }); } antre.push({ jenis: 'kunti', warna: 'merah' }, ...['kembang', 'wowo', 'nengok', 'kesurupan'].map((jenis) => ({ jenis, warna: null }))); const nanti = window.requestIdleCallback || ((f) => setTimeout(f, 60)), satu = () => { const k = antre.pop(); if (!k) return; rupaKartu(k); nanti(satu); }; nanti(satu); gaib.siap = true;
}
muat().catch((e) => { lapor(e); window.gagalBuka(/WebGL/i.test(e?.message) ? 'Browser ini belum bisa membuka gambar 3D. Perbarui dulu, atau pakai browser lain.' : undefined); });
