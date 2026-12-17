/**
 * Database ucapan & RSVP undangan RCA Productions.
 * Satu Google Sheet untuk semua undangan; tiap undangan dibedakan lewat kolom "Undangan" (id).
 * Pasang: Extensions > Apps Script, tempel kode ini, lalu Deploy > New deployment > Web app
 * (Execute as: Me, Who has access: Anyone). Salin URL web app ke kolom `sheet` di data undangan.
 */
const NAMA_SHEET = 'Ucapan';

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(NAMA_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET);
    sh.appendRow(['Waktu', 'Undangan', 'Nama', 'Kehadiran', 'Jumlah', 'Ucapan']);
    sh.setFrozenRows(1);
  }
  return sh;
}

// Teks dari tamu: dipotong dan dicegah terbaca sebagai rumus.
function bersih_(s, max) {
  s = String(s == null ? '' : s).trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// GET ?id=nadia-raka  -> daftar ucapan undangan itu, terbaru dulu
function doGet(e) {
  const id = String((e && e.parameter && e.parameter.id) || '').trim();
  if (!id) return json_({ ok: false, error: 'id kosong' });
  const rows = sheet_().getDataRange().getValues().slice(1)
    .filter(r => r[1] === id && String(r[5]).trim() !== '')
    .reverse().slice(0, 300)
    .map(r => ({ waktu: r[0], nama: r[2], hadir: r[3], ucapan: r[5] }));
  return json_({ ok: true, data: rows });
}

// POST {id, nama, hadir, jumlah, ucapan}
function doPost(e) {
  let d = {};
  try { d = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false }); }
  const id = bersih_(d.id, 80), nama = bersih_(d.nama, 80);
  if (!id || !nama) return json_({ ok: false });
  const hadir = d.hadir === 'Hadir' ? 'Hadir' : 'Tidak hadir';
  const jumlah = hadir === 'Hadir' ? Math.min(20, Math.max(1, parseInt(d.jumlah, 10) || 1)) : 0;
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    sheet_().appendRow([new Date(), id, nama, hadir, jumlah, bersih_(d.ucapan, 600)]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}
