// Rasa pukulan. Guncangan, jeda sekejap, kamera yang maju, dan getar HP semuanya lewat satu pintu, supaya besar kecilnya sebanding di seluruh permainan.
// guncang: 0 sampai 1. tahan: berapa milidetik permainannya berhenti sekejap. dorong: kamera maju sedikit. getar: pola getar HP, hanya untuk yang mengenai pemilik HP ini.
export const TINGKAT = {
  sentuh: { getar: 8 },
  kecil: { guncang: 0.16, getar: 12 },
  sedang: { guncang: 0.42, tahan: 50, getar: 28 },
  besar: { guncang: 0.9, tahan: 120, dorong: 1, getar: [70, 40, 50] },
};
// Yang terjadi tiap ronde dibuat tenang, supaya lapak yang disita dan pengumuman juara tetap paling terasa.
export const RASA = {
  ketuk: ['sentuh'], dadu: ['kecil', { guncang: 0 }], untung: ['sentuh', { getar: 14 }], jajan: ['kecil'], bangun: ['kecil', { guncang: 0.26 }], naik: ['kecil', { guncang: 0.3, getar: 18 }], mendarat: ['kecil', { guncang: 0.28 }], truk: ['kecil', { guncang: 0.34, getar: 0 }],
  mahal: ['sedang'], kios: ['sedang', { guncang: 0.46 }], menangSuit: ['sedang', { guncang: 0.36 }], kalahSuit: ['kecil', { guncang: 0.24 }], tebus: ['sedang', { guncang: 0.55, tahan: 70 }],
  sita: ['besar'], juara: ['besar', { guncang: 0.5, tahan: 0, getar: [60, 40, 60, 40, 120] }],
};
/** boleh(): pilihan "Guncangan dan getar" di menu. tenang: HP-nya diatur untuk mengurangi gerak. Tanpa keduanya, tulisan dan suaranya tetap menjelaskan kejadiannya. */
export function buatRasa({ kamera, tahan, boleh, tenang = false, getarkan = (pola) => navigator.vibrate?.(pola) }) {
  // aku: kejadiannya mengenai pemilik HP ini. Yang mengenai orang lain dibuat lebih pelan, supaya yang kena sendiri terasa bedanya.
  return (nama, { aku = false } = {}) => {
    const [tingkat, ubah] = RASA[nama], r = { ...TINGKAT[tingkat], ...ubah }, k = aku ? 1 : 0.55; if (!boleh()) return r;
    if (aku && r.getar) try { getarkan(r.getar); } catch { /* HP yang tidak bisa bergetar */ }
    if (!tenang) { if (r.guncang) kamera.guncang(r.guncang * k); if (r.tahan && (aku || tingkat === 'besar')) tahan(r.tahan * k); if (r.dorong) kamera.dorong(r.dorong * k); } return r;
  };
}
