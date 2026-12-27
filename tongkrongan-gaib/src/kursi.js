// Kursi di meja online, dan apa saja yang boleh sampai ke tiap HP. Dipakai server dan layar.
// Server memakai urutan kursi yang sama untuk semua orang, sedangkan layar selalu menganggap pemiliknya pemain 0.
import { tingkatKunti } from './aturan.js';

export const KURSI = ['tuyul', 'kunti', 'wowo', 'poci'];   // searah jarum jam. Memilih hantu berarti memilih kursi.
export const JURUS_HANTU = { tuyul: 'nyolong', kunti: 'nempel', wowo: 'gebrak', poci: 'lompat' };
// Nomor kosong dan -1 (tidak ada siapa-siapa) dibiarkan.
export const keLayar = (i, aku) => (i === null || i === undefined || i < 0 ? i : (i - aku + 4) % 4), keMeja = (d, aku) => (d === null || d === undefined || d < 0 ? d : (d + aku) % 4);
export const putar = (d, aku) => d.map((_, i) => d[(i + aku) % d.length]);

const samar = (k, gelap) => (gelap && k.warna ? { id: k.id, warna: k.warna, samar: true } : { ...k });
// Keadaan permainan untuk satu orang. Kartu lawan hanya jumlahnya, kecuali kartu lawan yang sedang dia rasuki.
export function saring(s, aku) {
  const p = (i) => keLayar(i, aku), korban = s.dalang === aku ? s.giliran : -1;
  return {
    pemain: putar(s.pemain, aku).map((q, d) => { const i = keMeja(d, aku); return { id: q.id, jurus: q.jurus, terpakai: q.terpakai, kliwon: q.kliwon, kartu: i === korban ? q.kartu.map((k) => ({ ...k })) : i === aku ? q.kartu.map((k) => samar(k, s.gelap)) : q.kartu.length }; }),
    sisa: s.tumpukan.length, atas: { ...s.buang.at(-1) }, warna: s.warna, arah: s.arah, giliran: p(s.giliran), dalang: p(s.dalang), tahap: s.tahap, barusan: (s.dalang ?? s.giliran) === aku ? s.barusan : null, utang: s.utang,
    kunti: s.kunti && { di: p(s.kunti.di), tingkat: tingkatKunti(s.kunti.sumbu) }, gelap: s.gelap ? 1 : 0, rawan: p(s.rawan), giliranKe: s.giliranKe, batas: s.batas, pemenang: p(s.pemenang),
  };
}
// Di HP, hasil saring() dijadikan bentuk yang sama dengan keadaan di aturan.js, jadi pandangan() dan tampilannya tidak perlu tahu bedanya.
export const buka = (w) => ({ ...w, pemain: w.pemain.map((q) => ({ ...q, kartu: typeof q.kartu === 'number' ? Array.from({ length: q.kartu }, () => ({ samar: true })) : q.kartu })), tumpukan: { length: w.sisa }, buang: [w.atas], kunti: w.kunti && { di: w.kunti.di, sumbu: [0, 1, 2, 4, 6][w.kunti.tingkat] } });

// Kejadian untuk satu orang. gelap: apakah lampunya sudah mati sebelum kejadian pertama.
const NOMOR = ['siapa', 'dalang', 'korban', 'oleh', 'sasaran', 'di', 'dari', 'untuk'];
export function saringKejadian(ev, aku, gelap = false) {
  const hasil = [];
  for (const e of ev) {
    if (e.e === 'terang') gelap = false; if (e.e === 'senter' && e.siapa !== aku) continue; const h = { ...e }, milikku = e.siapa === aku; for (const n of NOMOR) if (n in e) h[n] = keLayar(e[n], aku);
    if (e.e === 'ambil') h.kartu = milikku ? e.kartu.map((k) => samar(k, gelap)) : e.kartu.length; if (e.e === 'cocok' || e.e === 'sedekah') h.kartu = milikku ? samar(e.kartu, gelap) : null; if (e.e === 'salah' && !milikku) h.kartu = null;
    if (e.e === 'nyolong') { const lihat = milikku || e.sasaran === aku; h.dapat = lihat ? samar(e.dapat, gelap) : null; h.beri = lihat ? samar(e.beri, gelap) : null; }
    if (e.e === 'nengokHasil') { h.kalah = e.kalah.map((i) => keLayar(i, aku)); h.hasil = putar(e.hasil, aku); }
    hasil.push(h); if (e.e === 'jelangkung' && e.kejutan === 'gelap') gelap = true;
  }
  return hasil;
}

// Nama orang tampil di HP orang lain, jadi hanya huruf, angka, dan sedikit tanda baca yang dipakai.
export const PANJANG_NAMA = 10;
export const rapikanNama = (t) => [...String(t ?? '').normalize('NFKC').replace(/'/g, '’').replace(/[^\p{L}\p{M}\p{N} .’-]/gu, ' ').replace(/\s+/g, ' ').trim()].slice(0, PANJANG_NAMA).join('').trim();
