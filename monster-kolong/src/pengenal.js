// Pekerja di belakang layar yang mengenali benda dari gambar kamera, supaya gambarnya tidak tersendat. Semuanya berjalan di HP ini.
import { FilesetResolver, ObjectDetector } from '../../situs/pustaka/mediapipe-1.5.0/vision_bundle.js';
const P = new URL('../../situs/pustaka/mediapipe-1.5.0/', import.meta.url).href; let alat = null;
self.onmessage = async ({ data: d }) => {
  try {
    if (d.j === 'siap') { alat = await ObjectDetector.createFromOptions(await FilesetResolver.forVisionTasks(P.replace(/\/$/, ''), true), { baseOptions: { modelAssetPath: `${P}efficientdet_lite0.tflite`, delegate: 'CPU' }, runningMode: 'IMAGE', scoreThreshold: 0.3, maxResults: 6 }); alat.detect(new ImageData(64, 64)); self.postMessage({ j: 'siap' }); return; }
    const t = performance.now(), { width: l, height: b } = d.gambar, h = alat.detect(d.gambar).detections.map((x) => ({ nama: x.categories[0].categoryName, yakin: x.categories[0].score, x: x.boundingBox.originX / l, y: x.boundingBox.originY / b, l: x.boundingBox.width / l, t: x.boundingBox.height / b })); self.postMessage({ j: 'hasil', no: d.no, isi: h, lama: performance.now() - t });
  } catch (e) { self.postMessage({ j: 'gagal', isi: String(e?.message || e) }); }
};
