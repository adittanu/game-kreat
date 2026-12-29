// Semua kalimat soal musim. Tetangga diurutkan seperti TETANGGA di peta.js: Bu Tuti, Bu Nining, Bu Ratmi, Pak Ujang.
export const NAMA = { kembang: 'Musim kembang', kemarau: 'Musim kemarau', hujan: 'Musim hujan', salju: 'Musim salju' };
/** Muncul waktu musimnya baru datang. */
export const MULAI = {
  kembang: 'Kembang liar tumbuh di mana-mana. Petik, lalu kasih ke tetangga.',
  kemarau: 'Air kolamnya cepat surut. Kadang ada layangan putus, kejar saja.',
  hujan: 'Semua petak disiram hujan tiap pagi. Kalau kebanjiran, sedot pakai awan.',
  salju: 'Padinya tidur dulu, tapi wortel dan kol tetap tumbuh. Dua bola salju besar bisa jadi boneka.',
};
/** Sisa musimnya, di menu jeda. */
export const jeda = (musim, sisa, berikut) => (sisa > 1 ? `${NAMA[musim]}, masih ${sisa} hari lagi.` : `${NAMA[musim]}, hari terakhir. Besok ${NAMA[berikut].toLowerCase()}.`);
/** Ucapan tetangga kalau didekati, sesuai musimnya. */
export const SAPA = {
  kembang: ['Planetnya wangi. Itu bukan sabun cuci saya, lho.', 'Anak-anak saya bersin semua. Kembangnya banyak sekali.', 'Kembangnya boleh dipetik. Besok tumbuh lagi.', 'Semalam saya ronda sambil bawa kembang. Jangan bilang-bilang.'],
  kemarau: ['Akhirnya jemuran saya kering sebelum siang.', 'Panas begini, telur bisa matang di atap.', 'Dengar itu? Anak planet sebelah main layangan.', 'Es teh, es teh. Ah, cuma mimpi.'],
  hujan: ['Cucian minggu lalu belum kering juga.', 'Kodoknya konser dari subuh.', 'Hujan begini enaknya makan yang hangat.', 'Pos ronda bocor satu titik. Pas di kursi saya.'],
  salju: ['Daster saya kaku seperti papan cucian.', 'Baru kali ini saya menyapu es.', 'Hati-hati, jalannya licin. Saya sudah dua kali.', 'Kopinya dingin sebelum sampai mulut.'],
};
/** Ucapan waktu dikasih kembang. */
export const KEMBANG = ['Buat saya? Aduh, jadi malu.', 'Cantiknya! Saya taruh di gelas, ya.', 'Kakekmu juga dulu suka memetikkan kembang.', 'Buat istri saya, ya? Eh, buat saya?'];
/** Pesan singkat di atas layar. */
export const KEJADIAN = {
  petik: 'Kembangnya bisa dikasih ke tetangga', mulaiHujan: 'Hujan turun, semua petak ikut disiram', reda: 'Hujannya reda', banjir: (n) => `${n} petak kebanjiran. Sedot pakai awan.`, surut: 'Petaknya tidak kebanjiran lagi', pelangi: 'Ada pelangi! Cari ujungnya.',
  ujung: (jumlah) => `Ada uang receh di ujung pelangi, ${jumlah}`, putus: 'Ada layangan putus! Kejar.', dapat: (jumlah) => `Dapat layangan, ${jumlah}`, hilang: 'Layangannya hilang di balik awan', boneka: 'Boneka saljunya jadi!',
};
export const HANGAT = (jumlah) => `Musim salju, masakan hangat laku ${jumlah} lebih mahal.`;
