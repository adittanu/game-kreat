// Bunyi transisi yang dipakai semua trailer, dibuat dari kode: node trailer/rekam/bunyi.mjs
import fs from 'node:fs'; import path from 'node:path';
const R = 48000, TUJUAN = path.resolve(import.meta.dirname, '../bunyi'), { sin, PI, exp, min, max, tanh } = Math;
let benih = 11; const acak = () => { benih = (benih + 0x6d2b79f5) >>> 0; let t = Math.imul(benih ^ (benih >>> 15), 1 | benih); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1; };
// Saringan dua kutub: lewatkan nada di sekitar f saja.
const pita = () => { let a = 0, b = 0; return (x, f, q) => { const g = 2 * sin((PI * min(f, R / 6)) / R); a += g * b; const h = x - a - b / q; b += g * h; return b; }; };
function simpan(nama, detik, f, puncak = 0.8) { const n = Math.round(detik * R), x = [new Float32Array(n), new Float32Array(n)]; let m = 1e-9; for (let i = 0; i < n; i++) { const s = f(i / R, i / n), [l, r] = Array.isArray(s) ? s : [s, s]; x[0][i] = l; x[1][i] = r; m = max(m, Math.abs(l), Math.abs(r)); } const b = Buffer.alloc(44 + n * 4); b.write('RIFF', 0); b.writeUInt32LE(36 + n * 4, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(2, 22); b.writeUInt32LE(R, 24); b.writeUInt32LE(R * 4, 28); b.writeUInt16LE(4, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * 4, 40); for (let i = 0; i < n; i++) for (const k of [0, 1]) b.writeInt16LE(Math.round((x[k][i] / m) * puncak * 32767), 44 + i * 4 + k * 2); fs.writeFileSync(path.join(TUJUAN, nama + '.wav'), b); console.log(nama, detik); }
fs.mkdirSync(TUJUAN, { recursive: true });
{ const p = pita(), q = pita(); simpan('sapu', 0.42, (t, u) => { const e = sin(PI * u ** 0.75) ** 2, f = 500 + 3600 * sin(PI * u) ** 1.5, n = acak(); return [p(n, f, 1.4) * e * (1.2 - u), q(n, f * 1.06, 1.4) * e * (0.2 + u)]; }, 0.7); }
{ const p = pita(); simpan('dug', 0.5, (t) => tanh(1.8 * sin(2 * PI * (46 * t + (95 / 26) * (1 - exp(-26 * t)))) * exp(-7.5 * t)) + p(acak(), 1600, 0.8) * exp(-70 * t) * 0.5); }
simpan('plop', 0.16, (t) => sin(2 * PI * (340 * t + 2600 * t * t)) * exp(-26 * t) * min(1, t * 900), 0.7);
{ const p = pita(); simpan('naik', 1.24, (t, u) => { const f = 300 + 4200 * u * u; return p(acak(), f, 2.2) * u ** 2.2 * (u > 0.985 ? (1 - u) / 0.015 : 1) + 0.12 * sin(2 * PI * (90 * t + 150 * t * t)) * u * u * (u > 0.985 ? 0 : 1); }, 0.7); }
{ const p = pita(); simpan('klik', 0.09, (t) => p(acak(), 2600, 1.2) * (exp(-160 * t) + (t > 0.035 ? 0.7 * exp(-190 * (t - 0.035)) : 0)), 0.7); }
