export const lerp = (a, b, t) => a + (b - a) * t;
export const jepit = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const ease = (t) => t * t * (3 - 2 * t);
export const susul = (a, b, laju, dt) => lerp(a, b, 1 - Math.exp(-laju * dt));   // mendekati b dengan halus, sama di semua fps
export const hash = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
