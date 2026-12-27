// Rasa pukulan. Guncangan, jeda sekejap, percikan, benda yang terlonjak, dan getar HP semuanya lewat satu pintu, supaya besar kecilnya sebanding di seluruh permainan.
// guncang: 0 sampai 1. tahan: berapa milidetik permainannya berhenti sekejap. percik: banyaknya bunga api. pukul: seberapa keras mejanya kena. dorong: kamera maju sedikit. getar: pola getar HP, hanya untuk yang mengenai pemain sendiri.
export const TINGKAT = {
  sentuh: { getar: 8 },
  kecil: { pukul: 0.12, getar: 10 },
  sedang: { guncang: 0.36, tahan: 45, percik: 10, pukul: 0.4, getar: 22 },
  besar: { guncang: 0.85, tahan: 110, percik: 26, pukul: 1, dorong: 1, getar: [45, 35, 70] },
};
// Rasa tiap kartu waktu mendarat di meja. Kartu angka paling sering keluar, jadi yang paling tenang.
export const RASA_KARTU = { angka: ['kecil'], kembang: ['kecil', { percik: 9, pukul: 0.2 }], poci: ['kecil', { percik: 6, pukul: 0.25 }], kesasar: ['kecil', { percik: 6, pukul: 0.2 }], tambah2: ['sedang'], kunti: ['sedang'], nengok: ['sedang', { percik: 0 }], kesurupan: ['sedang'], wowo: ['sedang', { guncang: 0.5, tahan: 60, percik: 16, pukul: 0.7 }] };

// boleh(): pilihan "Guncangan" di menu jeda. halus: false kalau HP-nya diatur untuk mengurangi gerak. Tanpa keduanya, tulisan dan suaranya tetap menjelaskan kejadiannya.
export function buatRasa({ adegan, jam, boleh, halus = true, getarkan = (pola) => navigator.vibrate?.(pola) }) {
  // di: letak percikannya. warna: warna percikannya. aku: kejadiannya mengenai pemain pemilik HP ini.
  const rasa = (tingkat, { di = null, warna = '#ffd98c', aku = false, ...ubah } = {}) => {
    const r = { ...TINGKAT[tingkat], ...ubah }; if (r.pukul) adegan.pukulMeja(r.pukul); if (r.percik && di) adegan.percik(di, warna, halus ? r.percik : Math.min(4, r.percik)); if (!boleh()) return r;
    if (aku && r.getar && !document.hidden && navigator.userActivation?.hasBeenActive !== false) try { getarkan(r.getar); } catch { /* HP yang tidak bisa bergetar */ }
    if (halus) { if (r.guncang) adegan.guncang(r.guncang); if (r.tahan) jam.tahan(r.tahan); if (r.dorong) adegan.dorongKamera(r.dorong); } return r;
  };
  rasa.kartu = (k, lain = {}) => { const [t, ubah] = RASA_KARTU[k.jenis]; return rasa(t, { ...ubah, ...lain }); }; return rasa;
}
