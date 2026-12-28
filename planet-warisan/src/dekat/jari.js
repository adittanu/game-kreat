// Membaca gerakan jari jadi angka, tanpa layar dan tanpa pustaka, supaya bisa dites. Letak dalam piksel, waktu dalam detik.
const { atan2, hypot, PI, max } = Math;
/** Memutar sesuatu mengelilingi titik (cx, cy). Mengembalikan putaran sejak panggilan terakhir dalam radian, searah jarum jam positif. */
export function putaran(cx, cy, mati = 12) { let lama = null; return (x, y) => { const dx = x - cx, dy = y - cy; if (hypot(dx, dy) < mati) return 0; const a = atan2(dy, dx); if (lama === null) { lama = a; return 0; } let d = a - lama; if (d > PI) d -= 2 * PI; if (d < -PI) d += 2 * PI; lama = a; return d; }; }
/** Laju jari dalam seratus milidetik terakhir, dalam piksel per detik. Jari yang sudah berhenti sebelum lepas lajunya nol. */
export function lajuJari(rentang = 0.1) { const titik = []; return { tambah(t, x, y) { titik.push([t, x, y]); while (titik.length > 2 && t - titik[0][0] > rentang) titik.shift(); }, laju(t) { const kini = titik.filter((q) => t - q[0] <= rentang); if (kini.length < 2) return { x: 0, y: 0 }; const a = kini[0], b = kini.at(-1), dt = max(0.012, b[0] - a[0]); return { x: (b[1] - a[1]) / dt, y: (b[2] - a[2]) / dt }; } }; }
/** Sentilan ke atas: 0 kalau bukan, atau kuatnya sekitar 0,5 sampai 1,4. layar: sisi terpendek layar dalam piksel. */
export function sentilan({ x, y }, layar) { const naik = -y / layar; return naik > 1.1 && naik > Math.abs(x / layar) * 0.8 ? Math.min(1.4, 0.35 + naik * 0.21) : 0; }
