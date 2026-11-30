/**
 * Crux validation survey: writes each set of answers as one row on the "Responses" tab.
 *
 * Where this goes: open the sheet "Crux validation survey responses", then
 * Extensions > Apps Script, replace everything there with this file, and deploy it as a
 * web app (Execute as: Me. Who has access: Anyone). survey/README.md has the steps.
 *
 * SECRET must match the SHEET_SECRET environment variable on the Vercel project. Only
 * requests carrying it are written, so nobody else can add rows.
 */

var SECRET = 'PASTE_THE_SECRET_HERE';
var SHEET_NAME = 'Responses';

function doPost(e) {
  var out;
  try {
    var data = JSON.parse(e.postData.contents);
    if (data.secret !== SECRET) {
      out = { ok: false, error: 'unauthorised' };
    } else if (data.ping) {
      out = { ok: true, sheet: !!sheet_() };
    } else {
      appendAnswers_(data.answers || {});
      out = { ok: true };
    }
  } catch (err) {
    out = { ok: false, error: 'failed' };
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sheet_() {
  return SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAME);
}

// Text that starts with = + - or @ would be read as a formula. A leading space stops that.
function text_(v) {
  if (v === null || v === undefined) return '';
  var s = String(v);
  return /^[=+\-@\t\r]/.test(s) ? ' ' + s : s;
}

function number_(v) {
  if (v === '' || v === null || v === undefined) return '';
  var n = Number(v);
  return isFinite(n) ? n : '';
}

function appendAnswers_(a) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    sheet_().appendRow([
      new Date(),
      text_(a.q1),
      text_(a.q2),
      text_(a.q3),
      number_(a.q4),
      number_(a.q5),
      number_(a.q6),
      text_(a.q7),
      number_(a.q7_max),
      text_(a.q8),
      text_(a.q9),
      text_(a.q10),
      text_(a.q10_email),
      text_(a.q11),
    ]);
  } finally {
    lock.releaseLock();
  }
}
