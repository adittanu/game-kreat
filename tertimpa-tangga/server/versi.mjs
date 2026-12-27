// Sidik aturan yang dijalankan bersama oleh HP dan server. Kalau berbeda, HP memuat ulang halamannya supaya papannya tidak meleset.
import fs from 'node:fs'; import { createHash } from 'node:crypto';
export const versi = createHash('sha256').update(['aturan', 'langkah', 'lomba', 'tanding'].map((n) => fs.readFileSync(new URL(`../src/${n}.js`, import.meta.url), 'utf8')).join('\n')).digest('hex').slice(0, 10);
