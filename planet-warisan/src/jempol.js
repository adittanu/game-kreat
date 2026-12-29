// Kendali satu jempol: menggeser di mana saja berarti jalan, menahan tombol besar berarti bekerja, dan menggeser sambil menahan berarti bekerja sambil jalan.
// Hanya aturannya, tanpa layar, supaya bisa dites tanpa browser. Jempol yang diangkat lalu turun lagi di tempat yang sama tidak perlu mencari tombolnya, karena berjalan pun boleh dimulai dari atas tombol itu.
export const JEMPOL = {
  /** Geseran terkecil yang dihitung berjalan, dalam piksel. Selama bekerja batasnya lebih jauh, supaya jempol yang gemetar tidak menggeser orangnya. */
  geser: 9, geserKerja: 20,
  /** Lama jempol harus diam di tombolnya sebelum pekerjaannya dimulai, dalam detik. Jeda inilah yang membedakan menahan dan berjalan. */
  tunda: 0.09,
};
/** ditahan(): tombolnya sekarang untuk pekerjaan yang ditahan. tekan() dan angkat(): menekan dan melepas tombolnya. mulaiJalan(x, y, dariTombol), jalan(x, y), dan berhenti(): tuasnya.
    Mode: '' tidak ada jari, 'siap' menunggu digeser, 'tunggu' di atas tombol, 'jalan', 'kerja', dan 'kerjaJalan'. */
export function buatJempol({ ditahan, tekan, angkat, mulaiJalan, jalan, berhenti }) {
  let mode = '', x0 = 0, y0 = 0, lama = 0, tombol = false;
  const jauh = (x, y) => Math.hypot(x - x0, y - y0), kerjakan = () => { mode = 'kerja'; lama = 0; tekan(); };
  return {
    get mode() { return mode; }, get dariTombol() { return tombol; }, /** Sudah berapa lama bekerja tanpa berjalan. */ get lamaKerja() { return mode === 'kerja' ? lama : 0; },
    turun(x, y, diTombol) { if (mode) this.lepas(true); x0 = x; y0 = y; lama = 0; tombol = diTombol; mode = diTombol ? 'tunggu' : 'siap'; },
    gerak(x, y) {
      if (mode === 'siap' || mode === 'tunggu') { if (jauh(x, y) < JEMPOL.geser) return; mode = 'jalan'; mulaiJalan(x0, y0, tombol); } else if (mode === 'kerja') { if (jauh(x, y) < JEMPOL.geserKerja) return; mode = 'kerjaJalan'; mulaiJalan(x0, y0, tombol); }
      if (mode === 'jalan' || mode === 'kerjaJalan') jalan(x, y);
    },
    maju(dt) { if (mode === 'tunggu' || mode === 'kerja') lama += dt; if (mode === 'tunggu' && lama >= JEMPOL.tunda && ditahan()) kerjakan(); },
    /** batal: jarinya direbut sistem, misalnya karena ada telepon. Tombol yang belum sempat bekerja tidak jadi ditekan. */
    lepas(batal = false) { const m = mode; mode = ''; if (m === 'tunggu' && !batal) { tekan(); angkat(); } if (m === 'kerja' || m === 'kerjaJalan') angkat(); if (m === 'jalan' || m === 'kerjaJalan') berhenti(); },
  };
}

/** Kipas alat di sekeliling tombol tas: sudut tiap isinya, dihitung dari kanan berlawanan jarum jam. Yang pertama tepat di atas, yang terakhir di kiri bawah, jadi semuanya di jalur jempol kanan. */
export const KIPAS = { dari: 93, langkah: 34, keluar: 28, lebar: 30 };
export const sudutKipas = (i) => (KIPAS.dari + KIPAS.langkah * i) * Math.PI / 180;
/** Isi kipas yang ditunjuk jempol yang sudah bergeser sejauh dx, dy dari tombolnya. Cukup arahnya, tidak perlu sampai ke gambarnya. -1: belum bergeser. null: arahnya kosong. */
export function tunjukKipas(dx, dy, banyak) {
  if (Math.hypot(dx, dy) < KIPAS.keluar) return -1; const a = (Math.atan2(-dy, dx) * 180 / Math.PI + 360) % 360; let pilih = null, dekat = KIPAS.lebar;
  for (let i = 0; i < banyak; i++) { const b = Math.abs(((a - KIPAS.dari - KIPAS.langkah * i + 540) % 360) - 180); if (b < dekat) { dekat = b; pilih = i; } } return pilih;
}
