# RCA Productions – Undangan Digital

Website toko undangan pernikahan digital RCA Productions.

- `index.html`: halaman toko (katalog tema, harga paket, cara pesan, FAQ, formulir pesanan ke WhatsApp)
- `tema/*.html`: tema undangan (Mawar Senja, Dayak Etnik, Banjar Sasirangan). Nama tamu lewat `?to=Nama+Tamu`
- `tema/undangan.js`, `tema/undangan.css`: mesin bersama semua tema (menu bawah, animasi, foto, galeri, RSVP, ucapan)
- `apps-script/`: kode dan panduan database ucapan di Google Sheets
- `logo.webp`: logo RCA Productions

## Mengubah data
- Data toko (nomor WA, tema, paket, FAQ) ada di bagian atas `<script>` pada `index.html`.
- Data undangan per pemesan ada di `window.D` pada file tema: nama, acara, foto (`foto.sampul`, `foto.wanita`, `foto.pria`, `foto.galeri`), musik, dan `sheet` (URL Apps Script).
