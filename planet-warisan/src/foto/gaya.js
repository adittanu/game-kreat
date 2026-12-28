// Pose dan raut muka waktu berfoto. Tanpa gambar: di sini hanya letak siku dan tangan, serta geraknya tiap saat.
// tangan: [[siku, telapak], [siku, telapak]] untuk sisi kiri dan kanan tubuhnya, dalam satuan tokoh.js. Bahunya di [±0.3, 0.97, 0], dan kepalanya mulai setinggi 0.9.
const { sin, cos, abs, max, min, PI } = Math, BIASA = [[-0.55, 0.74, 0.08], [-0.56, 0.54, 0.26]], cermin = (t) => t.map(([x, y, z]) => [-x, y, z]), kembar = (t) => [t, cermin(t)];
export const POSE = {
  santai: { tangan: kembar(BIASA) }, lambai: { tangan: [BIASA, [[0.72, 1.12, 0.12], [0.92, 1.56, 0.2]]] }, dua: { tangan: [BIASA, [[0.68, 0.92, 0.34], [0.84, 1.24, 0.56]]], jari: true }, lompat: { tangan: kembar([[-0.68, 1.2, 0.08], [-0.92, 1.6, 0.1]]) }, pinggang: { tangan: kembar([[-0.78, 0.8, -0.1], [-0.42, 0.62, 0.2]]) }, tunjuk: { tangan: [[[-0.78, 0.8, -0.1], [-0.42, 0.62, 0.2]], [[0.74, 1.04, 0.14], [1.16, 1.18, 0.24]]], telunjuk: true },
  joget: { tangan: [[[-0.72, 1.08, 0.2], [-0.78, 1.46, 0.42]], [[0.64, 0.76, 0.24], [0.42, 0.84, 0.6]]] }, silat: { tangan: [[[-0.56, 0.98, 0.38], [-0.44, 1.12, 0.78]], [[0.76, 1.08, -0.05], [0.96, 1.44, 0.08]]] }, super: { tangan: [[[-0.78, 0.8, -0.1], [-0.42, 0.62, 0.2]], [[0.72, 1.24, 0.1], [0.9, 1.72, 0.16]]] }, hormat: { tangan: [BIASA, [[0.8, 1.14, 0.22], [0.7, 1.62, 0.52]]] },
  duduk: { tangan: kembar([[-0.52, 0.72, 0.22], [-0.3, 0.6, 0.56]]) }, rebahan: { tangan: [[[-0.7, 1.12, 0.2], [-0.78, 1.52, 0.34]], [[0.6, 0.74, 0.12], [0.5, 0.42, 0.2]]] }, jauh: { tangan: kembar([[-0.78, 0.8, -0.1], [-0.42, 0.62, 0.2]]), balik: true },
  masakan: { tangan: kembar([[-0.58, 0.78, 0.26], [-0.4, 0.84, 0.62]]), piring: true }, ikan: { tangan: kembar([[-0.6, 0.78, 0.26], [-0.5, 0.86, 0.66]]), ikan: true },
};
/** Raut muka untuk muka() di tokoh.js. */
export const RAUT = { ceria: { mulut: 'mangap' }, senyum: { mulut: 'senyum' }, ketawa: { mata: 'ketawa', mulut: 'mangap' }, kedip: { mata: 'kedip', mulut: 'mangap' }, tenang: { mata: 'merem', mulut: 'senyum' }, kaget: { mata: 'lebar', mulut: 'o', tekuk: -0.34 }, melet: { mata: 'kedip', mulut: 'melet' }, manyun: { mulut: 'manyun', tekuk: -0.42 }, galak: { mulut: 'datar', tekuk: 0.42 } };

const DIAM = { y: 0, putar: [0, 0, 0], badan: [0, 0, 0], kepala: [0, 0, 0], tangan0: [0, 0, 0], tangan1: [0, 0, 0], kaki0: [0, 0, 0], kaki1: [0, 0, 0] }, LONCAT = 1.15;
/** Ketinggian lompatan: melayang sebentar di puncaknya. x: 0 sampai 1 sepanjang satu loncatan. */
const loncat = (x) => (x < 0.16 ? -0.1 * sin((x / 0.16) * PI) : x > 0.86 ? 0 : max(0, 1 - abs((x - 0.51) / 0.35) ** 2.6) * 0.62);
/** Letak tiap bagian badan di detik ke-t. y dalam satuan tokoh, putar: putaran seluruh badannya. rok: orangnya memakai rok panjang, jadi tidak punya kaki sendiri. */
export function GERAK(gaya, t, rok = false) {
  const g = { ...DIAM }, a = sin(t * 1.9), b = sin(t * 1.3 + 1); g.kepala = [0, 0, a * 0.03]; g.badan = [0, 0, b * 0.012]; g.tangan0 = [0, 0, -0.03 - a * 0.03]; g.tangan1 = [0, 0, 0.03 + a * 0.03];
  if (gaya === 'lambai') { g.tangan1 = [0, 0, sin(t * 8.5) * 0.24]; g.kepala = [0, 0, -0.1 + a * 0.03]; } if (gaya === 'dua') { g.kepala = [0, 0, -0.14 + a * 0.03]; g.badan = [0, 0, -0.04]; g.kaki1 = [-0.12, 0, 0]; }
  if (gaya === 'lompat') { const x = (t % LONCAT) / LONCAT, y = loncat(x), k = min(1, max(0, y) * 2); g.y = y; g.kaki0 = [-0.35 * k, 0, -0.34 * k]; g.kaki1 = [0.6 * k, 0, 0.34 * k]; g.tangan0 = [0, 0, (1 - k) * 0.9]; g.tangan1 = [0, 0, -(1 - k) * 0.9]; g.kepala = [-0.08 * k, 0, 0]; }
  if (gaya === 'pinggang') { g.kaki0 = [0, 0, -0.2]; g.kaki1 = [0, 0, 0.2]; g.y = -0.02; g.kepala = [-0.1, 0, a * 0.03]; } if (gaya === 'tunjuk') { g.tangan1 = [0, 0, a * 0.06]; g.kepala = [0, 0.2, 0.05]; g.kaki1 = [0, 0, 0.14]; }
  if (gaya === 'joget') { const j = sin(t * 5.6), l = abs(cos(t * 5.6)); g.y = l * 0.07; g.putar = [0, j * 0.24, j * 0.05]; g.badan = [0, 0, j * 0.08]; g.kepala = [0, 0, -j * 0.13]; g.tangan0 = [j * 0.3, 0, -j * 0.35]; g.tangan1 = [-j * 0.3, 0, -j * 0.35]; g.kaki0 = [max(0, j) * -0.55, 0, -0.1]; g.kaki1 = [max(0, -j) * -0.55, 0, 0.1]; }
  if (gaya === 'silat') { g.y = rok ? -0.05 : -0.1; g.putar = [0, -0.34 + a * 0.02, 0]; g.kaki0 = [-0.25, 0, -0.5]; g.kaki1 = [0.12, 0, 0.5]; g.kepala = [0, 0.3, 0]; g.badan = [0.06, 0, 0]; } if (gaya === 'super') { g.y = 0.42 + a * 0.05; g.putar = [0.16, 0, -0.2]; g.kaki0 = [-0.95, 0, 0]; g.kaki1 = [0.28, 0, 0.05]; g.kepala = [-0.16, 0, 0.14]; }
  if (gaya === 'hormat') { g.tangan0 = [0, 0, 0.06]; g.tangan1 = [0, 0, 0]; g.kepala = [-0.05, 0, 0]; g.badan = [-0.03, 0, 0]; } if (gaya === 'duduk') { g.y = rok ? -0.3 : -0.47; g.kaki0 = [-1.42, -0.16, 0]; g.kaki1 = [-1.42, 0.16, 0]; g.kepala = [0, 0, a * 0.05]; }
  if (gaya === 'rebahan') { g.y = 0.62; g.putar = [0, 0, 1.36]; g.kepala = [0, 0, -0.34 + a * 0.02]; g.kaki0 = [0, 0, 0]; g.kaki1 = [-0.3 + b * 0.08, 0, 0.1]; g.tangan0 = [0, 0, 0.1]; } if (gaya === 'jauh') { g.kepala = [-0.12, a * 0.1, 0]; g.kaki0 = [0, 0, -0.08]; g.kaki1 = [0, 0, 0.08]; } if (gaya === 'masakan' || gaya === 'ikan') { g.y = abs(a) * 0.02; g.kepala = [0, 0, b * 0.06]; g.tangan0 = g.tangan1 = [0, 0, 0]; }
  return g;
}
/** Berapa detik lagi sampai puncak loncatannya. Jepretnya menunggu sampai di sana. */
export const kePuncak = (gaya, t) => { if (gaya !== 'lompat') return 0; const x = t % LONCAT, p = LONCAT * 0.51; return x <= p ? p - x : LONCAT - x + p; };
