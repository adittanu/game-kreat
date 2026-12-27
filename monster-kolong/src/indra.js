// Kamera, arah HP, dan terang gelapnya kamar. Gambar kamera hanya dibaca di HP ini, tidak pernah dikirim atau disimpan.
import * as THREE from 'three';
const RAD = Math.PI / 180, SETENGAH = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), ATAS = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1), jepit = (v, a, b) => Math.min(b, Math.max(a, v));
// Sudut pandang sisi panjang gambar kamera belakang. Browser tidak memberi tahu angkanya, dan kebanyakan HP sekitar ini waktu merekam video.
const PANJANG = 63;
export class Indra {
  constructor(video) {
    this.video = video; this.q = new THREE.Quaternion(); this.mentah = new THREE.Quaternion(); this.lalu = new THREE.Quaternion(); this.arah = [0, 0, -1]; this.putar = 0; this.gelap = 0; this.terang = 0; this.tengah = 128; this.luma = 128; this.warna = new THREE.Color(1, 1, 1);
    this.mode = 'seret'; this.pakaiKamera = false; this.az = 0; this.naik = -0.12; this.geser = 0; this.tLihat = 0; this.awal = true; const k = document.createElement('canvas'); k.width = 24; k.height = 32; this.kecil = k.getContext('2d', { willReadFrequently: true }); this.dengar = (e) => this.#arahHP(e);
  }
  /** Harus dipanggil langsung dari ketukan jari, karena iPhone menolak kalau tidak. */
  async izinGerak() {
    const D = window.DeviceOrientationEvent; if (!D) return false; window.addEventListener('deviceorientation', this.dengar); if (D.requestPermission) { try { await D.requestPermission(); } catch { /* ditolak: arahnya digeser jari */ } }
    await new Promise((ok) => { const t0 = performance.now(), cek = () => (this.mode === 'gerak' || performance.now() - t0 > 1200 ? ok() : setTimeout(cek, 40)); cek(); }); return this.mode === 'gerak';
  }
  /** Mengembalikan 'ada', atau alasannya: 'ditolak', 'tidakada', 'dipakai', 'takbisa'. */
  async izinKamera() {
    if (!navigator.mediaDevices?.getUserMedia) return 'takbisa';
    try { this.aliran = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } }); } catch (e) { return { NotAllowedError: 'ditolak', SecurityError: 'ditolak', NotFoundError: 'tidakada', OverconstrainedError: 'tidakada', NotReadableError: 'dipakai', AbortError: 'dipakai' }[e.name] || 'takbisa'; }
    // Videonya harus sudah tampil waktu diputar, dan jawabannya tidak ditunggu selamanya, karena iPhone bisa menahan video yang tersembunyi.
    this.video.hidden = false; this.video.srcObject = this.aliran; await Promise.race([this.video.play().catch(() => { /* dicoba lagi waktu layar disentuh */ }), new Promise((ok) => setTimeout(ok, 1500))]); this.pakaiKamera = true; return 'ada';
  }
  berhenti() { this.aliran?.getTracks().forEach((t) => t.stop()); this.aliran = null; this.video.srcObject = null; this.pakaiKamera = false; }
  /** iPhone mematikan kamera waktu pindah aplikasi. */
  async bangun() { if (!this.pakaiKamera) return; const t = this.aliran?.getVideoTracks()[0]; if (!t || t.readyState === 'ended') { this.aliran = null; const h = await this.izinKamera(); return h; } try { await this.video.play(); } catch { /* sama */ } }
  #arahHP(e) {
    if (e.beta === null || e.gamma === null || e.alpha === null) return; this.mode = 'gerak'; const layar = (screen.orientation?.angle ?? window.orientation ?? 0) * RAD;
    this.mentah.setFromEuler(new THREE.Euler(e.beta * RAD, e.alpha * RAD, -e.gamma * RAD, 'YXZ')).multiply(SETENGAH).multiply(new THREE.Quaternion().setFromAxisAngle(Z, -layar));
  }
  /** Menjadikan arah yang sedang dilihat sebagai depan. */
  depan() { const v = new THREE.Vector3(0, 0, -1).applyQuaternion(this.mentah); this.geser = Math.atan2(v.x, -v.z); this.az = 0; this.awal = true; }
  seret(dx, dy, fov, tinggi) { if (this.mode !== 'seret') return; const k = (fov / tinggi) * RAD; this.az -= dx * k; this.naik = jepit(this.naik + dy * k, -1.35, 1.1); }
  perbarui(dt, kolong) {
    const tuju = this.mode === 'gerak' ? new THREE.Quaternion().setFromAxisAngle(ATAS, this.geser).multiply(this.mentah) : new THREE.Quaternion().setFromEuler(new THREE.Euler(this.naik, -this.az, 0, 'YXZ'));
    if (this.awal) { this.q.copy(tuju); this.lalu.copy(tuju); this.awal = false; } else this.q.slerp(tuju, 1 - Math.exp(-dt * 26));
    if (dt > 0) { const laju = this.q.angleTo(this.lalu) / RAD / dt; this.putar += (laju - this.putar) * (1 - Math.exp(-dt * 7)); this.lalu.copy(this.q); }
    const v = new THREE.Vector3(0, 0, -1).applyQuaternion(this.q); this.arah = [v.x, v.y, v.z]; this.tLihat -= dt; if (this.tLihat <= 0) { this.tLihat = 0.12; if (this.pakaiKamera) this.#lihatTerang(); else this.#gelapKamar(kolong); }
  }
  // Tanpa kamera, tempat gelapnya kolong kasur di kamar buatan.
  #gelapKamar(kolong) { const dekat = kolong ? this.arah[0] * kolong[0] + this.arah[1] * kolong[1] + this.arah[2] * kolong[2] : 0; this.gelap += ((dekat > Math.cos(13 * RAD) ? 1 : 0) - this.gelap) * 0.5; this.luma = 150; this.warna.setRGB(1, 0.97, 0.92); }
  #lihatTerang() {
    const v = this.video; if (v.readyState < 2 || !v.videoWidth) return; const { width: w, height: h } = this.kecil.canvas; try { this.kecil.drawImage(v, 0, 0, w, h); } catch { return; } const d = this.kecil.getImageData(0, 0, w, h).data; let r = 0, g = 0, b = 0; const isi = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; r += d[i]; g += d[i + 1]; b += d[i + 2]; if (x > w * 0.2 && x < w * 0.8 && y > h * 0.28 && y < h * 0.72) isi.push(d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11); }
    this.#hitung(r / (w * h), g / (w * h), b / (w * h), isi.sort((a, b) => a - b)[isi.length >> 1]);
  }
  // Gelap dibandingkan dengan terangnya kamar itu sendiri, karena kamera HP menyesuaikan terangnya terus.
  #hitung(r, g, b, tengah) {
    const luma = r * 0.3 + g * 0.59 + b * 0.11; this.luma += (luma - this.luma) * 0.25; this.tengah = tengah; this.terang = this.terang ? this.terang + (luma - this.terang) * (luma > this.terang ? 0.3 : 0.008) : luma;
    const batas = Math.max(40, this.terang * 0.48); this.gelap += (jepit((batas * 1.25 - tengah) / (batas * 0.5), 0, 1) - this.gelap) * 0.4; const m = Math.max(r, g, b, 1); this.warna.lerp(new THREE.Color(0.5 + (r / m) * 0.5, 0.5 + (g / m) * 0.5, 0.5 + (b / m) * 0.5), 0.2);
  }
  /** Sudut pandang tegak yang cocok dengan potongan gambar kamera di layar ini. */
  fov(l, t) { const vw = (this.pakaiKamera && this.video.videoWidth) || 9, vh = (this.pakaiKamera && this.video.videoHeight) || 16, f = (Math.max(vw, vh) / 2 / Math.tan((PANJANG / 2) * RAD)) * Math.max(l / vw, t / vh); return (2 * Math.atan(t / 2 / f)) / RAD; }
}
