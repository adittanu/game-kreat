// Menyamakan keras musik antargame sebelum dicampur: node trailer/rekam/ratakan.mjs <berkas wav> [LUFS]. Berkasnya ditimpa.
import { spawnSync } from 'node:child_process'; import fs from 'node:fs';
export function ratakan(f, sasaran = -20) {
  const ukur = (f) => { const r = spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'], { encoding: 'utf8' }).stderr; return { I: +r.match(/I:\s+(-?[\d.]+) LUFS(?![\s\S]*I:\s)/)[1], P: +r.match(/Peak:\s+(-?[\d.]+) dBFS/)[1] }; };
  const a = ukur(f), t = f.replace(/\.wav$/, '.rata.wav'), r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', f, '-af', `volume=${(sasaran - a.I).toFixed(2)}dB,alimiter=limit=0.7:attack=2:release=60:level=false`, '-c:a', 'pcm_s16le', t], { encoding: 'utf8' }); if (r.status) throw new Error(r.stderr);
  fs.renameSync(t, f); const b = ukur(f); console.log(`${f}: dari ${a.I} LUFS menjadi ${b.I}, puncak ${b.P} dBFS`);
}
if (import.meta.main ?? process.argv[1]?.endsWith('ratakan.mjs')) ratakan(process.argv[2], +(process.argv[3] || -20));
