// Menghaluskan bentuk di latar belakang, supaya layarnya tidak tersendat. Isinya hanya memanggil halus.js.
import { olah } from './halus.js';
onmessage = ({ data: { no, d, o } }) => { try { const h = olah(d, o); postMessage({ no, h }, Object.values(h).filter((x) => x?.buffer).map((x) => x.buffer)); } catch (e) { postMessage({ no, galat: String(e) }); } };
