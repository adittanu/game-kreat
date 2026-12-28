// Rasa tiap kejadian. Guncangan, jeda sekejap, dan getar HP semuanya lewat satu pintu, supaya besar kecilnya sebanding.
// guncang: 0 sampai 1. tahan: berapa milidetik permainannya berhenti sekejap. getar: pola getar HP, hanya ada di Android.
const TINGKAT = { sentuh: { getar: 8 }, kecil: { getar: 14 }, sedang: { guncang: 0.36, tahan: 45, getar: 26 }, besar: { guncang: 0.7, tahan: 90, getar: [50, 35, 40] } };
// Yang sering terjadi dibuat tenang. Yang paling keras lemparan sandal, karena itu satu-satunya hukuman di sini.
export const RASA = { ikat: ['kecil'], lepas: ['sentuh'], hujan: ['sentuh'], subur: ['sentuh'], menghijau: ['sentuh'], tanam: ['sentuh'], petik: ['kecil'], penuh: ['kecil', { getar: 24 }], habis: ['sentuh'], bentur: ['sedang', { tahan: 30 }], jemuranBasah: ['kecil', { guncang: 0.15, getar: [20, 30, 20] }], kenaSandal: ['besar'], bukaMasak: ['sentuh'], bukaMancing: ['sentuh'], bukaBakar: ['sentuh'], bukaWarung: ['sentuh'], dapatUang: ['kecil'], benahi: ['sedang'], kurangIkan: ['sentuh'], bukaObrol: ['sentuh'], kurangPadi: ['sentuh'], tanganPenuh: ['sentuh'], dikasih: ['kecil', { getar: [16, 40, 16] }] };
export function buatRasa({ guncang, tahan, boleh, tenang = false, daftar = RASA, getarkan = (p) => navigator.vibrate?.(p) }) {
  return (nama) => { if (!daftar[nama]) return null; const [t, ubah] = daftar[nama], r = { ...TINGKAT[t], ...ubah }; if (!boleh()) return r; if (r.getar) try { getarkan(r.getar); } catch { /* HP yang tidak bisa bergetar */ } if (!tenang) { if (r.guncang) guncang(r.guncang); if (r.tahan) tahan(r.tahan); } return r; };
}
