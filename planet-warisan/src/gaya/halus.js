// Mengubah bentuk low poly jadi bulat tanpa membuatnya ulang: arah mukanya disambung, mosaik warnanya diratakan, lalu rusuk yang melengkung dibelah supaya tepinya ikut bulat.
// Sudut yang tajam, misalnya sudut papan, tetap tajam dan ditandai di `tepi`, supaya diberi garis tinta oleh kartu grafisnya. Tajuk pohon dan semak ditempeli daun kecil.
// Tidak memakai three.js, karena dikerjakan di pekerja.js supaya layarnya tidak tersendat, dan bisa dites tanpa browser.
const { cos, sin, sqrt, abs, round, floor, min, max, PI, imul, atan, acos } = Math;
/** Rupa tiap muka. kasar: low poly yang perlu dihaluskan. halus: sudah bulat sejak dibuat. muka: mata dan mulut, tanpa garis tepi dan bayangan. tanah dan jalan: permukaan planetnya. */
export const RUPA = { kasar: 0, halus: 1, muka: 2, tanah: 3, jalan: 4 };
/** Sandi rupa untuk kartu grafis. Kelipatannya jauh dari 127, karena itu nilai titik yang belum punya tanda. */
export const SANDI = [0, 0, 50, 10, 20];

/* Titik yang letaknya sama diberi nomor yang sama. */
export function satukan(P, n) {
  let s = 1024; while (s < n * 2) s *= 2; const T = new Int32Array(s).fill(-1), id = new Int32Array(n), K = new Int32Array(n * 3), wakil = new Int32Array(n); let m = 0;
  for (let i = 0; i < n; i++) { const x = round(P[i * 3] * 800 + 0.137), y = round(P[i * 3 + 1] * 800 + 0.137), z = round(P[i * 3 + 2] * 800 + 0.137); let h = (imul(x, 73856093) ^ imul(y, 19349663) ^ imul(z, 83492791)) & (s - 1), j; while ((j = T[h]) >= 0 && (K[j * 3] !== x || K[j * 3 + 1] !== y || K[j * 3 + 2] !== z)) h = (h + 1) & (s - 1); if (j < 0) { j = T[h] = m; wakil[m] = i; K[j * 3] = x; K[j * 3 + 1] = y; K[j * 3 + 2] = z; m++; } id[i] = j; }
  return { id, m, wakil };
}
const acak = (s) => () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;

/**
 * d: { position, color, rupa (satu angka tiap muka), dan boleh ada normal, uv, musim, sendi }. Tiap tiga titik satu muka, tanpa indeks.
 * sudut: lipatan yang lebih landai dari ini dibulatkan. halus: lengkungan terkecil yang masih dibelah. kali: paling banyak dibelah berapa kali. tinta: rusuk tajam yang lebih pendek dari ini tidak digaris. daun: banyaknya daun di satu satuan luas. skala: besarnya di dunia. maks dan maksDaun: paling banyak berapa muka dan daun, supaya pemandangan yang lebar tidak memberatkan HP. Yang dikorbankan lengkungan yang paling landai. sel: true kalau bentuknya hamparan planet, lihat bagi().
 * Hasilnya siap dipakai kartu grafis. utama: banyaknya titik yang perlu garis tepi dan bayangan, selebihnya tanah, raut muka, dan daun.
 */
export function olah(d, { sudut = 48, halus = 0.004, kali = 2, tinta = 0.07, daun = 0, skala = 1, maks = Infinity, maksDaun = Infinity, sel = false } = {}) {
  const batas = cos((sudut * PI) / 180); let P = d.position, W = d.color, U = d.uv, M = d.musim, S = d.sendi, Q = d.rupa || new Uint8Array(P.length / 9), n = P.length / 9, T = new Float32Array(n * 9), N0 = d.normal, id, m, wakil, F, arah;
  for (let putaran = 0; ; putaran++) {
    ({ id, m, wakil } = satukan(P, n * 3)); F = new Float32Array(n * 3); const L = new Float32Array(n);
    for (let t = 0; t < n; t++) { const a = t * 9, ux = P[a + 3] - P[a], uy = P[a + 4] - P[a + 1], uz = P[a + 5] - P[a + 2], vx = P[a + 6] - P[a], vy = P[a + 7] - P[a + 1], vz = P[a + 8] - P[a + 2], x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx, l = sqrt(x * x + y * y + z * z) || 1e-9; F[t * 3] = x / l; F[t * 3 + 1] = y / l; F[t * 3 + 2] = z / l; L[t] = sqrt(l); }
    // Daftar muka di sekitar tiap titik.
    const awal = new Int32Array(m + 1), isi = new Int32Array(n * 3); for (let i = 0; i < n * 3; i++) awal[id[i] + 1]++; for (let j = 0; j < m; j++) awal[j + 1] += awal[j]; { const ke = awal.slice(0, m); for (let i = 0; i < n * 3; i++) isi[ke[id[i]]++] = i; }
    arah = new Float32Array(n * 9); const warna = putaran ? null : new Float32Array(W);
    for (let t = 0; t < n; t++) {
      if (Q[t] === RUPA.halus || Q[t] === RUPA.muka) { for (let k = t * 9; k < t * 9 + 9; k++) arah[k] = N0[k]; continue; }
      if (Q[t] >= RUPA.tanah) { for (let i = t * 3; i < t * 3 + 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], l = sqrt(x * x + y * y + z * z); arah[i * 3] = x / l; arah[i * 3 + 1] = y / l; arah[i * 3 + 2] = z / l; } continue; }
      const fx = F[t * 3], fy = F[t * 3 + 1], fz = F[t * 3 + 2];
      for (let i = t * 3; i < t * 3 + 3; i++) { let x = 0, y = 0, z = 0, r = 0, g = 0, b = 0, c = 0; const r0 = W[i * 3], g0 = W[i * 3 + 1], b0 = W[i * 3 + 2];
        for (let q = awal[id[i]], u = awal[id[i] + 1]; q < u; q++) { const j = isi[q], v = (j / 3) | 0, vx = F[v * 3], vy = F[v * 3 + 1], vz = F[v * 3 + 2]; const lipat = fx * vx + fy * vy + fz * vz; if (Q[v] || lipat < batas) continue; const w = L[v]; x += vx * w; y += vy * w; z += vz * w; if (warna) { const r1 = W[j * 3], g1 = W[j * 3 + 1], b1 = W[j * 3 + 2]; if (abs(r1 - r0) + abs(g1 - g0) + abs(b1 - b0) < (lipat > 0.9998 ? 0.002 : 0.26)) { /* di bidang datar, corak kotak-kotaknya dibiarkan tegas */ r += r1; g += g1; b += b1; c++; } } }
        const l = sqrt(x * x + y * y + z * z) || 1; arah[i * 3] = x / l; arah[i * 3 + 1] = y / l; arah[i * 3 + 2] = z / l; if (warna && c) { warna[i * 3] = r / c; warna[i * 3 + 1] = g / c; warna[i * 3 + 2] = b / c; } }
    }
    if (warna) W = warna; if (putaran && putaran >= kali) break;

    /* Rusuk. Yang dipakai dua muka landai berarti halus. Selain itu tajam, atau tepi sebuah lembaran. */
    let s = 1024; while (s < n * 6) s *= 2; const E = new Int32Array(s).fill(-1), e0 = new Int32Array(n * 3), e1 = new Int32Array(n * 3), m0 = new Int32Array(n * 3), m1 = new Int32Array(n * 3).fill(-1), banyak = new Uint8Array(n * 3), milik = new Int32Array(n * 3).fill(-1); let ne = 0;
    for (let t = 0; t < n; t++) { if (Q[t]) continue; for (let k = 0; k < 3; k++) { let a = id[t * 3 + ((k + 1) % 3)], b = id[t * 3 + ((k + 2) % 3)]; if (a === b) continue; if (a > b) { const c = a; a = b; b = c; } let h = (imul(a, 2654435761) ^ imul(b, 40503)) & (s - 1), j; while ((j = E[h]) >= 0 && (e0[j] !== a || e1[j] !== b)) h = (h + 1) & (s - 1); if (j < 0) { j = E[h] = ne++; e0[j] = a; e1[j] = b; m0[j] = t; } else if (banyak[j] === 1) m1[j] = t; if (banyak[j] < 9) banyak[j]++; milik[t * 3 + k] = j; } }
    const landai = new Uint8Array(ne), t1 = new Int32Array(m).fill(-1), t2 = new Int32Array(m).fill(-1); // t1, t2: tetangga lewat rusuk tajam. -2 berarti lebih dari dua.
    const tetangga = (a, b) => { if (t1[a] === b || t2[a] === b) return; if (t1[a] === -1) t1[a] = b; else if (t2[a] === -1) t2[a] = b; else t2[a] = -2; };
    for (let j = 0; j < ne; j++) { const a = m0[j] * 3, b = m1[j] * 3; if (banyak[j] === 2 && F[a] * F[b] + F[a + 1] * F[b + 1] + F[a + 2] * F[b + 2] > batas) landai[j] = 1; else { tetangga(e0[j], e1[j]); tetangga(e1[j], e0[j]); } }
    if (!putaran) for (let t = 0; t < n; t++) for (let k = 0; k < 3; k++) { const j = milik[t * 3 + k]; if (j < 0 || landai[j] || banyak[j] !== 2) continue; const a = wakil[e0[j]] * 3, b = wakil[e1[j]] * 3, x = P[a] - P[b], y = P[a + 1] - P[b + 1], z = P[a + 2] - P[b + 2]; if (x * x + y * y + z * z > tinta * tinta) for (let i = 0; i < 3; i++) if (i !== k) T[(t * 3 + i) * 3 + k] = 1; }
    if (!kali) break;

    /* Seberapa jauh tengah rusuknya menyembul. Rusuk tajam mengikuti rusuk tajam di sebelahnya, jadi bibir topi ikut bulat dan sudut kotak tetap lurus. */
    const D = new Float32Array(ne * 3), belah = new Uint8Array(ne), sembul = new Float32Array(ne), kecil = halus * (putaran ? 2.4 : 1); let ada = 0;
    const na = [0, 0, 0], nb = [0, 0, 0], sa = [0, 0, 0], sb = [0, 0, 0];
    const lingkup = (v, j, o) => { let x = 0, y = 0, z = 0; for (const t of [m0[j], m1[j]]) for (let i = t * 3; i < t * 3 + 3; i++) if (id[i] === v) { x += arah[i * 3]; y += arah[i * 3 + 1]; z += arah[i * 3 + 2]; } const l = sqrt(x * x + y * y + z * z) || 1; o[0] = x / l; o[1] = y / l; o[2] = z / l; };
    const singgung = (i, ke, o) => { if (t1[i] < 0 || t2[i] < 0) return false; const v = t1[i] === ke ? t2[i] : t1[i], pi = wakil[i] * 3, pk = wakil[ke] * 3, pv = wakil[v] * 3, ax = P[pk] - P[pi], ay = P[pk + 1] - P[pi + 1], az = P[pk + 2] - P[pi + 2], bx = P[pi] - P[pv], by = P[pi + 1] - P[pv + 1], bz = P[pi + 2] - P[pv + 2], la = sqrt(ax * ax + ay * ay + az * az), lb = sqrt(bx * bx + by * by + bz * bz); if (!la || !lb || (ax * bx + ay * by + az * bz) / la / lb < 0.62) return false; const x = ax / la + bx / lb, y = ay / la + by / lb, z = az / la + bz / lb, l = sqrt(x * x + y * y + z * z); o[0] = (x / l) * la; o[1] = (y / l) * la; o[2] = (z / l) * la; return true; };
    for (let j = 0; j < ne; j++) {
      const a = e0[j], b = e1[j], pa = wakil[a] * 3, pb = wakil[b] * 3, x = P[pb] - P[pa], y = P[pb + 1] - P[pa + 1], z = P[pb + 2] - P[pa + 2]; let dx = 0, dy = 0, dz = 0;
      if (landai[j]) { lingkup(a, j, na); lingkup(b, j, nb); const k0 = x * na[0] + y * na[1] + z * na[2], k1 = x * nb[0] + y * nb[1] + z * nb[2]; dx = (k1 * nb[0] - k0 * na[0]) * 0.14375; dy = (k1 * nb[1] - k0 * na[1]) * 0.14375; dz = (k1 * nb[2] - k0 * na[2]) * 0.14375; }
      else { const p = singgung(a, b, sa), q = singgung(b, a, sb); if (!p && !q) continue; dx = ((p ? sa[0] : x) - (q ? -sb[0] : x)) * 0.1375; dy = ((p ? sa[1] : y) - (q ? -sb[1] : y)) * 0.1375; dz = ((p ? sa[2] : z) - (q ? -sb[2] : z)) * 0.1375; }
      let l = sqrt(dx * dx + dy * dy + dz * dz); if (l < kecil) continue; const p = sqrt(x * x + y * y + z * z) * 0.22; if (l > p) { const k = p / l; dx *= k; dy *= k; dz *= k; } D[j * 3] = dx; D[j * 3 + 1] = dy; D[j * 3 + 2] = dz; belah[j] = 1; sembul[j] = l; ada++;
    }
    for (let k = kecil; ada && n + ada * 2 > maks;) { k *= 1.35; ada = 0; for (let j = 0; j < ne; j++) if (belah[j]) { if (sembul[j] < k) belah[j] = 0; else ada++; } }
    if (!ada) break;

    /* Muka dengan satu, dua, atau tiga rusuk yang dibelah jadi dua, tiga, atau empat muka. Rusuknya dibelah dari kedua sisi, jadi tidak ada celah. */
    let n2 = 0; for (let t = 0; t < n; t++) { n2++; for (let k = 0; k < 3; k++) if (milik[t * 3 + k] >= 0 && belah[milik[t * 3 + k]]) n2++; }
    const P2 = new Float32Array(n2 * 9), W2 = new Float32Array(n2 * 9), T2 = new Float32Array(n2 * 9), U2 = U && new Float32Array(n2 * 6), M2 = M && new Uint8Array(n2 * 12), S2 = S && new Float32Array(n2 * 12), N2 = N0 && new Float32Array(n2 * 9), Q2 = new Uint8Array(n2); let o = 0;
    const ujung = (i) => { for (let q = 0; q < 3; q++) { P2[o * 3 + q] = P[i * 3 + q]; W2[o * 3 + q] = W[i * 3 + q]; T2[o * 3 + q] = T[i * 3 + q]; if (N2) N2[o * 3 + q] = N0[i * 3 + q]; } if (U2) { U2[o * 2] = U[i * 2]; U2[o * 2 + 1] = U[i * 2 + 1]; } for (let q = 0; q < 4; q++) { if (M2) M2[o * 4 + q] = M[i * 4 + q]; if (S2) S2[o * 4 + q] = S[i * 4 + q]; } o++; };
    const tengah = (i, j, e) => { for (let q = 0; q < 3; q++) { P2[o * 3 + q] = (P[i * 3 + q] + P[j * 3 + q]) / 2 + D[e * 3 + q]; W2[o * 3 + q] = (W[i * 3 + q] + W[j * 3 + q]) / 2; T2[o * 3 + q] = (T[i * 3 + q] + T[j * 3 + q]) / 2; } if (U2) { U2[o * 2] = (U[i * 2] + U[j * 2]) / 2; U2[o * 2 + 1] = (U[i * 2 + 1] + U[j * 2 + 1]) / 2; } for (let q = 0; q < 4; q++) { if (M2) M2[o * 4 + q] = M[i * 4 + q]; if (S2) S2[o * 4 + q] = S[i * 4 + q]; } o++; };
    for (let t = 0; t < n; t++) {
      const a = t * 3, b = a + 1, c = a + 2, ep = milik[a], eq = milik[b], es = milik[c], p = ep >= 0 && belah[ep], q = eq >= 0 && belah[eq], s = es >= 0 && belah[es], dari = o / 3, TP = () => tengah(b, c, ep), TQ = () => tengah(c, a, eq), TS = () => tengah(a, b, es);
      if (p && q && s) { ujung(a); TS(); TQ(); TS(); ujung(b); TP(); TQ(); TP(); ujung(c); TS(); TP(); TQ(); }
      else if (p && q) { TQ(); TP(); ujung(c); ujung(a); ujung(b); TP(); ujung(a); TP(); TQ(); } else if (q && s) { ujung(a); TS(); TQ(); ujung(b); ujung(c); TQ(); ujung(b); TQ(); TS(); } else if (s && p) { TS(); ujung(b); TP(); ujung(c); ujung(a); TS(); ujung(c); TS(); TP(); }
      else if (p) { ujung(a); ujung(b); TP(); ujung(a); TP(); ujung(c); } else if (q) { ujung(b); ujung(c); TQ(); ujung(b); TQ(); ujung(a); } else if (s) { ujung(c); ujung(a); TS(); ujung(c); TS(); ujung(b); } else { ujung(a); ujung(b); ujung(c); }
      for (let k = dari; k < o / 3; k++) Q2[k] = Q[t];
    }
    P = P2; W = W2; T = T2; U = U2; M = M2; S = S2; N0 = N2; Q = Q2; n = n2;
  }

  /* Arah menggelembungnya garis tepi: rata-rata semua muka di titik itu, supaya garisnya tidak putus di tiap sudut. */
  const G = new Float32Array(m * 3); for (let i = 0; i < n * 3; i++) { const q = Q[(i / 3) | 0]; if (q === RUPA.muka || q >= RUPA.tanah) continue; const j = id[i] * 3; G[j] += arah[i * 3]; G[j + 1] += arah[i * 3 + 1]; G[j + 2] += arah[i * 3 + 2]; }
  for (let j = 0; j < m * 3; j += 3) { const l = sqrt(G[j] * G[j] + G[j + 1] * G[j + 1] + G[j + 2] * G[j + 2]); if (l > 1e-6) { G[j] /= l; G[j + 1] /= l; G[j + 2] /= l; } }

  /* Daun kecil di tajuk yang membulat. Arahnya mengikuti permukaan tajuknya, jadi terang dan gelapnya ikut tajuknya. */
  const B = []; if (daun && M) { const r = acak(11), s2 = skala * skala; for (let t = 0; t < n; t++) {
    if (Q[t]) continue; const i = t * 9, j = round((M[t * 12] / 255) * 6.375); if (j !== 1 && j !== 4 && j !== 5) continue; const lx = (a, b) => sqrt((P[i + a] - P[i + b]) ** 2 + (P[i + a + 1] - P[i + b + 1]) ** 2 + (P[i + a + 2] - P[i + b + 2]) ** 2), e = lx(0, 3), f = lx(3, 6), g = lx(6, 0), l = max(e, f, g), h = (e + f + g) / 2, luas = sqrt(max(0, h * (h - e) * (h - f) * (h - g))); if (luas / (l * l) < 0.2 || luas * s2 < 0.0022 || l * skala > 0.55) continue;
    const dt = (a, b) => arah[i + a] * arah[i + b] + arah[i + a + 1] * arah[i + b + 1] + arah[i + a + 2] * arah[i + b + 2], c = min(dt(0, 3), dt(3, 6), dt(6, 0)); if (c > 0.997 || c < 0.6) continue; let banyak = luas * s2 * daun; banyak = floor(banyak) + (r() < banyak % 1 ? 1 : 0); for (; banyak > 0; banyak--) B.push(t, r(), r(), r(), r(), r(), r()); } }
  if (B.length / 7 > maksDaun) { const asal = B.length / 7; for (let b = 0; b < maksDaun; b++) { const a = floor((b * asal) / maksDaun); for (let k = 0; k < 7; k++) B[b * 7 + k] = B[a * 7 + k]; } B.length = maksDaun * 7; }
  const nd = B.length / 7, nt = n + nd * 2, urut = new Int32Array(n); let utama = 0, akhir = 0; for (let t = 0; t < n; t++) if (Q[t] <= RUPA.halus) urut[utama++] = t; akhir = utama; for (let t = 0; t < n; t++) if (Q[t] > RUPA.halus) urut[akhir++] = t;
  const h = { position: new Float32Array(nt * 9), normal: new Int8Array(nt * 12), color: new Float32Array(nt * 9), tepi: new Int8Array(nt * 12), garis: new Int8Array(nt * 12), utama: utama * 3, daun: nd, jumlah: nt * 3 }; if (U) h.uv = new Float32Array(nt * 6); if (M) h.musim = new Uint8Array(nt * 12); if (S) h.sendi = new Float32Array(nt * 12);
  // Hamparan rumput yang lebar dan hampir datar, misalnya kaki gunung dan halaman, digambar seperti tanah, bukan seperti tajuk pohon.
  const lapang = new Uint8Array(n); if (M) for (let t = 0; t < n; t++) { if (Q[t] || round((M[t * 12] / 255) * 6.375) !== 1) continue; const i = t * 9, lx = (a, b) => (P[i + a] - P[i + b]) ** 2 + (P[i + a + 1] - P[i + b + 1]) ** 2 + (P[i + a + 2] - P[i + b + 2]) ** 2, dt = (a, b) => arah[i + a] * arah[i + b] + arah[i + a + 1] * arah[i + b + 1] + arah[i + a + 2] * arah[i + b + 2]; if (max(lx(0, 3), lx(3, 6), lx(6, 0)) * skala * skala > 0.3 && min(dt(0, 3), dt(3, 6), dt(6, 0)) > 0.97) lapang[t] = 1; }
  const b8 = (x) => round(max(-1, min(1, x)) * 127);
  for (let o = 0; o < n; o++) { const t = urut[o], q = Q[t]; for (let k = 0; k < 3; k++) { const i = t * 3 + k, v = o * 3 + k, g = id[i] * 3; for (let c = 0; c < 3; c++) { h.position[v * 3 + c] = P[i * 3 + c]; h.normal[v * 4 + c] = b8(arah[i * 3 + c]); h.color[v * 3 + c] = W[i * 3 + c]; h.tepi[v * 4 + c] = b8(T[i * 3 + c]); if (q <= RUPA.halus) h.garis[v * 4 + c] = b8(G[g + c]); } h.garis[v * 4 + 3] = SANDI[lapang[t] ? RUPA.tanah : q]; if (U) { h.uv[v * 2] = U[i * 2]; h.uv[v * 2 + 1] = U[i * 2 + 1]; } for (let c = 0; c < 4; c++) { if (M) h.musim[v * 4 + c] = M[i * 4 + c]; if (S) h.sendi[v * 4 + c] = S[i * 4 + c]; } } }
  const di = [0, 0, 0], H = [0, 0, 0], K = [0, 0, 0], O = [0, 0, 0], D3 = [0, 0, 0], X = [new Float32Array(3), new Float32Array(3), new Float32Array(3), new Float32Array(3)];
  for (let b = 0; b < nd; b++) {
    const t = B[b * 7], i = t * 9; let u = B[b * 7 + 1], v = B[b * 7 + 2]; if (u + v > 1) { u = 1 - u; v = 1 - v; } const w = 1 - u - v; for (let k = 0; k < 3; k++) { di[k] = P[i + k] * w + P[i + 3 + k] * u + P[i + 6 + k] * v; H[k] = arah[i + k] * w + arah[i + 3 + k] * u + arah[i + 6 + k] * v; } const lh = sqrt(H[0] * H[0] + H[1] * H[1] + H[2] * H[2]); for (let k = 0; k < 3; k++) H[k] /= lh;
    const a = B[b * 7 + 3] * 2 * PI; if (abs(H[1]) < 0.9) { K[0] = H[2]; K[1] = 0; K[2] = -H[0]; } else { K[0] = 0; K[1] = -H[2]; K[2] = H[1]; } const lk = sqrt(K[0] * K[0] + K[1] * K[1] + K[2] * K[2]); for (let k = 0; k < 3; k++) K[k] /= lk; O[0] = H[1] * K[2] - H[2] * K[1]; O[1] = H[2] * K[0] - H[0] * K[2]; O[2] = H[0] * K[1] - H[1] * K[0];
    const l = (0.13 + B[b * 7 + 4] * 0.08) / skala, naik = 0.3 + B[b * 7 + 5] * 0.3, c = cos(a), s = sin(a), terang = [0.86, 0.98, 1.12, 1.24][floor(B[b * 7 + 6] * 4)]; for (let k = 0; k < 3; k++) D3[k] = (K[k] * c + O[k] * s) * 0.86 + H[k] * naik; const taruh = (x, f, g, n) => { for (let k = 0; k < 3; k++) x[k] = di[k] + D3[k] * l * f + (O[k] * c - K[k] * s) * l * g + H[k] * l * n; };
    taruh(X[0], -0.12, 0, 0); taruh(X[1], 0.38, 0.27, 0); taruh(X[2], 0.95, 0, -0.1); taruh(X[3], 0.38, -0.27, 0); const ax = X[1][0] - X[0][0], ay = X[1][1] - X[0][1], az = X[1][2] - X[0][2], bx = X[2][0] - X[0][0], by = X[2][1] - X[0][1], bz = X[2][2] - X[0][2], balik = H[0] * (ay * bz - az * by) + H[1] * (az * bx - ax * bz) + H[2] * (ax * by - ay * bx) < 0; // Permukaan yang terbalik jadi gelap.
    for (let y = 0; y < 2; y++) { for (let z = 0; z < 3; z++) { const e = y ? [0, 2, 3][z] : z, o = (n + b * 2 + y) * 3 + z, q = X[balik ? [0, 3, 2, 1][e] : e]; for (let k = 0; k < 3; k++) { h.position[o * 3 + k] = q[k]; h.normal[o * 4 + k] = b8(H[k]); h.color[o * 3 + k] = W[i + k] * terang; } for (let k = 0; k < 4; k++) h.musim[o * 4 + k] = M[t * 12 + k]; h.tepi[o * 4] = z ? 127 : 0; h.tepi[o * 4 + 1] = -127; h.tepi[o * 4 + 2] = y ? (z === 1 ? 0 : 127) : z < 2 ? 127 : 0; } }
  }
  return sel ? bagi(h) : h;
}

/* ===== Hamparan planet ===== */
/** Planetnya dibagi jadi kotak-kotak kecil, supaya yang di luar layar atau di balik cakrawala tidak ikut digambar. Pembagiannya mengikuti kubus yang tiap sisinya dibagi PETAK x PETAK. */
const PETAK = 8;
export function nomorSel(x, y, z) { const ax = abs(x), ay = abs(y), az = abs(z), t = max(ax, ay, az) || 1, k = (q) => min(PETAK - 1, floor((atan(q / t) * 2 / PI + 0.5) * PETAK)); const [s, u, v] = t === ax ? [x > 0 ? 0 : 1, y, z] : t === ay ? [y > 0 ? 2 : 3, x, z] : [z > 0 ? 4 : 5, x, y]; return (s * PETAK + k(u)) * PETAK + k(v); }
/** Isi satu baris tabel: titik awalnya, banyaknya titik yang bergaris tepi, lalu tanpa daun, lalu semuanya. Sesudah itu arahnya dari pusat planet, lebar sudutnya, tinggi puncaknya, dan bola yang membungkusnya. */
export const BARIS = 13;
/** potongan: [[awal, utama, badan, semua], ...] dalam titik, masing-masing satu kotak yang isinya berurutan. */
export function tabelSel(P, potongan) {
  const T = new Float32Array(potongan.length * BARIS); potongan.forEach(([awal, utama, badan, semua], s) => {
    let nx = 0, ny = 0, nz = 0, puncak = 0, sempit = 1, jari = 0; const a = [Infinity, Infinity, Infinity], b = [-Infinity, -Infinity, -Infinity], i0 = awal * 3, i1 = (awal + semua) * 3;
    for (let i = i0; i < i1; i += 3) { nx += P[i]; ny += P[i + 1]; nz += P[i + 2]; for (let k = 0; k < 3; k++) { a[k] = min(a[k], P[i + k]); b[k] = max(b[k], P[i + k]); } } const l = sqrt(nx * nx + ny * ny + nz * nz) || 1, c = a.map((x, k) => (x + b[k]) / 2); nx /= l; ny /= l; nz /= l;
    for (let i = i0; i < i1; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2], h = sqrt(x * x + y * y + z * z); puncak = max(puncak, h); if (h > 1) sempit = min(sempit, (x * nx + y * ny + z * nz) / h); jari = max(jari, (x - c[0]) ** 2 + (y - c[1]) ** 2 + (z - c[2]) ** 2); }
    T.set([awal, utama, badan, semua, nx, ny, nz, acos(max(-1, sempit)) + 0.01, puncak + 0.1, ...c, sqrt(jari) + 0.12], s * BARIS); }); return T;
}
/** Mengurutkan hasil olah() menurut kotaknya. Di dalam satu kotak: yang bergaris tepi, tanah dan jalan, lalu daun kecil. */
function bagi(h) {
  const n = h.jumlah / 3, u = h.utama / 3, d = n - h.daun * 2, K = new Int32Array(n), P = h.position; for (let t = 0; t < n; t++) { const i = (t < d ? t : t - ((t - d) % 2)) * 9; K[t] = nomorSel(P[i] + P[i + 3] + P[i + 6], P[i + 1] + P[i + 4] + P[i + 7], P[i + 2] + P[i + 5] + P[i + 8]) * 3 + (t < u ? 0 : t < d ? 1 : 2); }
  const urut = Int32Array.from({ length: n }, (_, t) => t).sort((a, b) => K[a] - K[b] || a - b), potongan = []; let kini = -1; urut.forEach((t, i) => { const s = (K[t] / 3) | 0, j = K[t] % 3; if (s !== kini) { kini = s; potongan.push([i * 3, 0, 0, 0]); } const q = potongan[potongan.length - 1]; q[3] += 3; if (j < 2) q[2] += 3; if (!j) q[1] += 3; });
  for (const k in h) { const a = h[k]; if (!a?.buffer) continue; const w = a.length / n, b = new a.constructor(a.length); urut.forEach((t, i) => { for (let q = 0; q < w; q++) b[i * w + q] = a[t * w + q]; }); h[k] = b; } h.sel = tabelSel(h.position, potongan); return h;
}
