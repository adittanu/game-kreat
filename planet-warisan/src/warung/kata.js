// Semua kalimat waktu jaga warung.
import { NAMA as IKAN } from '../mancing/kata.js'; import { ditimbang, isiNampan, pembeli } from './aturan.js'; import { ribuan, rupiah } from '../angka.js';
export { ribuan, rupiah };
/** Nama barang di papan harga. */
export const BARANG = { ...IKAN, beras: 'Beras', nasgor: 'Nasi goreng', ikanBakar: 'Ikan bakar', gorengAyam: 'Ayam goreng', gorengKambing: 'Kambing goreng', gorengSapi: 'Empal', kerupuk: 'Kerupuk' };
/** Pembelinya, urutannya sama dengan PEMBELI di isi.js: empat tetangga, lalu tamu dari tempat lain. */
export const NAMA = ['Bu Tuti', 'Bu Nining', 'Bu Ratmi', 'Pak Ujang', 'Mas Robi', 'Mbak Asih', 'Bang Kapu', 'Ucup'], ASAL = ['', '', '', '', 'Planet Kopi', 'Planet Garam', 'Planet Rempah', 'Bulan'];
export const PETUNJUK = {
  buka: 'Tarik kerainya ke atas', pilih: 'Ambilkan pesanannya', kerupuk: 'Tambah kerupuknya satu', tuang: 'Tahan untuk menuang beras', lepas: 'Cukup, lepas!', kurangi: 'Kelebihan. Tahan untuk mengambil sedikit', lipat: 'Lipat kertasnya ke tengah', karet: 'Tarik karetnya sampai hijau, lalu lepas',
  bon: 'Coret untuk mencatat bonnya, atau ketuk papan tunai', simpan: 'Uangnya pas. Ketuk untuk menyimpan', kembali: 'Ketuk uang untuk kembaliannya', permen: 'Koinnya habis. Ganti dengan permen', permenMau: 'Dia minta permen sebagai kembalian', tunggu: '',
};
const jadi = (h) => `+${rupiah(h)}`;
export const SERU = { terbuka: 'Buka!', beratPas: (e) => (e.tepat ? 'Pas!' : e.lebih ? 'Dilebihkan!' : 'Pas!'), kelebihanBeras: 'Kebanyakan!', karetLepas: 'Lepas!', jepret: 'Rapi!', dicatat: 'Dicatat!', pamit: (e, k) => (k.dicatat ? '' : jadi(pembeli(k).harga + e.tip)) };

/* Ucapan pembeli. Tiap orang punya beberapa cara memesan, dan dipilih menurut benihnya. */
const PESAN = [
  [(b) => `${b}, ya, Dek.`, (b) => `Ibu mau ${kecil(b)}.`, (b) => `Masih ada ${kecil(b)}?`], [(b) => `${b}, dong.`, (b) => `Aku ambil ${kecil(b)}, ya.`, (b) => `Cucianku belum kering. ${b} saja dulu.`], [(b) => `${b}. Jangan lama-lama.`, (b) => `Mana ${kecil(b)}?`, (b) => `${b}. Yang bagus, lho.`], [(b) => `Hoaam. ${b}, ya.`, (b) => `Buat bekal ronda, ${kecil(b)}.`, (b) => `${b}. Biar tidak ngantuk.`],
  [(b) => `Jauh-jauh dari Planet Kopi cuma mau ${kecil(b)}.`, (b) => `${b}, Bos.`, (b) => `Ngopi sudah. Sekarang ${kecil(b)}.`], [(b) => `Di Planet Garam semua asin. ${b}, ya.`, (b) => `Permisi. ${b}, ya.`, (b) => `${b}. Tidak usah pakai garam.`], [(b) => `${b}, Bos! Kapalku sudah nunggu.`, (b) => `Wangi betul. ${b}!`, (b) => `Layarku belum digulung. ${b}, cepat!`], [(b) => `Kak, ${kecil(b)}, ya.`, (b) => `Disuruh Nini Anteh beli ${kecil(b)}.`, (b) => `Aku lompat dari bulan demi ${kecil(b)}!`],
];
const kecil = (b) => b[0].toLowerCase() + b.slice(1), ANGKA = ['', 'satu', 'dua', 'tiga', 'empat'], pesanan = (p) => (ditimbang(p.barang) ? `Beras ${ANGKA[p.jumlah]} kilo` : `${BARANG[p.barang]} satu${p.tambah.length ? ' sama kerupuk' : ''}`), ambil = (a, p) => a[p.ucap % a.length];
const BUNGKUS = ['Bungkus yang rapat, ya.', 'Dibungkus saja.', 'Dibawa pulang, ya.'], BON = ['Uangku ketinggalan. Boleh ngebon? Besok kubayar.', 'Ngebon dulu, ya. Nunggu panen.', 'Dicatat dulu boleh? Besok pasti lunas.'], TOLAK = ['Ya sudah, tunai. Ini ada, kok.', 'Oh, ternyata ada di saku.'];
const PAMIT = { bon: ['Baik sekali. Besok kulunasi!', 'Terima kasih! Aku tidak akan lupa.'], 3: ['Terima kasih! Besok ke sini lagi.', 'Wah, cepat dan rapi!', 'Mantap. Kembaliannya kutambah, ya.'], 2: ['Terima kasih, ya.', 'Lumayan. Terima kasih.'], 1: ['Lain kali jangan melamun.', 'Lama juga, ya.'] };
/** Yang sedang dikatakan pembeli. salah: baru saja diambilkan barang yang bukan pesanannya. */
export function ucapan(k, salah) {
  const p = pembeli(k); if (!p) return ''; const l = k.langkah; if (l === 'pilih') return salah ? `Bukan itu. ${pesanan(p)}, ya.` : ambil(PESAN[p.siapa], p)(pesanan(p)); if (l === 'timbang') return k.timbang.isi - p.jumlah > 0.2 ? 'Eh, kebanyakan itu.' : k.beres ? 'Nah, pas!' : `${ANGKA[p.jumlah][0].toUpperCase()}${ANGKA[p.jumlah].slice(1)} kilo, ya.`; if (l === 'bungkus') return ambil(BUNGKUS, p);
  if (l === 'bon') return k.dicatat ? 'Asyik!' : k.beres ? ambil(TOLAK, p) : ambil(BON, p); if (l === 'bayar') return k.bayar.batal ? 'Lho, kelebihan itu.' : k.beres ? (p.kembali ? 'Pas!' : 'Sip.') : !p.kembali ? `Uangnya pas, ${rupiah(p.uang)}.` : p.permen ? 'Kembaliannya permen saja!' : `Ini uangnya, ${rupiah(p.uang)}.`; if (l === 'pamit') { const j = k.jadi.at(-1); return ambil(PAMIT[k.dicatat ? 'bon' : j.bintang], p); } return '';
}
/** Coretan kecil di samping pembeli waktu membayar. */
export const NOTA = { belanja: 'Belanja', uang: 'Uangnya', kembali: 'Kembalian', kurang: (n) => `kurang ${ribuan(n)}`, lebih: 'kelebihan!', pas: 'pas!' }; export const nota = (k) => { const p = pembeli(k), sudah = isiNampan(k); return { belanja: ribuan(p.harga), uang: ribuan(p.uang), kembali: ribuan(p.kembali), status: !sudah ? '' : sudah > p.kembali ? NOTA.lebih : sudah === p.kembali ? NOTA.pas : NOTA.kurang(p.kembali - sudah) }; };
export const BUKU_BON = 'Buku bon', TUNAI = ['TUNAI', 'Besok boleh ngebon'], PAPAN = 'WARUNG KAKEK';

export const HASIL = { 1: 'Warungnya kacau', 2: 'Warungnya lumayan!', 3: 'Warungnya laris!' };
export const CATATAN = { salah: 'Ada yang salah ambil. Baca dulu nama di papan harganya.', timbang: 'Berasnya sempat kebanyakan. Ketuk pendek-pendek kalau jarumnya sudah dekat hijau.', meleset: 'Karetnya sempat lepas. Lepaskan begitu sampai di hijau.', lebih: 'Kembaliannya sempat kelebihan. Untung pembelinya jujur.', permen: 'Kembalian permen boleh sesekali. Kalau terus-terusan, pembelinya manyun.', lama: 'Ada yang menunggu terlalu lama.', pas: 'Semuanya cepat, rapi, dan uangnya pas.' };
/** Rincian di layar hasil. */
export const rincian = (h) => `${h.layani} pembeli dilayani.${h.tip ? ` Tipnya ${rupiah(h.tip)}.` : ''}${h.bon.length ? ` ${h.bon.map((b) => NAMA[b.siapa]).join(' dan ')} ngebon ${rupiah(h.bon.reduce((a, b) => a + b.jumlah, 0))}.` : ''}`;
export const TOMBOL = { bawa: 'Tutup warung', kembali: 'Tutup warung' };
export const BERHENTI = { judul: 'Tutup warungnya?', isi: 'Yang sudah laku tetap jadi uangmu. Sisa pembelinya bisa datang lagi nanti.', tombol: 'Tutup warung' };
