// Membuka Planet Warisan di browser tes. Sama dengan open() di situs/tools/alat.mjs, hanya ditambah rem gambar.
// Browser tes tidak punya layar, jadi gamenya terus mengirim gambar baru walau yang lama belum jadi. Tanpa kartu grafis antreannya bisa belasan detik, lalu ketukan pertama seolah tidak dijawab. Remnya menunggu gambar sebelumnya jadi dulu, seperti di HP sungguhan.
import { open as buka, sajikan } from '../../situs/tools/alat.mjs'; export { sajikan };
export const rem = (page) => page.evaluateOnNewDocument(() => {
  const minta = window.requestAnimationFrame.bind(window), ambil = HTMLCanvasElement.prototype.getContext; let gl = null, pagar = null, kapan = -1;
  HTMLCanvasElement.prototype.getContext = function (jenis, ...a) { const g = ambil.call(this, jenis, ...a); if (g && /^webgl/.test(jenis) && g.fenceSync) gl = g; return g; };
  window.requestAnimationFrame = (fn) => minta(function giliran(t) {
    if (pagar && t !== kapan) { if (!gl.isContextLost() && gl.getSyncParameter(pagar, gl.SYNC_STATUS) !== gl.SIGNALED) { minta(giliran); return; } gl.deleteSync(pagar); pagar = null; }
    kapan = t; try { fn(t); } finally { if (gl) { if (pagar) gl.deleteSync(pagar); pagar = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush(); } }
  });
});
export const open = (layar, alamat, dulu, tambahan) => buka(layar, alamat, async (page) => { await rem(page); await dulu?.(page); }, tambahan);
