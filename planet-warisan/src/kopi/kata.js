// Semua kalimat waktu membuat kopi tubruk.
export const NAMA = { '': 'Kopi tubruk', jahe: 'Kopi jahe', madu: 'Kopi madu', susu: 'Kopi susu', kelapa: 'Kopi kelapa' }, namanya = (tambah = []) => NAMA[tambah[0] || ''] || NAMA[''];
export const PETUNJUK = {
  tunggu: '', sangrai: 'Aduk bijinya terus, jangan sampai diam', angkat: 'Sudah cokelat! Ketuk tampahnya', tumbuk: 'Ketuk waktu alunya sampai di atas', tuang: 'Tahan untuk menuang air panas', lepas: 'Buihnya naik! Lepas dulu', cukupAir: 'Pas di garis. Lepas jarimu', aduk: 'Aduk memutar pelan-pelan', tutup: 'Ketuk tutupnya', endap: 'Tunggu ampasnya turun',
};
export const SERU = { menguning: 'Mulai kuning', meretak: 'Kletek!', harum: 'Harum!', masihHijau: 'Masih hijau!', diangkat: 'Cokelat pas!', tumbuk: (e) => (e.kuat === 'pas' && e.irama > 1 ? `${e.irama} pas!` : e.kuat === 'lemah' ? 'Terlalu cepat' : ''), halus: 'Halus!', meluap: 'Meluap!', terisi: (e) => (e.pas ? 'Pas!' : ''), ciprat: 'Aduh, nyiprat!', larut: 'Tercampur!', rapat: '' };
export const MATANG = ['Masih muda', 'Cokelat pas', 'Terlalu tua'], AIR = ['Kurang', 'Pas di garis', 'Kepenuhan'];
export const HASIL = { hangus: 'Jadi arang!', 1: (n) => `${n}, lumayan`, 2: (n) => `${n} mantap!`, 3: (n) => `${n} juara!` };
export const CATATAN = {
  hangus: 'Bijinya gosong semua. Lain kali aduk terus, dan angkat begitu warnanya cokelat.', gosong: 'Ada biji yang gosong, jadi agak pahit. Aduk terus sampai ke pinggir.', muda: 'Bijinya masih muda, jadi rasanya agak asam. Tunggu sampai garis hijau.', tua: 'Sangrainya ketuaan. Angkat begitu jarumnya masuk garis hijau.',
  tumpah: 'Airnya tumpah ke tatakan. Kalau buihnya naik, lepas dulu sebentar.', irama: 'Tumbukannya kurang halus. Ketuk waktu alunya sampai di atas.', pas: 'Harumnya sampai ke rumah tetangga.',
};
export const TOMBOL = { bawa: 'Bawa', kembali: 'Kembali' };
export const BERHENTI = { judul: 'Berhenti membuat kopi?', isi: 'Bahannya kembali ke tas, tidak ada yang hilang.' };
