// Aturan Tertimpa Tangga, tanpa tampilan. permainan() adalah generator: kejadiannya diserahkan satu per satu,
// lalu berhenti di { perlu: ... } sampai dijawab. Benih dan jawaban yang sama selalu menghasilkan permainan yang sama.
export const KOLOM = 5, BARIS = 9, AKHIR = KOLOM * BARIS, SANDAL = 7;
export const ANGKA = {
  ular: { mulai: 30, panjang: 5, paling: 12 },  // mulai di atas, turun lewat jalan raya sekitar ronde kedua, lalu mengejar dari belakang
  tangga: 5, peluangTangga: [0.9, 0.75, 0.6],   // peluang selamat bot di tiap teras; pemain memakai ketangkasannya
  tiang: [0.85, 0.7, 0.55], kesat: 0.08,        // sama, untuk tiga pijakan tiang pinang. Tiap ada yang merosot, minyaknya terbawa baju dan tiangnya bertambah kesat
  sandalBalik: 1 / 3, maju: 6, utang: { mundur: 8, tempo: 3 }, sesat: [-4, -2, 3, 6], jauhGula: 6,
  lapor: 3, lolos: 2, bensin: 2, senggol: 3,    // jeda jurus Pak RT dalam gilirannya sendiri, jatah lolos Bocil, liter bensin Bang Ojol, jauh dorongan Mas Galon
};
// Kejutan bergelombang dari bawah ke atas: yang ramah dulu, lalu yang mengajak ribut, lalu campur. Letak di dalam tiap gelombang tetap diacak.
export const OMBAK = [['kambing', 'tanya'], ['gula', 'senjata', 'gula', 'senjata'], ['lubang', 'tempurung', 'kambing']], KEJUTAN = OMBAK.flat();
// Teras tempat kaki tiap tangga di awal permainan. Teras pertama kosong, supaya tangganya tidak muncul bersamaan dengan kejutan dan lomba yang pertama.
const LAPIS = [[1, 1], [2, 2], [3, 4], [4, 5], [5, 6]];
export const TOKOH = ['galon', 'ojol', 'rt', 'bocil'], LOMBA = ['tarik', 'kerupuk', 'bantal'];

// Nomor kotak zigzag dari bawah. Kotak 0 adalah jalan di depan kampung, tempat semua pemain mulai.
export const letak = (n) => { const b = Math.floor((n - 1) / KOLOM), i = (n - 1) % KOLOM; return { b, k: b % 2 ? KOLOM - 1 - i : i }; };
export const nomor = (b, k) => b * KOLOM + (b % 2 ? KOLOM - 1 - k : k) + 1;
export const bawahnya = (n) => { if (n <= KOLOM) return 0; const p = letak(n); return nomor(p.b - 1, p.k); };
export const atasnya = (n) => { const p = letak(n); return p.b >= BARIS - 1 ? null : nomor(p.b + 1, p.k); };
export const keUlar = (h, langkah) => (h + langkah > AKHIR ? h + langkah - AKHIR : h + langkah);

export function pengacak(benih) { let s = benih >>> 0; return () => { s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------- Papan ----------
const kakiTangga = (s) => Object.keys(s.isi).filter((n) => s.isi[n].t === 'tangga').map(Number);
// Dua tangga tidak boleh bersilangan di kolom yang sama, dan tidak boleh mulai dari teras yang sama.
function pasangTangga(s, acak, dari = 0, sampai = BARIS) {
  const calon = [];
  for (let n = 2; n <= AKHIR - 2 * KOLOM; n++) {
    if (s.isi[n] || n === s.ular.h || s.pemain.some((q) => q.n === n)) continue; const p = letak(n); if (p.b < dari || p.b > sampai) continue;
    for (const tinggi of [2, 2, 3]) if (p.b + tinggi < BARIS && kakiTangga(s).every((m) => { const o = letak(m), t = s.isi[m].tinggi; return o.b !== p.b && (o.k !== p.k || p.b > o.b + t || o.b > p.b + tinggi); })) calon.push([n, tinggi]);
  }
  if (!calon.length) return null; const [n, tinggi] = calon[Math.floor(acak() * calon.length)]; s.isi[n] = { t: 'tangga', tinggi }; return n;
}
export function buatKeadaan({ pemain, benih = 1 }) {
  const acak = pengacak(benih), s = {
    isi: {}, ular: { h: ANGKA.ular.mulai, l: ANGKA.ular.panjang }, giliranKe: 0, menang: null, merosot: 0,
    pemain: pemain.map((p, i) => ({ i, tokoh: p.tokoh, orang: !!p.orang, n: 0, tiang: 0, diam: 0, kambing: false, buta: false, utang: [], lolos: p.tokoh === 'bocil' ? ANGKA.lolos : 0, bensin: p.tokoh === 'ojol' ? ANGKA.bensin : 0, lapor: 0, catat: { jatuh: 0, seret: 0, menangLomba: 0, lomba: 0, tertimpa: 0 } })),
  };
  for (const [dari, sampai] of LAPIS) if (!pasangTangga(s, acak, dari, sampai)) pasangTangga(s, acak, 1);
  const kocok = (d) => { for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(acak() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; } return d; }, jenis = OMBAK.flatMap((d) => kocok([...d]));
  // Kejutan disebar rata: satu per teras, dan tidak menimpa kaki tangga.
  for (let b = 0; b < BARIS; b++) { const bebas = []; for (let k = 0; k < KOLOM; k++) { const n = nomor(b, k); if (n > 2 && n < AKHIR && !s.isi[n]) bebas.push(n); } s.isi[bebas[Math.floor(acak() * bebas.length)]] = { t: 'kejutan', jenis: jenis[b] }; }
  Object.defineProperty(s, 'acak', { value: acak, enumerable: false, writable: true }); return s;
}

// ---------- Siapa di mana ----------
export const nilai = (q) => q.n + q.tiang * 5;
export const urutan = (s) => [...s.pemain].sort((a, b) => nilai(b) - nilai(a));
export const terdepan = (s, kecuali) => urutan(s).find((q) => q !== kecuali);
export const diKotak = (s, n, kecuali) => (n > 0 && n < AKHIR ? s.pemain.find((q) => q !== kecuali && q.n === n) : undefined);
const palingBelakang = (s, q) => s.pemain.every((o) => o === q || nilai(o) > nilai(q));

// Semua langkah yang boleh diambil untuk lemparan ini. Bang Ojol boleh menambah satu kotak selama bensinnya ada.
export function daftarPilihan(s, q, a, b) {
  const hasil = []; for (const [jalan, ular] of [[a, b], [b, a]]) for (const geser of q.bensin > 0 && jalan > 0 ? [0, 1] : [0]) {
    const tujuan = Math.min(AKHIR, q.n + jalan + geser), kepala = keUlar(s.ular.h, ular), x = tujuan === q.n ? null : s.isi[tujuan];
    hasil.push({ jalan: jalan + geser, geser, ular, tujuan, kepala, isi: x ? x.t : null, temu: tujuan === q.n ? null : diKotak(s, tujuan, q)?.i ?? null, kena: ular && kepala < AKHIR ? s.pemain.filter((o) => (o === q ? tujuan : o.n) === kepala).map((o) => o.i) : [] });
  }
  return hasil;
}

// ---------- Nasib buruk ----------
// Kambing hitam mengalihkan sial ke pemain terdepan yang lain. Hasilnya true kalau sialnya sudah dialihkan.
function* dialihkan(s, q) {
  if (!q.kambing) return false; q.kambing = false; const k = terdepan(s, q);
  yield { t: 'kambing', siapa: q.i, korban: k.i }; yield* gelinding(s, k, 'kambing'); return true;
}
// Jatuh ke teras di bawahnya, dan menimpa siapa pun yang ada di situ.
function* gelinding(s, q, sebab) {
  const dari = q.n, ke = bawahnya(q.n); q.tiang = 0; q.n = ke; q.catat.jatuh++; yield { t: 'gelinding', siapa: q.i, dari, ke, sebab };
  const o = diKotak(s, ke, q); if (o) { o.catat.tertimpa++; yield* gelinding(s, o, 'timpa'); }
}
function* diseret(s, q) {
  if (q.lolos > 0) { q.lolos--; yield { t: 'lolos', siapa: q.i, sisa: q.lolos }; return; }
  if (!(yield* dialihkan(s, q))) { const dari = q.n, ke = Math.max(0, q.n - s.ular.l); q.n = ke; q.tiang = 0; q.catat.seret++; yield { t: 'seret', siapa: q.i, dari, ke }; }
  if (s.ular.l < ANGKA.ular.paling) { s.ular.l++; yield { t: 'tambahEkor', panjang: s.ular.l }; }
}
function* lomba(s, q, o) {
  const jenis = LOMBA[Math.floor(s.acak() * LOMBA.length)], menang = yield { perlu: 'lomba', jenis, siapa: q.i, lawan: o.i }, kalah = menang === q.i ? o : q;
  s.pemain[menang].catat.menangLomba++; q.catat.lomba++; o.catat.lomba++; yield { t: 'hasilLomba', jenis, menang, kalah: kalah.i };
  if (!(yield* dialihkan(s, kalah))) yield* gelinding(s, kalah, 'lomba');
}

// ---------- Kotak tujuan ----------
function* pindah(s, q, langkah, sebab) { const dari = q.n; q.n = Math.max(0, Math.min(AKHIR, q.n + langkah)); yield { t: 'pindah', siapa: q.i, dari, ke: q.n, sebab }; if (q.n === AKHIR) yield { t: 'puncak', siapa: q.i }; }
function* naikTangga(s, q, x) {
  const kaki = q.n;
  for (let i = 0; i < x.tinggi; i++) {
    const j = yield { perlu: 'tangga', siapa: q.i, teras: i, tinggi: x.tinggi, peluang: ANGKA.peluangTangga[i], bolehBerhenti: i > 0 };
    if (!j.naik && i > 0) return;
    if (j.selamat) { const dari = q.n; q.n = atasnya(q.n); yield { t: 'naik', siapa: q.i, dari, ke: q.n, teras: i + 1, kaki }; continue; }
    const dari = q.n; q.n = kaki; q.catat.jatuh++; yield { t: 'terpeleset', siapa: q.i, dari, ke: kaki, teras: i + 1 };
    if (!(yield* dialihkan(s, q))) { q.diam++; yield { t: 'tertimpa', siapa: q.i }; }
    delete s.isi[kaki]; const baru = pasangTangga(s, s.acak); yield { t: 'tanggaPindah', dari: kaki, ke: baru, tinggi: baru && s.isi[baru].tinggi }; return;
  }
}
function* kejutan(s, q, jenis) {
  yield { t: 'kejutan', siapa: q.i, jenis };
  if (jenis === 'kambing') { q.kambing = true; yield { t: 'dapatKambing', siapa: q.i }; }
  if (jenis === 'tempurung') { q.buta = true; yield { t: 'tempurung', siapa: q.i }; }
  if (jenis === 'lubang') { yield* pindah(s, q, ANGKA.maju, 'lubang'); q.utang.push(ANGKA.utang.tempo); }
  if (jenis === 'tanya') {
    if ((yield { perlu: 'tanya', siapa: q.i }) === 'tanya') { yield* pindah(s, q, ANGKA.maju, 'tanya'); q.diam++; } else yield* pindah(s, q, ANGKA.sesat[Math.floor(s.acak() * ANGKA.sesat.length)], 'sesat');
  }
  if (jenis === 'gula') {
    const o = s.pemain.filter((o) => o !== q && o.n > 0 && o.n < AKHIR && Math.abs(o.n - q.n) <= ANGKA.jauhGula).sort((a, b) => Math.abs(a.n - q.n) - Math.abs(b.n - q.n))[0];
    const dari = o?.n; if (o) o.n = q.n; yield { t: 'gula', siapa: q.i, semut: o ? o.i : null, dari, ke: q.n };
  }
  if (jenis === 'senjata') { const o = terdepan(s, q), balik = s.acak() < ANGKA.sandalBalik, k = balik ? q : o; yield { t: 'senjata', siapa: q.i, sasaran: o.i, balik }; if (k.n > 0 && !(yield* dialihkan(s, k))) yield* gelinding(s, k, 'senjata'); }
}
function* mendarat(s, q) {
  const x = s.isi[q.n]; if (q.n === AKHIR) { yield { t: 'puncak', siapa: q.i }; return; }
  if (x?.t === 'tangga') yield* naikTangga(s, q, x); else if (x) yield* kejutan(s, q, x.jenis);
  if (q.n === 0 || q.n === AKHIR) return;
  if (q.n === s.ular.h) yield* diseret(s, q);
  // Jurus Pak RT: lawan yang berhenti di terasnya wajib lapor.
  const rt = s.pemain.find((o) => o.tokoh === 'rt' && o !== q); if (rt && !rt.lapor && rt.n > 0 && q.n > 0 && !q.diam && letak(rt.n).b === letak(q.n).b) { rt.lapor = ANGKA.lapor; q.diam++; yield { t: 'lapor', siapa: q.i, rt: rt.i }; }
  const o = diKotak(s, q.n, q); if (o) yield* lomba(s, q, o);
}
// Jurus Mas Galon: yang dilewati tersenggol mundur satu kotak. Kalau di belakangnya ada orang, ikut tersenggol.
function* senggol(s, o, oleh) { const t = o.n - 1, p = s.pemain.find((x) => x !== o && x !== oleh && x.n === t && t > 0); if (p) yield* senggol(s, p, oleh); const dari = o.n; o.n = t; yield { t: 'senggol', siapa: o.i, oleh: oleh.i, dari, ke: t }; }
function* jalan(s, q, langkah) {
  const dari = q.n, ke = Math.min(AKHIR, q.n + langkah), lewat = q.tokoh === 'galon' ? s.pemain.filter((o) => o !== q && o.n > dari && o.n < ke).sort((a, b) => a.n - b.n) : [];
  q.n = ke; yield { t: 'jalan', siapa: q.i, dari, ke }; for (const o of lewat) for (let i = 0; i < ANGKA.senggol && o.n > 0; i++) yield* senggol(s, o, q); yield* mendarat(s, q);
}
function* jalanUlar(s, langkah) {
  const dari = s.ular.h; s.ular.h = keUlar(dari, langkah); yield { t: 'ular', dari, ke: s.ular.h, balik: s.ular.h < dari };
  if (s.ular.h < AKHIR) for (const q of s.pemain.filter((q) => q.n === s.ular.h)) yield* diseret(s, q);
}
function* panjat(s, q) {
  for (let naik = 0; q.tiang < ANGKA.tiang.length; naik++) {
    const j = yield { perlu: 'tiang', siapa: q.i, tingkat: q.tiang, peluang: Math.min(0.92, ANGKA.tiang[q.tiang] + s.merosot * ANGKA.kesat), kesat: s.merosot, bolehBerhenti: naik > 0 };
    if (!j.naik && naik > 0) return;
    if (j.selamat) { q.tiang++; yield { t: 'panjat', siapa: q.i, tingkat: q.tiang }; continue; }
    q.tiang = 0; s.merosot++; q.catat.jatuh++; yield { t: 'merosot', siapa: q.i }; if (!(yield* dialihkan(s, q))) { q.diam++; yield { t: 'pusing', siapa: q.i }; } return;
  }
  s.menang = q.i; yield { t: 'menang', siapa: q.i };
}

const lempar = (s) => Array.from({ length: SANDAL }, () => s.acak() < 0.5);
function* giliran(s, q) {
  s.giliranKe++; if (q.lapor) q.lapor--; yield { t: 'giliran', siapa: q.i };
  const jatuhTempo = q.utang.filter((u) => u <= 1).length; q.utang = q.utang.filter((u) => u > 1).map((u) => u - 1);
  if (jatuhTempo && q.n < AKHIR) yield* pindah(s, q, -ANGKA.utang.mundur, 'utang');
  if (q.diam) { q.diam--; yield { t: 'diam', siapa: q.i }; return; }
  if (q.n === AKHIR) { yield* panjat(s, q); return; }
  // Yang paling belakang boleh melempar ulang sekali.
  let ulang = palingBelakang(s, q), j; yield { perlu: 'lempar', siapa: q.i };
  for (let ke = 0; ; ke++) {
    const sandal = lempar(s), a = sandal.filter(Boolean).length, pilihan = daftarPilihan(s, q, a, SANDAL - a); yield { t: 'lempar', siapa: q.i, sandal, tengadah: a, tengkurap: SANDAL - a, ulang: ke > 0 };
    j = yield { perlu: 'pilih', siapa: q.i, pilihan, bolehUlang: ulang && !ke, buta: q.buta }; if (j === 'ulang' && ulang && !ke) continue; j = pilihan[j] || pilihan[0]; break;
  }
  q.buta = false; q.bensin -= j.geser; if (j.jalan) yield* jalan(s, q, j.jalan); if (j.ular) yield* jalanUlar(s, j.ular);
}
export function* permainan(s, mulai = 0) { for (let i = mulai; s.menang === null; i = (i + 1) % s.pemain.length) yield* giliran(s, s.pemain[i]); }
