// Sambungan ke server meja online. Tidak tahu aturan main maupun tampilan.
// terima(pesan) dipanggil untuk tiap kabar dari server, sinyal(ya) saat sambungan putus atau pulih.
export function buatSambungan({ terima, sinyal, alamat = 'online/' }) {
  let kursi = null, aliran = null, gagal = 0, nanti = 0, tanda = 0, terakhir = 0; const tidur = (ms) => new Promise((ok) => setTimeout(ok, ms));
  async function minta(jalur, isi, batas = 9000) {
    const c = new AbortController(), t = setTimeout(() => c.abort(), batas);
    try { const r = await fetch(alamat + jalur, { signal: c.signal, cache: 'no-store', ...(isi && { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(isi) }) }), o = await r.json().catch(() => null); return r.ok && o ? o : { galat: o?.galat || 'server' }; } catch { return { galat: 'sinyal' }; } finally { clearTimeout(t); }
  }
  // Putus sebentar tidak perlu diumumkan.
  function hidup(ya) { if (ya) { clearTimeout(tanda); tanda = 0; sinyal(true); } else tanda ||= setTimeout(() => sinyal(false), 1500); }
  function buka() {
    clearTimeout(nanti); aliran?.close(); if (!kursi) return; const a = (aliran = new EventSource(`${alamat}dengar?meja=${encodeURIComponent(kursi.meja)}&t=${encodeURIComponent(kursi.t)}`)); terakhir = Date.now();
    a.onmessage = (e) => { if (a !== aliran) return; terakhir = Date.now(); gagal = 0; hidup(true); const o = JSON.parse(e.data); if (o.j === 'detak') return; if (o.j === 'bubar' || o.j === 'pindah') tutup(); terima(o); };
    a.onerror = () => { if (a !== aliran) return; hidup(false); if (a.readyState === 2) nanti = setTimeout(buka, Math.min(8000, 700 * 2 ** gagal++)); };
  }
  function tutup() { kursi = null; aliran?.close(); aliran = null; clearTimeout(nanti); hidup(true); }
  // Server mengirim detak tiap 15 detik. Kalau lama sunyi, sambungannya mati diam-diam.
  setInterval(() => { if (kursi && Date.now() - terakhir > 40000) { hidup(false); buka(); } }, 5000);
  return {
    minta, buka, tutup, dengar(k) { kursi = k; gagal = 0; buka(); }, get kursi() { return kursi; },
    // Kalau sinyalnya putus, kiriman diulang selama masih() mengatakan kirimannya masih berguna.
    async kirim(apa, isi = {}, masih = () => false, batas) { const k = kursi; for (let i = 0; k; i++) { const r = await minta('kirim', { ...isi, meja: k.meja, t: k.t, apa }, batas); if (!['sinyal', 'server'].includes(r.galat) || k !== kursi || !masih()) return r; await tidur(Math.min(4000, 500 * 1.7 ** i)); if (!masih()) return r; } return { galat: 'sinyal' }; },
    // Dipakai saat halaman ditinggalkan, karena kiriman biasa bisa terpotong.
    pamit() { if (kursi) navigator.sendBeacon?.(`${alamat}kirim`, JSON.stringify({ meja: kursi.meja, t: kursi.t, apa: 'jauh' })); },
  };
}
