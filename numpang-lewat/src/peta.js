// Isi kampung: rumah, pagar, tempat sembunyi, petromak, dan gapura. Satuannya meter, x ke kanan dan z ke arah kamera.
// Rintangan berupa kotak {x0,z0,x1,z1} atau lingkaran {x,z,r}. tinggi: menutupi pandangan. lompat: bisa dilompati orang, tapi hantu harus memutar, terbang, atau menghancurkannya. no: nomor urut yang bisa dilompati.
export const TEPI = 21.4, TEBAL = 0.24;
export const acak = (s) => { let a = (s >>> 0) || 1; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };

const RUMAH = [
  { nama: 'lurah', x: -12, z: -12, l: 9, d: 7, pintu: [['s', -10], ['u', -14.2]], jendela: [['t', -12], ['s', -14.6], ['b', -11]], sekat: [[-12, -15.5, -12, -10.9]] },
  { nama: 'bidan', x: 12, z: -12, l: 7, d: 7, pintu: [['b', -10.3], ['t', -13.6]], jendela: [['s', 12.4], ['u', 10.4]], sekat: [] },
  { nama: 'tani', x: -13, z: 10, l: 8, d: 6.5, pintu: [['u', -11], ['s', -15]], jendela: [['t', 10.4], ['b', 9.6]], sekat: [] },
  { nama: 'kosong', x: 12.5, z: 10.5, l: 9, d: 7, pintu: [['b', 12.2], ['u', 15]], jendela: [['s', 11.6], ['t', 9.6], ['u', 10.2]], sekat: [[12.6, 9.4, 12.6, 14]] },
];
const LEBAR = { pintu: 1.6, jendela: 1.5 };

function dindingRumah(h) {
  const x0 = h.x - h.l / 2, x1 = h.x + h.l / 2, z0 = h.z - h.d / 2, z1 = h.z + h.d / 2, t = TEBAL / 2, isi = [];
  // Sisi: u(tara), s(elatan), b(arat), t(imur). Dinding dipotong di tiap pintu dan jendela.
  for (const [sisi, a0, a1, tetap] of [['u', x0, x1, z0], ['s', x0, x1, z1], ['b', z0, z1, x0], ['t', z0, z1, x1]]) {
    const datar = sisi === 'u' || sisi === 's', kotak = (a, b, o) => isi.push(datar ? { x0: a, z0: tetap - t, x1: b, z1: tetap + t, sisi, rumah: h.nama, ...o } : { x0: tetap - t, z0: a, x1: tetap + t, z1: b, sisi, rumah: h.nama, ...o });
    const lubang = [...h.pintu.filter((p) => p[0] === sisi).map((p) => [p[1], LEBAR.pintu, 0]), ...h.jendela.filter((p) => p[0] === sisi).map((p) => [p[1], LEBAR.jendela, 1])].sort((a, b) => a[0] - b[0]);
    let dari = a0 - (datar ? t : -t);
    for (const [di, lebar, jendela] of lubang) { kotak(dari, di - lebar / 2, { tinggi: true, rupa: 'dinding' }); if (jendela) kotak(di - lebar / 2, di + lebar / 2, { lompat: true, rupa: 'jendela' }); dari = di + lebar / 2; }
    kotak(dari, a1 + (datar ? t : -t), { tinggi: true, rupa: 'dinding' });
  }
  for (const [a, b, c, d] of h.sekat) isi.push({ x0: a - 0.1, z0: b, x1: c + 0.1, z1: d, tinggi: true, rupa: 'sekat', rumah: h.nama });
  return isi;
}
const pagarX = (z, a, b) => ({ x0: a, z0: z - 0.09, x1: b, z1: z + 0.09, lompat: true, rupa: 'pagar' }), pagarZ = (x, a, b) => ({ x0: x - 0.09, z0: a, x1: x + 0.09, z1: b, lompat: true, rupa: 'pagar' });
const PAGAR = [
  pagarX(-5.8, -17.6, -12), pagarX(-5.8, -10.2, -7.4), pagarZ(-5.6, -16, -11), pagarX(-5.8, 7.4, 12.6), pagarX(-5.8, 14.4, 18), pagarZ(6, -16.5, -11.5),
  pagarX(4.6, -18, -12.2), pagarX(4.6, -10.4, -7), pagarZ(-6.6, 7, 12), pagarX(4.8, 6.6, 12.4), pagarX(4.8, 14.2, 18.5), pagarZ(5.8, 7.4, 12), pagarX(16.6, 8.6, 16),
  pagarZ(12.8, -4, -1.2), pagarZ(12.8, 0.8, 3.6), pagarX(-10.4, -2.6, 2.4), pagarX(10.6, -2.8, 2.6),
  pagarZ(-6.2, 16.2, 20.2), pagarX(18.4, -17, -11.4), pagarZ(0.2, -20.2, -16.8), pagarX(-18.3, 10, 15.6), pagarX(-18.2, -16, -10.8), // dekat gapura dan di sudut kampung, supaya selalu ada yang bisa dilompati
  pagarX(-2.6, -3.4, -0.6), pagarX(3.6, 1.4, 4.4), pagarZ(4.5, -2.2, 0.4),
];
// Tumpukan bambu yang bisa dirobohkan untuk menutup celah. l: panjang celah, arah: celahnya membentang ke mana.
const TUMPUKAN = [
  { x: -11.1, z: -5.8, l: 1.8, arah: 'x' }, { x: 13.5, z: -5.8, l: 1.8, arah: 'x' }, { x: -11.3, z: 4.6, l: 1.8, arah: 'x' }, { x: 13.3, z: 4.8, l: 1.8, arah: 'x' },
  { x: 12.8, z: -0.2, l: 2, arah: 'z' }, { x: 3.3, z: -10.4, l: 1.8, arah: 'x' }, { x: -3.7, z: 10.6, l: 1.8, arah: 'x' }, { x: 0.4, z: -2.6, l: 2, arah: 'x' },
];
const PADAT = [{ x0: -1.4, z0: -15.6, x1: 2.8, z1: -13, tinggi: true, rupa: 'warung' }, { x0: -2.8, z0: 13, x1: 0.8, z1: 16.4, tinggi: true, rupa: 'lumbung' }, { x0: 6.6, z0: -1.4, x1: 8.8, z1: 0.8, tinggi: true, rupa: 'pos' }];
const POHON = [[-4, -18.4, 0.45], [5.2, -7.4, 0.42], [-6.4, 1.6, 0.42], [5.4, 7.2, 0.4], [-19.2, -18.4, 0.5], [19, -18, 0.5], [-20, 17.6, 0.5], [19.8, 18.6, 0.5], [3.6, 18.4, 0.45], [-7.6, 17.4, 0.45], [19.2, -8.8, 0.45], [-19.8, -8.6, 0.45], [17.2, -0.6, 0.95, 'beringin']];
const PISANG = [[-20, -3.8], [-17.4, -3.2], [-14.6, -2.6], [-20.4, -0.8], [-15.8, 0], [-18.6, 2.4], [-13.6, 2], [-11.6, -1.4], [-20.8, 3.4]];
// Kebun pisang yang lebih kecil, tersebar di kampung. Pocong berpindah dari kebun ke kebun. titik: tempat dia berdiri dan menyamar.
const KEBUN = [
  { titik: [-16.6, -1.4], pohon: [] }, { titik: [19.4, -11.6], pohon: [[18.7, -13.2], [20.4, -13], [20.6, -10.6]] }, { titik: [19.4, 13.4], pohon: [[20.6, 12], [20.5, 14.7], [18.8, 15]] },
  { titik: [-9.6, 16.4], pohon: [[-10.8, 17.4], [-10.6, 15.3], [-8.8, 15]] }, { titik: [-3, -14.6], pohon: [[-4.2, -15.6], [-2.9, -16.2], [-4.4, -13.6]] }, { titik: [10.4, -3.4], pohon: [[9.2, -4.2], [11.4, -2.4], [10.9, -4.5]] },
];
// Tempat orang yang digondol disembunyikan.
const GAIB = [[-1.4, 2.4], [-1, 17.8], [17.2, 1.7], [-18.9, 1.1], [-9, -10], [9.6, -13.9], [-15.9, 11.6], [10, 12.4], [1.8, -17.4], [17.4, 17.8], [-19.4, 13.4], [7.4, -6.4]];
const NISAN = [[14.6, -3], [16.4, -3.6], [18.6, -3.2], [20.2, -2], [14.6, 2.4], [16, 3.4], [19.6, 3], [20.4, 1]];
const TIANG = [[-3.4, -2.4], [0.4, -2.4], [4.3, -2.4], [-3.4, 3.4], [0.4, 3.4], [4.3, 3.4]].map(([x, z]) => ({ x, z, r: 0.16, rupa: 'tiang' }));
const SEMBUNYI = [
  { x: -15.8, z: -14.9, rupa: 'lemari', hadap: 0 }, { x: -8.3, z: -14.9, rupa: 'lemari', hadap: 0 }, { x: 14.8, z: -9.1, rupa: 'lemari', hadap: Math.PI }, { x: -16.3, z: 7.4, rupa: 'lemari', hadap: 0 }, { x: 16.2, z: 13.4, rupa: 'lemari', hadap: Math.PI }, { x: 8.7, z: 7.7, rupa: 'lemari', hadap: 0 },
  { x: -3.2, z: -7.4, rupa: 'gentong', hadap: 0 }, { x: 2.4, z: 14.6, rupa: 'gentong', hadap: 0 }, { x: -20.4, z: 6.8, rupa: 'semak', hadap: 0 }, { x: 20.4, z: 7, rupa: 'semak', hadap: 0 }, { x: 5, z: -19.2, rupa: 'semak', hadap: 0 }, { x: -19.6, z: -5.8, rupa: 'semak', hadap: 0 }, { x: 9, z: 18.6, rupa: 'semak', hadap: 0 }, { x: 6.2, z: 3.1, rupa: 'gentong', hadap: 0 },
];
const UKURAN = { lemari: [0.55, 0.34], gentong: [0.42], semak: [0.5] };
const LAMPU = [[-14.2, -12.6, 'rumah Pak Lurah'], [12, -12.4, 'rumah bidan'], [-13, 10.2, 'rumah Pak Tani'], [15, 11.6, 'rumah kosong'], [0.5, 0.6, 'pendopo'], [18.2, 1.4, 'kuburan'], [-17.4, -0.8, 'kebun pisang']];
export const SUMUR = { x: -5.4, z: -6.6, r: 0.85 };
export const GAPURA = [{ x: 3, z: -TEPI, ke: -1, nama: 'utara' }, { x: -3.4, z: TEPI, ke: 1, nama: 'selatan' }];
export const LEBAR_GAPURA = 1.5;
const LAHIR = [[5.6, 17.6], [-17, 18.8], [18.6, -15.6], [-8.4, -19]];

export function buatPeta(benih, { lampu = 6 } = {}) {
  const r = acak(benih * 7919 + 13), nyala = LAMPU.map((_, i) => i); while (nyala.length > lampu) nyala.splice(Math.floor(r() * nyala.length), 1);
  const petromak = nyala.map((i) => ({ x: LAMPU[i][0], z: LAMPU[i][1], tempat: LAMPU[i][2] }));
  const rintang = [
    ...RUMAH.flatMap(dindingRumah), ...PAGAR.map((k) => ({ ...k })), ...PADAT, ...TIANG,
    ...POHON.map(([x, z, j, rupa = 'pohon']) => ({ x, z, r: j, tinggi: true, rupa })), ...[...PISANG, ...KEBUN.flatMap((k) => k.pohon)].map(([x, z]) => ({ x, z, r: 0.42, tinggi: true, rupa: 'pisang' })),
    ...NISAN.map(([x, z]) => ({ x0: x - 0.28, z0: z - 0.13, x1: x + 0.28, z1: z + 0.13, rupa: 'nisan' })), { ...SUMUR, rupa: 'sumur' },
    ...petromak.map(({ x, z }) => ({ x, z, r: 0.28, rupa: 'petromak' })),
    ...GAPURA.map((g) => ({ x: g.x + 2.3, z: g.z - g.ke * 1.1, r: 0.2, rupa: 'kentongan' })),
    ...SEMBUNYI.map((s) => { const [a, b] = UKURAN[s.rupa]; return b ? { x0: s.x - a, z0: s.z - b, x1: s.x + a, z1: s.z + b, tinggi: true, rupa: s.rupa } : { x: s.x, z: s.z, r: a, rupa: s.rupa }; }),
  ];
  rintang.filter((o) => o.lompat).forEach((o, i) => { o.no = i; });
  return { benih, kebun: KEBUN.map((k) => ({ x: k.titik[0], z: k.titik[1] })), gaib: GAIB.map(([x, z]) => ({ x, z })), rumah: RUMAH, rintang, petromak, sembunyi: SEMBUNYI, tumpukan: TUMPUKAN, gapura: GAPURA, kentongan: GAPURA.map((g) => ({ x: g.x + 2.3, z: g.z - g.ke * 1.1 })), sumur: SUMUR, lahir: LAHIR, lompatan: rintang.filter((o) => o.lompat) };
}
const ingat = new Map();
export function petaDari(benih) { if (!ingat.has(benih)) { if (ingat.size > 60) ingat.clear(); ingat.set(benih, buatPeta(benih)); } return ingat.get(benih); }
/** Kotak yang ditempati tumpukan bambu setelah roboh. */
export const kotakRoboh = (t) => (t.arah === 'x' ? { x0: t.x - t.l / 2, z0: t.z - 0.24, x1: t.x + t.l / 2, z1: t.z + 0.24, lompat: true } : { x0: t.x - 0.24, z0: t.z - t.l / 2, x1: t.x + 0.24, z1: t.z + t.l / 2, lompat: true });
