// Semua angka permainan. Setelah mengubahnya: node tools/tes-aturan.mjs, lalu node tools/timbang.mjs
export const HARI = 180;          // detik satu hari. Harinya tidak ada batasnya
export const JALAN = { laju: 2.9, gesit: 14, badan: 0.24 };
export const AWAN = {
  muat: 8, tinggi: 2.75,          // muat dalam satuan air; tinggi dari tanah
  tali: 1.7, melar: 1.0, kaku: 11, redam: 1.15, lembut: 0.8,   // tali: panjang sebelum kencang. lembut: tarikan pelan waktu talinya kendur
  berat: 0.9, seret: 0.3,         // awan penuh seberat 1,9 kali awan kosong, dan melambatkan yang menariknya
  raih: 2.3, hanyut: 0.16, badan: 0.75,
  haus: 3.4, cium: 1.5, rem: 2.4, // awan haus tertarik ke air yang tercium dari jarak itu, dan lebih mudah diam waktu sedang hujan
  minum: 2.2, curah: 1.0, jejak: 1.12,                        // air per detik, dan jari-jari hujannya
  bocor: 6, tetes: 0.3, jejakTetes: 0.62,                     // di atas 6 airnya menetes waktu awannya bergerak
};
export const PADI = { matang: 4, siram: 1.2, petik: 0.56, tanam: 0.62, jedaTanam: 0.22 };
export const KOLAM = { raih: 1.35, danau: 2.3, jatah: 8 };     // kolam kecil surut setelah 8 air, danau tidak pernah habis
export const JEMURAN = { raih: 0.85, sabar: 0.32, kering: 40, marah: 9, buang: 2, terbang: 0.75 };
export const ANGIN = { jeda: [16, 30], lama: 3.2, kuat: 1.5, mulai: 2 };
export const TIDUR = { raih: 1.75, depan: 1.0, tahan: 0.7, mulai: 30 };   // tepat di depan pintu, tidur didahulukan daripada mengikat awan. mulai: setengah menit pertama belum ditawari tidur
export const MASAK = { padi: 3, raih: 1.05, bawa: 3 };         // padi untuk satu piring, dan paling banyak piring yang dibawa
export const MANCING = { raih: 0.75, mulai: 2 };              // jarak dari ujung dermaga. Mulai hari kedua pemain diberi tahu ada dermaga
export const BAKAR = { raih: 0.8 };                           // jarak dari depan panggangan di tepi danau
export const KASIH = { raih: 1.15, ronda: 1.75 };             // pos ronda lebih lebar, jadi jaraknya lebih jauh
export const HIJAU = {
  titik: 420, raih: 2.15, penuh: 0.75,   // banyaknya titik di permukaan, jarak hujan masih terasa di tanah, dan jarak yang kena penuh
  siram: 0.42, mekar: 0.5,               // hijau per satuan air. mekar: batas tanahnya dianggap sudah hidup
  rambat: 0.08, pudar: 0.78, sebelah: 3.2, // tiap pagi hijaunya merambat ke titik di sebelahnya, paling tinggi 0,72 kalinya
  kasih: 0.3, halaman: 3.6,              // tetangga yang senang ikut menyiram halamannya
};

/* Warung. Semua uang dalam rupiah dan kelipatan seribu. Yang membatasi penghasilan sehari adalah banyaknya pembeli, bukan banyaknya barang. */
export const WARUNG = { raih: 0.8, mulai: 2, pembeli: 3, bungaBon: 1000 };   // mulai: hari pertama pemain diberi tahu soal warung. bungaBon: tambahan waktu bonnya dilunasi
/** Harga satuan. nasgor dan bakar menurut bintangnya, dan bakar ditambahkan ke harga ikan mentahnya. */
export const HARGA = { beras: 3000, mujair: 6000, nila: 8000, lele: 9000, mas: 12000, gabus: 14000, gurame: 16000, nasgor: [0, 10000, 13000, 16000], bakar: [0, 4000, 8000, 12000], kerupuk: 2000 };
/** Yang bisa dibenahi di warung Kakek. pembeli: tambahan pembeli tiap hari. */
export const BENAHI = [{ id: 'cat', harga: 25000 }, { id: 'bangku', harga: 45000, pembeli: 1 }, { id: 'kerupuk', harga: 70000 }, { id: 'lampu', harga: 110000, pembeli: 1 }, { id: 'papan', harga: 160000, pembeli: 1 }];
/** 12000 jadi 12.000. */
export const ribuan = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '.'), rupiah = (n) => `Rp${ribuan(n)}`;

/* Menghias planet. mulai: hari pertama pemain diberi tahu. batas: paling banyak barang yang terpasang, supaya tetap ringan di HP. puji: berapa macam barang yang menambah hati tiap tetangga. */
export const HIAS = { mulai: 3, batas: 150, puji: 6, lihat: 3.4, penuh: 0.9, raih: 2.6, gudang: { sepatu: 3, melati: 2, pisang: 1, obor: 1, batu: 8 } };
/* Barang hiasan, urut seperti di lacinya. luas: jari-jari tempat yang dipakainya. r: jari-jari yang tidak bisa dilewati, kosong kalau bisa diinjak. jejak dan halang: sama, untuk barang yang bentuknya bukan bulat, ditulis [x, z, jari-jari].
   tumbuh: hari sampai besar. hijau: tiap pagi tanah di sekitarnya menghijau sebanyak ini. jeda: jarak antarpotong, untuk barang yang dipasang dengan menggeser jari. datar: boleh menutupi jalan dan depan pintu. nyala: [tinggi, warna, terang, besar pendarnya] waktu malam. */
export const BARANG = {
  melati: { kel: 'tanaman', harga: 2000, luas: 0.27, tumbuh: 2, hijau: 0.06 }, sepatu: { kel: 'tanaman', harga: 3000, luas: 0.27, tumbuh: 2, hijau: 0.06 }, bugenvil: { kel: 'tanaman', harga: 6000, luas: 0.32, r: 0.16, tumbuh: 3, hijau: 0.1 }, pisang: { kel: 'tanaman', harga: 8000, luas: 0.36, r: 0.15, tumbuh: 3, hijau: 0.14 },
  bambu: { kel: 'tanaman', harga: 10000, luas: 0.42, r: 0.34, tumbuh: 3, hijau: 0.16 }, kelapa: { kel: 'tanaman', harga: 14000, luas: 0.4, r: 0.16, tumbuh: 4, hijau: 0.18 }, mangga: { kel: 'tanaman', harga: 18000, luas: 0.55, r: 0.2, tumbuh: 5, hijau: 0.22 },
  gentong: { kel: 'hiasan', harga: 5000, luas: 0.24, r: 0.2 }, obor: { kel: 'hiasan', harga: 8000, luas: 0.18, r: 0.07, nyala: [0.98, '#ffa040', 9, 2.0] }, umbul: { kel: 'hiasan', harga: 9000, luas: 0.2, r: 0.07 }, bangku: { kel: 'hiasan', harga: 12000, jejak: [[-0.26, 0, 0.24], [0.26, 0, 0.24]], halang: [[-0.28, 0, 0.17], [0.28, 0, 0.17]] },
  kincir: { kel: 'hiasan', harga: 18000, luas: 0.34, r: 0.12 }, sangkar: { kel: 'hiasan', harga: 22000, luas: 0.24, r: 0.07 }, ayunan: { kel: 'hiasan', harga: 30000, jejak: [[-0.55, 0, 0.26], [0, 0, 0.3], [0.55, 0, 0.26]], halang: [[-0.6, 0, 0.16], [0, 0, 0.2], [0.6, 0, 0.16]] }, becak: { kel: 'hiasan', harga: 45000, jejak: [[0, -0.34, 0.34], [0, 0.32, 0.42]], halang: [[0, -0.34, 0.24], [0, 0.32, 0.36]] },
  saung: { kel: 'hiasan', harga: 60000, luas: 0.98, r: 0.78, nyala: [1.02, '#ffb14a', 8, 2.0] }, gapura: { kel: 'hiasan', harga: 80000, jejak: [[-0.95, 0, 0.3], [0.95, 0, 0.3]], halang: [[-0.95, 0, 0.2], [0.95, 0, 0.2]], nyala: [1.62, '#ffb14a', 8, 2.2] },
  batu: { kel: 'jalan', harga: 1000, luas: 0.17, jeda: 0.44, datar: true }, pagar: { kel: 'jalan', harga: 1000, jeda: 0.5, jejak: [[-0.14, 0, 0.1], [0.14, 0, 0.1]], halang: [[-0.16, 0, 0.11], [0.16, 0, 0.11]] }, tehtehan: { kel: 'jalan', harga: 2000, jeda: 0.42, luas: 0.19, r: 0.17, tumbuh: 2, hijau: 0.03 },
};
