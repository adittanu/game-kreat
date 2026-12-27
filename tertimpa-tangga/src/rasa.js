// Rasa pukulan. Guncangan, jeda sekejap, kamera yang maju, dan getar HP semuanya lewat satu pintu, supaya besar kecilnya sebanding di seluruh permainan.
// guncang: 0 sampai 1. tahan: berapa milidetik permainannya berhenti sekejap. dorong: kamera maju sedikit. getar: pola getar HP, hanya untuk yang mengenai pemilik HP ini.
export const TINGKAT = {
  sentuh: { getar: 8 },
  kecil: { guncang: 0.14, getar: 12 },
  sedang: { guncang: 0.42, tahan: 50, getar: 28 },
  besar: { guncang: 0.9, tahan: 120, dorong: 1, getar: [70, 40, 50] },
};
// Yang sering terjadi dibuat tenang, supaya "Sudah jatuh, tertimpa tangga" tetap paling terasa.
export const RASA = {
  ketuk: ['sentuh'], giliran: ['sentuh', { getar: 40 }], sandal: ['kecil', { guncang: 0 }], pas: ['kecil', { guncang: 0 }], dorong: ['kecil', { guncang: 0.24 }], pijakan: ['sentuh'], gigit: ['kecil'],
  gelinding: ['sedang'], plak: ['sedang'], selip: ['sedang', { guncang: 0.36 }], turun: ['sedang', { guncang: 0.34, tahan: 0 }], caplok: ['sedang', { guncang: 0.4, tahan: 70 }], seruduk: ['sedang', { guncang: 0.5, tahan: 60 }], pukul: ['sedang', { guncang: 0.46 }], merosot: ['sedang', { guncang: 0.55, tahan: 70, getar: [30, 30, 30] }],
  cebur: ['besar', { guncang: 0.7, tahan: 80, getar: [45, 35, 45] }], tertimpa: ['besar'],
};
/** boleh(): pilihan "Guncangan" di menu jeda. tenang: HP-nya diatur untuk mengurangi gerak. Tanpa keduanya, tulisan dan suaranya tetap menjelaskan kejadiannya. */
export function buatRasa({ kamera, tahan, boleh, tenang = false, getarkan = (pola) => navigator.vibrate?.(pola) }) {
  // aku: kejadiannya mengenai pemilik HP ini. Yang mengenai orang lain dibuat lebih pelan, supaya yang kena sendiri terasa bedanya.
  return (nama, { aku = false } = {}) => {
    const [tingkat, ubah] = RASA[nama], r = { ...TINGKAT[tingkat], ...ubah }, k = aku ? 1 : 0.7; if (!boleh()) return r;
    if (aku && r.getar) try { getarkan(r.getar); } catch { /* HP yang tidak bisa bergetar */ }
    if (!tenang) { if (r.guncang) kamera.guncang(r.guncang * k); if (r.tahan) tahan(r.tahan * k); if (r.dorong) kamera.dorong(r.dorong * k); } return r;
  };
}
