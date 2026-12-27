// Semua kata di dalam permainan: nama dan guna kartu, jurus, cerita tiap meja, dan celetukan para hantu.
export const NAMA = { kunti: 'Mbak Kunti', wowo: 'Om Wowo', poci: 'Mas Poci', tuyul: 'Dek Tuyul', jelangkung: 'Jelangkung' };

export const KARTU = {
  angka: { nama: 'Angka', guna: 'Buang kalau warna atau angkanya sama.' },
  poci: { nama: 'Mas Poci', guna: 'Pemain berikutnya dilompati.' },
  kesasar: { nama: 'Kesasar', guna: 'Arah giliran berbalik.' },
  tambah2: { nama: '+2', guna: 'Pemain berikutnya ambil 2, kecuali bisa membalas dengan kartu +.' },
  wowo: { nama: 'Om Wowo', guna: 'Pilih warna. Pemain berikutnya ambil 4, kecuali bisa membalas dengan kartu +.' },
  kembang: { nama: 'Kembang tujuh rupa', guna: 'Pilih warna yang kamu mau.' },
  kunti: { nama: 'Mbak Kunti', guna: 'Dia nempel ke pemain berikutnya. Usir dengan kartu merah sebelum ketawanya habis.' },
  nengok: { nama: 'Jangan nengok', guna: 'Lampu padam. Tahan layar buat tutup mata. Yang telat atau ngintip ambil 2.' },
  kesurupan: { nama: 'Kesurupan', guna: 'Rasuki satu lawan, lalu mainkan gilirannya.' },
  jelangkung: { nama: 'Jelangkung', guna: 'Bukan kartu. Dia datang sendiri, dan selalu bawa kejutan.' },
};
// Sebutan lengkap satu kartu, misalnya "7 merah" atau "Mas Poci biru".
export function sebut(k) { if (k.samar) return `Kartu ${k.warna}, angkanya nggak kelihatan`; if (k.jenis === 'angka') return `${k.angka} ${k.warna}`; const n = KARTU[k.jenis].nama; return k.warna && k.jenis !== 'kunti' ? `${n} ${k.warna}` : n; }

export const JURUS = {
  senter: { nama: 'Senter', guna: 'Intip kartu satu hantu.', milik: 'kamu', tanya: 'Intip kartu siapa?' },
  lompat: { nama: 'Lompat', guna: 'Oper utang kartu atau Mbak Kunti ke pemain berikutnya.', milik: 'poci' },
  nempel: { nama: 'Titip nempel', guna: 'Suruh Mbak Kunti nempel ke satu lawan.', milik: 'kunti', tanya: 'Nempel ke siapa?' },
  gebrak: { nama: 'Gebrak meja', guna: 'Semua lawan ambil 1 kartu.', milik: 'wowo' },
  nyolong: { nama: 'Nyolong', guna: 'Tukar kartu terjelekmu dengan kartu terbaik satu lawan.', milik: 'tuyul', tanya: 'Nyolong dari siapa?' },
};
// Teman main: kamu sendiri, lalu hantu yang sudah dikalahkan.
export const TEMAN = [
  { id: 'kamu', nama: 'Sendirian', jurus: 'senter' },
  { id: 'poci', nama: 'Mas Poci', jurus: 'lompat', dari: 'ronda' },
  { id: 'kunti', nama: 'Mbak Kunti', jurus: 'nempel', dari: 'kebun' },
  { id: 'wowo', nama: 'Om Wowo', jurus: 'gebrak', dari: 'rumah' },
];

export const CERITA = {
  ronda: 'Baru duduk di pos ronda, tiga tamu sudah mengocok kartu.',
  kebun: 'Anginnya berhenti. Dari balik daun pisang ada yang ketawa.',
  rumah: 'Rumah ini kosong sejak lama. Tapi mejanya sudah ditata.',
};
export const KEJUTAN = {
  gelap: { papan: ['Mati', 'lampu'], judul: 'Mati lampu!', isi: 'Angka di kartumu nggak kelihatan. Kira-kira saja.' },
  oleh: { papan: ['Oleh-oleh'], judul: 'Oleh-oleh dari kubur', isi: 'Semua dapat satu kartu.' },
  sedekah: { papan: ['Sedekah'], judul: 'Sedekah!', isi: 'Satu kartu tiap pemain hilang. Yang kartunya tinggal dua nggak ikut.' },
  warna: { papan: ['Ganti', 'warna'], judul: 'Ganti warna!', isi: 'Warnanya jadi ' },
  putar: { papan: ['Putar', 'balik'], judul: 'Putar balik!', isi: 'Arah giliran berbalik.' },
};

// Bisikan waktu matamu tertutup. Semuanya bohong.
export const BISIKAN = ['Sudah aman, kok.', 'Lampunya sudah nyala, lho.', 'Buka saja, nggak ada apa-apa.', 'Eh, ada yang manggil kamu.', 'Kartumu jatuh, tuh.', 'Aku cuma mau kenalan.', 'Yang lain sudah pada buka mata.'];

// Celetukan per kejadian. Satu dipilih acak, dan tidak diulang berturut-turut.
export const CELETUK = {
  kunti: {
    mulai: ['Hihihi… ada tamu baru.', 'Duduk, duduk. Kartunya sudah kukocok.', 'Tenang, aku nggak gigit. Biasanya.'],
    pikir: ['Hmm, yang mana, ya…', 'Sebentar, poniku nutupin kartu.', 'Jangan ngintip. Aku tahu, lho.'],
    serang: ['Buat kamu, hihihi.', 'Nih, oleh-oleh.', 'Jangan marah, ya.'],
    kena: ['Ih, jahat!', 'Rambutku jadi kusut, tahu.', 'Awas, nanti kudatangi.'],
    ambil: ['Yah, ambil lagi.', 'Kartunya nggak ada yang cantik.'],
    kliwon: ['Kliwon! Hihihi.'],
    dikit: ['Eh, kartumu kok tinggal segitu?', 'Mau ke mana? Belum subuh, lho.'],
    pergoki: ['Lupa teriak, hihihi.', 'Kepergok!'], kepergok: ['Aduh, ketahuan.', 'Aku lupa. Sudah lama nggak hidup, sih.'],
    menang: ['Hihihihi! Aku menang.', 'Satu ronde lagi, yuk.'], kalah: ['Curang. Pasti curang.', 'Aku tadi cuma pemanasan.'],
    nunggu: ['Lama amat. Aku sudah nunggu dari zaman Belanda, lho.', 'Ayo dong, keburu subuh.'],
    nempel: ['Halo…', 'Aku di sini, lho.', 'Kamu wangi, deh.'], pamit: ['Aku pindah dulu, ya.', 'Yah, diusir.'],
    telat: ['Mataku kelilipan rambut.'], sadar: ['Siapa yang barusan main pakai tanganku?'],
  },
  poci: {
    mulai: ['Per-permisi. Aku duduk di sini, ya.', 'Jangan ada yang tarik taliku, ya.', 'Mainnya pelan-pelan, ya.'],
    pikir: ['Aduh, bingung.', 'Yang ini aman nggak, ya?', 'Aku nggak punya tangan. Sebentar.'],
    serang: ['Maaf, ya. Maaf banget.', 'Bukan maksudku, lho.', 'Aku disuruh kartunya.'],
    kena: ['Kok aku terus, sih?', 'Aduh, makin berat.', 'Taliku sampai kendor.'],
    ambil: ['Nggak ada yang cocok.', 'Ambil satu dulu, permisi.'],
    kliwon: ['Kli… Kliwon!'],
    dikit: ['Kamu tinggal dikit, ya? Aku deg-degan.', 'Tunggu, jangan menang dulu.'],
    pergoki: ['Ma-maaf, kamu lupa teriak.'], kepergok: ['Aku gugup, jadi lupa.', 'Tadi sudah teriak dalam hati.'],
    menang: ['Lho? Aku menang?', 'Boleh lompat-lompat sebentar?'], kalah: ['Nggak apa-apa. Aku sudah biasa.', 'Yang penting kita kumpul.'],
    nunggu: ['Santai saja. Aku juga takut salah.', 'Kamu masih di situ, kan?'],
    dilompat: ['Lho, giliranku?'], telat: ['Aku telat? Aku kan paling takut.'], sadar: ['Aku tadi ke mana, ya?'],
  },
  wowo: {
    mulai: ['Hmph. Akhirnya ada yang berani duduk.', 'Kopinya punyaku. Jangan diminum.', 'Yang kalah cuci gelas.'],
    pikir: ['Diam. Aku lagi mikir.', 'Hmm.', 'Kartunya kekecilan.'],
    serang: ['Rasakan.', 'Nih, makan.', 'Jangan nangis.'],
    kena: ['Aku nggak ngambek. Cuma diam.', 'Hmph. Awas kamu.', 'Kenapa selalu aku?'],
    ambil: ['Hmph.', 'Tanganku penuh.'],
    kliwon: ['Kliwon. Hmph.'],
    dikit: ['Kartumu kurus amat.', 'Jangan senang dulu.'],
    pergoki: ['Kamu lupa teriak. Ambil dua.'], kepergok: ['Aku sudah teriak. Kamu saja yang nggak dengar.', 'Hmph. Lupa.'],
    menang: ['Sudah kubilang aku jago.', 'Traktir aku pisang goreng.'], kalah: ['Mejanya miring.', 'Aku sengaja ngalah.'],
    nunggu: ['Buluku keburu rontok.', 'Main atau tidur?'],
    dilompat: ['Hei. Giliranku mana?'], telat: ['Tanganku gede. Butuh waktu.', 'Lampunya yang kecepetan.'], sadar: ['Siapa yang masuk ke badanku?'],
  },
  tuyul: {
    mulai: ['Main, main! Aku ikut!', 'Dompetmu aman, kok. Kayaknya.', 'Yang menang dapat permen, ya?'],
    pikir: ['Bentar, kartunya kuhitung dulu.', 'Yang mana, ya? Yang mana, ya?', 'Eh, ini kartuku apa kartumu?'],
    serang: ['Nih, kembaliannya.', 'Wleee!', 'Buat jajan, tuh.'],
    kena: ['Huaaa, curang!', 'Aku bilangin ibuku, lho.', 'Kok banyak banget?'],
    ambil: ['Nggak nyolong, lho. Ini ambil.', 'Tambah satu, deh.'],
    kliwon: ['Kliwooon!'],
    dikit: ['Kartumu dikit. Kucolong satu, ya?', 'Jangan menang dulu, dong.'],
    pergoki: ['Lupa, ya? Hayo!', 'Ketahuan! Ketahuan!'], kepergok: ['Aku kan masih kecil.', 'Yah, padahal sudah pelan-pelan.'],
    menang: ['Menang! Mana permennya?', 'Aku menang! Aku menang!'], kalah: ['Nggak seru. Ulang!', 'Kartuku ketuker, sih.'],
    nunggu: ['Lama amat. Aku keburu gede.', 'Ayo, dong. Aku ngantuk.'],
    dilompat: ['Ih, giliranku!'], telat: ['Tanganku nggak nyampe.'], sadar: ['Tadi aku ngapain?'],
  },
};
