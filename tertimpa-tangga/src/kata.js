// Semua tulisan yang berganti-ganti: jurus, kejutan, celetukan, dan kabar di panel.
import { ANGKA } from './aturan.js';
export const JURUS = {
  galon: `Siapa pun yang dia lewati terdorong mundur ${ANGKA.senggol} kotak.`,
  ojol: `Punya ${ANGKA.bensin} liter bensin. Satu liter menambah satu langkah.`,
  rt: 'Lawan yang berhenti di terasnya wajib lapor, jadi diam satu giliran.',
  bocil: `Bocah ularnya teman main dia, jadi lolos ${ANGKA.lolos} kali.`,
};
export const KEJUTAN_INFO = {
  kambing: { judul: 'Kambing hitam', isi: 'Kamu dapat kambing hitam. Sial berikutnya pindah ke pemain terdepan.', lain: 'dapat kambing hitam. Sial berikutnya pindah ke pemain terdepan.' },
  senjata: { judul: 'Senjata makan tuan', isi: 'Kamu melempar sandal ke pemain terdepan. Mudah-mudahan tidak balik.', lain: 'melempar sandal ke pemain terdepan.' },
  tanya: { judul: 'Malu bertanya, sesat di jalan', isi: 'Mau tanya jalan dulu, atau sok tahu?', lain: 'bingung mau lewat mana.' },
  lubang: { judul: 'Gali lubang, tutup lubang', isi: `Maju ${ANGKA.maju} kotak sekarang. Tiga giliran lagi mundur ${ANGKA.utang.mundur}.`, lain: `maju ${ANGKA.maju} kotak sekarang, dan ditagih tiga giliran lagi.` },
  gula: { judul: 'Ada gula, ada semut', isi: 'Pemain terdekat datang ke kotakmu, lalu kalian lomba.', lain: 'menaruh gula. Pemain terdekat langsung datang.' },
  tempurung: { judul: 'Katak dalam tempurung', isi: 'Kepalamu tertutup tempurung. Pilihan berikutnya tidak kelihatan.', lain: 'tertutup tempurung, jadi pilihan berikutnya tidak kelihatan.' },
};
const KATA = {
  galon: { giliran: ['Galon datang.', 'Permisi, berat nih.'], dorong: ['Permisi, galon lewat.', 'Awas, berat nih.', 'Geser dikit, Bos.'], jatuh: ['Aduh, pinggangku.', 'Galonnya selamat, kok.', 'Tumpah sedikit.'], menang: ['Tiap hari angkat galon, sih.', 'Enteng.'], kalah: ['Kurang minum.', 'Haus duluan.'], naik: ['Naik tangga? Sudah biasa.', 'Tahan napas dulu.'], juara: 'Akhirnya ada angin.' },
  ojol: { giliran: ['Sesuai titik, ya.', 'Meluncur.'], gas: ['Gas dikit.', 'Lewat jalan tikus.'], jatuh: ['Titiknya tidak sesuai.', 'Putar balik lagi.', 'Untung pakai helm.'], menang: ['Bintang lima, ya.', 'Pesanan selesai.'], kalah: ['Sinyalnya jelek tadi.', 'Pesanan saya batalkan.'], naik: ['Penumpang mohon pegangan.', 'Ini jalan pintas.'], juara: 'Pesanan sampai di puncak.' },
  rt: { giliran: ['Tertib, tertib.', 'Saya cek dulu.'], lapor: ['Tamu wajib lapor.', 'Isi buku tamu dulu.', 'Lapor dulu, baru lewat.'], jatuh: ['Ini dibahas di rapat nanti.', 'Siapa yang mengepel di sini?', 'Peci saya aman.'], menang: ['Sesuai hasil musyawarah.', 'Warga jangan ditiru.'], kalah: ['Saya minta lomba ulang.', 'Panitianya siapa ini?'], naik: ['Tangganya milik RT.', 'Tolong dipegangi.'], juara: 'Kipasnya buat pos ronda.' },
  bocil: { giliran: ['Aku, aku.', 'Minggir, aku duluan.'], lolos: ['Eh, itu temanku.', 'Dadah, besok main lagi.'], jatuh: ['Lagi, lagi.', 'Jangan bilang Ibu, ya.', 'Seru banget.'], menang: ['Traktir es, ya.', 'Yes.'], kalah: ['Aku belum siap tadi.', 'Ulang, ulang.'], naik: ['Lihat, tidak pegangan.', 'Cepetan naik.'], juara: 'Layanganku bisa terbang terus.' },
};
export const ULAR_KATA = ['Ikut barisan, yuk.', 'Kena.', 'Gotong, gotong.', 'Angkut.'], TEMAN_KATA = ['Eh, kamu. Lewat aja.', 'Teman sendiri, lewat.'];
const urut = {}; // celetukan digilir supaya tidak berulang terus
export function celetuk(tokoh, soal) { const d = tokoh === 'ular' ? (soal === 'teman' ? TEMAN_KATA : ULAR_KATA) : KATA[tokoh][soal]; if (!d) return null; if (typeof d === 'string') return d; const k = tokoh + soal; urut[k] = ((urut[k] ?? Math.floor(Math.random() * d.length)) + 1) % d.length; return d[urut[k]]; }

/* Kabar di panel: judul pendek dan satu kalimat keterangan. N nama di awal kalimat, n nama di tengah kalimat. */
export const KABAR = {
  gelinding: (N, sebab) => ({ lomba: [`${N} menggelinding`, 'Kalah lomba, jadi turun satu teras.'], timpa: [`${N} ikut tertimpa`, 'Lagi berdiri, eh, ada yang jatuh dari atas.'], senjata: [`${N} kena sandal`, 'Menggelinding satu teras.'], kambing: [`${N} jadi kambing hitam`, 'Tidak salah apa-apa, tapi menggelinding satu teras.'] })[sebab],
  seret: (N, jauh) => [`${N} digotong ular`, `Mundur ${jauh} kotak sampai ke belakang ekor.`], tertimpa: (N) => ['Sudah jatuh, tertimpa tangga', `${N} diam satu giliran.`], terpeleset: (N) => [`${N} terpeleset`, 'Balik ke kaki tangga.'], merosot: (N) => [`${N} merosot`, 'Tiangnya licin. Diam satu giliran.'],
  diam: (N, sebab) => [`${N} masih ${{ pusing: 'pusing', lapor: 'mengisi buku tamu', tanya: 'mengobrol' }[sebab]}`, 'Gilirannya lewat dulu.'], lapor: (N) => [`${N} wajib lapor`, 'Diam satu giliran buat mengisi buku tamu.'], lolos: (N, sisa) => [`${N} lolos dari ular`, sisa ? `Masih bisa lolos ${sisa} kali lagi.` : 'Jatah lolosnya habis.'],
  puncak: (N) => [`${N} sampai puncak`, 'Tinggal memanjat tiang pinang.'], utang: (N, m) => ['Waktunya bayar utang', `${N} mundur ${m} kotak.`], dorong: (N, n) => [`${N} lewat`, `${n} terdorong mundur.`],
  tanya: (N) => [`${N} dapat petunjuk`, 'Jalannya benar, tapi diajak mengobrol. Diam satu giliran.'], sesat: (N, m) => (m > 0 ? [`${N} sok tahu`, `Untung benar, maju ${m} kotak.`] : [`${N} tersesat`, m ? `Mundur ${-m} kotak.` : 'Cuma berputar-putar di tempat.']), gula: (N) => (N ? [`${N} mencium gula`, 'Langsung datang.'] : ['Gulanya tidak dilirik', 'Pemain lain kejauhan.']),
  senjata: (n, balik) => (balik ? ['Senjata makan tuan', `Sandalnya balik ke ${n}.`] : ['Sandal melayang', `Sasarannya ${n}.`]), kambing: (n) => ['Kambing hitamnya beraksi', `Sialnya pindah ke ${n}.`], ular: (langkah, n) => [`Ularnya maju ${langkah}`, n ? `Kena ${n}.` : ''], menang: (N, lomba) => [`${N} menang`, `${lomba} selesai.`], tanggaPindah: (ke) => ['Tangganya dipindah', ke ? `Sekarang ada di kotak ${ke}.` : 'Tangga ini sudah tidak dipakai.'],
};
export const JEROAN = { gelinding: 'GLUNDUNG', terpeleset: 'SRUUUT', tertimpa: 'GUBRAK', sandal: 'PLAK', seruduk: 'DUAGH', merosot: 'SRUUUT', lumpur: 'CEMPLUNG' };
export const daftarNama = (a) => (a.length < 2 ? a[0] : `${a.slice(0, -1).join(', ')} dan ${a[a.length - 1]}`);
export const CARA = [
  ['Tujuannya', 'Naik ke puncak bukit, panjat tiang pinang, lalu ambil kipas angin di ujungnya. Yang pertama mengambilnya menang.'],
  ['Tujuh sandal', 'Sandal yang tengadah dan yang tengkurap dihitung sendiri-sendiri. Pilih satu buat jalan, sisanya menggerakkan ular.'],
  ['Ular', 'Kalau kena kepalanya, kamu digotong sampai ke belakang ekor. Habis itu barisannya tambah panjang.'],
  ['Tangga', 'Tiap naik satu teras, pilih berhenti atau lanjut. Kalau terpeleset, kamu balik ke bawah dan tertimpa tangganya.'],
  ['Lomba 17-an', 'Dua pemain di kotak yang sama harus lomba. Yang kalah menggelinding satu teras dan menimpa siapa pun di bawahnya.'],
  ['Kotak kejutan', 'Isinya peribahasa. Ada yang menolong, ada yang merepotkan.'],
  ['Paling belakang', 'Boleh melempar ulang sekali tiap giliran.'],
];
// Hanya tampil kalau server meja online-nya hidup.
export const CARA_BARENG = ['Main bareng', 'Buat meja, lalu kirim tautannya ke teman. Tiap jawaban ada batas waktunya. Kalau ada yang pergi, bot menggantikan sampai dia kembali.'];
