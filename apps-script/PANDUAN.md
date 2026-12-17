# Panduan: ucapan & RSVP tersimpan di Google Sheets

Cukup dipasang **sekali** untuk semua undangan RCA Productions.

## 1. Buat Google Sheet
1. Buka https://sheets.new (login dengan akun Google RCA).
2. Beri nama, misalnya **Ucapan Undangan RCA**.

## 2. Pasang kode
1. Di Sheet itu klik **Extensions → Apps Script**.
2. Hapus isi `Code.gs`, lalu tempel seluruh isi file `apps-script/Code.gs` dari repositori ini.
3. Klik ikon **Simpan**.

## 3. Terbitkan sebagai Web app
1. Klik **Deploy → New deployment**.
2. Klik ikon roda gigi di "Select type" → pilih **Web app**.
3. Isi:
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Klik **Deploy**, lalu **Authorize access** dan izinkan akun Google Anda.
   (Jika muncul "Google hasn't verified this app": klik **Advanced → Go to … (unsafe)**. Ini aman karena skripnya milik Anda sendiri.)
5. Salin **Web app URL** (berakhiran `/exec`).

## 4. Pakai di undangan
Di file tema undangan, bagian `window.D`:
```js
id: "nadia-raka",          // kode unik tiap undangan, tanpa spasi
sheet: "https://script.google.com/macros/s/XXXX/exec",
```
Selesai. Setiap ucapan dan konfirmasi masuk ke tab **Ucapan** di Sheet, dan semua tamu melihat semua ucapan di undangan.

## Rekap untuk mempelai
Di Sheet, pakai **Data → Create a filter**, lalu saring kolom **Undangan** sesuai kode mempelai.
Jumlah tamu hadir: `=SUMIFS(E:E; B:B; "nadia-raka"; D:D; "Hadir")`

## Catatan
- Jika kode Apps Script diubah, buat versi baru: **Deploy → Manage deployments → Edit → Version: New version**. URL tetap sama.
- Ucapan yang tidak pantas bisa dihapus langsung dari baris Sheet.
