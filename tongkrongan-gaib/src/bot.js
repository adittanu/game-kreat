// Otak para hantu. Isinya hanya memakai pandangan(s, i) dari aturan.js, jadi mereka tidak bisa mengintip kartu lawan.
import { TAMBAH, WARNA } from './aturan.js';

const berikut = (v, i, arah = v.arah) => (i + arah + v.pemain.length) % v.pemain.length;
const terbanyak = (daftar, nilai) => daftar.reduce((b, x) => (nilai(x) > nilai(b) ? x : b));

// Warna yang paling banyak dia pegang.
export function pilihWarna(kartu, kecuali, acak = Math.random) {
  const sisa = kartu.filter((k) => k.id !== kecuali && k.warna); return sisa.length ? terbanyak(WARNA, (w) => sisa.filter((k) => k.warna === w).length + acak() * 0.4) : WARNA[Math.floor(acak() * 4)];
}
// Lawan yang paling dekat dengan kemenangan.
function terdepan(v, boleh, acak) { const calon = v.pemain.map((_, j) => j).filter(boleh); return calon.length ? terbanyak(calon, (j) => -v.pemain[j].jumlah + acak() * 0.9) : null; }

function nilai(v, k, kartu, siapa, acak) {
  const lawan = v.pemain.filter((_, j) => j !== siapa), depan = v.pemain[berikut(v, siapa)].jumlah, belakang = v.pemain[berikut(v, siapa, -v.arah)].jumlah, tersedikit = Math.min(...lawan.map((p) => p.jumlah)), gawat = depan <= 2;
  let x = acak() * 0.8;
  if (k.warna) x += 0.55 * kartu.filter((q) => q.id !== k.id && q.warna === k.warna).length; else x -= 2.5;   // kartu hitam disimpan dulu
  if (v.kunti?.di === siapa && k.warna === 'merah') x += [0, 12, 8, 4, 2.5][v.kunti.tingkat];
  if (k.jenis === 'tambah2') x += gawat ? 6 : 1.2;
  if (k.jenis === 'wowo') x += gawat ? 10 : kartu.length <= 3 ? 2 : -0.5;
  if (k.jenis === 'poci') x += gawat ? 5 : 0.9;
  if (k.jenis === 'kesasar') x += belakang > depan ? (gawat ? 4 : 1) : belakang < depan ? -1 : 0.4;
  if (k.jenis === 'kunti') x += gawat ? 3 : 1.4;
  if (k.jenis === 'nengok') x += tersedikit <= 2 ? 3.5 : 0.4;
  if (k.jenis === 'kesurupan') x += tersedikit <= 2 ? 9 : 0.6;
  return x;
}

// sifat.pintar: 0 sampai 1, seberapa sering dia memilih kartu terbaik, bukan asal. sifat.malas: peluang mengambil kartu padahal punya yang cocok.
export function pikirkan(v, sifat, acak = Math.random) {
  const siapa = v.korban ?? v.saya, kartu = v.kartuKorban ?? v.kartu, cocok = kartu.filter((k) => v.cocok.includes(k.id));
  const buang = (k) => ({ jenis: 'buang', kartu: k.id, ...((k.jenis === 'kembang' || k.jenis === 'wowo') && { warna: pilihWarna(kartu, k.id, acak) }), ...(k.jenis === 'kesurupan' && { sasaran: terdepan(v, (j) => j !== v.saya && j !== siapa, acak) }) });

  if (v.korban !== null) {
    // Merasuki lawan: suruh ambil kartu, atau pakai kartu jahatnya untuk menyerang pemain lain.
    const senjata = cocok.filter((k) => (k.jenis in TAMBAH || k.jenis === 'poci') && berikut(v, siapa) !== v.saya); return kartu.length > 3 && senjata.length && acak() < 0.55 ? buang(senjata[0]) : { jenis: 'ambil' };
  }
  if (v.tahap === 'simpan') return buang(cocok[0]);

  if (v.bisaJurus && acak() < (sifat.jurus ?? 0)) {
    const lawan = (j) => j !== siapa, tersedikit = Math.min(...v.pemain.filter((_, j) => lawan(j)).map((p) => p.jumlah));
    if (v.jurus === 'lompat' && !cocok.some((k) => (v.utang ? true : k.warna === 'merah')) && (v.utang >= 4 || (!v.utang && v.kunti.tingkat <= 2))) return { jenis: 'jurus' };
    if (v.jurus === 'gebrak' && tersedikit <= 2) return { jenis: 'jurus' };
    if (v.jurus === 'nyolong' && !cocok.some((k) => k.jenis in TAMBAH)) { const j = terdepan(v, lawan, acak); if (j !== null) return { jenis: 'jurus', sasaran: j }; }
    if (v.jurus === 'nempel' && (tersedikit <= 3 || v.kunti?.di === siapa)) { const j = terdepan(v, (q) => lawan(q) && v.pemain[q].id !== 'kunti' && v.kunti?.di !== q, acak); if (j !== null) return { jenis: 'jurus', sasaran: j }; }
  }
  if (!cocok.length || (!v.utang && acak() < (sifat.malas ?? 0))) return { jenis: 'ambil' };
  if (acak() > sifat.pintar) return buang(cocok[Math.floor(acak() * cocok.length)]);
  if (v.utang) return buang(terbanyak(cocok, (k) => (k.jenis === 'tambah2' ? 1 : 0) + acak() * 0.1));   // balas dengan yang kecil dulu
  return buang(terbanyak(cocok, (k) => nilai(v, k, kartu, siapa, acak)));
}

// Kira-kira normal, tanpa ekor yang terlalu jauh.
const lonceng = (acak) => (acak() + acak() + acak()) / 1.5 - 1;
// Gerak cepat para hantu waktu lampu mati. reaksi: [rata-rata, sebaran] dalam milidetik.
export const reaksiNengok = (sifat, acak = Math.random) => ({ waktu: Math.max(180, sifat.reaksi[0] + lonceng(acak) * sifat.reaksi[1]), ngintip: acak() < sifat.ngintip });
