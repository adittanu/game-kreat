// Kucing yang ikut menonton kegiatan dari dekat: berjalan ke tempat kerja berikutnya, menatap yang sedang dibuat, dan melompat waktu senang.
import { V } from '../bentuk.js'; import * as D0 from '../mancing/isi.js'; import { ayunkan } from '../ruang.js';
const { sin, cos, min, max, hypot, atan2 } = Math, jepit = (x, a, b) => max(a, min(b, x)), t1 = V();
/** tempat: { langkah: [x, z] }. awal: [x, z] waktu layarnya baru dibuka. */
export function buatKucing(P, tempat, awal) {
  const g = P.grup(); P.benda(D0.kucingBadan, { induk: g }); const kepala = P.grup(g), buntut = P.grup(g); P.benda(D0.kucingKepala, { induk: kepala }); P.benda(D0.kucingEkor, { induk: buntut }); kepala.position.set(0, 0.46, 0.07); buntut.position.set(0.02, 0.07, -0.17); const K = { x: awal[0], z: awal[1], y: 0, v: 0, toleh: 0, tunduk: 0 }, asal = Object.values(tempat)[0]; let t = 0;
  return { g, get letak() { return K; }, lompat(v = 2) { if (K.y < 0.02) K.v = v; },
    /** nama: langkahnya. lihat: titik yang ditatap. diam: kegiatannya sudah selesai, jadi ekornya pelan dan kepalanya menunduk. */
    gambar(dt, nama, lihat, diam = false) {
      t += dt; const [x, z] = tempat[nama] || asal, dx = x - K.x, dz = z - K.z, d = hypot(dx, dz), jalan = d > 0.06, c = min(d, dt * 3.6); if (jalan) { K.x += (dx / d) * c; K.z += (dz / d) * c; if (K.y <= 0.001) K.v = 1.5; } ayunkan(dt, (h) => { K.v -= 9 * h; K.y += K.v * h; if (K.y < 0) { K.y = 0; K.v = 0; } }); const p = lihat || t1.set(K.x, 0.4, K.z + 1), menuju = jalan ? atan2(dx, dz) : atan2(p.x - K.x, 1.1 + p.z - K.z) * 0.75;
      let e = menuju - g.rotation.y; e = atan2(sin(e), cos(e)); g.rotation.y += e * min(1, dt * 8); e = atan2(p.x - K.x, p.z - K.z) - g.rotation.y; e = atan2(sin(e), cos(e)); K.toleh += (jepit(e, -1.1, 1.1) - K.toleh) * min(1, dt * 7); K.tunduk += ((diam ? 0.22 : 0.12) - K.tunduk) * min(1, dt * 5); kepala.rotation.set(K.tunduk + 0.03 * sin(t * 2.1), K.toleh, 0.05 * sin(t * 0.9)); buntut.rotation.z = sin(t * (diam ? 6 : 1.8)) * 0.35; g.position.set(K.x, K.y, K.z); g.scale.set(1.25 + K.y * 0.06, 1.25 + K.y * 0.3, 1.25);
    } };
}
