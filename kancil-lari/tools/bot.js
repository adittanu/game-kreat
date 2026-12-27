// Pemain otomatis untuk tes. Ia mengikuti jalur aman; `lag` meniru waktu reaksi manusia (detik).
import { act, KINDS } from '../src/game.js';

export function bot(run, lag = 0) {
  // Tunggu sampai semua rintangan di baris itu lewat, supaya tidak menyenggol ekor buaya di jalur sebelah.
  const w = run.rows.find((w) => w.s + Math.max(0, ...w.o.map((k) => KINDS[k]?.hz || 0)) + 0.35 > run.d);
  if (!w) return;
  const prev = run.rows[run.rows.indexOf(w) - 1];
  if (prev && (run.d - prev.s) / run.v < lag) return;
  if (run.lane !== w.safe && Math.abs(run.x - run.lane * 2.3) < 0.01) return act(run, w.safe < run.lane ? 'kiri' : 'kanan');
  const t = (w.s - run.d) / run.v;
  if (w.aksi === 'lompat' && run.y === 0 && t < 0.33) act(run, 'lompat');
  if (w.aksi === 'runduk' && !run.duck && !run.duckNext && t < 0.3) act(run, 'runduk');
}
