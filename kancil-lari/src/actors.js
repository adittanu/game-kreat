// Tokoh pemain dan Pak Tani: menyusun bagian tubuh dari models.glb lalu menggerakkannya.
import * as THREE from 'three';
import { LANE } from './game.js';
import { calm, ease, jepit, lerp, susul } from './util.js';

// kaki: [bagian, selisih langkah, sudut saat melompat, sudut saat merunduk]
// rendah: seberapa jauh badan turun saat merunduk. liuk: goyangan badan ke samping.
const EMPAT = [['dki', 0, 1.15, 1.45], ['dka', 0.5, 0.95, 1.2], ['bki', 2.7, -1, -1.25], ['bka', 3.2, -1.2, -1.5]];
const GAYA = {
  kancil: { awalan: 'k', langkah: 1.05, ayun: 0.95, rendah: 0.4, kaki: EMPAT },
  oyen: { awalan: 'o', langkah: 1.15, ayun: 0.95, rendah: 0.36, kaki: EMPAT },
  jago: { awalan: 'a', langkah: 1.1, ayun: 0.85, rendah: 0.42, kaki: [['bki', 0, 0.5, 1.35], ['bka', Math.PI, -0.3, -1.2]] },
  komo: { awalan: 'd', langkah: 1.2, ayun: 0.75, rendah: 0.2, liuk: 0.13, kaki: [['dki', 0, 0.7, 1.3], ['dka', Math.PI, 0.7, 1.3], ['bki', Math.PI, -0.7, -1.3], ['bka', 0, -0.7, -1.3]] },
};

// Di adegan penutup kamera memutar lewat sisi ini, supaya pemandangannya tidak terhalang tepi jalan.
export const sisiKamera = (run) => (run.x > 0.5 ? -1 : 1);

export function createActors(scene, M, mat) {
  function rakit(awalan) {
    const akar = new THREE.Group(), tubuh = new THREE.Group(), p = {}, asal = {};
    akar.add(tubuh);
    for (const nama in M) {
      if (!nama.startsWith(awalan + '_')) continue;
      const m = new THREE.Mesh(M[nama].geometry, mat), n = nama.slice(2);
      m.position.copy(M[nama].position); m.frustumCulled = false;
      tubuh.add(m); p[n] = m; asal[n] = m.position.clone();
    }
    akar.visible = false; scene.add(akar);
    return { akar, tubuh, p, asal };
  }
  const semua = Object.fromEntries(Object.keys(GAYA).map((id) => [id, rakit(GAYA[id].awalan)]));
  const tani = rakit('t');
  // Jaring ikut bergerak bersama tangan kanan.
  tani.p.jaring.position.sub(tani.p.lka.position); tani.p.lka.add(tani.p.jaring);

  let id = 'kancil', phase = 0, squash = 0, pitch = 0, muncul = 1, lama = null, sejakAkhir = 0;
  let langkahTani = 0, incar = 0, turun = 0, jejak = [];

  function poseTokoh(run, dt, t, speed) {
    const g = GAYA[id], { akar, tubuh, p, asal } = semua[id];
    phase += speed * dt * g.langkah;
    const tamat = run.kalah || run.menang, air = run.y > 0, duck = run.duck > 0 && !tamat;
    squash = susul(squash, duck || run.kalah ? 1 : 0, 22, dt);
    pitch = susul(pitch, air ? jepit(run.vy * 0.045, -0.5, 0.5) : 0, 16, dt);
    muncul = Math.min(1, muncul + dt * 4);
    const tuck = air ? 1 : 0;
    for (const [n, beda, lompat, runduk] of g.kaki) p[n].rotation.x = lerp(lerp(Math.sin(phase + beda) * g.ayun, lompat, tuck), runduk, squash);
    const bob = air ? 0 : Math.abs(Math.sin(phase * 0.5 + 0.4)) * 0.13 * (1 - squash);
    const dx = run.lane * LANE - run.x;
    let y = run.y, putar = -dx * 0.2, miring = -dx * 0.13, angguk = pitch + Math.sin(phase) * 0.07 * (1 - tuck) * (1 - squash);
    // Tersandung: terjungkal sebentar lalu berkedip selama kebal.
    if (run.lambat > 0 && !tamat) {
      const s = 1 - run.lambat, a = Math.sin(Math.PI * Math.min(1, s * 1.5));
      y = Math.max(y, a * 0.55); angguk -= a * 0.7; miring += a * 0.35;
    }
    akar.visible = calm || tamat || run.kebal <= 0 || Math.floor(run.kebal * 10) % 2 === 0;
    if (run.menang) {
      const a = Math.abs(Math.sin(sejakAkhir * 6)) * jepit(sejakAkhir * 2);
      y = Math.max(run.y, a * 0.75); putar = Math.sin(sejakAkhir * 3) * 0.45; angguk = 0.12 + a * 0.12;
    }
    if (run.kalah && sejakAkhir > 0.45) putar = Math.sin(sejakAkhir * 9) * 0.12;
    akar.position.set(run.x, y, 0);
    akar.scale.setScalar(lerp(0.6, 1, 1 - (1 - muncul) ** 3) * (run.kalah ? lerp(1, 0.86, squash) : 1));
    tubuh.position.set(0, bob - squash * g.rendah, 0);
    tubuh.scale.set(1 + squash * 0.12, 1 - squash * 0.22, 1 + squash * 0.1);
    tubuh.rotation.set(angguk, putar + (g.liuk ? Math.sin(phase) * g.liuk * (1 - squash) : 0), miring);
    p.kepala.rotation.x = -pitch * 0.6 - Math.sin(phase) * 0.09 - squash * (id === 'jago' ? 0.95 : 0.6);
    p.ekor.rotation.set(g.liuk ? 0 : Math.sin(phase * 2) * 0.3 - tuck * 0.5, g.liuk ? -Math.sin(phase) * 0.4 : Math.sin(phase) * 0.12, 0);
    if (p.syal) p.syal.rotation.y = Math.sin(phase * 1.3) * 0.12;
    if (p.bakul) p.bakul.position.y = asal.bakul.y + Math.abs(Math.sin(phase + 0.6)) * 0.04;
    if (p.ski) {
      const kepak = air || run.menang ? 0.9 + Math.sin(t * 34) * 0.6 : 0.12 + Math.abs(Math.sin(phase)) * 0.2;
      p.ski.rotation.z = -kepak; p.ska.rotation.z = kepak;
    }
    return y;
  }

  function poseTani(run, dt, t, speed, judul, tegak) {
    const { akar, tubuh, p } = tani, k = sejakAkhir;
    // Ia melewati jejak pemain, jadi ikut melompat di tempat yang sama.
    jejak.push([run.d, run.y]);
    while (jejak.length > 1 && jejak[1][0] <= run.d - run.tani) jejak.shift();
    const z = run.tani + 0.3;
    akar.visible = z < 11 || run.menang;
    langkahTani += Math.max(speed, run.kalah ? 0 : 3) * dt * 0.95;
    // incar: jaring diulurkan ke arah pemain. turun: jaring terkulai di depan kaki saat ia mulai tertinggal.
    const rapat = run.awas > 0 || run.awal > 0;
    incar = susul(incar, !judul && (rapat || run.kalah) ? 1 : 0, 6, dt);
    turun = susul(turun, judul || rapat || run.kalah || run.menang ? 0 : 1, 5, dt);
    const tujuX = judul ? -0.55 : run.kalah ? run.x - 0.62 : run.menang ? run.x * 0.8 + sisiKamera(run) * (tegak ? -0.1 : 1) : Math.max(-3, run.x - 1.1);
    akar.position.x = judul ? tujuX : susul(akar.position.x, tujuX, run.kalah ? 9 : 5, dt);
    akar.position.z = run.kalah ? susul(akar.position.z, 2.9, 10, dt) : z;

    const s = Math.sin(langkahTani), diam = run.kalah || (run.menang && k > 1);
    const ayun = diam ? 0 : 1;
    let y = diam ? 0 : Math.abs(Math.cos(langkahTani)) * 0.1 + (run.y || jejak[0][1]) * (run.awas > 0 ? 0.8 : 0) * (jejak[0][1] > 0 ? 1 : 0);
    let lengan = lerp(lerp(-0.12, -0.75, incar), -1.45, turun) + s * 0.05 * ayun, jaring = lerp(lerp(0, -0.5, incar), -0.4, turun), besar = 1, condong = -0.14 - incar * 0.08, kiri = s * 0.85 * ayun, geleng = 0;
    if (run.kalah) {
      // Jaring diayun ke depan sampai menutup pemain, lalu Pak Tani mengangguk puas.
      const a = ease(jepit((k - 0.12) / 0.33)) ;
      lengan = lerp(lengan, -1.5, a); jaring = lerp(jaring, -0.25, a); besar = lerp(1, 1.45, a); condong = -0.14 - a * 0.1;
      if (k > 0.55) { y = Math.abs(Math.sin(k * 7)) * 0.05; kiri = -0.5; }
    } else if (run.menang && k > 1) {
      // Ditinggal lolos: Pak Tani melompat kesal di depan garis finis.
      y = Math.abs(Math.sin(t * 7)) * 0.22; kiri = -2.5 + Math.sin(t * 17) * 0.35; geleng = Math.sin(t * 7) * 0.4; condong = 0.04; lengan = -0.05;
    }
    akar.position.y = y;
    tubuh.rotation.set(condong, 0, Math.sin(langkahTani) * 0.04 * ayun);
    p.kki.rotation.x = s * 0.95 * ayun; p.kka.rotation.x = -s * 0.95 * ayun;
    p.lki.rotation.x = kiri; p.lka.rotation.x = lengan;
    p.jaring.rotation.x = jaring; p.jaring.scale.setScalar(besar);
    p.kepala.rotation.set(-condong * 0.8 + (run.kalah && k > 0.55 ? Math.sin(t * 13) * 0.07 : 0), geleng, 0);
  }

  return {
    pilih(baru) { if (baru === id && semua[id].akar.visible) return; semua[id].akar.visible = false; if (baru !== id) muncul = 0; id = baru; semua[id].akar.visible = true; },
    pose(run, dt, t, speed, judul, tegak) {
      if (run !== lama) { lama = run; jejak = []; sejakAkhir = 0; tani.akar.position.x = run.x - 1.1; }
      sejakAkhir = run.kalah || run.menang ? sejakAkhir + dt : 0;
      const y = poseTokoh(run, dt, t, speed);
      poseTani(run, dt, t, speed, judul, tegak);
      return { x: run.x, y, tani: tani.akar.position, taniAda: tani.akar.visible, akhir: sejakAkhir };
    },
  };
}
